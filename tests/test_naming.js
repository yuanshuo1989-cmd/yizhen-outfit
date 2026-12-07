const fs = require('fs');
const vm = require('vm');

global.window = global;
global.document = {
  baseURI: 'https://example.test/yizhen-outfit/',
  addEventListener() {},
  querySelector() { throw new Error('DOM access is not expected in naming unit tests'); },
  querySelectorAll() { return []; }
};
global.navigator = {
  userAgent: 'Desktop Test',
  platform: 'Linux',
  maxTouchPoints: 0,
  standalone: false
};
global.matchMedia = () => ({ matches: false });
global.localStorage = { getItem() { return null; }, setItem() {} };

vm.runInThisContext(fs.readFileSync('vision.js', 'utf8'), { filename: 'vision.js' });
vm.runInThisContext(fs.readFileSync('app.bundle.js', 'utf8'), { filename: 'app.bundle.js' });

const name = window.YizhenOutfitNaming.autoNameFromSelection;
const cases = [
  ['single recognized color', name('针织衫', '棕色', [{ name: '棕色', share: 0.68 }]), '针织衫（偏棕色）'],
  ['two significant recognized colors', name('针织衫', '棕色', [{ name: '棕色', share: 0.50 }, { name: '米白', share: 0.25 }, { name: '灰色', share: 0.10 }]), '针织衫（偏棕/米白色）'],
  ['manual primary color override', name('外套', '蓝色', [{ name: '棕色', share: 0.55 }, { name: '米白', share: 0.25 }]), '外套（偏蓝色）'],
  ['multi-color keeps detected naming rule', name('连衣裙', '多色', [{ name: '红色', share: 0.48 }, { name: '白色', share: 0.26 }]), '连衣裙（偏红/白色）'],
  ['category without color', name('裤子', '', []), '裤子'],
  ['no category', name('', '黑色', []), '']
];

for (const [label, actual, expected] of cases) {
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, received ${actual}`);
}
console.log(`naming-tests-ok (${cases.length})`);
