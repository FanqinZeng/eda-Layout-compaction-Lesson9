export const mint='#8cede0',gold='#ffcf74',red='#ff9588',dim='#87a8bf';
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const text=(x,y,v,c='white',size=16)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="middle" dominant-baseline="central">'+v+'</text>';
export const box=(x,y,w,h,c,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+c+'" '+more+'/>';
export const line=(x,y,a,b,c,w=1,more='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" '+more+'/>';
export const select=(label,k,values,current)=>'<label>'+label+'<select name="'+k+'">'+values.map((v,i)=>'<option '+(current===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
export const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
