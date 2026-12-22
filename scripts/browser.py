"""Play real audio in Edge, edit mid-sentence, and follow the edited state to the final frame."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import argparse,json,subprocess,sys,time
root=Path(__file__).resolve().parents[1]
comp=(root/'site/downloads/tiny_compact.json').exists()
out=root/'.qa';out.mkdir(exist_ok=True)
parser=argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
a=parser.parse_args()
proc=None
if not a.url:
    proc=subprocess.Popen([sys.executable,'scripts/serve.py','--port','0'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
    a.url=proc.stdout.readline().split()[1]
def run():
 with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=a.browser,headless=True)
    page=b.new_page(viewport={'width':1440,'height':990})
    L=page.locator;E=page.evaluate;wait=page.wait_for_function
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append([r.url,r.status]) if r.status>=400 else None)
    page.add_init_script("""{
      const orig=AudioBufferSourceNode.prototype.start;
      window.played=[];
      AudioBufferSourceNode.prototype.start=function(...args){
       const meter=this.context.createAnalyser();this.connect(meter);window.meter=meter;
       played.push(args[1]);return orig.apply(this,args)
      };
      window.peak=()=>{const x=new Float32Array(2048);window.meter?.getFloatTimeDomainData(x);return Math.max(...x)}
    }""")
    page.goto(a.url+'detail.html?lang=zh',wait_until='networkidle',timeout=65000)
    assert not errors,errors
    assert L('#chapters button small').count()==6
    assert L('#steps span').count()>=3
    assert L('#clock').inner_text().endswith('7:35' if comp else '8:02')
    assert not E("performance.getEntriesByType('resource').some(x=>x.name.includes('.mp3')||x.name.includes('.wasm'))")
    page.screenshot(path=out/'wide.png')
    L('#play').click()
    wait("peak()>.02",timeout=65000)
    target=L('.resize' if comp else '.grab[data-shape="1"]')
    box=target.bounding_box()
    x=box['x']+box['width']/2;y=box['y']+box['height']/2
    delta=L('#canvas').bounding_box()['width']/820*30
    page.mouse.move(x,y);page.mouse.down()
    page.mouse.move(x+delta,y,steps=8)
    page.mouse.up()
    expected='15' if comp else '1'
    n=L('#numbers strong').nth(1 if comp else 3)
    assert n.inner_text()==expected,L('#numbers').inner_text()
    wait("played.length>1 && peak()>.02")
    assert E("played.at(-1)!==played[0]")
    print('PASS edited during speech',L('#caption').inner_text(),flush=True)
    L('#speed').select_option('2')
    wait("document.querySelector('#theater').dataset.phase==='1'",timeout=90000)
    assert n.inner_text()==expected
    L('#play').click()
    prev=L('#clock').inner_text()
    page.wait_for_timeout(500)
    assert L('#clock').inner_text()==prev
    L('#lang').click()
    assert n.inner_text()==expected
    L('#cc').click();assert L('#second').inner_text()
    L('#chapters button').last.click()
    wait("peak()>.02",timeout=65000)
    assert n.inner_text()==expected
    assert ('15' in L('#caption').inner_text() if comp else 'width' in L('#caption').inner_text())
    L('#mute').click();wait('peak()===0')
    L('#seek').focus();page.keyboard.press('End')
    assert n.inner_text()==expected
    if not comp: assert '1 marker.' in L('#caption').inner_text()
    page.screenshot(path=out/'final.png')
    print('PASS later chapter, pause, language, captions, ending',flush=True)
    with page.expect_popup() as pp:L('#usePy').click()
    lab=pp.value;lab.wait_for_selector('#run:enabled',timeout=95000)
    lab.locator('#run').click()
    lab.wait_for_function("document.querySelector('#output').textContent.length>12")
    result=lab.locator('#output').inner_text()
    assert ("'final_width': 15" in result) if comp else ("'D'" in result and "'space'" not in result),result
    lab.close()
    print('PASS actual data in Python',flush=True)
    L('#undo').click()
    assert n.inner_text()==('14' if comp else '2')
    L('#examples button').last.click()
    assert L('#numbers strong').nth(2 if comp else 3).inner_text()==('No' if comp else '0')
    L('#reset').click()
    # Step through the animated derivation in the actual page.
    key='relax' if comp else 'sweep'
    line=E("key=>Array.from(document.querySelectorAll('#lines button')).findIndex(el=>el.textContent.includes(key))", 'several predecessors' if comp else 'sweep up')
    assert line>=0
    L('#scriptTitle').click()
    L('#lines button').nth(line).click()
    assert L('#theater').get_attribute('data-cue')==key
    assert L('#steps span').count()==6
    wait("document.querySelector('#steps span:nth-child(2)').classList.contains('active')")
    print('PASS synchronized derivation',key,flush=True)
    L('#reset').click()
    L('#questions button').first.click()
    assert L('#questions [role=status]').count()==1
    L('#lang').click()
    for w in [320,390,768,1024]:
        page.set_viewport_size({'width':w,'height':870})
        page.evaluate('scrollTo(0,0)')
        assert E('document.documentElement.scrollWidth<=innerWidth'),w
        if w==390:page.screenshot(path=out/'phone.png')
    assert not errors,errors
    print('PASS rewind, reset, presets, quiz, 320–1440 px',flush=True)
    phone=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    phone.on('pageerror',lambda e:errors.append(str(e)))
    phone.goto(a.url+'detail.html?lang=zh',wait_until='networkidle',timeout=65000)
    phone.locator('#mute').tap()
    phone.locator('#chapters button').nth(4).tap()
    phone.evaluate("document.querySelector('#theater').scrollIntoView({behavior:'instant'})")
    handle=phone.locator('.resize' if comp else '.grab[data-shape="1"]')
    bb=handle.bounding_box()
    touch=phone.context.new_cdp_session(phone)
    x,y=bb['x']+bb['width']/2,bb['y']+bb['height']/2
    unit=phone.locator('#canvas').bounding_box()['width']*30/820
    for phase,r in [('touchStart',0),('touchMove',1),('touchMove',2),('touchEnd',2)]:
        touch.send('Input.dispatchTouchEvent',{'type':phase,'touchPoints':[] if phase=='touchEnd' else [dict(x=x+r*unit,y=y)]})
    phone.wait_for_timeout(350)
    assert phone.locator('#theater').get_attribute('data-phase')=='4'
    if comp:
        assert phone.locator('#numbers strong').nth(1).inner_text()=='16'
    else:
        assert 'B · D' in phone.locator('#table tbody').inner_text()
    phone.locator('#chapters button').last.tap()
    if comp:assert '16' in phone.locator('#caption').inner_text()
    else:assert 'B · D' in phone.locator('#table tbody').inner_text()
    print('PASS touch edit during chapter 5 retained through chapter 6',flush=True)
    assert not errors,errors
    b.close()
try:run()
finally:
 if proc:proc.terminate()
