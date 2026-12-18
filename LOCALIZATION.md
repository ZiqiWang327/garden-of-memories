# English localization — December 19, 2026

The Last Goodbye uses `lang="en"` and an English browser title. All active UI copy, accessibility labels, gesture notifications, loading/status messages, camera error messages and the original Mochi memory are in English. The interaction prompt is “Bring Memories to Life Through Gestures,” and the panel title is “Gesture Magic.”

The existing garden geometry, materials, lighting, flower counts, particles, animations, recognition thresholds, and asset/import paths are preserved. CSS adjustments accommodate longer English labels and keep status messages from overlapping on smaller screens.

## Modified files

- `index.html`: English metadata, interface, gesture names, accessible labels and memory content; a status wrapper allows longer messages to wrap naturally.
- `garden.js`: English runtime text and gesture terminology; camera errors use English messages rather than potentially localized platform error strings.
- `garden.css`: English font fallback, toolbar label spacing and small-screen text fit.
- `README.txt`, `REDESIGN.md`: English project documentation.
- `tests/localization.cjs`: repeatable source, classifier and camera-flow checks.
- `LOCALIZATION.md`: this verification record.

## Verified in the browser

- The existing 3D scene rendered, including flowers, atmospheric lighting, particles, birds and the memorial center.
- All four manual gesture buttons activated their corresponding actions and English feedback. Flower offering and blessing effects rendered without captured console errors.
- The original Mochi memory opened in English with a blurred garden background, and closed using its button, Escape, and the surrounding backdrop.
- Dragging rotated the garden view.
- The quality selector switched to Smooth.
- English layout checks at 320×568, 390×844, 844×390 and 1440×900; no horizontal page overflow or clipped control labels in the measured layouts. The narrow-screen heading/status overlap was corrected and rechecked.
- The HTML language and browser title were English; the visible page contained no Han characters.
- No warnings or errors were captured in the browser console during the manual control tests.

## Verified with deterministic test doubles

Run `node tests/localization.cjs` from the repository root.

- All required gesture labels and the main prompt are present.
- No Han characters remain in the active HTML, CSS or application JavaScript.
- Synthetic landmark inputs classify as Open Palm, Pinch, Point and Closed Fist and trigger four distinct recognition actions after the existing stable-frame threshold.
- Camera enable/disable, track cleanup, detector cleanup and retry state pass with mocked camera/model APIs.
- Seven camera failure paths show English guidance even when the platform error contains non-English text.
- The model and WASM URLs resolve correctly under a GitHub Pages project subpath.
- JavaScript syntax checks pass.

## Remaining limitations

Browser camera startup reached the English permission-waiting state. Real camera permission, live MediaPipe model inference, real-hand recognition accuracy, and physical camera shutdown were not verified. Mock tests are not evidence of live webcam accuracy. Native browser/OS permission dialogs follow the user's browser language and cannot be translated by the website.

The entire repository was scanned for Han characters. Remaining Chinese text is confined to `backup-before-redesign/index.html`, which is an intentionally preserved historical backup and is not referenced by the active page. Old standalone versions elsewhere in the workspace are not part of this active repository.

GitHub Pages paths and the buildless deployment structure are unchanged; production deployment of this localization has not been verified.
