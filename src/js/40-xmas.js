/* =========================================================
   12/8 聖誕：降臨曆（12/1～12/25，前面沒開到的可以補開）＋ 12/25 金色抽獎券 → 聖誕樹摘吊飾
   ・降臨曆、抽獎紀錄存在每個帳號自己那份（K.xmas）
   ・TIE 一個月全站只有 3 張（XM_TIE，大家共用，用 mkEdit 搶）
   ========================================================= */
const XM_TIE="daisuki_xmas_tie", XM_Y=2026;
const XM_ADV=[0,"x","tv1","x","gacha","frame3","x","cp90","tv1","x","fx3","x","tv3","gacha","x","frame3","x","cp90","x","tv1","fx3","x","gacha","x","tv3","gold"];   /* 戳戳樂裡的 25 格（每個人位置不一樣，"x" 是空的） */
const XM_LEG=[0,50,"tv",80,100,120,"tv",100,150,"tv",120];   /* 舊版降臨曆 1～10 號 */   /* 戳戳樂裡的 25 格（每個人位置不一樣） */
const xmOn=()=>{ const d=new Date(); return d.getFullYear()===XM_Y&&d.getMonth()===11&&d.getDate()<=31; };
const xmToday=()=>{ const d=new Date(); return d.getFullYear()===XM_Y&&d.getMonth()===11?Math.min(25,d.getDate()):d.getFullYear()>XM_Y?25:0; };
const xmData=()=>{ const o=S.get(K.xmas,{})||{}; if(!o.santa&&!o._mig&&(!HB_ON||HB.ver[pk(K.xmas)]!=null)){ try{ const sh=store.get("daisuki_xmas",undefined); if(sh&&sh.santa){ o.santa={...sh.santa}; o._mig=1; S.set(K.xmas,o); } }catch(e){} } return o; };   /* 12/9 以前共用那份裡已經找過的聖誕老人，搬過來，不用再找一次 */
const xmPut=o=>{ const cur=S.get(K.xmas,{})||{}; S.set(K.xmas,{...o,rw:cur.rw||o.rw||[]}); };   /* 12/8 修：發獎品時寫進去的 rw 不會被這份舊的蓋掉 */
const XM_ORN=[[830,630,"r"],[572,735,"g"],[963,948,"s"],[443,1118,"r"],[752,1215,"g"],[1057,1360,"r"],[350,1465,"s"],[725,1645,"s"],[1135,1720,"g"],[322,1840,"r"],[645,2045,"g"],[1105,2065,"s"]];
const XM_PZ={tv1:["TIE 1 天","體驗券"],tv3:["TIE 3 天","體驗券"],frame3:["聖誕頭像框","3 天"],fx3:["名字特效","3 天"],gacha:["小卡","單抽券"],cp90:["9 折","折價券"]};
const xmPrize=k=>XM_PZ[k]?XM_PZ[k]:k==="x"?["空的",""]:k==="tv"?["TIE 7 天","體驗券"]:k==="gold"?["金色","抽獎券"]:k==="goldx"?["差一點","+50 積分"]:RW_T[k]?[RW_T[k][0],""]:["+"+k,"積分"];
function xmGive(k,why){ if(RW_T[k]){ rwGive(k,{why}); return; } if(k==="tv"){ const L=tvAll(), id="tv_xm"+Date.now()+Math.random().toString(36).slice(2,6); L.push({id,from:why,days:TV_DAYS,ts:Date.now(),exp:Date.now()+TV_LIFE}); S.set(K.tieVch,L); return; }
  if(k==="gold") return; const n=+k; if(n>0){ S.set(K.points,points()+n); try{ const lg=S.get(K.earnLog,[])||[]; lg.push({k:"xmas",n,why,ts:Date.now()}); S.set(K.earnLog,lg.slice(-600)); }catch(e){} } }
/* 聖誕小卡：抽到的那位藝人（從追蹤的團裡挑） */
function xmCardMid(){ const f=followed(), ms=f.flatMap(g=>(typeof grpMembers==="function"?grpMembers(g):[]).filter(m=>MEMBERS[m]&&!MEMBERS[m].official)); const all=ms.length?ms:Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official); return all[Math.random()*all.length|0]; }
const xmCardHtml=mid=>{ const p=mPhoto(mid)||""; return `<div class="xm-pc">${p?`<span style="background-image:url('${esc(p)}')"></span>`:`<span style="background:${grad((MEMBERS[mid]||{}).g||0)}"></span>`}<b>${esc(artName(mid,"feed"))}</b><small>XMAS ${XM_Y}</small></div>`; };
const XM_TP=[["xcard",18],["cp85",11],["albTk",7],["gacha",12],["ms7",9],["vinyl",7],["frame",9],["nameFx",8],["sign",4],["fsPri",4],["pts",11]];   /* 聖誕樹吊飾的獎品（權重） */
async function xmDraw(i){ const o=xmData(); if(!(o.ticket>0)||o.draw) return; let pz="", me=myEmail();
  const nd=new Date(), dd=nd.getMonth()===11?nd.getDate():31, pT=dd>=30?1:dd>=28?.6:dd>=27?.35:dd>=26?.2:.1;   /* 越後面抽的人越少，TIE 機率越高，確保 3 張送完 */
  if(Math.random()<pT){ try{ const ok=await mkEdit(XM_TIE,v=>{ const L=Array.isArray(v)?v.slice():[]; if(L.length>=3||L.includes(me)) return false; L.push(me); return {v:L}; }); if(ok) pz="tie"; }catch(e){} }
  if(!pz&&Math.random()<.2) pz="none";   /* 空吊飾 */
  if(!pz){ let r=Math.random()*XM_TP.reduce((s,x)=>s+x[1],0); for(const [k,w] of XM_TP){ if((r-=w)<=0){ pz=k; break; } } pz=pz||"xcard"; }
  const o2=xmData(); o2.ticket=(o2.ticket||1)-1; o2.draw={pz,orn:i,ts:Date.now()};
  if(pz==="xcard"){ o2.draw.mid=xmCardMid(); (o2.cards=o2.cards||[]).push({mid:o2.draw.mid,ts:Date.now()}); }
  xmPut(o2);
  if(pz==="none"){} else if(pz==="pts") xmGive(500,"聖誕樹抽獎"); else if(pz==="tie") rwGive("tv30",{why:"聖誕樹抽獎"}); else if(pz!=="xcard") rwGive(pz,{why:"聖誕樹抽獎"});
  if(pz==="xcard"){ const L=rwAll(); L.push({id:"rw"+Date.now().toString(36),type:"xcard",mid:o2.draw.mid,no:1+(strHash(me+o2.draw.ts)%999),why:"聖誕樹抽獎",ts:Date.now()}); rwSave(L); }
  return o2.draw; }
/* 12/14 金色抽獎券全站只有 3 張：戳到金色那格時才看運氣（越接近 12/25 機率越高，12/25 還有剩就一定中）；沒中的那格變「差一點」+50 積分 */
const XM_GOLD="daisuki_xmas_gold";
const xmGoldLeft=()=>Math.max(0,3-((S.get(XM_GOLD,[])||[]).length));
async function xmGoldTry(d){ const o=xmData(), A=o.adv||{}, c=A[d]; if(!c||c.k!=="gold"||!c.pend) return null; const me=myEmail(), nd=new Date(), dd=nd.getMonth()===11?nd.getDate():31, p=dd>=25?1:dd>=24?.5:dd>=21?.2:.06; let win=false;
  if(Math.random()<p){ try{ win=!!(await mkEdit(XM_GOLD,v=>{ const L=Array.isArray(v)?v.slice():[]; if(L.length>=3||L.includes(me)) return false; L.push(me); return {v:L}; })); }catch(e){} }
  const o2=xmData(), c2=(o2.adv||{})[d]; if(!c2) return null; delete c2.pend; if(win){ o2.ticket=(o2.ticket||0)+1; } else { c2.k="goldx"; xmGive(50,"聖誕戳戳樂金色格"); } xmPut(o2); return win; }
/* 之前已經拿到金券的人：先登記，3 張滿了就換成小卡單抽券 */
function xmGoldMig(){ try{ if(HB_ON&&!HB.pulled) return; const o=xmData(), me=myEmail(); if(!me||o._g3) return; const has=o.ticket>0||!!o.draw; if(!has){ o._g3=1; xmPut(o); return; }
  mkEdit(XM_GOLD,v=>{ const L=Array.isArray(v)?v.slice():[]; if(L.includes(me)) return {v:L,out:"in"}; if(L.length>=3) return false; L.push(me); return {v:L,out:"in"}; }).then(r=>{ const o2=xmData(); o2._g3=1;
    if(!r&&!o2.draw){ o2.ticket=0; Object.keys(o2.adv||{}).forEach(d=>{ const c=o2.adv[d]; if(c&&c.k==="gold") c.k="goldx"; }); rwGive("gacha",{why:"聖誕戳戳樂"}); }   /* 12/14 不跳通知給粉絲 */
    xmPut(o2); try{ render(); }catch(e){} }).catch(()=>{}); }catch(e){} }
setTimeout(xmGoldMig,6000); setTimeout(xmGoldMig,20000);
const xmTieLeft=()=>Math.max(0,3-((S.get(XM_TIE,[])||[]).length));

/* ---------- 畫面 ---------- */
/* 降臨曆戳戳樂：外觀跟降臨曆一樣（12/1～12/25 一天一格，沒開的可以補開），但每個人每格裡的東西不一樣（洗牌），戳下去紙破掉 */
const xmBoard=()=>{ const me=String(myEmail()||"x"), A=xmData().adv||{}, L=XM_ADV.slice(1).map((k,i)=>({k,o:strHash(me+":xm:"+i)})).sort((a,b)=>a.o-b.o).map(x=>x.k);
  const B=[0,...L]; Object.keys(A).forEach(d=>{ if(typeof A[d]==="number"){ const j=B.indexOf(XM_LEG[d],1); if(j>0&&j!==+d){ const t=B[d]; B[d]=B[j]; B[j]=t; } } });   /* 舊版已經開過的格子維持當時拿到的 */
  const g=B.indexOf("gold"), o=xmData(); if(g>0&&A[g]&&xmGot(A,g)!=="gold"&&xmGot(A,g)!=="goldx"&&!Object.keys(A).some(d=>xmGot(A,d)==="goldx")&&!o.ticket&&!o.draw){ const fr=[]; for(let d=1;d<=25;d++) if(!A[d]) fr.push(d); if(fr.length){ const d=fr[strHash(me+":xg")%fr.length], t=B[d]; B[d]="gold"; B[g]=t; } }   /* 金色抽獎券一定留在還沒戳的格子 */
  return B; };
function xmOpen(days){ const o=xmData(), A=o.adv=o.adv||{}, B=xmBoard(), got=[];
  days.forEach(d=>{ if(A[d]||d>xmToday()) return; const k=B[d]; A[d]={k,ts:Date.now(),...(k==="gold"?{pend:1}:{})}; xmGive(k,`聖誕戳戳樂 12/${d}`); got.push(k); });
  xmPut(o); return got; }
const xmPokes=o=>{ o=o||xmData(); const A=o.adv||{}; let n=0; for(let d=1;d<=xmToday();d++) if(!A[d]) n++; return n; };
const xmGot=(A,d)=>{ const v=A[d]; return v&&typeof v==="object"?v.k:XM_LEG[d]; };
/* 12/8 戳完只換有變的格子（整頁重畫的話，今天那格的光會重新開始、閃一下） */
function xmPatch(){ try{ const cur=document.querySelector("main.xm"); if(!cur){ render(); return; } const tp=document.createElement("div"); tp.innerHTML=viewXmas(); const nw=tp.querySelector("main.xm"); if(!nw){ render(); return; }
  const cs=[...cur.querySelectorAll(".xm-grid>.xm-d")], ns=[...nw.querySelectorAll(".xm-grid>.xm-d")]; if(cs.length!==ns.length){ render(); return; }
  cs.forEach((c,i)=>{ if(c.outerHTML!==ns[i].outerHTML) c.replaceWith(ns[i].cloneNode(true)); });
  [...cur.children].forEach(c=>{ if(!c.classList.contains("xm-grid")) c.remove(); }); const g=cur.querySelector(".xm-grid"); [...nw.children].forEach(c=>{ if(c.classList.contains("xm-grid")) return; const k=c.cloneNode(true); if([...nw.children].indexOf(c)<[...nw.children].findIndex(x=>x.classList.contains("xm-grid"))) cur.insertBefore(k,g); else cur.appendChild(k); }); }catch(e){ render(); } }
function viewXmas(id){ if(id==="draw") return coreHead("聖誕樹抽獎")+xmDrawHtml();
  const o=xmData(), A=o.adv||{}, T=xmToday(), miss=[]; for(let d=1;d<T;d++) if(!A[d]) miss.push(d);
  const cell=d=>{ const op=!!A[d], k=op?xmGot(A,d):"", [a,b]=op?xmPrize(k):["",""], tod=d===T&&!op, fu=d>T;
    return `<button class="xm-d ${op?"op":""} ${op&&k==="gold"?"gd":""} ${op&&k==="x"?"em":""} ${tod?"tod":""} ${fu?"fu":""} ${d===25?"big":""} ${!op&&d<T?"miss":""}" ${!op&&!fu?`data-a="xmOpen" data-v="${d}"`:""}>${op?`<em>${d}</em><span>${a}<small>${b}</small></span>`:`<b>${d}</b><small>${d===25?"XMAS":"DEC"}</small>`}</button>`; };
  return coreHead("聖誕戳戳樂")+`<main class="page xm"><div class="xm-hd"><div class="xm-k">Advent Poke · ${XM_Y}</div><h1>聖誕戳戳樂</h1><p>每天戳一格・每個人格子裡的東西都不一樣・已戳 ${Object.keys(A).length} / 25</p></div>
    ${miss.length?`<button class="xm-back" data-a="xmOpen" data-v="${miss.join(",")}">前面還有 ${miss.length} 格沒戳・一次補戳 ›</button>`:""}
    <div class="xm-grid">${Array.from({length:25},(_,i)=>cell(i+1)).join("")}</div>
    ${o.ticket>0||o.draw?`<button class="xm-rw gold" data-a="coreGo" data-v="xmas&id=draw"><i class="xm-tk"><span>GOLDEN</span><b>Ticket</b></i><span><b>${o.draw?"已經抽過了":T>=25?"金色抽獎券 × "+o.ticket:"金色抽獎券到手！"}</b><small>${o.draw?"看看你抽到什麼":T>=25?"到聖誕樹摘一顆吊飾":"12/25 聖誕樹開放抽獎"}</small></span><em>›</em></button>`:`<p class="xm-tip">25 格裡藏著一張金色抽獎券，12/25 可以到聖誕樹抽大獎</p>`}
    ${(o.cards||[]).length?`<div class="xm-sh">我的聖誕小卡</div><div class="xm-cards">${o.cards.map(c=>xmCardHtml(c.mid)).join("")}</div>`:""}</main>`; }
function xmDrawHtml(){ const o=xmData(), d=o.draw, left=xmTieLeft();
  const res=d?`<div class="xm-pop"><span class="xm-k">You Got</span><h2>${d.pz==="none"?"空的吊飾":d.pz==="tie"?"TIE 一個月":d.pz==="pts"?"500 積分":d.pz==="xcard"||d.pz==="card"?"限定聖誕小卡":(RW_T[d.pz]||[""])[0]}</h2><p>${d.pz==="none"?"這顆裡面什麼都沒有，明年再來":d.pz==="tie"?"全站只有 3 張，恭喜！券在 TIE 裡":d.pz==="pts"?"已經加進你的積分":"已收進 ME 的「獎品」"}</p>${d.pz==="xcard"||d.pz==="card"?xmCardHtml(d.mid):`<div class="xm-big">${d.pz==="tie"?"💌":"✦"}</div>`}</div>`:"";
  return `<main class="page xm xm-dr"><div class="xm-tree">${XM_ORN.map(([x,y],i)=>`<button class="xm-o ${d&&d.orn===i?"got":""} ${d&&d.orn!==i?"dim":""}" style="left:${(x/1450*100).toFixed(2)}%;top:${(y/2576*100).toFixed(2)}%" ${!d&&o.ticket>0&&xmToday()>=25?`data-a="xmDraw" data-v="${i}"`:"disabled"} aria-label="吊飾 ${i+1}"></button>`).join("")}${res}</div>
    <div class="xm-dh">${d?"":o.ticket>0&&xmToday()<25?"12/25 才能摘吊飾，再等一下":o.ticket>0?(left<=0?"選一顆吊飾摘下來・<b>TIE 一個月</b> 已經被抽完了":"選一顆吊飾摘下來・<b>TIE 一個月</b> 全站只有 3 張"):"金券藏在戳戳樂的格子裡，全站共 3 張；聖誕樹的 TIE 大獎另外算"}</div>
    <i class="xm-tk fl"><span>GOLDEN</span><b>Ticket</b><span>× ${o.ticket||0}</span></i></main>`; }

document.addEventListener("click",async e=>{ const t=e.target.closest('[data-a="xmOpen"],[data-a="xmDraw"]'); if(!t) return; e.stopPropagation();
  if(t.dataset.a==="xmOpen"){ const ds=t.dataset.v.split(",").map(Number), one=ds.length===1; if(one) t.classList.add("tear"); else document.querySelectorAll(".xm-d.miss").forEach(c=>c.classList.add("tear"));
    const g=xmOpen(ds); if(!g.length){ render(); return; }
    if(g.includes("gold")){ const B=xmBoard(), d=ds.find(x=>B[x]==="gold"); const w=await xmGoldTry(d); if(!w){ g[g.indexOf("gold")]="goldx"; } }
    setTimeout(()=>{ xmPatch(); const sum=g.reduce((s,k)=>s+(+k||0),0), tv=g.filter(k=>k==="tv").length, gold=g.includes("gold"), em=g.filter(k=>k==="x").length;
      const got=g.filter(k=>k!=="x"); toast(one?(g[0]==="x"?"這格是空的，明天再來":g[0]==="gold"?"金色抽獎券！全站只有 3 張，12/25 到聖誕樹抽大獎":g[0]==="goldx"?(xmGoldLeft()<=0?"金色格・金券已經發完了・+50 積分":"金色格・這次沒抽中・+50 積分"):`${xmPrize(g[0]).join(" ")}・收進 ME 的「獎品」`):`戳開 ${g.length} 格・拿到 ${got.length} 樣${gold?"・含金色抽獎券！":""}・在 ME 的「獎品」`);
      try{ const r=t.getBoundingClientRect(); if(!(one&&g[0]==="x")) confetti(one?r.left+r.width/2:innerWidth/2,one?r.top+r.height/2:innerHeight*.4,gold?{cols:["#e2bd73","#fff3c8","#b8283f"]}:{}); }catch(x){} },420); return; }
  const i=+t.dataset.v; t.classList.add("pick"); document.querySelectorAll(".xm-o").forEach(b=>b.disabled=true);
  const [r]=await Promise.all([xmDraw(i),new Promise(r=>setTimeout(r,1100))]); render(); if(r&&r.pz!=="none") try{ confetti(innerWidth/2,innerHeight*.45,{cols:["#e2bd73","#fff3c8","#b8283f"]}); }catch(x){} },true);
/* ---------- 找聖誕老人：聖誕期間地圖上每 6 小時換一個地方躲；找到就拿小禮物（每個時段一次） ---------- */
const XM_SPOTS=[[600,600,"大樓旁樹後","b"],[800,500,"河邊樹後","b"],[1310,465,"橋上","b"],[1640,860,"大樓邊","r"],[2545,665,"樹後","b"],[2510,850,"路樹後","b"],[920,1080,"咖啡廳陽傘後","b"],[2165,410,"樹叢後","b"],[365,808,"屋頂","b"],[1780,350,"樹林","b"],[2905,905,"體育館樹後","b"],[1050,980,"路樹後","b"],[80,667,"路邊樹後","b"],[333,193,"機場航廈後","b"],[933,320,"河岸樹叢","b"],[1467,320,"電視台大樓後","b"],[1160,533,"橋墩旁","l"],[1213,747,"大聖誕樹後","l"],[1053,853,"粉紅樹後","b"],[107,1147,"屋頂","b"],[1333,1160,"大樓後","r"],[1147,1227,"行道樹後","b"],[1413,827,"階梯旁","l"],[267,867,"公寓後","r"],[2069,747,"倉庫屋頂","b"],[1936,1067,"貨車後","r"],[2336,933,"貨車後","l"],[2789,800,"體育館柱子","l"],[2243,333,"展覽館後","b"],[2389,160,"山上","b"],[2936,507,"橋上","l"],[2696,1173,"屋頂","b"],[3003,1067,"大樓後","r"],[2683,1027,"路樹後","b"],[2936,333,"樓房後","b"],[1843,1160,"樹後","b"],
  [215,630,"樹叢後","b"],[330,650,"樹後","b"],[540,690,"路口樹後","b"],[680,690,"看板後","b"],[760,560,"路邊樹後","b"],[560,770,"路樹後","b"],[300,930,"大樓前樹後","b"],[420,920,"樹後","b"],[610,540,"小房子屋頂","b"],[548,500,"看板旁","l"],[720,640,"看板上","b"],[330,780,"屋頂","b"],[650,850,"咖啡廳屋頂","b"],[230,560,"矮樓屋頂","b"],[745,780,"樹後","b"],[450,350,"大樓頂樓","b"],[960,640,"樹後","b"],[1070,640,"樹後","b"],[1290,650,"樹後","b"],[1410,650,"樹後","b"],[1490,650,"樹後","b"],[1000,740,"粉紅樹後","b"],[1360,740,"粉紅樹後","b"],[1550,760,"樹後","b"],[930,810,"樹後","b"],[1270,900,"路樹後","b"],[1360,890,"路樹後","b"],[1440,870,"樹後","b"],[1120,870,"樹後","b"],[1220,480,"橋墩上","b"],[1490,430,"橋上","b"],[1050,520,"橋上","b"],[960,550,"橋墩","b"],[1340,360,"對岸樹後","b"],[1480,365,"河岸樹後","b"],[1020,340,"對岸樹後","b"],[1570,340,"樹後","b"],[2030,420,"河岸樹後","b"],[2130,415,"河岸樹後","b"],[2250,420,"河岸樹後","b"],[2350,420,"河岸樹後","b"],[1830,400,"樹叢後","b"],[1930,400,"樹叢後","b"],[1730,660,"河邊樹後","b"],[1850,650,"河邊樹後","b"],[1960,650,"河邊樹後","b"],[2070,670,"河邊樹後","b"],[2160,660,"河邊樹後","b"],[2260,670,"河邊樹後","b"],[2360,680,"河邊樹後","b"],[1920,720,"倉庫屋頂","b"],[2030,710,"屋頂","b"],[1760,850,"屋頂","b"],[2300,960,"貨車後","r"],[2360,810,"路樹後","b"],[2250,850,"樹後","b"],[1640,940,"樹後","b"],[2560,430,"河岸樹後","b"],[2650,425,"河岸樹後","b"],[2750,420,"河岸樹後","b"],[2860,420,"河岸樹後","b"],[2460,425,"河岸樹後","b"],[2700,570,"橋上","b"],[2830,520,"橋墩上","b"],[2750,610,"體育館屋頂","b"],[2920,660,"體育館屋頂","b"],[2510,770,"柱子後","l"],[2860,770,"柱子後","r"],[2580,860,"樹後","b"],[2680,860,"樹後","b"],[2880,860,"樹後","b"],[2780,910,"樹後","b"],[2480,850,"樹後","b"],[2560,940,"看板後","b"],[2440,660,"樹後","b"],[180,520,"大樓邊","r"],[430,670,"樹後","b"],[785,700,"樹後","b"],[860,670,"樹後","b"],[890,720,"樹後","b"],[1500,800,"樹後","b"],[1660,660,"河邊樹後","b"],[2290,730,"樹後","b"],[2430,810,"樹後","b"]];   /* 12/9 加到 38 個；12/17 她要 108 個：畫面中間看得到的地方再加 84 個（樹叢、屋頂、橋上、看板、體育館），能用的剛好 108 個 */   /* 第 4 個：躲在東西後面，只露出上半身（b）或半邊（l／r） */
const XM_SG=[["pts",80],["pts",120],["pts",150],["gacha"],["pts",200],["cp85"],["pts",100],["frame"]];
const xmSlot=()=>{ const d=new Date(); return `${d.getMonth()+1}-${d.getDate()}-${Math.floor(d.getHours()/6)}`; };
/* 12/9 找到他之後滿 6 小時才會再出現（不是固定時段）；每個人看到的位置不一樣，也不會跟上一次同一個地方 */
const XM_GAP=6*36e5;
const xmFinds=o=>Object.values((o||{}).santa||{}).map(Number).filter(Boolean).sort((a,b)=>a-b);
const xmSantaReady=o=>{ const F=xmFinds(o), last=F[F.length-1]||0; return Date.now()-last>=XM_GAP; };
/* 12/17 她：聖誕老人躲到最右下角、被底下選單蓋住根本點不到 → 只用畫面中間看得到的位置（上面的切換列、下面的藝人列和選單都會擋，地圖最左最右邊也不用） */
const XM_OK=XM_SPOTS.filter(([x,y])=>y>=300&&y<=980&&x>=160&&x<=2970);
const xmSpot=()=>{ const XM_SPOTS=XM_OK, F=xmFinds(xmData()), n=XM_SPOTS.length, em=String(myEmail()||""), a=F[F.length-1]||0, b=F[F.length-2]||0; let i=strHash("santa"+em+a)%n; if(F.length&&i===strHash("santa"+em+b)%n) i=(i+11)%n; return XM_SPOTS[i]; };
function xmSantaHtml(){ try{ if(!fmXmas()||!session()) return ""; const o=xmData(); if(!xmSantaReady(o)) return ""; const [x,y,,h]=xmSpot();
  return `<button class="xm-santa hd-${h||"b"}" style="left:${(x/FMAP_W*100).toFixed(2)}%;top:${(y/FMAP_H*100).toFixed(2)}%" data-a="xmSanta" aria-label="聖誕老人"><img src="co/xmas/santa.webp?v=2" alt=""></button>`; }catch(e){ return ""; } }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="xmSanta"]'); if(!t) return; e.stopPropagation(); const o=xmData(), k="t"+Date.now(); o.santa=o.santa||{}; if(!xmSantaReady(o)) return;
  const g=XM_SG[strHash(k+myEmail())%XM_SG.length]; o.santa[k]=Date.now(); xmPut(o);
  let txt; if(g[0]==="pts"){ const r=(strHash(k+myEmail()+":p")%1000)/1000, n=5+Math.round(295*r*r); xmGive(n,"找到聖誕老人"); txt=`+${n} 積分`; }   /* 12/8 積分 5～300，越多越少見 */ else { rwGive(g[0],{why:"找到聖誕老人"}); txt=RW_T[g[0]][0]; }
  t.classList.add("got");
  setTimeout(()=>{ render(); const d=document.createElement("div"); d.className="xm-fd"; d.innerHTML=`<div class="xm-fdc"><img src="co/xmas/santa.webp?v=2" alt=""><div class="xm-say">呵呵呵，被你找到了！</div>
    <div class="xm-fdp"><span class="xm-k">Gift</span><b>${esc(txt)}</b><small>${g[0]==="pts"?"已經加進你的積分":"已收進 ME 的「獎品」"}</small></div><p>6 小時後他會躲到別的地方</p><button data-a="xmFdOk">收下</button></div>`;
    document.body.appendChild(d); requestAnimationFrame(()=>d.classList.add("on")); try{ confetti(innerWidth/2,innerHeight*.42,{cols:["#e2bd73","#b8283f","#fff"]}); }catch(x){} },650); },true);
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="xmFdOk"]')||(e.target.classList&&e.target.classList.contains("xm-fd")?e.target:null); if(!t) return; e.stopPropagation(); const d=document.querySelector(".xm-fd"); if(d){ d.classList.remove("on"); setTimeout(()=>d.remove(),250); } },true);
