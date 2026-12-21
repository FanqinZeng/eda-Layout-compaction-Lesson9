"""Compare randomized integer geometry with the independent Python implementation."""
from pathlib import Path
import json,subprocess,random,sys
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'site/downloads'))
from reference import evaluate
rng=random.Random(884)
cases=[]
comp=(root/'site/downloads/tiny_compact.json').exists()
for i in range(300):
    rand=rng.randint
    if comp:
        w=rand(2,6)
        a=rand(0,16-w);b=rand(a+4,20-w);c=rand(b+w,20)
        cases.append(dict(x=[a,b,c],y=[rand(1,3),rand(1,3),1],w=w,gap=rand(1,4),omit=i%7==0))
    else:
        rects=[]
        for h in [4,3,6,4,2]:
            x=rand(0,23);rects.append([x,rand(0,16-h),rand(1,24-x),h])
        cases.append(dict(rects=rects,width=rand(1,5),space=rand(1,5)))
js="""import {solve} from './site/assets/engine.mjs';
import {readFileSync} from 'node:fs';
console.log(JSON.stringify(JSON.parse(readFileSync(0)).map(s=>solve(s))))"""
results=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root,input=json.dumps(cases).encode()))
assert len(cases)==len(results)
for s,result in zip(cases,results):
    expected=evaluate(s)
    if comp:
        for k,v in [('x','x'),('start','initial_width'),('height','initial_height'),('end','final_width'),('finalHeight','final_height'),('legal','legal'),('improved','improved')]:
            assert result[k]==expected[v],(s,result,expected)
    else:
        assert result['markers']==expected,(s,result,expected)
print('PASS',len(cases),'independent Python comparisons')
