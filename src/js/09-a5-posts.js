/* ---------- 粉絲：選藝人 ---------- */
const selDoneFor=()=>!!S.get(K.selDone,{})[(session()||{}).email||""];   // 每個帳號第一次進粉絲端都要先選追蹤的藝人
function viewSelect(){
  const first=!followed().length||!selDoneFor();
  if(!ui.selectDraft) ui.selectDraft=new Set(first?[]:followed());
  const q=nz(ui.selectQuery.trim());
  const list=GROUPS.filter(g=>(ui.selectFilter==="new"?gNew(g):true)&&hit(q,g.name,...grpMembers(g.id).flatMap(id=>[MEMBERS[id].name,artName(id,"feed"),artName(id,"tie")])));
  const n=ui.selectDraft.size;
  const names=GROUPS.filter(g=>ui.selectDraft.has(g.id)).map(g=>g.name).join("、");
  return `<header class="top"><div class="top-row">
      ${first?`<div class="logo">${APP_NAME}</div>`:`<button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button>`}
      <div class="top-title">${first?"":"編輯追蹤"}</div><div style="width:42px"></div></div></header>
    <main class="page" style="padding-bottom:140px">
      <h2 style="margin:6px 2px 2px;font-size:22px">請搜尋您有興趣的藝人</h2>
      <p class="muted" style="margin:0 2px 14px;font-size:14px">選擇後會為你建立專屬社群動態 💜</p>
      <label class="field">${I.search}<input id="sq" placeholder="輸入文字" value="${esc(ui.selectQuery)}" autocomplete="off">${ui.selectQuery?`<button type="button" class="sh-x" data-a="sqClear" aria-label="清除關鍵字">${XI}</button>`:""}</label>
      <div class="chips">
        <button class="chip ${ui.selectFilter==="all"?"on":""}" data-a="sf" data-v="all">全部</button>
        <button class="chip ${ui.selectFilter==="new"?"on":""}" data-a="sf" data-v="new">New</button>
      </div>
      ${list.length?`<div class="grid">${list.map(g=>`
        <button class="g-card ${ui.selectDraft.has(g.id)?"on":""}" style="background:${grad(g.g)}" data-a="pick" data-id="${g.id}" aria-pressed="${ui.selectDraft.has(g.id)}">
          <span class="deco d1">${I.heart}</span><span class="deco d2">${I.heart}</span><span class="deco d3">✦</span><span class="chk">${I.check}</span><b>${g.name}</b>${gNew(g)?'<span class="tag">New</span>':""}
        </button>`).join("")}</div>`
      :srchEmpty("藝人")}
    </main>
    <div class="sticky-cta"><div class="in">
      <button class="btn btn-main btn-block" data-a="saveSelect" ${n?"":"disabled"}>${n?`加入 ${n} 個社群吧！`:"最少請選擇一個"}</button>
    </div></div>`;
}

/* ---------- 共用：貼文卡 ---------- */
/* 貼文權限：💎 只限 Membership、🔒 私密（要猜中藝人設的密碼） */
const viewerFan=()=>{ const s=session(); return !!s&&s.role==="fan"; };
const pwOpened=id=>S.get(K.pwOpen,[]).includes(id);
/* 動態卡片：點頭貼、點名字、點照片、點卡片任何地方都進貼文頁（按讚、書籤、⋯、投票、影片播放、展開全文照原本的功能） */
document.addEventListener("click",e=>{ const card=e.target.closest&&e.target.closest("article.card.post[data-id]"); if(!card||card.closest(".pd")) return;
  const a=e.target.closest("[data-a]"); if(a&&a!==card&&!["pmGal","comments","post"].includes(a.dataset.a)) return;   /* 點頭貼照原本：去藝人個人頁 */
  if(a===card) return; e.preventDefault(); e.stopImmediatePropagation(); card.dispatchEvent(new MouseEvent("click",{bubbles:true})); },true);
/* Membership 貼文：沒買會員時，按讚、留言（打開貼文）、書籤都先跳出 Membership 視窗 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="like"],[data-a="comments"],[data-a="bmTog"],[data-a="pdLike"],[data-a="cmLike"]'); if(!t) return;
  const id=t.dataset.id||String(t.dataset.v||"").replace(/^p:/,""); if(!id) return; const p=(S.get(K.posts,[])||[]).find(x=>x.id===id); if(!p||postLocked(p)!=="ms") return;
  e.preventDefault(); e.stopImmediatePropagation(); msGate(p.group); },true);
function postLocked(p){ if(!viewerFan()) return null; if(p.vis==="ms"&&!isMember(p.group)) return "ms"; if(p.vis==="pw"&&!pwOpened(p.id)) return "pw"; return null; }
function lockedBody(p,kind){ const m=MEMBERS[p.member];
  if(kind==="pw") return `<button class="pv-lock pvk" data-a="pwOpen" data-id="${p.id}"><b>🔒 私密貼文</b><small>點擊查看此貼文</small></button>`;
  const hasPic=!!(p.media&&p.media.length&&p.media[0].kind!=="video"&&p.media[0].mid);
  return hasPic?`<button class="pv-blur" data-a="msGate" data-g="${p.group}"><span class="pv-bg" style="background:${grad(p.color!=null?p.color:m.g)}"><img data-mid="${p.media[0].mid}" alt=""></span><em class="pv-ms">💎</em></button>`
    :`<button class="pv-lock ms" data-a="msGate" data-g="${p.group}"><b>💎 membership</b></button>`; }
function msGate(gid){ setLayer(`<div class="pv-w" data-a="tCloseLayer"><div class="pv-d" role="dialog"><h3>💎 Membership 內容</h3><p>立刻加入官方 Membership，享有特別權益！</p><button class="pv-pri" data-a="msIntro" data-g="${gid}">加入 Membership</button><button class="pv-sec" data-a="tCloseLayer">取消</button></div></div>`,"msgate"); }
function openMsIntro(gid){ const g=groupOf(gid); if(!g) return;
  setLayer(`<div class="msi" role="dialog" aria-label="Membership"><header><span></span><b>Membership</b><button data-a="msiClose" aria-label="關閉">${XI}</button></header>
    <div class="msi-b"><section class="msi-p"><div class="msi-card ${PCI["msc|"+gid]?"has-img":""}" style="--gt:${gTheme(gid)}${PCI["msc|"+gid]?`;background:url(${PCI["msc|"+gid]}) center/cover`:""}"><span class="msi-top"><i>💎</i></span><b>${esc(g.name)}</b><small>${esc(g.name)}<br>OFFICIAL FANCLUB MEMBERSHIP</small></div>
      <h3>💎 ${esc(g.name)}</h3><p>立刻加入官方 Membership，享有特別權益！</p></section>
      <h4>Membership Benefits</h4><ul><li>${esc(g.name)} 會員限定貼文、照片與影片</li><li>官方應援棒（演唱會燈海可以舉起來）</li><li>TIE 暱稱專屬流光、留言 💎 會員徽章</li><li>簽售、演唱會等活動的會員優先資格</li><li>Online Membership Card</li></ul></div>
    <footer><button class="pv-pri" data-a="msJoin" data-g="${gid}">在 SHOP 加入 Membership</button></footer></div>`,"msi"); }
function openPwSheet(id){ setLayer(`<div class="pv-w sh" data-a="tCloseLayer"><div class="pv-s" role="dialog" aria-label="貼文密碼"><div class="pv-sh"><b>貼文密碼</b><button data-a="tCloseLayer" aria-label="關閉">${XI}</button></div>
    <label class="pv-in"><input id="pwIn" type="password" maxlength="12" autocomplete="off" placeholder="" aria-label="輸入貼文密碼"><button type="button" data-a="pwEye" aria-label="顯示密碼"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></label>
    <button class="pv-pri" data-a="pwGo" data-id="${id}">確定</button><span class="pv-err" id="pwErr" hidden>密碼有誤。</span></div></div>`,"pw");
  setTimeout(()=>{ const i=document.getElementById("pwIn"); if(i) i.focus(); },120); }
function pwTry(id){ const p=getPosts().find(x=>x.id===id), i=document.getElementById("pwIn"); if(!p||!i) return;
  if(String(i.value).trim()===String(p.pw)){ const L=S.get(K.pwOpen,[]); L.push(id); S.set(K.pwOpen,L); layer.innerHTML=""; const y=window.scrollY; render(); window.scrollTo(0,y); toast("打開了！"); return; }
  const e=document.getElementById("pwErr"); if(e){ e.hidden=false; e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); clearTimeout(ui.pwT); ui.pwT=setTimeout(()=>{ e.hidden=true; },1600); } i.select(); }
/* 12/14 貼文（像「1위」那種）當晚這位藝人有開直播 → 貼文下面放「看當晚重播」 */
function postRpBtn(p){ try{ if(!p||!p.member||!p.ts) return ""; const d=new Date(p.ts), a0=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(), a1=a0+30*3600e3;
  const L=meetOf(l=>l.member===p.member&&l.endTs&&l.startTs>=a0&&l.startTs<a1&&!l.del&&!l.hidden).sort((x,y)=>Math.abs(x.startTs-p.ts)-Math.abs(y.startTs-p.ts)); const l=L[0]; if(!l) return "";
  return `<button class="post-rp" data-a="openReplay" data-id="${l.id}"><span>${PLAY}</span><b>看當晚重播</b><small>${esc(l.title||"")}</small></button>`; }catch(e){ return ""; } }
function postCard(p,{mine=false,prof=false}={}){
  const m=MEMBERS[p.member], g=groupOf(p.group), liked=likedSet().has(p.id); if(!m||!g) return "";   // 發文的藝人或團已刪除：跳過，不要讓整頁卡住
  const long=p.text.length>90 && !ui.expanded.has(p.id);
  if(m.official&&p.media&&p.media.length&&!postLocked(p)) return `<article class="card post post-tap ofc" id="post-${p.id}" data-a="comments" data-id="${p.id}"><div class="ofc-m">${postMediaHtml(p)}</div><div class="ofc-b">
    <div class="post-head ofc-h">${ofAv(p.group)}<div class="who"><b>${esc(g.name)} ${I.verified} <span class="badge">官方</span>${p.vis==="ms"?' <span class="badge">💎 Membership</span>':""}</b><span>${ymdhm(p.ts)}</span></div>${canModerate()&&!mine?`<button class="uni-more" data-a="postMod" data-id="${p.id}" aria-label="管理這則">⋯</button>`:""}</div>
    ${postTextHtml(p,mine,long)}${long?`<button class="more" data-a="expand" data-id="${p.id}">展開全文</button>`:""}
    <div class="post-foot"><button class="act ${liked?"liked":""}" data-a="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="按讚">${I.heart}<span>${fmt(likeN(p))}</span></button><button class="act" data-a="comments" data-id="${p.id}" aria-label="留言">${I.chat}<span>${fmt(commentCount(p.id))}</span></button>${mine?`<button class="del" data-a="del" data-id="${p.id}">刪除</button>`:""}${session()&&session().role==="fan"?bmBtn("p:"+p.id):""}</div></div></article>`;
  return `<article class="card post post-tap" id="post-${p.id}" data-a="comments" data-id="${p.id}">
    <div class="post-head">
      ${viewerFan()&&!mine&&!prof?`<button class="av av-go" data-a="goArtist" data-v="${p.member}" aria-label="${esc(artName(p.member,"feed"))} 的頁面" style="background:${grad(m.g)}">${mAvIn(p.member)}</button>`:`<div class="av" style="background:${grad(m.g)}">${mAvIn(p.member)}</div>`}
      <div class="who"><b>${esc(artName(p.member,"cm"))} ${I.verified}${m.official?' <span class="badge">官方</span>':""}${p.hidden?' <span class="badge warn">已被管理員隱藏</span>':""}</b><span>${ymdhm(p.ts)}</span></div>
      ${canModerate()&&!mine?`<button class="uni-more" data-a="postMod" data-id="${p.id}" aria-label="管理這則">⋯</button>`:""}
    </div>
    ${p.tag&&p.tag!=="日常"?`<span class="post-tag t-${POST_TAGS.indexOf(p.tag)}">${p.tag==="劇透"?"⚠ ":""}${esc(p.tag)}</span>`:""}
    ${!viewerFan()&&p.vis?`<span class="post-vis">${p.vis==="ms"?"💎 Membership 限定":`🔒 私密貼文・密碼 ${esc(p.pw||"")}`}</span>`:""}
    ${postLocked(p)?lockedBody(p,postLocked(p)):(()=>{ const hide=p.tag==="劇透"&&!mine&&session().role==="fan"&&!(ui.spoil&&ui.spoil.has(p.id)); return `<div class="post-body ${hide?"spoiler":""}">
    ${postTextHtml(p,mine,long)}
    ${long?`<button class="more" data-a="expand" data-id="${p.id}">展開全文</button>`:""}
    ${p.media?postMediaHtml(p):p.color!=null?`<div class="pic" style="background:${grad(p.color)}">${I.heart}</div>`:""}
    ${p.poll?pollCard(p):""}${postRpBtn(p)}
    ${hide?`<button class="spoil-btn" data-a="spoil" data-id="${p.id}">這是劇透內容・點一下查看</button>`:""}</div>`; })()}
    <div class="post-foot">
      <button class="act ${liked?"liked":""}" data-a="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="按讚">${I.heart}<span>${fmt(likeN(p))}</span></button>
      <button class="act" data-a="comments" data-id="${p.id}" aria-label="留言">${I.chat}<span>${fmt(commentCount(p.id))}</span></button>
      ${mine?`<button class="del" data-a="del" data-id="${p.id}">刪除</button>`:""}${session()&&session().role==="fan"?bmBtn("p:"+p.id):""}
    </div>
  </article>`;
}
/* 貼文翻譯（照 Weverse）：韓文、日文、英文的貼文直接顯示中文翻譯，下面「查看原文」；翻好的存在共用的 K.postTr，大家共用不重翻 */
const postLang=t=>{ const s=String(t||""); if(hasHangul(s)) return "韓國語"; if(/[\u3040-\u30ff]/.test(s)) return "日本語"; if(/[\u0e00-\u0e7f]/.test(s)) return "泰語"; if(/[A-Za-z]{3,}/.test(s)&&!/\p{Script=Han}/u.test(s)) return "English"; return ""; };
const postTrGet=id=>(S.get(K.postTr,{})||{})[id]||"";
const ptrBusy=new Set();
function postTrNeed(p){ if(!p||!p.text||postTrGet(p.id)||ptrBusy.has(p.id)||!postLang(p.text)) return; ptrBusy.add(p.id);
  translateMany([hasHangul(p.text)?koPre(p.text):p.text],"zh").then(out=>{ const t=out&&String(out[0]||"").trim(); if(!t||t===p.text.trim()) return;
    const all={...(S.get(K.postTr,{})||{})}; all[p.id]=t; try{ S.set(K.postTr,all); }catch(e){}
    document.querySelectorAll(`[data-ptx="${p.id}"]`).forEach(el=>{ const pc=el.closest(".post"); el.outerHTML=postTextHtml(p,false,el.classList.contains("clamp")); }); }).catch(()=>{}).finally(()=>ptrBusy.delete(p.id)); }
/* ===== 所有留言區的翻譯：中文以外都翻成中文，下面「查看原文」。翻好的大家共用（K.cmTr），一次收集一批再送去翻 ===== */
const anyLang=t=>{ if(/^\[stk:[a-z_]+\]$/.test(String(t||"").trim())) return ""; const s=String(t||""), pl=postLang(s); if(pl) return pl; if(/\p{Script=Han}/u.test(s)) return ""; const o=s.replace(/[A-Za-z0-9\s\p{P}\p{S}\p{Extended_Pictographic}]/gu,""); return /\p{L}{2,}/u.test(o)?"外語":""; };
const cmTrGet=k=>(S.get(K.cmTr,{})||{})[k]||"";
const trQ=new Map(), trBusyK=new Set(); let trQT=0; ui.trSrc=ui.trSrc||{};
function trNeedT(k,text){ if(stkOf(text)) return; if(trBusyK.has(k)||cmTrGet(k)) return; trBusyK.add(k); trQ.set(k,text); clearTimeout(trQT); trQT=setTimeout(trFlush,120); }
function trFlush(){ const ks=[...trQ.keys()].slice(0,40), tx=ks.map(k=>{ const t=trQ.get(k); trQ.delete(k); return hasHangul(t)?koPre(t):t; }); if(!ks.length) return;
  translateMany(tx,"zh").then(out=>{ const all={...(S.get(K.cmTr,{})||{})}; let ch=false; ks.forEach((k,i)=>{ const t=out&&String(out[i]||"").trim(); if(t&&t!==String(ui.trSrc[k]&&ui.trSrc[k].text||"").trim()){ all[k]=t; ch=true; } });
    if(ch){ const keys=Object.keys(all); if(keys.length>3000) keys.slice(0,keys.length-3000).forEach(x=>delete all[x]); try{ S.set(K.cmTr,all); }catch(e){} ks.forEach(trPaint); } })
  .catch(()=>{}).finally(()=>{ ks.forEach(k=>trBusyK.delete(k)); if(trQ.size) trQT=setTimeout(trFlush,200); }); }
function trPaint(k){ document.querySelectorAll(`[data-trk2="${CSS.escape(k)}"]`).forEach(el=>{ const t=cmTrGet(k); if(t){ el.textContent=t; el.hidden=false; } }); const s=ui.trSrc[k]; if(!s) return; document.querySelectorAll(`[data-trk="${CSS.escape(k)}"]`).forEach(el=>{ const nx=el.nextElementSibling; if(nx&&nx.classList.contains("pt-orig")&&nx.dataset.k===k) nx.remove(); el.outerHTML=s.plain?trPlain(k,s.text,s.cls,s.tag):trT(k,s.text,s.cls,s.tag,s.lazy); }); }
/* 原文下面附一行翻譯（直播留言給藝人看）；還沒翻好先藏著 */
function trBelow(k,text){ if(!anyLang(text)) return ""; const tr=cmTrGet(k); if(!tr) setTimeout(()=>trNeedT(k,text),0); return `<small class="tk-tr" data-trk2="${esc(k)}"${tr?"":" hidden"}>${esc(tr||"")}</small>`; }
/* 文字＋「查看原文」按鈕 */
function trT(k,text,cls="",tag="p",lazy=false){ const lg=anyLang(text), tr=lg&&cmTrGet(k), orig=ui.ptOrig&&ui.ptOrig.has(k); ui.trSrc[k]={text,cls,tag,lazy}; ui.trAsk=ui.trAsk||new Set();
  /* lazy（照 Weverse 粉絲留言）：先放原文，按「查看翻譯」才翻 */
  if(lazy&&lg&&!ui.trAsk.has(k)) return `<${tag} class="${cls}" data-trk="${esc(k)}">${esc(text)}</${tag}><button class="pt-orig" data-a="trAsk" data-k="${esc(k)}">查看翻譯</button>`;
  if(lg&&!tr) setTimeout(()=>trNeedT(k,text),0);
  return `<${tag} class="${cls}" data-trk="${esc(k)}">${esc(tr&&!orig?tr:text)}</${tag}>${tr?`<button class="pt-orig" data-a="trOrig" data-k="${esc(k)}">${orig?"查看翻譯":`查看原文 (${lg})`}</button>`:""}`; }
/* 只放翻好的字（在按鈕裡面，不能再放按鈕） */
function trPlain(k,text,cls="",tag="span"){ const lg=anyLang(text), tr=lg&&cmTrGet(k); ui.trSrc[k]={text,cls,tag,plain:1}; if(lg&&!tr) setTimeout(()=>trNeedT(k,text),0); return `<${tag} class="${cls}" data-trk="${esc(k)}">${esc(tr||text)}</${tag}>`; }
function postTextHtml(p,mine,long){ const lg=!mine&&postLang(p.text), tr=lg&&postTrGet(p.id), orig=ui.ptOrig&&ui.ptOrig.has(p.id);
  if(lg&&!tr) setTimeout(()=>postTrNeed(p),0);
  return `<p class="post-text ${long?"clamp":""}" data-ptx="${p.id}">${esc(tr&&!orig?tr:p.text)}</p>${tr?`<button class="pt-orig" data-a="ptOrig" data-id="${p.id}">${orig?"查看翻譯":`查看原文 (${lg})`}</button>`:""}`; }
const emptyBox=(icon,title,text,btn="")=>`<div class="empty"><div class="e-ico">${icon}</div><h3>${title}</h3><p>${text}</p>${btn}</div>`;

/* ---------- 共用搜尋（規則對標首頁）：
   左上放大鏡 → 整列換成搜尋框（左放大鏡、右清除 ✕、旁邊「關閉」）
   有關鍵字時顯示「包含「…」之結果」，找不到時顯示 🔮 提示
   點搜尋列以外的任何地方：關閉搜尋並清空關鍵字（照 NSY） ---------- */
const srchOn=key=>!!(ui.srch&&ui.srch.key===key);
/* 搜尋一律把花體字、全形字轉成一般字再比（打 kirin 也找得到 𝐊𝐢𝐫𝐢𝐧） */
const nz=x=>String(x||"").normalize("NFKC").toLowerCase();
const srchQ=key=>srchOn(key)?nz(ui.srch.q.trim()):"";
const srchBtn=key=>`<button class="icon-btn sh-btn" data-a="shOpen" data-k="${key}" aria-label="搜尋">${I.search}</button>`;
function srchBar(ph){ const q=ui.srch.q;
  return `<div class="sh-bar"><label class="sh-in">${I.search}<input id="shq" placeholder="輸入文字" value="${esc(q)}" autocomplete="off" enterkeyhint="search">${q?`<button type="button" class="sh-x" data-a="shClear" aria-label="清除關鍵字">${XI}</button>`:""}</label><button class="sh-close" data-a="shClose">關閉</button></div>`; }
const srchLabel=key=>{const q=srchOn(key)?ui.srch.q.trim():""; return q?`<div class="sh-label">包含「${esc(q)}」之結果</div>`:"";};
const srchEmpty=noun=>`<div class="card sh-empty"><div class="sh-e-ico">🔮</div><h5>無符合搜尋條件的${noun}</h5><p>請嘗試更換其他搜尋關鍵字 ✨</p></div>`;
const hit=(q,...fields)=>!q||fields.some(f=>nz(f).includes(q));
const postHit=(q,p)=>{const m=MEMBERS[p.member],g=groupOf(p.group);return hit(q,m&&m.name,g&&g.name,p.text)};
const evHit=(q,e)=>{const m=MEMBERS[e.member],g=groupOf(e.group);return hit(q,e.title,e.place,e.desc,m&&m.name,g&&g.name)};
const liveHit=(q,l)=>{const m=MEMBERS[l.member],g=groupOf(l.group);return hit(q,l.title,m&&m.name,g&&g.name)};

/* ---------- 小圖示（區塊標題用，風格 C） ---------- */
const HI={gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S9 8 12 8c3 0 6-1 6-1.5S14 4 12 8z"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5z"/>',truck:'<path d="M3 7.5h11v9H3z"/><path d="M14 10.5h3.5l3 3v3H14z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/><path d="M4.5 7.5l1.2-2.5h7.6l1.2 2.5"/>',news:'<path d="M4.5 5.5h11v13h-10a1 1 0 0 1-1-1z"/><path d="M15.5 9h3.5v8.5a1 1 0 0 1-1 1h-2.5"/><path d="M7.5 9h5M7.5 12h5M7.5 15h3"/>',cam:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13.3" r="3.3"/>',card:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6"/>',bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',pen:'<path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M14 7l3 3"/>',
  gem:'<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',tie:'<path d="M12 12c-3-4-8-4-8 0s5 4 8 0zm0 0c3-4 8-4 8 0s-5 4-8 0z"/>',bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  album:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',live:'<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4"/>',
  clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',users:'<circle cx="9" cy="9" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 7M17 14a6 6 0 0 1 4 6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.6 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>'};
const hi=k=>`<span class="hico"><svg viewBox="0 0 24 24">${HI[k]||""}</svg></span>`;
const secH=(k,t,sub="")=>`<div class="section-h">${hi(k)}${t}${sub?`<span class="muted">${sub}</span>`:""}</div>`;
/* ---------- 團的切換：停在上次看的那一團，只追一團就不顯示 ---------- */
function curGrp(){ const f=followed(), v=(S.get(K.curGrp,{}))[(session()||{}).email||""]; if(v==="all") return "all"; return f.includes(v)?v:(f[0]||"all"); }
function scopeF(){ return followed(); }

/* 首頁的公告、生日提醒：合成一條，自己輪播 */

setInterval(()=>{ document.querySelectorAll(".hl").forEach(h=>{ const it=[...h.querySelectorAll(".hl-i")], d=[...h.querySelectorAll(".hl-dots i")], i=it.findIndex(x=>x.classList.contains("on")); if(i<0) return; const n=(i+1)%it.length; it[i].classList.remove("on"); it[n].classList.add("on"); d.forEach((x,k)=>x.classList.toggle("on",k===n)); }); },5000);
