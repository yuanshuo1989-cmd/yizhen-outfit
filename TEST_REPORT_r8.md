# v2.1.2 r8 regression test report

Build: `2.1.2 / 2026-12-04-r8`

## Desktop baseline restored

- Desktop selects the same buffered-progress path used by r5.
- `wasmPaths` is a string directory prefix again, not a partial object override.
- Desktop Session keeps WASM provider and full graph optimization.
- The iPhone-specific conservative Session options do not affect desktop.

## iPhone runtime matching

- ORT JS is pinned to 1.20.1.
- ORT WASM resolves from the same source directory.
- SIMD setting matches the actually published `ort-wasm-simd-threaded.wasm` build.
- `numThreads=1` and `proxy=false` remain enforced.
- iPhone keeps sequential execution, basic graph optimization, disabled CPU arena and disabled memory pattern.

## Model body diagnostics

- A successful Range response records HTTP 206, Content-Type, Content-Length, Content-Range and Accept-Ranges.
- Simulated HTTP 403 produces `MODEL_FETCH_FAILED` at `ios-model-get-probe`, including `HTTP 403`, `Content-Type=text/plain` and `Content-Length=9`.
- URL-session failure proceeds to one bounded full GET fallback.
- Full model GET remains outside Service Worker handling and Cache Storage.
- A post-download simulated WASM allocation failure produces `WASM_RUNTIME_FAILED` at `ios-buffer-session`, retaining both URL and fallback errors.

## Full regressions passed

- Session reuse after successful initialization.
- Category Top 3, confidence, 32 references, color candidates, background suppression and naming.
- Device-location weather, manual-city weather and weather-aware recommendation.
- IndexedDB, backup, ratings/history, camera/gallery and model path.
- Model binary remains excluded from the ZIP.
