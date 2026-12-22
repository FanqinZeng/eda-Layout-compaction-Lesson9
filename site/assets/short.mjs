import {presets,calculate,pose,titles,timeline} from './short-model.mjs?v=6';
import {background,scene,facts,dx,dy,X,Y} from './short-scene.mjs?v=6';
import {clock} from './playback.mjs?v=6';
import {phrases} from './short-lines.mjs?v=6';
import {board} from './board.mjs';
const $=id=>document.getElementById(id),canvas=$('canvas'),url=new URL(location.href);
let lang=url.searchParams.get('lang')==='en'?'en':'zh';
const T=(a,b)=>lang==='zh'?a:b,fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const cases=presets(),history=[],meta={};
await Promise.all(['zh','en'].map(async k=>meta[k]=await (await fetch('media/short.'+k+'.json?v=6')).json()));
let models=[],list=[],focus=1,drag=null,visible=-1,displayed,dual=false,mute=false;
const player=clock(render,()=>{$('message').textContent=T('语音暂不可用','Audio unavailable')},'short');
const dims=r=>r.w+' × '+r.h;
function materials(){
 document.documentElement.lang=lang;
 document.title=T('版图压缩 · 从投影到最长路径','Compaction · From geometry to longest paths');
 const names={lessonNav:T('基础主课','Core lesson'),labNav:T('教材计算','Textbook'),quizNav:T('自测','Quiz'),readNav:T('讲义','Notes'),
  lang:T('English','中文'),baseMode:T('基础主课','Core lesson'),long:T('教材算例与导线修复 ↗','Textbook and wire repair ↗'),
  advanced:T('拓展示例 · 11 个模块 ↗','11-cell example (中文) ↗'),kicker:'LAYOUT COMPACTION   /   09',
  title:T('版图压缩，先向左还是先向下？','Compact left or down first?'),
  tip:T('从两个模块学会判断间距，再用三个模块比较两种压缩顺序。直接拖动模块，动画与讲解会随之重算。','Start with two blocks, then compare two orders with three. Drag a block to recalculate the animation and narration.'),
  outline:T('主课目录','Chapters'),liveTitle:T('这次怎么算','Current layout'),again:T('重播本例','Replay case'),
  gapLabel:T('最小间距','Min gap'),undo:T('撤销','Undo'),reset:T('重置本例','Reset case'),jump:T('看结果','Result'),
  scriptTitle:T('逐句讲稿 · 点击定位','Transcript'),challenge:T('动手试两次','Try two changes'),back:T('回到演示 ↑','Back ↑')};
 for(const [k,v] of Object.entries(names))$(k).textContent=v;
 for(const [id,hash] of [['long',''],['labNav','#lab'],['quizNav','#quiz'],['readNav','#read']])$(id).href='detail.html?lang='+lang+hash;
 $('py').href='python/?lang='+lang;
 $('filmFile').textContent=T('播放中文视频 · 06:00 ↗','Chinese video · 06:00 ↗');
 $('download').textContent=T('下载 MP4','Download MP4');
 $('defaultRun').textContent=T('从头播放原例','Play original');
 $('extras').textContent=T('拓展练习','Further practice');
 $('guidance').textContent=T('第四、五节共用同一份输入。修改布局后，讲解时长会随内容变化。','Chapters 4 and 5 share an input. Edits may change the running time.');
 $('chapters').innerHTML=titles.map((p,i)=>{
  return '<button data-ch="'+i+'"><span>0'+(i+1)+'</span>'+T(...p)+'<small></small></button>';
 }).join('');
 $('articles').innerHTML=[[2,T('为什么必须取较大值？','Why use the maximum?'),T('看紫块试放在 4 的位置。它与蓝块的间距还差多少？','Place purple at 4. How much clearance is missing?')],
 [3,T('更窄就更省面积吗？','Does narrower mean smaller?'),T('比较 9 × 7 和 13 × 3。再把绿块拖到蓝块的上方，看看两种顺序还会不会得到不同的结果。','Compare 9 × 7 and 13 × 3. Move green above blue and check both orders again.')]].map(([i,h,p])=>'<article><h3>'+h+'</h3><p>'+p+'</p><button data-try="'+i+'">'+T('试一试 ↑','Try it ↑')+'</button></article>').join('');
 $('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');
 $('full').hidden=!$('theater').requestFullscreen;
 for(const [id,title] of Object.entries({prev:T('上一句','Previous'),next:T('下一句','Next'),canvas:names.tip,seek:T('进度','Progress'),speed:T('速度','Speed'),full:T('全屏','Fullscreen'),cc:T('双语','Bilingual')}))$(id).setAttribute('aria-label',title);
}
function info(ch,m,slot){
 const {heading,eq,steps,at,stats}=facts(m,slot,T);
 board(heading,eq,steps,at);
 $('formula').textContent=ch===0?T('上下净间隔 ≥ ','Y clearance ≥ ')+m.gap+T(' 时可对齐',' permits alignment'):ch>=3?'XY '+dims(m.after)+'   /   YX '+dims(m.reverse):dims(m.before)+' → '+dims(ch===1?{w:m.x.span,h:m.before.h}:m.after);
 $('numbers').innerHTML=stats.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
 $('gap').value=m.gap;
}
function render({run,waiting,time,duration,index,q,t,ended}){
 if(drag)return;
 const {ch,slot}=q,m=models[ch];
 if(focus>=m.x.input.length)focus=1;
 displayed=pose(m,slot,t);
 $('art').innerHTML=scene(displayed,m,slot,focus,t,T);
 $('clock').textContent=fmt(time)+' / '+fmt(duration);
 $('seek').value=Math.round(time*1000/duration);
 $('play').textContent=waiting?T('载入中','Loading'):run?T('Ⅱ 暂停','Ⅱ Pause'):ended?T('↻ 重看','↻ Replay'):time?T('▶ 继续','▶ Resume'):T('▶ 开始讲解','▶ Play');
 $('theater').classList.toggle('talk',run&&!waiting&&!mute);
 if(visible===index)return;
 visible=index;
 $('theater').dataset.cue=q.key;$('theater').dataset.phase=ch;
 $('stageTitle').textContent='0'+(ch+1)+' / '+T(...titles[ch])+(cases[ch].edited?T(' · 已调整',' · Edited'):'');
 $('count').textContent='0'+(ch+1)+' / 05';
 $('caption').textContent=T(...phrases[q.key]);$('second').textContent=dual?phrases[q.key][T(1,0)]:'';
 for(const el of $('chapters').children)el.setAttribute('aria-current',+el.dataset.ch===ch);
 for(const el of $('lines').children)el.setAttribute('aria-current',+el.dataset.idx===index);
 $('prev').disabled=index===0;$('next').disabled=index===list.length-1;
 $('undo').disabled=!history.length;
 info(ch,m,slot);
}
function rebuild(chapter=0,go=false,t=0,slot=0){
 models=cases.map(calculate);
 list=timeline(models);
 const index=startOf(chapter)+slot;
 $('lines').innerHTML=list.map(({key,ch},i)=>'<button data-idx="'+i+'">0'+(ch+1)+'　'+T(...phrases[key])+'</button>').join('');
 visible=-1;player.replace(list,lang,meta[lang],index,t);
 [...$('chapters').querySelectorAll('small')].forEach((el,i)=>el.textContent=fmt(player.shots.filter(q=>q.ch===i).reduce((a,q)=>a+q.seconds,0)));
 if(go)player.play(90);
}
const ch=()=>player.state().q.ch;
function seek(i,go=true){player.seek(player.shots[i].start,go)}
function startOf(i){return list.findIndex(q=>q.ch===i)}
function save(i){history.push({i,all:cases.slice()});if(history.length>35)history.shift()}
function assign(i,s){
 cases[i]=s;
 if(i>=3)cases[3]=cases[4]=s;
}
function change(i,s){save(i);assign(i,{...s,edited:true});rebuild(i,true)}
const snap=rs=>rs.map(r=>({...r,x:Math.round(r.x),y:Math.round(r.y)}));
const clamp=(v,max)=>Math.max(0,Math.min(v,max));
canvas.onpointerdown=e=>{
 const target=e.target.closest('[data-piece]');if(!target||drag||!e.isPrimary||e.button)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
 focus=+target.dataset.piece;
 const run=player.state().run;
 player.pause(false);player.warm();
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:displayed,scale:canvas.getScreenCTM().a,run,el:target};
 $('art').append(target);
};
function move(e){
 const d=drag;if(!d||d.id!==e.pointerId)return;
 const r=d.base[focus],x=clamp(r.x+(e.clientX-d.x)/d.scale/dx,19-r.w),y=clamp(r.y-(e.clientY-d.y)/d.scale/dy,13-r.h);
 d.el.setAttribute('transform','translate('+X(x)+' '+Y(y+r.h)+')');
 const pos=Math.round(x)+','+Math.round(y);if(d.pos===pos)return;
 d.pos=pos;
 const rects=snap(d.base);rects[focus]={...r,x:Math.round(x),y:Math.round(y)};
 d.next={...cases[ch()],rects,edited:true};
 const m=calculate(d.next,ch());
 info(ch(),m,1);
 $('art').innerHTML=scene(rects,m,0,focus,0,T);
 d.el=$('art').querySelector('[data-piece="'+focus+'"]');
 d.el.setAttribute('transform','translate('+X(x)+' '+Y(y+r.h)+')');
 $('caption').textContent='ABC'[focus]+' ('+pos+')　'+T('松手后从这份布局重新计算','Release to recompute from this layout');$('second').textContent='';
}
canvas.onpointermove=move;
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag,commit=e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>2;
 if(commit)move(e);drag=null;
 if(commit)change(ch(),d.next);else{visible=-1;render(player.state());if(d.run)player.play()}
};
canvas.onkeydown=e=>{
 const v={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!v)return;
 e.preventDefault();const rects=snap(displayed),r=rects[focus];
 r.x=clamp(r.x+v[0],19-r.w);r.y=clamp(r.y+v[1],13-r.h);change(ch(),{...cases[ch()],rects});
};
$('gap').onchange=e=>change(ch(),{...cases[ch()],rects:snap(displayed),gap:+e.target.value});
$('play').onclick=()=>player.state().run?player.pause():player.play();
$('prev').onclick=()=>seek(player.state().index-1);
$('next').onclick=()=>seek(player.state().index+1);
$('jump').onclick=()=>seek(startOf(ch())+models[ch()].keys.length-1);
$('again').onclick=()=>seek(startOf(ch()));
$('reset').onclick=()=>{const i=ch();save(i);assign(i,presets()[i]);rebuild(i)};
$('undo').onclick=()=>{if(history.length){const {i,all}=history.pop();cases.splice(0,cases.length,...all);rebuild(i)}};
$('speed').onchange=()=>player.configure(mute,+$('speed').value);
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');player.configure(mute,+$('speed').value)};
$('cc').onclick=()=>{dual=!dual;$('cc').setAttribute('aria-pressed',dual);visible=-1;render(player.state())};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('theater').requestFullscreen();
let resume=false;
$('seek').oninput=e=>{resume||=player.state().run;player.seek(+e.target.value*player.state().duration/1000,false)};
$('seek').onchange=()=>{if(resume&&!player.state().ended)player.play();resume=false};
$('lang').onclick=()=>{
 const a=player.state();player.pause();lang=T('en','zh');url.searchParams.set('lang',lang);
 window.history.replaceState(null,'',url);materials();rebuild(a.q.ch,a.run,a.t,a.q.slot);
};
$('chapters').onclick=e=>{const el=e.target.closest('button');if(el){seek(startOf(+el.dataset.ch));if(innerWidth<960)$('theater').scrollIntoView()}};
$('articles').onclick=e=>{if(e.target.dataset.try){const i=+e.target.dataset.try;save(i);assign(i,presets()[i]);rebuild(i,false,0,i===2?4:0);$('theater').scrollIntoView()}};
$('lines').onclick=e=>{if(e.target.dataset.idx){seek(+e.target.dataset.idx);$('theater').scrollIntoView()}};
$('defaultRun').onclick=()=>{
 save(ch());cases.splice(0,cases.length,...presets());focus=1;rebuild(0,true);
};
$('filmFile').onclick=()=>player.pause();
$('base').innerHTML=background();materials();rebuild();
