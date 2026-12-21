# 模型范围与检查

依据 [Layout Compaction 09](https://github.com/yongfu-li/eda-learning/tree/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_compaction/module03-05-sequential-compact)。原始教材提交为 `003bcd49e3794e6cfd2680181cdbd347d673ad07`。

仅处理纵向投影相交且水平有序的三个单元。先计算 X 约束链，再把各单元底边移到 0，将水平导线调整到单元包围盒。导线计入跨度，不计入单元合法性。教材原例为 20 × 6 → 14 × 7。宽或高任一严格减小即为改善。漏间距对照故意删掉 B–C 下界中的间距并保留原规则核验。

- 300 组随机输入与独立 Python 实现对照。其中 257 组标准模式也与上游求解器逐项比对，另有 43 组故障实验。
- 测试核验讲稿散列、音轨完整性、句段索引、计算边界和不同帧的几何数据。实际浏览器检查包括播放中修改，切换语言，进入末章和把状态传至 Python。
- 互动演示由网页按状态实时绘制。音频来自预制语句，支持的输入范围由编辑器限定。测试未覆盖实体手机或逐句人工听审。
- [GitHub Pages 部署日志](https://github.com/FanqinZeng/eda-Layout-compaction-Lesson9/actions/workflows/pages.yml)
- 逐边记录所有候选坐标，验证每个节点都取到可行下界。在讲解中同步显示中间值和当前步骤。修改输入后，播放时长也可能随分支变化。
- 用 Edge 在第一步和第五步各做 24 次连续水平位移，每次 2 CSS 像素。检查目标随指针的位移，不以该测试推断设备的输入延迟。
