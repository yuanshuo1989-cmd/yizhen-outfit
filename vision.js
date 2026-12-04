(()=>{
  'use strict';

  const VERSION='2.1.2';
  const BUILD='2026-12-04-r9';
  const MODEL_RELATIVE='./models/mobileclip2-s0/vision_model.onnx';
  const MODEL_URL=new URL(MODEL_RELATIVE,document.baseURI).href;
  const INPUT_SIZE=256;
  // This specific export declares mean=[0,0,0] and std=[1,1,1].
  const MEAN=[0,0,0];
  const STD=[1,1,1];
  const MODEL_MIN_BYTES=30*1024*1024;
  const MODEL_MAX_BYTES=160*1024*1024;
  const EXPECTED_SHA256='13d20ebfa8a8f63890eb2727fe4dc63009ff970f43e0f7d9d2ed999659f70c8a';
  const TIMEOUTS={runtimeSource:15000,modelResponse:25000,modelStall:30000,modelTotal:180000,session:90000,iosDirectSession:240000,iosGetProbe:45000,iosFallbackFetch:300000,iosFallbackSession:180000,inference:60000,modelCheck:15000};
  const IOS_FALLBACK_MAX_BYTES=64*1024*1024;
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

  function modelHint(){return '确认 GitHub Pages 地址中的 models/mobileclip2-s0/vision_model.onnx 是约 45.6 MB 的二进制文件，而不是 Git LFS 指针或 HTML 页面。';}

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
      throw new VisionError('MODEL_LFS_POINTER','model-validate','服务器返回的是 Git LFS 指针，不是真实 ONNX 模型。',{details:`收到 ${size} 字节；${prefix.slice(0,180)}`,remedy:'GitHub Pages 不能把 LFS 指针当作模型运行。请确保 Pages 发布目录内是实际的 45.6 MB vision_model.onnx。'});
    }
    if(/^<!doctype html|^<html|<title>.*(?:404|not found)/i.test(prefix)||/text\/html/i.test(contentType)){
      throw new VisionError('MODEL_RETURNED_HTML','model-validate','模型地址返回了 HTML 页面。',{details:`Content-Type: ${contentType||'未提供'}；开头：${prefix.slice(0,140)}`,remedy:'直接在浏览器打开模型 URL，确认不是 404、登录页或 GitHub 错误页。'});
    }
    if(size<MODEL_MIN_BYTES){
      throw new VisionError('MODEL_TOO_SMALL','model-validate','模型文件大小不正确。',{details:`实际 ${readableBytes(size)}，预期约 45.6 MB；Content-Type: ${contentType||'未提供'}`,remedy:modelHint()});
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
    let abortMessage='模型下载超过 180 秒。';
    let stallTimer;
    const totalTimer=setTimeout(()=>{abortCode='MODEL_TOTAL_TIMEOUT';abortMessage='模型下载超过 180 秒。';controller.abort();},TIMEOUTS.modelTotal);
    const responseTimer=setTimeout(()=>{abortCode='MODEL_RESPONSE_TIMEOUT';abortMessage='模型服务器 25 秒内没有返回响应头。';controller.abort();},TIMEOUTS.modelResponse);
    const resetStall=()=>{
      clearTimeout(stallTimer);
      stallTimer=setTimeout(()=>{abortCode='MODEL_DOWNLOAD_STALLED';abortMessage='模型下载连续 30 秒没有收到新数据。';controller.abort();},TIMEOUTS.modelStall);
    };
    try{
      emit(onStatus,'model-fetch','正在从本站加载模型…',MODEL_URL);
      const res=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:controller.signal,headers:{Accept:'application/octet-stream'}});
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
        const buffer=await raceTimeout(res.arrayBuffer(),TIMEOUTS.modelTotal,()=>new VisionError('MODEL_TOTAL_TIMEOUT','model-fetch','读取模型文件超过 180 秒。',{details:MODEL_URL,remedy:'检查 GitHub Pages 模型 URL 的下载速度后重试。'}));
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
        throw new VisionError(abortCode,'model-fetch',abortMessage,{details:MODEL_URL,remedy:'先在浏览器直接打开模型 URL，确认能够完整下载约 45.6 MB；然后回到应用重试。',cause:error});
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
        const session=await createIOSDirectSession(runtime,onStatus);
        emit(onStatus,'ready','iPhone 模型初始化完成','Session 已保留在内存中，后续识别直接复用');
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
      emit(onStatus,'visual-analysis','正在分析中央主体颜色…','抑制边缘背景颜色');
      const color=analyzeColor(source),visualStyleValue=visualStyle(source);
      const embedding=await extractEmbedding(source,onProgress,onStatus);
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
      expectedModelSha256:EXPECTED_SHA256,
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
      modelLoadMode:profile.ios?'ios-direct-url-low-memory':'desktop-buffered-progress',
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
    return [`[${d.code}] ${d.message}`,`阶段：${d.stage}`,d.details&&`详情：${d.details}`,d.remedy&&`建议：${d.remedy}`,`模型：${d.modelUrl}`,`加载模式：${d.modelLoadMode}`,`Service Worker 控制：${d.serviceWorkerControlled?'是':'否'}`,`ORT JS：${d.runtimeJsUrl}`,`ORT MJS：${d.runtimeMjsUrl}`,`ORT WASM：${d.runtimeWasmUrl}`,`WASM 配置：threads=${d.wasmNumThreads}, simd=${d.wasmSimd}, proxy=${d.wasmProxy}`,`运行时：${d.runtimeLoaded?'已加载':'未加载'} / ${d.runtimeSource} / ${d.runtimeVersion}`,`版本：${d.appVersion} (${d.build})`,`在线：${d.online}`,`设备：${d.userAgent}`].filter(Boolean).join('\n');
  }

  window.YizhenVision={VERSION,BUILD,MODEL_URL,MODEL_RELATIVE,TIMEOUTS,PROTOTYPE_COUNT:PROTOTYPES.length,NAME_COLOR_THRESHOLDS,buildAutoName,checkModel,checkRuntimeAssets,loadModel,recognize,analyzeColor,modelHint,diagnostics,describeError,reset(){sessionPromise=null;prototypePromise=null;lastError=null;lastStage='idle';}};
})();
