import test from 'node:test';
import assert from 'node:assert/strict';
import {presets,calculate,scene,pose} from '../site/assets/short-model.mjs';
import {phrases} from '../site/assets/short-lines.mjs';
import {violations} from '../site/assets/compact2d.mjs';
import {readFileSync} from 'node:fs';
test('progress from two blocks to both constraints in one case',()=>{
 const ms=presets().map(calculate);
 assert.deepEqual(ms.map(m=>[m.x.edges.length,m.y.edges.length]),[[1,0],[0,1],[1,0],[0,1],[1,1]]);
 for(const m of ms){
  assert.deepEqual(violations(m.y.output,1),[]);
  m.keys.forEach((k,i)=>{
   assert.ok(phrases[k]);
   assert.doesNotMatch(scene(pose(m,i,.5),m,i,1),/NaN|undefined/);
  });
 }
 for(const lang of ['zh','en']){
  const {clips,rate}=JSON.parse(readFileSync('site/media/short.'+lang+'.json'));
  assert.deepEqual(Object.keys(clips),Object.keys(phrases));
  console.log(lang,ms.flatMap(m=>m.keys).reduce((a,k)=>a+clips[k][1]/rate,0));
 }
});
