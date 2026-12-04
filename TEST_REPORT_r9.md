# v2.1.2 r9 regression test report

Build: `2.1.2 / 2026-12-04-r9`

## ORT triplet checks passed

- Required file set is exactly `ort.min.js`, `ort-wasm-simd-threaded.mjs`, and `ort-wasm-simd-threaded.wasm`.
- Runtime preflight accepts JavaScript MIME for JS/MJS and `application/wasm` for WASM.
- Runtime preflight validates WASM magic bytes and minimum reported sizes.
- A simulated missing `.mjs` returns `RUNTIME_ASSET_HTTP_ERROR` before Session creation.
- A simulated `.mjs` served as HTML is rejected before Session creation.
- The runtime manifest must report `onnxruntime-web` version `1.20.1` and list all three files.
- Atomic PowerShell downloader includes all three names, uses one source per complete triplet, validates content, and writes a SHA-256 manifest.

## Service Worker and diagnostics

- `vendor/onnxruntime/` requests bypass Service Worker handling and Cache Storage.
- Settings check includes model plus all three runtime assets and reports HTTP status/MIME.
- Diagnostics include ORT JS, MJS and WASM URLs.

## Full regressions passed

- Desktop r5-based runtime path and iPhone r8 loading strategy remain unchanged.
- Model path and inference algorithms are unchanged.
- Category Top 3, confidence, 32 references, color candidates, background suppression and naming pass.
- Weather, IndexedDB, ratings/history, backup, camera and gallery pass.
- Model binary remains excluded from the ZIP.

## Packaging note

The ZIP contains the corrected atomic downloader and runtime verifier. The third-party ORT binaries are added by running `下载ORT运行库.ps1`; packaging validation then requires all three files plus the generated manifest before deployment.
