/* ===== 拆專輯：可以一次買很多張，一張一張拆 ===== */
function abStart(r,idx=0){ cancelAnimationFrame(gcRaf); const a=albumOf(r.aid), v=verOf(a,r.vid); if(ui.ab&&ui.ab.spin) ui.ab.spin.stop(); ui.ab={r,idx,open:false,flipped:0}; const N=r.opens.length;
  setLayer(`<div class="ab-w" id="abW" role="dialog" aria-label="拆專輯"><canvas id="gcCv"></canvas>
    <div class="gc-tb">${N>1?`<span class="ab-cnt">${idx+1} / ${N}</span>`:""}<button class="gc-skip ab-skip" data-a="abSkip">${N>1?"全部拆開 ››":"跳過 ››"}</button></div>
    <div class="ab-stage"><div class="ab-scene" id="abSc">${albumBox(a,v,{id:"abBox",maxPx:Math.min(230,innerWidth*.55)})}</div><div class="ab-cards" id="abCards"></div></div><div class="ab-xs" id="abXs"></div>
    <p class="ab-hint" id="abHint">拖動專輯轉一轉，看看封面和封底<br><small>點一下專輯，拆開它</small></p><div class="ab-foot" id="abFoot"></div></div>`,"ab"+Date.now());
  gcBg(); ui.ab.spin=spin3d(document.getElementById("abBox"),document.getElementById("abSc"),{auto:true,rx:-12,ry:-28,onTap:()=>abOpen()}); C3.upAlbum(document.getElementById("abSc"),a,v,ui.ab,()=>abOpen());
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) abOpen(true); }
function abOpen(fast){ const st=ui.ab; if(!st||st.open) return; st.open=true; const w=document.getElementById("abW"); if(!w) return; sfx("whoosh");
  const box=document.getElementById("abBox"); if(st.gl) st.gl.open(); else if(st.spin){ const {ry}=st.spin.get(); st.spin.stop(); const n=Math.round(ry/360)*360; box.style.transition="none"; box.style.transform=`rotateX(-12deg) rotateY(${ry}deg)`; void box.offsetWidth; box.style.transition="transform .7s ease"; box.style.transform=`rotateX(6deg) rotateY(${n-6}deg)`; }
  w.classList.add("opening"); document.getElementById("abHint").textContent=""; const T=fast?0:1;
  setTimeout(()=>{ if(ui.ab===st) gcBurst(innerWidth/2,innerHeight*.42,1,50,6); },800*T);
  setTimeout(()=>{ if(ui.ab!==st) return; w.classList.add("cards"); abDeal(); },1500*T); }
function abDeal(){ const st=ui.ab, o=st.r.opens[st.idx], box=document.getElementById("abCards"); if(!box) return;
  const L=o.got.map(parseIt), gap=10, availW=innerWidth*.9, availH=innerHeight*.36, sumW=L.reduce((s,x)=>s+(x?x.it.w:0),0), maxH=Math.max(...L.map(x=>x?x.it.h:1));
  const sc=Math.max(6,Math.min((availW-gap*(L.length-1))/sumW, availH/maxH, 26));   // 每公分幾 px：所有東西用同一個比例，大小關係跟真的一樣
  box.innerHTML=o.got.map((c,i)=>{ const x=L[i]; if(!x) return ""; const nw=o.fresh.includes(i);
    return `<button class="ab-card ${x.p.sp?"sp":""}" style="--i:${i};${itemDims(x.it,sc)}" data-a="abFlip" data-v="${i}"><span class="ab-ci"><span class="ab-cbk">${itemBack(c)}</span><span class="ab-cfr">${itemFace(c)}${nw?'<em class="gd-new">NEW</em>':""}</span></span><small class="ab-lb">${esc(x.it.name)}</small></button>`; }).join("");
  if(!L.some(Boolean)){ document.getElementById("abHint").textContent="這張專輯還沒有放小卡"; st.flipped=0; abDone(); return; }   /* 12/7 沒有東西可以翻：不要卡在這裡 */
  try{ box.querySelectorAll(".ab-cfr img,.ab-cbk img").forEach(im=>{ im.decoding="async"; if(im.decode) im.decode().catch(()=>{}); }); }catch(e){}
  document.getElementById("abHint").textContent=o.got.length>1?`裡面有 ${o.got.length} 樣東西，點一下翻開`:"點一下翻開"; sfx("flip"); }
function abFlip(i){ const st=ui.ab; if(!st) return; const el=document.querySelector(`.ab-card[data-v="${i}"]`); if(!el) return; if(el.classList.contains("on")){ abView(i); return; }
  el.classList.add("on"); st.flipped++; const sp=el.classList.contains("sp"); sfx(sp?"t3":"flip"); if(sp){ const b=el.getBoundingClientRect(); setTimeout(()=>gcBurst(b.left+b.width/2,b.top+b.height/2,3,90,9),250); }
  if(st.flipped>=st.r.opens[st.idx].got.length) abDone(); }
function abView(i){ const st=ui.ab, cid=st.r.opens[st.idx].got[i], w=document.getElementById("abW"); if(!w||!cid) return;
  const v=document.createElement("div"); v.className="s3v"; v.innerHTML=`<button class="ph-x" data-a="s3Close" aria-label="關閉">${XI}</button><div class="s3">${item3d(cid,Math.min(260,innerWidth*.62))}</div>
    <p class="s3-l">${esc(itemName(cid))}</p><div class="s3-btns"><button class="btn btn-soft btn-sm" data-a="s3Flip">翻面</button></div><small class="s3-tip">手指拖動，往哪轉都可以</small>`;
  w.appendChild(v); ui.s3=spin3d(v.querySelector(".s3-obj"),v.querySelector(".s3"),{rx:-4,ry:-200}); setTimeout(()=>{ if(ui.s3) ui.s3.flip(); },120); C3.upItem(v.querySelector(".s3"),cid,Math.min(260,innerWidth*.62)); }
function abDone(){ const st=ui.ab, r=st.r, o=r.opens[st.idx], a=albumOf(r.aid), v=verOf(a,r.vid), nw=o.fresh.length, sp=o.got.filter(c=>{ const x=parseIt(c); return x&&x.p.sp; }).length, more=st.idx+1<r.opens.length;
  const xs=o.extra||[], stn=storeOf(r.sid)?storeOf(r.sid).name:"店家";
  document.getElementById("abHint").innerHTML=`${nw?`新的 ${nw} 樣`:"都是收過的，張數 +1"}${sp?`・珠光 ${sp} 張`:""}${!xs.length&&o.ldTry?"・這張沒抽中 Lucky Draw":""}<br><small>點東西可以拿到眼前轉著看</small>`;
  const xb=document.getElementById("abXs"); if(xb&&xs.length) xb.innerHTML=`<button class="ab-env" data-a="abEnv"><span class="ab-env-i" aria-hidden="true"></span><span><b>${esc(stn)} 的信封</b><small>店家附送・不在專輯裡・點一下打開</small></span></button>`;
  document.getElementById("abFoot").innerHTML=more?`<button class="btn btn-soft" data-a="abClose">先收起來</button><button class="btn btn-main" data-a="abNext">拆下一張（${st.idx+2} / ${r.opens.length}）</button>`
    :`<button class="btn btn-soft" data-a="abAgain">再買一張・${fmt(v.pts)} 積分</button><button class="btn btn-main" data-a="abClose">收進卡冊</button>`; }
function abEnv(){ const st=ui.ab; if(!st) return; const o=st.r.opens[st.idx], xb=document.getElementById("abXs"); if(!xb) return; sfx(o.ldWin?"t3":"flip");
  xb.innerHTML=`<div class="ab-xh">${o.ldWin?"✨ 抽中 Lucky Draw！":esc((parseIt(o.extra[0])||{it:{name:"預購特典"}}).it.name)}</div><div class="ab-xr">${(o.extra||[]).map((c,i)=>{ const x=parseIt(c); return x?`<button class="ab-xc ${x.p.sp?"sp":""}" data-a="abSumV" data-v="${c}" style="aspect-ratio:${x.it.w}/${x.it.h}">${itemFace(c)}${(o.xfresh||[]).includes(i)?'<em class="gd-new">NEW</em>':""}</button>`:""; }).join("")}</div>`;
  if(o.ldWin){ const b=xb.getBoundingClientRect(); gcBurst(b.left+b.width/2,b.top+b.height/2,3,90,9); } }
function abSkip(){ const st=ui.ab; if(!st) return; const r=st.r; if(r.opens.length>1){ abSummary(); return; } if(!st.open) abOpen(true);
  setTimeout(()=>{ if(ui.ab!==st) return; if(!document.querySelector(".ab-card")){ document.getElementById("abW").classList.add("cards"); abDeal(); } document.querySelectorAll(".ab-card:not(.on)").forEach(el=>abFlip(+el.dataset.v)); },60); }
function abSummary(){ const st=ui.ab, r=st.r, all=r.opens.flatMap(o=>o.got.map((c,i)=>({c,nw:o.fresh.includes(i)}))), xs=r.opens.flatMap(o=>(o.extra||[]).map((c,i)=>({c,nw:(o.xfresh||[]).includes(i)}))), ldw=r.opens.filter(o=>o.ldWin).length; if(st.spin) st.spin.stop();
  const w=document.getElementById("abW"); w.classList.add("opening","cards","sum"); const xb=document.getElementById("abXs"); if(xb) xb.innerHTML="";
  const cell=({c,nw})=>{ const x=parseIt(c); return x?`<button class="ab-sc ${x.p.sp?"sp":""}" data-a="abSumV" data-v="${c}" style="aspect-ratio:${x.it.w}/${x.it.h}">${itemFace(c)}${nw?'<em class="gd-new">NEW</em>':""}</button>`:""; };
  document.getElementById("abCards").innerHTML=`<div class="ab-sumw"><div class="ab-xh">專輯裡的東西</div><div class="ab-sumg">${all.map(cell).join("")}</div>${xs.length?`<div class="ab-xh">${esc(storeOf(r.sid)?storeOf(r.sid).name:"店家")} 附送・不在專輯裡${ldw?`・✨ Lucky Draw ${ldw} 張`:""}</div><div class="ab-sumg">${xs.map(cell).join("")}</div>`:""}</div>`;
  document.getElementById("abHint").innerHTML=`${r.opens.length} 張專輯全部拆開了・共 ${all.length+xs.length} 樣・新的 ${all.filter(x=>x.nw).length+xs.filter(x=>x.nw).length} 樣`;
  document.getElementById("abFoot").innerHTML=`<button class="btn btn-main btn-block" data-a="abClose">收進卡冊</button>`; }
/* 卡冊、自由轉看單一樣東西 */
function openItemView(cid){ const o=parseIt(cid); if(!o) return; const own=getCards(), real=own[cid]||0, pv=!real&&(!!ui.cbPrev&&admSee()||ui.itPv===cid), wr=real&&ui.cvSid&&!pv?condWear(cid,ui.cvSid):null, csid=ui.cvSid, n=real||(pv?1:0), mt=cardMeta()[cid]||{}, g=groupOf(o.a.gid);
  setLayer(`<div class="ph-view cv s3view" role="dialog" aria-label="收藏"><button class="ph-x" data-a="${ui.itPv===cid?"artAlb":"tCloseLayer"}" aria-label="關閉">${XI}</button>
    <div class="s3">${item3d(cid,Math.min(250,innerWidth*.6))}</div>
    <div class="cv-info"><span class="cv-tag ${o.p.sp?"t3":"t1"}">${esc(o.it.name)}${o.it.rule==="cl"||o.it.rule==="ch"?`${o.p.ty&&CL_TY[o.p.ty]?"・"+CL_TY[o.p.ty]:""}${o.p.rar&&o.p.rar!=="n"?"・"+CL_RAR[o.p.rar]:""}`:""}${o.it.rule==="xm"&&o.p.xmas?"・聖誕":""}${sigOf(o.a.id,o.p.id)?"・SIGNATURE":""}</span><b>${esc(MEMBERS[o.p.mid]?MEMBERS[o.p.mid].name:g.name)}</b>
      <small>${esc(g.name)}《${esc(o.a.title)}》${o.v&&vNm(o.a,o.v)?"・"+esc(o.v.name):""}${pv?"":serTxt(cid,ui.cvSid)}</small><small>${o.it.w} × ${o.it.h} 公分${pv?"・預覽":ui.cvSid?"":n?`・擁有 ${n} 張`:"・還沒收集到"}</small>${pv||!csid?"":condTxt(cid,csid)}</div>
    <div class="cv-btns">${!pv&&real&&csid?condBtns(cid,csid):""}</div>
    <small class="cv-tip">手指拖動，往哪轉都可以${motOf(o.a.id,o.p.id)?"・按住不放看看":""}</small></div>`,"cardview");
  if(ui.s3) ui.s3.stop(); ui.cvTap=!pv&&real&&csid?()=>condTap(cid,csid):null; ui.s3=spin3d(layer.querySelector(".s3-obj"),layer.querySelector(".s3"),{rx:-6,ry:-18,onTap:()=>{ if(ui.motLp){ ui.motLp=0; return; } ui.cvTap&&ui.cvTap(); }}); motArm(o.a.id,o.p.id); { const c0=!pv&&csid?condOf(condCp(cid,csid)):null, f=layer.querySelector(".s3-f"); if(f&&c0&&c0.sl&&!c0.out) f.insertAdjacentHTML("beforeend",`<i class="pcs s${c0.sl}"></i>`); }   /* 沒有 3D 的手機：卡套畫在 CSS 版上 */
  ui.c3Cd=!pv&&csid?{c:condOf(condCp(cid,csid)),seed:csid}:null; ui.c3Sl=!pv&&csid?condOf(condCp(cid,csid)).sl|0:0; ui.c3Out=!pv&&csid?condOf(condCp(cid,csid)).out|0:0; C3.upItem(layer.querySelector(".s3"),cid,Math.min(250,innerWidth*.6)); ui.cvSid=""; if(wr) setTimeout(()=>toast(`這張卡${wr}了…套個卡套吧`),600); }
/* 11/17 卡冊預覽：只有 HUSSEY 的帳號（粉絲端）看得到「預覽全部卡片」，把每張專輯的每張卡都當成有，用來看卡冊長怎樣；不存、不算數 */
/* 1/1 她：以後有什麼預覽、試玩都要開給全部管理員，不能只開給她 → 一律用 admSee()，不要再用 isHussey() 當開關 */
const admSee=()=>{ try{ return isHussey()||isAdminAcct(); }catch(e){ return false; } };
const isHussey=()=>{ try{ const s=session()||{}, a=ACCOUNTS[s.email]||{}, m=MEMBERS[a.member||s.home||""]||{}; return String(a.name||"").toUpperCase()==="HUSSEY"||String(m.name||"").toUpperCase()==="HUSSEY"; }catch(e){ return false; } };
function viewCards(){ const prev=!!ui.cbPrev&&admSee();
  const own=prev?(()=>{ const o={...getCards()}; getAlbums().forEach(a=>a.vers.forEach(v=>(v.inc||[]).forEach(it=>(it.pool||[]).forEach(p=>{ const c=`it|${a.id}|${it.id}|${p.id}`; if(!o[c]) o[c]=1; })))); (getAlbums()).forEach(a=>(a.ex||[]).forEach(it=>(it.pool||[]).forEach(p=>{ const c=`it|${a.id}|${it.id}|${p.id}`; if(!o[c]) o[c]=1; }))); return o; })():getCards(), f=followed(), al=[...getAlbums().filter(a=>cbHasCards(a)&&(prev||f.includes(a.gid)||Object.keys(own).some(c=>c.startsWith(`it|${a.id}|`)))),...GROUPS.map(g=>Object.keys(own).some(c=>c.startsWith(`it|mc_${g.id}|`))?mcAlb(g.id):null).filter(Boolean),...["cl","ch","ss","lk","sk"].flatMap(k=>GROUPS.map(g=>Object.keys(own).some(c=>c.startsWith(`it|${k}_${g.id}|`))?albumOf(`${k}_${g.id}`):null).filter(Boolean)),...GROUPS.map(g=>Object.keys(own).some(c=>c.startsWith(`it|xm_${g.id}|`))?xmAlb(g.id):null).filter(Boolean),...[...new Set(Object.keys(own).filter(c=>c.startsWith("it|fc_")).map(c=>c.split("|")[1].slice(3)))].map(fcAlb).filter(Boolean)], tb=ui.cbTab||"book", {have,total}=alCount();
  const grid=(a,it)=>`<div class="cb-kr"><span class="cb-kn">${esc(exName(it))}<small>${it.w} × ${it.h} cm</small></span><div class="cb-ig" style="--cw:${it.w>it.h?120:it.w>7?96:72}px">${(it.pool||[]).map(p=>{ const cid=`it|${a.id}|${it.id}|${p.id}`, n=own[cid], m=MEMBERS[p.mid];
      if(n){ /* 11/18 每一張卡分開放（各有自己的序號），點哪張就看哪張 */ const cs=prev?[]:(getSerials()[cid]||[]).slice().sort((x,y)=>(x.n||1e9)-(y.n||1e9)); return Array.from({length:n},(_,i)=>cs[i]||null).map(c=>`<button class="cb-it ${c&&condOf(c).sl&&!condOf(c).out?"slv sl"+condOf(c).sl:""}" data-a="cardView" data-v="${cid}" data-s="${c?c.id:""}" style="aspect-ratio:${it.w}/${it.h}">${itemFace(cid)}${c?condFx(c):""}</button>`).join(""); } return `<div class="cb-it none ${p.sp?"sp":""}" style="aspect-ratio:${it.w}/${it.h}"><span>?</span><small>${esc(m?m.name:"")}${p.sp?" ✦":""}</small></div>`; }).join("")}</div></div>`;
  const noCard=!prev&&!Object.keys(own).some(c=>own[c]&&c.indexOf("it|")===0);   /* 12/14 一張卡都沒有：直接說，給下一步 */
  const book=(prev||ui.bdG?"":lotBanner())+(noCard?`<div class="cb-none"><b>還沒有小卡</b><p>在 SHOP 買專輯拆開，就會拿到隨機小卡，收進這本卡冊。</p><button class="btn btn-main" data-a="goAlbums">去 SHOP 買專輯</button></div>`:al.length?bndHtml(al,own,prev)||al.map(a=>{ const g=groupOf(a.gid), C=GRADS[g.g%GRADS.length];
    return `<section class="cb-al"><div class="cb-alh"><span class="cb-alc" style="background:linear-gradient(135deg,${C[0]},${C[1]})">${PCI[`vc|${a.id}|${a.vers[0]&&a.vers[0].id}`]?`<img src="${PCI[`vc|${a.id}|${a.vers[0].id}`]}" alt="">`:esc(ini(g.name))}</span><span><b>${esc(a.title)}</b><small>${esc(g.name)}・${esc(a.ord)}</small></span></div>
      ${a.vers.filter(v=>(v.inc||[]).some(it=>(it.pool||[]).length)).map(v=>`<div class="cb-vh">${esc(vNm(a,v)||a.title)}${vPre(v)?'<em class="cb-pre">預購中</em>':""}</div>${v.inc.filter(it=>(it.pool||[]).length).map(it=>grid(a,it)).join("")}`).join("")}
      ${(a.ex||[]).filter(e=>(!EXR[e.rule]||!EXR[e.rule].st||storeOf(e.store))&&mcShowIt(a,e,own)).length?`<div class="cb-vh">${String(a.id).startsWith("mc_")?"打歌節目・每個節目各一款":"專輯外（店家特典・簽售・打歌節目）"}</div>${a.ex.filter(e=>(!EXR[e.rule]||!EXR[e.rule].st||storeOf(e.store))&&mcShowIt(a,e,own)).map(it=>grid(a,it)).join("")}`:""}</section>`; }).join(""):(!f.length?`<div class="cb-none"><b>還沒有加入社群</b><p>先到「探索」找喜歡的藝人，加入社群後，他們發行的專輯小卡會收在這裡。</p><button class="btn btn-main" data-a="goExplore">去探索</button></div>`
      :`<div class="cb-none"><b>目前還沒有專輯可以收集</b><button class="btn btn-main" data-a="goAlbums">去 SHOP 看看</button></div>`));
  if(tb!=="log") setTimeout(bndInit,0);
  return coreHead("卡冊")+`<main class="page cards">${admSee()?`<button class="cb-prev ${prev?"on":""}" data-a="cbPrev">${prev?"結束預覽":"預覽全部卡片"}</button>`:""}
    <div class="seg2 cb-tabs ${mkCan()&&!prev?"n3":""}" style="--i:${tb==="log"?1:0}"><i class="seg2-ind"></i><button class="${tb==="book"?"on":""}" data-a="cbTab" data-v="book">卡冊</button><button class="${tb==="log"?"on":""}" data-a="cbTab" data-v="log">開箱紀錄</button>${mkCan()&&!prev?`<button data-a="mkOpen">市場</button>`:""}</div>
    <div class="seg2-pane ${ui.segAnim||""}">${tb==="log"?cbLog():book}</div></main>`; }
/* 11/18：卡冊只放真的有小卡可以收的專輯（單曲出道只放了公放卡、或專輯還沒放卡片，就不出現空的專輯） */
const cbHasCards=a=>!!a&&[...(a.vers||[]).flatMap(v=>v.inc||[]),...(a.ex||[])].some(it=>(it.pool||[]).length);
function cbLog(){ const log=S.get(K.gachaLog,[]).filter(x=>x.vid&&albumOf(x.aid)); if(!log.length) return `<div class="cb-empty"><b>還沒有開過專輯</b><p>在 SHOP 買專輯，拆開拿到的小卡會收進卡冊。</p><button class="btn btn-main btn-sm" data-a="tab" data-v="shop">去 SHOP</button></div>`;
  return `<section class="card cb-log">${log.map(x=>{ const a=albumOf(x.aid), v=verOf(a,x.vid), g=groupOf(a.gid), d=new Date(x.ts);
    return `<div class="gl-r"><div class="gl-h"><b>${esc(g?g.name:"")}《${esc(a.title)}》${esc(v?vNm(a,v):"")}${x.sid&&storeOf(x.sid)?`・${esc(storeOf(x.sid).name)}`:""}</b><small>${ymd(x.ts)} ${pad(d.getHours())}:${pad(d.getMinutes())}</small></div>
      <div class="gl-cs">${[...x.cards,...(x.extra||[])].map(c=>parseIt(c)?`<button class="gl-c ${parseIt(c).p.sp?"t3":"t1"}" data-a="cardView" data-v="${c}">${esc(itemName(c))}</button>`:"").join("")}</div></div>`; }).join("")}</section><p class="cb-lnote">保留最近 50 次</p>`; }
