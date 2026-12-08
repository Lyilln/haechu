/* =========================================================
   12/8 聖誕：降臨曆（12/1～12/25，前面沒開到的可以補開）＋ 12/25 金色抽獎券 → 聖誕樹摘吊飾
   ・降臨曆、抽獎紀錄存在每個帳號自己那份（K.xmas）
   ・TIE 一個月全站只有 3 張（XM_TIE，大家共用，用 mkEdit 搶）
   ========================================================= */
const XM_TIE="daisuki_xmas_tie", XM_Y=2026;
const XM_ADV=[0,50,"tv",80,100,120,"tv",100,150,"tv",120,"frame","gacha","tv",120,"cp85","tv","gacha","nameFx",200,"tv","xcard",200,"albTk","vinyl","gold"];   /* 9 號起換成各種獎品 */   // [1]～[25]
const xmOn=()=>{ const d=new Date(); return d.getFullYear()===XM_Y&&d.getMonth()===11&&d.getDate()<=31; };
const xmToday=()=>{ const d=new Date(); return d.getFullYear()===XM_Y&&d.getMonth()===11?Math.min(25,d.getDate()):d.getFullYear()>XM_Y?25:0; };
const xmData=()=>S.get(K.xmas,{})||{};
const xmPut=o=>S.set(K.xmas,o);
const XM_ORN=[[830,630,"r"],[572,735,"g"],[963,948,"s"],[443,1118,"r"],[752,1215,"g"],[1057,1360,"r"],[350,1465,"s"],[725,1645,"s"],[1135,1720,"g"],[322,1840,"r"],[645,2045,"g"],[1105,2065,"s"]];
const xmPrize=k=>k==="tv"?["TIE 7 天","體驗券"]:k==="gold"?["金色","抽獎券"]:RW_T[k]?[RW_T[k][0],""]:["+"+k,"積分"];
function xmGive(k,why){ if(RW_T[k]){ rwGive(k,{why}); return; } if(k==="tv"){ const L=tvAll(), id="tv_xm"+Date.now()+Math.random().toString(36).slice(2,6); L.push({id,from:why,days:TV_DAYS,ts:Date.now(),exp:Date.now()+TV_LIFE}); S.set(K.tieVch,L); return; }
  if(k==="gold") return; const n=+k; if(n>0){ S.set(K.points,points()+n); try{ const lg=S.get(K.earnLog,[])||[]; lg.push({k:"xmas",n,why,ts:Date.now()}); S.set(K.earnLog,lg.slice(-600)); }catch(e){} } }
function xmOpen(days){ const o=xmData(), A=o.adv=o.adv||{}; let got=[];
  days.forEach(d=>{ if(A[d]||d>xmToday()) return; A[d]=Date.now(); const k=XM_ADV[d]; xmGive(k,`聖誕降臨曆 12/${d}`); if(k==="gold") o.ticket=(o.ticket||0)+1; got.push(d); });
  xmPut(o); return got; }
/* 聖誕小卡：抽到的那位藝人（從追蹤的團裡挑） */
function xmCardMid(){ const f=followed(), ms=f.flatMap(g=>(typeof grpMembers==="function"?grpMembers(g):[]).filter(m=>MEMBERS[m]&&!MEMBERS[m].official)); const all=ms.length?ms:Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official); return all[Math.random()*all.length|0]; }
const xmCardHtml=mid=>{ const p=mPhoto(mid)||""; return `<div class="xm-pc">${p?`<span style="background-image:url('${esc(p)}')"></span>`:`<span style="background:${grad((MEMBERS[mid]||{}).g||0)}"></span>`}<b>${esc(artName(mid,"feed"))}</b><small>XMAS ${XM_Y}</small></div>`; };
async function xmDraw(i){ const o=xmData(); if(!(o.ticket>0)||o.draw) return; let pz="card", me=myEmail();
  const r=Math.random();
  if(r<.15){ try{ const ok=await mkEdit(XM_TIE,v=>{ const L=Array.isArray(v)?v.slice():[]; if(L.length>=3||L.includes(me)) return false; L.push(me); return {v:L}; }); if(ok) pz="tie"; }catch(e){} }
  if(pz!=="tie") pz=Math.random()<.59?"card":"pts";
  const o2=xmData(); o2.ticket=(o2.ticket||1)-1; o2.draw={pz,orn:i,ts:Date.now()};
  if(pz==="card"){ o2.draw.mid=xmCardMid(); (o2.cards=o2.cards||[]).push({mid:o2.draw.mid,ts:Date.now()}); }
  if(pz==="pts") xmGive(500,"聖誕樹抽獎");
  if(pz==="tie"){ const L=tvAll(); L.push({id:"tv_xmtie",from:"聖誕樹抽獎",days:30,ts:Date.now(),exp:Date.now()+TV_LIFE}); S.set(K.tieVch,L); }
  xmPut(o2); return o2.draw; }
const xmTieLeft=()=>Math.max(0,3-((S.get(XM_TIE,[])||[]).length));

/* ---------- 畫面 ---------- */
function viewXmas(id){ if(id==="draw") return coreHead("聖誕樹抽獎")+xmDrawHtml();
  const o=xmData(), A=o.adv||{}, T=xmToday(), miss=[]; for(let d=1;d<T;d++) if(!A[d]) miss.push(d);
  const cell=d=>{ const k=XM_ADV[d], op=!!A[d], [a,b]=xmPrize(k), tod=d===T&&!op, fu=d>T;
    return `<button class="xm-d ${op?"op":""} ${tod?"tod":""} ${fu?"fu":""} ${d===25?"big":""} ${!op&&d<T?"miss":""}" ${!op&&!fu?`data-a="xmOpen" data-v="${d}"`:""}>${op?`<em>${d}</em><span>${a}<small>${b}</small></span>`:`<b>${d}</b><small>${d===25?"XMAS":"DEC"}</small>`}</button>`; };
  const last=Object.keys(A).map(Number).sort((a,b)=>A[b]-A[a])[0];
  return coreHead("聖誕降臨曆")+`<main class="page xm"><div class="xm-hd"><div class="xm-k">Advent Calendar · ${XM_Y}</div><h1>聖誕降臨曆</h1><p>每天開一格，12/25 送金色抽獎券・已開 ${Object.keys(A).length} / 25</p></div>
    ${miss.length?`<button class="xm-back" data-a="xmOpen" data-v="${miss.join(",")}">前面還有 ${miss.length} 格沒開・一次補開 ›</button>`:""}
    <div class="xm-grid">${Array.from({length:25},(_,i)=>cell(i+1)).join("")}</div>
    ${o.ticket>0||o.draw?`<button class="xm-rw gold" data-a="coreGo" data-v="xmas&id=draw"><i class="xm-tk"><span>GOLDEN</span><b>Ticket</b></i><span><b>${o.draw?"已經抽過了":"金色抽獎券 × "+o.ticket}</b><small>${o.draw?"看看你抽到什麼":"到聖誕樹摘一顆吊飾"}</small></span><em>›</em></button>`
      :last?`<div class="xm-rw"><i class="xm-ic">🎁</i><span><b>12/${last}：${xmPrize(XM_ADV[last]).join(" ")}</b><small>${T<25?"明天 00:00 開下一格":"聖誕快樂"}</small></span></div>`:""}
    ${(o.cards||[]).length?`<div class="xm-sh">我的聖誕小卡</div><div class="xm-cards">${o.cards.map(c=>xmCardHtml(c.mid)).join("")}</div>`:""}</main>`; }
function xmDrawHtml(){ const o=xmData(), d=o.draw, left=xmTieLeft();
  const res=d?`<div class="xm-pop"><span class="xm-k">You Got</span><h2>${d.pz==="tie"?"TIE 一個月":d.pz==="pts"?"500 積分":"限定聖誕小卡"}</h2><p>${d.pz==="tie"?"全站只有 3 張，恭喜！券在 TIE 裡":d.pz==="pts"?"已經加進你的積分":"已收進聖誕降臨曆"}</p>${d.pz==="card"?xmCardHtml(d.mid):`<div class="xm-big">${d.pz==="tie"?"💌":"✦"}</div>`}</div>`:"";
  return `<main class="page xm xm-dr"><div class="xm-tree">${XM_ORN.map(([x,y],i)=>`<button class="xm-o ${d&&d.orn===i?"got":""} ${d&&d.orn!==i?"dim":""}" style="left:${(x/1450*100).toFixed(2)}%;top:${(y/2576*100).toFixed(2)}%" ${!d&&o.ticket>0?`data-a="xmDraw" data-v="${i}"`:"disabled"} aria-label="吊飾 ${i+1}"></button>`).join("")}${res}</div>
    <div class="xm-dh">${d?"":o.ticket>0?`選一顆吊飾摘下來・<b>TIE 一個月</b> 剩 ${left} / 3`:"12/25 開降臨曆最後一格拿金色抽獎券"}</div>
    <i class="xm-tk fl"><span>GOLDEN</span><b>Ticket</b><span>× ${o.ticket||0}</span></i></main>`; }

document.addEventListener("click",async e=>{ const t=e.target.closest('[data-a="xmOpen"],[data-a="xmDraw"]'); if(!t) return; e.stopPropagation();
  if(t.dataset.a==="xmOpen"){ const g=xmOpen(t.dataset.v.split(",").map(Number)); if(g.length){ const sum=g.reduce((s,d)=>s+(+XM_ADV[d]||0),0), tv=g.filter(d=>XM_ADV[d]==="tv").length, gold=g.some(d=>XM_ADV[d]==="gold"), oth=g.filter(d=>RW_T[XM_ADV[d]]).map(d=>RW_T[XM_ADV[d]][0]);
      toast(`開了 ${g.length} 格：${[sum?`+${fmt(sum)} 積分`:"",tv?`TIE 7 天券 ×${tv}`:"",...oth,gold?"金色抽獎券！":""].filter(Boolean).join("・")}`); try{ confetti(innerWidth/2,innerHeight*.4,{mode:"snow"}); }catch(x){} } render(); return; }
  const i=+t.dataset.v; t.classList.add("pick"); document.querySelectorAll(".xm-o").forEach(b=>b.disabled=true);
  const [r]=await Promise.all([xmDraw(i),new Promise(r=>setTimeout(r,1100))]); render(); if(r) try{ confetti(innerWidth/2,innerHeight*.45,{cols:["#e2bd73","#fff3c8","#b8283f"]}); }catch(x){} },true);
/* ---------- 找聖誕老人：聖誕期間地圖上每 6 小時換一個地方躲；找到就拿小禮物（每個時段一次） ---------- */
const XM_SPOTS=[[520,610,"屋頂"],[905,520,"橋墩"],[1330,520,"公園"],[1605,860,"樹後"],[2470,560,"屋頂"],[2560,890,"路燈"],[840,960,"咖啡廳旁"],[2120,450,"河邊"],[300,820,"樹後"],[1780,330,"屋頂"],[2900,780,"停車場"],[1150,1050,"巷口"]];
const XM_SG=[["pts",80],["pts",120],["pts",150],["gacha"],["pts",200],["cp85"],["pts",100],["frame"]];
const xmSlot=()=>{ const d=new Date(); return `${d.getMonth()+1}-${d.getDate()}-${Math.floor(d.getHours()/6)}`; };
const xmSpot=()=>XM_SPOTS[strHash("santa"+xmSlot())%XM_SPOTS.length];
function xmSantaHtml(){ try{ if(!fmXmas()||!session()) return ""; const o=xmData(); if((o.santa||{})[xmSlot()]) return ""; const [x,y]=xmSpot();
  return `<button class="xm-santa" style="left:${(x/FMAP_W*100).toFixed(2)}%;top:${(y/FMAP_H*100).toFixed(2)}%" data-a="xmSanta" aria-label="聖誕老人"><img src="co/xmas/santa.webp?v=2" alt=""></button>`; }catch(e){ return ""; } }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="xmSanta"]'); if(!t) return; e.stopPropagation(); const o=xmData(), k=xmSlot(); o.santa=o.santa||{}; if(o.santa[k]) return;
  const g=XM_SG[strHash(k+myEmail())%XM_SG.length]; o.santa[k]=Date.now(); xmPut(o);
  let txt; if(g[0]==="pts"){ xmGive(g[1],"找到聖誕老人"); txt=`+${g[1]} 積分`; } else { rwGive(g[0],{why:"找到聖誕老人"}); txt=RW_T[g[0]][0]; }
  t.classList.add("got"); try{ const r=t.getBoundingClientRect(); confetti(r.left+r.width/2,r.top+r.height/2,{cols:["#e2bd73","#b8283f","#fff"]}); }catch(x){}
  setTimeout(()=>{ toast(`找到聖誕老人了！${txt}・6 小時後他會躲到別的地方`); render(); },700); },true);
