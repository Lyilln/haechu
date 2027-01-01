/* ===== 我的動態（仿 Weverse My Feed）：新 TIE → 最新公告 → 重要行程 → 藝人動態 ===== */
/* 新 TIE 推薦：你追蹤的團裡、還沒有 TIE 券的成員（全部都有就不顯示） */
/* 只有藝人「今天真的傳過 TIE」才出現；不推薦你自己 */
function feedDMs(){ const f=followed(), W=getWhispers(), now=Date.now();
  return Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&f.includes(MEMBERS[id].group)&&!isActive(id)&&!isSelfGid(MEMBERS[id].group)).map(id=>{ const l=W.filter(w=>w.member===id&&w.from==="artist"&&!w.welcome&&!w.to).pop(); return l&&now-l.ts<864e5?{id,ts:l.ts}:null; }).filter(Boolean).sort((a,b)=>b.ts-a.ts); }
/* 撤下的團體公告：記編號＋MV 編號（同步到每支手機），自動公告不會再補回來，別支手機的舊資料也蓋不回來 */
const GN_GONE="daisuki_gn_gone";
const gnGone=()=>S.get(GN_GONE,{})||{};
const gnIsGone=n=>{ const G=gnGone(); return !!(n&&(G[n.id]||(n.mv&&G["mv:"+n.mv]))); };
const getGNotices=()=>S.get(K.gNotices,[]).filter(n=>groupOf(n.group)&&!gnIsGone(n)).sort((a,b)=>b.ts-a.ts);
/* 12/2 新 TIE 推薦每 5 秒自動換下一位（淡出淡入，不用按按鈕） */
function mfDmIn(d){ const m=MEMBERS[d.id], g=groupOf(m.group); return `
      <div class="mf-dm-top"><span class="av mf-av" style="background:${grad(m.g)}">${mAvIn(d.id,"tie")}</span><div class="mf-dm-i"><b>${esc(m.name)} ${I.verified}</b><small>${g&&!g.solo?esc(g.name)+" · ":""}${ago(d.ts)}</small>
      <button class="mf-lock" data-a="tieIntro" data-m="${d.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>立即查看是什麼內容吧！</button></div></div>`; }
setInterval(()=>{ try{ const el=document.getElementById("mfDm"); if(!el||document.hidden) return; const dms=feedDMs(); if(dms.length<2) return; const r=el.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
  ui.dmIdx=(ui.dmIdx||0)+1; el.classList.add("mf-swp"); setTimeout(()=>{ if(!el.isConnected) return; el.innerHTML=mfDmIn(dms[ui.dmIdx%dms.length]); el.querySelector(".mf-dm-top").classList.add("mf-in"); void el.offsetWidth; el.classList.remove("mf-swp"); requestAnimationFrame(()=>{ const t=el.querySelector(".mf-dm-top"); if(t) t.classList.remove("mf-in"); }); },260); }catch(e){} },5000);
function myFeedTop(){
  const dms=feedDMs(), f=followed(), ns=getGNotices().filter(n=>f.includes(n.group)&&!n.mv).slice(0,6); let h="";   /* MV 公開的自動公告不放這裡：下面「公司官方公告」已經有 MV */
  if(dms.length){ const d=dms[(ui.dmIdx||0)%dms.length];
    h+=`<h2 class="mf-h">有新 ${WHISPER_NAME} 喔！</h2><section class="card mf-dm" id="mfDm">${mfDmIn(d)}</section>`; }
  /* 11/18「最新公告」不放 LOVE 了（她不要） */ if(ns.length&&false) h+=`<h2 class="mf-h">最新公告</h2><div class="hl mf-ann">${ns.map((n,i)=>{const g=groupOf(n.group);return `<button class="hl-i ${i?"":"on"} card mf-an" data-a="gnOpen" data-v="${n.id}"><span class="mf-an-ic" style="background:${grad(g.g)};color:#fff">${esc(ini(g.name))}</span><span class="mf-an-b"><b>${esc(g.name)}</b><small>${esc(n.title)}</small></span><em>${ago(n.ts)}</em></button>`}).join("")}</div>`;
  return h;
}
function openGNotice(id){ const n=getGNotices().find(x=>x.id===id); if(!n) return; const g=groupOf(n.group);
  setLayer(`<div class="tiei gn-page"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>公告</b><span class="sh-sp"></span></header>
    <div class="tiei-body"><div class="gn-g"><span class="av sm g-ico" style="background:${grad(g.g)}">${gIcoIn(g)}</span>${esc(g.name)}</div><h2 class="gn-t">${esc(n.title)}</h2><small class="gn-d">${evWhen(n.ts)}</small><div class="gn-c">${esc(n.body).replace(/\n/g,"<br>")}</div></div></div>`,"gn"); }
/* TIE 介紹頁（仿 Weverse DM 訂閱頁）：勾選同意 → 開始 TIE（接到原本的購買流程） */
function openTieIntro(mid){ if(MEMBERS[mid]&&isSelfGid(MEMBERS[mid].group)){ toast(selfBuyMsg()); return; } const m=MEMBERS[mid], g=groupOf(m.group), mn=tieFree(mid)?0:Math.min(...PLANS.map(p=>p.pts)), c=WHISPER_NAME;
  const F=[["與藝人即時交流","隨時查看最愛藝人發送的豐富日常。",`<div class="tf-chat"><i>${esc(artName(mid,"tie"))}</i><u>你好</u><u>在忙嗎？</u></div>`],
    ["匯聚藝人的每個瞬間","藝人傳來的照片和影片，都會留在聊天室裡。",`<div class="tf-media"><span>▶</span><span>∿</span><span>▶</span></div>`],
    ["隨時傳達我的心意","藝人說完話之後，你也可以回覆她／他。",`<div class="tf-send"><em>按時吃飯！</em><u>💜💜💜</u></div>`],
    ["共度時間越久，字數越多","訂閱天數到了紀念日，能傳的字數就變多。",`<div class="tf-days"><b>1～49 天</b><em>30 字</em><b>50 天</b><em>50 字</em><b>100 天</b><em>100 字</em><b>365 天</b><em>365 字</em></div>`]];
  setLayer(`<div class="tiei" data-m="${mid}"><header class="tiei-top"><span class="sh-sp"></span><span class="sh-sp"></span><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${XI}</button></header>
    <div class="tiei-body">
      <div class="tiei-hero"><span class="av tiei-av" style="background:${grad(m.g)}">${mAvIn(mid,"tie")}</span><b>${esc(artName(mid,"tie"))}</b><small>${gTag(g)}${c} 券</small><em>${mn?fmt(mn)+" 點起":"免費"}</em></div>
      <h3>訂閱後即可開始互動</h3>
      <div class="tiei-car" id="tieiCar">${F.map(x=>`<div class="tiei-f"><div class="tiei-mock">${x[2]}</div><b>${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div>
      <div class="tiei-dots">${F.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>
      <details class="tiei-note"><summary>注意事項</summary><ul>
        <li>${c} 券有效期間內，才能收到藝人的訊息、也才能回覆。</li>
        <li>券到期後，之前的對話會先收起來；重新購買後可以繼續聊天。</li>
        <li>藝人不一定每天傳訊息，也不保證會回覆你的每一則訊息。</li>
        <li>請不要截圖、錄影或外流聊天室內容，外流會被停權。</li>
        <li>購買使用的是 App 內的積分，不會另外收費。</li></ul></details>
    </div>
    <footer class="tiei-foot"><label class="tiei-ok"><input type="checkbox" id="tieiChk"><span>已確認並同意所有注意事項</span></label><button class="btn btn-main btn-block" id="tieiGo" data-a="tieIntroGo" data-m="${mid}" disabled>開始 ${c}</button></footer></div>`,"tiei");
  const car=document.getElementById("tieiCar"); if(car) car.addEventListener("scroll",()=>{ const i=Math.round(car.scrollLeft/car.clientWidth); layer.querySelectorAll(".tiei-dots i").forEach((d,k)=>d.classList.toggle("on",k===i)); },{passive:true});
  const ck=document.getElementById("tieiChk"); if(ck) ck.addEventListener("change",()=>{ document.getElementById("tieiGo").disabled=!ck.checked; });
}
function seedGN(){ if(S.get(K.seedGN,false)) return; S.set(K.seedGN,true); const n=Date.now(), H=3600e3, L=[];
  GROUPS.forEach((g,i)=>{ L.push({id:"gn"+g.id+"1",group:g.id,title:`[NOTICE] ${g.name} 1st Mini Album 預購開跑`,body:`大家好，這裡是 ${g.name}。\n\n新專輯預購從今天開始，可以到 SHOP 購買。\n預購期間購買的專輯會附上隨機小卡一張。\n\n謝謝大家一直以來的支持 💜`,ts:n-(3+i*5)*H});
    L.push({id:"gn"+g.id+"2",group:g.id,title:`[公告] ${g.name} 官方應援法公開`,body:`${g.name} 主打歌的官方應援法公開！\n演唱會時記得跟著應援詞一起喊喔。`,ts:n-(30+i*7)*H}); });
  S.set(K.gNotices,L); }
function schedItems(){
  const f=followed(), now=Date.now(), D=864e5, it=[];
  Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&f.includes(MEMBERS[id].group)).forEach(id=>{ const d=bdayLeft(id); if(d!=null&&d<=30){ const w=S.get(K.bdayWish,{})[wishKey(id)]||{n:0}; it.push({ts:now+d*D,ic:"🎂",t:d===0?`今天是 ${MEMBERS[id].name} 的生日！`:`${MEMBERS[id].name} 的生日`,s:d===0?"今天":`倒數 ${d} 天・已有 ${fmt(w.n)} 位粉絲送出祝福`,btn:`<button class="mf-wish ${w.mine?"on":""}" data-a="wish" data-m="${id}">${w.mine?"已送出 💜":"送出祝福"}</button>`}); } });
  getConcerts().filter(c=>!c.ended&&c.endTs>now&&f.includes(c.gid)).forEach(c=>it.push({ts:c.startTs,ic:"🎤",t:`${groupOf(c.gid).name}・${c.title}`,s:c.startTs<=now?"演唱會進行中":"演唱會・"+evWhen(c.startTs)}));
  getPlans().filter(p=>f.includes(p.group)&&MEMBERS[p.member]).forEach(p=>it.push({ts:p.ts,ic:"📡",t:`${artName(p.member,"feed")}・${p.title}`,s:"直播預告・"+evWhen(p.ts)}));
  fsAll().filter(e=>f.includes(e.group)&&groupOf(e.group)&&e.id!=="fsshow"&&e.status!=="done").forEach(e=>it.push({ts:e.status==="open"&&e.closeTs?e.closeTs:(e.startTs||now),ic:"✍️",t:e.title,s:e.status==="live"?"簽售進行中":e.status==="open"&&e.closeTs?`簽售報名到 ${fsWhen(e.closeTs)}`:"簽售"}));
  if(ranked(curWeek())&&getMShow().songs.length) SHOWS.filter(x=>!showEnded(x.id)).forEach(x=>it.push({ts:showEndTs(x.id),ic:"⚡",t:`${x.name} 投票結束`,s:showEndTxt(x.id)}));   /* 每個節目的投票結束時間 */
  return it.sort((a,b)=>a.ts-b.ts);
}
function openSched(){ ui.schedOpen=true; const it=schedItems();
  setLayer(`<div class="t-sheet-w" data-a="tCloseLayer"><div class="t-sheet mf-sh" role="dialog" aria-label="重要行程"><div class="grab"></div><h3>不容錯過的重要行程</h3>
    ${it.length?it.map(x=>`<div class="mf-si"><span class="mf-si-ic">${x.ic}</span><span class="mf-si-b"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${x.btn||""}</div>`).join(""):`<p class="me-none">最近沒有排定的行程</p>`}
  </div></div>`,"sched"); }

/* ===== 探索：我的社群 → 新團橫幅 → 全部社群 → 你可能也會喜歡 ===== */
const grpMembers=gid=>{ try{ const g=groupOf(gid); if(g&&g.mems) return g.mems.filter(m=>MEMBERS[m]); }catch(e){} return Object.keys(MEMBERS).filter(id=>MEMBERS[id].group===gid&&!MEMBERS[id].official); };   /* 12/21 小分隊／成員 SOLO：成員記在團的 mems */
const grpLastPost=gid=>getPosts().filter(p=>p.group===gid&&!p.hidden).reduce((m,p)=>Math.max(m,p.ts),0);
const grpUnseen=gid=>grpLastPost(gid)>((S.get(K.grpSeen,{}))[gid]||0);
function exploreTop(){
  const fa=followed(), cat=ui.exCat||"all", mine=GROUPS.filter(g=>fa.includes(g.id));
  const ban=GROUPS.filter(g=>gNew(g)&&!fa.includes(g.id)&&grpMembers(g.id).length);
  const all=GROUPS.filter(g=>grpMembers(g.id).length).filter(g=>cat==="all"||(cat==="solo"?grpMembers(g.id).length===1:cat==="group"?grpMembers(g.id).length>1:gNew(g)));
  const shown=ui.exAll?all:all.slice(0,4);
  return `<label class="ex-srch">${I.search||"🔍"}<input id="exQ" placeholder="輸入文字" autocomplete="off"></label>
    ${mine.length?`<h2 class="mf-h">我的社群</h2><div class="ex-my">${mine.map(g=>`<button class="ex-mg" data-a="gOpen" data-v="${g.id}"><i style="background:${grad(g.g)}">${gIcoIn(g)}${grpUnseen(g.id)?"<em></em>":""}</i><small>${esc(g.name)}</small></button>`).join("")}</div>`:""}
    ${ban.length?`<div class="ex-ban" id="exBan">${ban.map(g=>`<button class="ex-b" data-a="gOpen" data-v="${g.id}" style="background:${grad(g.g)}"><b>OPEN! ${esc(g.name)}</b><small>立即前往查看</small><span>${esc(ini(g.name))}</span></button>`).join("")}</div>${ban.length>1?`<div class="tiei-dots ex-dots">${ban.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`:""}
    <h2 class="mf-h">全部社群</h2>
    <div class="ex-cat">${[["all","全部"],["group","Group"],["solo","Solo"],["new","New"]].map(([k,l])=>`<button class="${cat===k?"on":""}" data-a="exCat" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="ex-list">${shown.map(g=>{const ms=grpMembers(g.id).map(id=>MEMBERS[id].name), on=fa.includes(g.id);   /* 社群外面一律顯示藝名（個人社群改的名字只在個人社群裡） */return `<div class="ex-g" data-q="${esc(nz(g.name+" "+ms.join(" ")+" "+grpMembers(g.id).map(id=>artName(id,"feed")+" "+artName(id,"tie")).join(" ")))}"><button class="ex-gi" data-a="gOpen" data-v="${g.id}"><i style="background:${grad(g.g)}">${gIcoIn(g)}</i><span><b>${esc(g.name)}${gNew(g)?' <em class="ex-new">NEW</em>':""}</b><small>${esc(ms.slice(0,5).join("・"))}${ms.length>5?` +${ms.length-5}`:""}</small></span></button>${on?`<button class="ex-btn on" data-a="gOpen" data-v="${g.id}">前往</button>`:`<button class="ex-btn" data-a="gJoin" data-v="${g.id}">加入</button>`}</div>`}).join("")}${(()=>{ const N=typeof npcExRows==="function"?npcExRows(cat):[]; return N.slice(0,ui.exAll?N.length:Math.max(0,4-shown.length)).join(""); })()}</div>
    ${all.length+(typeof npcExRows==="function"?npcExRows(cat).length:0)>4?`<button class="ex-more" data-a="exAll">${ui.exAll?"收起":"查看全部社群 ›"}</button>`:""}`;
}
/* 搜尋：直接在全部社群裡篩選（不重畫，才不會收鍵盤） */
document.addEventListener("input",e=>{ const t=e.target; if(!t.classList||!t.classList.contains("fd-in")) return; const M=S.get(K.fandom,{}); M[t.dataset.g]=t.value.trim(); S.set(K.fandom,M); });
document.addEventListener("focusin",e=>{ const t=e.target; if(t.id!=="win") return; const m=route().m; if(m&&isActive(m)&&!tieAgreed(m)){ t.blur(); openTieAgree(m); } });
document.addEventListener("input",e=>{ if(e.target.id==="cpw") ui.composePw=e.target.value; });
document.addEventListener("input",e=>{ const t=e.target, id=t.id;
  if(id==="cwTxt"){ const b=document.getElementById("cwOk"); if(b) b.disabled=!t.value.trim()&&!(ui.cwImgs||[]).length; }
  else if(id==="meNick"||id==="meIntro"){ const n=document.getElementById(id+"N"); if(n) n.textContent=t.value.length; ui.meDraft={nick:(document.getElementById("meNick")||{}).value,intro:(document.getElementById("meIntro")||{}).value}; }
  else if(id==="cmQ") cmSearchRun(t.dataset.g,t.value); });
document.addEventListener("input",e=>{ if(e.target.id!=="exQ") return; const q=nz(e.target.value.trim());
  if(q&&!ui.exAll){ ui.exAll=true; ui.exQ=q; render(); const i=document.getElementById("exQ"); if(i&&i!==e.target){ i.value=e.target.value; i.focus(); } }
  document.querySelectorAll(".ex-g").forEach(r=>r.hidden=!!q&&!r.dataset.q.includes(q)); });
document.addEventListener("scroll",e=>{ const b=e.target; if(!b||b.id!=="exBan") return; const i=Math.round(b.scrollLeft/b.clientWidth); document.querySelectorAll(".ex-dots i").forEach((d,k)=>d.classList.toggle("on",k===i)); },true);
document.addEventListener("scroll",e=>{ const b=e.target; if(!b||b.id!=="spBan") return; const n=b.children.length, k=Math.round(b.scrollLeft/Math.max(1,b.clientWidth)), c=document.getElementById("spCnt"), th=document.getElementById("spThumb"); if(c) c.textContent=String(k+1).padStart(2,"0"); if(th) th.style.transform=`translateX(${k*100}%)`; },true);
function openGroup(gid){ if(groupOf(gid)){ layer.innerHTML=""; ui.cmFeed=ui.cmMed=ui.cmVc=ui.mpTab=ui.abOpen=null; ui.shopCat="all"; navTo(grpHash(gid)); window.scrollTo(0,0); return; } }
