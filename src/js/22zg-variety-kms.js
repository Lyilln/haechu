/* 12/28 綜藝・蒙面歌王（복면가왕）：想唱的人（藝人、粉絲都可以）上傳音檔、戴面具唱，大家投票＋猜是誰
   ・報名幾天 → 每天晚上 8 點一場對決（投票到隔天 8 點）→ 輸的人摘面具，贏的人守擂台 → 最後留下的是歌王
   ・是誰、音檔網址都鎖在 x 裡（kmsSeal），揭面前畫面上任何地方都不顯示，管理員也一樣；報名只有本人自己看得到
   ・變聲：雲端存原音，揭面前播放時才在手機上變聲；揭面後放原音
   ・存在 daisuki_kms：{on,cur,old}。先只有管理員看得到（on 打開才給大家）
   ・圖：co/vs/kms/m1~m8（面具）、stage（舞台）、poster（海報） */
const KMS_K="daisuki_kms", KMS_NAME="蒙面歌王", KMS_IV="1231", KMS_MAX=8, KMS_MIN=3, KMS_H=20, KMS_LEN=180, KMS_D=864e5;
const KMS_MK=["兔子","狐狸","黑貓","蝴蝶","月亮","星星","玫瑰","孔雀"];
const kmsRS=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("s")==="kms"; }catch(e){ return false; } };
const kmsDb=()=>S.get(KMS_K,{})||{};
const kmsAdm=()=>wwAdm(), kmsSee=()=>!!kmsDb().on||kmsAdm();
const kmsMe=()=>myEmail();
const kmsEp=()=>ui.kmsDm||kmsDb().cur||null;
function kmsEdit(fn){ if(ui.kmsDm){ const e=JSON.parse(JSON.stringify(ui.kmsDm)), o=fn(e); if(!o) return Promise.resolve(false); ui.kmsDm=o; return Promise.resolve(true); }
  if(!wwNet()){ toast("還沒連上網路，等一下再試"); return Promise.resolve(false); }
  return mkEdit(KMS_K,v=>{ const d=v?JSON.parse(JSON.stringify(v)):{}, o=d.cur&&fn(d.cur); if(!o) return false; d.cur=o; return {v:d}; }).catch(()=>{ toast("沒有存到，再按一次"); return false; }); }
const kmsDbEdit=fn=>{ if(!wwNet()){ toast("還沒連上網路，等一下再試"); return Promise.resolve(false); } return mkEdit(KMS_K,v=>{ const d=v?JSON.parse(JSON.stringify(v)):{}, o=fn(d); return o?{v:o}:false; }).catch(()=>{ toast("沒有存到，再按一次"); return false; }); };
/* ---------- 上鎖 ---------- */
function kmsXor(B,key){ const o=new Uint8Array(B.length); let h=strHash(key)>>>0||7; for(let i=0;i<B.length;i++){ h=(Math.imul(h,1664525)+1013904223)>>>0; o[i]=B[i]^(h>>>24); } return o; }
const kmsSeal=(o,key)=>{ const b=kmsXor(new TextEncoder().encode(JSON.stringify(o)),key); let s=""; b.forEach(x=>{ s+=String.fromCharCode(x); }); return btoa(s); };
const kmsOpen=(s,key)=>{ try{ const t=atob(s), b=new Uint8Array(t.length); for(let i=0;i<t.length;i++) b[i]=t.charCodeAt(i); return JSON.parse(new TextDecoder().decode(kmsXor(b,key))); }catch(e){ return {}; } };
const kmsX=e=>e&&e.x?kmsOpen(e.x,e.id):{u:e&&e.u,url:e&&e.url};
const kmsMine=(ep,u=kmsMe())=>ep?ep.e.find(e=>kmsX(e).u===u)||null:null;
const kmsNo=ep=>ep.n?`第 ${ep.n} 集`:"試演";
const kmsE=(ep,id)=>ep.e.find(e=>e.id===id);
/* ---------- 人 ---------- */
const kmsNm=u=>{ if(/^demo:/.test(u)){ const m=MEMBERS[u.slice(5)]; return m?m.name:"示範"; } const a=ACCOUNTS[u]||{}, m=a.member&&MEMBERS[a.member]; return m?m.name:(S.get(K.nicks,{})||{})[u]||a.name||acctUser(u)||"?"; };
const kmsPh=u=>{ try{ const m=/^demo:/.test(u)?u.slice(5):(ACCOUNTS[u]||{}).member; if(m&&MEMBERS[m]) return mPhoto(m)||""; const x=snUser(u); return x&&x.av||""; }catch(e){ return ""; } };
const kmsAv=(u,c="")=>{ const p=kmsPh(u); return `<span class="kms-av ${c}" style="background:${grad(strHash(u)%6)}">${p?`<i style="background-image:url('${esc(p)}')"></i>`:esc((kmsNm(u)||"?")[0])}</span>`; };
const kmsImg=m=>`co/vs/kms/m${m}.webp?v=${KMS_IV}`, kmsMask=(m,c="")=>kmgHtml(m,c);
/* ---------- 時間（台灣晚上 8 點） ---------- */
const kms20=(ts,min=6*36e5)=>{ let t=Math.floor((ts+8*36e5)/KMS_D)*KMS_D+KMS_H*36e5-8*36e5; while(t<ts+min) t+=KMS_D; return t; };
const kmsCd=ts=>{ const s=Math.max(0,Math.floor((ts-Date.now())/1000)), h=Math.floor(s/3600); return h>=48?`${Math.floor(h/24)} 天`:`${h}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`; };
const kmsWhen=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`; };
/* ---------- 節目往前走：時間到了，誰的手機先看到誰算，算出來都一樣 ---------- */
const kmsNew=(n,days,now)=>({id:"kms"+now.toString(36),n,ph:"in",ts:now,inEnd:kms20(now+(days-1)*KMS_D),e:[],ord:[],h:[],v:{},g:{}});
function kmsShow(e){ if(!e||!e.x) return; const x=kmsX(e); e.u=x.u; e.url=x.url; delete e.x; delete e.nx; }
function kmsStart(ep,now){ ep.ord=ep.e.map(e=>e.id).sort((a,b)=>strHash(ep.id+a)-strHash(ep.id+b)||(a<b?-1:1)); ep.ph="on"; ep.a=ep.ord[0]; ep.b=ep.ord[1]; ep.k=0; ep.v={}; ep.at=now; ep.end=kms20(now); return ep; }
function kmsClose(ep,now){ const V=Object.values(ep.v||{}), va=V.filter(x=>x===ep.a).length, vb=V.filter(x=>x===ep.b).length;
  const w=va>vb?ep.a:vb>va?ep.b:ep.k?ep.a:(strHash(ep.id+"t")%2?ep.a:ep.b), l=w===ep.a?ep.b:ep.a;   /* 平手：守擂台的留下；第一場平手由系統抽 */
  ep.h.push({a:ep.a,b:ep.b,w,l,va,vb,t:now,...(va===vb?{tie:1}:{})}); kmsShow(kmsE(ep,l)); ep.k++; ep.v={}; const nx=ep.ord[ep.k+1], W=kmsE(ep,w);
  if(!nx){ ep.ph="done"; ep.king=w; ep.end=now; kmsShow(W); return ep; }
  if(W&&W.nx){ const n=W.nx, x=kmsX(W); W.x=kmsSeal({u:x.u,url:n.x?kmsOpen(n.x,W.id).url:x.url},W.id); W.sg=n.sg; W.vc=n.vc; delete W.nx; }   /* 贏的人事先準備的下一首 */
  ep.a=w; ep.b=nx; ep.at=now; ep.end=kms20(now); return ep; }
const kmsDue=(ep,now)=>!!ep&&(ep.ph==="in"?now>=ep.inEnd:ep.ph==="on"&&now>=ep.end);
function kmsStep(ep,now){ if(!kmsDue(ep,now)) return false; if(ep.ph==="in"){ if(ep.e.length>=KMS_MIN) return kmsStart(ep,now); ep.inEnd=kms20(now); ep.ext=(ep.ext||0)+1; return ep; } return kmsClose(ep,now); }
let kmsBusy=0;
function kmsTick(){ if(kmsRS()) document.querySelectorAll("[data-kmscd]").forEach(e=>{ const t=kmsCd(+e.dataset.kmscd); if(e.textContent!==t) e.textContent=t; });
  if(!kmsSee()||kmsBusy||!session()) return; const ep=kmsEp(); if(!kmsDue(ep,Date.now())||(!ui.kmsDm&&!wwNet())) return; kmsBusy=1; const dm=!!ui.kmsDm;
  kmsEdit(e=>kmsStep(e,Date.now())).then(ok=>{ kmsBusy=0; if(ok){ if(!dm) kmsNews(kmsEp()); kmsRr(); } }).catch(()=>{ kmsBusy=0; }); }
setInterval(kmsTick,1000);
/* 推播：開播後每場一則（開放給大家以後才發） */
function kmsNews(ep){ try{ if(!kmsDb().on||!ep) return; const N=id=>kmsE(ep,id).nm, L=ep.h[ep.h.length-1]; let t="";
  if(ep.ph==="on") t=`${L?`「${N(L.l)}」摘下面具了！`:""}今晚「${N(ep.a)}」對「${N(ep.b)}」`; else if(ep.ph==="done") t="歌王誕生，最後一個面具摘下來了"; if(t) feedPush({kind:"system",text:t,ptitle:KMS_NAME,path:"#/fan/core?p=show&s=kms"},"all"); }catch(e){} }

/* ---------- 變聲：音高移 n 個半音、長度不變 ---------- */
function kmsStretch(x,f){ const N=1024, Hs=512, R=180, n=Math.ceil(x.length*f), o=new Float32Array(n+N), w=new Float32Array(N); for(let i=0;i<N;i++) w[i]=.5-.5*Math.cos(2*Math.PI*i/N); let p=0;
  for(let s=0;s+N<n;s+=Hs){ const c=Math.round(s/f); let b=c; if(s){ let best=-1e9; const lo=Math.max(0,c-R), hi=Math.min(x.length-N-1,c+R); for(let q=lo;q<=hi;q+=3){ let v=0; for(let i=0;i<Hs;i+=5) v+=x[q+i]*x[p+Hs+i]; if(v>best){ best=v; b=q; } } } if(b<0||b+N>=x.length) break; for(let i=0;i<N;i++) o[s+i]+=x[b+i]*w[i]; p=b; if(p+Hs+N>=x.length) break; } return o.subarray(0,n); }
async function kmsVoice(blob,semi){ const c=audioCtx(), b0=await decodeAu(c,await blob.arrayBuffer()), sr=22050, OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, oc=new OC(1,Math.ceil(b0.duration*sr),sr), sc=oc.createBufferSource(); sc.buffer=b0; sc.connect(oc.destination); sc.start();
  const x=(await new Promise((r,j)=>{ oc.oncomplete=e=>r(e.renderedBuffer); const p=oc.startRendering(); if(p&&p.then) p.then(r,j); })).getChannelData(0); await new Promise(r=>setTimeout(r,20));
  const f=Math.pow(2,semi/12), y=kmsStretch(x,f), o=new Float32Array(x.length); for(let i=0;i<o.length;i++){ const p=i*f, k=p|0, a=y[k]||0; o[i]=a+((y[k+1]||0)-a)*(p-k); } return kmsWav(o,sr); }
function kmsWav(x,sr){ const b=new ArrayBuffer(44+x.length*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); }; w(0,"RIFF"); v.setUint32(4,36+x.length*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,x.length*2,true);
  for(let i=0;i<x.length;i++) v.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32000,true); return new Blob([b],{type:"audio/wav"}); }

/* ---------- 播放：一次只有一個人在唱；重畫畫面不會中斷 ---------- */
const KMSP={el:null,k:"",st:"",url:{}};
const kmsSil=()=>KMSP.sil||(KMSP.sil=URL.createObjectURL(kmsWav(new Float32Array(400),8000)));
function kmsAud(){ if(KMSP.el) return KMSP.el; const a=KMSP.el=new Audio(); a.preload="auto"; a.addEventListener("timeupdate",kmsProg); a.addEventListener("ended",()=>{ if(KMSP.st!=="on") return; KMSP.st=""; kmsProg(1); KMSP.k=""; kmsPaint(); }); return a; }
function kmsStop(){ if(KMSP.el){ try{ KMSP.el.pause(); }catch(e){} } KMSP.k=""; KMSP.st=""; kmsPaint(); }
async function kmsPlay(k,url,vc){ const a=kmsAud(); if(KMSP.k===k){ if(KMSP.st==="load") return; if(a.paused){ KMSP.st="on"; a.play().catch(()=>{}); } else { a.pause(); KMSP.st="pa"; } kmsPaint(); return; }
  try{ a.pause(); }catch(e){} KMSP.k=k; KMSP.st="load"; KMSP.lt=0; kmsPaint(); try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(e){} if(!url){ toast("這首歌讀不到"); kmsStop(); return; }
  const ck=url+"|"+(vc||0); try{ let u=vc?KMSP.url[ck]:url; if(!u){ a.src=kmsSil(); const p0=a.play(); p0&&p0.catch(()=>{}); const r=await fetch(url); if(!r.ok) throw 1; u=KMSP.url[ck]=URL.createObjectURL(await kmsVoice(await r.blob(),vc)); }   /* 先在點的當下播一小段無聲，iPhone 才准之後自己播 */
    if(KMSP.k!==k) return; a.src=u; KMSP.st="on"; await a.play(); }catch(e){ if(KMSP.k!==k) return; if(e&&e.name==="NotAllowedError"){ KMSP.st="pa"; } else if(!e||e.name!=="AbortError"){ toast("這首歌讀不到，再試一次"); KMSP.k=""; KMSP.st=""; } } kmsPaint(); }
function kmsPaint(){ document.querySelectorAll("[data-kp]").forEach(b=>{ const on=b.dataset.kp===KMSP.k; b.classList.toggle("on",on&&KMSP.st==="on"); b.classList.toggle("ld",on&&KMSP.st==="load"); if(!on) b.style.setProperty("--p",0); }); }
/* 兩邊都聽過（15 秒，歌比較短就聽一半）才能投票 */
const kmsHk=ep=>`${ep.id}_${ep.k}`, kmsHd=ep=>{ if(!ui.kmsHd){ try{ ui.kmsHd=JSON.parse(localStorage.getItem("hc_kms_hd")||"{}")||{}; }catch(e){ ui.kmsHd={}; } } return ui.kmsHd[kmsHk(ep)]||(ui.kmsHd[kmsHk(ep)]={}); };
function kmsProg(end){ const a=KMSP.el, d=a.duration; if(KMSP.st!=="on"||!d||!isFinite(d)||d<.2) return; const t=end===1?d:a.currentTime; document.querySelectorAll("[data-kp]").forEach(b=>{ if(b.dataset.kp===KMSP.k) b.style.setProperty("--p",t/d); });
  const dt=t-(KMSP.lt||0); KMSP.lt=t; const ep=kmsEp(); if(!ep||ep.ph!=="on"||(KMSP.k!==ep.a&&KMSP.k!==ep.b)) return; const H=kmsHd(ep), id=KMSP.k; if(H[id]===true) return; if(dt>0&&dt<2) H[id]=(H[id]||0)+dt; if((H[id]||0)>=Math.min(15,d*.5)){ H[id]=true; const q=ui.kmsHd, K0=Object.keys(q).slice(-12), o={}; K0.forEach(k=>o[k]=q[k]); try{ localStorage.setItem("hc_kms_hd",JSON.stringify(o)); }catch(e){} kmsRr(); } }

/* ---------- 畫面 ---------- */
/* 這個節目開著時，狀態列和後面的底也換成舞台的顏色；離開時還原 */
function kmsBar(on){ try{ const R=document.documentElement, m=document.querySelector('meta[name="theme-color"]'); R.classList.toggle("kms-on",on); if(!m) return; if(on){ if(ui.kmsTc==null) ui.kmsTc=m.content; m.content="#1a070b"; } else if(ui.kmsTc!=null){ m.content=ui.kmsTc; ui.kmsTc=null; } }catch(e){} }
function kmsRr(){ if(!kmsRS()) return; const y=window.scrollY; render(); window.scrollTo(0,y); }
const kmsPB=(e,c="")=>`<button class="kms-pb ${c}${KMSP.k===e.id&&KMSP.st==="on"?" on":""}${KMSP.k===e.id&&KMSP.st==="load"?" ld":""}" data-a="kmsPlay" data-kp="${e.id}" data-id="${e.id}" aria-label="聽 ${esc(e.nm)}"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/><circle class="p" cx="22" cy="22" r="20" pathLength="1"/></svg><i></i></button>`;
const kmsBtn=(t,a,c="",x="")=>`<button class="kms-bt ${c}" data-a="${a}" ${x}>${t}</button>`;
function kmsTile(base){ if(!kmsSee()) return ""; const ep=kmsDb().cur, t=ep&&ep.ph==="on"?"對決中":ep&&ep.ph==="in"?"報名中":""; return `<button class="vsh-p" style="background-image:url(co/vs/kms/poster.webp?v=${KMS_IV})" data-a="uniGo" data-v="${base}&s=kms">${t?`<span class="lv">${t}</span>`:""}<b>${KMS_NAME}</b></button>`; }
function kmsPage(base){ const top=`<div class="kms-top"><button class="kms-ib" data-a="back" aria-label="返回">${I.back}</button><b>${KMS_NAME}</b><button class="kms-ib q" data-a="kmsHow" aria-label="玩法">?</button></div>`;
  const wrap=(b,c="")=>`<main class="page vs kms ${c}"><div class="kms-bg" style="background-image:url(co/vs/kms/stage.webp?v=${KMS_IV})"></div>${top}${b}</main>`;
  if(!kmsSee()) return wrap(`<div class="kms-hd"><h1>敬請期待</h1></div>`); const ep=kmsEp(); setTimeout(()=>{ if(!kmsRS()) return; kmsBar(true); kmsRvChk(); kmsPaint(); },60);
  const ad=kmsAdm()?`<div class="kms-ad">${ui.kmsDm?`<b>試演中・只有你看得到</b>${ep.ph!=="done"?kmsBtn(ep.ph==="in"?"截止報名，開演":"跳到開票","kmsDmN","s"):""}${kmsBtn("離開試演","kmsDmX","s")}`:`${kmsBtn("試演一場","kmsDm","s")}${kmsBtn("節目設定","kmsSet","s")}`}</div>`:"";
  if(!ep) return wrap(`<div class="kms-hd"><h1 class="sg"><span>還沒開播</span></h1><p>戴上面具唱歌，沒有人知道你是誰</p></div><div class="kms-solo">${kmsMask(2)}</div>${kmsHall()}${ad}`);
  return wrap((ep.ph==="in"?kmsIn(ep):ep.ph==="on"?kmsOn(ep):kmsDone(ep))+ad,ep.ph); }
/* 報名中 */
function kmsIn(ep){ const me=kmsMine(ep), full=ep.e.length>=KMS_MAX;
  return `<div class="kms-hd"><small>${kmsNo(ep)}・徵求歌手</small><h1 class="sg"><span>戴上面具唱一首</span></h1><p>藝人、粉絲都可以報名，摘下面具前沒有人知道是誰</p></div>
    <div class="kms-gr">${Array.from({length:KMS_MAX},(_,i)=>{ const e=ep.e[i]; return e?`<div class="${me===e?"me":""}">${kmsMask(e.m)}<b>${esc(e.nm)}</b></div>`:`<div class="em"><span></span><b>空位</b></div>`; }).join("")}</div>
    <div class="kms-go"><p>${ep.ext&&ep.e.length<KMS_MIN?`至少要 ${KMS_MIN} 個人，再等一天・`:""}<span data-kmscd="${ep.inEnd}">${kmsCd(ep.inEnd)}</span> 後開演</p>${me?`${kmsBtn("修改我的報名","kmsJoin","m")}<button class="kms-lk" data-a="kmsQuit">取消報名</button>`:full?`<p class="kms-fu">八位歌手到齊了</p>`:kmsBtn("我要報名","kmsJoin","m")}</div>`; }
/* 對決 */
function kmsOn(ep){ const a=kmsE(ep,ep.a), b=kmsE(ep,ep.b), u=kmsMe(), mine=kmsMine(ep), sing=mine===a||mine===b, my=(ep.v||{})[u], H=kmsHd(ep), hr=H[a.id]===true&&H[b.id]===true, last=ep.k===ep.ord.length-2, nv=Object.keys(ep.v||{}).length;
  const P=(e,s)=>`<div class="kms-p ${s}${my===e.id?" vt":""}">${ep.k&&s==="l"?`<em>守擂台${ep.k>1?`・${ep.h.filter(h=>h.w===e.id).length} 連勝`:""}</em>`:`<em class="n">挑戰者</em>`}${kmsMask(e.m)}<h2><span>${esc(e.nm)}</span></h2><small>${esc(e.sg)}${e.vc?`<i>變聲</i>`:""}</small>${kmsPB(e)}</div>`;
  const vote=sing?`<p class="kms-nt">你正在台上，不能投自己這場</p>${mine.id===ep.a||mine.id===ep.b?(last?"":`<button class="kms-lk" data-a="kmsNx">${mine.nx?`下一首準備好了：${esc(mine.nx.sg)}`:"贏了的話，下一場唱什麼？"}</button>`):""}`
    :`<div class="kms-v">${[a,b].map(e=>`<button data-a="kmsV" data-id="${e.id}" class="${my===e.id?"on":""}${hr?"":" lk"}">${my===e.id?"投給這位了":"投這位"}</button>`).join("")}</div><p class="kms-nt">${my?"開票前都可以改":hr?"誰唱得更打動你？":"兩邊都聽過，就可以投票"}</p>`;
  return `<div class="kms-hd s"><small>${kmsNo(ep)}・${last?"最後一場，贏的就是歌王":`第 ${ep.k+1} 場`}</small><p><span data-kmscd="${ep.end}">${kmsCd(ep.end)}</span> 後開票・${nv} 人投了</p></div>
    <div class="kms-du">${P(a,"l")}<u>VS</u>${P(b,"r")}</div>${vote}
    <section class="kms-sec"><h3>面具下是誰</h3>${[a,b].map(e=>kmsGs(ep,e,mine)).join("")}</section>
    ${kmsNext(ep)}${kmsOff(ep)}`; }
function kmsTopG(ep,e){ const c={}; Object.values((ep.g||{})[e.id]||{}).forEach(t=>{ c[t]=(c[t]||0)+1; }); return Object.entries(c).sort((x,y)=>y[1]-x[1]||(x[0]<y[0]?-1:1)); }
function kmsGs(ep,e,mine){ const T=kmsTopG(ep,e), my=((ep.g||{})[e.id]||{})[kmsMe()], me=mine===e;
  return `<div class="kms-g">${kmsMask(e.m)}<div><b>${esc(e.nm)}</b>${e.cl?`<p>${esc(e.cl)}</p>`:""}<small>${me?(T.length?`大家猜：${T.slice(0,3).map(([t,n])=>`${esc(kmsNm(t))} ${n}`).join("、")}`:"還沒有人猜，別說出去"):my?`大家猜：${T.slice(0,3).map(([t,n])=>`${esc(kmsNm(t))} ${n}`).join("、")}`:T.length?`${T.reduce((s,x)=>s+x[1],0)} 個人猜了，你猜完看得到大家猜誰`:"還沒有人猜"}</small></div>${me?`<span class="kms-you">你</span>`:`<button data-a="kmsG" data-id="${e.id}" class="${my?"on":""}">${my?esc(kmsNm(my)):"我猜"}</button>`}</div>`; }
function kmsNext(ep){ const L=ep.ord.slice(ep.k+2); return L.length?`<section class="kms-sec"><h3>還沒上台</h3><div class="kms-rw">${L.map(id=>{ const e=kmsE(ep,id); return `<div>${kmsMask(e.m)}<b>${esc(e.nm)}</b></div>`; }).join("")}</div></section>`:""; }
/* 摘下面具的人 */
const kmsHit=(ep,e)=>Object.values((ep.g||{})[e.id]||{}).filter(t=>t===e.u).length;
function kmsOff(ep){ const L=ep.h.slice().reverse().map(h=>kmsE(ep,h.l)).filter(e=>e&&e.u); return L.length?`<section class="kms-sec"><h3>摘下面具的人</h3>${L.map(e=>kmsFace(ep,e)).join("")}</section>`:""; }
const kmsFace=(ep,e)=>`<div class="kms-f">${kmsAv(e.u)}<div><b>${esc(kmsNm(e.u))}</b><small>${esc(e.nm)}・${esc(e.sg)}</small><small>${kmsHit(ep,e)?`${kmsHit(ep,e)} 個人猜中`:"沒有人猜中"}</small></div>${kmsPB(e,"sm")}</div>`;
function kmsDone(ep){ const k=kmsE(ep,ep.king), seen=kmsSeen(ep).length>ep.h.length; if(!seen) return `<div class="kms-hd"><small>${kmsNo(ep)}</small><h1 class="sg"><span>歌王誕生了</span></h1></div><div class="kms-solo">${kmsMask(k.m)}</div><div class="kms-go">${kmsBtn("看他摘下面具","kmsRvGo","m")}</div>`;
  return `<div class="kms-hd"><small>${kmsNo(ep)}・歌王</small><h1 class="sg"><span>${esc(kmsNm(k.u))}</span></h1><p>${esc(k.nm)}</p></div><div class="kms-king"><i class="rg"></i>${kmsAv(k.u,"xl")}${kmsMask(k.m,"hang")}</div><div class="kms-kp">${kmsPB(k)}<span><b>${esc(k.sg)}</b><small>${kmsHit(ep,k)?`${kmsHit(ep,k)} 個人猜中`:"到最後都沒有人猜中"}</small></span></div>${kmsOff(ep)}${kmsHall()}`; }
function kmsHall(){ const L=ui.kmsDm?[]:(kmsDb().old||[]).filter(o=>o.king); return L.length?`<section class="kms-sec"><h3>歷代歌王</h3>${L.map(o=>{ const e=kmsE(o,o.king); return `<div class="kms-f">${kmsAv(e.u)}<div><b>${esc(kmsNm(e.u))}</b><small>第 ${o.n} 集・${esc(e.nm)}</small></div>${kmsPB(e,"sm")}</div>`; }).join("")}</section>`:""; }
const kmsFind=id=>{ const ep=kmsEp(); let e=ep&&kmsE(ep,id); if(!e&&!ui.kmsDm) (kmsDb().old||[]).some(o=>{ e=kmsE(o,id); return e; }); return e; };

/* ---------- 開票、摘面具（每台手機每場看一次） ---------- */
const kmsSeenA=()=>{ if(ui.kmsDm) return ui.kmsDmS||(ui.kmsDmS={}); if(!ui.kmsSn){ try{ ui.kmsSn=JSON.parse(localStorage.getItem("hc_kms_rv")||"{}")||{}; }catch(e){ ui.kmsSn={}; } } return ui.kmsSn; };
const kmsSeen=ep=>kmsSeenA()[ep.id]||[];
function kmsMark(ep,k){ const A=kmsSeenA(), L=A[ep.id]||(A[ep.id]=[]); if(!L.includes(k)) L.push(k); if(!ui.kmsDm){ try{ localStorage.setItem("hc_kms_rv",JSON.stringify(A)); }catch(e){} } }
function kmsRvChk(){ if(!kmsRS()||document.getElementById("kmsRv")||document.getElementById("kmsSh")) return; const ep=kmsEp(); if(!ep||!ep.h.length) return; const S0=kmsSeen(ep), k=ep.h.findIndex((h,i)=>!S0.includes(i)); if(k<0) return; if(k<ep.h.length-1&&!S0.length){ for(let i=0;i<ep.h.length-1;i++) kmsMark(ep,i); return kmsRvChk(); }   /* 第一次進來就已經播好幾場：只演最新的一場 */ kmsRv(ep,k); }
function kmsRv(ep,k){ kmsStop(); const h=ep.h[k], a=kmsE(ep,h.a), b=kmsE(ep,h.b), l=kmsE(ep,h.l), w=document.createElement("div"); w.id="kmsRv"; w.className="kms-rv"; const n=Math.max(1,h.va+h.vb);
  w.innerHTML=`<div class="kms-bg" style="background-image:url(co/vs/kms/stage.webp?v=${KMS_IV})"></div><div class="kms-r1"><p>第 ${k+1} 場開票</p><div>${[[a,h.va],[b,h.vb]].map(([e,v])=>`<section class="${e.id===h.w?"w":"l"}">${kmsMask(e.m)}<b>${esc(e.nm)}</b><strong data-n="${v}">0</strong><i><u style="--w:${v/n}"></u></i></section>`).join("")}</div>${h.tie?`<em>平手，${k?"守擂台的人留下":"由系統抽籤"}</em>`:""}</div>`; document.body.appendChild(w);
  const N=[...w.querySelectorAll("[data-n]")], t0=performance.now(); const run=t=>{ if(!w.isConnected) return; const p=Math.min(1,(t-t0-500)/1700), q=p<=0?0:1-Math.pow(1-p,3); N.forEach(x=>{ x.textContent=Math.round(+x.dataset.n*q); }); if(p<1) requestAnimationFrame(run); else { w.classList.add("kms-ct"); setTimeout(()=>w.isConnected&&kmsOffM(w,ep,l,k,0),h.tie?2300:1700); } }; requestAnimationFrame(run); requestAnimationFrame(()=>w.classList.add("go")); }
function kmsOffM(w,ep,e,k,king){ w.className="kms-rv go"; const my=((ep.g||{})[e.id]||{})[kmsMe()], hit=kmsHit(ep,e), old=w.querySelector(".kms-r1,.kms-r2"); if(old) old.remove(); const ph=kmsPh(e.u), d=document.createElement("div"); d.className="kms-r2";
  d.innerHTML=`<p class="t">${king?"最後留在台上的人":esc(e.nm)}</p><h1 class="sg"><span>${king?"歌王，請摘下面具":"請摘下面具"}</span></h1><div class="kms-face"><span class="ph" style="background:${grad(strHash(e.u)%6)}">${ph?`<i style="background-image:url('${esc(ph)}')"></i>`:`<b>${esc((kmsNm(e.u)||"?")[0])}</b>`}</span><div class="kms-mv">${kmsMask(e.m)}</div></div><div class="kms-hint">往上拉開面具</div>
    <div class="kms-who"><h2>${esc(kmsNm(e.u))}</h2><p>${esc(e.nm)}・${esc(e.sg)}</p><p class="g">${kmsMe()===e.u?`${hit?`${hit} 個人猜中你`:"沒有人猜到是你"}`:my?(my===e.u?"你猜對了！":`你猜的是 ${esc(kmsNm(my))}`):hit?`${hit} 個人猜中`:"沒有人猜中"}</p><div>${kmsPB(e)}<small>聽原音</small></div>${kmsBtn(king||ep.ph!=="done"||k<ep.h.length-1?"回到節目":"看歌王是誰","kmsRvN","m")}</div>`; w.appendChild(d); w._n={ep,k,king};
  const mk=d.querySelector(".kms-mv"), fc=d.querySelector(".kms-face"); let y0=null, dy=0, done=0; const off=()=>{ if(done) return; done=1; mk.style.transition="transform .75s cubic-bezier(.3,.7,.3,1),opacity .6s .15s"; mk.style.transform="translate3d(46px,-330px,0) rotate(24deg)"; mk.style.opacity=0; d.classList.add("un"); try{ navigator.vibrate&&navigator.vibrate(30); }catch(x){} if(king){ d.classList.add("kg"); } kmsMark(ep,king?ep.h.length:k); };
  fc.addEventListener("pointerdown",x=>{ if(done) return; y0=x.clientY; dy=0; mk.style.transition="none"; try{ fc.setPointerCapture(x.pointerId); }catch(z){} }); fc.addEventListener("pointermove",x=>{ if(y0==null||done) return; dy=Math.min(0,x.clientY-y0); mk.style.transform=`translate3d(0,${dy}px,0) rotate(${dy*-.05}deg)`; if(dy<-110) off(); });
  const up=()=>{ if(y0==null||done) return; y0=null; if(dy>-6) off(); else { mk.style.transition="transform .3s"; mk.style.transform=""; } }; fc.addEventListener("pointerup",up); fc.addEventListener("pointercancel",()=>{ if(!done&&y0!=null){ y0=null; mk.style.transition="transform .3s"; mk.style.transform=""; } }); }
function kmsRvN(){ const w=document.getElementById("kmsRv"); if(!w) return; kmsStop(); const {ep,k,king}=w._n; if(!king&&ep.ph==="done"&&k===ep.h.length-1){ kmsOffM(w,ep,kmsE(ep,ep.king),k,1); return; } w.classList.add("bye"); setTimeout(()=>{ w.remove(); kmsRr(); },260); }

/* ---------- 下面滑上來的單子 ---------- */
function kmsShOpen(html,c=""){ const o=document.getElementById("kmsSh"); if(o) o.remove(); const w=document.createElement("div"); w.id="kmsSh"; w.className="kms-sh"; w.innerHTML=`<div class="kms-shc ${c}"><i class="kms-cr"></i><button class="kms-x" data-a="kmsX" aria-label="關閉">×</button>${(html.match(/^\s*<h3>[\s\S]*?<\/h3>/)||[""])[0]}<div class="kms-shs">${html.replace(/^\s*<h3>[\s\S]*?<\/h3>/,"")}</div></div>`; document.body.appendChild(w); return w; }
function kmsShClose(){ const w=document.getElementById("kmsSh"); if(!w) return; w.id=""; w.classList.add("bye"); setTimeout(()=>w.remove(),230); }
/* 報名（nx=1：只準備下一場的歌） */
function kmsJoin(nx){ const ep=kmsEp(); if(!ep) return; const me=kmsMine(ep), used=ep.e.filter(e=>e!==me).map(e=>e.m), src=nx?(me&&me.nx):me; const F=ui.kmsF={nx:nx?1:0,ep:ep.id,m:me?me.m:(L=>L[Math.floor(Math.random()*L.length)])([1,2,3,4,5,6,7,8].filter(i=>!used.includes(i)))||1,vc:src?src.vc||0:0,url:src?(nx?kmsOpen(src.x,me.id).url:kmsX(me).url):"",fn:src?"已經上傳的歌":""};
  kmsShOpen(`<h3>${nx?"下一場唱什麼":me?"修改報名":"我要報名"}</h3>${nx?`<p class="d">今晚贏了，下一場就會換成這首</p>`:`<div class="kms-pk">${KMS_MK.map((n,i)=>`<button data-a="kmsM" data-v="${i+1}" class="${F.m===i+1?"on":""}" ${used.includes(i+1)?"disabled":""}>${kmsMask(i+1)}<small>${used.includes(i+1)?"有人戴了":n}</small></button>`).join("")}</div>
    <label>面具的名字<input id="kmsNm" maxlength="14" placeholder="半夜偷吃炸雞的兔子" value="${esc(me?me.nm:"")}"></label><label>給大家一句線索（可以不寫）<input id="kmsCl" maxlength="30" placeholder="輸入文字" value="${esc(me?me.cl||"":"")}"></label>`}
    <label>歌名<input id="kmsSg" maxlength="30" placeholder="輸入文字" value="${esc(src?src.sg:"")}"></label>
    <div class="kms-fl"><span>你唱的歌<small>音檔或影片，3 分鐘以內</small></span><label class="kms-up"><b id="kmsFn">${F.fn||"選檔案"}</b><input type="file" id="kmsFi" accept="audio/*,video/*,.mp3,.m4a,.wav,.aac,.mov,.mp4" hidden></label></div>
    <div class="kms-fl"><span>聲音<small>揭面後會放原音</small></span><div class="kms-vc">${[[0,"原音"],[-3,"低一點"],[3,"高一點"]].map(([v,t])=>`<button data-a="kmsVc" data-v="${v}" class="${F.vc===v?"on":""}">${t}</button>`).join("")}</div></div>
    <button class="kms-lk d" data-a="kmsTry" data-kp="try">先聽聽看</button><button class="kms-bt m" data-a="kmsSend">${nx?"準備好了":me?"存起來":"戴上面具"}</button>`); }
async function kmsPick(f){ const F=ui.kmsF, b=document.getElementById("kmsFn"); if(!f||!F) return; const vid=/^video\//.test(f.type||"")||/\.(mov|mp4|m4v)$/i.test(f.name||""); if(f.size>(vid?150:40)*1048576){ toast(vid?"影片太大了，先剪短一點":"音檔請用 40 MB 以下的"); return; }
  F.bz=1; b.textContent="讀取中…"; kmsStop(); try{ let bl=f, dur=0; if(vid){ const a=await MB.audio(f); if(!a||!a.blob.size) throw 1; bl=a.blob; dur=a.dur; } else dur=(await decodeAu(audioCtx(),await f.arrayBuffer())).duration;   /* 影片只取出聲音，不會把畫面傳上去 */
    if(F!==ui.kmsF) return; if(dur>KMS_LEN+3){ toast("超過 3 分鐘了，剪短一點再傳"); b.textContent=F.fn||"選檔案"; F.bz=0; return; } if(F.lu) URL.revokeObjectURL(F.lu); F.b=bl; F.lu=URL.createObjectURL(bl); F.fn=(f.name||"選好了").slice(0,18); F.bz=0; b.textContent=F.fn; }
  catch(e){ F.bz=0; b.textContent=F.fn||"選檔案"; toast("這個檔案讀不出聲音，換 mp3 或 m4a 試試"); } }
async function kmsSend(btn){ const F=ui.kmsF, q=id=>((document.getElementById(id)||{}).value||"").trim(); if(!F||F.bz||F.sd) return; const nm=q("kmsNm"), sg=q("kmsSg"), cl=q("kmsCl"), u=kmsMe(); if(!F.nx&&!nm){ toast("幫面具取個名字"); return; } if(!F.nx&&vsNorm(nm).includes(vsNorm(kmsNm(u)))&&vsNorm(kmsNm(u)).length>1){ toast("面具的名字不能有你的名字"); return; } if(!sg){ toast("寫一下歌名"); return; } if(!F.b&&!F.url){ toast("還沒選你唱的歌"); return; }
  F.sd=1; btn.disabled=true; btn.textContent="上傳中…"; let url=F.url; if(F.b){ if(ui.kmsDm) url=F.lu; else { const ty=F.b.type||"audio/mpeg"; url=await hbImgUrl("kms_"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+(/mp4|m4a|aac/.test(ty)?".m4a":/wav/.test(ty)?".wav":".mp3"),F.b); if(!url&&!HB_ON) url=F.lu; } }
  let er=""; const ok=url&&await kmsEdit(ep=>{ er=""; if(ep.id!==F.ep){ er="這集已經換了"; return false; } let e=kmsMine(ep,u);
    if(F.nx){ if(!e||ep.ph!=="on"||(e.id!==ep.a&&e.id!==ep.b)){ er="這場已經結束了"; return false; } e.nx={sg,vc:F.vc,x:kmsSeal({url},e.id)}; return ep; }
    if(ep.ph!=="in"){ er="報名截止了"; return false; } if(ep.e.some(x=>x!==e&&x.m===F.m)){ er="這個面具剛剛被戴走了，換一個"; return false; } if(!e){ if(ep.e.length>=KMS_MAX){ er="八位歌手到齊了"; return false; } e={id:"s"+Math.random().toString(36).slice(2,10)}; ep.e.push(e); }
    Object.assign(e,{m:F.m,nm,cl,sg,vc:F.vc,x:kmsSeal({u,url},e.id)}); return ep; });
  F.sd=0; if(ok){ kmsStop(); ui.kmsF=null; kmsShClose(); toast(F.nx?"下一首準備好了":"戴好面具了，不要說出去"); kmsRr(); return; } if(btn.isConnected){ btn.disabled=false; btn.textContent="再試一次"; } if(er||!url) toast(er||"歌沒有傳上去，再試一次"); if(F.b&&url){ F.url=url; F.b=null; }   /* 歌已經傳上去了，再按不用重傳 */ if(/換一個/.test(er)){ const ep=kmsEp(), us=ep.e.filter(x=>x!==kmsMine(ep,u)).map(x=>x.m); us.push(F.m); const B=[...document.querySelectorAll(".kms-pk button")]; B.forEach((b,i)=>{ b.classList.remove("on"); if(us.includes(i+1)){ b.disabled=true; b.querySelector("small").textContent="有人戴了"; } }); const f=B.find(b=>!b.disabled); if(f){ F.m=+f.dataset.v; f.classList.add("on"); f.scrollIntoView({block:"center"}); } } }
/* 猜是誰 */
/* 可以猜的人＝真的有帳號的藝人和粉絲，混在一起排（12/28 她：虛擬藝人拿掉、要有粉絲） */
const kmsPpl=()=>{ const O=x=>{ const a=ACCOUNTS[x.e]||{}, m=a.member&&MEMBERS[a.member]; return !(m&&(m.npc||m.official)); }; return wwPeople(1).filter(O); };
function kmsGSheet(id){ const ep=kmsEp(), e=ep&&kmsE(ep,id); if(!e||!e.x) return; const my=((ep.g||{})[id]||{})[kmsMe()], L=kmsPpl().filter(x=>x.e!==kmsMe()).sort((a,b)=>(b.e===my)-(a.e===my)||a.n.localeCompare(b.n));
  const w=kmsShOpen(`<h3>「${esc(e.nm)}」是誰</h3><input class="q" placeholder="搜尋名字"><div class="kms-ls">${L.map(x=>`<button data-a="kmsGo" data-id="${id}" data-u="${esc(x.e)}" data-q="${esc((x.n+" "+x.u).toLowerCase())}" class="${x.e===my?"on":""}">${kmsAv(x.e)}<b>${esc(x.n)}</b><small>${x.art?"藝人":"粉絲"}</small></button>`).join("")}</div>`,"tall"); w.querySelector(".q").oninput=v=>{ const q=v.target.value.trim().toLowerCase(); w.querySelectorAll(".kms-ls button").forEach(b=>{ b.style.display=!q||b.dataset.q.includes(q)?"":"none"; }); }; }
const KMS_HOW=[["報名","選一個面具、取名字，傳一首自己唱的歌"],["對決","每天晚上 8 點換一場，兩邊都聽過就能投票"],["猜人","猜面具下是誰，揭面前都可以改"],["揭面","票少的人摘下面具，票多的人繼續守擂台"],["歌王","最後沒人打敗的那一個，最後才揭面"]];
function kmsSetSheet(){ const d=kmsDb(), ep=d.cur, days=ui.kmsDy||3; kmsShOpen(`<h3>節目設定</h3><button class="kms-row" data-a="kmsOnT"><span>開放給大家<small>${d.on?"大家都看得到、可以報名":"現在只有管理員看得到"}</small></span><i class="${d.on?"on":""}"></i></button>
    ${!ep||ep.ph==="done"?`<div class="kms-fl"><span>報名幾天<small>最後一天晚上 8 點開演</small></span><div class="kms-vc">${[1,2,3,5].map(n=>`<button data-a="kmsDy" data-v="${n}" class="${days===n?"on":""}">${n}</button>`).join("")}</div></div><button class="kms-bt m" data-a="kmsOpenEp">開始第 ${(ep?ep.n:(d.old||[]).reduce((m,o)=>Math.max(m,o.n),0))+1} 集報名</button>`
    :`${ep.ph==="in"?`<p class="d">${kmsNo(ep)}・${ep.e.length} 人報名，${kmsWhen(ep.inEnd)} 開演。滿 ${KMS_MIN} 個人就能提早。</p>${ep.e.map(e=>`<div class="kms-rm">${kmsMask(e.m)}<b>${esc(e.nm)}</b><button data-a="kmsKick" data-id="${e.id}">拿掉</button></div>`).join("")}<button class="kms-bt m" data-a="kmsNow" ${ep.e.length<KMS_MIN?"disabled":""}>現在就開演</button>`:`<p class="d">${kmsNo(ep)}・第 ${ep.k+1} 場，${kmsWhen(ep.end)} 開票</p>`}<button class="kms-lk d" data-a="kmsKill">取消這一集</button>`}`); }

/* ---------- 試演：只在這支手機，歌是用程式做的哼唱 ---------- */
async function kmsDemoSong(sd){ const sr=22050, L=12, OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, c=new OC(1,sr*L,sr), S5=[0,2,4,7,9,12], bf=[196,262,220,294,175][sd%5], o=c.createOscillator(), vb=c.createOscillator(), vg=c.createGain(), g=c.createGain(); o.type="sawtooth"; vb.frequency.value=5.4; vg.gain.value=bf*.012; vb.connect(vg); vg.connect(o.frequency); g.gain.value=0; [[650,8,1],[1100,10,.5],[2600,12,.22]].forEach(([f,q,a])=>{ const b=c.createBiquadFilter(), k=c.createGain(); b.type="bandpass"; b.frequency.value=f*(1+sd%3*.08); b.Q.value=q; k.gain.value=a; o.connect(b); b.connect(k); k.connect(g); }); g.connect(c.destination);
  let t=.1, i=sd%4; while(t<L-.9){ i=Math.max(0,Math.min(5,i+[1,-1,2,-2,1,0][(strHash(sd+"_"+Math.round(t*10)))%6])); const d=[.4,.4,.8,.6][strHash(t.toFixed(1)+sd)%4]; o.frequency.setTargetAtTime(bf*Math.pow(2,S5[i]/12),t,.03); g.gain.setTargetAtTime(1.5,t,.05); g.gain.setTargetAtTime(.25,t+d*.82,.05); t+=d; } g.gain.setTargetAtTime(0,t,.1); o.start(); vb.start();
  const b=await new Promise((r,j)=>{ c.oncomplete=e=>r(e.renderedBuffer); const p=c.startRendering(); if(p&&p.then) p.then(r,j); }); return URL.createObjectURL(kmsWav(b.getChannelData(0),sr)); }
async function kmsDemo(){ if(ui.kmsDmB) return; ui.kmsDmB=1; toast("試演準備中…"); try{ const now=Date.now(), A0=kmsPpl().filter(x=>x.e!==kmsMe()).sort((a,b)=>strHash(now+a.e)-strHash(now+b.e)), A=A0.filter(x=>x.art), B=A0.filter(x=>!x.art), Q=[]; while(A.length||B.length){ if(A.length) Q.push(A.shift().e); if(B.length) Q.push(B.shift().e); } const P=[0,1,2,3].map(i=>Q[i]||"demo:x"+i), ep=kmsNew(0,1,now); ep.id="demo"+now.toString(36); const D=[[2,"昨天說要早睡的狐狸","我家離海邊很近","晚安曲",0],[4,"迷路三次的藍蝴蝶","我不敢吃香菜","風經過的地方",3],[7,"把告白藏在歌裡的玫瑰","我只在下雨天唱歌","第七封信",0],[3,"凌晨三點的黑貓","","屋頂上",-3]];
    const U=await Promise.all(D.map((_,i)=>kmsDemoSong(i+(now%7)))); P.forEach((m,i)=>{ const [k,nm,cl,sg,vc]=D[i], id="d"+i+now.toString(36); ep.e.push({id,m:k,nm,cl,sg,vc,x:kmsSeal({u:m,url:U[i]},id)}); }); ep.e.forEach(e=>{ ep.g[e.id]={}; P.forEach((m,j)=>{ ep.g[e.id]["b"+j]=P[strHash(e.id+j)%P.length]; }); }); kmsStop(); ui.kmsDmS={}; ui.kmsDm=ep; kmsRr(); window.scrollTo(0,0); }catch(e){ toast("試演沒有準備好，再按一次"); } ui.kmsDmB=0; }
function kmsDmN(){ kmsStop(); kmsEdit(ep=>{ const now=Date.now(); if(ep.ph==="in") return kmsStart(ep,now); if(ep.ph!=="on") return false; for(let i=0;i<9;i++) ep.v["b"+i]=strHash(ep.id+ep.k+"v"+i)%2?ep.a:ep.b; const c=Object.values(ep.v).filter(x=>x===ep.a).length*2; if(c===Object.keys(ep.v).length) ep.v.b0=ep.v.b0===ep.a?ep.b:ep.a; return kmsClose(ep,now); }).then(()=>{ kmsRr(); window.scrollTo(0,0); }); }

/* ---------- 按鈕 ---------- */
document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest("[data-a]"); if(ev.target.id==="kmsSh"){ kmsStop(); kmsShClose(); return; } if(!t||!/^kms/.test(t.dataset.a)) return; const a=t.dataset.a, v=t.dataset.v, id=t.dataset.id, F=ui.kmsF; const pick=()=>{ t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t)); };
  if(a==="kmsPlay"){ const e=kmsFind(id); if(e) kmsPlay(e.id,kmsX(e).url,e.x?e.vc:0); }
  else if(a==="kmsX"){ kmsStop(); kmsShClose(); }
  else if(a==="kmsHow") kmsShOpen(`<h3>怎麼玩</h3><div class="kms-how">${KMS_HOW.map(([b,x])=>`<p><b>${b}</b><span>${x}</span></p>`).join("")}</div>`);
  else if(a==="kmsJoin") kmsJoin(0); else if(a==="kmsNx") kmsJoin(1);
  else if(a==="kmsM"&&F){ F.m=+v; pick(); } else if(a==="kmsVc"&&F){ F.vc=+v; pick(); if(KMSP.k==="try") kmsStop(); }
  else if(a==="kmsTry"&&F){ const u=F.lu||F.url; if(F.bz) return; if(!u) toast("先選你唱的歌"); else kmsPlay("try",u,F.vc); }
  else if(a==="kmsSend") kmsSend(t);
  else if(a==="kmsQuit") ask("你的面具會讓給別人。",()=>kmsEdit(ep=>{ const e=kmsMine(ep); if(!e||ep.ph!=="in") return false; ep.e=ep.e.filter(x=>x!==e); return ep; }).then(kmsRr),{title:"要取消報名嗎？",ok:"取消報名"});
  else if(a==="kmsV"){ const ep=kmsEp(); if(!ep||ep.ph!=="on") return; const H=kmsHd(ep); if(!(H[ep.a]===true&&H[ep.b]===true)){ toast("兩邊都先聽一下"); return; } const k=ep.k, u=kmsMe(); kmsEdit(e=>{ if(e.ph!=="on"||e.k!==k||(e.v||{})[u]===id) return false; const m=kmsMine(e,u); if(m&&(m.id===e.a||m.id===e.b)) return false; (e.v=e.v||{})[u]=id; return e; }).then(kmsRr); }
  else if(a==="kmsG") kmsGSheet(id);
  else if(a==="kmsGo"){ const u=kmsMe(), g=t.dataset.u; kmsShClose(); kmsEdit(e=>{ const x=kmsE(e,id); if(!x||!x.x) return false; e.g=e.g||{}; (e.g[id]=e.g[id]||{})[u]=g; return e; }).then(kmsRr); }
  else if(a==="kmsRvN") kmsRvN(); else if(a==="kmsRvGo"){ const ep=kmsEp(); if(ep&&ep.ph==="done"){ const w=document.createElement("div"); w.id="kmsRv"; w.className="kms-rv go"; w.innerHTML=`<div class="kms-bg" style="background-image:url(co/vs/kms/stage.webp?v=${KMS_IV})"></div>`; document.body.appendChild(w); kmsOffM(w,ep,kmsE(ep,ep.king),ep.h.length-1,1); } }
  else if(!kmsAdm()) return;
  else if(a==="kmsDm") kmsDemo(); else if(a==="kmsDmN") kmsDmN(); else if(a==="kmsDmX"){ kmsStop(); ui.kmsDm=null; kmsRr(); window.scrollTo(0,0); }
  else if(a==="kmsSet") kmsSetSheet(); else if(a==="kmsDy"){ ui.kmsDy=+v; pick(); }
  else if(a==="kmsOnT"){ const on=!kmsDb().on, go=()=>kmsDbEdit(d=>{ d.on=on; return d; }).then(()=>{ if(document.getElementById("kmsSh")) kmsSetSheet(); kmsRr(); }); if(on) ask("所有人的綜藝頁都會出現蒙面歌王。",go,{title:"要開放給大家嗎？",ok:"開放",danger:false}); else go(); }
  else if(a==="kmsOpenEp"){ const dy=ui.kmsDy||3; kmsDbEdit(d=>{ if(d.cur&&d.cur.ph!=="done") return false; const n=Math.max(0,d.cur?d.cur.n:0,...(d.old||[]).map(o=>o.n))+1; if(d.cur) d.old=[d.cur,...(d.old||[])].slice(0,30); d.cur=kmsNew(n,dy,Date.now()); return d; }).then(ok=>{ kmsShClose(); kmsRr(); if(ok&&kmsDb().on) feedPush({kind:"system",text:`第 ${kmsDb().cur.n} 集徵求歌手，戴上面具唱一首`,ptitle:KMS_NAME,path:"#/fan/core?p=show&s=kms"},"all"); }); }
  else if(a==="kmsNow") kmsEdit(e=>e.ph==="in"&&e.e.length>=KMS_MIN?kmsStart(e,Date.now()):false).then(ok=>{ if(ok) kmsNews(kmsEp()); kmsShClose(); kmsRr(); });
  else if(a==="kmsKick") ask("這個面具和歌會從這一集拿掉。",()=>kmsEdit(e=>{ if(e.ph!=="in") return false; e.e=e.e.filter(x=>x.id!==id); return e; }).then(()=>{ kmsSetSheet(); kmsRr(); }),{title:"要拿掉嗎？",ok:"拿掉"});
  else if(a==="kmsKill") ask("報名、投票都會清掉，不能復原。",()=>kmsDbEdit(d=>{ d.cur=null; return d; }).then(()=>{ kmsShClose(); kmsRr(); }),{title:"要取消這一集嗎？",ok:"取消這一集"}); });
document.addEventListener("change",e=>{ if(e.target.id==="kmsFi"){ const f=e.target.files&&e.target.files[0]; e.target.value=""; kmsPick(f); } });
addEventListener("hashchange",()=>{ if(kmsRS()) return; kmsBar(false); if(KMSP.k) kmsStop(); ui.kmsDm=null; ["kmsSh","kmsRv"].forEach(i=>{ const x=document.getElementById(i); if(x) x.remove(); }); });
