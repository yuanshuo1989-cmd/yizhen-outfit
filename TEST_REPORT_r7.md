# v2.1.2 r7 regression test report

Build: `2.1.2 / 2026-12-04-r7`

## iPhone runtime chain tests passed

- iPhone forces `numThreads=1`, `proxy=false`, `simd=false`.
- iPhone Session options use WASM, sequential execution, basic graph optimization, disabled CPU arena and disabled memory pattern.
- ORT JS and WASM use the same source directory and pinned version 1.20.1.
- Same-origin `vendor/onnxruntime/` is attempted first.
- Direct URL Session remains the first low-memory path.
- Direct URL failure triggers exactly one bounded fallback.
- Fallback uses one `response.arrayBuffer()` with a 64 MB cap; it does not retain chunks or construct a second combined buffer.
- Model and vendored ORT responses bypass Service Worker handling and Cache Storage.
- Session success is reused by later recognition.
- Simulated URL loader failure succeeds through fallback.
- Simulated WASM memory allocation failure reports `IOS_WASM_OR_MEMORY_FAILED` at `ios-buffer-session`, retaining both raw errors.

## Full regressions passed

- Desktop buffered-progress path remains present.
- Category Top 3, confidence, 32 references, color candidates, background suppression and r5 naming pass.
- Weather location/city/recommendation pass.
- IndexedDB, backup, ratings/history, camera/gallery and model path remain unchanged.
- The model binary remains excluded from the ZIP.

## Runtime vendoring note

The ZIP contains a same-origin runtime directory and PowerShell downloader, but not the third-party ORT JS/WASM binaries themselves. Running `下载ORT运行库.ps1` adds the exact 1.20.1 files before GitHub deployment; without them, the application uses fixed-version external fallbacks.
