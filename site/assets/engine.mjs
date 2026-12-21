export const initial=()=>({x:[0,8,16],y:[2,2,1],w:4,gap:1,omit:false});
export const examples=[initial(),{...initial(),gap:4},{...initial(),x:[0,5,10],gap:2},{...initial(),omit:true}];
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
// In this ordered row, each left edge has an anchor and at most one
// spacing predecessor. Record the relaxation, not just the final position.
function longest(widths,gaps){
 const dist={S:0},trace=[];
 function visit(node,incoming){
  const candidates=incoming.map(([from,weight])=>({from,weight,value:dist[from]+weight}));
  const value=Math.max(...candidates.map(c=>c.value));
  dist[node]=value;trace.push({node,candidates,value});
 }
 for(let k=0;k<3;k++){
  const id='ABC'[k],bounds=[['S',0]];
  if(k)bounds.push(['R'+'ABC'[k-1],gaps[k-1]]);
  visit('L'+id,bounds);visit('R'+id,[['L'+id,widths[k]]]);
 }
 return {trace,x:[dist.LA,dist.LB,dist.LC]};
}
export function solve(s){
 const widths=[4,s.w,4],heights=[3,3,5];
 const initialLeft=Math.min(4,s.x[0]),initialRight=Math.max(16,s.x[2]+4);
 const start=initialRight-initialLeft, height=7-Math.min(...s.y);
 // All cells share a positive vertical projection. Adjacent edges suffice in this row.

 const gaps=[s.gap,s.omit?0:s.gap];
 const {trace,x}=longest(widths,gaps);
 const end=x[2]+4,finalHeight=7;
 const checks=[];
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
  const space=x[j]-x[i]-widths[i];
  checks.push({pair:'ABC'[i]+'–'+'ABC'[j],space,pass:space>=s.gap});
 }
 return {trace,widths,heights,initialLeft,initialRight,start,height,x,gaps,end,finalHeight,checks,
  legal:checks.every(q=>q.pass),improved:end<start||finalHeight<height};
}
export function edit(s,i,x,y,resize=false){
 const {widths}=solve(s);
 if(resize){s.w=clamp(x,2,Math.min(6,s.x[2]-s.x[1]));return}
 s.x[i]=clamp(x,i?s.x[i-1]+widths[i-1]:0,(i<2?s.x[i+1]:24)-widths[i]);
 if(i!==2)s.y[i]=clamp(y,1,3);
}
export function sequence(s,m){
 const decreased=m.start>m.end;
 return [
 ['intro','measure','start'+m.start,'goal','bounds','initialWire','gapMeasure','spare'],
 ['row','geometry','gap'+s.gap,'middle'+s.w,'graph','weight','rigid',s.omit?'omitExplain':'transitive'],
 ['source','relax','edge','leftB'+m.x[1],'middleEdge',s.omit?'fault':'chain','leftC'+m.x[2],'end'+m.end,'proof','attain','complexity'],
 ['whyY','yTest','y','floor','yGraph','wireBefore','wire',m.end>12?'wireMore':m.end<12?'wireLess':'wireSame','height'],
 ['check','independent','checkAB','checkAC','checkBC',m.legal?'valid':'invalid','separate'],
 ['end'+m.end,'sensitivity','derivative','area',decreased&&m.end*7>m.start*m.height?'paradox':'challenge','limits',
  decreased?'smaller':m.start===m.end?'same':'bigger',m.legal?'finish':'fix']
 ];
}
