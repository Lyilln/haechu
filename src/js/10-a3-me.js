/* ---------- 粉絲：主畫面 ---------- */
function fanHeader(withTabs,sk=null,ph=""){
  return `<header class="top sh-head"><div class="top-row">
    ${sk&&srchOn(sk)?srchBar(ph):`${sk&&!(withTabs&&ui.feedTab==="discover")?srchBtn(sk):'<span class="sh-sp"></span>'}
    <div class="logo center">${APP_NAME}</div>
    ${(u=>`<button class="icon-btn nbell ${u?"on":""}" data-a="openNotifs" aria-label="通知${u?"（有新通知）":""}">${I.bell}${u?'<span class="dot"></span>':""}</button>`)(hasUnread())}`}
  </div>
  ${withTabs?`<nav class="subtabs">${[["feed","動態"],["discover","探索"],["live","直播"]].map(([k,l])=>`<button class="subtab ${ui.feedTab===k?"on":""}" data-a="ft" data-v="${k}">${l}</button>`).join("")}</nav>`:""}
  </header>`;
}
function meSecBody(k,f){
  if(k==="gift") return rwRows();
  if(k==="ms"){ const A=f.filter(g=>groupOf(g)&&(isMember(g)||msGrace(g))).sort((a,b)=>msLeft(a)-msLeft(b)), B=f.filter(g=>groupOf(g)&&!A.includes(g)&&!isSelfGid(g)), md=t=>{ const d=new Date(t); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; };   /* 1/1 重做：一團一張會員卡；以前不管點哪團都跳到 SHOP 首頁，現在卡片進那團的社群，「續訂」進那團的 Membership */
    return (A.length?`<div class="mbc">${A.map(gid=>{ const g=groupOf(gid), r=getMS()[gid], on=isMember(gid), im=PCI["msc|"+gid], n=msLeft(gid), C=GRADS[g.g%GRADS.length];
      return `<section class="mbc-i"><button class="mbc-c ${im?"im":""}" data-a="gOpen" data-v="${gid}" aria-label="${esc(g.name)} 社群" style="background:${im?`url('${esc(im)}') center/cover`:`linear-gradient(125deg,${C[0]},${C[1]})`}">${im?"":`<span class="mbc-t">OFFICIAL FANCLUB<em>MEMBERSHIP</em></span><b>${esc(g.name)}</b>`}<span class="mbc-n"><i>${esc((ME||{}).name||"")}</i><i>${md(r.expires)}</i></span></button>
        <div class="mbc-b"><span><b>${esc(g.name)}</b><small class="${on?"":"g"}">${on?`剩 ${n} 天，到 ${md(r.expires)}`:"到期了，24 小時內續訂可以保留資歷"}</small></span><button class="${on&&n>30?"":"hot"}" data-a="cmMs" data-v="${gid}">續訂</button></div></section>`; }).join("")}</div>`:`<div class="mbc-no"><b>還沒有加入會員</b><p>加入後，演唱會會有那團的應援棒，藝人也看得到你的會員名字。</p></div>`)
      +(B.length?`<div class="mbc-h">還沒加入的</div>${B.map(gid=>{ const g=groupOf(gid); return `<div class="mbc-b r"><i style="background:${grad(g.g)}">${gPhoto(gid)?`<img src="${esc(gPhoto(gid))}" alt="">`:esc(ini(g.name))}</i><span><b>${esc(g.name)}</b></span><button data-a="cmMs" data-v="${gid}">加入</button></div>`; }).join("")}`:""); }
  if(k==="tie") return mtkHtml(f);   /* 1/1 重做：在 11b-tie-tickets.js */
  if(k==="merch") return mpMerch(f);   /* 1/1 重做：在 11c-me-pages.js */
  return mpBuy();
}
function viewFan(tab){
  if(tab==="home"){
    const fa=followed(), f=scopeF(); let body=""; const q=srchQ("love"); if(ui.feedTab!=="discover"&&ui.feedTab!=="live") ui.feedTab="feed"; if(ui.feedTab==="live") return viewFanLive();
    if(ui.feedTab==="feed"){
      let nps=[]; const posts=getPosts().filter(p=>fa.includes(p.group)&&MEMBERS[p.member]&&!p.hidden&&postHit(q,p)), ofs=q?[]:coPosts().filter(x=>x.src&&fa.includes(x.src.gid)&&groupOf(x.src.gid)&&albThumb(x));
      body=(q?"":(typeof cfBdBanner==="function"?cfBdBanner():"")+myFeedTop())+(q?"":`<h2 class="mf-h">藝人動態</h2>`)+   /* 11/18 公司官方公告不放 LOVE（在 SNS 公布就好） */
        srchLabel("love")+((nps=q?[]:npcFeedItems()),posts.length||ofs.length||nps.length?ofMix(posts,ofs,nps):q?srchEmpty("動態"):(followed().length?emptyBox(I.star,"還沒有動態","你追蹤的藝人發文後會出現在這裡"):emptyBox(I.star,"還沒有加入社群","到「探索」找喜歡的藝人，加入他們的社群吧",`<button class="btn btn-main" data-a="ft" data-v="discover">去探索</button>`)));
    } else if(ui.feedTab==="discover"){
      const posts=getPosts().filter(p=>!fa.includes(p.group)&&!p.hidden&&postHit(q,p)&&groupOf(p.group));
      body=(q?"":exploreTop())+`<h2 class="mf-h">你可能也會喜歡</h2>`+srchLabel("love")+(posts.length?posts.map(p=>postCard(p)+`<button class="ex-join" data-a="gJoin" data-v="${p.group}">＋ 加入${esc(groupOf(p.group).name)}</button>`).join(""):q?srchEmpty("動態"):emptyBox(I.star,"你已經加入所有社群了","目前沒有其他社群可以推薦"));
    } else {
      const kind=ui.feedTab==="party"?"party":"spot";
      const evs=getEvents().filter(e=>e.kind===kind&&f.includes(e.group)&&evHit(q,e));
      const up=evs.filter(e=>e.ts>=Date.now()), past=evs.filter(e=>e.ts<Date.now()).reverse();
      body=`<div class="section-h">${kind==="party"?"線上活動":"實體活動"}<span class="muted">${kind==="party"?"試聽派對、線上見面會":"演唱會、簽名會、快閃店"}</span></div>`+
        srchLabel("love")+(up.length?up.map(e=>eventCard(e)).join(""):q&&!past.length?srchEmpty("活動"):emptyBox(kind==="party"?I.live:I.star,"目前沒有活動","你追蹤的藝人公布活動時，會出現在這裡"))+
        (past.length?`<div class="section-h">已結束</div>`+past.map(e=>eventCard(e)).join(""):"");
    }
    return fanHeader(true,"love","搜尋動態內容或藝人名稱...")+`<main class="page">${body}</main>`;
  }
  if(tab==="me"){
    const f=followed();
    if(ui.meSec){ const T={gift:"我的獎品",ms:"我的會員",tie:`我的 ${WHISPER_NAME} 券`,merch:"我的周邊・應援棒",buy:"購買紀錄"};
      return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="meSecBack" aria-label="返回">${I.back}</button><div class="top-title">${T[ui.meSec]||""}</div><span class="sh-sp"></span></div></header><main class="page">${meSecBody(ui.meSec,f)}</main>`; }
    return fanHeader(false)+`<main class="page">
      <section class="fl-me"><div class="av ${typeof rwOwnFrame==="function"&&rwOwnFrame()?rwFsCls():""}" style="background:${grad(3)}">${esc((ME.name||"棉")[0])}</div><div><button class="me-nm" data-a="meNickEd" aria-label="修改名稱"><h2>${esc(ME.name)}</h2>${UI_S.pen}</button><span>粉絲帳號</span>${lvLine()}</div></section>
      ${debutRow().replace(/class="section-h"/,`class="fl-h"`).replace(/class="card[^"]*"/,`class="fl"`)}
      <div class="fl-h">我的</div>
      <section class="fl">${[["ms","gem","會員",`${f.filter(isMember).length} 個`],["tie","tie",`${WHISPER_NAME} 券`,`${Object.keys(subs()).filter(isActive).length} 張運行中`],["merch","bag","周邊・應援棒",`${(()=>{const o=S.get(K.owned,{});return Object.keys(o).reduce((n,g)=>n+Object.keys(o[g]||{}).length,0)+f.filter(g=>isMember(g)&&!(o[g]&&o[g].stick)).length})()} 件`],
        ["cards","card","小卡",(()=>{ const own=getCards()||{}, ks=Object.keys(own).filter(k=>own[k]&&k.indexOf("it|")===0), n=ks.reduce((t,k)=>t+Math.max(+own[k]||1,(getSerials()[k]||[]).length),0); return n?`${n} 張・${ks.length} 款`:"還沒有小卡"; })()],["signed","album","我的專輯",`${myAlbumItems().length} 張`],["gift","gift","獎品",`${rwAll().length+(S.get(K.coupons,[])||[]).filter(c=>!c.used&&/^cp_(rw|lt)/.test(c.id)).length} 個`],["buy","receipt","購買紀錄",`${S.get(K.sales,[]).filter(x=>x.buyer===myEmail()).length} 筆`]]
        .map(([k,ic,n,sub])=>`<button class="list-btn" data-a="${k==="cards"?"openCards":k==="signed"?"openSigned":"meSec"}" data-v="${k}">${n}<span class="r">${sub}</span></button>`).join("")}</section>
      <div class="fl-h">設定</div>
      <section class="fl">
        ${!isAdminAcct()&&canSwap()?`<button class="list-btn" data-a="swapRole">切換到藝人端<span class="r">${esc(MEMBERS[session().home]?MEMBERS[session().home].name:"")}</span></button>`:""}
        <button class="list-btn" data-a="settings">通知設定</button>
        ${sbxRow()}
        <button class="list-btn" data-a="acctInfo">帳號設定<span class="r">${esc((session()||{}).email||"")}</span></button>
        <button class="list-btn" data-a="theme">外觀<span class="r">${themeLabel()}</span></button>
        <button class="list-btn" data-tut="menu">新手教學</button>
        <button class="list-btn" data-a="a2h">加到主畫面<span class="r">iPhone</span></button>
        <button class="list-btn danger" data-a="logout">登出</button>
      </section>
      ${isAdminAcct()&&!isUni()?`<div class="section-h">管理員工具<span class="muted">只有管理員帳號看得到</span></div>
      <section class="card">
        <button class="list-btn" data-a="swapRole">${I.swap}切換到藝人端（露娜）<span class="r">測試連動</span></button>
        <button class="list-btn" data-a="toAdmin">${I.swap}回到管理員端</button>
        <button class="list-btn" data-a="reset">${I.gear}重設示範資料</button>
      </section>`:""}
    </main>`;
  }
  if(tab==="whisper") return viewTieList();
  if(tab==="shop") return viewShop();
  if(tab==="core") return viewCore();
  if(tab==="live"){ ui.feedTab="live"; return viewFanLive(); }
  const map={shop:[I.shop,"",""]};
  const [ic,t,d]=map[tab]||map.shop;
  return fanHeader(false)+`<main class="page">${emptyBox(ic,t,d,`<button class="btn btn-soft" data-a="tab" data-v="home">回首頁</button>`)}</main>`;
}
const NAVP={};
/* 11/18：導覽列的光圈只在「剛按了導覽列」時滑過去；其他時候（頁面裡切分頁、重畫、同步）直接停在對的位置，不再亂跑 */
const navTapped=()=>Date.now()-(window.__navTap||0)<1200;
document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest(".nav")) window.__navTap=Date.now(); },true);
function navBar(items,active,badges={}){
  const r=(session()||{}).role||"x", i=Math.max(0,items.findIndex(x=>x[0]===active)), f=NAVP[r]; NAVP[r]=i;
  const go=f!=null&&f!==i&&navTapped();
  return `<nav class="nav" aria-label="主選單"><div class="nav-in" style="--n:${items.length}"><span class="nav-lens ${go?"go":""}" style="--i:${i};--f:${go?f:i}" aria-hidden="true"></span>${items.map(([k,l,ic])=>`
    <button class="nav-btn ${active===k?"on":""}" data-a="tab" data-v="${k}" ${active===k?'aria-current="page"':""}><span class="nav-ico">${!thCur()?nvIco(k,ic,badges[k]):`${thIcon(k,active===k)||ic}${badges[k]==="dot"?`<span class="ndot" aria-label="直播中"></span>`:/^moon/.test(badges[k])?`<span class="nmoon" aria-label="有未讀">${MOON}</span>`:badges[k]?`<span class="nbadge">${badges[k]>99?"99+":badges[k]}</span>`:""}`}</span>${l}</button>`).join("")}</div></nav>`;
}
/* 導覽列圖標：細線「小飾品」系列（墜飾愛心、票根、蝴蝶結、鑽石、皇冠） */
const NS='fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const NAV={
  love:`<svg viewBox="0 0 24 24" ${NS}><path d="M12 20s-6.8-4.2-6.8-9.2A3.8 3.8 0 0 1 12 8.6a3.8 3.8 0 0 1 6.8 2.2c0 5-6.8 9.2-6.8 9.2z"/><circle cx="12" cy="4.4" r="1.5"/><path d="M12 5.9v2.7"/><path d="M8.4 11.4a2.1 2.1 0 0 1 1.5-1.7"/></svg>`,
  meet:`<svg viewBox="0 0 24 24" ${NS}><path d="M4.6 6.8h14.8a1.1 1.1 0 0 1 1.1 1.1v2.6a1.6 1.6 0 0 0 0 3.1v2.6a1.1 1.1 0 0 1-1.1 1.1H4.6a1.1 1.1 0 0 1-1.1-1.1v-2.6a1.6 1.6 0 0 0 0-3.1V7.9a1.1 1.1 0 0 1 1.1-1.1z"/><path d="M15.4 8.6v.9M15.4 11.6v.9M15.4 14.6v.9"/><path d="M9.6 14.4s-2.4-1.4-2.4-2.9a1.2 1.2 0 0 1 2.4-.4 1.2 1.2 0 0 1 2.4.4c0 1.5-2.4 2.9-2.4 2.9z"/></svg>`,
  tie:`<svg viewBox="0 0 24 24" ${NS}><path d="M12 10.8C10.2 7.6 6.4 5.9 4.8 7.3s-.4 5.6 2.4 5.8c2 .1 3.6-.9 4.8-2.3z"/><path d="M12 10.8c1.8-3.2 5.6-4.9 7.2-3.5s.4 5.6-2.4 5.8c-2 .1-3.6-.9-4.8-2.3z"/><circle cx="12" cy="11.2" r="1.4"/><path d="M11.1 12.5 8.6 18.6M12.9 12.5l2.5 6.1"/></svg>`,
  core:`<svg viewBox="0 0 24 24" ${NS}><path d="M9.4 17.4V6.6l9-2.2v10.4"/><path d="M9.4 9.6l9-2.2"/><ellipse cx="7.2" cy="17.6" rx="2.3" ry="1.9"/><ellipse cx="16.2" cy="15" rx="2.3" ry="1.9"/><path d="M4.6 4.2c.15 1 .55 1.4 1.5 1.5-.95.15-1.35.55-1.5 1.5-.15-.95-.55-1.35-1.5-1.5.95-.1 1.35-.5 1.5-1.5z"/></svg>`,
  sns:`<svg viewBox="0 0 24 24" ${NS}><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".6"/></svg>`,
  shop:`<svg viewBox="0 0 24 24" ${NS}><path d="M7.2 4.6h9.6L20.4 9 12 19.8 3.6 9z"/><path d="M3.6 9h16.8M9.8 4.6 8.4 9 12 19.8 15.6 9l-1.4-4.4"/></svg>`,
  me:`<svg viewBox="0 0 24 24" ${NS}><path d="M5 17.4 4 8.2l4.4 3.4L12 5.6l3.6 6 4.4-3.4-1 9.2z"/><path d="M5.2 20.2h13.6"/><circle cx="12" cy="3.4" r=".6" fill="currentColor"/></svg>`,
};
/* 順序（1/2 她：兩邊要統一）：LOVE・TIE・FEST/FOC・SNS・SHOP/MEET・ME，一樣的東西在一樣的位置 */
const nvMoon=n=>n?"moon:"+n:0;
const fanNav=a=>navBar([["home","LOVE",NAV.love],["whisper",WHISPER_NAME,NAV.tie],["core","FEST",NAV.core],["sns","SNS",NAV.sns],["shop","SHOP",NAV.shop],["me","ME",NAV.me]],a,{whisper:nvMoon(fanWhisperUnread())});
NAV.foc=`<svg viewBox="0 0 24 24" ${NS}><path d="M7 4h5l-.6 5.2a3.5 3.5 0 0 1-7 0L4 4h3z"/><path d="M7.9 12.4V16c0 .8-.4 1.4-1.1 1.8L6 18.4h4M17 4h3l-.4 5.2a3.5 3.5 0 0 1-7 0L12 4h5z"/><path d="M16.1 12.4V16c0 .8.4 1.4 1.1 1.8l.8.6h-4"/><path d="M12 1.6v1.4"/></svg>`;
const artistNav=a=>navBar([["home","LOVE",NAV.love],["whisper",WHISPER_NAME,NAV.tie],["foc","FOC",NAV.foc],["sns","SNS",NAV.sns],["live","MEET",NAV.meet],["me","ME",NAV.me]],a,{whisper:artistWhisperUnread(session().member),live:liveNow(session().member)||liveGuestOf(session().member)||coInvites(session().member).length?"dot":0});

/* ---------- 粉絲：通知頁 ---------- */
const NK={tour:["TOUR","#10B981"],news:["NEWS","#0EA5E9"],core:["FEST","#F472B6"],post:["POST","#C7AEFF"],comment:["COMMENT","#93C5FD"],live:["LIVE","#FB7185"],whisper:[WHISPER_NAME,"#8843FB"],event:["EVENT","#F59E0B"]};
function notifMsg(n){
  if(n.self) return n.text;
  const m=MEMBERS[n.member], nm=m?artName(n.member,n.kind==="live"?"live":n.kind==="whisper"?"tie":["acomment","post","comment"].includes(n.kind)?"cm":"feed"):"";   /* 11/23 社群裡的貼文／留言通知用他們在社群改過的名字 */
  if(n.kind==="core") return (nm?nm+" ":"")+n.text;
  if(n.kind==="news") return "📰 "+n.text;
  if(n.kind==="tour") return `✈️ ${nm}：${n.text}`;
  if(n.kind==="bday") return `🎂 今天是 ${nm} 的生日。留下生日祝福吧！`;
  if(n.kind==="acomment"){ const hm=MEMBERS[n.host]?artName(n.host,"cm"):nm; return `💬 ${nm}在 ${hm} 的貼文中發表了留言：${n.text}`; }
  if(n.kind==="live"&&n.guest){ const gn=MEMBERS[n.guest]?artName(n.guest,"live"):""; return `🔴 ${gn}已參與${nm}的直播：${n.text}`; }
  return {post:`📝 ${nm}發表了貼文：${n.text}`,comment:`💬 ${nm}回覆了你的留言：${n.text}`,live:n.liveReply?`💬 ${nm}${n.text}`:`🔴 ${nm}已開始直播：${n.text}`,whisper:`${(()=>{ try{ return (tieSet(n.member)||{}).chatName||nm; }catch(e){ return nm; } })()} 傳了 ${WHISPER_NAME} 給你：${String(n.text||"").split(NICK_TK).join(nickFor(n.member)).split("{愛稱}").join(nickFor(n.member))}`,event:`${nm} 公布了新活動：${n.text}`}[n.kind]||n.text;
}
/* 出道／回歸預告：出道日、回歸日一到就從置頂公告和 FEST 橫幅拿掉（管理員的公告紀錄還在） */
function annPre(a){ const t=String(a.text||""); if(a.pre==="db"||/出道預告｜/.test(t)){ const x=getDebut().find(y=>(a.ref&&y.id===a.ref)||y.annId===a.id)||getDebut().find(y=>t.includes(`「${y.name}」`)); return {k:"db",day:x&&x.status==="pre"?x.day:0,rel:x&&x.status==="pre"?dbRelAt(x):0}; }
  if(a.pre==="cb"||/回歸預告｜/.test(t)){ const P=getMShow().pre||[], p=P.find(y=>y.id===a.ref)||P.find(y=>t.includes(`《${y.title}》`)); return {k:"cb",day:p?p.day:0,rel:p?cbRelAt(p):0}; } return null; }
const annOn=p=>{ const r=p.rel||p.day; return r>Date.now()&&p.day-Date.now()<=7*864e5; };   /* 出道／回歸前 7 天內才看得到 */
const annLive=()=>getAnns().filter(a=>{ const p=annPre(a); return !p||annOn(p); });
const preAnns=()=>getAnns().map(a=>({a,p:annPre(a)})).filter(x=>x.p&&annOn(x.p)).sort((x,y)=>x.p.day-y.p.day);
function preBanner(){ const L=preAnns(); if(!L.length) return ""; return `<div class="pre-bn">${L.map(({a,p})=>`<button data-a="preAnn" data-id="${a.id}">${a.img?`<span class="pre-bi" style="background-image:url('${esc(a.img)}')"></span>`:""}<b>📢 即將${p.k==="db"?"出道":"回歸"}</b><span>${esc(String(a.text).replace(/^\S+\s*(出道|回歸)預告｜/,""))}</span><em>D-${dLeft(p.day)}</em></button>`).join("")}</div>`; }
/* 置頂大卡：左右滑換一則（每張一樣高），下面的點點跟著滑；每 5 秒自動換下一則 */
function pinnedHtml(){
  const PH=S.get(PIN_HIDE,{})||{}, anns=[...annLive(),...coPinList().filter(x=>!PH[x.id]).sort((a,b)=>b.ts-a.ts)]; if(!anns.length) return "";   /* HAECHU 平台公告永遠排最前面，公司官方貼文接在後面 */
  const N=anns.length;
  return `<div id="pinWrap" class="pin-w"><span class="nz-pill">📌 平台重要置頂公告</span>
    <div class="pin-trk" id="pinTrk">${anns.map((a,i)=>`<div class="pin-card"><div class="pin-top"><span><i class="pin-dot"></i>NOTICE 公告（${i+1}/${N}）</span><i class="pin-ping"></i></div>
      ${a.img?`<span class="pin-img" style="background-image:url('${esc(a.img)}')"></span>`:""}<p>${typeof capRich==="function"?capRich(a.text):esc(a.text)}</p><div class="pin-foot"><span>${ago(a.ts)}</span></div></div>`).join("")}</div>
    ${N>1?`<div class="pin-dots">${anns.map((_,k)=>`<i class="${k===0?"on":""}"></i>`).join("")}</div>`:""}
    <div class="nz-div"></div></div>`;
}
const pinStep=t=>{ const c=t.children; return c.length>1?c[1].offsetLeft-c[0].offsetLeft:Math.max(1,t.clientWidth); };   /* 一張卡＋間距 */
const pinIdxNow=t=>Math.round(t.scrollLeft/pinStep(t));
function refreshPin(){ const t=document.getElementById("pinTrk"); if(!t) return; const n=t.children.length; if(n<2) return; const i=(pinIdxNow(t)+1)%n; t.scrollTo({left:i*pinStep(t),behavior:"smooth"}); }
let pinTouchT=0; document.addEventListener("touchstart",e=>{ if(e.target.closest&&e.target.closest("#pinTrk")) pinTouchT=Date.now(); },{passive:true});
document.addEventListener("scroll",e=>{ const t=e.target; if(!t||t.id!=="pinTrk") return; const i=pinIdxNow(t); t.parentNode.querySelectorAll(".pin-dots i").forEach((d,j)=>d.classList.toggle("on",i===j)); },true);
setInterval(()=>{ if(document.hidden||Date.now()-pinTouchT<8000) return; if(route().sub==="notifications"||document.querySelector(".artn-pin")) refreshPin(); },5000);
/* 點一則通知要去哪裡（通知頁、手機推播點進來都用這個，去的地方一樣） */
function nfAttrs(n){ if(n.rwd) return `data-a="rwdGo"`; if(/^等級下降：/.test(n.text||"")) return `data-a="uniGo" data-v="#/admin?tab=lvdown"`;
  const act=n.kind==="tour"?"openTour":n.kind==="news"?"openNews":n.kind==="core"?"goCore":n.kind==="whisper"?"openChat":n.kind==="live"?"openLive":n.kind==="event"?"openEvent":"openPost";
  const go=n.kind==="bday"||n.kind==="letter";   /* 粉絲信被藝人讀了：點了回那個團的社群 */
  return `data-a="${go?"gOpen":act}" data-v="${go?esc(n.group||""):""}" data-ek="${esc(n.evKind||"")}" data-ev="${esc(n.eventId||"")}" data-lv="${esc(n.liveId||"")}" data-m="${esc(n.member||"")}" data-id="${esc(n.postId||n.newsId||n.tourId||"")}" data-c="${esc(n.commentId||"")}"`; }
/* 1/1 重做：不要一則一個大框。分「新的／今天／昨天／之前」，誰＋做了什麼＋內容分開；同一個人連續傳的 TIE 收成一列 */
const NF_I={tie:'<path d="M12 4c5 0 8.5 3 8.5 7S17 18 12 18c-.9 0-1.8-.1-2.6-.3L5 20l1-3.7C4.400 15 3.500 13.100 3.500 11 3.500 7 7 4 12 4z"/>',post:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',cm:'<path d="M5 5h14v10H11l-4 4v-4H5z"/>',live:'<circle cx="12" cy="12" r="3.500"/><path d="M6.500 6.500a8 8 0 0 0 0 11M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',star:'<path d="M12 4l2.400 5 5.600.700-4.100 3.900 1 5.500L12 16.400 7.100 19.100l1-5.500L4 9.700 9.600 9z"/>',news:'<path fill-rule="evenodd" d="M6 4h12a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 18 20H6a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 6 4zM7.500 7.500v2h9v-2zM7.500 11.500v1.600h9v-1.600zM7.500 15v1.600h5.500V15z"/>'};
const NF_K={whisper:["tie","#8B5CF6"],post:["post","#3B82F6"],comment:["cm","#14A06F"],acomment:["cm","#14A06F"],live:["live","#E5484D"],event:["star","#E08A00"],tour:["star","#0E9F8A"],bday:["star","#E0559A"],news:["news","#444A57"],core:["star","#6B7280"]};
function nfPart(n){ const m=MEMBERS[n.member], cut=x=>String(x||"").replace(/^[^\p{L}\p{N}「《【(（]+/u,"").trim()||String(x||""), nm=m?artName(n.member,n.kind==="live"?"live":n.kind==="whisper"?"tie":["acomment","post","comment"].includes(n.kind)?"cm":"feed"):"";
  if(n.kind==="whisper"){ let w=nm; try{ w=(tieSet(n.member)||{}).chatName||nm; }catch(e){} return [w,"",String(n.text||"").split(NICK_TK).join(nickFor(n.member)).split("{愛稱}").join(nickFor(n.member))]; }
  const g=groupOf(n.group); if(n.self||(n.kind==="core"&&!nm)) return [g?g.name:APP_NAME,"",cut(n.text)];
  if(n.kind==="core") return [nm,"",cut(n.text).split(nm).join("").trim()||n.text]; if(n.kind==="news") return [g?g.name:APP_NAME,"新聞",n.text]; if(n.kind==="tour") return [nm||(g&&g.name)||APP_NAME,"世巡",n.text]; if(n.kind==="bday") return [nm,"今天生日","留下生日祝福吧"];
  if(n.kind==="acomment"){ const h=MEMBERS[n.host]?artName(n.host,"cm"):""; return [nm,h&&n.host!==n.member?`在 ${h} 的貼文留言`:"留言了",n.text]; }
  if(n.kind==="live"){ if(n.guest) return [MEMBERS[n.guest]?artName(n.guest,"live"):nm,`加入 ${nm} 的直播`,n.text]; return n.liveReply?[nm,"在直播回覆了你",(String(n.text||"").match(/「([\s\S]*)」/)||[0,n.text])[1]]:[nm,"開始直播了",n.text]; }
  return [nm||(g&&g.name)||APP_NAME,{post:"發了貼文",comment:"回覆了你的留言",event:"公布了新活動"}[n.kind]||"",n.text||""]; }
const nfTime=ts=>{ const s=(Date.now()-ts)/1000, d=new Date(ts); return s<60?"剛剛":s<3600?`${Math.floor(s/60)} 分鐘前`:dayStart(ts)>=dayStart(Date.now())-864e5?timeHM(ts):`${d.getMonth()+1}/${d.getDate()}`; };
function nfRow(L){ const n=L[0], m=MEMBERS[n.kind==="live"&&n.guest?n.guest:n.member], g=groupOf(n.group||(m&&m.group)), p0=n.postId&&getPosts().find(x=>x.id===n.postId), th=p0&&!postLocked(p0)&&(p0.media||[])[0], [who,act,tx]=nfPart(n), [ic,co]=NF_K[n.kind]||NF_K.core;   /* 私密／Membership 沒解鎖：通知不露照片 */
  return `<button class="nf" ${nfAttrs(n)}><span class="nf-av"><i style="background:${m?grad(m.g):g?grad(g.g):"var(--ink)"}">${m?mAvIn(n.kind==="live"&&n.guest?n.guest:n.member):esc(ini(g?g.name:APP_NAME))}</i><em style="background:${co}"><svg viewBox="0 0 24 24" fill="currentColor">${NF_I[ic]}</svg></em></span>
    <span class="nf-x"><span class="nf-h"><b>${esc(who)}</b>${m&&!n.self?`<i class="nf-v">${I.verified}</i>`:""}<time>${nfTime(n.ts)}</time></span>${act?`<small>${esc(act)}</small>`:""}<p>${esc(tx)}</p>${L.length>1?`<small class="nf-n">還有 ${L.length-1} 則</small>`:""}</span>${th?`<span class="nf-th"><img data-mid="${esc(th.kind==="video"?th.thumb||"":th.mid)}" alt=""></span>`:""}</button>`; }
function viewNotifs(){ const f=followed(), all=notifShown();
  /* 進來那一刻還沒看過的，先記下來放在「新的」；記完才標成已讀 */
  if(!ui.nfNew||Date.now()-(ui.nfNewT||0)>3e5) ui.nfNew=new Set(); if(hasUnread()){ const sn=S.get(K.ntSeen,null); if(Array.isArray(sn)){ const q=new Set(sn); all.forEach((n,i)=>{ if(i<100&&!q.has(n.id)) ui.nfNew.add(n.id); }); } ui.nfNewT=Date.now(); setTimeout(markAllRead,0); }
  const list=(ui.notifFilter==="all"?all:all.filter(n=>n.group===ui.notifFilter)).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)), groups=f.map(groupOf).filter(Boolean), D0=dayStart(Date.now()), sec=n=>ui.nfNew.has(n.id)?0:n.ts>=D0?1:n.ts>=D0-864e5?2:3, S0=[[],[],[],[]];
  list.forEach(n=>{ const A=S0[sec(n)], l=A[A.length-1]; if(l&&n.kind==="whisper"&&l[0].kind==="whisper"&&l[0].member===n.member&&l[l.length-1].ts-n.ts<6*36e5) l.push(n); else A.push([n]); });
  return `<header class="top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">通知</div><button class="icon-btn" data-a="settings" aria-label="通知設定">${I.gear}</button></div></header>
    <main class="page nfp">${groups.length>1?`<nav class="nf-tabs"><button class="${ui.notifFilter==="all"?"on":""}" data-a="nf" data-v="all">全部</button>${groups.map(g=>`<button class="${ui.notifFilter===g.id?"on":""}" data-a="nf" data-v="${g.id}">${esc(g.name)}</button>`).join("")}</nav>`:""}
      ${pinnedHtml()}
      ${HB_ON&&ui.pushChk&&!ui.pushOn&&!(typeof pushSupported==="function"&&pushSupported()&&Notification.permission==="granted")?`<button class="btn btn-soft btn-block" style="margin:0 0 12px" data-a="pushToggle">開啟手機通知</button>`:""}
      ${S0.map((L,i)=>L.length?`<section class="nf-s${i?"":" new"}"><h3>${["新的","今天","昨天","之前"][i]}</h3>${L.map(nfRow).join("")}</section>`:"").join("")||`<p class="nf-no">還沒有通知</p>`}
      ${list.length?`<button class="nf-clr" data-a="notifClear">清除所有通知</button>`:""}</main>`; }
function openSettings(){
  const s=getSettings();
  const row=(k,t,d)=>`<div class="row"><div class="lbl"><b>${t}</b><span>${d}</span></div><button class="sw" role="switch" aria-checked="${s[k]}" aria-label="${t}" data-a="toggleSet" data-k="${k}"></button></div>`;
  setLayer(`<div class="scrim" data-a="closeLayer"><div class="sheet" role="dialog" aria-label="通知設定">
    <div class="grab"></div><h3>通知設定</h3><p>關掉的類型不會再通知你</p>
    ${HB_ON?`<div class="row"><div class="lbl"><b>手機通知</b><span>像 App 一樣在手機上跳通知</span></div><button class="sw" role="switch" aria-checked="${!!ui.pushOn}" aria-label="手機通知" data-a="pushToggle"></button></div>`:""}
    ${row("post","新貼文","追蹤的藝人發文時")}
    ${row("comment","留言回覆","藝人回覆你的留言時")}
    ${row("whisper",WHISPER_NAME+" 訊息","你訂閱的成員傳 "+WHISPER_NAME+" 訊息時")}
    ${row("live","直播開始","追蹤的藝人開播時")}
    ${row("event","新活動","追蹤的藝人公布演唱會、簽售、見面會等活動時")}
    <button class="btn btn-soft btn-block" style="margin-top:14px" data-a="closeLayer">完成</button>
  </div></div>`,"nset");
}
