# Yizhen 的每天穿搭 v2.1.2 — 2026-12-04-r8

本包不包含约 40.3 MB 的 `vision_model.onnx`。继续保留仓库中的 `models/mobileclip2-s0/vision_model.onnx`。

## r7 回归根因

### 电脑端

r7 把 r5 可工作的：

```javascript
ort.env.wasm.wasmPaths = runtimeSourceDirectory;
```

改成只覆盖一个 WASM 文件的对象映射。ONNX Runtime Web 1.20.1 对这类对象覆盖存在兼容问题，可能导致找不到可用 backend，因此桌面出现 `SESSION_INIT_FAILED`。

r8 已完整恢复电脑端 r5 基线：

- ORT 1.20.1；
- `wasmPaths` 使用来源目录字符串前缀；
- 桌面仍使用分块进度下载模型；
- 桌面仍使用原有 `graphOptimizationLevel: all`；
- iPhone workaround 不再改变桌面 Session 配置。

### iPhone

ORT 1.20.1 发布目录实际提供的是：

```text
ort-wasm-simd-threaded.wasm
```

不存在同版本的：

```text
ort-wasm.wasm
ort-wasm-threaded.wasm
ort-wasm-simd.wasm
```

ORT 文档说明：`simd=false` 只会停止 SIMD 能力检测，不会自动切换 Runtime；必须另外提供匹配的非 SIMD WASM。r7 设置 `simd=false` 却仍只提供 SIMD WASM，属于构建与配置不匹配。

r8 改为：

- `numThreads=1`，强制禁用 Worker 多线程，不需要 SharedArrayBuffer；
- `proxy=false`；
- SIMD 设置与实际的 `ort-wasm-simd-threaded.wasm` 构建保持匹配；
- `wasmPaths` 恢复为同版本来源目录字符串前缀；
- iPhone 仍使用 sequential、basic graph optimization、关闭 CPU arena 和 memory pattern。

## 模型正文 GET/Range 诊断

HEAD 只能检查 URL。r8 在 iPhone 上新增真实正文探测：

```http
GET models/mobileclip2-s0/vision_model.onnx?ios-probe=...
Range: bytes=0-1023
```

诊断会记录：

- HTTP status 和 status text；
- response type；
- 最终 URL 和是否重定向；
- Content-Type；
- Content-Length；
- Content-Range；
- Accept-Ranges；
- Content-Encoding；
- 原始 Safari 异常。

Service Worker 对模型请求和 `vendor/onnxruntime/` 请求都不调用 `respondWith()`，不会 clone 或缓存。

## iPhone 加载顺序

1. HEAD 检查 URL/报告大小。
2. GET Range 检查模型正文是否真正可读。
3. 尝试 `InferenceSession.create(modelUrl)`。
4. 如果 Safari URL loader 失败，再执行一次最大64 MB的 `fetch → arrayBuffer` 回退：
   - 使用唯一查询参数；
   - `cache: no-store`；
   - 不保存 chunks；
   - 不拼接第二份完整数据；
   - 不经过 Service Worker Cache Storage；
   - 最长等待300秒。
5. Session 成功后复用。

## 明确区分错误

- `MODEL_FETCH_FAILED`：模型正文 GET/Range、完整 GET、HTTP、网络、超时、Content-Type/Length 或读取阶段失败。
- `WASM_RUNTIME_FAILED`：模型正文已经完整读入，但 ONNX 解析、WASM 编译、内存分配或 Session 初始化失败。
- `RUNTIME_VERSION_MISMATCH`：ORT JS 不是 1.20.1。
- 其他原有阶段码继续保留。

## 同源 ORT 资源

建议解压后运行：

```powershell
powershell -ExecutionPolicy Bypass -File ".\下载ORT运行库.ps1"
```

确认得到：

```text
vendor/onnxruntime/ort.min.js
vendor/onnxruntime/ort-wasm-simd-threaded.wasm
```

这两个文件必须都来自 ONNX Runtime Web 1.20.1 的同一个 dist 目录。不要单独切换 `simd=false`，除非同时提供真正匹配的非 SIMD Runtime。

## 保持不变

模型路径、32张参考图、类别/颜色/置信度、自动命名、天气、衣柜数据库、评分、备份、拍照/相册以及其它UI和交互均不变。

## 部署

1. 导出 JSON 备份并解压 ZIP。
2. 运行 `下载ORT运行库.ps1`。
3. 把全部文件、`ai-prototypes/`、`vendor/onnxruntime/` 上传到仓库根目录。
4. 保留 `models/mobileclip2-s0/vision_model.onnx`。
5. Commit message：`Restore desktop ORT and fix iPhone model GET`。
6. Push 后确认 `version.json` 的 `cacheRevision` 为 `2026-12-04-r8`。
7. 电脑先测试识别。
8. iPhone Safari 刷新并重新打开一次，再重启主屏幕 PWA后测试。
