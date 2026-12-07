一真 · 每日穿搭 v2.2（no-model）
=================================

本版识别策略
------------
1. 桌面浏览器：使用 models/mobileclip2-s0/vision_model.onnx 和 32 张本地衣物参考图。
2. iPhone 浏览器：使用轻量级本地颜色/轮廓识别，不下载、不读取、不初始化 ONNX 模型。
3. 自动命名统一为：类别（偏颜色色），例如“针织衫（偏米白色）”或“针织衫（偏米白/棕色）”。
4. 桌面和 iPhone 的备份都使用 yizhen-outfit-backup / formatVersion 2，可相互导入。

部署步骤
--------
A. 解压本 ZIP。
B. 把已有的 vision_model.onnx 放到：
   models\mobileclip2-s0\vision_model.onnx
C. 如果 vendor\onnxruntime 中还没有运行库，在 Windows PowerShell 5.1 中从根目录运行：
   powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File .\download-ort-runtime.ps1
D. 确认下面 4 个文件存在：
   models\mobileclip2-s0\vision_model.onnx
   vendor\onnxruntime\ort.min.js
   vendor\onnxruntime\ort-wasm-simd-threaded.mjs
   vendor\onnxruntime\ort-wasm-simd-threaded.wasm
E. 上传“本目录里面的全部内容”到 GitHub Pages 仓库根目录，不要把外层文件夹再套一层；若模型已在线，不需要通过网页重新上传 40+ MB 模型。
F. 发布后打开 /version.json，应看到 version 为 2.2，cacheRevision 为 2026-12-07-v2.2-ortmap。
G. 首次验证可打开：https://yuanshuo1989-cmd.github.io/yizhen-outfit/?v=2.2-ortmap-20261207

升级前
------
先在旧版“设置”中导出 JSON 备份。v2.2 可读取：
- v2.2 标准备份；
- 含 data.wardrobe 的旧备份；
- 顶层 wardrobe/items/clothes/garments 数组；
- 顶层直接为衣物数组的早期备份。

检查
----
桌面：设置 -> 检查识图引擎，应显示“桌面 ONNX Session 已就绪”。
iPhone：设置 -> 检查识图引擎，应显示“iPhone 轻量模式不会下载或初始化 ONNX 模型”。

桌面浏览器控制台输入：
YizhenVision.ORT_RUNTIME_URLS

在本仓库的 GitHub Pages 地址上必须严格显示：
base:   https://yuanshuo1989-cmd.github.io/yizhen-outfit/vendor/onnxruntime/
script: https://yuanshuo1989-cmd.github.io/yizhen-outfit/vendor/onnxruntime/ort.min.js
mjs:    https://yuanshuo1989-cmd.github.io/yizhen-outfit/vendor/onnxruntime/ort-wasm-simd-threaded.mjs
wasm:   https://yuanshuo1989-cmd.github.io/yizhen-outfit/vendor/onnxruntime/ort-wasm-simd-threaded.wasm

任一 URL 都不应包含两次 vendor/onnxruntime。
