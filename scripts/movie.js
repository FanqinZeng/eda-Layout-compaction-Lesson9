async () => {
 const {presets,calculate,timeline,titles,pose}=await import('/assets/short-model.mjs');
 const {background,scene,facts}=await import('/assets/short-scene.mjs');
 const {phrases}=await import('/assets/short-lines.mjs');
 const models=presets().map(calculate),shots=timeline(models),T=(zh,en)=>zh;
 const meta=await (await fetch('/media/short.zh.json')).json();
 const screen=document.createElement('canvas');
 screen.width=1280;screen.height=720;
 const ctx=screen.getContext('2d'),font='"PingFang SC","Arial",sans-serif';
 function text(str,x,y,sz,color,align='left',weight=600){
  ctx.fillStyle=color;ctx.font=weight+' '+sz+'px '+font;
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y);
 }
 const bg=background();
 let last;
 window.drawShot=async(i,t)=>{
  const {ch,key,slot}=shots[i],m=models[ch];
  const view=facts(m,slot,T);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2460" height="1080" viewBox="0 0 820 360" style="font-family:PingFang SC,Arial,sans-serif;font-weight:600">'+bg+scene(pose(m,slot,t),m,slot,-1,t,T)+'</svg>';
  if(last===svg+key)return null;
  last=svg+key;
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  await img.decode();
  ctx.fillStyle='#102336';ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#091a2a';ctx.fillRect(0,0,1280,76);
  text('0'+(ch+1)+' / 05',42,39,24,'#84e9cf');
  text(titles[ch][0],164,38,30,'#fff');
  text(view.heading+'　'+view.eq,1235,39,23,'#bde4f9','right');
  ctx.drawImage(img,51,75,1178,517);
  ctx.fillStyle='#091a2a';ctx.fillRect(0,592,1280,128);
  for(let s=0;s<5;s++){
   ctx.fillStyle=s===ch?'#84e9cf':s<ch?'#457e84':'#294158';
   ctx.fillRect(s*256,589,252,5);
  }
  const words=phrases[key][0];
  ctx.font='550 30px '+font;
  let lines=[words];
  if(ctx.measureText(words).width>1180){
   const options=Array.from(words,(c,k)=>k+1).filter(k=>/[。，？]/.test(words[k-1])&&k>words.length*.25&&k<words.length*.76);
   const j=options.sort((a,b)=>Math.abs(words.length/2-a)-Math.abs(words.length/2-b))[0]||Math.ceil(words.length/2);
   lines=[words.slice(0,j),words.slice(j)];
  }
  lines.forEach((v,j)=>text(v,640,654+(j-(lines.length-1)/2)*44,30,'#f7fcff','center',550));
  return screen.toDataURL('image/jpeg',.95).split(',')[1];
 };
 return shots.map(({key})=>[key,...meta.clips[key],meta.rate]);
}
