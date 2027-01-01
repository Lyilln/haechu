/* =========================================================
   藝人端：自己換背景和頭貼、生日當天的全螢幕慶祝、TIE 的「⋯」選單
   新手教學：第一次登入／註冊看歡迎頁；之後每個分頁第一次打開，都會一個一個介紹這頁的功能
   ========================================================= */
/* 換圖片時先用手機上的那張馬上顯示，上傳到雲端好了再換成雲端網址（看起來是立刻換好） */
const PREV={}, GPREV={};
const artProf=mid=>{ let p=(S.get(K.artProf,{})[mid])||{}; if(!p.avatar&&MEMBERS[mid]&&MEMBERS[mid].npc&&typeof npcMImg==="function"){ const u=npcMImg(mid,"l"); if(u) p={...p,avatar:u}; } return PREV[mid]?{...p,...PREV[mid]}:p; };
const gPhotoMap=()=>({...(S.get(K.gPhoto,{})||{}),...GPREV});
/* 成員的 Teaser 照（管理員在「藝人與團」放）：About 用。SOLO 用出道／回歸照；社群頭貼只在個人社群裡出現 */
const MPREV={};
function mPhoto(mid){ const m=MEMBERS[mid]; if(!m) return ""; const g=groupOf(m.group); if(g&&g.solo) return gPhoto(g.id); return MPREV[mid]||(S.get(K.mPhoto,{})||{})[mid]||(m.npc&&typeof npcAv==="function"?npcAv(mid):""); }
const teaserIn=mid=>{ const u=mPhoto(mid), m=MEMBERS[mid]; return u?`<span class="av-img av-bgi" role="img" aria-label="${esc(m?m.name:"")}" style="background-image:url('${u}')"></span>`:esc(ini(m?m.name:"")); };
/* 上傳完、雲端那張也載入好了，才換掉預覽（不會閃一下） */
function imgSwap(url,done){ if(!url||url.startsWith("data:")){ done(); return; } const im=new Image(); let ok=false; const fin=()=>{ if(ok) return; ok=true; done(); }; im.onload=fin; im.onerror=fin; setTimeout(fin,15000); im.src=url; }
/* 名稱：動態、直播、TIE 聊天室各自一個，沒改過就是藝名（MEMBERS 的名字，只有管理員能改） */
/* 每個團社群的 Media 分頁名稱：只有這一團的藝人能改 */
const mediaName=gid=>"MEET・Media";   // 固定名稱，不能改（直播在 App 裡叫 MEET）
const ART_NK={feed:"名稱",live:"名稱",tie:"TIE 聊天室名稱"};
/* 名稱：TIE 聊天室自己一個；動態、直播等其他地方共用一個（連動）。沒改過就是藝名 */
const artNKey=k=>k==="tie"?"n_tie":"n_feed";   /* "cm"（個人社群）和舊的 "feed" 都存在 n_feed */
/* 藝名（管理員設定的那個，例如韓文藝名）：出道、打歌、結尾妖精、公司、人事這些正式場合都用這個，不用本人改的社群名 */
const stageNm=mid=>(MEMBERS[mid]||{}).name||"";   /* 11/17 一律英文藝名（以前 SKpedia 填了韓文藝名會用韓文） */
/* 11/17 名字規則（全 App）：外面一律用英文藝名（MEMBERS 的名字，管理員設定）；
   藝人自己改的「社群名稱」只在點進她的個人社群（主頁、主頁上的貼文）才顯示 → 用 artName(mid,"cm")；TIE 聊天室用自己的 TIE 名稱（"tie"） */
function artName(mid,k){ const m=MEMBERS[mid]; if(!m) return ""; if(adminView()) return m.name; if(k==="cm"||k==="live"||k==="tie") return artProf(mid)[artNKey(k)]||m.name; return m.name; }   /* 11/18 直播（粉絲端、藝人端都是）用藝人個人社群的名字 */
/* 管理員端（管理那一段）看到的都是管理員在後台設的原本名字，不管本人怎麼改 */
const adminView=()=>{ try{ return route().role==="admin"&&!!session()&&session().role==="admin"; }catch(e){ return false; } };
function origName(by,fallback){ const e=String(by||"").toLowerCase(); const a=e&&ACCOUNTS[e]; return realName(e)||(a&&a.name)||fallback||"粉絲"; }
const liveNick=by=>{ try{ return by?((S.get(K.nicks,{})||{})[String(by).toLowerCase()]||""):""; }catch(e){ return ""; } };
/* 名字：在社群裡（有 gid）用他在那個社群的暱稱；其他地方用 ME 的暱稱；管理端一律看本名 */
const shownName=(o,gid)=>{ if(adminView()&&o&&o.by) return origName(o.by,o.name); const g=gid||(o&&(o.gid||(o.postId&&postGid(o.postId)))); return (o&&o.by&&((g&&cmNkU(o.by,g))||liveNick(o.by)))||(o&&o.name)||"粉絲"; };
function setArtProf(mid,patch){ const all=S.get(K.artProf,{}); all[mid]={...(all[mid]||{}),...patch}; Object.keys(all[mid]).forEach(k=>{ if(!all[mid][k]) delete all[mid][k]; }); try{ S.set(K.artProf,all); return true; }catch(e){ toast("圖片太大，存不下來"); return false; } }
/* 頭貼照片裁成正方形（取中間），圓形頭貼才不會變形 */
async function squareImg(blob,max){ try{ const u=URL.createObjectURL(blob), im=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=u; });
  const s0=Math.min(im.naturalWidth,im.naturalHeight), sz=Math.min(max,s0), c=document.createElement("canvas"); c.width=c.height=sz;
  c.getContext("2d").drawImage(im,(im.naturalWidth-s0)/2,(im.naturalHeight-s0)/2,s0,s0,0,0,sz,sz); URL.revokeObjectURL(u);
  return await new Promise(res=>c.toBlob(b=>res(b||blob),"image/jpeg",.88)); }catch(e){ return blob; } }
/* 頭貼：有上傳就用照片，沒有就用名字第一個字 */
/* 藝人的頭貼、背景、簡介分兩組（跟名稱一樣各管各的）：
   ・TIE：在 TIE 的「⋯」抽屜裡改，只換 TIE（聊天室、TIE 列表、粉絲點頭貼看到的檔案、買 TIE 券的畫面）
   ・LOVE：在藝人首頁「編輯個人檔案」改，換動態、直播、社群這些地方
   ・TIE 還沒自己設定時，先用 LOVE 的；SNS 有自己的「編輯個人檔案」 */
const tieProf=mid=>{ const p=artProf(mid); return {avatar:p.av_tie||p.avatar||"",cover:p.cover_tie||p.cover||"",bio:p.bio_tie!=null?p.bio_tie:(p.bio||"")}; };
/* 名字第一個字（花體字也轉回一般字，不會變成「?」） */
const ini=x=>([...String(x||"").normalize("NFKC").trim()][0]||"").toUpperCase();
const mAvIn=(mid,pl)=>{ const m=MEMBERS[mid], u=(pl==="tie"?tieProf(mid).avatar:(artProf(mid).avatar||mPhoto(mid)))||(m&&m.npc?mPhoto(mid):""); /* 個人社群頭貼沒換過：用 Teaser 照 */ return u?`<span class="av-img av-bgi" role="img" aria-label="頭貼" style="background-image:url('${u}')"></span>`:(m?"H":""); };
const midOf=m=>Object.keys(MEMBERS).find(k=>MEMBERS[k]===m);
/* 團體照：團體用管理員上傳的出道照／團體照；SOLOIST 直接用本人的頭貼 */
const soloMid=gid=>Object.keys(MEMBERS).find(k=>MEMBERS[k].group===gid&&!MEMBERS[k].official);
/* 社群照片：團體用管理員上傳的出道／回歸照；SOLOIST 用本人的頭貼（規則：SOLOIST 不用管理員上傳） */
function gPhoto(gid){ const g=groupOf(gid); if(!g) return ""; return gPhotoMap()[gid]||(g.npc&&typeof npcGImg==="function"?npcGImg(gid):"")||""; }   // SOLO 也用管理員放的出道照；社群頭貼只在個人社群裡出現
/* TIE 券上的照片：管理員上傳的出道／回歸照（團體、SOLOIST 都可以傳），沒有就用社群照片 */
const tktPhoto=gid=>gPhotoMap()[gid]||gPhoto(gid);
const gIcoIn=g=>{ const u=gPhoto(g.id); return u?`<span class="g-ph" role="img" aria-label="${esc(g.name)}" style="background-image:url('${u}')"></span>`:esc(ini(g.name)); };
/* 社群的介紹：只用管理員寫的團體介紹（藝人個人簡介不放社群） */
function gIntro(gid){ const g=groupOf(gid); if(!g) return ""; return g.intro||""; }
/* 「NEW」標示：團建立後 3 天內才有，之後自動拿掉（各端一起） */
const gNew=g=>{ if(!g||!g.isNew) return false; const t=+String(g.id).replace(/^g/,""); if(!(t>1.5e12)) return false; const d=new Date(t), end=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3).getTime(); return Date.now()<end; };   // 出道當天＋2 天，第 3 天午夜撤下

/* ===== 藝人個人頁：藝人首頁和粉絲看到的同一個版面（照 Weverse） ===== */
function artMedia(posts){ const out=[]; posts.forEach(p=>{ (p.media||[]).forEach(x=>out.push({id:p.id,mid:x.kind==="video"?x.thumb||"":x.mid})); if(!p.media&&p.color!=null) out.push({id:p.id,c:p.color}); }); return out; }
function artCmList(mid){ const ps=new Set(getPosts().filter(p=>p.member===mid).map(p=>p.id));
  const L=[]; S.get(K.comments,[]).forEach(c=>{ const own=ps.has(c.postId);
    if(own&&c.reply) L.push({fan:c,text:c.reply.text,ts:c.reply.ts,postId:c.postId,cid:c.id,id:c.id+"_r"});
    (c.reps||[]).forEach(r=>{ if(r.author==="artist"&&(own||r.member===mid)) L.push({fan:c,text:r.text,ts:r.ts,postId:c.postId,cid:c.id,id:r.id}); });
    if(c.author==="artist"&&c.member===mid&&!own) L.push({fan:null,text:c.text,ts:c.ts,postId:c.postId,cid:c.id,id:c.id}); });   /* 團體：在其他團員貼文底下的留言也算 */
  return L; }
const ymdhm=ts=>{ const d=new Date(ts), z=n=>String(n).padStart(2,"0"); return `${z(d.getMonth()+1)}. ${z(d.getDate())}. ${z(d.getHours())}:${z(d.getMinutes())}`; };
function artProfileHtml(mid,own){ const M=MEMBERS[mid], p=artProf(mid), mates=own?groupArtists(M.group).filter(x=>x!==mid):[], tab=["cm","media"].includes(ui.mpTab)||(own&&ui.mpTab==="lt")||(mates.length&&ui.mpTab==="mates")?ui.mpTab:"post", old=!!ui.mpOld, b=getBdays()[mid]||M.bday, fo=(S.get(K.mFollow,{}))[mid], nm=artName(mid,"cm");
  let posts=getPosts().filter(x=>x.member===mid&&(own||!x.hidden)); const med=artMedia(posts); if(old) posts=[...posts].reverse();
  let cms=artCmList(mid).sort((a,b)=>b.ts-a.ts); if(old) cms.reverse();
  const evs=getEvents().filter(e=>e.member===mid);
  const body=tab==="cm"?(cms.length?cms.map(x=>`<button class="card ap2-cmc" data-a="openPost" data-id="${x.postId}" data-c="${x.cid||""}"><span class="ap2-cl"></span>${x.fan?`<span class="ap2-cq"><b>${esc(shownName(x.fan))}${x.fan.author==="artist"?`<span class="ap2-vf">${I.verified}</span>`:""}</b><em>${esc(x.fan.text)}</em></span>`:""}<span class="ap2-ch"><b>${esc(nm)}</b><span class="ap2-vf">${I.verified}</span><small>${ymdhm(x.ts)}</small></span>${trPlain("ac:"+(x.id||x.postId+":"+x.ts),x.text,"ap2-ct")}</button>`).join(""):`<div class="ux-empty"><span>💬</span><b>還沒有留言</b></div>`):false?(cms.length?cms.map(x=>`<button class="card ap2-cm" data-a="comments" data-id="${x.postId}">${x.fan?`<span class="ap2-cq"><b>${esc(x.fan.name)}</b>${trPlain("acq:"+(x.id||x.postId+":"+x.ts),x.fan.text,"")}</span>`:""}<span class="ap2-ch"><span class="ap2-cav" style="background:${grad(M.g)}">${mAvIn(mid)}</span><b>${esc(nm)}</b><span class="ap2-vf">${I.verified}</span><small>${ymdhm(x.ts)}</small></span>${trPlain("ac:"+(x.id||x.postId+":"+x.ts),x.text,"ap2-ct")}</button>`).join(""):`<p class="me-none">還沒有留言</p>`)
    :tab==="media"?(()=>{ const lv=meetOf(l=>l.member===mid), vs=vsecHtml(M.group,own); return (lv.length?`<div class="cm-sh"><h3>MEET</h3></div>${meetCards(lv)}`:"")+vs||`<p class="me-none">還沒有直播或影片</p>`; })()
    :tab==="mates"?(()=>{ let L=getPosts().filter(x=>mates.includes(x.member)&&!x.hidden).sort((a,b)=>b.ts-a.ts); if(old) L=L.reverse(); return L.length?L.map(x=>postCard(x,{prof:true})).join(""):`<p class="me-none">團員還沒有貼文</p>`; })()   /* 11/23 同團成員的貼文（像 Weverse：點進去可以留言、回覆；別團看不到） */
    :tab==="lt"&&own?ltTab(M.group)   /* 11/17 粉絲信放在藝人自己的主頁上（以前只在 ME 裡，太難找） */
    :tab==="party"?(evs.length?evs.map(e=>eventCard(e,{artist:own})).join(""):`<p class="me-none">還沒有 Party</p>`)
    :(posts.length?posts.map(x=>postCard(x,{mine:own,prof:true})).join(""):`<p class="me-none">還沒有貼文</p>`);   // 個人社群：點貼文任何地方進貼文、頭貼不再重進個人社群
  return `<header class="ap2-bar" id="apBar" style="--apbg:${p.cover?`url('${p.cover}')`:grad(M.g)}">${own?`<span class="ap2-bsp"></span>`:`<button class="ap2-ib" data-a="back" aria-label="返回">${I.back}</button>`}<span class="ap2-bt"><span class="ap2-bav" style="background:${grad(M.g)}">${mAvIn(mid)}</span><b>${esc(nm)}</b><span class="ap2-vf">${I.verified}</span></span><span class="ap2-bsp"></span></header>
  <section class="ap2-hero${p.cover?"":" nocv"}" id="apHero" style="${p.cover?`background-image:url('${p.cover}')`:`background:${grad(M.g)}`}"><span class="ap2-shade"></span>
    ${own?"":`<button class="ap2-ib ap2-back" data-a="back" aria-label="返回">${I.back}</button>`}
    ${own?`<button class="ap2-pen" data-a="artCoverEd" aria-label="更換背景">${UI_S.pen}</button>${artBell(mid,"ap2-ib ap2-bell")}`:""}
    <div class="ap2-c">${own?`<button class="ap2-av" data-a="artAvEd" aria-label="更換頭貼" style="background:${grad(M.g)}">${mAvIn(mid)}<i>${I.camera}</i></button>`:`<span class="ap2-av" style="background:${grad(M.g)}">${mAvIn(mid)}</span>`}
      ${b?`<small class="ap2-bd">🎂 ${esc(String(b).replace("-","月"))}日</small>`:""}
      <h2 class="ap2-n">${esc(nm)}<span class="ap2-vf">${I.verified}</span></h2>${ambBadge(mid,own)}
      ${own?`<div class="ap2-own"><button class="ap2-fo" data-a="artProfEdit">編輯個人檔案</button>${(session()||{}).role==="artist"?`<button class="ap2-fo ap2-shop" data-a="artShop">🛍 我的 SHOP</button>`:""}</div>`:`<button class="ap2-fo ${fo?"on":""}" data-a="mFollow" data-v="${mid}">${fo?"✓ 正在追蹤":"＋ 追蹤"}</button>`}</div></section>
  <nav class="ap2-tabs" style="grid-template-columns:repeat(${(own?4:3)+(mates.length?1:0)},minmax(0,1fr))">${[["post","貼文"],...(mates.length?[["mates","團員"]]:[]),["cm","留言"],["media",mediaName(M.group)],...(own?[["lt",ltNewN(mid)?`粉絲信 <i class="lt-dot" aria-label="${ltNewN(mid)} 封新信"></i>`:"粉絲信"]]:[])].map(([k,l])=>`<button class="${tab===k?"on":""}" data-a="mpTab" data-v="${k}">${l}</button>`).join("")}</nav>
  <main class="page ap2-body">${tab!=="media"&&tab!=="lt"?`<button class="ap2-sort" data-a="mpSort">${old?"按舊到新排序":"按新到舊排序"}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>`:""}${body}</main>`; }
function apBarSync(){ const b=document.getElementById("apBar"), h=document.getElementById("apHero"); if(!b||!h) return; const bb=parseFloat(getComputedStyle(b).top)||0, d=h.getBoundingClientRect().bottom-(bb+b.offsetHeight);
  b.classList.toggle("on",d<=1);   /* 背景照片整個滑到標題列下面才換成小標題列（以前提早 90px，名字和「編輯個人檔案」會從底下透出來） */
  const c=h.querySelector(".ap2-c"); if(c){ const o=Math.max(0,Math.min(1,(d-10)/140)); c.style.opacity=o<1?o.toFixed(3):""; c.style.pointerEvents=o<.3?"none":""; } }
/* 滑動中每一格畫面都檢查（iPhone 快速滑時 scroll 事件來得慢，照片會先透出來一下）；提早一點點出現 */
let apRaf=0, apLast=0; function apLoop(){ apBarSync(); apRaf=performance.now()-apLast<700?requestAnimationFrame(apLoop):0; }
const apKick=()=>{ apLast=performance.now(); if(!apRaf&&document.getElementById("apBar")) apRaf=requestAnimationFrame(apLoop); };
addEventListener("scroll",apKick,{passive:true}); addEventListener("touchmove",apKick,{passive:true}); addEventListener("touchstart",apKick,{passive:true});
/* 生日當天：打開 App 時全螢幕慶祝（一年一次） */
function artBdayCheck(mid){ if(!mid||layer.innerHTML||document.getElementById("coach")) return; if(bdayLeft(mid)!==0) return;
  const k=(session()||{}).email+"|"+wishKey(mid), seen=S.get(K.artBday,{}); if(seen[k]) return; seen[k]=Date.now(); S.set(K.artBday,seen);
  const m=MEMBERS[mid], w=S.get(K.bdayWish,{})[wishKey(mid)]||{n:0};
  const hearts=Array.from({length:16},(_,i)=>`<i style="--x:${(i*41)%100}%;--d:${(i%6)*.5}s;--c:${["#F9A8D4","#C7AEFF","#93C5FD","#FDE68A","#86EFAC","#FCA5A5"][i%6]}"></i>`).join("");
  setLayer(`<div class="cele bdc" data-a="celeClose" role="dialog" aria-label="生日快樂"><div class="cele-h">${hearts}</div>
    <div class="cele-t"><b class="cele-hp">🎂 HAPPY BIRTHDAY 🎂</b><em class="cele-br">${esc(artName(mid,"feed"))}</em></div>
    <div class="bdc-av" style="background:${grad(m.g)}">${mAvIn(mid)}</div>
    <p class="bdc-n">已經有 <b>${fmt(w.n)}</b> 位粉絲送上祝福</p></div>`,"cele");
  clearTimeout(ui.celeT); ui.celeT=setTimeout(()=>{ const c=layer.querySelector(".cele"); if(c) layer.innerHTML=""; },6500); }
/* TIE 的「⋯」：藝人自己的聊天室選單 */
function openTieArtDrawer(mid,still){ const m=MEMBERS[mid], p=tieProf(mid); ui.tieDrw=mid;
  setLayer(`<div class="t-drawer-w" data-a="tCloseLayer"><aside class="t-drawer ad-dw" role="dialog" aria-label="聊天室選單">
    <div class="ad-b">
      <div class="ad-cover" style="${p.cover?`background-image:url('${p.cover}')`:`background:${grad(m.g)}`}"><button class="ad-pen" data-a="artCoverEd" data-v="tie" aria-label="更換背景">${UI_S.pen}</button></div>
      <button class="ad-av" data-a="artAvEd" data-v="tie" style="background:${grad(m.g)}" aria-label="更換頭貼">${mAvIn(mid,"tie")}<i>${I.camera}</i></button>
      <div class="ad-name">${artBadge(mid)}<b>${esc(artName(mid,"tie"))}</b></div>
      <div class="ad-list">
        <button class="ad-row ad-tg" data-a="artTieOn" role="switch" aria-checked="${!tieOff(mid)}">${TI.bell}<span>開放粉絲訂閱 ${WHISPER_NAME}<small>${tieOff(mid)?"關著：粉絲沒辦法訂閱你":"開著：粉絲可以訂閱、收到你的訊息"}</small></span><b class="tg-sw ${tieOff(mid)?"":"on"}"><i></i></b></button>
        <button class="ad-row" data-a="artNameEd" data-v="tie">${TI.tag}<span>TIE 聊天室名稱</span><em>${esc(artName(mid,"tie"))}</em><i>›</i></button>
        <button class="ad-row" data-a="artBioEd" data-v="tie">${TI.star}<span>個人簡介</span><em>${esc(p.bio||"還沒寫")}</em><i>›</i></button>
        <button class="ad-row" data-a="aTieBg">${TI.star}<span>聊天室背景</span><i>›</i></button>
        <button class="ad-row" data-a="tWelcome">${TI.bell}<span>TIE歡迎語</span><i>›</i></button>
        <button class="ad-row" data-a="artColorEd">${TI.star}<span>我的顏色</span><em><i class="ac-dot" style="background:${artColor(mid)}"></i>${ART_COLORS.find(x=>x[0]===artColor(mid))[1]}</em><i>›</i></button>
      </div></div></aside></div>`,"drawer");
  if(still){ const d=layer.querySelector(".t-drawer-w"); if(d){ d.style.transition="none"; d.querySelectorAll("*").forEach(x=>x.style.transition="none"); d.classList.add("open"); requestAnimationFrame(()=>{ d.style.transition=""; d.querySelectorAll("*").forEach(x=>x.style.transition=""); }); } return; }   /* 換完頭貼／背景：抽屜留在原地，直接看到新的 */
  requestAnimationFrame(()=>{ const d=layer.querySelector(".t-drawer-w"); if(d) d.classList.add("open"); }); }
/* 粉絲點 TIE 抽屜裡的藝人：看藝人自己設定的頭貼、背景、簡介 */
function openArtistProfile(mid){ const m=MEMBERS[mid], p=tieProf(mid), g=groupOf(m.group);
  setLayer(`<div class="apf" role="dialog" aria-label="${esc(m.name)}" style="${p.cover?`background:#000 url('${p.cover}') center/cover no-repeat`:`background:${grad(m.g)}`}"><button class="apf-x" data-a="apfClose" aria-label="關閉">${XI}</button>
    <div class="apf-av" style="background:${grad(m.g)}">${mAvIn(mid,"tie")}</div>
    <div class="apf-nm">${artBadge(mid)}<h2>${esc(artName(mid,"tie"))}</h2></div>
    <div class="apf-bio">${p.bio?esc(p.bio):""}</div>
    <div class="apf-pill">${g&&g.solo?esc(g.name):gTag(g)+esc(m.name)}</div>${(()=>{ const se=session(); return se&&se.role==="fan"&&!isActive(mid)?`<button class="apf-add" data-a="apfAdd" data-m="${mid}">添加 ${WHISPER_NAME} 好友</button>`:""; })()}</div>`,"apf"); }
/* 禁用字詞：粉絲的 TIE、留言、直播聊天都會擋 */
const BAN_DEF=["幹你","操你","靠北","雞掰","雞巴","婊子","賤人","去死","死全家","白痴","智障","fuck","shit","bitch","asshole"];
const bannedList=()=>S.get(K.banned,BAN_DEF);
function hasBanned(t){ const x=String(t||"").toLowerCase().replace(/\s+/g,""); return bannedList().some(w=>w&&x.includes(String(w).toLowerCase().replace(/\s+/g,""))); }
/* 歧視、仇恨字眼：不管管理員清單怎麼設都一律擋（含變形寫法） */
const SLUR_RE=[/n+[i1!l|y]+[gq6]+[gq6]*[e3a4@]*r+/,/n+[i1!l|y]+[gq6]+[gq6]+[a4@]+h*/,/f+[a4@]+[gq]+[gq]*[o0]+t/,/ch[i1]nk/,/k[i1]ke/,/retard/,/黑鬼/,/支那/,/死gay/];
function hasSlur(t){ const x=String(t||"").toLowerCase().replace(/[0-9]/g,c=>({"0":"o","1":"i","3":"e","4":"a","6":"g"})[c]||c).replace(/[^a-z\u4e00-\u9fff@!|]/g,""); return SLUR_RE.some(r=>r.test(x)); }
function nameBlock(t){ if(usedName(t)){ toast("這個名稱以前有人用過，不能再用，換一個吧"); return true; } if(!nameFoul(t)) return false; toast("這個名稱不能用，換一個吧"); return true; }
/* 粉絲帳號轉成藝人帳號後，舊的帳號名、名稱記在後台，誰都不能再用（避免冒充） */
const nameKey=t=>String(t||"").normalize("NFKC").toLowerCase().replace(/[\s._\-·・]/g,"");
const usedName=t=>{ const k=nameKey(t); return !!k&&(S.get(K.usedNames,[])||[]).some(x=>nameKey(x.v)===k); };
/* 髒話（中文、英文、韓文）：管理員的禁用字詞清單以外，這些一律擋（「幹嘛、幹部、能幹」不算） */
/* 注意：不能用 (?<! ) 這種「往前看」的正規式，iOS 16.4 以前（例如 iPhone 7／8 的 iOS 15）會讓整支 App 白畫面 */
const PROF_RE=/(?:^|[^能才精主骨樹軀實苦公])幹(?![嘛麻啥什活部掉得的過練事勁線細])|操[你妳他她]|靠[北杯腰夭]|[雞機]掰|雞巴|婊子|賤[人貨]|去死|死全家|白[痴癡]|智障|他媽|[你妳]媽的|三小(?![時節隻段組])|屁眼|王八蛋|f+u+c+k|sh[i1!]t|b[i1!]tch|asshole|cunt|씨발|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|개새끼|좆|존나|ㅈㄴ/i;
/* 12/28 她：取名字不能打髒話。中間夾空格、符號、全形字也抓得到（帳號名稱、蒙面歌王的面具名、狼人殺的桌名都用這個） */
const FOUL_RE=/幹[您林拎]|肏|[機雞]8|老母|破麻|賤婊|傻[逼屄]|[雞机]掰|妓女|ㄍㄋㄋ|ㄍㄋㄇ|ㄍㄋㄌㄇ|ㄐㄅ|ㄎㄅ|nmsl|cnmb?$|^cnm|wtf|dick(?![ei])|pussy|개새|새끼|꺼져|닥쳐|くそ|死ね/i;
function nameFoul(t){ const a=String(t||"").normalize("NFKC"), b=a.replace(/[\s._\-~*・·、，。,/\\|+=^'"()（）「」!?！？]/g,""); return [a,b].some(x=>PROF_RE.test(x.replace(/\s+/g,""))||FOUL_RE.test(x)||hasSlur(x)||hasBanned(x)); }
function banBlock(t){ if(PROF_RE.test(String(t||"").replace(/\s+/g,""))){ toast("訊息裡有禁用的字詞，沒辦法送出"); return true; } if(hasSlur(t)){ toast("訊息裡有禁用的字詞，沒辦法送出"); return true; } if(!hasBanned(t)) return false; toast("訊息裡有禁用的字詞，沒辦法送出"); return true; }
function viewBanned(){ return `<main class="page"><section class="card studio"><span class="fld-lab">禁用字詞（一行一個）</span><label class="field th-ta"><textarea id="banTa" rows="12" placeholder="輸入文字">${esc(bannedList().join("\n"))}</textarea></label><button class="btn btn-main btn-block" data-a="banSave">儲存</button></section></main>`; }

/* TIE：藝人回覆粉絲（粉絲端看不到是哪位粉絲寫的） */
const TI_REPLY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const tieRq=(r,me,noTr)=>`<div class="t-rp ${me?"me":""}"><small>${(session()||{}).role==="artist"?"你的回覆：":"ARTIST 的回覆："}</small><p>${esc(r.text)}</p>${r.tr&&!noTr?`<p class="t-rp-tr">${esc(r.tr)}</p>`:""}</div>`;
(()=>{ let sx=0,sy=0,el=null,dx=0,lock=0;
  document.addEventListener("touchstart",e=>{ const t=e.target.closest&&e.target.closest("[data-sw]"); el=t||null; if(!el) return; sx=e.touches[0].clientX; sy=e.touches[0].clientY; dx=0; lock=0; el.style.transition="none"; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!el) return; const x=e.touches[0].clientX-sx, y=e.touches[0].clientY-sy; if(!lock&&(Math.abs(x)>8||Math.abs(y)>8)) lock=Math.abs(x)>Math.abs(y)?1:2; if(lock!==1) return; dx=Math.max(-84,Math.min(0,x)); el.style.transform=`translateX(${dx}px)`; el.classList.toggle("sw-on",dx<-56); },{passive:true});
  const end=()=>{ if(!el) return; const id=el.dataset.sw, hit=dx<-56; el.style.transition="transform .28s cubic-bezier(.2,.8,.2,1)"; el.style.transform=""; el.classList.remove("sw-on"); el=null; dx=0;
    if(hit){ hap(8); ui.tReply=id; render(); const i=document.getElementById("win"); if(i) i.focus(); } };
  document.addEventListener("touchend",end); document.addEventListener("touchcancel",end); })();

/* ===== 忘記密碼：文字在卡片正中間（毛玻璃），吉祥物和 emoji 在後面當背景掉下來，可以拖著玩 ===== */
function openForgot(){
  setLayer(`<div class="fg-w" data-a="fgClose"><div class="fg-d" role="dialog" aria-labelledby="fgT">
    <div class="fg-box" id="fgBox"><span class="fg-blob a"></span><span class="fg-blob b"></span><span class="fg-blob c"></span></div>
    <div class="fg-card" data-a="fgNoop"><span class="fg-fl" aria-hidden="true">${["🎀","✨","💗","💛","💜"].map((e,i)=>`<i style="left:${15+i*18}%;animation-delay:${i*.8}s">${e}</i>`).join("")}</span><b class="fg-t2" id="fgT">忘記密碼？</b><p class="fg-p">請到社群詢問管理員，謝謝 💜</p><button class="fg-ok2" data-a="fgClose">知道了</button></div>
  </div></div>`,"fg");
  requestAnimationFrame(fgStart); }
function closeForgot(){ const w=layer.querySelector(".fg-w"); if(!w) return; w.classList.add("out"); setTimeout(()=>{ if(layer.querySelector(".fg-w")) layer.innerHTML=""; },220); }
function fgStart(){ const box=document.getElementById("fgBox"); if(!box) return; const W=box.clientWidth, H=box.clientHeight;
  const sps=["cat","dog","fox","lizard"], exs=["smile","wink","love","wow"], emo=["💜","🌟","🎀","🍓","☀️","💋","🫧","🌈","✨","🍑","🩷","⭐️"], items=[];
  const N=20;
  for(let i=0;i<N;i++){ const isM=i%2===0, r=isM?30+Math.random()*6:19+Math.random()*5, el=document.createElement("span"); el.className="fg-it"+(isM?" m":"");
    if(isM){ let u=""; try{ u=svgUrl(64,64,`<g transform="translate(-4 -3) scale(.3)">${msHead(sps[(i/2)%4|0],exs[(i/8|0)%4])}</g>`); }catch(e){} if(u) el.style.backgroundImage=`url("${u}")`; else el.textContent="💜"; }
    else { el.textContent=emo[(i/2|0)%emo.length]; el.style.fontSize=(r*1.5)+"px"; }
    el.style.width=el.style.height=(r*2)+"px"; box.appendChild(el);
    const tilt=Math.random()*24-12;
    items.push({el,r,x:r+Math.random()*(W-2*r),y:-r-40-i*38,vx:(Math.random()-.5)*2.4,vy:0,tilt,a:tilt}); }
  let drag=null, last=null;
  const pick=e=>{ const b=box.getBoundingClientRect(), px=e.clientX-b.left, py=e.clientY-b.top; let best=null, bd=1e9; for(const o of items){ const d=Math.hypot(o.x-px,o.y-py); if(d<o.r+6&&d<bd){ best=o; bd=d; } } return best; };
  const host=box.parentElement;
  host.addEventListener("pointerdown",e=>{ if(e.target.closest(".fg-ok,.fg-card")) return; const o=pick(e); if(!o) return; drag=o; o.el.classList.add("held"); try{ host.setPointerCapture(e.pointerId); }catch(err){} const b=box.getBoundingClientRect(); o.ox=e.clientX-b.left-o.x; o.oy=e.clientY-b.top-o.y; o.vx=o.vy=0; last={x:e.clientX,y:e.clientY,t:performance.now()}; e.preventDefault(); });
  host.addEventListener("pointermove",e=>{ if(!drag) return; const b=box.getBoundingClientRect(), now=performance.now(), dt=Math.max(8,now-last.t); drag.vx=(e.clientX-last.x)/dt*16; drag.vy=(e.clientY-last.y)/dt*16; drag.x=Math.max(drag.r,Math.min(W-drag.r,e.clientX-b.left-drag.ox)); drag.y=Math.max(drag.r,Math.min(H-drag.r,e.clientY-b.top-drag.oy)); last={x:e.clientX,y:e.clientY,t:now}; });
  const up=()=>{ if(drag){ drag.vx=Math.max(-24,Math.min(24,drag.vx)); drag.vy=Math.max(-24,Math.min(24,drag.vy)); drag.el.classList.remove("held"); } drag=null; };
  host.addEventListener("pointerup",up); host.addEventListener("pointercancel",up);
  const step=()=>{ if(!box.isConnected) return;
    for(const o of items){ if(o===drag) continue; o.vy+=.42; o.vx*=.985; o.vy*=.995; o.x+=o.vx; o.y+=o.vy;
      if(o.x<o.r){ o.x=o.r; o.vx=Math.abs(o.vx)*.5; } if(o.x>W-o.r){ o.x=W-o.r; o.vx=-Math.abs(o.vx)*.5; }
      if(o.y>H-o.r){ o.y=H-o.r; o.vy=-Math.abs(o.vy)*.35; if(Math.abs(o.vy)<1) o.vy=0; o.vx*=.85; } }
    for(let k=0;k<4;k++) for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){ const a=items[i], b=items[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy), m=a.r+b.r-2;
      if(d>0&&d<m){ const nx=dx/d, ny=dy/d, fa=a===drag?0:b===drag?1:.5, ov=m-d; a.x-=nx*ov*fa; a.y-=ny*ov*fa; b.x+=nx*ov*(1-fa); b.y+=ny*ov*(1-fa);
        if(k===0){ const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(rv<0){ const jj=1.2*rv/2; if(a!==drag){ a.vx+=jj*nx; a.vy+=jj*ny; } if(b!==drag){ b.vx-=jj*nx; b.vy-=jj*ny; } } } } }
    for(const o of items){ if(o.y>H-o.r) o.y=H-o.r; if(o.x<o.r) o.x=o.r; if(o.x>W-o.r) o.x=W-o.r;
      if(Math.abs(o.vx)<.05) o.vx=0;
      const target=o===drag?Math.max(-18,Math.min(18,o.vx*2)):o.tilt+Math.max(-10,Math.min(10,o.vx*1.5)); o.a+=(target-o.a)*.15;
      o.el.style.transform=`translate(${(o.x-o.r).toFixed(1)}px,${(o.y-o.r).toFixed(1)}px) rotate(${o.a.toFixed(1)}deg)`; }
    requestAnimationFrame(step); };
  requestAnimationFrame(step); }

/* ===== 管理員：不管在哪一端，看到不當內容都能馬上處理 ===== */
/* 在藝人端：不顯示粉絲是誰（FROM FAN），只寫「這位粉絲」 */
function admQuick(item){ ui.amItem=item; const r0=route(), artSide=(r0&&r0.role==="artist")||(session()||{}).role==="artist"; const nm=artSide?"這位粉絲":shownName({name:item.name,by:item.by});
  iosSheet([["刪除這則","amDo",'data-v="del"'],[`禁言 ${esc(nm)} 24 小時`,"amDo",'data-v="24"'],[`禁言 ${esc(nm)} 7 天`,"amDo",'data-v="168"'],[`停權 ${esc(nm)}`,"amDo",'data-v="ban"']],{cancel:"取消",stack:true}); }
function amApply(v){ const it=ui.amItem; if(!it) return; const stk=layer.querySelector(".ios-w.stk"); if(stk) stk.remove(); else layer.innerHTML="";
  if(v==="del"){ const r={kind:it.kind,commentId:it.commentId,ref:it.ref||{},who:it.who}; if(it.kind==="fanpost") S.set(K.fanPosts,S.get(K.fanPosts,[]).filter(x=>x.id!==it.id)); else removeReported(r);
    const L=S.get(K.reports,[]); L.push({id:"rp"+Date.now(),key:"adm:"+Date.now(),kind:it.kind==="fanpost"?"comment":it.kind,commentId:it.commentId,postId:it.postId,ref:{...(it.ref||{}),by:it.by},text:it.text,name:it.name,who:it.who,reason:"管理員直接處理",by:"admin",count:1,ts:Date.now(),status:"removed",doneTs:Date.now()}); S.set(K.reports,L);
    toast("已刪除"); }
  else { const key=it.who; if(!key){ toast("找不到這個帳號"); return; } const all=getMutes(); all[key]=v==="ban"?{ban:true,ts:Date.now()}:{until:Date.now()+(+v)*3600e3,ts:Date.now()}; S.set(K.mutes,all); toast(v==="ban"?"已停權":`已禁言 ${+v>=168?"7 天":"24 小時"}`); }
  ui.amItem=null; if(ui.sheet) renderComments(true); else { const y=window.scrollY; render(); window.scrollTo(0,y); } }

/* ===== 藝人的通知抽屜：HAECHU 公告、粉絲留言、TIE 回覆 ===== */
function artNotifList(mid){ const m=MEMBERS[mid]; if(!m) return []; const L=[], my=new Set(getPosts().filter(p=>p.member===mid).map(p=>p.id));
  cmNoticesOf&&cmNoticesOf(m.group,"c").slice(0,5).forEach(n=>L.push({ts:n.ts,k:"gn",t:`${groupOf(m.group).name} 公告`,b:n.title,a:"gnOpen",v:n.id}));
  S.get(K.comments,[]).filter(c=>my.has(c.postId)&&c.author!=="artist").slice(-30).forEach(c=>L.push({ts:c.ts,k:"cm",t:"新留言",b:`${c.name}：${c.text}`,a:"comments",v:c.postId,c}));
  const tw=getWhispers().filter(w=>w.member===mid&&w.from!=="artist"); if(tw.length){ const last=tw[tw.length-1]; L.push({ts:last.ts,k:"tie",t:`${WHISPER_NAME} 粉絲回覆`,b:`共 ${tw.length} 則，最新：${last.text}`,a:"tab",v:"whisper",tw}); }
  coInvites(mid).forEach(l=>L.push({ts:l.co.ts,k:"live",t:"連線邀請",b:`${MEMBERS[l.member].name} 邀請你一起直播：${l.title||""}`,a:"tab",v:"live"}));
  try{ const d=snDB(), id="m:"+mid; d.stories.filter(s=>!s.del&&s.uid!==id&&(s.ment||[]).some(x=>x.u===id)).slice(-10).forEach(s=>{ const u=snUser(s.uid)||{}; L.push({ts:s.ts,k:"sns",t:`${u.u||u.name||""} 在限時動態中提到你`,b:"",a:"openSns",v:""}); }); d.posts.filter(p=>p.uid!==id&&(p.tags||[]).includes(id)).slice(-10).forEach(p=>{ const u=snUser(p.uid)||{}; L.push({ts:p.ts,k:"sns",t:`${u.u||u.name||""} 在貼文中標註了你`,b:"",a:"openSns",v:""}); }); }catch(e){}
  ptGrants().filter(g=>g.mid===mid&&g.art&&!/^uf[_m]/.test(g.id)&&!/^tka_/.test(g.id)).slice(-20).forEach(g=>L.push({ts:g.ts,k:"pt",t:`${g.n>=0?"獲得":"扣除"} ${fmt(Math.abs(g.n||0))} 積分${g.why?"・"+g.why:""}`,b:"",a:"tab",v:"points",n:+g.n||0,why:g.why||"積分"}));
  try{ fsArtNotes(mid).forEach(x=>L.push(x)); }catch(e){}
  try{ const nx=clNext(), q=nx&&clLeft(m.group,mid,nx); if(nx&&q.n>=CL_MAX.n&&!m.npc&&!m.official) L.push({ts:Math.max(+new Date(2026,10+nx-1,1,12),+new Date(2027,0,1,12)),k:"cl",t:`${clVolMonth(nx)} 月號卡包的小卡可以放了`,b:`${clVolMonth(nx)}/1 晚上 8 點開賣，月底前放好。每人最多 3 張，再加 1 張 HIDDEN`,a:"clNxGo",v:nx}); }catch(e){}
  { const q=tieQuiet().find(x=>x.mid===mid); if(q) L.push({ts:q.at,k:"tie",t:`${WHISPER_NAME} 提醒`,b:q.days>=4?`已經 ${q.days} 天沒有傳 ${WHISPER_NAME} 訊息了，每多一天扣一次${TIE_QUIET_FINE()}。`:`已經 ${q.days} 天沒有傳 ${WHISPER_NAME} 訊息了，明天再沒傳會扣${TIE_QUIET_FINE()}。`,a:"tab",v:"whisper"}); }
  return L.sort((a,b)=>b.ts-a.ts).slice(0,40); }
const artBell=(mid,c)=>{ const u=artNUnread(mid); return `<button class="${c} nbell ${u?"on":""}" data-a="artNotifs" aria-label="通知${u?"（有新通知）":""}">${I.bell}${u?'<span class="dot"></span>':""}</button>`; };
const artNUnread=mid=>{ const seen=(S.get(K.artNSeen,{})[mid])||0; return artNotifList(mid).some(x=>x.ts>seen); };
/* 1/1 重做成跟粉絲端一樣：分「新的／今天／昨天／之前」，留言有頭像和貼文縮圖，同一篇的留言、同一天同原因的積分各收成一列 */
const AN_K={ann:["news","#444A57"],gn:["news","#444A57"],cm:["cm","#14A06F"],tie:["tie","#8B5CF6"],pt:["star","#E08A00"],sns:["post","#E0559A"],live:["live","#E5484D"],fs:["post","#0E9F8A"],cl:["star","#8B5CF6"]}, AN_F=[["all","全部"],["fan","粉絲"],["pt","積分"],["hq","公告・行程"]];
const anCat=x=>x.n!=null?"pt":x.k==="cm"||x.tw||x.k==="sns"?"fan":"hq";
function anRow(L,seen){ const x=L[0], at=x.a?`data-a="${x.a}" data-v="${esc(x.v)}" data-id="${esc(x.v)}"`:"", ic=(k,c)=>`<svg viewBox="0 0 24 24" fill="${c||"currentColor"}">${NF_I[k]}</svg>`, [k,co]=AN_K[x.n==null&&x.k==="pt"?"fs":x.k]||AN_K.ann;
  const row=(av,who,act,tx,more="",th="")=>`<button class="nf" ${at}><span class="nf-av">${av}</span><span class="nf-x"><span class="nf-h"><b>${esc(who)}</b><time>${nfTime(x.ts)}</time></span>${act?`<small>${esc(act)}</small>`:""}${tx?`<p>${esc(tx)}</p>`:""}${more?`<small class="nf-n">${more}</small>`:""}</span>${th}</button>`, big=`<i class="nf-ic" style="background:${co}">${ic(k)}</i>`;
  if(x.c){ const p=getPosts().find(q=>q.id===x.v), m=p&&MEMBERS[p.member], h=p&&(p.media||[])[0], cn=c=>shownName(c,m?m.group:""), W=[...new Set(L.map(q=>q.c.by||q.c.name))]; return row(cmWhoAv(x.c,m?m.group:"","nf-w",x.c.g||3)+`<em style="background:${co}">${ic(k)}</em>`,cn(x.c),W.length>1?`和其他 ${W.length-1} 人留言了你的貼文`:"留言了你的貼文",x.c.text,L.length>1?`還有 ${L.length-1} 則留言`:"",h?`<span class="nf-th"><img data-mid="${esc(h.kind==="video"?h.thumb||"":h.mid)}" alt=""></span>`:""); }
  if(x.tw){ const nw=x.tw.filter(w=>w.ts>seen).length, l=x.tw[x.tw.length-1]; return row(big,`${WHISPER_NAME} 粉絲回覆`,"",l.text||"傳了照片或語音",nw?`${nw} 則新的回覆`:`共 ${fmt(x.tw.length)} 則`); }
  if(x.n!=null){ const n=L.reduce((a,q)=>a+q.n,0); return `<button class="nf nf-pt" ${at}><span class="nf-av">${big}</span><span class="nf-x"><span class="nf-h"><b>${esc(x.why)}</b></span><small>${L.length>1?`${L.length} 筆・`:""}${nfTime(x.ts)}</small></span><strong class="${n<0?"dn":""}">${n<0?"−":"+"}${fmt(Math.abs(n))}</strong></button>`; }
  return row(big,x.t,"",x.b); }
function openArtNotifs(keep){ const mid=session().member; if(!mid) return; const L=artNotifList(mid), D0=dayStart(Date.now());
  if(keep!==true||ui.anMid!==mid||ui.anSeen==null){ ui.anSeen=(S.get(K.artNSeen,{})[mid])||0; ui.anMid=mid; ui.anF="all"; } const seen=ui.anSeen, f=ui.anF||"all", G=[[],[],[],[]];
  L.filter(x=>f==="all"||anCat(x)===f).forEach(x=>{ const A=G[x.ts>seen?0:x.ts>=D0?1:x.ts>=D0-864e5?2:3], l=x.c?A.find(q=>q[0].c&&q[0].v===x.v):x.n!=null?A.find(q=>q[0].n!=null&&q[0].why===x.why&&q[0].n<0===x.n<0&&dayStart(q[0].ts)===dayStart(x.ts)):null; l?l.push(x):A.push([x]); });
  setLayer(`<div class="tiei"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>通知</b><span class="sh-sp"></span></header>
    <div class="tiei-body nfp nf-art"><nav class="nf-tabs">${AN_F.map(([k,n])=>`<button class="${f===k?"on":""}" data-a="anF" data-v="${k}">${n}</button>`).join("")}</nav><div class="artn-pin">${f==="all"||f==="hq"?pinnedHtml():""}</div>${G.map((A,i)=>A.length?`<section class="nf-s${i?"":" new"}"><h3>${["新的","今天","昨天","之前"][i]}</h3>${A.map(q=>anRow(q,seen)).join("")}</section>`:"").join("")||`<p class="nf-no">還沒有通知</p>`}</div></div>`,"artn"); hydrateMedia(layer);
  const A=S.get(K.artNSeen,{}); A[mid]=Math.max(Date.now(),...L.map(x=>x.ts||0)); S.set(K.artNSeen,A);   /* 有些手機時間比較快，留言的時間會在「未來」→ 用最新那則的時間，紅點才不會一直亮 */
  document.querySelectorAll('.nbell.on[data-a="artNotifs"]').forEach(b=>{ b.classList.remove("on"); const d=b.querySelector(".dot"); if(d) d.remove(); }); }   /* 12/31 打開就馬上熄掉，不用等換頁 */

/* 1/1 點通知要去別頁（積分、TIE、簽售、SNS）：把通知收起來，不然會蓋在上面像沒反應 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest(".nf-art .nf"); if(t&&/^(tab|uniGo|openSns)$/.test(t.dataset.a||"")) setTimeout(()=>{ if(layer.querySelector(".nf-art")) layer.innerHTML=""; },0); });

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="clNxGo"]'); if(t){ ui.cmTab="cl"; ui.cmVol=+t.dataset.v; layer.innerHTML=""; artAlbumsSheet(); } });
/* SNS：輪播滑動時更新 1/3 和下面的點點 */
document.addEventListener("scroll",e=>{ const c=e.target; if(!c||!c.classList||!c.classList.contains("sn-car")) return; const n=c.children.length, i=Math.round(c.scrollLeft/Math.max(1,c.clientWidth)); const m=c.parentElement, cnt=m&&m.querySelector(".sn-cnt"); if(cnt) cnt.textContent=`${i+1}/${n}`; const dots=m&&m.nextElementSibling; if(dots&&dots.classList.contains("sn-dots")) snDotsSet(dots,i); },true);
/* 藝人在自己的動態下留言（不是回覆某位粉絲） */
function addArtistComment(postId,text,who){ const p=getPosts().find(x=>x.id===postId); if(!p) return; who=who&&MEMBERS[who]?who:p.member; const m=MEMBERS[who];
  const c={id:"c"+Date.now(),postId,author:"artist",member:who,by:myEmail(),name:m.name,g:m.g,text,ts:Date.now(),reply:null};
  S.set(K.comments,[...S.get(K.comments,[]),c]); try{ feedPush({kind:"acomment",member:who,host:p.member,group:p.group,text:text.slice(0,80),postId:p.id,commentId:c.id,color:null},"g:"+p.group); }catch(e){} return c; }


I.camera=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>`;
