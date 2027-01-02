/* 12/18 她：PHOTOCARD COLLECTION（藝人平常做的卡）＋小卡管理頁重做
   ・每個月一期：Vol.1＝2026 年 12 月號、Vol.2＝1 月號…；月底關，關了就抽不到（卡冊裡標 ARCHIVE）
   ・共用 daisuki_coll = {gid:[{id,mid,vol,ty,rar,ts}]}；卡面 ph|cl_<gid>|<id>|f/b；卡的編號 it|cl_<gid>|v<vol>|<id>
   ・照片類型 ty：selfie／behind／daily／concept；稀有度 rar：n 一般／sp SPECIAL／hd HIDDEN
   ・每位成員每期：一般＋SPECIAL 最多 3 張、HIDDEN 最多 1 張
   ・傳了正面的卡不能拿掉（可能已經有人抽到，拿掉了大家的卡冊會壞） */
const COLL="daisuki_coll", CL_TY={selfie:"SELFIE",behind:"BEHIND",daily:"DAILY",concept:"CONCEPT"}, CL_RAR={n:"一般",sp:"SPECIAL",hd:"HIDDEN"}, CL_MAX={n:3,hd:1};
const clVolOf=t=>{ const d=new Date(t); return (d.getFullYear()-2026)*12+d.getMonth()-10; };   /* 2026/12 → 1 */
const clVolNow=()=>clVolOf(Date.now());
const clVolMonth=n=>{ const m=(10+n)%12; return m+1; };   /* Vol 幾 → 幾月號 */
const clVolEnd=n=>+new Date(2026,10+n+1,1);   /* 那個月結束（下個月 1 號 0 點） */
/* 1/1 她：卡包要放的小卡應該現在就讓藝人放 → 下個月那期提早一個月開放藝人放（卡包從 Vol.3 開始賣），粉絲那邊要等到那個月才會出現 */
const clNext=()=>{ const n=clVolNow()+1; return n>=3?n:0; };
const clList=gid=>{ const L=(S.get(COLL,{})||{})[gid]; return Array.isArray(L)?L:[]; };
function clAlb(gid){ const g=groupOf(gid); if(!g) return null; const L=clList(gid), now=clVolNow(), vs=[...new Set([now,...L.map(x=>x.vol)])].sort((a,b)=>b-a);
  return {id:"cl_"+gid,gid,title:"PHOTOCARD COLLECTION",ord:"COLLECTION",sys:1,ts:0,vers:[],ex:vs.map(n=>({id:"v"+n,rule:"cl",vol:n,name:`${n<now?"ARCHIVE・":""}Vol.${n}・${clVolMonth(n)} 月號`,w:5.5,h:8.5,
    pool:L.filter(x=>x.vol===n).map(x=>({id:x.id,mid:x.mid,ty:x.ty,rar:x.rar,sp:x.rar==="sp"||x.rar==="hd"?1:0,hd:x.rar==="hd"?1:0}))}))}; }
function clEdit(gid,fn){ return mkEdit(COLL,v=>{ const o={...(v||{})}, L=(Array.isArray(o[gid])?o[gid]:[]).map(x=>({...x})); if(fn(L)===false) return false; o[gid]=L; return {v:o,out:1}; }); }
/* 這位成員這期還能放幾張 */
const clLeft=(gid,mid,vol)=>{ const L=clList(gid).filter(x=>x.mid===mid&&x.vol===vol); return {n:CL_MAX.n-L.filter(x=>x.rar!=="hd").length,hd:CL_MAX.hd-L.filter(x=>x.rar==="hd").length}; };

/* ---------- 小卡管理頁（藝人：專輯・小卡） ---------- */
const CM_TABS=[["cl","COLLECTION"],["ch","CHAPTER"],["ss","SEASON"],["lk","LUCKY"],["sk","手燈卡"],["mc","公放卡"],["al","專輯"]];
function cmTile(aid,iid,p,sub){ const f=PCI[`ph|${aid}|${p.id}|f`]||(p.base?PCI[`ph|${aid}|${p.base}|f`]:""), own=!!PCI[`ph|${aid}|${p.id}|f`], tg=[];
  if(motOf(aid,p.id)) tg.push("動態"); if(sigOf(aid,p.id)) tg.push("簽名"); if(p.xmas) tg.push("聖誕"); if(p.rar==="sp") tg.push("SPECIAL"); if(p.rar==="hd") tg.push("HIDDEN");
  return `<button class="km-t${own?"":" empty"}" data-id="${aid}|${p.id}" data-a="cmEd" data-k="${aid}|${iid}|${p.id}" aria-label="${esc((MEMBERS[p.mid]||{}).name||"")} ${esc(sub||"")}">${f?`<img src="${f}" alt="" loading="lazy">`:`<span class="km-ph">＋<small>放照片</small></span>`}
    ${tg.length?`<span class="km-tg">${tg.map(x=>`<em>${x}</em>`).join("")}</span>`:""}${sub?`<i class="km-sub">${esc(sub)}</i>`:""}<b class="km-nm">${esc(p.mid&&MEMBERS[p.mid]?artName(p.mid,"feed"):"")}</b></button>`; }
function artAlbumsSheet(){ if(!layer.querySelector(".art-alb")&&sbRe()) return; ui.itPv=null; const s=session()||{}, gid=MEMBERS[s.member]?artGid(s.member):null; if(!gid) return; ui.albG=gid;
  const tab=CM_TABS.some(t=>t[0]===ui.cmTab)?ui.cmTab:"cl", ms=[...new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m]))], fm=ms.includes(ui.cmM)?ui.cmM:"", me=ms.includes(s.member)?s.member:ms[0]||"", who=fm||me, okM=p=>!fm||p.mid===fm;
  const sc=layer.querySelector(".art-alb .tiei-body"), y=sc?sc.scrollTop:0, same=!!layer.querySelector(`.art-alb[data-tab="${tab}"]`);
  let body="";
  if(tab==="cl"){ const a=clAlb(gid), n0=clVolNow(), nx=clNext(), n=nx&&ui.cmVol===nx?nx:n0, it=a.ex.find(e=>e.vol===n)||{id:"v"+n,vol:n,pool:[]}, lf=clLeft(gid,who,n), d=new Date(clVolEnd(n)-1);
    body=`${nx?`<div class="km-vs">${[[n0,`${clVolMonth(n0)} 月號`],[nx,`${clVolMonth(nx)} 月號`]].map(([v,t])=>`<button class="${v===n?"on":""}" data-a="cmVol" data-v="${v}">${t}<small>${v===nx?"下個月的卡包，先放":"現在"}</small></button>`).join("")}</div>`:""}<div class="km-q"><div><b>Vol.${n}・${clVolMonth(n)} 月號</b><small>${n>n0?`${clVolMonth(n)}/1 晚上 8 點開賣，粉絲現在看不到`:`平常做的卡・到 ${d.getMonth()+1}/${d.getDate()}`}</small></div><div class="km-left"><small>${esc(artName(who,"feed"))} 這期還能放</small><b>${Math.max(0,lf.n)}<i>張</i>＋HIDDEN ${Math.max(0,lf.hd)}</b></div></div>
      <div class="km-g">${it.pool.filter(okM).map(p=>cmTile(a.id,it.id,p,CL_TY[p.ty]||"")).join("")}${lf.n+lf.hd>0?`<button class="km-t km-add" data-a="clAdd" data-n="${n}" data-g="${gid}" data-v="${who}"><span class="km-ph">＋<small>新增一張</small></span><b class="km-nm">${esc(artName(who,"feed"))}</b></button>`:""}</div>
      ${a.ex.some(e=>e.vol<n0&&e.pool.length)?`<div class="km-h">ARCHIVE<small>關掉的期數，抽不到了，粉絲手上的卡照常保留</small></div>${a.ex.filter(e=>e.vol<n0&&e.pool.length).map(e=>`<div class="km-vh">Vol.${e.vol}・${clVolMonth(e.vol)} 月號</div><div class="km-g">${e.pool.filter(okM).map(p=>cmTile(a.id,e.id,p,CL_TY[p.ty]||"")).join("")}</div>`).join("")}`:""}`; }
  else if(tab==="ch"){ const cur=chNow(gid), a=chAlb(gid), it=cur&&a.ex.find(e=>e.ch===cur.id), lf=cur?chLeft(gid,who,cur.id):null, past=a.ex.filter(e=>!e.open&&e.pool.length);
    body=(cur?`<div class="km-q"><div><b>CHAPTER ${it.no}・《${esc(cur.title||"")}》</b><small>這次回歸的卡・打歌結束就關</small></div><div class="km-left"><small>${esc(artName(who,"feed"))} 這章還能放</small><b>${Math.max(0,lf.n)}<i>張</i>＋HIDDEN ${Math.max(0,lf.hd)}</b></div></div>
      <div class="km-g">${it.pool.filter(okM).map(p=>cmTile(a.id,it.id,p,CL_TY[p.ty]||"")).join("")}${lf.n+lf.hd>0?`<button class="km-t km-add" data-a="chAdd" data-g="${gid}" data-v="${who}"><span class="km-ph">＋<small>新增一張</small></span><b class="km-nm">${esc(artName(who,"feed"))}</b></button>`:""}</div>`
      :`<div class="km-q"><div><b>現在沒有回歸</b><small>發新歌時會自動開一章</small></div></div>`)
      +(past.length?`<div class="km-h">ARCHIVE<small>打完的回歸，抽不到了，粉絲手上的卡照常保留</small></div>${past.map(e=>`<div class="km-vh">${esc(e.name.replace("ARCHIVE・",""))}</div><div class="km-g">${e.pool.filter(okM).map(p=>cmTile(a.id,e.id,p,CL_TY[p.ty]||"")).join("")}</div>`).join("")}`:""); }
  else if(tab==="ss"){ const k=ssNow(), left=ssLeft(gid,who), add=left>0?`<button class="km-t km-add" data-a="${k==="2026wi"?"xmcAdd":"ssAdd"}" data-g="${gid}" data-v="${who}"><span class="km-ph">＋<small>新增一張</small></span><b class="km-nm">${esc(artName(who,"feed"))}</b></button>`:"", d=new Date(ssEnd(k)-1), sa=ssAlb(gid);
    const head=`<div class="km-q"><div><b>${ssName(k)}</b><small>季節限定・到 ${d.getMonth()+1}/${d.getDate()}</small></div><div class="km-left"><small>${esc(artName(who,"feed"))} 這季還能放</small><b>${Math.max(0,left)}<i>張</i></b></div></div>`;
    let cur="";
    if(k==="2026wi"){ const xa=xmAlb(gid); cur=`<div class="km-g">${xa.ex[0].pool.filter(okM).map(p=>cmTile(xa.id,"xm26",p,"")).join("")}${add}</div>`; }
    else { const it=sa.ex.find(e=>e.ss===k); cur=`<div class="km-g">${(it?it.pool:[]).filter(okM).map(p=>cmTile(sa.id,it.id,p,"")).join("")}${add}</div>`; }
    const past=sa.ex.filter(e=>e.ss!==k&&e.pool.length), xa2=k!=="2026wi"?xmAlb(gid):null;
    body=head+cur+(past.length||xa2&&xa2.ex[0].pool.some(p=>PCI[`ph|${xa2.id}|${p.id}|f`])?`<div class="km-h">ARCHIVE<small>過去的季節，抽不到了，粉絲手上的卡照常保留</small></div>${xa2?`<div class="km-vh">2026 WINTER SEASON</div><div class="km-g">${xa2.ex[0].pool.filter(okM).map(p=>cmTile(xa2.id,"xm26",p,"")).join("")}</div>`:""}${past.map(e=>`<div class="km-vh">${ssName(e.ss)}</div><div class="km-g">${e.pool.filter(okM).map(p=>cmTile(sa.id,e.id,p,"")).join("")}</div>`).join("")}`:""); }
  else if(tab==="lk"){ const la=lkAlb(gid), mm=ms.filter(m=>!fm||m===fm);
    body=`<div class="km-q"><div><b>BIRTHDAY LUCKY CARD</b><small>生日當天到店的粉絲拿得到</small></div></div>
      <div class="km-g">${mm.map(m=>{ const y=lkYear(m), it=la.ex.find(e=>e.yr===y), p=it&&it.pool.find(q=>q.mid===m); return p?cmTile(la.id,it.id,p,String(y)):""; }).join("")}</div>`; }
  else if(tab==="sk"){ const sa=skAlb(gid);
    body=`<div class="km-q"><div><b>LIGHT STICK CARD</b><small>${ms.length>1?"附在應援棒的盒子裡，隨機一位成員":"附在應援棒的盒子裡"}</small></div></div>
      <div class="km-g">${sa.ex[0].pool.filter(okM).map(p=>cmTile(sa.id,"sk1",p,"")).join("")}</div>`; }
  else if(tab==="mc"){ const mc=mcAlb(gid), sh=SHOWS.some(x=>x.id===ui.mcSh)?ui.mcSh:SHOWS[0].id, e=mc&&mc.ex.find(q=>q.show===sh);
    body=`<div class="km-q"><div><b>公放卡 <span class="mc-must ${mcDone(gid)?"ok":""}">${mcDone(gid)?"✓ 已放好":"必放"}</span></b><small>每個節目一款・每人都要放</small></div></div>
      <div class="chips wrap mc-shs">${SHOWS.map(x=>`<button class="chip ${x.id===sh?"on":""}" data-a="cmSh" data-v="${x.id}">${esc(x.name)}${mcDone(gid,x.id)?" ✓":""}</button>`).join("")}</div>
      <div class="km-g">${(e?e.pool:[]).filter(okM).map(p=>cmTile(mc.id,e.id,p,"")).join("")}</div>
      <details class="km-rule"><summary>公放卡怎麼發</summary><ul><li>新歌 MV 公開那一週是宣傳週（不排名），下一週起連續 4 個打歌週。</li><li>只在出道／回歸後的第一個打歌週發：每個節目最先投票的 3 位粉絲各拿 1 張，同一位粉絲同一個節目只拿 1 張。</li><li>還沒傳的節目，粉絲會先拿到你們之前傳的那款；背面沒放就用預設卡背。</li></ul></details>
      ${isAdminAcct()?`<button class="btn btn-soft btn-block" data-a="mcGrantOpen" style="margin-top:12px">補發公放卡給之前投票的粉絲</button>`:""}`; }
  else { const L=getAlbums().filter(a=>a.gid===gid);
    body=`<div class="km-q"><div><b>專輯</b><small>有出實體專輯才需要</small></div></div>
      <section class="card studio">${L.map(a=>`<div class="leak-row"><span>《${esc(a.title)}》<small>${esc(a.ord)}・${a.vers.length} 個版本</small></span><span style="display:flex;gap:6px"><button class="btn btn-soft btn-sm" data-a="albDel" data-v="${a.id}">刪除</button><button class="btn btn-main btn-sm" data-a="aeOpen" data-v="${a.id}">編輯</button></span></div>`).join("")||`<p class="me-none">還沒有專輯</p>`}
      <button class="btn btn-soft btn-block" data-a="aeNew" style="margin-top:8px">＋ 新增專輯</button></section>`; }
  const html=`<div class="tiei art-alb" data-tab="${tab}"><header class="tiei-top"><button class="icon-btn" data-a="cmBack" aria-label="返回我的 SHOP">${I.back}</button><b>我的小卡</b><button class="icon-btn km-i" data-a="cmHelp" data-v="${tab}" aria-label="這一頁是什麼">i</button></header>
    <div class="km-tabs" role="tablist">${CM_TABS.map(([k,n])=>`<button role="tab" class="${k===tab?"on":""}" aria-selected="${k===tab}" data-a="cmTab" data-v="${k}">${n}</button>`).join("")}</div>
    ${tab!=="al"&&ms.length>1?`<div class="km-ms" data-noswipe="1"><button class="${fm?"":"on"}" data-a="cmM" data-v="">全部</button>${ms.map(m=>`<button class="${fm===m?"on":""}" data-a="cmM" data-v="${m}">${esc(artName(m,"feed"))}</button>`).join("")}</div>`:""}
    <div class="tiei-body">${body}</div></div>`;
  /* 12/18 她：切換分頁整頁會重畫 → 頁面已經開著就只改有變的地方（圖片、分頁列的捲動位置都留著）；換分頁才捲回最上面 */
  const old=layer.querySelector(".art-alb"); if(old&&typeof morphNode==="function"){ const tmp=document.createElement("div"); tmp.innerHTML=html; morphNode(old,tmp.firstElementChild); const n2=layer.querySelector(".art-alb .tiei-body"); if(n2&&!same) n2.scrollTop=0; }
  else { setLayer(html); if(same&&y){ const n2=layer.querySelector(".art-alb .tiei-body"); if(n2) n2.scrollTop=y; } }
  if(ui.cmEd) cmEdOpen(ui.cmEd); }

/* ---------- 單張設定（從下面滑上來） ---------- */
function cmEdOpen(k){ const [aid,iid,pid]=String(k).split("|"), a=albumOf(aid), it=a&&(a.ex||[]).find(e=>e.id===iid), p=it&&(it.pool||[]).find(q=>q.id===pid);
  let d=document.getElementById("cmEd"); if(!p){ if(d) d.remove(); ui.cmEd=null; return; } ui.cmEd=k;
  const fresh=!d; if(!d){ d=document.createElement("div"); d.id="cmEd"; d.className="km-ed"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","小卡設定"); document.body.appendChild(d); }
  const gid=a.gid, ch=aid.startsWith("ch_"), cl=aid.startsWith("cl_")||ch, xm=aid.startsWith("xm_"), ss=aid.startsWith("ss_"), lk=aid.startsWith("lk_"), up=!!PCI[`ph|${aid}|${pid}|f`], mo=motOf(aid,pid), sg=sigOf(aid,pid), cid=`it|${aid}|${iid}|${pid}`;
  const series=ch?it.name.replace("ARCHIVE・",""):cl?`COLLECTION Vol.${it.vol}・${clVolMonth(it.vol)} 月號`:xm?"2026 WINTER SEASON":ss?ssName(it.ss):lk?`${it.yr} BIRTHDAY LUCKY CARD`:it.name||"";
  const lf=ch?chLeft(gid,p.mid,it.ch):cl?clLeft(gid,p.mid,it.vol):null, canR=r=>!cl||p.rar===r||(r==="hd"?lf.hd>0:(p.rar==="hd"?lf.n>0:true));
  d.innerHTML=`<i class="km-dim" data-x="1"></i><div class="km-sh${fresh?" in":""}"><i class="km-gr" aria-hidden="true"></i>
    <div class="km-top"><div class="km-cards">${upCell(`ph|${aid}|${pid}|f`,"正面","5.5/8.5")}${upCell(`ph|${aid}|${pid}|b`,"背面","5.5/8.5")}</div>
      <div class="km-info"><b>${esc(p.mid&&MEMBERS[p.mid]?artName(p.mid,"feed"):(groupOf(gid)||{}).name||"")}</b><small>${esc(series)}</small><p>點卡面換照片${xm||cl?"":"・背面可以不放"}</p></div></div>
    ${cl?`<div class="km-lb">照片類型</div><div class="km-seg n4">${Object.keys(CL_TY).map(t=>`<button class="${p.ty===t?"on":""}" data-a="${ch?"chTy":"clTy"}" data-g="${gid}" data-k="${pid}" data-v="${t}">${CL_TY[t]}</button>`).join("")}</div>
      <div class="km-lb">稀有度</div><div class="km-seg n3">${Object.keys(CL_RAR).map(r=>`<button class="${(p.rar||"n")===r?"on":""}" data-a="${ch?"chRar":"clRar"}" data-g="${gid}" data-k="${pid}" data-v="${r}" ${canR(r)?"":"disabled"}>${CL_RAR[r]}</button>`).join("")}</div>`:""}
    <div class="km-tgl"><span>SIGNATURE<small>卡面有簽名</small></span><button class="km-sw${sg?" on":""}" data-a="pcSig" data-k="${aid}|${pid}" role="switch" aria-checked="${sg}" aria-label="SIGNATURE"></button></div>
    ${xm?`<div class="km-tgl"><span>聖誕<small>只到 12/26</small></span><button class="km-sw${p.xmas?" on":""}" data-a="xmcXmas" data-g="${gid}" data-v="${pid}" role="switch" aria-checked="${!!p.xmas}" aria-label="聖誕"></button></div>`:""}
    <div class="km-tgl"><span>動態<small>${mo?"按住卡會播":"影片或 GIF"}</small></span>${mo?`<span class="km-mo"><button data-a="pcMot" data-k="${aid}|${pid}">換一段</button><button data-a="pcMotDel" data-k="${aid}|${pid}">拿掉</button></span>`:`<button class="km-sw" data-a="pcMot" data-k="${aid}|${pid}" role="switch" aria-checked="false" aria-label="動態"></button>`}</div>
    <div class="km-act"><button class="p" data-a="cmPv" data-v="${cid}" ${up?"":"disabled"}>看效果</button>${(cl||xm||ss)&&!up?`<button data-a="${ch?"chDel":cl?"clDel":ss?"ssDel":"xmcDel"}" data-g="${gid}" data-v="${pid}" data-k="${pid}">拿掉這張</button>`:""}<button data-x="1">好了</button></div></div>`;
  d.onclick=e=>{ if(e.target.closest("[data-x]")){ d.remove(); ui.cmEd=null; } }; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="cm"],[data-a^="cl"],[data-a^="ch"],[data-a^="ss"]'); if(!t) return; const a=t.dataset.a;
  if(a==="cmBack"){ e.stopImmediatePropagation(); e.preventDefault(); const d=document.getElementById("cmEd"); if(d) d.remove(); ui.cmEd=null; artShopSheet(); return; }   /* 12/18 她：返回要回到「我的 SHOP」，不是整個關掉 */
  if(a==="cmTab"&&!t.closest(".km-tabs")) return;   /* 12/23 社群的 Home／Feed／Shop 分頁也叫 cmTab：只管小卡管理裡的分頁（12/18 起社群分頁按了沒反應） */
  if(!["cmVol","cmTab","cmM","cmSh","cmEd","cmPv","clAdd","clTy","clRar","clDel","chAdd","chTy","chRar","chDel","ssAdd","ssDel"].includes(a)) return; e.stopImmediatePropagation(); e.preventDefault();
  if(a==="cmTab"){ ui.cmTab=t.dataset.v; ui.cmEd=null; artAlbumsSheet(); return; }
  if(a==="cmVol"){ ui.cmVol=+t.dataset.v; artAlbumsSheet(); return; }
  if(a==="cmM"){ ui.cmM=t.dataset.v; artAlbumsSheet(); return; }
  if(a==="cmSh"){ ui.mcSh=t.dataset.v; artAlbumsSheet(); return; }
  if(a==="cmEd"){ cmEdOpen(t.dataset.k); return; }
  if(a==="cmPv"){ const d=document.getElementById("cmEd"); if(d) d.remove(); ui.cvSid=""; ui.itPv=t.dataset.v; openItemView(t.dataset.v); return; }   /* 看完關掉會回到這頁，設定面板也會自己再打開 */
  const gid=t.dataset.g;
  if(a==="clAdd"){ const mid=t.dataset.v, n=+t.dataset.n===clNext()?+t.dataset.n:clVolNow(), lf=clLeft(gid,mid,n); if(lf.n+lf.hd<=0){ toast("這期已經放滿了"); return; } const id=(mid||"g")+"_cl"+Date.now().toString(36);
    clEdit(gid,L=>{ const l2=L.filter(x=>x.mid===mid&&x.vol===n); if(l2.filter(x=>x.rar!=="hd").length>=CL_MAX.n&&l2.filter(x=>x.rar==="hd").length>=CL_MAX.hd) return false; L.push({id,mid,vol:n,ty:"selfie",rar:l2.filter(x=>x.rar!=="hd").length>=CL_MAX.n?"hd":"n",ts:Date.now()}); })
      .then(()=>{ ui.cmEd=`cl_${gid}|v${n}|${id}`; artAlbumsSheet(); }); return; }   /* 新增完直接打開那張的設定，不會跳回最上面 */
  if(a==="clTy"||a==="clRar"){ const id=t.dataset.k, v=t.dataset.v; clEdit(gid,L=>{ const x=L.find(q=>q.id===id); if(!x) return false;
      if(a==="clRar"&&v!==x.rar){ const l2=L.filter(q=>q.mid===x.mid&&q.vol===x.vol&&q.id!==id); if(v==="hd"&&l2.filter(q=>q.rar==="hd").length>=CL_MAX.hd) return false; if(v!=="hd"&&x.rar==="hd"&&l2.filter(q=>q.rar!=="hd").length>=CL_MAX.n) return false; }
      x[a==="clTy"?"ty":"rar"]=v; }).then(()=>artAlbumsSheet()); return; }
  if(a==="chAdd"){ const mid=t.dataset.v, cur=chNow(gid); if(!cur) return; const lf=chLeft(gid,mid,cur.id); if(lf.n+lf.hd<=0){ toast("這章已經放滿了"); return; } const id=(mid||"g")+"_ch"+Date.now().toString(36);
    chEdit(gid,L=>{ const l2=L.filter(x=>x.mid===mid&&x.ch===cur.id), nn=l2.filter(x=>x.rar!=="hd").length, nh=l2.filter(x=>x.rar==="hd").length; if(nn>=CL_MAX.n&&nh>=CL_MAX.hd) return false; L.push({id,mid,ch:cur.id,ty:"selfie",rar:nn>=CL_MAX.n?"hd":"n",ts:Date.now()}); })
      .then(()=>{ ui.cmEd=`ch_${gid}|c${cur.id}|${id}`; artAlbumsSheet(); }); return; }
  if(a==="chTy"||a==="chRar"){ const id=t.dataset.k, v=t.dataset.v; chEdit(gid,L=>{ const x=L.find(q=>q.id===id); if(!x) return false;
      if(a==="chRar"&&v!==x.rar){ const l2=L.filter(q=>q.mid===x.mid&&q.ch===x.ch&&q.id!==id); if(v==="hd"&&l2.filter(q=>q.rar==="hd").length>=CL_MAX.hd) return false; if(v!=="hd"&&x.rar==="hd"&&l2.filter(q=>q.rar!=="hd").length>=CL_MAX.n) return false; }
      x[a==="chTy"?"ty":"rar"]=v; }).then(()=>artAlbumsSheet()); return; }
  if(a==="chDel"){ const id=t.dataset.k; if(PCI[`ph|ch_${gid}|${id}|f`]){ toast("已經傳了圖的不能拿掉（可能已經有粉絲抽到）"); return; } chEdit(gid,L=>{ const i=L.findIndex(q=>q.id===id); if(i<0) return false; L.splice(i,1); }).then(()=>{ ui.cmEd=null; artAlbumsSheet(); }); return; }
  if(a==="ssAdd"){ const mid=t.dataset.v, k=ssNow(); if(ssLeft(gid,mid)<=0){ toast(`這季每人最多 ${SS_MAX} 張`); return; } const id=(mid||"g")+"_ss"+Date.now().toString(36);
    ssEdit(gid,L=>{ if(L.filter(x=>x.mid===mid&&x.ss===k).length>=SS_MAX) return false; L.push({id,mid,ss:k,ts:Date.now()}); }).then(()=>{ ui.cmEd=`ss_${gid}|s${k}|${id}`; artAlbumsSheet(); }); return; }
  if(a==="ssDel"){ const id=t.dataset.k; if(PCI[`ph|ss_${gid}|${id}|f`]){ toast("已經傳了圖的不能拿掉（可能已經有粉絲抽到）"); return; } ssEdit(gid,L=>{ const i=L.findIndex(q=>q.id===id); if(i<0) return false; L.splice(i,1); }).then(()=>{ ui.cmEd=null; artAlbumsSheet(); }); return; }
  if(a==="clDel"){ const id=t.dataset.k; if(PCI[`ph|cl_${gid}|${id}|f`]){ toast("已經傳了圖的不能拿掉（可能已經有粉絲抽到）"); return; } clEdit(gid,L=>{ const i=L.findIndex(q=>q.id===id); if(i<0) return false; L.splice(i,1); }).then(()=>{ ui.cmEd=null; artAlbumsSheet(); }); }
},true);

/* ===== 12/18 第三批：CHAPTER（回歸限定）、SEASON（季節限定，一季三個月自動換）、LUCKY CARD（生日當天到店送） ===== */
/* CHAPTER：團體每一首歌（回歸）一章；那首歌在宣傳週＋打歌週期間開著，打完就關（進 ARCHIVE）；跟 COLLECTION 一起抽、不另外佔機率
   共用 daisuki_chap = {gid:[{id,mid,ch:<歌的 id>,ty,rar,ts}]}；卡的編號 it|ch_<gid>|c<歌的 id>|<id> */
const CHAP="daisuki_chap";
const chSongs=gid=>{ try{ return getMShow().songs.filter(s=>s&&s.gid===gid&&!s.demo&&songRel(s)).sort((a,b)=>songRel(a)-songRel(b)); }catch(e){ return []; } };
const chOpen=s=>{ try{ const ph=songPhase(s); return ph==="promo"||ph==="act"; }catch(e){ return false; } };
const chNow=gid=>chSongs(gid).filter(chOpen).pop()||null;
const chList=gid=>{ const L=(S.get(CHAP,{})||{})[gid]; return Array.isArray(L)?L:[]; };
function chAlb(gid){ const g=groupOf(gid); if(!g) return null; const S0=chSongs(gid), L=chList(gid), cur=chNow(gid);
  const ids=[...new Set([...(cur?[cur.id]:[]),...L.map(x=>x.ch)])], no=id=>{ const i=S0.findIndex(s=>s.id===id); return i<0?0:i+1; };
  return {id:"ch_"+gid,gid,title:"CHAPTER",ord:"回歸限定",sys:1,ts:0,vers:[],ex:ids.sort((a,b)=>no(b)-no(a)).map(id=>{ const s=S0.find(q=>q.id===id), open=!!(s&&chOpen(s));
    return {id:"c"+id,rule:"ch",ch:id,open,no:no(id),name:`${open?"":"ARCHIVE・"}CHAPTER ${no(id)||""}${s?`・《${s.title||""}》`:""}`,w:5.5,h:8.5,pool:L.filter(x=>x.ch===id).map(x=>({id:x.id,mid:x.mid,ty:x.ty,rar:x.rar,sp:x.rar==="sp"||x.rar==="hd"?1:0,hd:x.rar==="hd"?1:0}))}; })}; }
function chEdit(gid,fn){ return mkEdit(CHAP,v=>{ const o={...(v||{})}, L=(Array.isArray(o[gid])?o[gid]:[]).map(x=>({...x})); if(fn(L)===false) return false; o[gid]=L; return {v:o,out:1}; }); }
const chLeft=(gid,mid,ch)=>{ const L=chList(gid).filter(x=>x.mid===mid&&x.ch===ch); return {n:CL_MAX.n-L.filter(x=>x.rar!=="hd").length,hd:CL_MAX.hd-L.filter(x=>x.rar==="hd").length}; };

/* SEASON：12～2 月 WINTER、3～5 SPRING、6～8 SUMMER、9～11 AUTUMN；2026 冬天就是原本的冬季限定（xm_，編號不動）
   之後的季節放在 ss_<gid>，共用 daisuki_season = {gid:[{id,mid,ss,ts}]}；每位成員每季最多 2 張 */
const SEASN="daisuki_season", SS_MAX=2, SS_NM={wi:"WINTER",sp:"SPRING",su:"SUMMER",au:"AUTUMN"};
const ssOf=t=>{ const d=new Date(t), m=d.getMonth(), y=d.getFullYear(); return m===11?`${y}wi`:m<2?`${y-1}wi`:m<5?`${y}sp`:m<8?`${y}su`:`${y}au`; };
const ssNow=()=>ssOf(Date.now());
const ssName=k=>`${k.slice(0,4)} ${SS_NM[k.slice(4)]||""} SEASON`;
const ssEnd=k=>{ const y=+k.slice(0,4), s=k.slice(4); return +new Date(s==="wi"?y+1:y,s==="wi"?2:s==="sp"?5:s==="su"?8:11,1); };
const ssList=gid=>{ const L=(S.get(SEASN,{})||{})[gid]; return Array.isArray(L)?L:[]; };
function ssAlb(gid){ const g=groupOf(gid); if(!g) return null; const L=ssList(gid), now=ssNow(), ks=[...new Set([...(now!=="2026wi"?[now]:[]),...L.map(x=>x.ss)])].sort().reverse();
  return {id:"ss_"+gid,gid,title:"SEASON",ord:"季節限定",sys:1,ts:0,vers:[],ex:ks.map(k=>({id:"s"+k,rule:"ss",ss:k,name:`${k!==now?"ARCHIVE・":""}${ssName(k)}`,w:5.5,h:8.5,pool:L.filter(x=>x.ss===k).map(x=>({id:x.id,mid:x.mid,xmas:x.xmas}))}))}; }
function ssEdit(gid,fn){ return mkEdit(SEASN,v=>{ const o={...(v||{})}, L=(Array.isArray(o[gid])?o[gid]:[]).map(x=>({...x})); if(fn(L)===false) return false; o[gid]=L; return {v:o,out:1}; }); }
const ssLeft=(gid,mid)=>{ const k=ssNow(); if(k==="2026wi"){ const xa=xmAlb(gid); return SS_MAX-(xa?xa.ex[0].pool.filter(p=>p.mid===mid).length:0); } return SS_MAX-ssList(gid).filter(x=>x.mid===mid&&x.ss===k).length; };

/* LUCKY CARD：每位成員每年一款，藝人自己放；生日當天到生日咖啡廳打卡的粉絲送一張（不進抽卡）；卡的編號 it|lk_<gid>|y<年>|<成員>_lk<年> */
const lkYear=mid=>{ try{ const w=cfWindow(mid); return w&&w.y!=="demo"?w.y:new Date().getFullYear(); }catch(e){ return new Date().getFullYear(); } };
function lkAlb(gid){ const g=groupOf(gid); if(!g) return null; const ms=[...new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m]))], y0=new Date().getFullYear(), ys=[y0+1,y0,y0-1,y0-2].filter(y=>y>=2026);
  return {id:"lk_"+gid,gid,title:"LUCKY CARD",ord:"生日限定",sys:1,ts:0,vers:[],ex:ys.map(y=>({id:"y"+y,rule:"lk",yr:y,name:`${y} BIRTHDAY LUCKY CARD`,w:5.5,h:8.5,pool:ms.map(m=>({id:`${m}_lk${y}`,mid:m}))}))}; }
function lkGive(mid,y){ try{ const g=(MEMBERS[mid]||{}).group, cid=`it|lk_${g}|y${y}|${mid}_lk${y}`; if(!g||!PCI[`ph|lk_${g}|${mid}_lk${y}|f`]) return; if((getCards()||{})[cid]) return; giveItem([cid]); toast(`${artName(mid,"feed")} 的生日送你一張 LUCKY CARD，收在卡冊`); }catch(e){} }
