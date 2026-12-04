# v2.1.2 r4 regression test report

Build: `2.1.2 / 2026-12-04-r4`

## Recognition tests passed

- Exactly 32 local WebP reference images are included.
- The model creates and caches 32 reference embeddings.
- A deterministic matching-image test returns the expected `针织衫` category.
- Category output includes Top 3 labels, normalized reference confidence, similarity, and low-confidence state.
- Color output includes candidates, shares, reference confidence, and low-confidence state.
- Automatic naming ends with the valid category and never falls back to `衣物` after classification.
- A synthetic blue central garment on a warm orange background is classified as blue, not orange.
- The synthetic background test confirms background suppression and a dominant central-subject color share.
- Cached reference vectors are reused on subsequent recognition.
- Model/runtime timeout and diagnostic-error tests from r3 continue to pass.

## Compatibility tests passed

- Device-location weather and manual-city weather continue to pass.
- Apparent temperature still affects the daily recommendation.
- Service Worker update, offline fallback, old model-cache migration, and old shell cleanup continue to pass.
- Model path remains `models/mobileclip2-s0/vision_model.onnx`.
- IndexedDB remains `YizhenOutfitDB`, version 2, with the same `clothes`, `history`, and `meta` stores.
- Backup handlers, camera input, gallery input, ratings/history, and PWA version remain present.

## Confidence semantics

Displayed category confidence is a normalized similarity score relative to the 32 bundled references, not a calibrated real-world probability. Displayed color percentage is the weighted share among retained central-subject color samples after background suppression. The UI explicitly labels low-confidence output and leaves all form fields editable.
