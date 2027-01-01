/* =========================================================
   試玩訊息（/try 頁面的訪客傳給示範偶像 LUMI 的 TIE）
   ・每位訪客一份：daisuki_try_<匿名帳號>＝{nick,msgs:[{id,from:"fan"|"idol",text,ts,by,byName}]}
   ・四位管理員都看得到，誰有空誰回；回覆會以 LUMI 的身分出現在訪客那邊
   ========================================================= */
const TRY_IDOL="LUMI";
/* 訪客訊息放在媒體伺服器（haechu-media Worker 的 /try），管理員登入後每 20 秒抓一次 */
let TRYW=null, TRYT=0;
async function tryFetch(force){ try{ if(!HB_ON||!HB.tok||!MEDIA_URL||!isAdminAcct()) return; if(Date.now()-TRYT<(force?4000:20000)) return; TRYT=Date.now();
  const r=await fetch(MEDIA_URL+"/try",{headers:{Authorization:"Bearer "+HB.tok},cache:"no-store"}); if(!r.ok) return; const L=await r.json(); const before=JSON.stringify(TRYW); TRYW=Array.isArray(L)?L:[]; if(JSON.stringify(TRYW)!==before){ hbSoon(); if(ui.tryOpenK&&document.getElementById("tryBody")) tryChat(ui.tryOpenK); } }catch(e){} }
setInterval(()=>{ if(!document.hidden) tryFetch(); },20000); setTimeout(()=>tryFetch(true),4000);
function tryConvs(){ const out=new Map();
  const old=v=>{ const F=v.msgs.filter(m=>m.from==="fan").sort((a,b)=>a.ts-b.ts), n=Date.now(); return F.length?n-F[0].ts>864e5+36e5:false; };   /* 11/25 第一則之後 24 小時能傳，再過 1 小時消失（伺服器那邊同時刪掉） */
  (TRYW||[]).forEach(v=>{ if(v&&v.id&&Array.isArray(v.msgs)&&v.msgs.length&&!old(v)) out.set("w:"+v.id,v); });
  const ks=new Set(); try{ Object.keys(localStorage).forEach(k=>{ if(k.startsWith("daisuki_try_")) ks.add(k); }); }catch(e){} Object.keys(mem||{}).forEach(k=>{ if(k.startsWith("daisuki_try_")) ks.add(k); }); try{ Object.keys(HB.ver||{}).forEach(k=>{ if(k.startsWith("daisuki_try_")) ks.add(k); }); }catch(e){}
  ks.forEach(k=>{ const v=S.get(k,null); if(v&&Array.isArray(v.msgs)&&v.msgs.length&&!old(v)) out.set(k,v); });
  return [...out.entries()].map(([k,v])=>{ const L=v.msgs.slice().sort((a,b)=>a.ts-b.ts), last=L[L.length-1]; return {k,nick:v.nick||"訪客",msgs:L,last,wait:last.from==="fan"}; }).sort((a,b)=>b.last.ts-a.last.ts); }
const tryGet=k=>{ if(k.startsWith("w:")){ const id=k.slice(2); return (TRYW||[]).find(v=>v.id===id)||null; } return S.get(k,null); };
const tryUnread=()=>{ try{ return isAdminAcct()?tryConvs().filter(c=>c.wait).length:0; }catch(e){ return 0; } };
function viewTryInbox(){ const C=tryConvs();
  return `<main class="page"><p class="reach" style="margin:4px 2px 12px">訪客在試玩頁（${esc(location.origin+location.pathname.replace(/[^/]*$/,""))}try/）傳給 ${TRY_IDOL} 的訊息。四位管理員都看得到，你的回覆會以 ${TRY_IDOL} 的身分出現。訪客從第一則開始 24 小時內都能傳，再過 1 小時對話自動刪掉。</p>
    ${C.length?`<section class="card">${C.map(c=>`<button class="list-btn try-row" data-a="tryOpen" data-v="${esc(c.k)}"><span class="try-rl"><b>${esc(c.nick)}</b><small>${c.last.from==="fan"?"":"你們："}${esc(String(c.last.text).slice(0,40))}・${ago(c.last.ts)}</small></span><span class="r">${c.wait?`<em class="t-cnt">待回覆</em>`:"已回覆"}</span></button>`).join("")}</section>`:`<section class="card uni-empty">還沒有訪客傳訊息</section>`}</main>`; }
/* 管理員看試玩對話：跟 App 裡藝人端的 TIE 聊天室一模一樣（不含側邊抽屜）：訪客＝FROM FAN 在左邊，管理員以 LUMI 的身分＝紫色泡泡在右邊 */
function tryChat(k){ const v=tryGet(k); if(!v) return; ui.tryOpenK=k; const L=(v.msgs||[]).slice().sort((a,b)=>a.ts-b.ts), nick=v.nick||"訪客";
  let lastDay=""; const body=L.map(m=>{ const d=dayLabel(m.ts); let sep=""; if(d!==lastDay){ sep=`<div class="t-day"><span>${d}</span></div>`; lastDay=d; }
    if(m.from==="idol") return sep+`<div class="t-me"><div class="t-meta">${m.byName?`<em class="try-by">${esc(m.byName)}</em>`:""}<span>${timeHM(m.ts)}</span></div><div class="t-mecol"><div class="t-b me">${esc(m.text)}</div></div></div>`;
    return sep+`<div class="t-art"><span class="fan-av">${mascot("try:"+(v.id||k))}</span>
      <div class="t-art-c"><div class="t-art-n"><span class="from-fan">FROM FAN</span><b class="a-nick">${esc(nick)}</b><span class="try-tag">試玩</span></div>
      <div class="t-bw"><div class="t-b">${esc(m.text)}</div><span class="t-meta2"><span class="t-time">${timeHM(m.ts)}</span></span></div></div></div>`; }).join("");
  const wait=L.length&&L[L.length-1].from==="fan";
  setLayer(`<div class="tiei try-tie">${thChatBg("t-bgl")||`<div class="t-bgl t-default"></div>`}<header class="t-rh t-rh-art"><div class="t-rh-row"><button class="t-ib" data-a="tCloseLayer" aria-label="返回">${TI.back}</button><h3>${esc(TRY_IDOL)}</h3><div class="t-rh-r"></div></div></header>
    <main class="t-msgs" id="tryBody">${body||`<p class="t-none">還沒有訊息</p>`}<p class="t-wait">${wait?`${esc(nick)} 正在等你的訊息`:`以 ${esc(TRY_IDOL)} 的身分回覆 ${esc(nick)}`}</p><div id="tryEnd"></div></main>
    <form class="t-foot try-f" data-k="${esc(k)}"><div class="t-inp"><textarea rows="1" class="ag" id="tryIn" maxlength="300" autocomplete="off" placeholder="以 ${esc(TRY_IDOL)} 的身分回覆 ${esc(nick)}" aria-label="輸入訊息"></textarea></div><button class="t-send" id="trySend" type="submit" aria-label="送出">${TI.send}</button></form></div>`,"try");
  setTimeout(()=>{ const b=layer.querySelector(".try-tie"); if(b) b.scrollTop=b.scrollHeight; },30); }
/* 從手機推播點進來：直接到那則通知的頁面（跟在 App 的通知頁點它一模一樣）
   ・sw.js 收到點擊：App 開著 → 傳訊息過來；App 沒開 → 打開 App 時網址帶 ?nid=（通知代號） */
let PUSH_OPEN=null;
function pushOpenRun(){ const o=PUSH_OPEN; if(!o) return true; if(!session()||ui.resuming||ui.authBusy) return false; if(HB_ON&&!HB.pulled) return false;
  if(o.open&&String(o.open).startsWith("try:")){ if(!isAdminAcct()){ PUSH_OPEN=null; return true; } const k="w:"+String(o.open).slice(4); if(!tryGet(k)){ tryFetch(true); return false; } PUSH_OPEN=null; layer.innerHTML=""; tryChat(k); return true; }
  if(o.path&&/^#\/[^ ]*[?&]s=(ww|kms)(&|$)/.test(o.path)){ PUSH_OPEN=null; layer.innerHTML=""; navTo(o.path); return true; }   /* 12/26 狼人殺：直接進桌子，不用等通知列表同步（最久會等 15 秒） */
  const n=o.id&&S.get(K.notifs,[]).find(x=>x.id===o.id); if(!n) return false;
  PUSH_OPEN=null; layer.innerHTML=""; const w=document.createElement("div"); w.hidden=true; w.innerHTML=`<button type="button" ${nfAttrs(n)}></button>`; document.body.appendChild(w); w.firstElementChild.click(); w.remove(); return true; }
function pushOpen(o){ if(!o||!(o.id||o.open||o.path)) return; PUSH_OPEN={...o,t0:Date.now()}; let k=0;
  const tick=()=>{ if(!PUSH_OPEN||pushOpenRun()) return; if(Date.now()-PUSH_OPEN.t0>15000){ const p=PUSH_OPEN.path; PUSH_OPEN=null; if(p&&/^#\//.test(p)&&session()) navTo(p); return; }
    if(++k%4===0){ try{ if(HB_ON&&HB.tok) hbSoon(); }catch(e){} } setTimeout(tick,700); }; tick(); }
try{ if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message",e=>{ const d=e.data&&e.data.hcOpen; if(d) pushOpen(d); }); }catch(e){}
(function(){ const q=new URLSearchParams(location.search), id=q.get("nid"), op=q.get("nop"), p=q.get("np"); if(!(id||op||p)) return;
  try{ history.replaceState(history.state,"",location.pathname+location.hash); }catch(e){} setTimeout(()=>pushOpen({id,open:op,path:p}),0); })();
document.addEventListener("input",e=>{ if(e.target.id!=="tryIn") return; const b=document.getElementById("trySend"); if(b) b.classList.toggle("on",!!e.target.value.trim()); e.target.style.height="auto"; e.target.style.height=Math.min(110,e.target.scrollHeight)+"px"; });
document.addEventListener("keydown",e=>{ if(e.target.id==="tryIn"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){ e.preventDefault(); const f=e.target.closest("form"); if(f) f.requestSubmit(); } });
document.addEventListener("submit",e=>{ const f=e.target.closest&&e.target.closest(".try-f"); if(!f) return; e.preventDefault(); const i=f.querySelector("textarea,input"), tx=(i.value||"").trim(); if(!tx) return; const k=f.dataset.k;
  if(k.startsWith("w:")){ const id=k.slice(2); i.value=""; i.disabled=true;
    fetch(MEDIA_URL+"/try/"+id+"?a=reply",{method:"POST",headers:{Authorization:"Bearer "+HB.tok,"Content-Type":"application/json"},body:JSON.stringify({text:tx})}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(v=>{ TRYW=(TRYW||[]).filter(x=>x.id!==id).concat([{id,...v}]); hbSoon(); tryChat(k); }).catch(er=>{ i.disabled=false; i.value=tx; toast(er===404||er===405?"媒體伺服器還沒更新，請先重新部署 haechu-media":"沒有送出，請再試一次"); }); return; }
  const v=S.get(k,null)||{msgs:[]};
  const me=myEmail(), nm=(ACCOUNTS[me]||{}).name||(session()||{}).name||"管理員"; S.set(k,{...v,msgs:[...(v.msgs||[]),{id:"i"+Date.now().toString(36),from:"idol",text:tx,ts:Date.now(),by:me,byName:nm}]}); try{ hbSoon(); }catch(x){} tryChat(k); },true);
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; if(t.dataset.a==="tryOpen"){ e.stopImmediatePropagation(); tryChat(t.dataset.v); } },true);
const MHEAL={};
async function mediaHeal(){ try{ if(!HB_ON||!HB.tok||sbxOn()||!MEDIA_URL) return; const ids=new Set();
  (S.get(K.vods,[])||[]).forEach(v=>{ if(v&&v.mid) ids.add(v.mid); if(v&&v.thumb) ids.add(v.thumb); });
  (S.get(K.debut,[])||[]).forEach(x=>{ [x.mv,x.mvt].forEach(m=>{ if(m&&m.mid) ids.add(m.mid); }); });
  try{ (getCbr()||[]).forEach(x=>{ [x.mv,x.mvt].forEach(m=>{ if(m&&m.mid) ids.add(m.mid); }); }); }catch(e){}
  (S.get(K.posts,[])||[]).forEach(p=>(p.media||[]).forEach(m=>{ if(m.mid) ids.add(m.mid); if(m.thumb) ids.add(m.thumb); }));   /* 貼文的照片／影片也一起檢查 */
  try{ (snDB().posts||[]).forEach(p=>(p.media||[]).forEach(m=>{ if(m.mid) ids.add(m.mid); if(m.poster) ids.add(m.poster); })); }catch(e){}
  for(const id of ids){ if(MHEAL[id]) continue; MHEAL[id]=1; if(!(await idbHas(id))&&!memBlobs[id]) continue;
    let st=0; try{ st=(await fetch(MEDIA_URL+"/media/"+encodeURIComponent(id),{method:"HEAD"})).status; }catch(e){ continue; }
    if(st!==404) continue; try{ const r2=await fetch(HB_URL+"/storage/v1/object/public/media/"+encodeURIComponent(id),{method:"HEAD"}); if(r2.ok) continue; }catch(e){}
    const b=await MDB.get(id); if(b){ const ok=await hbUpload(id,b); if(ok) toast("已補傳影片，其他人現在也看得到了"); } } }catch(e){} }
setTimeout(mediaHeal,15e3); setInterval(mediaHeal,3*60e3);
/* 團社群 Feed：只有藝人貼文（官方宣傳在 Media 的專輯分區） */
function grpArtMix(gid,art,n){ const L=art.map(p=>({ts:p.ts||0,h:()=>postCard(p)})).sort((a,b)=>b.ts-a.ts); setTimeout(()=>document.querySelectorAll(".cp-vid img[data-mid]:not([data-hyd])").forEach(memHyd),0); return (n?L.slice(0,n):L).map(o=>o.h()).join(""); }
/* 動態：藝人動態和公司官方貼文照時間排在一起 */

/* 置頂大卡用：最近 7 天的官方貼文（有照片的） */
const coPinList=()=>{ const now=Date.now(); return coFeed("",false).filter(x=>x.k!=="ann"&&now-x.ts<7*864e5).map(x=>x.k==="news"?{id:x.id,ts:x.ts,text:`${coInfo(x.co).n}｜${x.news.title}`,img:x.news.img||""}:x.k==="note"?{id:x.id,ts:x.ts,text:`${coInfo(x.co).n}｜${x.note.title}`,img:""}:({id:x.id,ts:x.ts,text:`${coInfo(x.src.co).n}｜${coCap(x.src.co,x.k,x.src,x).t}`,img:(x.imgs||[])[0]||(x.k==="sched"&&(x.src.pr||{}).sched)||(x.k==="trk"&&(x.src.pr||{}).trkImg)||x.src.teaser||"",co:x.src.co})); };

/* ---------- 申請表裡的欄位 ---------- */
/* 不是單曲／數位單曲 → 要填曲目表 */
/* 12/31 曲目表圖片不限張數：第一張在 trkImg（舊資料），其他在 trkX */
const trkIm=pr=>[(pr||{}).trkImg,...((pr||{}).trkX||[])].filter(Boolean);
const needsTrk=rt=>!!rt&&!!relCfg(rt).trk;
const promoCheck=f=>needsTrk(f.rtype)&&!String((f.pr||{}).trk||"").split("\n").some(x=>x.trim())?"請填曲目表（一行一首）":"";
/* 曲目表：選了發行型態就接在下面（單曲、數位單曲不用填） */
function promoTrk(f){ const pr=f.pr||(f.pr={time:"18:00",cv:[],vk:"",trk:""}); const img=(u,ex)=>`<button class="db-slot t sm" data-a="prImg" ${ex}>${u?`<img src="${esc(u)}" alt="">`:`<b>＋</b>`}</button>`;
  return `${needsTrk(f.rtype)?`<span class="fs-f-lab">曲目表</span><textarea id="prTrk" class="a-nick-in pr-trk" rows="4" placeholder="輸入文字">${esc(pr.trk||"")}</textarea><div class="db-up4 pr-trks">${trkIm(pr).map((u,i)=>`<span class="pr-tkw">${img((typeof pr.trkP==="object"&&pr.trkP||{})[u]||u,`data-k="trk" data-i="${i}"`)}<button class="pr-tkx" data-a="prTrkDel" data-i="${i}" aria-label="刪除第 ${i+1} 張">${XI}</button></span>`).join("")}${img("",'data-k="trk" aria-label="加曲目表圖片"')}</div>`:""}`; }
const prImgSlot=(u,ex,lab)=>`<button class="db-slot t sm" data-a="prImg" ${ex}>${u?`<img src="${esc(u)}" alt="">`:`<b>＋</b>`}${lab?`<small>${lab}</small>`:""}</button>`;
const prOf=f=>{ const pr=f.pr||(f.pr={time:"18:00",cv:[],vk:"",trk:""}); pr.cv=pr.cv||[]; return pr; };
const prTimeF=f=>`<input id="prTime" class="a-nick-in" type="time" value="${esc(prOf(f).time||"18:00")}">`;
const prSchedF=f=>{ const pr=prOf(f); return `<div class="db-up4 one">${prImgSlot(pr.schedP||pr.sched,'data-k="sched"',"")}</div>`; };
const prCvF=f=>{ const pr=prOf(f); return `${pr.cv.map((v,i)=>`<div class="pr-cv"><div class="pr-cvh"><input id="prCv${i}" class="a-nick-in" maxlength="20" placeholder="版本名稱（例：Film、Digital）" value="${esc(v.n||"")}"><button class="pr-x" data-a="prCvDel" data-i="${i}" aria-label="刪除這個版本">${XI}</button></div><div class="db-up4">${Array.from({length:typeof dbCvN==="function"?dbCvN(f):4},(_,j)=>j).map(j=>prImgSlot((v.phP||[])[j]||(v.ph||[])[j],`data-k="cv" data-i="${i}" data-j="${j}"`,"")).join("")}</div>${(v.ph||[]).some(Boolean)?`<p class="dbx-d pr-cvnm">排程名稱：${dbNmL(f,"concept"+(pr.cv.slice(0,i+1).filter(c=>(c.ph||[]).some(Boolean)).length),v.n?`Concept Photo・${v.n}`:"Concept Photo")}</p>`:""}</div>`).join("")}${pr.cv.length<4?`<button class="btn btn-soft btn-sm pr-add" data-a="prCvAdd">＋ 新增版本</button>`:""}`; };
const prVidF=f=>{ const pr=prOf(f); return `<div class="chips"><button class="chip ${pr.vk==="medley"?"on":""}" data-a="prVk" data-v="medley">Highlight Medley</button><button class="chip ${pr.vk==="film"?"on":""}" data-a="prVk" data-v="film">概念影片</button></div>
    ${pr.vk?`<div class="db-up"><button class="db-slot v" data-a="prVid" aria-label="${pr.vk==="film"?"概念影片":"Highlight Medley"}">${pr.vid?(pr.vidP?`<img src="${esc(pr.vidP)}" alt=""><i>▶</i>`:`<i>▶</i>`):`<b>＋</b>`}${pr.vid?dbNmL(f,pr.vk==="film"?"film1":"medley1",pr.vk==="film"?"Concept Film":"Highlight Medley"):`<small>${pr.vk==="film"?"概念影片":"Highlight Medley"}</small>`}</button></div>`:""}`; };

function promoKeep(f){ const pr=f.pr||(f.pr={time:"18:00",cv:[],vk:"",trk:""}); const v=id=>{ const e=document.getElementById(id); return e?e.value:null; }; const tm=v("prTime"), tk=v("prTrk"); if(tm!=null) pr.time=tm||"18:00"; if(tk!=null) pr.trk=tk; PR_EX.forEach(k=>{ const x=v("prX_"+k); if(x!=null) pr[k]=x; }); (pr.cv||[]).forEach((c,i)=>{ const n=v("prCv"+i); if(n!=null) c.n=n; }); { const n0=v("prAv0"); if(n0!=null&&!(pr.av&&pr.av.length)) pr.av=[{n:""}]; } (pr.av||[]).forEach((c,i)=>{ const n=v("prAv"+i); if(n!=null) c.n=n; }); }
/* 存進申請：預覽用的 blob 網址不存 */
const PR_EX=["album","desc","credit","lyr","sc","fan","intro","t2","spk"];
const promoClean=pr=>pr?{...(pr.fy&&Object.keys(pr.fy).length?{fy:Object.fromEntries(Object.entries(pr.fy).filter(([k,v])=>v&&v.m).map(([k,v])=>{ const r={...v}; delete r._pv; return [k,r]; }))}:{}),...(pr.mv2&&pr.mv2.mid&&String(pr.t2||"").trim()?{mv2:pr.mv2}:{}),...Object.fromEntries(PR_EX.filter(k=>String(pr[k]||"").trim()).map(k=>[k,String(pr[k]).trim()])),time:pr.time||"18:00",sched:pr.sched||"",...(pr.cov?{cov:pr.cov}:{}),...(pr.av&&pr.av.some(x=>String(x.n||"").trim()||x.cov)?{av:pr.av.map(x=>({n:String(x.n||"").trim(),...(x.cov&&!/^blob:/.test(x.cov)?{cov:x.cov}:{})}))}:{}),trk:pr.trk||"",trkImg:trkIm(pr)[0]||"",...(trkIm(pr).length>1?{trkX:trkIm(pr).slice(1)}:{}),cv:(pr.cv||[]).map(c=>({n:c.n||"",ph:(c.ph||[]).filter(Boolean)})).filter(c=>c.ph.length||c.n),vk:pr.vid?pr.vk:"",vid:pr.vk&&pr.vid?pr.vid:null,...(pr.at&&Object.keys(pr.at).length?{at:{...pr.at}}:{}),...(pr.nm&&Object.keys(pr.nm).length?{nm:{...pr.nm}}:{}),...(pr.pc&&Object.keys(pr.pc).length?{pc:Object.fromEntries(Object.entries(pr.pc).filter(([k,v])=>v&&!/^blob:/.test(v)))}:{}),...(pr.pcb&&!/^blob:/.test(pr.pcb)?{pcb:pr.pcb}:{}),...Object.fromEntries(["pcbs","mcf","mcb"].map(k=>[k,Object.fromEntries(Object.entries(pr[k]||{}).filter(([x,v])=>v&&!/^blob:/.test(v)))]).filter(([k,o])=>Object.keys(o).length)),...(pr.stk&&!/^blob:/.test(pr.stk)?{stk:pr.stk}:{})}:null;   /* 12/2 修：小卡卡面以前存申請時被丟掉；加上卡背 */
const promoLoad=pr=>pr?{...JSON.parse(JSON.stringify(pr)),cv:(pr.cv||[]).map(c=>({n:c.n,ph:[...(c.ph||[])]}))}:{time:"18:00",cv:[],vk:"",trk:""};
async function prImgUp(file,mx){ const b=await shrinkImg(file,mx||1600), prev=URL.createObjectURL(b);
  const url=(HB_ON&&await hbImgUrl("promo_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); }); return {url,prev}; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="cpPh"){ e.stopImmediatePropagation(); setLayer(`<div class="ph-view" data-a="tCloseLayer" role="dialog" aria-label="照片"><button class="ph-x" data-a="tCloseLayer" aria-label="關閉">${XI}</button><img src="${esc(t.dataset.v)}" alt=""></div>`,"photo"); return; }
  if(a==="cpVid"){ e.stopImmediatePropagation(); playVideo(t.dataset.v); return; }
  if(a==="cmAlbP"||a==="ofOpen"){ e.stopImmediatePropagation(); ofOpen(t.dataset.v); return; }
  if(a==="ofLk"){ e.stopImmediatePropagation(); ofLike(t.dataset.v); return; }
  if(a==="ofBm"){ e.stopImmediatePropagation(); ofBmT(t.dataset.v); return; }
  if(a==="ofGrp"){ e.stopImmediatePropagation(); layer.innerHTML=""; navTo(grpHash(t.dataset.v,"home")); window.scrollTo(0,0); return; }
  if(!/^pr[A-Z]/.test(a)) return; e.stopImmediatePropagation(); dbKeep(); const f=ui.dbF; if(!f) return; const pr=f.pr||(f.pr=promoLoad(null));
  if(a==="prCvAdd"){ pr.cv.push({n:"",ph:[],phP:[]}); dbReform(); return; }
  if(a==="prAvAdd"){ pr.av=pr.av&&pr.av.length?pr.av:[{n:""}]; if(pr.av.length>=6){ toast("最多 6 個版本"); return; } pr.av.push({n:""}); dbReform(); return; }
  if(a==="prAvDel"){ (pr.av||[]).splice(+t.dataset.i,1); dbReform(); return; }
  if(a==="prTrkDel"){ const L=trkIm(pr); L.splice(+t.dataset.i,1); pr.trkImg=L[0]||""; pr.trkX=L.slice(1); dbReform(); return; }
  if(a==="prCvDel"){ pr.cv.splice(+t.dataset.i,1); dbReform(); return; }
  if(a==="prVk"){ if(pr.vk!==t.dataset.v){ pr.vk=t.dataset.v; pr.vid=null; pr.vidP=""; } dbReform(); return; }
  if(f.busy) return;
  if(a==="prImg"&&t.dataset.k==="trk"){ const at=t.dataset.i==null?-1:+t.dataset.i, inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; if(at<0) inp.multiple=true;
    inp.onchange=async()=>{ const F=[...(inp.files||[])]; if(!F.length) return; let bad=0;
      for(let i=0;i<F.length;i++){ f.busy=F.length>1?`上傳中… ${i+1}／${F.length}`:"上傳中…"; dbReform();
        try{ const {url,prev}=await prImgUp(F[i],0), L=trkIm(pr); if(at>=0&&at<L.length) L[at]=url; else L.push(url); pr.trkImg=L[0]; pr.trkX=L.slice(1); pr.trkP={...(typeof pr.trkP==="object"&&pr.trkP||{}),[url]:prev}; }catch(err){ bad++; } }
      f.busy=""; dbReform(); if(bad) toast(bad===1&&F.length===1?"這張圖讀不出來":`有 ${bad} 張圖讀不出來`); }; pickClick(inp); return; }
  if(a==="prImg"){ const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
    inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; f.busy="上傳中…"; dbReform();
      try{ const k=t.dataset.k, {url,prev}=await prImgUp(f0,k==="stk"?2400:0);
        if(k==="stk"){ pr.stk=url; pr.stkP=prev; } else if(k==="sched"){ pr.sched=url; pr.schedP=prev; } else if(k==="cov"){ pr.cov=url; pr.covP=prev; } else if(k==="avc"){ const x=(pr.av||[])[+t.dataset.i]; if(x){ x.cov=url; x.covP=prev; } } else if(k==="pc"){ pr.pc=pr.pc||{}; pr.pcP=pr.pcP||{}; pr.pc[t.dataset.m]=url; pr.pcP[t.dataset.m]=prev; } else if(k==="pcb"){ pr.pcb=url; pr.pcbP=prev; } else if(k==="pcbs"||k==="mcf"||k==="mcb"){ pr[k]={...(pr[k]||{}),[t.dataset.m]:url}; pr[k+"P"]={...(pr[k+"P"]||{}),[t.dataset.m]:prev}; }
        else { const c=pr.cv[+t.dataset.i]; if(c){ const j=+t.dataset.j; c.ph=c.ph||[]; c.phP=c.phP||[]; c.ph[j]=url; c.phP[j]=prev; } }
        f.busy=""; dbReform(); }catch(err){ f.busy=""; dbReform(); toast("這張圖讀不出來"); } }; pickClick(inp); return; }
  if(a==="prVid"){ const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*";
    inp.onchange=async()=>{ const file=inp.files&&inp.files[0]; if(!file) return; f.busy="影片處理中…"; dbReform();
      try{ const id="vv"+Date.now().toString(36), th=await videoThumb(file); let thumb=null;
        if(th&&th.blob){ thumb=id+"_t"; await MDB.put(thumb,th.blob,true); if(!await hbUpload(thumb,th.blob)) thumb=null; }
        hbUploadBig.on=p=>{ f.busy=`影片上傳中… ${p}%`; const el=document.querySelector(".db-busy"); if(el) el.textContent=f.busy; }; f.busy="影片上傳中…"; dbReform();
        const ok=await hbUpload(id,file); hbUploadBig.on=null; if(!ok){ f.busy=""; dbReform(); return; } memBlobs[id]=file;
        pr.vid={mid:id,thumb,dur:th&&th.dur||0}; pr.vidP=th&&th.blob?URL.createObjectURL(th.blob):""; f.busy=""; dbReform(); }catch(err){ f.busy=""; dbReform(); toast("這部影片讀不出來，換一部試試"); } }; pickClick(inp); return; }
},true);

/* ---------- 專輯跟著發行：發行前 SHOP 看不到 ---------- */
const relSrcOf=a=>a&&a.rel?promoSrcs().find(s=>s.id===a.rel):null;
const albumOn=a=>{ if(!a||!a.rel) return true; const s=relSrcOf(a); if(!s) return true; const r=promoPlan(s).find(x=>x.k==="rel"); return Date.now()>=(r?r.ts:s.day); };
function aeRelHtml(a){ const L=promoSrcs().filter(s=>s.gid===a.gid&&(s.day>Date.now()||s.id===a.rel)); if(!L.length&&!a.rel) return "";
  return `<section class="ae-v"><div class="ae-vh"><b>上架時間</b></div><div class="chips"><button class="chip ${a.rel?"":"on"}" data-a="aeRel" data-v="">現在就上架</button>${L.map(s=>`<button class="chip ${a.rel===s.id?"on":""}" data-a="aeRel" data-v="${s.id}">跟著${s.k==="db"?"出道":"回歸"}・${mdTxt(s.day)}</button>`).join("")}</div></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="aeRel"]'); if(!t) return; e.stopImmediatePropagation(); const a=aeA(); if(!a) return; const L=S.get(K.albums2,[]), x=L.find(y=>y.id===a.id); if(!x) return; if(t.dataset.v) x.rel=t.dataset.v; else delete x.rel; S.set(K.albums2,L); a.rel=x.rel; layer.querySelectorAll('[data-a="aeRel"]').forEach(b=>b.classList.toggle("on",(b.dataset.v||"")===(x.rel||""))); toast(x.rel?"發行那一刻才會上架":"已上架"); },true);

/* ---------- 公司官方帳號：新聞（晚 10 分鐘轉發）、人事公告、公司頁 ---------- */
const CO_NOTE="daisuki_co_notice";   /* 管理員發的人事公告：{id,co,gid,mid,kind,title,body,ts} */
const coNotes=()=>(S.get(CO_NOTE,[])||[]).filter(x=>x&&x.id);
const coOfGid=gid=>(groupOf(gid)||{}).co||"";
const coHead=(co,ts)=>!co?`<div class="post-head">${coAv("")}<div class="who"><b>${esc(APP_NAME)} ${I.verified} <span class="badge">官方</span></b><span>${ymdhm(ts)}</span></div></div>`:`<div class="post-head"><button class="co-go" data-a="coPage" data-v="${esc(co)}" aria-label="${esc(coInfo(co).n)}">${coAv(co)}</button><button class="who co-go" data-a="coPage" data-v="${esc(co)}"><b>${esc(coInfo(co).n)} ${I.verified} <span class="badge">官方</span></b><span>${ymdhm(ts)}</span></button></div>`;
function coNewsPosts(){ const now=Date.now(), H=S.get(K.newsHide,{})||{}, E=S.get(K.newsEd,{})||{}; let N=[]; try{ N=newsAuto(true); }catch(e){}
  return N.filter(n=>n.co&&!n.np&&n.tag!=="hr"&&!H[n.id]&&n.ts0<=now).map(n=>{ const e=E[n.id], nn=e?{...n,...e}:n; return {k:"news",id:"cn_"+n.id,ts:n.ts0,news:nn,co:n.co,out:n.ts<=now}; }); }
const coNotePosts=()=>coNotes().filter(x=>x.ts<=Date.now()).map(x=>({k:"note",id:"cnt_"+x.id,ts:x.ts,note:x,co:x.co}));
const coOfPost=x=>x.co||(x.src&&x.src.co)||"";
/* HAECHU 的出道／回歸預告公告：算是那間公司發的 */
function annCo(a){ const t=String(a.text||""); if(a.pre==="db"||/出道預告｜/.test(t)){ const x=getDebut().find(y=>(a.ref&&y.id===a.ref)||y.annId===a.id)||getDebut().find(y=>t.includes(`「${y.name}」`)); return x?(coOfGid(x.gid)||x.co||""):""; }
  if(a.pre==="cb"||/回歸預告｜/.test(t)){ const P=getMShow().pre||[], p=P.find(y=>y.id===a.ref)||P.find(y=>t.includes(`《${y.title}》`)), c=getCbr().find(y=>y.id===(p&&p.req)); return p?coOfGid(p.gid):c?coOfGid(c.gid):""; } return ""; }
/* 預告公告是哪一筆出道／回歸 */
function annSrc(a){ const L=promoSrcs(true), t=String(a.text||""); if(a.pre==="db"||/出道預告｜/.test(t)){ const x=getDebut().find(y=>(a.ref&&y.id===a.ref)||y.annId===a.id)||getDebut().find(y=>t.includes(`「${y.name}」`)); return x?L.find(s=>s.id===x.id)||null:null; }
  const P=getMShow().pre||[], p=P.find(y=>y.id===a.ref)||P.find(y=>t.includes(`《${y.title}》`)); return p?L.find(s=>s.id===p.req)||null:null; }
const coAnnPosts=()=>getAnns().map(a=>({k:"ann",id:"ca_"+a.id,ts:a.ts,ann:a,co:annCo(a)})).filter(x=>x.co);
/* 全部官方貼文（all＝公司頁要看全部歷史） */
function coFeed(co,all){ const now=Date.now(); return [...promoSrcs(all).flatMap(promoPlan).filter(x=>x.ts<=now),...coNewsPosts(),...coNotePosts(),...coAnnPosts()].filter(x=>coOfPost(x)&&(!co||coOfPost(x)===co)).sort((a,b)=>b.ts-a.ts); }
const newsBase=()=>route().role==="artist"?"#/artist?tab=foc&p=news":"#/fan/core?p=news";
function coNewsCard(x){ const n=x.news, p=String(n.body||"").split(/\n+/).map(s=>s.trim()).filter(Boolean)[0]||"";
  return `<article class="card post cp" id="post-${x.id}">${coHead(x.co,x.ts)}<p class="cp-t">${esc(n.title)}</p>${p?`<p class="cp-x cp-clip">${esc(p)}</p>`:""}${n.img?(x.out?`<button class="cp-img cp-nimg" data-a="newsOpen" data-v="${esc(n.id)}" data-b="${newsBase()}"><img src="${esc(n.img)}" alt="" loading="lazy"></button>`:`<span class="cp-img cp-nimg"><img src="${esc(n.img)}" alt="" loading="lazy"></span>`):""}${x.out?`<button class="cp-more" data-a="newsOpen" data-v="${esc(n.id)}" data-b="${newsBase()}">閱讀全文 ›</button>`:""}</article>`; }
function coNoteCard(x){ const n=x.note;
  return `<article class="card post cp" id="post-${x.id}">${coHead(x.co,x.ts)}<p class="cp-t">${esc(n.title)}</p><p class="cp-x cp-body">${esc(n.body||"")}</p></article>`; }
/* LOVE 動態最上面：公司官方公告（置頂，左右滑） */
/* LOVE 動態置頂：只放最新的那一則（當天發什麼就是什麼）；排程表只在公司頁看 */
/* 公司頁：歷來公告＋旗下藝人（只列 App 裡的團） */
function openCoPage(co,tab){ const c=coInfo(co), G=GROUPS.filter(g=>g.co===co&&!getDebut().some(x=>x.gid===g.id&&x.status==="pre")), t=tab||"ann";
  const ann=coFeed(co,true), fan=route().role==="fan", artist=route().role==="artist", open=ui.coOpen||{};
  const ic=(h,svg,l)=>h?`<button class="copg-ib" data-a="coLink" data-v="${esc(h)}" aria-label="${l}">${svg}</button>`:"";
  const snsH=m=>(fan?"#/fan/sns":artist?"#/artist/sns":"")&&`${fan?"#/fan/sns":"#/artist/sns"}?p=profile&id=${encodeURIComponent("m:"+m)}`, wk=id=>wkHash(id);
  const row=(m,solo,gid)=>`<div class="copg-r"><span class="av sm" style="background:${grad(MEMBERS[m].g||0)}">${mAvIn(m)}</span><b>${esc(stageNm(m))}</b><span class="copg-ics">${solo&&fan?ic("#/fan/grp?id="+gid,CO_IC.cm,"社群"):""}${fan?ic("#/fan/chat?m="+m,CO_IC.tie,"TIE"):""}${(fan||artist)&&!snLockOf(m)?ic(snsH(m),CO_IC.sns,"SNS"):""}${ic(wk("m:"+m),CO_IC.wk,"SKpedia")}</span></div>`;
  const art=G.map(g=>{ const ms=grpMembers(g.id).filter(m=>MEMBERS[m]&&!MEMBERS[m].official);
    return `<section class="card copg-g ${open[g.id]?"open":""}"><button class="copg-gh" data-a="coGx" data-v="${g.id}" aria-expanded="${open[g.id]?"true":"false"}"><span class="av" style="background:${grad(g.g||0)}">${gPhoto(g.id)?`<img src="${esc(gPhoto(g.id))}" alt="">`:esc(g.name[0])}</span><span class="copg-gt"><b>${esc(g.name)}</b><small>${g.solo?"SOLO":`${ms.length} 位成員`}</small></span><i class="copg-chev">${CO_IC.chev}</i></button>
      <div class="copg-x"><div class="copg-xi">${g.solo?(ms[0]?`<div class="copg-r ctr"><span class="copg-ics">${fan?ic("#/fan/grp?id="+g.id,CO_IC.cm,"社群"):""}${fan?ic("#/fan/chat?m="+ms[0],CO_IC.tie,"TIE"):""}${(fan||artist)&&!snLockOf(ms[0])?ic(snsH(ms[0]),CO_IC.sns,"SNS"):""}${ic(wk("m:"+ms[0]),CO_IC.wk,"SKpedia")}</span></div>`:""):`<div class="copg-r ctr"><span class="copg-ics">${fan?ic("#/fan/grp?id="+g.id,CO_IC.cm,"社群"):""}${ic(wk("g:"+g.id),CO_IC.wk,"SKpedia")}</span></div>${ms.map(m=>row(m,false,g.id)).join("")}`}</div></div></section>`; }).join("");
  setLayer(`<div class="tiei copg"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>${esc(c.n)}</b><span class="sh-sp"></span></header>
    <div class="tiei-body"><div class="copg-hd">${coAv(co,"lg")}<b>${esc(c.n)} ${I.verified}</b><small>官方帳號・${G.length} 組藝人</small></div>
      <div class="chips copg-tabs"><button class="chip ${t==="ann"?"on":""}" data-a="coTab" data-v="ann" data-c="${esc(co)}">公告</button><button class="chip ${t==="art"?"on":""}" data-a="coTab" data-v="art" data-c="${esc(co)}">藝人</button></div>
      ${t==="ann"?(ann.length?ann.map(coPostCard).join(""):`<p class="me-none">還沒有公告</p>`):(art||`<p class="me-none">還沒有藝人</p>`)}</div></div>`,"copg"); }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="coPage"){ e.stopImmediatePropagation(); openCoPage(t.dataset.v); return; }
  if(a==="coTab"){ e.stopImmediatePropagation(); const y=(layer.querySelector(".tiei-body")||{}).scrollTop||0; openCoPage(t.dataset.c,t.dataset.v); return; }
  if(a==="coGx"){ e.stopImmediatePropagation(); const id=t.dataset.v; ui.coOpen={...(ui.coOpen||{}),[id]:!(ui.coOpen||{})[id]}; const s=t.closest(".copg-g"); if(s){ s.classList.toggle("open",!!ui.coOpen[id]); t.setAttribute("aria-expanded",ui.coOpen[id]?"true":"false"); } return; }
  if(a==="coLink"){ e.stopImmediatePropagation(); { const m=/^#\/fan\/chat\?m=([^&]+)$/.exec(t.dataset.v); if(m&&tieGate(decodeURIComponent(m[1]))) return; } layer.innerHTML=""; navTo(t.dataset.v); window.scrollTo(0,0); return; }
  if(a==="newsOpen"&&t.closest("#layer")) setTimeout(()=>{ layer.innerHTML=""; },0);   /* 公司頁裡按「閱讀全文」：先把公司頁關掉 */
},true);
/* 多張照片滑動時，下面的小點跟著動 */
document.addEventListener("scroll",e=>{ const r=e.target; if(!r.classList||!r.classList.contains("cp-swr")) return; const i=Math.round(r.scrollLeft/Math.max(1,r.clientWidth)); r.parentNode.querySelectorAll(".cp-swd i").forEach((d,j)=>d.classList.toggle("on",i===j)); },true);
