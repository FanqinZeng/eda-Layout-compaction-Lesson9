import test from 'node:test';
import assert from 'node:assert/strict';
import {init,solve} from '../site/assets/experiment.mjs';
test('the active constraint switches through an exact tie',()=>{
 const s=init();
 for(const [w,x,paths] of [[3,23,1],[5,23,2],[8,26,1]]){
  s.widths[1]=w;
  const last=solve(s).at(-1);
  assert.equal(last.x,x);
  assert.equal(last.paths.length,paths);
  assert.equal(last.paths[0][0],w===8?1:0);
 }
});
