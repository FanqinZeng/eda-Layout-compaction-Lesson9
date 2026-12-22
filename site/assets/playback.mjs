// A single audio clock drives the geometry, captions and timeline. No video seeking.
export function clock(render,notice,bank="voice"){
 let ctx,node,timer,frame,token=0,epoch=0,anchor=0,run=false,waiting=false,silent=false;
 let time=0,duration=0,rate=1,shots=[],lang='zh',buffer=null,track=null;
 const tracks=new Map();
 const now=()=>buffer?ctx.currentTime:performance.now()/1000;
 function locate(){
  return shots.findIndex(q=>time<q.until-1e-6);
 }
 function state(){
  const n=locate(),index=n<0?shots.length-1:n,q=shots[index];
  return {run,waiting,silent,time,duration,index,q,t:Math.min(1,Math.max(0,(time-q.start)/q.seconds)),ended:time>=duration};
 }
 function draw(){if(shots.length)render(state())}
 function stop(){
  ++token;cancelAnimationFrame(frame);clearTimeout(timer);
  if(node){node.disconnect();node.stop();node=null}
  if(run&&!waiting)time=Math.min(duration,anchor+(now()-epoch)*rate);
  run=waiting=false;
 }
 function pause(repaint=true){stop();if(repaint)draw()}
 function warm(){
  if(silent)return;
  try{
   ctx??=new AudioContext({sampleRate:24000});
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(!tracks.has(lang)){
    const id=lang;
    tracks.set(id,fetch('media/'+bank+'.'+id+'.mp3?v=6').then(r=>{
     if(!r.ok)throw Error('voice');
     return r.arrayBuffer();
    }).then(data=>ctx.decodeAudioData(data)).catch(()=>{tracks.delete(id);return null}));
   }
  }catch{}
 }
 function sound(q){
  if(node){node.stop();node.disconnect();node=null}
  if(!buffer)return;
  const elapsed=Math.max(0,time-q.start);
  const src=ctx.createBufferSource();
  src.buffer=buffer;src.playbackRate.value=rate;src.connect(ctx.destination);
  src.start(0,q.offset+elapsed,Math.max(0,q.seconds-elapsed));node=src;
 }
 function play(delay=0){
  stop();
  if(time>=duration-.001)time=0;
  const mine=token;
  warm();run=waiting=true;draw();
  timer=setTimeout(async()=>{
   const audio=silent?null:await tracks.get(lang);
   if(mine!==token)return;
   buffer=audio&&ctx.state==='running'?audio:null;
   if(!buffer&&!silent)notice('audio');
   waiting=false;epoch=now();anchor=time;
   let last=-1,prev=-1;
   function tick(){
    if(mine!==token)return;
    time=Math.min(duration,anchor+(now()-epoch)*rate);
    const index=locate();
    if(index<0){time=duration;stop();time=duration;draw();return}
    const changed=index!==last;
    if(changed){sound(shots[index]);last=index}
    if(prev<0||time-prev>.014||changed){draw();prev=time}
    frame=requestAnimationFrame(tick);
   }
   tick();
  },delay);
 }
 function seek(t,go=run){
  stop();time=Math.min(duration,Math.max(0,t));
  if(go&&time<duration)play();else draw();
 }
 function replace(list,language,index,idx=0,portion=0){
  stop();lang=language;track=index;duration=0;
  shots=list.map(q=>{
   const [offset,n]=track.clips[q.key],seconds=n/track.rate,start=duration;
   duration+=seconds;
   return {...q,seconds,start,until:duration,offset:offset/track.rate};
  });
  const shot=shots[Math.min(idx,shots.length-1)];
  time=shot.start+portion*shot.seconds;draw();
 }
 function configure(mute,speed){
  const was=run;stop();rate=speed;silent=mute;if(was)play();else draw();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
 return {pause,play,warm,seek,replace,configure,state,get shots(){return shots}};
}
