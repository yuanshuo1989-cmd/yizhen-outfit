# v2.1.2 r10 regression test report

Build: `2.1.2 / 2026-12-04-r10`

## iPhone static-shard tests passed

- A valid manifest is read before any monolithic model request.
- The generator accepts the current 45,555,784-byte model and derives the source size and full SHA-256 from that file instead of an obsolete hardcoded contract.
- The runtime accepts a safe manifest-defined model size, validates its SHA-256 syntax, verifies every part, and incrementally verifies the assembled full-model SHA-256 against the manifest before ORT initialization.
- Eleven 4 MiB-or-smaller parts are requested sequentially in manifest order.
- Each decoded part length and SHA-256 is verified before assembly continues.
- The final buffer is exactly the expected size and has the expected ONNX ModelProto prefix.
- Successful Session initialization is retained and reused without another manifest or part download.
- With valid shards, the monolithic `vision_model.onnx` GET is never requested on iPhone.
- Part HTTP failure preserves status, MIME, length, URL, and the original stage.
- Part byte-length mismatch returns `MODEL_SHARD_SIZE_MISMATCH`.
- Part hash mismatch returns `MODEL_SHARD_HASH_MISMATCH`.
- Post-assembly ONNX/WASM failure returns `WASM_RUNTIME_FAILED` at `ios-shard-session`.
- A missing manifest falls back to the existing r9 URL/direct bounded-buffer chain with a shard-generation remedy.

## Service Worker tests passed

- The entire `models/mobileclip2-s0/` path bypasses Service Worker handling.
- This includes the monolithic ONNX, `vision_model.parts.json`, and every `.bin` part.
- ORT vendor resources continue to bypass Service Worker handling.
- No model response is cloned into Cache Storage.
- Shell revision is `2026-12-04-r10`; install, immediate activation, network-first release files, offline fallback, and old-cache cleanup still pass.

## Desktop and feature regressions passed

- Desktop still uses the r5 buffered-progress monolithic ONNX path and does not consult the shard manifest.
- ORT uses the same string-prefix `wasmPaths`, SIMD-matched 1.20.1 binary, one thread, and proxy disabled.
- ORT JS/MJS/WASM triplet preflight and runtime manifest checks pass.
- Category Top 3, confidence, 32 local references, central-subject color suppression, color candidates, and category-first color-bias naming pass.
- Weather manual-city lookup, geolocation, persistence, rendering, and weather-aware recommendation pass.
- IndexedDB wardrobe, history/rating, backup, camera, and gallery application paths remain present.

## PowerShell and packaging checks passed

- The existing ORT downloader remains ASCII-only, CRLF, no BOM, and Windows PowerShell 5.1-compatible.
- `prepare-iphone-model-shards.ps1` is ASCII-only, CRLF, no BOM, and avoids post-5.1 syntax.
- Its `param()` block has no `$PSScriptRoot` or `Join-Path` default expression; the body resolves `$MyInvocation.MyCommand.Path`, derives the script directory, and constructs the default `models\mobileclip2-s0\vision_model.onnx` path there.
- It retains integrity protection through a safe size range, filename and ONNX-prefix checks, source SHA-256 before and after splitting, total part-byte reconciliation, and per-part SHA-256 generation; the default part size remains 4 MiB.
- The Chinese shard-generator alias is byte-identical to the ASCII filename.
- The final ZIP excludes `vision_model.onnx`, `vision_model.parts.json`, and all generated `.bin` model parts.
