/* HAECHU｜外觀深淺色、外流、CORE */
/* =========================================================
   外觀：淺色／深色／跟隨系統
   ・深色樣式由程式自動從現有的樣式產生（以後新加的畫面也會自動有深色版）
   ========================================================= */
const themeMode=()=>S.get(K.theme,"system");
const themeDark=()=>{ const m=themeMode(); return m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches); };
function applyTheme(){ /* 12/10 開頭先塗在 html 上的底色（防閃白）樣式載入後拿掉，讓 body 的背景鋪滿到最底下（含導航下面那塊），不然 iPhone 底部會多一條灰色 */ try{ document.documentElement.style.background=""; }catch(e){} setTimeout(()=>{ if(document.documentElement.getAttribute("data-theme")==="dark"&&window.__darkRun) window.__darkRun(); },0); let fz=null; try{ fz=session()?thForce():null; }catch(e){} const dk=fz==null?themeDark():fz; document.documentElement.setAttribute("data-theme",dk?"dark":"light"); let mt=document.querySelector('meta[name="theme-color"]'); if(!mt){ mt=document.createElement("meta"); mt.name="theme-color"; document.head.appendChild(mt); } mt.content=dk?"#121116":"#FAF9FC"; document.documentElement.style.colorScheme=dk?"dark":"light"; let cs=document.querySelector('meta[name="color-scheme"]'); if(!cs){ cs=document.createElement("meta"); cs.name="color-scheme"; document.head.appendChild(cs); } cs.content=dk?"dark":"light";  try{ thApplyCSS(); }catch(e){} }
/* 12/8 開 App 變慢：深色樣式每次開都要從頭算（iPhone 7 要半秒多）→ 算好存起來，同一版下次直接用；淺色模式就等 App 開好、閒下來再算 */
(function darkBoot(){ const key="hcDark2|"+[...document.querySelectorAll("link[data-app]")].map(x=>x.getAttribute("href")).join(",")+"|"+[...document.querySelectorAll("style")].filter(x=>x.id!=="darkCSS").reduce((n,x)=>n+x.textContent.length,0);
  const put=t=>{ if(document.getElementById("darkCSS")) return; const st=document.createElement("style"); st.id="darkCSS"; st.textContent=t; document.head.appendChild(st); };
  try{ const c=localStorage.getItem("hcDarkCSS"); if(c&&c.indexOf(key+"\n")===0){ put(c.slice(key.length+1)); return; } }catch(e){}
  const run=()=>{ if(document.getElementById("darkCSS")) return; const t=buildDarkCSS(); put(t); try{ localStorage.setItem("hcDarkCSS",key+"\n"+t); }catch(e){ try{ localStorage.removeItem("hcDarkCSS"); }catch(_){} } };
  if(document.documentElement.getAttribute("data-theme")==="dark") run(); else setTimeout(run,2500);
  window.__darkRun=run; })();
function buildDarkCSS(){
  // 發布後外面會多包一層（前面多一個小的 <style>），所以要把頁面裡所有的 <style> 都轉，不能只看第一個
  const sheets=[...document.styleSheets].filter(x=>x.ownerNode&&(x.ownerNode.tagName==="STYLE"||x.ownerNode.tagName==="LINK"&&x.ownerNode.dataset.app!=null)&&x.ownerNode.id!=="darkCSS"); if(!sheets.length) return "";
  const base=[27,26,33], P=["background-color","background-image","color","border-top-color","border-right-color","border-bottom-color","border-left-color","box-shadow","outline-color","fill","stroke"];
  const lum=(r,g,b)=>(0.2126*r+0.7152*g+0.0722*b)/255;
  // iPhone（Safari）讀樣式時會保留原本寫的 #色碼，不像 Chrome 會轉成 rgb()，所以先統一轉成 rgb() 再處理
  const hex2rgb=v=>v.replace(/#([0-9a-f]{3,8})\b/gi,(m,h)=>{ if(h.length===3||h.length===4) h=h.split("").map(c=>c+c).join(""); if(h.length!==6&&h.length!==8) return m; const n=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)), a=h.length===8?parseInt(h.slice(6,8),16)/255:1; return a<1?`rgba(${n.join(",")},${+a.toFixed(3)})`:`rgb(${n.join(",")})`; })
     .replace(/(^|[\s,(])(white)(?=$|[\s,)])/gi,"$1rgb(255,255,255)");
  const fix=(prop,v,sel)=>hex2rgb(v).replace(/rgba?\(([^)]+)\)/g,(m0,inner)=>{ const p=inner.split(/[\s,\/]+/).filter(Boolean).map(Number); let [r,g,b]=p, a=p.length>3?p[3]:1; if([r,g,b].some(isNaN)) return m0; const L=lum(r,g,b);
    const out=(R,G,B,A)=>A<1?`rgba(${Math.round(R)},${Math.round(G)},${Math.round(B)},${+A.toFixed(3)})`:`rgb(${Math.round(R)},${Math.round(G)},${Math.round(B)})`;
    if(prop==="color"||prop==="fill"||prop==="stroke"){ if(/fs-note|fs-mynote|t-tr-y/.test(sel)) return m0; if(L<.42) return out(r+(255-r)*.82,g+(255-g)*.82,b+(255-b)*.82,a); return m0; }
    if(prop.startsWith("background")){ if(r>248&&g>235&&b<215) return m0;   // 便利貼的黃色保留
      if(L>.82){ if(r>=250&&g>=250&&b>=250&&a<.3) return out(255,255,255,a*.35); const k=.1; return out(base[0]+(r-base[0])*k,base[1]+(g-base[1])*k,base[2]+(b-base[2])*k,a); } return m0; }
    if(prop.startsWith("border")||prop==="outline-color"){ if(L>.82) return out(255,255,255,Math.min(.18,a*.25)); return m0; }
    if(prop==="box-shadow"){ if(L>.82) return out(255,255,255,a*.12); return m0; }
    return m0; });
  const pre=sel=>sel.split(",").map(x=>{ x=x.trim(); if(/^html\[data-theme/.test(x)) return null; if(x===":root"||x==="html") return 'html[data-theme="dark"]'; if(/^html\b/.test(x)) return x.replace(/^html/,'html[data-theme="dark"]'); return 'html[data-theme="dark"] '+x; }).filter(Boolean).join(",");
  const out=[]; const walk=rules=>{ for(const r of rules){ if(r.type===1){ if(/data-theme|\.bzs|\.tkt|\.dk-keep|\.sv\d|\.svf-|\.svfc|\.fm\b|\.la-|\.ny|\.xm|\.xm-|\.trm|\.trp-map|\.svair|\.svtv|\.svsh|\.bnd|\.bcs|\.bcx|\.cf2-|\.cfm|\.cfd-|\.prh|\.bme|\.bs-hd|\.sbx|\.sbc|\.pox|\.poc|\.vo-|\.da-|\.ra-|\.sva-hero|\.sv-adm|\.sv7-|\.dbt|\.ea-|\.page\.ea|\.ww-|\.ww\b|\.ww[a-z]|\.maf2|\.sh2|\.rm2|\.vsh|\.fxe|\.eag|\.tg-sw|\.sva-go|\.sva-pill|\.sva-st|\.km-sw|\.rw-hi|\.pk-|\.pkn|\.rw-hb|\.rw-mx|\.rw-multi|\.rw-mc|\.rg-cb|\.rg-go|\.rg-sg|\.km-tg|\.km-sub|#hcSplash|#hcSc|\.wlc\b|\.fc-|\.svx-fc/.test(r.selectorText)) continue; /* 11/23 選秀一律淺色（白底），深色模式不轉 */ /* 實體的東西（TIE 券）深色模式也維持原本的白票 */ const d=[]; for(const p of P){ const v=r.style.getPropertyValue(p); if(!v||/var\(/.test(v)) continue; const nv=fix(p,v,r.selectorText); if(nv!==v) d.push(`${p}:${nv}${r.style.getPropertyPriority(p)?" !important":""}`); }
      if(d.length){ const sel=pre(r.selectorText); if(sel) out.push(`${sel}{${d.join(";")}}`); } } else if(r.type===4&&r.cssRules&&!/print/.test(r.conditionText||"")){ const before=out.length; walk(r.cssRules); if(out.length>before){ const inner=out.splice(before); out.push(`@media ${r.conditionText}{${inner.join("")}}`); } } } };
  sheets.forEach(sh=>{ try{ walk(sh.cssRules); }catch(e){} });
  return out.join("\n"); }
applyTheme(); try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{ if(themeMode()==="system") applyTheme(); }); }catch(e){}

const themeLabel=()=>({light:"淺色",dark:"深色",system:"跟隨系統"})[themeMode()];
/* =========================================================
   TIE 內容外流：管理員在 LINE 或別處看到外流的截圖，輸入那個人的帳號或暱稱，記一次外流
   ・管理員記一次外流，系統照「第幾次 → 停用幾天」自動停用帳號（規則可以改）
   ========================================================= */
   // 0＝永久停用
function suspendOf(email){ const x=S.get(K.suspends,{})[String(email||"").toLowerCase()]; if(!x) return null; if(x.perm) return x; return x.until>Date.now()?x:null; }
function suspendText(x){ return x.perm?"永久停用":`停用到 ${fsWhen(x.until)}`; }


/* ---------- 藝人：FOC ---------- */
/* 藝人 FOC：上面是這週的狀況，下面分成「現場／舞台／社群」三區，每一格點進去是自己的頁面（跟粉絲的 CORE 一樣） */
const FOC_PAGES={cb:"回歸行程",survival:"選秀",awards:"年末大賞",cafe:"生日咖啡廳",show:"綜藝",biz:"代言・雜誌",tour:"世巡",truck:"應援餐車",news:"新聞",concert:"演唱會",sign:"簽售",honor:"打歌戰況",stick:"官方應援棒",wiki:"SKpedia"};
function focHead(t,info){ return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title${/[\u3400-\u9FFF\uAC00-\uD7AF]/.test(t)?" cjk":""}">${t}</div>${info?`<button class="icon-btn" data-a="pgInfo" data-v="${info}" aria-label="玩法說明"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.5M12 8h.01"/></svg></button>`:`<span class="sh-sp"></span>`}</div></header>`; }
function viewArtistFoc(mid,p){
  const sc=getSched(), ls=lightsea(), gid=artGid(mid), mine=ls&&ls.gid===gid, nc=nextConcert(gid), g=groupOf(gid);
  const wk=curWeek(), wt=weekType(wk), ws=getMShow().wins[wk]||{}, wonShows=SHOWS.filter(x=>{ const sg=songOf(ws[x.id]); return sg&&sg.gid===gid; }), mcs=mcShows(mid);
  const sts=[...getMShow().songs,...(getMShow().ended||[])].filter(x=>x.gid===gid).map(x=>songStats(x.id)), wins=sts.reduce((n,x)=>n+x.wins.length,0), hasAK=sts.some(x=>x.aks.length), hasPAK=sts.some(x=>x.pak), hasFive=sts.some(x=>x.five), hasCrown=sts.some(x=>x.crowns.length);
  const now=new Date(), left=(7-now.getDay())%7, yearPts=groupMusicPts(gid,{year:String(now.getFullYear())})+tourPts(gid,{year:String(now.getFullYear())});
  if(p==="concert"&&!mine&&ccRunOf(gid)){ const c=ccRunOf(gid), dn=getConcerts().some(x=>x.gid===gid&&(x.ended||x.endTs<=Date.now())); return focHead("演唱會")+`<main class="page foc foc-conc xv cc2">${cbTag(gid,c.startTs,true)}${ccRunArt(mid,c)}${xvSh("歌曲和應援")}${ccSongsHtml(gid)}${dn?laArtConcert(gid):""}</main>`; }
  if(p==="concert"){ const mon=new Date(), ym=`${mon.getFullYear()}-${mon.getMonth()}`, done=getConcerts().filter(c=>c.gid===gid&&(c.ended||c.endTs<=Date.now())), monN=done.filter(c=>{ const d=new Date(c.startTs); return `${d.getFullYear()}-${d.getMonth()}`===ym&&!c.tour; }).length;
    const hero=mine?xvHero({tone:"k",tag:"● 進行中",small:"演唱會現場",title:esc(ls.title),meta:`到 ${fsWhen(ls.endTs).split(" ")[1]} 結束`,btns:[["🎤 進入演唱會現場",`data-a="stOn" class="st-enter"`]]})
      :nc?xvHero({tone:"k",tag:nc.tour?"世巡":"下一場",small:"下一場演唱會",title:esc(nc.title),meta:`${evWhen(nc.startTs)} 開始${monN?"":`・這個月第 1 場（+3,000）`}`,cd:xvCd(nc.startTs),btns:canCtl(nc,mid)?[["現在開始演唱會",`data-a="ccNow" data-id="${nc.id}" class="cc-ctl"`]]:[]})
      :xvHero({tone:"k",small:"LIVE SYNC",title:"開一場演唱會",meta:`這次的場館：${CC_VN[ccSizeNow(gid)][0]}${monN?"":"・這個月第 1 場 +3,000"}`});
    return focHead("演唱會")+`<main class="page foc foc-conc xv cc2">${cbTag(gid,(nc||{}).startTs||Date.now(),true)||cbTag(gid,Date.now(),true)}${hero}
      ${mine?"":nc?canCtl(nc,mid)?xvSh("這場的歌單")+acOpenCard(mid,nc):"":xvSh("開一場")+acOpenCard(mid)}
      ${xvSh("歌曲和應援")}${ccSongsHtml(gid)}
      ${!mine&&demoOn()?`<button class="foc-demo" data-a="lsDemo">先看看燈控台長怎樣 ›</button>`:""}
      <p class="xv-note">演唱會積分一個月算一場（世巡的站另外算），再開不會多加分</p>${done.length?laArtConcert(gid):""}</main>`; }
  if(p==="truck") return focHead("應援餐車")+viewTruckArtist(mid);
  if(p==="cb") return viewComeback(mid);
  if(p==="biz") return focHead("代言・雜誌")+viewBizArtist(mid,route().id);
  if(p==="cafe") return viewCafe(route().id||mid);
  if(p==="wiki") return focHead("SKpedia")+viewWiki(route().id||("m:"+mid));
  if(p==="awards") return viewAwards(focHead);
  if(p==="survival") return viewSurvival(route().id);
  if(p==="show"&&!route().id) return viewShowArtist(mid,route().id);   /* 綜藝首頁、節目頁都自己有標題 */   /* 12/25 綜藝首頁自己有標題（VARIETY） */
  if(p==="show") return (route().id&&(vsGet(route().id)&&(vsGet(route().id).ea||vsGet(route().id).maf||(vsGet(route().id).rd&&vsGet(route().id).rd.w!=null)||vsGet(route().id).rm2))?"":focHead(route().id?vsTitle(route().id):vsRS()?VSHOW[vsRS()].name:"綜藝"))+viewShowArtist(mid,route().id);
  if(p==="tour"){ setTimeout(trmScroll,0); return focHead("世巡")+viewTourArtist(mid); }
  if(p==="news"){ const nid=route().id; return focHead("新聞")+(nid?newsDetailHtml(nid):newsListHtml("#/artist?tab=foc&p=news",[gid],g.solo?"我的":"我們團")); }
  if(p==="sign") return viewFsArtist(mid);
  if(p==="stick"&&grpCanEdit(gid)){ if(ui.lsGid!==gid){ ui.lsGid=gid; ui.lsDraft=null; } return focHead("官方應援棒")+`<main class="page foc lsx-pg">${lsAdminHtml()}</main>`; }   /* 12/27 修：負責的人（隊長）真的可以上傳；以前這頁只能看 */
  if(p==="stick") return focHead("官方應援棒")+`<main class="page foc"><section class="card foc-c foc-ls lsx"><div class="ls-stage"><span class="ls-tag">${getSticks()[gid]?"使用中":"預設款"}，由 ${esc((k=>k&&MEMBERS[k]?artName(k,"feed"):"隊長")(grpKeeper(gid)))} 負責</span><div class="ls-box" data-ls="${gid}" data-o="ctl,big"></div></div><p class="lsx-p">${getSticks()[gid]?"粉絲在 SHOP 和演唱會看到的就是這支。想改可以跟負責的人說。":"還沒放設計圖，SHOP 先不賣。可以一起準備這樣的圖，交給負責的人上傳："}</p>${getSticks()[gid]?"":`<div class="lsx-slot no">${stkEg()}</div>`}${getSticks()[gid]?sbCardsHtml(gid,mid):""}</section></main>`;
  if(p==="honor") return focHead("打歌戰況")+artPromoPage(mid);
  if(p==="honorOld") return focHead("榮譽與職務")+`<main class="page foc"><section class="card foc-c">
      ${mcs.length?`<div class="foc-row"><div><b>MC：${esc(mcs.map(x=>x.name).join("・"))}</b><small>本月主持 ${mcs.length} 個節目</small></div><span class="foc-pill">每週 +${fmt(mcWeekly(mcs.length))} 積分</span></div>`:`<div class="foc-row"><div><b>MC 任務</b><small>這個月沒有排到 MC</small></div><span class="foc-pill soft">—</span></div>`}
      <div class="foc-row"><b>今年打歌積分</b><span class="foc-pill soft">${fmt(yearPts)}</span></div>
      <div class="foc-ms2">${[["🏆","一位",wins?`× ${wins}`:"還沒拿到",!!wins],["🖐️","5台冠軍",hasFive?"達成":"未達成",hasFive],["👑","AK",hasAK?"達成":"未達成",hasAK],["💎","PAK",hasPAK?"達成":"未達成",hasPAK],...(hasCrown?[["✨","三冠王","達成",true]]:[])].map(([ic,l,s,on])=>`<span class="${on?"on":""}"><i>${ic}</i><b>${l}</b><small>${s}</small></span>`).join("")}</div></section></main>`;
  const fsOn=fsAll().filter(e=>e.group===gid&&e.id!=="fsshow"&&e.status!=="done"), fsLive=fsOn.find(e=>e.status==="live");
  return focMapHtml(mid,{gid,g,mine,nc,fsLive,fsOn,wins,hasFive,hasAK,hasPAK});   /* 12/7 首爾地圖；12/29 列表也在 fmShell 裡 */
}
