import {initial,solve,sequence,edit,examples} from './engine.mjs?v=2';
import {content,id,issue,file,modulePath} from './lesson.mjs?v=2';
import {background,frame,inputs,change,origin,dx,dy,initialFocus,names,cue,status} from './scene.mjs?v=2';
import {calculation} from './derivation.mjs?v=2';
import {clock} from './playback.mjs?v=2';
import {phrases} from './lines.mjs?v=2';
import {EXAMPLES} from '../python/examples.mjs';
const $=id=>document.getElementById(id),app=$('theater'),canvas=$('canvas'),pad=x=>String(x).padStart(2,'0');
const fmt=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
const comp=issue===84;
let lang=new URL(location.href).searchParams.get('lang')==='en'?'en':'zh';
const T=(a,b)=>lang==='zh'?a:b;
const indexes=Object.fromEntries(await Promise.all(['zh','en'].map(async k=>[k,await (await fetch('media/voice.'+k+'.json?v=2')).json()])));
let s=initial(),m=solve(s),copy,focus=initialFocus,drag,history=[],response=null,dual=false,muted=false,answers=[],list=[],visible=-1,lastTargets='';
function notice(key){
 $('message').textContent=key==='audio'?T('语音暂不可用，已切换为字幕演示。','Audio unavailable. Captions remain active.'):key;
}
const player=clock(render,notice);
function render({run,waiting,time,duration,index,q,t,ended}){
 if(drag)return;
 const v=frame(s,m,q,t,focus,T,settling);
 calculation(s,m,q,t,T);
 $('art').innerHTML=v.art;
 if(v.targets!==lastTargets){$('hits').innerHTML=v.targets;lastTargets=v.targets}
 $('formula').textContent=v.formula;
 $('seek').value=Math.round(time/duration*1000);
 $('clock').textContent=fmt(time)+' / '+fmt(duration);
 $('play').textContent=waiting?T('Ⅱ 载入中','Ⅱ Loading'):run?T('Ⅱ 暂停','Ⅱ Pause'):ended?T('↻ 再看一遍','↻ Replay'):time?T('▶ 继续','▶ Resume'):T('▶ 开始讲解','▶ Play');
 app.classList.toggle('talk',run&&!waiting&&!muted);
 if(index===visible)return;
 visible=index;
 app.dataset.phase=q.ch;app.dataset.cue=q.key;
 $('stageTitle').textContent=(q.response?T('已重算','Updated'):pad(q.ch+1))+'  /  '+copy.chapters[q.ch];
 $('caption').textContent=T(...phrases[q.key]);
 $('second').textContent=dual?phrases[q.key][T(1,0)]:'';
 $('count').textContent=pad(q.ch+1)+' / 06';
 for(const el of $('chapters').children)el.setAttribute('aria-current',+el.dataset.ch===q.ch);
 for(const el of $('lines').children)el.setAttribute('aria-current',+el.dataset.idx===index);
 for(const r of $('table').querySelectorAll('tr[data-go]'))r.classList.toggle('active',+r.dataset.go===q.ch);
 $('prev').disabled=index===0&&!time;
 $('next').disabled=index===list.length-1;
}
function showStats(){
 $('numbers').innerHTML=copy.stats.map(([a,b,bad])=>'<div><span>'+a+'</span><strong class="'+(bad?'bad':'')+'">'+b+'</strong></div>').join('');
}
function showQuiz(){
 $('questions').innerHTML=copy.quiz.map(([title,choices,correct,why],i)=>{
  const selected=answers[i];
  return '<article><h3>'+pad(i+1)+'　'+title+'</h3>'+choices.map((v,j)=>'<button data-question="'+i+'" data-answer="'+j+'" aria-pressed="'+(selected===j)+'" class="'+(selected===j?j===correct?'pass':'picked':'')+'">'+v+'</button>').join('')+
  (selected==null?'':'<p role="status">'+(selected===correct?T('正确。','Correct. '):T('再想一想。','Try again. '))+why+'</p>')+'</article>';
 }).join('');
}
$('questions').onclick=e=>{
 if(!e.target.dataset.question)return;
 const {question,answer}=e.target.dataset;
 answers[question]=+answer;showQuiz();
 $('questions').querySelector('[data-question="'+question+'"][data-answer="'+answer+'"]').focus({preventScroll:true});
};
function materials(){
 $('baseMode').textContent=T('← 基础短课','← Short lesson');$('baseMode').href='./?lang='+lang;
 $('advanced').textContent=T('进阶实验 · 自由布局 · 二维压缩 ↗','Advanced · Interactive 2D compaction (中文) ↗');
 const data={lessonNav:T('动画课堂','Lesson'),labNav:T('逐步核对','Inspect'),quizNav:T('自测','Quiz'),readNav:T('讲义','Notes'),
  lang:T('English','中文'),outline:T('演示步骤','Chapters'),liveTitle:T('当前版图 · 计算结果','LIVE RESULTS'),
  undo:T('撤销','Undo'),reset:T('重置','Reset'),jump:T('查看计算 ↓','Inspect ↓'),try:T('对照实验','Compare'),
  scriptTitle:T('逐句讲稿 · 点击定位','Transcript · jump to a line'),labTitle:T('核对当前计算','Inspect this run'),usePy:T('用 Python 复算 ↗','Run in Python ↗'),
  quizTitle:T('检查一下你的判断','Check your intuition'),readTitle:T('讲义与源数据','Notes and data'),codeTitle:T('阅读独立 Python 实现','Read the independent Python implementation'),
  resume:T('↑ 回到动画，继续当前布局','↑ Resume this layout'),export:T('下载当前结果 ↓','Save results ↓'),back:T('回到演示 ↑','Back to lesson ↑')};
 for(const [k,v] of Object.entries(data))$(k).textContent=v;
 for(const [k,title] of Object.entries({canvas:copy.tip,prev:T('上一句','Previous line'),next:T('下一句','Next line'),seek:T('播放进度','Seek'),full:T('全屏','Fullscreen'),cc:T('双语字幕','Bilingual captions'),speed:T('播放速度','Speed')})){
  $(k).setAttribute('aria-label',title);$(k).setAttribute('title',title);
 }
 $('mute').textContent=muted?T('静音','Muted'):T('语音','Voice');
 $('mute').setAttribute('aria-pressed',String(!muted));
 $('cc').setAttribute('aria-pressed',dual);
 document.documentElement.classList.toggle('pattern',!comp);
 document.documentElement.lang=T('zh-CN','en');document.title=copy.title+' · Layout Lab';
 $('kicker').textContent=copy.kicker;$('title').textContent=copy.title;$('tip').textContent=copy.tip;
 $('chapters').innerHTML=copy.chapters.map((n,i)=>'<button data-ch="'+i+'"><span>'+pad(i+1)+'</span>'+n+'<small></small></button>').join('');
 $('articles').innerHTML=copy.articles.map(([a,b])=>'<article><h3>'+a+'</h3><p>'+b+'</p></article>').join('');
 const gh='https://github.com/yongfu-li/eda-learning';
 $('links').innerHTML='<a href="downloads/'+file+'">'+file+' ↓</a><a href="downloads/reference.py" download>Python ↓</a><a href="'+gh+'/tree/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/'+modulePath+'">Yongfu Li · CC BY 4.0 ↗</a><a href="'+gh+'/issues/'+issue+'">#'+issue+' ↗</a>';
 $('source').textContent=EXAMPLES.reference;
 showQuiz();
}
function controls(){
 $('controls').innerHTML=inputs(s,T,focus);
}
function refresh(){
 controls();showStats();
 $('undo').disabled=!history.length;
 $('examples').innerHTML=copy.examples.map((v,i)=>'<button data-case="'+i+'" aria-pressed="'+(JSON.stringify(s)===JSON.stringify(examples[i]))+'">'+v+'</button>').join('');
 $('note').textContent=copy.note;
 $('table').innerHTML='<thead><tr>'+copy.headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
 (copy.rows.length?copy.rows.map(([ch,...row])=>'<tr data-go="'+ch+'">'+row.map((x,i)=>'<td>'+(i===0?'<button class="link">'+x+'</button>':x)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="5">'+T('空列表 · 没有单层宽度或间距命中','Empty list · no width or space matches')+'</td></tr>')+
 '</tbody><tfoot><tr><td colspan="5">'+copy.detail+'</td></tr></tfoot>';
 for(const link of [$('py'),$('usePy')]){
  link.href='python/?lang='+lang+'#case='+encodeURIComponent(JSON.stringify(s));link.target='_blank';link.rel='noopener';
 }
}
function rebuild(ch=0,key=null,portion=0,go=false,delay=0){
 m=solve(s);copy=content(T,s,m);
 list=sequence(s,m).flatMap((keys,ch)=>keys.map(key=>({key,ch})));
 let idx=list.findIndex(q=>q.ch===ch);
 if(response){
  const first=list.findIndex(q=>q.ch===response.ch);
  const count=list.filter(q=>q.ch===response.ch).length;
  const at=first+Math.min(count-1,response.slot);
  if(list[at].key!==response.key)list.splice(at,0,{...response,follow:list[at].key});
  idx=response.ch===ch?at:list.findIndex(q=>q.ch===ch);
 }
 if(key){const exact=list.findIndex(q=>q.ch===ch&&q.key===key);if(exact>=0)idx=exact}
 refresh();
 $('lines').innerHTML=list.map((q,i)=>'<button data-idx="'+i+'">'+pad(q.ch+1)+'　'+T(...phrases[q.key])+'</button>').join('');
 visible=-1;player.replace(list,lang,indexes[lang],idx,portion);
 for(const [i,el] of [...$('chapters').querySelectorAll('small')].entries()){
  el.textContent=fmt(player.shots.reduce((sum,v)=>sum+(v.ch===i?v.seconds:0),0));
 }
 if(go)player.play(delay);
}
function seekIndex(i,go=true){player.seek(player.shots[i].start,go)}
function chapter(n){
 const i=list.findIndex(q=>q.ch===n&&!q.response);
 seekIndex(i);if(innerWidth<960)app.scrollIntoView({block:'start'});
}
function choose(old,autoplay=true){
 const {q,index}=player.state();
 if(JSON.stringify(old)===JSON.stringify(s)){controls();visible=-1;render(player.state());return}
 history.push(old);if(history.length>40)history.shift();
 m=solve(s);
 // Resume at the affected sentence. Skip the introductory invitation after a gesture.
 const slot=list.slice(0,index).filter(v=>!v.response&&v.ch===q.ch).length;
 response={key:cue(s,m,old,focus),ch:q.ch,response:true,slot:q.ch===0?Math.max(1,slot):slot};
 notice(T('已重算　','Updated  ')+status(s,m));
 rebuild(q.ch,null,0,autoplay,70);
}
// Keep the painted shape on the pointer. Only the underlying problem
// snaps to integer units. Capture once in SVG units, including mid-pass poses.
let pending=0,settling=null,settleFrame=0;
function stopSettle(){
 cancelAnimationFrame(settleFrame);settling=null;
}
function anchorDrop(){
 if(!comp||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const boxes=[...$('hits').querySelectorAll('.grab')].map(n=>{
  const box=n.getBBox(),tr=n.transform.baseVal.consolidate()?.matrix;
  return [box.x+(tr?.e||0),box.y+box.height+(tr?.f||0),box.width];
 });
 const now=performance.now();
 settling={boxes,now};
 function animate(){
  if(!settling||drag)return;
  if(performance.now()-now>240)settling=null;
  const snapshot=player.state();
  if(!snapshot.run||snapshot.waiting)render(snapshot);
  if(settling)settleFrame=requestAnimationFrame(animate);
 }
 settleFrame=requestAnimationFrame(animate);
}
function preview(){
 pending=0;
 const d=drag;if(!d)return;
 const {old,base:[x,y,w],size,limits:[lo,hi,down,up]}=d;
 const px=Math.max(lo,Math.min(hi,d.offset.x)),py=Math.max(down,Math.min(up,d.offset.y));
 const tx=px*dx,ty=-py*dy;
 const attribute='translate('+tx+' '+ty+')';
 if(size){
  for(const [rect,width] of d.widths)rect.setAttribute('width',width+tx);
  for(const [text,center] of d.labels)text.setAttribute('x',center+tx/2);
 }else{
  d.body.setAttribute('transform',attribute);
  d.target.setAttribute('transform',attribute);
 }
 if(d.grip)d.grip.setAttribute('transform',attribute);
 const snapX=Math.round((size?w:x)+px),snapY=Math.round(y+py);
 const marker=snapX+','+snapY;
 if(marker===d.marker)return;
 d.marker=marker;
 edit(s,focus,snapX,snapY,size);
 m=solve(s);
 const [xx,yy,ww]=origin(s,focus);
 $('formula').textContent=names[focus]+(size?'  w = '+ww:'  ('+xx+', '+yy+')');
 const stats=content(T,s,m).stats;
 for(const [j,el] of [...$('numbers').querySelectorAll('strong')].entries()){
  const [,value,bad]=stats[j];
  if(el.textContent!==String(value))el.textContent=value;
  el.classList.toggle('bad',!!bad);
 }
 const summary=comp?T('宽度 ','Width ')+m.start+' → '+m.end+
  '　'+T('间距 ','Gaps ')+(s.x[1]-s.x[0]-4)+' / '+(s.x[2]-s.x[1]-s.w):
  T('标记 ','Markers ')+status(s,m)+'　'+m.markers.map(r=>r.shapes.join('–')).join(' · ');
 $('caption').textContent=summary;
 $('second').textContent='';
 $('stageTitle').textContent=T('拖动中 · 松手对齐网格','Release to snap');
 calculation(s,m,player.state().q,0,T,{i:focus,size,old});
 const field=$(comp?'w':'size');if(size&&field)field.value=ww;
 if(comp){
  const label=d.body.querySelector('text:last-of-type');
  if(label)label.textContent=m.widths[focus]+'×'+m.heights[focus];
 }
}
function sample(e){
 const d=drag,matrix=d.inverse;
 const x=e.clientX-d.x,y=e.clientY-d.y;
 d.offset={x:(x*matrix.a+y*matrix.c)/dx,y:-(x*matrix.b+y*matrix.d)/dy};
}
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button||e.target.dataset.shape==null)return;
 e.preventDefault();
 const run=player.state().run,size=!!e.target.dataset.size;
 const previous=focus;
 focus=+e.target.dataset.shape;
 canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
 player.pause(false);stopSettle();player.warm();
 app.classList.remove('talk');
 const target=$('hits').querySelector('.grab[data-shape="'+focus+'"]');
 const body=$('art').querySelector('[data-block="'+focus+'"]');
 const grip=(comp?focus===1:focus===previous)?$('grip'):null;
 if(!comp&&!grip)$('grip')?.remove();
 const base=origin(s,focus),[x,y,w,h]=base;
 const limits=size?(comp?[2-w,Math.min(6,s.x[2]-x)-w,0,0]:[1-w,24-x-w,0,0]):
  comp?[(focus?s.x[focus-1]+m.widths[focus-1]:0)-x,(focus<2?s.x[focus+1]:24)-m.widths[focus]-x,
   focus===2?0:1-y,focus===2?0:3-y]:[-x,24-w-x,-y,16-h-y];
 const width=target.width.baseVal.value;
 drag={run,pointer:e.pointerId,x:e.clientX,y:e.clientY,inverse:canvas.getScreenCTM().inverse(),
  base,old:structuredClone(s),limits,size,target,body,grip,
  widths:[target,...body.querySelectorAll('rect')].map(n=>[n,n.width.baseVal.value]),
  labels:[...body.querySelectorAll('text')].filter(n=>Math.abs(+n.getAttribute('x')-target.x.baseVal.value-width/2)<1).map(n=>[n,+n.getAttribute('x')])};
 body.parentNode.append(body);
 $('focus').value=names[focus];
 app.querySelector('.stage-head').style.height=app.querySelector('.stage-head').getBoundingClientRect().height+'px';
};
canvas.onpointermove=e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<1)return;
 drag.moved=true;app.classList.add('dragging');
 sample(e);
 if(!pending)pending=requestAnimationFrame(preview);
};
function release(e){
 if(!drag||drag.pointer!==e.pointerId)return;
 cancelAnimationFrame(pending);pending=0;
 if(e.type==='pointerup'&&(drag.moved||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=1)){
  sample(e);preview();anchorDrop();
 }
 app.querySelector('.stage-head').style.height='';
 const last=drag;drag=null;lastTargets='';app.classList.remove('dragging');
 if(e.type!=='pointerup')s=last.old;
 if(JSON.stringify(last.old)!==JSON.stringify(s))choose(last.old);
 else{
  m=solve(s);copy=content(T,s,m);controls();showStats();visible=-1;render(player.state());
  if(last.run)player.play();
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
canvas.onkeydown=e=>{
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key];if(!d)return;
 e.preventDefault();const old=structuredClone(s),[x,y,w]=origin(s,focus);
 const resize=e.shiftKey&&d[0]&&(!comp||focus===1);
 edit(s,focus,(resize?w:x)+d[0],y+d[1],resize);choose(old);
};
$('controls').onchange=e=>{
 const node=e.target,op=node.dataset.param,old=structuredClone(s);
 if(op==='focus'){focus=names.indexOf(node.value);controls();render(player.state());return}
 change(s,op,node.type==='checkbox'?node.checked:+node.value,focus);choose(old);
 $(op)?.focus({preventScroll:true});
};
$('examples').onclick=e=>{
 const k=e.target.dataset.case;if(k==null)return;
 const old=s;s=structuredClone(examples[k]);focus=initialFocus;
 if(JSON.stringify(old)!==JSON.stringify(s))history.push(old);
 response=null;notice(copy.examples[k]);rebuild(0,null,0,true);
};
$('reset').onclick=()=>{history.push(s);s=initial();focus=initialFocus;response=null;notice('');rebuild()};
$('undo').onclick=()=>{if(!history.length)return;s=history.pop();response=null;notice('');rebuild(player.state().q.ch)};
$('play').onclick=()=>player.state().run?player.pause():player.play();
$('prev').onclick=()=>seekIndex(Math.max(0,player.state().index-1));
$('next').onclick=()=>seekIndex(Math.min(list.length-1,player.state().index+1));
let seeking=false;
$('seek').oninput=e=>{
 if(player.state().run)seeking=true;
 player.seek(+e.target.value*player.state().duration/1000,false);
};
$('seek').onchange=()=>{if(seeking&&!player.state().ended)player.play();seeking=false};
$('speed').onchange=()=>player.configure(muted,+$('speed').value);
$('mute').onclick=()=>{
 muted=!muted;$('mute').setAttribute('aria-pressed',!muted);
 $('mute').textContent=muted?T('静音','Muted'):T('语音','Voice');
 player.configure(muted,+$('speed').value);
};
$('cc').onclick=()=>{dual=!dual;$('cc').setAttribute('aria-pressed',dual);visible=-1;render(player.state())};
$('full').hidden=!app.requestFullscreen;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await app.requestFullscreen()}catch{notice(T('请使用页内模式','Use the inline player'))}};
$('lang').onclick=()=>{
 const {q,t,run}=player.state();player.pause();lang=T('en','zh');
 const url=new URL(location.href);url.searchParams.set('lang',lang);window.history.replaceState(null,'',url);
 copy=content(T,s,m);notice('');materials();rebuild(q.ch,q.key,t,run);
};
$('chapters').onclick=e=>{const btn=e.target.closest('button');if(btn)chapter(+btn.dataset.ch)};
$('lines').onclick=e=>{if(e.target.dataset.idx!=null){app.scrollIntoView();seekIndex(+e.target.dataset.idx)}};
$('table').onclick=e=>{const r=e.target.closest('tr[data-go]');if(r){app.scrollIntoView();chapter(+r.dataset.go)}};
$('resume').onclick=()=>{app.scrollIntoView();player.play()};
$('export').onclick=()=>{
 const a=document.createElement('a');a.download=id+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify({input:s,result:m},null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')!=='#film')player.pause()});
$('base').innerHTML=background;
copy=content(T,s,m);materials();rebuild();
if(['#film','#lab','#quiz','#read'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView();
