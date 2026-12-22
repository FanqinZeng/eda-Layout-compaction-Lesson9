import {init,solve,ids,describeChange} from './compact2d.mjs';
import {blocks,background,grid,graphSvg,explain} from './experiment.mjs?v=4';
import {clamp} from './plot.mjs';

const $=id=>document.getElementById(id),svg=$('diagram'),synth=window.speechSynthesis;
const history=[],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let state=init(),model=solve(state),step=0,edit=null;
let playing=false,spoken=!!(synth&&window.SpeechSynthesisUtterance),token=0,timer;
let drag=null,pending=0,gridKey='',motion=0,pose=null,animation=0;
const current=()=>model.frames[step];
const rounded=rects=>rects.map(r=>({...r,x:Math.round(r.x),y:Math.round(r.y)}));

function paint(rects,extent){
 pose=rects;
 $('cells').innerHTML=blocks(rects,extent,state.pick,current(),model);
}
function render(animate=false){
 const frame=current(),extent=drag?.extent||model.extent;
 const key=extent.x+'/'+extent.y;
 const from=pose,to=frame.rects;
 cancelAnimationFrame(animation);
 const slide=animate&&from&&key===gridKey&&!reduced.matches&&!drag;
 if(key!==gridKey){$('grid').innerHTML=background(extent);gridKey=key}
 if(drag){
  paint(to.map((r,i)=>i===drag.i?drag.preview:r),extent);
 }else if(slide&&to.some((r,i)=>from[i].x!==r.x||from[i].y!==r.y)){
  motion=performance.now();
  const mix=(a,b,t)=>a+(b-a)*t;
  function tick(now){
   const t=clamp((now-motion)/440,0,1),u=t*t*(3-2*t);
   paint(t===1?to:to.map((r,i)=>({...r,x:mix(from[i].x,r.x,u),y:mix(from[i].y,r.y,u)})),extent);
   if(t<1)animation=requestAnimationFrame(tick);
  }
  tick(motion);
 }else paint(to,extent);
 const view=explain(state,model,step,edit,drag);
 for(const id of ['phase','formula','graphTitle','sentence','detail'])$(id).textContent=view[id];
 const chart=graphSvg(frame.graph,frame,state.pick);
 $('graph').setAttribute('viewBox','0 0 840 '+chart.H);
 $('graph').innerHTML=chart.html;
 $('working').innerHTML=view.work;
 $('stats').innerHTML=view.stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 if(!drag)$('params').innerHTML=view.params;
 else{
  $('params').querySelector('[name=pick]').value=ids[state.pick];
  $('params').querySelector('[name=width]').value=state.rects[state.pick].w;
 }
 $('position').max=model.frames.length-1;$('position').value=step;
 $('run').textContent=playing?'Ⅱ 暂停':step===model.frames.length-1?'↻ 重演':'▶ 播放';
 $('back').disabled=!step;$('forward').disabled=step===model.frames.length-1;
 $('speak').textContent=spoken?'语音开':'仅字幕';
 $('speak').disabled=!synth;
 $('undo').disabled=!history.length;
 const stage=step===0?0:step<12?1:step<24?12:24;
 for(const b of $('stages').children)b.classList.toggle('on',+b.dataset.step===stage);
}
function stop(){
 token++;clearTimeout(timer);playing=false;synth?.cancel();
}
function narrate(){
 const id=++token,words=$('sentence').textContent;
 const silence=()=>{timer=setTimeout(end,clamp(words.length*68,1800,5300))};
 function end(){
  if(id!==token)return;
  ++token;clearTimeout(timer);
  if(step===model.frames.length-1){stop();render();return}
  step++;render(true);narrate();
 }
 if(!spoken){silence();return}
 function fallback(){
  if(id!==token)return;
  u.onend=u.onerror=null;clearTimeout(timer);spoken=false;$('speak').textContent='仅字幕';
  synth.cancel();silence();
 }
 const u=new SpeechSynthesisUtterance(words);
 u.lang='zh-CN';u.rate=1.08;
 u.onend=end;u.onerror=fallback;
 timer=setTimeout(fallback,Math.max(8500,words.length*500));
 try{synth.speak(u)}catch{fallback()}
}
function go(n,autoplay=false,smooth=true,delay=0){
 if(drag)return;
 stop();step=clamp(n,0,model.frames.length-1);
 playing=autoplay;render(smooth);
 if(playing){if(delay)timer=setTimeout(narrate,delay);else narrate()}
}
function remember(snapshot){
 history.push(snapshot);if(history.length>50)history.shift();
}
const snapshot=()=>({state,step,edit});
function commit(old,kind,resume){
 remember(old);
 edit=describeChange(old.state,solve(old.state),state,model,kind);
 go(0,resume,false,350);
}
function editVisible(kind,change){
 if(drag)return;
 const old=snapshot();
 const resume=$('auto').checked;
 state={...state,rects:rounded(pose)};
 change(state);
 model=solve(state);
 commit(old,kind,resume);
}
$('run').onclick=()=>go(!playing&&current().kind==='finish'?0:step,!playing);
$('back').onclick=()=>go(step-1);
$('forward').onclick=()=>go(step+1);
$('position').oninput=e=>go(+e.target.value,false,false);
$('restart').onclick=()=>go(0);
$('speak').onclick=()=>{spoken=!spoken;go(step,playing)};
$('restore').onclick=()=>{
 if(drag)return;
 remember(snapshot());edit=null;state=init();model=solve(state);go(0,false,false);
};
$('undo').onclick=()=>{
 if(drag||!history.length)return;
 const prev=history.pop();state=prev.state;model=solve(state);edit=prev.edit;go(prev.step,false,false);
};
for(const id of ['stages','working'])$(id).onclick=e=>{
 const n=e.target.dataset.step;if(n!=null)go(+n,playing);
};
$('params').onchange=e=>{
 const {name,value}=e.target;
 if(drag)return;
 if(name==='pick'){state={...state,pick:ids.indexOf(value)};render();return}
 editVisible(name==='gap'?'gap':'resize',s=>{
  if(name==='gap')s.gap=+value;else s.rects[s.pick].w=+value;
 });
};

// A gesture starts from the exact painted pose, even in the middle of a tween.
// Freeze the scale and re-solve only on integer crossings. Never use a stale
// frame from the initial layout as the next input.
svg.onpointerdown=e=>{
 const {drag:body,resize}=e.target.dataset;
 if(drag||!e.isPrimary||e.button||body==null&&resize==null)return;
 e.preventDefault();svg.setPointerCapture(e.pointerId);svg.focus({preventScroll:true});
 const i=+(body??resize);
 const extent=model.extent;
 drag={pointer:e.pointerId,i,old:snapshot(),base:pose,extent,resize:resize!=null,
  scale:svg.getScreenCTM().a,x:e.clientX,y:e.clientY,resume:playing,marker:''};
 cancelAnimationFrame(animation);stop();
};
function sample(e){
 const d=drag;
 d.ox=(e.clientX-d.x)/d.scale;d.oy=(e.clientY-d.y)/d.scale;
}
function preview(){
 pending=0;
 const d=drag;if(!d)return;
 if(!d.moved&&Math.hypot(d.ox,d.oy)*d.scale<1.5)return;
 d.moved=true;svg.classList.add('busy');
 const {dx,dy,X,Y}=grid(d.extent),b=d.base[d.i],r={...b};
 if(d.resize)r.w=clamp(b.w+d.ox/dx,2,8);
 else{
  r.x=clamp(b.x+d.ox/dx,0,d.extent.x-r.w);
  r.y=clamp(b.y-d.oy/dy,0,d.extent.y-r.h);
 }
 d.preview=r;
 const snapped={x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.w),h:r.h};
 const key=[snapped.x,snapped.y,snapped.w].join('/');
 if(key===d.marker){
  const el=$('cells').querySelector('[data-cell="'+d.i+'"]');
  if(!d.resize)el.setAttribute('transform','translate('+X(r.x)+' '+Y(r.y+r.h)+')');
  else paint(state.rects.map((v,i)=>i===d.i?r:v),d.extent);
  return;
 }
 d.marker=key;
 state={...d.old.state,rects:rounded(d.base),pick:d.i};
 state.rects[d.i]=snapped;step=0;model=solve(state);render();
}
svg.onpointermove=e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 sample(e);if(!pending)pending=requestAnimationFrame(preview);
};
function release(e){
 if(!drag||drag.pointer!==e.pointerId)return;
 cancelAnimationFrame(pending);pending=0;
 const valid=e.type==='pointerup';
 if(valid){sample(e);preview()}
 const d=drag;drag=null;svg.classList.remove('busy');
 const oldRect=rounded(d.base)[d.i],newRect=state.rects[d.i];
 if(valid&&d.moved&&['x','y','w'].some(k=>oldRect[k]!==newRect[k])){
  commit(d.old,d.resize?'resize':'move',$('auto').checked);
 }else{
  state={...d.old.state,pick:valid?d.i:d.old.state.pick};model=solve(state);edit=d.old.edit;
  go(d.old.step,d.resume);
 }
}
svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=release;
svg.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key];
 if(!delta||drag)return;
 e.preventDefault();
 const [x,y]=delta;
 editVisible('move',s=>{
  const r=s.rects[s.pick];
  r.x=clamp(r.x+x,0,model.extent.x-r.w);r.y=clamp(r.y+y,0,model.extent.y-r.h);
 });
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!drag)go(step)});
window.addEventListener('pagehide',stop);
render();
