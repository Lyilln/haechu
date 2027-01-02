/* HAECHU｜團體社群頁、留言、貼文頁 */
/* =========================================================
   社群頁（仿 Weverse 的團體社群）：#/fan/grp?id=團&p=home|feed|media|shop|about&m=成員
   ・每個團有代表色：管理員上傳專輯封面時，自動從封面取顏色；還沒有封面就用團的顏色
   ========================================================= */
function gTheme(gid){ const t=(S.get(K.gTheme,{}))[gid]; if(t) return t; const g=groupOf(gid); return g?GRADS[g.g%GRADS.length][0]:"#8843FB"; }
/* 從封面取代表色：找封面裡最多、最有顏色的那一塊，再調成白字看得清楚的深淺 */
function domColor(img){ const c=document.createElement("canvas"); c.width=24; c.height=24; const x=c.getContext("2d"); x.drawImage(img,0,0,24,24); const d=x.getImageData(0,0,24,24).data; const bins={};
  for(let i=0;i<d.length;i+=4){ const r=d[i],g=d[i+1],b=d[i+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); const w=1+(mx-mn)/32; if(mx-mn<14&&(mx>232||mx<30)) continue; const k=(r>>5)+","+(g>>5)+","+(b>>5); const o=bins[k]||(bins[k]={w:0,r:0,g:0,b:0,c:0}); o.w+=w; o.r+=r; o.g+=g; o.b+=b; o.c++; }
  const o=Object.values(bins).sort((a,b)=>b.w-a.w)[0]; if(!o) return null; let r=o.r/o.c/255, g=o.g/o.c/255, b=o.b/o.c/255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h=0, s=0, l=(mx+mn)/2; if(mx!==mn){ const dd=mx-mn; s=l>.5?dd/(2-mx-mn):dd/(mx+mn); h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4; h/=6; }
  s=Math.max(s,.38); l=Math.min(Math.max(l,.38),.52); return `hsl(${Math.round(h*360)},${Math.round(s*100)}%,${Math.round(l*100)}%)`; }
const grpHash=(gid,p,m)=>`#/fan/grp?id=${encodeURIComponent(gid)}${p&&p!=="home"?"&p="+p:""}${m?"&m="+encodeURIComponent(m):""}`;
/* 社群人數：真的有加入這個社群的帳號數 */
const gFans=gid=>{ const nb=(typeof isNpcG==="function"&&isNpcG(gid))?8000+strHash("fans"+gid)%90000:0; if(nb) return nb+(HB_ON?+(HB.fans[gid]||0):0); if(HB_ON) return +(HB.fans[gid]||0); let n=0; try{ Object.keys(localStorage).filter(k=>k===K.fanArtists||k.startsWith(K.fanArtists+"@")).forEach(k=>{ try{ if((JSON.parse(localStorage.getItem(k))||[]).includes(gid)) n++; }catch(e){} }); }catch(e){} return n; };
const fmtW=n=>n>=10000?(n/10000).toFixed(n>=100000?0:1).replace(/\.0$/,"")+" 萬":fmt(n);
/* ===== 社群頁 v2（照 Weverse 影片）：封面照到最上面、捲動後上方才出現團名列、右下「＋」發表、右上「⋮」查看更多 ===== */
const XI='<svg class="xi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
const I3={dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20h4l10.5-10.5-4-4L4 16v4zM16 4l4 4 1.3-1.3a1.4 1.4 0 0 0 0-2L19.3 2.7a1.4 1.4 0 0 0-2 0z"/></svg>',
  letter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
  bm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
  log:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M4 12h10M4 18h7M17 14l2 2 3-4"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8" stroke-linecap="round"/></svg>',
  stack:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M3 7v13a1 1 0 0 0 1 1h13" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 4h6l1.5 2H20a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.5z"/><circle cx="12" cy="12.5" r="3.5" fill="#fff"/></svg>'};
/* 預設頭像（沒有照片、或網路不好照片跑不出來時）：漸層圓 + App 的「星」字標 */
const defAv=(cls="")=>`<span class="lav ${cls}"><i>${esc(((typeof ME!=="undefined"&&ME&&ME.name)||"粉").trim()[0]||"粉")}</i></span>`;
const CMAVU="daisuki_cmav_u";
const cmAvU=(by,gid)=>{ try{ const M=(S.get(CMAVU,{})||{})[String(by||"").toLowerCase()]||{}; return M[gid]||M._||""; }catch(e){ return ""; } };
const cmAvatar=(gid,cls="")=>{ try{ if(typeof rwOwnFrame==="function"&&rwOwnFrame()) cls+=rwFsCls(); }catch(e){} const u=PCI[`cmav|${gid}`]||cmAvU(myEmail(),gid); return u?`<span class="lav img ${cls}"><img src="${esc(u)}" alt=""></span>`:defAv(cls); };
/* 留言、粉絲貼文的頭貼：作者在這個社群現在的頭貼，沒有就用字 */
const cmWhoAv=(o,gid,cls,g)=>{ try{ if(o&&o.by&&typeof rwFxOf==="function"){ const q=rwFxOf(o.by); if(q.fr) cls+=" rw-fr fs"+(q.fs||1); } }catch(e){} const u=o&&o.by&&cmAvU(o.by,gid); return u?`<span class="${cls}" style="background:${grad(g)}"><img class="cm-avi" src="${esc(u)}" alt=""></span>`:`<span class="${cls}" style="background:${grad(g)}">${esc(ini(shownName(o)))}</span>`; };
async function cmAvSync(gid,blob){ try{ const me=myEmail(); if(!me||!blob) return; const b=await shrinkImg(blob,320); let url=HB_ON?await hbImgUrl("cmav_"+me.replace(/[^a-z0-9]/g,"_")+"_"+gid+"_"+Date.now().toString(36)+".jpg",b):null;
  if(!url) url=await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); });
  const A={...(S.get(CMAVU,{})||{})}; A[me]={...(A[me]||{}),[gid]:url}; S.set(CMAVU,A); render(); }catch(e){} }
/* 之前換過、只存在這支手機的社群頭貼：補傳一次，大家才看得到 */
setTimeout(async()=>{ try{ const me=myEmail(); if(!me) return; for(const k of (S.get(K.pcImgs,[])||[]).filter(k=>k.startsWith("cmav|"))){ const gid=k.slice(5); if(cmAvU(me,gid)||!PCI[k]) continue; const b=await (await fetch(PCI[k])).blob(); await cmAvSync(gid,b); } }catch(e){} },9000);
/* 社群個人檔案（照 Weverse）：每個社群各自一份暱稱、頭貼、簡介，跟 ME 的暱稱、其他社群都不互通
   ・第一次進這個社群：先用當下 ME 的暱稱當預設，之後各改各的
   ・暱稱另外放一份大家看得到的（CMNKU），別人在這個社群看到的就是這個名字 */
const CMNKU="daisuki_cmnick_u";
const cmNkU=(by,gid)=>{ try{ return gid&&by?(((S.get(CMNKU,{})||{})[String(by).toLowerCase()]||{})[gid]||""):""; }catch(e){ return ""; } };
function cmNkPub(gid,nick){ try{ const me=String(myEmail()||"").toLowerCase(); if(!me||!gid) return; const A={...(S.get(CMNKU,{})||{})}; if((A[me]||{})[gid]===nick) return; A[me]={...(A[me]||{}),[gid]:nick}; S.set(CMNKU,A); }catch(e){} }
function cmProf(gid){ const P=S.get(K.cmProf,{}); let x=P[gid];
  if(!x){ x={nick:ME.name,intro:"",hide:false,joined:Date.now(),own:1}; P[gid]=x; S.set(K.cmProf,P); cmNkPub(gid,x.nick); }
  else if(!x.own){ x={...x,nick:ME.name,own:1}; P[gid]=x; S.set(K.cmProf,P); cmNkPub(gid,x.nick); }   /* 舊資料：以前社群暱稱跟著 ME 走，先接上現在的名字，之後才分開 */
  return {...x}; }
const myCmNick=gid=>gid?cmProf(gid).nick||ME.name:ME.name;
/* 這則貼文／留言屬於哪個社群 */
function postGid(pid){ if(!pid) return ""; const p=getPosts().find(x=>x.id===pid); if(p) return p.group||""; const f=S.get(K.fanPosts,[]).find(x=>x.id===pid); return f?f.gid||"":""; }
const bmSet=()=>new Set(S.get(K.bm,[]));
const bmBtn=key=>`<button class="act bm ${bmSet().has(key)?"on":""}" data-a="bmTog" data-v="${key}" aria-label="書籤">${I3.bm}</button>`;
/* Shop 公告：從專輯預購、店家抽獎自動產生 */
function grpShopNotices(gid){ const L=[], D=864e5;
  getAlbums().filter(a=>a.gid===gid).forEach(a=>a.vers.forEach(v=>{ if(vPre(v)) L.push({id:"sn_"+v.id,shop:true,title:`[SHOP] 《${a.title}》${v.name} 預購開始`,ts:a.ts,body:`預購到 ${fsWhen(v.preEnd)}。\n每家店附送的預購特典不一樣，記得先比較再買。`}); }));
  getStores().forEach(st=>{ if(getAlbums().some(a=>a.gid===gid&&a.vers.some(vPre)&&storeEx(a,st.id).some(e=>e.rule==="ld"))) L.push({id:"sl_"+st.id+"_"+gid,shop:true,title:`[SHOP] ${st.name} Lucky Draw 抽獎活動`,ts:Date.now()-2*D,body:`預購期間在 ${st.name} 買專輯就能抽 Lucky Draw。\n張數有限，抽完為止。`}); });
  return L.sort((a,b)=>b.ts-a.ts); }
const cmNoticesOf=(gid,nt)=>{ if(nt==="s") return grpShopNotices(gid); const L=getGNotices().filter(n=>n.group===gid);
  try{ coNewsPosts().filter(x=>x.out!==false&&((x.news.gids||[]).includes(gid))).forEach(x=>L.push({id:"nw:"+x.news.id,title:x.news.title,ts:x.ts,act:"newsOpen",v:x.news.id,b:"#/fan/core?p=news"})); }catch(e){}
  try{ getAnns().forEach(a=>{ const src=annSrc(a); if(src&&src.gid===gid) L.push({id:a.id,title:String(a.text||"").replace(/^\S+\s*/,""),ts:a.ts,act:"preAnn"}); }); }catch(e){}
  return L.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.ts-a.ts); };
const ntAttr=n=>n.act==="newsOpen"?`data-a="newsOpen" data-v="${esc(n.v)}" data-b="${esc(n.b)}"`:n.act==="preAnn"?`data-a="preAnn" data-id="${esc(n.id)}"`:`data-a="${n.shop?"snOpen":"gnOpen"}" data-v="${n.id}"`;
function grpHero(gid,skel){ const g=groupOf(gid), a=getAlbums().find(x=>x.gid===gid), cov=a&&a.vers[0]&&PCI[`vc|${a.id}|${a.vers[0].id}`], on=followed().includes(gid);
  if(skel) return `<section class="cmx-hero sk"></section>`;
  const gp=gPhoto(gid); return `<section class="cmx-hero">${gp?`<span class="cmx-hph" style="background-image:url('${gp}')"></span>`:cov?`<img src="${cov}" alt="">`:`<span class="cmx-hbg">${(typeof wkPage==="function"&&wkPage("g:"+gid).logo)?`<img class="cmx-hlogo" src="${esc(wkPage("g:"+gid).logo)}" alt="">`:`<i>${esc(String((groupOf(gid)||{}).name||"").slice(0,1))}</i>`}</span>`}<span class="cmx-shade"></span>
    <div class="cmx-hi"><small>${fmtW(gFans(gid))} 位成員${on?"・✓ 已加入":""}</small><b>${esc(g.name)}</b>
      ${on?`<button class="cmx-ms" data-a="cmMs" data-v="${gid}">${isMember(gid)?"💎 Membership":"＋ Membership"}</button>`:`<button class="cmx-ms" data-a="gJoin" data-v="${gid}">＋ 加入社群</button>`}</div></section>`; }
const cmTop=(gid,title,{me=true}={})=>`<header class="cmx-top" id="cmTop"><button class="cmx-ib" data-a="back" aria-label="返回">${I.back}</button><b class="cmx-tt">${esc(title)}</b><span class="cmx-r">${me&&followed().includes(gid)?`<button class="cmx-av" data-a="cmGo" data-v="me" aria-label="我的社群個人頁">${cmAvatar(gid)}</button>`:""}<button class="cmx-ib" data-a="cmMore" aria-label="查看更多">${I3.dots}</button></span></header>`;
/* 子頁共用的白色標題列 */
const cmSub=(title,sub,right="")=>`<header class="cmx-sub"><button class="cmx-ib" data-a="back" aria-label="返回">${I.back}</button><span class="cmx-st"><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span><span class="cmx-sr">${right}</span></header>`;
const cmSkel=()=>`<div class="sk-blk w30"></div><div class="sk-card"><div class="sk-blk"></div><div class="sk-blk w70"></div><div class="sk-blk w50"></div></div><div class="sk-blk w30"></div><div class="sk-card"><div class="sk-blk w70"></div></div>`;
function viewGrp(gid,tab,mid){ const g=groupOf(gid); if(!g) return go("fan"); const T=gTheme(gid);
  { const seen=S.get(K.grpSeen,{}); seen[gid]=Date.now(); S.set(K.grpSeen,seen); }
  setTimeout(cmTopSync,0);
  if(tab==="about"&&mid&&MEMBERS[mid]) return viewMemberProfile(gid,mid);
  if(tab==="about") return `<div class="gcm" style="--gt:${T}"><header class="cm-bar plain"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><b>About</b><span class="sh-sp"></span></header><main class="page cm-about">${viewAbout(gid)}</main></div>`;
  const sub={me:viewCmMe,meEdit:viewCmMeEdit,write:viewCmWrite,search:viewCmSearch,bm:viewCmBm,apply:viewCmApply,notif:viewCmNotif}[tab];
  if(tab==="letter") return viewCmLetter(gid,mid);
  if(sub) return sub(gid);
  const skel=false;   // 灰色載入畫面只在網路不好、資料還沒到時才會出現；目前資料都在手機裡，所以不會出現
  const sM=(session()||{}).member, ltN=(session()||{}).role==="artist"&&MEMBERS[sM]&&MEMBERS[sM].group===gid?ltNewN(sM):0;
  const tabs=[["home","Home"],["feed","Feed"],["media",mediaName(gid)],["lt",ltN?`Letter <i class="lt-dot" aria-label="${ltN} 封新信"></i>`:"Letter"],["shop","Shop"]];
  const body=skel?cmSkel():tab==="feed"?grpFeed(gid):tab==="media"?grpMedia(gid):tab==="shop"?grpShop(gid):tab==="lt"?ltTab(gid):grpHome(gid);
  return `<div class="gcm cmx" style="--gt:${T}">${cmTop(gid,g.name)}${grpHero(gid,skel)}<nav class="cm-tabs cmx-tabs">${tabs.map(([k,l])=>`<button class="${tab===k?"on":""}" data-a="cmTab" data-v="${k}">${l}</button>`).join("")}</nav><main class="page cm-body">${body}</main>
    ${!skel&&followed().includes(gid)?`<button class="cmx-fab" data-a="cmFab" aria-label="發表">${I3.plus}</button>`:""}</div>`; }
/* 捲過封面後，上方的團名列才變成實心（團體代表色） */
function cmTopSync(){ const t=document.getElementById("cmTop"); if(!t) return; const h=document.querySelector(".cmx-hero"); const lim=h?h.offsetHeight-t.offsetHeight-8:-1; t.classList.toggle("solid",!h||window.scrollY>lim); }
addEventListener("scroll",cmTopSync,{passive:true});

const cmSec=(t,more,act)=>`<div class="cm-sh"><h3>${t}</h3>${more?`<button data-a="${act}">${more} ›</button>`:""}</div>`;
const ntChips=(nt,act)=>`<div class="cm-chips sm cm-ntc">${[["c","Community"],["s","Shop"]].map(([k,l])=>`<button class="${nt===k?"on":""}" data-a="${act}" data-v="${k}">${l}</button>`).join("")}</div>`;
const ntRow=n=>`<button class="cm-nl ${n.pin?"pin":""}" ${ntAttr(n)}><em></em><span>${esc(n.title)}</span>${Date.now()-n.ts<3*864e5?"<i></i>":""}</button>`;
function grpHome(gid){ const g=groupOf(gid), nt=ui.cmNt||"c", ns=cmNoticesOf(gid,nt).slice(0,5), ms=grpMembers(gid), prods=shopProducts(gid).filter(p=>p.kind!=="tie").slice(0,6), up=grpSched(gid)[0], lvN=meetOf(l=>MEMBERS[l.member]&&grpMembers(gid).includes(l.member)&&!l.endTs);
  const nowH=lvN.length?`${cmSec("Now LIVE")}<div class="nl-r${lvN.length>1?" many":""}">${lvN.map(l=>`<button class="nl-c" data-a="openLive" data-id="${l.id}" data-lv="${l.id}"><span class="nl-t cv-fit" style="${lvCoverFit(l.member,l)}"></span><span class="nl-i"><i class="nl-av" style="background:${grad(MEMBERS[l.member].g)}">${mAvIn(l.member,"live")}<em>LIVE</em></i><span class="nl-tx"><b>${esc(l.title)}</b><small>${esc(artName(l.member,"live"))}</small></span></span></button>`).join("")}</div>`:"";
  return `${typeof grpSubsHtml==="function"?grpSubsHtml(gid):""}${nowH}${cmNoticesOf(gid,"c").length||cmNoticesOf(gid,"s").length?`${cmSec("公告")}${ntChips(nt,"cmNt")}<section class="card cm-card">${ns.length?ns.map(ntRow).join(""):`<p class="me-none">還沒有${nt==="s"?" Shop ":""}公告</p>`}
      <button class="cm-go" data-a="cmNotices">確認 ${esc(g.name)} 的公告 <span>→</span></button></section>`:""}
    ${grpSnsSec(gid,ms)}
    ${cbHomeSec(gid)}
    ${cmSec("Calendar")}<section class="card cm-card">${up?`<div class="cm-up"><small>${evWhen(up.ts)}</small><b>${up.ic} ${esc(up.t)}</b></div>`:""}<button class="cm-go" data-a="cmCal">確認 ${esc(g.name)} 的行程 <span>→</span></button></section>
    ${prods.length?`${cmSec("Merch","查看更多","cmShop")}<div class="cm-merch">${prods.map(prodCard).join("")}</div>`:""}
    ${cmSec("About")}<section class="card cm-abc">${!g.solo&&(g.logo||g.greet)?`<div class="cm-gx">${g.logo?`<img src="${esc(g.logo)}" alt="${esc(g.name)} Logo">`:""}${g.greet?`<p>「${esc(g.greet)}」</p>`:""}</div>`:""}${g.solo&&ms[0]?(()=>{ const m=ms[0], gp=gPhoto(gid); return `<button class="cm-abs" data-a="cmAbMem" data-v="${m}"><i style="background:${grad(MEMBERS[m].g)}">${gp?`<span class="av-img av-bgi" role="img" aria-label="${esc(MEMBERS[m].name)}" style="background-image:url('${gp}')"></span>`:mAvIn(m)}</i><b>${esc(MEMBERS[m].name)}</b></button>`; })():`<div class="cm-ab">${ms.map(m=>`<button data-a="cmAbMem" data-v="${m}"><i style="background:${grad(MEMBERS[m].g)}">${teaserIn(m)}</i><small>${esc(MEMBERS[m].name)}</small>${MEMBERS[m].pos?`<small class="cm-pos">${esc(MEMBERS[m].pos)}</small>`:""}</button>`).join("")}</div>`}<button class="cm-abm" data-a="cmAbout">查看更多 ›</button></section>
    <section class="card cm-card"><button class="cm-go" data-a="wkGo" data-v="g:${gid}">在 SKpedia 看 ${esc(g.name)} <span>→</span></button></section>`; }
/* 12/14 藝人首頁直接去 SNS 追蹤：追蹤了就顯示「追蹤中」，跟 SNS 裡同一份 */
function grpSnsSec(gid,ms){ try{ const L=(ms||[]).filter(m=>MEMBERS[m]&&!MEMBERS[m].official&&!(typeof snLockOf==="function"&&snLockOf(m)));   /* 12/22 還沒開通個人 SNS 的藝人不顯示 */ if(!L.length) return ""; const d=snDB(), F=snFol(d,snMeId());
  return `${cmSec("SNS")}<section class="card cm-sns">${L.map(m=>{ const u="m:"+m, on=F.includes(u), su=snUser(u)||{}; return `<div class="cm-snr"><button class="cm-snp" data-a="snsGo" data-v="profile" data-id="${esc(u)}"><i style="background:${grad(MEMBERS[m].g)}">${mAvIn(m,"feed")}</i><span><b>${esc(artName(m,"feed"))}</b><small>@${esc(su.u||"")}</small></span></button><button class="t-pill ${on?"off":""}" data-a="${on?"snsGo":"cmSnsFol"}" data-v="${on?"profile":esc(u)}"${on?` data-id="${esc(u)}"`:""}>${on?"追蹤中":"去 SNS 追蹤"}</button></div>`; }).join("")}</section>`; }catch(e){ return ""; } }
function openNoticeList(gid){ const g=groupOf(gid), nt=ui.cmNt||"c", ns=cmNoticesOf(gid,nt);
  setLayer(`<div class="tiei" style="--gt:${gTheme(gid)}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>${esc(g.name)} 公告</b><span class="sh-sp"></span></header>
    <div class="tiei-body">${ntChips(nt,"cmNtL")}${ns.length?ns.map(n=>`<button class="cm-nrow" ${ntAttr(n)}><b>${esc(n.title)}</b><small>${ymd(n.ts)}</small></button>`).join(""):`<p class="me-none">還沒有公告</p>`}</div></div>`,"nl"); }
/* 粉絲信：以前只存在寫信的人手機裡，藝人收不到 → 改存共用的一份；舊信由寫信的人的 App 自動補上去 */
function ltSync(){ try{ const s=session(); if(!s||s.role==="artist") return; if(HB_ON&&HB.ver[K.fanLettersAll]==null&&!HB.pulled) return;   /* 11/23 修：雲端還沒有「全部的信」這份時，以前永遠等不到 → 大家的舊信都沒放上去 */ const mine=S.get(K.fanLetters,[])||[]; if(!mine.length) return; const all=S.get(K.fanLettersAll,[])||[], ids=new Set(all.map(x=>x.id)), add=mine.filter(x=>x&&x.id&&!ids.has(x.id)).map(x=>({...x,by:x.by||myEmail()})); if(add.length) S.set(K.fanLettersAll,[...all,...add]);
    let H={}; try{ H=JSON.parse(localStorage.getItem("hc_lt_hn")||"{}")||{}; }catch(e){} let ch=0; const me=myEmail();
    all.filter(l=>l&&l.by===me&&l.heart).forEach(l=>Object.keys(l.heart).forEach(mid=>{ const k=l.id+"|"+mid; if(H[k]||!MEMBERS[mid]) return; H[k]=1; ch=1; pushNotification({kind:"letter",member:mid,group:l.gid,text:`${artName(mid,"feed")} 讀了你的粉絲信 💜`}); }));
    if(ch) try{ localStorage.setItem("hc_lt_hn",JSON.stringify(H)); }catch(e){} }catch(e){} }
const LT_MAX=3;   /* 跟 Weverse 一樣：每個月最多寫 3 封 */
const ltMineMonth=()=>{ const me=myEmail(), d=new Date(), m0=Math.max(new Date(d.getFullYear(),d.getMonth(),1).getTime(),new Date(2026,10,15,0,45).getTime()), ids=new Set();   /* 規則上路（11/15 00:45）前寫的不算進這個月的 3 封 */ [...(S.get(K.fanLettersAll,[])||[]).filter(l=>l&&l.by===me),...(S.get(K.fanLetters,[])||[])].forEach(l=>{ if(l&&l.ts>=m0) ids.add(l.id); }); return ids.size; };
const ltCard=(l,o={})=>{ const g=groupOf(l.gid)||{}, T=LT_TPL[l.tpl]||LT_TPL[0], hs=Object.keys(l.heart||{}).filter(m=>MEMBERS[m]), fn=(ACCOUNTS[l.by]||{}).name||"粉絲";
  const long=String(l.text||"").length>110||String(l.text||"").split("\n").length>4, open=!!(ui.ltOpen||{})[l.id];   /* 11/17 長信先收成 4 行，點一下展開 */
  return `<section class="card fp lt-card ${o.cls||""}" ${o.attr||`data-a="ltOpen" data-v="${l.id}"`} style="background:${T[0]};color:${T[1]}"><b>To. ${esc(MEMBERS[l.to]?artName(l.to,"feed"):g.name||"")}</b><p class="${long&&!open?"fold":""}">${esc(l.text)}</p>${long&&!open?`<span class="lt-more">展開全文</span>`:""}<small class="fp-sm">${o.from?`From. ${esc(fn)}・`:""}${ymd(l.ts)}</small>${o.heartBtn||(hs.length?`<span class="lt-hs">💜 ${hs.map(m=>esc(artName(m,"feed"))).join("、")} 讀了這封信</span>`:"")}</section>`; };
setTimeout(ltSync,6000); setInterval(ltSync,90000);
const ltSeen=()=>{ try{ return JSON.parse(localStorage.getItem("hc_lt_seen")||"{}")||{}; }catch(e){ return {}; } };   /* 已讀只記在藝人自己的手機 */
const ltFor=mid=>{ const g=(MEMBERS[mid]||{}).group; return (S.get(K.fanLettersAll,[])||[]).filter(l=>l&&!l.del&&l.gid===g&&(!MEMBERS[l.to]||l.to===mid)).sort((a,b)=>b.ts-a.ts); };
function viewArtLetters(mid){ return `<main class="page">${artLtList(mid)}</main>`; }
const ltNewN=mid=>{ const R=ltSeen(); return ltFor(mid).filter(l=>!R[l.id]).length; };
function artLtList(mid){ const L=ltFor(mid), R=ltSeen();
  return `${L.length?L.map(l=>{ const on=!!(l.heart||{})[mid]; return ltCard(l,{from:1,cls:R[l.id]?"":"new",attr:`data-a="aLtRead" data-v="${l.id}"`,heartBtn:`<button class="lt-hb ${on?"on":""}" data-a="aLtHeart" data-v="${l.id}" aria-pressed="${on}" aria-label="${on?"已告訴粉絲你讀了":"讓粉絲知道你讀了"}">${I.heart}<span>${on?"已讀":"讀了"}</span></button>`}); }).join(""):`<p class="cmx-empty">還沒有收到粉絲信</p>`}`; }
/* 右下「＋」：粉絲信、貼文 */
function fabMenu(items,cls){ const n=items.length; return `<div class="cmx-fabw ${cls||""}" data-a="fabClose"><div class="cmx-fabm">${items.map(([a,v,l,ic],k)=>`<button data-a="${a}" data-v="${v}" style="--k:${n-1-k}"><span>${l}</span><i>${ic}</i></button>`).join("")}<button class="x" data-a="fabClose" aria-label="關閉">${I3.x}</button></div></div>`; }
function openCmFab(gid){ setLayer(fabMenu([["cmLetterTo",gid,"粉絲信",I3.letter],["cmGo","write","貼文",I3.pen]]),"fab"); }
const FAB_LOCK='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a5 5 0 0 0-5 5V10H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7.5a5 5 0 0 0-5-5zm-3 5a3 3 0 0 1 6 0V10H9V7.5z"/></svg>';
const FAB_GEM='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.2 3.5h9.6l4.4 5.4-9.2 11.6L2.8 8.9z"/></svg>';
const ART_W={all:"貼文",ms:"Membership",pw:"私密貼文"};
function openArtFab(){ setLayer(fabMenu([["aWrite","pw","私密貼文",FAB_LOCK],["aWrite","ms","Membership",FAB_GEM],["aWrite","all","貼文",I3.pen]],"art"),"fab"); }
function closeFab(){ const w=layer.querySelector(".cmx-fabw"); if(!w||w.classList.contains("out")) return; w.classList.add("out"); setTimeout(()=>{ if(layer.querySelector(".cmx-fabw.out")) layer.innerHTML=""; },230); }
/* 12/15 草稿存在這支手機（重新整理也還在），每個藝人帳號各一份 */
const awDrK=()=>"hc_awdraft|"+((session()||{}).member||"");
function awDrGet(){ try{ return JSON.parse(localStorage.getItem(awDrK())||"null"); }catch(e){ return null; } }
function awDrSet(d){ try{ if(d) localStorage.setItem(awDrK(),JSON.stringify(d)); else localStorage.removeItem(awDrK()); }catch(e){} }
function awClear(){ ui.composeText=""; ui.composeMedia=[]; ui.composePw=""; ui.composeColor=null; ui.composePoll=null; ui.composeTag="日常"; }
function viewArtWrite(v){ const s=session(), mid=s.member, vis=ART_W[v]?v:"all", ms=ui.composeMedia||[];
  return `<div class="cw aw"><header class="cw-h"><button data-a="awCancel">取消</button><span><b>${ART_W[vis]}</b><small>${esc(artName(mid,"feed"))}</small></span><button class="cw-ok" id="pubBtn" data-a="publish" ${ui.composeText.trim()||ms.length||ui.composePoll?"":"disabled"}>發布</button></header>
    ${vis==="pw"?`<label class="aw-pw">${FAB_LOCK}<input id="cpw" maxlength="12" autocomplete="off" placeholder="設定密碼" aria-label="貼文密碼" value="${esc(ui.composePw||"")}"></label>`:""}
    <textarea id="ct" class="cw-t" placeholder="輸入文字">${esc(ui.composeText)}</textarea>
    ${ui.composePoll?`<div class="aw-poll"><button class="aw-pq" data-a="pollNew"><b>${esc(ui.composePoll.q)}</b>${ui.composePoll.opts.map(o=>`<span>${o.img?`<img src="${o.img}" alt="">`:""}${esc(o.t)}</span>`).join("")}<small>${pollLeft(ui.composePoll.end)}</small></button><button class="aw-px" data-a="pollDel" aria-label="移除票選">${I3.x}</button></div>`:""}
    ${ms.length?`<div class="cm-media aw-media">${ms.map((x,i)=>`<span class="cmm"><img data-mid="${x.kind==="video"?x.thumb||"":x.mid}" alt="">${x.kind==="video"?`<i>${PLAY}</i>`:`<button class="cmm-crop" data-a="cmCrop" data-i="${i}" aria-label="裁剪">${CROP_IC}</button>`}<button data-a="cmDel" data-i="${i}" aria-label="移除">${XI}</button></span>`).join("")}</div>`:""}
    <footer class="aw-tb">${ms.length<4&&!ms.some(x=>x.kind==="video")?`<label class="aw-ic" aria-label="加入照片或影片"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m4 17 5-5 4 4 2.5-2.5L20 18"/></svg><input type="file" id="postMedia" accept="image/*,video/*" multiple></label>`:""}<button class="aw-ic" data-a="pollNew" aria-label="票選活動">${PL_IC}</button></footer></div>`; }
function openLetterTo(gid){ const g=groupOf(gid);
  /* SOLOIST：團就是本人，不用選收件人，直接寫給他 */
  if(g&&g.solo){ const m=grpMembers(gid).find(x=>MEMBERS[x]&&!MEMBERS[x].official); ui.ltTpl=null; navTo(grpHash(gid,"letter",m||gid)); window.scrollTo(0,0); return; }
  setLayer(`<div class="lt-w" role="dialog" aria-label="收件人"><header class="lt-h"><span></span><b>收件人</b><button data-a="tCloseLayer" aria-label="關閉">${I3.x}</button></header><p class="lt-sub">可選擇團體或藝人並傳送粉絲信。</p>
    <h4>寫給團體</h4><button class="lt-r" data-a="cmLetter" data-v="${gid}"><span class="lt-av g-ico" style="background:${grad(g.g)}">${gIcoIn(g)}</span><b>${esc(g.name)}</b></button>
    <h4>寫給成員</h4>${grpMembers(gid).map(m=>`<button class="lt-r" data-a="cmLetter" data-v="${m}"><span class="lt-av" style="background:${grad(MEMBERS[m].g)}">${mAvIn(m)}</span><b>${esc(artName(m,"feed"))}</b></button>`).join("")}</div>`,"ltto"); }
const LT_TPL=[["#FFFFFF","#1D1A24"],["#FFF4E0","#4A3B1F"],["#EFE8FF","#3B2E6B"],["#FFE9F2","#6B2443"],["#E6F6EF","#1F4A3A"]];
const ltKey=(gid,to)=>gid+"|"+to;
function viewCmLetter(gid,to){ const g=groupOf(gid), name=MEMBERS[to]?artName(to,"feed"):g.name, d=(S.get(K.ltDraft,{}))[ltKey(gid,to)]||{}, tp=ui.ltTpl!=null?ui.ltTpl:(d.tpl||0), C=LT_TPL[tp]||LT_TPL[0];
  return `<div class="ltp" style="--gt:${gTheme(gid)}"><header class="ltp-h"><button class="cmx-ib" data-a="ltX" aria-label="取消">${I3.x}</button><b>To. ${esc(name)}</b><button class="ltp-ok" data-a="ltDone" data-g="${gid}" data-v="${to}">完成</button></header>
    <p class="lt-left">這個月還能寫 <b>${Math.max(0,LT_MAX-ltMineMonth())}</b> / ${LT_MAX} 封・寫的信其他粉絲也看得到</p><div class="ltp-paper" style="background:${C[0]};color:${C[1]}"><textarea id="ltTxt" placeholder="輸入文字" style="color:${C[1]}">${esc(d.text||"")}</textarea><small class="ltp-from">From. ${esc(cmProf(gid).nick)}</small></div>
    <div class="ltp-tools"><span>信紙</span>${LT_TPL.map((c,i)=>`<button class="${i===tp?"on":""}" style="background:${c[0]}" data-a="ltTpl" data-v="${i}" aria-label="信紙 ${i+1}"></button>`).join("")}</div></div>`; }
function viewCmWrite(gid){ const g=groupOf(gid), hide=!!ui.cwHide;
  return `<div class="cw"><header class="cw-h"><button data-a="back">取消</button><span><b>撰寫貼文</b><small>${esc(g.name)}</small></span><button class="cw-ok" id="cwOk" data-a="cwPost" data-v="${gid}" disabled>新增</button></header>
    <textarea id="cwTxt" class="cw-t" placeholder="輸入文字"></textarea>
    <div class="cw-ims">${(ui.cwImgs||[]).map((u,i)=>`<span><img src="${esc(u)}" alt=""><button data-a="cwImgX" data-v="${i}" aria-label="移除">${XI}</button></span>`).join("")}<label class="cw-add" aria-label="加照片">${PDI.photo||"＋"}<input type="file" accept="image/*" multiple id="cwFile" hidden></label></div>
    <footer class="cw-f"><button class="sw ${hide?"on":""}" role="switch" data-a="cwHide" aria-checked="${hide}"></button><span>Hide from Artists<small>開啟後藝人看不到這則貼文</small></span></footer></div>`; }
/* 粉絲信清單（11/17）：社群上面多一個「Letter」分頁，預設看「全部」＝大家寫給這個團的信（半公開，照 Weverse）；
   ME 裡的粉絲信分頁預設看「我的」。兩邊用同一個清單 */
function ltList(gid,all,act="ltAll"){ const A=(S.get(K.fanLettersAll,[])||[]), byId=new Map(A.map(x=>[x.id,x])), mine=S.get(K.fanLetters,[]).filter(l=>l.gid===gid).sort((a,b)=>b.ts-a.ts), L=all?A.filter(l=>l&&!l.del&&l.gid===gid).sort((a,b)=>b.ts-a.ts):mine.map(l=>byId.get(l.id)||l);
  return `<div class="lt-sw"><button class="${all?"":"on"}" data-a="${act}" data-v="">我的</button><button class="${all?"on":""}" data-a="${act}" data-v="1">全部</button><span>這個月還能寫 ${Math.max(0,LT_MAX-ltMineMonth())} 封</span></div>`+(L.length?L.map(l=>ltCard(l,{from:all})).join(""):`<p class="cmx-empty">${all?"這個團還沒有人寫粉絲信。":"尚未有撰寫的粉絲信。"}</p>`); }
/* 11/17 Letter 分頁：這個團的藝人一進來先看「寫給我的」（新信標示、點了已讀、💜），也能切到「全部」；粉絲照舊 */
function ltTab(gid){ const s=session()||{}, mid=s.member, mine=s.role==="artist"&&MEMBERS[mid]&&MEMBERS[mid].group===gid;
  if(!mine) return `${s.role==="fan"?`<button class="btn btn-main btn-block lt-wbtn" data-a="cmLetterTo" data-v="${gid}">寫粉絲信</button>`:""}${ltList(gid,ui.ltAll!==false)}`;
  if((groupOf(gid)||{}).solo) return artLtList(mid);   /* SOLOIST：信全都是寫給自己的，不需要「寫給我的／全部」 */
  const inbox=ui.ltArtAll!==true, n=ltNewN(mid);
  return `<div class="lt-sw"><button class="${inbox?"on":""}" data-a="ltArtAll" data-v="">寫給我的${n?` ${n}`:""}</button><button class="${inbox?"":"on"}" data-a="ltArtAll" data-v="1">全部</button><span></span></div>`+(inbox?artLtList(mid):(()=>{ const A=(S.get(K.fanLettersAll,[])||[]).filter(l=>l&&!l.del&&l.gid===gid).sort((a,b)=>b.ts-a.ts); return A.length?A.map(l=>ltCard(l,{from:1})).join(""):`<p class="cmx-empty">這個團還沒有人寫粉絲信。</p>`; })()); }
function viewCmMe(gid){ const g=groupOf(gid), P=cmProf(gid), tab=ui.cmMeTab||"post", bg=PCI[`cmbg|${gid}`];
  const posts=S.get(K.fanPosts,[]).filter(p=>p.gid===gid&&isMine(p)).sort((a,b)=>b.ts-a.ts), gp=new Set(getPosts().filter(p=>p.group===gid).map(p=>p.id)), cms=S.get(K.comments,[]).filter(c=>isMeC(c)&&gp.has(c.postId)).sort((a,b)=>b.ts-a.ts), lts=S.get(K.fanLetters,[]).filter(l=>l.gid===gid).sort((a,b)=>b.ts-a.ts);
  const fol=grpMembers(gid).filter(m=>(S.get(K.mFollow,{}))[m]).length, bms=S.get(K.bm,[]).length;
  const list=tab==="post"?(posts.length?posts.map(fanCard).join(""):`<p class="cmx-empty">尚未發表貼文。</p>`):tab==="cm"?(cms.length?cms.map(c=>`<section class="card fp">${trT("c:"+c.id,c.text,"")}<small class="fp-sm">${ago(c.ts)}</small></section>`).join(""):`<p class="cmx-empty">尚未發表留言。</p>`)
    :ltList(gid,!!ui.ltAllMe,"ltAllMe");   /* ME 跟社群分開記，ME 點「我的」不會讓社群也變成只看自己的 */
  return `<div class="gcm cmx-me" style="--gt:${gTheme(gid)}"><header class="cmx-top"><button class="cmx-ib" data-a="back" aria-label="返回">${I.back}</button><span></span></header>
    <section class="me-hero" ${bg?`style="background-image:linear-gradient(transparent,rgba(0,0,0,.45)),url(${bg})"`:""}>${cmAvatar(gid,"big")}<small>${ymd(P.joined)} 已加入</small><b class="${typeof rwNameFx==="function"&&rwNameFx()?"rw-gold":""}">${esc(P.nick)}</b>${P.intro&&!P.hide?`<p>${esc(P.intro)}</p>`:""}
      <div class="me-st"><span><b>${fol}</b>正在追蹤</span><span><b>0</b>追蹤者</span><span><b>${bms}</b>收藏集</span></div><button class="me-ed" data-a="cmGo" data-v="meEdit">編輯個人簡介</button></section>
    <nav class="cm-tabs cmx-mt">${[["post","貼文"],["cm","留言"],["lt","粉絲信"]].map(([k,l])=>`<button class="${tab===k?"on":""}" data-a="cmMeTab" data-v="${k}">${l}</button>`).join("")}</nav>
    <main class="page cm-body">${list}</main><button class="cmx-fab" data-a="cmFab" aria-label="發表">${I3.plus}</button></div>`; }
function viewCmMeEdit(gid){ const P={...cmProf(gid),...(ui.meDraft||{})}, bg=PCI[`cmbg|${gid}`];
  return `<div class="gcm cmx-me" style="--gt:${gTheme(gid)}"><header class="cmx-top"><button class="cmx-ib" data-a="back" aria-label="返回">${I.back}</button><span></span></header>
    <section class="me-hero ed" ${bg?`style="background-image:linear-gradient(rgba(0,0,0,.2),rgba(0,0,0,.45)),url(${bg})"`:""}><label class="me-avu">${cmAvatar(gid,"big")}<em>${I3.cam}</em><input type="file" accept="image/*" class="ap-in" data-pk="cmav|${gid}" hidden></label>
      <div class="me-f"><input id="meNick" maxlength="20" value="${esc(P.nick)}" aria-label="暱稱"><small><span id="meNickN">${P.nick.length}</span>/20</small></div>
      <div class="me-f"><textarea id="meIntro" placeholder="輸入文字" aria-label="介紹文">${esc(P.intro)}</textarea></div>
      <label class="me-bgb">${I3.cam} 編輯背景圖片<input type="file" accept="image/*" class="ap-in" data-pk="cmbg|${gid}" hidden></label></section>
    <main class="page"><div class="me-hid"><span><b>隱藏個人簡介</b><small>其他人還是可以看到你的個人頁，但看不到你寫的介紹文，也無法追蹤你。</small></span><button class="sw ${P.hide?"on":""}" role="switch" data-a="meHide" aria-checked="${!!P.hide}"></button></div>
      <button class="btn btn-block cmx-save" data-a="meSave" data-v="${gid}">儲存</button></main></div>`; }
function viewCmSearch(gid){ const g=groupOf(gid);
  return `<div class="gcm cmx-pg" style="--gt:${gTheme(gid)}"><header class="cmx-sub"><button class="cmx-ib" data-a="back" aria-label="返回">${I.back}</button><label class="cmx-q">${I.search}<input id="cmQ" data-g="${gid}" placeholder="輸入文字" autocomplete="off"></label></header>
    <main class="page cm-body" id="cmQR"><div class="cmx-none">${I.search}<p>沒有最近的搜尋字詞。</p></div></main></div>`; }
function cmSearchRun(gid,q){ const box=document.getElementById("cmQR"); if(!box) return; q=nz(q.trim()); if(!q){ box.innerHTML=`<div class="cmx-none">${I.search}<p>沒有最近的搜尋字詞。</p></div>`; return; }
  const art=getPosts().filter(p=>p.group===gid&&!p.hidden&&nz(p.text).includes(q)), fans=S.get(K.fanPosts,[]).filter(p=>p.gid===gid&&nz(p.text).includes(q));
  box.innerHTML=art.length||fans.length?`${art.length?cmSec(`藝人貼文 ${art.length}`):""}${art.map(p=>postCard(p)).join("")}${fans.length?cmSec(`粉絲貼文 ${fans.length}`):""}${fans.map(fanCard).join("")}`:`<div class="cmx-none">${I.search}<p>找不到包含「${esc(q)}」的貼文。</p></div>`; hydrateMedia(box); }
function viewCmBm(gid){ const g=groupOf(gid), tab=ui.bmTab||"fan", B=bmSet();
  const fans=S.get(K.fanPosts,[]).filter(p=>p.gid===gid&&B.has("f:"+p.id)), art=getPosts().filter(p=>p.group===gid&&B.has("p:"+p.id));
  const body=tab==="fan"?(fans.length?fans.map(fanCard).join(""):`<div class="cmx-none"><b>!</b><p>沒有新增書籤的貼文。</p></div>`):tab==="artist"?(art.length?art.map(p=>postCard(p)).join(""):`<div class="cmx-none"><b>!</b><p>沒有新增書籤的貼文。</p></div>`)
    :`<div class="cmx-none"><b>!</b><p>${tab==="media"?"沒有新增書籤的內容。":"沒有新增書籤的行程。"}</p></div>`;
  return `<div class="gcm cmx-pg" style="--gt:${gTheme(gid)}">${cmSub("書籤",g.name)}<nav class="cm-tabs">${[["fan","Fan"],["artist","Artist"],["media","Media"],["cal","Calendar"]].map(([k,l])=>`<button class="${tab===k?"on":""}" data-a="bmTab" data-v="${k}">${l}</button>`).join("")}</nav><main class="page cm-body">${body}</main></div>`; }
function viewCmApply(gid){ const g=groupOf(gid), L=fsAll().filter(ev=>ev.group===gid&&(ev.type==="solo"?(ev.members||[]).some(m=>fsEntries(ev,m)[FS_ME]):!!(ev.entries||{})[FS_ME]));
  return `<div class="gcm cmx-pg" style="--gt:${gTheme(gid)}">${cmSub("申請紀錄",g.name)}<main class="page cm-body">${L.length?L.map(ev=>{ const won=fsMySlots(ev).length, st=won?"中選":ev.status==="done"?"未中選":"抽選中";
      return `<section class="card cm-card ap-r"><span class="ap-t">✍️ 簽售</span><b>${esc(ev.title)}</b><small>${ev.startTs?evWhen(ev.startTs):""}</small><em class="ap-s ${won?"on":""}">${st}</em></section>`; }).join(""):`<div class="cmx-none"><p>尚未申請任何 ${esc(g.name)} 的活動。</p></div>`}</main></div>`; }
const CN_GROUPS=[["我的活動",[["mcm","收到留言"],["mfo","追蹤"],["mlk","收到讚"],["mvt","投票"],["mfd","所追蹤的動態"]]],["藝人活動",[["apo","貼文"],["amo","Moment"],["alv","LIVE"],["acm","留言或聊天"],["alk","按我讚"]]],["社群",[["cmd","媒體內容"],["ccl","行事曆"],["can","紀念日"],["cno","社群公告"],["cof","官方貼文"],["csh","Shop 公告"]]]];
const CN_DEF={apo:1,alv:1,alk:1};
const cnGet=gid=>({...CN_DEF,...((S.get(K.cmNotif,{}))[gid]||{})});
function viewCmNotif(gid){ const g=groupOf(gid), N=cnGet(gid);
  return `<div class="gcm cmx-pg" style="--gt:${gTheme(gid)}">${cmSub("通知設定",g.name)}<main class="page cm-body">${CN_GROUPS.map(([h,L],gi)=>{ const all=L.every(([k])=>N[k]);
      return `<div class="cn-h"><b>${h}</b><button data-a="cnAll" data-v="${gi}" data-on="${all?0:1}">${all?"全部關閉":"全部打開"}</button></div><section class="card cn-c">${L.map(([k,l])=>`<div class="cn-r"><span>${l}</span><button class="sw ${N[k]?"on":""}" role="switch" data-a="cnTog" data-v="${k}" aria-checked="${!!N[k]}" aria-label="${l}"></button></div>`).join("")}</section>`; }).join("")}</main></div>`; }
/* 右上「⋮」查看更多 */
function openCmMore(gid){ const on=followed().includes(gid);
  setLayer(`<div class="cmx-shw" data-a="tCloseLayer"><div class="cmx-sh" role="dialog" aria-label="查看更多"><i class="cmx-grab"></i><div class="cmx-shh"><b>查看更多</b><button data-a="tCloseLayer" aria-label="關閉">${I3.x}</button></div>
    <button data-a="cmGo" data-v="search">${I.search}<span>搜尋</span><i>›</i></button><button data-a="cmGo" data-v="bm">${I3.bm}<span>書籤</span><i>›</i></button><button data-a="cmGo" data-v="apply">${I3.log}<span>活動申請紀錄</span><i>›</i></button>
    <button data-a="cmMs" data-v="${gid}">${I3.heart}<span>Membership</span><i>›</i></button><hr><button data-a="cmGo" data-v="notif">${I3.bell}<span>通知設定</span><i>›</i></button>
    ${on?`<hr><button data-a="gLeave" data-v="${gid}">${I3.out}<span>退出社群</span></button>`:""}</div></div>`,"cmmore"); }

const myEmail=()=>String((session()||{}).email||"").toLowerCase();
/* 這個人「現在這個身分」：藝人端＝m:藝人，粉絲端＝帳號。只有積分兩邊相通，按讚、購買、送東西都分開算 */
const myId=()=>{ const s=session()||{}; return s.role==="artist"&&s.member?"m:"+s.member:myEmail(); };
/* 「我」說的話：多人版每則都記是誰（by），別人的就當成其他粉絲 */
const mineX=x=>!!x&&x.from==="me"&&(!x.by||x.by===myEmail());
/* 留言是不是「我」寫的：新帳號看示範帳號的留言，要當成別人的 */
const isMeC=c=>c.author==="me"&&(c.by?c.by===myEmail():(((session()||{}).role!=="fan"||(session()||{}).admin)?true:myEmail()===DEMO_FAN));
const isMine=p=>p.mine&&(p.by?p.by===myEmail():myEmail()===DEMO_FAN);
/* 社群 Feed 的粉絲貼文（照 Weverse）：頭貼、名字、時間、文字、照片、愛心／留言數、收藏；點了進貼文頁 */
function fanCard2(p){ const cms=S.get(K.comments,[]).filter(c=>c.postId===p.id).length+(p.rep||[]).length, lk=likedSet().has(p.id), im=p.imgs||[];
  return `<article class="card fp2" data-a="fpGo" data-id="${p.id}"><div class="fp2-h">${isMine(p)?cmAvatar(p.gid,"fp2-av"):cmWhoAv(p,p.gid,"fp2-av",p.g||3)}<span class="fp2-w"><b${typeof rwNmC==="function"?rwNmC(p):""}>${esc(shownName(p))}</b><small>${ymdhm(p.ts)}${p.hideArt?`<em class="fp2-hide">Hide from Artists</em>`:""}</small></span>${canModerate()&&!isMine(p)?`<button class="uni-more" data-a="amFp" data-id="${p.id}" aria-label="管理這則">⋯</button>`:""}</div>
    ${p.text?`<div class="fp2-t">${trT("f:"+p.id,p.text,"")}</div>`:""}
    ${im.length?`<div class="fp2-im${im.length>1?" many":""}">${im.map(u=>`<img src="${esc(u)}" alt="" loading="lazy">`).join("")}</div>${im.length>1?`<div class="fp2-dots">${im.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`:""}
    <div class="fp2-f"><button class="fp2-b ${lk?"liked":""}" data-a="like" data-id="${p.id}" aria-label="喜歡">${I.heart}<span>${likeN(p)?fmt(likeN(p)):""}</span></button><button class="fp2-b" data-a="fpGo" data-id="${p.id}" aria-label="留言">${PDI.reply}<span>${cms?fmt(cms):""}</span></button><i class="fp2-sp"></i>${bmBtn("f:"+p.id)}</div></article>`; }
const fanCard=p=>`<section class="card fp"><div class="fp-h">${isMine(p)?cmAvatar(p.gid,"sm"):(p.by&&cmAvU(p.by,p.gid)?`<i style="background:${grad(p.g||3)}"><img class="cm-avi" src="${esc(cmAvU(p.by,p.gid))}" alt=""></i>`:`<i style="background:${grad(p.g||3)}">${esc((shownName(p)||"粉")[0])}</i>`)}<b${typeof rwNmC==="function"?rwNmC(p):""}>${esc(shownName(p))}</b><small>${ago(p.ts)}</small>${canModerate()&&!isMine(p)?`<button class="uni-more fp-more" data-a="amFp" data-id="${p.id}" aria-label="管理這則">⋯</button>`:""}</div>${trT("f:"+p.id,p.text,"")}${fpReps(p)}<div class="fp-f">${p.hideArt?'<span class="fp-hid">藝人看不到</span>':""}${fpCanRep(p)?`<button class="fp-rb" data-a="fpRep" data-id="${p.id}">回覆</button>`:""}${bmBtn("f:"+p.id)}</div></section>`;
/* 粉絲貼文：這團的藝人可以回覆（大家都看得到，發文的粉絲會收到通知） */
function fpOpen(id,focus){ const p=S.get(K.fanPosts,[]).find(x=>x.id===id); if(!p){ layer.innerHTML=""; return; }
  setLayer(`<div class="pd ${focus?"in":""}" role="dialog" aria-label="粉絲貼文"><header class="pd-top"><button class="pd-ib" data-a="fpClose" aria-label="返回">${I.back}</button><span class="pd-tt"><b>粉絲貼文</b></span><span class="pd-ib"></span></header>
    <main class="pd-body fp-pd">${fanCard({...p,_d:1}).replace(/<button class="fp-rb"[^>]*>回覆<\/button>/,"")}</main>
    ${fpCanRep(p)?`<form class="pd-in" onsubmit="return false"><div class="pd-bar"><label class="pd-pill"><textarea rows="1" class="ag" id="fpRepIn" maxlength="300" autocomplete="off" placeholder="請輸入回覆"></textarea></label><button class="pd-send" type="button" data-a="fpRepOk" data-id="${p.id}" aria-label="送出">${PDI.send}</button></div></form>`:""}</div>`,"fp"+id);
  if(focus) setTimeout(()=>{ const i=document.getElementById("fpRepIn"); if(i) i.focus(); },250); }
const fpCanRep=p=>{ const s=session()||{}; return s.role==="artist"&&s.member&&MEMBERS[s.member]&&MEMBERS[s.member].group===p.gid; };
const fpReps=p=>(p.rep||[]).length?`<div class="fp-reps">${p.rep.map(r=>`<div class="fp-rp"><span class="fp-rav" style="background:${grad((MEMBERS[r.mid]||{g:0}).g)}">${MEMBERS[r.mid]?mAvIn(r.mid):""}</span><div><b>${esc(MEMBERS[r.mid]?artName(r.mid,"cm"):"藝人")}<em class="dl-vf dk-keep">${I.verified}</em></b>${(session()||{}).member===r.mid?`<p>${esc(r.text)}</p>`:trT("fr:"+r.id,r.text,"")}<small>${ago(r.ts)}</small></div></div>`).join("")}</div>`:"";
function grpSched(gid){ const now=Date.now(), D=864e5, it=[];
  grpMembers(gid).forEach(id=>{ const d=bdayLeft(id); if(d!=null) it.push({ts:now+d*D,ic:"🎂",t:`${MEMBERS[id].name} 生日`,k:"紀念日"}); });
  getConcerts().filter(c=>c.gid===gid&&!c.ended&&c.endTs>now).forEach(c=>it.push({ts:c.startTs,ic:"🎤",t:c.title,k:"演唱會"}));
  getPlans().filter(p=>p.group===gid&&MEMBERS[p.member]).forEach(p=>it.push({ts:p.ts,ic:"📡",t:`${artName(p.member,"feed")}・${p.title}`,k:"直播"}));
  fsAll().filter(e=>e.group===gid&&e.id!=="fsshow"&&e.status!=="done").forEach(e=>it.push({ts:e.startTs||now,ic:"✍️",t:e.title,k:"簽售"}));
  getAlbums().filter(a=>a.gid===gid).forEach(a=>a.vers.forEach(v=>{ if(vPre(v)) it.push({ts:v.preEnd,ic:"💿",t:`《${a.title}》${v.name} 預購截止`,k:"專輯"}); }));
  /* 照 Weverse 行事曆：生日・紀念日、發行、放送（打歌／綜藝）、公演、活動、LIVE（她說：跟藝人有關的工作都要放） */
  const T=f=>{ try{ f(); }catch(e){} }, ms=getMShow(), mem=new Set(grpMembers(gid));
  T(()=>{ const deb=[...ms.songs,...(ms.ended||[])].filter(x=>x.gid===gid&&x.debut&&x.rel).sort((a,b)=>a.rel-b.rel)[0]; if(deb){ const d0=new Date(deb.rel), y=new Date().getFullYear(); [y,y+1].forEach(yy=>{ const t=new Date(yy,d0.getMonth(),d0.getDate(),d0.getHours(),d0.getMinutes()).getTime(), n=yy-d0.getFullYear(); if(n>0) it.push({ts:t,ic:"🎉",t:`出道 ${n} 週年`,k:"紀念日"}); }); } });
  T(()=>(ms.pre||[]).filter(p=>p.gid===gid).forEach(p=>it.push({ts:cbRelAt(p),ic:"💿",t:`《${p.title}》發行`,k:"發行"})));
  T(()=>ms.songs.filter(x=>x.gid===gid).forEach(x=>SHOWS.forEach(sh=>[curWeek(),shiftWeek(curWeek(),1)].forEach(wk=>{ if(songActIn(x,sh.id,wk)) it.push({ts:showEndTs(sh.id,wk)-90*60e3,ic:"📺",t:`${sh.name}《${x.title}》`,k:"放送"}); }))));
  T(()=>vsAll().filter(e=>!String(e.id).startsWith("demo")&&(e.mids||[]).some(m=>mem.has(m))&&e.ts).forEach(e=>it.push({ts:e.ts,ic:"📺",t:`《${VSHOW[e.show].name}》出演`,k:"放送"})));
  T(()=>getTours().filter(t=>t.gid===gid).forEach(t=>(t.stops||[]).forEach(st=>st.startTs&&it.push({ts:st.startTs,ic:"🌍",t:`${t.title}・${st.city||""}`,k:"公演"}))));
  return it.filter(x=>x.ts>=now-D).sort((a,b)=>a.ts-b.ts); }
function openCal(gid){ const g=groupOf(gid), base=new Date(), mo=ui.calMo||0, d0=new Date(base.getFullYear(),base.getMonth()+mo,1), days=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(), it=grpSched(gid), sel=ui.calDay||null;
  const on=d=>it.filter(x=>{ const t=new Date(x.ts); return t.getFullYear()===d0.getFullYear()&&t.getMonth()===d0.getMonth()&&t.getDate()===d; });
  const today=new Date(); const list=sel?on(sel):it.slice(0,8);
  setLayer(`<div class="tiei cm-cal" style="--gt:${gTheme(gid)}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>Calendar</b><span class="sh-sp"></span></header>
    <div class="tiei-body"><div class="cal-h"><button data-a="calMo" data-v="-1" data-g="${gid}">‹</button><b>${d0.getFullYear()}.${pad(d0.getMonth()+1)}</b><button data-a="calMo" data-v="1" data-g="${gid}">›</button></div>
      <div class="cal-g">${["日","一","二","三","四","五","六"].map(x=>`<span class="w">${x}</span>`).join("")}${Array.from({length:d0.getDay()},()=>"<span></span>").join("")}
        ${Array.from({length:days},(_,i)=>{ const d=i+1, n=on(d).length, isT=mo===0&&d===today.getDate(); return `<button class="${isT?"t":""} ${sel===d?"s":""}" data-a="calDay" data-v="${d}" data-g="${gid}">${d}${n?"<i></i>":""}</button>`; }).join("")}</div>
      <h4 class="cal-lh">${sel?`${d0.getMonth()+1}/${sel}`:"接下來的行程"}</h4>
      ${list.length?list.map(x=>`<div class="cal-it"><span>${x.ic}</span><div><small>${esc(x.k)}・${evWhen(x.ts)}</small><b>${esc(x.t)}</b></div></div>`).join(""):`<p class="me-none">${sel?"這一天沒有行程":"最近沒有行程"}</p>`}</div></div>`,"cal"); }
function viewAbout(gid){ const g=groupOf(gid), open=ui.abOpen||null;
  const ph=gPhoto(gid), it=gIntro(gid);
  const sm=g.solo?soloMid(gid):"", AB_IC={sns:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".9" fill="currentColor"/>',tie:'<path d="M6 5h12a2.6 2.6 0 0 1 2.6 2.6v7.2A2.6 2.6 0 0 1 18 17.4h-6.2L7.4 20.6v-3.2H6a2.6 2.6 0 0 1-2.6-2.6V7.6A2.6 2.6 0 0 1 6 5z"/><path d="M12 13.6s-2.8-1.6-2.8-3.4a1.5 1.5 0 0 1 2.8-.8 1.5 1.5 0 0 1 2.8.8c0 1.8-2.8 3.4-2.8 3.4z"/>',shop:'<path d="M5.6 8.4h12.8l-1.1 11.2a1.6 1.6 0 0 1-1.6 1.4H8.3a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 10.6V7.6a3 3 0 0 1 6 0v3"/>'};
  const abl=[["sns",SNS_NAME],["tie",WHISPER_NAME],["shop","SHOP"]].filter(([k])=>k!=="sns"||!sm||!snLockOf(sm)).map(([k,l])=>`<button class="abx-l" data-a="abLink" data-k="${k}" data-g="${gid}" data-m="${sm||""}" aria-label="${l}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AB_IC[k]}</svg></button>`).join("");
  return `<section class="abx-top"><div class="abx-tl"><h2>${esc(g.name)}</h2><div class="abx-ls">${abl}</div></div><span class="abx-ph" style="background:${grad(g.g)}">${ph?`<span class="g-ph" role="img" aria-label="${esc(g.name)}" style="background-image:url('${ph}')"></span>`:esc(ini(g.name))}</span></section>
    ${it?`<p class="abx-intro">${esc(it)}</p>`:""}${g.solo?"":`<div class="abx-sec">成員 ${grpMembers(gid).length}</div>`}
    ${grpMembers(gid).map(m=>{ const M=MEMBERS[m], o=open===m; return `<section class="card ab-m ${o?"o":""}" id="ab-${m}"><button class="ab-mh" data-a="abTog" data-v="${m}" aria-expanded="${o}"><i style="background:${grad(M.g)}">${teaserIn(m)}</i><b>${esc(M.name)}</b><span class="ab-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></button>${o?`<button class="ab-pro" data-a="cmMem" data-v="${m}">查看個人簡介</button>`:""}</section>`; }).join("")}`; }
function viewMemberProfile(gid,mid){ setTimeout(apBarSync,0); return `<div class="gcm ap2" style="--gt:${gTheme(gid)}">${artProfileHtml(mid,false)}</div>`; }
function grpFeed(gid){ const ch=ui.cmFeed||"hl", art=getPosts().filter(p=>(p.group===gid||((groupOf(gid)||{}).parent&&grpMembers(gid).includes(p.member)))&&!p.hidden), fans=S.get(K.fanPosts,[]).filter(p=>p.gid===gid).sort((a,b)=>b.ts-a.ts);
  const chips=`<div class="cm-chips">${[["hl","Highlight"],["fan","Fan"],["artist","Artist"]].map(([k,l])=>`<button class="${ch===k?"on":""}" data-a="cmFeed" data-v="${k}">${l}</button>`).join("")}</div>`;
  if(ch==="artist") return chips+(grpArtMix(gid,art)||`<p class="me-none">還沒有藝人貼文</p>`);
  if(ch==="fan") return chips+(fans.length?fans.map(fanCard2).join(""):`<p class="me-none me-center">還沒有粉絲貼文，點右下角 ＋ 發第一篇吧</p>`);
  return chips+`${cmSec("最近藝人貼文")}${grpArtMix(gid,art,2)||`<p class="me-none">還沒有藝人貼文</p>`}
    
    ${cmSec(`${esc(groupOf(gid).name)} 的評論`,fans.length?"查看更多":"","cmFan")}${fans.slice(0,3).map(fanCard2).join("")||`<p class="me-none">還沒有粉絲貼文</p>`}`; }
/* MEET 卡片：正在直播的排前面（點進直播間），結束的是重播 */
function meetCards(lv){ return `<div class="cm-lv">${lv.slice(0,12).map(l=>{const m=MEMBERS[l.member], c=GRADS[m.g%GRADS.length], on=!l.endTs;return `<button class="cm-lc" data-a="${on?"openLive":"openReplay"}" data-id="${l.id}" data-lv="${l.id}"><span class="cm-lt cv-fit ${on?"on":""}" style="${lvCoverFit(l.member,l)}"><em>${on?"● LIVE":"REPLAY"}</em>${on?"":`<i>${mmss(l)}</i>`}</span><b>${esc(l.title)}</b><small>${esc(artName(l.member,"live"))}・${on?"直播中":relDay(l.startTs)}</small></button>`}).join("")}</div>`; }
const meetOf=f=>getLives().filter(l=>MEMBERS[l.member]&&f(l)).sort((a,b)=>(!a.endTs?0:1)-(!b.endTs?0:1)||b.startTs-a.startTs);
function grpMedia(gid){ const ch=ui.cmMed||"all", lv=meetOf(l=>MEMBERS[l.member]&&grpMembers(gid).includes(l.member)), vd=vodList(gid), g=groupOf(gid), vc=ui.cmVc||"all";
  const ph=promoImgs(gid), phH=ph.length?`${cmSec("照片")}<div class="cp-grid">${ph.map(p=>`<button class="cp-img" data-a="cpPh" data-v="${esc(p.u)}"><img src="${esc(p.u)}" alt="" loading="lazy"><small>${esc(p.t)}</small></button>`).join("")}</div>`:"";
  const chips=`<div class="cm-chips">${[["all","全部"],["live","MEET"],["vod","影音"],...(ph.length?[["photo","照片"]]:[])].map(([k,l])=>`<button class="${ch===k?"on":""}" data-a="cmMed" data-v="${k}">${l}</button>`).join("")}</div>`;
  const lvH=`${cmSec("最新 MEET")}${lv.length?meetCards(lv):`<p class="me-none">還沒有直播紀錄</p>`}`;
  const types=[...new Set(vd.map(v=>v.type))];
  let vdH=`${cmSec("最新影音")}<div class="cm-chips sm">${[["all","全部"],...types.map(t=>[t,t])].map(([k,l])=>`<button class="${vc===k?"on":""}" data-a="cmVc" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="cm-lv">${vd.filter(v=>vc==="all"||v.type===vc).map(v=>`${vodCard(v.v)}`).join("")}</div>
    ${types.map(t=>`${cmSec(t)}<div class="cm-lv">${vd.filter(v=>v.type===t).map(v=>`${vodCard(v.v)}`).join("")}</div>`).join("")}`;
  const secH=vsecHtml(gid,false); if(!vd.length) vdH="";
  const alH=grpAlbums(gid);
  return chips+(ch==="photo"?phH:ch==="live"?lvH:ch==="vod"?alH+secH+vdH:alH+lvH+secH+vdH+phH); }
function grpShop(gid){ const cat=ui.shopCat||"all", L=shopProducts(gid).filter(p=>cat==="all"||p.cat===cat);
  return `<div class="cm-chips">${[["all","全部"],["album","專輯"],["ms","Membership"],["merch","周邊"],["tie",WHISPER_NAME+" 券"]].map(([k,l])=>`<button class="${cat===k?"on":""}" data-a="cmCat" data-v="${k}">${l}</button>`).join("")}</div><div class="wsp-grid">${L.map(prodCard).join("")}</div>`; }
