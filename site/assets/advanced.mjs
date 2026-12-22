import {init,draw,solve,change,move,setup} from './experiment.mjs';
const $=id=>document.getElementById(id),svg=$('diagram'),synth=window.speechSynthesis;
let state=init(),step=0,frames=solve(state),playing=false,spoken=!!synth,token=0,timer,drag;
setup($);
function render(){
 const view=draw(state,frames,step);
 const before=new Map();
 const animate=!drag&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animate)for(const el of svg.querySelectorAll('[data-motion]'))before.set(el.dataset.motion,el.getBBox());
 svg.innerHTML=view.svg;
 if(before.size)for(const el of svg.querySelectorAll('[data-motion]')){
  const a=before.get(el.dataset.motion),b=el.getBBox();
  if(!a||a.x===b.x&&a.y===b.y)continue;
  el.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)'},{transform:'translate(0,0)'}],{duration:420,easing:'ease-out'});
 }
 for(const id of ['phase','formula','sentence','detail'])$(id).textContent=view[id];
 $('working').innerHTML=view.work;
 $('stats').innerHTML=view.stats.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 if(!drag)$('params').innerHTML=view.params;
 $('position').max=frames.length-1;$('position').value=step;
 $('run').textContent=playing?'Ⅱ 暂停':step===frames.length-1?'↻ 重演':'▶ 播放';
 $('back').disabled=step===0;$('forward').disabled=step===frames.length-1;
 $('speak').textContent=spoken?'语音开':'仅字幕';
 $('speak').disabled=!synth;
}
function stop(){
 token++;clearTimeout(timer);playing=false;synth?.cancel();
}
function advance(){
 const id=++token,words=$('sentence').textContent;
 function end(){
  if(id!==token)return;
  clearTimeout(timer);
  if(step===frames.length-1){stop();render();return}
  step++;render();advance();
 }
 if(!spoken){timer=setTimeout(end,1550);return}
 const u=new SpeechSynthesisUtterance(words);
 u.lang='zh-CN';u.rate=1.08;
 u.onend=end;
 u.onerror=()=>{if(id===token){spoken=false;render();clearTimeout(timer);timer=setTimeout(end,2100)}};
 timer=setTimeout(end,Math.max(8000,words.length*520));
 synth.speak(u);
}
function go(n,autoplay=false){
 stop();step=Math.min(frames.length-1,Math.max(0,n));
 playing=autoplay;render();if(playing)advance();
}
$('run').onclick=()=>go(!playing&&step===frames.length-1?0:step,!playing);
$('back').onclick=()=>go(step-1);
$('forward').onclick=()=>go(step+1);
$('position').oninput=e=>go(+e.target.value);
$('restart').onclick=()=>go(0);
$('speak').onclick=()=>{spoken=!spoken;go(step,playing)};
$('restore').onclick=()=>{state=init();frames=solve(state);go(0)};
$('params').onchange=e=>{
 const n=change(state,e.target.name,e.target.value,step);
 frames=solve(state);go(n,playing);
};
svg.onpointerdown=e=>{
 const target=e.target.closest('[data-drag]');if(!target||drag||!e.isPrimary||e.button)return;
 e.preventDefault();svg.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,i:+target.dataset.drag,old:structuredClone(state),x:e.clientX,y:e.clientY,
  scale:svg.getScreenCTM().a,resume:playing,at:step};
 stop();update(e);
};
function update(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;
 step=move(state,d.old,d.i,(e.clientX-d.x)/d.scale,(e.clientY-d.y)/d.scale,d.at);
 frames=solve(state);render();
}
svg.onpointermove=update;
svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(e.type==='pointerup')update(e);
 else{state=drag.old;step=drag.at}
 const resume=drag.resume;drag=null;delete state.preview;
 frames=solve(state);go(step,resume);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)go(step)});
window.addEventListener('pagehide',stop);
render();
