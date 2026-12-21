"""Sequential pass for the three-cell teaching row. No third-party packages."""
def evaluate(case):
    gap = case['gap']
    widths = [4, case['w'], 4]
    # W participates in the original bounds and remains at height seven.
    left = min(case['x'] + [4])
    right = max([x+w for x, w in zip(case['x'], widths)] + [16])
    edges = [(0,1,gap), (1,2,0 if case['omit'] else gap)]
    pos = [0] * 3
    for src, dst, space in edges:
        pos[dst] = max(pos[dst], pos[src]+widths[src]+space)
    end = max(x+w for x,w in zip(pos,widths))
    tests = []
    for i in range(3):
        for j in range(i+1,3):
            space = pos[j]-pos[i]-widths[i]
            tests.append(dict(pair='ABC'[i]+'–'+'ABC'[j],space=space,pass_test=space>=gap))
    return dict(initial_width=right-left,initial_height=7-min(case['y']),
                x=pos,y=[0]*3,wire=[0,7,end,7],final_width=end,final_height=7,
                legal=all(t['pass_test'] for t in tests),
                improved=end<right-left or 7<7-min(case['y']),checks=tests)

if __name__ == '__main__':
    sample = dict(x=[0,8,16],y=[2,2,1],w=4,gap=1,omit=False)
    print(evaluate(sample))
