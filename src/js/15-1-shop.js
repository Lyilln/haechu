/* ---------- SHOP：TIE 券 ---------- */
/* 我的 TIE 券：同一團、同一種狀態的成員合成一張「N 人券」（SOLO 就是 1 人券） */
function passGroups(ids){ const M={}; ids.forEach(id=>{ const st=passStatus(id)||{cls:"off"}, k=((MEMBERS[id]||{}).group||id)+"|"+st.cls; (M[k]=M[k]||{gid:(MEMBERS[id]||{}).group,ids:[]}).ids.push(id); }); return Object.values(M); }
function passStatus(mid){
  tieFreeCap(); const r=subs()[mid]; if(!r) return null; const now=Date.now();
  if(now<=r.expires){ const d=daysLeft(r.expires); return {cls:"on",txt:`運行中・剩餘 ${d} 天`}; }
  if(now<=r.expires+GRACE){ const h=Math.max(1,Math.ceil((r.expires+GRACE-now)/3600e3)); return {cls:"grace",txt:`已到期・${h} 小時內續訂可保留愛心天數`}; }
  return {cls:"off",txt:"已到期・現在購買會變成全新訂閱"};
}
/* ===== SHOP（仿 Weverse Shop）：橫幅 → My Artist → 每團一區 → 團的商店 → 商品頁 ===== */
/* 12/8 只有一個版本、而且是自動取的名字（A Ver.）就不寫版本 */
const vNm=(a,v)=>albVerLab(a,v)?v.name:"";   /* 12/8 要顯示的版本名（自動取的 A Ver. 就是空的） */
const albVerLab=(a,v)=>(a.vers||[]).length<=1&&(v.auto||/^(A|Platform) Ver\.$/.test(v.name||""))?"":` (${v.name})`;
function shopProducts(gid){ const g=groupOf(gid); if(!g) return []; const L=[], mn=Math.min(...MS_PLANS.map(p=>p.pts));
  /* 12/8 藝人沒上傳的東西不上架：官方應援棒要有設計圖；限定周邊組沒有上傳的地方，先不上架（管理員看得到） */
  const adm=false, stk=(getSticks()||{})[gid]||{}, hasStick=!!(stk.cut||stk.front||stk.photo), hasMs=!!PCI["msc|"+gid];
  L.push({id:"ms:"+gid,kind:"ms",gid,cat:"ms",ic:"💎",name:`${g.name} Membership`,pts:mn,from:true,own:isMember(gid),
    det:["加入後，對這個團的所有藝人都有效。","演唱會時直接擁有這一團的官方應援棒。","在藝人那邊會顯示你的會員愛稱，名字也會有流光。","到期後 24 小時內續訂，可以保留會員資歷。"],
    note:["Membership 從購買當天開始計算天數。","同一個團只能有一張 Membership，續訂會接在原本的天數後面。","購買使用的是 App 內的積分，不會另外收費。"]});
  /* 12/7 小卡還沒放的專輯版本先不上架（粉絲買了會開不出東西）；這團的藝人和管理員還是看得到 */
  const mine=false, ready=(a,v)=>String(a.id).startsWith("demo_")||(v.inc||[]).some(it=>(it.pool||[]).length);
  getAlbums().filter(a=>a.gid===gid).forEach(a=>a.vers.filter(v=>mine||ready(a,v)).forEach(v=>L.push({id:"v:"+a.id+":"+v.id,kind:"album",aid:a.id,vid:v.id,gid,k:"album",cat:"album",ic:"💿",name:`${a.title}${albVerLab(a,v)}`,pts:v.pts,pre:vPre(v),own:false,
    det:[`${a.ord}《${a.title}》${vNm(a,v)?v.name+"・":""}${shapeOf(v.shape).n}・${v.w} × ${v.h} × ${v.t} 公分`,...v.inc.map(it=>`${it.name} ${it.n||1} 張（${it.w} × ${it.h} 公分，共 ${(it.pool||[]).length} 種隨機）`),vPre(v)?`現在是預購期間（到 ${fsWhen(v.preEnd)}）：每家店附送的預購特典、Lucky Draw 都不一樣，下面選店家。`:"預購期已經結束，店家不再附送特典。"].filter(Boolean),
    note:["裡面的東西是隨機的，不能指定成員。","不同版本放的東西不一樣。","預購特典、Lucky Draw 是店家另外附送的，不在專輯裡；一次購買只附 1 張特典或抽 1 次 Lucky Draw，買再多張專輯也一樣；Lucky Draw 是抽獎，不一定抽得到，抽完就沒了。","購買使用的是 App 內的積分，不會另外收費。"]})));
  MERCH.filter(it=>it.k!=="album"&&(adm||(it.k==="stick"?hasStick:it.k!=="limited"))).forEach(it=>L.push({id:"m:"+gid+":"+it.k,kind:"merch",gid,k:it.k,cat:"merch",ic:it.ic,name:`${g.name} ${it.name}`,pts:it.pts,own:owns(gid,it.k)||(it.k==="stick"&&isMember(gid)),ownTxt:it.k==="stick"&&isMember(gid)&&!owns(gid,it.k)?"會員已擁有":"已擁有",
    det:[it.d],note:["買過的周邊會收在 ME 的「我的周邊」。","購買使用的是 App 內的積分，不會另外收費。"]}));
  { const A=tieArts(gid); if(A.length>1){ const on=A.filter(isActive).length; L.push({id:"tg:"+gid,kind:"tie",grp:true,gid,mid:A[0],cat:"tie",ic:ini(g.name),g2:g.g,name:`${WHISPER_NAME} 券・${g.name}`,pts:Math.min(...PLANS.map(p=>p.pts)),from:true,own:on>0,ownTxt:on?`已訂閱 ${on} 位`:"",
      det:[`選幾位成員、選哪幾位，收他們傳給你的訊息，你也可以回覆。`,`最多 ${A.length} 人券（這團有 ${A.length} 位成員）。`,"訂閱越久，能傳的字數越多。"],note:["券有效期間內才能收到訊息、也才能回覆。","請不要截圖或外流聊天室內容，外流會被停權。"]}); return L; } }   /* 團體：只賣一種團體券，買的時候選人數、再選成員 */
  tieArts(gid).forEach(mid=>{ const m=MEMBERS[mid], st=passStatus(mid); L.push({id:"t:"+mid,kind:"tie",gid,mid,cat:"tie",ic:ini(m.name),g2:m.g,name:`${WHISPER_NAME} 券・${m.name}`,pts:tieFree(mid)?0:Math.min(...PLANS.map(p=>p.pts)),from:true,own:isActive(mid),ownTxt:st?st.txt:"",
    det:[`收 ${artName(mid,"tie")} 傳給你的訊息，你也可以回覆。`,"訂閱越久，能傳的字數越多。"],note:["券有效期間內才能收到訊息、也才能回覆。","請不要截圖或外流聊天室內容，外流會被停權。"]}); });
  return L; }
const prodBy=id=>{ const [k,x]=id.split(":"); const gid=k==="t"?(MEMBERS[x]||{}).group:k==="v"?(albumOf(x)||{}).gid:x; return gid?shopProducts(gid).find(p=>p.id===id):null; };
/* 商品圖：淺灰底＋畫出實物的樣子（會員卡、應援棒、專輯、小卡組、TIE 券），像 Weverse Shop 的商品照 */
function prodArt(p){ const g=groupOf(p.gid), C=GRADS[(p.kind==="tie"?p.g2:g.g)%GRADS.length], c0=C[0], c1=C[1], id="pg"+p.id.replace(/\W/g,""), nm=esc(g.name);
  const defs=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>`;
  if(p.kind==="ms"&&PCI["msc|"+p.gid]) return `<img class="wsp-msc" src="${PCI["msc|"+p.gid]}" alt="">`;   /* 11/30 藝人自己上傳的會員卡 */
  if(p.kind==="ms") return `<svg viewBox="0 0 120 120">${defs}<rect x="18" y="34" width="84" height="54" rx="7" fill="url(#${id})"/><rect x="18" y="34" width="84" height="54" rx="7" fill="none" stroke="rgba(255,255,255,.5)"/><circle cx="60" cy="56" r="10" fill="rgba(255,255,255,.85)"/><text x="60" y="76" font-size="6" font-weight="700" fill="#fff" text-anchor="middle" font-family="Quicksand,sans-serif" textLength="${Math.min(70,nm.length*6)}" lengthAdjust="spacingAndGlyphs">${nm}</text><text x="60" y="83" font-size="4.5" fill="rgba(255,255,255,.85)" text-anchor="middle" font-family="Quicksand,sans-serif">OFFICIAL FANCLUB</text></svg>`;
  if(p.k==="stick"){ const ds=getSticks()[p.gid]; if(ds&&ds.photo) return `<img class="wsp-ph" src="${ds.photo}" alt="">`; if(ds&&(ds.cut||ds.front)) return `<img class="wsp-stick" src="${ds.cut||ds.front}" alt="">`; }   /* 管理員上傳過設計圖：用設計圖的去背正面 */
  if(p.k==="stick") return `<svg viewBox="0 0 120 120">${defs}<circle cx="60" cy="40" r="20" fill="url(#${id})" opacity=".95"/><circle cx="60" cy="40" r="20" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="54" cy="34" r="5" fill="rgba(255,255,255,.7)"/><rect x="55" y="60" width="10" height="44" rx="5" fill="#E9E6EF" stroke="#CFCAD9"/><rect x="55" y="62" width="10" height="6" fill="#CFCAD9"/></svg>`;
  if(p.k==="album") return `<svg viewBox="0 0 120 120">${defs}<rect x="30" y="24" width="64" height="72" rx="3" fill="#D9D5E2"/><rect x="24" y="20" width="64" height="72" rx="3" fill="url(#${id})"/><text x="56" y="44" font-size="7" font-weight="700" fill="#fff" text-anchor="middle" font-family="Quicksand,sans-serif">${nm}</text><text x="56" y="54" font-size="5" fill="rgba(255,255,255,.85)" text-anchor="middle" font-family="Quicksand,sans-serif">${p.kind==="album"?esc(albumOf(p.aid).title):"The 1st Mini Album"}</text>${p.kind==="album"?`<text x="56" y="88" font-size="5.5" font-weight="700" fill="#fff" text-anchor="middle" font-family="Quicksand,sans-serif">${esc(verOf(albumOf(p.aid),p.vid).name)}</text>`:""}<circle cx="56" cy="72" r="11" fill="rgba(255,255,255,.25)"/></svg>`;
  if(p.k==="limited") return `<svg viewBox="0 0 120 120">${defs}<rect x="24" y="30" width="34" height="50" rx="4" fill="#fff" stroke="#E2DEEA" transform="rotate(-10 41 55)"/><rect x="43" y="26" width="34" height="50" rx="4" fill="url(#${id})" stroke="#fff" stroke-width="2"/><rect x="62" y="30" width="34" height="50" rx="4" fill="#fff" stroke="#E2DEEA" transform="rotate(10 79 55)"/><circle cx="60" cy="92" r="6" fill="${c1}"/><circle cx="76" cy="94" r="4" fill="${c0}"/><circle cx="46" cy="94" r="4" fill="${c0}"/></svg>`;
  /* TIE 券：一張直式的票。上面是出道／回歸照（管理員上傳），中間撕線、兩邊缺口，下面票根寫 TIE 和藝人名字 */
  const mm=p.grp?null:MEMBERS[p.mid], ph=tktPhoto(p.gid)||(mm?(typeof mPhoto==="function"&&mPhoto(p.mid))||artProf(p.mid).avatar||"":""), who=mm?mm.name:g.name;
  return `<span class="tkt" style="--c0:${c0};--c1:${c1}"><span class="tkt-ph">${ph?`<span class="tkt-img" style="background-image:url('${ph}')"></span>`:`<b class="tkt-ini">${esc((who||"?")[0])}</b>`}<small>HAECHU</small></span><span class="tkt-st"><b>${WHISPER_NAME}</b><span class="tkt-nm">${esc(who)}</span><i class="tkt-bar"></i></span></span>`; }
const prodLabel=p=>p.kind==="ms"?"MEMBERSHIP":p.k==="stick"?"OFFICIAL":p.kind==="album"?(p.pre?"PRE-ORDER":"ALBUM"):p.k==="limited"?"LIMITED":"";
const prodThumb=(p,big)=>`<span class="wsp-th ${big?"big":""}">${prodLabel(p)&&!(p.k==="stick"&&(getSticks()[p.gid]||{}).photo)?`<small>${prodLabel(p)}</small>`:""}${p.kind==="album"&&PCI[`vc|${p.aid}|${p.vid}`]?`<img class="wsp-cov" src="${PCI[`vc|${p.aid}|${p.vid}`]}" alt="">`:prodArt(p)}</span>`;
const prodCard=p=>`<button class="wsp-pc" data-a="pOpen" data-v="${p.id}">${prodThumb(p)}<span class="wsp-nm">${esc(p.name)}</span><span class="wsp-pr">${p.pts===0?"<b>免費</b>":`<b>${fmt(p.pts)}</b> 積分${p.from?" 起":""}`}</span>${p.own?`<em class="wsp-tag on">${esc(p.ownTxt||"已擁有")}</em>`:p.kind==="ms"?`<em class="wsp-tag">送官方應援棒</em>`:p.pre?`<em class="wsp-tag on">預購特典中</em>`:""}</button>`;
/* 查看所有橫幅（照 Weverse Shop 的「＋」）：上面依藝人篩選，下面一張一張列出來 */
function openAllBan(){ const f=followed().filter(g=>groupOf(g)&&!isSelfGid(g)), fl=ui.banF&&f.includes(ui.banF)?ui.banF:"all";
  const L=f.filter(g=>fl==="all"||g===fl).flatMap(gid=>shopProducts(gid).filter(p=>p.kind!=="tie"&&!p.own));
  const sub=p=>p.pre?"現正預購中！":p.kind==="ms"?"加入就送官方應援棒！":"HAECHU SHOP 現正販售中！";
  setLayer(`<div class="ab-pg" role="dialog" aria-label="查看所有橫幅"><header class="ab-h"><span></span><b>查看所有橫幅</b><button class="ab-x" data-a="closeLayer" aria-label="關閉">${XSVG}</button></header>
    <div class="ab-chips">${[["all","ALL"],...f.map(g=>[g,groupOf(g).name])].map(([k,l])=>`<button class="${fl===k?"on":""}" data-a="banF" data-v="${esc(k)}">${esc(l)}</button>`).join("")}</div>
    <div class="ab-list">${L.length?L.map(p=>`<button class="ab-it" data-a="banGo" data-v="${p.id}">${prodThumb(p)}<span class="ab-tx"><small>${esc(groupOf(p.gid).name)}</small><b>${esc(p.name)}</b><em>${sub(p)}</em></span></button>`).join(""):`<p class="me-none">還沒有商品</p>`}</div></div>`,"allban"); }
function viewShop(){
  const q=srchQ("shop"), f=followed();
  if(ui.shopG&&groupOf(ui.shopG)) return viewShopGroup(ui.shopG);
  const shopHay=gid=>{ const g=groupOf(gid); return g?g.name+" "+grpMembers(gid).map(id=>MEMBERS[id]?MEMBERS[id].name+" "+artName(id,"feed")+" "+artName(id,"tie"):"").join(" "):""; };
  const all=(q?GROUPS.map(g=>g.id):f).flatMap(shopProducts).filter(p=>!q||nz(p.name+" "+shopHay(p.gid)).includes(q));   /* 搜尋：所有團都找，團名、藝名、社群名都可以 */
  const ban=f.flatMap(gid=>shopProducts(gid).filter(p=>p.kind!=="tie"&&!p.own&&!isSelfGid(p.gid)).slice(0,2)).slice(0,6);
  const mine=Object.keys(subs()).filter(id=>MEMBERS[id]), hc=ui.shopHc||"all";   /* 12/15 首屏就能分流：專輯／周邊／收藏用品 */
  return fanHeader(false,"shop","搜尋商品、團名...")+`<main class="page">${srchLabel("shop")}
    ${q?((all.length||(typeof npcShopSecs==="function"&&npcShopSecs(q)))?`<div class="wsp-grid">${all.map(prodCard).join("")}${typeof npcShopSecs==="function"?npcShopSecs(q):""}</div>`:srchEmpty("商品")):`
    <div class="chips ws-hc" role="tablist">${[["all","全部"],["album","專輯"],["merch","周邊・會員"],["slv","收藏用品"]].map(([k,l])=>`<button role="tab" class="chip ${hc===k?"on":""}" aria-selected="${hc===k}" data-a="shopHc" data-v="${k}">${l}</button>`).join("")}</div>
    ${ban.length&&hc==="all"?`<div class="ws-hero" id="spBan">${ban.map(p=>{const g=groupOf(p.gid), C=GRADS[g.g%GRADS.length];return `<button class="ws-sl" data-a="pOpen" data-v="${p.id}" style="--wl:${mixHex(C[0],"#ffffff",.78)};--wd:${mixHex(C[0],"#17141f",.74)}"><span class="ws-art">${p.kind==="album"&&PCI[`vc|${p.aid}|${p.vid}`]?`<img src="${PCI[`vc|${p.aid}|${p.vid}`]}" alt="">`:prodArt(p)}</span><em class="ws-who">${esc(g.name)}</em><b>${esc(p.name)}</b><small>HAECHU SHOP ${p.pre?"現正預購中！":"現正販售中！"}</small></button>`}).join("")}</div>
    <div class="ws-pg"><span class="ws-track"><i id="spThumb" style="width:${100/ban.length}%"></i></span><span class="ws-cnt"><b id="spCnt">01</b><i></i>${String(ban.length).padStart(2,"0")}</span><button class="ws-plus" data-a="wsPlus" aria-label="看更多">＋</button></div>`:""}
    <section class="ws-pts"><span>我的積分</span><b>${fmt(points())}<i>✦</i></b>${demoOn()?`<button data-a="addPts">示範：補充積分</button>`:""}</section>
    <section class="ws-my"><h2>My Artist</h2>
      ${f.length||(typeof npcShopMy==="function"&&npcShopMy())?`<div class="ws-my-row">${f.map(gid=>{const g=groupOf(gid);return g?`<button class="ws-lg" data-a="shopG" data-v="${gid}"><i style="background:${grad(g.g)}">${gPhoto(gid)?`<span class="ws-lgp" role="img" aria-label="${esc(g.name)}" style="background-image:url('${esc(gPhoto(gid))}')"></span>`:`<span>${esc(g.name)}</span>`}</i><small>${esc(g.name)}</small></button>`:""}).join("")}${typeof npcShopMy==="function"?npcShopMy():""}</div>`:`<p class="me-none">先到 LOVE 的「探索」加入社群吧</p>`}
      <button class="ws-find" data-a="shOpen" data-k="shop">${I.search||"🔍"}<b>藝人</b></button></section>
    ${hc==="all"?thShopCard():""}
    ${hc==="all"&&typeof pkShopHtml==="function"?pkShopHtml(f):""}
    ${hc==="all"||hc==="slv"?slvShopHtml():""}
    ${hc==="slv"?"":f.map(gid=>{const g=groupOf(gid); if(!g) return ""; const PL=shopProducts(gid).filter(p=>hc==="all"||(hc==="album"?p.cat==="album":p.cat!=="album")); if(!PL.length) return ""; return `<section class="wsp-sec"><button class="wsp-now" data-a="shopG" data-v="${gid}" style="background:${grad(g.g)}"><span class="wsp-shade"></span><small>Now</small><b>${esc(g.name)} ›</b></button>
      <div class="wsp-row">${PL.map(prodCard).join("")}</div></section>`}).join("")}${hc==="all"&&typeof npcShopSecs==="function"?npcShopSecs():""}
    `}
  </main>`;
}
function viewShopGroup(gid){ const g=groupOf(gid), cat=ui.shopCat||"all", L=shopProducts(gid).filter(p=>cat==="all"||p.cat===cat);
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="shopBack" aria-label="返回">${I.back}</button><div class="top-title">${esc(g.name)}</div><span class="sh-sp"></span></div>
    <nav class="wsp-cats">${[["all","全部"],["album","專輯"],["ms","Membership"],["merch","周邊"],["tie",WHISPER_NAME+" 券"]].map(([k,l])=>`<button class="${cat===k?"on":""}" data-a="shopCat" data-v="${k}">${l}</button>`).join("")}</nav></header>
    <main class="page">${cat==="all"&&typeof pkShopHtml==="function"?pkShopHtml([gid]):""}<div class="wsp-grid">${L.map(prodCard).join("")}</div></main>`; }
function storePick(p){ const a=albumOf(p.aid), v=a&&verOf(a,p.vid); if(!v) return ""; const L=getStores(); if(!L.length) return ""; if(!storeOf(ui.pStore)) ui.pStore=L[0].id; const pre=vPre(v);
  return `<div class="stp"><span class="stp-l">選擇店家<small>${pre?"每家店附送的東西不一樣":"預購期已結束，各店都沒有附送"}</small></span>${L.map(st=>{ const ex=storeEx(a,st.id), pob=ex.filter(e=>e.rule==="pob"), ld=ex.filter(e=>e.rule==="ld"), left=ld.reduce((n,e)=>n+ldLeft(e),0), od=ld.length?Math.max(...ld.map(e=>e.odds||10)):0;
    return `<button class="stp-o ${ui.pStore===st.id?"on":""}" data-a="pStore" data-v="${st.id}"><b>${esc(st.name)}</b><small>${pre&&pob.length?(pob.some(e=>e.cap)&&!pob.some(e=>!e.cap||ldLeft(e)>0)?"特典已送完":`每次購買附送 1 張${esc(pob[0].name)}・${pob.reduce((n,e)=>n+(e.pool||[]).length,0)} 種隨機${pob.some(e=>e.cap)?`・限量，剩 ${pob.reduce((n,e)=>n+(e.cap?ldLeft(e):0),0)} 張`:""}`):"沒有預購特典"}</small>${ld.length?`<small>${pre&&left?`Lucky Draw 抽獎：每次購買 ${od}% 機會・剩 ${left} 張`:"Lucky Draw：已抽完"}</small>`:""}</button>`; }).join("")}</div>`; }
function openProd(id){ const p=prodBy(id); if(!p) return; if(isSelfGid(p.gid)){ toast(selfBuyMsg()); return; } if(p.kind==="tie"){ tieStore(p.gid); return; } if(ui.s3) ui.s3.stop(); ui.prod=id; const g=groupOf(p.gid), tab=ui.prodTab||"det", plan=ui.prodPlan||MS_PLANS[0].id;
  setLayer(`<div class="tiei wsp-pg"><header class="tiei-top"><button class="icon-btn" data-a="pClose" aria-label="返回">${I.back}</button><b>${esc(g.name)}</b><span class="sh-sp"></span></header>
    <div class="tiei-body">${p.kind==="album"?`<div class="s3 s3-alb" id="s3A">${albumBox(albumOf(p.aid),verOf(albumOf(p.aid),p.vid),{maxPx:210})}</div><small class="s3-tip c">拖動專輯，轉一圈看看封面和封底</small>`:p.k==="stick"&&getSticks()[p.gid]?(setTimeout(()=>mountSticks(layer),0),`${getSticks()[p.gid].photo?`<img class="wsp-phbig" src="${getSticks()[p.gid].photo}" alt="">`:""}<div class="ls-box wsp-ls" data-ls="${p.gid}" data-o="ctl"></div>`):prodThumb(p,true)}
      <button class="wsp-pg-g" data-a="pGroup" data-v="${p.gid}">${esc(g.name)} ›</button><h2 class="wsp-pg-n">${esc(p.name)}</h2>${p.kind==="album"?wspVers(p):""}
      <div class="wsp-pg-p">${p.kind==="album"?`<b>${fmt(p.pts)} 積分</b><div class="qty"><span>數量</span><button data-a="pQty" data-v="-1" aria-label="少一張">−</button><b id="pQ">${ui.pQty||1}</b><button data-a="pQty" data-v="1" aria-label="多一張">＋</button></div>`+storePick(p):p.kind==="ms"?`<div class="wsp-plans">${MS_PLANS.map(x=>`<button class="${plan===x.id?"on":""}" data-a="pPlan" data-v="${x.id}">${x.name}<b>${plPriceHtml(x)}</b></button>`).join("")}</div>`:`<b>${fmt(p.pts)} 積分${p.from?" 起":""}</b>`}</div>${cpRow(p)}
      ${p.own?`<p class="wsp-pg-own">✓ ${esc(p.ownTxt||"已擁有")}</p>`:""}${p.kind==="album"?wspAlbExtra(p):""}
      <div class="wsp-tabs"><button class="${tab==="det"?"on":""}" data-a="pTab" data-v="det">詳情</button><button class="${tab==="note"?"on":""}" data-a="pTab" data-v="note">注意事項</button></div>
      <ul class="wsp-li">${(tab==="det"?p.det:p.note).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
    <footer class="tiei-foot">${isSelfGid(p.gid)?`<button class="btn btn-soft btn-block" disabled>${selfBuyMsg()}</button>`:p.kind==="merch"&&p.own?`<button class="btn btn-soft btn-block" disabled>${esc(p.ownTxt||"已擁有")}</button>`:points()<=0?`<button class="btn btn-soft btn-block" disabled>積分不足</button>`:`<button class="btn btn-main btn-block" data-a="pBuy" data-v="${p.id}">${p.kind==="album"?`${storeOf(ui.pStore)?"在 "+esc(storeOf(ui.pStore).name)+" 買":"買"} ${ui.pQty||1} 張・${fmt(p.pts*(ui.pQty||1))} 積分`:p.kind==="ms"&&p.own?"續訂":p.kind==="tie"&&p.own?"續訂":"購買"}</button>`}</footer></div>`,"prod"); if(p.kind==="album"){ const h=document.getElementById("s3A"); if(h) ui.s3=spin3d(h.querySelector(".ab-box"),h,{auto:true,rx:-12,ry:-24}); } }
/* 12/01 買專輯頁（維持 WVS 的樣子）：版本選項、內容物、可能抽到的小卡 */
function wspVers(p){ const a=albumOf(p.aid); if(!a||a.vers.length<2) return ""; return `<div class="wsp-vers">${a.vers.map(v=>`<button class="${v.id===p.vid?"on":""}" data-a="pOpen" data-v="v:${a.id}:${v.id}">${esc(v.name)}</button>`).join("")}</div>`; }
function wspAlbExtra(p){ const a=albumOf(p.aid), v=a&&verOf(a,p.vid); if(!v) return ""; const sh=(SHAPES.find(x=>x.k===v.shape)||{}).n||"";
  let fs=false; try{ fs=fsAll().some(e=>e.group===a.gid&&e.status==="open"&&!e.demo&&e.id!=="fsshow"); }catch(e){}
  const inc=[...(v.shape==="platform"?["沒有 CD（平台版）"]:["CD"]),...(sh&&v.shape!=="platform"&&v.shape!=="custom"?[sh]:[]),...(v.inc||[]).map(it=>`${it.name||(INC.find(x=>x.k===it.k)||{}).n||""} ×${it.n||1}`),...(fs?["買一張＝簽售多 1 次抽籤機會"]:[])];
  const pcs=[]; (v.inc||[]).forEach(it=>(it.pool||[]).forEach(q=>{ const u=PCI[`ph|${a.id}|${q.id}|f`]; if(u&&pcs.length<10) pcs.push(`<i class="${q.sp?"sp":""}"><img src="${u}" alt=""></i>`); }));
  return `<div class="wsp-inc"><b>內容物</b><p>${inc.map(esc).join("・")}</p></div>${pcs.length?`<div class="wsp-inc"><b>可能抽到的小卡</b><div class="wsp-pcs">${pcs.join("")}</div></div>`:""}`; }
function openBuySheet(mid){ if(MEMBERS[mid]&&isSelfGid(MEMBERS[mid].group)){ toast(selfBuyMsg()); return; } if(MEMBERS[mid]){ layer.innerHTML=""; tieStore(MEMBERS[mid].group); return; }   /* 所有買 TIE 券的入口都走新的 TIE 券頁面 */
  const m=MEMBERS[mid], st=passStatus(mid), plan=ui.buyPlan||"d30";
  const note=!st?"這是你第一次訂閱，買完會立刻收到藝人的歡迎語。"
    :st.cls==="off"?"上一張券到期已超過 24 小時，這次會是全新訂閱：歡迎語會重新送出、愛心天數從 1 開始；舊對話可在聊天室設定「載入歷史對話」找回。"
    :`這次算連續訂閱，愛心天數會保留（目前 +${subDays(mid)} 天），不會重發歡迎語。`;
  setLayer(`<div class="scrim" data-a="tCloseLayer"><div class="sheet" role="dialog" aria-label="購買 TIE 券"><div class="grab"></div>
    <div class="buy-h"><div class="av" style="background:${grad(m.g)}">${mAvIn(mid,"tie")}</div><div><h3>${WHISPER_NAME} 券・${esc(artName(mid,"tie"))}</h3><p>${groupOf(m.group).name}</p></div></div>
    <div class="plans">${tiePlans(mid).map(x=>`<button class="plan ${plan===x.id?"on":""}" data-a="buyPlan" data-m="${mid}" data-v="${x.id}"><b>${x.name}</b><span>${(x.id==="grp"?!x.pts:tieFree(mid))?"免費":fmt(x.pts)+" 積分"}</span></button>`).join("")}</div>
    ${!st||st.cls==="off"?`<label class="buy-nick"><span>你的暱稱</span><input id="buyNick" maxlength="12" placeholder="輸入文字" value="${esc(ui.buyNick!=null?ui.buyNick:(S.get(K.tieSet,{})[mid]||{}).nickname||"")}"></label>`:""}
    <button class="btn btn-main btn-block" data-a="buyOk" data-m="${mid}">${(()=>{ const p=tiePlans(mid).find(x=>x.id===plan)||PLANS[1]; return (p.id==="grp"?!p.pts:tieFree(mid))?"免費訂閱":`用 ${fmt(p.pts)} 積分購買`; })()}</button>
    <p class="buy-pts">目前積分 ${fmt(points())}</p>
  </div></div>`,"buy");
}

/* ---------- 管理員 ---------- */
const ANAV={
  home:`<svg viewBox="0 0 24 24" ${NS}><rect x="4" y="4" width="7" height="9" rx="2"/><rect x="13" y="4" width="7" height="5" rx="2"/><rect x="13" y="11" width="7" height="9" rx="2"/><rect x="4" y="15" width="7" height="5" rx="2"/></svg>`,
  report:`<svg viewBox="0 0 24 24" ${NS}><path d="M5.5 21V4.5"/><path d="M5.5 4.5h11l-2.2 4 2.2 4h-11"/></svg>`,
  post:`<svg viewBox="0 0 24 24" ${NS}><path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/></svg>`,
  news:`<svg viewBox="0 0 24 24" ${NS}><path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
  me:`<svg viewBox="0 0 24 24" ${NS}><path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6z"/><circle cx="12" cy="10.5" r="2.2"/><path d="M8.6 16a3.6 3.6 0 0 1 6.8 0"/></svg>`,
};
ANAV.foc=`<svg viewBox="0 0 24 24" ${NS}><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/><path d="M12 12.4l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/></svg>`;
const adminNav=a=>navBar([["home","HOME",ANAV.home],["foc","FOC",ANAV.foc],["reports","REPORT",ANAV.report],["posts","POST",ANAV.post],["announce","NEWS",ANAV.news],["me","ME",ANAV.me]],a,{reports:openReports().length});

const UNI_T={REPORT:"檢舉",POST:"全部貼文",NEWS:"公告",ARTISTS:"藝人與團",REVENUE:"積分統計",ME:"管理"};
function adminHead(title,sk=null,ph=""){ if(isUni()){ if(title==="FOC") return uniMainHead("活動"); if(["REPORT","POST"].includes(title)&&!(sk&&srchOn(sk))) return uniMainHead("內容"); if(sk&&srchOn(sk)) return `<header class="top uni-top sh-head"><div class="top-row">${srchBar(ph)}</div></header>`; return uniHead(UNI_T[title]||title,sk?srchBtn(sk):""); }
  return `<header class="top sh-head"><div class="top-row">${sk&&srchOn(sk)?srchBar(ph):`<div class="logo">${APP_NAME}<small>管理員</small></div><div class="spacer"></div>${sk?srchBtn(sk):""}<span class="art-sub">${title}</span>`}</div></header>`; }
function reportCard(r){
  const KIND={comment:"貼文留言",live:"直播留言",tie:WHISPER_NAME+" 訊息",sns:"SNS 貼文"}, kind=r.kind||"comment", who=reportWho(r), ms=who&&muteState(who);
  let body="", where="";
  if(kind==="comment"){ const c=S.get(K.comments,[]).find(x=>x.id===r.commentId), p=S.get(K.posts,[]).find(x=>x.id===r.postId), m=p&&MEMBERS[p.member];
    body=c?`<div class="rp-c"><div class="av sm" style="background:${grad(c.g)}">${esc(shownName(c)[0])}</div><div><b${typeof rwNmC==="function"?rwNmC(c):""}>${esc(shownName(c))}</b><p>${esc(c.text)}</p></div></div>`:`<p class="muted" style="font-size:13px;margin:8px 0 0">內容已被刪除</p>`;
    where=m?`留言在 ${esc(m.name)} 的貼文：${esc(p.text.slice(0,40))}${p.text.length>40?"…":""}`:""; }
  else { body=`<div class="rp-c"><span class="fan-av sm">${mascot(r.who||"x")}</span><div><b>${esc(shownName({name:r.name,by:r.ref&&r.ref.by}))}</b><p>${esc(r.text||"")}</p></div></div>`;
    where=kind==="sns"?`SNS・${esc(r.name||"")} 的貼文`:kind==="live"?(()=>{const l=getLive(r.ref.liveId);return l?`在「${esc(l.title)}」直播間`:""})():`在 ${esc(MEMBERS[r.ref.mid]?MEMBERS[r.ref.mid].name:"")} 的 ${WHISPER_NAME}`; }
  return `<article class="card rp ${r.status!=="open"?"done":""}">
    <div class="rp-h"><span class="badge ${r.status==="open"?"warn":""}">${r.status==="open"?"待處理":r.status==="removed"?"已刪除":"已駁回"}</span><span class="badge">${KIND[kind]}</span>
      <span class="muted">${esc(r.reason)}・${r.count} 人檢舉・${ago(r.ts)}</span></div>
    ${body}${where?`<p class="rp-p">${where}</p>`:""}
    ${ms?`<p class="rp-p rp-mute">${ms.ban?"這個帳號已停權":`禁言中，到 ${evWhen(ms.until)}`}<button data-a="unmute" data-v="${esc(who)}">解除</button></p>`:""}
    ${r.status==="open"?`<div class="rp-act"><button class="btn btn-soft btn-sm" data-a="rpDismiss" data-id="${r.id}">駁回</button><button class="btn btn-sm btn-danger" data-a="rpRemove" data-id="${r.id}">刪除內容</button></div>`:""}
    ${who&&!ms?`<div class="rp-act rp-act2"><span>處置發言的人：</span><button data-a="mute" data-v="${esc(who)}" data-h="24">禁言 24 小時</button><button data-a="mute" data-v="${esc(who)}" data-h="168">禁言 7 天</button><button class="ban" data-a="mute" data-v="${esc(who)}" data-h="ban">停權</button></div>`:""}
  </article>`;
}
function concertAdminHtml(){
  const now=Date.now(), list=getConcerts(), live=liveConcert(), up=list.filter(c=>!c.ended&&c.startTs>now), L=list.filter(c=>!c.ended&&c.startTs<=now&&c.endTs>now), past=list.filter(c=>c.ended||c.endTs<=now).slice(-10).reverse();
  const cur=xvSegCur("cc",L.length?"live":"up"), rows=cur==="up"?up:cur==="live"?L:past;
  const row=c=>{ const g=groupOf(c.gid), on=live&&live.id===c.id, done=c.ended||c.endTs<=now; return xvRow({...xvGAv(c.gid),title:`${esc(g.name)}・${esc(c.title)}`,sub:`${evWhen(c.startTs)} – ${fsWhen(c.endTs).split(" ")[1]}・${c.tour?"世巡自動排的":c.host?"藝人排的":"公司排的"}`,right:on?`<button class="xv-bt g" data-a="ccWd" data-id="${c.id}">排字</button>${xvChip("● 進行中","ok")}`:done?xvChip("已結束"):`<button class="xv-bt g" data-a="ccWd" data-id="${c.id}">排字</button><button class="xv-bt g" data-a="ccSz" data-id="${c.id}">${CC_VN[ccSize(c)][0]}</button><button class="xv-bt g" data-a="ccDel" data-id="${c.id}">刪除</button>`}); };
  return `<div class="xv cc2">${xvStats([[up.length,"接下來"],[L.length,"進行中"],[past.length,"最近結束"]])}
    <div style="margin-top:12px">${xvSeg("cc",[["up",`接下來 ${up.length}`],["live",`進行中 ${L.length}`],["done",`已結束 ${past.length}`]],cur)}</div>
    <div style="margin-top:12px">${rows.length?rows.map(row).join(""):xvEmpty(cur==="up"?"沒有排好的演唱會":cur==="live"?"現在沒有演唱會":"還沒有結束的演唱會")}</div>
    <p class="xv-note">演唱會由藝人在 FOC 開（可以約 10 分鐘後），世巡核准後也會自動排；場館大小照出道時間和熱度算，按場館名可以改；積分一個月算一場</p>
    ${xvSh("共用設定")}</div>`; }
/* 藝人端：只能動自己那一團 */
const lsArt=()=>(session()||{}).role==="artist";
const lsOkG=gid=>lsArt()?(MEMBERS[(session()||{}).member]||{}).group===gid&&grpCanEdit(gid):isAdminAcct();
/* 存檔：只改這一團，去雲端拿最新的再存，不會蓋掉別團 */
async function lsSave(gid,fn){ if(!lsOkG(gid)){ toast("只有負責的人可以改"); return false; } try{ const ok=await mkEdit(K.sticks,v=>{ const o={...(v||{})}, r=fn(o[gid]||null); if(r===false) return false; if(r) o[gid]=r; else delete o[gid]; return {v:o}; }); if(ok) kvImgSoon(K.sticks); return ok; }catch(e){ toast("沒存到，網路好一點再試一次"); return false; } }
/* 出道申請時放的手燈設計圖 */
const lsFromDb=gid=>{ const x=getDebut().filter(y=>y&&y.gid===gid&&y.status!=="gone"&&y.pr&&y.pr.stk).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]; return x?x.pr.stk:""; };
async function lsUseDb(gid){ const u=lsFromDb(gid); if(!u) return; toast("設計圖打開中…"); try{ const b=await (await fetch(u)).blob(), im=new Image(); await new Promise((r,j)=>{ im.onload=r; im.onerror=j; im.src=URL.createObjectURL(b); }); lsFrameOpen(im); }catch(e){ toast("設計圖打不開，按「上傳設計圖」再選一次"); } }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="lsUseDb"]'); if(!t) return; e.stopImmediatePropagation(); lsUseDb(t.dataset.v); },true);
function lsAdminHtml(){
  const gid=ui.lsGid&&groupOf(ui.lsGid)?ui.lsGid:GROUPS[0].id, g=groupOf(gid), has=!!getSticks()[gid], dr=ui.lsDraft, ds=dr&&dr.ds;
  const c=GRADS[g.g%GRADS.length], sw=[...new Set([...((ds&&ds.glows)||[]),ds&&ds.detGlow,c[0],c[1],"#F472B6","#60A5FA","#34D399","#FBBF24","#FFFFFF"].filter(Boolean))];
  return `<section class="card studio ls-admin" id="lsAdmin"><div class="foc-cfg-h"><h3>應援棒 3D 設計</h3><span class="badge">自動辨識</span></div>
    
    ${lsArt()?"":`<div class="chips wrap">${GROUPS.map(x=>`<button class="chip ${x.id===gid?"on":""}" data-a="lsGroup" data-v="${x.id}">${esc(x.name)}${getSticks()[x.id]?" ✓":""}</button>`).join("")}</div>`}
    <div class="ls-stage"><span class="ls-tag ${ds?"draft":""}">${ds?"預覽・還沒發布":has?"目前使用中":"預設款・還沒上傳設計圖"}</span><div class="ls-box" data-ls="${ds?"draft":gid}" data-o="ctl"></div></div>
    ${ds?`<div class="ls-det"><img src="${ds.cut}" alt="去背結果"><div><b>辨識結果</b><ul>
        <li>✓ 已自動去背${ds.turned?"・圖是橫的，已轉正":""}${ds.flipped?"・已上下翻正":""}</li>
        <li>造型：${ds.v2?`零件拆解立體（${["正面",ds.side&&"側面",ds.back&&"背面",ds.top&&"頂面"].filter(Boolean).join("＋")}${ds.depth?"＋AI 深度":""}）`:ds.side?`三視圖立體重建（照正面＋側面${ds.back?"＋背面":""}雕出來）`:ds.mode==="lathe"?"旋轉立體（左右對稱的燈頭）":"立體造型（愛心、星星這類）"}</li>
        <li>燈頭：上方 ${Math.round(ds.split*100)}%</li>${ds.expN?`<li>爆炸圖：${ds.expN} 個零件</li>`:""}${ds.modes?`<li>發光模式：${ds.modes.join("・")}</li>`:""}${ds.dims?`<li>尺寸：全長 ${ds.dims.L} cm${ds.dims.D?`・燈頭 ⌀${ds.dims.D} cm`:""}</li>`:""}
        <li>燈光色：${ds.detGlow?`<i style="background:${ds.detGlow}"></i> 從燈頭抓到的顏色`:"燈頭偏白，先用團色"}</li></ul></div></div>
      <div class="ls-views"><span><img src="${ds.cut}" alt=""><small>正面</small></span>${ds.side?`<span><img src="${ds.side}" alt=""><small>側面</small></span>`:`<label class="ls-vadd">＋ 側面圖<input type="file" id="lsSide" accept="image/*"></label>`}${ds.side?(ds.back?`<span><img src="${ds.back}" alt=""><small>背面</small></span>`:`<label class="ls-vadd">＋ 背面圖<input type="file" id="lsBack" accept="image/*"></label>`):""}</div>
      ${ds.side?"":`<div class="ls-row"><span>造型</span><div class="ls-seg"><button class="${ds.mode==="lathe"?"on":""}" data-a="lsMode" data-v="lathe">旋轉立體</button><button class="${ds.mode==="plate"?"on":""}" data-a="lsMode" data-v="plate">立體造型</button></div></div>`}
      <div class="ls-row"><span>燈頭範圍</span><input type="range" id="lsSplit" min="10" max="85" value="${Math.round(ds.split*100)}"><output id="lsSplitV">${Math.round(ds.split*100)}%</output></div>
      <div class="ls-row"><span>燈光顏色</span><div class="ls-sw">${sw.map(h=>`<button class="${(ds.glow||"").toLowerCase()===h.toLowerCase()?"on":""}" style="background:${h}" data-a="lsGlow" data-v="${h}" aria-label="燈光色 ${h}"></button>`).join("")}</div></div>
      ${ds.v2?`<div class="ls-row ls-parts"><span>零件</span><div class="chips wrap" id="lsParts">${lsPartsUI(ds)}</div></div>`:`<div class="ls-row"><span>去背強度</span><input type="range" id="lsThr" min="12" max="90" value="${dr.thr}"><output id="lsThrV">${dr.thr}</output></div>`}
      <div class="ls-btns"><button class="btn btn-soft" data-a="lsCancel">取消</button><button class="btn btn-main" data-a="lsPublish">發布到 ${esc(g.name)}</button></div>
      `
    :`${lsFromDb(gid)&&!has?`<div class="ls-db"><img src="${esc(lsFromDb(gid))}" alt="出道申請的設計圖"><button class="btn btn-main" data-a="lsUseDb" data-v="${gid}">用出道申請的設計圖</button></div>`:""}<div class="ls-btns"><label class="btn ${lsFromDb(gid)&&!has?"btn-soft":"btn-main"} ls-file">上傳設計圖<input type="file" id="lsSheet" accept="image/*"></label>${has?`<label class="btn btn-soft ls-file">${getSticks()[gid].photo?"換商品照":"上傳商品照"}<input type="file" id="lsPhoto" accept="image/*"></label><button class="btn btn-soft" data-a="lsRemove">恢復預設款</button>`:""}</div>${has&&getSticks()[gid].photo?`<img class="ls-photo" src="${getSticks()[gid].photo}" alt="商品照">`:""}
      <div class="ls-samp">沒有圖？用範例試試：<button data-a="lsSample" data-v="round">圓球款</button><button data-a="lsSample" data-v="heart">愛心款</button><button data-a="lsSample" data-v="star">星星款</button></div>
      <p class="ls-tip">設計圖全部畫在同一張圖上：</p>${stkHint()}`}
  </section>`;
}
function lsLoad(src,thr=40){   // 設計圖 → 辨識 → 草稿
  const ds=LS3D.analyze(src,{thr}); if(!ds){ toast("找不到應援棒，換一張背景單純的圖試試"); return false; }
  const g=groupOf(ui.lsGid||GROUPS[0].id); ds.detGlow=ds.glow; if(!ds.glow) ds.glow=GRADS[g.g%GRADS.length][0];
  ui.lsDraft={src,thr,ds}; return true;
}
/* 兩段式切換：先讓底下的白色膠囊滑過去，內容再從那一側滑進來（不再硬切） */
function segSwitch(btn,apply,dir){ const seg=btn.closest(".seg2"); if(!seg||btn.classList.contains("on")) return; const i=[...seg.querySelectorAll("button")].indexOf(btn);
  seg.style.setProperty("--i",i); seg.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===btn));
  const pane=document.querySelector(".seg2-pane"); if(pane){ pane.classList.remove("in-l","in-r"); pane.classList.add(dir>0?"out-l":"out-r"); }
  setTimeout(()=>{ apply(); ui.segAnim=dir>0?"in-r":"in-l"; lsRerender(); ui.segAnim=""; },180); }
function lsRerender(){ const y=window.scrollY; render(); window.scrollTo(0,y); }
function viewAdmin(tab){
  if(isUni()){
    if(tab==="home"||!tab) return viewUniTodo();
    if(tab==="people"||tab==="artist") return viewUniArtist();
    if(tab==="ops"||tab==="shopadm") return viewUniOps();
    if(/^ops_/.test(tab||"")) return viewOpsCat(tab.slice(4));
    if(tab==="tiestat") return uniHead("藝人 TIE 訊息統計")+viewTieStat();
    if(tab==="try"){ tryFetch(true); return uniHead("試玩訊息")+viewTryInbox(); }
    if(tab==="accounts") return uniHead("帳號")+viewAccounts();
    if(tab==="sndel") return uniHead("SNS 刪除紀錄")+viewSnDelAdm();
    if(tab==="snsub") return uniHead("SNS 投稿紀錄")+viewSnSubAdm();
    if(tab==="lvdown") return uniHead("等級下降")+viewLvd();
    if(tab==="spend") return uniHead("消費紀錄")+viewSpend();
    if(tab==="rwpc") return uniHead("小卡抽卡紀錄")+viewRwPc();
    if(tab==="rwgive") return uniHead("自訂發券")+viewRwGive();
    if(tab==="pcup") return uniHead("各藝人放的小卡")+viewPcUp();
    if(tab==="ptadd"||tab==="revenue") return uniHead("加積分")+viewPtAdd()+`<main class="page pt-share-w"><button class="uni-row" data-a="ptShare"><span>藝人分得比例</span><small>${revShare()}%</small>${UI_S.chev}</button></main>`;
    if(tab==="banned") return uniHead("禁用字詞")+viewBanned();
    if(tab==="npcph") return uniHead("虛擬歌手照片")+viewNpcPh();
    if(tab==="debut") return uniHead("出道申請")+debutAdmHtml();
    if(tab==="cbreq") return uniHead("回歸申請")+cbrAdmHtml();
    if(tab==="roster"){ const h=viewRoster(), r0=route(), a=h.indexOf('<section class="card studio" id="rsNew">'), b=h.indexOf('<div class="section-h">目前的團與藝人'), cards=h.slice(b).split('<section class="card rs-g">').slice(1).map(x=>'<section class="card rs-g">'+x.replace(/<\/main>\s*$/,""));
      if(r0.p==="new") return uniHead("新增藝人")+`<main class="page roster">${h.slice(a,b)}</main>`;
      const gi=GROUPS.findIndex(g=>g.id===r0.id); if(gi>=0&&cards[gi]) return uniHead(esc(GROUPS[gi].name))+`<main class="page roster">${cards[gi]}${hrHtml(GROUPS[gi])}</main>`;
      const fd=S.get(K.fandom,{});
      return uniHead("藝人與團",`<button class="icon-btn" data-a="uniGo" data-v="#/admin?tab=roster&p=new" aria-label="新增">＋</button>`)+`<main class="page">${GROUPS.length?"":NOG_HTML()}<section class="card"${GROUPS.length?"":" hidden"}>${GROUPS.map(g=>{ const n=grpMembers(g.id).length; return `<button class="list-btn rs-row" data-a="uniGo" data-v="#/admin?tab=roster&id=${g.id}"><span class="rs-th g-ico" style="background:${grad(g.g)}">${gIcoIn(g)}</span>${esc(g.name)}<span class="r">${g.co?esc(g.co)+"・":""}${g.solo?"SOLOIST":n+" 位"}${fd[g.id]?"・"+esc(fd[g.id]):""}</span></button>`; }).join("")}</section></main>`; }
    if(tab==="cloud") return uniHead("雲端用量")+viewCloud();
    if(tab==="albums") return uniHead("專輯與店家")+`<main class="page">${GROUPS.length?adminAlbumHtml():NOG_HTML()}</main>`;
    if(tab==="translate") return uniHead("翻譯服務")+viewTranslate();
    if(tab==="announce"){ const list=getAnns(), gl=getGNotices();
      return `<header class="top uni-top"><div class="top-row"><span class="sh-sp"></span><div class="top-title">內容</div><button class="icon-btn" data-a="uniAnn" aria-label="發公告">＋</button></div></header><main class="page">${uniContentSeg(2)}
        <div class="section-h">全部粉絲<span class="muted">${list.length} 則</span></div>${list.length?`<section class="card">${list.map(a=>`<div class="uni-an"><p>${esc(a.text)}<small>${ago(a.ts)}</small></p><button class="btn btn-soft btn-sm" data-a="annDel" data-id="${a.id}">撤下</button></div>`).join("")}</section>`:`<p class="me-none">沒有公告</p>`}
        <div class="section-h">團體公告<span class="muted">${gl.length} 則</span></div>${gl.length?`<section class="card">${gl.map(n=>`<div class="uni-an"><p><b>${esc((groupOf(n.group)||{name:""}).name)}</b>${esc(n.title)}<small>${ago(n.ts)}</small></p><button class="btn btn-soft btn-sm" data-a="gnDel" data-v="${n.id}">撤下</button></div>`).join("")}</section>`:`<p class="me-none">沒有團體公告</p>`}
        ${(()=>{ const PH=S.get(PIN_HIDE,{})||{}, cp=coPinList().filter(x=>!PH[x.id]).sort((a,b)=>b.ts-a.ts); return `<div class="section-h">公司官方公告（置頂中）<span class="muted">${cp.length} 則</span></div>${cp.length?`<section class="card">${cp.map(a=>`<div class="uni-an"><p>${esc(a.text)}<small>${ago(a.ts)}・7 天後自動下架</small></p><button class="btn btn-soft btn-sm" data-a="pinDel" data-id="${esc(a.id)}">撤下</button></div>`).join("")}</section>`:`<p class="me-none">沒有置頂中的公司公告</p>`}`; })()}
      </main>`; }
  }
  if(tab==="foc"){
    const sc=getSched(), st=ui.focStage!=null?ui.focStage:sc.stage;
    const seg=ui.focSeg||"", lsOn=!!liveConcert();
    /* 沒選子頁：模塊（跟藝人端 FOC 一樣分區） */
    if(!seg) return viewAdmAct();   /* 1/1 重排：15d-admin-act.js */
    const SEGN={sched:"賽程",music:"打歌舞台",vod:"影音",fs:"簽售",concert:"演唱會",tour:"世巡",truck:"餐車",show:"綜藝",biz:"代言・雜誌",sv:"選秀",card:"卡圈",b2:"SLAP 2",news:"新聞",cafe:"生日咖啡廳"};
    const SEG=[["sched","賽程"],["music","打歌舞台"],["fs","簽售"],["concert","演唱會"],["tour","世巡"],["truck","餐車"],["show","綜藝"],["biz","代言"],["sv","選秀"],["card","卡圈"],["news","新聞"]];
    let body=""; try{ body={sched:seg!=="sched"?"":`      <section class="card studio"><div class="foc-cfg-h"><h3>本週階段</h3><span class="badge">即時同步中</span></div>
        <label class="field"><input id="focStage" value="${esc(st)}"></label>
        <div class="chips wrap">${STAGE_PRESETS.map(p=>`<button class="chip ${st===p?"on":""}" data-a="focPreset" data-v="${p}">${p}</button>`).join("")}</div>
        <button class="btn btn-main btn-block" data-a="focSave">儲存並同步到藝人端與粉絲端</button>
        ${sc.updatedAt?`<p class="reach">上次更新：${ago(sc.updatedAt)}</p>`:""}
        <p class="reach" style="margin:8px 0 0">每週都是打歌週；每首新歌發的那一週是它自己的宣傳週（不排名）。這裡改成宣傳週＝本週全部暫停排名，下週回到打歌週。</p>
        <div class="mu5-st" style="margin-top:18px">打歌中的歌</div><ul class="mu5-ul" style="margin:4px 0 10px"><li>MV 公開那天加入打歌。</li><li>發歌那一週是宣傳週，下一週起打 4 個打歌週；打完，或同一組有新歌回歸時下檔。</li><li>同一個節目參賽不到 3 首，會自動補虛擬對手。</li></ul>
        ${(()=>{ const L=getMShow().songs.filter(x=>groupOf(x.gid)); return L.length?`<div class="sch-songs">${L.map(x=>{ const ph=songPhase(x), r=songRel(x); return `<div class="sch-s"><b>${esc(songName(x))}</b><small>${ph==="act"?`打歌第 ${songWeekNo(x)} 週`:ph==="pre"?"還沒公開":"已結束"}${r?`・${new Date(r).getMonth()+1}/${new Date(r).getDate()} 公開`:""}</small></div>`; }).join("")}</div>`:`<p class="reach">目前沒有打歌中的歌。MV 一公開就會自動加進來。</p>`; })()}</section>${cbAdminHtml()}
`,
      music:seg!=="music"?"":!GROUPS.length?NOG_HTML():(isUni()?"":adminAlbumHtml()+adminVodHtml())+adminMusicHtml(), vod:seg!=="vod"?"":!GROUPS.length?NOG_HTML():adminVodHtml(), fs:seg!=="fs"?"":!GROUPS.length?NOG_HTML():adminFsHtml(), news:seg!=="news"?"":newsAdminHtml(), truck:seg!=="truck"?"":truckAdminHtml(), tour:seg!=="tour"?"":!GROUPS.length?NOG_HTML():tourAdminHtml(), concert:seg!=="concert"?"":!GROUPS.length?NOG_HTML():concertAdminHtml()+concertMusicHtml()+lsAdminHtml(), sv:seg!=="sv"?"":svAdminHtml(), card:seg!=="card"?"":mkAdminHtml(), b2:seg!=="b2"?"":b2AdmHtml()}[seg]||(seg==="show"?vsAdminHtml():seg==="biz"?bzAdminHtml():seg==="cafe"?viewCafe(undefined,1).replace(/^<main[^>]*>|<\/main>$/g,""):""); }catch(er){ body=`<section class="card"><b>這一頁出錯了</b><p class="muted" style="word-break:break-all">${esc(String(er&&er.message||er))}</p></section>`; try{ console.error(er); }catch(x){} }   /* 12/10 一個模塊壞掉不會整頁打不開，也看得到錯在哪 */
    return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="focSegBack" aria-label="返回">${I.back}</button><div class="top-title">${SEGN[seg]||"FOC"}</div><span class="sh-sp"></span></div></header><main class="page foc-sub">
      ${body}
    </main>`;
  }
  if(tab==="reports"){
    const all=getReports(), open=all.filter(r=>r.status==="open"), done=all.filter(r=>r.status!=="open");
    return adminHead("REPORT")+`<main class="page">
      ${isUni()?uniContentSeg(0):""}
      <div class="section-h">待處理<span class="muted">${open.length} 件</span></div>
      ${open.length?open.map(reportCard).join(""):emptyBox(I.check,"都處理完了","貼文留言、直播留言、TIE 訊息被檢舉後會出現在這裡")}
      ${Object.keys(getMutes()).length?`<div class="section-h">禁言與停權中</div><section class="card n-card">${Object.entries(getMutes()).filter(([k])=>muteState(k)).map(([k,v])=>`<div class="n-item"><span class="fan-av sm">${mascot(k)}</span><div class="n-body"><b>${k==="fan:me"?"舊的禁言紀錄（已經沒有作用）":esc(k.replace("fan:",""))}</b><div class="m">${v.ban?"停權":"禁言到 "+evWhen(v.until)}</div></div><button class="btn btn-soft btn-sm" data-a="unmute" data-v="${esc(k)}">解除</button></div>`).join("")}</section>`:""}
      ${done.length?`<div class="section-h">已處理</div>`+done.slice(0,10).map(reportCard).join(""):""}</main>`;
  }
  if(tab==="posts"){
    const gf=ui.adminGroup||"all", q=srchQ("admpost");
    const posts=getPosts().filter(p=>(gf==="all"||p.group===gf)&&postHit(q,p));
    return adminHead("POST","admpost","搜尋貼文內容或藝人名稱...")+`<main class="page">${isUni()?uniContentSeg(1):""}${srchLabel("admpost")}
      ${GROUPS.length?`<div class="chips"><button class="chip ${gf==="all"?"on":""}" data-a="ag" data-v="all">全部</button>${GROUPS.map(g=>`<button class="chip ${gf===g.id?"on":""}" data-a="ag" data-v="${g.id}">${g.name}</button>`).join("")}</div>`:""}
      ${posts.length?(gf==="all"&&!q?`<div class="ap-fold">${(()=>{ const G={}; posts.forEach(p=>(G[p.member]=G[p.member]||[]).push(p)); return Object.entries(G).sort((x,y)=>Math.max(...y[1].map(p=>p.ts))-Math.max(...x[1].map(p=>p.ts))).map(([mid,L])=>{ const m=MEMBERS[mid]||{name:"已刪除的藝人",g:0}, hid=L.filter(p=>p.hidden).length, op=(ui.apOpen||{})[mid];
          return `<section class="card ap-g ${op?"open":""}"><button class="ap-gh" data-a="apFold" data-v="${esc(mid)}" aria-expanded="${!!op}"><span class="av" style="background:${grad(m.g)}">${mAvIn(mid)}</span><span class="ap-gt"><b>${esc(m.name)}</b><small>${fmt(L.length)} 篇・最新 ${ago(Math.max(...L.map(p=>p.ts)))}${hid?`・${hid} 篇已隱藏`:""}</small></span><i class="ap-gc">${I.back}</i></button>
            ${op?`<div class="n-card ap-gb">${L.slice(0,(ui.apMore||{})[mid]?1e9:10).map(p=>APITEM(p)).join("")}${L.length>10?`<button class="cal-more" data-a="apMore" data-v="${esc(mid)}">${(ui.apMore||{})[mid]?"收起來":`顯示全部（${L.length}）`}</button>`:""}</div>`:""}</section>`; }).join(""); })()}</div>`
        :`<section class="card n-card apl">${posts.slice(0,calMore("admpost")).map(p=>APITEM(p)).join("")}${calMoreBtn("admpost",posts.length)}</section>`):q?srchEmpty("貼文"):emptyBox(I.edit,"沒有貼文",gf!=="all"?"這個團體還沒有貼文":"還沒有貼文")}
    </main>`;
  }
  return viewUniTodo();   // 11/11：舊版管理選單（ME、營收、示範工具…）刪掉了，管理員都走新版
}

/* datetime-local 用的本地時間字串（YYYY-MM-DDTHH:MM） */
function dtLocal(ts){ const d=new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }

/* 世巡提醒（管理員的手機每分鐘看一次）：
   ・下一站開唱前 24 小時還沒留話 → 推播提醒那團的藝人去留一句話
   ・開唱前 10 分鐘還是沒留 → 自動放一句預設的話，照樣通知有買票的粉絲 */
const TR_DEF=[c=>`${c}的大家，今天見！`,c=>`${c}，我們來了 💜`,c=>`今晚在${c}，一起玩吧！`,c=>`${c}，好想你們！等等見`];
function tourTick(){ try{ if(!isAdminAcct()||(HB_ON&&HB.ver[K.wtours]==null)) return; const all=S.get(K.wtours,[])||[], n=Date.now(); let ch=false;
  all.forEach(t=>{ if(t.status!=="approved") return; const g=groupOf(t.gid); if(!g) return;
    tourStops(t).forEach(st=>{ const s=stopState(st); if(s!=="soon"||st.msg) return; const left=st.startTs-n;
      if(left<=24*36e5&&left>10*60e3&&!st.rem){ st.rem=n; ch=true; const ems=Object.keys(ACCOUNTS).filter(e=>{ const a=ACCOUNTS[e]; return a&&a.member&&MEMBERS[a.member]&&MEMBERS[a.member].group===t.gid; });
        ems.forEach(e=>feedPush({kind:"system",text:`${t.title}・${st.city}站快開唱了，去世巡留一句話給粉絲吧`},"u:"+e)); }
      if(left<=10*60e3){ const h=[...st.id].reduce((a,c)=>a+c.charCodeAt(0),0); st.msg=TR_DEF[h%TR_DEF.length](st.city); st.msgAuto=1; st.msgTs=n; ch=true;
        feedPush({kind:"tour",group:t.gid,text:`${st.city}站・${st.msg}`,tourId:t.id,direct:true},"tix:"+st.id); } }); });
  if(ch) S.set(K.wtours,all); }catch(e){} }
setInterval(tourTick,60e3); setTimeout(tourTick,11e3);
