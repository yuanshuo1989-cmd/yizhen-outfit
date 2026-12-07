(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.YizhenBackup = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SCHEMA = 'yizhen-outfit-backup';
  const FORMAT_VERSION = 2;
  const APP_VERSION = '2.2';

  const categoryAliases = {
    top: '上衣', tops: '上衣', shirt: '衬衫', tshirt: 'T恤', 't-shirt': 'T恤', sweater: '针织衫', hoodie: '卫衣',
    coat: '外套', jacket: '外套', blazer: '西装', dress: '连衣裙', skirt: '半身裙', pants: '长裤', trousers: '长裤',
    shorts: '短裤', shoes: '鞋履', sneaker: '运动鞋', sneakers: '运动鞋', boots: '靴子', sandals: '凉鞋', bag: '包', accessory: '配饰',
    上装: '上衣', 下装: '长裤', 鞋: '鞋履'
  };

  const str = (v, fallback = '') => typeof v === 'string' && v.trim() ? v.trim() : fallback;
  const arr = (v) => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
  const bool = (v) => v === true || v === 1 || v === '1' || String(v).toLowerCase() === 'true';

  function normalizeCategory(value) {
    const raw = str(value, '衣物');
    return categoryAliases[raw.toLowerCase()] || raw;
  }

  function normalizeImage(raw) {
    const candidates = [raw.imageData, raw.photoData, raw.image, raw.photo, raw.thumbnail, raw.dataUrl, raw.src];
    const found = candidates.find(v => typeof v === 'string' && (v.startsWith('data:image/') || v.startsWith('blob:') || v.startsWith('http')));
    return found || '';
  }

  function normalizeItem(raw, index) {
    raw = raw && typeof raw === 'object' ? raw : {};
    const category = normalizeCategory(raw.category || raw.type || raw.kind || raw.clothingType);
    const color = str(raw.color || raw.mainColor || raw.primaryColor || raw.colour);
    const secondaryColor = str(raw.secondaryColor || raw.color2 || raw.accentColor);
    const fallbackName = color ? `${category}（偏${color}${secondaryColor ? `/${secondaryColor}` : ''}色）` : category;
    return {
      id: str(raw.id || raw.uuid, `imported-${Date.now()}-${index}`),
      name: str(raw.name || raw.title || raw.itemName, fallbackName),
      category,
      color,
      secondaryColor,
      confidence: Number.isFinite(Number(raw.confidence)) ? Number(raw.confidence) : null,
      imageData: normalizeImage(raw),
      createdAt: str(raw.createdAt || raw.addedAt || raw.date, new Date().toISOString()),
      dirty: bool(raw.dirty || raw.isDirty || raw.inLaundry),
      warmth: str(raw.warmth || raw.temperature || raw.season, '适中'),
      occasions: arr(raw.occasions || raw.occasion || raw.scenes).map(String),
      source: str(raw.source, 'import'),
      recognition: raw.recognition && typeof raw.recognition === 'object' ? raw.recognition : null,
      legacy: raw.legacy && typeof raw.legacy === 'object' ? raw.legacy : undefined
    };
  }

  function extractPayload(input) {
    if (Array.isArray(input)) return { wardrobe: input, history: [], settings: {} };
    if (!input || typeof input !== 'object') throw new Error('备份内容不是有效的 JSON 对象。');
    const data = input.data && typeof input.data === 'object' ? input.data : input;
    const wardrobe = data.wardrobe || data.items || data.clothes || data.garments || input.wardrobe || input.items || [];
    const history = data.history || data.outfitHistory || data.records || input.history || [];
    const settings = data.settings || data.preferences || input.settings || {};
    if (!Array.isArray(wardrobe)) throw new Error('备份中没有可识别的衣物数组。');
    return { wardrobe, history: Array.isArray(history) ? history : [], settings: settings && typeof settings === 'object' ? settings : {} };
  }

  function importBackup(input) {
    const payload = extractPayload(input);
    const wardrobe = payload.wardrobe.map(normalizeItem);
    const seen = new Set();
    const deduped = wardrobe.filter(item => {
      const key = item.id || `${item.name}|${item.createdAt}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return {
      settings: {
        city: str(payload.settings.city || payload.settings.weatherCity, '上海'),
        useLocation: payload.settings.useLocation !== false,
        occasion: str(payload.settings.occasion, '日常通勤')
      },
      wardrobe: deduped,
      history: payload.history.filter(x => x && typeof x === 'object')
    };
  }

  function exportBackup(state) {
    return {
      schema: SCHEMA,
      formatVersion: FORMAT_VERSION,
      appVersion: APP_VERSION,
      exportedAt: new Date().toISOString(),
      compatibility: { minReader: '2.1', platforms: ['desktop-browser', 'iphone-browser'] },
      data: {
        settings: state.settings || {},
        wardrobe: (state.wardrobe || []).map((item, i) => normalizeItem(item, i)),
        history: Array.isArray(state.history) ? state.history : []
      }
    };
  }

  function mergeState(current, imported, mode) {
    if (mode === 'replace') return imported;
    const map = new Map((current.wardrobe || []).map(x => [x.id, x]));
    (imported.wardrobe || []).forEach(x => map.set(x.id, x));
    return {
      settings: Object.assign({}, current.settings || {}, imported.settings || {}),
      wardrobe: Array.from(map.values()),
      history: [...(current.history || []), ...(imported.history || [])]
    };
  }

  return { SCHEMA, FORMAT_VERSION, APP_VERSION, normalizeItem, importBackup, exportBackup, mergeState };
});
