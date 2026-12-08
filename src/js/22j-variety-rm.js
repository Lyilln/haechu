/* =========================================================
   12/8 Running Man 撕名牌：大地圖＋躲／搜／抓＋線索卡
   ・六區（貨櫃倉庫、廢棄學校、市場小巷、樹林小木屋、停車場、頂樓天台）
   ・每回合每人選一區＋一個動作：
     躲：安全，但連續兩回合躲同一區會被發現（當成「搜」）
     搜：在那區找線索卡（每回合有兩區藏卡），但會被同區的人抓
     抓：撕下同一區「搜」的人和被發現的人；同區兩個以上的人「抓」→ 線索卡多的贏，平手都沒事
     追蹤：集滿 3 張線索卡才能用，不管對方在哪、躲不躲，直接撕他的名牌（用掉 3 張）
   ・第 2 回合起每回合封鎖一區，最後剩兩區
   ・時間到沒出手：第一次自動躲在隨機一區；連續兩回合沒出現＝名牌自動被撕
   ========================================================= */
const RM_Z=[["wh","貨櫃倉庫",15,15],["sch","廢棄學校",74,14],["mkt","市場小巷",13,50],["fst","樹林小木屋",81,50],["park","停車場",25,74],["roof","頂樓天台",71,76]];
const RM_A=[["hide","躲","安全，同一區不能連躲兩回合"],["search","搜","找線索卡，會被抓"],["hunt","抓","撕同區搜的人"]];
const rmZN=z=>(RM_Z.find(x=>x[0]===z)||["",z])[1];
const rmOrder=ep=>RM_Z.map(x=>x[0]).sort((a,b)=>strHash(ep.id+a)-strHash(ep.id+b));
const rmClosed=(ep,round)=>rmOrder(ep).slice(0,Math.min(4,Math.max(0,round-1)));
const rmOpen=(ep,round)=>{ const c=rmClosed(ep,round); return RM_Z.map(x=>x[0]).filter(z=>!c.includes(z)); };
const rmCardZ=(ep,round)=>rmOpen(ep,round).sort((a,b)=>strHash(ep.id+":c"+round+a)-strHash(ep.id+":c"+round+b)).slice(0,2);

vsRmResolve=function(ep,force){ const r=ep.rm, mv=(r.mv||{})[r.round]||{}, alive=r.alive||[];
  if(!force&&!alive.every(m=>mv[m])) return false;
  const open=rmOpen(ep,r.round), cz=rmCardZ(ep,r.round), log=[], out=new Map(); r.cards=r.cards||{}; r.lastHide=r.lastHide||{}; r.miss=r.miss||{}; r.pos=r.pos||{};
  const pos={}; alive.forEach(m=>{ const x=mv[m];
    if(x&&open.includes(x.z)){ r.miss[m]=0; pos[m]={z:x.z,a:x.a,tg:x.tg}; return; }
    r.miss[m]=(r.miss[m]||0)+1; pos[m]={z:open[strHash(ep.id+m+r.round)%open.length],a:"hide",auto:1};
    if(r.miss[m]>=2) out.set(m,{gone:1}); else log.push(`${vsName(m)} 沒出現，自動躲在${rmZN(pos[m].z)}`); });
  /* 追蹤（3 張卡） */
  alive.forEach(m=>{ const p=pos[m]; if(out.has(m)||p.a!=="track") return; if((r.cards[m]||0)<3||!alive.includes(p.tg)||p.tg===m){ p.a="hide"; return; }
    r.cards[m]-=3; if(!out.has(p.tg)){ out.set(p.tg,{by:m,how:"track"}); log.push(`${vsName(m)} 用 3 張線索卡追蹤到${rmZN(pos[p.tg].z)}，撕下了 ${vsName(p.tg)} 的名牌`); } });
  /* 每一區 */
  open.forEach(z=>{ const here=alive.filter(m=>pos[m].z===z&&!out.has(m)); if(!here.length) return;
    let hs=here.filter(m=>pos[m].a==="hunt");
    if(hs.length>1){ const mx=Math.max(...hs.map(m=>r.cards[m]||0)), top=hs.filter(m=>(r.cards[m]||0)===mx);
      if(top.length===1){ hs.filter(m=>m!==top[0]).forEach(m=>{ out.set(m,{by:top[0]}); log.push(`${rmZN(z)}：${vsName(top[0])} 和 ${vsName(m)} 正面對決，${vsName(top[0])} 的線索卡比較多，撕下了 ${vsName(m)}`); }); hs=top; }
      else { log.push(`${rmZN(z)}：${hs.map(vsName).join("、")} 同時出手，線索卡一樣多，誰都沒撕到`); hs=[]; } }
    const seen=here.filter(m=>!out.has(m)&&(pos[m].a==="search"||(pos[m].a==="hide"&&r.lastHide[m]===z)));
    if(hs.length) seen.forEach(m=>{ out.set(m,{by:hs[0]}); log.push(`${rmZN(z)}：${vsName(hs[0])} 撕下了 ${vsName(m)} 的名牌${pos[m].a==="hide"?"（連續躲同一區被發現）":""}`); });
    if(cz.includes(z)) here.filter(m=>!out.has(m)&&pos[m].a==="search").forEach(m=>{ r.cards[m]=(r.cards[m]||0)+1; log.push(`${vsName(m)} 在${rmZN(z)}找到一張線索卡（共 ${r.cards[m]} 張）`); });
    else if(here.some(m=>!out.has(m)&&pos[m].a==="search")) log.push(`${rmZN(z)} 這回合沒有線索卡`); });
  alive.forEach(m=>{ r.lastHide[m]=pos[m].a==="hide"?pos[m].z:null; });
  out.forEach((o,m)=>{ if(o.gone) log.push(`${vsName(m)} 連續兩回合沒出現，名牌自動被撕`); (r.out=r.out||[]).push({mid:m,r:r.round,by:o.by||null}); });
  if(!out.size) log.unshift("這回合沒有人被撕");
  r.pos[r.round]=pos; (r.log=r.log||[]).push({r:r.round,t:log}); r.alive=alive.filter(m=>!out.has(m));
  if(!r.alive.length){ r.alive=[...out.keys()]; r.out=(r.out||[]).filter(o=>o.r!==r.round); r.log[r.log.length-1].t.push("最後的人同時被撕，一起獲勝"); r.tie=1; }
  r.round++; r.rt=Date.now(); if(rmOpen(ep,r.round).length) { const c=rmClosed(ep,r.round), nc=c[c.length-1]; if(nc&&!rmClosed(ep,r.round-1).includes(nc)) r.log[r.log.length-1].t.push(`下一回合起「${rmZN(nc)}」封鎖`); }
  return true; };

function rmSecHtml(ep,on,me){ const r=ep.rm, alive=r.alive||[], mv=(r.mv||{})[r.round]||{}, mine=me&&mv[me], d=ui.vsRm||{}, cl=rmClosed(ep,r.round), cards=(r.cards||{})[me]||0, last=(r.pos||{})[r.round-1]||{}, act=on&&me&&alive.includes(me)&&!mine;
  const who=z=>Object.keys(last).filter(m=>last[m].z===z);
  const pin=([z,n,x,y])=>{ const c=cl.includes(z), sel=act&&d.z===z, ppl=who(z);
    return `<button class="rm-z ${c?"cl":""} ${sel?"on":""}" style="left:${x}%;top:${y}%" ${act&&!c?`data-a="rmZ" data-v="${z}"`:"disabled"}><b>${n}</b>${c?`<small>封鎖</small>`:""}${ppl.length?`<span class="rm-ppl">${ppl.map(m=>`<i class="${(r.out||[]).some(o=>o.mid===m)?"x":""}">${vsAv(m,22)}</i>`).join("")}</span>`:""}</button>`; };
  const me3=cards>=3;
  const ctl=act?`<div class="rm-ctl"><p class="vs-lab">${d.z?`去「${rmZN(d.z)}」做什麼？`:"先在地圖上點一區"}</p>
      <div class="rm-acts">${[...RM_A,...(me3?[["track","追蹤","用 3 張卡，直接撕一個人"]]:[])].map(([k,n,s])=>`<button class="${d.a===k?"on":""}" data-a="rmA" data-v="${k}" ${d.z||k==="track"?"":"disabled"}><b>${n}</b><small>${s}</small></button>`).join("")}</div>
      ${d.a==="track"?`<p class="vs-lab">要追蹤誰？</p><div class="vs-pick">${alive.filter(m=>m!==me).map(m=>`<button class="${d.tg===m?"on":""}" data-a="rmTg" data-v="${m}">${esc(vsName(m))}</button>`).join("")}</div>`:""}
      <button class="btn btn-main btn-block" data-a="rmGo" data-id="${ep.id}" ${(d.a==="track"?d.tg:d.z&&d.a)?"":"disabled"}>出手</button></div>`
    :on&&me&&alive.includes(me)?`<p class="vs-wait">已出手：${mine.a==="track"?`追蹤 ${esc(vsName(mine.tg))}`:`${rmZN(mine.z)}・${(RM_A.find(x=>x[0]===mine.a)||["",""])[1]}`}，等其他人</p>`:on&&me?`<p class="vs-wait">你的名牌被撕了</p>`:"";
  return `<section class="card vs-sec rm2"><h3>이름표 떼기・第 ${r.round} 回合${on&&r.rt?`<small>還剩 ${Math.floor(rmLeft(r)/36e5)} 小時 ${Math.floor(rmLeft(r)%36e5/6e4)} 分</small>`:""}</h3>
    <div class="rm-map" style="background-image:url(co/vs/rmmap.webp?v=1208)">${RM_Z.map(pin).join("")}<span class="rm-mid">中央廣場</span></div>
    ${r.round>1?`<p class="rm-cap">地圖上的頭像＝上一回合大家在哪一區</p>`:""}
    <div class="vs-tags">${ep.mids.map(m=>{ const o=(r.out||[]).find(x=>x.mid===m), c=(r.cards||{})[m]||0; return `<span class="vs-tag ${o?"out":""}">${vsAv(m,40)}<b>${esc(vsName(m))}</b>${o?`<em>撕</em>`:`<small>${"●".repeat(Math.min(3,c))}${"○".repeat(Math.max(0,3-c))}</small>${on?`<small>${mv[m]?"已出手":"考慮中"}</small>`:""}`}</span>`; }).join("")}</div>
    ${ctl}
    <details class="rm-rule"><summary>怎麼玩</summary><p>每回合選一區＋一個動作。<b>躲</b>最安全，但不能連續兩回合躲同一區；<b>搜</b>可以找線索卡（每回合兩區有卡），但會被同區的人抓；<b>抓</b>會撕下同區在搜的人，兩個人同區都抓就比線索卡。集滿 3 張卡可以<b>追蹤</b>，不管對方在哪都能撕。第 2 回合起每回合封鎖一區。</p></details>
    ${(r.log||[]).length?`<div class="vs-log">${r.log.slice().reverse().map(l=>`<div><b>第 ${l.r} 回合</b>${l.t.map(x=>`<p>${esc(x)}</p>`).join("")}</div>`).join("")}</div>`:""}</section>`; }

document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="rmZ"],[data-a="rmA"],[data-a="rmTg"],[data-a="rmGo"]'); if(!t) return; e.stopPropagation(); const a=t.dataset.a, d=ui.vsRm=ui.vsRm||{};
  if(a==="rmZ"){ d.z=t.dataset.v; if(d.a==="track") d.a=null; }
  else if(a==="rmA"){ d.a=t.dataset.v; if(d.a!=="track") d.tg=null; }
  else if(a==="rmTg") d.tg=t.dataset.v;
  else if(a==="rmGo"){ const ep=vsGet(t.dataset.id), mid=(session()||{}).member; if(!ep||ep.st!=="on"||!ep.rm.alive.includes(mid)) return;
    const mv=ep.rm.mv=ep.rm.mv||{}, R=(mv[ep.rm.round]=mv[ep.rm.round]||{}), open=rmOpen(ep,ep.rm.round);
    R[mid]=d.a==="track"?{z:open[0],a:"track",tg:d.tg,ts:Date.now()}:{z:d.z,a:d.a,ts:Date.now()};
    if(String(ep.id).startsWith("demo_")) ep.rm.alive.filter(m=>m!==mid&&!R[m]).forEach((m,i)=>{ R[m]={z:open[(strHash(m+ep.rm.round)+i)%open.length],a:["hide","search","hunt"][strHash(m+":"+ep.rm.round)%3],ts:Date.now()}; });
    ui.vsRm=null; vsRmResolve(ep,false); vsPut(ep); vsCheck(ep); toast("出手了！"); }
  render(); },true);
