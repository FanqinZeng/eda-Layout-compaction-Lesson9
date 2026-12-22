"""Build indexed bilingual speech tracks with macOS say, using the lesson voices."""
from pathlib import Path
import hashlib, json, subprocess, sys
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parents[1]
out = root/'site/media'
cache = root/'.cache/commentary'
cache.mkdir(exist_ok=True, parents=True)
ff = imageio_ffmpeg.get_ffmpeg_exe()
rate = 24000
short = '--short' in sys.argv
module = 'short-lines' if short else 'lines'
name = 'short' if short else 'voice'
phrases = json.loads(subprocess.check_output([
    'node','--input-type=module','-e',
    f"import {{phrases}} from './site/assets/{module}.mjs';console.log(JSON.stringify(phrases))"
], cwd=root))

def decode(path):
    return np.frombuffer(subprocess.check_output([ff, '-v','error','-i',str(path),
        '-ac','1','-ar',str(rate),'-f','s16le','-']), dtype='<i2')

for col, (lang,voice,speed) in enumerate([('zh','Tingting',183),('en','Samantha',163)]):
    index = {}
    stream = bytearray()
    for key, pair in phrases.items():
        words = pair[col]
        digest = hashlib.sha256(f'{voice}{speed}{words}'.encode()).hexdigest()
        wav = cache/(digest+'.aiff')
        if not wav.exists() or wav.stat().st_size <= 10000:
            subprocess.run(['say','-v',voice,'-r',str(speed),'-o',str(wav),words],check=True,timeout=22)
        samples = decode(wav).astype(float)
        audible = np.flatnonzero(abs(samples)>100)
        assert len(audible)>2000, key
        samples = samples[max(0,audible[0]-1800):audible[-1]+2700]
        gain = min(31000/max(abs(samples)), 2700/np.sqrt(np.mean(samples**2)))
        chunk = np.pad((samples*gain).astype('<i2'), (2400,3300))
        index[key] = [len(stream)//2,len(chunk)]
        stream.extend(chunk.tobytes())
        if len(index)%10==0: print(root.name,lang,len(index),len(phrases),flush=True)
    if short and lang=='zh':
        # Give the viewer a moment to predict the next move or read a result.
        chapters = json.loads(subprocess.check_output([
            'node','--input-type=module','-e',
            "import {presets,calculate} from './site/assets/short-model.mjs';"
            "console.log(JSON.stringify(presets().map(calculate).map(m=>m.keys)))"
        ],cwd=root))
        pauses={}
        for keys,seconds,questions in zip(chapters,[75,76,73,64,72],
            [('start','lift'),('redundant','chain'),('fork','wrong'),('order','xy','different'),('area','repeat')]):
            remaining=seconds*rate+1-sum(index[k][1] for k in keys)
            assert 0<=remaining<rate*6
            for j,key in enumerate(questions):
                pauses[key]=remaining//(len(questions)-j)
                remaining-=pauses[key]
        audio=stream
        stream=bytearray()
        for key,(offset,n) in index.items():
            index[key]=[len(stream)//2,n+pauses.get(key,0)]
            stream.extend(audio[2*offset:2*(offset+n)])
            stream.extend(bytes(2*pauses.get(key,0)))
    if short: stream.extend(bytes(2*((288-len(stream)//2)%576)))
    target = out/f'{name}.{lang}.mp3'
    subprocess.run([ff,'-y','-v','error','-f','s16le','-ac','1','-ar',str(rate),
                    '-i','-','-b:a','64k',str(target)],input=stream,check=True)
    audio = decode(target).astype(float)
    assert len(audio)==len(stream)//2
    for key,(offset,length) in index.items():
        assert np.sqrt(np.mean(audio[offset:offset+length]**2))>350, key
    (out/f'{name}.{lang}.json').write_text(json.dumps({'rate':rate,'clips':index,
        'audioSHA256':hashlib.sha256(target.read_bytes()).hexdigest(),
        'scriptSHA256':hashlib.sha256('\n'.join(pair[col] for pair in phrases.values()).encode()).hexdigest()},indent=1)+'\n')
    print(target.name,len(index),target.stat().st_size,flush=True)
