"""Build a six-minute H.264 lesson from the same solver, SVG frames and voice index as the page."""
import argparse,base64,subprocess,sys
from pathlib import Path
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser()
parser.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
parser.add_argument('--preview',action='store_true')
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
media=root/'site/media'
work=root/'.qa'
work.mkdir(exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
fps=24
proc=subprocess.Popen([sys.executable,'scripts/serve.py','--port','0'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
try:
 url=proc.stdout.readline().split()[1]
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=args.browser,headless=True)
  page=browser.new_page()
  page.goto(url+'detail.html')
  shots=page.evaluate((root/'scripts/movie.js').read_text())
  pcm=subprocess.check_output([ff,'-v','error','-i',str(media/'short.zh.mp3'),'-ac','1','-ar','24000','-f','s16le','-'])
  speech=b''.join(pcm[2*off:2*(off+length)] for _,off,length,rate in shots)
  assert abs(len(speech)//2-360*24000)<10
  audio=work/'core.pcm'
  audio.write_bytes(speech[:360*24000*2])
  if not args.preview:
   enc=subprocess.Popen([ff,'-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','pipe:0',
    '-f','s16le','-ar','24000','-ac','1','-i',str(audio),'-vcodec','libx264','-pix_fmt','yuv420p','-preset','veryfast',
    '-crf','18','-g','96','-acodec','aac','-b:a','96k','-movflags','+faststart',str(work/'compaction.mp4')],stdin=subprocess.PIPE)
  n=elapsed=0
  moving={'lift','open','xpass','stack','chain','roots','max','check','firstX','thenY','rewind','firstY','thenX','compareArea','paradox','repeat','improve','second','prune'}
  moving.update('rule ab third weight redundant safe order repeat improve check node topology general proof look'.split())
  for i,(key,off,length,rate) in enumerate(shots):
   elapsed+=length
   until=round(elapsed*fps/rate)
   count=until-n
   for j in ([count//2] if args.preview else range(count)):
    if args.preview or not j or key in moving:
     data=page.evaluate('([i,t])=>drawShot(i,t)',[i,j/count])
     if data:
      frame=base64.b64decode(data)
    if j==count//2:(work/('frame-'+key+'.jpg')).write_bytes(frame)
    if not args.preview:enc.stdin.write(frame)
   n=until
   if i%8==0:print(i,key,n,flush=True)
  if not args.preview:
   enc.stdin.close()
   assert enc.wait()==0 and n==fps*360
   (work/'compaction.mp4').replace(media/'compaction.mp4')
  browser.close()
finally:
 proc.terminate()
