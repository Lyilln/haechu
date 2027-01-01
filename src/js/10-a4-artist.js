/* ---------- 藝人端 ---------- */
function viewArtist(tab){
  const s=session(), mid=s.member, m=MEMBERS[mid], g=groupOf(m.group);
  const sc=getSched();
  const head=tab==="foc"?`<header class="top"><div class="top-row"><span class="sh-sp"></span><div class="foc-title"><b>FOC</b><small>本週：${esc(sc.stage)}</small></div><button class="icon-btn" data-a="focInfo" aria-label="資訊面板"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.5M12 8h.01"/></svg></button></div></header>`
    :`<header class="top"><div class="top-row"><div class="logo">${APP_NAME}<small>藝人端</small></div><div class="spacer"></div><span class="art-sub">本週：${esc(sc.stage)}</span>${artBell(mid,"icon-btn art-bell")}</div></header>`;
  if(isUni()){
    if(tab==="points"){ const pm=route().id&&MEMBERS[route().id]?route().id:mid; return uniHead(pm===mid?"我的積分收入":esc(artName(pm,"feed"))+" 的積分")+viewPointsOne(pm); } }
  if(tab==="points") return head+viewPointsOne(mid);
  if(tab==="letters") return (isUni()?uniHead("收到的粉絲信"):head)+viewArtLetters(mid);
  if(tab==="foc"){ const fp=route().p; return FOC_PAGES[fp]?viewArtistFoc(mid,fp):viewArtistFoc(mid); }   /* 12/7 地圖頁不放 FOC 標題列 */
  if(tab==="home"){ setTimeout(apBarSync,0);
    return `<div class="ap2 own">${artProfileHtml(mid,true)}</div><button class="cmx-fab art-fab" data-a="aFab" aria-label="發表">${I3.plus}</button>`;
  }
  if(tab==="me"){
    return head+`<main class="page">
      ${mcDone(m.group)?"":`<button class="mc-warn" data-a="artAlb"><b>公放卡還沒上傳（必放）</b><span>粉絲投票拿到的卡要用你的照片，點這裡上傳</span></button>`}
      ${/* 12/31：不要一個項目一塊方塊、不要整排一樣的星星 → 平鋪列表（跟 TIE 聊天室同一個方向） */""}<section class="fl-me"><div class="av" style="background:${grad(m.g)}">${mAvIn(mid)}</div><div><h2>${esc(artName(mid,"feed"))}</h2><span>${g.solo?"SOLOIST":esc(g.name)}</span>${lvLine()}</div></section>
      <div class="fl-h">藝人</div>
      <section class="fl">
        <button class="list-btn" data-a="aNick">Membership 粉絲的愛稱<span class="r">${esc(artistNick(mid)||"還沒設定")}</span></button>
        <button class="list-btn" data-a="uniGo" data-v="#/artist?tab=points">積分收入<span class="r">分潤和帳戶明細</span></button>
        <button class="list-btn" data-a="thMine">申請主題<span class="r">${TH_STORE}</span></button>
        ${cbrRow(mid)}
      </section>
      <div class="fl-h">App</div>
      <section class="fl">
        ${!isAdminAcct()?`<button class="list-btn" data-a="swapRole">切換到粉絲端<span class="r">追其他藝人、互串</span></button>`:""}
        ${sbxRow()}
        <button class="list-btn" data-a="theme">外觀<span class="r">${themeLabel()}</span></button>
        <button class="list-btn" data-tut="menu">新手教學</button>
        <button class="list-btn" data-a="a2h">加到主畫面<span class="r">iPhone</span></button>
        <button class="list-btn danger" data-a="logout">登出</button>
      </section>
      ${isAdminAcct()&&!isUni()?`<div class="section-h">管理員工具<span class="muted">只有管理員帳號看得到</span></div>
      <section class="card">
        <button class="list-btn" data-a="swapRole">${I.swap}切換到粉絲端<span class="r">看通知</span></button>
        <button class="list-btn" data-a="toAdmin">${I.swap}回到管理員端</button>
        <button class="list-btn" data-a="reset">${I.gear}重設示範資料</button>
      </section>`:""}</main>`;
  }
  return head+viewStudio(mid);
}

function cmMember(c){ const p=S.get(K.posts,[]).find(x=>x.id===c.postId); if(!p) return false; return isMeC(c)?isMember(p.group):fakeMember({from:"other",name:c.name}); }

/* ---------- 留言面板（兩端共用） ---------- */
function openComments(postId,{focusC=null,replyTo=null}={}){
  ui.sheet={postId,focusC,replyTo};
  renderComments(true);
}
/* 貼文頁（照 Weverse）：上面「貼文／前往社群」，照片一張張往下排，下面藝人留言、全部留言；點留言的回覆進「回覆」頁
   ui.sheet={postId,focusC,replyTo,cid}；cid 有值就是回覆頁 */
const PDI={share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>',
  reply:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>',
  send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'};
const cLiked=c=>Array.isArray(c.likedBy)&&c.likedBy.includes(myId());
const cReps=c=>(c.reps||[]).slice().sort((a,b)=>a.ts-b.ts);
/* 自己的留言才能刪（粉絲：自己寫的；藝人：自己這位成員寫的） */
const pdMineC=c=>{ if(!c||!c.id) return false; const s=session()||{}; if(c.author==="artist") return s.role==="artist"&&!!c.member&&c.member===s.member&&!String(c.id).endsWith("_r"); return c.author==="me"&&c.by===myEmail(); };
function pdMediaHtml(p){ const ms=p.media||[]; if(!ms.length) return ""; if(ms[0].kind==="video") return postMediaHtml(p);
  return `<div class="pd-imgs">${ms.map((x,i)=>`<button class="pd-img" data-a="pdView" data-v="${p.id}" data-i="${i}" style="aspect-ratio:${x.w||4}/${x.h||5}" aria-label="照片 ${i+1}"><span class="imgph"><i>HAECHU</i></span><img data-mid="${x.mid}" alt=""></button>`).join("")}</div>`; }
function renderComments(first=false){
  if(!ui.sheet) return;
  const {postId,focusC,replyTo,cid}=ui.sheet;
  let p=S.get(K.posts,[]).find(x=>x.id===postId), FP=null;
  if(!p&&String(postId).startsWith("fp")){ FP=S.get(K.fanPosts,[]).find(x=>x.id===postId); if(FP){ const A=groupArtists(FP.gid); p={id:FP.id,group:FP.gid,member:(FP.rep&&FP.rep[0]&&MEMBERS[FP.rep[0].mid]?FP.rep[0].mid:A[0]),text:FP.text,ts:FP.ts,likes:FP.likes,likedBy:FP.likedBy,fan:FP}; } }
  if(!p||!MEMBERS[p.member]){ ui.sheet=null; layer.innerHTML=""; return toast("這則動態已被刪除"); }
  const m=MEMBERS[p.member], g=groupOf(p.group), role=session().role, isArtist=role==="artist"&&session().member===p.member;
  const SNm=o=>shownName(o,p.group);   /* 社群裡顯示「這個社群」的暱稱（每個社群各自一個） */
  const list=[...getComments(postId),...(FP?(FP.rep||[]).map(r=>({id:r.id,postId,author:"artist",member:r.mid,text:r.text,ts:r.ts})):[])].sort((a,b)=>a.ts-b.ts), liked=likedSet().has(p.id), sameG=role==="artist"&&MEMBERS[session().member]&&MEMBERS[session().member].group===p.group, canWrite=role==="fan"||isArtist||sameG;   /* 11/23 跟 Weverse 一樣：同團的成員可以在彼此的貼文留言、回覆（別團不行） */
  const who=c=>c.author==="artist"?`${esc(artName(c.member&&MEMBERS[c.member]?c.member:p.member,"cm"))}${I.verified}`:`${esc(SNm(c))}${role!=="fan"&&cmMember(c)?`<span class="ms-badge">💎</span>`:""}`;
  const av=c=>c.author==="artist"?(()=>{ const am=c.member&&MEMBERS[c.member]?c.member:p.member; return `<span class="pd-av" style="background:${grad(MEMBERS[am].g)}">${mAvIn(am)}</span>`; })():cmWhoAv(c,p.group,"pd-av",c.g);
  const more=c=>c.author==="artist"||isMeC(c)?"":canModerate()?`<button class="pd-more" data-a="amC" data-c="${c.id}" aria-label="管理">${PDI.more}</button>`:role==="fan"?`<button class="pd-more" data-a="pdRep" data-c="${c.id}" aria-label="更多">${PDI.more}</button>`:"";
  const tr=c=>role==="artist"&&c.zh&&!isZhText(c.text)?`<p class="pd-tr">${esc(c.zh)}</p>`:"";
  const nRep=c=>cReps(c).length+(c.reply?1:0);
  const item=(c,top)=>`<div class="pd-c ${c.id===focusC?"flash":""} ${top?"top":""}" id="cm-${c.id}">${av(c)}<div class="pd-cb">
      <div class="pd-ch"><b${c.author==="artist"?` class="art"`:typeof rwNmC==="function"?rwNmC(c):""}>${who(c)}</b><small>${ymdhm(c.ts)}</small>${more(c)}${pdMineC(c)?`<button class="pd-del" data-a="pdCDel" data-c="${c.id}">刪除</button>`:""}</div>
      ${isMeC(c)?`<p class="pd-ct">${esc(c.text)}</p>`:trT("c:"+c.id,c.text,"pd-ct","p",c.author!=="artist")}
      <div class="pd-ca"><button class="pd-lk ${cLiked(c)?"on":""}" data-a="pdCLike" data-c="${c.id}" aria-label="喜歡">${I.heart}${(c.likedBy||[]).length?`<span>${fmt(c.likedBy.length)}</span>`:""}</button>
        ${top===undefined?`<button class="pd-rp" data-a="pdOpenRep" data-c="${c.id}" aria-label="回覆">${PDI.reply}${nRep(c)?`<span>${fmt(nRep(c))}</span>`:""}</button>`:`<span class="pd-rp">${PDI.reply}<span>${fmt(nRep(c))}</span></span>`}</div></div></div>`;
  const rLk=r=>{ const L=r.likedBy||[]; return `<div class="pd-ca"><button class="pd-lk ${L.includes(myEmail())?"on":""}" data-a="pdRLike" data-c="${r.cid||""}" data-r="${r.id}" aria-label="喜歡">${I.heart}${L.length?`<span>${fmt(L.length)}</span>`:""}</button></div>`; };
  const repItem=r=>`<div class="pd-c pd-r" id="cm-${r.id}">${r.author==="artist"?av({author:"artist",member:r.member}):cmWhoAv(r,p.group,"pd-av",r.g)}<div class="pd-cb">
      <div class="pd-ch"><b${r.author==="artist"?` class="art"`:typeof rwNmC==="function"?rwNmC(r):""}>${r.author==="artist"?`${esc(artName(r.member&&MEMBERS[r.member]?r.member:p.member,"cm"))}${I.verified}`:esc(SNm(r))}</b><small>${ymdhm(r.ts)}</small>${pdMineC(r)?`<button class="pd-del" data-a="pdRDel" data-c="${r.cid||""}" data-r="${r.id}">刪除</button>`:""}</div>${r.author==="me"&&r.by===myEmail()?`<p class="pd-ct">${esc(r.text)}</p>`:trT("r:"+r.id,r.text,"pd-ct","p",r.author!=="artist")}${rLk(r)}</div></div>`;
  const sec=(t,n,body,k,ids)=>`<section class="pd-sec ${k?"k-"+k:""}"><button class="pd-sh" ${k?`data-a="pdFold" data-v="${k}"`:""}><b>${t}</b><em>${fmt(n)}</em>${(k==="ac"||k==="ar")&&g&&!g.solo&&(ids||[]).length?`<span class="pd-savs">${[...new Set(ids)].filter(id=>MEMBERS[id]).slice(0,4).map(id=>`<span class="pd-sav" style="background:${grad(MEMBERS[id].g)}">${mAvIn(id)}</span>`).join("")}</span>`:""}${k?`<i class="${(ui.pdFold||{})[k]?"dn":""}">${PDI.chev}</i>`:""}</button>${k&&(ui.pdFold||{})[k]?"":body}</section>`;
  const head=(t)=>`<header class="pd-top"><button class="pd-ib" data-a="pdBack" aria-label="返回">${I.back}</button><span class="pd-tt"><b>${t}</b>${role==="fan"&&g?`<button data-a="pdGrp" data-v="${g.id}">前往社群 ›</button>`:""}</span>${!cid&&navigator.share?`<button class="pd-ib" data-a="pdShare" aria-label="分享">${PDI.share}</button>`:`<span class="pd-ib"></span>`}</header>`;
  const draft=ui.cDraft||"";
  const bar=(ph,to)=>canWrite?`<form class="pd-in" id="cform">${to?`<div class="pd-to">正在回覆 ${esc(to)}</div>`:""}<div class="pd-bar">${cid?"":`<button type="button" class="pd-hb ${liked?"on":""}" data-a="like" data-id="${p.id}" aria-label="按讚">${I.heart}<span hidden>${fmt(likeN(p))}</span></button>${role==="fan"?bmBtn("p:"+p.id):""}`}
      <label class="pd-pill"><textarea rows="1" class="ag" id="cin" autocomplete="off" placeholder="${ph}">${esc(draft)}</textarea></label><button class="pd-send" type="submit" id="csend" ${draft.trim()?"":"disabled"} aria-label="送出">${PDI.send}</button></div></form>`:"";
  let html;
  if(cid){ const c=list.find(x=>x.id===cid); if(!c){ ui.sheet.cid=null; return renderComments(true); }
    const arts=[...(c.reply?[{id:c.id+"_r",cid:c.id,author:"artist",text:c.reply.text,ts:c.reply.ts,likedBy:c.reply.likedBy||[]}]:[]),...cReps(c).filter(r=>r.author==="artist").map(r=>({...r,cid:c.id}))], fans=cReps(c).filter(r=>r.author!=="artist").map(r=>({...r,cid:c.id}));
    html=head("回覆")+`<main class="pd-body rp" id="csl">${item(c,true)}
      ${arts.length?sec("藝人回覆",arts.length,arts.map(repItem).join(""),"ar",arts.map(r=>r.member||p.member)):""}
      ${sec("全部回覆",fans.length,fans.length?fans.map(repItem).join(""):`<p class="pd-none">還沒有回覆</p>`)}</main>`+bar("請輸入回覆",c.author==="artist"?artName(p.member,"cm"):SNm(c));
  } else {
    const fans=list.filter(c=>c.author!=="artist");
    /* 藝人留言：藝人自己的留言＋藝人回覆粉絲的留言（前面帶 @粉絲名，點了進那則的回覆頁），照 Weverse */
    const aRep=fans.flatMap(c=>[...(c.reply?[{id:c.id+"_r",cid:c.id,author:"artist",member:p.member,text:c.reply.text,ts:c.reply.ts,likedBy:c.reply.likedBy||[],to:SNm(c)}]:[]),...cReps(c).filter(r=>r.author==="artist").map(r=>({...r,cid:c.id,to:SNm(c)}))]);
    const arts=[...list.filter(c=>c.author==="artist"),...aRep].sort((a,b)=>a.ts-b.ts);
    const artCard=r=>r.cid?`<div class="pd-c pd-r pd-ar" id="cm-${r.id}" data-a="pdOpenRep" data-c="${r.cid}">${av({author:"artist",member:r.member})}<div class="pd-cb">
      <div class="pd-ch"><b class="art">${esc(artName(r.member&&MEMBERS[r.member]?r.member:p.member,"cm"))}${I.verified}</b><small>${ymdhm(r.ts)}</small></div><p class="pd-ct"><span class="pd-at">@${esc(r.to)}</span> ${esc(r.text)}</p>${rLk(r)}</div></div>`:item(r);
    const lk=postLocked(p);
    html=head("貼文")+`<main class="pd-body" id="csl">${FP?`<article class="pd-post fpd">
      <div class="pd-ph">${cmWhoAv(FP,FP.gid,"pd-av lg",FP.g||3)}<span class="pd-pw"><b>${esc(SNm(FP))}</b><small>${ymdhm(FP.ts)}${FP.hideArt?`<em class="fp2-hide">Hide from Artists</em>`:""}</small></span>${canModerate()&&!isMine(FP)?`<button class="pd-more" data-a="amFp" data-id="${FP.id}" aria-label="管理">${PDI.more}</button>`:""}</div>
      ${(FP.imgs||[]).length?`<div class="fpd-imgs">${FP.imgs.map(u=>`<button class="cp-img" data-a="cpPh" data-v="${esc(u)}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}
      ${FP.text?(isMine(FP)?`<p class="pd-txt">${esc(FP.text)}</p>`:trT("f:"+FP.id,FP.text,"pd-txt")):""}
      <p class="pd-stat">喜歡 ${fmt(likeN(FP))}・留言 ${fmt(cmTotalOf(list))}</p></article>`:`<article class="pd-post">
      <div class="pd-ph">${viewerFan()?`<button class="pd-av lg av-go" data-a="goArtist" data-v="${p.member}" aria-label="${esc(artName(p.member,"cm"))} 的頁面" style="background:${grad(m.g)}">${mAvIn(p.member)}</button>`:`<span class="pd-av lg" style="background:${grad(m.g)}">${mAvIn(p.member)}</span>`}<span class="pd-pw"><b>${esc(artName(p.member,"cm"))}${I.verified}</b><small>${ymdhm(p.ts)}</small></span>${isAdminAcct()&&!isArtist?`<button class="pd-more" data-a="postMod" data-id="${p.id}" aria-label="管理這則">${PDI.more}</button>`:""}</div>
      ${lk?lockedBody(p,lk):`${p.text?(isArtist?`<p class="pd-txt">${esc(p.text)}</p>`:trT("pt:"+p.id,p.text,"pd-txt")):""}${p.media?pdMediaHtml(p):p.color!=null?`<div class="pic" style="background:${grad(p.color)}">${I.heart}</div>`:""}${p.poll?pollCard(p):""}`}
      <p class="pd-stat">喜歡 ${fmt(likeN(p))}・留言 ${fmt(cmTotalOf(list))}</p></article>`}
      ${arts.length?sec("藝人留言",arts.length,arts.map(artCard).join(""),"ac",arts.map(c=>c.member||p.member)):""}
      ${sec("全部留言",fans.length,fans.length?fans.map(c=>item(c)).join(""):`<p class="pd-none">還沒有留言</p>`)}</main>`+bar(isArtist&&replyTo?"請輸入回覆":"請輸入留言");
  }
  const keep=!first&&document.getElementById("csl")?document.getElementById("csl").scrollTop:null;
  setLayer(`<div class="pd ${first?"in":""}" role="dialog" aria-label="${cid?"回覆":"貼文"}">${html}<button class="pd-jump" data-a="pdJump" aria-label="跳到最下面" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 6 5 5 5-5M7 12l5 5 5-5"/></svg></button></div>`,"comments"); hydrateMedia(layer);
  { const sl=document.getElementById("csl"), jb=layer.querySelector(".pd-jump"); if(sl&&jb){ const chk=()=>{ jb.hidden=sl.scrollHeight-sl.scrollTop-sl.clientHeight<200; }; sl.addEventListener("scroll",chk,{passive:true}); setTimeout(chk,60); } }
  const l=document.getElementById("csl");
  if(focusC){ const el=document.getElementById("cm-"+focusC); if(el) el.scrollIntoView({block:"center"}); ui.sheet.focusC=null; }
  else if(keep!=null) l.scrollTop=keep;
}
/* 貼文看大圖（照 Weverse）：右上下載、關閉；中間左右滑；下面張數和縮圖 */
function openGallery(pid,start=0){ const p=getPosts().find(x=>x.id===pid); if(!p||!p.media) return; const ms=p.media.filter(x=>x.kind!=="video"); if(!ms.length) return;
  ui.galBack=layer.innerHTML?{sheet:ui.sheet}:null;
  setLayer(`<div class="gal2" role="dialog" aria-label="照片"><div class="gal2-top"><button data-a="galDl" aria-label="下載">${PDI.dl}</button><button data-a="galX" aria-label="關閉">${XI}</button></div>
    <div class="gal2-s" id="galS">${ms.map(x=>`<div class="gal2-i"><span class="imgph"><i>HAECHU</i></span><img data-mid="${x.mid}" alt=""></div>`).join("")}</div>
    <div class="gal2-n" id="galN">${start+1}/${ms.length}</div>${ms.length>1?`<div class="gal2-th">${ms.map((x,i)=>`<button class="${i===start?"on":""}" data-a="galGo" data-i="${i}"><img data-mid="${x.mid}" alt=""></button>`).join("")}</div>`:""}</div>`,"gal");
  hydrateMedia(layer); const sc=document.getElementById("galS"); if(sc) requestAnimationFrame(()=>{ sc.scrollLeft=start*sc.clientWidth; }); }
/* 看大圖往下拉就關掉（照 Weverse） */
(function(){ let g=null;
  document.addEventListener("touchstart",e=>{ const s=e.target.closest&&e.target.closest("#galS"); if(!s||e.touches.length!==1){ g=null; return; } g={s,x:e.touches[0].clientX,y:e.touches[0].clientY,on:false,dy:0}; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!g) return; const dx=e.touches[0].clientX-g.x, dy=e.touches[0].clientY-g.y;
    if(!g.on){ if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){ g=null; return; } if(dy<12||Math.abs(dy)<Math.abs(dx)*1.3) return; g.on=true; g.s.classList.add("drag"); }
    g.dy=Math.max(0,dy); g.s.style.transform=`translateY(${g.dy}px)`; const w=g.s.closest(".gal2"); if(w) w.style.background=`rgba(0,0,0,${Math.max(.2,1-g.dy/500)})`; if(e.cancelable) e.preventDefault(); },{passive:false});
  document.addEventListener("touchend",()=>{ if(!g) return; const x=g; g=null; if(!x.on) return; x.s.classList.remove("drag");
    if(x.dy>110){ const b=document.querySelector('[data-a="galX"]'); if(b) b.click(); return; }
    x.s.style.transition="transform .22s"; x.s.style.transform=""; const w=x.s.closest(".gal2"); if(w) w.style.background=""; setTimeout(()=>{ x.s.style.transition=""; },230); },{passive:true});
})();
document.addEventListener("scroll",e=>{ const b=e.target; if(!b||!b.classList) return;
  if(b.id==="galS"){ const n=b.children.length, k=Math.round(b.scrollLeft/Math.max(1,b.clientWidth)); const c=document.getElementById("galN"); if(c) c.textContent=(k+1)+"/"+n; document.querySelectorAll(".gal2-th button").forEach((x,i)=>x.classList.toggle("on",i===k)); }
  if(b.classList.contains("pm-car")){ const k=Math.round(b.scrollLeft/Math.max(1,b.clientWidth)); const d=b.parentElement&&b.parentElement.querySelector(".pm-dots"); if(d) [...d.children].forEach((x,i)=>x.classList.toggle("on",i===k)); } },true);

/* ---------- 聊天室共用：時間格式 ---------- */
function timeHM(ts){const t=new Date(ts);return pad(t.getHours())+":"+pad(t.getMinutes())}
/* 12/14 TIE 的日期分隔照 Bubble：一條細線＋「2026年2月21日 星期六」 */
const tieDay=ts=>{ const t=new Date(ts); return `${t.getFullYear()}年${t.getMonth()+1}月${t.getDate()}日 星期${"日一二三四五六"[t.getDay()]}`; };
function dayLabel(ts){const t=new Date(ts),y=new Date();y.setDate(y.getDate()-1);
  if(isToday(ts)) return "今天"; if(t.toDateString()===y.toDateString()) return "昨天"; return (t.getMonth()+1)+" 月 "+t.getDate()+" 日";}
