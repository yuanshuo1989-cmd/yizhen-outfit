# v2.1.2 r3 regression test report

Build: `2.1.2 / 2026-12-04-r3`

## Automated checks passed

### Recognition and model loading

- JavaScript syntax: `vision.js`, `app.bundle.js`, `sw.js`.
- Dynamic ONNX Runtime loading completes without blocking application startup.
- Model download emits progress and validates minimum size/content.
- Session initializes with WASM, one thread, `[1,3,256,256]` input.
- First inference returns and normalizes an embedding.
- Git LFS pointer response produces `MODEL_LFS_POINTER` with diagnostic detail.
- HTTP 404 produces `MODEL_HTTP_ERROR` with the URL and status.
- Explicit codes exist for model response, download stall/total, session and inference timeouts.

### Weather

- Manual city input calls Open-Meteo geocoding, then forecast.
- Device geolocation calls forecast with returned coordinates.
- Temperature, apparent temperature, rain and wind render in the homepage card.
- Last location is persisted.
- Apparent temperature is used by the recommendation score and reason text.

### Service Worker and offline update

- r3 shell installs and immediately activates.
- HTML, JS, CSS and JSON remain network-first with offline fallback.
- Large model remains cache-first.
- Original `yizhen-models-v1` model cache is migrated without a redownload.
- Old `yizhen-shell-*` and prior hotfix shell caches are removed after the new shell is safe.

### Compatibility guards

- IndexedDB constants remain `YizhenOutfitDB`, version `2`.
- `clothes`, `history`, and `meta` object-store initialization remains present.
- Camera input and gallery input remain separate.
- Backup import/export handlers remain present.
- PWA version remains `2.1.2`.

## Limitation

The ZIP intentionally does not include the user's 45.6 MB `vision_model.onnx`. Automated model-path tests use a deterministic mock binary and ONNX Runtime mock. The deployed build performs real staged checks and displays exact diagnostics for the user's hosted model and device runtime.
