(()=>{
'use strict';
const APP_VERSION='2.2.1',BUILD='2026-12-07-v2.2.1',DB_NAME='YizhenOutfitDB',DB_VERSION=2;
const WEATHER_TEXT={0:'晴朗',1:'大致晴朗',2:'多云',3:'阴天',45:'有雾',48:'雾凇',51:'毛毛雨',53:'毛毛雨',55:'较强毛毛雨',56:'冻毛雨',57:'强冻毛雨',61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'强冻雨',71:'小雪',73:'中雪',75:'大雪',77:'米雪',80:'阵雨',81:'较强阵雨',82:'强阵雨',85:'阵雪',86:'强阵雪',95:'雷雨',96:'雷雨伴冰雹',99:'强雷雨伴冰雹'};
const WET_CODES=new Set([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99]);
let db,currentPhoto='',currentFile=null,toastTimer,weather=null,lastRecognitionError=null,detectedColorCandidates=[];
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200);}
function today(){return new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());}

function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains('clothes'))d.createObjectStore('clothes',{keyPath:'id'});if(!d.objectStoreNames.contains('history'))d.createObjectStore('history',{keyPath:'id'});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'key'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function tx(store,mode='readonly'){return db.transaction(store,mode).objectStore(store);}
function getAll(store){return new Promise((resolve,reject)=>{const r=tx(store).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
function put(store,value){return new Promise((resolve,reject)=>{const r=tx(store,'readwrite').put(value);r.onsuccess=()=>resolve(value);r.onerror=()=>reject(r.error);});}
function remove(store,id){return new Promise((resolve,reject)=>{const r=tx(store,'readwrite').delete(id);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);});}
function clearStore(store){return new Promise((resolve,reject)=>{const r=tx(store,'readwrite').clear();r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);});}

function showView(name){$$('.view').forEach(v=>v.classList.toggle('active',v.dataset.view===name));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.nav===name));window.scrollTo({top:0,behavior:'smooth'});if(name==='wardrobe')renderWardrobe();if(name==='recommend')renderRecommendation();if(name==='history')renderHistory();}
function bindNav(){$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.nav)));$$('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));}

async function compressImage(file){const url=URL.createObjectURL(file);try{const img=await loadImage(url),max=1200,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82);}finally{URL.revokeObjectURL(url);}}
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();const timer=setTimeout(()=>{i.src='';reject(new Error('IMAGE_LOAD_TIMEOUT:照片读取超过 20 秒'));},20000);i.onload=()=>{clearTimeout(timer);resolve(i);};i.onerror=()=>{clearTimeout(timer);reject(new Error('IMAGE_DECODE_FAILED:浏览器无法解码这张照片'));};i.src=src;});}
function setProgress(percent,status,detail){$('#recognitionPanel').hidden=false;$('#progressBar').style.width=`${Math.max(2,Math.min(100,percent))}%`;$('#recognitionStatus').textContent=status;$('#recognitionDetail').textContent=detail||'';}
function setRecognitionDiagnostic(text=''){$('#recognitionDiagnostics').hidden=!text;$('#recognitionDiagnosticText').textContent=text;$('#copyDiagnosticBtn').hidden=!text;}
function applyRules(category){const winter=['羽绒服','外套','针织衫'],summer=['T恤','连衣裙','裙子'];if(winter.includes(category)){if(!$('#seasonInput').value||$('#seasonInput').value==='四季')$('#seasonInput').value=category==='羽绒服'?'冬季':'春秋';$('#warmthInput').value=category==='羽绒服'?5:4;}else if(summer.includes(category)){$('#seasonInput').value='夏季';$('#warmthInput').value=2;}$('#warmthValue').textContent=`${$('#warmthInput').value}/5`;}

function recognitionStage({stage,message,detail}){
  const progress={
    'visual-analysis':4,
    'runtime-assets':6,
    'runtime-script':8,
    'model-fetch':12,
    'model-validate':78,
    'session-create':82,
    'ios-model-probe':12,
    'ios-model-get-probe':18,
    'ios-direct-session':72,
    'ios-shard-manifest':12,
    'ios-shard-assemble':18,
    'ios-shard-fetch':48,
    'ios-shard-decode':68,
    'ios-shard-session':82,
    'ios-buffer-fetch':48,
    'ios-buffer-session':82,
    'ready':90,
    'inference':92,
    'prototype-build':96,
    'prototype-ready':98,
    'classification':99
  }[stage]||5;
  setProgress(progress,message||'正在识别衣物…',detail||'');
}

function percent(value){return `${Math.round(Math.max(0,Math.min(1,Number(value)||0))*100)}%`;}
function swatch(rgb){return Array.isArray(rgb)?`rgb(${rgb.map(value=>Math.round(value)).join(',')})`:'#aaa';}
function colorStem(color=''){return String(color).trim().replace(/色$/,'');}
function autoNameFromSelection(category,mainColor,colorCandidates=detectedColorCandidates){
  const validCategory=String(category||'').trim(),selected=String(mainColor||'').trim();
  if(!validCategory)return '';
  if(!selected)return validCategory;
  const rows=colorCandidates
    .filter(item=>item&&item.name&&item.name!=='多色'&&Number.isFinite(Number(item.share)))
    .sort((a,b)=>Number(b.share)-Number(a.share));
  if(selected==='多色')return YizhenVision.buildAutoName(validCategory,rows)||validCategory;
  const primaryRow=rows.find(item=>item.name===selected),primaryShare=primaryRow?Number(primaryRow.share):1;
  const colors=[selected],second=rows.find(item=>item.name!==selected);
  if(primaryRow&&second){
    const secondShare=Number(second.share),thresholds=YizhenVision.NAME_COLOR_THRESHOLDS||{};
    const meaningful=secondShare>=Number(thresholds.secondShare||.22)&&
      secondShare/Math.max(primaryShare,.001)>=Number(thresholds.secondToFirst||.42)&&
      primaryShare+secondShare>=Number(thresholds.combinedShare||.72);
    if(meaningful)colors.push(second.name);
  }
  const bias=colors.map(colorStem).filter(Boolean).join('/');
  return bias?`${validCategory}（偏${bias}色）`:validCategory;
}
function syncAutoName(){
  const input=$('#nameInput');
  input.value=autoNameFromSelection($('#categoryInput').value,$('#colorInput').value);
}
function renderRecognitionResults(result){
  const categoryRows=(result.categoryCandidates||[]).slice(0,3),colorRows=(result.colorCandidates||[]).slice(0,4);
  $('#categoryCandidates').innerHTML=categoryRows.map((item,index)=>`<div class="candidate-row ${index===0&&result.categoryLowConfidence?'low-confidence-row':''}"><span class="candidate-name">${index+1}. ${esc(item.label)}</span><span class="candidate-value">${percent(item.confidence)}</span><span class="candidate-bar"><i style="width:${percent(item.confidence)}"></i></span></div>`).join('');
  $('#colorCandidates').innerHTML=colorRows.map((item,index)=>`<div class="candidate-row ${index===0&&result.colorLowConfidence?'low-confidence-row':''}"><span class="candidate-name"><i class="color-swatch" style="background:${swatch(item.rgb)}"></i>${esc(item.name)}</span><span class="candidate-value">${percent(item.share)}</span><span class="candidate-bar"><i style="width:${percent(item.share)}"></i></span></div>`).join('');
  const low=result.categoryLowConfidence||result.colorLowConfidence,flag=$('#recognitionConfidenceFlag');
  flag.textContent=low?'低置信度 · 请核对':'置信度较高 · 仍可修改';flag.className=`confidence-flag ${low?'low':'good'}`;
  const categoryText=`类别 ${esc(result.category)}：${percent(result.categoryConfidence)}`;
  const colorText=`颜色 ${esc(result.color)}：${percent(result.colorConfidence)}`;
  const suppression=Math.round((result.colorAnalysis?.backgroundSuppression||0)*100);
  const focusSuppression=Math.round((result.focusAnalysis?.backgroundSuppression||0)*100);
  const focusText=result.focusAnalysis?.mode?.startsWith('desktop')?`桌面识别已先聚焦中央主体并淡化约 ${focusSuppression}% 的背景像素；`:'';
  $('#recognitionResultNote').textContent=`${categoryText}；${colorText}。${focusText}颜色分析又抑制了约 ${suppression}% 的背景候选。识别结果仅用于预选；可直接选择下方类别和主要颜色修正，名称会自动更新。`;
  $('#recognitionResults').hidden=false;
}

async function handlePhoto(file){
  if(!file)return;
  if(!file.type.startsWith('image/')){toast('请选择图片文件');return;}
  currentFile=file;
  lastRecognitionError=null;
  $('#retryModelBtn').hidden=true;
  $('#progressBar').style.background='';
  setRecognitionDiagnostic('');
  $('#recognitionResults').hidden=true;
  try{
    setProgress(3,'正在读取照片…','照片只在当前设备处理');
    currentPhoto=await compressImage(file);
    $('#photoPreview').src=currentPhoto;$('#photoPreview').hidden=false;$('#photoPlaceholder').hidden=true;
    const img=await loadImage(currentPhoto);
    const basic=YizhenVision.analyzeColor(img);detectedColorCandidates=basic.candidates||[];$('#colorInput').value=basic.name;syncAutoName();
    setProgress(5,'正在识别衣物…','检查本地识图运行时');
    const result=await YizhenVision.recognize(img,{
      filename:file.name,
      onStatus:recognitionStage,
      onProgress:(received,total)=>{
        const downloaded=Math.round(received/1024/1024);
        const expected=total?Math.round(total/1024/1024):null;
        const p=total?12+Math.round(received/total*64):Math.min(75,12+downloaded);
        setProgress(p,'正在从本站加载模型…',expected?`${downloaded} / ${expected} MB`:`已接收 ${downloaded} MB（服务器未提供总大小）`);
      }
    });
    const low=result.categoryLowConfidence||result.colorLowConfidence;
    setProgress(100,'识别完成',low?'存在低置信度结果，已明确标注；请核对并可直接修改。':'MobileCLIP2-S0 与本地参考库已完成识别，请检查预填结果。');
    detectedColorCandidates=result.colorCandidates||basic.candidates||[];
    $('#colorInput').value=result.color||basic.name;$('#styleInput').value=result.style||'休闲';
    if(result.category){
      $('#categoryInput').value=result.category;
      $('#seasonInput').value=result.season||$('#seasonInput').value;
      $('#warmthInput').value=String(result.warmth||$('#warmthInput').value||3);
      $('#warmthValue').textContent=`${$('#warmthInput').value}/5`;
    }
    syncAutoName();
    renderRecognitionResults(result);
    toast(low?'识别完成；请选择类别或主要颜色修正':'识别完成，请确认预选信息');
  }catch(error){
    console.error(error);
    lastRecognitionError=error;
    const diagnostic=window.YizhenVision?.describeError?.(error)||String(error?.stack||error);
    const code=error?.code||String(error?.message||error).split(':')[0]||'UNKNOWN';
    setProgress(100,`识别失败 · ${code}`,error?.message||'识图模块发生未知错误');
    setRecognitionDiagnostic(diagnostic);
    $('#progressBar').style.background='#bd7d70';
    $('#retryModelBtn').hidden=false;
    toast('照片已保留；请查看具体错误后重试');
  }
}

function bindPhoto(){
  const cam=$('#cameraInput'),gallery=$('#galleryInput');
  $('#cameraBtn').addEventListener('click',()=>cam.click());
  $('#galleryBtn').addEventListener('click',()=>gallery.click());
  cam.addEventListener('change',()=>handlePhoto(cam.files[0]));
  gallery.addEventListener('change',()=>handlePhoto(gallery.files[0]));
  $('#retryModelBtn').addEventListener('click',()=>{YizhenVision.reset?.();currentFile&&handlePhoto(currentFile);});
  $('#copyDiagnosticBtn').addEventListener('click',async()=>{
    const text=$('#recognitionDiagnosticText').textContent;
    try{await navigator.clipboard.writeText(text);toast('诊断信息已复制');}
    catch{const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('诊断信息已复制');}
  });
}

function resetForm(){$('#clothingForm').reset();$('#warmthInput').value=3;$('#warmthValue').textContent='3/5';currentPhoto='';currentFile=null;lastRecognitionError=null;detectedColorCandidates=[];$('#photoPreview').hidden=true;$('#photoPreview').removeAttribute('src');$('#photoPlaceholder').hidden=false;$('#recognitionPanel').hidden=true;$('#recognitionResults').hidden=true;$('#categoryCandidates').innerHTML='';$('#colorCandidates').innerHTML='';$('#progressBar').style.width='0';$('#progressBar').style.background='';$('#cameraInput').value='';$('#galleryInput').value='';setRecognitionDiagnostic('');}
function bindForm(){$('#warmthInput').addEventListener('input',e=>$('#warmthValue').textContent=`${e.target.value}/5`);$('#categoryInput').addEventListener('change',e=>{applyRules(e.target.value);syncAutoName();});$('#colorInput').addEventListener('change',syncAutoName);$('#clothingForm').addEventListener('submit',async e=>{e.preventDefault();if(!currentPhoto){toast('请先拍照或选择一张照片');return;}syncAutoName();const item={id:`cloth-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name:$('#nameInput').value.trim(),category:$('#categoryInput').value,color:$('#colorInput').value,style:$('#styleInput').value,season:$('#seasonInput').value,warmth:Number($('#warmthInput').value),notes:$('#notesInput').value.trim(),photo:currentPhoto,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),sourceVersion:APP_VERSION};await put('clothes',item);resetForm();toast('已保存到衣橱');showView('wardrobe');});}

function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function renderWardrobe(){const items=(await getAll('clothes')).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));$('#wardrobeCount').textContent=`${items.length} 件`;$('#wardrobeEmpty').hidden=items.length>0;const grid=$('#wardrobeGrid');grid.innerHTML=items.map(i=>`<article class="cloth-card"><img src="${i.photo||i.image||''}" alt="${esc(i.name)}"><div class="cloth-body"><button class="delete-btn" data-delete="${esc(i.id)}">删除</button><h3>${esc(i.name||'未命名衣物')}</h3><span class="tag">${esc(i.category||'未分类')}</span><span class="tag">${esc(i.color||'未设颜色')}</span><span class="tag">保暖 ${esc(i.warmth||3)}/5</span></div></article>`).join('');grid.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',async()=>{if(confirm('确定从衣橱删除这件衣物吗？')){await remove('clothes',b.dataset.delete);renderWardrobe();}}));}

function weatherCodeText(code){return WEATHER_TEXT[code]||'天气变化中';}
function isWet(w=weather){return Boolean(w)&&(Number(w.rain)>=45||WET_CODES.has(Number(w.code)));}
function targetWarmth(temp){if(temp>=28)return 1;if(temp>=22)return 2;if(temp>=15)return 3;if(temp>=8)return 4;return 5;}
function currentSeason(){const month=new Date().getMonth()+1;return month>=6&&month<=8?'夏季':month===12||month<=2?'冬季':'春秋';}
function loadWeather(){try{weather=JSON.parse(localStorage.getItem('yizhen-weather-v2')||localStorage.getItem('yizhen-weather')||'null');}catch{weather=null;}}
function saveWeather(){if(weather)localStorage.setItem('yizhen-weather-v2',JSON.stringify(weather));}
function weatherStatus(message,isError=false){const el=$('#weatherStatus');el.textContent=message||'';el.classList.toggle('error',Boolean(isError));}
function renderWeather(){
  const pill=$('#headerWeatherPill');
  if(!weather){pill.textContent='天气未获取';$('#weatherPlace').textContent='今日天气 · 等待定位或输入城市';$('#weatherTemp').textContent='--°';$('#weatherText').textContent='获取天气后推荐更准确';$('#weatherRange').textContent='体感温度、降雨与风力都会用于当天推荐';$('#weatherFeels').textContent='体感 --°';$('#weatherRain').textContent='降雨 --%';$('#weatherWind').textContent='风速 -- km/h';$('#weatherUpdated').textContent='';return;}
  pill.textContent=`${weather.place} ${Math.round(weather.temp)}°`;
  $('#weatherPlace').textContent=`今日天气 · ${weather.place}`;
  $('#weatherTemp').textContent=`${Math.round(weather.temp)}°`;
  $('#weatherText').textContent=weatherCodeText(weather.code);
  $('#weatherRange').textContent=`最高 ${Math.round(weather.max)}° · 最低 ${Math.round(weather.min)}°`;
  $('#weatherFeels').textContent=`体感 ${Math.round(weather.feels)}°`;
  $('#weatherRain').textContent=`降雨 ${Math.round(weather.rain||0)}%`;
  $('#weatherWind').textContent=`风速 ${Math.round(weather.wind||0)} km/h`;
  $('#weatherUpdated').textContent=weather.updated?`更新于 ${new Date(weather.updated).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}`:'';
}

async function fetchJson(url,timeoutMs=15000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{
    const response=await fetch(url,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    return await response.json();
  }catch(error){
    if(error?.name==='AbortError')throw new Error(`请求超时（${Math.round(timeoutMs/1000)} 秒）`);
    throw error;
  }finally{clearTimeout(timer);}
}

async function fetchWeather(lat,lon,place){
  weatherStatus('正在获取天气…');
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&forecast_days=1&timezone=auto`;
  const data=await fetchJson(url,18000);
  if(!data.current||!data.daily)throw new Error('天气服务返回的数据不完整');
  weather={place,temp:Number(data.current.temperature_2m),feels:Number(data.current.apparent_temperature),code:Number(data.current.weather_code),wind:Number(data.current.wind_speed_10m),max:Number(data.daily.temperature_2m_max?.[0]),min:Number(data.daily.temperature_2m_min?.[0]),rain:Number(data.daily.precipitation_probability_max?.[0]??0),lat:Number(lat),lon:Number(lon),updated:Date.now()};
  saveWeather();
  localStorage.setItem('yizhen-location-v2',JSON.stringify({lat:Number(lat),lon:Number(lon),place}));
  renderWeather();
  weatherStatus('天气已更新，推荐已按当前体感调整');
  await renderRecommendation();
  return weather;
}

async function cityWeather(){
  const input=$('#cityInput'),button=$('#cityWeatherBtn'),query=input.value.trim();
  if(!query){weatherStatus('请输入城市名，例如“上海”',true);input.focus();return;}
  const original=button.textContent;button.disabled=true;button.textContent='查询中…';weatherStatus(`正在查找“${query}”…`);
  try{
    const data=await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=zh&format=json`,15000);
    if(!data.results?.length)throw new Error(`没有找到城市“${query}”`);
    const exact=data.results.find(r=>String(r.name).toLowerCase()===query.toLowerCase())||data.results[0];
    const place=[exact.name,exact.admin1,exact.country].filter(Boolean).join(' · ');
    await fetchWeather(exact.latitude,exact.longitude,place);
    input.value=exact.name;
  }catch(error){console.error(error);weatherStatus(`城市天气获取失败：${error.message}`,true);toast(`城市天气获取失败：${error.message}`);}
  finally{button.disabled=false;button.textContent=original;}
}

function locationErrorMessage(error){return ({1:'位置权限被拒绝，请在浏览器设置中允许位置访问，或手动输入城市。',2:'无法取得当前位置，请检查定位服务或手动输入城市。',3:'定位超过 12 秒，请重试或手动输入城市。'})[error?.code]||`定位失败：${error?.message||'未知错误'}`;}
function locateWeather(){
  const button=$('#locateWeatherBtn');
  if(!navigator.geolocation){weatherStatus('当前浏览器不支持定位，请手动输入城市',true);return;}
  const original=button.textContent;button.disabled=true;button.textContent='定位中…';weatherStatus('正在请求设备位置…');
  navigator.geolocation.getCurrentPosition(
    async position=>{try{await fetchWeather(position.coords.latitude,position.coords.longitude,'当前位置');}catch(error){console.error(error);weatherStatus(`当前位置天气获取失败：${error.message}`,true);toast(`天气获取失败：${error.message}`);}finally{button.disabled=false;button.textContent=original;}},
    error=>{const message=locationErrorMessage(error);weatherStatus(message,true);toast(message);button.disabled=false;button.textContent=original;},
    {enableHighAccuracy:false,timeout:12000,maximumAge:30*60*1000}
  );
}
function bindWeather(){$('#locateWeatherBtn').addEventListener('click',locateWeather);$('#cityWeatherBtn').addEventListener('click',cityWeather);$('#cityInput').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();cityWeather();}});}

function itemRatingScore(item,history){const rows=history.filter(h=>h.clothId===item.id&&Number.isFinite(Number(h.rating)));if(!rows.length)return 0;return rows.reduce((sum,row)=>sum+(Number(row.rating)-3),0)/rows.length;}
function recommendationScore(item,history){
  let score=0;
  if(weather){const target=targetWarmth(Number(weather.feels));score-=Math.abs(Number(item.warmth||3)-target)*2.3;if(item.season==='四季'||item.season===currentSeason())score+=1.2;if(isWet(weather)&&['外套','鞋','包','配饰'].includes(item.category))score+=.8;}
  score+=itemRatingScore(item,history)*1.8;
  const daySeed=(new Date().getDate()*31+String(item.id).length*7)%17;score+=daySeed/100;
  return score;
}
async function renderRecommendation(){
  const [items,history]=await Promise.all([getAll('clothes'),getAll('history')]),box=$('#recommendation');
  if(!items.length){box.innerHTML='<div class="empty-icon">♡</div><h3>还没有足够的衣物</h3><p>先到「收录」添加几件衣服。</p><button class="primary" data-go="capture">开始收录</button>';box.querySelector('[data-go]').onclick=()=>showView('capture');return;}
  const ranked=[...items].sort((a,b)=>recommendationScore(b,history)-recommendationScore(a,history));
  const item=ranked[0];
  const weatherReason=weather?`今日 ${weather.place} 体感 ${Math.round(weather.feels)}°，按保暖度 ${targetWarmth(weather.feels)}/5 推荐${isWet(weather)?'，并考虑降雨':''}`:'尚未获取天气；获取后会按体感温度重新推荐';
  box.innerHTML=`<img src="${item.photo||''}" alt="${esc(item.name)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:17px;margin-bottom:14px"><h3>${esc(item.name)}</h3><p>${esc(item.category)} · ${esc(item.color)} · ${esc(item.style)}</p><p class="recommend-reason">${esc(weatherReason)}</p><button id="likeToday" class="primary">今天就穿它</button>`;
  $('#likeToday').onclick=async()=>{await put('history',{id:`history-${Date.now()}`,clothId:item.id,name:item.name,photo:item.photo,rating:5,weather:weather?{place:weather.place,feels:weather.feels,code:weather.code,rain:weather.rain}:null,createdAt:new Date().toISOString()});toast('已记录今天的穿搭');};
}
async function renderHistory(){const rows=(await getAll('history')).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));$('#historyEmpty').hidden=rows.length>0;$('#historyList').innerHTML=rows.map(r=>`<div class="history-item"><strong>${esc(r.name||'穿搭记录')}</strong><div class="muted small">${new Date(r.createdAt).toLocaleString('zh-CN')} · ${'★'.repeat(r.rating||5)}${r.weather?.feels!=null?` · 体感 ${Math.round(r.weather.feels)}°`:''}</div></div>`).join('');}

function download(name,text,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function normalizeBackup(data){const root=data.data||data;const clothes=root.clothes||root.items||root.wardrobe||[];const history=root.history||root.records||[];if(!Array.isArray(clothes))throw new Error('备份中没有可识别的衣物列表');return {clothes,history:Array.isArray(history)?history:[],weather:root.weather||null};}
function bindBackup(){$('#exportBtn').addEventListener('click',async()=>{const payload={app:'Yizhen Daily Outfit',version:APP_VERSION,build:BUILD,exportedAt:new Date().toISOString(),clothes:await getAll('clothes'),history:await getAll('history'),weather};download(`yizhen-outfit-backup-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(payload,null,2));toast('备份已导出');});$('#importInput').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const data=normalizeBackup(JSON.parse(await file.text()));if(!confirm(`将导入 ${data.clothes.length} 件衣物。是否先清空当前衣橱？`))return;await clearStore('clothes');await clearStore('history');for(const raw of data.clothes){const i={...raw,id:raw.id||`cloth-${Date.now()}-${Math.random().toString(36).slice(2)}`,photo:raw.photo||raw.image||raw.imageData||''};await put('clothes',i);}for(const raw of data.history){await put('history',{...raw,id:raw.id||`history-${Date.now()}-${Math.random().toString(36).slice(2)}`});}if(data.weather){weather=data.weather;saveWeather();renderWeather();}toast('备份恢复完成');await Promise.all([renderWardrobe(),renderHistory(),renderRecommendation()]);}catch(err){alert(`导入失败：${err.message}`);}finally{e.target.value='';}});}

async function updateModelState(){
  const el=$('#modelStateText'),detail=$('#modelDiagnosticText');el.textContent='正在检查模型、iPhone分片与 ORT 三项资源…';detail.textContent='';
  const [model,shards,runtime]=await Promise.all([YizhenVision.checkModel(),YizhenVision.checkIOSShards(),YizhenVision.checkRuntimeAssets()]);
  if(model.ok&&shards.ok&&runtime.ok){
    el.textContent=`${model.message}；${shards.message}；ORT ${runtime.version} 三项资源正常`;el.style.color='#567563';
    detail.textContent=[`${model.url}${model.contentType?` · ${model.contentType}`:''}`,`${shards.url} · ${shards.partCount}片 · ${shards.totalBytes}字节 · ${shards.transport||'未知传输格式'}`,shards.firstPartFacts&&`首片 · HTTP ${shards.firstPartFacts.status} · ${shards.firstPartFacts.contentType||'无MIME'} · Content-Encoding=${shards.firstPartFacts.contentEncoding||'无'}`,...runtime.assets.map(item=>`${item.name} · HTTP ${item.facts.status} · ${item.facts.contentType||'无MIME'}`)].filter(Boolean).join('\n');toast('模型、iPhone BMP分片和 ORT 三项资源均可访问');
  }else{
    const error=!model.ok?model.error:!shards.ok?shards.error:runtime.error;el.textContent=`检查失败：${error?.code||model.status||'NETWORK'}`;el.style.color='#a35e51';
    detail.textContent=[model.ok?model.message:(model.diagnostic||model.message),shards.ok?shards.message:(shards.diagnostic||shards.message),runtime.ok?runtime.message:(runtime.diagnostic||runtime.message)].join('\n\n');toast('模型、iPhone分片或 ORT 资源检查失败，请查看详情');
  }
}
function bindSettings(){$('#checkModelBtn').addEventListener('click',updateModelState);}

async function refreshSavedWeather(){
  let location;
  try{location=JSON.parse(localStorage.getItem('yizhen-location-v2')||'null');}catch{location=null;}
  if(location&&(!weather||Date.now()-Number(weather.updated||0)>2*60*60*1000)){
    fetchWeather(location.lat,location.lon,location.place).catch(error=>weatherStatus(`自动更新天气失败：${error.message}`,true));
  }
}

async function init(){
  try{
    $('#todayText').textContent=today();
    loadWeather();renderWeather();
    db=await openDB();
    bindNav();bindPhoto();bindForm();bindBackup();bindSettings();bindWeather();
    await Promise.all([renderRecommendation(),renderWardrobe(),renderHistory()]);
    refreshSavedWeather();
    if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(console.warn);
  }catch(err){console.error(err);alert(`应用初始化失败：${err.message}`);}
}
window.YizhenOutfitNaming={autoNameFromSelection};
document.addEventListener('DOMContentLoaded',init);
})();
