import {pass,clearance,bounds,violations} from './compact2d.mjs';
import {mix} from './svg.mjs';

export const titles=[
 ['投影与间距','Projection and clearance'],
 ['建图与删边','Build and prune'],
 ['最长路径','Longest paths'],
 ['交换压缩顺序','Reverse the order'],
 ['面积与最优性','Area and optimality']
];
const block=(x,y,w=4)=>({x,y,w,h:3});
export function presets(){
 const layout=(...ps)=>({rects:ps.map(([x,y],i)=>block(x,y,i===1?3:4)),gap:1});
 const last=layout([7,5],[1,1],[14,4]);
 return [layout([2,2],[9,3]),layout([2,2],[9,3],[15,2]),layout([2,2],[2,6],[13,4]),last,last];
}
export function redundant(g,gap){
 const result=[];
 g.order.forEach((i,at)=>{
  for(const j of g.order.slice(0,at)){
   if(clearance(g.input[i],g.input[j],g.cross)>=gap||g.nodes[i].candidates.some(e=>e.from===j))continue;
   const k=g.order.find(k=>g.nodes[i].best.includes(k)&&g.nodes[k].ancestors.has(j));
   if(k!==undefined)result.push({from:j,to:i,via:k,direct:g.input[j][g.length]+gap,
    indirect:g.input[j][g.length]+g.input[k][g.length]+2*gap});
  }
 });
 return result;
}
export function calculate(s,ch){
 const {rects,gap,edited}=s;
 const lifted=rects.map((r,i)=>i?{...r,y:5}:r);
 const open=rects.map((r,i)=>i?{...r,y:6}:r);
 const input=ch===0&&!edited?open:rects;
 const x=pass(input,gap,'x'),y=pass(x.output,gap,'y');
 const down=pass(input,gap,'y'),left=pass(down.output,gap,'x');
 const repeatX=pass(y.output,gap,'x'),repeatY=pass(repeatX.output,gap,'y');
 const before=bounds(rects),after=bounds(y.output),reverse=bounds(left.output),again=bounds(repeatY.output);
 const skip=redundant(x,gap);
 const sep=clearance(rects[0],rects[1],'y');
 const why=sep<0?'overlap':sep===0?'touch':sep<gap?'tight':'apart';
 const keys=[
  edited?['update','rule','look','measure',why,'xpass',y.edges.length?'stack':'floor']:
   ['start','rule','look','measure',why,'lift','open','xpass','stack'],
  edited?['update','node','weight',skip.length?'removeExtra':'noExtra','safe','topology','editedGraph','xpass']:
   ['third','node','weight','ab','redundant','prune','safe','topology','chain'],
  edited?['update','bounds','choose','general','proof','xpass','liveY','check']:
   ['fork','roots','five','four','wrong','max','general','proof','check'],
  [edited?'update':'order',edited?'xpass':'firstX',edited?'liveY':'thenY',edited?'liveSum':'xy','rewind',
   edited?'liveY':'firstY',edited?'xpass':'thenX',after.w===reverse.w&&after.h===reverse.h?'same':'different'],
  edited?['update','area','liveArea','liveRepeat',again.area<after.area?'gain':'stable','limits','end']:
   ['area','compareArea','paradox','repeat','improve','second','limits','end']
 ][ch];
 return {ch,keys,x,y,down,left,repeatX,repeatY,rects,before,after,reverse,again,skip,lifted,open,gap,edited,
  valid:[y,left,repeatY].every(g=>violations(g.output,gap).length===0)};
}
export const timeline=models=>models.flatMap(({keys},ch)=>keys.map((key,slot)=>({ch,key,slot})));
const blend=(a,b,t)=>a.map((r,i)=>({...r,x:mix(r.x,b[i].x,t),y:mix(r.y,b[i].y,t)}));
export function pose(m,slot,t){
 const {ch,keys,x,y,down,left,repeatX,repeatY,rects,edited}=m;
 const key=keys[slot],u=t*1.45;
 const walk=(a,b,start)=>slot<start?a.input:slot===start?blend(a.input,a.output,u):slot===start+1?blend(a.output,b.output,u):b.output;
 if(ch===0){
  if(key==='lift')return blend(rects,m.lifted,u);
  if(key==='open')return blend(m.lifted,m.open,u);
  return slot<keys.length-2?rects:walk(x,y,keys.length-2);
 }
 if(ch===1)return slot===keys.length-1?rects.map((r,i)=>({...r,x:mix(r.x,x.nodes[i].value,t*3.8-x.nodes[i].at)})):rects;
 if(ch===2){
  if(edited)return walk(x,y,5);
  const roots=rects.map((r,i)=>i<2?x.output[i]:r);
  if(!slot)return rects;
  if(slot===1)return blend(rects,roots,u);
  if(slot<5)return roots;
  if(slot===5)return blend(roots,x.output,u);
  if(key==='check')return blend(x.output,y.output,u);
  return x.output;
 }
 if(ch===3){
  if(slot<4)return walk(x,y,1);
  if(slot===4)return blend(y.output,rects,t*2);
  return walk(down,left,5);
 }
 if(edited&&slot===0)return rects;
 if(slot<3)return slot===1&&t<.5?y.output:left.output;
 if(slot===3)return y.output;
 if(slot===4)return edited?blend(y.output,repeatY.output,u):blend(y.output,repeatX.output,u);
 if(slot===5&&!edited)return blend(repeatX.output,repeatY.output,u);
 return repeatY.output;
}
export function duration(models,meta){
 return timeline(models).reduce((sum,q)=>sum+meta.clips[q.key][1]/meta.rate,0);
}
