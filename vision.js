(function (root) {
  'use strict';

  const MODEL_URL = './models/mobileclip2-s0/vision_model.onnx';
  // Anchor ORT assets to vision.js itself, not to document.baseURI. This keeps
  // the app root stable even if the document URL/base changes on GitHub Pages.
  const VISION_SCRIPT_URL = document.currentScript && document.currentScript.src
    ? new URL(document.currentScript.src, location.href)
    : new URL('./vision.js', location.href);
  const APP_BASE_URL = new URL('./', VISION_SCRIPT_URL).href;
  const ORT_BASE_URL = new URL('vendor/onnxruntime/', APP_BASE_URL).href;
  const ORT_URL = new URL('ort.min.js', ORT_BASE_URL).href;
  // ONNX Runtime Web 1.20.1 accepts exact per-file mappings. Do not pass a
  // directory prefix here: exact URLs prevent ORT from appending the vendor
  // path a second time during the dynamic MJS import or WASM locateFile call.
  const ORT_WASM_PATHS = Object.freeze({
    mjs: new URL('ort-wasm-simd-threaded.mjs', ORT_BASE_URL).href,
    wasm: new URL('ort-wasm-simd-threaded.wasm', ORT_BASE_URL).href
  });
  const PROTOTYPE_MANIFEST = './ai-prototypes/manifest.json';
  const CACHE_KEY = 'yizhen-v22-prototype-embeddings';
  const PALETTE = [
    ['黑', [28, 28, 30]], ['白', [238, 237, 232]], ['灰', [128, 128, 128]], ['米白', [226, 215, 190]],
    ['棕', [120, 77, 52]], ['驼', [177, 132, 91]], ['红', [180, 42, 45]], ['酒红', [105, 31, 45]],
    ['橙', [219, 112, 42]], ['黄', [226, 190, 55]], ['绿', [70, 126, 80]], ['军绿', [83, 92, 55]],
    ['蓝', [52, 100, 160]], ['藏蓝', [33, 48, 78]], ['紫', [118, 76, 145]], ['粉', [220, 150, 165]]
  ];

  let ortPromise = null;
  let sessionPromise = null;
  let prototypePromise = null;

  const isIPhone = () => /iPhone|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && innerWidth < 900);
  const statusError = (code, message, detail) => Object.assign(new Error(message), { code, detail: detail || '' });
  const progress = (cb, message, pct) => cb && cb({ message, pct });

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(statusError('IMAGE_DECODE_FAILED', '图片无法读取。'));
      if (typeof source === 'string') { img.crossOrigin = 'anonymous'; img.src = source; }
      else img.src = URL.createObjectURL(source);
    });
  }

  function canvasPixels(img, size) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d', { willReadFrequently: true });
    const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
    x.fillStyle = '#f3f0eb'; x.fillRect(0, 0, size, size);
    x.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    return { canvas: c, ctx: x, data: x.getImageData(0, 0, size, size).data };
  }

  function rgbToLab(r, g, b) {
    let R = r / 255, G = g / 255, B = b / 255;
    [R, G, B] = [R, G, B].map(v => v > .04045 ? Math.pow((v + .055) / 1.055, 2.4) : v / 12.92);
    let X = (R * .4124 + G * .3576 + B * .1805) / .95047;
    let Y = (R * .2126 + G * .7152 + B * .0722);
    let Z = (R * .0193 + G * .1192 + B * .9505) / 1.08883;
    [X, Y, Z] = [X, Y, Z].map(v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  }

  const labDistance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  function colorName(rgb) {
    const lab = rgbToLab(...rgb);
    let best = PALETTE[0], dist = Infinity;
    for (const p of PALETTE) {
      const d = labDistance(lab, rgbToLab(...p[1]));
      if (d < dist) { dist = d; best = p; }
    }
    return best[0];
  }

  function analyzeVisual(img) {
    const size = 160, { data } = canvasPixels(img, size);
    const corners = [[8,8],[151,8],[8,151],[151,151]].map(([x,y]) => {
      const i=(y*size+x)*4; return [data[i],data[i+1],data[i+2]];
    });
    const bg = [0,1,2].map(k => corners.reduce((s,c)=>s+c[k],0)/corners.length);
    const bgLab = rgbToLab(...bg);
    const mask = new Uint8Array(size * size); const samples = [];
    let minX=size,maxX=0,minY=size,maxY=0,count=0;
    for (let y=4;y<size-4;y+=2) for(let x=4;x<size-4;x+=2){
      const i=(y*size+x)*4, rgb=[data[i],data[i+1],data[i+2]];
      const centerWeight = Math.max(0, 1 - Math.hypot((x-size/2)/(size*.72),(y-size/2)/(size*.78)));
      const sat = Math.max(...rgb)-Math.min(...rgb);
      const delta = labDistance(rgbToLab(...rgb), bgLab);
      if ((delta > 13 || sat > 26) && centerWeight > .08) {
        mask[y*size+x]=1; count++; minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        if (centerWeight > .3 && rgb.reduce((a,b)=>a+b,0)>45 && rgb.reduce((a,b)=>a+b,0)<735) samples.push({rgb,w:centerWeight*(delta+8)});
      }
    }
    if (!count) { minX=30;maxX=130;minY=20;maxY=140; }
    const width=Math.max(1,maxX-minX),height=Math.max(1,maxY-minY), ratio=height/width;
    function rowFill(frac){ const y=Math.round(minY+height*frac); let n=0,t=0; for(let x=minX;x<=maxX;x+=2){t++;if(mask[y*size+x])n++;}return t?n/t:0; }
    const top=rowFill(.22),mid=rowFill(.50),bottom=rowFill(.82);
    let split=0; for(let y=Math.round(minY+height*.62);y<maxY;y+=2){ const x=Math.round((minX+maxX)/2); if(!mask[y*size+x])split++; }
    split/=Math.max(1,height*.19);

    const buckets = new Map();
    samples.forEach(s => { const name=colorName(s.rgb); const v=buckets.get(name)||{w:0,r:0,g:0,b:0}; v.w+=s.w;v.r+=s.rgb[0]*s.w;v.g+=s.rgb[1]*s.w;v.b+=s.rgb[2]*s.w;buckets.set(name,v); });
    const total=[...buckets.values()].reduce((s,v)=>s+v.w,0)||1;
    const colors=[...buckets].map(([name,v])=>({name,share:v.w/total,rgb:[v.r/v.w,v.g/v.w,v.b/v.w]})).sort((a,b)=>b.share-a.share).slice(0,3);
    return { ratio, top, mid, bottom, split, area:count/6400, colors };
  }

  function lightweightCategories(f) {
    const scores = {};
    const set=(k,v)=>scores[k]=(scores[k]||0)+v;
    if (f.ratio < .62) { set('运动鞋',4); set('皮鞋',3); set('包',1); }
    else if (f.ratio > 1.35 && f.split > .35) { set('长裤',5); set('连衣裙',1.5); set('外套',1); }
    else if (f.ratio > 1.25 && f.bottom > f.top*1.15) { set('连衣裙',5); set('半身裙',2.5); set('外套',1); }
    else if (f.ratio < .95 && f.bottom > f.top*1.2) { set('半身裙',4.5); set('短裤',3); set('包',1); }
    else if (f.ratio < .9 && f.split > .25) { set('短裤',4.5); set('半身裙',2); set('长裤',1); }
    else if (f.ratio > 1.15) { set('外套',3.7); set('西装',3.2); set('连衣裙',2); set('衬衫',1.5); }
    else { set('上衣',3); set('T恤',2.8); set('针织衫',2.5); set('衬衫',2.3); set('卫衣',2); }
    if (f.top > f.mid*1.2) { set('T恤',1); set('外套',.5); }
    if (f.area < .12) { set('配饰',2.2); set('包',1.8); }
    const rows=Object.entries(scores).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const exps=rows.map(x=>Math.exp(x[1])); const sum=exps.reduce((a,b)=>a+b,0);
    return rows.map((x,i)=>({category:x[0],confidence:exps[i]/sum}));
  }

  function ensureOrt() {
    if (root.ort) return Promise.resolve(root.ort);
    if (ortPromise) return ortPromise;
    ortPromise = new Promise((resolve,reject)=>{
      const s=document.createElement('script'); s.src=ORT_URL; s.async=true;
      s.onload=()=>root.ort?resolve(root.ort):reject(statusError('ORT_LOAD_FAILED','ONNX Runtime 已加载但全局对象不可用。'));
      s.onerror=()=>reject(statusError('ORT_LOAD_FAILED','无法加载本站 ONNX Runtime。',ORT_URL));
      document.head.appendChild(s);
    });
    return ortPromise;
  }

  async function getSession(cb) {
    if (sessionPromise) return sessionPromise;
    sessionPromise = (async()=>{
      progress(cb,'正在加载桌面识别运行时…',8);
      const ort=await ensureOrt();
      ort.env.wasm.wasmPaths=ORT_WASM_PATHS; ort.env.wasm.numThreads=Math.min(4,navigator.hardwareConcurrency||2);
      ort.env.wasm.simd=true;
      progress(cb,'正在从本站加载 vision_model.onnx…',18);
      try { return await ort.InferenceSession.create(MODEL_URL,{executionProviders:['wasm'],graphOptimizationLevel:'all'}); }
      catch(e){ sessionPromise=null; throw statusError('SESSION_INIT_FAILED','ONNX Runtime 无法初始化桌面模型。',String(e&&e.message||e)); }
    })();
    return sessionPromise;
  }

  function imageTensor(img, ort, dims) {
    const n = Number(dims && dims[dims.length-1]); const size = Number.isFinite(n)&&n>32?n:256;
    const { data }=canvasPixels(img,size), plane=size*size, out=new Float32Array(plane*3);
    const mean=[.48145466,.4578275,.40821073], std=[.26862954,.26130258,.27577711];
    for(let i=0;i<plane;i++) for(let c=0;c<3;c++) out[c*plane+i]=(data[i*4+c]/255-mean[c])/std[c];
    return new ort.Tensor('float32',out,[1,3,size,size]);
  }

  function normalizeVector(v){ let n=0;for(const x of v)n+=x*x;n=Math.sqrt(n)||1;return Array.from(v,x=>x/n); }
  function cosine(a,b){let s=0;const n=Math.min(a.length,b.length);for(let i=0;i<n;i++)s+=a[i]*b[i];return s;}

  async function embed(img,session,ort){
    const input=session.inputNames[0], meta=session.inputMetadata&&session.inputMetadata[input];
    const results=await session.run({[input]:imageTensor(img,ort,meta&&meta.dimensions)});
    const names=Object.keys(results); const pick=names.find(n=>/image.*embed|pool/i.test(n))||names.find(n=>results[n].data.length===512)||names[0];
    let data=results[pick].data;
    if(data.length>2048){ const d=512, pooled=new Float32Array(d), rows=Math.floor(data.length/d);for(let r=0;r<rows;r++)for(let j=0;j<d;j++)pooled[j]+=data[r*d+j]/rows;data=pooled; }
    if(data.length>512)data=data.slice(0,512);
    return normalizeVector(data);
  }

  async function getPrototypeEmbeddings(session,ort,cb){
    if(prototypePromise)return prototypePromise;
    prototypePromise=(async()=>{
      try{const cached=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(cached&&cached.version==='2.2'&&cached.rows.length>=16)return cached.rows;}catch(_){ }
      const res=await fetch(PROTOTYPE_MANIFEST,{cache:'no-store'});if(!res.ok)throw statusError('PROTOTYPE_LOAD_FAILED','无法读取本地衣物参考库。');
      const manifest=await res.json(), rows=[];
      for(let i=0;i<manifest.items.length;i++){
        progress(cb,`正在建立桌面参考库 ${i+1}/${manifest.items.length}…`,30+Math.round(i/manifest.items.length*45));
        const p=manifest.items[i], img=await loadImage(`./ai-prototypes/${p.file}`); rows.push({category:p.category,vector:await embed(img,session,ort)});
      }
      try{localStorage.setItem(CACHE_KEY,JSON.stringify({version:'2.2',rows}));}catch(_){ }
      return rows;
    })();
    return prototypePromise;
  }

  async function desktopRecognize(img,cb){
    const session=await getSession(cb), ort=root.ort;
    const prototypes=await getPrototypeEmbeddings(session,ort,cb);
    progress(cb,'正在使用 vision_model.onnx 识别衣物…',82);
    let vector;try{vector=await embed(img,session,ort);}catch(e){throw statusError('INFERENCE_FAILED','桌面模型推理失败。',String(e&&e.message||e));}
    const grouped={}; for(const p of prototypes)(grouped[p.category]||(grouped[p.category]=[])).push(cosine(vector,p.vector));
    const raw=Object.entries(grouped).map(([category,v])=>({category,score:Math.max(...v)*.72+(v.reduce((a,b)=>a+b,0)/v.length)*.28})).sort((a,b)=>b.score-a.score).slice(0,3);
    const exps=raw.map(x=>Math.exp(x.score*9));const sum=exps.reduce((a,b)=>a+b,0)||1;
    return raw.map((x,i)=>({category:x.category,confidence:exps[i]/sum,similarity:x.score}));
  }

  async function recognize(source,cb){
    const img=await loadImage(source); const visual=analyzeVisual(img);
    if(isIPhone()){
      progress(cb,'正在进行 iPhone 轻量识别（不加载大模型）…',45);
      await new Promise(r=>setTimeout(r,30));
      const categories=lightweightCategories(visual);progress(cb,'轻量识别完成',100);
      return {engine:'iphone-lightweight-v2.2',categories,colors:visual.colors,diagnostics:visual};
    }
    const categories=await desktopRecognize(img,cb);progress(cb,'桌面模型识别完成',100);
    return {engine:'desktop-mobileclip2-onnx-v2.2',categories,colors:visual.colors,diagnostics:visual};
  }

  async function checkDesktopModel(){
    if(isIPhone())return {ok:true,mode:'iphone-lightweight',message:'iPhone 轻量模式不会下载或初始化 ONNX 模型。'};
    const started=performance.now();await getSession();return {ok:true,mode:'desktop-onnx',message:`桌面 ONNX Session 已就绪（${Math.round(performance.now()-started)} ms）。`};
  }

  root.YizhenVision={recognize,checkDesktopModel,isIPhone,MODEL_URL,ORT_RUNTIME_URLS:Object.freeze({base:ORT_BASE_URL,script:ORT_URL,...ORT_WASM_PATHS})};
})(globalThis);
