import {bounds} from './compact2d.mjs';
import {line,rect,label,group,badge} from './svg.mjs';
export const dx=24,dy=22,X=x=>42+dx*x,Y=y=>318-dy*y;
const gold='#ffd07a',red='#ff9687',dim='#afc5db',ink='#102336',mint='#84e9cf',colors=['#91bbff',mint,'#c3adff'];
const id=i=>'ABC'[i],size=r=>r.w+' × '+r.h;
const drawText=(x,y,v,c='white',s=16)=>label(x,y,v,c,s);
const panel=(x,y,w,h,color)=>rect(x,y,w,h,color,'rx="9"');
const opacity=(s,t)=>group(s,Math.min(1,Math.max(0,t)));
export function background(){
 let out='';
 for(let i=0;i<=19;i++){
  out+=line(X(i),Y(0),X(i),Y(13),i%2?'#20364b':'#35556f',1);
  if(i%2===0)out+=label(X(i),339,i,dim,13);
 }
 for(let i=0;i<=13;i++){
  out+=line(X(0),Y(i),X(19),Y(i),i%2?'#20364b':'#35556f',1);
  if(i%2===0)out+=label(16,Y(i),i,dim,13);
 }
 return out+panel(516,18,290,324,'#19354c');
}
const path=g=>g.paths[0].map(id).join(' → ');
const chain=g=>g.order.map(id).join(' → ');
export function facts(m,slot,T){
 const key=m.keys[slot],n=m.ch;
 const result=m.after;
 let heading=T('投影与间距','Projection'),eq=T('最小间距','Min gap')+' = '+m.gap;
 let steps=[T('比上下','Compare Y'),T('向左压','Left'),T('向下压','Down')],at=key==='xpass'?1:['stack','floor'].includes(key)?2:0;
 if(n===1){
  heading=T('边的权重','Edge weight');eq=T('前一块宽度 + 间距','Width + gap');
  steps=[T('连边','Connect'),T('删冗余边','Prune'),T('按序计算','Solve')];
  at=['redundant','prune','safe','removeExtra','noExtra'].includes(key)?1:slot>=m.keys.length-3?2:0;
  if(at===2){heading=T('拓扑顺序','Topological order');eq=chain(m.x)}
 }else if(n===2){
  const v=m.x.nodes.find(v=>v.candidates.length>1)||m.x.nodes[m.x.order.at(-1)];
  heading=T('取最大下界','Max bound');
  eq=id(v.i)+' = max('+[0,...v.candidates.map(e=>e.value).sort((a,b)=>a-b)].join(', ')+') = '+v.value;
  steps=[T('计算候选','Bounds'),T('选最大值','Maximum'),T('复查间距','Check')];
  at=slot===m.keys.length-1?2:slot>=Math.floor(m.keys.length/2)?1:0;
 }else if(n>=3){
  heading=n===3?T('同一份输入','Same input'):T('包围盒面积','Bounding area');
  eq=n===3?size(m.before):size(result)+' = '+result.area+'　/　'+size(m.reverse)+' = '+m.reverse.area;
  steps=['X → Y','Y → X',n===4?T('再压一轮','Repeat'):T('比较','Compare')];
  at=n===3?(slot<4?0:slot<7?1:2):(slot===0?0:slot<3?1:2);
 }
 const stats=n===0?[[T('输入','Input'),size(m.before)],[T('最小间距','Minimum gap'),m.gap],
  [T('判定方向','Test axis'),'Y'],[T('压缩方向','Pass order'),'X → Y']]:n>=3?[['X → Y',size(result)],['Y → X',size(m.reverse)],[T('面积对比','Areas'),result.area+' / '+m.reverse.area],[T('再压一轮','Repeat'),size(m.again)]]:
 [[T('输入','Input'),size(m.before)],[n===1?T('横向压缩后','After X'):T('最终尺寸','Final'),size(n===1?bounds(m.x.output):result)],
  [T('横向约束','X edges'),m.x.edges.length],[T('横向关键路径','Critical X path'),path(m.x)]];
 return {heading,eq,steps,at,stats};
}
function projection(rs,gap,T){
 const [a,b]=rs,lo=Math.max(a.y,b.y),hi=Math.min(a.y+a.h,b.y+b.h),v=lo-hi;
 const num=x=>+x.toFixed(1);
 let out=drawText(661,47,T('上下净间隔','Vertical clearance'),mint,18);
 for(const [i,r] of rs.entries()){
  const x=615+92*i;
  out+=rect(x-10,78,20,138,'#10283d','rx="5"')+
   rect(x-10,216-(r.y+r.h)*11.5,20,r.h*11.5,colors[i],'rx="4"')+label(x,232,id(i),colors[i],15);
 }
 for(const h of [lo,hi])out+=line(567,216-h*11.5,749,216-h*11.5,gold,1.5,'stroke-dasharray="5 4"');
 out+=label(661,267,num(lo)+' − '+num(hi)+' = '+num(v),gold,20);
 return out+label(661,306,v<gap?T('不足 '+gap+' 格，左右分开','Below '+gap+' · separate X'):T('已达标，可以靠左','Enough · align left'),v<gap?gold:mint,16);
}
function constraintGraph(g,key,m,t,T){
 const pos=[];
 const levels=[];
 for(const v of g.nodes)(levels[v.rank]??=[]).push(v.i);
 for(const [k,col] of levels.entries())col.forEach((i,j)=>{
  pos[i]=[levels.length===1?661:561+200*k/(levels.length-1),128+(j-(col.length-1)/2)*74];
 });
 let out=label(661,45,T('横向约束图','Horizontal graph'),mint,18);
 const skip=m.skip[0];
 const pick=['topology','node','general','proof'].includes(key)?g.order[Math.min(2,Math.floor(t*3))]:-1;
 if(skip&&['redundant','prune','removeExtra','node','weight','ab'].includes(key)){
  const alpha=key==='prune'||key==='removeExtra'?1-t*1.8:1;
  out+=opacity('<path d="M561 151 Q661 246 761 151" stroke="'+red+'" stroke-width="2" stroke-dasharray="6 4" fill="none"/>'+
   '<path d="M751 154 l10 -5 -5 11 Z" fill="'+red+'"/>'+label(661,211,skip.direct,red,17),alpha);
 }
 for(const e of g.edges){
  const [a,b]=pos[e.from],[x,y]=pos[e.to],ang=Math.atan2(y-b,x-a);
  const color=key==='four'||key==='wrong'?(e.from===1?red:dim):
   key==='five'?(e.from===0?gold:dim):g.paths.some(p=>p.includes(e.to)&&g.nodes[e.to].best.includes(e.from))?gold:dim;
  const l=Math.hypot(x-a,y-b)-24;
  out+='<g transform="translate('+a+' '+b+') rotate('+(ang*180/Math.PI)+')">'+line(24,0,l,0,color,3)+
   '<path d="M'+l+' 0 l-9 -5 v10 Z" fill="'+color+'"/></g>'+label((x+a)/2,(y+b)/2-15,e.weight,color,18);
 }
 for(const [i,[x,y]] of pos.entries()){
  if(pick===i)out+='<circle cx="'+x+'" cy="'+y+'" r="26" fill="none" stroke="'+gold+'" stroke-width="3"/>';
  out+='<circle cx="'+x+'" cy="'+y+'" r="21" fill="'+colors[i]+'"/>'+label(x,y,id(i),ink,21);
 }
 let top=chain(g),bottom=g.order.map(i=>g.nodes[i].value).join('   →   ');
 if(['node','third','weight','ab'].includes(key)){
  const e=g.edges.find(e=>e.from===0&&e.to===1)||g.edges[0];
  top=T('左坐标下界','Lower bound');
  bottom=e?'x'+id(e.to)+' ≥ x'+id(e.from)+' + '+e.weight:'x ≥ 0';
 }else if(skip&&['redundant','prune','safe','removeExtra'].includes(key)){
  top=id(skip.from)+' → '+id(skip.to)+'  ≥  '+skip.direct;
  bottom=route(skip)+'  ≥  '+skip.indirect;
 }else if(m.ch===2){
  const v=g.nodes.find(q=>q.candidates.length===2)||g.nodes[g.order.at(-1)];
  const c=v.candidates;
  top=c.length?c.map(e=>id(e.from)+' → '+id(v.i)+' : '+e.value).join(' / '):'x ≥ 0';
  bottom=key==='wrong'?T('试放 4 · 间距 0 ✗','Try 4 · gap 0 ✗'):id(v.i)+' = '+v.value+'    '+T('总宽 ','Width ')+g.span;
  if(key==='check'){top=T('逐对检查','Pair check');bottom=m.valid?'AB ✓   AC ✓   BC ✓':'✗'}
 }
 return out+label(661,257,top,dim,16)+label(661,301,bottom,key==='wrong'?red:gold,18);
}
function route(e){return [e.from,e.via,e.to].map(id).join(' → ')}
function comparisons(m,slot,T,t){
 const round=m.ch===4&&slot>=3;
 const rows=round?[[T('首轮','First'),m.y],[T('再压','Repeat'),m.repeatY]]:[['X → Y',m.y],['Y → X',m.left]];
 const scale=Math.min(12,190/Math.max(...rows.map(([,g])=>bounds(g.output).w)),82/Math.max(...rows.map(([,g])=>bounds(g.output).h)));
 let out='';
 rows.forEach(([name,g],i)=>{
  const y=36+158*i,b=bounds(g.output),current=i===(m.ch===3?+(slot>=4):round?+(slot>=4):+(slot===2||slot===1&&t>=.5));
  out+=panel(528,y-7,266,145,current?'#254b60':'#142d43')+label(661,y+12,name+'   '+size(b)+' = '+b.area,current?gold:dim,17);
  for(const [j,r] of g.output.entries()){
   const x=661+(r.x-b.w/2)*scale,top=y+121-(r.y+r.h)*scale,w=r.w*scale,h=r.h*scale;
   out+=rect(x,top,w,h,colors[j],'rx="2"')+label(x+w/2,top+h/2,id(j),ink,14);
  }
 });
 return out;
}
export function scene(rs,m,slot,focus,t=1,T=(a,b)=>a){
 const key=m.keys[slot],ch=m.ch;
 let out=ch===0?projection(rs,m.gap,T):ch<=2?constraintGraph(m.x,key,m,t,T):comparisons(m,slot,T,t);
 if((ch===0&&slot<m.keys.length-2)||(ch===1&&slot===0)){
  rs.forEach((r,i)=>{
   const y=Y(r.y+r.h);
   const w=key==='look'?Math.min(1,Math.max(.01,t*2.7-i))*19:19;
   out+=group(rect(X(0),y,w*dx,r.h*dy,colors[i]),.12)+line(31+i*5,y,31+i*5,Y(r.y),colors[i],4);
  });
  const lo=Math.max(...rs.map(r=>r.y)),hi=Math.min(...rs.map(r=>r.y+r.h));
  if(hi>=lo&&!(key==='look'&&t<.65))out+=group(rect(X(0),Y(hi)-1,19*dx,Math.max(3,(hi-lo)*dy),gold),.33);
 }
 for(const [i,r] of m.rects.entries()){
  if(r.x!==rs[i].x||r.y!==rs[i].y)out+=rect(X(r.x),Y(r.y+r.h),r.w*dx,r.h*dy,'none','stroke="#7690aa" stroke-width="1.6" stroke-dasharray="5 5"');
 }
 if(['five','four','wrong','max'].includes(key)){
  const x=key==='wrong'||key==='four'?4:5,c=x===4?'#ff9283':gold;
  out+=line(X(x),Y(0),X(x),Y(11),c,2,'stroke-dasharray="5 4"')+badge(X(x),Y(11.7),'x = '+x,c);
  if(key==='wrong')out+=rect(X(4),Y(7),4*dx,3*dy,red,'fill-opacity=".24" stroke="'+red+'" stroke-width="3" stroke-dasharray="5 3"');
 }
 if(['rule','ab','third','weight','redundant','safe','order','repeat','improve','check'].includes(key)){
  const k=Math.min(rs.length-1,Math.floor(t*rs.length));
  const i=key==='ab'?0:key==='improve'?2:k;
  const r=rs[i];
  out+=opacity(rect(X(r.x)-4,Y(r.y+r.h)-4,r.w*dx+8,r.h*dy+8,'none','stroke-width="3" stroke="'+gold+'" rx="8"'),.72+.26*Math.sin(6*Math.PI*t));
 }
 if(ch>=3&&['xy','different','same','area','compareArea','paradox','second','end','limits'].includes(key)){
  const b=bounds(rs);
  out+=rect(X(0),Y(b.h),b.w*dx,b.h*dy,'none','stroke="'+gold+'" stroke-width="2" stroke-dasharray="6 3"');
 }
 for(const i of rs.map((_,j)=>j).sort((a,b)=>Number(a===focus)-Number(b===focus))){
  const r=rs[i],w=r.w*dx,h=r.h*dy,x=X(r.x),y=Y(r.y+r.h);
  if(['node','topology','general','proof'].includes(key)&&i===m.x.order[Math.min(2,Math.floor(t*3))]){
   out+=line(x-2,Y(0),x-2,y-12,gold,3)+label(x+13,y-13,id(i),gold,16);
  }
  out+='<g data-piece="'+i+'" transform="translate('+X(r.x)+' '+Y(r.y+r.h)+')">'+
   rect(0,0,w,h,colors[i],'rx="6" stroke="'+(i===focus?'white':'#183349')+'" stroke-width="2"')+
   label(w/2,h/2-9,id(i),ink,25)+label(w/2,h/2+15,size(r),ink,15)+'</g>';
 }
 return out;
}
