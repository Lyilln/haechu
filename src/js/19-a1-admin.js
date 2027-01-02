/* HAECHU｜管理員一體化、藝人端 */
/* =========================================================
   管理員一體化：管理員＝藝人（自己的藝人身分）＋粉絲，不用切換
   ・底部選單跟粉絲端一樣：LOVE、MEET、TIE、FEST、SHOP、ME
   ・每頁就是粉絲看到的畫面；藝人和管理員能做的事，放成一兩個「入口」
   ・發動態（永遠用自己的藝人身分）和發公告（HAECHU官方）是兩個分開的入口，不會發錯
   ・畫面路由還是 #/fan、#/artist、#/admin，但管理員在三者之間自動切，不用手動切換
   ========================================================= */
   // 管理員的藝人身分＝在「藝人與團」把自己加進團的那位成員；還沒加就沒有
const isUni=()=>{ const s=session(); return !!(s&&s.uni); };
const uniMe=()=>{ const s=session(); if(!s) return ""; const a=ACCOUNTS[s.email], m=(a&&a.member)||s.home; return m&&MEMBERS[m]?m:""; };
const UNI_ROUTE={home:"#/fan",live:"#/fan?tab=live",whisper:"#/fan?tab=whisper",core:"#/fan?tab=core",sns:"#/fan/sns",shop:"#/fan?tab=shop",me:"#/fan?tab=me"};
function uniActive(){ const r=route();
  if(r.role==="fan") return r.tab||"home";
  if(r.role==="artist") return ({home:"home",live:"live",whisper:"whisper",foc:"core",points:"me"})[r.tab||"home"]||"home";
  const t=r.tab||""; if(t==="foc") return "core"; if(t==="shopadm"||t==="albums"||r.sub==="themes"||r.sub==="thedit") return "shop"; if(t==="reports"||t==="posts"||t==="announce") return "home"; return "me"; }
const uniTodo=()=>({rep:openReports().length,th:getThemes().filter(t=>t.status==="pending").length,live:getLives().filter(l=>!l.endTs&&l.member!==uniMe()).length});
/* 選單圖示：沒選中是線條、選中變實心（同一個形狀） */
const UNI_SV=(o,f)=>`<span class="ui-ic"><svg class="o" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${o}</svg><svg class="f" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${f||o}</svg></span>`;
const UNI_IC={
  home:UNI_SV(`<path d="M12 20.2s-7.6-4.6-7.6-10.3A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.6 2.7c0 5.7-7.6 10.3-7.6 10.3z"/>`),
  live:UNI_SV(`<rect x="3.5" y="5.5" width="17" height="13" rx="3.4"/><path d="m10.4 9.4 4.4 2.6-4.4 2.6z"/>`,`<path fill-rule="evenodd" d="M6.9 5.5h10.2a3.4 3.4 0 0 1 3.4 3.4v6.2a3.4 3.4 0 0 1-3.4 3.4H6.9a3.4 3.4 0 0 1-3.4-3.4V8.9a3.4 3.4 0 0 1 3.4-3.4zm3.5 3.9v5.2l4.4-2.6z"/>`),
  whisper:UNI_SV(`<path d="M6 5h12a2.6 2.6 0 0 1 2.6 2.6v7.2A2.6 2.6 0 0 1 18 17.4h-6.2L7.4 20.6v-3.2H6a2.6 2.6 0 0 1-2.6-2.6V7.6A2.6 2.6 0 0 1 6 5z"/><path d="M12 13.6s-2.8-1.6-2.8-3.4a1.5 1.5 0 0 1 2.8-.8 1.5 1.5 0 0 1 2.8.8c0 1.8-2.8 3.4-2.8 3.4z"/>`,`<path fill-rule="evenodd" d="M6 5h12a2.6 2.6 0 0 1 2.6 2.6v7.2A2.6 2.6 0 0 1 18 17.4h-6.2L7.4 20.6v-3.2H6a2.6 2.6 0 0 1-2.6-2.6V7.6A2.6 2.6 0 0 1 6 5zm6 8.6s2.8-1.6 2.8-3.4a1.5 1.5 0 0 0-2.8-.8 1.5 1.5 0 0 0-2.8.8c0 1.8 2.8 3.4 2.8 3.4z"/>`),
  core:UNI_SV(`<path d="M12 3.6l1.9 5.1 5.4.3-4.2 3.4 1.4 5.2L12 14.7l-4.5 2.9 1.4-5.2-4.2-3.4 5.4-.3z"/><path d="M19.4 16.6v3.2M17.8 18.2H21M4.6 17.2v2.4M3.4 18.4h2.4"/>`,`<path d="M12 3.6l1.9 5.1 5.4.3-4.2 3.4 1.4 5.2L12 14.7l-4.5 2.9 1.4-5.2-4.2-3.4 5.4-.3z"/><path d="M19.4 16.6v3.2M17.8 18.2H21M4.6 17.2v2.4M3.4 18.4h2.4" fill="none"/>`),
  shop:UNI_SV(`<path d="M5.6 8.4h12.8l-1.1 11.2a1.6 1.6 0 0 1-1.6 1.4H8.3a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 10.6V7.6a3 3 0 0 1 6 0v3"/>`,`<path d="M5.6 8.4h12.8l-1.1 11.2a1.6 1.6 0 0 1-1.6 1.4H8.3a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 8.4V7.6a3 3 0 0 1 6 0v.8" fill="none"/>`),
  me:UNI_SV(`<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c.8-3.8 3.6-5.6 7.2-5.6s6.4 1.8 7.2 5.6"/>`,`<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c.8-3.8 3.6-5.6 7.2-5.6s6.4 1.8 7.2 5.6z"/>`)};
function uniNav(a){ return navBar([["home","LOVE",UNI_IC.home],["whisper",WHISPER_NAME,UNI_IC.whisper],["core","FEST",UNI_IC.core],["sns","SNS",NAV.sns],["shop","SHOP",UNI_IC.shop],["me","ME",UNI_IC.me]],a,{whisper:nvMoon(fanWhisperUnread())}); }
/* 頁首：返回＋置中標題 */
const uniHead=(title,right="")=>`<header class="top uni-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">${title}</div>${right||'<span class="sh-sp"></span>'}</div></header>`;
/* FEST：活動（粉絲）／我的舞台（藝人）／管理（管理員），三段切換 */

/* 小圖示 */
const UI_S={pen:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>`,
  mega:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H7l6 4V4.5l-6 4H5.5A1.5 1.5 0 0 0 4 10z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>`,
  flag:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4.5h11.5l-2 4 2 4H5"/></svg>`,
  chev:`<svg class="uni-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>`};
/* ---------- 每一頁加上的入口 ---------- */

/* 把入口放進粉絲頁 */

/* ---------- 發公告：獨立的「HAECHU官方」表單＋發布前再確認 ---------- */
/* 1/1 她：扭蛋機、新年活動、卡包要怎麼公告 → 發公告裡放寫好的範本，點了就帶進去，可以再改 */
const ANN_TP=()=>{ const nx=clVolNow()+1, mo=clVolMonth(nx); return [
  ["扭蛋機","每月 1 號 21:00～24:00，扭蛋機開機\n\n同一場、同一位藝人的卡，湊到 5 張連號就能換 1 張扭蛋券。\n有券的人那段時間打開 App，扭蛋機會自己跳出來。\n\n獎品有積分、TIE 體驗券、8.5 折券，大獎是 1,000 積分。\n沒轉完的券會留到下個月。"],
  ["新年活動","새해 복 많이 받으세요\n\nHAECHU 新年活動 1/21～2/10\n在 FEST 進到過年客廳：\n・煮一碗年糕湯，送給喜歡的藝人\n・抓石子，跟大家比分數\n・每天挑一個紅包打開\n\n1/21 見"],
  [`${mo} 月卡包`,`PHOTOCARD COLLECTION Vol.${nx}・${mo} 月號\n\n${mo}/1 晚上 8 點，在各團的 SHOP 開賣\n一包 500 積分，隨機 3 張\n賣到 ${mo} 月底，之後就買不到了\n\n自己撕開，才知道抽到誰。`],
  ["藝人放小卡",`【給藝人】${mo} 月號卡包的小卡現在可以放了\n\n藝人端 → 我的 SHOP → 我的小卡 → COLLECTION → ${mo} 月號\n每人最多 3 張，再加 1 張 HIDDEN\n\n那團要滿 3 張，${mo}/1 晚上 8 點才會開賣。請在月底前放好。`],
  ["市場","小卡市場開放了\n\n在「卡冊」最上面的「市場」，用積分買賣小卡。\n・重複的卡可以賣掉，扣 5% 手續費\n・缺哪一張就貼出來找，有人上架會通知你\n・湊到 5 張連號，可以換扭蛋券"],
  ["SLAP 2","SLAP 2 開放了\n\n大老二，但喊到的數字要拍桌。\n在 FEST 地圖的 HOTEL，一個人就能玩。\n\n看你能爬到幾樓。"]]; };
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="annTp"]'); if(!t||!isAdminAcct()) return; uniAnnKeep(); ui.annDraft.body=ANN_TP()[+t.dataset.v][1]; uniAnnOpen(); });
function uniAnnOpen(){ const d=ui.annDraft||(ui.annDraft={to:"all",title:"",body:""});
  setLayer(`<div class="scrim" data-a="tCloseLayer"><div class="sheet ann-sh" role="dialog" aria-label="發公告"><div class="grab"></div>
    <div class="ann-who">${UI_S.mega}<b>HAECHU官方</b><small>這則會用官方名義發布</small></div>
    <span class="fld-lab">發給誰</span><div class="chips wrap"><button class="chip ${d.to==="all"?"on":""}" data-a="uniAnnTo" data-v="all">全部粉絲</button>${GROUPS.map(g=>`<button class="chip ${d.to===g.id?"on":""}" data-a="uniAnnTo" data-v="${g.id}">${esc(g.name)}</button>`).join("")}</div>
    ${d.to!=="all"?`<span class="fld-lab">標題</span><label class="field"><input id="annTi" placeholder="輸入文字" value="${esc(d.title)}"></label>`:""}
    ${d.to==="all"?`<span class="fld-lab">範本</span><div class="ann-tp">${ANN_TP().map((x,i)=>`<button data-a="annTp" data-v="${i}">${x[0]}</button>`).join("")}</div>`:""}
    <span class="fld-lab">內容</span><label class="field ann-ta"><textarea id="annBo" maxlength="${d.to==="all"?200:1000}" rows="4" placeholder="輸入文字">${esc(d.body)}</textarea></label>
    <button class="btn btn-block ann-go" data-a="uniAnnGo">以HAECHU官方發布</button>
    <button class="ann-mg" data-a="uniGo" data-v="#/admin?tab=announce">管理已發布的公告 ›</button></div></div>`,"ann"); }
const uniAnnKeep=()=>{ const d=ui.annDraft; if(!d) return; const ti=document.getElementById("annTi"), bo=document.getElementById("annBo"); if(ti) d.title=ti.value; if(bo) d.body=bo.value; };

/* ---------- 積分統計（每位藝人：收到、扣除、實得；粉絲端買的、藝人端的都算） ---------- */
const PT_T={tour:"世巡門票",tie:WHISPER_NAME+" 券",membership:"Membership",merch:"周邊",gacha:"抽卡",theme:"主題"};
function ptSince(){ const p=ui.ptP||"30"; return p==="all"?0:Date.now()-(+p)*864e5; }
function ptPeriodChips(){ const p=ui.ptP||"30"; return `<div class="seg2 pt-seg" style="--i:${["7","30","all"].indexOf(p)}"><i class="seg2-ind"></i>${[["7","7 天"],["30","30 天"],["all","全部"]].map(([k,l])=>`<button class="${p===k?"on":""}" data-a="ptP" data-v="${k}">${l}</button>`).join("")}</div>`; }
function pointsOf(mid,since){ const R=revenueOf(since), got=Math.round(R.byMember[mid]||0), sh=revShare(), fine=artFines(mid,since); return {got,cut:got-Math.round(got*sh/100),fine,net:Math.max(0,Math.round(got*sh/100)+fine)}; }
function viewPointsOne(mid){ const since=ptSince(), p=pointsOf(mid,since), m=MEMBERS[mid], sh=revShare(), ids=new Set([m.group]);
  const L=S.get(K.sales,[]).filter(x=>x.ts>=since&&((x.type==="tie"&&x.mid===mid)||(x.type!=="tie"&&x.gid&&ids.has(x.gid)))).slice(0,40);
  const share=x=>x.type==="tie"?x.pts:x.pts/Math.max(1,groupArtists(x.gid).length);
  /* 不是賣東西來的：粉絲身分賺的／花的、併進來的粉絲積分、罰款、藝人自己送餐車… 也要看得到 */
  const G=ptGrantsAll().filter(g=>g.mid===mid&&(String(g.id).startsWith("tqf2_")||g.art)&&(!since||g.ts>=since)), gp=G.reduce((s,g)=>s+Math.max(0,g.n||0),0), gm=G.reduce((s,g)=>s+Math.max(0,-(g.n||0)),0);
  const gT=g=>/^uf/.test(g.id)?"粉絲":/^tka_/.test(g.id)?"餐車":/^(tqf2_|fsn_|fsl_)/.test(g.id)?"罰款":/^fsr_/.test(g.id)?"退款":"調整";
  const rows=[...L.map(x=>saleRf(x)?({ts:x.ts,h:`<div class="pt-d"><span class="rev-t t-${x.type}">退款</span><p>${esc(saleLbl(x))}<small>${ago(x.ts)}</small></p><b>0</b></div><div class="pt-sub">已經全額退給粉絲，這筆不算分潤</div>`}):({ts:x.ts,h:`<div class="pt-d"><span class="rev-t t-${x.type}">${PT_T[x.type]||x.type}</span><p>${esc(saleLbl(x))}<small>${ago(x.ts)}</small></p><b>+${fmt(Math.round(share(x)*sh/100))}</b></div><div class="pt-sub">售價 ${fmt(Math.round(share(x)))} → 你的分潤 ${sh}%＝+${fmt(Math.round(share(x)*sh/100))}</div>`})),
    /* 同一天、同一個原因的調整併成一行（例：「重複計算的積分更正」×7），點開才看每一筆 */
    ...Object.values(G.reduce((A,g)=>{ const k=gT(g)+"|"+(g.why||"")+"|"+new Date(g.ts).toDateString(); (A[k]=A[k]||[]).push(g); return A; },{})).map(gs=>{ const g=gs[0], n=gs.reduce((t,x)=>t+(x.n||0),0), ts=Math.max(...gs.map(x=>x.ts));
      const one=x=>`<div class="pt-d"><span class="rev-t t-grant">${gT(x)}</span><p>${esc(x.why||"")}<small>${ago(x.ts)}</small></p><b class="${x.n<0?"neg":""}">${x.n<0?"−":"+"}${fmt(Math.abs(x.n||0))}</b></div>`;
      return {ts,h:gs.length<2?one(g):`<details class="pt-grp"><summary class="pt-d"><span class="rev-t t-grant">${gT(g)}</span><p><span>${esc(g.why||"")}<em class="pt-x">×${gs.length}</em></span><small>${ago(ts)}</small></p><b class="${n<0?"neg":""}">${n<0?"−":"+"}${fmt(Math.abs(n))}</b><i class="pt-chev"></i></summary>${gs.map(one).join("")}</details>`}; })].sort((a,b)=>b.ts-a.ts).slice(0,60);
  const mine=mid===(session()||{}).member||mid===uniMe(), solo=(groupOf(m.group)||{}).solo, who=mine?"你":"他", open=!!ui.ptOpen;
  return `<main class="page pt">${ptPeriodChips()}
    <section class="card pt-sum">${mine?`<div><span>帳戶餘額</span><b>${fmt(points())}</b></div>`:""}<div><span>藝人分潤</span><b class="pos">+${fmt(Math.round(p.got*sh/100))}</b></div><div><span>其他加減</span><b class="${gp-gm<0?"neg":""}">${gp-gm<0?"−":"+"}${fmt(Math.abs(gp-gm))}</b></div></section>
    <p class="pt-rule">藝人分潤：粉絲買${who}的東西，${who}拿售價的 ${sh}%（例：${WHISPER_NAME} 券售價 500 → 分潤 +${fmt(Math.round(500*sh/100))}）。${solo?"":`Membership、周邊、主題先算給整個團，再平均分給每一位。`}其他加減：試玩資金、舊積分併入、罰款、餐車這些，不是分潤。${mine?"帳戶餘額是你現在全部的積分。":""}</p>
    ${rows.length?`<button class="section-h pt-fold ${open?"open":""}" data-a="ptFold" aria-expanded="${open}">明細<span class="muted">${rows.length} 筆</span><span class="foc-fold-r">${open?"收起":"展開"}<svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></span></button>${open?`<section class="card pt-list">${rows.map(r=>r.h).join("")}</section>`:""}`:`<div class="section-h">明細</div><p class="me-none">這段時間還沒有積分</p>`}
  </main>`; }
/* 還沒有任何團：要團才能做的設定，先帶去新增團 */
const NOG_HTML=()=>`<div class="t-empty"><span class="t-empty-ico">${I.user}</span><p>還沒有藝人</p><button class="t-pill" data-a="uniGo" data-v="#/admin?tab=roster&p=new">新增藝人</button></div>`;
/* 帳號：所有帳號都由管理員建立；忘記密碼也由管理員重設 */
const ROLE_ZH={admin:"管理員",artist:"藝人",fan:"粉絲"};
/* 11/30 暱稱自動編號：一般粉絲帳號、暱稱是純數字的（管理員編的號）→ 照加入先後 0001 起；自己改過名字的不算、不動 */
const acNumAccs=()=>Object.entries(ACCOUNTS).filter(([k,a])=>a&&/^\d{1,5}$/.test(String(a.name||"").trim()))   /* 12/1 管理員、藝人帳號的編號也一起整理（之前只整理粉絲，所以 006、重複的 0002 沒被改到） */.sort((x,y)=>(x[1].cts||9e15)-(y[1].cts||9e15)||x[0].localeCompare(y[0]));
const acPad=n=>String(n).padStart(4,"0");
const acNickPlan=()=>acNumAccs().map(([k,a],i)=>({k,o:String(a.name).trim(),n:acPad(i+1)})).filter(x=>x.o!==x.n);
const acNumNext=()=>acPad(acNumAccs().length+1);
/* 12/7 帳號照自動暱稱編號排（0001、0002…），沒有編號的排後面；粉絲分成練習生和財富榜 */
const acNo=a=>{ const m=String((a||{}).name||"").match(/^\d{3,5}$/); return m?+m[0]:1e9; };
const acKind=(e,a)=>a.role==="admin"?"admin":a.role==="artist"?"artist":isWealth(e)?"fan":"tr";
const acKindLb={admin:"管理員",artist:"藝人",tr:"練習生",fan:"粉絲（財富榜）"};
/* 12/14 帳號列表直接看每個人「現在」的等級（照他現在的積分算，跟他自己 ME 看到的一樣） */
function acLevel(k,a){ try{ if(a.role==="admin"&&!a.member) return null; const m=a.member&&MEMBERS[a.member]?a.member:"";
  if(m){ const v=artLevel(m); return {code:v.code,p:v.p}; }
  let p=ptTraceNow(k,""); if(p==null) p=ptCurOf(k); if(p==null) p=ptTraceRows(k).tot;   /* 1/1 讀不到他自己的積分時，用他手機回報的；以前直接拿「加過的分」總和，沒扣掉花掉的，等級會算太高 */ p=Math.max(0,+p||0);
  if(isWealth(k)){ const w=wlAt(p); return {code:w.code,p}; }
  let li=0,si=0; LV_TBL.forEach(([,th],i)=>th.forEach((v,j)=>{ if(p>=v){ li=i; si=j; } })); if(li>0){ li=0; si=4; } return {code:lvCode(li,si),p}; }catch(e){ return null; } }
/* 12/26 每個帳號標建立時間：雲端的 created_at；沒有的話用 App 建帳號時自己記的那筆（只補不蓋） */
const ACTS="daisuki_acc_cts";
const acCts=(k,a)=>(a&&a.cts)||(S.get(ACTS,{})||{})[k]||0;
function acCtTx(k,a){ const t=acCts(k,a); if(!t) return "沒有建立時間紀錄"; const d=new Date(t), p=n=>String(n).padStart(2,"0"); return `${d.getFullYear()===new Date().getFullYear()?"":d.getFullYear()+"/"}${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())} 建立`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="acCopyDay"]'); if(!t) return; const L=calFilter("ac",Object.entries(ACCOUNTS),([k,a])=>acCts(k,a)).sort((x,y)=>acCts(...x)-acCts(...y)), v=L.map(([k,a],i)=>`${i+1}. ${acctUser(k)}（${a.name||"沒有暱稱"}）${acCtTx(k,a)}`).join("\n"); (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast(`複製了 ${L.length} 個帳號`),()=>toast("沒有複製成功，請截圖")); });
function viewAccounts(){ hbProfilesNow(); const L=Object.entries(ACCOUNTS).sort((a,b)=>(a[1].role==="admin"?0:a[1].role==="artist"?1:2)-(b[1].role==="admin"?0:b[1].role==="artist"?1:2)||acNo(a[1])-acNo(b[1])||acctUser(a[0]).localeCompare(acctUser(b[0])));
  return `<main class="page roster">
    <section class="card studio"><h3>建立帳號</h3>
      <span class="fld-lab">帳號</span><label class="field">${I.user}<input id="acUser" maxlength="20" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="輸入文字" value="${esc((ui.acDraft||{}).un||"")}"></label>
      <span class="fld-lab">密碼</span><label class="field">${I.lock}<input id="acPw" maxlength="40" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="輸入文字" value="${esc((ui.acDraft||{}).pw||"")}"></label>
      <span class="fld-lab">本名（只有管理員看得到）</span><label class="field">${I.user}<input id="acReal" maxlength="20" placeholder="輸入文字" value="${esc((ui.acDraft||{}).rn||"")}"></label>
      <span class="fld-lab">暱稱（自動編號，本人之後可以改）</span><div class="field" style="opacity:.75">${I.heart}<span style="padding:0 4px">${acNumNext()}</span></div>
      <span class="fld-lab">公司（照填單時選的；沒選就留空＝選秀裡的個人練習生）</span><label class="field"><select id="acCo" class="svco-sel"><option value="">沒有（個人練習生）</option>${SK_COS.map(c=>`<option ${((ui.acDraft||{}).co||"")===c?"selected":""}>${esc(c)}</option>`).join("")}</select></label>
      <span class="fld-lab">性別（選秀用：女團選秀只有女生能報、男團選秀只有男生能報）</span><label class="field"><select id="acSex" class="svco-sel"><option value="">未設定</option><option value="f" ${(ui.acDraft||{}).sx==="f"?"selected":""}>女</option><option value="m" ${(ui.acDraft||{}).sx==="m"?"selected":""}>男</option></select></label>
      <span class="fld-lab">等級表（只想當粉絲、不出道的選財富榜）</span><label class="field"><select id="acWl" class="svco-sel"><option value="">練習生</option><option value="1" ${(ui.acDraft||{}).wl?"selected":""}>財富榜（粉絲）</option></select></label>
      <button class="btn btn-main btn-block" data-a="acCreate" ${ui.acBusy?"disabled":""}>${ui.acBusy?"建立中…":"建立帳號"}</button></section>
    ${(()=>{ const P=acNickPlan(); return P.length?`<section class="card studio"><h3>暱稱整理</h3><p class="muted" style="font-size:13px;margin:4px 0 10px">管理員編的號碼有 ${P.length} 個重複或跳號。照加入的先後重新編成 0001 起。自己改過名字的人不會動。</p><button class="btn btn-main btn-block" data-a="acNickFix">看要改哪些</button></section>`:""; })()}
    <div class="section-h">全部帳號<span class="muted">${L.length} 個</span>${calPick("ac")}</div>
    ${(()=>{ const L2=calFilter("ac",L,([k,a])=>acCts(k,a)); if(!L2.length) return `<section class="card ac-list"><p class="me-none">${calF("ac")?"這天沒有新增帳號":""}</p></section>`;
      /* 11/12：管理員、藝人、粉絲分三塊 */
      const row=([k,a])=>`<div class="rs-m ac-row" data-a="acEdit" data-v="${esc(k)}" role="button"><span class="av sm" style="background:${grad(a.role==="admin"?1:a.role==="artist"?0:3)}">${esc([...(realName(k)||a.name||acctUser(k)||k)][0]||"?")}</span><span class="ac-nm"><b>${esc(realName(k)||a.name||k)}</b><small>${esc(acctUser(k))}・${esc(a.name||"")}</small><small class="ac-ct">${acCtTx(k,a)}</small></span>${(()=>{ const v=acLevel(k,a); return v?`<span class="ac-lv"><b>${v.code}</b><small>${fmt(v.p)}</small></span>`:""; })()}<span class="ac-go">${UI_S.chev}</span></div>`;
      return (calF("ac")?`<button class="btn btn-soft btn-block" style="margin:10px 0 2px" data-a="acCopyDay">複製這天新增的 ${L2.length} 個帳號</button>`:"")+[["admin","管理員"],["artist","藝人"],["tr","練習生"],["fan","粉絲（財富榜）"]].map(([r,lb])=>{ const G=L2.filter(([k,a])=>acKind(k,a)===r); if(!G.length) return "";
        return `<div class="ac-gh">${lb}<span class="muted">${G.length}</span></div><section class="card ac-list">${(r==="fan"||r==="tr"?G.slice(0,calMore("ac")):G).map(row).join("")}${r==="fan"||r==="tr"?calMoreBtn("ac",G.length):""}</section>`; }).join(""); })()}
  </main>`; }
async function acCall(body){ body={...body}; if(body.username) body.username=normAcct(body.username); if(body.password) body.password=normPw(body.password); if(!HB_ON) return {ok:true,local:true};
  try{ return await hbFetch("/functions/v1/admin-users",{method:"POST",body}); }
  catch(e){ const c=String(e.message||""); return {error:e.net?"後台的 admin-users 小程式沒有回應（還沒部署，或名稱不對）":c==="exists"?"這個帳號已經有人用了":c==="not_admin"?"只有管理員能做這件事":e.status===404?"後台還沒設定好（admin-users）":c==="bad_username"?"帳號不能有空白、@、/，最多 20 個字":c==="short_password"?"密碼至少要 4 個字":/database error/i.test(c)?"後台擋住了（請跑第五段 SQL）":"沒有成功："+c.slice(0,60)}; } }
/* 管理員還沒有藝人身分：把自己加進團之後，這裡就是自己的藝人端 */
function viewNoArtist(){ return `<main class="page"><div class="t-empty"><span class="t-empty-ico">${I.user}</span><p>還沒有藝人身分</p><button class="t-pill" data-a="uniGo" data-v="#/admin?tab=roster">到藝人與團</button></div></main>`; }
/* 示範工具 */


/* 管理員清單的圖示：每一項長得不一樣，一眼分得出來 */
const AIC=(()=>{ const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  return { acct:sv('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/>'), debut:sv('<path d="M12 3l2.3 5 5.4.5-4.1 3.6 1.2 5.3L12 14.7 7.2 17.4l1.2-5.3L4.3 8.5 9.7 8z"/>'),
    group:sv('<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5M14.5 14.8c2.6-.3 4.8 1 5.8 4.2"/>'), plus:sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'),
    chart:sv('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'), globe:sv('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>'),
    shield:sv('<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'), scout:sv('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
    chat:sv('<path d="M5.5 5h13a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4 3.2V16.5h-.5A1.5 1.5 0 0 1 4 15V6.5A1.5 1.5 0 0 1 5.5 5z"/>'),
    cloud:sv('<path d="M7 18.5h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18.5z"/>'), wrench:sv('<path d="M14.5 5.5a4.5 4.5 0 0 0 5 6l-8.8 8.8a2.1 2.1 0 0 1-3-3l8.8-8.8a4.5 4.5 0 0 0-2-3z"/>'),
    palette:sv('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.9 1.5-1.9-.4-1.3.4-2.4 1.8-2.4h1.6a3.6 3.6 0 0 0 3.6-3.6c0-5-3.8-9.1-8.5-9.1z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.6" r="1"/><circle cx="16" cy="10" r="1"/>'),
    replay:sv('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.3h4.3"/>'), theme:sv('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M9 9v11"/>'), toggle:sv('<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>'),
    ai:sv('<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/>'), money:sv('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.6 0-2.8.8-2.8 2s1.1 1.7 2.8 2 2.8.8 2.8 2-1.2 2-2.8 2c-1.2 0-2.2-.4-2.8-1.2M12 6.5v11"/>'),
    sns:sv('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".8"/>') }; })();
