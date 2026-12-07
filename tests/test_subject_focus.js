const fs = require('fs');
const vm = require('vm');

class FakeCanvas {
  constructor() { this._width = 0; this._height = 0; this.data = new Uint8ClampedArray(); this.ctx = new FakeContext(this); }
  set width(v) { this._width = v; this._reset(); }
  get width() { return this._width; }
  set height(v) { this._height = v; this._reset(); }
  get height() { return this._height; }
  _reset() { if (this._width && this._height) this.data = new Uint8ClampedArray(this._width * this._height * 4); }
  getContext() { return this.ctx; }
}

class FakeContext {
  constructor(canvas) { this.canvas = canvas; this.fillStyle = '#000'; }
  fillRect(x, y, w, h) {
    const rgb = this.fillStyle === '#fff' ? [255, 255, 255] : [0, 0, 0];
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this._set(xx, yy, rgb);
  }
  _set(x, y, rgb) {
    if (x < 0 || y < 0 || x >= this.canvas.width || y >= this.canvas.height) return;
    const i = (Math.floor(y) * this.canvas.width + Math.floor(x)) * 4;
    this.canvas.data[i] = rgb[0]; this.canvas.data[i + 1] = rgb[1]; this.canvas.data[i + 2] = rgb[2]; this.canvas.data[i + 3] = 255;
  }
  drawImage(source, ...args) {
    let sx = 0, sy = 0, sw = source.width, sh = source.height, dx, dy, dw, dh;
    if (args.length === 4) [dx, dy, dw, dh] = args;
    else [sx, sy, sw, sh, dx, dy, dw, dh] = args;
    for (let y = Math.max(0, Math.floor(dy)); y < Math.min(this.canvas.height, Math.ceil(dy + dh)); y++) {
      for (let x = Math.max(0, Math.floor(dx)); x < Math.min(this.canvas.width, Math.ceil(dx + dw)); x++) {
        const u = Math.max(0, Math.min(source.width - 1, Math.floor(sx + (x - dx) / dw * sw)));
        const v = Math.max(0, Math.min(source.height - 1, Math.floor(sy + (y - dy) / dh * sh)));
        const i = (v * source.width + u) * 4;
        this._set(x, y, [source.data[i], source.data[i + 1], source.data[i + 2]]);
      }
    }
  }
  getImageData() { return { data: new Uint8ClampedArray(this.canvas.data), width: this.canvas.width, height: this.canvas.height }; }
  putImageData(image) { this.canvas.data.set(image.data); }
}

function syntheticGarment() {
  const width = 320, height = 240, data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const garment = x >= 92 && x <= 228 && y >= 18 && y <= 222;
    const rgb = garment ? [120, 70, 40] : [242, 240, 238];
    const i = (y * width + x) * 4;
    data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2]; data[i + 3] = 255;
  }
  return { width, height, naturalWidth: width, naturalHeight: height, data };
}

global.window = global;
global.document = { baseURI: 'https://example.test/yizhen-outfit/', createElement(name) { if (name !== 'canvas') throw new Error(name); return new FakeCanvas(); } };
global.navigator = { userAgent: 'Desktop Test', platform: 'Linux', maxTouchPoints: 0, standalone: false };
global.matchMedia = () => ({ matches: false });
global.localStorage = { getItem() { return null; }, setItem() {} };

vm.runInThisContext(fs.readFileSync('vision.js', 'utf8'), { filename: 'vision.js' });
const focused = window.YizhenVision.focusCentralSubject(syntheticGarment());
if (focused.mode !== 'desktop-central-subject-background-suppression') throw new Error('wrong focus mode');
if (!(focused.crop.left > 0.08 && focused.crop.right < 0.92)) throw new Error(`unexpected crop: ${JSON.stringify(focused.crop)}`);
if (!(focused.backgroundSuppression > 0.20)) throw new Error(`background suppression too low: ${focused.backgroundSuppression}`);
const color = window.YizhenVision.analyzeColor(focused.canvas);
if (color.name !== '棕色') throw new Error(`expected brown subject, received: ${color.name}`);
console.log(`subject-focus-tests-ok (crop=${JSON.stringify(focused.crop)}, suppression=${focused.backgroundSuppression.toFixed(2)}, color=${color.name})`);
