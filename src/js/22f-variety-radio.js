/* 12/2 綜藝・偶像電台（取代認識的哥哥；舊集數照舊顯示）
   錄影中：粉絲寄사연 → 來賓 DJ 挑一封用角色口吻回 → 都回完（或過一半時間）粉絲投「最暖的回覆」
   來賓錄影中看不到票數；收工後 MVP 頂金冠 3 天，播出＝看得見的電台 */
const rdNew=()=>({q:{},rep:{},vote:{}});
const rdRepDone=ep=>ep.mids.every(m=>ep.rd.rep[m]);
function rdStage0(ep){ if(ep.st!=="on") return "done"; return rdRepDone(ep)||Date.now()>=ep.ts+(ep.end-ep.ts)/2?"vote":"mail"; }
const rdNeed0=(ep,mid)=>!ep.rd.rep[mid]&&Object.keys(ep.rd.q).length>0;
function rdCnt(ep){ const c={}; ep.mids.forEach(m=>c[m]=0); Object.values(ep.rd.vote||{}).forEach(t=>{ if(t in c) c[t]++; }); return c; }
function rdFinish0(ep){ const c=rdCnt(ep), mx=Math.max(0,...Object.values(c)), mvp=mx?ep.mids.filter(m=>c[m]===mx):[];
  ep.st="done"; ep.res={rank:ep.mids.slice().sort((a,b)=>c[b]-c[a]),win:mvp,sc:c,mvp,at:Date.now()}; return ep; }
const rdLetter=(q,cls="")=>q?`<div class="rd-l ${cls}"><small>${esc(q.n||"粉絲")} 的사연</small><p>${esc(q.t)}</p></div>`:"";
const rdRep=(ep,m,o={})=>{ const r=ep.rd.rep[m]; if(!r) return ""; const q=ep.rd.q[r.q];
  return `<div class="rd-r ${o.sel?"sel":""} ${o.mvp?"mvp":""}" ${o.act||""}>${rdLetter(q)}<div class="rd-dj">${vsAv(m,34)}<div><b>DJ ${esc(vsName(m))}</b><p>${esc(r.t)}</p></div></div>${o.votes!=null?`<em>${o.votes} 票</em>`:""}${o.sel?`<span class="maf-ck">${si("check")}</span>`:""}</div>`; };
const RD_RULE=`<p class="maf-rule">粉絲寄사연給 DJ，每位來賓挑一封、用自己的角色口吻回。回完由粉絲投「最暖的回覆」，MVP 頂金冠 3 天。</p>`;
function rdBody0(ep,me){ const st=rdStage0(ep), R=ep.rd, Q=Object.entries(R.q), em=myEmail(), d=ui.rdV||{}, n=ep.mids.filter(m=>R.rep[m]).length;
  if(st==="done"){ const r=ep.res||{};
    return `<section class="card vs-sec rd"><h3>偶像電台・揭曉</h3>${RD_RULE}${ep.mids.filter(m=>R.rep[m]).map(m=>rdRep(ep,m,{votes:(r.sc||{})[m]||0,mvp:(r.mvp||[]).includes(m)})).join("")||`<p class="vs-wait">這集沒有人回사연</p>`}
      <button class="btn btn-main btn-block" data-a="vsAir" data-id="${ep.id}">▶ 收聽這集</button></section>`; }
  if(me){ const mine=R.rep[me];
    if(mine) return `<section class="card vs-sec rd"><h3>已回覆</h3>${rdRep(ep,me)}<p class="vs-wait">等其他 DJ（${n}/${ep.mids.length}），票數收工後才公布</p></section>`;
    return `<section class="card vs-sec rd"><h3>輪到你・挑一封사연回覆</h3>${RD_RULE}
      ${Q.length?`<div class="rd-q">${Q.map(([k,q])=>{ const tk=ep.mids.find(m=>(R.rep[m]||{}).q===k); return `<div class="rd-pk ${d.id===ep.id&&d.q===k?"sel":""} ${tk?"tk":""}" ${tk?"":`data-a="rdPick" data-id="${ep.id}" data-v="${esc(k)}" role="button"`}>${rdLetter(q)}${tk?`<i>${esc(vsName(tk))} 回了</i>`:""}${d.id===ep.id&&d.q===k?`<span class="maf-ck">${si("check")}</span>`:""}</div>`; }).join("")}</div>
      <textarea id="rdTx" class="vs-in rd-tx" maxlength="150" rows="3" placeholder="輸入文字">${esc((ui.rdH||{})[ep.id]||"")}</textarea>
      <button class="btn btn-main btn-block" data-a="rdSend" data-id="${ep.id}" ${d.id===ep.id&&d.q?"":"disabled"}>${d.id===ep.id&&d.q?`回覆 ${esc((R.q[d.q]||{}).n||"粉絲")} 的사연`:"先點一封사연"}</button>`:`<p class="vs-wait">還沒有粉絲寄사연，寄來了這裡會出現</p>`}</section>`; }
  /* 粉絲 */
  const myQ=em&&R.q[em], box=st==="mail"||!myQ?`<section class="card vs-sec rd"><h3>寄사연給 DJ<small>已收到 ${Q.length} 封</small></h3>${RD_RULE}
    ${myQ?rdLetter(myQ,"me"):em?`<textarea id="rdQ" class="vs-in rd-tx" maxlength="120" rows="3" placeholder="輸入文字">${esc((ui.rdH||{})["q_"+ep.id]||"")}</textarea><button class="btn btn-main btn-block" data-a="rdMail" data-id="${ep.id}">寄出사연</button>`:""}
    ${st==="mail"?`<p class="vs-wait">DJ 回覆中（${n}/${ep.mids.length}），都回完就能投票</p>`:""}</section>`:"";
  if(st==="mail") return box;
  const my=(R.vote||{})[em];
  return `${myQ?`<section class="card vs-sec rd"><h3>你的사연</h3>${rdLetter(myQ,"me")}</section>`:box}<section class="card vs-sec rd"><h3>投最暖的回覆<small>${my?`你投了 ${esc(vsName(my))}`:"一人一票"}</small></h3>
    ${ep.mids.filter(m=>R.rep[m]).map(m=>rdRep(ep,m,my?{sel:my===m}:{sel:d.id===ep.id&&d.t===m,act:`data-a="rdPickV" data-id="${ep.id}" data-v="${m}" role="button"`})).join("")||`<p class="vs-wait">DJ 還在寫回覆</p>`}
    ${my||!em?"":`<button class="btn btn-main btn-block" data-a="rdVote" data-id="${ep.id}" ${d.id===ep.id&&d.t?"":"disabled"}>${d.id===ep.id&&d.t?`投 ${esc(vsName(d.t))}`:"點一則回覆"}</button>`}</section>`; }

/* ===== 播出：看得見的電台 ===== */
function rdAir0(ep){ const R=ep.rd, r=ep.res||{}, em=myEmail(), L=ep.mids.filter(m=>R.rep[m]).slice(0,6), myV=(R.vote||{})[em], myQ=em&&R.q[em], readBy=myQ&&ep.mids.find(m=>(R.rep[m]||{}).q===em), P=s=>`<div class="vsa-sc">${s}</div>`;
  const mv=r.mvp||[], top=mv[0];
  setLayer(`<div class="vsa rda dk-keep-pop" style="--vsimg:url(co/vs/radio.webp)"><i class="vsa-bg"></i><button class="vsa-x" data-a="vsAirX" aria-label="關閉">✕</button>
    ${P(`<div class="rda-on"><i></i>ON AIR</div><div class="vsa-t"><small>${esc(ep.title)}</small><h1>偶像電台</h1><p>DJ ${ep.mids.map(vsName).map(esc).join("・")}</p></div>`)}
    ${P(`<div class="rda-on sm"><i></i>ON AIR</div><div class="rda-st"><div class="rda-l"><small></small><p></p></div><div class="rda-dj"><span class="rda-av"></span><div><b></b><p></p></div></div><div class="rda-wv">${"<i></i>".repeat(9)}</div></div>`)}
    ${P(`<span class="vsa-cap c3">${mv.length?"今晚最暖的 DJ！":"今晚謝謝收聽"}</span>${mv.length?`<div class="vsa-win"><small>MVP</small><div class="vsa-wav">${mv.map(m=>`<span class="vfx-av fx-mvp" style="--s:72px">${vsAv(m,72)}${VS_CROWN}</span>`).join("")}</div><p>${mv.map(vsName).map(esc).join("・")}・${(r.sc||{})[top]||0} 票・頂金冠 3 天</p>${R.rep[top]?`<p class="rda-q">「${esc(R.rep[top].t)}」</p>`:""}</div>`:""}
      ${myQ||myV?`<div class="vsa-res"><small>${readBy?"你的사연被讀到了":myQ?"你的사연這集沒被選到":"你投的回覆"}</small><b>${readBy?`DJ ${esc(vsName(readBy))} 回了你`:myV?`你投了 ${esc(vsName(myV))}`:"下次再寄一封吧"}</b>${myV&&readBy?`<em class="rda-v ${mv.includes(myV)?"":"x"}">你投的 ${esc(vsName(myV))} ${mv.includes(myV)?"拿到 MVP":"沒拿到 MVP"}</em>`:myV?`<em class="${mv.includes(myV)?"":"x"}">${mv.includes(myV)?"拿到 MVP 了":"差一點"}</em>`:""}</div>`:""}`)}
    <div class="vsa-pg"><i></i></div></div>`);
  const W=layer.querySelector(".vsa"), sc=[...W.querySelectorAll(".vsa-sc")], T=[], at=(ms,f)=>T.push(setTimeout(()=>{ if(W.isConnected) f(); },ms)), show=i=>sc.forEach((s,j)=>s.classList.toggle("on",i===j));
  const st=W.querySelector(".rda-st"), lt=st.querySelector(".rda-l"), dj=st.querySelector(".rda-dj");
  const type=(el,t)=>{ let i=0; el.textContent=""; const go=()=>{ if(!W.isConnected) return; el.textContent=t.slice(0,++i); if(i<t.length) T.push(setTimeout(go,45)); }; go(); };
  W._T=T; show(0); let t=3200; at(t,()=>show(1));
  L.forEach(m=>{ const rp=R.rep[m], q=R.q[rp.q]||{}, dur=Math.min(9000,3200+rp.t.length*45+1800);
    at(t,()=>{ st.classList.remove("rp"); lt.querySelector("small").textContent=`${q.n||"粉絲"} 的사연`; lt.querySelector("p").textContent=q.t||""; dj.querySelector(".rda-av").innerHTML=vsAv(m,48); dj.querySelector("b").textContent="DJ "+vsName(m); dj.querySelector("p").textContent=""; st.classList.remove("in"); void st.offsetWidth; st.classList.add("in"); });
    at(t+1600,()=>{ st.classList.add("rp"); type(dj.querySelector("p"),rp.t); }); t+=dur; });
  at(t,()=>{ show(2); if(mv.length){ const b=W.getBoundingClientRect(); try{ confetti(b.width/2,b.height*.3); }catch(e){} } });
  W.querySelector(".vsa-pg i").style.transitionDuration=t/1000+"s"; requestAnimationFrame(()=>W.querySelector(".vsa-pg i").style.width="100%"); }

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^rd/.test(t.dataset.a)) return;
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }, mid=(session()||{}).member, em=myEmail(), ep=vsGet(t.dataset.id); if(!ep||!ep.rd||ep.st!=="on") return;
  switch(t.dataset.a){
    case "rdMail": { const v=((document.getElementById("rdQ")||{}).value||"").trim(); if(!em) break; if(vsIsCast(ep)){ toast("來賓不能寄自己這集"); break; } if(!v){ toast("先寫你的사연"); break; } if(!isAdminAcct()&&typeof banBlock==="function"&&banBlock(v)) break;
      ask("寄出去就不能改了，確定嗎？",()=>{ const e2=vsGet(ep.id); if(e2.rd.q[em]) return; e2.rd.q[em]={n:(session()||{}).name||"粉絲",t:v,ts:Date.now()}; vsPut(e2); rr(); },{danger:false}); break; }
    case "rdPick": ui.rdV={id:ep.id,q:t.dataset.v}; rr(); break;
    case "rdSend": { const v=((document.getElementById("rdTx")||{}).value||"").trim(), d=ui.rdV||{}; if(!ep.mids.includes(mid)||d.id!==ep.id||!d.q) break; if(!v){ toast("先寫你的回覆"); break; } if(!isAdminAcct()&&typeof banBlock==="function"&&banBlock(v)) break;
      ask("回覆送出就不能改了，確定嗎？",()=>{ const e2=vsGet(ep.id); if(e2.rd.rep[mid]) return; if(e2.mids.some(m=>(e2.rd.rep[m]||{}).q===d.q)){ toast("這封剛被別人回了，換一封"); ui.rdV=null; rr(); return; } e2.rd.rep[mid]={q:d.q,t:v,ts:Date.now()}; vsPut(e2); ui.rdV=null; vsCheck(e2); rr(); },{danger:false}); break; }
    case "rdPickV": ui.rdV={id:ep.id,t:t.dataset.v}; rr(); break;
    case "rdVote": { const d=ui.rdV||{}; if(!em||vsIsCast(ep)||d.id!==ep.id||!d.t||(ep.rd.vote||{})[em]) break;
      ask(`投 ${vsName(d.t)} 的回覆？投了就不能改。`,()=>{ const e2=vsGet(ep.id); (e2.rd.vote=e2.rd.vote||{})[em]=d.t; vsPut(e2); ui.rdV=null; rr(); },{danger:false}); break; }
  } });
document.addEventListener("input",e=>{ const i=e.target&&e.target.id; if(i!=="rdTx"&&i!=="rdQ") return; const b=document.querySelector(i==="rdTx"?'[data-a="rdSend"]':'[data-a="rdMail"]'); if(b) (ui.rdH=ui.rdH||{})[(i==="rdQ"?"q_":"")+b.dataset.id]=e.target.value; });

/* 12/3 偶像電台改成「沈默中的吶喊」（新集數 ep.rd.w 有題目）；舊的電台集數照舊 */
const rdStage=ep=>ep.rd&&ep.rd.w!=null?shStage(ep):rdStage0(ep);
const rdNeed=(ep,mid)=>ep.rd&&ep.rd.w!=null?shNeed(ep,mid):rdNeed0(ep,mid);
const rdFinish=ep=>ep.rd&&ep.rd.w!=null?shFinish(ep):rdFinish0(ep);
const rdBody=(ep,me)=>ep.rd&&ep.rd.w!=null?shBody(ep,me):rdBody0(ep,me);
const rdAir=ep=>ep.rd&&ep.rd.w!=null?shAir(ep):rdAir0(ep);
