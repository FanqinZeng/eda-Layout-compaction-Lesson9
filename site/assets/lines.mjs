export const phrases={
 intro:['看这三个单元。拖动它们，或者改变间距，后面的动画就用你的布局继续。','Look at these three cells. Drag one or change the gap. The rest of the animation will use your layout.'],
 measure:['沿着下方的标尺，量出最左到最右的距离。我们量的是图形的包围盒，芯片本身宽二十四。','Read the span from the leftmost to the rightmost object. We measure the bounding box. The chip itself is twenty-four units wide.'],
 row:['三个单元在纵向都有重叠，所以横向必须保持顺序，并在相邻单元之间留出间距。','The three cells overlap in vertical projection. Preserve their horizontal order and leave a gap between neighbors.'],
 edge:['先把第一个单元靠左。它的右边界加上最小间距，给出了第二个单元最靠左的位置。','Anchor the first cell on the left. Its right edge plus the gap sets the earliest position of the second cell.'],
 chain:['再从第二个单元推到第三个。沿约束链把宽度和间距相加，就得到最紧的横向跨度。','Continue from the second cell to the third. Adding widths and gaps along the constraint chain gives the tightest horizontal span.'],
 fault:['为了检验检查器，这一轮故意漏掉最后一段间距。注意后两个单元现在贴在一起。','To test the checker, this run deliberately omits the last gap. The last two cells now touch.'],
 y:['用横向压缩后的坐标重新检查投影。三个单元在水平方向不再重叠，可以独立向下移动。','Recheck horizontal projections after the first pass. The three cells have no positive horizontal overlap. Each can move down independently.'],
 floor:['底边落到零。单元的宽和高都没有变，导线仍然在高度七的位置。','The bottom edges reach zero. Cell sizes are unchanged. The wire stays at height seven.'],
 wire:['现在修复导线。把它的左右端点对齐到三个单元共同的包围盒，保持纵坐标不变。','Repair the wire by aligning its ends with the bounding box of the three cells. Keep its vertical coordinate fixed.'],
 height:['别忽略上方的导线。把它也算进去，最终高度是七，比开始时更高。','Include the wire above the cells. The final height is seven, taller than the initial span.'],
 check:['逐对检查单元。这里的合法性只看矩形之间的重叠和间距，不检查导线连通性。','Check the cell pairs. Legality here tests overlaps and spacing between rectangles. Wire connectivity is outside this check.'],
 valid:['两道间距都满足下限。恰好等于下限也算通过。','Both gaps meet the minimum. Equality passes the check.'],
 invalid:['最后一道间距是零，布局不合法。即使看起来更紧，也不能接受这个结果。','The last gap is zero, so this layout is illegal. Even if it looks tighter, reject it.'],
 smaller:['最终宽度减小了。教材只要求宽或高有一个减小，所以改善标志成立。','The width decreased. The course flags improvement when either dimension shrinks, so the improvement flag is true.'],
 same:['宽度没有变，高度也没有减小。做完两轮压缩，并不保证一定有改善。','Width stayed the same and height did not decrease. Two passes do not guarantee improvement.'],
 bigger:['要求的间距占用了更多空间，最终比原来更宽。两个方向都没有缩小。','The required gaps consume more space. The final layout is wider, and neither dimension shrank.'],
 finish:['试着改变中间单元的宽度，再看第三个单元的位置和导线的右端怎样一起变化。','Change the middle cell width. Watch how the third cell and the right end of the wire move together.'],
 fix:['关掉漏间距实验，检查合法性和改善标志是否会一起改变。','Turn off the missing-gap experiment. See whether legality and improvement change together.']
};
for(let n=1;n<=4;n++)phrases['gap'+n]=['本轮要求的最小间距是 '+n+'。','The required gap is '+n+'.'];
for(let n=10;n<=24;n++){
 phrases['start'+n]=['现在的初始宽度是 '+n+'。','Your initial width is '+n+'.'];
 phrases['end'+n]=['压缩后的宽度是 '+n+'。','The resulting width is '+n+'.'];
}
for(let n=2;n<=6;n++)phrases['middle'+n]=['中间单元的宽度是 '+n+'。','The middle cell is '+n+' units wide.'];
// Every sentence below corresponds to a visible step in the derivation.
Object.assign(phrases,{
 goal:['先猜一个问题。只把中间的单元向右挪一格，最后的宽度会跟着增加一格吗？先记下你的判断。','Make a prediction. If we slide the middle cell one unit to the right, will the final width also grow by one? Keep that prediction in mind.'],
 bounds:['先看包围盒的两个端点。左边取所有左边界的最小值，右边取所有右边界的最大值。两者相减才是跨度。','Take the minimum of all left edges and the maximum of all right edges. Their difference is the span, even when the leftmost object starts away from zero.'],
 initialWire:['金色的导线也算一个图形。如果把整排单元往右移，最左边的点甚至可能落在导线上。','The gold wire is also an object. Move the row far enough to the right and the leftmost point can even belong to the wire.'],
 gapMeasure:['再看两段空白。每段都用后一个单元的左边界，减去前一个单元的右边界。空白是测量值，最小间距是设计规则。','Measure each gap by subtracting the previous right edge from the next left edge. The gap is an observation. The minimum spacing is a design rule.'],
 spare:['把测得的间距减去规则要求，得到余量。余量为正可以收紧，为负就必须补足。先别假定每个单元都会往左走。','Subtract the required spacing to find the slack. Positive slack can be removed. A deficit needs more space, so some cells may actually move right.'],
 geometry:['先沿纵轴比较两个矩形。取两条上边中较低的一条，再减去两条底边中较高的一条。正数说明投影有共同区间。','Compare the vertical intervals. Take the lower top edge and subtract the higher bottom edge. A positive result means the projections overlap.'],
 graph:['把每个单元拆成左边界和右边界两个节点。箭头的方向是从已知位置，指向受到它约束的位置。','Give each cell two nodes, one for each edge. An arrow runs from a known position to the position it constrains.'],
 weight:['一条带权箭头表示，终点坐标至少等于起点坐标加上权值。穿过单元的箭头取单元宽度，跨过空白的箭头取最小间距。','An arrow sets a lower bound. Its destination must reach the source coordinate plus the edge weight. Use cell width inside a cell and required spacing between cells.'],
 rigid:['单元宽度固定。这里求最靠左的位置时，右边界会恰好落在左边界加宽度的地方，单元不会被拉扁。','Widths are fixed. At the earliest feasible position the right edge is exactly one width beyond its left edge. The pass never squeezes a cell itself.'],
 transitive:['为什么不再连一条从第一个单元到第三个单元的间距边？中间夹着一个有宽度的单元，沿链走给出的下界已经更强。','Why omit a direct spacing edge from the first to the third cell? The chain passes through a cell of positive width, so it already enforces a stronger bound.'],
 omitExplain:['注意故障开关。为了测试最后的检查器，我们故意把最后一条间距边的权重设成零，核验时仍然使用原来的规则。','The fault switch sets the last spacing weight to zero. The final checker still uses the real rule, which lets us test its independence.'],
 source:['加入一个坐标为零的源点，要求每个左边界都不能在它左侧。先固定第一个单元，再沿箭头的方向计算。','Add a source at zero. No left edge may lie to its left. Place the first cell, then process the remaining nodes in arrow order.'],
 relax:['如果一个节点有多个前驱，要把每个前驱给出的候选坐标都算出来，再取最大值。取最小值会漏掉更严格的下界。','For a node with several predecessors, compute every candidate coordinate and take the maximum. A minimum would ignore a stronger lower bound.'],
 middleEdge:['现在算中间单元的右边界。在已经求出的左边界上加它自己的宽度。试着拉宽白色把手，看这一步的结果怎么向后传。','Compute the middle right edge by adding its width to the left position we just found. Widen the handle to see how this change propagates downstream.'],
 proof:['把从源点出发的一条路径上的不等式相加，中间坐标会抵消。于是路径的总权值，就是末端坐标不能低于的数。','Add the inequalities along any path from the source. Intermediate coordinates cancel. The path weight is therefore a lower bound on its last coordinate.'],
 attain:['每条路径都给出一个下界，最长的那条最严格。按拓扑顺序逐个取最大值，所有入边同时满足，这个下界也就真的能达到。','Every path gives a bound. The longest is strongest. Taking maxima in topological order satisfies every incoming edge, so the bound is attainable.'],
 complexity:['在无环图里，按拓扑顺序处理，每个节点和每条边只需要访问一次。这个成本只指求解，找出哪些矩形互相约束还需要额外工作。','On an acyclic graph, the ordered solver visits each node and each edge once. This excludes the separate work of finding which rectangles constrain one another.'],
 whyY:['第二轮为什么要重新建图？横向位置已经改变。现在只有水平投影有正长度交集的单元，才需要比较上下次序。','Why rebuild the graph for the second pass? The horizontal positions changed. Only cells with positive horizontal overlap now need vertical ordering constraints.'],
 yTest:['把相邻的水平区间相交。两个区间分离时没有交集，端点刚好相碰时交集长度也为零。两种情况都没有新增纵向约束。','Intersect neighboring horizontal intervals. Separated intervals share nothing, and touching endpoints have zero overlap length. Neither case creates a new vertical constraint.'],
 yGraph:['此时每个底边只受源点的零下界约束。顶边坐标等于底边加单元高度，所以第三个单元最高，高度为五。','Each bottom edge now has only the zero bound from the source. Add the cell height to get its top. The third cell reaches five, the highest cell top.'],
 wireBefore:['回头看导线。它原来的长度是十二，横向压缩只把左端移到零，右端就停在十二。这个位置不一定是最右侧的单元边界。','The original wire is twelve units long. The horizontal pass anchors its left end at zero and leaves its right end at twelve. That may miss the last cell edge.'],
 wireMore:['最右侧单元超出了原来导线的覆盖范围。保持导线高度不变，把右端向右延长，直到与单元边界对齐。','The rightmost cell extends past the old wire span. Keep the wire height and extend its right endpoint until it reaches the cell boundary.'],
 wireLess:['导线的右端超出了单元包围盒，所以修复时要缩短它。这里的修复同时允许伸长和缩短。','The wire overhangs the cell bounds. Trim its right endpoint. Repair can shorten the wire as well as extend it.'],
 wireSame:['导线右端已经落在单元包围盒的右边界，修复前后坐标相同。','The wire already ends at the right edge of the cell bounds. Repair leaves its coordinates unchanged.'],
 independent:['验证时只读取输出矩形和原始间距规则。不要把求解器刚才使用的约束直接当成检查结果，否则漏掉的约束也会漏检。','Verify the output rectangles against the original rule. Reusing only the solver edges would also hide any missing constraint from the checker.'],
 checkAB:['先核对前两个单元。第二个单元左边界减去第一个单元右边界，恰好等于规则下限，所以这一对通过。','For the first pair, subtract the right edge of the first cell from the next left edge. The difference equals the limit, so the pair passes.'],
 checkAC:['再看首尾两块。它们之间的距离包括中间单元的宽度。即使约束图省略了直接边，检查器仍然会核对这一对。','The distance between the outer cells includes the entire middle cell. Even though the graph omitted a direct edge, the checker still verifies this pair.'],
 checkBC:['最后比较第二个和第三个单元。特别留意这里比较的是实测间距和原始规则，而不是故障实验中改过的权值。','Finally compare the second and third cells. Test the measured gap against the original rule, even if a faulty edge used a different weight.'],
 separate:['合法性回答能不能用。改善标志只比较前后跨度。把两项判断分开，才不会误收一张更紧凑却违反规则的版图。','Legality tells us whether to accept the geometry. Improvement compares spans. Keeping the tests separate prevents accepting a tighter but illegal layout.'],
 sensitivity:['回到最初的预测。固定次序、尺寸和间距时，单独移动中间单元只会重新分配两边的空白。约束链的总权重不变。','Return to the prediction. With order, widths and spacing fixed, moving only the middle cell redistributes the two gaps. The chain weight stays constant.'],
 derivative:['如果改的是单元宽度，宽度增加一格，末端也会右移一格。正常模式下，间距下限增加一格，两条间距边都要加一。','Adding one unit to a cell width adds one to the final span. With both spacing edges enabled, increasing the gap by one adds two.'],
 area:['再比较包围盒面积，分别把前后的宽和高相乘。高度的增加可能抵消宽度的节省，所以面积和宽度要分开报告。','Multiply width by height before and after compaction. Extra height can offset the width saving. Report bounding area separately from width.'],
 paradox:['你当前看到的正是一个反例。宽度缩小了，包围盒面积却增大了。单看改善标志，会错过这个代价。','Your current case is a counterexample. Width fell but bounding area grew. The improvement flag alone misses that tradeoff.'],
 challenge:['用教材原例做个对照。把最小间距调到三，宽度从二十减到十八。面积却从一百二十变为一百二十六。','As a separate reference experiment, set the original gap rule to three. Width falls from twenty to eighteen, yet area rises from one hundred twenty to one hundred twenty-six.'],
 limits:['这一排的最长路径给出了固定次序下的最小宽度。换到多排布局，先压哪个方向可能改变另一个方向的约束，不能由此保证全局最小面积。','The longest path minimizes width for this fixed row order. In multiple rows, pass order can change the next graph. This gives no guarantee of globally minimum area.']
});
for(let n=5;n<=8;n++)phrases['leftB'+n]=['第二个单元的左边界现在是 '+n+'。','The second cell now starts at '+n+'.'];
for(let n=7;n<=18;n++)phrases['leftC'+n]=['第三个单元的左边界现在是 '+n+'。','The third cell now starts at '+n+'.'];
