/* Yizhen Daily Outfit v2.0.1 classic browser bundle.
   Generated from vision.js + app.js so file:// launches do not depend on ES-module CORS. */
(()=>{
'use strict';
const MODEL_MODULE = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.4/+esm';
const MODEL_ID = 'onnx-community/mobilenet_v2_1.0_224';
let classifierPromise;

const COLOR_PROTOTYPES = [
  ['黑色',[28,26,27]],['灰色',[132,132,134]],['白色',[238,237,233]],['米色',[216,200,171]],
  ['棕色',[116,75,51]],['红色',[190,52,55]],['粉色',[226,146,165]],['橙色',[221,114,42]],
  ['黄色',[221,190,55]],['绿色',[65,132,83]],['蓝色',[55,101,166]],['紫色',[121,79,148]]
];

const CATEGORY_RULES = [
  {category:'外套', words:['trench coat','raincoat','fur coat','overcoat','topcoat','parka','cloak','poncho','windbreaker','jacket','coat','披风','大衣','夹克','羽绒']},
  {category:'连衣裙', words:['evening gown','gown','dress','kimono','abaya','sundress','连衣裙','礼服','旗袍']},
  {category:'下装', words:['miniskirt','skirt','jean','trousers','pants','shorts','sarong','culotte','leggings','jeans','半身裙','裤','短裤']},
  {category:'鞋子', words:['running shoe','sneaker','loafer','sandal','slipper','clog','boot','shoe','高跟鞋','运动鞋','靴']},
  {category:'配饰', words:['bow tie','necktie','tie','scarf','handbag','purse','backpack','belt','sunglasses','hat','sombrero','bonnet','cap','umbrella','围巾','帽','包','腰带']},
  {category:'上衣', words:['sweatshirt','cardigan','jersey','t-shirt','tee shirt','shirt','blouse','sweater','pullover','hoodie','tank top','brassiere','pajama','针织','衬衫','卫衣','上衣','背心']}
];

const SPECIFIC_NAMES = [
  ['trench coat','风衣'],['raincoat','雨衣'],['fur coat','皮草外套'],['overcoat','大衣'],['parka','派克外套'],['windbreaker','防风夹克'],['jacket','夹克'],['coat','外套'],
  ['evening gown','晚礼服'],['gown','长裙'],['kimono','和服式连衣裙'],['dress','连衣裙'],['miniskirt','短裙'],['skirt','半身裙'],['jean','牛仔裤'],['trousers','长裤'],['pants','长裤'],['shorts','短裤'],['leggings','打底裤'],
  ['running shoe','跑鞋'],['sneaker','运动鞋'],['loafer','乐福鞋'],['sandal','凉鞋'],['slipper','拖鞋'],['clog','木底鞋'],['boot','靴子'],['shoe','鞋子'],
  ['sweatshirt','卫衣'],['cardigan','开衫'],['jersey','针织上衣'],['t-shirt','T恤'],['tee shirt','T恤'],['shirt','衬衫'],['blouse','衬衫'],['sweater','毛衣'],['pullover','套头衫'],['hoodie','连帽衫'],['tank top','背心'],
  ['bow tie','领结'],['necktie','领带'],['scarf','围巾'],['handbag','手提包'],['purse','小包'],['backpack','双肩包'],['belt','腰带'],['sunglasses','太阳镜'],['hat','帽子'],['cap','帽子'],['umbrella','雨伞']
];

const FIELD_DEFAULTS = {category:'其他',style:'休闲',season:'四季',warmth:3,waterproof:false};

function normalizeLabel(value=''){return String(value).toLowerCase().replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();}
function includesAny(label, words){return words.some(word=>label.includes(word));}
function clamp(value,min,max){return Math.min(max,Math.max(min,value));}
function rgbDistance(a,b){const dr=a[0]-b[0],dg=a[1]-b[1],db=a[2]-b[2];return Math.sqrt(dr*dr*.3+dg*dg*.59+db*db*.11);}

function inferFromPredictions(predictions=[], visual={}){
  const normalized = predictions.map(p=>({label:normalizeLabel(p.label),score:Number(p.score)||0}));
  const filename = normalizeLabel(visual.filename || '');
  const sources = [...normalized];
  if(filename) sources.push({label:filename,score:.72});

  const categoryScores = new Map();
  let specificName='';
  let specificScore=0;
  for(const source of sources){
    for(const rule of CATEGORY_RULES){
      if(includesAny(source.label,rule.words)){
        const boost = source.label===filename ? .12 : 0;
        categoryScores.set(rule.category,(categoryScores.get(rule.category)||0)+source.score+boost);
      }
    }
    for(const [keyword,name] of SPECIFIC_NAMES){
      if(source.label.includes(keyword) && source.score>specificScore){specificName=name;specificScore=source.score;}
    }
  }

  let category='其他';
  let categoryScore=0;
  for(const [candidate,score] of categoryScores){if(score>categoryScore){category=candidate;categoryScore=score;}}
  if(category==='其他' && Number.isFinite(visual.foregroundRatio)){
    if(visual.foregroundRatio>1.45){category='连衣裙';categoryScore=.22;}
    else if(visual.foregroundRatio<.72){category='配饰';categoryScore=.18;}
  }

  const labels = sources.map(x=>x.label).join(' | ');
  let style='休闲';
  if(/suit|tie|loafer|trench|blazer|office|formal|衬衫|西装/.test(labels)) style='通勤';
  else if(/running|sneaker|jersey|sweatshirt|hoodie|sport|运动/.test(labels)) style='运动';
  else if(/gown|dress|skirt|handbag|elegant|礼服|连衣裙/.test(labels)) style='优雅';
  else if(/parka|raincoat|windbreaker|boot|backpack|outdoor|户外/.test(labels)) style='户外';
  else if(/denim|jean|cap|street|街头/.test(labels)) style='街头';
  else if(visual.pattern && visual.pattern!=='纯色') style='复古';
  else if(['黑色','白色','灰色','米色'].includes(visual.color)) style='极简';

  let season='四季',warmth=3;
  if(/fur coat|overcoat|parka|sweater|cardigan|boot|羽绒|毛衣|大衣/.test(labels) || category==='外套') {season='冬季';warmth=category==='外套'?4:3;}
  if(/t-shirt|tee shirt|tank top|shorts|sandal|sundress|bikini|凉鞋|短裤/.test(labels)){season='夏季';warmth=1;}
  if(/windbreaker|jacket|jean|shirt|blouse|skirt|卫衣|夹克/.test(labels)){season='春秋';warmth=Math.max(warmth,2);}
  if(category==='鞋子'||category==='配饰'){season='四季';warmth=2;}

  const waterproof=/raincoat|umbrella|rubber boot|waterproof|雨衣|雨伞/.test(labels);
  const color=visual.color || '多色';
  const fallbackName=category==='其他'?'衣物':category;
  const itemType=specificName || fallbackName;
  const stylePrefix=(style==='休闲'||style==='极简')?style:'';
  const name=`${color}${stylePrefix}${itemType}`.replace(/色休闲/,'色休闲').slice(0,40);
  const modelConfidence=normalized.length?Math.max(...normalized.map(p=>p.score)):0;
  const confidence=clamp(Math.max(categoryScore,modelConfidence*.75),.18,.97);

  return {name,category,color,style,season,warmth,waterproof,pattern:visual.pattern||'纯色',confidence,
    labels:normalized.slice(0,5),source:modelConfidence>0?'model+visual':'visual'};
}

async function loadImage(source){
  return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('无法读取图片'));img.src=source;});
}

function nearestColor(rgb){let best=COLOR_PROTOTYPES[0],distance=Infinity;for(const item of COLOR_PROTOTYPES){const d=rgbDistance(rgb,item[1]);if(d<distance){distance=d;best=item;}}return best[0];}

async function extractVisualFeatures(dataUrl,filename=''){
  const image=await loadImage(dataUrl);
  const size=160,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const scale=Math.min(size/image.naturalWidth,size/image.naturalHeight);
  const width=image.naturalWidth*scale,height=image.naturalHeight*scale,x=(size-width)/2,y=(size-height)/2;
  ctx.fillStyle='#f3f0ed';ctx.fillRect(0,0,size,size);ctx.drawImage(image,x,y,width,height);
  const pixels=ctx.getImageData(0,0,size,size).data;
  const cornerPoints=[[5,5],[size-6,5],[5,size-6],[size-6,size-6]];
  const background=cornerPoints.reduce((sum,[cx,cy])=>{const i=(cy*size+cx)*4;return [sum[0]+pixels[i],sum[1]+pixels[i+1],sum[2]+pixels[i+2]];},[0,0,0]).map(v=>v/cornerPoints.length);
  const cornerSpread=Math.max(...cornerPoints.map(([cx,cy])=>{const i=(cy*size+cx)*4;return rgbDistance([pixels[i],pixels[i+1],pixels[i+2]],background);}));
  const uniformBackground=cornerSpread<22;
  const counts=new Map(),lums=[];let edgeChanges=0,comparisons=0;
  for(let py=14;py<size-14;py+=3){
    let prevLum=null;
    for(let px=14;px<size-14;px+=3){
      const i=(py*size+px)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];if(a<180)continue;
      if(uniformBackground&&rgbDistance([r,g,b],background)<24)continue;
      const name=nearestColor([r,g,b]);counts.set(name,(counts.get(name)||0)+1);
      const lum=.299*r+.587*g+.114*b;lums.push(lum);
      if(prevLum!==null){comparisons++;if(Math.abs(lum-prevLum)>48)edgeChanges++;}prevLum=lum;
    }
  }
  const sorted=[...counts.entries()].sort((a,b)=>b[1]-a[1]);
  const total=sorted.reduce((sum,x)=>sum+x[1],0)||1;
  const dominant=sorted[0]?.[0]||'多色';
  const significant=sorted.filter(x=>x[1]/total>.16);
  const color=(significant.length>=3 || (significant.length>=2 && significant[1][1]/total>.29))?'多色':dominant;
  const mean=lums.reduce((a,b)=>a+b,0)/(lums.length||1);
  const variance=lums.reduce((a,b)=>a+(b-mean)**2,0)/(lums.length||1);
  const edgeDensity=edgeChanges/(comparisons||1);
  let pattern='纯色';
  if(significant.length>=3)pattern='多色';
  else if(edgeDensity>.25 || Math.sqrt(variance)>70)pattern='印花/图案';
  else if(edgeDensity>.16)pattern='纹理';
  const foregroundRatio=height?height/Math.max(width,1):1;
  return {color,palette:sorted.slice(0,4).map(([name,count])=>({name,share:count/total})),pattern,edgeDensity,foregroundRatio,filename};
}

async function getClassifier(progress){
  if(!classifierPromise){
    classifierPromise=(async()=>{
      progress?.({stage:'module',progress:22,message:'正在加载本机 AI 引擎…'});
      const {pipeline,env}=await import(MODEL_MODULE);
      env.allowLocalModels=false;env.useBrowserCache=true;
      progress?.({stage:'model',progress:30,message:'首次使用：正在下载并缓存识别模型…'});
      return await pipeline('image-classification',MODEL_ID,{dtype:'q8',progress_callback:data=>{
        const pct=Number(data?.progress);if(Number.isFinite(pct))progress?.({stage:'model',progress:30+pct*.55,message:'正在准备识别模型…'});
      }});
    })().catch(error=>{classifierPromise=null;throw error;});
  }
  return classifierPromise;
}

async function analyzeClothingImage(dataUrl,{filename='',progress}={}){
  progress?.({stage:'visual',progress:8,message:'正在分析图片颜色与纹理…'});
  const visual=await extractVisualFeatures(dataUrl,filename);
  progress?.({stage:'visual',progress:18,message:`识别到主色：${visual.color}，正在判断衣物类别…`});
  let predictions=[],modelError=null;
  try{
    const classifier=await getClassifier(progress);
    progress?.({stage:'infer',progress:89,message:'正在识别类别与风格…'});
    predictions=await classifier(dataUrl,{topk:8});
  }catch(error){modelError=error;}
  const result=inferFromPredictions(predictions,visual);
  progress?.({stage:'done',progress:100,message:modelError?'已完成基础识别；AI 模型暂时不可用，可稍后重试。':'识别完成，字段已自动预填。'});
  return {...result,visual,modelError:modelError?String(modelError.message||modelError):null};
}

function resetVisionModel(){classifierPromise=null;}
const visionInfo={modelId:MODEL_ID,module:MODEL_MODULE};



const APP_VERSION='2.0.1';
const DB_NAME='yizhen-daily-outfit';
const DB_VERSION=1;
const state={clothes:[],history:[],weather:null,currentImage:null,currentAnalysis:null,currentOutfit:[],rating:0,dirtyFields:new Set(),autoFill:true,recognizing:false,deferredPrompt:null};
const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];

function uid(prefix='id'){return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;}
function escapeHtml(value=''){return String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
function formatDate(value,{time=false}={}){const date=new Date(value);return new Intl.DateTimeFormat('zh-CN',{month:'short',day:'numeric',weekday:'short',...(time?{hour:'2-digit',minute:'2-digit'}:{})}).format(date);}
function showToast(message,duration=2600){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),duration);}
function setBusy(button,busy,label){if(!button)return;if(busy){button.dataset.label=button.textContent;button.disabled=true;button.textContent=label||'处理中…';}else{button.disabled=false;button.textContent=button.dataset.label||button.textContent;}}

function openDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('clothes'))db.createObjectStore('clothes',{keyPath:'id'});if(!db.objectStoreNames.contains('history'))db.createObjectStore('history',{keyPath:'id'});if(!db.objectStoreNames.contains('meta'))db.createObjectStore('meta',{keyPath:'key'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function storeAction(storeName,mode,action){const db=await openDB();return await new Promise((resolve,reject)=>{const tx=db.transaction(storeName,mode);const store=tx.objectStore(storeName);const request=action(store);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);tx.oncomplete=()=>db.close();});}
const dbAll=store=>storeAction(store,'readonly',s=>s.getAll());
const dbPut=(store,value)=>storeAction(store,'readwrite',s=>s.put(value));
const dbDelete=(store,key)=>storeAction(store,'readwrite',s=>s.delete(key));
const dbClear=store=>storeAction(store,'readwrite',s=>s.clear());

async function loadState(){
  [state.clothes,state.history]=await Promise.all([dbAll('clothes'),dbAll('history')]);
  state.clothes.sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));
  state.history.sort((a,b)=>b.createdAt-a.createdAt);
  try{state.weather=JSON.parse(localStorage.getItem('yizhen-weather')||'null');}catch{}
  state.autoFill=localStorage.getItem('yizhen-autofill')!=='false';
  $('#autoFillToggle').checked=state.autoFill;
  renderAll();
}

function navigate(view){
  $$('.view').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
  $$('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.go===view));
  if(view==='add'&&!$('#editingId').value)resetForm();
  if(view==='wardrobe')renderWardrobe();
  if(view==='history')renderHistory();
  if(view==='backup')renderStorageSummary();
  window.scrollTo({top:0,behavior:'smooth'});
}

function resetForm(){
  $('#clothingForm').reset();$('#editingId').value='';$('#formTitle').textContent='收录衣服';$('#cancelEditButton').hidden=true;
  $('#itemWarmth').value=3;$('#warmthOutput').value='3';$('#photoPreview').hidden=true;$('#photoPreview').removeAttribute('src');$('#photoPlaceholder').hidden=false;
  $('#recognitionPanel').hidden=true;$('#retryRecognitionButton').hidden=true;$('#recognitionChips').innerHTML='';$('#recognitionProgress').style.width='0%';
  state.currentImage=null;state.currentAnalysis=null;state.dirtyFields.clear();state.recognizing=false;
}

function markDirty(event){if(!event.target.name||event.isTrusted===false)return;state.dirtyFields.add(event.target.name);}
function setField(name,value){
  if(!state.autoFill||state.dirtyFields.has(name)||value===undefined||value===null)return;
  const field=$(`[name="${name}"]`);if(!field)return;
  if(field.type==='checkbox')field.checked=Boolean(value);else field.value=String(value);
  if(name==='warmth')$('#warmthOutput').value=String(value);
}
function applyAnalysis(result){
  setField('name',result.name);setField('category',result.category);setField('color',result.color);setField('style',result.style);setField('season',result.season);setField('warmth',result.warmth);setField('waterproof',result.waterproof);
  const chips=[result.category,result.color,result.style,result.pattern,`${Math.round(result.confidence*100)}% 参考置信度`];
  $('#recognitionChips').innerHTML=chips.map(x=>`<span>${escapeHtml(x)}</span>`).join('');
}

async function compressImage(file){
  let source,width,height,cleanup=()=>{};
  if('createImageBitmap' in window){source=await createImageBitmap(file);width=source.width;height=source.height;cleanup=()=>source.close?.();}
  else{const url=URL.createObjectURL(file);source=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('无法读取图片'));image.src=url;});width=source.naturalWidth;height=source.naturalHeight;cleanup=()=>URL.revokeObjectURL(url);}
  const max=1400,scale=Math.min(1,max/Math.max(width,height));const canvas=document.createElement('canvas');canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f2ef';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0,canvas.width,canvas.height);cleanup();
  return canvas.toDataURL('image/jpeg',.82);
}

function updateRecognitionProgress({progress=0,message=''}){$('#recognitionProgress').style.width=`${Math.max(2,Math.min(100,progress))}%`;if(message)$('#recognitionMessage').textContent=message;}
async function recognizeCurrentImage(filename=''){
  if(!state.currentImage||state.recognizing)return;
  state.recognizing=true;state.currentAnalysis=null;$('#recognitionPanel').hidden=false;$('#retryRecognitionButton').hidden=true;$('#recognitionTitle').textContent='正在识别衣物…';$('#recognitionChips').innerHTML='';updateRecognitionProgress({progress:4,message:'正在分析图片颜色与轮廓…'});
  try{
    const result=await analyzeClothingImage(state.currentImage,{filename,progress:updateRecognitionProgress});state.currentAnalysis=result;applyAnalysis(result);
    $('#recognitionTitle').textContent=result.modelError?'基础识别已完成':'AI 识别已完成';$('#retryRecognitionButton').hidden=!result.modelError;
    if(result.modelError)$('#recognitionMessage').textContent='已根据颜色、纹理与轮廓预填；联网后点“重新识别”可补充类别判断。';
  }catch(error){
    $('#recognitionTitle').textContent='识别暂未完成';$('#recognitionMessage').textContent='图片已保留。请手动填写，或联网后重新识别。';$('#retryRecognitionButton').hidden=false;showToast(`识别失败：${error.message||error}`);
  }finally{state.recognizing=false;}
}

async function handlePhoto(event){
  const file=event.target.files?.[0];if(!file)return;
  if(!file.type.startsWith('image/')){showToast('请选择图片文件');return;}
  if(file.size>25*1024*1024){showToast('图片太大，请选择 25 MB 以内的图片');return;}
  try{
    $('#recognitionPanel').hidden=false;updateRecognitionProgress({progress:2,message:'正在压缩照片，减少本机存储占用…'});
    state.currentImage=await compressImage(file);$('#photoPreview').src=state.currentImage;$('#photoPreview').hidden=false;$('#photoPlaceholder').hidden=true;
    state.dirtyFields.clear();await recognizeCurrentImage(file.name);
  }catch(error){showToast(`无法处理图片：${error.message||error}`);}
}

async function saveClothing(event){
  event.preventDefault();if(!state.currentImage){showToast('请先拍照或选择图片');return;}
  const form=new FormData(event.currentTarget);const existingId=$('#editingId').value;const existing=state.clothes.find(x=>x.id===existingId);
  const now=Date.now();const item={id:existingId||uid('cloth'),name:String(form.get('name')||'').trim(),category:form.get('category'),color:form.get('color'),style:form.get('style'),season:form.get('season'),warmth:Number(form.get('warmth')||3),waterproof:form.get('waterproof')==='on',notes:String(form.get('notes')||'').trim(),image:state.currentImage,analysis:state.currentAnalysis?{confidence:state.currentAnalysis.confidence,pattern:state.currentAnalysis.pattern,labels:state.currentAnalysis.labels,source:state.currentAnalysis.source}:existing?.analysis||null,createdAt:existing?.createdAt||now,updatedAt:now};
  if(!item.name||!item.category||!item.color||!item.style||!item.season){showToast('请确认名称、类别、颜色、风格和季节');return;}
  const button=event.submitter;setBusy(button,true,'保存中…');
  try{await dbPut('clothes',item);const index=state.clothes.findIndex(x=>x.id===item.id);if(index>=0)state.clothes[index]=item;else state.clothes.unshift(item);renderAll();resetForm();navigate('wardrobe');showToast(existing?'衣物已更新':'已保存到衣橱');}catch(error){showToast(`保存失败：${error.message||error}`);}finally{setBusy(button,false);}
}

function editClothing(id){
  const item=state.clothes.find(x=>x.id===id);if(!item)return;navigate('add');
  $('#editingId').value=item.id;$('#formTitle').textContent='编辑衣物';$('#cancelEditButton').hidden=false;state.currentImage=item.image;state.currentAnalysis=item.analysis||null;
  for(const name of ['name','category','color','style','season','warmth','notes']){const field=$(`[name="${name}"]`);if(field)field.value=item[name]??'';}
  $('#itemWaterproof').checked=Boolean(item.waterproof);$('#warmthOutput').value=String(item.warmth||3);$('#photoPreview').src=item.image;$('#photoPreview').hidden=false;$('#photoPlaceholder').hidden=true;$('#recognitionPanel').hidden=true;state.dirtyFields=new Set(['name','category','color','style','season','warmth','waterproof','notes']);
}
async function deleteClothing(id){
  const item=state.clothes.find(x=>x.id===id);if(!item||!confirm(`确定删除“${item.name}”吗？`))return;
  await dbDelete('clothes',id);state.clothes=state.clothes.filter(x=>x.id!==id);renderAll();showToast('已从衣橱删除');
}

function renderWardrobe(){
  const query=$('#wardrobeSearch').value.trim().toLowerCase(),category=$('#categoryFilter').value;
  const items=state.clothes.filter(item=>(!category||item.category===category)&&(!query||[item.name,item.color,item.style,item.notes].some(v=>String(v||'').toLowerCase().includes(query))));
  $('#wardrobeCount').textContent=state.clothes.length;$('#wardrobeEmpty').hidden=state.clothes.length>0;$('#wardrobeGrid').innerHTML=items.map(item=>`<article class="wardrobe-card"><img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy"><div class="wardrobe-card-body"><h3>${escapeHtml(item.name)}</h3><div class="meta-line"><span>${escapeHtml(item.category)}</span><span>${escapeHtml(item.color)}</span><span>${escapeHtml(item.style)}</span><span>保暖 ${item.warmth}/5</span>${item.waterproof?'<span>防水</span>':''}</div><div class="card-actions"><button type="button" data-edit="${item.id}">编辑</button><button class="delete" type="button" data-delete="${item.id}">删除</button></div></div></article>`).join('');
  if(state.clothes.length&&items.length===0)$('#wardrobeGrid').innerHTML='<div class="empty-state"><strong>没有匹配的衣物</strong><p>换个关键词或筛选条件试试。</p></div>';
}

function weatherText(code){if(code===0)return'晴朗';if(code<=3)return'多云';if(code<=48)return'雾';if(code<=67)return'有雨';if(code<=77)return'有雪';if(code<=82)return'阵雨';if(code<=86)return'阵雪';if(code>=95)return'雷雨';return'天气变化';}
function renderWeather(){
  const weather=state.weather;if(!weather){$('#weatherBadge').textContent='--°';$('#weatherSummary').textContent='先获取天气，或直接使用最近一次天气。';return;}
  $('#weatherBadge').textContent=`${Math.round(weather.temperature)}°`;
  $('#weatherSummary').textContent=`${weather.location} · ${weatherText(weather.code)} · 体感 ${Math.round(weather.apparent)}°C · 降水 ${weather.precipitation} mm · 风速 ${Math.round(weather.wind)} km/h`;
}
async function fetchWeatherByCoords(latitude,longitude,location='当前位置'){
  const params=new URLSearchParams({latitude,longitude,current:'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',timezone:'auto'});
  const response=await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);if(!response.ok)throw new Error('天气服务暂不可用');const data=await response.json();
  state.weather={location,latitude:Number(latitude),longitude:Number(longitude),temperature:data.current.temperature_2m,apparent:data.current.apparent_temperature,precipitation:data.current.precipitation,code:data.current.weather_code,wind:data.current.wind_speed_10m,updatedAt:Date.now()};localStorage.setItem('yizhen-weather',JSON.stringify(state.weather));renderWeather();return state.weather;
}
async function getLocationWeather(){
  const button=$('#locationWeatherButton');setBusy(button,true,'定位中…');
  try{const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:12000,maximumAge:600000}));await fetchWeatherByCoords(position.coords.latitude,position.coords.longitude);showToast('天气已更新');recommendOutfit();}catch(error){showToast(error.code?'无法获取位置，请允许定位或输入城市':error.message);}finally{setBusy(button,false);}
}
async function fetchCityWeather(city){
  const response=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`);if(!response.ok)throw new Error('城市搜索失败');const data=await response.json();const place=data.results?.[0];if(!place)throw new Error('没有找到这个城市');return fetchWeatherByCoords(place.latitude,place.longitude,[place.name,place.admin1,place.country].filter(Boolean).join(' · '));
}

function averageItemRating(id){const rows=state.history.filter(h=>h.itemIds?.includes(id)&&h.rating);return rows.length?rows.reduce((sum,h)=>sum+h.rating,0)/rows.length:3;}
function warmthTarget(){const temp=state.weather?.apparent??20;let target=temp<=2?5:temp<=9?4:temp<=17?3:temp<=24?2:1;const bias=Number(localStorage.getItem('yizhen-warmth-bias')||0);return Math.max(1,Math.min(5,target+bias));}
function scoreItem(item,target){return 4-Math.abs(Number(item.warmth||3)-target)*1.35+averageItemRating(item.id)*.45+Math.random()*.9;}
function pick(items,target,used=[]){return items.filter(x=>!used.includes(x.id)).sort((a,b)=>scoreItem(b,target)-scoreItem(a,target))[0]||null;}
function colorsMatch(items){const colors=items.map(x=>x.color),neutral=['黑色','白色','灰色','米色','棕色'];return colors.some(c=>neutral.includes(c))||new Set(colors).size<=2;}
function recommendOutfit(){
  if(state.clothes.length<2){$('#recommendationEmpty').hidden=false;$('#outfitResult').hidden=true;return;}
  const target=warmthTarget(),by=category=>state.clothes.filter(x=>x.category===category);let pieces=[];
  const dress=pick(by('连衣裙'),target);const useDress=dress&&(!by('上衣').length||!by('下装').length||Math.random()<.32);
  if(useDress)pieces.push(dress);else{const top=pick(by('上衣'),target);if(top)pieces.push(top);const bottom=pick(by('下装'),Math.max(1,target-1),pieces.map(x=>x.id));if(bottom)pieces.push(bottom);}
  if(target>=3||state.weather?.precipitation>0.4){const outer=pick(by('外套'),target,pieces.map(x=>x.id));if(outer)pieces.push(outer);}
  const shoes=pick(by('鞋子'),Math.max(1,target-1),pieces.map(x=>x.id));if(shoes)pieces.push(shoes);
  if(pieces.length<2){for(const item of [...state.clothes].sort((a,b)=>scoreItem(b,target)-scoreItem(a,target))){if(!pieces.some(x=>x.id===item.id))pieces.push(item);if(pieces.length>=3)break;}}
  state.currentOutfit=pieces;state.rating=0;renderOutfit(target);
}
function renderOutfit(target){
  const pieces=state.currentOutfit;$('#recommendationEmpty').hidden=pieces.length>0;$('#outfitResult').hidden=pieces.length===0;if(!pieces.length)return;
  $('#outfitGrid').innerHTML=pieces.map(item=>`<article class="outfit-piece"><img src="${item.image}" alt="${escapeHtml(item.name)}"><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.category)}</small></div></article>`).join('');
  const reasons=[];if(state.weather)reasons.push(`体感 ${Math.round(state.weather.apparent)}°C，建议保暖度约 ${Math.round(target)}/5`);if(state.weather?.precipitation>.3)reasons.push(pieces.some(x=>x.waterproof)?'已优先加入防水单品':'今天有降水，建议随身带伞');reasons.push(colorsMatch(pieces)?'颜色组合较容易协调':'尝试了更有层次的撞色组合');
  $('#outfitReason').textContent=reasons.join('；')+'。';renderStars();$$('.feedback-chips input').forEach(x=>x.checked=false);
}
function renderStars(){const root=$('#starRating');root.innerHTML=[1,2,3,4,5].map(n=>`<button type="button" role="radio" aria-checked="${state.rating===n}" data-rating="${n}" class="${n<=state.rating?'selected':''}">★</button>`).join('');}
async function saveRating(){
  if(!state.currentOutfit.length){showToast('请先生成一套推荐');return;}if(!state.rating){showToast('请先选择 1–5 星');return;}
  const feedback=$$('.feedback-chips input:checked').map(x=>x.value);const record={id:uid('outfit'),createdAt:Date.now(),itemIds:state.currentOutfit.map(x=>x.id),rating:state.rating,feedback,weather:state.weather?{location:state.weather.location,temperature:state.weather.temperature,apparent:state.weather.apparent,code:state.weather.code}:null};
  await dbPut('history',record);state.history.unshift(record);
  let bias=Number(localStorage.getItem('yizhen-warmth-bias')||0);if(feedback.includes('cold'))bias=Math.min(1.5,bias+.25);if(feedback.includes('hot'))bias=Math.max(-1.5,bias-.25);localStorage.setItem('yizhen-warmth-bias',String(bias));renderHistory();showToast('评价已保存，后续推荐会参考');
}
function renderHistory(){
  $('#historyEmpty').hidden=state.history.length>0;$('#historyList').innerHTML=state.history.map(row=>{const items=(row.itemIds||[]).map(id=>state.clothes.find(x=>x.id===id)).filter(Boolean);const labels={cold:'有点冷',hot:'有点热',color:'喜欢配色',comfortable:'很舒服'};return `<article class="history-card"><div class="history-thumbs">${items.slice(0,4).map(x=>`<img src="${x.image}" alt="">`).join('')}</div><div><p>${formatDate(row.createdAt,{time:true})}${row.weather?` · ${escapeHtml(row.weather.location||'')} ${Math.round(row.weather.apparent)}°C`:''}</p><h3>${items.length?items.map(x=>escapeHtml(x.name)).join(' + '):'已删除的衣物组合'}</h3><p>${'★'.repeat(row.rating||0)}${'☆'.repeat(5-(row.rating||0))} ${(row.feedback||[]).map(x=>labels[x]).filter(Boolean).join(' · ')}</p></div></article>`;}).join('');
}

function renderStorageSummary(){const imageBytes=state.clothes.reduce((sum,x)=>sum+(x.image?.length||0)*.75,0);$('#storageSummary').textContent=`当前 ${state.clothes.length} 件衣物、${state.history.length} 条记录；照片约 ${(imageBytes/1024/1024).toFixed(1)} MB（估算）。`;}
function renderAll(){renderWeather();renderWardrobe();renderHistory();renderStorageSummary();if(!state.currentOutfit.length)recommendOutfit();}

async function exportBackup(){
  const button=$('#exportButton');setBusy(button,true,'正在整理…');
  try{const backup={app:'Yizhen的每天穿搭',schemaVersion:2,appVersion:APP_VERSION,exportedAt:new Date().toISOString(),clothes:state.clothes,history:state.history,weather:state.weather,preferences:{warmthBias:Number(localStorage.getItem('yizhen-warmth-bias')||0),autoFill:state.autoFill}};const blob=new Blob([JSON.stringify(backup)],{type:'application/json'});const file=new File([blob],`yizhen-outfit-backup-${new Date().toISOString().slice(0,10)}.json`,{type:'application/json'});
    if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Yizhen 穿搭完整备份'});}else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}showToast('完整备份已生成');
  }catch(error){if(error.name!=='AbortError')showToast(`导出失败：${error.message||error}`);}finally{setBusy(button,false);}
}
function normalizeImportedItem(raw,index){const now=Date.now(),candidateImage=raw.image||raw.imageData||raw.photo||raw.dataUrl||'',image=/^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(candidateImage)?candidateImage:'';return {id:raw.id||uid(`import-${index}`),name:raw.name||raw.title||`导入衣物 ${index+1}`,category:raw.category||raw.type||'其他',color:raw.color||'多色',style:raw.style||'休闲',season:raw.season||'四季',warmth:Number(raw.warmth??raw.warmthLevel??3),waterproof:Boolean(raw.waterproof),notes:raw.notes||raw.note||'',image,analysis:raw.analysis||null,createdAt:Number(raw.createdAt)||now,updatedAt:Number(raw.updatedAt)||now};}
async function importBackup(event){
  const file=event.target.files?.[0];if(!file)return;
  try{const parsed=JSON.parse(await file.text());const rawClothes=parsed.clothes||parsed.garments||parsed.items||parsed.wardrobe||[];const rawHistory=parsed.history||parsed.outfitHistory||parsed.ratings||[];if(!Array.isArray(rawClothes))throw new Error('备份中没有可识别的衣橱数据');const clothes=rawClothes.map(normalizeImportedItem).filter(x=>x.image);if(!confirm(`将导入 ${clothes.length} 件衣物和 ${Array.isArray(rawHistory)?rawHistory.length:0} 条历史。相同 ID 会被更新，是否继续？`))return;
    for(const item of clothes)await dbPut('clothes',item);if(Array.isArray(rawHistory)){for(const row of rawHistory){await dbPut('history',{...row,id:row.id||uid('history'),createdAt:Number(row.createdAt)||Date.now()});}}
    if(parsed.weather){state.weather=parsed.weather;localStorage.setItem('yizhen-weather',JSON.stringify(parsed.weather));}if(parsed.preferences?.warmthBias!==undefined)localStorage.setItem('yizhen-warmth-bias',String(parsed.preferences.warmthBias));await loadState();showToast(`已恢复 ${clothes.length} 件衣物`);
  }catch(error){showToast(`导入失败：${error.message||error}`,4200);}finally{event.target.value='';}
}
async function clearAllData(){if(!confirm('确定删除全部本机衣橱、照片和穿搭历史吗？此操作无法撤销。'))return;if(!confirm('请再次确认：你已经导出备份了吗？'))return;await Promise.all([dbClear('clothes'),dbClear('history'),dbClear('meta')]);localStorage.removeItem('yizhen-weather');localStorage.removeItem('yizhen-warmth-bias');state.clothes=[];state.history=[];state.weather=null;state.currentOutfit=[];renderAll();showToast('本机数据已清空');}
async function clearModelCache(){
  const button=$('#clearModelCacheButton');setBusy(button,true,'清理中…');
  try{resetVisionModel();const keys=await caches.keys();await Promise.all(keys.filter(k=>/transform|model|onnx|ai-runtime/i.test(k)).map(k=>caches.delete(k)));navigator.serviceWorker?.controller?.postMessage({type:'CLEAR_AI_CACHE'});showToast('AI 模型缓存已清除；下次识别会重新下载');}catch(error){showToast(`清理失败：${error.message||error}`);}finally{setBusy(button,false);}
}

function bindEvents(){
  document.addEventListener('click',event=>{const go=event.target.closest('[data-go]')?.dataset.go;if(go)navigate(go);const edit=event.target.closest('[data-edit]')?.dataset.edit;if(edit)editClothing(edit);const del=event.target.closest('[data-delete]')?.dataset.delete;if(del)deleteClothing(del);const rating=event.target.closest('[data-rating]')?.dataset.rating;if(rating){state.rating=Number(rating);renderStars();}});
  $('#photoInput').addEventListener('change',handlePhoto);$('#retryRecognitionButton').addEventListener('click',()=>recognizeCurrentImage(''));$('#clothingForm').addEventListener('submit',saveClothing);$('#clothingForm').addEventListener('change',markDirty);$('#clothingForm').addEventListener('input',markDirty);$('#itemWarmth').addEventListener('input',event=>$('#warmthOutput').value=event.target.value);$('#cancelEditButton').addEventListener('click',()=>{resetForm();navigate('wardrobe');});
  $('#wardrobeSearch').addEventListener('input',renderWardrobe);$('#categoryFilter').addEventListener('change',renderWardrobe);$('#recommendButton').addEventListener('click',recommendOutfit);$('#saveRatingButton').addEventListener('click',saveRating);$('#locationWeatherButton').addEventListener('click',getLocationWeather);$('#cityWeatherButton').addEventListener('click',()=>$('#cityDialog').showModal());
  $('#confirmCityButton').addEventListener('click',async event=>{event.preventDefault();const city=$('#cityInput').value.trim();if(!city)return;setBusy(event.target,true,'查询中…');try{await fetchCityWeather(city);$('#cityDialog').close();showToast('天气已更新');recommendOutfit();}catch(error){showToast(error.message);}finally{setBusy(event.target,false);}});
  $('#exportButton').addEventListener('click',exportBackup);$('#importInput').addEventListener('change',importBackup);$('#clearDataButton').addEventListener('click',clearAllData);$('#clearModelCacheButton').addEventListener('click',clearModelCache);$('#autoFillToggle').addEventListener('change',event=>{state.autoFill=event.target.checked;localStorage.setItem('yizhen-autofill',String(state.autoFill));showToast(state.autoFill?'已开启自动预填':'已关闭自动预填');});
  $('#installButton').addEventListener('click',async()=>{if(state.deferredPrompt){state.deferredPrompt.prompt();await state.deferredPrompt.userChoice;state.deferredPrompt=null;$('#installButton').hidden=true;}else showToast('iPhone：请用 Safari 的“分享 → 添加到主屏幕”安装');});
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();state.deferredPrompt=event;$('#installButton').hidden=false;});window.addEventListener('appinstalled',()=>{$('#installButton').hidden=true;showToast('应用已安装');});
  const updateOnline=()=>{const banner=$('#offlineBanner'),local=location.protocol==='file:';banner.hidden=!local&&navigator.onLine;banner.textContent=local?'本地文件模式：按钮与本机衣橱可正常使用；定位、PWA 安装和离线缓存请在 GitHub Pages 的 HTTPS 地址测试。':'当前离线：衣橱与历史仍可使用；首次 AI 识别需要联网下载模型。';};window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);updateOnline();
}

async function registerServiceWorker(){if(/^https?:$/.test(location.protocol)&&'serviceWorker'in navigator){try{const registration=await navigator.serviceWorker.register('./sw.js');registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showToast('发现新版本，重新打开后生效');});});}catch(error){console.warn('Service worker registration failed',error);}}}

async function init(){
  $('#todayLabel').textContent=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date());bindEvents();await loadState();const initialView=location.hash.replace('#','');if(['home','add','wardrobe','history','backup'].includes(initialView))navigate(initialView);await registerServiceWorker();
}
init().catch(error=>{console.error(error);showToast(`应用初始化失败：${error.message||error}`,5000);});

})();
