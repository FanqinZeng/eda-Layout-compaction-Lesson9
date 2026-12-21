import {vertex} from './derivation.mjs?v=2';
import {grid,dim,label,rect,line,boxHit,handle,ease,mix,select,values,pulse,group,badge} from './svg.mjs?v=2';
export const dx=30,dy=29;
const X=x=>52+dx*x,Y=y=>332-dy*y;
export const background=grid(X,Y,10);
export const initialFocus=1;
export const origin=(s,i)=>[s.x[i],s.y[i],s.w];
export const cue=(s,m,old,i)=>s.omit&&!old.omit?'omitExplain':i===1&&s.x[1]!==old.x[1]?'sensitivity':s.gap!==old.gap?'gap'+s.gap:s.w!==old.w?'middle'+s.w:m.start!==Math.max(16,old.x[2]+4)-Math.min(4,old.x[0])?'start'+m.start:'end'+m.end;
export const status=(s,m)=>m.start+' → '+m.end+'  /  Δ '+(m.end-m.start);
export function inputs(s,T,i){
 return select('focus',T('单元','Cell'),['A','B','C'],'ABC'[i])+select('gap',T('最小间距','Min gap'),values(4),s.gap)+select('w',T('B 宽度','B width'),values(Math.min(6,s.x[2]-s.x[1]),2),s.w)+
 '<label><input type="checkbox" data-param="omit" id="omit" '+(s.omit?'checked':'')+'>'+T('漏掉 B–C 间距','Omit B–C gap')+'</label>';
}
export function change(s,id,v){s[id]=v}
export const names='ABC';
export function frame(s,m,shot,t,i,T,settling){
 const {ch,key,response}=shot;
 // Stage positions are monotone across consecutive sentences. Only the
 // named transitions move the cells. A feedback clip holds its destination.
 const step=shot.follow||key;
 const u=response?0:t;
 const a=ch<2?0:ch>2?1:step==='source'||step==='relax'?0:
  step==='edge'?.5*ease(u*1.3):step.startsWith('leftB')||step==='middleEdge'?.5:
  step==='chain'||step==='fault'?.5+.5*ease(u*1.3):1;
 const y=ch<3?0:ch>3?1:['whyY','yTest'].includes(step)?0:step==='y'?ease(u*1.3):1;
 const wire=ch<3?0:ch>3?1:step==='wire'?ease(u*1.4):['wireMore','wireSame','wireLess','height'].includes(step)?1:0;
 const moving=ch>=2||response;
 const xs=s.x.map((v,k)=>mix(v,m.x[k],k===1?2*a:k===2?2*a-1:a*2)),ys=s.y.map(v=>mix(v,0,y));
 const widths=m.widths.slice();
 if(settling){
  const u=(performance.now()-settling.now)/240;
  settling.boxes.forEach(([x,b,w],k)=>{
   xs[k]=mix((x-52)/dx,xs[k],u);ys[k]=mix((332-b)/dy,ys[k],u);
   widths[k]=mix(w/dx,widths[k],u);
  });
 }
 let art='',targets='',pins='';
 const hue=['#84b7ff','#81e8c6','#c2aaff'],amber='#ffcf74';
 if(moving)for(let k=0;k<3;k++)art+=rect(X(s.x[k]),Y(s.y[k]+m.heights[k]),m.widths[k]*dx,m.heights[k]*dy,'none','stroke="#8194aa" stroke-dasharray="5 5" stroke-width="1.5"');
 const wl=mix(4,0,a*2),wr=mix(mix(16,12,a*2),m.end,wire);
 art+=line(X(wl),Y(7),X(wr),Y(7),amber,5)+label(X(wl)+34,Y(7)-17,'W · M1',amber,16);
 for(const z of [wl,wr])art+=rect(X(z)-5,Y(7)-5,10,10,amber);
 if(ch===3||ch===5)for(const v of [0,m.end])art+=line(X(v),Y(0),X(v),Y(7),amber,1.6,'stroke-dasharray="5 5"');
 for(let k=0;k<3;k++){
  const x=X(xs[k]),b=Y(ys[k]),w=widths[k]*dx,h=m.heights[k]*dy,c=hue[k];
  art+='<g data-block="'+k+'">'+rect(x,b-h,w,h,c,'rx="5"')+rect(x+4,b-h+4,w-8,h-8,'none','rx="3" stroke="#162c3d" opacity=".32"');
  if(i===k)art+=rect(x-3,b-h-3,w+6,h+6,'none','stroke="white" stroke-width="2" rx="7"');
  art+=label(x+w/2,b-h/2-10,names[k],'#10263e',28)+label(x+w/2,b-h/2+17,m.widths[k]+'×'+m.heights[k],'#18304c',16)+'</g>';
  if(ch===2&&!response){
   const j=vertex(key,t);
   if(Math.floor(j/2)===k){
    const edge=x+(j%2?w:0);
    art+=line(edge,b-h,edge,b,amber,6)+badge(Math.max(49,Math.min(772,edge)),b+25,m.trace[j].node+' '+m.trace[j].value,amber);
   }
  }
  targets+=boxHit(x,b-h,w,h,k);
  if(k===1)pins+=handle(x+w,b-h/2,k);
  if(k<2){
   const lo=x+w,hi=X(xs[k+1]),v=Number(((hi-lo)/dx).toFixed(1)),col=v<s.gap?'#ff8a79':amber;
   const markY=Y(6.4);
   if(!settling)art+=line(lo,b-h,lo,markY,col,1.4)+line(hi,Y(ys[k+1]+m.heights[k+1]),hi,markY,col,1.4)+dim(lo,hi,markY,v,col);
   if(!settling&&(ch===4||ch===1))art+=group(rect(lo,Y(5),Math.max(3,hi-lo),Y(1)-Y(5),col),.15+.3*pulse(t+k*.23));
  }
 }
 const min=Math.min(wl,xs[0]),max=Math.max(wr,xs[2]+4);
 art+=dim(X(min),X(max),Y(9.25),T('宽 ','W ')+Number((max-min).toFixed(1)),'#abeacc');
 if(key==='intro'||key.startsWith('middle')){
  const k=key==='intro'?Math.min(2,Math.floor(t*3)):1;
  art+=group(rect(X(xs[k])-6,Y(ys[k]+m.heights[k])-6,m.widths[k]*dx+12,m.heights[k]*dy+12,'none','stroke="#c4f4e0" stroke-width="3" rx="8"'),pulse(t));
 }
 if(ch===0||ch===5)art+=group(line(X(min),Y(9),X(min+(max-min)*ease(t*1.4)),Y(9),amber,3),.9);
 if(ch>=4&&!settling)art+=badge(X(21.5),Y(8),m.legal?'PASS':'FAIL',m.legal?'#87ebbf':'#ff9783');
 const formula=[T('输入宽度 ','Input width ')+m.start,'A → B → C   ·   g ≥ '+s.gap,'4 + '+s.gap+' + '+s.w+' + '+m.gaps[1]+' + 4 = '+m.end,'W  [0, '+m.end+']   ·   y = 7',m.checks.filter(q=>!q.pass).map(q=>q.pair+' < '+s.gap).join(' ')||'3 / 3   PASS',m.start+' × '+m.height+' → '+m.end+' × 7'][ch];
 return {art,targets:targets+pins,formula:response?status(s,m):formula};
}
