(()=>{
  'use strict';
  const VERSION='2.1.2';
  const MODEL_RELATIVE='./models/mobileclip2-s0/vision_model.onnx';
  const MODEL_URL=new URL(MODEL_RELATIVE,document.baseURI).href;
  const INPUT_SIZE=256;
  const MEAN=[0.48145466,0.4578275,0.40821073];
  const STD=[0.26862954,0.26130258,0.27577711];
  let sessionPromise=null;

  function modelHint(){return '请把 vision_model.onnx 放到 models/mobileclip2-s0/ 后重新上传全部文件。';}

  async function checkModel(){
    const controller=new AbortController();
    try{
      const res=await fetch(MODEL_URL,{method:'HEAD',cache:'no-store',signal:controller.signal});
      if(!res.ok) return {ok:false,status:res.status,url:MODEL_URL,message:modelHint()};
      const bytes=Number(res.headers.get('content-length')||0);
      return {ok:true,status:res.status,bytes,url:MODEL_URL,message:bytes?`模型可访问（${(bytes/1024/1024).toFixed(1)} MB）`:'模型可访问'};
    }catch(err){
      return {ok:false,status:0,url:MODEL_URL,message:`模型不可访问。${modelHint()}`,error:String(err)};
    }finally{controller.abort();}
  }

  async function fetchWithProgress(url,onProgress){
    const res=await fetch(url,{cache:'default'});
    if(!res.ok){
      const err=new Error(`MODEL_NOT_FOUND:${res.status}`);err.status=res.status;throw err;
    }
    const total=Number(res.headers.get('content-length')||0);
    if(!res.body||!res.body.getReader){
      const b=await res.arrayBuffer();onProgress?.(b.byteLength,b.byteLength);return b;
    }
    const reader=res.body.getReader(),chunks=[];let received=0;
    while(true){
      const {done,value}=await reader.read();if(done)break;
      chunks.push(value);received+=value.byteLength;onProgress?.(received,total);
    }
    const all=new Uint8Array(received);let offset=0;
    for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.byteLength;}
    return all.buffer;
  }

  async function loadModel(onProgress){
    if(sessionPromise)return sessionPromise;
    sessionPromise=(async()=>{
      if(!window.ort)throw new Error('RUNTIME_UNAVAILABLE:ONNX Runtime Web 未能加载，请确认网络可以访问 jsDelivr 后刷新。');
      ort.env.wasm.numThreads=1;
      ort.env.wasm.simd=true;
      ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
      const buffer=await fetchWithProgress(MODEL_URL,onProgress);
      if(buffer.byteLength<10*1024*1024)throw new Error('MODEL_INVALID:模型文件过小，请确认放入的是 MobileCLIP2-S0 vision_model.onnx。');
      return ort.InferenceSession.create(buffer,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
    })().catch(err=>{sessionPromise=null;throw err;});
    return sessionPromise;
  }

  function sourceToCanvas(source,size=INPUT_SIZE){
    const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const sw=source.naturalWidth||source.videoWidth||source.width;
    const sh=source.naturalHeight||source.videoHeight||source.height;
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

  async function extractEmbedding(source,onProgress){
    const session=await loadModel(onProgress);
    const inputName=session.inputNames[0];
    const input=new ort.Tensor('float32',preprocess(source),[1,3,INPUT_SIZE,INPUT_SIZE]);
    const outputs=await session.run({[inputName]:input});
    const output=outputs[session.outputNames[0]];
    return normalize(output.data);
  }

  function rgbToHsv(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0;if(d){if(max===r)h=((g-b)/d)%6;else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return [h,max?d/max:0,max];}
  function colorName(r,g,b){const [h,s,v]=rgbToHsv(r,g,b);if(v<.22)return '黑色';if(s<.09&&v>.88)return '白色';if(s<.12)return '灰色';if(v>.75&&s<.24)return '米白';if(h<15||h>=345)return v>.82&&s<.35?'粉色':'红色';if(h<42)return v<.55?'棕色':'橙色';if(h<70)return '黄色';if(h<165)return '绿色';if(h<255)return '蓝色';if(h<295)return '紫色';if(h<345)return '粉色';return '多色';}

  function analyzeColor(source){
    const canvas=sourceToCanvas(source,96),data=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,96,96).data;
    let rs=0,gs=0,bs=0,w=0;
    for(let y=10;y<86;y+=2)for(let x=10;x<86;x+=2){const i=(y*96+x)*4,r=data[i],g=data[i+1],b=data[i+2];const max=Math.max(r,g,b),min=Math.min(r,g,b);if(max>246&&max-min<8)continue;const weight=1+(max-min)/255;rs+=r*weight;gs+=g*weight;bs+=b*weight;w+=weight;}
    if(!w)return {name:'白色',rgb:[255,255,255]};const rgb=[Math.round(rs/w),Math.round(gs/w),Math.round(bs/w)];return {name:colorName(...rgb),rgb};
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

  async function recognize(source,{filename='',onProgress}={}){
    const color=analyzeColor(source),style=visualStyle(source);
    const embedding=await extractEmbedding(source,onProgress);
    const category=filenameCategory(filename);
    return {color:color.name,rgb:color.rgb,category,style,embeddingSize:embedding.length,model:'MobileCLIP2-S0',version:VERSION};
  }

  window.YizhenVision={VERSION,MODEL_URL,MODEL_RELATIVE,checkModel,loadModel,recognize,analyzeColor,modelHint};
})();
