The Last Goodbye — Mochi's Garden

Run locally: node serve.cjs
Open http://127.0.0.1:8080 in a modern browser with WebGL enabled.
If port 8080 is already in use, stop your other preview server first.

Publish the repository root through the existing GitHub Pages configuration.
Keep index.html, garden.css, garden.js and the complete mediapipe directory together.
Camera gestures require HTTPS or localhost and permission to use the camera.
Three.js and optional Bloom modules load from esm.sh and require an internet connection.
The MediaPipe module, WASM runtime and hand model are served from local relative paths.

Use the Gesture Magic buttons or show a gesture to the camera:
Open Palm — Bloom Flowers
Pinch — Offer a Flower
Point — Reveal a Memory
Closed Fist — Send a Blessing

Drag the garden to rotate the view. Close a memory with Return to the Garden,
Escape, or the surrounding backdrop. Choose Smooth quality for slower devices.

Run localization and camera-flow checks: node tests/localization.cjs
See REDESIGN.md for preservation notes and LOCALIZATION.md for current test results.
