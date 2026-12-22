"""Exercise the published UI. Capture the real strings passed to speech synthesis."""
import argparse,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
a=parser.parse_args()
out=Path('.qa');out.mkdir(exist_ok=True)
proc=None
if not a.url:
    proc=subprocess.Popen([sys.executable,'scripts/serve.py','--port','0'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
    a.url=proc.stdout.readline().split()[1]
try:
 with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.browser,headless=True)
    page=b.new_page(viewport={'width':1366,'height':980})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""{
      window.speechCalls=[];
      const say=SpeechSynthesis.prototype.speak;
      SpeechSynthesis.prototype.speak=function(u){speechCalls.push(u.text);return say.call(this,u)};
    }""")
    page.set_default_timeout(12000)
    page.goto(a.url+'?check=xy4',wait_until='domcontentloaded')
    L=page.locator
    L('#advanced').click()
    L('[data-cell="1"]').wait_for()
    def snap(label):
        page.screenshot(path=out/('xy-'+label+'.png'))
    def drag(i,dx,dy,resize=False):
        target=L('[data-'+('resize' if resize else 'drag')+'="'+str(i)+'"]')
        target.scroll_into_view_if_needed()
        r=target.bounding_box()
        x,y=r['x']+r['width']*.45,r['y']+r['height']*.5
        scale=L('#diagram').bounding_box()['width']/840
        page.mouse.move(x,y);page.mouse.down()
        page.mouse.move(x+dx*scale*15,y-dy*scale*264/28,steps=9)
        page.mouse.up()
    def stage(n):
        L('#stages [data-step="'+str(n)+'"]').click()
        page.wait_for_timeout(520)
    def result():return L('#stats b').nth(1).inner_text()
    assert result()=='27 × 14'
    snap('start')
    L('#run').click()
    drag(1,47,0)
    assert result()=='31 × 14',result()
    assert L('[data-edge="K-B"]').count()==1
    page.wait_for_function("speechCalls.some(s=>s.includes('横坐标 47'))")
    print('PASS speech updated',page.evaluate('speechCalls.at(-1)'),flush=True)
    if '暂停' in L('#run').inner_text():L('#run').click()
    L('#auto').uncheck()
    snap('reorder')
    L('#position').press('End')
    page.wait_for_timeout(530)
    assert '宽度从 50 变为 31' in L('#sentence').inner_text()
    assert L('#stats b').last.inner_text()=='434'
    assert '五十五对' in L('#sentence').inner_text()
    snap('finish')
    # Edit the displayed result. Other cells must stay at the compressed positions.
    old=L('[data-drag="10"]').bounding_box()
    drag(1,2,9)
    new=L('[data-drag="10"]').bounding_box()
    assert abs(new['x']-old['x'])<.5 and abs(new['y']-old['y'])<.5
    assert '横坐标 30，纵坐标 9' in L('#sentence').inner_text(),L('#sentence').inner_text()
    L('#undo').click()
    assert L('#position').input_value()=='24'
    L('#restore').click();drag(1,0,12)
    stage(12)
    assert L('[data-edge="A-B"]').count()==1
    snap('vertical')
    L('#restore').click();drag(1,5,0,True)
    assert L('[name=width]').input_value()=='8'
    assert result()=='30 × 14'
    L('#restore').click()
    drag(1,0,7)
    assert '间距不足' in L('#sentence').inner_text()
    stage(24)
    assert '五十五对' in L('#sentence').inner_text()
    print('PASS both graphs, resize, undo, displayed pose and overlap recovery',flush=True)
    L('#restore').click()
    page.set_viewport_size({'width':375,'height':860})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    snap('mobile')
    # Real touch events. Accelerate narration completion to check all later
    # utterance strings, without depending on the OS voice playback speed.
    phone=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    phone.on('pageerror',lambda e:errors.append(str(e)))
    phone.add_init_script('''window.lines=[];
     SpeechSynthesis.prototype.speak=function(u){
      lines.push([document.getElementById('position').value,u.text,document.getElementById('sentence').textContent]);
      setTimeout(()=>u.onend?.(),45);
     }''')
    phone.goto(a.url+'advanced.html?check=xy4',wait_until='domcontentloaded')
    handle=phone.locator('[data-drag="1"]')
    handle.wait_for()
    rect=handle.bounding_box()
    x=rect['x']+rect['width']*.4;y=rect['y']+rect['height']/2
    unit=phone.locator('#diagram').bounding_box()['width']*15/840
    touch=phone.context.new_cdp_session(phone)
    for typ,n in [('touchStart',0),('touchMove',20),('touchMove',47),('touchEnd',47)]:
        touch.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[] if typ=='touchEnd' else [dict(x=x+n*unit,y=y)]})
    phone.wait_for_function("lines.length>=25",timeout=9500)
    lines=phone.evaluate('lines')
    assert [int(v[0]) for v in lines]==list(range(25))
    assert all(v[1]==v[2] for v in lines)
    assert '横坐标 47' in lines[0][1] and '宽度从 50 变为 31' in lines[-1][1]
    assert '用新的左右位置重新建图' in lines[12][1]
    print('PASS touch drag, 25 caption/voice pairs with accelerated synthesis callbacks',flush=True)
    assert not errors,errors
    print('PASS mobile width and console',flush=True)
    b.close()
finally:
 if proc:proc.terminate()
