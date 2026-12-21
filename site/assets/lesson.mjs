export const id='compact09',issue=84,file='tiny_compact.json',modulePath='learn_compaction/module03-05-sequential-compact';
export function content(T,s,m){
 const yes=v=>v?T('是','Yes'):T('否','No');
 return {
 kicker:'LAYOUT COMPACTION   /   09',title:T('一轮压缩，能省多少空间？','How much space can we save?'),
 tip:T('拖动单元，或拉动 B 右侧的白色把手。松手后，演示会用新布局接着讲。','Drag a cell or resize B with its white handle. Release to continue with your layout.'),
 chapters:T(['量出初始宽度','建立间距约束','沿 X 轴压缩','压低单元，修复导线','逐对检查间距','判断是否改善'],['Measure the span','Build constraints','Compact along X','Lower cells and repair W','Check every pair','Evaluate improvement']),
 examples:T(['教材原例','间距改为 4','越压越宽','漏掉一道间距'],['Textbook','Gap of 4','Wider result','Missing gap']),
 stats:[[T('初始宽度','Initial width'),m.start],[T('最终宽度','Final width'),m.end],[T('合法','Legal'),yes(m.legal),!m.legal],[T('改善','Improved'),yes(m.improved)]],
 note:T('点表中步骤回看。灰色虚框是输入位置，金线 W 保持在 y = 7。每个单元都与另外两个单元的纵向投影重叠，横向保持 A、B、C 的顺序。','Select a step to replay it. Dashed outlines show input positions. Wire W stays at y = 7. Vertical projections overlap, so the order remains A, B, C.'),
 headers:T(['阶段','单元左边界','单元底边','W 横向范围','包围盒'],['Stage','Cell left edges','Bottom edges','Wire span','Bounds']),
 rows:[[0,T('输入','Input'),s.x.join(' · '),s.y.join(' · '),'4 → 16',m.start+' × '+m.height],
 [2,T('X 压缩','X pass'),m.x.join(' · '),s.y.join(' · '),'0 → 12',Math.max(12,m.end)+' × '+m.height],
 [3,T('Y 压缩','Y pass'),m.x.join(' · '),'0 · 0 · 0','0 → 12',Math.max(12,m.end)+' × 7'],
 [3,T('修复 W','Repair W'),m.x.join(' · '),'0 · 0 · 0','0 → '+m.end,m.end+' × 7']],
 detail:T('间距核验','Spacing audit')+'　'+m.checks.map(q=>q.pair+'  '+q.space+(q.pass?' ≥ ':' < ')+s.gap).join('　/　'),
 quiz:[
 [T('原例中三个单元各宽 4，最小间距为 1。最终宽度是多少？','Three cells of width 4, two gaps of 1. Final width?'),['12','14','20'],1,T('只保留两段间距，4 + 1 + 4 + 1 + 4 = 14。','There are two gaps. 4 + 1 + 4 + 1 + 4 = 14.')],
 [T('Y 方向的约束应该根据哪一步建立？','Which geometry defines the Y constraints?'),T(['原始位置','修复导线后','X 压缩后'],['Input','After wire repair','After the X pass']),2,T('X 压缩改变水平投影，必须重新检查重叠。','The X pass changes horizontal projections. Test them again.')],
 [T('宽度变小，但 B 和 C 贴在一起，最小间距是 1。','Width shrinks, but B and C touch with a required gap of 1. What follows?'),T(['改善但不合法','合法且改善','没有改善'],['Improved but illegal','Legal and improved','No improvement']),0,T('跨度判定和合法性检查独立进行。','Span improvement and legality are separate tests.')],
 [T('原例压缩之后，高度为什么变成 7？','Why is the final height 7 in the original case?'),T(['单元被拉高','W 仍在 y = 7','把芯片改小了'],['Cells grew taller','W stays at y = 7','The chip shrank']),1,T('下边界从 1 降到 0，导线仍是最高的图形。','The bottom moves from 1 to 0. The wire remains at the top.')]],
 articles:[
 [T('为什么取最长路径？','Why a longest path?'),T('每条约束都给出坐标下界。固定宽度后，后一个单元的左边界至少等于前一个单元的右边界加最小间距。多个下界同时存在时取最大值。本例的图是一条链，沿链累加就能得到最早的可行位置。','Each constraint gives a lower bound. The next left edge must be at least the previous right edge plus the required gap. Take the maximum of all bounds. This row forms a chain, so adding along it gives the earliest feasible positions.')],
 [T('宽度和面积是两个问题','Width and area differ'),T('原例的包围盒从 20 × 6 变成 14 × 7。教材的 improved 用逻辑或连接两个跨度的严格下降条件。把间距设为 3，宽度仍会减小，但包围盒面积从 120 增到 126。','The reference bounds change from 20 × 6 to 14 × 7. The improved flag uses a strict decrease on either axis. Try a gap of 3. Width falls, yet bounding area grows from 120 to 126.')],
 [T('为什么修复 W？','Why repair W?'),T('导线在 X 轮保留原长，移动到 [0, 12]。Y 轮只移动单元。最后让 W 的横向范围覆盖单元包围盒。这个操作只演示跨度修复，未求解实际的引脚连接和绕障。','W moves to [0, 12] in the X pass. Only cells move in Y. Finally span the cell bounds with W. This illustrates span repair. Actual pin connectivity and obstacle avoidance require separate routing.')],
 [T('模型边界','Model scope'),T('编辑器保持单行矩形与整数坐标。为保留共同的纵向投影，A、B 的底边限制在 1 到 3，C 的底边固定为 1。合法性按教材排除导线。漏间距是本课额外加入的故障实验。','The editor preserves an integer row with overlapping vertical projections. A and B start at heights 1 to 3. C stays at 1. The course legality check excludes wires. The missing gap is a deliberate fault added here.')]]
 };
}
