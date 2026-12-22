import {mint,gold,dim,box,line,text,select,range,clamp} from './plot.mjs';
const ids=[...'ABCDEFGHIJK'];
// Fixed columns preserve order. Every vertical band is tiled in each column,
// so all non-neighbor bounds are implied by the intervening columns.
const cells=[[0,0,4],[0,4,8],[0,8,12],[1,0,6],[1,6,12],[2,0,4],[2,4,8],[2,8,12],[3,0,6],[3,6,12],[4,0,12]];
export const init=()=>({widths:[6,3,4,4,5,4,3,5,5,4,4],gap:1,pick:1});
export function solve(s){
 const result=[];
 for(const [i,[col,a,b]] of cells.entries()){
  const candidates=[];
  cells.forEach(([c,y,z],j)=>{
   if(c===col-1&&Math.min(b,z)>Math.max(a,y)){
    candidates.push({j,value:result[j].x+s.widths[j]+s.gap});
   }
  });
  const x=Math.max(0,...candidates.map(p=>p.value));
  const best=candidates.filter(p=>p.value===x).map(p=>p.j);
  result.push({x,candidates,best,paths:best.length?best.flatMap(j=>result[j].paths.map(p=>p.concat(i))):[[i]]});
 }
 return [{},...result];
}
export function setup($){
 $('topic').textContent='COMPACTION   /   11 CELLS';
 $('heading').textContent='哪条路径决定最终宽度？';
 $('tip').textContent='拖动任一单元的右边缘改变宽度。上图按顺序向左压缩，下图用金色标出决定最终宽度的路径。';
 $('exercise').innerHTML='<b>试一试</b>　先拖到最后一步，再把 B 从 3 拉宽到 5，接着拉到 8。为什么第一次总宽不变，第二次会增加？观察 D 和 E 各自取了哪个前驱的下界。<br>本实验固定纵向位置和列顺序，仅求解横向压缩。相邻两列之间只有纵向投影正重叠的单元才连边，每条边的权重为前一个单元的宽度加最小间距。';
}
export function change(s,k,v,n){
 if(k==='pick')s.pick=ids.indexOf(v);
 if(k==='gap')s.gap=+v;
 if(k==='width')s.widths[s.pick]=+v;
 return n;
}
const unit=15;
export function move(s,old,i,dx,dy,n){
 s.pick=i;s.preview=clamp(old.widths[i]+dx/unit,2,8);s.widths[i]=Math.round(s.preview);
 return n;
}
export function draw(s,frames,n){
 const r=frames.slice(1),last=r.at(-1),width=last.x+s.widths[10],i=n-1,v=r[i];
 const start=40+s.widths[10],paths=last.paths;
 const input=select('单元','pick',ids,ids[s.pick])+select('宽度','width',range(2,8),s.widths[s.pick])+select('间距','gap',[1,2],s.gap);
 const name=j=>ids[j];
 const route=paths.map(p=>p.map(name).join(' → '));
 const active=new Set(paths.flat());
 let svg='';
 for(let j=0;j<=50;j+=5){
  const x=40+j*unit;
  svg+=line(x,30,x,207,'#29475e')+text(x,16,j,dim,14);
 }
 const point=j=>{const [c,a,b]=cells[j];return [85+167*c,248+12*(a+b)/2]};
 for(const [j,q] of r.entries()){
  const [x,y]=point(j);
  for(const {j:k} of q.candidates){
   const [a,b]=point(k);
   const win=q.best.includes(k)&&active.has(j);
   const c=win?gold:j===i?mint:'#496479';
   svg+=line(a+32,b,x-34,y,c,win?3:1.6);
   svg+='<path d="M '+(x-42)+' '+(y-5)+' l 10 5 -10 5 Z" fill="'+c+'"/>';
  }
 }
 for(const [j,[col,a,b]] of cells.entries()){
  const x=40+(j<n?r[j].x:10*col)*unit,y=32+14*a,w=(j===s.pick&&s.preview?s.preview:s.widths[j])*unit,h=14*(b-a)-4;
  const c=j===i?gold:j<n?mint:'#9ebbe4';
  svg+='<g data-motion="'+j+'">'+box(x,y,w,h,c,j===s.pick?'stroke="white" stroke-width="3"':'')+text(x+w/2-3,y+h/2,name(j),'#102336',18);
  svg+=line(x+w-4,y+9,x+w-4,y+h-9,'#244356',3)+box(x+w-13,y,16,h,'transparent','data-drag="'+j+'" class="stretch"')+'</g>';
  const [gx,gy]=point(j),ink=active.has(j)?gold:dim;
  svg+=box(gx-32,gy-18,64,36,j===i?gold:'#1d3951','stroke="'+ink+'" stroke-width="2"')+text(gx,gy,name(j)+' '+(j<n?r[j].x:'·'),j===i?'#102336':ink);
 }
 svg+=text(153,226,'约束图  ·  字母后为左坐标',dim,15)+text(663,226,'金色路径  ·  最终预测',gold,15);
 const terms=v?.candidates.map(({j,value})=>name(j)+'　'+r[j].x+' + '+s.widths[j]+' + '+s.gap+' = '+value)||[];
 let sentence='上面有十一块单元。从左到右处理，多个前驱会给出不同的起点。猜一猜，拉宽 B 会不会改变最终宽度？';
 if(v)sentence=!terms.length?name(i)+' 左边没有阻挡，可以直接放到坐标零。它的右边界是 '+s.widths[i]+'。':
  name(i)+' 的候选下界为 '+v.candidates.map(p=>p.value).join('、')+'。取最大值 '+v.x+'，由 '+v.best.map(name).join(' 和 ')+' 决定。'+(n===11?'加上自身宽度，最终宽度为 '+width+'。':'取更小的值会违反间距。');
 return {svg,params:input,phase:n?'第 '+n+' / 11 步 · 放置 '+name(i):'输入版图 · 11 个单元',formula:'x(v) = max [ x(u) + w(u) + g ]',
  sentence,stats:[['输入宽度',start],['最终宽度',width],['节省宽度',start-width],['关键路径数',paths.length]],
  detail:v?name(i)+' 的坐标下界':'拓扑顺序',
  work:(terms.length?terms.map(t=>'<p>'+t+'</p>').join(''):v?'源点给出的下界为 0':'A B C → D E → F G H → I J → K')+
   (v?'<strong>左边界 '+v.x+'　右边界 '+(v.x+s.widths[i])+'</strong>':'')+
   '<p>预测关键路径</p><strong>'+route.slice(0,3).join('<br>')+(paths.length>3?' 等':'')+'</strong>'};
}
