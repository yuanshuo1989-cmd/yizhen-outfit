# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r7

本包不包含约 40.3 MB 的 `vision_model.onnx`。继续保留仓库中的 `models/mobileclip2-s0/vision_model.onnx`。

## 针对 r6 具体错误的修复

r6 已证明模型 URL 可访问，但 iPhone 失败发生在 URL 正文读取、ONNX 解析或 WASM Session 初始化链。r7 进一步修复以下环节。

### iPhone 最保守 WASM 配置

仅 iPhone/iPad 使用：

- `numThreads = 1`：强制关闭多线程，不依赖 SharedArrayBuffer/cross-origin isolation；
- `proxy = false`：不创建额外 Worker；
- `simd = false`：绕过 iOS Safari 的 WASM SIMD 兼容问题；
- `executionProviders = ['wasm']`；
- `executionMode = 'sequential'`；
- `graphOptimizationLevel = 'basic'`；
- `enableCpuMemArena = false`；
- `enableMemPattern = false`。

电脑端配置和行为不变。

### ORT JS/WASM 版本与路径

- 固定 ONNX Runtime Web 版本为 1.20.1。
- 显式将 `ort-wasm-simd-threaded.wasm` 映射到加载 `ort.min.js` 的同一 1.20.1 dist 目录。
- 如果 ORT 报告的版本不是 1.20.1，显示 `RUNTIME_VERSION_MISMATCH`，不会继续混用。
- 首选同源目录 `vendor/onnxruntime/`；不存在时才依次回退 npmmirror、jsDelivr、unpkg。
- Service Worker 对同源 ORT JS/WASM 同样不做 clone/Cache Storage，避免 iOS 内存副本。

由于当前生成环境不能直接取得 CDN 二进制，ZIP 中附带 `下载ORT运行库.ps1`。建议在 Windows 解压后运行一次：

```powershell
.\下载ORT运行库.ps1
```

成功后应出现：

```text
vendor/onnxruntime/ort.min.js
vendor/onnxruntime/ort-wasm-simd-threaded.wasm
```

再把整个目录上传 GitHub，即可让 iPhone 从 PWA 同源加载完全匹配的 ORT 1.20.1 JS/WASM，避免上海网络/CDN差异。如果不运行脚本，App 仍会使用三个固定版本的外部来源回退。

### Safari URL 直传失败后的有上限回退

1. 首先继续尝试 `InferenceSession.create(modelUrl)`，避免页面持有模型 ArrayBuffer。
2. 若 Safari URL loader 失败，执行一次低内存回退：
   - 模型上限 64 MB；
   - `fetch(..., cache: 'no-store')`；
   - 直接 `response.arrayBuffer()`，不保存 chunks、不再次拼接；
   - Service Worker 不拦截、不 clone、不缓存；
   - 读取后以同一保守 Session 配置初始化；
   - Session 成功后释放页面对 buffer 的引用并复用 Session。
3. 超过64 MB则拒绝回退，避免 iPhone 无上限内存风险。

### 新诊断阶段

- `ios-direct-session`：URL 直传读取/初始化；
- `ios-buffer-fetch`：有上限的单一 ArrayBuffer 读取；
- `ios-buffer-session`：回退后的 ONNX/WASM 初始化；
- `RUNTIME_VERSION_MISMATCH`；
- `IOS_FALLBACK_SIZE_LIMIT`；
- `IOS_FALLBACK_FETCH_TIMEOUT`；
- `IOS_FALLBACK_FETCH_FAILED`；
- `IOS_FALLBACK_SESSION_TIMEOUT`；
- `IOS_WASM_OR_MEMORY_FAILED`；
- `IOS_FALLBACK_SESSION_FAILED`。

复制诊断信息会包含 ORT JS URL、WASM URL、版本、threads/SIMD/proxy 配置、加载模式、Service Worker 状态，以及 URL 直传和回退的原始错误。

## 保持不变

模型路径、电脑端识别、32张参考图、类别/颜色/置信度、r5命名规则、天气、衣柜结构、评分、备份、拍照/相册和其它UI均不变。

## 部署

1. 导出 JSON 备份并解压 ZIP。
2. 推荐运行 `.\下载ORT运行库.ps1`，确认两个 vendor 文件下载成功。
3. 把全部程序文件、`ai-prototypes/` 和 `vendor/onnxruntime/` 上传到仓库根目录。
4. 保留 `models/mobileclip2-s0/vision_model.onnx`。
5. Commit message：`Fix iPhone ORT WASM initialization`。
6. Push 后确认 `version.json` 的 `cacheRevision` 为 `2026-12-04-r7`。
7. iPhone Safari 刷新并重新打开一次，再完全关闭和重启主屏幕 PWA。
