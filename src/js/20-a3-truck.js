/* =========================================================
   應援餐車：資料與規則
   ・粉絲送給「一位藝人」；一個人買，或發起分攤（2～5 人，每人付一樣多）
   ・錢湊齊後：如果這團正在出道／回歸的第一週，馬上送到；不然等下一次回歸那天送到
   ・同一位藝人同一次出道／回歸最多 3 台；送到前藝人看不到（保密），但每天 +100 積分
   ========================================================= */
/* 可以送的人：追蹤的團先排前面，再來其他團、即將出道的新人；自己的團不能送 */
/* 藝人也能送：只能送給正在出道／回歸的藝人（預告中、或出道／回歸一週內），用藝人自己的積分 */
/* 誰出的錢：同一個帳號的粉絲身分和藝人身分分開算（管理員兩邊都有） */
const tkNm=()=>{ const s=session()||{}; return s.role==="artist"&&s.member&&MEMBERS[s.member]?artName(s.member,"feed"):ME.name; };
const tkWho=()=>{ const s=session()||{}; return s.role==="artist"&&s.member?"m:"+s.member:"u:"+myEmail(); };
const tkPaidMe=t=>(t.paid||[]).some(p=>(p.who||"u:"+p.em)===tkWho());
const tkIsArt=()=>{ const s=session()||{}; return s.role==="artist"&&!!s.member&&!!MEMBERS[s.member]; };
const tkBal=()=>tkIsArt()?Math.max(0,(pointsOf(session().member)||{}).net||0):points();
function tkPay(n,why){ if(tkIsArt()){ const mid=session().member, L=S.get(K.ptGrants,[])||[]; L.push({id:"tka_"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),to:"art:"+mid,mid,n:-n,art:1,why,by:"auto",ts:Date.now()}); S.set(K.ptGrants,ptGrKeep(L)); } else S.set(K.points,points()-n); }
function artTkTargets(){ const s=session()||{}, own=(MEMBERS[s.member]||{}).group, now=Date.now(), pre=new Set((getMShow().pre||[]).filter(p=>p.day>now).map(p=>p.gid));
  const gs=GROUPS.map(g=>g.id).filter(gid=>gid!==own&&groupOf(gid)&&(pre.has(gid)||grpOccs(gid).some(x=>x<=now&&now-x<=TRUCK_ERA)));
  const ms=gs.flatMap(gid=>grpMembers(gid).filter(id=>MEMBERS[id]&&!MEMBERS[id].official)); const H=tkHidM(); Object.keys(H).forEach(id=>{ if(!ms.includes(id)&&H[id].group!==own&&tkPreOn(id)) ms.push(id); }); return ms; }
function tkTargets(){ if(tkIsArt()) return artTkTargets(); const f=followed(), gs=[...f,...GROUPS.map(g=>g.id).filter(id=>!f.includes(id))].filter(gid=>groupOf(gid)&&!isSelfGid(gid));
  const ms=gs.flatMap(gid=>grpMembers(gid).filter(id=>MEMBERS[id]&&!MEMBERS[id].official)); const H=tkHidM(); Object.keys(H).forEach(id=>{ if(!ms.includes(id)&&!isSelfGid(H[id].group)&&tkPreOn(id)) ms.push(id); }); return ms; }
const tkPreOn=id=>getDebut().some(x=>dbMids(x).includes(id)&&x.annId&&x.status==="pre");   /* 預告還沒發的新人：先保密，不能送 */
/* 收餐車的藝人：也包括「已核准、還沒到出道日」的新人（平常藏起來，餐車要送得到） */
const tkHidM=()=>{ const r=S.get(K.roster,{})||{}, H={}; getDebut().filter(x=>x.status==="pre"&&x.gid).forEach(x=>dbMids(x).forEach(id=>{ const m=(r.members||{})[id]; if(m) H[id]={...m,pre:x.day}; })); return H; };
const tkM=mid=>MEMBERS[mid]||tkHidM()[mid];
const tkG=gid=>groupOf(gid)||((S.get(K.roster,{})||{}).groups||[]).find(g=>g.id===gid);
const TRUCK_PRICE=7500, TRUCK_MAX=3, TRUCK_ERA=7*864e5;
const getTrucks=()=>(S.get(K.trucks,[])||[]).filter(t=>t&&t.id&&tkM(t.mid)&&!t.refunded);
const TRUCK_FUND=3*864e5;   // 分攤湊錢期限 3 天，沒湊滿全部退回（她 10/27 定）
const tkLeftTxt=t=>{ const ms=Math.max(0,(t.ts||0)+TRUCK_FUND-Date.now()), h=Math.floor(ms/36e5); return h>=24?`${Math.floor(h/24)} 天 ${h%24} 小時`:`${h} 小時 ${Math.floor(ms%36e5/6e4)} 分`; };
const tkFunded=t=>(t.paid||[]).length>=(t.shares||1);
function grpOccs(gid){ const L=[], db=getDebut().find(x=>x.gid===gid&&x.day), g0=db?db.day:idTs(gid,/^g/); if(g0) L.push(g0); (getMShow().pre||[]).forEach(p=>{ if(p.gid===gid&&p.day) L.push(p.day); }); const m=getMShow(); [...m.songs,...(m.ended||[])].forEach(s=>{ if(s.gid===gid){ const t=idTs(s.id,/^s/); if(t) L.push(t); } }); return L.sort((a,b)=>a-b); }
/* 什麼時候送到：湊齊時正在出道／回歸第一週 → 馬上；不然等下一次回歸 */
function tkDeliverTs(t){ if(!tkFunded(t)) return 0; const ft=Math.max(...t.paid.map(p=>p.ts||0)), gid=tkM(t.mid)?tkM(t.mid).group:null; if(!gid) return 0;
  const O=grpOccs(gid), prev=O.filter(x=>x<=ft).pop(); if(prev&&ft-prev<=TRUCK_ERA) return ft; return O.find(x=>x>ft)||0; }
const tkDelivered=t=>{ const d=tkDeliverTs(t); return !!d&&d<=Date.now(); };
function tkState(t){ if(!tkFunded(t)) return "fund"; return tkDelivered(t)?"done":"wait"; }
/* 這一次出道／回歸已經有幾台（還沒送到的＋這一次送到的） */
function tkCount(mid){ const gid=tkM(mid).group, O=grpOccs(gid), cur=O.filter(x=>x<=Date.now()).pop()||0;
  return getTrucks().filter(t=>t.mid===mid&&(tkState(t)!=="done"||tkDeliverTs(t)>=cur)).length; }
const tkShare=t=>Math.ceil((t.price||30000)/(t.shares||1));   /* 1/1 降價前訂的（沒有記價錢）照原本的 30,000 分攤、退回 */
function tkBuy(deco,mid,shares){ const share=Math.ceil(TRUCK_PRICE/shares); if(tkBal()<share){ toast("積分不夠，先補充積分吧"); return null; }
  if(tkCount(mid)>=TRUCK_MAX){ toast(`${tkM(mid).name} 這次已經有 ${TRUCK_MAX} 台餐車了`); return null; }
  const me=myEmail(), t={id:"tk"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mid,gid:tkM(mid).group,by:me,byName:tkNm(),shares,price:TRUCK_PRICE,deco,ts:Date.now(),paid:[{em:me,who:tkWho(),name:tkNm(),ts:Date.now()}]};
  tkPay(share,`送應援餐車給 ${tkM(mid).name}`); recordSale("truck",{mid,pts:share,label:`應援餐車・${tkM(mid).name}${shares>1?`（${shares} 人分攤）`:""}`});
  S.set(K.trucks,[...(S.get(K.trucks,[])||[]),t]); return t; }
function tkJoin(id){ const L=S.get(K.trucks,[])||[], t=L.find(x=>x.id===id), me=myEmail(); if(!t) return false; if(tkFunded(t)){ toast("已經湊齊了"); return false; }
  if(tkPaidMe(t)){ toast("你已經出過錢了"); return false; } const share=tkShare(t); if(tkBal()<share){ toast("積分不夠，先補充積分吧"); return false; }
  tkPay(share,`一起送應援餐車給 ${tkM(t.mid).name}`); recordSale("truck",{mid:t.mid,pts:share,label:`應援餐車・${tkM(t.mid).name}（分攤）`});
  t.paid.push({em:me,who:tkWho(),name:tkNm(),ts:Date.now()}); S.set(K.trucks,L); return true; }
/* 送到前：藝人每天 +100（每台最多 30 天）。由管理員的手機每天結算一次，不會重複 */
function tkDaily(){ try{ if(!isAdminAcct()||(HB_ON&&HB.ver[K.trucks]==null)) return; const L=S.get(K.ptGrants,[])||[], have=ptIds(L), now=Date.now(); let add=0;
  /* 3 天沒湊滿：每個出錢的人退回，車取消 */
  { const T=S.get(K.trucks,[])||[]; let ch=false; T.forEach(t=>{ if(!t||t.refunded||String(t.id).startsWith("tk_demo")||tkFunded(t)||now<(t.ts||now)+TRUCK_FUND) return; const sh=tkShare(t);
      (t.paid||[]).forEach(p=>{ const id=`tkr_${t.id}_${p.em}`; if(have.has(id)) return; L.push({id,to:p.em,n:sh,why:`應援餐車 3 天沒湊滿，退回`,by:"auto",ts:now}); have.add(id); add++; recordSale("truck",{mid:t.mid,pts:-sh,label:`應援餐車退款・${(tkM(t.mid)||{}).name||""}`}); });
      t.refunded=now; ch=true; }); if(ch) S.set(K.trucks,T); }
  getTrucks().forEach(t=>{ if(!tkFunded(t)) return; const ft=Math.max(...t.paid.map(p=>p.ts||0)), dv=tkDeliverTs(t), end=Math.min(now,dv&&dv>ft?dv:now), em=Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e]&&ACCOUNTS[e].member===t.mid); if(!em) return;
    const days=Math.min(30,calDay(end)-calDay(ft)); for(let i=1;i<=days;i++){ const id=`tk_${t.id}_${i}`; if(have.has(id)) continue; L.push({id,to:em,n:100,why:"有粉絲正在為你準備驚喜",by:"auto",ts:ft+i*864e5}); have.add(id); add++; } });
  if(add) S.set(K.ptGrants,ptGrKeep(L)); }catch(e){} }
setTimeout(tkDaily,7000); setInterval(tkDaily,30*60e3);

/* ---------- 粉絲：CORE → 應援餐車 ---------- */
const TK_ST={fund:"集資中",wait:"準備中・等回歸那天送到",done:"已經送到"};
/* 準備中的餐車：自動看下一個日子是出道還是回歸 */
function tkKind(t){ const m=tkM(t.mid), gid=m&&m.group, d=tkDeliverTs(t); if(!gid) return "回歸"; const db=getDebut().find(x=>x.gid===gid&&x.day); if(d&&db&&Math.abs(d-db.day)<864e5) return "出道"; if(!d&&db&&db.day>Date.now()) return "出道"; return "回歸"; }
const tkStTxt=(t,st)=>st==="wait"?`準備中・等${tkKind(t)}那天送到`:TK_ST[st];
function tkDraftDeco(){ const d=ui.tkD; if(!d) return null; const m=tkM(d.mid), g=m&&tkG(m.group); return {...d.deco,name:m?m.name:"",title:g?g.name:""}; }
function tkDecoOf(t){ const m=tkM(t.mid), g=m&&tkG(m.group); return {...TRUCK_DECO0(),...(t.deco||{}),name:m?m.name:"",title:g?g.name:""}; }
/* 1/2 3D 那一框：右下角可以切白天／晚上（沒按過就照現在的時間） */
const tkNt=()=>ui.tkNight==null?(new Date().getHours()>=18||new Date().getHours()<6):ui.tkNight;
const tkStage=id=>`<div class="trk-stage ${tkNt()?"night":""} ${ui.tkD?"ed":""}" id="${id}"><span class="trk-load">載入中…</span><button class="trk-nt" data-a="tkNight" aria-label="切換白天、晚上">${tkNt()?"白天":"晚上"}</button></div>`;
const tkRecent=f=>getTrucks().filter(t=>f.includes(t.gid)&&tkState(t)==="done"&&!tkPaidMe(t)).sort((a,b)=>tkDeliverTs(b)-tkDeliverTs(a)).slice(0,6);
function viewTruckFan(){ const me=myEmail(), f=followed(), all=getTrucks(), mine=all.filter(tkPaidMe), open=all.filter(t=>f.includes(t.gid)&&!tkFunded(t)&&!tkPaidMe(t)&&!isSelfGid(t.gid));
  const d=ui.tkD, view=!d&&ui.tkView&&all.find(t=>t.id===ui.tkView)||(!d&&mine[mine.length-1])||null;
  const row=(t,act)=>{ const st=tkState(t), m=tkM(t.mid); return `<button class="trk-row ${ui.tkView===t.id&&!d?"on":""}" data-a="tkView" data-v="${t.id}"><span class="trk-dot" style="background:${(TRUCK_PAL[(t.deco||{}).pal]||TRUCK_PAL[0]).body}"></span><span class="trk-ri"><b>${esc(m.name)}</b><small>From. ${esc((t.deco&&t.deco.from)||t.byName||"粉絲")}・${t.shares>1?`${t.paid.length}／${t.shares} 人`:"一個人送"}・${tkStTxt(t,st)}${st==="fund"?`・剩 ${tkLeftTxt(t)}`:""}</small></span>${act?`<span class="trk-join" data-a="tkJoin" data-v="${t.id}">${fmt(tkShare(t))} 一起出</span>`:""}</button>`; };
  ui._tkDeco=d?tkDraftDeco():view?tkDecoOf(view):{...TRUCK_DECO0(),name:"HAECHU",title:"HAECHU"};
  return coreHead("應援餐車")+`<main class="page trk">
    ${tkStage("tk3d")}
    ${d?tkEditor(d):`${points()<=0&&session().role==="fan"?`<button class="btn btn-soft btn-block trk-new" disabled>訂一台應援餐車・${fmt(TRUCK_PRICE)} 積分</button>`:`<button class="btn btn-main btn-block trk-new" data-a="tkNew">訂一台應援餐車・${fmt(TRUCK_PRICE)} 積分</button>`}
      ${open.length?`<div class="section-h">一起出錢</div><section class="card trk-list">${open.map(t=>row(t,true)).join("")}</section>`:""}
      <div class="section-h">我的餐車</div>${mine.length?`<section class="card trk-list">${mine.slice().reverse().map(t=>row(t,false)).join("")}</section>`:`<div class="trk-how">${[["設計","選顏色、放照片、寫菜單，邊改邊看車子的樣子"],["付款","可以一個人送，也可以最多 5 個人分攤"],["送到","藝人出道或回歸那天開到他面前，送到前他看不到"]].map(([a,b],i)=>`<div><i>${i+1}</i><span><b>${a}</b><small>${b}</small></span></div>`).join("")}</div>`}
      ${(()=>{ const R=tkRecent(f); return R.length?`<div class="section-h">最近送到的</div><section class="card trk-list">${R.map(t=>row(t,false)).join("")}</section>`:""; })()}`}
  </main>`; }
/* 1/2 訂購改成一步一步，車子固定在上面，改了馬上看得到；每一步車子會轉到正在改的那一面 */
const TKE=["送給誰","車身","照片","菜單","付款"], TKE_Y=[-.55,-.55,-.12,1.25,-.55];
function tkEditor(d){ const ms=tkTargets(), D=d.deco, share=Math.ceil(TRUCK_PRICE/d.shares), st=d.st||0, M=tkM(d.mid);
  const tog=(k,l)=>`<button class="chip ${D[k]!==false&&D[k]!==0&&(D[k]||k==="stand")?"on":""}" data-a="tkTog" data-v="${k}">${l}</button>`, lab=t=>`<span class="fld-lab">${t}</span>`;
  const gs=[...new Set(ms.map(id=>tkM(id).group))], cg=gs.includes(d.g)?d.g:M?M.group:gs[0];
  const pb=(k,l,s)=>`<button class="trk-pc" data-a="tkImg" data-v="${k}" aria-label="${l}照片"><span class="trk-pb ${k} ${D[k]?"has":""}">${D[k]?`<img src="${D[k]}" alt="">`:"＋"}</span><b>${l}</b><small>${s}</small></button>`;
  const body=st===0?(ms.length?`${gs.length>1?`<div class="trk-gs">${gs.map(g=>`<button class="chip ${g===cg?"on":""}" data-a="tkG" data-v="${esc(g)}">${esc((tkG(g)||{}).name||"")}</button>`).join("")}</div>`:""}<div class="trk-ms">${ms.filter(id=>tkM(id).group===cg).map(id=>`<button class="${d.mid===id?"on":""}" data-a="tkMid" data-v="${id}" aria-pressed="${d.mid===id}"><i style="background:${grad(tkM(id).g||0)}">${MEMBERS[id]?mAvIn(id,"feed"):esc(tkM(id).name[0]||"")}</i><b>${esc(tkM(id).name)}</b>${tkM(id).pre?`<small>出道 ${mdTxt(tkM(id).pre)}</small>`:""}</button>`).join("")}</div>`:`<p class="me-none">${tkIsArt()?"現在沒有正在出道或回歸的藝人":"先加入一個社群"}</p>`)
    :st===1?`${lab("顏色")}<div class="trk-sw">${TRUCK_PAL.map((p,i)=>`<button class="${D.pal===i?"on":""}" data-a="tkPal" data-v="${i}" aria-label="${p.n}"><i style="background:${p.body};border-color:${p.trim}"></i><small>${p.n}</small></button>`).join("")}</div>${lab("裝飾")}<div class="chips wrap">${tog("balloons","氣球")}${tog("lights","燈串")}${tog("flowers","花")}${tog("ribbon","緞帶")}${tog("stand","直立海報")}</div>`
    :st===2?`<div class="trk-pcs">${pb("banner","窗口這側","也會放在直立海報")}${pb("banner2","另一側","沒放就用同一張")}${pb("sleeve","杯套","杯子上的圖")}</div>${lab("標語")}<label class="field"><input id="tkSlogan" maxlength="20" placeholder="最多 20 個字" value="${esc(D.slogan)}"></label>${lab("From.")}<label class="field"><input id="tkFrom" maxlength="16" placeholder="誰送的" value="${esc(D.from)}"></label>`
    :st===3?[0,1,2].map(i=>`${lab(`第 ${i+1} 項`)}<label class="field"><input id="tkM${i}" maxlength="24" placeholder="${[`${M?esc(M.name):""} 拿鐵`,"香草可頌","草莓氣泡飲"][i]}" value="${esc(D.menu[i]||"")}"></label>`).join("")+`<p class="trk-n">沒寫的就用灰色字那個</p>`
    :`<div class="trk-sum"><p><span>送給</span><b>${M?esc(M.name):"還沒選"}</b></p><p><span>餐車</span><b>${fmt(TRUCK_PRICE)} 積分</b></p>${d.shares>1?`<p><span>一個人出</span><b>${fmt(share)} 積分</b></p>`:""}</div>${lab("幾個人送")}<div class="trk-ppl">${[1,2,3,4,5].map(n=>`<button class="${d.shares===n?"on":""}" data-a="tkPpl" data-v="${n}">${n===1?"自己送":n+" 人"}</button>`).join("")}</div>${d.shares>1?`<p class="trk-n">你先付一份，其他人在「一起出錢」加入。3 天內沒湊滿會全部退回。</p>`:""}`;
  return `<nav class="trk-tabs">${TKE.map((t,i)=>`<button class="${i===st?"on":""}" data-a="tkStp" data-v="${i}">${t}</button>`).join("")}</nav><section class="trk-ed2">${body}</section>
    <div class="trk-ft"><button class="btn btn-soft" data-a="${st?"tkStp":"tkCancel"}" data-v="${st-1}">${st?"上一步":"取消"}</button>${st<4?`<button class="btn btn-main" data-a="tkStp" data-v="${st+1}" ${d.mid?"":"disabled"}>下一步</button>`:`<button class="btn btn-main" data-a="tkGo">${d.shares>1?`先付 ${fmt(share)} 積分`:`送出・${fmt(share)} 積分`}</button>`}</div>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="tkStp"],[data-a="tkG"],[data-a="tkPpl"],[data-a="tkNight"]'); if(!t) return; const a=t.dataset.a, d=ui.tkD; e.stopImmediatePropagation();
  if(a==="tkNight"){ ui.tkNight=!tkNt(); document.querySelectorAll(".trk-stage").forEach(s=>s.classList.toggle("night",ui.tkNight)); t.textContent=ui.tkNight?"白天":"晚上"; TRUCK3D.night(ui.tkNight); return; }
  if(!d||t.disabled) return; tkKeep(); const y=window.scrollY; if(a==="tkStp"){ d.st=Math.max(0,Math.min(4,+t.dataset.v)); render(); window.scrollTo(0,0); TRUCK3D.look(TKE_Y[d.st],[0,0,10.5,9.5,0][d.st]); } else { if(a==="tkG") d.g=t.dataset.v; else d.shares=+t.dataset.v; render(); window.scrollTo(0,y); } },true);
function tkKeep(){ const d=ui.tkD; if(!d) return; const v=id=>{ const e=document.getElementById(id); return e?e.value:null; }; const s=v("tkSlogan"), fr=v("tkFrom"); if(s!=null) d.deco.slogan=s; if(fr!=null) d.deco.from=fr; [0,1,2].forEach(i=>{ const m=v("tkM"+i); if(m!=null) d.deco.menu[i]=m; }); }
/* 換頁後：把 3D 放進新的位置 */
let _tkT=0;
function truckAttach(){ const el=document.getElementById("tk3d")||document.getElementById("tkA3d"); if(!el) return; const deco=ui._tkDeco||TRUCK_DECO0(), drive=!!ui.tkDrive; ui.tkDrive=false;
  if(!ui.tkD) TRUCK3D.look(null); TRUCK3D.mount(el,deco,{drive,night:tkNt()}).then(I=>{ const l=el.querySelector(".trk-load"); if(I&&l) l.remove(); }); }
function truckLive(){ clearTimeout(_tkT); _tkT=setTimeout(()=>{ tkKeep(); const dd=tkDraftDeco(); if(dd){ ui._tkDeco=dd; TRUCK3D.set(dd); } },260); }
document.addEventListener("input",e=>{ if(e.target&&/^tk(Slogan|From|M\d)$/.test(e.target.id||"")) truckLive(); });

/* ---------- 藝人：FOC → 應援餐車（送到了才看得到；第一次打開有「餐車到了」） ---------- */
function viewTruckArtist(mid){ if(ui.tkD){ ui._tkDeco=tkDraftDeco(); return `<main class="page foc trk">${tkStage("tk3d")}${tkEditor(ui.tkD)}</main>`; }
  const T=artTkTargets(), send=T.length?(tkBal()<TRUCK_PRICE?`<button class="btn btn-soft btn-block trk-new" disabled>送應援餐車給出道／回歸的藝人・積分不足</button>`:`<button class="btn btn-main btn-block trk-new" data-a="tkNew">送應援餐車給出道／回歸的藝人・${fmt(TRUCK_PRICE)} 積分</button>`):"";
  return viewTruckArtist0(mid,send); }
/* 藝人端：「收到的」「送出的」分開兩頁 */
function viewTruckArtist0(mid,send){ const tab=ui.tkTab==="out"?"out":"in", seg=`<div class="seg2 trk-seg" style="--i:${tab==="out"?1:0}"><i class="seg2-ind"></i><button class="${tab==="in"?"on":""}" data-a="tkTab" data-v="in">收到的</button><button class="${tab==="out"?"on":""}" data-a="tkTab" data-v="out">送出的</button></div>`;
  const dot=t=>`<span class="trk-dot" style="background:${(TRUCK_PAL[(t.deco||{}).pal]||TRUCK_PAL[0]).body}"></span>`;
  const P0=`<div class="seg2-pane ${ui.segAnim||""}">`, P1=`</div>`;
  if(tab==="out"){ const L=getTrucks().filter(tkPaidMe).sort((a,b)=>(b.ts||0)-(a.ts||0)), top=send?`<div class="trk-bot">${send}</div>`:"";
    if(!L.length) return `<main class="page foc trk">${seg}${P0}<section class="card trk-empty"><b>還沒有送出的餐車</b></section>${top}${P1}</main>`;
    const cur=L.find(t=>t.id===ui.tkView)||L[0]; ui._tkDeco=tkDecoOf(cur);
    return `<main class="page foc trk">${seg}${P0}${tkStage("tkA3d")}${top}
      <div class="section-h">送出的餐車<span class="muted">${L.length} 台</span></div>
      <section class="card trk-list">${L.map(t=>`<button class="trk-row ${t.id===cur.id?"on":""}" data-a="tkView" data-v="${t.id}">${dot(t)}<span class="trk-ri"><b>${esc(tkM(t.mid).name)}</b><small>${t.shares>1?`${t.paid.length}／${t.shares} 人・`:""}${tkStTxt(t,tkState(t))}</small></span></button>`).join("")}</section>${P1}</main>`; }
  const L=getTrucks().filter(t=>t.mid===mid&&tkState(t)==="done").sort((a,b)=>tkDeliverTs(b)-tkDeliverTs(a)), seen=new Set((S.get(K.tkSeen,{})||{})[mid]||[]), fresh=L.filter(t=>!seen.has(t.id));
  if(!L.length&&demoOn()){ L.push({id:"tk_demo",mid,gid:MEMBERS[mid].group,by:"",byName:"示範粉絲",shares:3,deco:{...TRUCK_DECO0(),pal:1,slogan:"出道快樂！我們一直都在",from:"示範粉絲",menu:["草莓拿鐵","香草可頌","氣泡飲"]},ts:Date.now()-864e5,paid:[{em:"a",name:"A",ts:Date.now()-864e5},{em:"b",name:"B",ts:Date.now()-864e5},{em:"c",name:"C",ts:Date.now()-864e5}],_demo:1}); }
  if(!L.length) return `<main class="page foc trk">${seg}${P0}<section class="card trk-empty"><b>還沒有收到應援餐車</b></section>${P1}</main>`;
  const cur=L.find(t=>t.id===ui.tkView)||fresh[0]||L[0];
  ui._tkDeco=tkDecoOf(cur); if(fresh.some(t=>t.id===cur.id)){ ui.tkDrive=true; const S2=S.get(K.tkSeen,{})||{}; S2[mid]=[...new Set([...(S2[mid]||[]),cur.id])]; setTimeout(()=>S.set(K.tkSeen,S2),2500); }
  return `<main class="page foc trk">${seg}${P0}${fresh.length?`<div class="trk-arrive"><b>餐車到了！</b><small>From. ${esc((cur.deco&&cur.deco.from)||cur.byName||"粉絲")}</small></div>`:""}
    ${tkStage("tkA3d")}
    <div class="section-h">收到的餐車<span class="muted">${L.length} 台</span></div>
    <section class="card trk-list">${L.map(t=>`<button class="trk-row ${t.id===cur.id?"on":""}" data-a="tkView" data-v="${t.id}">${dot(t)}<span class="trk-ri"><b>From. ${esc((t.deco&&t.deco.from)||t.byName||"粉絲")}</b><small>${ymd(tkDeliverTs(t)||t.ts)}・${t.shares>1?`${t.paid.length} 位一起送`:"一個人送"}</small></span></button>`).join("")}</section>${P1}</main>`; }
const tkArtNew=mid=>{ const seen=new Set((S.get(K.tkSeen,{})||{})[mid]||[]); return getTrucks().filter(t=>t.mid===mid&&tkState(t)==="done"&&!seen.has(t.id)).length; };

/* ---------- 管理員：活動 → 餐車（全部都看得到） ---------- */
function truckAdminHtml(){ const L=getTrucks().slice().sort((a,b)=>b.ts-a.ts);
  return `<section class="card studio"><div class="foc-cfg-h"><h3>應援餐車</h3><span class="badge">${L.length} 台</span></div>
    ${L.length?L.map(t=>{ const st=tkState(t), dv=tkDeliverTs(t); return `<div class="trk-adm"><span class="trk-dot" style="background:${(TRUCK_PAL[(t.deco||{}).pal]||TRUCK_PAL[0]).body}"></span><div><b>${esc(tkM(t.mid).name)}<em>${tkStTxt(t,st)}</em></b><small>From. ${esc((t.deco&&t.deco.from)||t.byName||"")}・${(t.paid||[]).map(p=>esc(p.name||"")).join("、")}（${t.paid.length}／${t.shares}）${dv?`・${ymd(dv)} 送到`:""}</small></div><button class="btn btn-soft btn-sm" data-a="tkDel" data-v="${t.id}">刪除</button></div>`; }).join(""):`<p class="me-none">還沒有餐車</p>`}</section>`; }
