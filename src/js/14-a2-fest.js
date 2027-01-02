/* =========================================================
   CORE（從 NSY 搬過來）：獨家影音、選秀宇宙、打歌戰場、體感演唱會、90s 簽售
   ========================================================= */
const CORE_SECTIONS={tour:"世巡 世界巡演 巡演 tour 地圖",truck:"應援餐車 餐車 咖啡車 應援 truck",news:"新聞 news 娛樂 快訊 一位 出道 回歸",card:"PHOTOCARD 抽卡 卡冊 小卡 photocard",survival:"選秀宇宙 survival project 宇宙 選秀",promo:"打歌戰場 promotion 正在打歌中的藝人 打歌 戰場 藝人",live:"體感演唱會 live sync 演唱會 體感 應援 應援棒",meet:"90s 簽售 meet greet 簽售"};
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>';
function coreStickGroup(){ const ls=lightsea(); if(ls) return ls.gid; const f=followed(), p=S.get(K.pick,null), cg=curGrp(); if(cg!=="all"&&f.includes(cg)&&!ui.coreStick) return cg; if(ui.coreStick&&f.includes(ui.coreStick)) return ui.coreStick; return p&&f.includes(p)?p:(f[0]||GROUPS[0].id); }
/* 粉絲端演唱會入口（11/12 改版）：大卡 → 我的應援棒 → 應援板 → 怎麼玩 → 接下來 → 之前的 */
function ccFanPage(){ try{ ccPre(); }catch(e){} const ls=lightsea(), lg=ls&&groupOf(ls.gid), sg=coreStickGroup(), fg=followed(), n=Date.now(), nx=getConcerts().filter(c=>!c.run&&!c.ended&&c.startTs>n), run=ccRunsFan(), nxf=nx.filter(c=>fg.includes(c.gid)), nc=nxf[0]||nx[0], hs=hasStick(sg);
  const past=getConcerts().filter(c=>(c.ended||c.endTs<=n)&&fg.includes(c.gid)).slice(-3).reverse();
  const hero=ls?xvHero({tone:"k",tag:"● LIVE",small:`${esc(lg.name)} LIVE`,title:esc(ls.title),meta:`進行到 ${fsWhen(ls.endTs).split(" ")[1]}・藝人正在控燈`,btns:[["進入演唱會・舉起應援棒",`data-a="concertOn"`]]})
    :nc?xvHero({tone:"k",tag:nc.tour?"世巡":"即將開演",small:`${esc(groupOf(nc.gid).name)} LIVE`,title:esc(nc.title),meta:`${evWhen(nc.startTs)}　${ccVenue(nc)}`,cd:xvCd(nc.startTs),btns:!nc.stop||myTix()[nc.stop]?[[ccMySeat(nc)?`${CC_Z[ccMySeat(nc)][0]}　換座位`:"選座位",`data-a="ccSeat" data-id="${nc.id}"`]]:[]})
    :run?"":xvHero({tone:"k",small:"LIVE SYNC 演唱會燈海",title:"目前沒有排定的演唱會",meta:"藝人開演唱會時這裡會通知你，進場就能一起變成燈海"});
  return `<div class="xv cc2">${ls?cbTag(ls.gid,Date.now()):nc?cbTag(nc.gid,nc.startTs):""}${run}${hero}${!ls&&demoOn()?`<button class="btn btn-soft btn-block" style="margin-top:10px" data-a="ccTry">試看演唱會</button>`:""}
    ${bdRow()}
    ${xvSh("怎麼玩")}${xvHow([["🔦","進場<br>舉應援棒"],["🌈","燈色跟著<br>藝人變"],["🪧","帶做好的板<br>被回應 +30"],["🥁","喊得準<br>S 級 +300"]])}
    ${nx.length>(ls?0:1)?xvSh("接下來",`${nx.length-(ls?0:1)} 場`)+nx.filter(c=>c!==nc||ls).slice(0,4).map(c=>xvRow({...xvGAv(c.gid),title:`${esc(groupOf(c.gid).name)}・${esc(c.title)}`,sub:evWhen(c.startTs),right:c.tour?xvChip("世巡","on"):""})).join(""):""}
    ${past.length?xvSh("之前的演唱會")+past.map(c=>xvRow({...xvGAv(c.gid),title:`${esc(groupOf(c.gid).name)}・${esc(c.title)}`,sub:evWhen(c.startTs),right:xvChip("已結束")})).join(""):""}</div>`; }
function viewCore(){
  const q=srchQ("core"), f=scopeF(), ls=lightsea(), lg=ls&&groupOf(ls.gid);
  const _ac=alCount(), have=_ac.have, pool={length:_ac.total/3};
  const nc=getConcerts().filter(c=>!c.ended&&c.startTs>Date.now()&&f.includes(c.gid))[0];
  const fsl=fsAll().filter(e=>f.includes(e.group)&&groupOf(e.group)&&e.id!=="fsshow"&&e.status!=="done"), fsLive=fsl.find(e=>e.status==="live"), fsOpen=fsl.find(e=>e.status==="open");
  const now=[ls?`<button class="now" data-a="concertOn"><em>LIVE NOW</em><b>${esc(lg.name)}・${esc(ls.title)}</b><small>演唱會進行中・到 ${fsWhen(ls.endTs).split(" ")[1]}</small><span>進場揮應援棒</span></button>`:"",
    fsLive?`<button class="now" data-a="coreGo" data-v="fsl"><em>簽售進行中</em><b>${esc(fsLive.title)}</b><small>${esc(groupOf(fsLive.group).name)}</small><span>進簽售室</span></button>`:""].filter(Boolean);
  const T=[["cards","card","小卡",`卡冊 ${myCardN()} 張`],["promo","bolt","打歌舞台",(()=>{ const nx=ranked(curWeek())?SHOWS.filter(x=>!showEnded(x.id)).sort((a,b)=>showEndTs(a.id)-showEndTs(b.id))[0]:null; return nx?`${esc(weekType())}・${esc(nx.name)} ${muLeft(showEndTs(nx.id)-Date.now())}`:esc(weekType()); })()],["concert","mic","演唱會",ls?"進行中":ccRuns().some(c=>ccRunLive(c)&&f.includes(c.gid))?"開演中，隨時進場":nc?evWhen(nc.startTs):"還沒有排定"],
    ["sns","cam",SNS_NAME,"個人帳號與貼文"],...(svFestShow()||!svArtAcct()?[["survival","trophy","選秀",svOpen()?svTileSub():"尚未開啟"]]:[]),["fsl","pen","簽售",fsLive?"進行中":fsl.some(e=>e.status==="drawn"&&fsMySlots(e).length)?"已中籤・等開場":fsOpen?`報名到 ${fsWhen(fsOpen.closeTs).split(" ")[0]}`:fsl.some(e=>e.status==="drawn")?"抽籤完成・等開場":"目前沒有"],["news","news","新聞",newsSub()],["show","star","綜藝",vsFanSub()],["biz","cam","代言・雜誌",bzFanSub()],["cafe","star","生日咖啡廳",cfTileSub()],["truck","truck","應援餐車",(()=>{ const n=getTrucks().filter(t=>followed().includes(t.gid)&&!tkFunded(t)).length; return n?`${n} 台在集資`:"送一台給喜歡的藝人"; })()],["tour","globe","世巡",(()=>{ const t=toursShown().find(x=>x.status==="approved"&&!wtDone(x)); return t?esc(groupOf(t.gid).name+"・"+t.title):"目前沒有"; })()],["wiki","news","SKpedia","藝人百科"]];
  const show=t=>!q||nz(t[2]+t[3]).includes(q)||CORE_SECTIONS[{cards:"card",fsl:"meet",concert:"live"}[t[0]]||t[0]]&&CORE_SECTIONS[{cards:"card",fsl:"meet",concert:"live"}[t[0]]||t[0]].toLowerCase().includes(q);
  const tiles=T.filter(show);
  if(!q){ ui.festT=T; return fanMapHtml(f); }   /* 地圖／列表都不放 HAECHU 標題列（12/7 首爾地圖、12/29 新列表） */
  return fanHeader(false,"core","搜尋小卡、打歌、演唱會...")+`<main class="page core">${srchLabel("core")}
    ${q?"":preBanner()}${!q&&now.length?`${secH("live","正在發生")}<div class="now-list">${now.join("")}</div>`:""}
    ${tiles.length?(()=>{ const tb=([v,ic,n,sub])=>`<button class="tile ${v==="survival"&&!svOpen()?"lock":""}" data-a="${v==="survival"&&!svOpen()?"coreLocked":"coreGo"}" data-v="${v}">${hi(ic)}<b>${n}</b><small>${sub}</small></button>`; if(q) return `<div class="tiles">${tiles.map(tb).join("")}</div>`; return [["每天",["promo","cards","sns","news","wiki"]],["檔期",["cafe","show","biz","fsl","truck"]],["大型活動",["concert","tour","survival"]]].map(([h,ks])=>{ const ts=ks.map(k=>tiles.find(t=>t[0]===k)).filter(Boolean); return ts.length?`${secH("star",h)}<div class="tiles">${ts.map(tb).join("")}</div>`:""; }).join(""); })():srchEmpty("內容")}
  </main>`;
}
/* ===== FEST：今天要做的事＋四個抽屜。最上面一排選藝人＝同一頁只剩她的 =====
   新玩法只要決定：屬於哪個團（gid）、放哪個抽屜（FEST_DR）、有沒有期限（festToday 裡加一筆），就會自動出現在今天、抽屜、藝人篩選 */
const FEST_DR=[["support","💜","應援",["promo","truck","cafe"]],["event","🎟️","活動",["fsl","concert","tour"]],["watch","📰","看",["news","show","biz","wiki"]]];   /* 11/18「收藏」抽屜拿掉：小卡、簽名專輯在 ME 的「我的」 */
const festOff=sub=>/目前沒有|還沒有|尚未開啟|還沒排定|沒有新聞/.test(String(sub||""));
function festSel(f){ let g=ui.festG; if(g===undefined){ try{ g=localStorage.getItem("hc_festG")||""; }catch(e){ g=""; } ui.festG=g; } if(g&&!f.includes(g)){ ui.festG=g=""; } return g; }
function festToday(gids,one){ const L=[], now=Date.now(), inG=g=>gids.includes(g), gn=g=>(groupOf(g)||{}).name||"";
  try{ const ls=lightsea(); if(ls&&inG(ls.gid)) L.push({k:"concert",t:"LIVE",c:"r",b:`${gn(ls.gid)}・${ls.title}`,s:`演唱會進行中・到 ${fsWhen(ls.endTs).split(" ")[1]}`,a:"concertOn",o:0}); }catch(e){}
  try{ trToday(inG).forEach(x=>L.push(x)); ccRuns().filter(c=>ccRunLive(c)&&inG(c.gid)&&!trNeedFly(c)&&!ccMineR(c.id).done).slice(0,2).forEach(c=>L.push({k:"concert",t:"開演中",c:"r",b:`${gn(c.gid)}・${c.title}`,s:`到 ${evWhen(c.endTs)}，隨時都能進場`,v:"concert",o:1,end:c.endTs})); }catch(e){}
  try{ fsAll().filter(e=>inG(e.group)&&groupOf(e.group)&&e.id!=="fsshow").forEach(e=>{ if(e.status==="live") L.push({k:"fsl",t:"進行中",c:"r",b:e.title,s:`${gn(e.group)}・簽售室開著`,v:"fsl",o:1}); else if(e.status==="drawn"&&fsMySlots(e).length) L.push({k:"fsl",t:"已中籤",c:"r",b:e.title,s:`${gn(e.group)}・${fsWhen(e.startTs)} 開場・可以先填 To 簽`,v:"fsl",o:2}); /* 12/15 中籤後入口不能消失 */ else if(e.status==="open"&&e.closeTs>now) L.push({k:"fsl",t:"報名中",c:"y",b:e.title,s:`${gn(e.group)}・報名到 ${fsWhen(e.closeTs).split(" ")[0]}`,v:"fsl",o:4,end:e.closeTs}); }); }catch(e){}
  try{ const wk=curWeek(); if(ranked(wk)){ const nx=SHOWS.filter(x=>!showEnded(x.id)).sort((a,b)=>showEndTs(a.id)-showEndTs(b.id))[0];
    if(nx){ /* 11/18：名次要把虛擬歌手一起算（跟點進去看到的一樣） */ const RN=muRankShown(nx.id,wk,false), A=[...RN.R.map(x=>({x,t:x.sc.total})),...(RN.N||[]).map(n=>({n,t:n.total}))].sort((p,q)=>q.t-p.t), mine=A.map((o,i)=>({...o,i})).filter(o=>o.x&&inG(o.x.s.gid)); if(mine.length||!one){ const left=showEndTs(nx.id)-now;
      L.push({k:"promo",t:muLeft(left).replace(/ \\d+ 分$/,""),c:left<6*36e5?"r":"",b:`${nx.name} 投票`,np:!mine.length,s:mine.length?mine.slice(0,2).map(o=>`${gn(o.x.s.gid)} 第 ${o.i+1}`).join("、")+(mine[0].i>0&&A[0]?`・差第 1 名 ${fmt(Math.max(0,Math.round(A[0].t-mine[0].t)))} 分`:"・目前領先"):"看看這週誰領先",v:"promo",o:2,end:showEndTs(nx.id)}); } } } }catch(e){}
  try{ getConcerts().filter(c=>!c.ended&&inG(c.gid)&&c.startTs>now&&c.startTs-now<3*864e5).slice(0,2).forEach(c=>L.push({k:"concert",t:evWhen(c.startTs),c:"",b:String(c.title||"").includes(gn(c.gid))?c.title:`${gn(c.gid)} ${c.title||"演唱會"}`,s:c.run?"開演三天，隨時都能進場":"開場前可以先進場",v:"concert",o:3,end:c.startTs})); }catch(e){}
  /* 12/15 修：生日前 7 天的籌備期（大家去佈置、集資）也要列出來；HUSSEY 預覽中的壽星當作營業中，不然地圖看板在慶生、咖啡廳卻寫「沒有咖啡廳營業」 */
  try{ const pv=typeof cfPv==="function"?cfPv():""; cfMids().map(m=>({m,w:m===pv?{open:true}:cfWindow(m)})).filter(x=>x.w&&(x.w.open||x.w.prep)&&inG(MEMBERS[x.m].group)).sort((a,b)=>(b.w.open?1:0)-(a.w.open?1:0)).slice(0,3).forEach(x=>L.push({k:"cafe",t:x.w.open?"營業中":"籌備中・快去佈置",c:"g",b:`${MEMBERS[x.m].name} 生日咖啡廳`,s:gn(MEMBERS[x.m].group),v:"cafe",o:5})); }catch(e){}
  try{ const n=getTrucks().filter(t=>!tkFunded(t)&&MEMBERS[t.mid]&&inG(MEMBERS[t.mid].group)).length; if(n) L.push({k:"truck",t:"集資中",c:"y",b:"應援餐車",s:`${n} 台在集資`,v:"truck",o:6}); }catch(e){}
  try{ const t=toursShown().find(x=>x.status==="approved"&&!wtDone(x)&&inG(x.gid)&&!trV(x)); if(t&&tourStops(t).some(st=>stopState(st)==="live")) L.push({k:"tour",t:"進行中",c:"r",b:`${gn(t.gid)}・${t.title}`,s:"世巡這一站開演了",v:"tour",o:1}); }catch(e){}
  try{ if(false&&!one&&svOpen()&&svVoting()&&svLeft()>0&&!svTrainee(svSeason())&&svFestShow()) L.push({k:"survival",np:1,t:`還有 ${svLeft()} 票`,c:"",b:"選秀投票",s:svFinal()?"決賽每天 1 票":"每天 3 票",v:"survival",o:7}); }catch(e){}
  try{ if(typeof lnyOn==="function"&&lnyOn()&&!one) L.push({k:"lny",t:lnyPre()?"預覽":"新年",c:"r",b:"新年活動",s:"煮年糕湯送藝人",v:"lny",o:0}); }catch(e){}
  try{ const n=lotReady().length; if(n) L.push({k:"lot",t:"開獎中",c:"r",b:"扭蛋機",s:`你有 ${n} 張券・24:00 結束`,a:"lotOpen",o:-1}); }catch(e){}
  return L.sort((a,b)=>(a.np?1:0)-(b.np?1:0)||a.o-b.o||(a.end||9e15)-(b.end||9e15)); }   /* 12/14 有你追的藝人參加的排前面 */
function viewFestDr(k){ const d=FEST_DR.find(x=>x[0]===k); if(!d) return coreHead("FEST")+`<main class="page"><p class="me-none">找不到</p></main>`; viewCore(); const T=ui.festT||[];
  const tb=([v,ic,n,sub])=>`<button class="tile ${v==="survival"&&!svOpen()?"lock":""}" data-a="${v==="survival"&&!svOpen()?"coreLocked":"coreGo"}" data-v="${v}">${hi(ic)}<b>${n}</b><small>${sub}</small></button>`;
  const L=d[3].map(x=>x==="signed"?["signed","album","我的專輯",(()=>{ const n=myAlbumItems().length; return n?`收藏 ${n} 張`:"還沒有專輯"; })()]:T.find(t=>t[0]===x)).filter(Boolean), on=L.filter(t=>!festOff(t[3])), off=L.filter(t=>festOff(t[3]));
  return coreHead(d[2])+`<main class="page core fz">${on.length?`<div class="fz-sh"><b>現在可以玩</b></div><div class="tiles">${on.map(tb).join("")}</div>`:""}${off.length?`<div class="fz-sh"><b>還沒開始</b></div><div class="tiles fz-off">${off.map(tb).join("")}</div>`:""}</main>`; }
function vodList(gid){ return getVods(gid).filter(v=>!v.sec).map(v=>({id:v.id,type:vcatName(v.cat),title:v.title,ts:v.ts,v})); }
