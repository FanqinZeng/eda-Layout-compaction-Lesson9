import {initial,solve,sequence,edit,examples} from './engine.mjs';
import {content,id,issue,file,modulePath} from './lesson.mjs';
import {background,frame,inputs,change,origin,dx,dy,initialFocus,names,cue,status} from './scene.mjs';
import {clock} from './playback.mjs';
import {phrases} from './lines.mjs';
import {EXAMPLES} from '../python/examples.mjs';
const $=id=>document.getElementById(id),app=$('theater'),canvas=$('canvas'),pad=x=>String(x).padStart(2,'0');
const fmt=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
const comp=issue===84;
let lang=new URL(location.href).searchParams.get('lang')==='en'?'en':'zh';
const T=(a,b)=>lang==='zh'?a:b;
const indexes=Object.fromEntries(await Promise.all(['zh','en'].map(async k=>[k,await (await fetch('media/voice.'+k+'.json')).json()])));
let s=initial(),m=solve(s),copy,focus=initialFocus,drag,history=[],response=null,dual=false,muted=false,answers=[],list=[],visible=-1;
function notice(key){
 $('message').textContent=key==='audio'?T('语音暂不可用，已切换为字幕演示。','Audio unavailable. Captions remain active.'):key;
}
const player=clock(render,notice);
function render({run,waiting,time,duration,index,q,t,ended}){
 const v=frame(s,m,q,t,focus,T);
 $('art').innerHTML=v.art;
 if($('hits').innerHTML!==v.targets)$('hits').innerHTML=v.targets;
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
 $('chapters').innerHTML=copy.chapters.map((n,i)=>'<button data-ch="'+i+'"><span>'+pad(i+1)+'</span>'+n+'</button>').join('');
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
  if(list[at].key!==response.key)list.splice(at,0,response);
  idx=response.ch===ch?at:list.findIndex(q=>q.ch===ch);
 }
 if(key){const exact=list.findIndex(q=>q.ch===ch&&q.key===key);if(exact>=0)idx=exact}
 refresh();
 $('lines').innerHTML=list.map((q,i)=>'<button data-idx="'+i+'">'+pad(q.ch+1)+'　'+T(...phrases[q.key])+'</button>').join('');
 visible=-1;player.replace(list,lang,indexes[lang],idx,portion);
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
 rebuild(q.ch,null,0,autoplay,215);
}
function position(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse());return [p.x,p.y];
}
canvas.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button||e.target.dataset.shape==null)return;
 e.preventDefault();
 const run=player.state().run;
 player.pause();player.warm();
 focus=+e.target.dataset.shape;
 drag={pointer:e.pointerId,p:position(e),base:origin(s,focus),old:structuredClone(s),size:!!e.target.dataset.size,run};
 canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
 controls();render(player.state());
};
canvas.onpointermove=e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 const [x,y]=position(e),[a,b,w]=drag.base;
 const delta=(x-drag.p[0])/dx;
 edit(s,focus,drag.size?w+delta:a+delta,b-(y-drag.p[1])/dy,drag.size);
 m=solve(s);copy=content(T,s,m);showStats();controls();
 const scene=frame(s,m,{ch:0,key:'intro'},0,focus,T);
 $('art').innerHTML=scene.art;$('hits').innerHTML=scene.targets;
 $('formula').textContent=status(s,m);
 $('caption').textContent=T('松手后按新布局继续讲解。','Release to continue with your changes.');
 $('second').textContent='';
};
function release(e){
 if(!drag||drag.pointer!==e.pointerId)return;
 const last=drag;drag=null;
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
