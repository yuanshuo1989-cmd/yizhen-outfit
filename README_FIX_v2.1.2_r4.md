# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r4

本包不包含约 45.6 MB 的 `vision_model.onnx`。继续保留仓库中的 `models/mobileclip2-s0/vision_model.onnx`。

## 本次识别修复

- 恢复并随包提供 32 张本地衣物参考图；MobileCLIP2-S0 会分别提取用户照片和参考图的向量，再进行本地相似度分类。
- 录入表单顶部显示类别 Top 3、各自参考置信度、主体颜色候选和占比。
- 类别或颜色置信度偏低时明确显示“低置信度 · 请核对”，所有表单字段仍可直接修改。
- 置信度是相对于本地参考库的归一化参考值，不是商品级概率，界面中已明确说明。
- 自动命名严格使用“颜色 + 类别”。`米白`会命名为`米白色针织衫`，类别有效时不再生成笼统的“衣物”。
- 颜色识别只采样中央椭圆主体区域，使用图片边缘估计背景颜色，并在 Lab 色彩空间抑制与背景相近的像素，再聚类输出候选色及占比。
- 暖色墙面、木地板等边缘背景不会再直接参与主色平均。
- 首次识别会建立 32 张参考图的本地向量缓存；之后直接复用。

## 保持不变

- PWA 对外版本仍为 `v2.1.2`，缓存修订号为 `2026-12-04-r4`。
- 模型路径仍为 `models/mobileclip2-s0/vision_model.onnx`。
- IndexedDB 名称、版本、衣柜字段与历史记录结构未改变。
- 天气、评分、备份、拍照、相册选择、底部导航和现有交互保持不变。
- r3 的模型超时与具体诊断功能继续保留。

## 覆盖部署

1. 先在当前 App 的“设置”中导出 JSON 备份。
2. 解压本 ZIP。
3. 把解压目录中的所有程序文件和整个 `ai-prototypes/` 文件夹覆盖到 GitHub 仓库根目录。
4. 保留仓库中现有的 `models/mobileclip2-s0/vision_model.onnx`。
5. Commit message：`Add recognition confidence and subject color analysis`。
6. Commit to main，然后 Push origin。
7. 等 GitHub Pages deployment 变绿。
8. 打开 `你的Pages地址/version.json`，确认 `cacheRevision` 为 `2026-12-04-r4`。
9. 首页刷新一次，关闭后重新打开一次；iPhone Safari 也执行一次，再启动主屏幕 PWA。

第一次 r4 识别会额外显示“正在建立本地衣物参考库 1/32…32/32”。参考向量建立完成后会缓存，不需要每次重建。
