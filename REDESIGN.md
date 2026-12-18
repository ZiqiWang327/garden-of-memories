# Mochi's Garden scene redesign

The V5 Three.js / MediaPipe project was updated in place. The original page is preserved at `backup-before-redesign/index.html`. This historical backup is intentionally unchanged and is not loaded by the current website.

The garden contains rolling terrain, an instanced blue-white flower field, fog, distant hills, a softly lit memorial stone, birds and particles. Open Palm creates a bloom wave, Pinch moves a flower toward the memorial, Point opens Mochi's memory, and Closed Fist releases rising blessings. The English localization retains this scene, its assets, gestures, recognition thresholds and animation timings.

Run `node serve.cjs` and visit http://127.0.0.1:8080 . The root directory is compatible with the existing GitHub Pages deployment. Camera recognition needs HTTPS or localhost and camera permission. Three.js and Bloom load from esm.sh; MediaPipe uses the existing local module, WASM and model paths.

Auto quality can fall back to Smooth on narrow screens or sustained low frame rates. Smooth uses 6,500 flowers, 140 ambient particles and 48 blessing particles with Bloom and shadows disabled. High uses 14,500 flowers, 360 ambient particles and 110 blessing particles. Flower instances share geometry and use vertex animation for wind and the bloom wave.

The original November 15, 2026 verification covered syntax and static wiring only; browser and real webcam checks were incomplete at that time. See LOCALIZATION.md for the December English localization checks and remaining limitations.
