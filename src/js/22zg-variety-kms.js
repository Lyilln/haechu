/* 12/28 綜藝・蒙面歌王（복면가왕）：想唱的人（藝人、粉絲都可以）上傳音檔、戴面具唱，大家投票＋猜是誰
   ・12/28 她：改成跟節目一樣的淘汰賽。報名幾天 → 每晚 8 點開票：第一晚幾組同時比、第二晚剩一半、第三晚決賽；人數是單數就抽一個輪空
   ・決賽贏的人是歌王，不揭面；下一集的冠軍來挑戰他（多一晚），輸了才摘面具
   ・報名不到 3 人只多等一天，還是不夠就取消（ph:"off"），只通知報名的人
   ・一集：e＝歌手（kg:1 是守擂台的歌王）、rd＝第幾輪、M＝今晚的組 [{a,b}]、by＝輪空、kr＝今晚是歌王戰、v＝{帳號:{第幾組:投誰}}、h＝開過的票、king＝這集結束後的歌王
   ・是誰、音檔網址都鎖在 x 裡（kmsSeal），揭面前畫面上任何地方都不顯示，管理員也一樣；報名只有本人自己看得到
   ・變聲：雲端存原音，揭面前播放時才在手機上變聲；揭面後放原音
   ・存在 daisuki_kms：{on,cur,old}。先只有管理員看得到（on 打開才給大家）
   ・圖：co/vs/kms/m1~m8（面具）、stage（舞台）、poster（海報） */
const KMS_K="daisuki_kms", KMS_NAME="蒙面歌王", KMS_IV="1234", KMS_MAX=8, KMS_MIN=3, KMS_H=20, KMS_LEN=180, KMS_D=864e5;
const KMS_MK=["兔子","狐狸","黑貓","蝴蝶","月亮","星星","玫瑰","孔雀","天鵝","太陽","鳳凰","鹿","雪花","金魚","白虎"];
const kmsRS=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("s")==="kms"; }catch(e){ return false; } };
const kmsDb=()=>S.get(KMS_K,{})||{};
const kmsAdm=()=>wwAdm(), kmsSee=()=>!!kmsDb().on||kmsAdm();
const kmsMe=()=>myEmail();
/* 舊賽制（一晚一場）比到一半的那集：接著用新賽制比完，票和名單都留著 */
function kmsFix(ep){ if(!ep||ep.ph!=="on"||ep.M) return ep; const o=JSON.parse(JSON.stringify(ep)), v={}; Object.keys(o.v||{}).forEach(u=>{ v[u]={0:o.v[u]}; }); o.M=[{a:o.a,b:o.b}]; o.v=v; o.rd=o.k||0; o.h=(o.h||[]).map((h,i)=>({r:i,i:0,...h})); return o; }
const kmsEp=()=>ui.kmsDm||kmsFix(kmsDb().cur)||null;
function kmsEdit(fn){ if(ui.kmsDm){ const e=JSON.parse(JSON.stringify(ui.kmsDm)), o=fn(e); if(!o) return Promise.resolve(false); ui.kmsDm=o; return Promise.resolve(true); }
  if(!wwNet()){ toast("還沒連上網路，等一下再試"); return Promise.resolve(false); }
  return mkEdit(KMS_K,v=>{ const d=v?JSON.parse(JSON.stringify(v)):{}, o=d.cur&&fn(kmsFix(d.cur)); if(!o) return false; d.cur=o; return {v:d}; }).catch(()=>{ toast("沒有存到，再按一次"); return false; }); }
const kmsDbEdit=fn=>{ if(!wwNet()){ toast("還沒連上網路，等一下再試"); return Promise.resolve(false); } return mkEdit(KMS_K,v=>{ const d=v?JSON.parse(JSON.stringify(v)):{}, o=fn(d); return o?{v:o}:false; }).catch(()=>{ toast("沒有存到，再按一次"); return false; }); };
/* ---------- 上鎖 ---------- */
function kmsXor(B,key){ const o=new Uint8Array(B.length); let h=strHash(key)>>>0||7; for(let i=0;i<B.length;i++){ h=(Math.imul(h,1664525)+1013904223)>>>0; o[i]=B[i]^(h>>>24); } return o; }
const kmsSeal=(o,key)=>{ const b=kmsXor(new TextEncoder().encode(JSON.stringify(o)),key); let s=""; b.forEach(x=>{ s+=String.fromCharCode(x); }); return btoa(s); };
const kmsOpen=(s,key)=>{ try{ const t=atob(s), b=new Uint8Array(t.length); for(let i=0;i<t.length;i++) b[i]=t.charCodeAt(i); return JSON.parse(new TextDecoder().decode(kmsXor(b,key))); }catch(e){ return {}; } };
const kmsX=e=>e&&e.x?kmsOpen(e.x,e.id):{u:e&&e.u,url:e&&e.url};
const kmsMine=(ep,u=kmsMe())=>ep?ep.e.find(e=>kmsX(e).u===u)||null:null;
const kmsNo=ep=>ep.n?`第 ${ep.n} 集`:"試演";
const kmsE=(ep,id)=>ep.e.find(e=>e.id===id);
const kmsC=ep=>ep.e.filter(e=>!e.kg), kmsKg=ep=>ep.e.find(e=>e.kg)||null, kmsMax=()=>KMS_MAX;   /* 12/28 面具有 15 款，歌王佔一個也夠 8 個人選 */
const kmsOnS=(ep,id)=>(ep.M||[]).findIndex(m=>m.a===id||m.b===id);
const kmsMv=(ep,i,u)=>((ep.v||{})[u]||{})[i];
const kmsRdN=(ep,rd)=>{ const L=ep.h.filter(h=>h.r===rd), n=L.length||(ep.M||[]).length, kr=L.length?L[0].kg:ep.kr; return kr?"歌王守擂台":n===1&&!(rd===ep.rd&&ep.ph==="on"?ep.by:(L[0]||{}).by)?"決賽":`第 ${rd+1} 輪`; };
/* ---------- 人 ---------- */
const kmsNm=u=>{ if(/^demo:/.test(u)){ const m=MEMBERS[u.slice(5)]; return m?m.name:"示範"; } const a=ACCOUNTS[u]||{}, m=a.member&&MEMBERS[a.member]; return m?m.name:(S.get(K.nicks,{})||{})[u]||a.name||acctUser(u)||"?"; };
const kmsPh=u=>{ try{ const m=/^demo:/.test(u)?u.slice(5):(ACCOUNTS[u]||{}).member; if(m&&MEMBERS[m]) return mPhoto(m)||""; const x=snUser(u); return x&&x.av||""; }catch(e){ return ""; } };
const kmsAv=(u,c="")=>{ const p=kmsPh(u); return `<span class="kms-av ${c}" style="background:${grad(strHash(u)%6)}">${p?`<i style="background-image:url('${esc(p)}')"></i>`:esc((kmsNm(u)||"?")[0])}</span>`; };
const kmsImg=m=>`co/vs/kms/m${m}.webp?v=${KMS_IV}`, kmsMask=(m,c="")=>kmgHtml(m,c);
/* 12/28 歌王：面具不換（大家要認得是同一個人），頭上浮一頂皇冠、背後有金光；守住 1 次、3 次換更華麗的。
   她：不能被裁掉、被擠壓、讓畫面變擠、面具被遮到 → KMS_CP 是每個面具「皇冠完全碰不到面具」的最低位置 [中心x, 底y]（面具 440 格，量出來的）；高出去的部分用 margin 先留位置 */
const KMS_CP={1:[235,48],2:[228,29],3:[230,9],4:[218,31],5:[221,9],6:[226,9],7:[228,9],8:[223,9],9:[224,4],10:[222,26],11:[231,3],12:[226,78],13:[220,3],14:[222,3],15:[222,3]}, KMS_CS=[0,0.605,0.700,0.988], KMS_CW=118;
const kmsKx=e=>{ const t=e.kw>=3?3:e.kw>=1?2:1, [x,y]=KMS_CP[e.m]||[220,3], h=KMS_CW*KMS_CS[t]; return {t,x,y,h,up:Math.max(0,(h-y+4)/4.4)}; };   /* up＝高出面具圖幾％ */
const kmsMaskK=(e,c="")=>{ const k=kmsKx(e), u=`co/vs/kms/cr${k.t}.webp?v=${KMS_IV}`; return kmgHtml(e.m,"kk "+c,[`style="margin-top:${k.up.toFixed(1)}%"`,`<span class="kms-ray"></span><span class="kms-ray b"></span><span class="kms-cw" style="left:${((k.x-KMS_CW/2)/4.4).toFixed(2)}%;top:${((k.y-k.h)/4.4).toFixed(2)}%;width:${(KMS_CW/4.4).toFixed(2)}%;padding-top:${(k.h/4.4).toFixed(2)}%"><img src="${u}" alt="皇冠"><u style="-webkit-mask-image:url(${u});mask-image:url(${u})"></u><s></s><s></s><s></s></span>`]); };
const kmsMk=(ep,e,c="")=>e.kg||(ep&&ep.ph==="done"&&ep.king===e.id)?kmsMaskK(e,c):kmsMask(e.m,c), kmsMkV=(k,e)=>`<div class="kms-kv" style="padding-top:${kmsKx(k).up.toFixed(1)}%">${e.kg?kmsMaskK(e):kmsMask(e.m)}</div>`;   /* 歌王戰：對手也往下同樣的距離，兩個面具才會一樣高 */
/* ---------- 時間（台灣晚上 8 點） ---------- */
const kms20=(ts,min=3*36e5)=>{ let t=Math.floor((ts+8*36e5)/KMS_D)*KMS_D+KMS_H*36e5-8*36e5; while(t<ts+min) t+=KMS_D; return t; };
const kmsCd=ts=>{ const s=Math.max(0,Math.floor((ts-Date.now())/1000)), h=Math.floor(s/3600); return h>=48?`${Math.floor(h/24)} 天`:`${h}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`; };
const kmsWhen=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`; };
/* ---------- 節目往前走：時間到了，誰的手機先看到誰算，算出來都一樣 ---------- */
const kmsNew=(n,days,now,kg,kgG)=>({id:"kms"+now.toString(36),n,ph:"in",ts:now,inEnd:kms20(now+(days-1)*KMS_D),e:kg?[{...kg,kg:1}]:[],h:[],v:{},g:kg&&kgG?{[kg.id]:kgG}:{}});
/* 下一集要守擂台的歌王（還戴著面具的才算） */
const kmsHeir=ep=>{ const e=ep&&(ep.ph==="done"?kmsE(ep,ep.king):kmsKg(ep)); return e&&e.x?{kg:e,g:(ep.g||{})[e.id]||{}}:null; };
function kmsShow(e){ if(!e||!e.x) return; const x=kmsX(e); e.u=x.u; e.url=x.url; delete e.x; delete e.nx; }
/* 排今晚的組 */
function kmsPair(ep,now){ ep.v={}; ep.by=null; ep.kr=0; ep.at=now; ep.end=kms20(now); const L=kmsC(ep).filter(e=>e.x).map(e=>e.id), K=kmsKg(ep);
  if(!L.length||ep.h.some(h=>h.kg)) return null; if(L.length===1){ if(!K||!K.x) return null; ep.kr=1; ep.M=[{a:K.id,b:L[0]}]; }
  else { const S0=L.sort((a,b)=>strHash(ep.id+ep.rd+a)-strHash(ep.id+ep.rd+b)||(a<b?-1:1)); if(S0.length%2){ let k=S0.findIndex(id=>!(ep.byd||[]).includes(id)); if(k<0) k=0; ep.by=S0.splice(k,1)[0]; (ep.byd=ep.byd||[]).push(ep.by); } ep.M=[]; for(let i=0;i<S0.length;i+=2) ep.M.push({a:S0[i],b:S0[i+1]}); }
  ep.M.forEach(m=>[m.a,m.b].forEach(id=>{ const W=kmsE(ep,id), n=W.nx; if(!n) return; const x=kmsX(W); W.x=kmsSeal({u:x.u,url:kmsOpen(n.x,id).url||x.url},id); W.sg=n.sg; W.vc=n.vc; delete W.nx; }));   /* 事先準備的下一首 */
  return ep; }
function kmsStart(ep,now){ ep.ph="on"; ep.rd=0; return kmsPair(ep,now); }
function kmsClose(ep,now){ const kr=ep.kr; ep.M.forEach((m,i)=>{ const V=Object.values(ep.v||{}).map(x=>x&&x[i]), va=V.filter(x=>x===m.a).length, vb=V.filter(x=>x===m.b).length;
    const w=va>vb?m.a:vb>va?m.b:kr?m.a:(strHash(ep.id+"t"+ep.rd+i)%2?m.a:m.b), l=w===m.a?m.b:m.a;   /* 平手：歌王留下；其他由系統抽 */
    ep.h.push({r:ep.rd,i,a:m.a,b:m.b,w,l,va,vb,t:now,...(va===vb?{tie:1}:{}),...(kr?{kg:1}:{}),...(ep.by?{by:1}:{})}); kmsShow(kmsE(ep,l)); });
  const w0=ep.h[ep.h.length-1].w; ep.rd++; if(kmsPair(ep,now)) return ep;
  ep.ph="done"; ep.king=w0; ep.end=now; ep.M=[]; const W=kmsE(ep,w0); if(W.kg) W.kw=(W.kw||0)+1; else { W.kn=ep.n; W.kw=0; } return ep; }
const kmsDue=(ep,now)=>!!ep&&(ep.ph==="in"?now>=ep.inEnd:ep.ph==="on"&&now>=ep.end);
function kmsStep(ep,now){ if(!kmsDue(ep,now)) return false; if(ep.ph==="in"){ if(kmsC(ep).length>=KMS_MIN) return kmsStart(ep,now); if(ep.ext){ ep.ph="off"; ep.end=now; return ep; } ep.inEnd=kms20(now); ep.ext=1; return ep; } return kmsClose(ep,now); }
let kmsBusy=0;
function kmsTick(){ if(kmsRS()) document.querySelectorAll("[data-kmscd]").forEach(e=>{ const t=kmsCd(+e.dataset.kmscd); if(e.textContent!==t) e.textContent=t; });
  if(!kmsSee()||kmsBusy||!session()) return; const ep=kmsEp(); if(!kmsDue(ep,Date.now())||(!ui.kmsDm&&!wwNet())) return; kmsBusy=1; const dm=!!ui.kmsDm;
  kmsEdit(e=>kmsStep(e,Date.now())).then(ok=>{ kmsBusy=0; if(ok){ if(!dm) kmsNews(kmsEp()); kmsRr(); } }).catch(()=>{ kmsBusy=0; }); }
setInterval(kmsTick,1000);
/* 推播：每晚開票後一則（開放給大家以後才發；半夜才有人打開 App 就不吵大家） */
function kmsNews(ep){ try{ if(!kmsDb().on||!ep) return; const P=(t,aud)=>feedPush({kind:"system",text:t,ptitle:KMS_NAME,path:"#/fan/core?p=show&s=kms"},aud), hr=(new Date(Date.now()+8*36e5)).getUTCHours();
  if(ep.ph==="off"){ const L=kmsC(ep).map(e=>kmsX(e).u).filter(Boolean); if(L.length) P("這集報名的人不夠，先取消了，下一集再來唱","us:"+L.join(",")); return; }
  if(hr<8) return; const n=id=>`「${kmsE(ep,id).nm}」`, L=ep.h.filter(h=>h.r===ep.h[ep.h.length-1].r), out=L.length?`${L.map(h=>n(h.l)).join("")}摘下面具了！`:"";
  if(ep.ph==="on") P(ep.kr?`${out}今晚${n(ep.M[0].b)}挑戰歌王${n(ep.M[0].a)}`:kmsRdN(ep,ep.rd)==="決賽"?`${out}今晚決賽：${n(ep.M[0].a)}對${n(ep.M[0].b)}`:ep.M.length>1?`${out}今晚 ${ep.M.length} 組同時比，去聽聽看`:`${out}今晚${n(ep.M[0].a)}對${n(ep.M[0].b)}`,"all");
  else if(ep.ph==="done") P(L[0]&&L[0].kg&&L[0].w===L[0].a?`${out}歌王${n(ep.king)}守住了擂台`:`${out}${n(ep.king)}是新歌王，還沒有人知道是誰`,"all"); }catch(e){} }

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
const kmsHk=ep=>`${ep.id}_r${ep.rd}`, kmsHd=ep=>{ if(!ui.kmsHd){ try{ ui.kmsHd=JSON.parse(localStorage.getItem("hc_kms_hd")||"{}")||{}; }catch(e){ ui.kmsHd={}; } } return ui.kmsHd[kmsHk(ep)]||(ui.kmsHd[kmsHk(ep)]={}); };
function kmsProg(end){ const a=KMSP.el, d=a.duration; if(KMSP.st!=="on"||!d||!isFinite(d)||d<.2) return; const t=end===1?d:a.currentTime; document.querySelectorAll("[data-kp]").forEach(b=>{ if(b.dataset.kp===KMSP.k) b.style.setProperty("--p",t/d); });
  const dt=t-(KMSP.lt||0); KMSP.lt=t; const ep=kmsEp(); if(!ep||ep.ph!=="on"||kmsOnS(ep,KMSP.k)<0) return; const H=kmsHd(ep), id=KMSP.k; if(H[id]===true) return; if(dt>0&&dt<2) H[id]=(H[id]||0)+dt; if((H[id]||0)>=Math.min(15,d*.5)){ H[id]=true; const q=ui.kmsHd, K0=Object.keys(q).slice(-12), o={}; K0.forEach(k=>o[k]=q[k]); try{ localStorage.setItem("hc_kms_hd",JSON.stringify(o)); }catch(e){} kmsRr(); } }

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
  return wrap((ep.ph==="in"?kmsIn(ep):ep.ph==="on"?kmsOn(ep):ep.ph==="off"?`<div class="kms-hd"><h1 class="sg"><span>這集先取消</span></h1><p>報名的人不夠，面具下是誰不會公布</p></div><div class="kms-solo">${kmsMask((kmsKg(ep)||{m:2}).m)}</div>${kmsHall()}`:kmsDone(ep))+ad,ep.ph); }
/* 報名中 */
function kmsIn(ep){ const me=kmsMine(ep), C=kmsC(ep), mx=kmsMax(ep), full=C.length>=mx, kg=me&&me.kg;
  return `<div class="kms-hd"><small>${kmsNo(ep)}・徵求歌手</small><h1 class="sg"><span>${kmsKg(ep)?"誰來挑戰歌王":"戴上面具唱一首"}</span></h1><p>藝人、粉絲都可以報名，摘下面具前沒有人知道是誰</p></div>
    <div class="kms-gr">${Array.from({length:mx},(_,i)=>{ const e=C[i]; return e?`<div class="${me===e?"me":""}">${kmsMask(e.m)}<b>${esc(e.nm)}</b></div>`:`<div class="em"><span></span><b>空位</b></div>`; }).join("")}</div>
    <div class="kms-go"><p>${ep.ext&&C.length<KMS_MIN?"人還不夠，多等一天・":""}<span data-kmscd="${ep.inEnd}">${kmsCd(ep.inEnd)}</span> 後開演</p>${kg?`<p class="kms-fu">你是歌王，等冠軍來挑戰你</p>`:me?`${kmsBtn("修改我的報名","kmsJoin","m")}<button class="kms-lk" data-a="kmsQuit">取消報名</button>`:full?`<p class="kms-fu">歌手到齊了</p>`:kmsBtn("我要報名","kmsJoin","m")}</div>${kmsKgS(ep,me)}`; }
/* 守擂台的歌王（還沒輪到他的時候放在下面，一樣可以猜） */
const kmsNxB=(e,t)=>`<button class="kms-lk" data-a="kmsNx">${e.nx?`下一首準備好了：${esc(e.nx.sg)}`:t}</button>`;
function kmsKgS(ep,mine){ const K=kmsKg(ep); return !K||!K.x||ep.kr?"":`<section class="kms-sec"><h3>現任歌王</h3>${kmsGs(ep,K,mine)}${mine===K?kmsNxB(K,"準備守擂台的歌"):`<p class="kms-nt">${K.kw?`守住 ${K.kw} 次了，`:""}這集的冠軍會來挑戰他</p>`}</section>`; }
/* 今晚的組：一次看一組，上面一排切換 */
function kmsTb(ep){ const T=ui.kmsTb, k=kmsHk(ep), u=kmsMe(), m=kmsMine(ep), n=ep.M.length; if(T&&T.k===k&&T.i<n) return T.i; let i=m?kmsOnS(ep,m.id):-1; if(i<0) i=ep.M.findIndex((_,j)=>!kmsMv(ep,j,u)); if(i<0) i=0; ui.kmsTb={k,i}; return i; }
const kmsNxT=(ep,i)=>{ const u=kmsMe(), m=kmsMine(ep), s=m?kmsOnS(ep,m.id):-1; for(let d=1;d<ep.M.length;d++){ const j=(i+d)%ep.M.length; if(j!==s&&!kmsMv(ep,j,u)) return j; } return -1; };
function kmsOn(ep){ const i=kmsTb(ep), M=ep.M[i], a=kmsE(ep,M.a), b=kmsE(ep,M.b), u=kmsMe(), mine=kmsMine(ep), sing=mine===a||mine===b, my=kmsMv(ep,i,u), H=kmsHd(ep), hr=H[a.id]===true&&H[b.id]===true, nv=Object.values(ep.v||{}).filter(x=>x&&x[i]).length, rn=kmsRdN(ep,ep.rd), last=ep.kr||(rn==="決賽"&&!kmsKg(ep)), nt=kmsNxT(ep,i);
  const P=(e,s)=>`<div class="kms-p ${s}${my===e.id?" vt":""}">${ep.kr?(e.kg?`<em>歌王${e.kw?`・守住 ${e.kw} 次`:""}</em>`:`<em class="n">挑戰者</em>`):""}${ep.kr?kmsMkV(a,e):kmsMask(e.m)}<h2><span>${esc(e.nm)}</span></h2><small>${esc(e.sg)}${e.vc?`<i>變聲</i>`:""}</small>${kmsPB(e)}</div>`;
  const vote=sing?`<p class="kms-nt">你正在台上，不能投自己這組</p>${last?"":kmsNxB(mine,"贏了的話，下一輪唱什麼？")}`
    :`<div class="kms-v">${[a,b].map(e=>`<button data-a="kmsV" data-id="${e.id}" data-i="${i}" class="${my===e.id?"on":""}${hr?"":" lk"}">${my===e.id?"投給這位了":"投這位"}</button>`).join("")}</div><p class="kms-nt">${my?(ep.M.length>1&&nt<0?"都投完了，開票前都可以改":"開票前都可以改"):hr?"誰唱得更打動你？":"兩邊都聽過，就可以投票"}</p>`;
  const tabs=ep.M.length<2?"":`<div class="kms-tb">${ep.M.map((m,j)=>{ const me=mine&&kmsOnS(ep,mine.id)===j; return `<button data-a="kmsT" data-v="${j}" class="${j===i?"on":""}" aria-label="第 ${j+1} 組"><span>${[m.a,m.b].map(id=>`<img src="${kmsImg(kmsE(ep,id).m)}" alt="">`).join("")}</span><b>${me?"你這組":kmsMv(ep,j,u)?"投好了":`第 ${j+1} 組`}</b></button>`; }).join("")}</div>`;
  const by=ep.by&&kmsE(ep,ep.by), bm=by&&mine===by;
  return `<div class="kms-hd s"><small>${kmsNo(ep)}・${rn}</small><p><span data-kmscd="${ep.end}">${kmsCd(ep.end)}</span> 後開票・${ep.M.length>1?"這組 ":""}${nv} 人投了</p></div>${tabs}
    <div class="kms-du${ep.kr?"":" ne"}">${P(a,"l")}<u>VS</u>${P(b,"r")}</div>${vote}${my&&nt>=0?`<button class="kms-lk nt" data-a="kmsT" data-v="${nt}">聽下一組</button>`:""}
    <section class="kms-sec"><h3>面具下是誰</h3>${[a,b].map(e=>kmsGs(ep,e,mine)).join("")}</section>
    ${by?`<section class="kms-sec"><h3>今晚輪空</h3>${kmsGs(ep,by,mine)}${bm?kmsNxB(by,"下一輪唱什麼？"):`<p class="kms-nt">直接進下一輪</p>`}</section>`:""}${kmsKgS(ep,mine)}${kmsOff(ep)}`; }
function kmsTopG(ep,e){ const c={}; Object.values((ep.g||{})[e.id]||{}).forEach(t=>{ c[t]=(c[t]||0)+1; }); return Object.entries(c).sort((x,y)=>y[1]-x[1]||(x[0]<y[0]?-1:1)); }
function kmsGs(ep,e,mine){ const T=kmsTopG(ep,e), my=((ep.g||{})[e.id]||{})[kmsMe()], me=mine===e;
  return `<div class="kms-g">${kmsMk(ep,e)}<div><b>${esc(e.nm)}</b>${e.cl?`<p>${esc(e.cl)}</p>`:""}<small>${me?(T.length?`大家猜：${T.slice(0,3).map(([t,n])=>`${esc(kmsNm(t))} ${n}`).join("、")}`:"還沒有人猜，別說出去"):my?`大家猜：${T.slice(0,3).map(([t,n])=>`${esc(kmsNm(t))} ${n}`).join("、")}`:T.length?`${T.reduce((s,x)=>s+x[1],0)} 個人猜了，你猜完看得到大家猜誰`:"還沒有人猜"}</small></div>${me?`<span class="kms-you">你</span>`:`<button data-a="kmsG" data-id="${e.id}" class="${my?"on":""}">${my?esc(kmsNm(my)):"我猜"}</button>`}</div>`; }
/* 摘下面具的人 */
const kmsHit=(ep,e)=>Object.values((ep.g||{})[e.id]||{}).filter(t=>t===e.u).length;
function kmsOff(ep){ const L=ep.h.slice().reverse().map(h=>kmsE(ep,h.l)).filter(e=>e&&e.u); return L.length?`<section class="kms-sec"><h3>摘下面具的人</h3>${L.map(e=>kmsFace(ep,e)).join("")}</section>`:""; }
const kmsFace=(ep,e)=>`<div class="kms-f">${kmsAv(e.u)}<div><b>${esc(kmsNm(e.u))}</b><small>${esc(e.nm)}・${esc(e.sg)}</small><small>${kmsHit(ep,e)?`${kmsHit(ep,e)} 個人猜中`:"沒有人猜中"}</small></div>${kmsPB(e,"sm")}</div>`;
function kmsDone(ep){ const k=kmsE(ep,ep.king), L=ep.h[ep.h.length-1], held=L&&L.kg&&L.w===L.a, me=kmsMine(ep)===k;
  if(k.u) return `<div class="kms-hd"><small>${kmsNo(ep)}・歌王</small><h1 class="sg"><span>${esc(kmsNm(k.u))}</span></h1><p>${esc(k.nm)}</p></div><div class="kms-king"><i class="rg"></i>${kmsAv(k.u,"xl")}${kmsMask(k.m,"hang")}</div><div class="kms-kp">${kmsPB(k)}<span><b>${esc(k.sg)}</b><small>${kmsHit(ep,k)?`${kmsHit(ep,k)} 個人猜中`:"到最後都沒有人猜中"}</small></span></div>${kmsOff(ep)}${kmsHall()}`;
  return `<div class="kms-hd"><small>${kmsNo(ep)}・${held?"歌王守住了":"新歌王"}</small><h1 class="sg"><span>${esc(k.nm)}</span></h1><p>${me?"你是歌王，下一集冠軍會來挑戰你":"輸了才會摘下面具，下一集冠軍來挑戰他"}</p></div><div class="kms-solo kw">${kmsMk(ep,k)}</div><div class="kms-kp">${kmsPB(k)}<span><b>${esc(k.sg)}</b><small>${k.kw?`守住 ${k.kw} 次`:"第一次當歌王"}</small></span></div>
    <section class="kms-sec"><h3>歌王是誰</h3>${kmsGs(ep,k,kmsMine(ep))}</section>${kmsOff(ep)}${kmsHall()}`; }
/* 歷代歌王：摘下面具的才列 */
function kmsHall(){ if(ui.kmsDm) return ""; const D=kmsDb(), L=[]; [D.cur,...(D.old||[])].forEach(o=>{ if(!o||!o.e) return; const e=kmsKg(o), k=o.king&&kmsE(o,o.king); if(e&&e.u) L.push([o,e]); else if(k&&k.u&&o!==D.cur) L.push([o,k]); });
  return L.length?`<section class="kms-sec"><h3>歷代歌王</h3>${L.map(([o,e])=>`<div class="kms-f">${kmsAv(e.u)}<div><b>${esc(kmsNm(e.u))}</b><small>第 ${e.kn&&e.kn!==o.n?`${e.kn}～${o.n}`:o.n} 集・${esc(e.nm)}</small></div>${kmsPB(e,"sm")}</div>`).join("")}</section>`:""; }
const kmsFind=id=>{ const ep=kmsEp(); let e=ep&&kmsE(ep,id); if(!e&&!ui.kmsDm) (kmsDb().old||[]).some(o=>{ e=kmsE(o,id); return e; }); return e; };

/* ---------- 開票、摘面具（每台手機每場看一次） ---------- */
const kmsSeenA=()=>{ if(ui.kmsDm) return ui.kmsDmS||(ui.kmsDmS={}); if(!ui.kmsSn){ try{ ui.kmsSn=JSON.parse(localStorage.getItem("hc_kms_rv")||"{}")||{}; }catch(e){ ui.kmsSn={}; } } return ui.kmsSn; };
const kmsSeen=ep=>kmsSeenA()[ep.id]||[];
function kmsMark(ep,k){ const A=kmsSeenA(), L=A[ep.id]||(A[ep.id]=[]); if(!L.includes(k)) L.push(k); if(!ui.kmsDm){ try{ localStorage.setItem("hc_kms_rv",JSON.stringify(A)); }catch(e){} } }
function kmsRvChk(){ if(!kmsRS()||document.getElementById("kmsRv")||document.getElementById("kmsSh")) return; const ep=kmsEp(); if(!ep||!ep.h.length) return; const R=ep.h[ep.h.length-1].r; ep.h.forEach((h,i)=>{ if(h.r<R) kmsMark(ep,i); });   /* 只演最新一晚的 */
  const S0=kmsSeen(ep), k=ep.h.findIndex((h,i)=>!S0.includes(i)); if(k>=0) kmsRv(ep,k); }
function kmsRv(ep,k){ kmsStop(); const h=ep.h[k], a=kmsE(ep,h.a), b=kmsE(ep,h.b), l=kmsE(ep,h.l), w=document.createElement("div"); w.id="kmsRv"; w.className="kms-rv"; const n=Math.max(1,h.va+h.vb), G=ep.h.filter(x=>x.r===h.r).length, left=ep.h.length-1-k;
  w.innerHTML=`<div class="kms-bg" style="background-image:url(co/vs/kms/stage.webp?v=${KMS_IV})"></div>${left>0?`<button class="kms-lk sk" data-a="kmsRvS">全部略過</button>`:""}<div class="kms-r1"><p>${kmsRdN(ep,h.r)}${G>1?`・第 ${h.i+1} 組`:"開票"}</p><div>${[[a,h.va],[b,h.vb]].map(([e,v])=>`<section class="${e.id===h.w?"w":"l"}">${h.kg?kmsMkV(a,e):kmsMask(e.m)}<b>${esc(e.nm)}</b><strong data-n="${v}">0</strong><i><u style="--w:${v/n}"></u></i></section>`).join("")}</div>${h.tie?`<em>平手，${h.kg?"歌王留下":"由系統抽籤"}</em>`:""}</div>`; document.body.appendChild(w);
  const N=[...w.querySelectorAll("[data-n]")], t0=performance.now(); const run=t=>{ if(!w.isConnected) return; const p=Math.min(1,(t-t0-500)/1700), q=p<=0?0:1-Math.pow(1-p,3); N.forEach(x=>{ x.textContent=Math.round(+x.dataset.n*q); }); if(p<1) requestAnimationFrame(run); else { w.classList.add("kms-ct"); setTimeout(()=>w.isConnected&&kmsOffM(w,ep,l,k,l.kg?1:0),h.tie?2300:1700); } }; requestAnimationFrame(run); requestAnimationFrame(()=>w.classList.add("go")); }
function kmsOffM(w,ep,e,k,king){ w.className="kms-rv go"; const my=((ep.g||{})[e.id]||{})[kmsMe()], hit=kmsHit(ep,e), old=w.querySelector(".kms-r1,.kms-r2"); if(old) old.remove(); const ph=kmsPh(e.u), d=document.createElement("div"); d.className="kms-r2"+(king?" kq":"");
  d.innerHTML=`<p class="t">${esc(e.nm)}</p><h1 class="sg"><span>${king?"歌王，請摘下面具":"請摘下面具"}</span></h1><div class="kms-face"><span class="ph" style="background:${grad(strHash(e.u)%6)}">${ph?`<i style="background-image:url('${esc(ph)}')"></i>`:`<b>${esc((kmsNm(e.u)||"?")[0])}</b>`}</span><div class="kms-mv">${king?kmsMaskK(e):kmsMask(e.m)}</div></div><div class="kms-hint">往上拉開面具</div>
    <div class="kms-who"><h2>${esc(kmsNm(e.u))}</h2><p>${esc(e.nm)}・${esc(e.sg)}</p><p class="g">${kmsMe()===e.u?`${hit?`${hit} 個人猜中你`:"沒有人猜到是你"}`:my?(my===e.u?"你猜對了！":`你猜的是 ${esc(kmsNm(my))}`):hit?`${hit} 個人猜中`:"沒有人猜中"}</p><div>${kmsPB(e)}<small>聽原音</small></div>${kmsBtn(k<ep.h.length-1?"下一組":ep.ph==="done"?"看歌王":"回到節目","kmsRvN","m")}</div>`; w.appendChild(d); w._n={ep,k,king};
  const mk=d.querySelector(".kms-mv"), fc=d.querySelector(".kms-face"); let y0=null, dy=0, done=0; const off=()=>{ if(done) return; done=1; mk.style.transition="transform .75s cubic-bezier(.3,.7,.3,1),opacity .6s .15s"; mk.style.transform="translate3d(46px,-330px,0) rotate(24deg)"; mk.style.opacity=0; d.classList.add("un"); try{ navigator.vibrate&&navigator.vibrate(30); }catch(x){} if(king){ d.classList.add("kg"); } kmsMark(ep,k); };
  fc.addEventListener("pointerdown",x=>{ if(done) return; y0=x.clientY; dy=0; mk.style.transition="none"; try{ fc.setPointerCapture(x.pointerId); }catch(z){} }); fc.addEventListener("pointermove",x=>{ if(y0==null||done) return; dy=Math.min(0,x.clientY-y0); mk.style.transform=`translate3d(0,${dy}px,0) rotate(${dy*-.05}deg)`; if(dy<-110) off(); });
  const up=()=>{ if(y0==null||done) return; y0=null; if(dy>-6) off(); else { mk.style.transition="transform .3s"; mk.style.transform=""; } }; fc.addEventListener("pointerup",up); fc.addEventListener("pointercancel",()=>{ if(!done&&y0!=null){ y0=null; mk.style.transition="transform .3s"; mk.style.transform=""; } }); }
function kmsRvN(){ const w=document.getElementById("kmsRv"); if(!w) return; kmsStop(); const {ep,k}=w._n; if(k<ep.h.length-1){ w.remove(); kmsRv(ep,k+1); return; } w.classList.add("bye"); setTimeout(()=>{ w.remove(); window.scrollTo(0,0); kmsRr(); },260); }
function kmsRvS(){ const w=document.getElementById("kmsRv"), ep=kmsEp(); if(!w||!ep) return; kmsStop(); ep.h.forEach((h,i)=>kmsMark(ep,i)); w.classList.add("bye"); setTimeout(()=>{ w.remove(); kmsRr(); },260); }

/* ---------- 下面滑上來的單子 ---------- */
function kmsShOpen(html,c=""){ const o=document.getElementById("kmsSh"); if(o) o.remove(); const w=document.createElement("div"); w.id="kmsSh"; w.className="kms-sh"; w.innerHTML=`<div class="kms-shc ${c}"><i class="kms-cr"></i><button class="kms-x" data-a="kmsX" aria-label="關閉">×</button>${(html.match(/^\s*<h3>[\s\S]*?<\/h3>/)||[""])[0]}<div class="kms-shs">${html.replace(/^\s*<h3>[\s\S]*?<\/h3>/,"")}</div></div>`; document.body.appendChild(w); return w; }
/* 12/29 她：框框打開時，背後的頁面不能滑。框框裡能捲的照常捲；捲到頭、捲到底，或按在不能捲的地方，都不會帶動背後 */
(()=>{ let y0=0, x0=0; document.addEventListener("touchstart",e=>{ const t=e.touches[0]; if(t){ y0=t.clientY; x0=t.clientX; } },{passive:true});
  document.addEventListener("touchmove",e=>{ const t=e.target; if(!e.cancelable||!(t instanceof Element)) return; const w=t.closest(".kms-sh,.kms-rv"); if(!w) return; const dy=e.touches[0].clientY-y0, dx=e.touches[0].clientX-x0;
    for(let el=t;el&&el!==w.parentElement;el=el.parentElement){ const cs=getComputedStyle(el); if(Math.abs(dx)>Math.abs(dy)&&/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1) return; if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1&&!(dy>0&&el.scrollTop<=0)&&!(dy<0&&el.scrollTop+el.clientHeight>=el.scrollHeight-1)) return; }
    e.preventDefault(); },{passive:false}); })();
function kmsShClose(){ const w=document.getElementById("kmsSh"); if(!w) return; w.id=""; w.classList.add("bye"); setTimeout(()=>w.remove(),230); }
/* 報名（nx=1：只準備下一場的歌） */
function kmsJoin(nx){ const ep=kmsEp(); if(!ep) return; const me=kmsMine(ep); if(me&&me.kg&&!nx) return; const used=ep.e.filter(e=>e!==me).map(e=>e.m), src=nx?(me&&me.nx):me; const F=ui.kmsF={nx:nx?1:0,ep:ep.id,m:me?me.m:(L=>L[Math.floor(Math.random()*L.length)])(KMS_MK.map((_,i)=>i+1).filter(i=>!used.includes(i)))||1,vc:src?src.vc||0:0,url:src?(nx?kmsOpen(src.x,me.id).url:kmsX(me).url):"",fn:src?"已經上傳的歌":""};
  kmsShOpen(`<h3>${nx?me&&me.kg?"守擂台唱什麼":"下一輪唱什麼":me?"修改報名":"我要報名"}</h3>${nx?`<p class="d">${me&&me.kg?"輪到你守擂台時，就會換成這首":"贏了的話，下一輪就會換成這首"}</p>`:`<div class="kms-pk">${KMS_MK.map((n,i)=>`<button data-a="kmsM" data-v="${i+1}" class="${F.m===i+1?"on":""}" ${used.includes(i+1)?"disabled":""}>${kmsMask(i+1)}<small>${used.includes(i+1)?"有人戴了":n}</small></button>`).join("")}</div>
    <label>面具的名字<input id="kmsNm" maxlength="14" placeholder="半夜偷吃炸雞的兔子" value="${esc(me?me.nm:"")}"></label><label>給大家一句線索（可以不寫）<input id="kmsCl" maxlength="30" placeholder="輸入文字" value="${esc(me?me.cl||"":"")}"></label>`}
    <label>歌名<input id="kmsSg" maxlength="30" placeholder="輸入文字" value="${esc(src?src.sg:"")}"></label>
    <div class="kms-fl"><span>你唱的歌<small>音檔或影片，3 分鐘以內</small></span><label class="kms-up"><b id="kmsFn">${F.fn||"選檔案"}</b><input type="file" id="kmsFi" accept="audio/*,video/*,.mp3,.m4a,.wav,.aac,.mov,.mp4" hidden></label></div>
    <div class="kms-fl"><span>聲音<small>揭面後會放原音</small></span><div class="kms-vc">${[[0,"原音"],[-3,"低一點"],[3,"高一點"]].map(([v,t])=>`<button data-a="kmsVc" data-v="${v}" class="${F.vc===v?"on":""}">${t}</button>`).join("")}</div></div>
    <button class="kms-lk d" data-a="kmsTry" data-kp="try">先聽聽看</button><button class="kms-bt m" data-a="kmsSend">${nx?"準備好了":me?"存起來":"戴上面具"}</button>`); }
async function kmsPick(f){ const F=ui.kmsF, b=document.getElementById("kmsFn"); if(!f||!F) return; const vid=/^video\//.test(f.type||"")||/\.(mov|mp4|m4v)$/i.test(f.name||""); if(f.size>(vid?150:40)*1048576){ toast(vid?"影片太大了，先剪短一點":"音檔請用 40 MB 以下的"); return; }
  F.bz=1; b.textContent="讀取中…"; kmsStop(); try{ let bl=f, dur=0; if(vid){ const a=await MB.audio(f); if(!a||!a.blob.size) throw 1; bl=a.blob; dur=a.dur; } else dur=(await decodeAu(audioCtx(),await f.arrayBuffer())).duration;   /* 影片只取出聲音，不會把畫面傳上去 */
    if(F!==ui.kmsF) return; if(dur>KMS_LEN+3){ toast("超過 3 分鐘了，剪短一點再傳"); b.textContent=F.fn||"選檔案"; F.bz=0; return; } if(F.lu) URL.revokeObjectURL(F.lu); F.b=bl; F.lu=URL.createObjectURL(bl); F.fn=(f.name||"選好了").slice(0,18); F.bz=0; b.textContent=F.fn; }
  catch(e){ F.bz=0; b.textContent=F.fn||"選檔案"; toast("這個檔案讀不出聲音，換 mp3 或 m4a 試試"); } }
async function kmsSend(btn){ const F=ui.kmsF, q=id=>((document.getElementById(id)||{}).value||"").trim(); if(!F||F.bz||F.sd) return; const nm=q("kmsNm"), sg=q("kmsSg"), cl=q("kmsCl"), u=kmsMe(); if(!F.nx&&!nm){ toast("幫面具取個名字"); return; } if(!F.nx&&vsNorm(nm).includes(vsNorm(kmsNm(u)))&&vsNorm(kmsNm(u)).length>1){ toast("面具的名字不能有你的名字"); return; } if(!F.nx&&nameFoul(nm)){ toast("面具的名字不能有髒話"); return; } if(!F.nx&&cl&&nameFoul(cl)){ toast("線索不能有髒話"); return; } if(!sg){ toast("寫一下歌名"); return; } if(nameFoul(sg)){ toast("歌名不能有髒話"); return; } if(!F.b&&!F.url){ toast("還沒選你唱的歌"); return; }
  F.sd=1; btn.disabled=true; btn.textContent="上傳中…"; let url=F.url; if(F.b){ if(ui.kmsDm) url=F.lu; else { const ty=F.b.type||"audio/mpeg"; url=await hbImgUrl("kms_"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+(/mp4|m4a|aac/.test(ty)?".m4a":/wav/.test(ty)?".wav":".mp3"),F.b); if(!url&&!HB_ON) url=F.lu; } }
  let er=""; const ok=url&&await kmsEdit(ep=>{ er=""; if(ep.id!==F.ep){ er="這集已經換了"; return false; } let e=kmsMine(ep,u);
    if(F.nx){ if(!e||!e.x||!(ep.ph==="on"||(e.kg&&ep.ph==="in"))){ er="這場已經結束了"; return false; } e.nx={sg,vc:F.vc,x:kmsSeal({url},e.id)}; return ep; }
    if(ep.ph!=="in"){ er="報名截止了"; return false; } if(e&&e.kg){ er="你是歌王，等冠軍來挑戰你"; return false; } if(ep.e.some(x=>x!==e&&x.m===F.m)){ er="這個面具剛剛被戴走了，換一個"; return false; } if(!e){ if(kmsC(ep).length>=kmsMax(ep)){ er="歌手到齊了"; return false; } e={id:"s"+Math.random().toString(36).slice(2,10)}; ep.e.push(e); }
    Object.assign(e,{m:F.m,nm,cl,sg,vc:F.vc,x:kmsSeal({u,url},e.id)}); return ep; });
  F.sd=0; if(ok){ kmsStop(); ui.kmsF=null; kmsShClose(); toast(F.nx?"下一首準備好了":"戴好面具了，不要說出去"); kmsRr(); return; } if(btn.isConnected){ btn.disabled=false; btn.textContent="再試一次"; } if(er||!url) toast(er||"歌沒有傳上去，再試一次"); if(F.b&&url){ F.url=url; F.b=null; }   /* 歌已經傳上去了，再按不用重傳 */ if(/換一個/.test(er)){ const ep=kmsEp(), us=ep.e.filter(x=>x!==kmsMine(ep,u)).map(x=>x.m); us.push(F.m); const B=[...document.querySelectorAll(".kms-pk button")]; B.forEach((b,i)=>{ b.classList.remove("on"); if(us.includes(i+1)){ b.disabled=true; b.querySelector("small").textContent="有人戴了"; } }); const f=B.find(b=>!b.disabled); if(f){ F.m=+f.dataset.v; f.classList.add("on"); f.scrollIntoView({block:"center"}); } } }
/* 猜是誰 */
/* 可以猜的人＝真的有帳號的藝人和粉絲，混在一起排（12/28 她：虛擬藝人拿掉、要有粉絲） */
const kmsPpl=()=>{ const O=x=>{ const a=ACCOUNTS[x.e]||{}, m=a.member&&MEMBERS[a.member]; return !(m&&(m.npc||m.official)); }; return wwPeople(1).filter(O); };
function kmsGSheet(id){ const ep=kmsEp(), e=ep&&kmsE(ep,id); if(!e||!e.x) return; const my=((ep.g||{})[id]||{})[kmsMe()], L=kmsPpl().filter(x=>x.e!==kmsMe()).sort((a,b)=>(b.e===my)-(a.e===my)||a.n.localeCompare(b.n));
  const w=kmsShOpen(`<h3>「${esc(e.nm)}」是誰</h3><input class="q" placeholder="搜尋名字"><div class="kms-ls">${L.map(x=>`<button data-a="kmsGo" data-id="${id}" data-u="${esc(x.e)}" data-q="${esc((x.n+" "+x.u).toLowerCase())}" class="${x.e===my?"on":""}">${kmsAv(x.e)}<b>${esc(x.n)}</b><small>${x.art?"藝人":"粉絲"}</small></button>`).join("")}</div>`,"tall"); w.querySelector(".q").oninput=v=>{ const q=v.target.value.trim().toLowerCase(); w.querySelectorAll(".kms-ls button").forEach(b=>{ b.style.display=!q||b.dataset.q.includes(q)?"":"none"; }); }; }
const KMS_HOW=[["報名","選一個面具、取名字，傳一首自己唱的歌"],["對決","好幾組一起比，一組兩首都聽過就能投"],["開票","每晚 8 點，票少的摘面具，票多的進下一輪"],["猜人","猜面具下是誰，揭面前都可以改"],["歌王","下一集的冠軍會來挑戰，輸了才摘面具"]];
const kmsNN=d=>d.cur&&d.cur.ph==="off"?d.cur.n:Math.max(0,d.cur?d.cur.n:0,...(d.old||[]).map(o=>o.n))+1;
/* 12/29 她：看不懂「報名幾天」→ 直接選哪一天截止，下面寫出這一集的日期 */
const kmsDt=ts=>{ const d=new Date(ts+8*36e5); return `${d.getUTCMonth()+1}/${d.getUTCDate()}`; }, kmsDyE=n=>kms20(Date.now()+(n-1)*KMS_D);
const kmsDyN=ts=>{ const D=t=>Math.floor((t+8*36e5)/KMS_D), k=D(ts)-D(Date.now()); return k===0?"今天":k===1?"明天":k===2?"後天":`星期${"日一二三四五六"[new Date(ts+8*36e5).getUTCDay()]}`; };
function kmsTl(days){ const d=kmsDb(), e=kmsDyE(days), K=!!(kmsHeir(d.cur)||d.hr); return [["現在",`開始報名，${KMS_MIN}～${KMS_MAX} 個人`],[`${kmsDt(e)} 晚上 8 點`,"報名截止，開始聽歌投票"],["之後每晚 8 點","開票，輸的人摘面具"],[`最晚 ${kmsDt(e+(K?4:3)*KMS_D)}`,K?"冠軍挑戰歌王，這集結束":"選出歌王，這集結束"]].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join(""); }
function kmsSetSheet(){ const d=kmsDb(), ep=kmsFix(d.cur), days=ui.kmsDy||3; kmsShOpen(`<h3>節目設定</h3><button class="kms-row" data-a="kmsOnT"><span>開放給大家<small>${d.on?"大家都看得到、可以報名":"現在只有管理員看得到"}</small></span><i class="${d.on?"on":""}"></i></button>
    ${!ep||ep.ph==="done"||ep.ph==="off"?`<div class="kms-dy"><span>報名到哪一天？</span><div>${[1,2,3,5].map(n=>`<button data-a="kmsDy" data-v="${n}" class="${days===n?"on":""}"><b>${kmsDyN(kmsDyE(n))}</b><small>${kmsDt(kmsDyE(n))}</small></button>`).join("")}</div></div><div class="kms-tl" id="kmsTl">${kmsTl(days)}</div><button class="kms-bt m" data-a="kmsOpenEp">開始第 ${kmsNN(d)} 集報名</button>${ep&&ep.ph==="done"&&kmsHeir(ep)?`<button class="kms-lk d" data-a="kmsRet">歌王不守了，直接摘面具</button>`:""}`
    :`${ep.ph==="in"?`<p class="d">${kmsNo(ep)}・${kmsC(ep).length} 人報名，${kmsWhen(ep.inEnd)} 開演。滿 ${KMS_MIN} 個人就能提早。</p>${kmsC(ep).map(e=>`<div class="kms-rm">${kmsMask(e.m)}<b>${esc(e.nm)}</b><button data-a="kmsKick" data-id="${e.id}">拿掉</button></div>`).join("")}<button class="kms-bt m" data-a="kmsNow" ${kmsC(ep).length<KMS_MIN?"disabled":""}>現在就開演</button>`:`<p class="d">${kmsNo(ep)}・${kmsRdN(ep,ep.rd)}，${kmsWhen(ep.end)} 開票</p>`}<button class="kms-lk d" data-a="kmsKill">取消這一集</button>`}`); }

/* ---------- 試演：只在這支手機，歌是用程式做的哼唱 ---------- */
async function kmsDemoSong(sd){ const sr=22050, L=12, OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, c=new OC(1,sr*L,sr), S5=[0,2,4,7,9,12], bf=[196,262,220,294,175][sd%5], o=c.createOscillator(), vb=c.createOscillator(), vg=c.createGain(), g=c.createGain(); o.type="sawtooth"; vb.frequency.value=5.4; vg.gain.value=bf*.012; vb.connect(vg); vg.connect(o.frequency); g.gain.value=0; [[650,8,1],[1100,10,.5],[2600,12,.22]].forEach(([f,q,a])=>{ const b=c.createBiquadFilter(), k=c.createGain(); b.type="bandpass"; b.frequency.value=f*(1+sd%3*.08); b.Q.value=q; k.gain.value=a; o.connect(b); b.connect(k); k.connect(g); }); g.connect(c.destination);
  let t=.1, i=sd%4; while(t<L-.9){ i=Math.max(0,Math.min(5,i+[1,-1,2,-2,1,0][(strHash(sd+"_"+Math.round(t*10)))%6])); const d=[.4,.4,.8,.6][strHash(t.toFixed(1)+sd)%4]; o.frequency.setTargetAtTime(bf*Math.pow(2,S5[i]/12),t,.03); g.gain.setTargetAtTime(1.5,t,.05); g.gain.setTargetAtTime(.25,t+d*.82,.05); t+=d; } g.gain.setTargetAtTime(0,t,.1); o.start(); vb.start();
  const b=await new Promise((r,j)=>{ c.oncomplete=e=>r(e.renderedBuffer); const p=c.startRendering(); if(p&&p.then) p.then(r,j); }); return URL.createObjectURL(kmsWav(b.getChannelData(0),sr)); }
async function kmsDemo(){ if(ui.kmsDmB) return; ui.kmsDmB=1; toast("試演準備中…"); try{ const now=Date.now(), A0=kmsPpl().filter(x=>x.e!==kmsMe()).sort((a,b)=>strHash(now+a.e)-strHash(now+b.e)), A=A0.filter(x=>x.art), B=A0.filter(x=>!x.art), Q=[]; while(A.length||B.length){ if(A.length) Q.push(A.shift().e); if(B.length) Q.push(B.shift().e); } const P=[0,1,2,3,4,5,6].map(i=>Q[i]||"demo:x"+i), ep=kmsNew(0,1,now); ep.id="demo"+now.toString(36); const D=[[2,"昨天說要早睡的狐狸","我家離海邊很近","晚安曲",0],[4,"迷路三次的藍蝴蝶","我不敢吃香菜","風經過的地方",3],[7,"把告白藏在歌裡的玫瑰","我只在下雨天唱歌","第七封信",0],[3,"凌晨三點的黑貓","","屋頂上",-3],[1,"半夜偷吃炸雞的兔子","我會講冷笑話","微糖",0],[8,"忘記關燈的孔雀","我養過倉鼠","慢慢來",3],[5,"賴床的月亮","我是左撇子","凌晨兩點",0]];
    const U=await Promise.all(D.slice(0,4).map((_,i)=>kmsDemoSong(i+(now%7)))); P.forEach((m,i)=>{ const [k,nm,cl,sg,vc]=D[i], id="d"+i+now.toString(36); ep.e.push({id,m:k,nm,cl,sg,vc,x:kmsSeal({u:m,url:U[i%U.length]},id),...(i===6?{kg:1,kn:0,kw:2}:{})}); }); ep.e.forEach(e=>{ ep.g[e.id]={}; P.forEach((m,j)=>{ ep.g[e.id]["b"+j]=P[strHash(e.id+j)%P.length]; }); }); kmsStop(); ui.kmsDmS={}; ui.kmsDm=ep; kmsRr(); window.scrollTo(0,0); }catch(e){ toast("試演沒有準備好，再按一次"); } ui.kmsDmB=0; }
function kmsDmN(){ kmsStop(); kmsEdit(ep=>{ const now=Date.now(); if(ep.ph==="in") return kmsStart(ep,now); if(ep.ph!=="on") return false; for(let i=0;i<9;i++) ep.v["b"+i]={}; ep.M.forEach((m,j)=>{ for(let i=0;i<9;i++) ep.v["b"+i][j]=strHash(ep.id+ep.rd+"_"+j+"v"+i)%2?m.a:m.b; const V=Object.values(ep.v).map(x=>x[j]).filter(Boolean); if(V.filter(x=>x===m.a).length*2===V.length) ep.v.b0[j]=ep.v.b0[j]===m.a?m.b:m.a; }); return kmsClose(ep,now); }).then(()=>{ kmsRr(); window.scrollTo(0,0); }); }

/* ---------- 按鈕 ---------- */
document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest("[data-a]"); if(ev.target.id==="kmsSh"){ kmsStop(); kmsShClose(); return; } if(!t||!/^kms/.test(t.dataset.a)) return; const a=t.dataset.a, v=t.dataset.v, id=t.dataset.id, F=ui.kmsF; const pick=()=>{ t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t)); };
  if(a==="kmsPlay"){ const e=kmsFind(id); if(e) kmsPlay(e.id,kmsX(e).url,e.x?e.vc:0); }
  else if(a==="kmsX"){ kmsStop(); kmsShClose(); }
  else if(a==="kmsHow") kmsShOpen(`<h3>怎麼玩</h3><div class="kms-how">${KMS_HOW.map(([b,x])=>`<p><b>${b}</b><span>${x}</span></p>`).join("")}</div>`);
  else if(a==="kmsJoin") kmsJoin(0); else if(a==="kmsNx") kmsJoin(1);
  else if(a==="kmsM"&&F){ F.m=+v; pick(); } else if(a==="kmsVc"&&F){ F.vc=+v; pick(); if(KMSP.k==="try") kmsStop(); }
  else if(a==="kmsTry"&&F){ const u=F.lu||F.url; if(F.bz) return; if(!u) toast("先選你唱的歌"); else kmsPlay("try",u,F.vc); }
  else if(a==="kmsSend") kmsSend(t);
  else if(a==="kmsQuit") ask("你的面具會讓給別人。",()=>kmsEdit(ep=>{ const e=kmsMine(ep); if(!e||e.kg||ep.ph!=="in") return false; ep.e=ep.e.filter(x=>x!==e); return ep; }).then(kmsRr),{title:"要取消報名嗎？",ok:"不唱了"});
  else if(a==="kmsT"){ const ep=kmsEp(); if(!ep||!ep.M) return; if(kmsOnS(ep,KMSP.k)>=0) kmsStop(); ui.kmsTb={k:kmsHk(ep),i:+v}; kmsRr(); if(t.classList.contains("nt")) window.scrollTo(0,0); }
  else if(a==="kmsV"){ const ep=kmsEp(), i=+t.dataset.i, M=ep&&ep.ph==="on"&&ep.M[i]; if(!M||(id!==M.a&&id!==M.b)) return; const H=kmsHd(ep); if(!(H[M.a]===true&&H[M.b]===true)){ toast("兩邊都先聽一下"); return; } const rd=ep.rd, u=kmsMe(); kmsEdit(e=>{ const m=e.ph==="on"&&e.rd===rd&&e.M[i]; if(!m||(m.a!==id&&m.b!==id)||kmsMv(e,i,u)===id) return false; const me=kmsMine(e,u); if(me&&(me.id===m.a||me.id===m.b)) return false; e.v=e.v||{}; (e.v[u]=e.v[u]||{})[i]=id; return e; }).then(kmsRr); }
  else if(a==="kmsG") kmsGSheet(id);
  else if(a==="kmsGo"){ const u=kmsMe(), g=t.dataset.u; kmsShClose(); kmsEdit(e=>{ const x=kmsE(e,id); if(!x||!x.x) return false; e.g=e.g||{}; (e.g[id]=e.g[id]||{})[u]=g; return e; }).then(kmsRr); }
  else if(a==="kmsRvN") kmsRvN(); else if(a==="kmsRvS") kmsRvS();
  else if(!kmsAdm()) return;
  else if(a==="kmsDm") kmsDemo(); else if(a==="kmsDmN") kmsDmN(); else if(a==="kmsDmX"){ kmsStop(); ui.kmsDm=null; kmsRr(); window.scrollTo(0,0); }
  else if(a==="kmsSet") kmsSetSheet(); else if(a==="kmsDy"){ ui.kmsDy=+v; pick(); const T=document.getElementById("kmsTl"); if(T) T.innerHTML=kmsTl(+v); }
  else if(a==="kmsOnT"){ const on=!kmsDb().on, go=()=>kmsDbEdit(d=>{ d.on=on; return d; }).then(()=>{ if(document.getElementById("kmsSh")) kmsSetSheet(); kmsRr(); }); if(on) ask("所有人的綜藝頁都會出現蒙面歌王。",go,{title:"要開放給大家嗎？",ok:"開放",danger:false}); else go(); }
  else if(a==="kmsOpenEp"){ const dy=ui.kmsDy||3; kmsDbEdit(d=>{ if(d.cur&&d.cur.ph!=="done"&&d.cur.ph!=="off") return false; const n=kmsNN(d), K=kmsHeir(d.cur)||d.hr; if(d.cur&&d.cur.ph==="done") d.old=[d.cur,...(d.old||[])].slice(0,30); d.cur=kmsNew(n,dy,Date.now(),K&&K.kg,K&&K.g); delete d.hr; return d; }).then(ok=>{ kmsShClose(); kmsRr(); if(ok&&kmsDb().on) feedPush({kind:"system",text:`第 ${kmsDb().cur.n} 集徵求歌手，戴上面具唱一首`,ptitle:KMS_NAME,path:"#/fan/core?p=show&s=kms"},"all"); }); }
  else if(a==="kmsNow") kmsEdit(e=>e.ph==="in"&&kmsC(e).length>=KMS_MIN?kmsStart(e,Date.now()):false).then(ok=>{ if(ok) kmsNews(kmsEp()); kmsShClose(); kmsRr(); });
  else if(a==="kmsKick") ask("這個面具和歌會從這一集拿掉。",()=>kmsEdit(e=>{ if(e.ph!=="in") return false; e.e=e.e.filter(x=>x.id!==id); return e; }).then(()=>{ kmsSetSheet(); kmsRr(); }),{title:"要拿掉嗎？",ok:"拿掉"});
  else if(a==="kmsRet") ask("所有人都會看到他是誰，下一集重新選歌王。",()=>kmsEdit(e=>{ const k=e.ph==="done"&&kmsE(e,e.king); if(!k||!k.x) return false; kmsShow(k); return e; }).then(()=>{ kmsShClose(); kmsRr(); }),{title:"要讓歌王摘面具嗎？",ok:"摘下面具"});
  else if(a==="kmsKill") ask("報名、投票都會清掉，不能復原。",()=>kmsDbEdit(d=>{ const K=kmsHeir(d.cur); if(K) d.hr=K; d.cur=null; return d; }).then(()=>{ kmsShClose(); kmsRr(); }),{title:"要取消這一集嗎？",ok:"取消這一集"}); });
document.addEventListener("change",e=>{ if(e.target.id==="kmsFi"){ const f=e.target.files&&e.target.files[0]; e.target.value=""; kmsPick(f); } });
addEventListener("hashchange",()=>{ if(kmsRS()) return; kmsBar(false); if(KMSP.k) kmsStop(); ui.kmsDm=null; ["kmsSh","kmsRv"].forEach(i=>{ const x=document.getElementById(i); if(x) x.remove(); }); });
