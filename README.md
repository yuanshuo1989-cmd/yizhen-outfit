# Yizhen 的每天穿搭 — v2.1.2（2026-12-04-r8，不含模型文件）

本包包含 PWA 程序与 32 张本地衣物参考图，不包含约 45.6 MB 的 `vision_model.onnx`。如果模型已经在现有 GitHub 仓库中，请保留原文件，不需要重新上传。完整修复内容与覆盖步骤见 `README_FIX_v2.1.2_r8.md`。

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

4. 可选但推荐：在 Windows PowerShell 校验：

```powershell
Get-FileHash .\vision_model.onnx -Algorithm SHA256
```

期望 SHA-256：

```text
13D20EBFA8A8F63890EB2727FE4DC63009FF970F43E0F7D9D2ED999659F70C8A
```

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
```

保持原来的 GitHub Pages 地址不变。部署后打开「设置」，应看到版本 `v2.1.2`，再点「检查」确认模型可访问。

## v2.1.2 固定改动

- 模型固定从 `./models/mobileclip2-s0/vision_model.onnx` 同源加载，不再从 Hugging Face 下载模型。
- 收录同时支持「拍照」与「从相册选择」。两个入口进入同一识别流程。
- 设置页显示 PWA 版本 `v2.1.2`。
- 不预缓存模型；第一次识别时下载，之后由 Service Worker 缓存。

## 升级前

建议先在旧版「设置」中导出 JSON 备份。升级不会主动清除当前网站地址下的浏览器数据，但手动清理 Safari 网站数据、改变域名或仓库地址会使本地数据不可见。
