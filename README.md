# Yizhen的每天穿搭 — MobileCLIP2-S0 识图版（v2.1.1）

本版只更换识图内核。`index.html`、`styles.css`、页面布局、按钮、表单、录入流程、衣橱、天气推荐、评分、历史、备份与恢复逻辑均保持 v2.0.1 不变。

## 新识图方案

拍照或选择衣物照片后，应用仍自动预填名称、类别、颜色、风格、季节、保暖度、防水属性与图案。内部改为三段式处理：

1. **MobileCLIP2-S0 视觉语义编码**
   - 使用 `plhery/mobileclip2-onnx` 的 S0 vision encoder。
   - 在浏览器本机通过 Transformers.js / ONNX Runtime 执行。
   - 将用户照片与随 App 提供的 32 张小型衣物参考图做语义相似度匹配，识别 T 恤、衬衫、针织衫、卫衣、夹克、风衣、羽绒服、连衣裙、裙子、裤子、鞋和配饰等。
   - 只下载约 45.6 MB 的 S0 视觉模型；不下载约 254 MB 的文本编码器，因此首次下载量仍控制在约 50–70 MB 量级（含运行库和配置）。

2. **本地颜色与图案分析**
   - 使用 Lab 色彩空间、背景排除与聚类提取主色和调色板。
   - 根据色彩数量、亮度变化和边缘密度判断纯色、纹理、多色或印花。

3. **规则引擎**
   - 根据识别到的具体衣物类型映射类别、风格、季节和保暖度。
   - 颜色仍由本地图像分析决定，避免模型把浅蓝、米白等颜色误判为类别特征。
   - 用户在识别完成前手动修改的字段仍不会被自动结果覆盖。

> 自动识别用于减少录入工作，不是商品级材质鉴定。复杂背景、多人穿着、叠放、遮挡、极端光线和非常小众款式会降低准确度；保存前仍应检查预填字段。

## v2.1.1 iPhone / 上海网络修复

- 模型下载会先探测国内加速源，再回退到官方源，避免在上海网络环境中无限等待 Hugging Face。
- 运行库、模型源和模型下载都加入超时保护；若 30 秒没有任何下载进度，会自动完成本地颜色/纹理基础识别，不再卡死。
- 完整 AI 可稍后点“重新识别”重试；衣物照片和表单内容不会因超时丢失。
- UI、页面结构、按钮、表单与衣橱数据结构未改。

## 下载与缓存

- ZIP 本身不包含 45.6 MB 模型，所以压缩包很小。
- 第一次进行完整 AI 识别时，需要联网下载 MobileCLIP2-S0 与 Transformers.js 运行库。
- 模型由浏览器缓存，之后通常直接本机加载。
- 32 张衣物参考图已包含在 `ai-prototypes/`，压缩后合计不到 0.1 MB，并由 Service Worker 离线缓存。
- 设置页原有“清除 AI 模型缓存”按钮继续有效；清除后下次识别会重新下载模型并重建本地参考向量。

## 隐私

- 衣物照片不会上传到第三方识图 API。
- MobileCLIP2-S0、颜色算法和规则引擎均在当前浏览器内执行。
- 第一次识别时网络仅用于下载公开模型和运行库。
- 衣橱、照片、历史和评分仍保存在当前站点的 IndexedDB 中。

## 部署到 GitHub Pages

把本文件夹内的内容原样上传到仓库根目录：

```text
index.html
styles.css
app.bundle.js
app.js
vision.js
manifest.webmanifest
sw.js
README.md
TEST_REPORT.md
ai-prototypes/
icons/
```

不要漏传 `ai-prototypes/`。然后保持原 GitHub Pages 地址不变：

1. Settings → Pages
2. Source：Deploy from a branch
3. Branch：main
4. Folder：/ (root)
5. 保存并等待部署完成

更新前建议先导出 JSON 完整备份。网址不变时，原 IndexedDB 衣橱数据通常会继续保留。

## iPhone 更新

1. 等 GitHub Pages 部署完成。
2. 先用 Safari 打开原网址并刷新一次。
3. 彻底关闭主屏幕上的 PWA，再重新打开。
4. 第一次拍照识别时保持联网，等待模型下载完成。
5. 若仍显示旧版，可再次刷新 Safari 页面；不要先清除网站数据，除非已导出备份。

## Windows 本地测试

直接双击 `index.html` 时，所有页面和按钮仍可操作，本地颜色/纹理基础识别也可运行。由于浏览器对 `file://` 的模型与缓存能力有限，完整 MobileCLIP2-S0 识别、Service Worker、PWA 安装和定位请在 `http://localhost` 或 GitHub Pages HTTPS 地址测试。

本地服务器示例：

```bash
python -m http.server 8000
```

然后打开 `http://localhost:8000`。

## 备份兼容性

v2.0.1 的 IndexedDB 数据和 JSON 备份结构未改动。导入器继续兼容 `clothes`、`garments`、`items`、`wardrobe` 以及 `history`、`outfitHistory`、`ratings` 等旧字段。
