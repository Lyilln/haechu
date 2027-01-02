/* HAECHU｜世巡：真的飛出去（1/2 她定的）
   ・t.v===2：新申請的世巡。每一站開三天（跟 09d 的演唱會同一套，c.run=1、c.tour、c.stop），站跟站中間空一天
   ・首播當天中午 12 點開放登機（藝人早一天）。只有自己登機的人地圖才變；機票免費，看演唱會照座位買
   ・去：首爾地圖的機場 → 機窗過場 → 雲裡換地圖 → 落地。回：自己按「回首爾」；這一站結束的話，下次打開地圖才播回程
   ・當地 4 個地方：場館、機場、藝人去過的景點、周邊攤（城市吊飾，掛在手燈上）
   ・首爾站不用飛。舊的世巡（沒有 v）照舊：2 小時現場、買票 */
const TR_HOME="首爾", trV=t=>!!t&&t.v===2, trHome=st=>st.city===TR_HOME;
/* 城市圖：之後每個城市加一行。k＝檔名 co/map/c-<k>(-day).webp；w,h 原圖大小；pin：v 場館、a 機場、s 景點、m 周邊攤（原圖像素）；ads：白天／晚上的螢幕四個角 */
const TR_ART={東京:{k:"tokyo",w:2265,h:1140,pin:{v:[1772,443],a:[536,347],s:[874,180],m:[1712,769]},ads:[[1985.1,643.9],[2133.5,654.2],[2133.5,733.9],[1985.1,721.7]]}};
Object.values(TR_ART).forEach(a=>{ if(a.ads) ["","-day"].forEach(d=>{ FMAP_ADS["c-"+a.k+d]=Array.isArray(a.ads[0][0])?a.ads:[a.ads]; }); });
const trAds=a=>{ if(!a.ads) return ""; [0,400].forEach(t=>{ setTimeout(fmAdsFit,t); setTimeout(fmAdsPaint,t); }); return fmAdLay("c-"+a.k,"dk")+fmAdLay("c-"+a.k+"-day","lt"); };
const TR_SPOT={釜山:"海雲台",東京:"東京鐵塔",大阪:"大阪城",名古屋:"名古屋城",福岡:"福岡塔",台北:"台北 101",高雄:"龍虎塔",香港:"維多利亞港",澳門:"大三巴牌坊",曼谷:"鄭王廟",新加坡:"濱海灣",吉隆坡:"雙子星塔",馬尼拉:"王城區",雅加達:"民族紀念塔",胡志明市:"中央郵局",雪梨:"雪梨歌劇院",墨爾本:"弗林德斯街車站",奧克蘭:"天空塔",洛杉磯:"聖塔莫尼卡碼頭",舊金山:"金門大橋",西雅圖:"太空針塔",拉斯維加斯:"拉斯維加斯大道",達拉斯:"重逢塔",芝加哥:"雲門",紐約:"時代廣場",亞特蘭大:"奧林匹克公園",多倫多:"多倫多塔",溫哥華:"獅門大橋",墨西哥城:"美術宮",聖保羅:"保利斯塔大道",布宜諾斯艾利斯:"方尖碑",聖地牙哥:"聖母山",倫敦:"大笨鐘",巴黎:"艾菲爾鐵塔",柏林:"布蘭登堡門",阿姆斯特丹:"運河",馬德里:"太陽門廣場",米蘭:"米蘭大教堂",杜拜:"哈里發塔"};
const trArtU=(city,day)=>{ const a=TR_ART[city]; return a?`co/map/c-${a.k}${day?"-day":""}.webp?v=${a.r||1}`:""; };
const trDay=()=>document.documentElement.getAttribute("data-theme")!=="dark";

/* ---------- 時間 ---------- */
const trOpenAt=(st,art)=>ccDayAt(st.startTs,art?-1:0,12);
const trEndAt=st=>{ const c=stopCC(st); return c?c.ended?Math.min(c.endTs,Date.now()):c.endTs:0; };
const trArtRole=()=>(session()||{}).role==="artist";
/* 現在能不能飛去這一站 */
function trFlyOk(t,st,art=trArtRole()){ if(!trV(t)||t.status!=="approved"||trHome(st)||stopState(st)==="off") return false; const n=Date.now(), own=art&&(MEMBERS[(session()||{}).member||uniMe()]||{}).group===t.gid; return n>=trOpenAt(st,own)&&n<trEndAt(st); }
const trYMDi=ts=>dtLocal(ts).slice(0,10);
const trNextD=d=>{ const L=d.stops.map(x=>x.startTs).sort((a,b)=>a-b), last=L[L.length-1]; return trYMDi(last?ccDayAt(last,4,20):ccDayAt(Date.now(),5,20)); };
function trAddStop(d){ if(d.stops.length>=TOUR_MAX_STOPS) return `一次世巡最多 ${TOUR_MAX_STOPS} 站`; const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d.when||""); if(!m) return "先選首播日"; const ts=+new Date(+m[1],m[2]-1,+m[3],20); if(ts<ccDayAt(Date.now(),2,0)) return "最快從後天開始，才有時間錄"; if(d.stops.some(x=>x.city===d.city)) return "這個城市已經加了"; const near=d.stops.find(x=>Math.abs(x.startTs-ts)<4*864e5-36e5); if(near) return `${near.city}站開三天，再加上空一天，要差 4 天以上`; d.stops.push({id:"ts"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),city:d.city,startTs:ts}); return ""; }
/* 核准：每一站排一場三天的演唱會 */
function trApprove2(all,t){ const list=S.get(K.concerts,[])||[], add=[]; for(const st of tourStops(t)){ const s0=st.startTs, e0=ccRunEnd(s0); if(s0<Date.now()){ toast(`${st.city}站的時間已經過了，退回請他重選`); return; } const cl=list.find(c=>c.run&&!c.ended&&c.gid===t.gid&&c.startTs<e0&&c.endTs>s0); if(cl){ toast(`${st.city}站跟他們的「${cl.title}」重疊了`); return; }
    add.push({id:"cc"+Date.now()+st.id.slice(-4),gid:t.gid,title:`${t.title}・${st.city}`,startTs:s0,endTs:e0,ended:false,notified:false,host:t.by||null,co:null,setlist:null,nIa:0,size:Math.max(3,ccSizeNow(t.gid)),run:1,tour:t.id,stop:st.id}); }
  saveConcerts([...list,...add]); add.forEach(c=>{ const st=t.stops.find(x=>x.id===c.stop); if(st) st.cid=c.id; }); t.status="approved"; t.okTs=Date.now(); S.set(K.wtours,all);
  const g=groupOf(t.gid), f=tourStops(t)[0]; muNotify(`${g.name} 世界巡演「${t.title}」確定，共 ${t.stops.length} 站，${ccMD(f.startTs)} 從${f.city}開始`,t.gid); toast("已核准，每一站都排好了"); }

/* ---------- 人在哪裡（跟著帳號走） ---------- */
const TRL=()=>acK("daisuki_trloc"), trLoc=()=>S.get(TRL(),null)||{};
function trHere(){ if(ui.trPv) return ui.trPv; const l=trLoc(); if(!l.s) return null; const t=getTours().find(x=>x.id===l.t), st=t&&t.stops.find(x=>x.id===l.s); return st&&stopState(st)!=="off"&&Date.now()<trEndAt(st)?{t,st,c:stopCC(st)}:null; }
const trStopN=c=>{ const t=tourOf(c.tour), st=t&&t.stops.find(x=>x.id===c.stop); return st?st.city:""; };
/* 這場要先飛過去才能進場 */
function trNeedFly(c){ if(!c||!c.tour||!c.run||trArtRole()) return false; const t=tourOf(c.tour), st=t&&t.stops.find(x=>x.id===c.stop); if(!st||trHome(st)||c.ended||c.endTs<=Date.now()) return false; const h=trHere(); return !h||h.st.id!==st.id; }
const trFlyC=c=>{ const t=tourOf(c.tour), st=t&&t.stops.find(x=>x.id===c.stop); if(st) trGo(t,st); };
function trFanHero(c){ const t=tourOf(c.tour), st=t.stops.find(x=>x.id===c.stop), ok=trFlyOk(t,st); return xvHero({tone:"k",tag:ccRunLive(c)?"開演中":"世巡",small:`${esc((groupOf(c.gid)||{}).name||"")} LIVE`,title:esc(c.title),meta:ok?`到 ${ccMD(c.endTs)} ${ccHM(c.endTs)}　人到${esc(st.city)}就能進場`:`${ccMD(trOpenAt(st))} 中午 12 點開放登機`,cd:ok?null:xvCd(trOpenAt(st)),btns:ok?[[`飛去${esc(st.city)}`,`data-a="trGo" data-v="${t.id}" data-s="${st.id}"`]]:[]}); }
/* 首爾地圖的機場小清單：現在能登機的 */
function trPins(gid,gids){ try{ return getTours().filter(t=>gid?t.gid===gid:gids.includes(t.gid)).flatMap(t=>tourStops(t).filter(st=>trFlyOk(t,st)).map(st=>[t.id+"|"+st.id,`飛去${st.city}`,`${(groupOf(t.gid)||{}).name||""} 世巡・到 ${ccMD(trEndAt(st))}`,!(trLoc().seen||{})[st.id],"trGo"])).slice(0,3); }catch(e){ return []; } }
function trToday(inG){ const h=trHere(); return getTours().filter(t=>inG(t.gid)).flatMap(t=>tourStops(t).filter(st=>trFlyOk(t,st)&&!(h&&h.st.id===st.id)&&!(trLoc().seen||{})[st.id]).map(st=>({k:"tour",t:"開放登機",c:"r",b:`${(groupOf(t.gid)||{}).name||""}・${st.city}站`,s:`到 ${evWhen(trEndAt(st))}`,v:"tour",o:1,end:trEndAt(st)}))).slice(0,2); }

/* ---------- 出發、回來 ---------- */
function trSet(t,st){ const l=Object.assign({},trLoc()); l.t=t?t.id:""; l.s=st?st.id:""; l.c=st?st.city:""; l.seen=Object.assign({},l.seen); if(st){ l.seen[st.id]=l.seen[st.id]||Date.now(); const ks=Object.keys(l.seen); if(ks.length>40) ks.sort((a,b)=>l.seen[a]-l.seen[b]).slice(0,ks.length-40).forEach(k=>delete l.seen[k]); } S.set(TRL(),l); if(st&&!trArtRole()){ const s=Object.assign({},myStamps()); if(!s[st.id]){ s[st.id]=Date.now(); S.set(K.tourStamp,s); } } }
const trMapGo=()=>{ ui.fmOpen=null; layer.innerHTML=""; try{ localStorage.setItem("focList","0"); }catch(e){} if(trArtRole()) go("artist",null,"foc"); else go("fan",null,"core"); render(); window.scrollTo(0,0); };
function trGo(t,st,again){ if(!trFlyOk(t,st)){ toast("現在不能登機"); return; } const h=trHere(), from=h?h.st.city:TR_HOME; if(h&&h.st.id===st.id&&!again){ trMapGo(); return; }
  trFlight({from,to:st.city,short:!again&&!!(trLoc().seen||{})[st.id],msg:st.msg&&!st.msgAuto?st.msg:"",by:st.msgBy,gid:t.gid,swap:()=>{ if(!again){ trSet(t,st); trMapGo(); } }}); }
function trBack(){ const h=trHere(), l=trLoc(), from=h?h.st.city:l.c||""; trFlight({from,to:TR_HOME,short:true,swap:()=>{ ui.trPv=null; if(l.s) trSet(null,null); trMapGo(); }}); }
/* 這一站結束了、人還在那裡：下次打開地圖時播回程 */
function trLate(){ const l=trLoc(); if(!l.s||ui.trPv||trHere()||ui.trBk||HB_ON&&HB.ver[K.wtours]==null) return; ui.trBk=1; setTimeout(()=>{ ui.trBk=0; if(document.querySelector("main.fm")&&!trHere()&&trLoc().s) trBack(); },500); }

/* ---------- 城市地圖 ---------- */
const TR_PIN={v:["場館",""],a:["機場","回首爾"],s:["",""],m:["周邊攤",""]};
function trCityHtml(cls){ const h=trHere(), {t,st,c}=h, a=TR_ART[st.city], n=Date.now(), on=c&&c.startTs<=n, g=groupOf(t.gid)||{}, left=c?Math.max(0,c.endTs-n):0, d=Math.ceil(left/864e5), ch=trCharm(st.city), ph=Object.values(st.ph||{});
  const nx=getTours().filter(x=>!trArtRole()||x.gid===t.gid).some(x=>tourStops(x).some(y=>y.id!==st.id&&trFlyOk(x,y)));
  const P=[["v",laVenue(st.city),on?"開演中":c?`${dayStart(c.startTs)===dayStart(n)?"今天":ccMD(c.startTs)} 晚上 8 點開演`:""],["a","機場",nx?"回首爾・下一站":"回首爾"],["s",TR_SPOT[st.city]||"市中心",ph.length?`${ph.length>1?`${ph.length} 位`:artName(Object.keys(st.ph)[0],"feed")}來過`:""],...(ch?[["m","周邊攤",trOwn(st.city)?"已經有吊飾了":`${st.city}吊飾`]]:[])];
  const top=`<div class="fm-top cty-t"><b>${esc(st.city)}</b><button data-a="trBack">回首爾</button></div>`, bot=`<div class="fm-bot"><b>${esc(g.name||"")}</b><small>${esc(t.title)}・${left<864e5?`今天 ${ccHM(c?c.endTs:n)} 結束`:`還有 ${d} 天`}</small></div>`;
  if(!a) return `<main class="page ${cls} fm cty no">${top}<div class="cty-n"><h1>${esc(laEN(st.city))}</h1>${P.map(([k,b,s])=>`<button data-a="trPin" data-v="${k}"><span><b>${esc(b)}</b><small>${esc(s)}</small></span></button>`).join("")}</div>${bot}</main>`;
  setTimeout(()=>trCityFit(a),0);
  const pin=([k,b,s])=>{ const [x,y]=a.pin[k]||[a.w/2,a.h/2]; return `<button class="fm-pin" data-a="trPin" data-v="${k}" style="left:${(x/a.w*100).toFixed(2)}%;top:${(y/a.h*100).toFixed(2)}%">${FM_IC}<span><b>${esc(b)}</b>${s?`<small>${esc(s)}</small>`:""}</span></button>`; };
  return `<main class="page ${cls} fm cty"><div class="fm-map"><div class="fm-in" style="background-image:url(${trArtU(st.city,trDay())})!important;--ci:url(${trArtU(st.city,trDay())})">${trAds(a)}${P.map(pin).join("")}</div></div>${top}${bot}</main>`; }
function trCityFit(a){ const fm=document.querySelector("main.cty"), m=fm&&fm.querySelector(".fm-map"), fi=fm&&fm.querySelector(".fm-in"); if(!fi) return; if(typeof fmLock==="function") fmLock(true); const hs=[...document.querySelectorAll("header,.uni-sw")].filter(h=>h.offsetParent&&h.getBoundingClientRect().top<200), b=Math.max(0,...hs.map(h=>h.getBoundingClientRect().bottom)); fm.style.top=b+"px"; fm.classList.toggle("fm-full",b<1); const H=fm.clientHeight; fi.style.height=H+"px"; fi.style.width=Math.round(H*a.w/a.h)+"px"; const k=H/a.h, sx=ui.trSx!=null?ui.trSx:(a.pin.s||[a.w/2])[0]*k-m.clientWidth/2; m.scrollLeft=sx; m.addEventListener("scroll",()=>{ ui.trSx=m.scrollLeft; },{passive:true}); try{ ["","-day"].forEach(()=>{}); }catch(e){} }
const _fanMapT=fanMapHtml; fanMapHtml=function(f){ if(trHere()) return trCityHtml("core"); trLate(); return _fanMapT.apply(this,arguments); };
const _focMapT=focMapHtml; focMapHtml=function(){ const h=trHere(); if(h&&(ui.trPv||h.t.gid===(MEMBERS[arguments[0]]||{}).group)) return trCityHtml("foc"); if(!h) trLate(); return _focMapT.apply(this,arguments); };
/* 從城市地圖點進去的頁面：背景也是那個城市 */
setInterval(()=>{ const bg=document.getElementById("fmBg"); if(!bg) return; const h=trHere(), u=h&&TR_ART[h.st.city]?`url(${trArtU(h.st.city,trDay())})`:""; if(bg.dataset.c!==u){ bg.dataset.c=u; bg.style.backgroundImage=u; } },600);

/* ---------- 四個地方 ---------- */
function trPin(k){ const h=trHere(); if(!h) return; const {t,st,c}=h, art=trArtRole();
  if(k==="v"){ if(h.pv){ toast("試飛不能進場"); return; } if(art) ui.ccrSel=c.id; navTo(art?"#/artist?tab=foc&p=concert":"#/fan/core?p=concert"); window.scrollTo(0,0); return; }
  if(k==="a"){ const L=getTours().filter(x=>!art||x.gid===t.gid).flatMap(x=>tourStops(x).filter(y=>y.id!==st.id&&trFlyOk(x,y)).map(y=>[x,y])); cseSheet("機場",`<button class="cse-o" data-a="trBack"><b>回首爾</b><span>${trCode(st.city)} → ICN</span></button>${L.map(([x,y])=>`<button class="cse-o" data-a="trGo" data-v="${x.id}" data-s="${y.id}"><b>飛去${esc(y.city)}</b><span>${esc((groupOf(x.gid)||{}).name||"")}</span></button>`).join("")}${h.pv?"":`<button class="cse-o" data-a="trAgain"><b>再看一次飛過來的路</b><span></span></button>`}`); return; }
  if(k==="s") trSpotS(); else if(k==="m") trStallS(); }
/* 景點：藝人留下的照片和一句話 */
function trSpotS(){ const {t,st}=trHere(), mid=(session()||{}).member||uniMe(), mine=trArtRole()&&(MEMBERS[mid]||{}).group===t.gid, L=Object.entries(st.ph||{}).sort((a,b)=>a[1].ts-b[1].ts), nm=TR_SPOT[st.city]||"市中心", a=TR_ART[st.city], me=(st.ph||{})[mid], p=a&&a.pin.s;
  cseSheet(esc(nm),`${L.length?L.map(([m,x])=>`<figure class="cty-ph"><img data-mid="${esc(x.m)}" alt=""><figcaption><b>${esc(artName(m,"feed"))}</b>${x.t?`<span>${esc(x.t)}</span>`:""}<small>${ccMD(x.ts)} ${ccHM(x.ts)}</small></figcaption></figure>`).join(""):p?`<div class="cty-vw" style="background-image:url(${trArtU(st.city,trDay())});background-size:${(a.w/a.h*560).toFixed(0)}px 560px;background-position:calc(50% - ${((p[0]/a.w-.5)*a.w/a.h*560).toFixed(0)}px) ${(-(p[1]/a.h*560-60)).toFixed(0)}px"></div>`:`<div class="cty-vw no"><b>${esc(laEN(st.city))}</b></div>`}
    ${mine?`<label class="btn btn-main btn-block cty-up">${me?"換一張照片":"放一張在這裡的照片"}<input type="file" accept="image/*" id="trPhF" hidden></label>${me?`<button class="cse-rm" data-a="trPhX">拿掉我的照片</button>`:""}`:""}`); }
document.addEventListener("change",async e=>{ if(e.target.id!=="trPhF") return; const f=e.target.files&&e.target.files[0], h=trHere(); if(!f||!h||h.pv) return; const mid=(session()||{}).member||uniMe(); let r; try{ toast("照片處理中…"); r=await cfUp(f,"trp"); }catch(x){ toast("這張照片讀不出來"); return; } const x=await askText("留一句話","",{ph:"走到這裡的粉絲會看到",max:60,ok:"放上去"}); if(x==null) return; if(x.trim()&&!isAdminAcct()&&banBlock(x)) return; trPhSave(h,mid,{m:r.id,t:x.trim(),ts:Date.now()}); });
async function trPhSave(h,mid,v){ const r=await ccCas(K.wtours,all=>{ all=(all||[]).slice(); const i=all.findIndex(x=>x.id===h.t.id); if(i<0) return false; const t=all[i]=Object.assign({},all[i]); t.stops=t.stops.map(s=>{ if(s.id!==h.st.id) return s; const ph=Object.assign({},s.ph); if(v) ph[mid]=v; else delete ph[mid]; return Object.assign({},s,{ph}); }); return {v:all}; }); if(!r){ toast("沒存到，再試一次"); return; } render(); trSpotS(); toast(v?"放好了":"拿掉了"); }

/* ---------- 城市吊飾 ---------- */
const TR_CHARM={東京:"co/tr/charm-tokyo.webp?v=1"}, TR_CHPX=300, TRC=()=>acK("daisuki_charms"), trCh=()=>S.get(TRC(),null)||{};
const trCharm=city=>TR_CHARM[city]||"", trOwn=city=>!!(trCh().own||{})[city], trChOn=()=>{ const o=trCh(); return o.on&&(o.own||{})[o.on]&&trCharm(o.on)?o.on:""; };
function trStallS(){ const h=trHere(), city=h.st.city, u=trCharm(city), own=trOwn(city); cseSheet("周邊攤",`<div class="cty-ch"><img src="${u}" alt=""><b>${esc(city)}吊飾</b><p>掛在應援棒上，演唱會裡會跟著晃。離開${esc(city)}就買不到了</p>${own?`<button class="btn btn-soft btn-block" data-a="trChOn" data-v="${esc(city)}">${trChOn()===city?"掛著了，按一下收起來":"掛在應援棒上"}</button>`:`<button class="btn btn-main btn-block" data-a="trChBuy" data-v="${esc(city)}">買　${fmt(TR_CHPX)} 積分</button>`}</div>`); }
function trChBuy(city){ const h=trHere(); if(!h||h.st.city!==city||trOwn(city)) return; if(h.pv){ toast("試飛不能買"); return; } if((session()||{}).role!=="fan"){ toast("切到粉絲端才能買"); return; } if(points()<TR_CHPX){ toast(`積分不夠，還差 ${fmt(TR_CHPX-points())}`); return; }
  ask(`${city}吊飾，${fmt(TR_CHPX)} 積分。你現在有 ${fmt(points())} 積分。`,()=>{ if(trOwn(city)||points()<TR_CHPX) return; S.set(K.points,points()-TR_CHPX); const o=Object.assign({},trCh()); o.own=Object.assign({},o.own,{[city]:Date.now()}); o.on=city; S.set(TRC(),o); recordSale("tour",{gid:isSelfGid(h.t.gid)?null:h.t.gid,pts:TR_CHPX,label:`${city}吊飾`}); render(); trStallS(); toast("買到了，已經掛在應援棒上"); },{title:"買這個吊飾？",ok:"購買"}); }
function trChTg(city){ const o=Object.assign({},trCh()); o.on=o.on===city?"":city; S.set(TRC(),o); }
/* 掛在應援棒上：LS3D 每一格回報燈頭下緣的位置，吊飾自己照重力晃 */
function trChMount(box){ const city=trChOn(), ls=box&&box.querySelector(".concert-ls"); if(!city||!ls||!ls._ls||ls.querySelector(".cty-hang")) return; const im=document.createElement("img"); im.className="cty-hang"; im.alt=""; im.src=trCharm(city); ls.appendChild(im); box.classList.add("chm"); let a=0, v=0, px=null, pv=0, lt=0;
  ls._ls.set("onPos",(x,y,s)=>{ const n=performance.now(), dt=Math.min(.05,(n-lt)/1000||.016); lt=n; if(px==null) px=x; const vx=(x-px)/Math.max(dt,.008), ax=vx-pv; px=x; pv=vx; v+=(-a*58-v*2.6)*dt-ax*.0035; v=Math.max(-9,Math.min(9,v)); a+=v*dt; a=Math.max(-1.3,Math.min(1.3,a)); const h=s*.24; im.style.height=h+"px"; im.style.transform=`translate(${x}px,${y}px) translateX(-50%) rotate(${a.toFixed(3)}rad)`; }); }
const _ccOnT=concertOn; concertOn=function(){ const r=_ccOnT.apply(this,arguments); try{ trChMount(ccOn()); }catch(e){} return r; };
/* ME → 獎品：換吊飾 */
const trChRows=()=>Object.keys(trCh().own||{}).filter(trCharm).map(c=>`<div class="rw-it"><span class="rw-ic2" style="background:url('${trCharm(c)}') center/contain no-repeat"></span><span class="rw-tx"><b>${esc(c)}吊飾</b><small>${trChOn()===c?"掛在應援棒上":"收著"}</small></span><button class="rw-tag${trChOn()===c?"":" on"}" data-a="trChMe" data-v="${esc(c)}">${trChOn()===c?"收起來":"掛上"}</button></div>`);

/* ---------- 藝人：世巡的歌單、換一首、只用在這一站 ---------- */
const trRecAll=c=>{ const r=c&&getConcerts().find(x=>x.id===c.rec); if(!r||!r.tour) return ""; const it=(r.setlist||[]).find(x=>x.u===c.ru); return it&&it.rp?"":trStopN(r); };
const _acKeepT=acKeep; acKeep=async function(id){ const c=getConcerts().find(x=>x.id===id); if(!c||!c.run||!c.tour) return _acKeepT(id); const L=acClean(); if(acBad(L)) return; ccLdFill(c.gid,L);
  const ok=await ccCas(K.concerts,v=>{ const n=Date.now(); let k=0; v=(v||[]).map(x=>{ if(x.tour!==c.tour||!x.run||x.ended||x.startTs<=n) return x; k++; const O=x.setlist||[], sp=O.filter(y=>y.rp), N=x.id===id?L:L.map(y=>{ const b=y.rp||y; return sp.find(z=>z.rp.u===b.u)||b; }), W=x.words, w={}; if(W){ if(W.end!=null) w.end=W.end; O.forEach((y,i)=>{ const j=N.findIndex(z=>z.u===y.u); if(j>=0&&W[i]!=null) w[j]=W[i]; }); } return Object.assign({},x,{setlist:N,nIa:N.length},W?{words:w}:{}); }); return k?{v}:false; });
  if(ok===null) toast("沒存到，再試一次"); else if(!ok) toast("已經開演，不能改了"); else { ui.acK=null; toast("歌單存好了，每一站都改了"); lsRerender(); } };
function trSpS(id,u){ const c=getConcerts().find(x=>x.id===id); if(!c) return; const L=(c.setlist||[]).filter(x=>x.sid), cty=trStopN(c); if(!u){ cseSheet("要換掉哪一首",L.map(x=>`<button class="cse-o" data-a="trSp" data-id="${id}" data-v="${x.u}"><b>${esc(ccItN(x))}</b><span>${x.rp?`原本是《${esc(ccItN(x.rp))}》`:""}</span></button>`).join("")); return; }
  const o=L.find(x=>x.u===u); if(!o) return; cseSheet(`${esc(cty)}換成`,`${o.rp?`<button class="cse-o" data-a="trSpOk" data-id="${id}" data-v="${u}" data-k=""><b>換回《${esc(ccItN(o.rp))}》</b><span></span></button>`:""}${acSongsOf(c.gid).filter(s=>s.id!==o.sid).map(s=>`<button class="cse-o" data-a="trSpOk" data-id="${id}" data-v="${u}" data-k="${s.id}"><b>${esc(s.title)}</b><span>${ccMin((trackOf(s.id)||{dur:180}).dur)}</span></button>`).join("")}<p class="cse-n">只有${esc(cty)}會換，其他站不變。換好後要另外錄這一首</p>`); }
async function trSpOk(id,u,sid){ const ok=await ccCas(K.concerts,v=>{ v=(v||[]).slice(); const i=v.findIndex(x=>x.id===id); if(i<0||v[i].startTs<=Date.now()) return false; const c=v[i]=Object.assign({},v[i]), L=c.setlist=(c.setlist||[]).slice(), j=L.findIndex(x=>x.u===u); if(j<0) return false; const b=L[j].rp||L[j]; L[j]=sid?{sid,ch:1,...(b.ld?{ld:b.ld}:{}),u:ccU(),rp:b}:b; return {v}; }); layer.innerHTML=""; if(!ok){ toast(ok===null?"沒存到，再試一次":"已經開演，不能改了"); return; } ui.acK=null; lsRerender(); toast(sid?"換好了，記得錄這一首":"換回來了"); }

/* ---------- 機窗過場 ---------- */
const TR_FLY={cabin:"co/tr/cabin.webp?v=2",wing:"co/tr/wing.webp?v=2",cloud:"co/tr/cloud.webp?v=2",shade:"co/tr/shade.webp?v=2"};
const trImg=u=>new Promise(r=>{ if(!u) return r(null); const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=u; });
const trWing=()=>TR_FLY.wing?`<img class="tf-wg" src="${TR_FLY.wing}" alt="">`:`<svg class="tf-wg sv" viewBox="0 0 330 150"><defs><linearGradient id="tfw" x1="0" y1="1" x2=".25" y2="0"><stop offset="0" stop-color="#b9c0ca"/><stop offset="1" stop-color="#f3f5f8"/></linearGradient></defs><path d="M0 150V96L250 40q20-4 18 6l-6 10L120 150z" fill="url(#tfw)"/><path d="M0 112L255 49" stroke="#9aa3b0" stroke-width="2"/><path d="M60 98l4 20M130 81l5 17" stroke="#aab2bd" stroke-width="1.4"/><path d="M250 40l15-34 7 2-5 38z" fill="#eceff3"/></svg>`;
/* 引擎的低音和廣播的叮咚（音效開著才有） */
function trSnd(){ if(!sfxOn()) return {ding(){},stop(){}}; try{ const c=audioCtx(); if(!c) throw 0; const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=n.getChannelData(0); let p=0; for(let i=0;i<d.length;i++){ p=p*.97+(Math.random()*2-1)*.03; d[i]=p*6; } const s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(); s.buffer=n; s.loop=true; f.type="lowpass"; f.frequency.value=320; g.gain.value=0; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); g.gain.linearRampToValueAtTime(.16,c.currentTime+1.2); return {tick(end){ const a=c.currentTime, s2=c.createBufferSource(), f2=c.createBiquadFilter(), g2=c.createGain(); s2.buffer=n; f2.type="bandpass"; f2.frequency.value=end?240:1500; f2.Q.value=1.2; g2.gain.setValueAtTime(end?1.6:.5,a); g2.gain.exponentialRampToValueAtTime(.001,a+(end?.13:.035)); s2.connect(f2); f2.connect(g2); g2.connect(c.destination); s2.start(a,Math.random()); s2.stop(a+.15); },ding(){ [[659,0],[523,.42]].forEach(([q,t])=>{ const o=c.createOscillator(), e=c.createGain(), a=c.currentTime+t; o.type="sine"; o.frequency.value=q; e.gain.setValueAtTime(0,a); e.gain.linearRampToValueAtTime(.12,a+.02); e.gain.exponentialRampToValueAtTime(.0008,a+1.3); o.connect(e); e.connect(c.destination); o.start(a); o.stop(a+1.4); }); },stop(){ try{ g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0,c.currentTime,.3); setTimeout(()=>{ try{ s.stop(); }catch(e){} },1500); }catch(e){} }}; }catch(e){ return {ding(){},stop(){}}; } }
const trGround=city=>city===TR_HOME?{u:`co/map/${fmArt()}${trDay()?"-day":""}.webp?v=1229b`,w:FMAP_W,h:FMAP_H,a:[330,265]}:TR_ART[city]?{u:trArtU(city,trDay()),w:TR_ART[city].w,h:TR_ART[city].h,a:TR_ART[city].pin.a}:null;
async function trFlight({from,to,short,msg,by,gid,swap}){ if(ui.tfOn) return; ui.tfOn=1; try{ audioUnlock(); }catch(e){} layer.innerHTML=""; const low=matchMedia("(prefers-reduced-motion:reduce)").matches, G0=trGround(from), G1=trGround(to), B=document.createElement("div"); B.className="dk-keep-tf"+(trDay()?"":" nt"); B.setAttribute("role","dialog"); B.setAttribute("aria-label",`從${from}飛往${to}`);
  const gr=(G,c)=>G?`<div class="tf-g ${c}" style="background-image:url(${G.u});aspect-ratio:${G.w}/${G.h}"></div>`:"";
  B.innerHTML=`<div class="tf-in"><div class="tf-w"><div class="tf-v"><div class="tf-c" style="background-image:url(${TR_FLY.cloud})"></div>${gr(G0,"a")}${gr(G1,"b")}<i class="tf-s s1"></i><i class="tf-s s2"></i><i class="tf-s s3"></i><div class="tf-hz"></div>${trWing()}<div class="tf-gl"></div><div class="tf-sh" style="background-image:url(${TR_FLY.shade})"></div></div><img class="tf-cab" src="${TR_FLY.cabin}" alt=""><div class="tf-dr"></div></div></div><div class="tf-t"><b>${esc(from||"")}<svg viewBox="0 0 24 24"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>${esc(to)}</b><p id="tfM"></p></div><div class="tf-np"><small></small><p></p></div><button class="tf-x" type="button">略過</button>`;
  document.body.appendChild(B); const $=s=>B.querySelector(s), v=$(".tf-v"), a=$(".tf-g.a"), b=$(".tf-g.b"), cl=$(".tf-c"), hz=$(".tf-hz"), wg=$(".tf-wg"), inn=$(".tf-in"), w=$(".tf-w"), SS=[...B.querySelectorAll(".tf-s")], snd=trSnd(), shd=trShade(B,snd);
  let ct=0, ready=false, done=false, sw=false, hold=0, t0=0, last=0, skip=false; Promise.race([Promise.all([trImg(G1&&G1.u),trImg(TR_FLY.cloud),trImg(TR_FLY.shade)]),new Promise(r=>setTimeout(r,15000))]).then(()=>{ ready=true; });
  /* 每一段幾秒：起飛、進雲、雲上、出雲、下降、穿過窗戶 */
  const D=short?[.9,.5,.9,.5,.9,.7]:[3,.7,msg?3.6:2.2,.7,2,.9], T=D.reduce((r,x)=>{ r.push(r[r.length-1]+x); return r; },[0]), E=x=>x<0?0:x>1?1:x, io=x=>x*x*(3-2*x), out=x=>1-Math.pow(1-x,3);
  const swp=()=>{ if(sw) return; sw=true; try{ swap&&swap(); }catch(e){ console.warn("trSwap",e); } };
  const end=()=>{ if(done) return; done=true; swp(); snd.stop(); B.classList.add("bye"); setTimeout(()=>{ B.remove(); ui.tfOn=0; },420); };
  $(".tf-x").addEventListener("click",()=>{ skip=true; end(); }); const M=$("#tfM"); let said=0;
  const pos=(el,G,s,ax,ay,r)=>{ if(!el) return; const W=v.clientWidth, H=v.clientHeight, h=Math.max(H*1.12,W*G.h/G.w*1.12), ww=h*G.w/G.h, px=ax/G.w*ww, py=ay/G.h*h; el.style.height=h+"px"; el.style.width=ww+"px"; let x=W/2-px*s, y=H*.5-py*s; x=Math.min(0,Math.max(W-ww*s,x)); y=Math.min(0,Math.max(H-h*s,y)); el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)}) rotate(${(r||0).toFixed(3)}deg)`; };
  if(low){ hz.style.opacity=1; M.textContent=msg||""; setTimeout(()=>{ const q=()=>ready?end():setTimeout(q,120); q(); },msg?2200:700); return; }
  const fr=n=>{ if(done||!B.isConnected) return; if(!t0){ t0=n; last=n; } const dt=Math.min(.05,(n-last)/1000); last=n; let t=(n-t0)/1000-hold; if(t>=T[3]-.05&&(!ready||shd.busy(n)||shd.land(n))){ hold+=dt; t=T[3]-.05; }   /* 圖還沒好、正在玩遮光板：雲多飄一下 */ shd.tick(dt,t,T);
    const up=E(t/D[0]), p2=E((t-T[1])/D[1]), p4=E((t-T[3])/D[3]), dn=E((t-T[4])/D[4]), th=E((t-T[5])/D[5]), run=up<.28&&!short;
    if(a){ const k=io(E((up-.16)/.84)); pos(a,G0,short?1.5-.4*up:3.1-2*k,G0.a[0]+(G0.w*.5-G0.a[0])*k*.8+up*60,G0.a[1]+k*G0.h*.2,0); a.style.opacity=p2>=1?0:1; }
    if(b){ const k=io(dn); pos(b,G1,1+(short?.5:1.1)*k,G1.w*.5+(G1.a[0]-G1.w*.5)*k*.6,G1.h*.55+(G1.a[1]-G1.h*.55)*k*.6,0); b.style.opacity=t>=T[3]+D[3]*.45?1:0; }
    hz.style.opacity=(t<T[2]?io(E((t-T[1]+.25)/(D[1]+.1)))*(1-0):t<T[3]?1-io(E((t-T[2])/(short?.3:.8))):t<T[4]?(p4<.5?io(p4*2):1-io(p4*2-1)):0).toFixed(3); if(t>=T[3]&&!b) hz.style.opacity=io(p4).toFixed(3);
    ct+=dt; cl.style.transform=`translate3d(${(-10-20*(1-Math.exp(-ct/26))*1.6).toFixed(3)}%,${(Math.sin(ct*.7)*.35).toFixed(2)}%,0) scale(${(1+(1-Math.exp(-ct/30))*.12).toFixed(4)})`;
    const fog=Math.max(t<T[2]?E((t-T[1]+.9)/1.2)*(1-E((t-T[2]+.1)/.4)):0,t>=T[3]-.3?E((t-T[3]+.3)/.5)*(1-E((t-T[4]-.2)/.7)):0); SS.forEach((s,i)=>{ const q=((t*(.9+i*.23)+i*.37)%1); s.style.opacity=(fog*(1-Math.abs(q-.5)*1.1)).toFixed(3); s.style.transform=`translate3d(${(130-q*300).toFixed(1)}%,${(i*26-30).toFixed(0)}%,0) scale(${1.1+i*.3})`; });
    const shk=run?Math.sin(n*.05)*1.5+Math.sin(n*.083)*1:Math.sin(n*.0017)*.9, tilt=short?0:Math.sin(Math.min(1,up)*Math.PI)*2.2; v.style.transform=`translateY(${(shk*.4).toFixed(2)}px)`; wg.style.transform=`translateY(${(Math.sin(n*.0021)*1.6+shk*.6).toFixed(2)}px) rotate(${(-tilt+Math.sin(n*.0013)*.35).toFixed(2)}deg)`;
    if(!said&&t>T[2]+(short?0:.15)&&!short){ said=1; if(msg){ snd.ding(); M.innerHTML=`<small>${esc(by&&MEMBERS[by]?artName(by,"feed"):(groupOf(gid)||{}).name||"")}</small>${esc(msg)}`; M.className="on"; } }
    if(said===1&&t>T[4]){ said=2; M.className=""; }
    if(t>T[2]+.1) swp();
    if(th>0){ const s=1+io(th)*2.6; inn.style.transform=`scale(${s.toFixed(4)})`; $(".tf-t").style.opacity=$(".tf-x").style.opacity=(1-th*2.2).toFixed(2); }
    if(t>=T[6]) end(); else requestAnimationFrame(fr); };
  const o=v.getBoundingClientRect(); inn.style.transformOrigin=`${o.left+o.width/2}px ${o.top+o.height/2}px`; requestAnimationFrame(fr); }
/* 遮光板（1/2 她：過場也要能玩，還會被旁邊的乘客罵）：手指在窗戶上下拖。拉太多次有機會被唸，再拉空服員會來；降落前要打開 */
const TR_NAG={op:["好亮…我才剛睡著","可以拉下來嗎？很刺眼","啊，我的眼睛"],cl:["欸，我還在看風景","我想拍窗外，可以先開著嗎？","我選靠窗就是要看雲欸"],re:["你要開還是要關，選一個","又來了…","這塊板子跟你有仇嗎","我數過了，第 $ 次","再拉一次，我要按服務鈴了"]};
function trShade(B,snd){ const sh=B.querySelector(".tf-sh"), v=B.querySelector(".tf-v"), w=B.querySelector(".tf-w"), dr=B.querySelector(".tf-dr"), np=B.querySelector(".tf-np"); let p=.035, tp=null, d=null, n=0, last=-1e9, lock=0, t0=0, lt=0, tk=0, asked=0, used=new Set(), sayT=0, told=0;
  const say=(who,x,ms=2600)=>{ np.querySelector("small").textContent=who; np.querySelector("p").textContent=x; np.classList.remove("on"); np.getBoundingClientRect(); np.classList.add("on"); clearTimeout(sayT); sayT=setTimeout(()=>np.classList.remove("on"),ms); };
  const pick=L=>{ const q=L.filter(x=>!used.has(x)), x=(q.length?q:L)[Math.random()*(q.length||L.length)|0]; used.add(x); return x.replace("$",n); };
  const put=()=>{ sh.style.transform=`translate3d(0,${(-100+p*100).toFixed(2)}%,0)`; dr.style.opacity=(Math.max(0,p-.15)*.52).toFixed(3); };
  const open=()=>{ tp=.035; };
  w.addEventListener("pointerdown",e=>{ if(d) return; if(lock){ last=performance.now(); return; } e.preventDefault(); try{ w.setPointerCapture(e.pointerId); }catch(_){} d={id:e.pointerId,y:e.clientY,p0:p,s:p,h:v.getBoundingClientRect().height}; tp=null; last=performance.now(); });
  w.addEventListener("pointermove",e=>{ if(!d||e.pointerId!==d.id) return; last=performance.now(); const q=Math.max(.035,Math.min(1,d.p0+(e.clientY-d.y)/d.h)); if(Math.abs(q-tk)>.05){ tk=q; snd.tick&&snd.tick(0); } if((q===1||q===.035)&&q!==p) snd.tick&&snd.tick(1); p=q; put(); });
  const up=e=>{ if(!d||e.pointerId!==d.id) return; const mv=p-d.s; d=null; last=performance.now(); if(Math.abs(mv)<.16) return; n++;
    if(n>=6&&Math.random()<.45){ lock=1; setTimeout(()=>{ say("空服員","不好意思，遮光板先開著就好，謝謝您",3000); open(); },350); return; }
    if(Math.random()<Math.min(.8,.2+n*.1)) setTimeout(()=>say("旁邊的乘客",pick(n>=4?TR_NAG.re:mv<0?TR_NAG.op:TR_NAG.cl)),280+Math.random()*350); };
  w.addEventListener("pointerup",up); w.addEventListener("pointercancel",up); put();
  return {busy:x=>!!d||x-last<2400&&x-t0<30000,
    land:x=>{ if(p<.5){ return false; } if(!asked){ asked=x; say("空服員","快要降落了，請把遮光板打開",3200); } if(x-asked>3200&&!d) open(); return true; },
    tick(dt,t,T){ if(!t0) t0=performance.now(); if(!told&&t>T[2]+.5){ told=1; if(!n&&!d&&T[6]>7){ tp=.16; setTimeout(()=>{ if(!d&&tp===.16) tp=.035; },420); } } if(tp!=null&&!d){ p+=(tp-p)*Math.min(1,dt*7); if(Math.abs(tp-p)<.002){ p=tp; if(tp<.1) tp=null; } put(); } } }; }
/* 後台「試飛東京」：不存、不算 */
function trTry(){ const n=Date.now(), gid=(GROUPS.find(g=>!g.npc)||GROUPS[0]||{}).id, st={id:"trpv",city:"東京",startTs:n-36e5,dcc:{id:"trpvc",startTs:n-36e5,endTs:ccDayAt(n,2,23,59)}}; const t={id:"trpvt",gid,title:"試飛",v:2,status:"approved",stops:[st]}; trFlight({from:TR_HOME,to:"東京",msg:"東京的大家，等等見！",gid,swap:()=>{ ui.trPv={t,st,c:st.dcc,pv:1}; ui.trSx=null; if((session()||{}).role!=="artist"&&!/^#\/fan/.test(location.hash)){ navTo("#/fan/home"); setTimeout(trMapGo,60); } else trMapGo(); }}); }

document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-a]"); if(!b) return; const a=b.dataset.a, v=b.dataset.v; if(!/^tr(Go|Back|Again|Pin|PhX|Ch|Sp|Rec|Try)/.test(a)) return;
  if(a==="trGo"){ let tid=v, sid=b.dataset.s; if(!sid&&v) [tid,sid]=v.split("|"); const t=tourOf(tid), st=t&&t.stops.find(x=>x.id===sid); ui.fmOpen=null; ui.trSx=null; if(st) trGo(t,st); }
  else if(a==="trBack"){ layer.innerHTML=""; trBack(); }
  else if(a==="trAgain"){ const h=trHere(); layer.innerHTML=""; if(h) trFlight({from:TR_HOME,to:h.st.city,msg:h.st.msgAuto?"":h.st.msg,by:h.st.msgBy,gid:h.t.gid}); }
  else if(a==="trPin") trPin(v); else if(a==="trPhX"){ const h=trHere(); if(h) trPhSave(h,(session()||{}).member||uniMe(),null); }
  else if(a==="trChBuy") trChBuy(v); else if(a==="trChOn"){ trChTg(v); trStallS(); } else if(a==="trChMe"){ trChTg(v); const y=scrollY; render(); scrollTo(0,y); }
  else if(a==="trSp") trSpS(b.dataset.id,v); else if(a==="trSpOk") trSpOk(b.dataset.id,v,b.dataset.k);
  else if(a==="trRec"){ ui.ccrSel=v; navTo("#/artist?tab=foc&p=concert"); window.scrollTo(0,0); } else if(a==="trTry"&&isAdminAcct()) trTry(); });
