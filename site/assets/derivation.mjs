import {board,index} from './board.mjs';
export function vertex(key,t){
 if(key==='source')return 0;
 if(key==='edge')return 1;
 if(key.startsWith('leftB'))return 2;
 if(key==='middleEdge')return 3;
 if(['chain','fault'].includes(key)||key.startsWith('leftC'))return 4;
 if(key.startsWith('end'))return 5;
 return index(6,t);
}
export function calculation(s,m,q,t,T,drag){
 const {ch,key}=q;
 const raw=[s.x[1]-s.x[0]-4,s.x[2]-s.x[1]-s.w];
 const gaps=raw.map((v,i)=>[['AB','BC'][i]+' '+v+' − '+s.gap+' = '+(v-s.gap),v<s.gap]);
 const chain='4 + '+s.gap+' + '+s.w+' + '+m.gaps[1]+' + 4 = '+m.end;
 const show=(name,eq,steps,i=index(steps.length,t))=>board(name,eq,steps,i);
 const coords=s.x.map((x,i)=>'ABC'[i]+' ('+x+', '+s.y[i]+')');
 if(drag||q.response)return show(T('输入 → 压缩','Input → result'),chain,coords,drag?.i);
 if(ch===0){
  if(['gapMeasure','spare'].includes(key))return show(T('间距余量','Gap slack'),T('右侧左边界 − 左侧右边界 − g','L(next) − R(prev) − g'),gaps);
  return show(T('输入包围盒','Input bounds'),m.initialRight+' − '+m.initialLeft+' = '+m.start,coords.concat('W [4,16]'));
 }
 if(ch===1){
  if(['row','geometry'].includes(key)){
   const lo=Math.max(...s.y),hi=Math.min(...s.y.map((y,i)=>y+m.heights[i]));
   return show(T('纵向交集','Shared Y'),hi+' − '+lo+' = '+(hi-lo),s.y.map((y,i)=>'ABC'[i]+' ['+y+','+(y+m.heights[i])+']'));
  }
  return show(T('约束权值','Edge weights'),'x(v) ≥ x(u) + w', ['A 4','AB '+s.gap,'B '+s.w,['BC '+m.gaps[1],s.omit],'C 4']);
 }
 if(ch===2){
  const j=vertex(key,t),v=m.trace[j];
  const terms=v.candidates.map(c=>c.from+' + '+c.weight).join(', ');
  const calc=v.node+' = '+(v.candidates.length>1?'max('+terms+')':terms)+' = '+v.value;
  return show(T('最长路径','Longest path'),key==='complexity'?'O(V + E) · V = 7, E = 8':key==='proof'||key==='attain'?chain:calc,
   m.trace.map(p=>p.node+' '+p.value),j);
 }
 if(ch===3){
  if(['whyY','yTest'].includes(key))return show(T('横向交集','Shared X'),'AB = BC = 0',m.x.map((x,i)=>'ABC'[i]+' ['+x+','+(x+m.widths[i])+']'));
  if(key.startsWith('wire'))return show(T('导线端点','Wire ends'),'y = 7',['[4,16]','[0,12]','[0,'+m.end+']']);
  return show(T('落到底边','Floor'),T('总高','Height')+' = max(3, 3, 5, 7) = 7',s.y.map((y,i)=>'ABC'[i]+' '+y+' → 0'));
 }
 if(ch===4){
  const j=['checkAB','checkAC','checkBC'].indexOf(key);
  return show(T('独立复核','Independent check'),'Lⱼ − Rᵢ ≥ '+s.gap,
   m.checks.map(c=>[c.pair+' '+c.space+(c.pass?' ✓':' ✗'),!c.pass]),j<0?index(3,t):j);
 }
 if(key==='challenge')return show(T('教材对照 · g = 3','Reference · g = 3'),'20 → 18',['20 × 6 = 120','18 × 7 = 126']);
 if(['area','paradox','limits'].includes(key))return show(T('当前面积','Live area'),'Δ = '+(7*m.end-m.height*m.start),
  [m.start+' × '+m.height+' = '+m.start*m.height,m.end+' × 7 = '+m.end*7]);
 return show(T('当前宽度','Live width'),chain,[T('合法 ','Legal ')+(m.legal?'✓':'✗'),T('改善 ','Improved ')+(m.improved?'✓':'✗'),'ΔW '+(m.end-m.start)]);
}
