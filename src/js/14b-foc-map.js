/* =========================================================
   12/7 藝人端 FOC：首爾地圖（取代「檔期」「大型活動」格子；右上角可以切回列表）
   ・圖：co/map/seoul.webp?v=1215a（3136×1344），高度撐滿、左右滑
   ・每個地點一張毛玻璃小卡；有事的地點右上角紅點；一個地點有好幾個功能 → 點了跳出小清單
   ========================================================= */
const FMAP_W=3136, FMAP_H=1344;
/* 12/8 聖誕版地圖：12/1～12/26 自動換成下雪、聖誕燈的版本 */
const fmLny=()=>{ const d=new Date(); return window.__lny||d.getFullYear()===2027&&d.getMonth()===1&&d.getDate()<=20; };   /* 農曆新年 2027/2/6，2/1～2/20 元宵 */
const fmXmas=()=>{ const d=new Date(); return d.getMonth()===11&&d.getDate()<=26; };
const FM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const focListMode=()=>{ try{ return localStorage.getItem("focList")==="1"; }catch(e){ return false; } };
/* 12/15 沒開場的簽售不算「進行中」 */
const fsSubArt=L=>{ const o=L.filter(e=>e.status==="open").length, d=L.filter(e=>e.status==="drawn").length; return o?`${o} 場報名中`:d?`${d} 場等開場`:"目前沒有"; };
function focMapHtml(mid,c){ const {gid,g,mine,nc,fsLive,fsOn,wins,hasFive,hasAK,hasPAK}=c;
  const cf=(()=>{ try{ return cfWindow(mid); }catch(e){ return null; } })(), sv=(()=>{ try{ return svFestShow(1)?svTileSub():""; }catch(e){ return ""; } })();
  const aw=(()=>{ try{ return typeof awFestHtml==="function"&&awFestHtml(1)?"粉絲投票中":""; }catch(e){ return ""; } })();
  const ts=(()=>{ try{ return toursShown().filter(x=>x.gid===gid); }catch(e){ return []; } })();

  /* [x,y,地點,[[p,名稱,小字,有事]]]；座標是原圖像素 */
  const P=[
    [150,272,"機場",[["tour","世巡",ts.some(x=>x.status==="pending")?"審核中":ts.some(x=>x.status==="approved"&&!wtDone(x))?"巡演中":"申請世巡",0]]],
    [365,360,"公司大樓",[["honor","打歌戰況",wins?`一位 × ${wins}`:"還沒拿到一位",0]],1],
    [1473,245,"SCS 電視台",[["honor","打歌舞台","各台成績",0],["show","綜藝",vsArtSub(mid),vsArtTodo(mid)],...(sv?[["survival","選秀",sv,0]]:[])]],
    [2252,285,"小劇場",[["sign","簽售",fsLive?"● 簽售中":fsSubArt(fsOn),!!fsLive]]],
    [2946,300,"報社",[["news","新聞",newsSub(),0],["wiki","SKpedia","我的百科",0]]],
    [1157,735,"漢江公園",[["truck","應援餐車",tkArtNew(mid)?"餐車到了！":`收到 ${getTrucks().filter(t=>t.mid===mid).length} 台`,!!tkArtNew(mid)]]],
    [694,855,"生日咖啡廳",[["cafe","生日咖啡廳",!cf?"還沒設定生日":cf.open?"● 營業中":`${cf.diff-CF_DAYS} 天後開店`,!!(cf&&cf.open)]]],
    [1948,722,"攝影棚",[["biz","代言・雜誌",bzArtSub(mid),bzArtTodo(mid)]]],
    [2788,625,"體育館",[["concert","演唱會",mine?"● 進行中":nc?evWhen(nc.startTs):"開一場",!!mine],...(aw?[["awards","年末大賞",aw,0]]:[])]]
  ];
  const todo=mine?[`data-a="stOn"`,"演唱會進行中・進入現場",1]:fsLive?[`data-a="focGo" data-v="sign"`,"簽售進行中",1]:vsArtTodo(mid)?[`data-a="focGo" data-v="show"`,"綜藝：輪到你了",1]:bzArtTodo(mid)?[`data-a="focGo" data-v="biz"`,"代言・雜誌：有新邀約",1]:aw?[`data-a="focGo" data-v="awards"`,"年末大賞 "+aw,1]:sv?[`data-a="focGo" data-v="survival"`,"選秀・"+sv,0]:[`data-a="focGo" data-v="honor"`,"暫時沒有待辦行程",0];
  const tro=[[wins?`一位 × ${wins}`:"一位",!!wins],["五台冠軍",hasFive],["AK",hasAK],["PAK",hasPAK]];
  return fmShell("foc",P,todo,`<b>${esc(artName(mid,"feed"))}</b><small>${esc(g&&!g.solo?g.name:"")}</small><div class="fm-tro">${tro.map(([t,on])=>`<span class="${on?"on":""}">${esc(t)}</span>`).join("")}</div>`); }
function fmShell(cls,P,todo,bot){
  /* 12/8 點有好幾個功能的地點：小卡直接在原地展開成清單（同一種毛玻璃），不再從下面跳一塊出來 */
  const pin=([x,y,n,L,me],k)=>{ const on=L.some(e=>e[3]), sub=me?"當前位置":L.length>1?L.map(e=>e[1]).join("・"):L[0][2], pos=`left:${(x/FMAP_W*100).toFixed(2)}%;top:${(y/FMAP_H*100).toFixed(2)}%`;
    return `<button class="fm-pin ${me?"me":""}" style="${pos}" ${L.length>1?`data-a="fmOpen" data-v="${k}"`:`data-a="${L[0][4]||"focGo"}" data-v="${L[0][0]}"`}>${FM_IC}<span><b>${esc(n)}</b><small>${esc(sub||"")}</small></span>${on?`<i class="fm-dot"></i>`:""}</button>`; };
  setTimeout(()=>{ const fm=document.querySelector("main.fm"); fmLock(!!fm); try{ const H=ui._pHtml||"", i=H.indexOf('<main class="page '), j=H.indexOf("</main>",i); if(i>=0&&j>0) ui._fmOuter=H.slice(0,i)+H.slice(j+7)+"|"+(ui._pNav||""); }catch(e){} if(fm){ const hs=[...document.querySelectorAll("header,.uni-sw")].filter(h=>h.offsetParent&&h.getBoundingClientRect().top<200), b=Math.max(0,...hs.map(h=>h.getBoundingClientRect().bottom)); if(!fm.dataset.h){ fm.style.top=b+"px"; fm.classList.toggle("fm-full",b<1); const h=fm.clientHeight, fi=fm.querySelector(".fm-in"); fm.dataset.h=h; if(fi){ fi.style.height=h+"px"; fi.style.width=Math.round(h*FMAP_W/FMAP_H)+"px"; } } }   /* 大小只算一次：往下拉、網址列縮放時地圖不會跟著放大縮小 */
    const m=document.querySelector(".fm-map"); if(m&&!m.dataset.s){ m.dataset.s=1; const v=+(sessionStorage.getItem("fmX")||-1); m.scrollLeft=v>=0?v:Math.max(0,m.scrollWidth*.12-m.clientWidth/2); m.addEventListener("scroll",()=>{ try{ sessionStorage.setItem("fmX",m.scrollLeft); }catch(e){} },{passive:true}); } },0);
  /* 12/8 點有好幾個功能的地點：下面跳出清單（跟地圖小卡同一種毛玻璃，地圖不壓暗） */
  const sh=ui.fmOpen!=null&&P[ui.fmOpen]&&P[ui.fmOpen][3].length>1?(([x,y,n,L])=>`<div class="fm-pop"><div class="fm-ph">${FM_IC}<b>${esc(n)}</b><button class="fm-px" data-a="fmClose" aria-label="收起">×</button></div>${L.map(e=>`<button class="fm-it" data-a="${e[4]||"focGo"}" data-v="${e[0]}"><span><b>${esc(e[1])}</b><small>${esc(e[2]||"")}</small></span>${e[3]?`<i class="fm-dot"></i>`:""}<em>›</em></button>`).join("")}</div>`)(P[ui.fmOpen]):"";
  return `<main class="page ${cls} fm">
    <div class="fm-map"><div class="fm-in ${fmLny()?"ln":fmXmas()?"xm":""}" style="--tn:url(${FMAP_TINY[fmLny()?"seoul-lny":fmXmas()?"seoul-xmas":"seoul"]});--td:url(${FMAP_TINY[fmLny()?"seoul-lny-day":fmXmas()?"seoul-xmas-day":"seoul-day"]})">${fmAdsHtml()}${P.map(pin).join("")}${typeof xmSantaHtml==="function"?xmSantaHtml():""}</div></div>
    <div class="fm-top"><button class="fm-todo" ${todo[0]}>${todo[2]?"<i></i>":""}<span>${esc(todo[1])}</span><em>›</em></button><button class="fm-sw" data-a="fmList">列表</button></div>
    <div class="fm-bot">${bot}</div>
    <div class="fm-shw">${sh}</div></main>`; }
document.addEventListener("click",e=>{ if(ui.fmOpen!=null&&e.target.closest&&e.target.closest(".fm")){ const go=e.target.closest('.fm-pop [data-a="focGo"],.fm-pop [data-a="coreGo"],.fm-pop [data-a="coreLocked"]'); if(go){ ui.fmOpen=null; return; } if(!e.target.closest(".fm-pop")&&!e.target.closest('[data-a="fmOpen"]')){ ui.fmOpen=null; e.stopPropagation(); render(); return; } }
  const t=e.target.closest('[data-a="fmOpen"],[data-a="fmClose"],[data-a="fmList"],[data-a="fmMap"]'); if(!t) return;
  const a=t.dataset.a; e.stopPropagation();
  if(a==="fmOpen") ui.fmOpen=+t.dataset.v; else if(a==="fmClose") ui.fmOpen=null;
  else { try{ localStorage.setItem("focList",a==="fmList"?"1":"0"); }catch(x){} }
  render(); },true);
/* 地圖頁整頁不能上下滑（不會滑到地圖外面的空白） */
function fmLock(on){ document.documentElement.classList.toggle("fm-on",on); if(on) scrollTo(0,0); }
addEventListener("hashchange",()=>setTimeout(()=>fmLock(!!document.querySelector("main.fm")),60));
setInterval(()=>{ const on=!!document.querySelector("main.fm"); if(on!==document.documentElement.classList.contains("fm-on")) fmLock(on); },800);

/* 粉絲端 FOC 地圖：底下 ‹ › 切換關注的藝人（＝原本上面那排篩選） */
function fanMapHtml(f){ const g=festSel(f), gids=g?[g]:f, T=ui.festT||[], tl=k=>T.find(x=>x[0]===k), today=festToday(gids,!!g).sort((a,b)=>a.o-b.o), hot=new Set(today.map(x=>x.k));
  /* 切到某一組時：跟「這組」有關的地點小字也只看這組 */
  const GS={fsl:"這組目前沒有簽售",concert:"這組還沒排演唱會",tour:"這組沒有世巡",truck:"這組沒有餐車在集資",cafe:"這組沒有咖啡廳營業",promo:"這組這週沒有打歌"};
  const subOf=(k,t)=>{ if(!g||!GS[k]) return t[3]; const x=today.find(y=>y.k===k); return x?`${x.t}・${x.b}`:GS[k]; };
  const E=k=>{ if(k==="awards"){ try{ if(!awFestShow()) return null; const v=awVoting(); return ["awards","年末大賞",v?"粉絲投票中":"典禮・得獎名單・重播",v,"coreGo"]; }catch(e){ return null; } } if(k==="lny"){ if(typeof lnyOn!=="function"||!lnyOn()) return null; const o=lnyData(), n=lnyYutLeft(o); return ["lny","新年活動",lnyPre()?"預覽中・1/21 開始":n?`今天還可以擲柶 ${n} 次`:"年糕湯・股市・解謎",true,"coreGo"]; } if(k==="xmas"){ const o=xmData(), L=xmPokes(o), go=o.ticket>0&&xmToday()>=25&&!o.draw; return ["xmas","聖誕戳戳樂",go?"金色抽獎券可以抽了！":L?`還可以戳 ${L} 次`:`已戳 ${Object.keys(o.adv||{}).length} / 25`,!!L||go,"coreGo"]; } const t=tl(k); if(!t) return null; const lk=k==="survival"&&!svOpen(); return [k,t[2],subOf(k,t),hot.has(k),lk?"coreLocked":"coreGo"]; };
  const P=[[150,272,"機場",["tour"]],[365,360,"公司大樓",["cards","wiki"]],[1473,245,"SCS 電視台",["promo","show","survival"]],[2252,285,"小劇場",["fsl"]],[2946,300,"報社",["news"]],
    [1157,735,"漢江公園",[...(fmXmas()?["xmas"]:[]),"lny","truck"]],[694,855,"生日咖啡廳",["cafe"]],[1948,722,"攝影棚",["biz"]],[2788,625,"體育館",["concert","awards"]]].map(([x,y,n,ks])=>[x,y,n,ks.map(E).filter(Boolean)]).filter(p=>p[3].length);
  const t0=today[0], todo=t0?[t0.a?`data-a="${t0.a}"`:`data-a="coreGo" data-v="${t0.v}"`,`${t0.t}・${t0.b}`,/r|y/.test(t0.c||"")?1:0]:[`data-a="coreGo" data-v="promo"`,"今天沒有急的事・去打歌舞台看看",0];
  const L=["",...f], k=Math.max(0,L.indexOf(g)), nx=d=>L[(k+d+L.length)%L.length], gg=g&&groupOf(g);
  const bot=`<div class="fm-sel">${L.length>1?`<button class="fm-ar" data-a="festG" data-v="${esc(nx(-1))}" aria-label="上一位">‹</button>`:"<span></span>"}<div><b>${esc(gg?gg.name:"全部關注")}</b><small>${gg?(gg.solo?"個人":"團體"):`${f.length} 組藝人`}</small></div>${L.length>1?`<button class="fm-ar" data-a="festG" data-v="${esc(nx(1))}" aria-label="下一位">›</button>`:"<span></span>"}</div>`;
  return fmShell("core",P,todo,bot); }

/* 地圖頁重畫時：地圖（圖片、滑到哪）留著，只換小卡、最上面那條、最下面那排、小清單 */
function fmPatch(html,navHtml){ try{
  const cur=root.querySelector("main.fm"); if(!cur) return false;
  const i=html.indexOf('<main class="page '); if(i<0) return false; const j=html.indexOf("</main>",i); if(j<0) return false;
  const mainH=html.slice(i,j+7); if(!/^<main class="page [a-z]+ fm">/.test(mainH)) return false;
  const outer=html.slice(0,i)+html.slice(j+7)+"|"+navHtml; if(ui._fmOuter!==outer) return false;
  const t=document.createElement("div"); t.innerHTML=mainH; const nw=t.firstElementChild; if(!nw||nw.className!==cur.className.replace(/ fm-full/,"")) return false;
  const sw=(sel,how)=>{ const a=cur.querySelector(sel), b=nw.querySelector(sel); if(!a&&!b) return; if(a&&b){ if(how==="in"){ if(a.innerHTML!==b.innerHTML) a.innerHTML=b.innerHTML; } else if(a.outerHTML!==b.outerHTML) a.replaceWith(b); } else if(a) a.remove(); else cur.appendChild(b); };
  sw(".fm-in","in"); sw(".fm-top","in"); sw(".fm-bot","in"); sw(".fm-shw","in");
  ui._pHtml=html; ui._pNav=navHtml; return true; }catch(e){ return false; } }

/* 從地圖還是從列表點進來：從地圖進去的頁面不放分類切換列 */
const fmFromMap=()=>{ try{ return sessionStorage.getItem("fmFrom")==="1"; }catch(e){ return false; } };
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="coreGo"],[data-a="focGo"],[data-a="festDr"],[data-a="coreLocked"]'); if(!t) return;
  try{ const pn=t.closest(".fm-pin"); sessionStorage.setItem("fmFrom",t.closest(".fm")?"1":"0"); if(pn) sessionStorage.setItem("fmPin",pn.style.left+","+pn.style.top); }catch(x){} },true);

/* 12/8 從地圖點進去的頁面：背景是剛剛那棟建築（地圖放大、模糊），卡片都換成地圖那種毛玻璃，跟地圖接起來 */
function fmSubSync(){ const h=location.hash||"", sub=fmFromMap()&&(/^#\/fan\/core\?.*\bp=/.test(h)||/^#\/artist\?.*tab=foc.*&p=|^#\/artist\?.*\bp=.*tab=foc/.test(h)), R=document.documentElement;
  R.classList.toggle("fm-sub",!!sub); let bg=document.getElementById("fmBg");
  if(!sub){ if(bg) bg.remove(); return; }
  if(!bg){ bg=document.createElement("div"); bg.id="fmBg"; document.body.insertBefore(bg,document.body.firstChild); }
  let xy=["50%","40%"]; try{ const v=(sessionStorage.getItem("fmPin")||"").split(","); if(v.length===2) xy=v; }catch(e){}
  bg.style.backgroundPosition=xy[0]+" "+xy[1]; bg.classList.toggle("xm",fmXmas()&&!fmLny()); bg.classList.toggle("ln",fmLny()); }
addEventListener("hashchange",()=>setTimeout(fmSubSync,0)); setInterval(fmSubSync,700); setTimeout(fmSubSync,0);

/* 地圖頁：手指上下滑不讓整頁跟著動（iPhone 的回彈） */
document.addEventListener("touchstart",e=>{ const on=document.documentElement.classList.contains("fm-on"); ui._fmT=on&&e.touches[0]?[e.touches[0].clientX,e.touches[0].clientY]:null; },{passive:true});   /* 12/8 整頁（含底下的分頁列）都擋：手指滑到底下也不會整頁彈 */
document.addEventListener("touchmove",e=>{ const T=ui._fmT; if(!T||!e.touches[0]) return; if(e.target.closest&&e.target.closest(".fm-pop")) return; const dx=Math.abs(e.touches[0].clientX-T[0]), dy=Math.abs(e.touches[0].clientY-T[1]); if(dy>dx&&e.cancelable) e.preventDefault(); },{passive:false});

/* 12/8 開 App 後閒下來就先把地圖下載好，點 FEST／FOC 時就不用等 */
setTimeout(()=>{ try{ const dk=document.documentElement.getAttribute("data-theme")==="dark"; new Image().src="co/map/"+(dk?"seoul":"seoul-day").replace("seoul","seoul"+(fmLny()?"-lny":fmXmas()?"-xmas":""))+".webp?v=1215a"; }catch(e){} },1800);
/* 12/9 地點選單開著時，拖動地圖＝收起選單（跟 Google 地圖一樣）；不重畫，才不會打斷拖動 */
(function(){ let o=null;
  document.addEventListener("touchstart",e=>{ o=ui.fmOpen!=null&&e.target.closest&&e.target.closest(".fm")&&!e.target.closest(".fm-pop,.fm-top,.fm-bot")?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!o) return; const t=e.touches[0]; if(Math.hypot(t.clientX-o.x,t.clientY-o.y)<10) return; o=null; ui.fmOpen=null; const p=document.querySelector(".fm .fm-pop"); if(p){ p.classList.add("fm-pout"); setTimeout(()=>{ if(p.isConnected&&ui.fmOpen==null) p.remove(); },220); } },{passive:true});
})();

/* =========================================================
   12/15 地圖上的廣告看板、大樓 LED（她重新生成了 6 張地圖：白天／晚上 × 平常／聖誕／新年，每張都留了空白的看板）
   ・FMAP_ADS：每張圖上看板的位置（以 3136×1344 原圖的像素量的）
   ・平常輪流播：出道預告（D-N）→ 代言廣告 → 新專輯 → 活動 → HAECHU 形象廣告，每 6 秒換一張
   ・之後的「生日應援廣告」達標那天，全部換成壽星
   ========================================================= */
const FMAP_ADS={"seoul":[[1386,268,165,77],[2897,329,125,54],[2156,1105,29,55],[1123,1125,31,58],[366,467,174,111],[1200,980,144,86],[2538,924,156,89]],"seoul-day":[[1368,272,172,71],[2956,322,99,44],[1083,922,137,65],[2620,937,122,62],[2132,1090,23,56],[975,1101,31,69],[398,437,151,119]],"seoul-xmas":[[1373,265,171,72],[2195,338,156,58],[655,655,130,63],[2512,933,143,74],[1038,1096,42,83],[2250,1119,25,58],[385,453,159,120]],"seoul-xmas-day":[[1341,270,167,64],[2162,338,151,58],[654,646,128,58],[2494,926,136,68],[1027,1083,44,87],[2226,1113,26,60],[395,455,144,108]],"seoul-lny":[[1376,268,164,64],[2201,336,152,57],[611,618,143,62],[2549,904,157,74],[984,1089,43,87],[2296,1101,26,67],[387,448,140,85]],"seoul-lny-day":[[1374,292,161,71],[2175,364,157,65],[633,643,157,66],[2533,898,158,71],[1006,1088,46,91],[2249,1109,38,86],[376,462,153,107]]};
function fmAdItems(){ const L=[], now=Date.now(); try{ const B=typeof cfBdAds==="function"?cfBdAds():[]; if(B.length) return B; }catch(e){}   /* 12/15 生日應援廣告達 40%：當天全部看板都是壽星 */
  try{ getDebut().filter(x=>x.status==="pre"&&x.day).forEach(x=>L.push({img:x.teaser||"",t:x.name,s:`D-${dLeft(x.day)}・${mdTxt(x.day)} DEBUT`})); }catch(e){}
  try{ bzAll().filter(b=>!String(b.id).startsWith("demo_")).forEach(b=>bzSubs(b).forEach(m=>{ const a=(b.ans||{})[m]||{}; if(a.img) L.push({img:a.img,t:artName(m,"feed"),s:b.name||"",ts:a.ts||b.ts||0}); })); }catch(e){}
  try{ getAlbums().filter(a=>!a.sys&&a.ts>now-45*864e5).slice(0,6).forEach(a=>{ const v=(a.vers||[])[0], cov=v&&PCI[`vc|${a.id}|${v.id}`], g=groupOf(a.gid); if(cov) L.push({img:cov,t:g?g.name:"",s:`《${a.title}》 OUT NOW`}); }); }catch(e){}
  try{ if(fmLny()) L.push({t:"HAPPY NEW YEAR",s:"새해 복 많이 받으세요",ev:"ln"}); else if(fmXmas()) L.push({t:"MERRY CHRISTMAS",s:"HAECHU",ev:"xm"}); }catch(e){}
  try{ if(typeof awFestHtml==="function"&&awFestHtml(1)) L.push({t:"AWARDS 2026",s:"粉絲投票進行中",ev:"aw"}); }catch(e){}
  L.push({t:"HAECHU",s:"ALWAYS WITH YOU",ev:"hc"});
  return L; }
const fmAdOne=(x,h)=>{ const fs=(h/1344*100).toFixed(2); return x.img||x.mm?`${x.mm?`<img data-mid="${x.mm}" alt="">`:`<img src="${esc(x.img)}" alt="">`}<span class="fa-cap" style="font-size:${(fs*.13).toFixed(2)}vh">${esc(x.t)}${x.s?`<em>${esc(x.s)}</em>`:""}</span>`:`<span class="fa-txt ${x.ev||""}" style="font-size:${(fs*.2).toFixed(2)}vh"><b>${esc(x.t)}</b>${x.s?`<em>${esc(x.s)}</em>`:""}</span>`; };
function fmAdsHtml(){ try{ const base=fmLny()?"seoul-lny":fmXmas()?"seoul-xmas":"seoul", IT=fmAdItems(), k=Math.floor(Date.now()/6000);
  const lay=(key,cls)=>`<div class="fm-ads ${cls}" aria-hidden="true">${(FMAP_ADS[key]||[]).map(([x,y,w,h],i)=>{ const it=IT[(k+i)%IT.length]; return `<div class="fm-ad ${w<h?"tall":""}" data-i="${i}" data-h="${h}" style="left:${(x/31.36).toFixed(3)}%;top:${(y/13.44).toFixed(3)}%;width:${(w/31.36).toFixed(3)}%;height:${(h/13.44).toFixed(3)}%">${fmAdOne(it,h)}</div>`; }).join("")}</div>`;
  return lay(base,"dk")+lay(base+"-day","lt"); }catch(e){ return ""; } }
setInterval(()=>{ try{ if(document.hidden) return; const A=document.querySelectorAll(".fm-ads .fm-ad"); if(!A.length) return; const IT=fmAdItems(), k=Math.floor(Date.now()/6000);
  A.forEach(el=>{ const it=IT[(k+(+el.dataset.i))%IT.length], h=fmAdOne(it,+el.dataset.h); if(el._h===h) return; el._h=h; el.classList.add("fa-sw"); setTimeout(()=>{ el.innerHTML=h; el.classList.remove("fa-sw"); try{ hydrateMedia(el); }catch(_){} },260); }); }catch(e){} },6000);
