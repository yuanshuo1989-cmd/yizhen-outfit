# v2.1.2 r6 regression test report

Build: `2.1.2 / 2026-12-04-r6`

## iPhone model-path tests passed

- iPhone user agent selects the direct-URL low-memory path.
- `InferenceSession.create()` receives a URL string, not an ArrayBuffer.
- The page performs only a small HEAD probe; it performs no page-owned GET/stream/chunk/ArrayBuffer model read on iPhone.
- Progress includes separate `ios-model-probe` and `ios-direct-session` stages.
- WASM remains one-threaded with proxy disabled.
- A successfully initialized Session is reused; a second recognition does not issue another HEAD or create another Session.
- A simulated WebAssembly memory-allocation failure produces `IOS_WASM_OR_MEMORY_FAILED` at `ios-direct-session`, retaining the original error.

## Service Worker tests passed

- A model request is not handled by `respondWith()` and therefore bypasses Service Worker response/caching logic.
- The model is not cloned or put into Cache Storage.
- Activation removes old `yizhen-models-v1` and `yizhen-outfit-model-*` caches.
- Shell network-first update, offline fallback and immediate activation continue to pass.

## Desktop and compatibility tests passed

- Desktop still uses the buffered progress path.
- Category Top 3, confidence, 32 references, color candidates, background suppression and r5 naming pass.
- Device-location weather, manual-city weather and weather-aware recommendation pass.
- IndexedDB name/version/stores, backup, ratings/history, camera, gallery and model path are unchanged.
- The model binary remains excluded from the ZIP.
