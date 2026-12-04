# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r9

本包不包含约 40.3 MB 的 `vision_model.onnx`。继续保留仓库中的 `models/mobileclip2-s0/vision_model.onnx`。

## 确定性根因

Windows Chrome 的原始错误是：

```text
Failed to fetch dynamically imported module:
.../vendor/onnxruntime/ort-wasm-simd-threaded.mjs
```

ONNX Runtime Web 1.20.1 的 WASM backend 需要完整的同版本三项资源：

```text
ort.min.js
ort-wasm-simd-threaded.mjs
ort-wasm-simd-threaded.wasm
```

r8 的下载脚本和部署说明只准备了 JS 与 WASM，遗漏了由 ORT 动态 `import()` 的 `.mjs` sidecar。即使模型和 WASM 可访问，缺失 `.mjs` 仍会使 backend 初始化失败，并表现为 `SESSION_INIT_FAILED`。

## r9 修复

### 原子化下载完整三项

`下载ORT运行库.ps1` 现在从同一个固定版本来源一次性下载完整三项。某一来源只要有一项失败，该来源的整组文件都会被丢弃，再尝试下一来源；不会混用不同 CDN 或版本。

脚本检查：

- `ort.min.js` 至少 50 KB且不是HTML；
- `ort-wasm-simd-threaded.mjs` 至少10 KB且不是HTML；
- `ort-wasm-simd-threaded.wasm` 至少5 MB且具有WASM魔数 `00 61 73 6D`。

成功后生成：

```text
vendor/onnxruntime/ort-runtime-manifest.json
```

其中记录：

- package=`onnxruntime-web`；
- version=`1.20.1`；
- 统一来源URL；
- 三个文件的字节数；
- 三个文件的SHA-256。

### 运行前同源检查

App 在优先使用同源 ORT 前，真实 GET/Range 检查：

```text
ort.min.js
ort-wasm-simd-threaded.mjs
ort-wasm-simd-threaded.wasm
ort-runtime-manifest.json
```

要求：

- 三项均不能返回404；
- `.js/.mjs` 的 Content-Type 必须包含 `javascript` 或 `ecmascript`；
- `.wasm` 必须是 `application/wasm`；
- 不能返回HTML错误页；
- 文件大小不能明显过小；
- manifest必须显示同一 `onnxruntime-web 1.20.1`，并列出三项文件。

失败会显示明确错误码：

- `RUNTIME_ASSET_HTTP_ERROR`
- `RUNTIME_ASSET_MIME_ERROR`
- `RUNTIME_ASSET_RETURNED_HTML`
- `RUNTIME_ASSET_SIZE_ERROR`
- `RUNTIME_ASSET_CONTENT_ERROR`
- `RUNTIME_MANIFEST_MISSING`
- `RUNTIME_MANIFEST_MISMATCH`

### 设置页检查

“设置 → 检查”现在同时检查模型和 ORT 三项资源，并显示每项的：

- 文件名；
- HTTP status；
- Content-Type。

### Service Worker

`vendor/onnxruntime/` 继续完全绕过 Service Worker，避免旧缓存掩盖新增 `.mjs`、404或MIME修复。

## 部署步骤

1. 导出JSON备份并解压r9 ZIP。
2. 在解压目录运行：

```powershell
powershell -ExecutionPolicy Bypass -File ".\下载ORT运行库.ps1"
```

3. 必须确认存在：

```text
vendor/onnxruntime/ort.min.js
vendor/onnxruntime/ort-wasm-simd-threaded.mjs
vendor/onnxruntime/ort-wasm-simd-threaded.wasm
vendor/onnxruntime/ort-runtime-manifest.json
```

4. 把全部程序文件、`ai-prototypes/`、完整的 `vendor/onnxruntime/` 上传到仓库根目录。
5. 保留 `models/mobileclip2-s0/vision_model.onnx`。
6. Commit message：`Add missing ORT MJS sidecar`。
7. Push后确认 `version.json` 的 `cacheRevision` 为 `2026-12-04-r9`。
8. 直接访问三个资源URL，确认均不是404；`.mjs` 必须显示/下载JavaScript而不是HTML。
9. Safari和电脑浏览器刷新并重新打开后测试。

## 保持不变

本次不修改模型、推理算法、电脑/iPhone模型加载策略、模型路径、32张参考图、类别、颜色、命名、天气、衣柜、评分、备份、拍照/相册或其它UI交互。
