import {presets,calculate,pose,background,scene,titles,dx,dy,X,Y} from './short-model.mjs';
import {clock} from './playback.mjs?v=5';
import {phrases} from './short-lines.mjs';
import {board} from './board.mjs';
const $=id=>document.getElementById(id),canvas=$('canvas'),url=new URL(location.href);
let lang=url.searchParams.get('lang')==='en'?'en':'zh';
const T=(a,b)=>lang==='zh'?a:b,fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const cases=presets(),history=[],meta={};
await Promise.all(['zh','en'].map(async k=>meta[k]=await (await fetch('media/short.'+k+'.json')).json()));
let models=[],list=[],focus=1,drag=null,visible=-1,displayed,dual=false,mute=false;
const player=clock(render,()=>{$('message').textContent=T('语音暂不可用','Audio unavailable')},'short');
const dims=r=>r.w+' × '+r.h;
function materials(){
 document.documentElement.lang=lang;
 document.title=T('版图压缩 · 五个小实验','Compaction · Five examples');
 const names={lessonNav:T('基础短课','Short lesson'),labNav:T('教材计算','Textbook'),quizNav:T('自测','Quiz'),readNav:T('讲义','Notes'),
  lang:T('English','中文'),baseMode:T('基础短课','Short lesson'),long:T('教材详解 ↗','Full lesson ↗'),
  advanced:T('进阶实验 · 自由布局 ↗','Advanced lab (中文) ↗'),kicker:'LAYOUT COMPACTION   /   09',
  title:T('两个方块，怎么挪得更紧？','How close can two blocks get?'),
  tip:T('先向左，再向下。直接拖动 A 或 B，听听换个位置后，为什么压缩结果会变。','Move left, then down. Drag A or B to see how the result changes.'),
  outline:T('五个小实验','Five examples'),liveTitle:T('这次怎么算','Current layout'),again:T('重播本例','Replay case'),
  gapLabel:T('最小间距','Min gap'),undo:T('撤销','Undo'),reset:T('重置本例','Reset case'),jump:T('看结果','Result'),
  scriptTitle:T('逐句讲稿 · 点击定位','Transcript'),challenge:T('动手试两次','Try two changes'),back:T('回到演示 ↑','Back ↑')};
 for(const [k,v] of Object.entries(names))$(k).textContent=v;
 for(const [id,hash] of [['long',''],['labNav','#lab'],['quizNav','#quiz'],['readNav','#read']])$(id).href='detail.html?lang='+lang+hash;
 $('py').href='python/?lang='+lang;
 $('chapters').innerHTML=titles.map((p,i)=>{
  const pieces=presets()[i].rects;
  return '<button data-ch="'+i+'"><svg viewBox="0 0 42 30" aria-hidden="true">'+pieces.map((r,j)=>'<rect x="'+(r.x*2)+'" y="'+(24-2*r.y)+'" width="10" height="6" rx="1" fill="'+(j?'#178776':'#476fd6')+'"/>').join('')+'</svg>'+T(...p)+'<small></small></button>';
 }).join('');
 $('articles').innerHTML=[[1,T('谁在上面？','Which block goes on top?'),T('把 B 拖到 A 的上方，至少隔一格。现在先落到底边的是谁？','Move B above A with one clear row. Which block reaches the floor first?')],
 [2,T('相接和相隔差在哪？','Touching or separated?'),T('把 B 往上挪一格。观察两个方块从左右排列变成上下排列。','Move B up one unit. Watch the pair change from side by side to stacked.')]].map(([i,h,p])=>'<article><h3>'+h+'</h3><p>'+p+'</p><button data-try="'+i+'">'+T('试一试 ↑','Try it ↑')+'</button></article>').join('');
 $('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');
 $('full').hidden=!$('theater').requestFullscreen;
 for(const [id,title] of Object.entries({prev:T('上一句','Previous'),next:T('下一句','Next'),canvas:names.tip,seek:T('进度','Progress'),speed:T('速度','Speed'),full:T('全屏','Fullscreen'),cc:T('双语','Bilingual')}))$(id).setAttribute('aria-label',title);
}
function info(ch,m,slot){
 const s=cases[ch],sep=m.separation,side=m.side;
 const why=sep<0?T('上下重叠 ','Overlap ')+(-sep):T('上下间隔 ','Vertical gap ')+sep;
 const result=side?T('左右排列','Side by side'):T('上下排列','Stacked');
 const order=g=>g.order.map(i=>'ABC'[i]).join(' → ');
 const steps=[T('看间隔','Check gap'),T('向左压','Move left'),T('向下压','Move down'),T('看结果','Result')];
 const details=[why+'　'+(side?' < ':' ≥ ')+s.gap,side?order(m.x):T('一起靠左','Align left'),side?T('一起落底','Align bottom'):order(m.y),result];
 if(ch===4){
  const edges=g=>g.edges.map(e=>'ABC'[e.from]+'→'+'ABC'[e.to]).join('  ')||T('一起移动','Together');
  details.splice(0,4,T('逐对判断','Check pairs'),edges(m.x),edges(m.y),dims(m.after));
 }
 const j=Math.max(0,slot-1);
 board(steps[j],j===0&&ch!==4?(sep<0?why:details[0]):details[j],steps,j);
 $('formula').textContent=dims(m.before)+' → '+dims(m.after);
 $('numbers').innerHTML=[[T('初始宽 × 高','Input'),dims(m.before)],[T('最终宽 × 高','Result'),dims(m.after)],['X',details[1]],['Y',details[2]]].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
 $('gap').value=s.gap;
}
function render({run,waiting,time,duration,index,q,t,ended}){
 if(drag)return;
 const {ch,slot}=q,m=models[ch];
 if(focus>=m.x.input.length)focus=1;
 displayed=pose(m,slot,t);
 $('art').innerHTML=scene(displayed,m,slot,focus);
 $('clock').textContent=fmt(time)+' / '+fmt(duration);
 $('seek').value=Math.round(time*1000/duration);
 $('play').textContent=waiting?T('载入中','Loading'):run?T('Ⅱ 暂停','Ⅱ Pause'):ended?T('↻ 重看','↻ Replay'):time?T('▶ 继续','▶ Resume'):T('▶ 开始讲解','▶ Play');
 $('theater').classList.toggle('talk',run&&!waiting&&!mute);
 if(visible===index)return;
 visible=index;
 $('theater').dataset.cue=q.key;
 $('stageTitle').textContent='0'+(ch+1)+' / '+T(...titles[ch])+(cases[ch].edited?T(' · 已调整',' · Edited'):'');
 $('count').textContent='0'+(ch+1)+' / 05';
 $('caption').textContent=T(...phrases[q.key]);$('second').textContent=dual?phrases[q.key][T(1,0)]:'';
 for(const el of $('chapters').children)el.setAttribute('aria-current',+el.dataset.ch===ch);
 for(const el of $('lines').children)el.setAttribute('aria-current',+el.dataset.idx===index);
 $('prev').disabled=index===0;$('next').disabled=index===list.length-1;
 $('undo').disabled=!history.length;
 info(ch,m,slot);
}
function rebuild(index=0,go=false,t=0){
 models=cases.map(calculate);
 list=models.flatMap((m,ch)=>m.keys.map((key,slot)=>({key,slot,ch})));
 $('lines').innerHTML=list.map(({key,ch},i)=>'<button data-idx="'+i+'">0'+(ch+1)+'　'+T(...phrases[key])+'</button>').join('');
 visible=-1;player.replace(list,lang,meta[lang],index,t);
 [...$('chapters').querySelectorAll('small')].forEach((el,i)=>el.textContent=fmt(player.shots.filter(q=>q.ch===i).reduce((a,q)=>a+q.seconds,0)));
 if(go)player.play(90);
}
const ch=()=>player.state().q.ch;
function seek(i,go=true){player.seek(player.shots[i].start,go)}
function save(i){history.push([i,cases[i]]);if(history.length>35)history.shift()}
function change(i,s){save(i);cases[i]={...s,edited:true};rebuild(i*5,true)}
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
 const r=d.base[focus],x=clamp(r.x+(e.clientX-d.x)/d.scale/dx,19-r.w),y=clamp(r.y-(e.clientY-d.y)/d.scale/dy,12-r.h);
 d.el.setAttribute('transform','translate('+X(x)+' '+Y(y+r.h)+')');
 const pos=Math.round(x)+','+Math.round(y);if(d.pos===pos)return;
 d.pos=pos;
 const rects=snap(d.base);rects[focus]={...r,x:Math.round(x),y:Math.round(y)};
 d.next={...cases[ch()],rects,edited:true};
 const m=calculate(d.next,ch());
 info(ch(),m,1);$('caption').textContent='ABC'[focus]+' ('+pos+')　'+T(...phrases[m.keys[1]]);$('second').textContent='';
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
 r.x=clamp(r.x+v[0],19-r.w);r.y=clamp(r.y+v[1],12-r.h);change(ch(),{...cases[ch()],rects});
};
$('gap').onchange=e=>change(ch(),{...cases[ch()],gap:+e.target.value});
$('play').onclick=()=>player.state().run?player.pause():player.play();
$('prev').onclick=()=>seek(player.state().index-1);
$('next').onclick=()=>seek(player.state().index+1);
$('jump').onclick=()=>seek(ch()*5+4);
$('again').onclick=()=>seek(ch()*5);
$('reset').onclick=()=>{const i=ch();save(i);cases[i]=presets()[i];rebuild(i*5)};
$('undo').onclick=()=>{if(history.length){const [i,s]=history.pop();cases[i]=s;rebuild(i*5)}};
$('speed').onchange=()=>player.configure(mute,+$('speed').value);
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?T('静音','Muted'):T('语音','Voice');player.configure(mute,+$('speed').value)};
$('cc').onclick=()=>{dual=!dual;$('cc').setAttribute('aria-pressed',dual);visible=-1;render(player.state())};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('theater').requestFullscreen();
let resume=false;
$('seek').oninput=e=>{resume||=player.state().run;player.seek(+e.target.value*player.state().duration/1000,false)};
$('seek').onchange=()=>{if(resume&&!player.state().ended)player.play();resume=false};
$('lang').onclick=()=>{
 const a=player.state();player.pause();lang=T('en','zh');url.searchParams.set('lang',lang);
 window.history.replaceState(null,'',url);materials();rebuild(a.index,a.run,a.t);
};
$('chapters').onclick=e=>{const el=e.target.closest('button');if(el){seek(+el.dataset.ch*5);if(innerWidth<960)$('theater').scrollIntoView()}};
$('articles').onclick=e=>{if(e.target.dataset.try){const i=+e.target.dataset.try;save(i);cases[i]=presets()[i];rebuild(i*5);$('theater').scrollIntoView()}};
$('lines').onclick=e=>{if(e.target.dataset.idx){seek(+e.target.dataset.idx);$('theater').scrollIntoView()}};
$('base').innerHTML=background();materials();rebuild();
