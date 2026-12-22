import test from 'node:test';
import assert from 'node:assert/strict';
import {presets,calculate,pose,duration,timeline} from '../site/assets/short-model.mjs';
import {facts,scene} from '../site/assets/short-scene.mjs';
import {phrases} from '../site/assets/short-lines.mjs';
import {violations} from '../site/assets/compact2d.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const models=presets().map(calculate);
test('six-minute master and indexed bilingual narration',()=>{
 assert.equal(timeline(models).length,43);
 for(const [i,lang] of ['zh','en'].entries()){
  const meta=JSON.parse(readFileSync('site/media/short.'+lang+'.json'));
  const hash=x=>createHash('sha256').update(x).digest('hex');
  assert.deepEqual(Object.keys(meta.clips),Object.keys(phrases));
  assert.equal(hash(readFileSync('site/media/short.'+lang+'.mp3')),meta.audioSHA256);
  assert.equal(hash(Object.values(phrases).map(pair=>pair[i]).join('\n')),meta.scriptSHA256);
  if(i===0){
   assert.ok(Math.abs(duration(models,meta)-360)<.001);
   assert.deepEqual(models.map(m=>Math.round(duration([m],meta))),[75,76,73,64,72]);
  }
 }
});
test('each worked example matches its spoken calculation',()=>{
 const [geo,graph,fork,orders,area]=models;
 assert.equal(geo.y.edges.length,1);
 assert.deepEqual(graph.skip,[{from:0,to:2,via:1,direct:5,indirect:9}]);
 assert.equal(graph.x.span,13);
 assert.deepEqual(fork.x.nodes[2].candidates.map(e=>e.value),[4,5]);
 assert.equal(fork.x.output[2].x,5);
 const wrong=structuredClone(fork.x.output);wrong[2].x=4;
 assert.deepEqual(violations(wrong,1),[[0,2]]);
 assert.deepEqual(orders.rects,area.rects);
 assert.deepEqual(area.after,{w:9,h:7,area:63});
 assert.deepEqual(area.reverse,{w:13,h:3,area:39});
 assert.deepEqual(area.again,{w:8,h:7,area:56});
});
test('edited layouts use appropriate cues and valid geometry',()=>{
 const exercise=m=>{
  assert.ok(m.valid);
  m.keys.forEach((k,i)=>{
   assert.ok(phrases[k],k);
   for(const t of [0,.5,1]){
    const rs=pose(m,i,t);
    assert.ok(rs.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=19&&r.y+r.h<=13));
    const html=scene(rs,m,i,1,t)+JSON.stringify(facts(m,i,(a,b)=>b));
    assert.doesNotMatch(html,/NaN|undefined|Infinity/);
   }
  });
 };
 models.forEach(exercise);
 for(let a=0;a<30;a++)for(const [ch,s] of presets().entries()){
  s.edited=true;s.gap=a%2+1;
  s.rects.forEach((r,i)=>{r.x=(i*a+3*a)%15;r.y=(i*3+a*7)%11});
  exercise(calculate(s,ch));
 }
});
