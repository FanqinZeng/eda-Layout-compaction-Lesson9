import {init,solve,clearance,violations,describeChange} from '../site/assets/compact2d.mjs';
import {explain,graphSvg,blocks} from '../site/assets/experiment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

test('the horizontal critical path switches through a tie, then Y reduces height',()=>{
 for(const [w,width,paths] of [[3,27,1],[5,27,2],[8,30,1]]){
  const s=init();s.rects[1].w=w;
  const m=solve(s);
  assert.equal(m.before.area,792);assert.equal(m.after.w,width);
  assert.equal(m.after.h,14);assert.equal(m.x.paths.length,paths);
  assert.equal(m.x.paths[0][0],w===8?1:0);
  assert.deepEqual(m.endBad,[]);
 }
});
test('moving B beyond K reverses the order and rewrites the narration',()=>{
 const a=init(),b=init();b.rects[1].x=47;
 const m=solve(a),n=solve(b);
 assert.ok(n.x.nodes[1].best.includes(10));
 assert.ok(!m.x.nodes[1].best.length);
 assert.notDeepEqual(n.y.edges,m.y.edges);
 const edit=describeChange(a,m,b,n,'move');
 assert.match(explain(b,n,0,edit).sentence,/47/);
 assert.match(explain(b,n,n.x.nodes[1].at+1,edit).sentence,/受 K 限制/);
 assert.match(graphSvg(n.x,n.frames[0],1).html,/K-B/);
});
test('vertical graph is built from new X coordinates, with independent boundary checks',()=>{
 const s=init(),m=solve(s);
 assert.equal(m.y.input,m.x.output);
 assert.equal(clearance({x:0,w:3},{x:4,w:2},'x'),1);
 const pair=[{x:0,y:0,w:3,h:4},{x:4,y:1,w:2,h:3}];
 assert.equal(violations(pair,1).length,0);assert.equal(violations(pair,2).length,1);
 const changed=init();changed.rects[1].y=21;
 const n=solve(changed);
 assert.ok(n.y.nodes[1].ancestors.has(0));
 assert.ok(m.y.nodes[0].ancestors.has(1));
});
test('reduced DAG matches every pair constraint across overlaps, ties and both gaps',()=>{
 let seed=73;
 const rand=n=>{seed=(seed*1664525+1013904223)>>>0;return seed%n};
 for(let t=0;t<500;t++){
  const s=init();s.gap=1+t%2;
  for(const r of s.rects){
   r.x=t?rand(40):0;r.y=t?rand(12):0;r.w=2+rand(7);
  }
  const m=solve(s);
  assert.equal(m.endBad.length,0);
  for(const g of [m.x,m.y]){
   const pos=[];
   for(const [at,i] of g.order.entries()){
    const predecessors=g.order.slice(0,at).filter(j=>clearance(g.input[i],g.input[j],g.cross)<s.gap);
    pos[i]=Math.max(0,...predecessors.map(j=>pos[j]+g.input[j][g.length]+s.gap));
    assert.equal(g.output[i][g.axis],pos[i]);
    assert.equal(g.output[i][g.cross],g.input[i][g.cross]);
   }
  }
  if(t<12)m.frames.forEach((f,i)=>{
   const html=blocks(f.rects,m.extent,1,f,m)+graphSvg(f.graph,f,1).html+JSON.stringify(explain(s,m,i));
   assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  });
 }
});
