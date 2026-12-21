export const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*ease(t);
export const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
export const line=(x,y,a,b,c,w=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
export const label=(x,y,s,c='white',size=18,extra='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle" dominant-baseline="central" '+extra+'>'+s+'</text>';
export const badge=(x,y,s,c='#ffda75')=>{
 const w=String(s).length*11+22;
 return rect(x-w/2,y-15,w,30,c,'rx="6"')+label(x,y,s,'#101c2d',17);
};
export function dim(a,b,y,s,c='#ffda75'){
 return line(a,y,b,y,c)+[a,b].map(x=>line(x,y-7,x,y+7,c)).join('')+badge((a+b)/2,y,s,c);
}
export function grid(X,Y,rows){
 let out='';
 for(let x=0;x<=24;x++){
  out+=line(X(x),Y(0),X(x),Y(rows),x%4?'#20364b':'#365269',1);
  if(x%2===0)out+=label(X(x),Y(0)+21,x,'#91a9bc',15);
 }
 for(let y=0;y<=rows;y++){
  out+=line(X(0),Y(y),X(24),Y(y),y%2?'#20364b':'#365269',1);
  if(y%2===0)out+=label(27,Y(y),y,'#91a9bc',15);
 }
 return out+rect(X(0),Y(rows),X(24)-X(0),Y(0)-Y(rows),'none','stroke="#4c647c"');
}
export const boxHit=(x,y,w,h,i)=>rect(x,y,w,h,'transparent','data-shape="'+i+'" class="grab"');
export const handle=(x,y,i)=>'<g id="grip">'+rect(x-7,y-13,14,26,'#fff','rx="5" stroke="#152936" stroke-width="2"')+rect(x-14,y-18,28,36,'transparent','class="resize" data-shape="'+i+'" data-size="1"')+'</g>';
export function select(id,label,items,v){
 return '<label>'+label+' <select id="'+id+'" data-param="'+id+'">'+items.map(i=>'<option '+(i===v?'selected':'')+'>'+i+'</option>').join('')+'</select></label>';
}
export const values=(n,a=1)=>Array.from({length:n-a+1},(_,i)=>a+i);
export const pulse=(t)=>.45+.45*Math.cos(4*Math.PI*t);
export const group=(content,opacity)=>'<g opacity="'+opacity+'">'+content+'</g>';
