ONNX Runtime Web 1.20.1 同源资源目录
====================================

r7 会优先从本目录加载以下两个完全匹配的 1.20.1 dist 文件：

1. ort.min.js
2. ort-wasm-simd-threaded.wasm

如果文件不存在，App 会依次回退到 npmmirror、jsDelivr、unpkg，并确保 JS 与 WASM 使用同一个版本和同一个来源目录。

推荐在部署 GitHub Pages 前，在 Windows PowerShell 中运行仓库根目录的：

    .\下载ORT运行库.ps1

脚本会下载固定版本 1.20.1，并拒绝明显过小或错误的文件。下载完成后，请把 vendor/onnxruntime/ 一起提交到 GitHub。

注意：
- 不要混用不同版本的 ort.min.js 和 wasm。
- 不要改 wasm 文件名。
- ort-wasm-simd-threaded.wasm 小于 GitHub 网页上传的 25 MB 限制；也可通过 GitHub Desktop 提交。
- iPhone 运行时强制 numThreads=1、proxy=false。ORT 1.20.1 发布目录只有 ort-wasm-simd-threaded.wasm，因此 SIMD 设置必须与该构建保持匹配；不能仅设置 simd=false 而继续提供 SIMD WASM。
