// Synchronize the highlighted term to the spoken sentence and its playhead.
let cache='';
export function board(name,formula,parts,active){
 const html=parts.map((term,j)=>{
  const [value,error]=Array.isArray(term)?term:[term,false];
  return '<span class="'+(active===j?'active ':'')+(error?'error':'')+'">'+value+'</span>';
 }).join('');
 const next=name+formula+html;if(next===cache)return;
 cache=next;
 document.getElementById('method').innerHTML='<strong>'+name+'</strong><b>'+formula+'</b>';
 document.getElementById('steps').innerHTML=html;
}
export const index=(n,t)=>Math.min(n-1,Math.floor(n*t));
