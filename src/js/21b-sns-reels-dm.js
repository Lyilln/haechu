/* =========================================================
   SNS 影片（Reels）＋ 雲端用量 ＋ 把 kv 裡的大圖片搬到 R2
   ・影片：60 秒以內（不限支數）；太大或 iPhone 的 HEVC 會先在手機上壓成 H.264（約 720p、5–10MB）再上傳
   ・看影片：滑到畫面上才下載、自動播放（預設靜音，點喇叭開聲音）
   ・kv 裡的 data:image（餐車照片、聊天室背景、應援棒圖、主題圖）→ 上傳到 R2，kv 只留網址
     （kv 每台手機每次打開都要整包下載，圖片放在裡面會把 Supabase 的流量吃光）
   ========================================================= */
const SN_VMAX=60, SN_VKEEP=10*1024*1024;
const snSndIc=()=>ui.snMute===false?`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`
  :`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>`;
function snSndToggle(){ ui.snMute=ui.snMute===false; document.querySelectorAll("video.sn-vid").forEach(v=>{ v.muted=ui.snMute!==false||!!v.closest(".sn-post[data-mus]"); }); document.querySelectorAll(".sn-snd").forEach(b=>{ b.innerHTML=snSndIc(); b.classList.add("show"); clearTimeout(b._t); b._t=setTimeout(()=>b.classList.remove("show"),900); }); }
/* 畫面上的影片：看得到才下載、播放；滑走就暫停（重畫畫面時接著原本的秒數播） */
ui.snVT=ui.snVT||{};
let snVio=null;
function snVidScan(){ const L=document.querySelectorAll("video.sn-vid:not([data-ob])"); if(!L.length) return;
  if(!snVio&&"IntersectionObserver" in window) snVio=new IntersectionObserver(es=>es.forEach(e=>{ const v=e.target; if(e.isIntersecting&&e.intersectionRatio>=(v.dataset.vurl?.3:.6)) snVidOn(v); else { if(!v.paused){ ui.snVT[v.dataset.vmid]=v.currentTime; v.pause(); } if(!e.isIntersecting&&v.getAttribute("src")&&!v.dataset.ld) snVidOff(v); } }),{threshold:[0,.3,.6],rootMargin:"150px 0px"});
  L.forEach(v=>{ v.dataset.ob="1"; v.muted=ui.snMute!==false; if(v.dataset.pmid) mediaSrc(v.dataset.pmid).then(u=>{ if(u&&!v.poster) v.poster=u; }); v.addEventListener("timeupdate",()=>{ ui.snVT[v.dataset.vmid]=v.currentTime; }); if(snVio) snVio.observe(v); else snVidOn(v); }); }
async function snVidOn(v){ if(!v.isConnected||v.dataset.ld) return; if(!v.src){ v.dataset.ld="1"; v.closest(".sn-sl,.sn-rbg")?.classList.add("vload"); const u=v.dataset.vurl?await svVBlob(v.dataset.vurl):await mediaSrc(v.dataset.vmid);   /* 網址影片：跟一般貼文一樣先整支下載到手機再播，iPhone 才會自動播 */ delete v.dataset.ld; v.closest(".sn-sl,.sn-rbg")?.classList.remove("vload"); if(!u||!v.isConnected){ v.closest(".sn-sl,.sn-rbg")?.classList.add("gone"); return; } v.src=u; const t=ui.snVT[v.dataset.vmid]; if(t) try{ v.currentTime=t; }catch(e){} }
  v.muted=ui.snMute!==false||!!v.closest(".sn-post[data-mus]"); const p=v.play();   /* 有配音樂的貼文：影片一律靜音（跟 IG 一樣，聲音是那首歌），才不會把歌打斷 */ if(p&&p.catch) p.catch(er=>{ if(er&&er.name==="AbortError"){ v.addEventListener("canplay",()=>{ v.play().catch(()=>{}); },{once:true}); return; } v.muted=true; ui.snMute=true; v.play().catch(e2=>{ if(e2&&e2.name==="AbortError") return; snVidTap(v); }); }); }   /* 11/25 換來源時舊的 play 會被中斷（AbortError），不是播不了：不要秀 ▶ */
/* 播不出來（省電模式擋自動播放、網路斷掉）：先秀第一格，加一顆 ▶ 讓人點 */
function snVidTap(v){ const w=v.closest(".sn-sl,.sn-rbg,.sn-simg"); if(!w||w.querySelector(".sn-vtap")) return; try{ if(!v.currentTime) v.currentTime=.1; }catch(e){} const b=document.createElement("button"); b.className="sn-vtap"; b.setAttribute("aria-label","播放"); b.innerHTML="▶"; b.onclick=ev=>{ ev.stopPropagation(); b.remove(); v.muted=ui.snMute!==false; v.play().catch(()=>{ v.muted=true; v.play().catch(()=>{}); }); }; w.appendChild(b); }
document.addEventListener("error",e=>{ const v=e.target; if(!(v instanceof HTMLVideoElement)||!v.classList.contains("sn-vid")||!v.src) return; if(!v.dataset.rt){ v.dataset.rt="1"; const t=v.currentTime; setTimeout(()=>{ try{ v.load(); if(t) v.currentTime=t; }catch(_){} snVidOn(v); },800); } else snVidTap(v); },true);
/* 12/3 iPhone 一直「重複發生問題」（記憶體爆掉被重開）：
   ① 滑出畫面的影片把影片放掉（只留封面），滑回來再接上（網址有存，很快）
   ② 畫面重畫後被拿掉的影片馬上放掉，不要等系統回收（舊的會一直佔著解碼器）
   ③ 動態一次只畫 15 則，滑到底再接下一批 */
function snVidOff(v){ try{ if(v.currentTime) ui.snVT[v.dataset.vmid]=v.currentTime; v.pause(); v.removeAttribute("src"); v.load(); }catch(e){} clearTimeout(snVidOff._t); snVidOff._t=setTimeout(()=>vurlTrim(4),300); }
const snGoneV=new Set();
function snMoreScan(){ document.querySelectorAll(".sn-fmore:not([data-ob])").forEach(el=>{ el.dataset.ob="1"; if(!("IntersectionObserver" in window)){ snMore(el); return; } const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); snMore(el); } },{rootMargin:"900px 0px"}); io.observe(el); }); }
function snMore(el){ if(!el.isConnected) return; const L=ui.snFeedIt||[], n=+el.dataset.n||0, d=snDB(), N=n+15; ui.snFN=Math.max(ui.snFN||15,N);
  el.insertAdjacentHTML("beforebegin",L.slice(n,N).map(x=>{ try{ return snPostCard(d,x.p,x.by); }catch(e){ return ""; } }).join("")); if(N<L.length){ el.dataset.n=N; delete el.dataset.ob; snMoreScan(); } else el.remove(); }
new MutationObserver(R=>{ R.forEach(r=>r.removedNodes.forEach(n=>{ if(n.nodeType!==1) return; if(n.tagName==="VIDEO") snGoneV.add(n); else if(n.getElementsByTagName) for(const v of n.getElementsByTagName("video")) snGoneV.add(v); }));
  cancelAnimationFrame(snVidScan._r); snVidScan._r=requestAnimationFrame(()=>{ snVidScan(); snMoreScan(); snGoneV.forEach(v=>{ if(!v.isConnected&&v.getAttribute("src")){ try{ v.pause(); v.removeAttribute("src"); v.load(); }catch(e){} } }); if(snGoneV.size){ clearTimeout(snVidOff._t); snVidOff._t=setTimeout(()=>vurlTrim(4),300); } snGoneV.clear(); }); }).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("visibilitychange",()=>{ if(document.hidden) document.querySelectorAll("video.sn-vid").forEach(v=>v.pause()); });
/* 11/25 影片之後自己播起來了（讀好、重試成功）：把先前秀的 ▶ 拿掉 */
document.addEventListener("playing",e=>{ const v=e.target; if(!(v instanceof HTMLVideoElement)) return; const w=v.closest(".sn-sl,.sn-rbg,.sn-simg"); const b=w&&w.querySelector(".sn-vtap"); if(b) b.remove(); },true);

/* 今天已經發了幾支影片 */

function vidLoad(src,muted=true){ return new Promise((res,rej)=>{ const v=document.createElement("video"); v.muted=muted; v.playsInline=true; v.setAttribute("playsinline",""); v.preload="auto"; v.crossOrigin="anonymous"; let ok=false; v.onloadedmetadata=()=>{ ok=true; res(v); }; v.onerror=()=>rej(new Error("video")); setTimeout(()=>{ if(!ok) rej(new Error("timeout")); },15000); v.src=src; v.load(); }); }
/* 第一個畫面當封面 */
async function vidPoster(v){ try{ await new Promise(r=>{ let done=false; const f=()=>{ if(!done){ done=true; r(); } }; v.onseeked=f; v.onloadeddata=f; try{ v.currentTime=Math.min(.15,(v.duration||1)/2); }catch(e){ f(); } setTimeout(f,2500); });
  const k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)), c=document.createElement("canvas"); c.width=Math.max(2,Math.round(v.videoWidth*k)); c.height=Math.max(2,Math.round(v.videoHeight*k)); c.getContext("2d").drawImage(v,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,"image/jpeg",.8)); }catch(e){ return null; } }
/* 選好影片：先看長度、做封面，真的壓縮等按「分享」再做（那時候可以開聲音錄） */
async function snAddVideo(f){ const dr=ui.snDraft; if(!dr) return;
  if(dr.media.length){ toast("影片要單獨發一則貼文"); return; }
  const url=URL.createObjectURL(f); let v; try{ v=await vidLoad(url); }catch(e){ URL.revokeObjectURL(url); toast("這支影片讀不出來"); return; }
  const dur=v.duration; if(!isFinite(dur)||dur>SN_VMAX+.5){ URL.revokeObjectURL(url); toast(`影片要 ${SN_VMAX} 秒以內`); return; }
  const pb=await vidPoster(v), id="snv"+Date.now(), pid=id+"p"; if(pb) await MDB.put(pid,pb);
  dr.media.push({mid:id,type:"video",w:v.videoWidth,h:v.videoHeight,dur:Math.round(dur*10)/10,poster:pb?pid:"",url,file:f}); render(); if(dr.mode==="story") stEdOpen(); }
/* 壓縮：畫到 canvas 再用 MediaRecorder 錄下來（聲音用 WebAudio 接出來） */
function vidMime(){ if(!window.MediaRecorder||!MediaRecorder.isTypeSupported) return ""; return ["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1","video/mp4"].find(m=>{ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })||""; }
async function vidCompress(f,prog){ const mime=vidMime(), c=document.createElement("canvas"); if(!mime||!c.captureStream) throw new Error("norec");
  const url=URL.createObjectURL(f), v=await vidLoad(url,false); const W=v.videoWidth, H=v.videoHeight, dur=v.duration, k=Math.min(1,1280/Math.max(W,H));
  c.width=Math.round(W*k/2)*2; c.height=Math.round(H*k/2)*2; const x=c.getContext("2d"), cs=c.captureStream(30); let ac=null;
  try{ const AC=window.AudioContext||window.webkitAudioContext; ac=new AC(); await ac.resume(); const src=ac.createMediaElementSource(v), dst=ac.createMediaStreamDestination(); src.connect(dst); const at=dst.stream.getAudioTracks(); at.forEach(t=>cs.addTrack(t)); if(!at.length) throw 0; }catch(e){ v.muted=true; if(ac) ac.close().catch(()=>{}); URL.revokeObjectURL(url); throw new Error("noaudio"); }
  const vb=Math.round(Math.max(7e5,Math.min(2.5e6,8e6*8/Math.max(dur,1)-128e3)));
  const rec=new MediaRecorder(cs,{mimeType:mime,videoBitsPerSecond:vb,audioBitsPerSecond:96000}), ch=[];
  rec.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); };
  const stopped=new Promise(r=>{ rec.onstop=r; });
  let run=true; const draw=()=>{ if(!run) return; x.drawImage(v,0,0,c.width,c.height); prog&&prog(Math.min(1,v.currentTime/dur)); if(v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else requestAnimationFrame(draw); };
  x.drawImage(v,0,0,c.width,c.height); rec.start(1000);
  try{ await v.play(); }catch(e){ run=false; try{ rec.stop(); }catch(_){} if(ac) ac.close().catch(()=>{}); URL.revokeObjectURL(url); throw new Error("play"); }
  draw(); await new Promise(r=>{ v.onended=r; v.onpause=()=>{ if(v.ended) r(); }; setTimeout(r,(dur+8)*1000); });
  run=false; try{ rec.stop(); }catch(e){} await stopped; if(ac) ac.close().catch(()=>{}); URL.revokeObjectURL(url); cs.getTracks().forEach(t=>t.stop());
  const b=new Blob(ch,{type:mime.split(";")[0]}); if(b.size<2000) throw new Error("empty"); const ck=URL.createObjectURL(b); try{ const t=await vidLoad(ck); if(!t.videoWidth) throw 0; }catch(e){ throw new Error("bad"); } finally{ URL.revokeObjectURL(ck); } return b; }
/* 按「分享」：需要的話壓縮，存起來（會上傳到 R2） */
async function snVidReady(m){ if(!m||m.type!=="video"||!m.file) return true; const f=m.file, mov=/quicktime|hevc/i.test(f.type)||/\.mov$/i.test(f.name||"");
  let b=f; if(f.size>SN_VKEEP||mov){
    setLayer(`<div class="sn-vbusy"><div><b>影片處理中</b><i><u id="snVPr"></u></i><small id="snVPt">0%</small></div></div>`,"snvbusy");
    try{ b=await vidCompress(f,p=>{ const u=document.getElementById("snVPr"), t=document.getElementById("snVPt"); if(u) u.style.transform="scaleX("+Math.max(0,Math.min(1,p)).toFixed(3)+")"; if(t) t.textContent=Math.round(p*100)+"%"; }); }
    catch(e){ b=f.size<=30*1024*1024?f:null; }
    if(b&&b.size>f.size&&f.size<=30*1024*1024&&!mov) b=f;
    layer.innerHTML=""; }
  if(!b){ toast("影片太大，換一支短一點的"); return false; }
  await MDB.put(m.mid,b instanceof Blob&&!(b instanceof File)?b:new Blob([await b.arrayBuffer()],{type:b.type||"video/mp4"})); m.size=b.size; delete m.file; if(m.url){ URL.revokeObjectURL(m.url); delete m.url; } return true; }

/* ===== 把 kv 裡的 data:image 搬到 R2（只剩網址） ===== */
const KVI=new Set([K.trucks,K.tieArtBg,K.sticks,K.themes,K.tieSet]);
const kviId=du=>"kvi_"+strHash(du).toString(36)+strHash(du.slice(-4096)).toString(36)+"_"+du.length.toString(36);
const kviT={}, kviBusy={};
function kvImgSoon(k){ if(!KVI.has(k)) return; clearTimeout(kviT[k]); kviT[k]=setTimeout(()=>kvImgFix(k),1500); }
async function kvImgFix(k){ if(typeof HB_ON==="undefined"||!HB_ON||!HB.tok||kviBusy[k]) return; const v=S.get(k,null); if(!v||typeof v!=="object") return;
  const found=new Set(), walk=o=>{ for(const a in o){ const x=o[a]; if(typeof x==="string"){ if(x.startsWith("data:image/")&&x.length>3000) found.add(x); } else if(x&&typeof x==="object") walk(x); } }; walk(v); if(!found.size) return;
  kviBusy[k]=1; const map=new Map();
  try{ for(const du of found){ const b=b64Blob(du); if(!b) continue; const u=await hbImgUrl(kviId(du),b); if(u) map.set(du,u); } }catch(e){}
  kviBusy[k]=0; if(!map.size) return;
  const cur=S.get(k,null); if(!cur||typeof cur!=="object") return; let n=0; const rep=o=>{ for(const a in o){ const x=o[a]; if(typeof x==="string"){ if(map.has(x)){ o[a]=map.get(x); n++; } } else if(x&&typeof x==="object") rep(x); } }; rep(cur);
  if(n) S.set(k,cur); }
/* 打開 App 後：自己的聊天室背景都搬；管理員順便把大家共用的也搬 */
function kvImgAll(){ try{ kvImgFix(K.tieSet); if(isAdminAcct()) [K.trucks,K.tieArtBg,K.sticks,K.themes].forEach((k,i)=>setTimeout(()=>kvImgFix(k),i*1500)); else if((session()||{}).role==="artist") kvImgFix(K.tieArtBg); }catch(e){} }
setTimeout(function kviGo(){ if(typeof HB_ON!=="undefined"&&HB_ON&&HB.tok&&session()) kvImgAll(); else setTimeout(kviGo,6000); },9000);

/* ===== 雲端用量（管理員） ===== */
const CLOUD_LIM={kv:500*1024*1024,eg:5*1024*1024*1024,r2:10*1024*1024*1024};
const fmtB=b=>b==null?"—":b<1024?b+" B":b<1048576?(b/1024).toFixed(1)+" KB":b<1073741824?(b/1048576).toFixed(1)+" MB":(b/1073741824).toFixed(2)+" GB";
function hbRx(n){ try{ const day=new Date().toISOString().slice(0,10), o=JSON.parse(localStorage.getItem("hc_rx")||"{}"); if(o.day!==day){ o.day=day; o.b=0; o.o=0; } o.b=(o.b||0)+n; localStorage.setItem("hc_rx",JSON.stringify(o)); }catch(e){} }
function hbRxOpen(){ try{ const day=new Date().toISOString().slice(0,10), o=JSON.parse(localStorage.getItem("hc_rx")||"{}"); if(o.day!==day){ o.day=day; o.b=0; o.o=0; } o.o=(o.o||0)+1; localStorage.setItem("hc_rx",JSON.stringify(o)); }catch(e){} }
function cloudBar(v,lim){ const p=v==null?0:Math.min(100,v/lim*100); return `<i class="cu-bar ${p>80?"hot":p>50?"warm":""}"><u style="width:${p.toFixed(1)}%"></u></i>`; }
async function cloudLoad(){ ui.cloud=ui.cloud||{}; ui.cloud.busy=1; render();
  try{ const r=await fetch(MEDIA_URL+"/usage",{headers:{Authorization:"Bearer "+HB.tok}}); if(r.ok){ const j=await r.json(); ui.cloud.r2=j; } else ui.cloud.r2={err:r.status}; }catch(e){ ui.cloud.r2={err:"net"}; }
  ui.cloud.busy=0; ui.cloud.at=Date.now(); if(route().tab==="cloud") render(); }
/* 12/31 她：R2 用了 5.89 GB，伺服器那邊把沒認出來的檔案全算成「聊天室照片・語音」，看不出是誰佔的
   → 找出資料裡用到的每個影片、音檔，只跟伺服器問大小（只讀 1 個位元組，不下載、不刪任何東西），列出哪一種、哪幾個最大 */
const CU_K=[[/^vv/,"MV・預告影片"],[/^svs_/,"選秀舞台影片"],[/^aws_/,"頒獎典禮影片"],[/^(mva|au_)/,"歌曲音檔"],[/^snv/,"SNS 影片"],[/^pv/,"貼文影片"],[/^fy/,"結尾妖精影片"],[/^vs/,"綜藝影片・錄音"],[/^cfv/,"生日咖啡廳影片"]];
const CU_RE=/^(?:vv|mva|snv|pv|fy|vsa?|cfv)[0-9a-z]{7,14}$|^(?:svs_|aws_|au_)[\w.-]{5,140}$/;
function cuRefs(){ const O={}; const walk=(v,nm,f,d)=>{ if(d>14||v==null) return; if(typeof v==="string"){ const u=/\/media\/([^?#"]+)/.exec(v), id=u?decodeURIComponent(u[1]):v.replace(/^U\|/,""); if(CU_RE.test(id)&&!O[id]) O[id]={id,nm,f}; return; }
    if(typeof v!=="object") return; if(Array.isArray(v)){ v.forEach(x=>walk(x,nm,f,d+1)); return; } const t=v.gname||v.name, q=v.title||v.song, n=[typeof t==="string"?t:"",typeof q==="string"&&q?`《${q}》`:""].join("").slice(0,40)||nm; Object.keys(v).forEach(k=>walk(v[k],n,k==="mid"?f:k,d+1)); };
  Object.keys(HB.base||{}).forEach(k=>{ try{ walk(JSON.parse(HB.base[k]),"","",0); }catch(e){} }); return Object.values(O); }
async function cuScan(){ const c=ui.cloud=ui.cloud||{}; if(c.scan&&c.scan.busy) return; const L=cuRefs(), S0=c.scan={busy:1,n:0,all:L.length,F:[]}; render(); let i=0;
  const one=async()=>{ while(i<L.length){ const x=L[i++]; for(let t=0;t<2;t++){ try{ const r=await fetch(MEDIA_URL+"/media/"+encodeURIComponent(x.id),{headers:{Range:"bytes=0-0"},cache:"no-store"}); const m=/\/(\d+)$/.exec(r.headers.get("Content-Range")||""); if(m) S0.F.push({...x,b:+m[1]}); else if(r.status===200&&r.body) r.body.cancel(); if(r.ok||r.status===404) break; }catch(e){ if(t) S0.err=(S0.err||0)+1; } }
      S0.n++; if(S0.n%10===0){ const b=document.getElementById("cuScB"); if(b) b.textContent=`查詢中… ${S0.n}／${S0.all}`; } } };
  await Promise.all([1,2,3,4,5,6].map(one)); S0.busy=0; if(route().tab==="cloud") render(); }
function cuScanH(){ const c=ui.cloud||{}, s=c.scan; if(!s||s.busy) return `<button class="btn btn-soft cu-re" id="cuScB" data-a="cuScan" ${s?"disabled":""}>${s?`查詢中… ${s.n}／${s.all}`:"查是哪些檔案最佔空間"}</button>`;
  const G={}; s.F.forEach(x=>{ const k=(CU_K.find(z=>z[0].test(x.id))||[0,"其他"])[1]; const g=G[k]=G[k]||{b:0,n:0}; g.b+=x.b; g.n++; }); const sum=s.F.reduce((a,x)=>a+x.b,0), kn=(c.r2||{}).kinds||{}, un=kn["聊天室照片・語音"], sn=s.F.filter(x=>/^snv/.test(x.id)).reduce((a,x)=>a+x.b,0), rest=un!=null?Math.max(0,un-(sum-sn)):null;
  const fn={mvt:"MV Teaser",mv:"MV",mv2:"第二主打 MV",vid:"Medley・概念影片"};
  return `<div class="section-h">影片・音檔細分</div><section class="card cu-c">${Object.entries(G).sort((a,b)=>b[1].b-a[1].b).map(([k,g])=>`<div class="cu-r"><span>${k}・${g.n} 個</span><b>${fmtB(g.b)}</b></div>`).join("")||`<div class="cu-r"><span>沒有查到檔案</span></div>`}${rest!=null?`<div class="cu-r"><span>照片・語音，和沒對到的舊檔</span><b>${fmtB(rest)}</b></div>`:""}${s.err?`<div class="cu-r"><span>沒查到大小</span><b class="neg">${s.err} 個</b></div>`:""}</section>
    <div class="section-h">最大的 20 個</div><section class="card cu-c">${s.F.sort((a,b)=>b.b-a.b).slice(0,20).map(x=>`<div class="cu-r"><span>${esc(x.nm||"沒有名字")}<small style="display:block;opacity:.6">${esc(fn[x.f]||(CU_K.find(z=>z[0].test(x.id))||[0,""])[1])}</small></span><b>${fmtB(x.b)}</b></div>`).join("")}</section>
    ${cuClH()}<button class="btn btn-soft cu-re" data-a="cuScan">再查一次</button>`; }
/* 1/1 她：選秀的影片、沒通過的出道申請都可以刪 → 列出來給她勾，按了還會再問一次才真的刪（伺服器只准管理員刪這兩種）
   ・別的地方還在用的（已出道的歌、影音…）一律不列出來 */
function cuOld(){ const c=(ui.cloud||{}).scan; if(!c||c.busy) return []; const SZ={}; c.F.forEach(x=>SZ[x.id]=x); const ids=v=>{ const O=new Set(); (JSON.stringify(v==null?null:v).match(/\bvv[0-9a-z]{7,14}\b/g)||[]).forEach(x=>O.add(x)); return O; };
  const D=(S.get(K.debut,[])||[]).filter(Boolean), bad=D.filter(x=>x.status==="no"||x.status==="gone"||x.status==="wait"), keep=new Set(); Object.keys(HB.base||{}).forEach(k=>{ if(k!==K.debut) ids(HB.base[k]).forEach(x=>keep.add(x)); }); D.filter(x=>!bad.includes(x)).forEach(x=>ids(x).forEach(y=>keep.add(y)));
  const L=[], sv=c.F.filter(x=>/^svs_/.test(x.id)&&!x.rm); if(sv.length) L.push({k:"sv",n:"選秀舞台影片",s:`${sv.length} 個`,on:1,ids:sv.map(x=>x.id)});
  bad.forEach(x=>{ const I=[...ids(x)].filter(y=>!keep.has(y)&&SZ[y]&&!SZ[y].rm); if(I.length) L.push({k:x.id,n:`${x.name||x.gname||"沒有名字"}${x.song?`《${x.song}》`:""}`,s:`出道申請・${x.status==="wait"?"還在等審核":"不通過"}・${I.length} 個`,on:x.status!=="wait",ids:I}); });
  return L.map(x=>({...x,b:x.ids.reduce((a,y)=>a+SZ[y].b,0)})); }
const cuSel=()=>{ const P=ui.cuP||{}; return cuOld().filter(x=>P[x.k]==null?x.on:P[x.k]); };
function cuClH(){ const L=cuOld(), c=ui.cloud||{}; if(!L.length) return c.rmN?`<p class="cu-nt">清掉 ${c.rmN} 個影片，空出 ${fmtB(c.rmB||0)}。上面的總用量按「重新整理」就會更新。</p>`:""; const A=cuSel(), b=A.reduce((a,x)=>a+x.b,0), n=A.reduce((a,x)=>a+x.ids.length,0), P=new Set(A.map(x=>x.k));
  return `<div class="section-h">可以清掉的舊影片</div><section class="card cu-c">${L.map(x=>`<button class="cu-ck ${P.has(x.k)?"on":""}" data-a="cuPk" data-v="${esc(x.k)}" aria-pressed="${P.has(x.k)}"><i></i><span>${esc(x.n)}<small>${esc(x.s)}</small></span><b>${fmtB(x.b)}</b></button>`).join("")}</section>
    ${c.old403?`<section class="card cu-c cu-wk"><b>要先更新伺服器才刪得掉</b><p>現在的伺服器還不准刪影片。到 Cloudflare → Workers → haechu-media → Edit code，把原本的全部刪掉，貼上新的，按 Deploy，再回來按刪除。</p><button class="btn btn-soft btn-block" data-a="cuWk">複製新的程式碼</button></section>`:""}
    <button class="btn btn-block cu-rm" data-a="cuRm" ${n&&!c.rming?"":"disabled"}>${c.rming?`刪除中… ${c.rming}`:n?`刪除 ${n} 個，空出 ${fmtB(b)}`:"先勾要刪的"}</button>`; }
async function cuRm(A){ const c=ui.cloud, SZ={}; c.scan.F.forEach(x=>SZ[x.id]=x); const I=A.flatMap(x=>x.ids); let n=0, b=0, bad=0; c.old403=0; c.rming=`0／${I.length}`; render();
  for(const id of I){ try{ const r=await fetch(MEDIA_URL+"/media/"+encodeURIComponent(id),{method:"DELETE",headers:{Authorization:"Bearer "+HB.tok}}); if(r.status===403){ c.old403=1; cuWkGet().catch(()=>{}); break; } if(r.ok||r.status===404){ n++; b+=SZ[id].b; SZ[id].rm=1; } else bad++; }catch(e){ bad++; } c.rming=`${n}／${I.length}`; const q=document.querySelector('[data-a="cuRm"]'); if(q) q.textContent="刪除中… "+c.rming; }
  c.rming=""; c.rmN=(c.rmN||0)+n; c.rmB=(c.rmB||0)+b; c.scan.F=c.scan.F.filter(x=>!x.rm); const y=scrollY; render(); scrollTo(0,y); toast(c.old403?"伺服器還沒更新，沒有刪掉":bad?`刪了 ${n} 個，${bad} 個沒刪到，等一下再按一次`:`刪了 ${n} 個，空出 ${fmtB(b)}`); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cuPk"],[data-a="cuRm"],[data-a="cuWk"]'); if(!t||!isAdminAcct()) return; const a=t.dataset.a, y=scrollY;
  if(a==="cuPk"){ const P=ui.cuP=ui.cuP||{}, k=t.dataset.v; P[k]=!cuSel().some(x=>x.k===k); render(); scrollTo(0,y); }
  else if(a==="cuRm"){ const A=cuSel(), n=A.reduce((q,x)=>q+x.ids.length,0); if(!n) return; ask(`刪掉這 ${n} 個影片？\n${A.map(x=>x.n).join("、")}\n\n刪了就救不回來。${A.some(x=>x.k==="sv")?"選秀節目的舞台回顧也會沒有影片。":""}`,()=>cuRm(A),{title:"刪除影片",ok:"刪除"}); }
  else { const cp=()=>navigator.clipboard.writeText(ui.cuWk).then(()=>toast("複製好了，去 Cloudflare 貼上"),()=>toast("再按一次複製")); if(ui.cuWk) cp(); else cuWkGet().then(cp,()=>toast("沒有連上網路，再按一次")); } });
const cuWkGet=()=>fetch("workers/haechu-media/src/index.js?"+Date.now()).then(r=>{ if(!r.ok) throw 0; return r.text(); }).then(x=>{ ui.cuWk=x; });   /* iPhone 要按下去馬上複製才准 → 先抓好 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cuScan"]'); if(t&&isAdminAcct()) cuScan(); });
function viewCloud(){ const c=ui.cloud||{}; if(!c.at&&!c.busy) setTimeout(cloudLoad,0);
  const kv=HB.kvSz, top=(HB.kvTop||[]).slice(0,8), rx=(()=>{ try{ return JSON.parse(localStorage.getItem("hc_rx")||"{}"); }catch(e){ return {}; } })(), r2=c.r2||{};
  return `<main class="page cu">
    <section class="card cu-c"><div class="cu-h"><b>資料（Supabase）</b><span>${fmtB(kv)} / 500 MB</span></div>${cloudBar(kv,CLOUD_LIM.kv)}
      <div class="cu-r"><span>每次打開 App 下載</span><b>${fmtB(kv)}</b></div><div class="cu-r"><span>這台手機今天下載</span><b>${fmtB(rx.b||0)}</b></div><div class="cu-r"><span>每月流量上限</span><b>5 GB</b></div></section>
    <section class="card cu-c"><div class="cu-h"><b>照片・語音・影片（R2）</b><span>${r2.bytes!=null?fmtB(r2.bytes):"—"} / 10 GB</span></div>${cloudBar(r2.bytes,CLOUD_LIM.r2)}
      <div class="cu-r"><span>檔案數</span><b>${r2.count!=null?fmt(r2.count):"—"}</b></div>${r2.kinds?Object.entries(r2.kinds).sort((a,b)=>b[1]-a[1]).map(([k,b])=>`<div class="cu-r"><span>${esc(k==="聊天室照片・語音"?"MV・舞台・聊天室等":k)}</span><b>${fmtB(b)}</b></div>`).join(""):""}${r2.err?`<div class="cu-r"><span>R2</span><b class="neg">${r2.err===404?"Worker 未更新":"讀不到"}</b></div>`:""}</section>
    ${cuScanH()}
    ${top.length?`<div class="section-h">最大的資料</div><section class="card cu-c">${top.map(([k,b])=>`<div class="cu-r"><span>${esc(k.replace(/^daisuki_/,""))}</span><b>${fmtB(b)}</b></div>`).join("")}</section>`:""}
    <button class="btn btn-soft cu-re" data-a="cloudRe" ${c.busy?"disabled":""}>${c.busy?"讀取中…":"重新整理"}</button>${crView()}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="cloudRe"]'); if(t) cloudLoad(); });
hbRxOpen();
/* ===== Reels：開留言／分享時影片縮到上面繼續播；長按 2 倍速；下面的進度條可以拖 ===== */
new MutationObserver(()=>{ const on=route().sub==="sns"&&route().p==="reels"&&!!layer.querySelector(".sn-shw"); document.documentElement.classList.toggle("sn-vshrink",on); }).observe(layer,{childList:true,subtree:false});
function snReelVid(el){ const r=el.closest(".sn-reel1"); return r&&r.querySelector("video.sn-vid"); }
let snLp=null;
document.addEventListener("pointerdown",e=>{ const bg=e.target.closest(".sn-reel1 .sn-rbg"); if(!bg) return; const v=snReelVid(bg); if(!v) return;
  clearTimeout(snLp&&snLp.t); snLp={v,on:false,t:setTimeout(()=>{ snLp.on=true; v.playbackRate=2; if(v.paused) v.play().catch(()=>{}); bg.closest(".sn-reel1").classList.add("x2"); },350)}; });
["pointerup","pointercancel","pointerleave"].forEach(ev=>document.addEventListener(ev,()=>{ if(!snLp) return; clearTimeout(snLp.t); if(snLp.on){ snLp.v.playbackRate=1; snLp.v.closest(".sn-reel1")?.classList.remove("x2"); snLp.skip=Date.now(); } else snLp=null; }));
/* 長按放開後的那一下點擊不算（不然會變成開關聲音） */
document.addEventListener("click",e=>{ if(snLp&&snLp.skip&&Date.now()-snLp.skip<400&&e.target.closest(".sn-reel1 .sn-rbg")){ e.stopPropagation(); e.preventDefault(); snLp=null; } },true);
document.addEventListener("timeupdate",e=>{ const v=e.target; if(!(v instanceof HTMLVideoElement)||!v.classList.contains("sn-vid")) return; const r=v.closest(".sn-reel1"); if(!r) return; const b=r.querySelector(".sn-prog i"); if(b&&v.duration) b.style.width=(v.currentTime/v.duration*100)+"%"; },true);
/* Reels 影片的位置（照 IG）：
   ・直的影片：滿版
   ・橫的影片（例如 MV Teaser）：整支看得到，放在可看區域的正中間
   ・打開留言時：影片縮到上面那塊，照影片自己的比例、置中、圓角
   直接算出影片畫面的框（不靠瀏覽器的 contain），iPhone 上也不會偏 */
let SN_SAFE_T=-1; const snSafeT=()=>{ if(SN_SAFE_T<0){ const p=document.createElement("div"); p.style.cssText="position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none"; document.body.appendChild(p); SN_SAFE_T=p.offsetHeight; p.remove(); } return SN_SAFE_T; };
/* 11/17 影片縮放改成只動 transform（以前直接動 left/top/width/height，iPhone 7 會卡）：
   先瞬間換到新位置，再從舊位置用 transform 滑過去（FLIP） */
function snVidFit(v){ const o=v.getBoundingClientRect(), busy=!!(v.getAnimations&&v.getAnimations().length); snVidFit0(v);
  try{ if(busy||o.width<2||!AN.ok()||!v.animate) return; const n=v.getBoundingClientRect(); if(n.width<2) return; const dx=o.left-n.left, dy=o.top-n.top, sx=o.width/n.width, sy=o.height/n.height;
    if(Math.abs(dx)<1&&Math.abs(dy)<1&&Math.abs(sx-1)<.01&&Math.abs(sy-1)<.01) return;
    v.animate([{transformOrigin:"0 0",transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transformOrigin:"0 0",transform:"none"}],{duration:280,easing:"cubic-bezier(.2,.85,.3,1)"}); }catch(e){} }
function snVidFit0(v){ try{ const bg=v.closest(".sn-rbg"); if(!bg||!v.videoWidth) return; const W=bg.offsetWidth, H=bg.offsetHeight, ar=v.videoWidth/v.videoHeight, sh=document.documentElement.classList.contains("sn-vshrink"), land=ar>1.05;
    v.classList.toggle("land",land);
    if(!sh&&!land){ v.style.cssText=""; v.classList.remove("fit"); return; }
    let pt=sh?snSafeT()+10:0, pb=sh?12:0; const ph=sh?16:0, aw=W-ph*2;
    if(!sh){ /* 11/17 橫的影片：放在「上面 Reels 那排」和「下面帳號、文案」中間的正中間（照 IG），不是整個畫面的正中間 */
      const br=bg.getBoundingClientRect(), z=br.height/H||1, sec=bg.closest(".sn-reel1"), tb=document.querySelector(".sn-rtab"), rb=sec&&sec.querySelector(".sn-rb");
      if(tb){ const t=(tb.getBoundingClientRect().bottom-br.top)/z; if(t>0&&t<H/2) pt=t; }
      if(rb){ const b=(br.bottom-rb.getBoundingClientRect().top)/z; if(b>0&&b<H/2) pb=b; } }
    const ah=H-pt-pb; let w=aw, h=w/ar; if(h>ah){ h=ah; w=h*ar; }
    v.classList.add("fit"); v.style.cssText=`position:absolute;left:${(W-w)/2}px;top:${pt+(ah-h)/2}px;width:${w}px;height:${h}px;object-fit:cover;border-radius:${sh?14:0}px`; }catch(e){} }
const snVidFitAll=()=>document.querySelectorAll(".sn-reel1 video.sn-vid").forEach(snVidFit);
document.addEventListener("loadedmetadata",e=>{ const v=e.target; if(v instanceof HTMLVideoElement&&v.classList.contains("sn-vid")&&v.closest(".sn-reel1")) snVidFit(v); },true);
addEventListener("resize",()=>requestAnimationFrame(snVidFitAll));
new MutationObserver(()=>{ snVidFitAll(); setTimeout(snVidFitAll,260); }).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
/* Reels 進度條（照 IG）：手指按住拖 → 上面的按鈕、文字先藏起來，手指上方出現小預覽圖＋「0:08 / 0:30」；放開才跳到那裡 */
const snMSS=t=>{ t=Math.max(0,Math.floor(t||0)); return Math.floor(t/60)+":"+String(t%60).padStart(2,"0"); };
document.addEventListener("pointerdown",e=>{ const pg=e.target.closest(".sn-prog"); if(!pg) return; const v=snReelVid(pg); if(!v||!v.duration) return; e.preventDefault(); e.stopPropagation();
  const sec=pg.closest(".sn-reel1"); pg.classList.add("drag"); sec.classList.add("scrub"); hap(6);
  const box=document.createElement("div"); box.className="sn-scrub"; box.innerHTML=`<span class="sn-scv"><video muted playsinline webkit-playsinline preload="auto"></video></span><b></b>`; sec.appendChild(box);
  const pv=box.querySelector("video"); try{ pv.src=v.currentSrc||v.src; pv.play().then(()=>pv.pause()).catch(()=>{}); }catch(x){}
  let u=0, raf=0;
  const seek=ev=>{ const rc=pg.getBoundingClientRect(), z=rc.width/pg.offsetWidth||1; u=Math.max(0,Math.min(1,(ev.clientX-rc.left)/rc.width)); const b=pg.querySelector("i"); if(b) b.style.width=(u*100)+"%";
    const W=box.offsetWidth, x=Math.max(8,Math.min(pg.offsetWidth-W-8,u*pg.offsetWidth-W/2)); box.style.left=x+"px"; box.querySelector("b").textContent=snMSS(u*v.duration)+" / "+snMSS(v.duration);
    if(!raf) raf=requestAnimationFrame(()=>{ raf=0; try{ if(pv.readyState) pv.currentTime=u*v.duration; }catch(x){} }); };
  seek(e); const up=()=>{ window.removeEventListener("pointermove",seek); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",up);
    try{ v.currentTime=u*v.duration; if(v.paused) v.play().catch(()=>{}); }catch(x){} pg.classList.remove("drag"); sec.classList.remove("scrub"); try{ pv.pause(); pv.removeAttribute("src"); pv.load(); }catch(x){} box.remove(); };
  window.addEventListener("pointermove",seek); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up); },true);


/* 貼文底下的小點點（照 Instagram）
   ・5 張以內：全部一樣大
   ・超過 5 張：中間 3 顆是正常大小（目前那張一定在裡面），兩邊往外一顆比一顆小（中、小），再外面的藏起來；滑到邊邊整排跟著平移
   ・長按小點點那一塊：浮出深色膠囊，手指左右拖就一張一張快速翻（放開就收起來） */
const SN_DOT=10;   /* 一顆點點＋間距 */
function snDotsHtml(n){ return `<div class="sn-dots${n>5?" win":""}" data-n="${n}" data-ws="0"><span class="sn-dpill"></span><div class="sn-dw">${Array.from({length:n},(_,i)=>`<i class="${i===0?"on":""}"></i>`).join("")}</div></div>`; }
function snDotsSet(el,i){ const n=+el.dataset.n||el.querySelectorAll(".sn-dw i").length, D=[...el.querySelectorAll(".sn-dw i")]; if(!D.length) return;
  D.forEach((x,k)=>x.classList.toggle("on",k===i)); if(n<=5) return;
  let ws=+el.dataset.ws||0; if(i<ws) ws=i; else if(i>ws+2) ws=i-2; ws=Math.max(0,Math.min(n-3,ws)); el.dataset.ws=ws;
  D.forEach((x,k)=>{ const d=k<ws?ws-k:k>ws+2?k-ws-2:0; x.style.transform=`scale(${d===0?1:d===1?.66:d===2?.38:0})`; });
  const w=el.querySelector(".sn-dw"); if(w) w.style.transform=`translateX(${-(ws+1)*SN_DOT}px)`; }
/* 一開始畫出來時就排好（不然 6 張以上第一眼全部一樣大） */
new MutationObserver(()=>{ document.querySelectorAll(".sn-dots.win:not([data-ok])").forEach(el=>{ el.dataset.ok="1"; const c=el.previousElementSibling&&el.previousElementSibling.querySelector(".sn-car"); snDotsSet(el,c?Math.round(c.scrollLeft/Math.max(1,c.clientWidth)):0); }); }).observe(document.documentElement,{childList:true,subtree:true});
(function(){ let st=null;
  const carOf=el=>el.previousElementSibling&&el.previousElementSibling.querySelector(".sn-car");
  const end=()=>{ if(!st) return; clearTimeout(st.tm); if(st.on){ st.el.classList.remove("scrub"); } st=null; };
  document.addEventListener("touchstart",e=>{ const el=e.target.closest&&e.target.closest(".sn-dots"); if(!el||e.touches.length!==1) return; const c=carOf(el); if(!c) return;
    const t=e.touches[0]; st={el,c,x0:t.clientX,y0:t.clientY,on:false,i0:0};
    st.tm=setTimeout(()=>{ if(!st) return; st.on=true; st.i0=Math.round(c.scrollLeft/Math.max(1,c.clientWidth)); st.cur=st.i0; el.classList.add("scrub"); hap(8); },280); },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!st) return; const t=e.touches[0], dx=t.clientX-st.x0, dy=t.clientY-st.y0;
    if(!st.on){ if(Math.abs(dx)>8||Math.abs(dy)>8) end(); return; }
    e.preventDefault(); const z=(typeof ZM==="function"?ZM():1)||1, n=st.c.children.length, i=Math.max(0,Math.min(n-1,st.i0+Math.round(dx/z/14)));
    if(i!==st.cur){ st.cur=i; st.c.style.scrollSnapType="none"; st.c.scrollLeft=i*st.c.clientWidth; st.c.style.scrollSnapType=""; hap(4); } },{passive:false});
  document.addEventListener("touchend",end,{passive:true}); document.addEventListener("touchcancel",end,{passive:true});
  document.addEventListener("contextmenu",e=>{ if(e.target.closest&&e.target.closest(".sn-dots")) e.preventDefault(); });
})();

Object.assign(SI,{menu2:'<path d="M2.5 8h19M2.5 15.5h13"/>'});   /* IG 貼文右上的兩條線 */
/* 管理員查限動：這個帳號發過的每一則（顯示中／過期／被刪掉＋刪掉的時間），還有這支手機送不上雲端的紀錄 */
function snStLog(uid){ try{ const raw=S.get(snKey("stories"),[])||[], now=Date.now(), tm=x=>{ const d=new Date(x); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
  const L=raw.filter(x=>x&&x.uid===uid).sort((a,b)=>(b.del||b.ts)-(a.del||a.ts)).slice(0,40);
  const rows=L.map(x=>x.del?`<li class="del">🗑 ${x.ots?tm(x.ots):x.id.startsWith("st")?tm(+x.id.slice(2)):"?"} 發的・<b>${tm(x.del)} 被刪掉</b>${x.mid||x.post?`<button class="sn-strs" data-a="snStRestore" data-v="${esc(x.id)}">救回來</button>`:""}</li>`:x.ts>now-864e5?`<li class="on">🟢 ${tm(x.ts)} 發的・顯示中</li>`:`<li>⏱ ${tm(x.ts)} 發的・已過 24 小時</li>`).join("");
  let pf=[]; try{ pf=JSON.parse(localStorage.getItem("hc_pushfail")||"[]").filter(f=>/sn_stories/.test(f.k)).slice(0,5); }catch(e){}
  const sz=Math.round(JSON.stringify(raw).length/1024);
  tieModal("限動紀錄",`<div class="sn-stlog"><p>${esc((snUser(uid)||{}).u||uid)}・全部 ${raw.length} 則限動資料（${sz} KB）</p><ul>${rows||"<li>這支手機裡沒有這個帳號的限動</li>"}</ul>${pf.length?`<p class="bad">這支手機送不上雲端：${pf.map(f=>`${tm(f.t)}（${f.s}）`).join("、")}</p>`:""}</div>`,`<button class="t-mbtn main" data-a="tCloseLayer">關閉</button>`); }catch(e){ toast("讀不到限動資料"); } }
/* 限動上面再疊一層（選單、觀看者、加到精選）：限動本身不關掉 */
function snStPop(html,cls=""){ snStPopX(); const w=document.createElement("div"); w.className="sn-stpop "+cls; w.innerHTML=`<div class="sn-stpbg" data-a="snStPopX"></div>${html}`; (layer||document.body).appendChild(w); try{ hydrateMedia(w); }catch(e){} requestAnimationFrame(()=>w.classList.add("in")); }
function snStPopX(){ document.querySelectorAll(".sn-stpop").forEach(x=>x.remove()); }
/* 觀看者（跟 IG 一樣：上面是自己的限動縮圖，下面列出看過的人） */
function snStViewers(id){ const d=snDB(), me=snMeId(), g=(snUser(me)||{}).g; clearTimeout(ui.snStT); const bar=layer.querySelector(".sn-sbar u.run"); if(bar) bar.style.setProperty("--ps","paused"); const v=layer.querySelector(".sn-svid"); if(v) v.pause();
  const mine=snActiveStories(d).filter(x=>x.uid===me).sort((a,b)=>a.ts-b.ts), V=Object.keys(d.seen).filter(x=>x!==me&&(d.seen[x]||{})[id]).map(snUser).filter(Boolean), lk=((d.slk||{})[id])||[], fol=snFol(d,me);
  snStPop(`<div class="sn-vws"><i class="sn-grab"></i><div class="sn-vwt">${mine.map(x=>`<button class="${x.id===id?"on":""}" data-a="snStViews" data-v="${x.id}">${snStThumb(d,x,g)}</button>`).join("")}</div>
    <div class="sn-vwh"><b>觀看者</b><small>${fmt(V.length)}</small></div>
    <div class="sn-vwl">${V.length?V.map(u=>`<div class="sn-vwr"><button class="sn-vwu" data-a="snsGo" data-v="profile" data-id="${u.id}">${snAv(u,44)}${lk.includes(u.id)?`<i class="snsh-lk">${si("heart")}</i>`:""}<span><b>${esc(u.u)}${u.ver?SN_VER:""}</b><small>${esc(u.name||"")}</small></span></button>${fol.includes(u.id)?`<button class="sn-vwb" data-a="snsGo" data-v="profile" data-id="${u.id}">查看</button>`:`<button class="sn-vwb pri" data-a="snFollow" data-v="${u.id}">追蹤</button>`}</div>`).join(""):`<p class="sn-vwe">還沒有人看過這則限時動態</p>`}</div>
    <p class="sn-vwn">48 小時後就看不到觀看者名單了</p></div>`,"stp-sh"); }
/* 加到精選動態（跟 IG 一樣：全部限動照日期排，勾選後下一步取名字） */
function snHlPick(pre){ const d=snDB(), me=snMeId(), g=(snUser(me)||{}).g, L=d.stories.filter(x=>x.uid===me&&!x.del).sort((a,b)=>b.ts-a.ts), on=new Set(pre||[]);
  if(!L.length){ toast("先發一則限時動態吧"); return; }
  snStPop(`<div class="sn-hlw"><header><button data-a="snStPopX">取消</button><b>加到精選動態</b><button class="go" data-a="snHlNext" ${on.size?"":"disabled"}>下一步</button></header>
    <div class="sn-hlg">${L.map(x=>{ const dt=new Date(x.ts||x.ots||+String(x.id).slice(2)||Date.now()); return `<button class="${on.has(x.id)?"on":""}" data-a="snHlTog" data-id="${x.id}">${snStThumb(d,x,g)}<em><b>${dt.getDate()}</b>${dt.getMonth()+1}月</em><i></i></button>`; }).join("")}</div></div>`,"stp-full"); }
/* 往上滑自己的限動 → 打開觀看者 */
document.addEventListener("touchstart",e=>{ const st=e.target.closest&&e.target.closest(".sn-story"); ui._sty=st&&st.querySelector(".sn-sft")?{y:e.touches[0].clientY,x:e.touches[0].clientX}:null; },{passive:true});
document.addEventListener("touchend",e=>{ const o=ui._sty; ui._sty=null; if(!o||document.querySelector(".sn-stpop")) return; const t=e.changedTouches[0], dy=t.clientY-o.y, dx=Math.abs(t.clientX-o.x); if(dy<-70&&dx<60){ const b=document.querySelector('.sn-sft [data-a="snStViews"]'); if(b) snStViewers(b.dataset.v); } },{passive:true});
/* ===== 私訊聊天室設定（照 IG）：主題、暱稱、靜音、限制、封鎖、檢舉 ===== */
const DM_TH=[["","預設"],["lav","薰衣草"],["peach","蜜桃"],["ocean","海洋"],["matcha","抹茶"],["night","夜空"],["sakura","櫻花"],["lemon","檸檬"],["berry","莓果"]];
const dmPair=id=>[snMeId(),id].sort().join("~");
function dmSet(id){ const v=S.get("daisuki_dmset:"+dmPair(id),null); return v&&typeof v==="object"?v:{}; }
function dmSetSave(id,o){ S.set("daisuki_dmset:"+dmPair(id),o); }
function dmNick(who,id){ return ((dmSet(id).nk)||{})[who]||""; }
function snDmSetOpen(id){ const u=snUser(id); if(!u) return; const o=dmSet(id), me=snMeId(), mu=(o.mu||[]).includes(me), th=(DM_TH.find(x=>x[0]===(o.th||""))||DM_TH[0])[1], pc=snDB().posts.filter(p=>p.uid===id&&!p.del&&p.ts>Date.now()-7*864e5).length;
  snStPop(`<div class="sn-dms"><header><button data-a="snStPopX">${si("back")}</button></header>
    <div class="sn-dmsh">${snAv(u,86)}<b>${esc(dmNick(id,id)||u.name||u.u)}${u.ver?SN_VER:""}</b><small>${pc?`${pc} 則新貼文`:esc(u.u)}</small></div>
    <div class="sn-dmsb"><button data-a="snsGo" data-v="profile" data-id="${id}"><i>${si("user")}</i><small>個人檔案</small></button><button data-a="snDmTg" data-id="${id}" data-v="mu"><i>${si(mu?"mute":"sound")}</i><small>${mu?"已靜音":"靜音通知"}</small></button><button data-a="snDmOpt" data-id="${id}"><i>${si("dots")}</i><small>選項</small></button></div>
    <div class="sn-dmsl"><button data-a="snDmThPick" data-id="${id}"><span class="sn-dmsd dmth-${esc(o.th||"")}"></span><b>主題<small>${th}</small></b>${si("chev","sm")}</button><button data-a="snDmNkList" data-id="${id}">${si("user")}<b>暱稱</b>${si("chev","sm")}</button><button data-a="snDmOpt" data-id="${id}">${si("lock")}<b>隱私和網路安全${(o.bl||[]).includes(me)?"<small>已封鎖</small>":(o.rs||[]).includes(me)?"<small>已限制</small>":""}</b>${si("chev","sm")}</button><button data-a="snDmRep" data-id="${id}">${si("more2")}<b>有些地方出錯了</b>${si("chev","sm")}</button></div></div>`,"stp-full"); }
function snDmNkOpen(id){ const me=snMeId(), P=[snUser(id),snUser(me)].filter(Boolean);
  snStPop(`<div class="sn-dms"><header><button data-a="snDmSet" data-id="${id}">${si("back")}</button><b>暱稱</b><span></span></header><p class="sn-dmsn">暱稱只會在這個聊天室裡顯示，兩個人都看得到。</p>
    <div class="sn-dmsl nk">${P.map(u=>`<button data-a="snDmNk" data-id="${id}" data-v="${u.id}">${snAv(u,44)}<b>${esc(dmNick(u.id,id)||u.name||u.u)}<small>${esc(u.u)}${u.ver?SN_VER:""}</small></b>${si("chev","sm")}</button>`).join("")}</div></div>`,"stp-full"); }
/* 11/17 留言面板被「頂開」：iPhone 打開鍵盤時會把整頁往上推，鍵盤收起來後有時沒推回去，
   底部固定的留言面板就跟著浮在半空中、下面露出後面的貼文。收鍵盤時把頁面推回原位 */
{ let y0=null;
  document.addEventListener("focusin",e=>{ if(e.target&&e.target.id==="snCmIn") y0=window.scrollY; },true);
  document.addEventListener("focusout",e=>{ if(!e.target||e.target.id!=="snCmIn"||y0==null) return; const y=y0;
    setTimeout(()=>{ const a=document.activeElement; if(a&&a.id==="snCmIn") return; const vv=window.visualViewport; if(window.scrollY!==y||(vv&&vv.offsetTop>0)) window.scrollTo(0,y); y0=null; },80); },true); }

/* 12/24 她：SNS 私訊的操作要跟 TIE 一樣 → 長按訊息跳出底部選單（複製／愛心／收回）。
   App 裡其他地方一律不能複製（11/19 防外流），只有 SNS 私訊（跟 TIE）可以用選單複製 */
let snLpT=null;
function snDmSheet(el){ const me=snMeId(), oid=el.dataset.v, i=+el.dataset.i, L=S.get(dmKey(me,oid),[])||[], x=L[i]; if(!x||x.del) return;
  ui.copyText=x.text||""; ui.snDmLp={oid,i,ts:x.ts,from:x.from}; const liked=(x.lk||[]).includes(me), items=[];
  if(x.text&&!x.mid&&!x.post) items.push(["複製","tCopy"]);
  items.push([liked?"收回愛心":"傳愛心","snDmLk"]);
  if(x.from===me) items.push(["收回訊息","snDmUn",'class="dg"']);
  iosSheet(items); try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){} }
document.addEventListener("touchstart",e=>{ const el=e.target.closest&&e.target.closest("[data-snlp]"); if(!el) return; clearTimeout(snLpT); snLpT=setTimeout(()=>{ ui.snLpAt=Date.now(); snDmSheet(el); },550); },{passive:true});
["touchend","touchmove","touchcancel"].forEach(k=>document.addEventListener(k,()=>clearTimeout(snLpT),{passive:true}));
document.addEventListener("contextmenu",e=>{ const el=e.target.closest&&e.target.closest("[data-snlp]"); if(!el) return; e.preventDefault(); snDmSheet(el); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="snDmTap"&&ui.snLpAt&&Date.now()-ui.snLpAt<700){ e.stopImmediatePropagation(); return; }   /* 長按放開時不要算成點一下 */
  if(a!=="snDmLk"&&a!=="snDmUn") return; e.stopImmediatePropagation(); const P=ui.snDmLp; layer.innerHTML=""; if(!P) return; const me=snMeId(), key=dmKey(me,P.oid);
  const go=()=>mkEdit(key,v=>{ const L=(v||[]).slice(), j=L[P.i]&&L[P.i].ts===P.ts&&L[P.i].from===P.from?P.i:L.findIndex(y=>y.ts===P.ts&&y.from===P.from); if(j<0) return false; const x={...L[j]};
      if(a==="snDmLk"){ const lk=(x.lk||[]).slice(), k=lk.indexOf(me); if(k>=0) lk.splice(k,1); else lk.push(me); x.lk=lk; }
      else { if(x.from!==me) return false; x.del=1; x.text=""; delete x.mid; delete x.post; delete x.lk; }
      L[j]=x; return {v:L}; }).then(r=>{ if(r===false) toast("找不到這則訊息"); else if(a==="snDmUn") toast("已收回"); render(); },()=>toast("網路不穩，再試一次"));
  if(a==="snDmUn") ask("收回這則訊息？對方會看到「收回了一則訊息」。",go,{ok:"收回",title:"收回訊息"}); else go(); },true);
