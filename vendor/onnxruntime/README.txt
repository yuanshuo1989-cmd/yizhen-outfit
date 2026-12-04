ONNX Runtime Web 1.20.1 同源三项资源目录
========================================

有效部署必须同时包含以下三个完全匹配、来自同一个 1.20.1 dist 目录的文件：

1. ort.min.js
2. ort-wasm-simd-threaded.mjs
3. ort-wasm-simd-threaded.wasm

缺少 .mjs 会导致浏览器报错：
Failed to fetch dynamically imported module: .../ort-wasm-simd-threaded.mjs

部署前在解压目录运行：

    powershell -ExecutionPolicy Bypass -File ".\下载ORT运行库.ps1"

r9 脚本以“整组三项”为单位尝试下载源，不会把不同 CDN/版本的文件混在一起。它还会：

- 检查 ort.min.js 不小于 50 KB；
- 检查 .mjs 不小于 10 KB 且不是 HTML；
- 检查 .wasm 不小于 5 MB 且具有 00 61 73 6D 魔数；
- 生成 ort-runtime-manifest.json，记录统一来源、版本、字节数及 SHA-256。

上传 GitHub Pages 后，“设置 → 检查”会真实 GET/Range 检查三项资源，并要求：

- .js/.mjs：Content-Type 包含 javascript 或 ecmascript；
- .wasm：Content-Type 为 application/wasm；
- 任一资源不能是 404、HTML 或重定向错误页。

Service Worker 不拦截 vendor/onnxruntime/ 请求，避免旧缓存掩盖缺失文件或错误 MIME。
