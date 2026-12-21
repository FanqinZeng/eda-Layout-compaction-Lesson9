export const initial=()=>({x:[0,8,16],y:[2,2,1],w:4,gap:1,omit:false});
export const examples=[initial(),{...initial(),gap:4},{...initial(),x:[0,5,10],gap:2},{...initial(),omit:true}];
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
export function solve(s){
 const widths=[4,s.w,4],heights=[3,3,5];
 const initialLeft=Math.min(4,s.x[0]),initialRight=Math.max(16,s.x[2]+4);
 const start=initialRight-initialLeft, height=7-Math.min(...s.y);
 // All cells share a positive vertical projection. Adjacent edges suffice in this row.
 const x=[0];
 const gaps=[s.gap,s.omit?0:s.gap];
 for(let i=0;i<2;i++)x.push(x[i]+widths[i]+gaps[i]);
 const end=x[2]+4,finalHeight=7;
 const checks=[];
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
  const space=x[j]-x[i]-widths[i];
  checks.push({pair:'ABC'[i]+'–'+'ABC'[j],space,pass:space>=s.gap});
 }
 return {widths,heights,initialLeft,initialRight,start,height,x,gaps,end,finalHeight,checks,
  legal:checks.every(q=>q.pass),improved:end<start||finalHeight<height};
}
export function edit(s,i,x,y,resize=false){
 const {widths}=solve(s);
 if(resize){s.w=clamp(x,2,Math.min(6,s.x[2]-s.x[1]));return}
 s.x[i]=clamp(x,i?s.x[i-1]+widths[i-1]:0,(i<2?s.x[i+1]:24)-widths[i]);
 if(i!==2)s.y[i]=clamp(y,1,3);
}
export function sequence(s,m){
 return [
 ['intro','measure','start'+m.start],
 ['row','gap'+s.gap,'middle'+s.w],
 ['edge',s.omit?'fault':'chain','end'+m.end],
 ['y','floor','wire','height'],
 ['check',m.legal?'valid':'invalid'],
 ['end'+m.end,m.start>m.end?'smaller':m.start===m.end?'same':'bigger',m.legal?'finish':'fix']
 ];
}
