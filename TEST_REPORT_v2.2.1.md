# v2.2.1 regression test report

Build: `2.2.1 / 2026-12-07-v2.2.1`

## Automated checks passed

- JavaScript syntax: `app.bundle.js`, `vision.js`, `sw.js`.
- JSON syntax: `version.json`, `manifest.webmanifest`.
- Version consistency across HTML, app code, vision code, service worker and metadata.
- Desktop subject-focus test with a synthetic brown garment on a light background:
  - central crop found;
  - 74% background-like output pixels suppressed in the fixture;
  - dominant color resolved to `棕色` rather than red/orange.
- Automatic naming tests (6 cases):
  - single color;
  - two significant colors using existing thresholds;
  - manual main-color selection;
  - `多色` selection;
  - category without color;
  - no category.
- Static compatibility comparison against v2.1.2 r10:
  - iPhone session, direct, buffer fallback, manifest, shard fetch and shard-session functions are byte-for-byte unchanged;
  - weather, wardrobe, recommendation, history, backup import/export functions are byte-for-byte unchanged;
  - IndexedDB name/version and weather storage key are unchanged.
- Local HTTP smoke test returned HTTP 200 and non-empty bodies for the app shell, metadata and representative prototype image.

## Scope limitation

The package intentionally excludes `vision_model.onnx`, generated BMP model shards and downloaded ORT binaries. End-to-end ONNX inference on real desktop/iPhone hardware therefore still requires deployment with the user's existing model, shards and matching ORT 1.20.1 assets.
