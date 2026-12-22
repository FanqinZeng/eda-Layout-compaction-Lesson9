"""Test the five chapter timeline, drag branches and the standalone film on Edge."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import argparse, subprocess, sys
parser=argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
arg=parser.parse_args()
root=Path(__file__).resolve().parents[1]
out=root/'.qa'
out.mkdir(exist_ok=True)
proc=None
if not arg.url:
 proc=subprocess.Popen([sys.executable,'scripts/serve.py','--port','0'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
 arg.url=proc.stdout.readline().split()[1]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=arg.browser,headless=True)
  p=b.new_page(viewport={'width':1440,'height':990})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(30000)
  L=p.locator
  p.add_init_script("""{
   const start=AudioBufferSourceNode.prototype.start;window.spoken=[];
   AudioBufferSourceNode.prototype.start=function(...args){
    spoken.push(args[1]); const m=this.context.createAnalyser();this.connect(m);window.m=m;
    return start.apply(this,args)
   };
   window.peak=()=>{let a=new Float32Array(1024);window.m?.getFloatTimeDomainData(a);return Math.max(...a)};
  }""")
  p.goto(arg.url+'?core=6',wait_until='domcontentloaded')
  L('[data-piece]').first.wait_for()
  assert L('#clock').inner_text().endswith('6:00')
  assert L('#lines button').count()==43
  assert L('#chapters small').all_inner_texts()==['1:15','1:16','1:13','1:04','1:12']
  p.screenshot(path=out/'core.png')
  L('#play').click()
  p.wait_for_function('peak()>.01',timeout=65000)
  L('#play').click()
  L('#scriptTitle').click()
  for cue,i in [('redundant',13),('wrong',22),('compareArea',36)]:
   L('#lines button').nth(i).click()
   assert L('#theater').get_attribute('data-cue')==cue
   p.wait_for_timeout(260)
  L('#chapters button').nth(3).click()
  box=L('[data-piece="1"]').bounding_box()
  x=box['x']+box['width']/2;y=box['y']+box['height']/2
  scale=L('#canvas').bounding_box()['width']/820
  p.mouse.move(x,y);p.mouse.down()
  p.mouse.move(x+6*24*scale,y-8*22*scale,steps=10)
  p.mouse.up()
  assert L('#theater').get_attribute('data-cue')=='update'
  p.wait_for_function("peak()>.01")
  edited=L('#numbers').inner_text()
  assert '63 / 39' not in edited,edited
  L('#chapters button').last.click()
  assert edited==L('#numbers').inner_text()
  print('PASS narration, chapter jumps and edited comparison retained',edited,flush=True)
  L('#lang').click()
  L('#cc').click()
  assert L('#second').inner_text()
  L('#undo').click()
  assert '63 / 39' in L('#numbers').inner_text()
  L('#lang').click()
  L('#defaultRun').click()
  L('#play').click()
  for w in [320,390,768,1024]:
   p.set_viewport_size({'width':w,'height':850})
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
   if w==390:
    p.evaluate('scrollTo(0,0)')
    p.screenshot(path=out/'core-mobile.png')
  print('PASS language, undo, 320–1440 px',flush=True)
  p.evaluate("""()=>{
   const v=document.createElement('video');v.muted=true;v.id='filmTest';v.src=document.querySelector('#filmFile').href;
   document.body.append(v);v.play();
  }""")
  p.wait_for_function("filmTest.currentTime>0.2",timeout=60000)
  assert abs(p.evaluate("filmTest.duration")-360)<.1
  for point in [80,161,255,355]:
   p.evaluate('t=>filmTest.currentTime=t',point)
   p.wait_for_function("!filmTest.seeking&&filmTest.readyState>=2")
  assert not errors,errors
  print('PASS six-minute MP4 playback and seeking',flush=True)
  b.close()
finally:
 if proc:proc.terminate()
