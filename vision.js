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

export function inferFromPredictions(predictions=[], visual={}){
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

export async function extractVisualFeatures(dataUrl,filename=''){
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

export async function analyzeClothingImage(dataUrl,{filename='',progress}={}){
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

export function resetVisionModel(){classifierPromise=null;}
export const visionInfo={modelId:MODEL_ID,module:MODEL_MODULE};
