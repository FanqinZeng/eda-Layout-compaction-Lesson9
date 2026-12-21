import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {initial,edit,examples,sequence,solve} from '../site/assets/engine.mjs';
import {cue,frame} from '../site/assets/scene.mjs';
import {phrases} from '../site/assets/lines.mjs';
const comp='gap' in initial();
const data=name=>readFileSync(new URL('../site/media/voice.'+name,import.meta.url));
test('every sentence matches the packaged audio in both languages',()=>{
 for(const [i,k] of ['zh','en'].entries()){
  const meta=JSON.parse(data(k+'.json'));
  const hash=s=>createHash('sha256').update(s).digest('hex');
  assert.equal(hash(data(k+'.mp3')),meta.audioSHA256);
  assert.equal(hash(Object.values(phrases).map(pair=>pair[i]).join('\n')),meta.scriptSHA256);
  assert.deepEqual(Object.keys(meta.clips),Object.keys(phrases));
  let n=0;
  for(const [start,len] of Object.values(meta.clips)){
   assert.equal(start,n);assert.ok(len>meta.rate*.45);n+=len;
  }
 }
});
test('reference, exact thresholds and counterexamples',()=>{
 const s=initial(),m=solve(s);
 if(comp){
  assert.deepEqual([m.start,m.end,m.height,m.finalHeight,m.legal,m.improved],[20,14,6,7,true,true]);
  assert.equal(solve(examples[1]).improved,false);
  assert.equal(solve(examples[2]).end,16);
  assert.equal(solve(examples[3]).legal,false);
  edit(s,1,5,0,true);
  assert.equal(solve(s).end,15);
  assert.equal(sequence(s,solve(s)).at(-1)[0],'end15');
 }else{
  assert.deepEqual(m.markers,[{type:'width',layer:'M1',shapes:['D'],value:1,limit:3},{type:'space',layer:'M1',shapes:['A','B'],value:1,limit:2}]);
  assert.deepEqual(examples.map(x=>solve(x).markers.length),[2,1,1,0]);
  edit(s,1,10,2);assert.equal(solve(s).pairs[0].value,0);
  edit(s,1,10,6);assert.equal(solve(s).pairs[0].value,null);
  edit(s,1,13,2);assert.deepEqual(solve(s).markers[1].shapes,['B','D']);
  edit(s,1,12,2);assert.equal(sequence(s,solve(s)).at(-1).at(-1),'all1');
 }
});
test('every reachable branch has matching frames and language keys',()=>{
 const states=[...examples];
 if(comp){
  for(let w=2;w<=6;w++)for(let gap=1;gap<=4;gap++)for(const omit of [false,true])
   states.push({...initial(),x:[0,5,14],w,gap,omit});
 }else{
  for(let x=0;x<24;x++){
   const s=initial();s.rects[0]=[0,2,1,4];s.rects[1]=[x,2,1,3];s.space=x%5+1;
   s.width=x%5+1;s.rects[2][2]=x%6+1;states.push(s);
  }
  const s=initial();s.rects[1][1]=8;states.push(s);
 }
 for(const s of states){
  const m=solve(s),snapshot=JSON.stringify(s);
  assert.ok(phrases[cue(s,m,initial(),1)]);
  const seq=sequence(s,m);
  assert.equal(seq.length,6);
  seq.forEach((keys,ch)=>keys.forEach(key=>{
   assert.ok(phrases[key],key);
   for(const t of [0,.5,1]){
    const v=frame(s,m,{key,ch},t,1,(zh,en)=>t?en:zh);
    assert.doesNotMatch(v.art+v.targets+v.formula,/undefined|NaN|Infinity/);
   }
  }));
  assert.equal(JSON.stringify(s),snapshot);
 }
});
test('default lecture duration and all chapter boundaries',()=>{
 const s=initial(),seq=sequence(s,solve(s));
 for(const k of ['zh','en']){
  const {clips,rate}=JSON.parse(data(k+'.json'));
  const chapters=seq.map(keys=>keys.reduce((sum,key)=>sum+clips[key][1]/rate,0));
  assert.ok(Math.min(...chapters)>25);
  assert.ok(chapters.reduce((a,b)=>a+b)>(k==='zh'?450:330));
 }
});
test('each bound is attained and reduced width need not reduce area',()=>{
 for(let gap=1;gap<=4;gap++)for(let w=2;w<=6;w++)for(const omit of [true,false]){
  const m=solve({...initial(),w,gap,omit}),dist={S:0};
  for(const {node,candidates,value} of m.trace){
   assert.equal(value,Math.max(...candidates.map(c=>dist[c.from]+c.weight)));
   dist[node]=value;
  }
  assert.equal(m.end,8+w+gap*(omit?1:2));
  assert.equal(m.legal,!omit);
 }
 const s={...initial(),gap:3},m=solve(s);
 assert.ok(m.improved&&m.end*7>m.start*m.height);
 assert.ok(sequence(s,m).flat().includes('paradox'));
});
