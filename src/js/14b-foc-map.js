/* =========================================================
   12/7 藝人端 FOC：首爾地圖（取代「檔期」「大型活動」格子；右上角可以切回列表）
   ・圖：co/map/s2.webp（2265×1140，12/29 換成真實照片風），高度撐滿、左右滑
   ・每個地點一張毛玻璃小卡；有事的地點右上角紅點；一個地點有好幾個功能 → 點了跳出小清單
   ========================================================= */
const FMAP_W=2265, FMAP_H=1140;
/* 12/29 新地圖（她重新生的真實風格）：s2 平日、s2-lny 新年，各有白天 -day。聖誕版還沒生（舊的 seoul-xmas 配置不一樣，不能用）→ 12 月先用平日的；
   之後放 co/map/s2-xmas(-day).webp、FMAP_ADS、FMAP_TINY 補上、css .xm 加回來，再把這裡打開。聖誕老人躲的位置（40-xmas.js xmSpot）也要照新地圖重量 */
const fmArt=()=>fmLny()?"s2-lny":"s2";
/* 列表縮圖：[中心 x, 中心 y, 整張地圖放多寬(px)] */
const FM_TH={"機場":[330,265,770],"公司大樓":[285,480,860],"SCS 電視台":[925,262,1260],"小劇場":[1335,282,1260],"攝影棚":[1715,282,1180],"報社":[2085,262,1300],"HOTEL":[770,425,720],"漢江公園":[1420,545,900],"生日咖啡廳":[1500,890,1050],"體育館":[1965,500,800]};
/* 12/8 聖誕版地圖：12/1～12/26 自動換成下雪、聖誕燈的版本 */
const fmLny=()=>{ const d=new Date(); return window.__lny||d.getFullYear()===2027&&d.getMonth()===1&&d.getDate()<=20; };   /* 農曆新年 2027/2/6，2/1～2/20 元宵 */
const fmXmas=()=>{ const d=new Date(); return d.getMonth()===11&&d.getDate()<=26; };
const FM_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const focListMode=()=>{ try{ return localStorage.getItem("focList")==="1"; }catch(e){ return false; } };
/* 12/15 沒開場的簽售不算「進行中」 */
const fsSubArt=L=>{ const o=L.filter(e=>e.status==="open").length, d=L.filter(e=>e.status==="drawn").length; return o?`${o} 場報名中`:d?`${d} 場等開場`:"目前沒有"; };
/* 12/29 她：AFTER PARTY（還有之後的大老二）不是綜藝 → 放在 HOTEL */
const FM_HT=a=>{ const L=[]; try{ if(wwSee()) L.push(["show&s=ww",WW_NAME,"派對狼人殺",0,a]); }catch(e){} if(b2See()) L.push(["big2","SLAP 2","大老二＋拍桌",0,"b2Go"]); return L; };
/* 12/30 大老二×心臟病：先只有 HUSSEY 看得到；畫面在 lazy/big2.js，蓋在地圖上面開（不換頁） */
const B2OP="daisuki_b2_open", B2_AT=+new Date(2027,0,8,20), b2On=()=>{ const o=S.get(B2OP,null)||{}; return !!o.on||Date.now()>=B2_AT&&!((o.ts||0)>=B2_AT); }, b2See=()=>{ try{ return b2On()||admSee(); }catch(e){ return false; } };
/* 1/1 開不開放由她決定：管理端「活動 → SLAP 2」 */
const b2AdmHtml=()=>{ const on=b2On(); return `<section class="card studio"><div class="foc-cfg-h"><h3>SLAP 2</h3><span class="badge">${on?"開放中":Date.now()<B2_AT?"1/8 晚上 8 點自動開":"未開放"}</span></div><p class="reach">大老二＋拍桌，一個人就能玩。開放後大家在 FEST 地圖的 HOTEL 看得到；沒開放時只有管理員能玩。關掉不會清掉大家爬到的樓層。</p><div class="ls-btns"><button class="btn ${on?"btn-soft":"btn-main"}" data-a="b2Tg">${on?"關閉 SLAP 2":"開放 SLAP 2"}</button></div></section>`; };
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="b2Tg"]'); if(!t||!isAdminAcct()) return; const on=!b2On(); mkEdit(B2OP,v=>({v:{...(v||{}),on,ts:Date.now()}})).then(()=>{ toast(on?"SLAP 2 開放了，大家在 HOTEL 看得到":"SLAP 2 關閉了"); render(); },()=>toast("沒有連上網路")); });
function b2Go(){ if(!b2See()) return; const o=ui.fmCamGo; ui.fmCamGo=null; lazy("big2").then(()=>{ b2Open(); setTimeout(()=>{ ui.fmOpen=null; render(); },320); window.b2Back2=()=>{ if(o){ ui.fmCamGo={n:o.n,t:Date.now()}; fmCamBack2(); } }; }).catch(()=>{ fmCamSet("",300); const fm=document.querySelector("main.fm"); fm&&fm.classList.remove("fmz-go"); }); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="b2Go"]'); if(!t) return; e.preventDefault(); e.stopPropagation(); b2Go(); },true);
function focMapHtml(mid,c){ const {gid,g,mine,nc,fsLive,fsOn,wins,hasFive,hasAK,hasPAK}=c;
  const cf=(()=>{ try{ return cfWindow(mid); }catch(e){ return null; } })(), sv=(()=>{ try{ return svFestShow(1)?svTileSub():""; }catch(e){ return ""; } })();
  const aw=(()=>{ try{ return typeof awFestHtml==="function"&&awFestHtml(1)?"粉絲投票中":""; }catch(e){ return ""; } })();
  const ts=(()=>{ try{ return toursShown().filter(x=>x.gid===gid); }catch(e){ return []; } })();

  /* [x,y,地點,[[p,名稱,小字,有事]]]；座標是原圖像素 */
  const P=[
    [330,228,"機場",[...trPins(gid),["tour","世巡",ts.some(x=>x.status==="pending")?"審核中":ts.some(x=>x.status==="approved"&&!wtDone(x))?"巡演中":"申請世巡",0]]],
    [240,382,"公司大樓",[["cb","回歸行程",cbSub(mid),0],["honor","打歌戰況",wins?`一位 × ${wins}`:"還沒拿到一位",0]],1],
    [945,236,"SCS 電視台",[["honor","打歌舞台","各台成績",0],["show","綜藝",cbTodo(mid)?"● 有節目邀約":vsArtSub(mid),cbTodo(mid)||vsArtTodo(mid)],...(sv?[["survival","選秀",sv,0]]:[])]],
    [1335,246,"小劇場",[["sign","簽售",fsLive?"● 簽售中":fsSubArt(fsOn),!!fsLive]]],
    [1720,246,"攝影棚",[["biz","代言・雜誌",bzArtSub(mid),bzArtTodo(mid)]]],
    [2085,214,"報社",[["news","新聞",newsSub(),0],["wiki","SKpedia","我的百科",0]]],
    [755,312,"HOTEL",FM_HT("focGo")],
    [1425,488,"漢江公園",[["truck","應援餐車",tkArtNew(mid)?"餐車到了！":`收到 ${getTrucks().filter(t=>t.mid===mid).length} 台`,!!tkArtNew(mid)]]],
    [1500,770,"生日咖啡廳",[["cafe","生日咖啡廳",!cf?"還沒設定生日":cf.open?"● 營業中":`${cf.diff-CF_DAYS} 天後開店`,!!(cf&&cf.open)]]],
    [1965,412,"體育館",[["concert","演唱會",mine?"● 進行中":nc?evWhen(nc.startTs):"開一場",!!mine],...(aw?[["awards","年末大賞",aw,0]]:[])]]
  ].filter(p=>p[3].length);
  const todo=mine?[`data-a="stOn"`,"演唱會進行中・進入現場",1]:fsLive?[`data-a="focGo" data-v="sign"`,"簽售進行中",1]:cbTodo(mid)?[`data-a="focGo" data-v="show"`,`綜藝：有節目找${cbYou((MEMBERS[mid]||{}).group)}`,1]:vsArtTodo(mid)?[`data-a="focGo" data-v="show"`,"綜藝：輪到你了",1]:bzArtTodo(mid)?[`data-a="focGo" data-v="biz"`,"代言・雜誌：有新邀約",1]:aw?[`data-a="focGo" data-v="awards"`,"年末大賞 "+aw,1]:sv?[`data-a="focGo" data-v="survival"`,"選秀・"+sv,0]:[`data-a="focGo" data-v="honor"`,"暫時沒有待辦行程",0];
  const tro=[[wins?`一位 × ${wins}`:"一位",!!wins],["五台冠軍",hasFive],["AK",hasAK],["PAK",hasPAK]];
  return fmShell("foc",P,todo,`<b>${esc(artName(mid,"feed"))}</b><small>${esc(g&&!g.solo?g.name:"")}</small><div class="fm-tro">${tro.map(([t,on])=>`<span class="${on?"on":""}">${esc(t)}</span>`).join("")}</div>`); }
/* 12/29 列表：跟地圖同一份地點，兩排、一個畫面看完不用滑；一個地點好幾個功能就分格直接點 */
function fmListHtml(cls,P,todo,bot){ const k=fmArt(), O=["機場","公司大樓","SCS 電視台","小劇場","報社","漢江公園","HOTEL","生日咖啡廳","攝影棚","體育館"]; P=P.slice().sort((a,b)=>O.indexOf(a[2])-O.indexOf(b[2]));
  const cell=([,,n,L])=>{ const t=FM_TH[n]||[1132,570,900], z=t[2]/FMAP_W, one=L.length<2; return `<section class="fl-c"><div class="fl-im" style="background-size:${t[2]}px auto;background-position:calc(50% + ${Math.round((FMAP_W/2-t[0])*z)}px) calc(50% + ${Math.round((FMAP_H/2-t[1])*z)}px)">${fmAdsThumb(t)}<b>${esc(n)}</b>${one&&L[0][2]?`<small>${esc(L[0][2])}</small>`:""}</div><div class="fl-b">${L.map(e=>`<button data-a="${e[4]||"focGo"}" data-v="${e[0]}">${esc(e[1])}${e[3]?`<i class="fm-dot"></i>`:""}</button>`).join("")}</div></section>`; };
  setTimeout(fmAdsPaint,0); setTimeout(()=>{ const fm=document.querySelector("main.fml"); fmLock(!!fm); if(!fm||fm.dataset.h) return; const hs=[...document.querySelectorAll("header,.uni-sw")].filter(h=>h.offsetParent&&h.getBoundingClientRect().top<200), b=Math.max(0,...hs.map(h=>h.getBoundingClientRect().bottom)); fm.style.top=b+"px"; fm.classList.toggle("fm-full",b<1); fm.dataset.h=1; },0);
  const sel=cls==="core"&&/fm-ar/.test(bot)?bot:"";
  return `<main class="page ${cls} fm fml ${k==="s2-lny"?"ln":""}">
    <div class="fm-top"><button class="fm-todo" ${todo[0]}>${todo[2]?"<i></i>":""}<span>${esc(todo[1])}</span><em>›</em></button><button class="fm-sw" data-a="fmMap">地圖</button></div>
    <div class="fl-g${sel?" sl":""}">${P.map(cell).join("")}</div>${sel?`<div class="fm-bot">${sel}</div>`:""}</main>`; }
function fmShell(cls,P,todo,bot){ if(focListMode()) return fmListHtml(cls,P,todo,bot);
  /* 12/8 點有好幾個功能的地點：小卡直接在原地展開成清單（同一種毛玻璃），不再從下面跳一塊出來 */
  const pin=([x,y,n,L,me],k)=>{ const on=L.some(e=>e[3]), sub=me?"當前位置":L.length>1?L.map(e=>e[1]).join("・"):L[0][2], pos=`left:${(x/FMAP_W*100).toFixed(2)}%;top:${(y/FMAP_H*100).toFixed(2)}%`;
    return `<button class="fm-pin ${me?"me":""}" data-n="${esc(n)}" style="${pos}" ${L.length>1?`data-a="fmOpen" data-v="${k}"`:`data-a="${L[0][4]||"focGo"}" data-v="${L[0][0]}"`}>${FM_IC}<span><b>${esc(n)}</b><small>${esc(sub||"")}</small></span>${on?`<i class="fm-dot"></i>`:""}</button>`; };
  setTimeout(()=>{ const fm=document.querySelector("main.fm"); fmLock(!!fm); try{ const H=ui._pHtml||"", i=H.indexOf('<main class="page '), j=H.indexOf("</main>",i); if(i>=0&&j>0) ui._fmOuter=H.slice(0,i)+H.slice(j+7)+"|"+(ui._pNav||""); }catch(e){} if(fm){ const hs=[...document.querySelectorAll("header,.uni-sw")].filter(h=>h.offsetParent&&h.getBoundingClientRect().top<200), b=Math.max(0,...hs.map(h=>h.getBoundingClientRect().bottom)); if(!fm.dataset.h){ fm.style.top=b+"px"; fm.classList.toggle("fm-full",b<1); if(FMC.h&&FMC.vw===innerWidth+"x"+innerHeight&&FMC.b===(b<1)&&fm.clientHeight<FMC.h){ fm.style.minHeight=FMC.h+"px"; setTimeout(()=>{ fm.style.minHeight=""; },1000); } const h=fm.clientHeight, fi=fm.querySelector(".fm-in"); fm.dataset.h=h; if(fi){ fi.style.height=h+"px"; fi.style.width=Math.round(h*FMAP_W/FMAP_H)+"px"; } } }   /* 大小只算一次：往下拉、網址列縮放時地圖不會跟著放大縮小 */
    const m=document.querySelector(".fm-map"); if(m&&!m.dataset.s){ m.dataset.s=1; setTimeout(fmCamBack,0); const v=+(sessionStorage.getItem("fmX")||-1); m.scrollLeft=v>=0?v:Math.max(0,m.scrollWidth*.12-m.clientWidth/2); m.addEventListener("scroll",()=>{ try{ sessionStorage.setItem("fmX",m.scrollLeft); }catch(e){} },{passive:true}); } },0);
  /* 12/8 點有好幾個功能的地點：下面跳出清單（跟地圖小卡同一種毛玻璃，地圖不壓暗） */
  const sh=ui.fmOpen!=null&&P[ui.fmOpen]&&P[ui.fmOpen][3].length>1?(([x,y,n,L])=>`<div class="fm-pop"><div class="fm-ph">${FM_IC}<b>${esc(n)}</b><button class="fm-px" data-a="fmClose" aria-label="收起">×</button></div>${L.map(e=>`<button class="fm-it" data-a="${e[4]||"focGo"}" data-v="${e[0]}"><span><b>${esc(e[1])}</b><small>${esc(e[2]||"")}</small></span>${e[3]?`<i class="fm-dot"></i>`:""}<em>›</em></button>`).join("")}</div>`)(P[ui.fmOpen]):"";
  return `<main class="page ${cls} fm">
    <div class="fm-map"><div class="fm-in ${fmLny()?"ln":""}" style="--tn:url(${FMAP_TINY[fmArt()]});--td:url(${FMAP_TINY[fmArt()+"-day"]})">${fmAdsHtml()}${P.map(pin).join("")}${typeof xmSantaHtml==="function"?xmSantaHtml():""}</div></div>
    <div class="fm-top"><button class="fm-todo" ${todo[0]}>${todo[2]?"<i></i>":""}<span>${esc(todo[1])}</span><em>›</em></button><button class="fm-sw" data-a="fmList">列表</button></div>
    <div class="fm-bot">${bot}</div>
    <div class="fm-shw">${sh}</div></main>`; }
document.addEventListener("click",e=>{ if(ui.fmOpen!=null&&e.target.closest&&e.target.closest(".fm")){ const go=e.target.closest('.fm-pop [data-a="focGo"],.fm-pop [data-a="coreGo"],.fm-pop [data-a="coreLocked"]'); if(go){ ui.fmOpen=null; return; } if(!e.target.closest(".fm-pop")&&!e.target.closest('[data-a="fmOpen"]')){ ui.fmOpen=null; e.stopPropagation(); render(); setTimeout(fmCam,0); return; } }
  const t=e.target.closest('[data-a="fmOpen"],[data-a="fmClose"],[data-a="fmList"],[data-a="fmMap"]'); if(!t) return;
  const a=t.dataset.a; e.stopPropagation();
  if(a==="fmOpen") ui.fmOpen=+t.dataset.v; else if(a==="fmClose") ui.fmOpen=null;
  else { try{ localStorage.setItem("focList",a==="fmList"?"1":"0"); }catch(x){} }
  render(); if(a==="fmOpen"||a==="fmClose") setTimeout(fmCam,0); },true);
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
  const E=k=>{ if(k==="awards"){ try{ if(!awFestShow()) return null; const v=awVoting(); return ["awards","年末大賞",v?"粉絲投票中":"典禮・得獎名單・重播",v,"coreGo"]; }catch(e){ return null; } } if(k==="lny"){ if(typeof lnyOn!=="function"||!lnyOn()) return null; const o=lnyData(), dn=(o.tk||{})[lnyDayKey()]; return ["lny","新年活動",lnyPre()?"預覽中・1/21 開始":dn?"今天的年糕湯送出了":"今天還沒煮年糕湯",!dn,"coreGo"]; } if(k==="xmas"){ const o=xmData(), L=xmPokes(o), go=o.ticket>0&&xmToday()>=25&&!o.draw; return ["xmas","聖誕戳戳樂",go?"金色抽獎券可以抽了！":L?`還可以戳 ${L} 次`:`已戳 ${Object.keys(o.adv||{}).length} / 25`,!!L||go,"coreGo"]; } const t=tl(k); if(!t) return null; const lk=k==="survival"&&!svOpen(); return [k,t[2],subOf(k,t),hot.has(k),lk?"coreLocked":"coreGo"]; };
  const P=[[330,228,"機場",["tour"]],[240,382,"公司大樓",["cards","wiki"]],[945,236,"SCS 電視台",["promo","show","survival"]],[1335,246,"小劇場",["fsl"]],[1720,246,"攝影棚",["biz"]],[2085,214,"報社",["news"]],
    [755,312,"HOTEL",0],[1425,488,"漢江公園",[...(fmXmas()?["xmas"]:[]),"lny","truck"]],[1500,770,"生日咖啡廳",["cafe"]],[1965,412,"體育館",["concert","awards"]]].map(([x,y,n,ks])=>[x,y,n,n==="機場"?[...trPins(null,gids),...ks.map(E).filter(Boolean)]:ks?ks.map(E).filter(Boolean):FM_HT("coreGo")]).filter(p=>p[3].length);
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
  try{ sessionStorage.setItem("fmFrom",t.closest(".fm")?"1":"0"); const pn=t.closest(".fm-pin"), n=pn?pn.dataset.n:(t.closest(".fl-c")||{querySelector(){ return null; }}).querySelector(".fl-im b"), c=FM_TH[n&&n.textContent||n]; if(c) sessionStorage.setItem("fmPin",(c[0]/FMAP_W*100).toFixed(2)+"%,"+(c[1]/FMAP_H*100).toFixed(2)+"%"); }catch(x){} },true);

/* 12/8 從地圖點進去的頁面：背景是剛剛那棟建築（地圖放大、模糊），卡片都換成地圖那種毛玻璃，跟地圖接起來 */
function fmSubSync(){ const h=location.hash||"", sub=fmFromMap()&&(/^#\/fan\/core\?.*\bp=/.test(h)||/^#\/artist\?.*tab=foc.*&p=|^#\/artist\?.*\bp=.*tab=foc/.test(h)), R=document.documentElement;
  R.classList.toggle("fm-sub",!!sub); R.classList.toggle("fm-pl",!!sub&&/[?&]p=(news\b|tour&id=)/.test(h)); let bg=document.getElementById("fmBg");
  if(!sub){ if(bg) bg.remove(); return; }
  if(!bg){ bg=document.createElement("div"); bg.id="fmBg"; document.body.insertBefore(bg,document.body.firstChild); }
  let xy=["50%","40%"]; try{ const v=(sessionStorage.getItem("fmPin")||"").split(","); if(v.length===2) xy=v; }catch(e){}
  bg.style.backgroundPosition=xy[0]+" "+xy[1]; bg.classList.toggle("ln",fmLny()); }
addEventListener("hashchange",()=>setTimeout(fmSubSync,0)); setInterval(fmSubSync,700); setTimeout(fmSubSync,0);

/* 地圖頁：手指上下滑不讓整頁跟著動（iPhone 的回彈） */
document.addEventListener("touchstart",e=>{ const on=document.documentElement.classList.contains("fm-on"); ui._fmT=on&&e.touches[0]?[e.touches[0].clientX,e.touches[0].clientY]:null; },{passive:true});   /* 12/8 整頁（含底下的分頁列）都擋：手指滑到底下也不會整頁彈 */
document.addEventListener("touchmove",e=>{ const T=ui._fmT; if(!T||!e.touches[0]) return; if(e.target.closest&&e.target.closest(".fm-pop")) return; const dx=Math.abs(e.touches[0].clientX-T[0]), dy=Math.abs(e.touches[0].clientY-T[1]); if(dy>dx&&e.cancelable) e.preventDefault(); },{passive:false});

/* 12/8 開 App 後閒下來就先把地圖下載好，點 FEST／FOC 時就不用等 */
setTimeout(()=>{ try{ const dk=document.documentElement.getAttribute("data-theme")==="dark"; new Image().src="co/map/"+fmArt()+(dk?"":"-day")+".webp?v=1229b"; }catch(e){} },1800);
/* 12/9 地點選單開著時，拖動地圖＝收起選單（跟 Google 地圖一樣）；不重畫，才不會打斷拖動 */
(function(){ let o=null;
  document.addEventListener("touchstart",e=>{ o=ui.fmOpen!=null&&e.target.closest&&e.target.closest(".fm")&&!e.target.closest(".fm-pop,.fm-top,.fm-bot")?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!o) return; const t=e.touches[0]; if(Math.hypot(t.clientX-o.x,t.clientY-o.y)<10) return; o=null; ui.fmOpen=null; fmCam(); const p=document.querySelector(".fm .fm-pop"); if(p){ p.classList.add("fm-pout"); setTimeout(()=>{ if(p.isConnected&&ui.fmOpen==null) p.remove(); },220); } },{passive:true});
})();

/* =========================================================
   12/15 地圖上的廣告看板、大樓 LED（她重新生成了 6 張地圖：白天／晚上 × 平常／聖誕／新年，每張都留了空白的看板）
   ・FMAP_ADS：每張圖上看板的位置（以 2265×1140 原圖的像素量的，12/29 重量）
   ・平常輪流播：出道預告（D-N）→ 代言廣告 → 新專輯 → 活動 → HAECHU 形象廣告，每 6 秒換一張
   ・1/2 她：有代言、廣告公開時，地圖上每一塊看板都要播 → 全部看板一起播廣告 12 秒，再播 6 秒其他的；廣告播 14 天，品牌大使播到合約結束
   ・之後的「生日應援廣告」達標那天，全部換成壽星
   ========================================================= */
const FMAP_ADS={"s2-day":[[[889.8,253.1],[977.2,252.5],[977.3,294.6],[889.9,296.1]],[[2074.1,243.6],[2150.9,243.2],[2150.5,281.3],[2073.8,282.0]],[[251.9,480.3],[379.0,448.6],[378.8,567.9],[251.8,613.9]],[[1177.0,519.3],[1232.0,511.3],[1231.8,557.2],[1177.0,566.8]],[[2077.6,542.9],[2175.0,557.6],[2174.5,619.5],[2077.3,601.2]]],"s2":[[[888.7,253.0],[977.1,252.1],[976.8,293.5],[888.7,295.6]],[[2074.7,244.4],[2150.1,244.0],[2150.2,282.0],[2074.4,282.7]],[[251.2,480.6],[377.6,448.3],[377.4,567.1],[251.1,612.6]],[[1175.6,518.9],[1231.0,510.8],[1230.9,556.3],[1175.5,566.1]],[[2076.7,542.1],[2174.5,557.2],[2174.1,618.4],[2076.3,599.7]]],"s2-lny-day":[[[890.0,253.1],[977.0,252.4],[976.8,293.6],[889.8,295.4]],[[2074.5,243.6],[2150.8,243.1],[2150.3,280.8],[2074.2,281.3]],[[251.9,479.6],[379.1,447.2],[379.0,565.2],[251.8,611.4]],[[1177.3,518.1],[1231.5,509.7],[1231.3,555.0],[1177.1,565.1]],[[2078.1,541.2],[2176.2,556.3],[2174.9,617.3],[2077.7,599.3]]],"s2-lny":[[[888.7,253.0],[977.1,252.1],[976.8,293.5],[888.7,295.6]],[[2074.6,243.7],[2151.0,243.4],[2150.9,280.6],[2074.3,281.0]],[[251.2,478.3],[377.9,445.0],[377.6,564.4],[251.0,609.2]],[[1176.2,516.4],[1230.9,507.4],[1231.0,552.2],[1176.4,563.7]],[[2078.0,539.4],[2176.5,555.0],[2175.8,615.5],[2077.5,597.5]]]};
function fmAdItems(){ const L=[], now=Date.now(); try{ const B=typeof cfBdAds==="function"?cfBdAds():[]; if(B.length) return B; }catch(e){}   /* 12/15 生日應援廣告達 40%：當天全部看板都是壽星 */
  try{ getDebut().filter(x=>x.status==="pre"&&x.day).forEach(x=>L.push({img:x.teaser||"",t:x.name,s:`D-${dLeft(x.day)}・${mdTxt(x.day)} DEBUT`})); }catch(e){}
  try{ bzAll().filter(b=>!String(b.id).startsWith("demo_")).forEach(b=>bzSubs(b).forEach(m=>{ const a=(b.ans||{})[m]||{}; if(!a.img||!bzOut(b)) return; const ad=b.type==="ad", t0=ad?bzOutAt(b):b.end||a.ts||0; if(now-t0>(ad?Math.max(14,(b.amb||{}).d||0):30)*864e5) return; L.push({mm:a.img,t:b.name||"",s:artName(m,"feed"),ts:t0,ad}); })); }catch(e){}   /* 1/2 修：照片存的是編號，以前當成網址去載，看板上從來沒有照片；還沒上架的雜誌也不能先露出來 */
  try{ getAlbums().filter(a=>!a.sys&&a.ts>now-45*864e5).slice(0,6).forEach(a=>{ const v=(a.vers||[])[0], cov=v&&PCI[`vc|${a.id}|${v.id}`], g=groupOf(a.gid); if(cov) L.push({img:cov,t:g?g.name:"",s:`《${a.title}》 OUT NOW`}); }); }catch(e){}
  try{ if(fmLny()) L.push({t:"HAPPY NEW YEAR",s:"새해 복 많이 받으세요",ev:"ln"}); else if(fmXmas()) L.push({t:"MERRY CHRISTMAS",s:"HAECHU",ev:"xm"}); }catch(e){}
  try{ if(typeof awFestHtml==="function"&&awFestHtml(1)) L.push({t:"AWARDS",s:"2026",ev:"aw",bg:"co/map/ad-aw.webp"}); }catch(e){}
  ["ms","tie","al"].forEach(k=>L.push({t:"HAECHU",ev:"hc",bg:`co/map/ad-${k}.webp`}));
  return L; }
/* 12/15 看板是斜的（有透視）：量了每塊螢幕的四個角，用 matrix3d 把廣告貼成同樣的形狀；整層照原圖座標排，再整層縮放到地圖大小 */
function fmQuadM(q){ const [p0,p1,p2,p3]=q, w=Math.round((Math.hypot(p1[0]-p0[0],p1[1]-p0[1])+Math.hypot(p2[0]-p3[0],p2[1]-p3[1]))/2), h=Math.round((Math.hypot(p3[0]-p0[0],p3[1]-p0[1])+Math.hypot(p2[0]-p1[0],p2[1]-p1[1]))/2);
  const [x0,y0]=p0,[x1,y1]=p1,[x2,y2]=p2,[x3,y3]=p3, dx1=x1-x2, dx2=x3-x2, dy1=y1-y2, dy2=y3-y2, sx=x0-x1+x2-x3, sy=y0-y1+y2-y3, den=dx1*dy2-dx2*dy1;
  const g=(sx*dy2-dx2*sy)/den, hh=(dx1*sy-sx*dy1)/den, a=x1-x0+g*x1, b=x3-x0+hh*x3, d=y1-y0+g*y1, e=y3-y0+hh*y3;   /* 單位正方形 → 四邊形 */
  const M=[a/w,d/w,0,g/w, b/h,e/h,0,hh/h, 0,0,1,0, x0,y0,0,1];
  return {w,h,m:`matrix3d(${M.map(v=>+v.toFixed(8)).join(",")})`}; }
/* 12/29 她：看板要像原生螢幕，不要像後製貼上去的 → 廣告改成畫在 canvas 上，跟地圖照片同樣的粗細：
   解析度只給原圖的 2 倍（跟著照片一起柔）、加一點顆粒；白天黑色被天光洗淡、晚上亮部發光；邊框陰影、面板接縫、天空反光在 CSS 的 ::after，光暈是 .fm-gl */
const FMA={im:{},n:null};
function fmaImg(u){ return FMA.im[u]||(FMA.im[u]=new Promise(res=>{ const go=cr=>{ const i=new Image(); if(cr) i.crossOrigin="anonymous"; i.onload=()=>res(i); i.onerror=()=>cr?go(0):(delete FMA.im[u],res(null)); i.src=u; }; go(/^https?:/.test(u)?1:0); })); }
function fmaNoise(){ if(FMA.n) return FMA.n; const c=document.createElement("canvas"), n=c.width=c.height=96, x=c.getContext("2d"), d=x.createImageData(n,n); for(let i=0;i<d.data.length;i+=4){ const v=Math.random()*255|0; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=13; } x.putImageData(d,0,0); return FMA.n=c; }
function fmaCover(x,im,W,H,pos){ const iw=im.naturalWidth, ih=im.naturalHeight, k=Math.max(W/iw,H/ih), p=String(pos||"50% 30%").split(" ").map(v=>parseFloat(v)/100), w=iw*k, h=ih*k; x.drawImage(im,(W-w)*(isNaN(p[0])?.5:p[0]),(H-h)*(isNaN(p[1])?.3:p[1]),w,h); }
/* 字塞得下的最大字級 */
function fmaFit(x,t,f,max,size){ let z=size; for(;z>5;z-=1){ x.font=f.replace("$",z.toFixed(0)); if(x.measureText(t).width<=max) break; } return z; }
async function fmAdDraw(el,it,day){ const S=2, W=Math.round(el.dataset.w*S), H=Math.round(el.dataset.h*S), src=it.mm?await mediaSrc(it.mm).catch(()=>""):(it.img||it.bg||""), im=src?await fmaImg(src):null, lg=it.ev==="hc"?await fmaImg("co/haechu-logo.png"):null;
  const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d"), ph=!!(it.mm||it.img)&&!!im, SF='$px "Playfair Display",Georgia,serif', FF='800 $px -apple-system,"Helvetica Neue",Arial,"PingFang TC","Noto Sans CJK TC",sans-serif';
  const ln=it.ev==="ln", G=x.createRadialGradient(W*.5,H*.35,0,W*.5,H*.5,W*.75); (ln?["#E23A32","#7A0C14"]:it.ev==="xm"?["#1F6B3A","#0C2B1B"]:["#6A4BD8","#1B1038"]).forEach((k,i)=>G.addColorStop(i,k)); x.fillStyle=G; x.fillRect(0,0,W,H);
  if(im) fmaCover(x,im,W,H,ph?fcxPos(it.mm,it.mm?"":it.img):"50% 45%");
  if(ln||it.ev==="xm"){ x.globalCompositeOperation="lighter"; for(let i=0;i<26;i++){ const a=(i*137.5)%360/360*W, b=((i*61.8)%100)/100*H, q=(2+i%5*1.6)*W/170, g=x.createRadialGradient(a,b,0,a,b,q); g.addColorStop(0,"rgba(255,196,92,.5)"); g.addColorStop(1,"rgba(255,180,60,0)"); x.fillStyle=g; x.fillRect(a-q,b-q,q*2,q*2); } x.globalCompositeOperation="source-over"; }
  x.textAlign="center"; x.textBaseline="alphabetic"; x.fillStyle="#fff"; x.shadowColor="rgba(20,8,40,.55)"; x.shadowBlur=H*.05;
  if(ph){ const t=String(it.t||""), s2=String(it.s||""); if(t||s2){ const g=x.createLinearGradient(0,H*.5,0,H); g.addColorStop(0,"rgba(10,6,20,0)"); g.addColorStop(1,"rgba(10,6,20,.62)"); x.fillStyle=g; x.fillRect(0,H*.5,W,H*.5); x.fillStyle="#fff"; x.textAlign="left";
      const z2=s2?fmaFit(x,s2,FF.replace("800","600"),W*.88,H*.095):0; if(s2){ x.globalAlpha=.88; x.fillText(s2,W*.06,H*.92); x.globalAlpha=1; } fmaFit(x,t,FF,W*.88,H*.2); x.fillText(t,W*.06,H*.92-(s2?z2*1.35:0)); } }
  else if(lg){ const w=Math.min(W*.6,H*1.05), h=w*lg.naturalHeight/lg.naturalWidth; x.fillStyle="rgba(30,10,60,.16)"; x.fillRect(0,0,W,H); x.drawImage(lg,(W-w)/2,(H-h)/2,w,h); }
  else { const t=String(it.t||""), L=ln?["HAPPY","NEW YEAR"]:it.ev==="xm"?["MERRY","CHRISTMAS"]:[t], s2=ln||it.ev==="xm"?"":String(it.s||""); try{ await document.fonts.load('700 20px "Playfair Display"'); }catch(e){}
    x.fillStyle="rgba(12,6,24,.28)"; x.fillRect(0,0,W,H); const g=x.createLinearGradient(0,H*.25,0,H*.75); g.addColorStop(0,"#FFF6DA"); g.addColorStop(1,"#F2C66A"); x.fillStyle=g; let z=H*(L.length>1?.3:.32); L.forEach(q=>{ z=Math.min(z,fmaFit(x,q,"700 "+SF,W*.84,z)); }); x.font="700 "+SF.replace("$",z.toFixed(0)); const n=L.length+(s2?.8:0), y0=H/2-n*z*1.05/2+z*.86; L.forEach((q,i)=>x.fillText(q,W/2,y0+i*z*1.05)); if(s2){ x.font="600 "+SF.replace("$",(z*.62).toFixed(0)); x.fillText(s2,W/2,y0+L.length*z*.95); } }
  x.shadowBlur=0; x.shadowColor="transparent";
  if(day){ x.fillStyle="rgba(150,172,198,.13)"; x.fillRect(0,0,W,H); }   /* 大白天的 LED：黑色不會是純黑 */
  else { const q=document.createElement("canvas"); q.width=Math.max(4,W/12|0); q.height=Math.max(4,H/12|0); q.getContext("2d").drawImage(c,0,0,q.width,q.height); x.globalCompositeOperation="soft-light"; x.globalAlpha=.55; x.drawImage(c,0,0); x.globalCompositeOperation="screen"; x.globalAlpha=.5; x.imageSmoothingEnabled=true; x.drawImage(q,0,0,W,H); x.globalAlpha=1; x.globalCompositeOperation="source-over"; }   /* 晚上：對比拉高，亮的地方暈開 */
  x.fillStyle=x.createPattern(fmaNoise(),"repeat"); x.fillRect(0,0,W,H);
  let col=ln?"255,120,90":it.ev==="aw"?"255,214,150":"205,185,255"; try{ const q=document.createElement("canvas"); q.width=q.height=1; const y=q.getContext("2d"); y.drawImage(c,0,0,1,1); const d=y.getImageData(0,0,1,1).data, m=Math.max(d[0],d[1],d[2],1), k=235/m; col=[0,1,2].map(i=>Math.min(255,d[i]*k|0)).join(","); }catch(e){}
  return {c,col}; }
/* 把看板畫上去；換下一則時新的疊在舊的上面淡入，螢幕不會先黑掉 */
async function fmAdPut(el,it,kk){ if(el.dataset.p===kk) return; el.dataset.p=kk; try{ const day=!!el.closest(".lt"), r=await fmAdDraw(el,it,day); if(el.dataset.p!==kk) return; const old=[...el.querySelectorAll("canvas")]; if(!old.length) r.c.className="on"; el.appendChild(r.c); const gl=el.previousElementSibling; if(gl&&gl.className==="fm-gl") gl.style.setProperty("--g",r.col);
    if(old.length){ r.c.getBoundingClientRect(); r.c.className="on"; setTimeout(()=>old.forEach(o=>o.remove()),900); } }catch(e){ if(el.dataset.p===kk) delete el.dataset.p; } }
function fmAdsPaint(){ try{ const A=document.querySelectorAll(".fm-ads .fm-ad"); if(!A.length) return; const IT0=fmAdItems(), AD=IT0.filter(x=>x.ad).sort((a,b)=>b.ts-a.ts).slice(0,10), OT=IT0.filter(x=>!x.ad), k0=Math.floor(Date.now()/6000), on=AD.length&&(k0%3<2||!OT.length), IT=AD.length?(on?AD:OT):IT0, k=AD.length?(on?Math.floor(k0/3)*2+k0%3:Math.floor(k0/3)):k0, dk=document.documentElement.getAttribute("data-theme")==="dark";
  A.forEach(el=>{ if(!!el.closest(".dk")!==dk) return; const ix=(k+(+el.dataset.i))%IT.length, it=IT[ix]; fmAdPut(el,it,[it.mm||it.img||it.bg||"",it.t,it.s||"",dk?1:0].join("|")); }); }catch(e){} }
function fmAdsFit(){ document.querySelectorAll(".fm-in").forEach(fi=>{ const W=fi.offsetWidth, H=fi.offsetHeight; if(!W||!H) return; fi.querySelectorAll(".fm-ads").forEach(l=>{ l.style.transform=`scale(${W/FMAP_W},${H/FMAP_H})`; }); }); }
window.addEventListener("resize",()=>setTimeout(fmAdsFit,60));
/* f＝要不要留這塊螢幕（列表的縮圖只放看得到的那幾塊）、st＝縮圖用的定位 */
const fmAdLay=(key,cls,f,st)=>`<div class="fm-ads ${cls}"${st?` style="${st}"`:""} aria-hidden="true">${(FMAP_ADS[key]||[]).map((q,i)=>{ if(f&&!f(q)) return ""; const T=fmQuadM(q), b=`width:${T.w}px;height:${T.h}px;transform:${T.m};-webkit-transform:${T.m}`; return `<div class="fm-gl" style="${b}"><i></i></div><div class="fm-ad" data-i="${i}" data-w="${T.w}" data-h="${T.h}" style="${b}"></div>`; }).join("")}</div>`;
function fmAdsHtml(){ try{ const base=fmArt(); setTimeout(fmAdsFit,0); setTimeout(fmAdsFit,400); setTimeout(fmAdsPaint,0); setTimeout(fmAdsPaint,400); return fmAdLay(base,"dk")+fmAdLay(base+"-day","lt"); }catch(e){ return ""; } }
/* 列表縮圖：同一張地圖切出來的 → 看板也要亮著 */
function fmAdsThumb(t){ try{ const z=t[2]/FMAP_W, base=fmArt(), hw=130/z, hh=60/z, f=q=>{ const x=(q[0][0]+q[2][0])/2, y=(q[0][1]+q[2][1])/2; return Math.abs(x-t[0])<hw&&Math.abs(y-t[1])<hh; }, st=`left:50%;top:50%;transform:translate(${(-t[0]*z).toFixed(1)}px,${(-t[1]*z).toFixed(1)}px) scale(${z.toFixed(4)})`; return fmAdLay(base,"dk",f,st)+fmAdLay(base+"-day","lt",f,st); }catch(e){ return ""; } }
setInterval(()=>{ if(!document.hidden) fmAdsPaint(); },1500);

/* 12/29 點 HOTEL 裡的 AFTER PARTY：手指一按就先載開場圖（以前是進綜藝頁時載） */
document.addEventListener("pointerdown",e=>{ try{ if(e.target.closest&&e.target.closest('[data-v="show&s=ww"]')) wwOpPre(); }catch(_){} },{passive:true});

/* =========================================================
   12/29 鏡頭：點地點 → 地圖朝那棟樓推近（好幾個功能的先推近一點、跳小清單），選好再整個推進去換頁；返回時從那棟樓拉遠回來
   ・只動 .fm-map 的 transform（GPU），不重畫、不改捲動位置；手機開「減少動態效果」就不做
   ========================================================= */
const FMC={T:560}; const fmCalm=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
/* 某個地點推近要的 transform：k＝1 清單、2 進去 */
function fmCamT(n,k){ const m=document.querySelector(".fm-map"), fi=m&&m.querySelector(".fm-in"), t=FM_TH[n]; if(!fi||!t) return ""; const W=m.clientWidth, H=m.clientHeight, iw=fi.offsetWidth, ih=fi.offsetHeight, x=t[0]/FMAP_W*iw-m.scrollLeft, y=t[1]/FMAP_H*ih, b=t[2]*(W/181)/iw;   /* b＝這棟樓剛好填滿畫面寬要放大幾倍 */
  const z=k===1?Math.max(1.3,Math.min(1.6,b*1.1)):Math.max(1.9,Math.min(3.1,b*1.75)), cx=W/2, cy=k===1?H*.36:H*.46, cl=(v,a,c)=>Math.max(a,Math.min(c,v)), tx=cl(cx-x*z,W-W*z,0), ty=cl(cy-y*z,H-H*z,0);   /* 不能推到露出地圖外面 */
  return `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z.toFixed(3)})`; }
function fmCamSet(v,ms){ const m=document.querySelector(".fm-map"), fm=m&&m.closest(".fm"); if(!m) return; const tr=ms?`transform ${ms}ms cubic-bezier(.45,.05,.15,1)`:"none"; m.style.webkitTransition=tr.replace("transform","-webkit-transform"); m.style.transition=tr; m.style.webkitTransform=m.style.transform=v||"none"; clearTimeout(FMC.z); fm.classList.toggle("fmz0",!!v&&!ms); if(v||!ms) fm.classList.toggle("fmz",!!v); else FMC.z=setTimeout(()=>{ if(!m.style.transform||m.style.transform==="none") fm.classList.remove("fmz"); },ms-140);   /* 拉遠快結束才放名牌出來，不然會跟著地圖變超大 */ }
function fmCam(){ if(fmCalm()) return; const p=ui.fmOpen!=null&&document.querySelectorAll(".fm .fm-pin")[ui.fmOpen]; fmCamSet(p?fmCamT(p.dataset.n,1):"",FMC.T); }
/* 換頁之後從子頁回來：先停在推近的樣子，再拉遠 */
/* 剛換頁的瞬間整頁縮放還沒套上，量到的高度會偏小（返回後底下露一截）→ 換頁結束後高度差太多就重量，捲到的位置照比例留著 */
function fmRefit(last){ const fm=document.querySelector("main.fm:not(.fml)"), fi=fm&&fm.querySelector(".fm-in"), m=fm&&fm.querySelector(".fm-map"), h=fm&&fm.clientHeight; if(h&&last===1){ FMC.h=h; FMC.vw=innerWidth+"x"+innerHeight; FMC.b=fm.classList.contains("fm-full"); } if(!fi||!m||!h||Math.abs(h-fi.offsetHeight)<h*.03) return; const k=h/fi.offsetHeight, x=m.scrollLeft; fm.dataset.h=h; fi.style.height=h+"px"; fi.style.width=Math.round(h*FMAP_W/FMAP_H)+"px"; m.scrollLeft=x*k; fmAdsFit(); }
function fmCamBack(){ [30,140,320,700].forEach(t=>setTimeout(fmRefit,t)); setTimeout(()=>fmRefit(1),1300); fmCamBack2(); }
function fmCamBack2(){ try{ const o=ui.fmCamGo; ui.fmCamGo=null; if(!o||fmCalm()||Date.now()-o.t>36e5) return; const v=fmCamT(o.n,2); if(!v) return; fmCamSet(v,0); const m=document.querySelector(".fm-map"); m.getBoundingClientRect(); requestAnimationFrame(()=>requestAnimationFrame(()=>fmCamSet("",FMC.T+160))); }catch(e){} }
window.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('.fm:not(.fml) .fm-pin[data-a="coreGo"],.fm:not(.fml) .fm-pin[data-a="focGo"],.fm-pop [data-a="coreGo"],.fm-pop [data-a="focGo"],.fm:not(.fml) .fm-pin[data-a="b2Go"],.fm-pop [data-a="b2Go"]'); if(!t||t._fz){ if(t) t._fz=0; return; } if(ui.fmZ){ e.stopImmediatePropagation(); e.preventDefault(); return; } if(fmCalm()) return;
  const pin=t.closest(".fm-pin")||document.querySelectorAll(".fm .fm-pin")[ui.fmOpen], n=pin&&pin.dataset.n, v=n&&fmCamT(n,2); if(!v) return; e.stopImmediatePropagation(); e.preventDefault(); ui.fmZ=1; const fm=document.querySelector("main.fm"); fm.classList.add("fmz-go"); fmCamSet(v,FMC.T);
  const go=()=>{ ui.fmZ=0; ui.fmCamGo={n,t:Date.now()}; const c=FM_TH[n]; try{ sessionStorage.setItem("fmFrom","1"); sessionStorage.setItem("fmPin",(c[0]/FMAP_W*100).toFixed(2)+"%,"+(c[1]/FMAP_H*100).toFixed(2)+"%"); }catch(x){}
    const b=t.isConnected?t:[...document.querySelectorAll(".fm [data-a='"+t.dataset.a+"']")].find(x=>x.dataset.v===t.dataset.v); if(!b){ fmCamSet("",300); fm.classList.remove("fmz-go"); return; } b._fz=1; b.click(); };
  setTimeout(go,FMC.T-110); },true);
