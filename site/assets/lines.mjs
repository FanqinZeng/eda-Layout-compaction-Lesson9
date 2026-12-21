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
