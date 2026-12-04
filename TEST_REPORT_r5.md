# v2.1.2 r5 regression test report

Build: `2.1.2 / 2026-12-04-r5`

## Naming tests passed

- A dominant 64% `米白` candidate plus 12% brown noise produces `针织衫（偏米白色）`.
- A 55% `米白` candidate plus meaningful 25% `棕色` produces `针织衫（偏米白/棕色）`.
- Candidates below the 30% primary threshold produce only `针织衫`.
- A second color is accepted only when it passes the 22% absolute, 42% relative-to-primary, and 72% combined-share thresholds.
- The previous color-prefix form is no longer used.
- A valid category never falls back to a generic `衣物` name.

## Full regression checks passed

- Category classifier and 32 local prototype images remain unchanged.
- Category Top 3, color candidates/shares, confidence and low-confidence UI remain present.
- Central-subject color sampling and background suppression remain active.
- Device-location weather, manual-city weather and weather-aware recommendation pass.
- Service Worker update, offline fallback and model-cache migration pass.
- IndexedDB remains `YizhenOutfitDB`, version 2, with the same stores.
- Backup, camera, gallery, rating/history and model path remain present.
- The model binary remains intentionally excluded from this ZIP.
