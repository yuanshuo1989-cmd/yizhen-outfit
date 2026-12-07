(()=>{
  'use strict';

  const VERSION='2.2.1';
  const BUILD='2026-12-07-v2.2.1';
  const MODEL_RELATIVE='./models/mobileclip2-s0/vision_model.onnx';
  const MODEL_URL=new URL(MODEL_RELATIVE,document.baseURI).href;
  const MODEL_SHARD_MANIFEST_RELATIVE='./models/mobileclip2-s0/vision_model.parts.json';
  const MODEL_SHARD_MANIFEST_URL=new URL(MODEL_SHARD_MANIFEST_RELATIVE,document.baseURI).href;
  const INPUT_SIZE=256;
  // This specific export declares mean=[0,0,0] and std=[1,1,1].
  const MEAN=[0,0,0];
  const STD=[1,1,1];
  const MODEL_MIN_BYTES=30*1024*1024;
  const MODEL_MAX_BYTES=160*1024*1024;
  const TIMEOUTS={runtimeSource:15000,modelResponse:25000,modelStall:30000,modelTotal:600000,session:90000,iosDirectSession:240000,iosGetProbe:45000,iosShardManifest:30000,iosShardPart:90000,iosFallbackFetch:300000,iosFallbackSession:180000,inference:60000,modelCheck:15000};
  const IOS_FALLBACK_MAX_BYTES=64*1024*1024;
  const IOS_SHARD_FORMAT='yizhen-onnx-bmp-shards-v2';
  const IOS_SHARD_TRANSPORT='bmp-rgb24-raw-sequential';
  const IOS_SHARD_MAX_PART_BYTES=8*1024*1024;
  const RUNTIME_VERSION='1.20.1';
  const RUNTIME_WASM_FILE='ort-wasm-simd-threaded.wasm';
  const RUNTIME_MJS_FILE='ort-wasm-simd-threaded.mjs';
  const RUNTIME_JS_FILE='ort.min.js';
  const RUNTIME_ASSETS=[
    {name:RUNTIME_JS_FILE,kind:'javascript',minimum:50000},
    {name:RUNTIME_MJS_FILE,kind:'javascript',minimum:10000},
    {name:RUNTIME_WASM_FILE,kind:'wasm',minimum:5000000}
  ];
  const RUNTIME_SOURCES=[
    {name:'PWA同源运行库',base:new URL('./vendor/onnxruntime/',document.baseURI).href,local:true},
    {name:'npmmirror',base:`https://registry.npmmirror.com/onnxruntime-web/${RUNTIME_VERSION}/files/dist/`},
    {name:'jsDelivr',base:`https://cdn.jsdelivr.net/npm/onnxruntime-web@${RUNTIME_VERSION}/dist/`},
    {name:'unpkg',base:`https://unpkg.com/onnxruntime-web@${RUNTIME_VERSION}/dist/`}
  ];
  const PROTOTYPE_CACHE_KEY='yizhen-mobileclip2-s0-prototypes-v2';
  const PROTOTYPES=[
    {file:'tshirt_white.webp',type:'T恤',category:'T恤',style:'休闲',season:'夏季',warmth:1},
    {file:'tshirt_black.webp',type:'T恤',category:'T恤',style:'休闲',season:'夏季',warmth:1},
    {file:'shirt_blue.webp',type:'衬衫',category:'衬衫',style:'通勤',season:'春秋',warmth:2},
    {file:'shirt_white.webp',type:'衬衫',category:'衬衫',style:'通勤',season:'春秋',warmth:2},
    {file:'blouse_cream.webp',type:'女式衬衫',category:'衬衫',style:'优雅',season:'春秋',warmth:2},
    {file:'sweater_beige.webp',type:'针织衫',category:'针织衫',style:'简约',season:'冬季',warmth:4},
    {file:'sweater_navy.webp',type:'高领毛衣',category:'针织衫',style:'简约',season:'冬季',warmth:4},
    {file:'cardigan_gray.webp',type:'针织开衫',category:'针织衫',style:'休闲',season:'春秋',warmth:3},
    {file:'hoodie_gray.webp',type:'连帽卫衣',category:'卫衣',style:'休闲',season:'春秋',warmth:3},
    {file:'hoodie_red.webp',type:'连帽卫衣',category:'卫衣',style:'休闲',season:'春秋',warmth:3},
    {file:'sweatshirt_green.webp',type:'卫衣',category:'卫衣',style:'运动',season:'春秋',warmth:3},
    {file:'tank_black.webp',type:'背心',category:'上衣',style:'休闲',season:'夏季',warmth:1},
    {file:'jacket_denim.webp',type:'牛仔夹克',category:'外套',style:'休闲',season:'春秋',warmth:3},
    {file:'jacket_bomber.webp',type:'夹克',category:'外套',style:'休闲',season:'春秋',warmth:3},
    {file:'trench_beige.webp',type:'风衣',category:'外套',style:'通勤',season:'春秋',warmth:3},
    {file:'trench_navy.webp',type:'风衣',category:'外套',style:'通勤',season:'春秋',warmth:3},
    {file:'puffer_black.webp',type:'羽绒服',category:'羽绒服',style:'休闲',season:'冬季',warmth:5},
    {file:'puffer_white.webp',type:'羽绒服',category:'羽绒服',style:'休闲',season:'冬季',warmth:5},
    {file:'dress_black.webp',type:'连衣裙',category:'连衣裙',style:'优雅',season:'春秋',warmth:3},
    {file:'dress_flower.webp',type:'印花连衣裙',category:'连衣裙',style:'甜美',season:'夏季',warmth:1},
    {file:'skirt_pleated.webp',type:'百褶裙',category:'裙子',style:'优雅',season:'春秋',warmth:2},
    {file:'skirt_denim.webp',type:'牛仔裙',category:'裙子',style:'休闲',season:'春秋',warmth:2},
    {file:'jeans_blue.webp',type:'牛仔裤',category:'裤子',style:'休闲',season:'四季',warmth:3},
    {file:'trousers_black.webp',type:'西裤',category:'裤子',style:'通勤',season:'四季',warmth:2},
    {file:'shorts_beige.webp',type:'短裤',category:'裤子',style:'休闲',season:'夏季',warmth:1},
    {file:'leggings_black.webp',type:'打底裤',category:'裤子',style:'运动',season:'四季',warmth:2},
    {file:'sneakers_white.webp',type:'运动鞋',category:'鞋',style:'运动',season:'四季',warmth:2},
    {file:'boots_black.webp',type:'短靴',category:'鞋',style:'通勤',season:'冬季',warmth:3},
    {file:'sandals_tan.webp',type:'凉鞋',category:'鞋',style:'休闲',season:'夏季',warmth:1},
    {file:'handbag_brown.webp',type:'手提包',category:'包',style:'通勤',season:'四季',warmth:2},
    {file:'scarf_plaid.webp',type:'围巾',category:'配饰',style:'复古',season:'冬季',warmth:4},
    {file:'hat_beige.webp',type:'帽子',category:'配饰',style:'休闲',season:'四季',warmth:2}
  ];

  let sessionPromise=null;
  let runtimePromise=null;
  let activeRuntime=null;
  let prototypePromise=null;
  let lastStage='idle';
  let lastError=null;

  function deviceProfile(){
    const ua=navigator.userAgent||'',platform=navigator.platform||'';
    const ios=/iPhone|iPad|iPod/i.test(ua)||(platform==='MacIntel'&&Number(navigator.maxTouchPoints)>1);
    const standalone=Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches||navigator.standalone);
    return {ios,standalone,ua,platform,maxTouchPoints:Number(navigator.maxTouchPoints)||0};
  }

  class VisionError extends Error{
    constructor(code,stage,message,{details='',remedy='',cause=null}={}){
      super(message);
      this.name='VisionError';
      this.code=code;
      this.stage=stage;
      this.details=details;
      this.remedy=remedy;
      this.cause=cause;
    }
  }

  function emit(onStatus,stage,message,detail=''){
    lastStage=stage;
    onStatus?.({stage,message,detail});
  }

  function modelHint(){return '确认 GitHub Pages 地址中的 models/mobileclip2-s0/vision_model.onnx 是实际的 MobileCLIP2-S0 二进制文件，而不是 Git LFS 指针或 HTML 页面；iPhone 分片的总大小和 SHA-256 以生成脚本写入的 manifest 为准。';}

  function raceTimeout(promise,ms,errorFactory){
    let timer;
    return Promise.race([
      promise,
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(errorFactory()),ms);})
    ]).finally(()=>clearTimeout(timer));
  }

  function readableBytes(bytes){
    if(!Number.isFinite(bytes)||bytes<=0)return '未知大小';
    return `${(bytes/1024/1024).toFixed(1)} MB`;
  }

  function responseFacts(response){
    return {
      status:response?.status??0,
      statusText:response?.statusText||'',
      type:response?.type||'unknown',
      redirected:Boolean(response?.redirected),
      url:response?.url||'',
      contentType:response?.headers?.get('content-type')||'',
      contentLength:response?.headers?.get('content-length')||'',
      contentRange:response?.headers?.get('content-range')||'',
      acceptRanges:response?.headers?.get('accept-ranges')||'',
      contentEncoding:response?.headers?.get('content-encoding')||''
    };
  }

  function formatResponseFacts(facts){
    return [`HTTP ${facts.status} ${facts.statusText}`.trim(),`type=${facts.type}`,`Content-Type=${facts.contentType||'未提供'}`,`Content-Length=${facts.contentLength||'未提供'}`,`Content-Range=${facts.contentRange||'未提供'}`,`Accept-Ranges=${facts.acceptRanges||'未提供'}`,`Content-Encoding=${facts.contentEncoding||'未提供'}`,`redirected=${facts.redirected}`,facts.url&&`最终URL=${facts.url}`].filter(Boolean).join('\n');
  }

  async function probeRuntimeAsset(base,asset,{strictMime=false}={}){
    const url=new URL(asset.name,base).href,controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),TIMEOUTS.runtimeSource);
    let response=null;
    try{
      response=await fetch(url,{method:'GET',cache:'no-store',credentials:new URL(url).origin===new URL(document.baseURI).origin?'same-origin':'omit',redirect:'follow',signal:controller.signal,headers:{Range:'bytes=0-2047'}});
      const facts=responseFacts(response),type=(facts.contentType||'').toLowerCase();
      if(!response.ok&&response.status!==206)throw new VisionError('RUNTIME_ASSET_HTTP_ERROR','runtime-assets',`${asset.name} 返回 HTTP ${response.status}。`,{details:formatResponseFacts(facts)});
      const rangeTotal=Number((facts.contentRange.match(/\/(\d+)$/)||[])[1]||0),reported=rangeTotal||Number(facts.contentLength||0);
      if(reported>0&&reported<asset.minimum)throw new VisionError('RUNTIME_ASSET_SIZE_ERROR','runtime-assets',`${asset.name} 明显过小：${readableBytes(reported)}。`,{details:formatResponseFacts(facts),remedy:`需要同一 ORT ${RUNTIME_VERSION} dist 的完整文件。`});
      if(/text\/html/i.test(type))throw new VisionError('RUNTIME_ASSET_RETURNED_HTML','runtime-assets',`${asset.name} 返回了 HTML，而不是运行库文件。`,{details:formatResponseFacts(facts)});
      if(strictMime&&asset.kind==='javascript'&&!/(javascript|ecmascript)/i.test(type))throw new VisionError('RUNTIME_ASSET_MIME_ERROR','runtime-assets',`${asset.name} 的 MIME 不是 JavaScript。`,{details:formatResponseFacts(facts),remedy:'GitHub Pages 必须以 text/javascript 或 application/javascript 提供 .mjs。'});
      if(strictMime&&asset.kind==='wasm'&&!/application\/wasm/i.test(type))throw new VisionError('RUNTIME_ASSET_MIME_ERROR','runtime-assets',`${asset.name} 的 MIME 不是 application/wasm。`,{details:formatResponseFacts(facts)});
      const reader=response.body?.getReader?.();let first=new Uint8Array();
      if(reader){const item=await reader.read();first=item.value||first;await reader.cancel().catch(()=>{});}else{first=new Uint8Array(await response.arrayBuffer());}
      if(asset.kind==='wasm'&&(first.length<4||first[0]!==0||first[1]!==97||first[2]!==115||first[3]!==109))throw new VisionError('RUNTIME_ASSET_CONTENT_ERROR','runtime-assets',`${asset.name} 没有 WASM 魔数。`,{details:formatResponseFacts(facts)});
      const text=asset.kind==='javascript'?new TextDecoder().decode(first):'';
      if(asset.kind==='javascript'&&/^\s*</.test(text))throw new VisionError('RUNTIME_ASSET_CONTENT_ERROR','runtime-assets',`${asset.name} 内容看起来是 HTML。`,{details:formatResponseFacts(facts)});
      return {ok:true,name:asset.name,url,facts};
    }catch(error){
      if(error instanceof VisionError)throw error;
      const facts=response?formatResponseFacts(responseFacts(response)):'未收到 HTTP Response';
      throw new VisionError('RUNTIME_ASSET_FETCH_FAILED','runtime-assets',`${asset.name} 无法读取。`,{details:`${facts}\n原始异常：${String(error?.stack||error)}`,remedy:'确保 ort.min.js、ort-wasm-simd-threaded.mjs、ort-wasm-simd-threaded.wasm 三项同源且均为1.20.1。',cause:error});
    }finally{clearTimeout(timer);}
  }

  async function checkRuntimeAssets(base=new URL('./vendor/onnxruntime/',document.baseURI).href,{strictMime=true}={}){
    const assets=[];
    try{
      for(const asset of RUNTIME_ASSETS)assets.push(await probeRuntimeAsset(base,asset,{strictMime}));
      const manifestUrl=new URL('ort-runtime-manifest.json',base).href,manifestResponse=await fetch(manifestUrl,{cache:'no-store',credentials:'same-origin'});
      if(!manifestResponse.ok)throw new VisionError('RUNTIME_MANIFEST_MISSING','runtime-assets',`ORT 匹配清单返回 HTTP ${manifestResponse.status}。`,{details:formatResponseFacts(responseFacts(manifestResponse)),remedy:'重新运行下载ORT运行库.ps1，并把 ort-runtime-manifest.json 一起上传。'});
      const manifestType=manifestResponse.headers.get('content-type')||'';
      if(/text\/html/i.test(manifestType))throw new VisionError('RUNTIME_MANIFEST_INVALID','runtime-assets','ORT 匹配清单返回了 HTML。',{details:formatResponseFacts(responseFacts(manifestResponse))});
      const manifest=await manifestResponse.json();
      const names=Array.isArray(manifest.files)?manifest.files.map(item=>item.name):[];
      if(manifest.package!=='onnxruntime-web'||manifest.version!==RUNTIME_VERSION||!RUNTIME_ASSETS.every(asset=>names.includes(asset.name)))throw new VisionError('RUNTIME_MANIFEST_MISMATCH','runtime-assets','ORT 三项资源清单版本或文件集合不匹配。',{details:JSON.stringify(manifest,null,2),remedy:`三项文件必须来自同一 onnxruntime-web ${RUNTIME_VERSION} dist。`});
      return {ok:true,version:RUNTIME_VERSION,base,assets,manifest,message:`ORT ${RUNTIME_VERSION} 三项同源资源可访问且清单匹配`};
    }catch(error){
      const normalized=normalizeError(error,'runtime-assets');
      return {ok:false,version:RUNTIME_VERSION,base,assets,error:normalized,message:normalized.message,diagnostic:describeError(normalized)};
    }
  }

  function prefixText(buffer){
    try{return new TextDecoder('utf-8',{fatal:false}).decode(new Uint8Array(buffer,0,Math.min(buffer.byteLength,512)));}
    catch{return '';}
  }

  function validateModelBuffer(buffer,contentType=''){
    const size=buffer.byteLength;
    const prefix=prefixText(buffer).trim();
    if(prefix.startsWith('version https://git-lfs.github.com/spec/v1')){
      throw new VisionError('MODEL_LFS_POINTER','model-validate','服务器返回的是 Git LFS 指针，不是真实 ONNX 模型。',{details:`收到 ${size} 字节；${prefix.slice(0,180)}`,remedy:'GitHub Pages 不能把 LFS 指针当作模型运行。请确保 Pages 发布目录内是实际的 vision_model.onnx。'});
    }
    if(/^<!doctype html|^<html|<title>.*(?:404|not found)/i.test(prefix)||/text\/html/i.test(contentType)){
      throw new VisionError('MODEL_RETURNED_HTML','model-validate','模型地址返回了 HTML 页面。',{details:`Content-Type: ${contentType||'未提供'}；开头：${prefix.slice(0,140)}`,remedy:'直接在浏览器打开模型 URL，确认不是 404、登录页或 GitHub 错误页。'});
    }
    if(size<MODEL_MIN_BYTES){
      throw new VisionError('MODEL_TOO_SMALL','model-validate','模型文件大小不正确。',{details:`实际 ${readableBytes(size)}，有效模型应至少为 ${readableBytes(MODEL_MIN_BYTES)}；Content-Type: ${contentType||'未提供'}`,remedy:modelHint()});
    }
    if(size>MODEL_MAX_BYTES){
      throw new VisionError('MODEL_TOO_LARGE','model-validate','模型文件大小异常。',{details:`实际 ${readableBytes(size)}`,remedy:'请确认使用的是 MobileCLIP2-S0 的 vision_model.onnx，而不是 text_model.onnx。'});
    }
  }

  async function checkModel(){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort('model-check-timeout'),TIMEOUTS.modelCheck);
    try{
      let res=await fetch(MODEL_URL,{method:'HEAD',cache:'no-store',credentials:'same-origin',signal:controller.signal});
      if(!res.ok)throw new VisionError('MODEL_HTTP_ERROR','model-check',`模型地址返回 HTTP ${res.status}。`,{details:MODEL_URL,remedy:modelHint()});
      let bytes=Number(res.headers.get('content-length')||0);
      const type=res.headers.get('content-type')||'';
      if(bytes>0&&bytes<MODEL_MIN_BYTES){
        throw new VisionError('MODEL_TOO_SMALL','model-check','模型地址存在，但文件明显过小。',{details:`HEAD: ${readableBytes(bytes)}；Content-Type: ${type||'未提供'}`,remedy:modelHint()});
      }
      return {ok:true,status:res.status,bytes,url:MODEL_URL,contentType:type,message:bytes?`模型可访问（${readableBytes(bytes)}）`:'模型地址可访问；服务器未返回文件大小'};
    }catch(error){
      const err=normalizeError(error,'model-check');
      return {ok:false,status:error?.status||0,url:MODEL_URL,message:err.message,error:err,diagnostic:describeError(err)};
    }finally{clearTimeout(timer);controller.abort();}
  }

  function loadRuntimeScript(source){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const url=`${source.base}${RUNTIME_JS_FILE}`;
      let settled=false;
      const done=(error)=>{
        if(settled)return;
        settled=true;
        clearTimeout(timer);
        script.onload=null;
        script.onerror=null;
        if(error){script.remove();reject(error);}else resolve();
      };
      const timer=setTimeout(()=>done(new VisionError('RUNTIME_SCRIPT_TIMEOUT','runtime-script',`ONNX Runtime 脚本 ${source.name} 15 秒内未响应。`,{details:url,remedy:'检查当前网络是否能访问该 CDN；应用会自动尝试下一个来源。'})),TIMEOUTS.runtimeSource);
      script.async=true;
      script.crossOrigin='anonymous';
      script.src=url;
      script.onload=()=>{
        if(!window.ort){done(new VisionError('RUNTIME_GLOBAL_MISSING','runtime-script',`${source.name} 脚本已加载，但没有提供 window.ort。`,{details:url}));return;}
        const loaded=String(window.ort?.env?.versions?.web||window.ort?.version||'');
        if(loaded&&!loaded.startsWith(RUNTIME_VERSION)){
          const error=new VisionError('RUNTIME_VERSION_MISMATCH','runtime-script',`ORT JS 版本与配置不一致：需要 ${RUNTIME_VERSION}，实际 ${loaded}。`,{details:`JS：${url}\nMJS：${source.base}${RUNTIME_MJS_FILE}\nWASM：${source.base}${RUNTIME_WASM_FILE}`,remedy:'必须让 ort.min.js、ort-wasm-simd-threaded.mjs 与 wasm 来自同一个 1.20.1 dist 目录。'});
          try{delete window.ort;}catch{window.ort=undefined;}
          done(error);return;
        }
        done();
      };
      script.onerror=()=>done(new VisionError('RUNTIME_SCRIPT_FAILED','runtime-script',`无法加载 ONNX Runtime（${source.name}）。`,{details:url,remedy:'应用会自动尝试下一个来源。'}));
      document.head.appendChild(script);
    });
  }

  async function ensureRuntime(onStatus){
    if(window.ort){
      if(!activeRuntime)activeRuntime={name:'已缓存运行时',base:RUNTIME_SOURCES[1].base};
      return {ort:window.ort,source:activeRuntime};
    }
    if(runtimePromise)return runtimePromise;
    runtimePromise=(async()=>{
      const failures=[];
      for(const source of RUNTIME_SOURCES){
        emit(onStatus,'runtime-script','正在加载识图运行时…',`尝试 ${source.name}`);
        try{
          if(source.local){
            emit(onStatus,'runtime-assets','正在检查同源 ORT 三项资源…',`${RUNTIME_JS_FILE} / ${RUNTIME_MJS_FILE} / ${RUNTIME_WASM_FILE}`);
            const triplet=await checkRuntimeAssets(source.base,{strictMime:true});
            if(!triplet.ok)throw triplet.error;
          }
          await loadRuntimeScript(source);
          activeRuntime=source;
          return {ort:window.ort,source};
        }catch(error){failures.push(describeError(error));}
      }
      throw new VisionError('RUNTIME_ALL_SOURCES_FAILED','runtime-script','ONNX Runtime 的同源及外部来源均加载失败。',{details:failures.join('\n---\n'),remedy:'优先上传 vendor/onnxruntime 中与 ORT 1.20.1 匹配的 JS/MJS/WASM 三项资源；否则检查外部网络。'});
    })().catch(error=>{runtimePromise=null;throw error;});
    return runtimePromise;
  }

  async function fetchWithProgress(url,onProgress,onStatus){
    const controller=new AbortController();
    let abortCode='MODEL_TOTAL_TIMEOUT';
    let abortMessage='电脑端模型下载超过 600 秒。';
    let stallTimer;
    const totalTimer=setTimeout(()=>{abortCode='MODEL_TOTAL_TIMEOUT';abortMessage='电脑端模型下载超过 600 秒。';controller.abort();},TIMEOUTS.modelTotal);
    const responseTimer=setTimeout(()=>{abortCode='MODEL_RESPONSE_TIMEOUT';abortMessage='模型服务器 25 秒内没有返回响应头。';controller.abort();},TIMEOUTS.modelResponse);
    const resetStall=()=>{
      clearTimeout(stallTimer);
      stallTimer=setTimeout(()=>{abortCode='MODEL_DOWNLOAD_STALLED';abortMessage='模型下载连续 30 秒没有收到新数据。';controller.abort();},TIMEOUTS.modelStall);
    };
    try{
      emit(onStatus,'model-fetch','正在从本站加载模型…',MODEL_URL);
      // Desktop remains on the verified r9 monolithic buffered path. Use the
      // normal HTTP cache so an unchanged model URL can reuse Chrome's cached
      // response across r10 shell updates; iPhone never enters this function.
      const res=await fetch(url,{cache:'default',credentials:'same-origin',signal:controller.signal,headers:{Accept:'application/octet-stream'}});
      clearTimeout(responseTimer);
      if(!res.ok){
        const err=new VisionError('MODEL_HTTP_ERROR','model-fetch',`模型请求失败：HTTP ${res.status} ${res.statusText||''}`.trim(),{details:MODEL_URL,remedy:modelHint()});
        err.status=res.status;
        throw err;
      }
      const type=res.headers.get('content-type')||'';
      const total=Number(res.headers.get('content-length')||0);
      if(total>0&&total<MODEL_MIN_BYTES){
        const short=await res.arrayBuffer();
        validateModelBuffer(short,type);
      }
      if(!res.body||!res.body.getReader){
        const buffer=await raceTimeout(res.arrayBuffer(),TIMEOUTS.modelTotal,()=>new VisionError('MODEL_TOTAL_TIMEOUT','model-fetch','电脑端读取模型文件超过 600 秒。',{details:MODEL_URL,remedy:'检查 GitHub Pages 模型 URL 的下载速度后重试。'}));
        onProgress?.(buffer.byteLength,total||buffer.byteLength);
        validateModelBuffer(buffer,type);
        return buffer;
      }
      const reader=res.body.getReader();
      const chunks=[];
      let received=0;
      resetStall();
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        if(value?.byteLength){
          chunks.push(value);
          received+=value.byteLength;
          onProgress?.(received,total);
          resetStall();
        }
      }
      clearTimeout(stallTimer);
      const all=new Uint8Array(received);
      let offset=0;
      for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.byteLength;}
      validateModelBuffer(all.buffer,type);
      return all.buffer;
    }catch(error){
      if(error?.name==='AbortError'){
        throw new VisionError(abortCode,'model-fetch',abortMessage,{details:MODEL_URL,remedy:'先在浏览器直接打开模型 URL，确认能够完整下载实际 vision_model.onnx；然后回到应用重试。',cause:error});
      }
      throw normalizeError(error,'model-fetch');
    }finally{
      clearTimeout(totalTimer);
      clearTimeout(responseTimer);
      clearTimeout(stallTimer);
    }
  }

  function configureRuntime(runtime){
    const {ort,source}=runtime;
    ort.env.wasm.numThreads=1;
    // ORT 1.20.1 publishes ort-wasm-simd-threaded.wasm only. env.simd=false
    // does not select a non-SIMD runtime and is invalid without a matching
    // non-SIMD binary. Keep SIMD detection/build aligned; numThreads=1 still
    // disables worker threads and SharedArrayBuffer requirements.
    ort.env.wasm.simd=true;
    ort.env.wasm.proxy=false;
    // Restore the r5 prefix form. ORT 1.20.1 had compatibility problems with
    // partial object overrides and could report "no available backend".
    ort.env.wasm.wasmPaths=source.base;
    return {ort,source};
  }

  function iosSessionOptions(){
    return {
      executionProviders:['wasm'],
      executionMode:'sequential',
      graphOptimizationLevel:'basic',
      enableCpuMemArena:false,
      enableMemPattern:false
    };
  }

  function validateSessionMetadata(session){
    if(!session?.inputNames?.length||!session?.outputNames?.length){
      throw new VisionError('SESSION_METADATA_INVALID','session-create','模型已打开，但没有可用的输入或输出。',{details:`inputs=${JSON.stringify(session?.inputNames)} outputs=${JSON.stringify(session?.outputNames)}`,remedy:'请确认模型 SHA-256 与说明中的值一致。'});
    }
    return session;
  }

  async function createSession(buffer,runtime,onStatus){
    const {ort,source}=configureRuntime(runtime);
    emit(onStatus,'session-create','正在初始化本地推理引擎…',`WASM 来源：${source.name}`);
    try{
      const session=await raceTimeout(
        ort.InferenceSession.create(buffer,{executionProviders:['wasm'],graphOptimizationLevel:'all'}),
        TIMEOUTS.session,
        ()=>new VisionError('SESSION_INIT_TIMEOUT','session-create','ONNX 模型初始化超过 90 秒。',{details:`运行时：${source.name}；WASM：${source.base}`,remedy:'通常表示 WASM 文件被拦截、设备内存不足或模型不兼容。请复制下方诊断信息。'})
      );
      return validateSessionMetadata(session);
    }catch(error){
      if(error instanceof VisionError)throw error;
      throw new VisionError('SESSION_INIT_FAILED','session-create','ONNX Runtime 无法初始化该模型。',{details:String(error?.stack||error),remedy:'检查模型是否完整、WASM 来源是否可访问，以及 Safari 是否有足够可用内存。',cause:error});
    }
  }

  async function sha256Hex(buffer){
    const subtle=window.crypto?.subtle;
    if(!subtle)return '';
    const digest=await subtle.digest('SHA-256',buffer);
    return Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('');
  }

  const SHA256_K=new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]);
  function createIncrementalSha256(){
    const state=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
    const tail=new Uint8Array(64);let tailLength=0,totalBytes=0,finished=false;
    const rotate=(value,bits)=>(value>>>bits)|(value<<(32-bits));
    const process=(bytes,offset)=>{
      const w=new Uint32Array(64);
      for(let i=0;i<16;i++){const p=offset+i*4;w[i]=((bytes[p]<<24)|(bytes[p+1]<<16)|(bytes[p+2]<<8)|bytes[p+3])>>>0;}
      for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2],s0=rotate(a,7)^rotate(a,18)^(a>>>3),s1=rotate(b,17)^rotate(b,19)^(b>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;}
      let a=state[0],b=state[1],c=state[2],d=state[3],e=state[4],f=state[5],g=state[6],h=state[7];
      for(let i=0;i<64;i++){
        const s1=rotate(e,6)^rotate(e,11)^rotate(e,25),choice=(e&f)^(~e&g),t1=(h+s1+choice+SHA256_K[i]+w[i])>>>0;
        const s0=rotate(a,2)^rotate(a,13)^rotate(a,22),majority=(a&b)^(a&c)^(b&c),t2=(s0+majority)>>>0;
        h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
      }
      state[0]=(state[0]+a)>>>0;state[1]=(state[1]+b)>>>0;state[2]=(state[2]+c)>>>0;state[3]=(state[3]+d)>>>0;
      state[4]=(state[4]+e)>>>0;state[5]=(state[5]+f)>>>0;state[6]=(state[6]+g)>>>0;state[7]=(state[7]+h)>>>0;
    };
    return {
      update(input){
        if(finished)throw new Error('SHA-256 accumulator is already finalized');
        const bytes=input instanceof Uint8Array?input:new Uint8Array(input);totalBytes+=bytes.byteLength;let offset=0;
        if(tailLength){const count=Math.min(64-tailLength,bytes.byteLength);tail.set(bytes.subarray(0,count),tailLength);tailLength+=count;offset+=count;if(tailLength===64){process(tail,0);tailLength=0;}}
        while(offset+64<=bytes.byteLength){process(bytes,offset);offset+=64;}
        if(offset<bytes.byteLength){tail.set(bytes.subarray(offset),0);tailLength=bytes.byteLength-offset;}
      },
      digestHex(){
        if(finished)throw new Error('SHA-256 accumulator is already finalized');finished=true;
        tail[tailLength++]=0x80;
        if(tailLength>56){tail.fill(0,tailLength);process(tail,0);tail.fill(0);tailLength=0;}else tail.fill(0,tailLength);
        const high=Math.floor(totalBytes/0x20000000),low=(totalBytes*8)>>>0;
        tail[56]=(high>>>24)&255;tail[57]=(high>>>16)&255;tail[58]=(high>>>8)&255;tail[59]=high&255;
        tail[60]=(low>>>24)&255;tail[61]=(low>>>16)&255;tail[62]=(low>>>8)&255;tail[63]=low&255;process(tail,0);
        return Array.from(state,value=>value.toString(16).padStart(8,'0')).join('');
      }
    };
  }

  function validateShardManifest(manifest){
    const invalid=(message,details='')=>{throw new VisionError('MODEL_SHARD_MANIFEST_INVALID','ios-shard-manifest',message,{details:details||JSON.stringify(manifest,null,2),remedy:'在仓库根目录重新运行 prepare-iphone-model-shards.ps1，并完整上传 manifest 和 vision_model.parts 目录。'});};
    if(!manifest||typeof manifest!=='object'||Array.isArray(manifest))invalid('iPhone 模型分片清单不是 JSON 对象。');
    if(manifest.format!==IOS_SHARD_FORMAT||Number(manifest.version)!==2)invalid('iPhone 模型分片清单格式或版本不受支持。',`需要 format=${IOS_SHARD_FORMAT}, version=2；实际 format=${manifest.format||'未提供'}, version=${manifest.version??'未提供'}。\n旧 .bin 分片会被 GitHub Pages gzip，必须重新运行生成脚本生成 .bmp 传输容器。`);
    if(manifest.transport!==IOS_SHARD_TRANSPORT)invalid('iPhone 模型分片传输格式不受支持。',`需要 transport=${IOS_SHARD_TRANSPORT}；实际 ${manifest.transport||'未提供'}。`);
    if(manifest.model!=='vision_model.onnx')invalid('分片清单指向了错误的模型文件。');
    const totalBytes=Number(manifest.totalBytes),modelSha256=String(manifest.sha256||'').toLowerCase(),partSize=Number(manifest.partSize);
    if(!Number.isSafeInteger(totalBytes)||totalBytes<MODEL_MIN_BYTES||totalBytes>MODEL_MAX_BYTES)invalid(`分片清单模型大小无效：${totalBytes||'未提供'}。`,`允许范围 ${MODEL_MIN_BYTES}–${MODEL_MAX_BYTES} 字节；manifest=${totalBytes||'未提供'}。`);
    if(!/^[0-9a-f]{64}$/.test(modelSha256))invalid('分片清单缺少有效的整文件 SHA-256。',`manifest sha256=${modelSha256||'未提供'}`);
    if(!Number.isSafeInteger(partSize)||partSize<256*1024||partSize>IOS_SHARD_MAX_PART_BYTES)invalid('分片大小不在 iPhone 低内存加载允许范围内。',`partSize=${partSize||'未提供'}；最大 ${IOS_SHARD_MAX_PART_BYTES}`);
    if(!Array.isArray(manifest.parts)||!manifest.parts.length||manifest.parts.length>256)invalid('分片清单没有有效的 parts 数组。');
    const expectedCount=Math.ceil(totalBytes/partSize);
    if(manifest.parts.length!==expectedCount)invalid('分片数量与模型总大小不一致。',`预期 ${expectedCount} 片；实际 ${manifest.parts.length} 片。`);
    let sum=0;
    const parts=manifest.parts.map((part,index)=>{
      const file=String(part?.file||''),bytes=Number(part?.bytes),transportBytes=Number(part?.transportBytes),sha256=String(part?.sha256||'').toLowerCase();
      const expectedFile=`vision_model.parts/part-${String(index).padStart(3,'0')}.bmp`;
      const expectedBytes=index===expectedCount-1?totalBytes-partSize*index:partSize;
      if(file!==expectedFile)invalid(`分片 ${index+1} 路径或顺序无效。`,`预期 ${expectedFile}\n实际 ${file||'未提供'}`);
      if(!Number.isSafeInteger(bytes)||bytes!==expectedBytes||bytes<=0||bytes>IOS_SHARD_MAX_PART_BYTES)invalid(`分片 ${index+1} 的字节数无效。`,`预期 ${expectedBytes}；实际 ${bytes||'未提供'}`);
      if(!Number.isSafeInteger(transportBytes)||transportBytes<bytes+54||transportBytes>bytes+54+3071)invalid(`分片 ${index+1} 的 BMP 传输字节数无效。`,`原始模型字节=${bytes}；transportBytes=${transportBytes||'未提供'}。`);
      if(!/^[0-9a-f]{64}$/.test(sha256))invalid(`分片 ${index+1} 缺少有效 SHA-256。`,`file=${file}\nsha256=${sha256||'未提供'}`);
      const url=new URL(file,MODEL_SHARD_MANIFEST_URL);
      const allowedBase=new URL('./models/mobileclip2-s0/vision_model.parts/',document.baseURI);
      if(url.origin!==allowedBase.origin||!url.pathname.startsWith(allowedBase.pathname)||url.search||url.hash)invalid(`分片 ${index+1} URL 越出允许目录。`,url.href);
      sum+=bytes;
      return {index,file,url:url.href,bytes,transportBytes,sha256};
    });
    if(sum!==totalBytes)invalid('所有分片字节数之和与模型总大小不一致。',`parts=${sum}；model=${totalBytes}`);
    return {format:manifest.format,version:2,transport:manifest.transport,model:manifest.model,totalBytes,sha256:modelSha256,partSize,parts};
  }

  async function loadIOSShardManifest(onStatus,{allowMissing=false}={}){
    emit(onStatus,'ios-shard-manifest','iPhone 正在读取低内存模型分片清单…','清单和分片直接走同源网络，不经过 Service Worker 或 Cache Storage');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort('ios-shard-manifest-timeout'),TIMEOUTS.iosShardManifest);
    let response=null,facts=null;
    try{
      response=await fetch(MODEL_SHARD_MANIFEST_URL,{method:'GET',cache:'no-store',credentials:'same-origin',redirect:'follow',signal:controller.signal,headers:{Accept:'application/json'}});
      facts=responseFacts(response);
      if(response.status===404&&allowMissing)return {available:false,facts,diagnostic:formatResponseFacts(facts)};
      if(!response.ok)throw new VisionError('MODEL_SHARD_MANIFEST_FAILED','ios-shard-manifest',`iPhone 模型分片清单返回 HTTP ${response.status}。`,{details:formatResponseFacts(facts),remedy:'确认 vision_model.parts.json 已部署到 models/mobileclip2-s0/。'});
      const contentType=facts.contentType.toLowerCase();
      if(/text\/html/.test(contentType))throw new VisionError('MODEL_SHARD_MANIFEST_INVALID','ios-shard-manifest','iPhone 模型分片清单返回了 HTML。',{details:formatResponseFacts(facts),remedy:'确认 manifest URL 没有返回 GitHub Pages 404 页面。'});
      let manifest;
      try{manifest=JSON.parse(await response.text());}
      catch(error){throw new VisionError('MODEL_SHARD_MANIFEST_INVALID','ios-shard-manifest','iPhone 模型分片清单不是有效 JSON。',{details:`${formatResponseFacts(facts)}\n原始异常：${String(error?.stack||error)}`,remedy:'重新运行 prepare-iphone-model-shards.ps1。',cause:error});}
      return {available:true,facts,manifest:validateShardManifest(manifest)};
    }catch(error){
      if(error instanceof VisionError)throw error;
      const raw=String(error?.stack||error),httpFacts=facts?formatResponseFacts(facts):'未收到 HTTP Response';
      if(error?.name==='AbortError')throw new VisionError('MODEL_SHARD_MANIFEST_FAILED','ios-shard-manifest','iPhone 模型分片清单读取超过30秒。',{details:`${httpFacts}\n原始异常：${raw}`,remedy:'检查 vision_model.parts.json 的 Pages URL 和网络。',cause:error});
      throw new VisionError('MODEL_SHARD_MANIFEST_FAILED','ios-shard-manifest','iPhone 模型分片清单读取失败。',{details:`${httpFacts}\n原始异常：${raw}`,remedy:'检查 manifest URL、Service Worker 绕过和网络。',cause:error});
    }finally{clearTimeout(timer);}
  }

  async function checkIOSShards(){
    try{
      const result=await loadIOSShardManifest(null,{allowMissing:true});
      if(!result.available)throw new VisionError('MODEL_SHARD_MANIFEST_MISSING','ios-shard-manifest','iPhone 模型分片清单尚未部署。',{details:result.diagnostic,remedy:'运行 prepare-iphone-model-shards.ps1 后上传 vision_model.parts.json 和 vision_model.parts/。'});
      const first=result.manifest.parts[0],response=await fetch(first.url,{method:'HEAD',cache:'no-store',credentials:'same-origin',redirect:'follow'}),facts=responseFacts(response),contentLength=Number(facts.contentLength||0);
      if(!response.ok)throw new VisionError('MODEL_SHARD_TRANSPORT_HEADERS_INVALID','ios-shard-manifest',`首个BMP分片HEAD返回 HTTP ${response.status}。`,{details:formatResponseFacts(facts)});
      if(!/image\/(?:x-ms-)?bmp/i.test(facts.contentType))throw new VisionError('MODEL_SHARD_TRANSPORT_HEADERS_INVALID','ios-shard-manifest','首个分片没有以 image/bmp 提供。',{details:formatResponseFacts(facts),remedy:'必须上传新生成的 part-*.bmp；不要继续部署旧 .bin。'});
      if(facts.contentEncoding&&!/^identity$/i.test(facts.contentEncoding))throw new VisionError('MODEL_SHARD_TRANSPORT_HEADERS_INVALID','ios-shard-manifest','首个BMP分片仍被HTTP压缩。',{details:formatResponseFacts(facts),remedy:'正常BMP响应不应包含 Content-Encoding:gzip；确认URL以 .bmp 结尾并已部署新manifest。'});
      if(contentLength&&contentLength!==first.transportBytes)throw new VisionError('MODEL_SHARD_TRANSPORT_HEADERS_INVALID','ios-shard-manifest','首个BMP分片的Content-Length与manifest不一致。',{details:`manifest transportBytes=${first.transportBytes}\n${formatResponseFacts(facts)}`});
      return {ok:true,url:MODEL_SHARD_MANIFEST_URL,totalBytes:result.manifest.totalBytes,partCount:result.manifest.parts.length,partSize:result.manifest.partSize,transport:result.manifest.transport,firstPartFacts:facts,message:`iPhone BMP分片正常（${result.manifest.parts.length} 片，共 ${readableBytes(result.manifest.totalBytes)}；image/bmp；无gzip）`};
    }catch(error){const normalized=normalizeError(error,'ios-shard-manifest');return {ok:false,url:MODEL_SHARD_MANIFEST_URL,error:normalized,message:normalized.message,diagnostic:describeError(normalized)};}
  }

  function decodeBmpTransport(buffer,part){
    const invalid=(message,details='')=>{throw new VisionError('MODEL_SHARD_TRANSPORT_INVALID','ios-shard-decode',message,{details:`文件：${part.file}\n${details}`,remedy:'重新运行 prepare-iphone-model-shards.ps1 生成标准未压缩 BMP 传输容器，并完整上传 .bmp 分片。'});};
    if(!(buffer instanceof ArrayBuffer))invalid('BMP 分片没有返回 ArrayBuffer。',`类型=${Object.prototype.toString.call(buffer)}`);
    if(buffer.byteLength!==part.transportBytes)invalid('BMP 分片传输大小与 manifest 不匹配。',`manifest transportBytes=${part.transportBytes}\n实际=${buffer.byteLength}`);
    if(buffer.byteLength<54)invalid('BMP 分片小于最小文件头。',`实际=${buffer.byteLength}`);
    const view=new DataView(buffer);
    if(view.getUint8(0)!==0x42||view.getUint8(1)!==0x4d)invalid('分片不是 BM 开头的 BMP 文件。');
    const fileSize=view.getUint32(2,true),pixelOffset=view.getUint32(10,true),dibSize=view.getUint32(14,true),width=view.getInt32(18,true),height=view.getInt32(22,true),planes=view.getUint16(26,true),bits=view.getUint16(28,true),compression=view.getUint32(30,true),imageBytes=view.getUint32(34,true);
    if(fileSize!==buffer.byteLength)invalid('BMP 文件头的文件大小不正确。',`header=${fileSize}\n实际=${buffer.byteLength}`);
    if(dibSize!==40||pixelOffset!==54||width!==1024||height<=0||planes!==1||bits!==24||compression!==0)invalid('BMP 传输容器参数无效。',`dib=${dibSize}, offset=${pixelOffset}, width=${width}, height=${height}, planes=${planes}, bits=${bits}, compression=${compression}`);
    const rowBytes=width*3,rowStride=(rowBytes+3)&~3,pixelBytes=rowStride*height;
    if(imageBytes!==pixelBytes||pixelOffset+pixelBytes!==buffer.byteLength)invalid('BMP 像素区大小不正确。',`header imageBytes=${imageBytes}, computed=${pixelBytes}, file=${buffer.byteLength}`);
    if(part.bytes>pixelBytes)invalid('BMP 像素区不足以容纳模型分片。',`模型字节=${part.bytes}, 像素区=${pixelBytes}`);
    return new Uint8Array(buffer,pixelOffset,part.bytes);
  }

  async function fetchIOSShard(part,onStatus,totalParts){
    emit(onStatus,'ios-shard-fetch','iPhone 正在读取未压缩图片容器分片…',`${part.index+1} / ${totalParts} · 模型字节 ${readableBytes(part.bytes)} · .bmp/image-bmp 避免 GitHub Pages gzip`);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort('ios-shard-part-timeout'),TIMEOUTS.iosShardPart);
    let response=null,facts=null,buffer=null;
    try{
      response=await fetch(part.url,{method:'GET',cache:'no-store',credentials:'same-origin',redirect:'follow',signal:controller.signal,headers:{Accept:'image/bmp,image/*;q=0.9,application/octet-stream;q=0.5'}});
      facts=responseFacts(response);
      if(!response.ok)throw new VisionError('MODEL_SHARD_FETCH_FAILED','ios-shard-fetch',`模型分片 ${part.index+1}/${totalParts} 返回 HTTP ${response.status}。`,{details:`文件：${part.file}\n${formatResponseFacts(facts)}`,remedy:'确认所有 part-xxx.bin 已完整上传，且 URL 没有返回 HTML。'});
      if(/text\/html/i.test(facts.contentType))throw new VisionError('MODEL_SHARD_FETCH_FAILED','ios-shard-fetch',`模型分片 ${part.index+1}/${totalParts} 返回了 HTML。`,{details:`文件：${part.file}\n${formatResponseFacts(facts)}`,remedy:'检查 GitHub Pages 路径和文件名大小写。'});
      buffer=await response.arrayBuffer();
      if(buffer.byteLength!==part.transportBytes)throw new VisionError('MODEL_SHARD_SIZE_MISMATCH','ios-shard-fetch',`BMP 传输分片 ${part.index+1}/${totalParts} 大小不匹配。`,{details:`文件：${part.file}\nmanifest transportBytes：${part.transportBytes}\n实际响应正文：${buffer.byteLength}\n原始模型分片字节：${part.bytes}\n${formatResponseFacts(facts)}`,remedy:'重新生成并上传全部 .bmp 分片，不要混用旧清单、旧 .bin 与新 .bmp。'});
      const bytes=decodeBmpTransport(buffer,part);
      const actualHash=await sha256Hex(bytes);
      if(actualHash&&actualHash!==part.sha256)throw new VisionError('MODEL_SHARD_HASH_MISMATCH','ios-shard-fetch',`模型分片 ${part.index+1}/${totalParts} SHA-256 不匹配。`,{details:`文件：${part.file}\n预期：${part.sha256}\n实际：${actualHash}\n${formatResponseFacts(facts)}`,remedy:'该分片可能上传不完整或与清单版本不同；重新生成并上传整个 vision_model.parts 目录。'});
      return {bytes,facts,hashVerified:Boolean(actualHash)};
    }catch(error){
      if(error instanceof VisionError)throw error;
      const raw=String(error?.stack||error),httpFacts=facts?formatResponseFacts(facts):'未收到 HTTP Response';
      if(error?.name==='AbortError')throw new VisionError('MODEL_SHARD_FETCH_FAILED','ios-shard-fetch',`模型分片 ${part.index+1}/${totalParts} 读取超过90秒。`,{details:`文件：${part.file}\n${httpFacts}\n原始异常：${raw}`,remedy:'检查该 .bin URL、网络和 GitHub Pages 响应。',cause:error});
      throw new VisionError('MODEL_SHARD_FETCH_FAILED','ios-shard-fetch',`模型分片 ${part.index+1}/${totalParts} 读取失败。`,{details:`文件：${part.file}\n传输格式：${IOS_SHARD_TRANSPORT}\n${httpFacts}\n原始异常：${raw}`,remedy:'确认部署的是新生成的 .bmp 分片；正常应为 image/bmp 且 Content-Encoding 不应为 gzip。根据 HTTP status、MIME、Content-Length、Content-Encoding 和原始异常检查。',cause:error});
    }finally{clearTimeout(timer);}
  }

  async function tryCreateIOSShardSession(runtime,onStatus){
    const loaded=await loadIOSShardManifest(onStatus,{allowMissing:true});
    if(!loaded.available)return {session:null,missingDiagnostic:loaded.diagnostic};
    const manifest=loaded.manifest,{ort,source}=configureRuntime(runtime);
    let assembled=null,offset=0,verifiedParts=0,assembledHash='';
    try{
      emit(onStatus,'ios-shard-assemble','iPhone 正在准备模型分片缓冲区…',`最终缓冲区 ${readableBytes(manifest.totalBytes)}；峰值约为最终缓冲区加一片 ${readableBytes(manifest.partSize)}`);
      assembled=new Uint8Array(manifest.totalBytes);
      const wholeFileHasher=createIncrementalSha256();
      for(const part of manifest.parts){
        let fetched=await fetchIOSShard(part,onStatus,manifest.parts.length);
        const partBytes=fetched.bytes;
        wholeFileHasher.update(partBytes);
        assembled.set(partBytes,offset);
        offset+=partBytes.byteLength;
        if(fetched.hashVerified)verifiedParts++;
        fetched=null;
      }
      if(offset!==manifest.totalBytes)throw new VisionError('MODEL_SHARD_ASSEMBLY_FAILED','ios-shard-assemble','模型分片组装后的总字节数不正确。',{details:`预期 ${manifest.totalBytes}；实际 ${offset}`});
      assembledHash=wholeFileHasher.digestHex();
      if(assembledHash!==manifest.sha256)throw new VisionError('MODEL_SHARD_HASH_MISMATCH','ios-shard-assemble','组装后的模型 SHA-256 与 manifest 不匹配。',{details:`manifest：${manifest.sha256}\n组装结果：${assembledHash}\n总字节数：${offset}`,remedy:'模型分片与 manifest 不是同一次生成的结果；重新运行生成脚本并完整上传 manifest 和全部分片。'});
      if(assembled[0]!==0x08)throw new VisionError('MODEL_SHARD_ASSEMBLY_FAILED','ios-shard-assemble','组装后的文件没有预期的 ONNX ModelProto 开头。',{details:`首字节 0x${Number(assembled[0]||0).toString(16).padStart(2,'0')}`,remedy:'重新生成并完整上传分片；不要修改 .bin 内容。'});
      validateModelBuffer(assembled.buffer,'application/octet-stream');
    }catch(error){
      assembled=null;
      if(error instanceof VisionError)throw error;
      throw new VisionError('MODEL_SHARD_ASSEMBLY_FAILED','ios-shard-assemble','iPhone 模型分片组装失败。',{details:String(error?.stack||error),remedy:'检查 iPhone 可用内存以及分片清单/文件完整性。',cause:error});
    }
    emit(onStatus,'ios-shard-session','模型分片已组装，正在初始化 WASM…',`${readableBytes(manifest.totalBytes)}；${manifest.parts.length} 片；整文件SHA-256=${assembledHash.slice(0,12)}…；分片SHA验证 ${verifiedParts}/${manifest.parts.length}；线程1，proxy关闭`);
    try{
      const session=await raceTimeout(
        ort.InferenceSession.create(assembled.buffer,iosSessionOptions()),
        TIMEOUTS.iosFallbackSession,
        ()=>new VisionError('WASM_RUNTIME_FAILED','ios-shard-session','iPhone 分片模型 ONNX/WASM 初始化超过180秒。',{details:`模型：${readableBytes(manifest.totalBytes)}\n分片：${manifest.parts.length}\nORT：${RUNTIME_VERSION}\nWASM：${source.name}/${RUNTIME_WASM_FILE}`,remedy:'模型正文已成功分片读取；此阶段请检查 WASM 编译、内存和 ORT 三项资源。'})
      );
      assembled=null;
      return {session:validateSessionMetadata(session),missingDiagnostic:''};
    }catch(error){
      const raw=String(error?.stack||error),memoryHint=/memory|allocation|out of bounds|abort|compile|wasm/i.test(raw);
      assembled=null;
      if(error instanceof VisionError)throw error;
      throw new VisionError('WASM_RUNTIME_FAILED','ios-shard-session','模型分片已完整读取并验证，但 ONNX/WASM 初始化失败。',{details:`模型：${readableBytes(manifest.totalBytes)}\n整文件SHA-256：${assembledHash}\n分片：${manifest.parts.length}\n分片SHA验证：${verifiedParts}/${manifest.parts.length}\n原始异常：${raw}\nORT：${RUNTIME_VERSION}\nWASM：${source.base}${RUNTIME_WASM_FILE}\nSIMD：开启并匹配wasm；线程：1；proxy：关闭\n内存相关：${memoryHint?'是':'否'}`,remedy:memoryHint?'正文传输已成功；关闭其他 Safari 标签页并重启 PWA 后重试。':'正文传输已成功；检查 ORT JS/MJS/WASM 同版本同目录及原始异常。',cause:error});
    }
  }

  async function createIOSSession(runtime,onStatus){
    const shards=await tryCreateIOSShardSession(runtime,onStatus);
    if(shards.session)return shards.session;
    emit(onStatus,'ios-shard-manifest','未部署 iPhone 静态分片，回退到原有单文件路径…','GitHub Pages 的约40MB gzip响应在 iOS WebKit 可能失败；建议运行 prepare-iphone-model-shards.ps1');
    try{return await createIOSDirectSession(runtime,onStatus);}
    catch(error){
      const normalized=normalizeError(error,lastStage);
      normalized.details=`${normalized.details||''}\n分片清单回退原因：\n${shards.missingDiagnostic||'vision_model.parts.json 不可用'}`.trim();
      normalized.remedy=`${normalized.remedy||''} 请运行 prepare-iphone-model-shards.ps1 并上传静态分片。`.trim();
      throw normalized;
    }
  }

  async function createIOSDirectSession(runtime,onStatus){
    const profile=deviceProfile(),{ort,source}=configureRuntime(runtime);
    emit(onStatus,'ios-model-probe','iPhone 低内存模式：检查模型响应…','此检查只验证 URL；下一步才会实际读取并初始化约 40 MB 模型');
    const probe=await checkModel();
    if(!probe.ok){
      const original=probe.error;
      throw new VisionError(original?.code||'IOS_MODEL_PROBE_FAILED','ios-model-probe',original?.message||'iPhone 模型预检查失败。',{details:probe.diagnostic||MODEL_URL,remedy:original?.remedy||modelHint(),cause:original});
    }
    const directUrl=new URL(MODEL_URL);
    directUrl.searchParams.set('ios-direct',BUILD);
    const getProbe=await probeIOSModelGet(onStatus);
    emit(onStatus,'ios-direct-session','iPhone 正在直接读取并初始化模型…',`单线程、proxy关闭、SIMD与ORT 1.20.1构建匹配；GET ${getProbe.status}；模型 ${readableBytes(probe.bytes)}`);
    let directError=null;
    try{
      const session=await raceTimeout(
        ort.InferenceSession.create(directUrl.href,iosSessionOptions()),
        TIMEOUTS.iosDirectSession,
        ()=>new VisionError('IOS_DIRECT_SESSION_TIMEOUT','ios-direct-session','iPhone URL 直传初始化超过 240 秒。',{details:`URL：${directUrl.href}\n大小：${readableBytes(probe.bytes)}\nGET探测：\n${formatResponseFacts(getProbe)}\nORT：${RUNTIME_VERSION}\nWASM：${source.name}/${RUNTIME_WASM_FILE}\nPWA：${profile.standalone?'是':'否'}`,remedy:'应用将自动尝试有上限的低内存 ArrayBuffer 回退。'})
      );
      return validateSessionMetadata(session);
    }catch(error){
      directError=error;
    }
    return createIOSBufferFallback(runtime,probe,getProbe,onStatus,directError);
  }

  async function probeIOSModelGet(onStatus){
    emit(onStatus,'ios-model-get-probe','iPhone 正在验证模型正文 GET/Range…','请求前 1024 字节并记录实际响应头');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),TIMEOUTS.iosGetProbe);
    let response=null;
    try{
      const url=new URL(MODEL_URL);url.searchParams.set('ios-probe',BUILD);
      response=await fetch(url.href,{method:'GET',cache:'no-store',credentials:'same-origin',redirect:'follow',signal:controller.signal,headers:{Range:'bytes=0-1023',Accept:'application/octet-stream'}});
      const facts=responseFacts(response);
      if(!response.ok&&response.status!==206)throw new VisionError('MODEL_FETCH_FAILED','ios-model-get-probe',`模型正文 GET/Range 返回 HTTP ${response.status}。`,{details:formatResponseFacts(facts),remedy:'检查 GitHub Pages 对模型 GET/Range 的响应及模型是否真正发布。'});
      const reader=response.body?.getReader?.();
      if(reader){await reader.read();await reader.cancel().catch(()=>{});}else{await response.arrayBuffer();}
      return facts;
    }catch(error){
      if(error instanceof VisionError)throw error;
      const facts=response?formatResponseFacts(responseFacts(response)):'未收到 HTTP Response';
      if(error?.name==='AbortError')throw new VisionError('MODEL_FETCH_FAILED','ios-model-get-probe','模型正文 GET/Range 在45秒内未返回。',{details:`${facts}\n原始异常：${String(error?.stack||error)}`,remedy:'HEAD 可用不代表正文 GET 可用；检查 Pages 大文件响应、网络和 Service Worker 控制。',cause:error});
      throw new VisionError('MODEL_FETCH_FAILED','ios-model-get-probe','模型正文 GET/Range 失败。',{details:`${facts}\n原始异常：${String(error?.stack||error)}`,remedy:'检查 Pages 大文件 GET、Range、Content-Length 及 Safari 网络错误。',cause:error});
    }finally{clearTimeout(timer);}
  }

  async function createIOSBufferFallback(runtime,probe,getProbe,onStatus,directError){
    const {ort,source}=configureRuntime(runtime),reported=Number(probe.bytes)||0;
    if(reported>IOS_FALLBACK_MAX_BYTES){
      throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch',`模型 ${readableBytes(reported)} 超过 iPhone 回退上限 ${readableBytes(IOS_FALLBACK_MAX_BYTES)}。`,{details:`GET探测：\n${formatResponseFacts(getProbe)}\nURL 直传原始错误：${String(directError?.stack||directError)}\nORT：${RUNTIME_VERSION}\nWASM：${source.base}${RUNTIME_WASM_FILE}`,remedy:'不能安全建立页面 ArrayBuffer；请复制诊断信息。',cause:directError});
    }
    emit(onStatus,'ios-buffer-fetch','URL 直传失败，尝试低内存模型读取…',`上限 ${readableBytes(IOS_FALLBACK_MAX_BYTES)}；不分块、不缓存、不经过 Service Worker clone`);
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),TIMEOUTS.iosFallbackFetch);
    let buffer=null,response=null,facts=null;
    try{
      const fallbackUrl=new URL(MODEL_URL);fallbackUrl.searchParams.set('ios-buffer',BUILD);
      response=await fetch(fallbackUrl.href,{method:'GET',cache:'no-store',credentials:'same-origin',redirect:'follow',signal:controller.signal,headers:{Accept:'application/octet-stream'}});
      facts=responseFacts(response);
      if(!response.ok)throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch',`iPhone 模型正文 GET 返回 HTTP ${response.status}。`,{details:formatResponseFacts(facts)});
      const length=Number(response.headers.get('content-length')||reported||0);
      if(length>IOS_FALLBACK_MAX_BYTES)throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch',`模型响应 ${readableBytes(length)} 超过回退上限。`,{details:formatResponseFacts(facts)});
      buffer=await response.arrayBuffer();
      validateModelBuffer(buffer,response.headers.get('content-type')||'');
      if(buffer.byteLength>IOS_FALLBACK_MAX_BYTES)throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch',`实际模型 ${readableBytes(buffer.byteLength)} 超过回退上限。`,{details:formatResponseFacts(facts)});
    }catch(error){
      clearTimeout(timer);
      const httpFacts=facts?formatResponseFacts(facts):'未收到 HTTP Response';
      if(error?.name==='AbortError')throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch','iPhone 模型正文 GET/读取超过300秒。',{details:`${httpFacts}\n原始异常：${String(error?.stack||error)}\nURL直传错误：${String(directError?.stack||directError)}`,remedy:'HEAD 可用但正文读取超时；检查 Pages 大文件下载、上海网络及 Safari 进程状态。',cause:error});
      if(error instanceof VisionError)throw error;
      throw new VisionError('MODEL_FETCH_FAILED','ios-buffer-fetch','iPhone 模型正文 GET/读取失败。',{details:`${httpFacts}\n原始异常：${String(error?.stack||error)}\nURL直传错误：${String(directError?.stack||directError)}`,remedy:'根据 HTTP status、Content-Type、Content-Length 和原始异常检查 Pages/网络。',cause:error});
    }finally{clearTimeout(timer);}
    emit(onStatus,'ios-buffer-session','模型已读取，正在以低内存设置初始化 WASM…',`${readableBytes(buffer.byteLength)}；单一 ArrayBuffer；无 Cache Storage 副本`);
    try{
      const session=await raceTimeout(
        ort.InferenceSession.create(buffer,iosSessionOptions()),
        TIMEOUTS.iosFallbackSession,
        ()=>new VisionError('IOS_FALLBACK_SESSION_TIMEOUT','ios-buffer-session','iPhone ArrayBuffer 回退初始化超过 180 秒。',{details:`模型：${readableBytes(buffer?.byteLength||reported)}\nORT：${RUNTIME_VERSION}\nWASM：${source.name}/${RUNTIME_WASM_FILE}`}));
      buffer=null;
      return validateSessionMetadata(session);
    }catch(error){
      const raw=String(error?.stack||error),memoryHint=/memory|allocation|out of bounds|abort|compile|wasm/i.test(raw);
      buffer=null;
      if(error instanceof VisionError)throw error;
      throw new VisionError('WASM_RUNTIME_FAILED','ios-buffer-session','模型正文已完整读取，但 ONNX/WASM 初始化失败。',{details:`模型GET：\n${facts?formatResponseFacts(facts):'未知'}\n回退原始错误：${raw}\nURL直传原始错误：${String(directError?.stack||directError)}\nORT：${RUNTIME_VERSION}\nWASM：${source.base}${RUNTIME_WASM_FILE}\nSIMD：开启并匹配wasm；线程：1；proxy：关闭\n内存相关：${memoryHint?'是':'否'}`,remedy:memoryHint?'属于 WASM 编译或内存分配阶段；关闭其他 Safari 标签页并重启 PWA。':'检查 ORT JS/WASM 同版本同目录及原始异常。',cause:error});
    }
  }

  async function loadModel(onProgress,onStatus){
    if(sessionPromise)return sessionPromise;
    sessionPromise=(async()=>{
      const runtime=await ensureRuntime(onStatus);
      if(deviceProfile().ios){
        const session=await createIOSSession(runtime,onStatus);
        emit(onStatus,'ready','iPhone 模型初始化完成','Session 已保留在内存中，后续识别直接复用；静态分片不写入 Cache Storage');
        return session;
      }
      const buffer=await fetchWithProgress(MODEL_URL,onProgress,onStatus);
      const session=await createSession(buffer,runtime,onStatus);
      emit(onStatus,'ready','模型初始化完成','准备执行本地视觉推理');
      return session;
    })().catch(error=>{
      sessionPromise=null;
      const normalized=normalizeError(error,lastStage);
      lastError=normalized;
      throw normalized;
    });
    return sessionPromise;
  }

  function sourceToCanvas(source,size=INPUT_SIZE){
    const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const sw=source.naturalWidth||source.videoWidth||source.width;
    const sh=source.naturalHeight||source.videoHeight||source.height;
    if(!sw||!sh)throw new VisionError('IMAGE_DIMENSIONS_INVALID','preprocess','无法读取照片尺寸。',{remedy:'请换一张 JPG、PNG 或 HEIC 照片重试。'});
    const scale=Math.max(size/sw,size/sh),w=sw*scale,h=sh*scale;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.drawImage(source,(size-w)/2,(size-h)/2,w,h);
    return canvas;
  }

  // Desktop photographs often contain a large table, wall or floor area.  The
  // model is much more stable when the garment occupies the same central,
  // mostly neutral frame as the local prototype images.  Estimate the
  // background from the outer border, find the central foreground envelope,
  // crop around it, then fade background-like pixels to white.  iPhone keeps
  // its existing low-memory path and never calls this routine.
  function focusCentralSubject(source,size=INPUT_SIZE){
    const analysisSize=160,analysis=sourceToCanvas(source,analysisSize);
    const analysisCtx=analysis.getContext('2d',{willReadFrequently:true});
    const pixels=analysisCtx.getImageData(0,0,analysisSize,analysisSize).data;
    const pixel=(x,y)=>{const i=(y*analysisSize+x)*4,rgb=[pixels[i],pixels[i+1],pixels[i+2]];return {rgb,lab:rgbToLab(rgb)};};
    const border=[];
    for(let p=4;p<analysisSize-4;p+=4){
      border.push({...pixel(p,4),weight:1},{...pixel(p,analysisSize-5),weight:1},{...pixel(4,p),weight:1},{...pixel(analysisSize-5,p),weight:1});
    }
    const backgroundClusters=weightedClusters(border,3);
    const borderSpread=border.reduce((sum,item)=>sum+Math.min(...backgroundClusters.map(cluster=>labDistance(item.lab,cluster.lab))),0)/(border.length||1);
    const threshold=borderSpread<8?16:borderSpread<16?13:10;
    const foreground=[];
    let centralConsidered=0,backgroundLike=0;
    for(let y=4;y<analysisSize-4;y+=2){
      for(let x=4;x<analysisSize-4;x+=2){
        const dx=(x-analysisSize*.5)/(analysisSize*.47),dy=(y-analysisSize*.5)/(analysisSize*.49),radius2=dx*dx+dy*dy;
        if(radius2>1.08)continue;
        centralConsidered++;
        const distance=Math.min(...backgroundClusters.map(cluster=>labDistance(pixel(x,y).lab,cluster.lab)));
        if(distance<threshold){backgroundLike++;continue;}
        const centerWeight=Math.max(.2,1-radius2*.55);
        foreground.push({x,y,weight:centerWeight*Math.min(2.2,.65+distance/threshold)});
      }
    }

    const quantile=(rows,key,q)=>{
      const sorted=[...rows].sort((a,b)=>a[key]-b[key]);
      const total=sorted.reduce((sum,row)=>sum+row.weight,0)||1;
      let seen=0;
      for(const row of sorted){seen+=row.weight;if(seen/total>=q)return row[key];}
      return sorted.length?sorted[sorted.length-1][key]:analysisSize/2;
    };
    const enough=foreground.length>=Math.max(80,centralConsidered*.06);
    let left=enough?quantile(foreground,'x',.015):analysisSize*.16;
    let right=enough?quantile(foreground,'x',.985):analysisSize*.84;
    let top=enough?quantile(foreground,'y',.01):analysisSize*.08;
    let bottom=enough?quantile(foreground,'y',.99):analysisSize*.92;
    const minWidth=analysisSize*.44,minHeight=analysisSize*.50;
    if(right-left<minWidth){const mid=(left+right)/2;left=mid-minWidth/2;right=mid+minWidth/2;}
    if(bottom-top<minHeight){const mid=(top+bottom)/2;top=mid-minHeight/2;bottom=mid+minHeight/2;}
    const padX=(right-left)*.10,padY=(bottom-top)*.08;
    left=Math.max(0,left-padX);right=Math.min(analysisSize,right+padX);
    top=Math.max(0,top-padY);bottom=Math.min(analysisSize,bottom+padY);

    const cropped=document.createElement('canvas');cropped.width=size;cropped.height=size;
    const croppedCtx=cropped.getContext('2d',{willReadFrequently:true});
    croppedCtx.fillStyle='#fff';croppedCtx.fillRect(0,0,size,size);
    const cropW=Math.max(1,right-left),cropH=Math.max(1,bottom-top),scale=Math.min(size*.92/cropW,size*.92/cropH);
    const drawW=cropW*scale,drawH=cropH*scale,dx=(size-drawW)/2,dy=(size-drawH)/2;
    croppedCtx.drawImage(analysis,left,top,cropW,cropH,dx,dy,drawW,drawH);

    const imageData=croppedCtx.getImageData(0,0,size,size),data=imageData.data;
    let faded=0,opaque=0;
    for(let y=0;y<size;y++){
      for(let x=0;x<size;x++){
        const i=(y*size+x)*4;
        if(x<dx||x>dx+drawW||y<dy||y>dy+drawH)continue;
        const lab=rgbToLab([data[i],data[i+1],data[i+2]]);
        const distance=Math.min(...backgroundClusters.map(cluster=>labDistance(lab,cluster.lab)));
        const cx=(x-size*.5)/(size*.49),cy=(y-size*.5)/(size*.49),centerPrior=Math.max(0,1-(cx*cx+cy*cy));
        const keep=Math.max(0,Math.min(1,(distance-(threshold-4))/10))*Math.max(.3,centerPrior+.18);
        if(keep<.98)faded++;else opaque++;
        data[i]=Math.round(255-(255-data[i])*keep);
        data[i+1]=Math.round(255-(255-data[i+1])*keep);
        data[i+2]=Math.round(255-(255-data[i+2])*keep);
      }
    }
    croppedCtx.putImageData(imageData,0,0);
    return {
      canvas:cropped,
      crop:{left:left/analysisSize,top:top/analysisSize,right:right/analysisSize,bottom:bottom/analysisSize},
      foregroundCoverage:centralConsidered?foreground.length/centralConsidered:0,
      backgroundSuppression:(faded+opaque)?faded/(faded+opaque):0,
      fallbackUsed:!enough,
      mode:'desktop-central-subject-background-suppression'
    };
  }

  function preprocess(source){
    const canvas=sourceToCanvas(source),ctx=canvas.getContext('2d',{willReadFrequently:true});
    const rgba=ctx.getImageData(0,0,INPUT_SIZE,INPUT_SIZE).data;
    const area=INPUT_SIZE*INPUT_SIZE,out=new Float32Array(area*3);
    for(let i=0;i<area;i++){
      out[i]=((rgba[i*4]/255)-MEAN[0])/STD[0];
      out[area+i]=((rgba[i*4+1]/255)-MEAN[1])/STD[1];
      out[area*2+i]=((rgba[i*4+2]/255)-MEAN[2])/STD[2];
    }
    return out;
  }

  function normalize(values){let sum=0;for(const v of values)sum+=v*v;const n=Math.sqrt(sum)||1;return Array.from(values,v=>v/n);}
  function dot(a,b){let value=0;for(let i=0;i<Math.min(a.length,b.length);i++)value+=a[i]*b[i];return value;}
  function softmax(rows,temperature=14){
    if(!rows.length)return [];
    const max=Math.max(...rows.map(row=>row.similarity*temperature));
    const exps=rows.map(row=>Math.exp(row.similarity*temperature-max));
    const total=exps.reduce((a,b)=>a+b,0)||1;
    return rows.map((row,index)=>({...row,confidence:exps[index]/total}));
  }

  async function runEmbedding(session,source,timeout=TIMEOUTS.inference){
    const inputName=session.inputNames[0];
    const input=new window.ort.Tensor('float32',preprocess(source),[1,3,INPUT_SIZE,INPUT_SIZE]);
    const outputs=await raceTimeout(
      session.run({[inputName]:input}),
      timeout,
      ()=>new VisionError('INFERENCE_TIMEOUT','inference',`视觉推理超过 ${Math.round(timeout/1000)} 秒。`,{details:`input=${inputName} [1,3,256,256]；outputs=${session.outputNames.join(',')}`,remedy:'关闭其他占用内存的 Safari 标签页后重试；若仍失败，请复制诊断信息。'})
    );
    const output=outputs[session.outputNames[0]];
    if(!output?.data?.length)throw new VisionError('INFERENCE_OUTPUT_EMPTY','inference','模型没有返回视觉特征。',{details:`output=${session.outputNames[0]}`});
    return normalize(output.data);
  }

  async function extractEmbedding(source,onProgress,onStatus){
    const session=await loadModel(onProgress,onStatus);
    emit(onStatus,'inference','正在执行本地视觉推理…','首次运行可能需要几十秒');
    try{return await runEmbedding(session,source);}
    catch(error){
      if(error instanceof VisionError)throw error;
      throw new VisionError('INFERENCE_FAILED','inference','本地视觉推理失败。',{details:String(error?.stack||error),remedy:'请复制诊断信息；同时确认模型是指定的 MobileCLIP2-S0 vision_model.onnx。',cause:error});
    }
  }

  function readPrototypeCache(){
    try{const cached=JSON.parse(localStorage.getItem(PROTOTYPE_CACHE_KEY)||'null');if(cached?.build===BUILD&&cached?.files?.length===PROTOTYPES.length&&cached.files.every((file,index)=>file===PROTOTYPES[index].file)&&cached.vectors?.length===PROTOTYPES.length)return cached.vectors;}catch{}
    return null;
  }
  function writePrototypeCache(vectors){try{localStorage.setItem(PROTOTYPE_CACHE_KEY,JSON.stringify({build:BUILD,files:PROTOTYPES.map(item=>item.file),vectors:vectors.map(vector=>vector.map(value=>Number(value.toFixed(6))))}));}catch{}}

  function loadPrototypeImage(prototype){
    return new Promise((resolve,reject)=>{
      const image=new Image(),url=new URL(`./ai-prototypes/${prototype.file}`,document.baseURI).href;
      const timer=setTimeout(()=>{image.src='';reject(new VisionError('PROTOTYPE_TIMEOUT','prototype-load',`参考图加载超时：${prototype.file}`,{details:url,remedy:'确认 ai-prototypes 文件夹已完整上传到 GitHub Pages。'}));},15000);
      image.onload=()=>{clearTimeout(timer);resolve(image);};
      image.onerror=()=>{clearTimeout(timer);reject(new VisionError('PROTOTYPE_MISSING','prototype-load',`无法加载衣物参考图：${prototype.file}`,{details:url,remedy:'请把修复包中的整个 ai-prototypes 文件夹上传到仓库根目录。'}));};
      image.src=url;
    });
  }

  async function getPrototypeVectors(session,onStatus){
    if(prototypePromise)return prototypePromise;
    prototypePromise=(async()=>{
      const cached=readPrototypeCache();
      if(cached){emit(onStatus,'prototype-ready','本地衣物参考库已就绪',`${PROTOTYPES.length} 张参考图（缓存）`);return cached;}
      const vectors=[];
      for(let index=0;index<PROTOTYPES.length;index++){
        const prototype=PROTOTYPES[index];
        emit(onStatus,'prototype-build','首次识别：正在建立本地衣物参考库…',`${index+1} / ${PROTOTYPES.length} · ${prototype.type}`);
        const image=await loadPrototypeImage(prototype);
        vectors.push(await runEmbedding(session,image,30000));
      }
      writePrototypeCache(vectors);return vectors;
    })().catch(error=>{prototypePromise=null;throw error;});
    return prototypePromise;
  }

  function classifyEmbedding(vector,prototypeVectors){
    const categoryRows=new Map(),typeRows=new Map();
    PROTOTYPES.forEach((prototype,index)=>{
      const similarity=dot(vector,prototypeVectors[index]),categoryCurrent=categoryRows.get(prototype.category),typeCurrent=typeRows.get(prototype.type);
      if(!categoryCurrent||similarity>categoryCurrent.similarity)categoryRows.set(prototype.category,{label:prototype.category,prototype,similarity});
      if(!typeCurrent||similarity>typeCurrent.similarity)typeRows.set(prototype.type,{label:prototype.type,prototype,similarity});
    });
    const categories=softmax([...categoryRows.values()].sort((a,b)=>b.similarity-a.similarity)).sort((a,b)=>b.confidence-a.confidence);
    const types=softmax([...typeRows.values()].sort((a,b)=>b.similarity-a.similarity),16).sort((a,b)=>b.confidence-a.confidence);
    return {categories,types};
  }

  function rgbToHsv(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0;if(d){if(max===r)h=((g-b)/d)%6;else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return [h,max?d/max:0,max];}
  function srgbToLinear(value){value/=255;return value<=.04045?value/12.92:Math.pow((value+.055)/1.055,2.4);}
  function rgbToLab([r,g,b]){
    r=srgbToLinear(r);g=srgbToLinear(g);b=srgbToLinear(b);
    let x=(r*.4124+g*.3576+b*.1805)/.95047,y=(r*.2126+g*.7152+b*.0722),z=(r*.0193+g*.1192+b*.9505)/1.08883;
    const f=value=>value>.008856?Math.cbrt(value):7.787*value+16/116;x=f(x);y=f(y);z=f(z);
    return [116*y-16,500*(x-y),200*(y-z)];
  }
  function labDistance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
  function nearestColor(lab){
    const [lightness,a,b]=lab,chroma=Math.hypot(a,b);
    if(lightness<18)return '黑色';
    if(chroma<8){if(lightness>88)return '白色';if(lightness<28)return '黑色';return '灰色';}
    if(lightness>82&&chroma<18&&b>4)return '米白';
    if(b<-9)return a>20?'紫色':'蓝色';
    if(a<-11)return '绿色';
    // Brown is a dark warm orange: its yellow component is normally at least
    // as strong as its red component.  Check it before the generic red branch
    // so brown knitwear is not mislabeled as red/orange.
    if(lightness<52&&a>4&&b>8&&b>=a*.82)return '棕色';
    if(a>25&&b<10)return lightness>65?'粉色':(b<0?'紫色':'红色');
    if(a>18&&b>=10)return b>52&&lightness>58?'橙色':(lightness>68?'粉色':'红色');
    if(b>45)return a<12?'黄色':'橙色';
    if(lightness<48&&b>8)return '棕色';
    if(lightness>72&&b>8)return '米白';
    return chroma<12?'灰色':b>18?'棕色':a>8?'红色':'灰色';
  }

  function weightedClusters(samples,k){
    if(!samples.length)return [];
    const centroids=[samples.reduce((best,item)=>item.weight>best.weight?item:best,samples[0]).lab.slice()];
    while(centroids.length<Math.min(k,samples.length)){
      let best=samples[0],bestDistance=-1;
      for(const sample of samples){const distance=Math.min(...centroids.map(c=>labDistance(sample.lab,c)))*sample.weight;if(distance>bestDistance){best=sample;bestDistance=distance;}}
      centroids.push(best.lab.slice());
    }
    const assignments=new Int16Array(samples.length);
    for(let iteration=0;iteration<8;iteration++){
      const sums=centroids.map(()=>[0,0,0,0]);
      samples.forEach((sample,index)=>{let winner=0,distance=Infinity;centroids.forEach((centroid,i)=>{const value=labDistance(sample.lab,centroid);if(value<distance){distance=value;winner=i;}});assignments[index]=winner;const sum=sums[winner];sum[0]+=sample.lab[0]*sample.weight;sum[1]+=sample.lab[1]*sample.weight;sum[2]+=sample.lab[2]*sample.weight;sum[3]+=sample.weight;});
      sums.forEach((sum,index)=>{if(sum[3])centroids[index]=[sum[0]/sum[3],sum[1]/sum[3],sum[2]/sum[3]];});
    }
    const rows=centroids.map(lab=>({lab,weight:0,rgb:[0,0,0]}));
    samples.forEach((sample,index)=>{const row=rows[assignments[index]];row.weight+=sample.weight;row.rgb[0]+=sample.rgb[0]*sample.weight;row.rgb[1]+=sample.rgb[1]*sample.weight;row.rgb[2]+=sample.rgb[2]*sample.weight;});
    return rows.filter(row=>row.weight>0).map(row=>({...row,rgb:row.rgb.map(value=>Math.round(value/row.weight))})).sort((a,b)=>b.weight-a.weight);
  }

  function analyzeColor(source){
    const size=160,canvas=sourceToCanvas(source,size),data=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,size,size).data;
    const pixel=(x,y)=>{const i=(y*size+x)*4,rgb=[data[i],data[i+1],data[i+2]];return {rgb,lab:rgbToLab(rgb)};};
    const border=[];
    for(let p=5;p<size-5;p+=5)for(const [x,y] of [[p,5],[p,size-6],[5,p],[size-6,p]])border.push({...pixel(x,y),weight:1});
    const backgroundClusters=weightedClusters(border,3);
    const borderSpread=border.reduce((sum,item)=>sum+Math.min(...backgroundClusters.map(cluster=>labDistance(item.lab,cluster.lab))),0)/(border.length||1);
    const backgroundThreshold=borderSpread<8?16:borderSpread<16?13:10;
    const foreground=[],centralFallback=[];
    let considered=0,suppressed=0;
    for(let y=Math.round(size*.08);y<size*.92;y+=2){
      for(let x=Math.round(size*.12);x<size*.88;x+=2){
        const dx=(x-size*.5)/(size*.42),dy=(y-size*.5)/(size*.48),radius2=dx*dx+dy*dy;
        if(radius2>1)continue;
        const sample=pixel(x,y),centerWeight=Math.max(.35,1-radius2*.6),alpha=data[(y*size+x)*4+3];
        if(alpha<180)continue;
        considered++;
        const backgroundDistance=Math.min(...backgroundClusters.map(cluster=>labDistance(sample.lab,cluster.lab)));
        const weighted={...sample,weight:centerWeight*(1+Math.min(backgroundDistance,45)/90)};
        centralFallback.push(weighted);
        if(backgroundDistance<backgroundThreshold){suppressed++;continue;}
        foreground.push(weighted);
      }
    }
    const minimum=Math.max(80,considered*.09),used=foreground.length>=minimum?foreground:centralFallback;
    const fallbackUsed=used===centralFallback;
    const clusters=weightedClusters(used,5),total=clusters.reduce((sum,row)=>sum+row.weight,0)||1;
    const merged=new Map();
    for(const cluster of clusters){const name=nearestColor(cluster.lab),share=cluster.weight/total,current=merged.get(name)||{name,share:0,rgb:[0,0,0],rgbWeight:0};current.share+=share;current.rgb[0]+=cluster.rgb[0]*cluster.weight;current.rgb[1]+=cluster.rgb[1]*cluster.weight;current.rgb[2]+=cluster.rgb[2]*cluster.weight;current.rgbWeight+=cluster.weight;merged.set(name,current);}
    const candidates=[...merged.values()].map(row=>({name:row.name,share:row.share,rgb:row.rgb.map(value=>Math.round(value/(row.rgbWeight||1)))})).sort((a,b)=>b.share-a.share);
    const top=candidates[0]||{name:'多色',share:0,rgb:[128,128,128]},second=candidates[1]||{share:0};
    const isMulti=candidates.length>=3&&top.share<.52&&second.share>.22;
    const name=isMulti?'多色':top.name;
    const margin=Math.max(0,top.share-second.share),subjectCoverage=considered?foreground.length/considered:0;
    const confidence=Math.max(.18,Math.min(.97,top.share*.72+margin*.38+(fallbackUsed?0:Math.min(.12,subjectCoverage*.16))));
    return {name,rgb:top.rgb,confidence,lowConfidence:confidence<.58,candidates:candidates.slice(0,4),subjectCoverage,backgroundSuppression:considered?suppressed/considered:0,fallbackUsed,sampling:'central-subject+border-background-suppression'};
  }

  function filenameCategory(filename=''){
    const s=filename.toLowerCase();
    const rules=[['羽绒服',/down|puffer|羽绒/],['针织衫',/knit|sweater|cardigan|针织|毛衣/],['T恤',/t.?shirt|tee|t恤/],['衬衫',/shirt|blouse|衬衫/],['卫衣',/hoodie|sweatshirt|卫衣/],['外套',/coat|jacket|外套|夹克/],['裤子',/pants|trouser|jeans|裤|牛仔/],['连衣裙',/dress|连衣裙/],['裙子',/skirt|半身裙/],['鞋',/shoe|sneaker|boot|鞋|靴/],['包',/bag|handbag|包/]];
    return (rules.find(([,rx])=>rx.test(s))||[])[0]||'';
  }

  function visualStyle(source){
    const c=sourceToCanvas(source,64),d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,64,64).data;let sat=0,n=0;
    for(let i=0;i<d.length;i+=32){const [,s]=rgbToHsv(d[i],d[i+1],d[i+2]);sat+=s;n++;}
    const avg=sat/(n||1);return avg<.18?'简约':avg>.58?'休闲':'通勤';
  }

  const NAME_COLOR_THRESHOLDS={primaryShare:.30,secondShare:.22,secondToFirst:.42,combinedShare:.72};
  function colorStem(name=''){return String(name).replace(/色$/,'');}
  function buildAutoName(category,colorCandidates=[]){
    const valid=String(category||'').trim();
    if(!valid)return '';
    const candidates=colorCandidates
      .filter(item=>item&&item.name&&item.name!=='多色'&&Number.isFinite(Number(item.share)))
      .sort((a,b)=>Number(b.share)-Number(a.share));
    const first=candidates[0];
    if(!first||Number(first.share)<NAME_COLOR_THRESHOLDS.primaryShare)return valid;
    const selected=[first];
    const second=candidates.find(item=>item.name!==first.name);
    if(second){
      const firstShare=Number(first.share),secondShare=Number(second.share);
      const meaningfulSecond=secondShare>=NAME_COLOR_THRESHOLDS.secondShare&&
        secondShare/Math.max(firstShare,.001)>=NAME_COLOR_THRESHOLDS.secondToFirst&&
        firstShare+secondShare>=NAME_COLOR_THRESHOLDS.combinedShare;
      if(meaningfulSecond)selected.push(second);
    }
    const bias=selected.map(item=>colorStem(item.name)).filter(Boolean).join('/');
    return bias?`${valid}（偏${bias}色）`:valid;
  }

  async function recognize(source,{filename='',onProgress,onStatus}={}){
    try{
      const profile=deviceProfile();
      let recognitionSource=source,focusAnalysis={mode:'ios-existing-lightweight-path',fallbackUsed:false,backgroundSuppression:0};
      if(!profile.ios){
        emit(onStatus,'visual-analysis','正在聚焦衣物中央主体…','裁切主体区域并抑制背景后再识别');
        focusAnalysis=focusCentralSubject(source);
        recognitionSource=focusAnalysis.canvas;
      }else{
        emit(onStatus,'visual-analysis','正在进行 iPhone 轻量分析…','保持现有低内存识别路径');
      }
      const color=analyzeColor(recognitionSource),visualStyleValue=visualStyle(recognitionSource);
      const embedding=await extractEmbedding(recognitionSource,onProgress,onStatus);
      const session=await loadModel(onProgress,onStatus);
      const prototypeVectors=await getPrototypeVectors(session,onStatus);
      emit(onStatus,'classification','正在比较本地衣物参考库…',`${PROTOTYPES.length} 张参考图`);
      const classified=classifyEmbedding(embedding,prototypeVectors);
      let categoryCandidates=classified.categories.slice(0,3).map(row=>({label:row.label,confidence:row.confidence,similarity:row.similarity}));
      const filenameGuess=filenameCategory(filename);
      if(!categoryCandidates.length&&filenameGuess)categoryCandidates=[{label:filenameGuess,confidence:.35,similarity:0,source:'filename'}];
      if(!categoryCandidates.length)throw new VisionError('CATEGORY_CLASSIFICATION_EMPTY','classification','模型已提取特征，但没有生成类别候选。',{remedy:'确认 ai-prototypes 文件夹包含 32 张参考图。'});
      const best=categoryCandidates[0],second=categoryCandidates[1]||{confidence:0};
      const categoryLowConfidence=best.confidence<.55||(best.confidence-second.confidence)<.10;
      const bestType=classified.types.find(row=>row.prototype.category===best.label)||classified.types[0];
      const prototype=bestType?.prototype||PROTOTYPES.find(item=>item.category===best.label)||{};
      const category=best.label;
      const name=buildAutoName(category,color.candidates).slice(0,40);
      lastError=null;
      return {
        name,color:color.name,rgb:color.rgb,category,style:prototype.style||visualStyleValue,
        season:prototype.season||'四季',warmth:prototype.warmth||3,
        categoryConfidence:best.confidence,categoryLowConfidence,
        categoryCandidates,
        typeCandidates:classified.types.slice(0,5).map(row=>({label:row.label,category:row.prototype.category,confidence:row.confidence,similarity:row.similarity})),
        colorConfidence:color.confidence,colorLowConfidence:color.lowConfidence,colorCandidates:color.candidates,
        colorAnalysis:{subjectCoverage:color.subjectCoverage,backgroundSuppression:color.backgroundSuppression,fallbackUsed:color.fallbackUsed,sampling:color.sampling},
        focusAnalysis,
        embeddingSize:embedding.length,model:'MobileCLIP2-S0+32-local-prototypes',version:VERSION,build:BUILD
      };
    }catch(error){
      const normalized=normalizeError(error,lastStage);
      lastError=normalized;
      throw normalized;
    }
  }

  function normalizeError(error,stage='unknown'){
    if(error instanceof VisionError)return error;
    if(error?.name==='AbortError')return new VisionError('REQUEST_ABORTED',stage,'请求被浏览器中止。',{details:String(error),remedy:'检查网络后重试。',cause:error});
    return new VisionError('UNEXPECTED_VISION_ERROR',stage,error?.message||String(error),{details:String(error?.stack||error),remedy:'请复制诊断信息以便定位。',cause:error});
  }

  function diagnostics(error=lastError){
    const e=error?normalizeError(error,lastStage):null;
    const profile=deviceProfile();
    return {
      appVersion:VERSION,
      build:BUILD,
      time:new Date().toISOString(),
      stage:e?.stage||lastStage,
      code:e?.code||'NONE',
      message:e?.message||'',
      details:e?.details||'',
      remedy:e?.remedy||'',
      modelUrl:MODEL_URL,
      modelShardManifestUrl:MODEL_SHARD_MANIFEST_URL,
      modelIntegrity:'iPhone分片按manifest实际totalBytes/sha256及各分片sha256验证；电脑端保持单文件路径',
      runtimeLoaded:Boolean(window.ort),
      runtimeVersion:window.ort?.env?.versions?.web||window.ort?.version||'unknown',
      runtimeSource:activeRuntime?.name||'none',
      wasmBase:activeRuntime?.base||'none',
      runtimeJsUrl:activeRuntime?`${activeRuntime.base}ort.min.js`:'none',
      runtimeMjsUrl:activeRuntime?new URL(RUNTIME_MJS_FILE,activeRuntime.base).href:'none',
      runtimeWasmUrl:activeRuntime?new URL(RUNTIME_WASM_FILE,activeRuntime.base).href:'none',
      wasmNumThreads:window.ort?.env?.wasm?.numThreads??'unknown',
      wasmSimd:window.ort?.env?.wasm?.simd??'unknown',
      wasmProxy:window.ort?.env?.wasm?.proxy??'unknown',
      modelLoadMode:profile.ios?'ios-bmp-transport-shards-v2-with-r9-fallback':'desktop-r9-buffered-http-cache',
      ios:profile.ios,
      standalone:profile.standalone,
      serviceWorkerControlled:Boolean(navigator.serviceWorker?.controller),
      online:navigator.onLine,
      crossOriginIsolated:Boolean(window.crossOriginIsolated),
      userAgent:navigator.userAgent
    };
  }

  function describeError(error=lastError){
    const d=diagnostics(error);
    return [`[${d.code}] ${d.message}`,`阶段：${d.stage}`,d.details&&`详情：${d.details}`,d.remedy&&`建议：${d.remedy}`,`模型：${d.modelUrl}`,`iPhone分片清单：${d.modelShardManifestUrl}`,`加载模式：${d.modelLoadMode}`,`Service Worker 控制：${d.serviceWorkerControlled?'是':'否'}`,`ORT JS：${d.runtimeJsUrl}`,`ORT MJS：${d.runtimeMjsUrl}`,`ORT WASM：${d.runtimeWasmUrl}`,`WASM 配置：threads=${d.wasmNumThreads}, simd=${d.wasmSimd}, proxy=${d.wasmProxy}`,`运行时：${d.runtimeLoaded?'已加载':'未加载'} / ${d.runtimeSource} / ${d.runtimeVersion}`,`版本：${d.appVersion} (${d.build})`,`在线：${d.online}`,`设备：${d.userAgent}`].filter(Boolean).join('\n');
  }

  window.YizhenVision={VERSION,BUILD,MODEL_URL,MODEL_RELATIVE,MODEL_SHARD_MANIFEST_URL,TIMEOUTS,PROTOTYPE_COUNT:PROTOTYPES.length,NAME_COLOR_THRESHOLDS,buildAutoName,focusCentralSubject,checkModel,checkIOSShards,checkRuntimeAssets,loadModel,recognize,analyzeColor,modelHint,diagnostics,describeError,reset(){sessionPromise=null;prototypePromise=null;lastError=null;lastStage='idle';}};
})();
