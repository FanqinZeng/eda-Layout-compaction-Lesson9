export const phrases={
 intro:['只看两个方块。能把它们挪得更近，又不碰到对方吗？','Can we move these two blocks closer without letting them touch?'],
 up:['这次把方块上下摆放。试着判断，哪一块应该留在下面？','Stack the blocks vertically. Which one should stay below the other?'],
 offset:['两个方块斜着错开。先向左推，再看它们能不能一起落到底。','These blocks are staggered. Slide them left, then see whether both can reach the floor.'],
 touch:['两个方块的高度范围刚好相接。没有重叠，是否就留够了间距？','These vertical spans just touch. Is that enough clearance?'],
 overlap:['上下范围有重叠。为了避免相撞，左右必须留出间距。','Their vertical spans overlap. Leave a horizontal gap to avoid a collision.'],
 border:['上下刚好相接，间隔是零。规则要求留空，所以仍要左右分开。','The vertical edges meet with zero clearance. The blocks still need a horizontal gap.'],
 narrow:['上下虽然分开，但间隔还没达标。左右仍要留空。','The vertical gap is too small, so horizontal separation is still needed.'],
 separate:['上下间距已经足够。两块都可以靠到左边。','There is enough vertical clearance. Both blocks can slide all the way left.'],
 leftA:['先让 A 靠左。再从 A 的右边留出间距，放下 B。','Move A left first. Leave the required gap to its right, then place B.'],
 leftB:['现在 B 在左边。先放 B，留出间距，再放 A。','B is on the left now. Place B, leave the gap, then place A.'],
 stacked:['横向压缩后，两块的左边对齐了。现在看谁在下方。','Both left edges align after the horizontal pass. Now check which block is lower.'],
 floor:['左右已有足够间距，两块可以一起落到底边。','The horizontal gap is sufficient. Both blocks can move down to the floor.'],
 lowA:['A 在下方，先落到底边。B 停在 A 上方，中间留出规定的间距。','A is lower. Place A on the floor and B above it with the required gap.'],
 lowB:['B 在下方，先落到底边。A 放在 B 上方，留出规定的间距。','B is lower. Place B on the floor and A above it with the required gap.'],
 resultX:['最后左右排列。试着把其中一块往上拖，看看结果何时改变。','They finish side by side. Drag a block up to find when that changes.'],
 resultY:['最后上下排列。决定上下顺序的是刚才的纵向位置。','They finish stacked. Their original vertical positions determine the order.'],
 rule:['记住，每压完一个方向，都要用新的位置判断另一个方向。','After each pass, use the new positions to decide the next move.']
};
for(let n=1;n<=2;n++)phrases['gap'+n]=['这次至少要留 '+n+' 格。','Leave at least '+n+(n===1?' unit.':' units.')];
Object.assign(phrases,{
 combine:['现在加上第三块。先看底下的两块，再看看上面那一块。','Now add a third block. Look at the bottom pair and then the one above.'],
 compare:['这次要逐对比较。上下没留够间距的两块，必须左右分开。','Compare each pair. A pair with too little vertical space needs horizontal clearance.'],
 across:['先往左压。只在互相挡住的方块之间保留横向间距。','Slide left. Keep a horizontal gap only between blocks that would block each other.'],
 down:['再往下压。左右有空隙的可以并排，挤在同一列的就要上下叠放。','Slide down next. Blocks with horizontal clearance can sit side by side. Blocks in the same column must stack.'],
 allrow:['现在三块左右排开，都可以落到底边。','All three blocks are now side by side and can reach the floor.'],
 allcol:['现在三块左侧对齐，需要从下到上依次叠放。','All three left edges align. Stack the blocks from bottom to top.']
});
