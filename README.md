# Yizhen 的每天穿搭 — v2.1.2（2026-12-04-r10，不含模型文件）

本包包含 PWA 程序与 32 张本地衣物参考图，不包含 `vision_model.onnx`，也不包含由它生成的 `.bin` 分片。用户当前模型为 45,555,784 字节；生成脚本会以实际文件为准记录大小和 SHA-256。如果模型已经在现有 GitHub 仓库中，请保留原文件。完整 iPhone 分片修复与覆盖步骤见 `README_FIX_v2.1.2_r10.md`。

## 使用前必须放入模型

1. 解压 ZIP。
2. 找到你已经下载好的 `vision_model.onnx`。
3. 把它复制到：

```text
Yizhen_Daily_Outfit_AI_PWA_v2.1.2/
└─ models/
   └─ mobileclip2-s0/
      └─ vision_model.onnx
```

4. 可选但推荐：在 Windows PowerShell 查看当前文件的实际 SHA-256：

```powershell
Get-FileHash .\vision_model.onnx -Algorithm SHA256
```

脚本不会与旧版固定哈希比较；它会把这个实际 SHA-256 写进 manifest，并在分片前后再次核对源文件未改变。

5. 在仓库根目录运行 `prepare-iphone-model-shards.ps1`。它保留原模型，并生成 iPhone 需要的 `vision_model.parts.json` 和11个静态 `.bin` 分片（当前45,555,784字节模型、4 MiB分片）。

## 上传 GitHub Pages

把本文件夹内的全部内容上传并覆盖仓库根目录；不要只上传 `index.html`。确认仓库里能看到：

```text
index.html
styles.css
app.bundle.js
vision.js
sw.js
manifest.webmanifest
icons/
ai-prototypes/
models/mobileclip2-s0/vision_model.onnx
models/mobileclip2-s0/vision_model.parts.json
models/mobileclip2-s0/vision_model.parts/part-000.bin ... part-010.bin
```

保持原来的 GitHub Pages 地址不变。部署后打开「设置」，应看到版本 `v2.1.2`，再点「检查」确认模型可访问。

## v2.1.2 固定改动

- 电脑端固定从 `./models/mobileclip2-s0/vision_model.onnx` 同源加载，不再从 Hugging Face 下载模型。
- iPhone 优先顺序读取约 4 MiB 的同源静态分片，避免 GitHub Pages 单个约 40 MB gzip 响应触发 WebKit `TypeError: Load failed`。
- 收录同时支持「拍照」与「从相册选择」。两个入口进入同一识别流程。
- 设置页显示 PWA 版本 `v2.1.2`。
- Service Worker 完全绕过单文件模型、分片清单和所有分片；不会 clone 或写入 Cache Storage。

## 升级前

建议先在旧版「设置」中导出 JSON 备份。升级不会主动清除当前网站地址下的浏览器数据，但手动清理 Safari 网站数据、改变域名或仓库地址会使本地数据不可见。
