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
function fanMapHtml(f){ const g=festSel(f), gids=g?[g]:f, T=ui.festT||[], tl=k=>T.find(x=>x[0]===k), today=festToday(gids,!!g).sort((a,b)=>a.o-b.o), hot=new Set(today.map(x=>x.k)); try{ if(vsFanNew()) hot.add("show"); }catch(e){}   /* 12/25 綜藝開播（還沒點進去看）→ 電視台紅點 */
  /* 切到某一組時：跟「這組」有關的地點小字也只看這組 */
  const GS={fsl:"這組目前沒有簽售",concert:"這組還沒排演唱會",tour:"這組沒有世巡",truck:"這組沒有餐車在集資",cafe:"這組沒有咖啡廳營業",promo:"這組這週沒有打歌"};
  /* 12/15 這組沒有咖啡廳、但別人今天生日（看板都在慶生）→ 寫出是誰的店在營業，不要只寫「這組沒有」 */
  const cfAny=()=>{ try{ const pv=typeof cfPv==="function"?cfPv():""; const m=cfMids().find(x=>x===pv||(cfWindow(x)||{}).open); return m?`${MEMBERS[m].name} 生日咖啡廳營業中`:""; }catch(e){ return ""; } };
  const subOf=(k,t)=>{ if(!g||!GS[k]) return t[3]; const x=today.find(y=>y.k===k); return x?`${x.t}・${x.b}`:k==="cafe"&&cfAny()||GS[k]; };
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
  /* 12/15 切換藝人時，看板那層（.fm-ads）留著原本的，不重畫：重畫會重新載照片、重算位置，看起來一直上下跳；看板內容本來就由每 6 秒輪播那邊換 */
  { const a=cur.querySelector(".fm-in"), b=nw.querySelector(".fm-in"); if(a&&b&&a.innerHTML!==b.innerHTML){ const old={}; a.querySelectorAll(":scope>.fm-ads").forEach(x=>{ old[x.className]=x; });
      const L=[...b.childNodes].map(n=>n.nodeType===1&&n.classList.contains("fm-ads")&&old[n.className]?old[n.className]:n); a.replaceChildren(...L); } }
  sw(".fm-top","in"); sw(".fm-bot","in"); sw(".fm-shw","in");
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
const FMAP_ADS={"seoul":[[[1379.0,261.0],[1557.0,263.0],[1557.0,351.0],[1379.0,347.0]],[[2890.0,322.0],[3028.0,323.0],[3028.0,389.0],[2890.0,387.0]],[[2149.0,1103.0],[2191.0,1097.0],[2191.0,1162.0],[2149.0,1167.0]],[[1117.0,1119.0],[1160.0,1118.0],[1160.0,1188.0],[1117.0,1188.0]],[[364.0,487.0],[542.0,457.0],[542.0,553.0],[363.0,589.0]],[[1197.0,991.0],[1346.0,977.0],[1345.0,1051.0],[1197.0,1069.0]],[[2536.0,921.0],[2695.0,941.0],[2696.0,1016.0],[2536.0,995.0]]],"seoul-day":[[[1361.0,265.0],[1546.0,269.0],[1546.0,349.0],[1362.0,345.0]],[[2950.0,315.0],[3060.0,318.0],[3060.0,372.0],[2950.0,368.0]],[[1077.0,915.0],[1225.0,915.0],[1225.0,990.0],[1076.0,993.0]],[[2613.0,931.0],[2746.0,931.0],[2748.0,1001.0],[2613.0,1005.0]],[[2125.0,1081.0],[2160.0,1088.0],[2160.0,1154.0],[2126.0,1147.0]],[[968.0,1101.0],[1012.0,1093.0],[1012.0,1168.0],[969.0,1179.0]],[[386.0,443.0],[555.0,415.0],[553.0,537.0],[386.0,574.0]]],"seoul-xmas":[[[1366.0,259.0],[1549.0,260.0],[1550.0,343.0],[1367.0,339.0]],[[2188.0,331.0],[2356.0,334.0],[2357.0,401.0],[2188.0,398.0]],[[649.0,653.0],[790.0,648.0],[791.0,718.0],[649.0,724.0]],[[2505.0,925.0],[2661.0,937.0],[2660.0,1015.0],[2505.0,1001.0]],[[1032.0,1088.0],[1085.0,1098.0],[1086.0,1187.0],[1031.0,1175.0]],[[2244.0,1118.0],[2281.0,1110.0],[2281.0,1177.0],[2244.0,1185.0]],[[379.0,472.0],[549.0,443.0],[549.0,551.0],[378.0,587.0]]],"seoul-xmas-day":[[[1334.0,263.0],[1514.0,265.0],[1514.0,340.0],[1334.0,337.0]],[[2157,334],[2316,334],[2316,400],[2157,400]],[[647.0,641.0],[787.0,640.0],[788.0,708.0],[647.0,709.0]],[[2487.0,919.0],[2636.0,926.0],[2635.0,1000.0],[2487.0,992.0]],[[1021.0,1075.0],[1076.0,1082.0],[1077.0,1177.0],[1021.0,1169.0]],[[2219.0,1110.0],[2257.0,1105.0],[2257.0,1175.0],[2219.0,1181.0]],[[378.0,473.0],[544.0,443.0],[543.0,543.0],[379.0,581.0]]],"seoul-lny":[[[1369.0,261.0],[1545.0,262.0],[1545.0,338.0],[1369.0,337.0]],[[2194.0,329.0],[2359.0,329.0],[2359.0,399.0],[2194.0,399.0]],[[605.0,613.0],[759.0,611.0],[760.0,684.0],[605.0,686.0]],[[2543.0,897.0],[2712.0,903.0],[2712.0,984.0],[2543.0,978.0]],[[977.0,1081.0],[1032.0,1089.0],[1033.0,1184.0],[978.0,1173.0]],[[2289.0,1101.0],[2327.0,1093.0],[2328.0,1165.0],[2289.0,1177.0]],[[372.0,457.0],[536.0,433.0],[535.0,530.0],[372.0,561.0]]],"seoul-lny-day":[[[1367.0,286.0],[1541.0,287.0],[1541.0,369.0],[1368.0,366.0]],[[2168.0,357.0],[2337.0,358.0],[2337.0,435.0],[2168.0,432.0]],[[627.0,638.0],[795.0,636.0],[796.0,714.0],[627.0,715.0]],[[2526.0,892.0],[2697.0,892.0],[2697.0,975.0],[2526.0,974.0]],[[1000.0,1080.0],[1057.0,1090.0],[1058.0,1187.0],[999.0,1173.0]],[[2242.0,1110.0],[2293.0,1101.0],[2293.0,1192.0],[2243.0,1203.0]],[[360.0,479.0],[534.0,453.0],[532.0,555.0],[359.0,587.0]]]};
function fmAdItems(){ const L=[], now=Date.now(); try{ const B=typeof cfBdAds==="function"?cfBdAds():[]; if(B.length) return B; }catch(e){}   /* 12/15 生日應援廣告達 40%：當天全部看板都是壽星 */
  try{ getDebut().filter(x=>x.status==="pre"&&x.day).forEach(x=>L.push({img:x.teaser||"",t:x.name,s:`D-${dLeft(x.day)}・${mdTxt(x.day)} DEBUT`})); }catch(e){}
  try{ bzAll().filter(b=>!String(b.id).startsWith("demo_")).forEach(b=>bzSubs(b).forEach(m=>{ const a=(b.ans||{})[m]||{}; if(a.img) L.push({img:a.img,t:artName(m,"feed"),s:b.name||"",ts:a.ts||b.ts||0}); })); }catch(e){}
  try{ getAlbums().filter(a=>!a.sys&&a.ts>now-45*864e5).slice(0,6).forEach(a=>{ const v=(a.vers||[])[0], cov=v&&PCI[`vc|${a.id}|${v.id}`], g=groupOf(a.gid); if(cov) L.push({img:cov,t:g?g.name:"",s:`《${a.title}》 OUT NOW`}); }); }catch(e){}
  try{ if(fmLny()) L.push({t:"HAPPY NEW YEAR",s:"새해 복 많이 받으세요",ev:"ln"}); else if(fmXmas()) L.push({t:"MERRY CHRISTMAS",s:"HAECHU",ev:"xm"}); }catch(e){}
  try{ if(typeof awFestHtml==="function"&&awFestHtml(1)) L.push({t:"AWARDS 2026",s:"粉絲投票進行中",ev:"aw"}); }catch(e){}
  L.push({t:"HAECHU",s:"ALWAYS WITH YOU",ev:"hc"});
  return L; }
/* 12/15 看板是斜的（有透視）：量了每塊螢幕的四個角，用 matrix3d 把廣告貼成同樣的形狀；整層照 3136×1344 原圖座標排，再整層縮放到地圖大小 */
function fmQuadM(q){ const [p0,p1,p2,p3]=q, w=Math.round((Math.hypot(p1[0]-p0[0],p1[1]-p0[1])+Math.hypot(p2[0]-p3[0],p2[1]-p3[1]))/2), h=Math.round((Math.hypot(p3[0]-p0[0],p3[1]-p0[1])+Math.hypot(p2[0]-p1[0],p2[1]-p1[1]))/2);
  const [x0,y0]=p0,[x1,y1]=p1,[x2,y2]=p2,[x3,y3]=p3, dx1=x1-x2, dx2=x3-x2, dy1=y1-y2, dy2=y3-y2, sx=x0-x1+x2-x3, sy=y0-y1+y2-y3, den=dx1*dy2-dx2*dy1;
  const g=(sx*dy2-dx2*sy)/den, hh=(dx1*sy-sx*dy1)/den, a=x1-x0+g*x1, b=x3-x0+hh*x3, d=y1-y0+g*y1, e=y3-y0+hh*y3;   /* 單位正方形 → 四邊形 */
  const M=[a/w,d/w,0,g/w, b/h,e/h,0,hh/h, 0,0,1,0, x0,y0,0,1];
  return {w,h,m:`matrix3d(${M.map(v=>+v.toFixed(8)).join(",")})`}; }
const fmAdOne=(x,w,h)=>{ const fs=Math.max(10,Math.min(h*.24,w*.2)); return x.img||x.mm?`${x.mm?`<img data-mid="${x.mm}" alt="" class="fcx" style="object-position:${fcxPos(x.mm)}" onerror="this.remove()">`:`<img src="${esc(x.img)}" alt="" class="fcx" style="object-position:${fcxPos("",x.img)}" onerror="this.remove()">`}<span class="fa-cap" style="font-size:${(fs*.45).toFixed(1)}px">${esc(x.t)}${x.s?`<em>${esc(x.s)}</em>`:""}</span>`:`<span class="fa-txt ${x.ev||""}" style="font-size:${fs.toFixed(1)}px"><b>${esc(x.t)}</b>${x.s?`<em>${esc(x.s)}</em>`:""}</span>`; };
function fmAdsFit(){ document.querySelectorAll(".fm-in").forEach(fi=>{ const W=fi.offsetWidth, H=fi.offsetHeight; if(!W||!H) return; fi.querySelectorAll(".fm-ads").forEach(l=>{ l.style.transform=`scale(${W/3136},${H/1344})`; }); }); }
window.addEventListener("resize",()=>setTimeout(fmAdsFit,60));
function fmAdsHtml(){ try{ const base=fmLny()?"seoul-lny":fmXmas()?"seoul-xmas":"seoul", IT=fmAdItems(), k=Math.floor(Date.now()/6000); setTimeout(fmAdsFit,0); setTimeout(fmAdsFit,400); setTimeout(()=>{ try{ fcxAll(document.querySelector(".fm-in")); }catch(_){} },900);
  const lay=(key,cls)=>`<div class="fm-ads ${cls}" aria-hidden="true">${(FMAP_ADS[key]||[]).map((q,i)=>{ const it=IT[(k+i)%IT.length], T=fmQuadM(q); return `<div class="fm-ad ${T.w<T.h?"tall":""}" data-i="${i}" data-k="${(k+i)%IT.length}|${IT.length}" data-w="${T.w}" data-h="${T.h}" style="width:${T.w}px;height:${T.h}px;transform:${T.m};-webkit-transform:${T.m}">${fmAdOne(it,T.w,T.h)}</div>`; }).join("")}</div>`;
  return lay(base,"dk")+lay(base+"-day","lt"); }catch(e){ return ""; } }
setInterval(()=>{ try{ if(document.hidden) return; const A=document.querySelectorAll(".fm-ads .fm-ad"); if(!A.length) return; const IT=fmAdItems(), k=Math.floor(Date.now()/6000);
  A.forEach(el=>{ const ix=(k+(+el.dataset.i))%IT.length, kk=ix+"|"+IT.length; if(el.dataset.k===kk) return; el.dataset.k=kk; const it=IT[ix], h=fmAdOne(it,+el.dataset.w,+el.dataset.h);   /* 12/15 同一則就不重換（以前比對整段 HTML，位置一寫進去就被當成不一樣，每 6 秒重載一次） */ el.classList.add("fa-sw"); setTimeout(()=>{ el.innerHTML=h; el.classList.remove("fa-sw"); try{ hydrateMedia(el); }catch(_){} setTimeout(()=>{ try{ fcxAll(el); }catch(_){} },500); },260); }); }catch(e){} },6000);
