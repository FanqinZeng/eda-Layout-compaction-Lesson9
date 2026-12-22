// Grid units, origin at bottom left. An independent check accepts a pair
// whenever one of its two signed axis clearances reaches the design gap.
export const ids=[...'ABCDEFGHIJK'];
export const init=()=>({
 rects:[
  [0,16,6,4],[0,9,3,4],[0,2,4,4],[10,12,4,6],[10,4,5,6],
  [20,16,4,4],[20,9,3,4],[20,2,5,4],[30,12,5,6],[30,4,4,6],[40,5,4,12]
 ].map(([x,y,w,h])=>({x,y,w,h})),
 gap:1,pick:1
});
const size={x:'w',y:'h'};
const other={x:'y',y:'x'};
export const clearance=(a,b,k)=>Math.max(a[k]-b[k]-b[size[k]],b[k]-a[k]-a[size[k]]);
export function violations(rs,gap){
 const bad=[];
 rs.forEach((a,i)=>rs.slice(i+1).forEach((b,k)=>{
  if(clearance(a,b,'x')<gap&&clearance(a,b,'y')<gap)bad.push([i,i+1+k]);
 }));
 return bad;
}
export function bounds(rs){
 const span=k=>Math.max(...rs.map(r=>r[k]+r[size[k]]))-Math.min(...rs.map(r=>r[k]));
 const w=span('x'),h=span('y');
 return {w,h,area:w*h};
}
export function pass(rects,gap,axis){
 const cross=other[axis],length=size[axis];
 // Left/bottom edge, then perpendicular coordinate and ID for ties.
 const order=rects.map((_,i)=>i).sort((i,j)=>rects[i][axis]-rects[j][axis]||
  rects[i][cross]-rects[j][cross]||i-j);
 const nodes=[],edges=[];
 for(const [at,i] of order.entries()){
  // Walk backwards. An earlier predecessor reachable through a retained
  // one is implied: all intermediate dimensions and gaps are positive.
  const ancestors=new Set(),candidates=[];
  for(let p=at-1;p>=0;p--){
   const j=order[p],separation=clearance(rects[i],rects[j],cross);
   if(separation>=gap||ancestors.has(j))continue;
   const start=nodes[j].value,weight=rects[j][length]+gap;
   const edge={from:j,to:i,separation,start,weight,value:start+weight};
   candidates.push(edge);edges.push(edge);
   ancestors.add(j);
   for(const k of nodes[j].ancestors)ancestors.add(k);
  }
  const value=Math.max(0,...candidates.map(e=>e.value));
  const best=candidates.filter(e=>e.value===value).map(e=>e.from);
  const paths=best.length?best.flatMap(j=>nodes[j].paths.map(p=>[...p,i])):[[i]];
  const rank=Math.max(0,...candidates.map(e=>nodes[e.from].rank+1));
  nodes[i]={i,at,ancestors,candidates,best,paths,value,rank,end:value+rects[i][length]};
 }
 const span=Math.max(...nodes.map(v=>v.end));
 const paths=nodes.filter(v=>v.end===span).flatMap(v=>v.paths);
 const output=rects.map((r,i)=>({...r,[axis]:nodes[i].value}));
 return {axis,cross,length,order,nodes,edges,span,paths,output,input:rects};
}
export function solve(s){
 const x=pass(s.rects,s.gap,'x'),y=pass(x.output,s.gap,'y');
 const frames=[];
 for(const graph of [x,y]){
  let rects=graph.input;
  frames.push({graph,rects,kind:'build'});
  for(const i of graph.order){
   rects=rects.map((r,j)=>j===i?graph.output[i]:r);
   frames.push({graph,rects,kind:'place',i});
  }
 }
 frames.push({graph:y,rects:y.output,kind:'finish'});
 const before=bounds(s.rects),after=bounds(y.output);
 const startBad=violations(s.rects,s.gap),endBad=violations(y.output,s.gap);
 const max=(k,min)=>Math.max(min,...[s.rects,x.output,y.output].flatMap(rs=>rs.map(r=>r[k]+r[size[k]])));
 const extent={x:4*Math.ceil(max('x',52)/4),y:4*Math.ceil(max('y',28)/4)};
 return {x,y,frames,before,after,startBad,endBad,extent};
}
export const edgesOf=(graph,i)=>graph.edges.filter(e=>e.from===i||e.to===i)
 .map(e=>ids[e.from]+'→'+ids[e.to]);
export function describeChange(oldState,oldModel,s,model,kind){
 const i=s.pick,a=oldState.rects[i],b=s.rects[i];
 const lead=kind==='gap'?'最小间距改为 '+s.gap:kind==='resize'?
  ids[i]+' 的宽度从 '+a.w+' 改为 '+b.w:
  ids[i]+' 移到了横坐标 '+b.x+'，纵坐标 '+b.y;
 const delta=['x','y'].map(axis=>{
  const prev=edgesOf(oldModel[axis],i),next=edgesOf(model[axis],i);
  return {axis,add:next.filter(e=>!prev.includes(e)),remove:prev.filter(e=>!next.includes(e))};
 });
 const change=delta.find(d=>d.add.length||d.remove.length);
 const edge=change&&(change.add[0]||change.remove[0]);
 const reason=kind==='gap'?'两轮都按新间距重新建图':change?
  (change.axis==='x'?'横向':'纵向')+(change.add.length?'新增':'移除')+'了 '+edge.replace('→',' 到 ')+' 的约束':
  '与它直接相连的边没有变';
 return {lead,reason,delta};
}
