import {ids,bounds,edgesOf} from './compact2d.mjs';
import {mint,gold,red,dim,box,line,text,select,range} from './plot.mjs';
const navy='#102336',blue='#a5c8fa';
const route=p=>p.map(i=>ids[i]).join(' → ');
const dims=r=>r.w+' × '+r.h;
const list=a=>a.map(i=>ids[i]).join('、');
const coords=r=>'('+r.x+', '+r.y+')';
export function grid(extent){
 const dx=780/extent.x,dy=264/extent.y;
 return {dx,dy,X:x=>42+x*dx,Y:y=>286-y*dy};
}
export function background(extent){
 const {X,Y}=grid(extent);
 let art='';
 const stepX=4*Math.ceil(extent.x/64),stepY=4*Math.ceil(extent.y/28);
 for(let i=0;i<=extent.x;i+=stepX)
  art+=line(X(i),Y(0),X(i),Y(extent.y),'#2b455d')+text(X(i),302,i,dim,14);
 for(let i=0;i<=extent.y;i+=stepY)
  art+=line(X(0),Y(i),X(extent.x),Y(i),'#2b455d')+text(20,Y(i),i,dim,14);
 return art;
}
export function blocks(rects,extent,pick,frame,model){
 const {X,Y,dx,dy}=grid(extent),g=frame.graph;
 const bad=new Set(frame.kind==='build'&&g.axis==='x'?model.startBad.flat():[]);
 const order=rects.map((_,i)=>i).filter(i=>i!==pick).concat(pick);
 return order.map(i=>{
  const r=rects[i],w=r.w*dx,h=r.h*dy;
  const done=frame.kind==='finish'||frame.i!=null&&g.nodes[i].at<g.nodes[frame.i].at;
  const c=frame.i===i?gold:bad.has(i)?red:done?mint:blue;
  const x=X(r.x),y=Y(r.y+r.h),handle=Math.min(12,w*.3);
  return '<g data-cell="'+i+'" transform="translate('+x+' '+y+')">'+
   box(0,0,w,h,c,'data-drag="'+i+'" stroke="'+(i===pick?'white':navy)+'" stroke-width="'+(i===pick?2.5:1.2)+'"')+
   text((w-handle*.55)/2,h/2,ids[i],navy,Math.min(19,w*.68,h*.7))+
   box(w-handle*.72,Math.max(3,h/2-10),Math.min(handle*.42,5),Math.min(20,h-6),navy,'pointer-events="none"')+
   box(w-handle,0,handle+2,h,'transparent','class="stretch" data-resize="'+i+'"')+'</g>';
 }).join('');
}
export function graphSvg(g,frame,pick){
 const groups=[];
 for(const v of g.nodes)(groups[v.rank]??=[]).push(v.i);
 const pos=[],maxRows=Math.max(...groups.map(a=>a.length)),H=Math.max(158,maxRows*34);
 for(const [k,col] of groups.entries()){
  col.sort((a,b)=>(g.input[a][g.cross]-g.input[b][g.cross])*(g.axis==='x'?-1:1));
  col.forEach((j,a)=>pos[j]=[groups.length===1?420:55+730*k/(groups.length-1),H*(a+.5)/col.length]);
 }
 const critical=new Set(g.paths.flat());
 let edges='',nodes='';
 for(const {from,to} of g.edges){
  const [x,y]=pos[from],[u,v]=pos[to],mid=(x+u)/2;
  const win=critical.has(to)&&g.nodes[to].best.includes(from);
  const color=win?gold:to===frame.i||from===pick||to===pick?mint:'#54728c';
  edges+='<g data-edge="'+ids[from]+'-'+ids[to]+'"><path d="M '+(x+28)+' '+y+' C '+mid+' '+y+' '+mid+' '+v+' '+(u-31)+' '+v+'" fill="none" stroke="'+color+'" stroke-width="'+(win?3:1.7)+'"/>'+
   '<path d="M '+(u-37)+' '+(v-4)+' l 8 4 -8 4 Z" fill="'+color+'"/></g>';
 }
 for(const [i,[x,y]] of pos.entries()){
  const ink=i===pick?'white':critical.has(i)?gold:dim;
  nodes+='<g data-node="'+i+'">'+box(x-28,y-14,56,28,frame.i===i?gold:'#1d3951','stroke="'+ink+'" stroke-width="2"')+
   text(x,y,ids[i]+' '+g.nodes[i].value,frame.i===i?navy:ink,15)+'</g>';
 }
 return {H,html:edges+nodes};
}
function story(s,m,frame,edit){
 const {i,graph:g,kind}=frame,{axis,order,nodes}=g;
 const horizontal=axis==='x',edge=horizontal?'左':'下',orth=horizontal?'上下':'左右';
 const path=route(g.paths[0]).replaceAll(' → ','、');
 if(kind==='finish'){
  const delta=m.before.area-m.after.area;
  return '两轮完成。宽度从 '+m.before.w+' 变为 '+m.after.w+'，高度从 '+m.before.h+' 变为 '+m.after.h+
   '。包围盒面积'+(delta?'比输入'+(delta>0?'小 ':'大 ')+Math.abs(delta):'不变')+'。'+(m.endBad.length?'还有 '+m.endBad.length+' 对间距不足。':'五十五对单元都满足间距。');
 }
 if(kind==='build'){
  if(!horizontal)return '横向压缩后，宽度为 '+m.after.w+'。现在用新的左右位置重新建图。左右间距小于 '+s.gap+
   ' 的单元要上下错开。纵向图保留了 '+g.edges.length+' 条边，先放 '+ids[order[0]]+'。';
  const start=edit?edit.lead+'。'+edit.reason+'。':'试着把 B 拖到 K 的右边，看看约束的方向如何变化。';
  return start+(m.startBad.length?'输入有 '+m.startBad.length+' 对间距不足，按左边界先后排开。':'')+
   '横向图有 '+g.edges.length+' 条边。先处理 '+ids[order[0]]+'。';
 }
 const node=nodes[i],from=g.input[i][axis],to=node.value;
 const motion=from===to?'保持在 '+to:'从 '+from+' 移到 '+to;
 const end=node.at===order.length-1?'这一轮的关键路径'+(g.paths.length>1?'之一':'')+'经过 '+path+'。':'';
 if(!node.best.length)return ids[i]+' 的'+edge+'边没有前驱约束，'+motion+'。'+end;
 const lower=node.candidates.map(q=>q.value);
 const why=lower.length>1?'候选下界为 '+lower.join('、')+'，取最大值 '+to+'。':
  '两者的'+orth+'间隔不足 '+s.gap+'。从 '+ids[node.best[0]]+' 的'+(horizontal?'右边界':'上边界')+' '+(to-s.gap)+' 再留 '+s.gap+' 格。';
 return ids[i]+' 受 '+list(node.best)+' 限制。'+why+ids[i]+' 的'+edge+'边'+motion+'。'+end;
}
export function explain(s,m,step,edit,drag){
 const f=m.frames[step],g=f.graph,axis=g.axis.toUpperCase(),id=f.i??s.pick;
 const v=g.nodes[id],r=f.rects[s.pick],k=g.axis==='x'?'左':'下';
 const end=f.kind==='finish',build=f.kind==='build';
 const phase=drag?'编辑 · '+ids[s.pick]+' '+coords(r):end?'两轮完成 · 间距复核':axis+' 轴 · '+(build?'重建约束图':(v.at+1)+' / 11　放置 '+ids[id]);
 const terms=v.candidates.map(q=>'<p>'+ids[q.from]+'　'+q.start+' + '+g.input[q.from][g.length]+' + '+s.gap+' = '+q.value+'</p>').join('');
 const paths=g.paths.map(route);
 const steps=g.order.map((i,j)=>'<button data-step="'+((g.axis==='x'?1:13)+j)+'" class="'+(i===f.i?'on':i===s.pick?'selected':'')+'">'+ids[i]+'</button>').join('');
 const touched=edgesOf(g,s.pick);
 const detail=end?'独立检查 · 55 对':build?'与 '+ids[s.pick]+' 相连的边':ids[id]+' 的'+k+'边界下界';
 const info=end?'<strong>间距违规　'+m.startBad.length+' → '+m.endBad.length+' 对</strong><p>面积　'+m.before.area+' → '+m.after.area+'</p>':
  build?'<strong>'+(touched.join('　')||'无直接约束')+'</strong><p>'+ids[s.pick]+'　'+coords(r)+'　'+dims(r)+'</p>':
  (terms||'<p>只受原点约束</p>')+'<strong>'+k+'边界 = '+v.value+'　'+(g.axis==='x'?'右':'上')+'边界 = '+v.end+'</strong>';
 let sentence=story(s,m,f,edit);
 if(drag)sentence=ids[s.pick]+'　左下角 '+coords(r)+'　尺寸 '+dims(r)+'。'+
 (m.startBad.length?'有 '+m.startBad.length+' 对间距不足，压缩时将自动排开。':'输入间距合规。')+
 '横向 '+m.x.edges.length+' 条边，纵向 '+m.y.edges.length+' 条边。';
 const params=select('单元','pick',ids,ids[s.pick])+select('宽度','width',range(2,8),r.w)+select('间距','gap',[1,2],s.gap);
 return {phase,sentence,params,detail,formula:'当前 '+dims(bounds(f.rects))+'　→　最终 '+dims(m.after),
  graphTitle:axis+' 约束图 · '+g.edges.length+' 条边　数字为目标'+k+'坐标',
  stats:[['输入宽 × 高',dims(m.before)],['最终宽 × 高',dims(m.after)],['输入面积',m.before.area],['最终面积',m.after.area]],
  work:info+'<div class="minor">'+axis+' 拓扑顺序 · 点击定位</div><div class="order">'+steps+'</div>'+
   '<div class="minor">'+axis+' 关键路径 · '+paths.length+' 条</div><strong>'+paths.slice(0,3).join('<br>')+(paths.length>3?' 等':'')+'</strong>'};
}
