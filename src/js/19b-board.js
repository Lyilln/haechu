/* ===== 應援板（1/1 她：現場舉帶來的、平常先做好；板子和頁面重做）=====
   ・三種：紙板（珍珠板＋剪字）、手幅（印照片的長條）、LED（跑馬燈）；整塊用 SVG 畫，放大縮小都一樣清楚
   ・資料：{id,gid,by,tg 給誰,act 動作｜text 自己寫,m 種類 p/s/l,bg 配色,st 貼紙,cid 正在哪一場舉,up,ans} */
const BDM=[["p","紙板"],["s","手幅"],["l","LED"]];
/* 紙板：底、字、字外面那圈｜手幅：左色、右色、字｜LED：燈色 */
const BDP={p:[["#17161C","#FF4FA0","#fff"],["#17161C","#F4FF3A","#FF2E88"],["#17161C","#3DF0C8","#6A3DFF"],["#FFFFFF","#F0287E","#FFD3E6"],["#FF7DB4","#FFFFFF","#C41F6B"],["#CDBDFF","#4B27C9","#fff"]],
  s:[["#FFD0E4","#CFC2FF","#7A1F5C"],["#1C1830","#4A3A8C","#FFFFFF"],["#BFE8FF","#E4D6FF","#25408F"],["#FFF0B8","#FFC9D9","#8A3B12"],["#FF5E9C","#FF9F6B","#FFFFFF"],["#D5F5E3","#BFE3FF","#0F5B46"]],
  l:[["#FF4454"],["#FF5CB8"],["#FFC22E"],["#45F08A"],["#4CC9FF"],["#FFFFFF"]]};
const BDS={"💜":["#8B5CFF",'M0 11C-15 1-11-11-4.500-11-1.800-11 0-9 0-7 0-9 1.800-11 4.500-11 11-11 15 1 0 11z'],"⭐":["#FFC21F",'M0-12 3.500-4.200 12-3.400 5.600 2.300 7.500 10.700 0 6.300-7.500 10.700-5.600 2.300-12-3.400-3.500-4.200z'],"🎀":["#FF5E9C",'M0-2.500C-5-10-13-9-12-1-12.500 7-5 8-1 2.500L-5 11-1.500 9.500 0 4 1.500 9.500 5 11 1 2.500C5 8 12.500 7 12-1 13-9 5-10 0-2.500z'],"🌙":["#FFD95A",'M4-11A11.500 11.500 0 1 0 10 6 9.500 9.500 0 0 1 4-11z'],"🔥":["#FF6A3D",'M1-12C2-6 9-3 8 4 7.500 9 4 11.500 0 11.500S-8 9-8 3.500C-8 0-6-2-5-5-3.500-3.500-3-2-2.500-1-1-4 1-7 1-12z'],"✨":["#45D7FF",'M0-12C1-4 4-1 12 0 4 1 1 4 0 12-1 4-4 1-12 0-4-1-1-4 0-12z']};
let BDN=0;
const bdStk=(k,x,y,z,r)=>{ const s=BDS[k]; return s?`<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})"><path d="${s[1]}" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="${s[1]}" fill="${s[0]}"/></g>`:""; };
const bdW=t=>[...t].reduce((n,c)=>n+(/[ -~]/.test(c)?(/[A-Z0-9mwMW]/.test(c)?.68:c===" "?.3:.56):1),0);
function bdWho(x,gid){ return x.tg==="all"||!MEMBERS[x.tg]?(groupOf(gid)||{}).name||"":artName(x.tg,"feed"); }
/* 字排成幾行最大：中文一個字一個字斷，英文整個單字 */
function bdLines(tx,w,h,mx){ const T=tx.match(/[!-~]+|\s+|[^!-~\s]/g)||[" "], W=bdW(tx); let best=null;
  for(let n=1;n<=mx;n++){ const lim=Math.max(W/n,...T.map(bdW)); const L=[""]; T.forEach(t=>{ const c=L[L.length-1]; if(c&&bdW(c+t)>lim+.35&&L.length<n) L.push(t.trim()); else L[L.length-1]=c+t; }); const ls=L.map(x=>x.trim()).filter(Boolean); if(!ls.length) ls.push(" ");
    const f=Math.min(w/Math.max(...ls.map(bdW)),h/(ls.length*1.12)); if(!best||f>best.f*1.06) best={f,ls}; } return best; }
function bdFit(ls,w,h){ return {ls,f:Math.min(w/Math.max(...ls.map(bdW)),h/(ls.length*1.12))}; }
function bdPic(x,gid){ const m=x.tg!=="all"&&MEMBERS[x.tg]?x.tg:"", A=groupArtists(gid), u=m?(mPhoto(m)||(artProf(m)||{}).avatar||""):(gPhoto(gid)||(A[0]&&mPhoto(A[0]))||""); return /^(https?:|data:|blob:|co\/|\.\/)/.test(u||"")?u:""; }
function bdHtml(x,gid){ const m=BDP[x.m]?x.m:"p", P=BDP[m], c=P[x.bg]||P[0], a=BD_ACTS.find(y=>y[0]===x.act), nm=bdWho(x,gid), tx=a?nm+" "+a[1]:(x.text||"").trim()||"寫一句話", id="bd"+(++BDN), H=m==="p"?200:m==="s"?112:104, e=esc, F=`font-family:Huninn,Jua,'PingFang TC','Noto Sans TC',sans-serif;font-weight:700`;
  const rot=s=>[...s].map((_,i)=>((strHash(tx+i)%9)-4)).join(" ");
  const put=(B,cx,cy,fn)=>B.ls.map((l,i)=>fn(l,cx,cy+(i-(B.ls.length-1)/2)*B.f*1.12+B.f*.36,i)).join("");
  let s="";
  if(m==="p"){ const B=a&&bdW(nm)<9?bdFit([nm,a[1]],226,138):bdLines(tx,232,138,3); B.f=Math.min(B.f,96);
    const t=(l,x0,y,i,k)=>`<text x="${x0}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${B.f.toFixed(1)}" rotate="${rot(l)}" ${k}>${e(l)}</text>`;
    s=`<rect x="3" y="8" width="294" height="189" rx="9" fill="${c[0]==="#17161C"?"#4A4853":"#B9B3C4"}"/><rect x="3" y="3" width="294" height="188" rx="9" fill="${c[0]}"/><rect x="3" y="3" width="294" height="188" rx="9" fill="url(#${id}g)"/>
      <g style="${F}">${put(B,150,98,(l,X,Y,i)=>t(l,X+1.5,Y+3.5,i,`fill="#000" stroke="#000" stroke-width="${(B.f*.2).toFixed(1)}" stroke-linejoin="round" opacity=".28"`))}${put(B,150,98,(l,X,Y,i)=>t(l,X,Y,i,`fill="${c[2]}" stroke="${c[2]}" stroke-width="${(B.f*.2).toFixed(1)}" stroke-linejoin="round"`))}${put(B,150,98,(l,X,Y,i)=>t(l,X,Y,i,`fill="${c[1]}" stroke="${c[1]}" stroke-width="${(B.f*.045).toFixed(1)}" stroke-linejoin="round"`))}</g>
      ${bdStk(x.st,30,32,1.25,-14)}${bdStk(x.st,270,162,1.35,12)}${bdStk(x.st,272,28,.7,18)}${bdStk(x.st,28,168,.75,-8)}`; }
  else if(m==="s"){ const u=bdPic(x,gid), L=u?104:10, B=bdLines(tx,296-L-(x.st?26:12),78,2); B.f=Math.min(B.f,58); const X=(L+292)/2-(x.st?4:0);
    s=`<defs><linearGradient id="${id}b"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="${id}m"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}k"><rect x="2" y="2" width="118" height="106" fill="url(#${id}m)"/></mask><clipPath id="${id}c"><rect x="2" y="2" width="296" height="106" rx="3"/></clipPath></defs>
      <rect x="2" y="4" width="296" height="106" rx="3" fill="#000" opacity=".25"/><g clip-path="url(#${id}c)"><rect x="2" y="2" width="296" height="106" fill="url(#${id}b)"/>${u?`<image href="${e(u)}" x="2" y="2" width="118" height="106" preserveAspectRatio="xMidYMin slice" mask="url(#${id}k)"/>`:""}<path d="M150 2h34L150 108h-34zM236 2h14l-34 106h-14z" fill="#fff" opacity=".16"/></g>
      <g style="${F}">${put(B,X,55,(l,x0,y)=>`<text x="${x0}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${B.f.toFixed(1)}" fill="${c[2]}" stroke="${c[2]}" stroke-width="1.2" stroke-linejoin="round">${e(l)}</text>`)}</g>${bdStk(x.st,278,90,.8,12)}${bdStk(x.st,L+14,20,.55,-12)}`; }
  else { const w=bdW(tx), f=Math.max(46,Math.min(62,258/w)), lw=w*f, run=lw>262, T=`font-size="${f.toFixed(1)}" fill="${c[0]}" stroke="${c[0]}" stroke-width="2.4" stroke-linejoin="round"`;
    s=`<defs><pattern id="${id}d" width="3.6" height="3.6" patternUnits="userSpaceOnUse"><path d="M0 0h3.600v3.600H0zM1.800 .15a1.650 1.650 0 1 0 0 3.300 1.650 1.650 0 1 0 0-3.300z" fill="#08080B" fill-rule="evenodd" opacity=".5"/></pattern><clipPath id="${id}c"><rect x="12" y="12" width="276" height="76"/></clipPath><radialGradient id="${id}r"><stop offset="0" stop-color="${c[0]}" stop-opacity=".42"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient></defs>
      <rect x="2" y="2" width="296" height="98" rx="11" fill="#26252B"/><rect x="4" y="3.500" width="292" height="94" rx="10" fill="#131217"/><rect x="12" y="12" width="276" height="76" fill="#1B1A20"/><g clip-path="url(#${id}c)"><ellipse cx="150" cy="50" rx="170" ry="60" fill="url(#${id}r)"/>
      <g style="${F}">${run?`<g class="bd-run" style="--w:${-Math.round(lw+70)}px;animation-duration:${Math.max(4,(lw+70)/62).toFixed(1)}s"><text x="20" y="${(50+f*.36).toFixed(1)}" ${T}>${e(tx)}</text><text x="${Math.round(lw+90)}" y="${(50+f*.36).toFixed(1)}" ${T}>${e(tx)}</text></g>`:`<text x="150" y="${(50+f*.36).toFixed(1)}" text-anchor="middle" ${T}>${e(tx)}</text>`}</g><rect x="12" y="12" width="276" height="76" fill="url(#${id}d)"/></g>`; }
  return `<svg class="bd m-${m}" viewBox="0 0 300 ${H}" role="img" aria-label="${e(tx)}">${m==="p"?`<defs><linearGradient id="${id}g" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>`:""}${s}</svg>`; }

/* ---------- 誰的、哪一團的 ---------- */
const bdGid=x=>x.gid||((bdFind(x.cid)||{}).gid)||"";
const bdMine=gid=>{ const me=myEmail(); return me?bdAll().filter(x=>x.by===me&&bdGid(x)===gid):[]; };
const bdGrps=()=>followed().filter(g=>groupOf(g)&&grpMembers(g).some(m=>!MEMBERS[m].official));
function bdRow(){ const G=bdGrps(); if(!G.length) return ""; const n=Date.now(), c=getConcerts().find(x=>!x.ended&&x.endTs>n&&G.includes(x.gid)), g=c?c.gid:(G.find(x=>bdMine(x).length)||G[0]), L=bdMine(g), nm=esc(groupOf(g).name);
  return `<button class="bd-row" data-a="bdMake" data-v="${g}"><span class="bd-rp">${(L.length?L:[{tg:"all",act:"heart",m:"p",bg:0,st:"💜"}]).slice(0,2).map(x=>bdHtml(x,g)).join("")}</span><span class="bd-rt"><b>我的應援板</b><small>${c?(L.length?`${nm} 的做好 ${L.length} 塊，進場就能舉`:`${nm} 要開演了，先做好帶去`):L.length?`${nm} 做好 ${L.length} 塊`:"先做好，演唱會時帶去舉"}</small></span><u>${L.length?"看看":"製作"}</u></button>`; }

/* ---------- 平常：製作頁 ---------- */
const bdDef=gid=>({tg:grpMembers(gid).filter(x=>!MEMBERS[x].official)[0]||"all",act:"heart",custom:false,text:"",m:"p",bg:0,st:"💜"});
function bdMake(gid){ const G=bdGrps(); gid=G.includes(gid)?gid:G[0]; if(!gid){ toast("先追蹤藝人，才能做應援板"); return; } ui.bdV=0; ui.bdG=gid; bdSlot(""); bdShow(); }
/* 選一格：空的＝新做一塊（沒做完的會留著），有的＝打開來改 */
function bdSlot(id){ const gid=ui.bdG, L=bdMine(gid), D=ui.bdDr=ui.bdDr||{}, x=L.find(y=>y.id===id)||(L.length>=3?L[0]:null); ui.bdX=0; ui.bd=x?{...bdDef(gid),...x,m:BDP[x.m]?x.m:"p",custom:!x.act}:(D[gid]=D[gid]||bdDef(gid)); }
function bdShow(){ let el=document.getElementById("bdLayer"); if(!el){ el=document.createElement("div"); el.id="bdLayer"; document.body.appendChild(el); } el.className="bd-layer"+(ui.bdV?" ven":""); el.innerHTML=""; bdRender(); if(!ui.bdV) el.scrollTop=0; }
function bdClose(){ const el=document.getElementById("bdLayer"); if(el) el.remove(); }
function bdRender(){ const el=document.getElementById("bdLayer"); if(!el) return; if(ui.bdV) return bdVenue(el);
  const gid=ui.bdG, d=ui.bd, g=groupOf(gid); if(!g||!d){ bdClose(); return; } const G=bdGrps(), ms=grpMembers(gid).filter(x=>!MEMBERS[x].official), L=bdMine(gid), y=el.scrollTop, cx=[...el.querySelectorAll(".bd-x")].map(x=>x.scrollLeft), set=(k,v)=>`data-a="bdSet" data-k="${k}" data-v="${v}"`;
  el.innerHTML=`<header class="bd-hd"><button class="icon-btn" data-a="bdClose" aria-label="關閉">${XSVG}</button><b>我的應援板</b>${d.id?`<button class="bd-dl ${ui.bdX?"sure":""}" data-a="bdDel" data-v="${d.id}">${ui.bdX?"確定刪除":"刪除"}</button>`:"<span></span>"}</header>
  <div class="bd-stg m-${d.m}"><div id="bdPrev">${bdHtml(d,gid)}</div><div class="bd-sl">${[0,1,2].map(i=>{ const x=L[i]; return x?`<button class="${d.id===x.id?"on":""}" data-a="bdSlot" data-v="${x.id}" aria-label="第 ${i+1} 塊">${bdHtml(x,gid)}</button>`:i===L.length?`<button class="new ${d.id?"":"on"}" data-a="bdSlot" data-v="" aria-label="做新的一塊"><i></i></button>`:`<span></span>`; }).join("")}</div></div>
  <div class="bd-in">${G.length>1?`<div class="bd-x bd-gs">${G.map(x=>`<button class="${x===gid?"on":""}" data-a="bdMake" data-v="${x}">${esc(groupOf(x).name)}</button>`).join("")}</div>`:""}
  <div class="bd-ms">${BDM.map(([k,t])=>`<button class="${d.m===k?"on":""}" aria-pressed="${d.m===k}" ${set("m",k)}><span>${bdHtml({...d,m:k,bg:k===d.m?d.bg:0},gid)}</span><b>${t}</b></button>`).join("")}</div>
  <h4>寫什麼</h4><input id="bdText" class="bd-tx" maxlength="15" placeholder="自己寫，最多 15 個字" value="${esc(d.custom?d.text||"":"")}" autocomplete="off" enterkeyhint="done"><div class="bd-x bd-ac">${BD_ACTS.map(a=>`<button class="${!d.custom&&d.act===a[0]?"on":""}" ${set("act",a[0])}>${a[1]}</button>`).join("")}</div>
  ${ms.length<2?"":`<h4>給誰</h4><div class="bd-x bd-wh">${[...ms,"all"].map(x=>`<button class="${d.tg===x?"on":""}" ${set("tg",x)}><span style="background:${grad(x==="all"?g.g:MEMBERS[x].g)}">${x==="all"?(bdPic({tg:"all"},gid)?`<img src="${esc(bdPic({tg:"all"},gid))}" alt="">`:esc(ini(g.name))):mAvIn(x)}</span><b>${esc(x==="all"?"全團":artName(x,"feed"))}</b></button>`).join("")}</div>`}
  <h4>配色</h4><div class="bd-x bd-co">${BDP[d.m].map((c,i)=>`<button class="${(d.bg||0)===i?"on":""}" ${set("bg",i)} aria-label="配色 ${i+1}"><i style="background:${d.m==="l"?`radial-gradient(circle,${c[0]} 0 32%,#131217 36%)`:d.m==="s"?`linear-gradient(135deg,${c[0]},${c[1]})`:c[0]}">${d.m==="l"?"":`<u style="color:${d.m==="s"?c[2]:c[1]}">字</u>`}</i></button>`).join("")}</div>
  ${d.m==="l"?"":`<h4>貼紙</h4><div class="bd-x bd-sk">${BD_ST.map(k=>`<button class="${(d.st||"")===k?"on":""}" ${set("st",k)} aria-label="${k?"貼紙":"不貼"}">${k?`<svg viewBox="-16 -16 32 32"><path d="${BDS[k][1]}" fill="${BDS[k][0]}"/></svg>`:"無"}</button>`).join("")}</div>`}</div>
  <div class="bd-ft"><button class="btn btn-main btn-block" data-a="bdSave">${d.id?"改好了":"做好了"}</button></div>`;
  el.scrollTop=y; [...el.querySelectorAll(".bd-x")].forEach((x,i)=>{ if(cx[i]) x.scrollLeft=cx[i]; }); }
document.addEventListener("input",e=>{ const t=e.target; if(!t||t.id!=="bdText"||!ui.bd) return; const d=ui.bd, v=t.value; d.text=v; d.custom=!!v.trim(); if(!d.custom&&!d.act) d.act="heart"; const p=document.getElementById("bdPrev"), el=document.getElementById("bdLayer"); if(p) p.innerHTML=bdHtml(bdOut(d),ui.bdG);
  el&&el.querySelectorAll(".bd-ac button").forEach(b=>b.classList.toggle("on",!d.custom&&b.dataset.v===d.act)); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229&&e.target&&e.target.id==="bdText") e.target.blur(); });
const bdOut=d=>({...d,act:d.custom?null:d.act||"heart",text:d.custom?(d.text||"").trim().slice(0,15):""});
function bdSet(k,v){ const d=ui.bd; if(!d) return; if(k==="act"){ d.custom=false; d.act=v; } else if(k==="bg") d.bg=+v; else if(k==="m"){ if(d.m===v) return; d.m=v; d.bg=0; } else d[k]=v; ui.bdX=0; bdRender(); const p=document.getElementById("bdPrev"); if(p){ p.classList.add("pop"); } }
function bdSaveGo(){ const d=ui.bd, me=myEmail(), gid=ui.bdG; if(!d||!me||ui.bdV) return; const o=bdOut(d); if(d.custom&&!isAdminAcct()&&banBlock(o.text)) return; const L=bdAll(), v={tg:o.tg,act:o.act,text:o.text,m:o.m,bg:o.bg||0,st:o.st||""};
  if(d.id){ const x=L.find(y=>y.id===d.id&&y.by===me); if(!x){ bdSlot(""); bdRender(); return; } Object.assign(x,v); }
  else { if(bdMine(gid).length>=3){ toast("這團的 3 塊都做好了，點一塊來改"); return; } const id="bd"+Date.now().toString(36)+Math.random().toString(36).slice(2,5); L.push({id,gid,...v,up:false,by:me,ts:Date.now()}); if(ui.bdDr) delete ui.bdDr[gid]; ui.bdNewId=id; }
  bdSave(L); bdSlot(d.id||ui.bdNewId); bdShow(); if(location.hash.includes("concert")){ const y=scrollY; render(); scrollTo(0,y); } toast(d.id?"改好了":"做好了，演唱會時帶去舉"); }
function bdDelGo(id){ if(!ui.bdX){ ui.bdX=1; bdRender(); return; } bdSave(bdAll().filter(y=>y.id!==id||y.by!==myEmail())); bdSlot(""); bdShow(); if(location.hash.includes("concert")){ const y=scrollY; render(); scrollTo(0,y); } toast("刪掉了"); }

/* 座位有差：越遠，藝人從台上看到的板子越小；LED 會發光，遠的地方也看得清楚。輪到誰被看到的機會都一樣 */
const BDZ={rail:1.2,floor:1,stand:.82,up:.76,top:.64}, bdFar=z=>z==="stand"||z==="up"||z==="top";
const bdScale=x=>(BDZ[x.z]||1)*(x.m==="l"&&bdFar(x.z)?1.45:1);
/* ---------- 演唱會裡：挑一塊舉；舉著的時候右上角看得到是哪一塊 ---------- */
function bdVenue(el){ const c=bdFind(ui.bdC)||bdConcert(); if(!c){ bdClose(); return; } const L=bdMine(c.gid), ok=bdHoldOk(c), up=L.find(x=>x.cid===c.id&&x.up), z=ccMySeat(c);
  el.innerHTML=`<button class="bd-sc" data-a="bdClose" aria-label="關閉"></button><div class="bd-sh" role="dialog" aria-label="舉應援板"><div class="bd-sg"></div>
  ${L.length?`<h3>${up?"換一塊，或收起來":ok?"舉哪一塊？":"互動歌的時候才能舉"}</h3>${bdFar(z)?`<p>你在${CC_Z[z][0]}，離舞台比較遠。LED 從台上看得最清楚。</p>`:""}<div class="bd-li n${L.length}">${L.map(x=>{ const h=x.cid===c.id, u=h&&x.up, an=h&&x.ans; return `<button class="${u?"up":""}" data-a="bdHold" data-v="${x.id}" ${an||!ok&&!u?"disabled":""}>${bdHtml(x,c.gid)}<span>${an?"藝人回應過了":u?"收起來":"舉起來"}</span></button>`; }).join("")}</div>`
    :`<h3>這場沒有帶應援板</h3><p>下次進場前，先到 FEST 的演唱會頁做好 ${esc(groupOf(c.gid).name)} 的。</p>`}</div>`; }
function bdHoldGo(id){ const L=bdAll(), x=L.find(y=>y.id===id), c=bdFind(ui.bdC); if(!x||!c||x.by!==myEmail()) return; const here=x.cid===c.id; if(here&&x.ans){ toast("這塊這場已經被回應過了，換一塊舉"); return; }
  if(here&&x.up) x.up=false; else { if(!bdHoldOk(c)){ toast("互動歌的時候才能舉"); return; } L.forEach(y=>{ if(y.by===x.by) y.up=false; }); if(!here){ x.gid=bdGid(x)||c.gid; x.cid=c.id; delete x.ans; delete x.seen; } x.up=true; x.ts=Date.now(); x.z=ccMySeat(c)||""; }
  bdSave(L); bdClose(); bdHeld(); }
function bdHeld(){ const box=ccOn(); if(!box||box.classList.contains("stage")) return; const c=curConcert(), me=myEmail(), x=c&&me&&bdAll().find(y=>y.by===me&&y.cid===c.id&&y.up&&!y.ans), el=box.querySelector(".bd-held"); if(!x){ if(el) el.remove(); return; } const k=x.id+JSON.stringify([x.text,x.act,x.m,x.bg]); if(el&&el.dataset.k===k) return; if(el) el.remove();
  const b=document.createElement("button"); b.className="bd-held"; b.dataset.a="bdOpen"; b.dataset.k=k; b.innerHTML=`${bdHtml(x,c.gid)}<span>舉著</span>`; box.appendChild(b); }
setInterval(()=>{ if(ccOn()) bdHeld(); },1500);
