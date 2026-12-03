const MODEL_MODULE = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.4/+esm';
const MODEL_ID = 'plhery/mobileclip2-onnx';
const MODEL_SIZE = 's0';
const MODEL_FILE = `onnx/${MODEL_SIZE}/vision_model`;
const PROCESSOR_FILE = `onnx/${MODEL_SIZE}/preprocessor_config.json`;
const PROTOTYPE_CACHE_KEY = 'yizhen-mobileclip2-s0-prototypes-v1';
const MODEL_HOST_CACHE_KEY = 'yizhen-mobileclip2-host-v1';
const MODEL_HOSTS = [
  {url:'https://hf-mirror.com/',label:'国内加速源'},
  {url:'https://huggingface.co/',label:'官方源'}
];
const MODULE_TIMEOUT_MS = 20000;
const HOST_PROBE_TIMEOUT_MS = 8000;
const MODEL_STALL_TIMEOUT_MS = 30000;
const MODEL_TOTAL_TIMEOUT_MS = 8*60*1000;
let enginePromise;
let prototypePromise;

const COLOR_PROTOTYPES = [
  ['黑色',[9,0,0]],['灰色',[55,0,0]],['白色',[94,0,1]],['米色',[82,4,18]],
  ['棕色',[38,15,24]],['红色',[48,55,35]],['粉色',[72,30,5]],['橙色',[63,38,58]],
  ['黄色',[78,3,74]],['绿色',[50,-39,25]],['蓝色',[45,12,-44]],['紫色',[43,34,-31]]
];

const PROTOTYPES = [
  {file:'tshirt_white.webp',type:'T恤',category:'上衣',style:'休闲',season:'夏季',warmth:1},
  {file:'tshirt_black.webp',type:'T恤',category:'上衣',style:'休闲',season:'夏季',warmth:1},
  {file:'shirt_blue.webp',type:'衬衫',category:'上衣',style:'通勤',season:'春秋',warmth:2},
  {file:'shirt_white.webp',type:'衬衫',category:'上衣',style:'通勤',season:'春秋',warmth:2},
  {file:'blouse_cream.webp',type:'女式衬衫',category:'上衣',style:'优雅',season:'春秋',warmth:2},
  {file:'sweater_beige.webp',type:'针织衫',category:'上衣',style:'极简',season:'冬季',warmth:4},
  {file:'sweater_navy.webp',type:'高领毛衣',category:'上衣',style:'极简',season:'冬季',warmth:4},
  {file:'cardigan_gray.webp',type:'针织开衫',category:'上衣',style:'休闲',season:'春秋',warmth:3},
  {file:'hoodie_gray.webp',type:'连帽卫衣',category:'上衣',style:'休闲',season:'春秋',warmth:3},
  {file:'hoodie_red.webp',type:'连帽卫衣',category:'上衣',style:'街头',season:'春秋',warmth:3},
  {file:'sweatshirt_green.webp',type:'卫衣',category:'上衣',style:'运动',season:'春秋',warmth:3},
  {file:'tank_black.webp',type:'背心',category:'上衣',style:'休闲',season:'夏季',warmth:1},
  {file:'jacket_denim.webp',type:'牛仔夹克',category:'外套',style:'街头',season:'春秋',warmth:3},
  {file:'jacket_bomber.webp',type:'夹克',category:'外套',style:'街头',season:'春秋',warmth:3},
  {file:'trench_beige.webp',type:'风衣',category:'外套',style:'通勤',season:'春秋',warmth:3},
  {file:'trench_navy.webp',type:'风衣',category:'外套',style:'通勤',season:'春秋',warmth:3},
  {file:'puffer_black.webp',type:'羽绒服',category:'外套',style:'户外',season:'冬季',warmth:5},
  {file:'puffer_white.webp',type:'羽绒服',category:'外套',style:'户外',season:'冬季',warmth:5},
  {file:'dress_black.webp',type:'连衣裙',category:'连衣裙',style:'优雅',season:'春秋',warmth:3},
  {file:'dress_flower.webp',type:'印花连衣裙',category:'连衣裙',style:'甜美',season:'夏季',warmth:1},
  {file:'skirt_pleated.webp',type:'百褶裙',category:'下装',style:'优雅',season:'春秋',warmth:2},
  {file:'skirt_denim.webp',type:'牛仔裙',category:'下装',style:'休闲',season:'春秋',warmth:2},
  {file:'jeans_blue.webp',type:'牛仔裤',category:'下装',style:'休闲',season:'四季',warmth:3},
  {file:'trousers_black.webp',type:'西裤',category:'下装',style:'通勤',season:'四季',warmth:2},
  {file:'shorts_beige.webp',type:'短裤',category:'下装',style:'休闲',season:'夏季',warmth:1},
  {file:'leggings_black.webp',type:'打底裤',category:'下装',style:'运动',season:'四季',warmth:2},
  {file:'sneakers_white.webp',type:'运动鞋',category:'鞋子',style:'运动',season:'四季',warmth:2},
  {file:'boots_black.webp',type:'短靴',category:'鞋子',style:'通勤',season:'冬季',warmth:3},
  {file:'sandals_tan.webp',type:'凉鞋',category:'鞋子',style:'休闲',season:'夏季',warmth:1},
  {file:'handbag_brown.webp',type:'手提包',category:'配饰',style:'通勤',season:'四季',warmth:2},
  {file:'scarf_plaid.webp',type:'围巾',category:'配饰',style:'复古',season:'冬季',warmth:4},
  {file:'hat_beige.webp',type:'帽子',category:'配饰',style:'休闲',season:'四季',warmth:2}
];

function clamp(value,min,max){return Math.min(max,Math.max(min,value));}
function rgbDistance(a,b){const dr=a[0]-b[0],dg=a[1]-b[1],db=a[2]-b[2];return Math.sqrt(dr*dr*.3+dg*dg*.59+db*db*.11);}
function labDistance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
function srgbToLinear(value){value/=255;return value<=.04045?value/12.92:Math.pow((value+.055)/1.055,2.4);}
function rgbToLab([r,g,b]){
  r=srgbToLinear(r);g=srgbToLinear(g);b=srgbToLinear(b);
  let x=(r*.4124+g*.3576+b*.1805)/.95047,y=(r*.2126+g*.7152+b*.0722),z=(r*.0193+g*.1192+b*.9505)/1.08883;
  const f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;x=f(x);y=f(y);z=f(z);
  return [116*y-16,500*(x-y),200*(y-z)];
}
function nearestColor(lab){
  const [lightness,a,b]=lab,chroma=Math.hypot(a,b);
  if(lightness<18)return'黑色';
  if(chroma<9){if(lightness>87)return'白色';if(lightness<25)return'黑色';return'灰色';}
  // Hue first, then lightness: this keeps pale blue garments from drifting to gray or pink.
  if(b<-8)return a>18?'紫色':'蓝色';
  if(a<-10)return'绿色';
  if(b>35)return a<10?'黄色':(b>48?'橙色':'红色');
  if(a>18){if(lightness>62&&b<18)return'粉色';return b<0?'紫色':'红色';}
  if(lightness<46&&b>8)return'棕色';
  if(lightness>74&&b>7)return'米色';
  let best=COLOR_PROTOTYPES[3],distance=Infinity;for(const item of COLOR_PROTOTYPES.slice(3)){const d=labDistance(lab,item[1]);if(d<distance){distance=d;best=item;}}return best[0];
}
function normalizeVector(values){let sum=0;for(const value of values)sum+=value*value;const norm=Math.sqrt(sum)||1;return Array.from(values,value=>value/norm);}
function dot(a,b){let value=0;for(let i=0;i<Math.min(a.length,b.length);i++)value+=a[i]*b[i];return value;}
function softmax(rows,temperature=18){const max=Math.max(...rows.map(row=>row.similarity*temperature));const exps=rows.map(row=>Math.exp(row.similarity*temperature-max));const total=exps.reduce((a,b)=>a+b,0)||1;return rows.map((row,index)=>({...row,score:exps[index]/total}));}

async function loadImage(source){return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('无法读取图片'));img.src=source;});}

function clusterLabs(samples,k){
  if(!samples.length)return [];
  const centroids=[samples[Math.floor(samples.length/2)].slice()];
  while(centroids.length<k){let best=samples[0],bestDistance=-1;for(const sample of samples){const distance=Math.min(...centroids.map(c=>labDistance(sample,c)));if(distance>bestDistance){best=sample;bestDistance=distance;}}centroids.push(best.slice());}
  let assignments=new Int16Array(samples.length);
  for(let iteration=0;iteration<7;iteration++){
    const sums=centroids.map(()=>[0,0,0,0]);
    samples.forEach((sample,index)=>{let winner=0,distance=Infinity;centroids.forEach((centroid,i)=>{const d=labDistance(sample,centroid);if(d<distance){distance=d;winner=i;}});assignments[index]=winner;const sum=sums[winner];sum[0]+=sample[0];sum[1]+=sample[1];sum[2]+=sample[2];sum[3]++;});
    sums.forEach((sum,i)=>{if(sum[3])centroids[i]=[sum[0]/sum[3],sum[1]/sum[3],sum[2]/sum[3]];});
  }
  const counts=centroids.map(()=>0);assignments.forEach(index=>counts[index]++);
  return centroids.map((lab,index)=>({lab,count:counts[index]})).filter(x=>x.count).sort((a,b)=>b.count-a.count);
}

export async function extractVisualFeatures(dataUrl,filename=''){
  const image=await loadImage(dataUrl);
  const size=192,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const scale=Math.min(size/image.naturalWidth,size/image.naturalHeight),width=image.naturalWidth*scale,height=image.naturalHeight*scale,x=(size-width)/2,y=(size-height)/2;
  ctx.fillStyle='#f3f0ed';ctx.fillRect(0,0,size,size);ctx.drawImage(image,x,y,width,height);
  const pixels=ctx.getImageData(0,0,size,size).data;
  const border=[];for(let p=4;p<size-4;p+=10){for(const [px,py] of [[p,5],[p,size-6],[5,p],[size-6,p]]){const i=(py*size+px)*4;border.push([pixels[i],pixels[i+1],pixels[i+2]]);}}
  const background=[0,1,2].map(channel=>border.map(rgb=>rgb[channel]).sort((a,b)=>a-b)[Math.floor(border.length/2)]);
  const spread=border.reduce((sum,rgb)=>sum+rgbDistance(rgb,background),0)/Math.max(1,border.length),uniformBackground=spread<28;
  const labs=[],lums=[];let edgeChanges=0,comparisons=0;
  for(let py=10;py<size-10;py+=3){let previous=null;for(let px=10;px<size-10;px+=3){const i=(py*size+px)*4,rgb=[pixels[i],pixels[i+1],pixels[i+2]];if(pixels[i+3]<180)continue;if(uniformBackground&&rgbDistance(rgb,background)<27)continue;const lab=rgbToLab(rgb);labs.push(lab);const lum=.299*rgb[0]+.587*rgb[1]+.114*rgb[2];lums.push(lum);if(previous!==null){comparisons++;if(Math.abs(lum-previous)>45)edgeChanges++;}previous=lum;}}
  const clusters=clusterLabs(labs,Math.min(4,Math.max(1,Math.round(Math.sqrt(labs.length/400))))),total=clusters.reduce((sum,x)=>sum+x.count,0)||1;
  const palette=clusters.map(cluster=>({name:nearestColor(cluster.lab),share:cluster.count/total}));
  const merged=new Map();for(const item of palette)merged.set(item.name,(merged.get(item.name)||0)+item.share);
  const sorted=[...merged.entries()].map(([name,share])=>({name,share})).sort((a,b)=>b.share-a.share),significant=sorted.filter(x=>x.share>.16);
  const color=(significant.length>=3||(significant.length>=2&&significant[1].share>.30))?'多色':sorted[0]?.name||'多色';
  const mean=lums.reduce((a,b)=>a+b,0)/(lums.length||1),variance=lums.reduce((a,b)=>a+(b-mean)**2,0)/(lums.length||1),edgeDensity=edgeChanges/(comparisons||1);
  let pattern='纯色';if(significant.length>=3)pattern='多色';else if(edgeDensity>.24||Math.sqrt(variance)>72)pattern='印花/图案';else if(edgeDensity>.15)pattern='纹理';
  return {color,palette:sorted.slice(0,4),pattern,edgeDensity,foregroundRatio:height/Math.max(width,1),filename};
}

function timeoutAfter(ms,message){
  let timer;const promise=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms);});
  return {promise,cancel:()=>clearTimeout(timer)};
}
function resettableTimeout(ms,message){
  let timer,rejectPromise;const promise=new Promise((_,reject)=>{rejectPromise=reject;});
  const touch=()=>{clearTimeout(timer);timer=setTimeout(()=>rejectPromise(new Error(message)),ms);};touch();
  return {promise,touch,cancel:()=>clearTimeout(timer)};
}

async function probeModelHost(host){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),HOST_PROBE_TIMEOUT_MS);
  try{
    const url=`${host.url}${MODEL_ID}/resolve/main/${PROCESSOR_FILE}`;
    const response=await fetch(url,{method:'GET',cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    await response.text();return true;
  }catch{return false;}finally{clearTimeout(timer);}
}

async function chooseModelHost(progress){
  let cached='';try{cached=localStorage.getItem(MODEL_HOST_CACHE_KEY)||'';}catch{}
  const ordered=[...MODEL_HOSTS].sort((a,b)=>(b.url===cached?1:0)-(a.url===cached?1:0));
  for(const host of ordered){
    progress?.({stage:'host',progress:24,message:`正在连接 AI 模型${host.label}…`});
    if(await probeModelHost(host))return host;
  }
  throw new Error('AI 模型源连接超时，已切换为基础识别');
}

async function getEngine(progress){
  if(location.protocol==='file:')throw new Error('本地文件模式不加载 AI 模型');
  if(!enginePromise){
    enginePromise=(async()=>{
      progress?.({stage:'module',progress:22,message:'正在加载本机 AI 引擎…'});
      const moduleTimeout=timeoutAfter(MODULE_TIMEOUT_MS,'AI 运行库连接超时，已切换为基础识别');
      let transformers;
      try{transformers=await Promise.race([import(MODEL_MODULE),moduleTimeout.promise]);}finally{moduleTimeout.cancel();}
      const {CLIPVisionModelWithProjection,AutoProcessor,RawImage,env}=transformers;
      const host=await chooseModelHost(progress);
      env.allowLocalModels=false;env.allowRemoteModels=true;env.useBrowserCache=true;env.remoteHost=host.url;
      progress?.({stage:'model',progress:30,message:`首次使用：正从${host.label}下载并缓存 MobileCLIP2-S0（约 46 MB）…`});
      const stallTimeout=resettableTimeout(MODEL_STALL_TIMEOUT_MS,'AI 模型下载 30 秒无进度，已切换为基础识别');
      const totalTimeout=timeoutAfter(MODEL_TOTAL_TIMEOUT_MS,'AI 模型准备超时，已切换为基础识别');
      const touchProgress=data=>{
        stallTimeout.touch();
        const pct=Number(data?.progress);
        if(Number.isFinite(pct))progress?.({stage:'model',progress:30+pct*.45,message:`正在从${host.label}准备 MobileCLIP2-S0…`});
      };
      const options={device:'wasm',dtype:'fp32',model_file_name:MODEL_FILE,progress_callback:touchProgress};
      try{
        const [model,processor]=await Promise.race([
          Promise.all([
            CLIPVisionModelWithProjection.from_pretrained(MODEL_ID,options),
            AutoProcessor.from_pretrained(MODEL_ID,{config_file_name:PROCESSOR_FILE,progress_callback:touchProgress})
          ]),
          stallTimeout.promise,totalTimeout.promise
        ]);
        try{localStorage.setItem(MODEL_HOST_CACHE_KEY,host.url);}catch{}
        return {model,processor,RawImage};
      }finally{stallTimeout.cancel();totalTimeout.cancel();}
    })().catch(error=>{enginePromise=null;throw error;});
  }
  return enginePromise;
}

async function embedImages(engine,images){
  const inputs=await engine.processor(images);const outputs=await engine.model({pixel_values:inputs.pixel_values}),tensor=outputs.image_embeds;
  const dimensions=tensor.dims||[],width=dimensions[dimensions.length-1]||512,data=tensor.data||tensor.tolist?.().flat?.()||[];const vectors=[];
  for(let offset=0;offset<data.length;offset+=width)vectors.push(normalizeVector(Array.from(data.slice(offset,offset+width))));
  return vectors;
}

function readPrototypeCache(){
  try{const cached=JSON.parse(localStorage.getItem(PROTOTYPE_CACHE_KEY)||'null');if(cached?.files?.length===PROTOTYPES.length&&cached.files.every((file,index)=>file===PROTOTYPES[index].file)&&cached.vectors?.length===PROTOTYPES.length)return cached.vectors;}catch{}
  return null;
}
function writePrototypeCache(vectors){try{localStorage.setItem(PROTOTYPE_CACHE_KEY,JSON.stringify({files:PROTOTYPES.map(x=>x.file),vectors:vectors.map(vector=>vector.map(value=>Number(value.toFixed(6))))}));}catch{}}

async function getPrototypeVectors(engine,progress){
  if(!prototypePromise){
    prototypePromise=(async()=>{
      const cached=readPrototypeCache();if(cached)return cached;
      const vectors=[];const batchSize=4;
      for(let start=0;start<PROTOTYPES.length;start+=batchSize){
        const batch=PROTOTYPES.slice(start,start+batchSize);progress?.({stage:'reference',progress:76+(start/PROTOTYPES.length)*11,message:'首次识别：正在建立本地衣物参考库…'});
        const images=await Promise.all(batch.map(item=>engine.RawImage.read(new URL(`./ai-prototypes/${item.file}`,document.baseURI).href)));
        vectors.push(...await embedImages(engine,images));
      }
      writePrototypeCache(vectors);return vectors;
    })().catch(error=>{prototypePromise=null;throw error;});
  }
  return prototypePromise;
}

function classifyEmbedding(vector,prototypeVectors){
  const byType=new Map();
  PROTOTYPES.forEach((prototype,index)=>{const similarity=dot(vector,prototypeVectors[index]);const current=byType.get(prototype.type);if(!current||similarity>current.similarity)byType.set(prototype.type,{prototype,similarity});});
  return softmax([...byType.values()].sort((a,b)=>b.similarity-a.similarity)).sort((a,b)=>b.score-a.score);
}

function visualFallback(visual){
  let category='其他',type='衣物',style=['黑色','白色','灰色','米色'].includes(visual.color)?'极简':'休闲';
  if(visual.foregroundRatio>1.45){category='连衣裙';type='连衣裙';style='优雅';}
  else if(visual.foregroundRatio<.70){category='配饰';type='配饰';}
  return {prototype:{type,category,style,season:'四季',warmth:3},score:.18,similarity:0};
}

function inferFromMatches(matches,visual){
  const top=matches[0]||visualFallback(visual),second=matches[1]||{score:0};const prototype=top.prototype;
  let style=prototype.style;if(visual.pattern==='印花/图案'&&['休闲','极简'].includes(style))style='复古';
  const color=visual.color||'多色',stylePrefix=['休闲','极简'].includes(style)?'':style;
  const name=`${color}${stylePrefix}${prototype.type}`.slice(0,40),margin=Math.max(0,top.score-second.score);
  const confidence=matches.length?clamp(.40+top.score*.75+margin*1.6,.28,.95):.22;
  return {name,category:prototype.category,color,style,season:prototype.season,warmth:prototype.warmth,waterproof:Boolean(prototype.waterproof),pattern:visual.pattern||'纯色',confidence,
    labels:matches.slice(0,5).map(item=>({label:item.prototype.type,score:item.score})),source:matches.length?'mobileclip2-s0+visual+rules':'visual'};
}

export async function analyzeClothingImage(dataUrl,{filename='',progress}={}){
  progress?.({stage:'visual',progress:8,message:'正在分析图片颜色与纹理…'});const visual=await extractVisualFeatures(dataUrl,filename);
  progress?.({stage:'visual',progress:18,message:`识别到主色：${visual.color}，正在判断衣物类别…`});let matches=[],modelError=null;
  try{
    const engine=await getEngine(progress),prototypeVectors=await getPrototypeVectors(engine,progress);
    progress?.({stage:'infer',progress:91,message:'正在用 MobileCLIP2-S0 判断类别与风格…'});
    const image=await engine.RawImage.read(dataUrl),[vector]=await embedImages(engine,[image]);matches=classifyEmbedding(vector,prototypeVectors);
  }catch(error){modelError=error;}
  const result=inferFromMatches(matches,visual);
  progress?.({stage:'done',progress:100,message:modelError?'已完成基础识别；MobileCLIP2-S0 暂时不可用，可稍后重试。':'识别完成，字段已自动预填。'});
  return {...result,visual,modelError:modelError?String(modelError.message||modelError):null};
}

export function resetVisionModel(){enginePromise=null;prototypePromise=null;try{localStorage.removeItem(PROTOTYPE_CACHE_KEY);}catch{}}
export const visionInfo={modelId:MODEL_ID,modelSize:MODEL_SIZE,module:MODEL_MODULE,prototypeCount:PROTOTYPES.length};
