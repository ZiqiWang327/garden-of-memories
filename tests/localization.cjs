const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'garden.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const name of ['garden.js', 'garden.css', 'index.html']) {
  assert.doesNotMatch(fs.readFileSync(path.join(root, name), 'utf8'), /\p{Script=Han}/u, name);
}
assert.match(html, /<html lang="en">/);
assert.match(html, /Bring Memories to Life Through Gestures/);
for (const term of ['Open Palm — Bloom Flowers', 'Pinch — Offer a Flower', 'Point — Reveal a Memory', 'Closed Fist — Send a Blessing']) {
  assert.ok(html.includes(term), term);
  assert.ok(source.includes(term), term);
}

// Run the actual camera lifecycle and classifier with deterministic camera/model doubles.
// This verifies code paths; it does not claim real webcam accuracy or model inference.
const nodes = Object.fromEntries(['#start', '#debug', '#state'].map(id => [id, {textContent: '', disabled: false}]));
let stopped = 0, closed = 0, mediaFailure = null, points = null, time = 5000;
let nextFrame = null;
const activated = [];
const video = {style: {}, srcObject: null, currentTime: 0, readyState: 2,
  async play() {}, getBoundingClientRect() {return {left: 0, top: 0, width: 120, height: 90};}};
const context = vm.createContext({
  window: {isSecureContext: true},
  document: {baseURI: 'https://example.test/garden-of-memories/', querySelector: id => nodes[id]},
  debug: nodes['#debug'], state: nodes['#state'], dot: {style: {}}, video,
  navigator: {mediaDevices: {async getUserMedia(options) {
    assert.equal(options.audio, false);
    if (mediaFailure) throw mediaFailure;
    return {getTracks: () => [{stop() {stopped++;}}]};
  }}},
  labels: {palm: 'Open Palm — Bloom Flowers', pinch: 'Pinch — Offer a Flower', point: 'Point — Reveal a Memory', fist: 'Closed Fist — Send a Blessing'},
  action: g => activated.push(g), performance: {now: () => time},
  requestAnimationFrame: callback => {nextFrame = callback; return 1;},
  cancelAnimationFrame: () => {nextFrame = null;},
  addEventListener() {}, URL, console, setTimeout, clearTimeout,
  mockVision: {
    FilesetResolver: {async forVisionTasks(url) {assert.equal(url, 'https://example.test/garden-of-memories/mediapipe/wasm/'); return {}; }},
    HandLandmarker: {async createFromOptions(files, options) {
      assert.equal(options.baseOptions.modelAssetPath, 'https://example.test/garden-of-memories/mediapipe/hand_landmarker.task');
      return {detectForVideo() {return {landmarks: points ? [points] : []};}, close() {closed++;}};
    }}
  }
});
vm.runInContext(source.slice(source.indexOf('let detector;')), context);
vm.runInContext('loadVision = async () => mockVision;', context);

function hand(gesture) {
  const l = Array.from({length: 21}, () => ({x: .5, y: .8}));
  l[0] = {x: .5, y: .95};
  for (const [i, x] of [[5,.4],[9,.5],[13,.6],[17,.7]]) {
    const open = gesture === 'palm' || gesture === 'pinch' || (gesture === 'point' && i === 5);
    l[i] = {x, y: .7}; l[i+1] = {x, y: .53}; l[i+2] = {x, y: open ? .35 : .68}; l[i+3] = {x, y: open ? .2 : .79};
  }
  l[4] = gesture === 'pinch' ? {...l[8]} : {x: .17, y: .7};
  return l;
}

(async () => {
  for (const g of ['palm', 'pinch', 'point', 'fist']) assert.equal(context.window.classifyGesture(hand(g)).name, g);
  await vm.runInContext('start()', context);
  assert.equal(nodes['#start'].textContent, '◉ Disable Camera');
  assert.equal(nodes['#start'].disabled, false);
  for (const g of ['palm', 'pinch', 'point', 'fist']) {
    points = hand(g); time += 2000;
    for (let frame = 0; frame < 6; frame++) {video.currentTime += .1; time += 40; const cb = nextFrame; assert.ok(cb); cb();}
    assert.equal(activated.at(-1), g);
  }
  assert.deepEqual(activated, ['palm', 'pinch', 'point', 'fist']);
  assert.match(nodes['#debug'].textContent, /Closed Fist — Send a Blessing/);
  await vm.runInContext('start()', context); // Same camera button disables the session.
  assert.equal(stopped, 1); assert.equal(closed, 1); assert.equal(video.srcObject, null);
  assert.equal(nodes['#start'].textContent, '◉ Enable Camera');
  assert.equal(nextFrame, null);
  for (const name of ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'OverconstrainedError', 'SecurityError', 'AbortError', 'Error']) {
    mediaFailure = {name, message: '\u4e2d\u6587 system error'};
    await vm.runInContext('start()', context);
    assert.equal(nodes['#start'].textContent, 'Retry Camera');
    assert.equal(nodes['#start'].disabled, false);
    assert.doesNotMatch(nodes['#state'].textContent + nodes['#debug'].textContent, /\p{Script=Han}/u);
    assert.match(nodes['#state'].textContent, /gesture buttons/);
  }
  console.log('PASS: English source scan, required terminology, four synthetic classifiers and recognition triggers, camera enable/disable/cleanup, seven English camera error paths, GitHub Pages subpath assets.');
})().catch(error => {console.error(error); process.exitCode = 1;});
