# Layout Compaction 09 · 顺序压缩

[中文互动课堂](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/?lang=zh) · [English](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/?lang=en) · [Python](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/python/?lang=zh) · [任务 #84](https://github.com/yongfu-li/eda-learning/issues/84) · [教材与示例](https://github.com/yongfu-li/eda-learning/tree/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_compaction/module03-05-sequential-compact)

[播放六分钟中文视频](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/media/compaction.mp4) · [打开互动主课](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/)

主课从两个模块开始，逐步引入有向图、最长路径和顺序压缩。中文视频使用默认布局，网页和视频共用计算程序、画面与语音索引。拖动后网页会按新布局选择讲解，时长随之变化。第四、五节共用输入。

| 开始时间 | 内容 | 动手验证 |
| --- | --- | --- |
| 0:00 | 投影与间距 | 从重叠到相接，再多留一格 |
| 1:15 | 建图与删边 | 直接下界 5 已被路径下界 9 保证 |
| 2:31 | 最长路径 | 在 4 与 5 中选择，复核间距 |
| 3:44 | 交换压缩顺序 | 从相同输入比较 X → Y 与 Y → X |
| 4:48 | 面积与最优性 | 比较 63 与 39，再压一轮得到 56 |

![互动版图与分步讲解](docs/lesson.png)

## [拓展示例 · 自由布局与二维压缩](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/advanced.html)

拖动 11 个单元中的任意一个，拉右边缘改变宽度，或用方向键微调选中单元。即使正在播放，也能直接接手屏幕上的位置。松手时坐标对齐整数网格，重新生成 X 图和 Y 图。关闭“松手后自动讲解”可连续编辑。进阶实验使用浏览器的中文语音合成，无法朗读时仍显示字幕。

原例从 44 × 18 压到 27 × 14。将 B 放到 (47, 9) 后，横向图出现 K → B，输出为 31 × 14。撤销后把 B 放到 (0, 21)，切换到 Y 轴观察 A → B。程序检查所有 55 对单元的最小间距。操作顺序是先 X 后 Y，结果不保证全局最小面积。

## [教材算例与导线修复](https://fanqinzeng.github.io/eda-Layout-compaction-Lesson9/detail.html)

中文原例约 7 分 35 秒。第三步逐个计算六个边界坐标，解释如何用最长路径给出下界，以及为什么这一行可以达到该下界。把最小间距调到 3，再听最后一步。宽度从 20 降到 18，面积却从 120 增至 126。

## 如何操作

点“开始讲解”或直接拖动图形。拖动时画面连续移动，计算采用最近的有效整数网格，松手后图形对齐。松手后用修改前后的计算结果选择反馈语句，再按新状态继续播放。通过侧栏、进度条或逐句讲稿定位。方向键移动选中的图形，Shift 加左右键调整 B 的宽度。CC 显示双语字幕。切换语言会保留当前布局和讲解位置。下方可查看计算记录，下载当前结果，或将输入传入浏览器 Python。

Drag directly in the animation. A shared clock synchronizes the recorded bilingual speech and SVG scene. Each edit rebuilds the remaining explanation from the solver state. Compare scenarios, inspect the live table and run the same input with an independent Python implementation. The lesson runs in the browser without a remote speech service.

## 本地运行

使用 Python 3，双击 macOS 的「打开课程.command」或 Windows 的 Start-Windows.cmd。也可在仓库根目录运行下列命令，打开 [本地课堂](http://127.0.0.1:8080/)。

```sh
python3 scripts/serve.py --port 8080
```

## 验证与复现

```sh
node --test tests/*.test.mjs
python3 tests/crosscheck.py
python3 scripts/core_browser.py
python3 scripts/browser.py
python3 scripts/advanced_browser.py
```

浏览器检查使用 Python Playwright 和 Edge，其他兼容浏览器可用 `--browser` 指定路径。发布文件均在 site/。网页从本地媒体目录加载所选语言的音频，Python 运行时只在实验页加载。脚本或数值范围改变后，可在具有 Tingting 和 Samantha 语音的 macOS 上安装 numpy、imageio-ffmpeg 并运行 `python3 scripts/voice.py` 重建旁白。需要 Node.js 20 以上版本读取双语讲稿。

运行 `python3 scripts/voice.py --short` 重建主课配音，再运行 `python3 scripts/movie.py` 生成 1280 × 720、24 帧每秒的中文 MP4。需要本地安装 Python Playwright、Edge、numpy 和 imageio-ffmpeg。

[模型范围与验收](PROGRESS.md) · [原始数据](site/downloads/tiny_compact.json) · [参考解法](site/downloads/reference.py) · [归属和许可](THIRD_PARTY_NOTICES.md)
