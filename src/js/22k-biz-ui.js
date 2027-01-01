/* HAECHU｜代言・雜誌 1/1 重做
   ・廣告也排成真的海報：四種排法（品牌字的字形和位置不同），清單和大圖用同一套，em＝海報寬度 ÷ 25
   ・藝人接到邀約時，先看到「自己登上封面／海報」的樣子；交件時一邊打字一邊看成品
   ・管理：一列一件，看得到誰交了；發邀約自己一頁，品牌和雜誌有現成的可以點
   雜誌封面、翻頁在 22i-biz-mag.js */
/* 整個 App 有縮放，vw 會算錯寬度：自己量一次（CSS 的 --pw＝畫面寬） */
const bzPw=()=>{ const r=document.documentElement, z=parseFloat(r.style.zoom)||parseFloat(getComputedStyle(r).zoom)||1; r.style.setProperty("--pw",((window.innerWidth||390)/z).toFixed(2)+"px"); }; bzPw(); window.addEventListener("resize",()=>setTimeout(bzPw,60));
const bzTag=b=>String(b.concept||"").split(/[：:]/).slice(1).join("：").trim();
/* 海報：a 品牌在上、b 品牌橫跨底部、c 白邊畫報、d 品牌直排在側邊 */
function bzPoster(b,m,{sm=false}={}){ const a=(b.ans||{})[m]||{}, tp="abcd"[strHash("p"+b.name)%4], t=String(a.text||bzTag(b)||"").trim(), n=[...t].length, fs=Math.max(1.15,Math.min(tp==="b"?2.05:1.75,34/Math.max(12,n)+.5)), w=vsName(m);
  const tx=t?`<p style="font-size:${fs.toFixed(2)}em">${esc(t)}</p>`:"", who=`<span class="w">${esc(w)}${b.amb?`<u>${esc(b.amb.t)}</u>`:""}</span>`, lg=tp==="c"?bzLogo(b.name).replace(/^<svg (.*?viewBox="0 0 100 ([\d.]+)")/,(z,r,h)=>`<svg style="width:${Math.min(52,1160/+h).toFixed(1)}%" ${r}`):bzLogo(b.name);
  return `<div class="bzp bzp-${tp} ${sm?"sm":""}"><div class="bzp-ph">${bzPhoto(b,m)}</div><i class="mg-sc"></i>${tp==="c"?`<div class="bzp-f">${lg}${tx}${who}</div>`:`<div class="bzp-l">${lg}</div><div class="bzp-t">${tx}${who}</div>`}</div>`; }
const bzArt=(b,m,sm=true)=>b.type==="mag"?bzCover(b,{sm}):bzPoster(b,m,{sm});
/* 預覽：還沒交件時先放藝人自己的照片 */
const bzMock=(b,mid,d)=>{ d=d||{}; const src=d.img?"":mPhoto(mid)||gPhoto((MEMBERS[mid]||{}).group)||""; return {...b,mids:[mid],ans:{[mid]:{st:"ok",img:d.img||"x",src,text:d.text||"",qa:d.qa||[]}}}; };
const bzGive=b=>b.type==="mag"?"封面拍攝":"廣告拍攝";
const bzFaces=(b,sz=34)=>`<span class="bzu-fc">${b.mids.filter(m=>!bzGone(m)).map(m=>{ const a=(b.ans||{})[m]||{}; return `<i class="${a.img?"ok":a.st==="no"?"no":""}">${vsAv(m,sz)}</i>`; }).join("")}</span>`;

/* ---------- 粉絲 ---------- */
function bzAdHtml(b,artist){ const me=myId(), sub=bzSubs(b); setTimeout(bzTurnGo,0);
  setTimeout(()=>{ const r=document.querySelector(".bzv-r"); if(!r||r.dataset.on) return; r.dataset.on="1"; const d=document.querySelectorAll(".bzv-d i"); r.addEventListener("scroll",()=>{ const k=Math.round(r.scrollLeft/(r.firstElementChild.offsetWidth+14)); d.forEach((x,i)=>x.classList.toggle("on",i===k)); },{passive:true}); },0);
  return `<section class="bzv"><div class="bzv-r ${sub.length>1?"":"one"}">${sub.map(m=>{ const L=(b.likes||{})[m]||[], on=L.includes(me); return `<article class="bzv-i" ${artist?"":`data-dbl="bzLike" data-id="${b.id}" data-v="${m}"`}>${bzPoster(b,m)}<footer><span><b>${esc(vsName(m))}</b><small>${esc(b.name)}</small></span><button class="bzv-h ${on?"on":""}" data-a="bzLike" data-id="${b.id}" data-v="${m}" ${artist?"disabled":""} aria-label="喜歡"><svg viewBox="0 0 24 24">${BZ_HEART}</svg>${fmt(L.length)}</button></footer></article>`; }).join("")}</div>${sub.length>1?`<div class="bzv-d">${sub.map((x,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}</section>${bzTurnHtml(b)}`; }
const bzAdGrid=(A,base)=>`<div class="bzw-a">${A.map(({b,m})=>`<button data-a="uniGo" data-v="${base}&id=${b.id}">${bzPoster(b,m,{sm:true})}<span><b>${esc(vsName(m))}</b><em>${fmt(((b.likes||{})[m]||[]).length)}</em></span></button>`).join("")}</div>`;
/* 1/1 Kirin 許願：兩個人以上的雜誌，預告封面要看得出不只一個人。同團全員 → SKpedia 最上面那張團體照；只有其中幾位、或不同團 → 各自的照片並排 */
const bzSoonMock=b=>{ const L=b.mids.filter(x=>MEMBERS[x]&&!bzGone(x)); if(L.length<2) return bzMock(b,L.find(x=>mPhoto(x))||L[0]||b.mids[0]); const gid=MEMBERS[L[0]].group, same=L.every(x=>MEMBERS[x].group===gid), all=same&&grpMembers(gid).every(x=>L.includes(x)||bzGone(x));
  const P=all?wkPicsOf("g:"+gid):[], u=all?(wkPage("g:"+gid).photo||gPhoto(gid)||(P[P.length-1]||{}).u||""):"", srcs=u?[]:L.map(mPhoto).filter(Boolean).slice(0,3); return {...b,mids:L,ans:Object.fromEntries(L.map((x,i)=>[x,{st:"ok",img:"x",src:i?"":u||srcs[0]||"",srcs:!i&&srcs.length>1?srcs:null,text:"",qa:[]}]))}; };
const bzSoon=b=>{ const n=bzSubs(b).length; return `<div class="bzw-s"><span class="bzw-sc${b.mids.length>1?" gp":""}">${bzCover(bzSoonMock(b),{sm:true})}</span><span><b>${esc(b.name)}</b><small>${esc(b.mids.map(vsName).join("・"))}</small><em>${vsLeft(b.end).replace("剩 ","")}後上架</em></span></div>`; };
function viewBizFan(id){ bzPw(); const base="#/fan/core?p=biz"; if(id){ const b=bzGet(id); if(!b) return `<main class="page bzw"><p class="bzk-no">這個已經下架了</p></main>`; if(!bzSubs(b).length||!bzOut(b)) return `<main class="page bzw">${b.type==="mag"?bzSoon(b):`<p class="bzk-no">還在拍攝</p>`}</main>`;
    const more=b.type==="ad"?bzAll().filter(x=>x.type==="ad"&&x.id!==b.id&&bzOut(x)&&bzSubs(x).length).flatMap(x=>bzSubs(x).map(m=>({b:x,m}))).slice(0,6):[];
    return `<main class="page bzw">${bzWorks(b,false)}${more.length?`<h3>其他廣告</h3>${bzAdGrid(more,base)}`:""}</main>`; }
  const f=followed(), me=myEmail(), fav=b=>b.mids.some(m=>MEMBERS[m]&&f.includes(MEMBERS[m].group)), L=bzAll().filter(b=>bzSubs(b).length&&bzOut(b)).sort((a,b)=>fav(b)-fav(a)||b.ts-a.ts);
  const soon=bzAll().filter(b=>b.type==="mag"&&bzSubs(b).length&&!bzOut(b)&&!String(b.id).startsWith("demo_")), go=b=>`data-a="uniGo" data-v="${base}&id=${b.id}"`, own=b=>(b.buys||{})[me]||(b.buys||{})[myId()];
  const [nw,...om]=L.filter(b=>b.type==="mag"), ads=L.filter(b=>b.type==="ad").flatMap(b=>bzSubs(b).map(m=>({b,m})));
  if(!L.length&&!soon.length&&!ambAll().length) return `<main class="page bzw"><p class="bzk-no">還沒有廣告和雜誌</p></main>`;
  return `<main class="page bzw">${nw?`<button class="bzw-n" ${go(nw)}><span class="bg">${bzPhoto(nw,bzSubs(nw)[0])}</span><i>${bzCover(nw,{sm:true})}</i><b>${esc(bzSubs(nw).map(vsName).join("・"))}</b><small>${esc([nw.name,nw.concept].filter(Boolean).join("　"))}</small><em>${own(nw)?"翻開":`${fmt(nw.price)} 積分`}</em></button>`:""}
    ${om.length?`<h3>過刊</h3><div class="bzw-r">${om.slice(0,20).map(b=>`<button ${go(b)}><i>${bzCover(b,{sm:true})}</i><b>${esc(b.name)}</b><small>${own(b)?"買過了":`${fmt(b.price)} 積分`}</small></button>`).join("")}</div>`:""}
    ${ambRow(false)}${ads.length?`<h3>廣告</h3>${bzAdGrid(ads.slice(0,40),base)}`:""}
    ${soon.length?`<h3>即將上架</h3><div class="bzw-sl">${soon.map(bzSoon).join("")}</div>`:""}</main>`; }

/* ---------- 藝人 ---------- */
function viewBizArtist(mid,id){ bzPw(); const base="#/artist?tab=foc&p=biz", ans=b=>(b.ans||{})[mid]||{};
  if(id){ const b=bzGet(id); if(!b) return `<main class="page bzw"><p class="bzk-no">這個邀約取消了</p></main>`; const a=ans(b), mine=b.mids.includes(mid), op=bzOpen(b);
    if(mine&&op&&!a.img&&a.st!=="ok"&&a.st!=="no") return `<main class="page bzw">${bzInv(b,mid,1)}</main>`;
    if(mine&&op&&(ui.bzEdit===id||a.st==="ok"&&!a.img)) return bzForm(b,mid,a);
    return `<main class="page bzw">${mine&&op&&a.img?`<div class="bzu-st"><span><b>交件了</b><small>${bzOut(b)?"粉絲已經看得到":`${vsLeft(b.end).replace("剩 ","")}後${b.type==="mag"?"上架":"公開，先保密"}`}</small></span><button data-a="bzReEd" data-id="${id}">修改</button></div>`:mine&&a.st==="no"?`<p class="bzk-no">你婉拒了這個邀約${op?`<button class="bzu-re" data-a="bzOk" data-id="${id}">改成接下</button>`:""}</p>`:""}${bzWorks(b,true)}</main>`; }
  const L=bzAll(), mine=L.filter(b=>b.mids.includes(mid)), rest=L.filter(b=>!b.mids.includes(mid)&&bzSubs(b).length&&bzOut(b)), inv=mine.filter(b=>bzOpen(b)&&!ans(b).st&&!ans(b).img), todo=mine.filter(b=>bzOpen(b)&&ans(b).st==="ok"&&!ans(b).img).sort((a,b)=>a.end-b.end), done=mine.filter(b=>ans(b).img);
  const w=(b,m)=>`<button data-a="uniGo" data-v="${base}&id=${b.id}"><i>${b.type==="mag"?bzCover(bzSubs(b)[0]===m?b:{...b,mids:[m]},{sm:true}):bzPoster(b,m,{sm:true})}</i><b>${esc(b.name)}</b><small>${b.type==="ad"?!bzOut(b)?"還沒公開":`${fmt(((b.likes||{})[m]||[]).length)} 人喜歡`:bzOut(b)?`賣出 ${fmt(Object.keys(b.buys||{}).length)} 本`:"還沒上架"}</small></button>`;
  return `<main class="page bzw"><label class="bzu-sg fr"><b>攝影棚</b><small>選一張照片試拍</small><input type="file" accept="image/*" id="bzFree"></label>${inv.length?`<div class="bzu-iv ${inv.length>1?"":"one"}">${inv.map(b=>bzInv(b,mid)).join("")}</div>`:""}
    ${todo.length?`<h3>要拍的</h3>${todo.map(b=>`<button class="bzu-td" data-a="uniGo" data-v="${base}&id=${b.id}"><i>${bzArt(bzMock(b,mid),mid)}</i><span><b>${esc(b.name)}</b><small>${esc(b.concept||bzGive(b))}</small><em>${vsLeft(b.end)}</em></span><u>交件</u></button>`).join("")}`:""}
    ${done.length?`<h3>我的作品</h3><div class="bzw-g">${done.map(b=>w(b,mid)).join("")}</div>`:""}
    ${!inv.length&&!todo.length&&!done.length?`<p class="bzk-no">還沒有邀約<br>回歸的時候，品牌和雜誌會來找你</p>`:""}
    ${rest.length?`<h3>其他藝人</h3><div class="bzw-r">${rest.slice(0,12).map(b=>w(b,bzSubs(b)[0])).join("")}</div>`:""}</main>`; }
/* 邀約：一打開就是自己登上去的樣子 */
const bzInv=(b,mid,big)=>{ const oth=b.mids.filter(m=>m!==mid&&!bzGone(m)); return `<article class="bzu-i ${big?"big":""}"><div class="bzu-p">${bzArt(bzMock(b,mid),mid)}</div><h2>${esc(b.name)}</h2>${b.amb?`<strong>${esc(b.amb.t)}</strong>`:""}<p>${esc(b.concept||"")}</p><dl>${b.amb?`<div><dt>期間</dt><dd>${b.amb.d} 天</dd></div>`:""}<div><dt>酬勞</dt><dd>${fmt(b.reward||0)} 積分</dd></div><div><dt>交件</dt><dd>${vsLeft(b.end)}</dd></div>${oth.length?`<div><dt>一起拍</dt><dd>${esc(oth.length>2?`${oth.length} 位團員`:oth.map(vsName).join("・"))}</dd></div>`:""}</dl><nav><button data-a="bzNo" data-id="${b.id}">婉拒</button><button class="m" data-a="bzOkGo" data-id="${b.id}">接下</button></nav></article>`; };
/* 交件：上面是成品，下面填，邊打邊變 */
function bzForm(b,mid,a){ const d=ui.bzD&&ui.bzD.id===b.id?ui.bzD:(ui.bzD={id:b.id,img:a.img||"",w:a.w,h:a.h,raw:a.raw||"",pl:a.pl||null,pr:a.pr||null,text:a.text||"",qa:(a.qa||[]).slice(),...(a.img?{}:bzDrGet(b,mid))});
  return `<main class="page bzw bzu-f"><label class="bzu-pv" aria-label="選照片"><span id="bzPv">${bzArt(bzMock(b,mid,d),mid,false)}</span><em class="${d.img?"h":""}">${d.img?"換照片":"放上你的照片"}</em><input type="file" accept="image/*" id="bzPic"></label>
    ${d.img?`<button class="bzu-sg" data-a="bzStu" data-id="${b.id}"><b>${d.pl?"回攝影棚改":"進攝影棚"}</b><small>${b.type==="mag"?"戴上珠寶、打燈":"擺上商品、打燈"}</small></button>`:""}
    ${b.concept?`<p class="bzu-cc"><small>拍攝概念</small>${esc(b.concept)}</p>`:""}
    ${b.type==="ad"?`<label class="bzu-q"><b>廣告文案</b><textarea id="bzTxt" rows="2" maxlength="40" placeholder="${esc(bzTag(b)||"一句話就好")}">${esc(d.text)}</textarea></label>`
      :bzQOf(b,mid).map((q,i)=>`<label class="bzu-q"><b>${esc(q)}</b><textarea class="bzQa" data-i="${i}" rows="3" maxlength="300" placeholder="輸入回答">${esc(d.qa[i]||"")}</textarea></label>`).join("")}
    <div class="bzu-b"><button data-a="bzSend" data-id="${b.id}" id="bzGo" class="${bzLack(b,d)?"no":""}">${bzLack(b,d)||"交件"}</button></div></main>`; }
function bzLack(b,d){ if(!d.img) return "還差照片"; if(b.type==="ad") return (d.text||"").trim()?"":"還差文案"; const n=bzQOf(b,(session()||{}).member).filter((q,i)=>!(d.qa[i]||"").trim()).length; return n?`還有 ${n} 題沒回答`:""; }
let bzPvT=0; function bzPvUp(){ const d=ui.bzD, b=d&&bzGet(d.id), e=document.getElementById("bzPv"), g=document.getElementById("bzGo"), mid=(session()||{}).member; if(!b||!e||!g) return; const k=bzLack(b,d); g.textContent=k||"交件"; g.classList.toggle("no",!!k); clearTimeout(bzPvT); bzPvT=setTimeout(()=>{ const o=e.querySelector("img.bz-img"), t=document.createElement("div"); t.innerHTML=bzArt(bzMock(b,mid,d),mid,false); const n=t.querySelector("img.bz-img"); if(o&&n) n.replaceWith(o); e.innerHTML=""; e.appendChild(t.firstElementChild); },120); }
const bzGrow=t=>{ t.style.height="auto"; t.style.height=t.scrollHeight+"px"; };
document.addEventListener("input",e=>{ const t=e.target; if(t.id==="bzTxt"||t.classList&&t.classList.contains("bzQa")){ bzGrow(t); setTimeout(bzPvUp,0); } else if(t.closest&&t.closest(".bza-f")) setTimeout(bzAPv,0); });

/* ---------- 管理 ---------- */
function bzAdminHtml(){ bzPw(); if(ui.bzAddOpen) return bzAForm(); const E=bzAll().filter(b=>!String(b.id).startsWith("demo_")&&b.mids.some(m=>!bzGone(m))), O=E.filter(bzOpen).sort((a,b)=>a.end-b.end), D=E.filter(b=>!bzOpen(b));
  const row=b=>{ const n=bzSubs(b).length, no=b.mids.filter(m=>((b.ans||{})[m]||{}).st==="no").length, m=bzSubs(b)[0]||b.mids[0]; return `<div class="bza-i"><button class="t" data-a="bzAOpen" data-id="${b.id}"><i>${m?bzArt(n?b:bzMock(b,m),m):""}</i><span><b>${esc(b.name)}</b><small>${b.amb?esc(b.amb.t)+"　":""}${bzOpen(b)?`${vsLeft(b.end)}　交件 ${n}／${b.mids.length-no}`:b.type==="mag"?`賣出 ${fmt(Object.keys(b.buys||{}).length)} 本`:`${fmt(Object.values(b.likes||{}).reduce((k,x)=>k+(x||[]).length,0))} 人喜歡`}</small>${bzFaces(b,28)}</span></button><button class="o" data-a="bzAMore" data-id="${b.id}" aria-label="更多"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></div>`; };
  return `<div class="bzw bza"><button class="bza-new" data-a="bzAddOpen">發邀約</button>${vetHtml()}${O.length?`<h3>進行中</h3>${O.map(row).join("")}`:""}${D.length?`<h3>已公開</h3>${D.slice(0,40).map(row).join("")}`:""}${!E.length?`<p class="bzk-no">還沒有發過邀約</p>`:""}</div>`; }
const bzADef=()=>({type:"ad",mids:[],days:5,reward:500,price:500,qs:["","",""]});
const bzAMock=d=>{ const m=d.mids[0]; return m?bzArt(bzMock({id:"pv",type:d.type,name:(d.name||"").trim()||(d.type==="mag"?"雜誌名稱":"品牌名稱"),issue:d.issue,concept:d.concept,ts:Date.now()},m),m,false):""; };
function bzAPv(){ const e=document.getElementById("bzAPv"); if(e&&ui.bzA) e.innerHTML=bzAMock(ui.bzA); }
function bzAForm(){ const d=ui.bzA||(ui.bzA=bzADef()), mg=d.type==="mag", G=GROUPS.filter(g=>!g.npc&&!isNpcG(g.id)).map(g=>({g,ms:grpMembers(g.id).filter(m=>MEMBERS[m]&&!MEMBERS[m].official&&!MEMBERS[m].npc)})).filter(x=>x.ms.length), ch=(a,k,L,f)=>`<div class="bza-ch">${L.map(x=>`<button class="${d[k]===x?"on":""}" data-a="${a}" data-v="${x}">${f(x)}</button>`).join("")}</div>`, at=ui.bzAt2||(d.mids.length?cbTier(MEMBERS[d.mids[0]].group):1), P=mg?CB_MAGT:CB_AD.filter(x=>x[2]===at);
  return `<div class="bzw bza-f"><div class="seg2 mod-seg" style="--i:${mg?1:0}"><i class="seg2-ind"></i><button class="${mg?"":"on"}" data-a="bzAT" data-v="ad">廣告</button><button class="${mg?"on":""}" data-a="bzAT" data-v="mag">雜誌</button></div>
    <div class="bza-pv ${d.mids.length?"":"e"}" id="bzAPv">${bzAMock(d)}</div>
    ${mg?"":`<div class="bza-ch bza-tr">${["拍廣告","當品牌大使"].map((x,i)=>`<button class="${(d.amb?1:0)===i?"on":""}" data-a="bzAAmb" data-v="${i}">${x}</button>`).join("")}</div><div class="bza-ch bza-tr">${[1,2,3].map(k=>`<button class="${at===k?"on":""}" data-a="bzATr" data-v="${k}">${CB_TN[k]}</button>`).join("")}</div>`}<div class="bza-pk">${P.map(x=>`<button class="${d.name===x[0]?"on":""}" data-a="bzAPk" data-v="${esc(x[0])}">${esc(x[0])}</button>`).join("")}</div>
    <label class="bzu-q"><b>${mg?"雜誌":"品牌"}</b><input id="bzAName" value="${esc(d.name||"")}" maxlength="30" placeholder="點上面的，或自己輸入"></label>
    ${mg?`<label class="bzu-q"><b>期數</b><input id="bzAIssue" value="${esc(d.issue||"")}" maxlength="12" placeholder="${new Date().getFullYear()}.${pad(new Date().getMonth()+1)}"></label>`:""}
    <label class="bzu-q"><b>拍攝概念</b><textarea id="bzACon" rows="2" maxlength="80" placeholder="輸入文字">${esc(d.concept||"")}</textarea></label>
    ${mg?`<div class="bza-qh"><h3>專訪</h3><button data-a="bzAQr" data-v="all">換三題</button></div>`+[0,1,2].map(i=>`<label class="bzu-q qr"><b>第 ${i+1} 題</b><button type="button" data-a="bzAQr" data-v="${i}">換一題</button><textarea class="bzAQ" data-i="${i}" rows="1" maxlength="60" placeholder="${i?"可以不填":"專訪想問什麼"}">${esc(d.qs[i]||"")}</textarea></label>`).join(""):""}
    <h3>找誰拍</h3>${G.map(({g,ms})=>{ const all=ms.every(m=>d.mids.includes(m)); return `<div class="bza-g"><header><b>${esc(g.name)}<small>${CB_TN[cbTier(g.id)]}</small></b>${ms.length>1?`<button data-a="bzAGr" data-v="${g.id}">${all?"取消":"全團"}</button>`:""}</header><div>${ms.map(m=>`<button class="${d.mids.includes(m)?"on":""}" data-a="bzAM" data-v="${m}">${vsAv(m,56)}<small>${esc(vsName(m))}</small></button>`).join("")}</div></div>`; }).join("")}
    <h3>幾天內交件（到期一起公開）</h3>${ch("bzAD","days",[3,5,7,14],x=>`${x} 天`)}<h3>每個人的酬勞</h3>${ch("bzAR","reward",PX3,fmt)}${mg?`<h3>一本賣多少</h3>${ch("bzAP","price",PX3,fmt)}`:""}
    <button class="bza-new" data-a="bzAGo">${d.mids.length?`發給 ${d.mids.length} 位藝人`:"選好藝人再發"}</button></div>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!["bzOkGo","bzReEd","bzAddOpen","bzAMore","bzAOpen","bzAPk","bzAGr","bzATr","bzAQr"].includes(a)) return; e.stopImmediatePropagation(); const b=t.dataset.id&&bzGet(t.dataset.id), y=window.scrollY, top=()=>{ render(); window.scrollTo(0,0); }, keep=()=>{ const r=document.querySelector(".bza-pk"), x=r?r.scrollLeft:0; render(); window.scrollTo(0,y); const q=document.querySelector(".bza-pk"); if(q) q.scrollLeft=x; };
  if(a==="bzOkGo"){ const mid=(session()||{}).member; if(!b||!b.mids.includes(mid)) return; ((b.ans=b.ans||{})[mid]=b.ans[mid]||{}).st="ok"; bzQSet(b,mid); bzPut(b); const h="#/artist?tab=foc&p=biz&id="+b.id; if(route().id===b.id) top(); else { navTo(h); window.scrollTo(0,0); } }
  else if(a==="bzReEd"){ ui.bzEdit=t.dataset.id; ui.bzD=null; top(); }
  else if(!isAdminAcct()) return;
  else if(a==="bzAddOpen"){ ui.bzAddOpen=1; ui.bzAt2=0; top(); }
  else if(a==="bzAPk"){ bzAKeep(); const d=ui.bzA; if(d.type==="mag"){ const x=bzMagOf(t.dataset.v,d.mids); if(!x) return; Object.assign(d,x); } else { const x=CB_AD.find(z=>z[0]===t.dataset.v); if(!x) return; d.name=x[0]; d.concept=x[1]; } keep(); }
  else if(a==="bzATr"){ bzAKeep(); ui.bzAt2=+t.dataset.v; keep(); }
  else if(a==="bzAQr"){ e.preventDefault(); bzAKeep(); const d=ui.bzA; if(t.dataset.v==="all") d.qs=bzQs(d.mids,"",3,d.qs); else { const k=+t.dataset.v, q=bzQs(d.mids,"",1,d.qs)[0]; if(q) d.qs[k]=q; } keep(); }
  else if(a==="bzAGr"){ bzAKeep(); const d=ui.bzA, ms=grpMembers(t.dataset.v).filter(m=>MEMBERS[m]&&!MEMBERS[m].official&&!MEMBERS[m].npc), all=ms.every(m=>d.mids.includes(m)); d.mids=all?d.mids.filter(m=>!ms.includes(m)):[...new Set([...d.mids,...ms])]; keep(); }
  else if(a==="bzAOpen"&&b){ if(!bzSubs(b).length){ toast("還沒有人交件"); return; } setLayer(`<div class="bza-sh" role="dialog" aria-label="${esc(b.name)}"><header><button data-a="tCloseLayer" aria-label="關閉">${XSVG}</button><b>${esc(b.name)}</b><span></span></header><div class="bzw">${b.type==="mag"?bzMagHtml(b,true):bzAdHtml(b,true)}</div></div>`,"bzash"); hydrateMedia(layer); }
  else if(a==="bzAMore"&&b) tieModal(esc(b.name),b.mids.map(m=>{ const x=(b.ans||{})[m]||{}; return `${esc(vsName(m))} ${x.img?"交了":x.st==="no"?"婉拒":x.st==="ok"?"接下了":"還沒回"}`; }).join("<br>"),`${bzOpen(b)?`<button class="t-mbtn main" data-a="bzAEndX" data-id="${b.id}">現在就截止、${b.type==="mag"?"上架":"公開"}</button>`:""}<button class="t-mbtn danger" data-a="bzADelX" data-id="${b.id}">刪除</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); },true);
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="bzAEndX"],[data-a="bzADelX"]'); if(!t||!isAdminAcct()) return; e.stopImmediatePropagation(); const id=t.dataset.id, b=bzGet(id); layer.innerHTML=""; if(!b) return; const re=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); };
  if(t.dataset.a==="bzAEndX"){ b.st="done"; b.end=Math.min(b.end,Date.now()); bzPut(b); re(); toast("截止了"); } else ask(`刪掉「${b.name}」？粉絲買過的也會看不到。`,()=>{ S.set(BZ_KEY,(S.get(BZ_KEY,[])||[]).filter(x=>x.id!==id)); re(); },{ok:"刪除"}); },true);
