import {pass,clearance,bounds} from './compact2d.mjs';
import {line,rect,label,mix,dim,group} from './svg.mjs';
export const presets=()=>[[3,3,14,4],[6,7,6,1],[3,2,12,5],[2,1,13,8],[2,1,12,1]].map(([x,y,u,v],i)=>({
 rects:[{x,y,w:4,h:3},{x:u,y:v,w:3,h:3},...(i===4?[{x:5,y:8,w:4,h:3}]:[])],gap:1
}));
export const titles=[['左右并排','Side by side'],['上下叠放','Stacked'],['边界相接','Just touching'],['斜向错开','Staggered'],['三块组合','Combine three']];
export const dx=38,dy=25,X=x=>60+dx*x,Y=y=>324-dy*y;
export function calculate(s,ch){
 const x=pass(s.rects,s.gap,'x'),y=pass(x.output,s.gap,'y');
 if(ch===4)return {keys:[s.edited?'gap'+s.gap:'combine','compare','across',!y.edges.length?'allrow':!x.edges.length?'allcol':'down','rule'],side:!y.edges.length,separation:0,x,y,before:bounds(s.rects),after:bounds(y.output)};
 const separation=clearance(...s.rects,'y'),side=separation<s.gap;
 const reason=separation<0?'overlap':separation===0?'border':side?'narrow':'separate';
 const head=s.edited?'gap'+s.gap:['intro','up','touch','offset'][ch];
 const keys=[head,reason,side?x.order[0]===0?'leftA':'leftB':'stacked',
  side?'floor':y.order[0]===0?'lowA':'lowB',ch===3?'rule':side?'resultX':'resultY'];
 return {keys,side,separation,x,y,before:bounds(s.rects),after:bounds(y.output)};
}
export function pose(m,slot,t){
 const phase=k=>slot<k?0:slot>k?1:t*1.35;
 return m.x.input.map((r,i)=>({...r,x:mix(r.x,m.x.output[i].x,phase(2)),y:mix(r.y,m.y.output[i].y,phase(3))}));
}
export function background(){
 let out='';
 for(let i=0;i<=19;i++){
  out+=line(X(i),Y(0),X(i),Y(12),i%2?'#20364b':'#33516b',1);
  if(i%2===0)out+=label(X(i),345,i,'#91a9bc',15);
 }
 for(let i=0;i<=12;i++){
  out+=line(X(0),Y(i),X(19),Y(i),i%2?'#20364b':'#33516b',1);
  if(i%2===0)out+=label(28,Y(i),i,'#91a9bc',15);
 }
 return out;
}
const colors=['#91bbff','#84e9cf','#c3adff'],gold='#ffd283';
export function scene(rs,m,slot,focus){
 let out='';
 if(slot===1){
  rs.forEach((r,i)=>{
   const top=Y(r.y+r.h),bottom=Y(r.y);
   out+=group(rect(X(0),top,19*dx,3*dy,colors[i]),.1)+line(48+i*7,top,48+i*7,bottom,colors[i],5);
  });
  const lo=Math.max(...rs.map(r=>r.y)),hi=Math.min(...rs.map(r=>r.y+r.h));
  if(rs.length===2&&hi>=lo)out+=group(rect(X(0),Y(hi)-1,19*dx,Math.max(3,(hi-lo)*dy),gold),.38);
  else if(rs.length===2)out+=line(X(9),Y(lo),X(9),Y(hi),gold,3,'stroke-dasharray="4 3"');
 }
 if(slot>=2)for(const r of m.x.input)out+=rect(X(r.x),Y(r.y+r.h),r.w*dx,r.h*dy,'none','stroke="#7690aa" stroke-width="2" stroke-dasharray="5 5"');
 if(slot===2||slot===3)rs.forEach((r,i)=>{
  const dest=(slot===2?m.x:m.y).output[i];
  const cx=X(r.x+r.w/2),cy=Y(r.y+r.h/2),tx=X(dest.x+r.w/2),ty=Y(dest.y+dest.h/2);
  out+=line(cx,cy,tx,ty,gold,3,'stroke-dasharray="7 4"');
 });
 if(slot===4&&rs.length===2){
  if(m.side){
   const [a,b]=m.x.order.map(i=>rs[i]);
   out+=dim(X(a.x+a.w),X(b.x),Y(4),b.x-a.x-a.w,gold);
   for(const x of [a.x+a.w,b.x])out+=line(X(x),Y(4),X(x),Y(3),gold,1.5);
  }else{
   const [a,b]=m.y.order.map(i=>rs[i]),u=Y(a.y+a.h),v=Y(b.y);
   out+=line(X(5),u,X(5),v,gold,2)+label(X(5)+19,(u+v)/2,b.y-a.y-a.h,gold,19);
   for(const y of [u,v])out+=line(X(3),y,X(5)+6,y,gold,1.5);
  }
 }
 for(const i of rs.map((_,j)=>j).sort((a,b)=>Number(a===focus)-Number(b===focus))){
  const r=rs[i],x=X(r.x),y=Y(r.y+r.h),w=r.w*dx,h=r.h*dy;
  out+='<g data-piece="'+i+'" transform="translate('+x+' '+y+')">'+
   rect(0,0,w,h,colors[i],'rx="7" stroke="'+(i===focus?'white':'#183349')+'" stroke-width="2"')+
   label(w/2,h/2-10,'ABC'[i],'#102336',27)+label(w/2,h/2+16,r.w+' × '+r.h,'#183349',16)+'</g>';
 }
 return out;
}
