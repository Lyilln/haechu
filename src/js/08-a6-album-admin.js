/* ===== 管理員：專輯編輯器 ===== */
/* 店家一行：顏色頭像＋名字（直接改）＋這家店在幾張專輯有特典／Lucky Draw */
const ST_COL=["#A78BFA","#F472B6","#60A5FA","#34D399","#FBBF24","#FB7185","#22D3EE","#C084FC"];
function storeRowHtml(st){ const A=getAlbums(), ex=A.flatMap(a=>(a.ex||[]).filter(e=>e.store===st.id)), na=A.filter(a=>(a.ex||[]).some(e=>e.store===st.id)).length,
    pob=ex.filter(e=>e.rule==="pob").length, ld=ex.filter(e=>e.rule==="ld").length, c=ST_COL[strHash(st.id)%ST_COL.length];
  return `<div class="sto-card"><span class="sto-av" style="--c:${c}">${esc([...(st.name||"店")][0].toUpperCase())}</span>
    <span class="sto-b"><input class="st-in sto-in" data-v="${st.id}" value="${esc(st.name)}" maxlength="20" aria-label="店家名稱"><small>${na?`${na} 張專輯${pob?`・預購特典 ${pob}`:""}${ld?`・Lucky Draw ${ld}`:""}`:"還沒有專輯設定這家店"}</small></span>
    <button class="sto-del" data-a="stDel" data-v="${st.id}" aria-label="刪除店家"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 11v6M14 11v6M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7"/></svg></button></div>`; }
function adminAlbumHtml(){ const gid=ui.albG||GROUPS[0].id, L=getAlbums().filter(a=>a.gid===gid), ST=getStores();
  return `<div class="section-h">店家<span class="muted">${ST.length} 家</span></div>
    <section class="card sto-list">${ST.map(storeRowHtml).join("")}<button class="sto-add" data-a="stAdd"><span>＋</span>新增店家</button></section>
    <p class="sto-note">每家店的預購特典、Lucky Draw 在專輯裡各自設定。點名字就能改名。</p>
    <div class="section-h">專輯<span class="muted">${getAlbums().length} 張</span></div>
    <section class="card studio">
    <div class="chips wrap">${GROUPS.map(g=>`<button class="chip ${gid===g.id?"on":""}" data-a="albG" data-v="${g.id}">${esc(g.name)}</button>`).join("")}</div>
    ${L.map(a=>`<div class="leak-row"><span>《${esc(a.title)}》<small>${esc(a.ord)}・${a.vers.length} 個版本</small></span><span style="display:flex;gap:6px"><button class="btn btn-main btn-sm" data-a="aeOpen" data-v="${a.id}">編輯</button><button class="btn btn-soft btn-sm" data-a="albDel" data-v="${a.id}">下架</button></span></div>`).join("")}
    <button class="btn btn-soft btn-block" data-a="aeNew" style="margin-top:8px">＋ 新增專輯</button></section>`; }
/* 12/15 動態卡：藝人可以替任何一張小卡加一段 5 秒內的短影片（選填、不特別標示）；粉絲在卡片大圖按住不放，卡面就動起來 */
const PCMOT="daisuki_pc_motion";
const motOf=(aid,pid)=>(S.get(PCMOT,{})||{})[aid+"|"+pid]||null;
/* 12/18 她：藝人做卡時把簽名印在卡面上的，自己標成 SIGNATURE（App 看不出圖上有沒有簽名）；共用 {aid|pid:1}，每種卡都能標 */
const PCSIG="daisuki_pc_sig", sigOf=(aid,pid)=>!!(S.get(PCSIG,{})||{})[aid+"|"+pid];
const sigBtn=(aid,pid)=>{ const on=sigOf(aid,pid); return `<button type="button" class="chip ae-sig ${on?"on":""}" data-a="pcSig" data-k="${aid}|${pid}" aria-pressed="${on}">${on?"SIGNATURE ✓":"有簽名・標成 SIGNATURE"}</button>`; };
const motBtn=(aid,pid)=>{ const m=motOf(aid,pid); return sigBtn(aid,pid)+`<span class="ae-mot">${m?`<button type="button" class="ae-mot-b on" data-a="pcMot" data-k="${aid}|${pid}">動態 ✓ 換一段</button><button type="button" class="ae-mot-x" data-a="pcMotDel" data-k="${aid}|${pid}">拿掉</button>`:`<button type="button" class="ae-mot-b" data-a="pcMot" data-k="${aid}|${pid}">＋ 動態（影片或 GIF・選填）</button>`}</span>`; };
const upCell=(key,lab,ratio,extra="")=>`<label class="ap-cell ${PCI[key]?"has":""}" style="aspect-ratio:${ratio}">${PCI[key]?`<img src="${PCI[key]}" alt="">`:`<span>＋</span>`}<input type="file" accept="image/*" class="ap-in" data-pk="${key}" hidden>${lab?`<small>${esc(lab)}</small>`:""}${PCI[key]?`<button type="button" class="ap-x" data-a="apDel" data-v="${key}" aria-label="刪除">${XI}</button>`:""}${extra}</label>`;
function aeItemHtml(a,it,ex){ const ms=groupArtists(a.gid);
  return `<div class="ae-it"><div class="ae-ith">${ex?`<b>${esc(EXR[it.rule].n)}</b><small>${esc(EXR[it.rule].d)}</small>`:`<div class="chips sm">${INC.map(x=>`<button class="chip ${it.k===x.k?"on":""}" data-a="aeIK" data-i="${it.id}" data-v="${x.k}">${x.n}</button>`).join("")}</div>`}<button class="ae-del" data-a="aeIDel" data-v="${it.id}" aria-label="刪除這一項">${XI}</button></div>
    <div class="ae-grid"><label>名稱<input class="ae-in" data-o="i|${it.id}|name" value="${esc(it.name)}"></label>${ex?"":`<label>一張專輯放幾張<input class="ae-in" inputmode="numeric" data-o="i|${it.id}|n" value="${it.n||1}"></label>`}${it.rule==="pob"?`<label>限量幾張（0＝不限量）<input class="ae-in" inputmode="numeric" data-o="i|${it.id}|cap" value="${it.cap||0}"></label>${it.cap?`<p class="ae-tip w2">已送出 ${(S.get(K.ldGiven,{}))[it.id]||0} 張・剩 ${ldLeft(it)} 張</p>`:""}`:""}${it.rule==="ld"?`<label>總共幾張（抽完就沒了）<input class="ae-in" inputmode="numeric" data-o="i|${it.id}|cap" value="${it.cap||20}"></label><label>每張專輯抽中機率（%）<input class="ae-in" inputmode="numeric" data-o="i|${it.id}|odds" value="${it.odds||10}"></label><p class="ae-tip w2">已送出 ${(S.get(K.ldGiven,{}))[it.id]||0} 張・剩 ${ldLeft(it)} 張</p>`:""}<label>寬（公分）<input class="ae-in" inputmode="decimal" data-o="i|${it.id}|w" value="${it.w}"></label><label>高（公分）<input class="ae-in" inputmode="decimal" data-o="i|${it.id}|h" value="${it.h}"></label></div>
    <p class="ae-tip">照片池：抽的時候從這些照片裡隨機抽（貴卡比較難抽到）。每張可以上傳正面、背面，指定是哪位成員。</p>
    <div class="ae-pool">${(it.pool||[]).map(p=>`<div class="ae-ph">${upCell(`ph|${a.id}|${p.id}|f`,"正面",`${it.w}/${it.h}`)}${upCell(`ph|${a.id}|${p.id}|b`,"背面",`${it.w}/${it.h}`)}${motBtn(a.id,p.id)}
      <select class="ae-sel" data-o="p|${it.id}|${p.id}|mid"><option value="">不指定成員</option>${ms.map(m=>`<option value="${m}" ${p.mid===m?"selected":""}>${esc(artName(m,"feed"))}</option>`).join("")}</select>
      <div class="ae-pb">${ex&&aeArt()?(p.sp?`<span class="chip on">✦ 貴卡・${FX_N[fxOf(p)]}</span>`:""):`<button class="chip ${p.sp?"on":""}" data-a="aePSp" data-i="${it.id}" data-v="${p.id}">✦ 貴卡</button>${p.sp?["pearl","holo","none"].map(f=>`<button class="chip ${fxOf(p)===f?"on":""}" data-a="aePFx" data-i="${it.id}" data-v="${p.id}" data-f="${f}">${FX_N[f]}</button>`).join(""):""}`}<button class="chip" data-a="aePDel" data-i="${it.id}" data-v="${p.id}">刪除</button></div></div>`).join("")}
      <button class="ae-add" data-a="aePAdd" data-v="${it.id}" style="aspect-ratio:${it.w}/${it.h}">＋<small>加一張照片</small></button></div>
    <div class="ae-row"><span class="ae-lab">卡背設計（這一項整套共用；單張沒傳背面時就用這張）</span>${upCell(`ib|${a.id}|${it.id}`,"",`${it.w}/${it.h}`)}</div></div>`; }
/* 11/17 藝人（要出道／回歸的人）也能編自己團的專輯、上傳小卡卡面；價格、預購天數只有管理員能改（藝人不能動自己商品的價格） */
const aeArt=()=>{ const s=session()||{}; return s.role==="artist"&&!isAdminAcct(); };
/* 11/30 藝人的「我的 SHOP」：專輯・小卡、官方應援棒、Membership 會員卡放在一起（從藝人首頁「編輯個人檔案」旁邊進來） */
/* 12/19 她：官方應援棒、Membership 會員卡是整個團一張，同團每個人都能換會互相蓋掉 → 只有一個人能換：有隊長給隊長（維基「隊長」那格），沒有隊長給年紀最大的（維基出生日期）；都沒寫就團裡第一位 */
function grpKeeper(gid){ const ms=[...new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m]&&!/_o$/.test(m)))]; if(ms.length<=1) return ms[0]||"";
  try{ const ld=String(((wkPage("g:"+gid).f)||{}).leader||"").replace(/[\[\]{}|]/g," "); if(ld.trim()){ const hit=ms.find(m=>{ const M=MEMBERS[m], nm=[M.name,typeof stageNm==="function"?stageNm(m):""].filter(Boolean); return nm.some(n=>n&&ld.includes(n)); }); if(hit) return hit; } }catch(e){}
  try{ const B=ms.map(m=>{ const F=(wkPage("m:"+m).f)||{}, d=String(F.birth||F.bday||""); return {m,d:/^\d{4}-\d{2}-\d{2}$/.test(d)?d:""}; }).filter(x=>x.d).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0); if(B.length) return B[0].m; }catch(e){}
  return ms[0]; }
const grpCanEdit=gid=>{ const s=session()||{}, g=groupOf(gid); if(!g||g.solo||isAdminAcct()) return true; const k=grpKeeper(gid); return !k||k===s.member; };
function artShopSheet(){ const s=session()||{}, gid=MEMBERS[s.member]?artGid(s.member):null; if(!gid) return; const st=(getSticks()||{})[gid]||{}, mk=PCI["msc|"+gid], can=grpCanEdit(gid), kp=grpKeeper(gid), kn=kp&&MEMBERS[kp]?artName(kp,"feed"):"";
  const row=(a,ic,t,d,r,miss)=>`<button class="ash-r" data-a="${a}"><i class="ash-ic">${ic}</i><span><b>${t}</b><small>${d}</small></span><em class="${miss?"miss":""}">${r}</em></button>`;
  setLayer(`<div class="tiei ash"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>我的 SHOP</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ash-tip">放設計圖就好，價格由管理員設定</p>
    ${row("artAlb","💿","我的小卡","COLLECTION、CHAPTER、SEASON、LUCKY、公放卡、專輯",mcDone(gid)?"›":"公放卡還沒放",!mcDone(gid))}
    ${(()=>{ if(typeof lnyOn!=="function"||!(lnyOn()||lnyEnded()&&Date.now()<LNY_B+7*864e5)||!lnyArtMine().length) return ""; const n=lnyArtTodo(); return row("lnyArt","年","新年年糕湯",`粉絲煮給你的年糕湯・收到 ${lnyArtMine().length} 碗`,n?"挑一碗 ›":"›",!!n); })()}
    ${(()=>{ const n=typeof sgrMine==="function"?sgrMine().length:0; return row("sgrSheet","✍️","簽名照請求","粉絲用簽名照兌換券請你簽名",n?`${n} 張待簽 ›`:"›",!!n); })()}
    ${can?row("artShopStick","🪄","官方應援棒",st.cut||st.front?(potG(gid)?"外觀、包裝盒、盆栽":"外觀、包裝盒、手燈卡"):"放一張設計圖就會變 3D，放了 SHOP 才會賣",st.cut||st.front||st.photo?"已上傳 ›":"上傳 ›",false):row("ashKeep","🪄","官方應援棒",`全團一支，由 ${esc(kn)} 負責`,st.cut||st.front||st.photo?"已上傳":"還沒上傳",false)}
    ${(()=>{ const P=skAlb(gid).ex[0].pool, n=sbPool(gid).length, mine=P.find(p=>p.mid===s.member), has=mine&&!!PCI[`ph|sk_${gid}|${mine.id}|f`]; return row("ashSk","🎴","手燈卡",P.length>1?"每位成員放自己的，放齊才開始送":"附在應援棒的盒子裡",has?P.length>1?`${n}／${P.length} ›`:"已放好 ›":"還沒放 ›",!has); })()}
    <div class="ash-r ash-ms"><i class="ash-ic">💳</i><span><b>Membership 會員卡</b><small>${can?"橫式卡片，跟信用卡同比例；上傳後 SHOP 和會員卡都換成這張":`全團一張，由 ${esc(kn)} 負責；要換請找 ${esc(kn)}`}</small></span><em>${mk?"已上傳":can?"":"還沒上傳"}</em></div>
    ${can?`<div class="ash-up">${upCell("msc|"+gid,"",'85.6/54')}</div>`:mk?`<div class="ash-up"><div class="ap-cell has" style="aspect-ratio:85.6/54"><img src="${mk}" alt=""></div></div>`:""}</div></div>`); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="ashSk"]'); if(!t) return; e.stopImmediatePropagation(); ui.cmEd=null; ui.lsPg="b"; layer.innerHTML=""; navTo("#/artist?tab=foc&p=stick"); setTimeout(()=>{ const c=document.getElementById("skCards"); window.scrollTo(0,c?Math.max(0,c.getBoundingClientRect().top+scrollY-130):0); },60); },true);
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="ashKeep"]'); if(!t) return; e.stopImmediatePropagation(); const s=session()||{}, gid=(MEMBERS[s.member]||{}).group, kp=grpKeeper(gid); toast(`官方應援棒全團一支，由 ${kp&&MEMBERS[kp]?artName(kp,"feed"):"隊長"} 負責；要換請找他`); },true);
/* 12/18 小卡管理頁搬到 08d-collection.js（分頁＋格子＋單張設定） */
function openAlbumEditor(aid){ const a=albumOf(aid); if(!a) return; if(aeArt()&&a.gid!==(MEMBERS[(session()||{}).member]||{}).group) return; const g=groupOf(a.gid), sc=layer.querySelector(".tiei-body"), y=sc?sc.scrollTop:0;
  setLayer(`<div class="tiei ae"><header class="tiei-top"><button class="icon-btn" data-a="aeClose" aria-label="返回">${I.back}</button><b>${esc(g.name)} 專輯${a.draft?"・草稿":""}</b><span class="sh-sp"></span>${a.draft?`<button class="btn btn-main btn-sm" data-a="aePub">正式上架</button>`:""}</header>
    <div class="tiei-body">
      <div class="ae-grid"><label class="w2">專輯名稱<input class="ae-in" data-o="a|title" value="${esc(a.title)}"></label><label class="w2">第幾張<input class="ae-in" data-o="a|ord" value="${esc(a.ord)}"></label></div>
      ${typeof aeRelHtml==="function"?aeRelHtml(a):""}${a.vers.map((v,vi)=>{ const sh=shapeOf(v.shape); return `<section class="ae-v"><div class="ae-vh"><b>版本 ${vi+1}</b><button class="ae-del" data-a="aeVDel" data-v="${v.id}">刪除這個版本</button></div>
        <div class="ae-grid"><label class="w2">版本名稱<input class="ae-in" data-o="v|${v.id}|name" value="${esc(v.name)}"></label></div>
        <span class="ae-lab">外型（選了會自動帶入常見尺寸）</span>
        <div class="ae-shapes">${SHAPES.map(x=>`<button class="ae-sh ${v.shape===x.k?"on":""}" data-a="aeShape" data-i="${v.id}" data-v="${x.k}"><i style="aspect-ratio:${x.w}/${x.h}"></i><b>${x.n}</b><small>${x.d}</small></button>`).join("")}</div>
        <div class="ae-grid"><label>寬（公分）<input class="ae-in" inputmode="decimal" data-o="v|${v.id}|w" value="${v.w}"></label><label>高（公分）<input class="ae-in" inputmode="decimal" data-o="v|${v.id}|h" value="${v.h}"></label><label>厚（公分）<input class="ae-in" inputmode="decimal" data-o="v|${v.id}|t" value="${v.t}"></label>
          ${aeArt()?"":`<label>價格（點）<input class="ae-in" inputmode="numeric" data-o="v|${v.id}|pts" value="${v.pts}"></label><label class="w2">預購還剩幾天（0＝沒有預購）<input class="ae-in" inputmode="numeric" data-o="v|${v.id}|pre" value="${Math.max(0,Math.ceil(((v.preEnd||0)-Date.now())/864e5))}"></label>`}</div>
        <span class="ae-lab">封面、封底、書背（丟進去會自動照圖片比例調整寬度，書背顏色也會從圖片取）</span>
        <p class="ae-tip">粉絲的「我的專輯櫃」和團體頁的專輯列表，會把專輯排成一排書背。有放書背圖就用書背圖；沒放就從封面左邊取一條當書背；封面也沒放，就只能用團的顏色，看起來會比較陽春。</p>
        <div class="ae-cv"><div class="ae-cv3">${upCell(`vc|${a.id}|${v.id}`,"封面",`${v.w}/${v.h}`)}${upCell(`vb|${a.id}|${v.id}`,"封底",`${v.w}/${v.h}`)}${upCell(`vs|${a.id}|${v.id}`,"書背","auto").replace('class="ap-cell','class="ap-cell sp')}</div><div class="ae-prev" data-v="${v.id}"><div class="s3 ae-s3">${albumBox(a,v,{maxPx:110})}</div><small>拖動預覽</small></div></div>
        <span class="ae-lab">裡面放的東西</span>${v.inc.map(it=>aeItemHtml(a,it,false)).join("")}
        <button class="btn btn-soft btn-block" data-a="aeIAdd" data-v="${v.id}">＋ 加一樣內容物</button></section>`; }).join("")}
      <button class="btn btn-main btn-block" data-a="aeVAdd">＋ 加一個版本</button>
      <section class="ae-v"><div class="ae-vh"><b>專輯外：店家特典</b></div><p class="ae-tip">預購特典、Lucky Draw 是店家另外附送的，不在專輯裡。每家店可以設定不一樣的卡。店家名單在「專輯與小卡」最上面管理。</p>
        ${getStores().map(st=>{ const ex=(a.ex||[]).filter(e=>e.store===st.id); return `<div class="ae-st"><b class="ae-stn">🏪 ${esc(st.name)}</b>${ex.map(it=>aeItemHtml(a,it,true)).join("")}
          <div class="chips">${["pob","ld"].filter(r=>!ex.some(e=>e.rule===r)).map(r=>`<button class="chip" data-a="aeXAdd" data-v="${r}" data-s="${st.id}">＋ ${EXR[r].n}</button>`).join("")}</div></div>`; }).join("")}</section>
      <section class="ae-v"><div class="ae-vh"><b>專輯外：活動卡</b></div>${(a.ex||[]).filter(e=>!EXR[e.rule]||!EXR[e.rule].st).map(it=>aeItemHtml(a,it,true)).join("")}
        <div class="chips">${["fs","mc"].filter(r=>!(a.ex||[]).some(e=>e.rule===r)).map(r=>`<button class="chip" data-a="aeXAdd" data-v="${r}">＋ ${EXR[r].n}</button>`).join("")}</div></section>
    </div></div>`,"ae");
  ui.aeId=aid; const b=layer.querySelector(".tiei-body"); if(b) b.scrollTop=y;
  layer.querySelectorAll(".ae-s3").forEach(h=>{ const box=h.querySelector(".ab-box"); if(box) spin3d(box,h,{auto:true,rx:-14,ry:-30}); }); }
const aeA=()=>albumOf(ui.aeId);
document.addEventListener("input",e=>{ const t=e.target; if(!t.classList||!(t.classList.contains("ae-in"))) return; const a=aeA(); if(!a) return; const [k,x,y]=t.dataset.o.split("|"), val=t.value, num=parseFloat(val);
  if(k==="a") a[x]=val;
  else if(k==="v"){ const v=verOf(a,x); if(!v) return; if(y==="name") v.name=val; else if(y==="pre"){ if(!isNaN(num)) v.preEnd=num>0?Date.now()+num*864e5:0; } else if(!isNaN(num)&&num>0) v[y]=num; }
  else if(k==="i"){ const r=itemOf(a,x); if(!r) return; if(y==="name") r.it.name=val; else if(y==="cap"&&r.it.rule==="pob"&&!isNaN(num)&&num>=0) r.it.cap=Math.round(num); else if(!isNaN(num)&&num>0) r.it[y]=y==="n"?Math.min(20,Math.round(num)):y==="cap"?Math.round(num):y==="odds"?Math.min(100,num):num; }
  saveAlbum(a); });
document.addEventListener("input",e=>{ const t=e.target; if(!t.classList||!t.classList.contains("st-in")) return; const L=getStores(), st=L.find(x=>x.id===t.dataset.v); if(!st) return; st.name=t.value.trim()||"店家"; S.set(K.stores,L); });
document.addEventListener("change",e=>{ const t=e.target; if(!t.classList||!t.classList.contains("ae-sel")) return; const a=aeA(); if(!a) return; const [,iid,pid]=t.dataset.o.split("|"), r=itemOf(a,iid), p=r&&photoOf(r.it,pid); if(p){ p.mid=t.value||null; saveAlbum(a); } });
/* 封面上傳後：照圖片比例調整寬度、從圖片左邊取書背顏色 */
async function aeCoverAuto(key){ const [,aid,vid]=key.split("|"), a=albumOf(aid), v=a&&verOf(a,vid), url=PCI[key]; if(!v||!url) return;
  try{ const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; }); const r=img.naturalWidth/img.naturalHeight;
    const c=document.createElement("canvas"); c.width=4; c.height=40; c.getContext("2d").drawImage(img,0,0,Math.max(1,img.naturalWidth*.03),img.naturalHeight,0,0,4,40); const d=c.getContext("2d").getImageData(0,0,4,40).data; let R=0,G=0,B=0; for(let i=0;i<d.length;i+=4){ R+=d[i]; G+=d[i+1]; B+=d[i+2]; } const n=d.length/4;
    v.spine=`rgb(${R/n|0},${G/n|0},${B/n|0})`; v.w=Math.round(v.h*r*10)/10; saveAlbum(a);
    const tc=domColor(img); if(tc&&a.vers[0]&&a.vers[0].id===vid){ S.set(K.gTheme,{...S.get(K.gTheme,{}),[a.gid]:tc}); } toast(`已照封面比例調整成 ${v.w} × ${v.h} 公分`); }catch(err){} }

/* 單張卡：光澤會自己慢慢晃（NSY 的做法），手指拖或傾斜手機也會動 */
let cvRaf=0, cvGyroOn=false;
function openCardView(cid){
  if(String(cid).startsWith("it|")) return openItemView(cid);
  const own=getCards(), n=own[cid]||0, mt=cardMeta()[cid]||{}, [mid,t]=cid.split(":"), m=MEMBERS[mid]; if(!m) return;
  const g=groupOf(m.group), touch="ontouchstart" in window&&typeof DeviceOrientationEvent!=="undefined";
  setLayer(`<div class="ph-view cv" data-a="tCloseLayer" role="dialog" aria-label="卡片"><button class="ph-x" data-a="tCloseLayer" aria-label="關閉">${XI}</button>
    <div class="cv-tilt" id="cvTilt">${cardFace(cid,{big:true})}</div>
    <div class="cv-info"><span class="cv-tag t${t}">${"★".repeat(+t)} ${["","日常 NORMAL","舞台 RARE","流光 SUPER RARE"][+t]}</span><b>${esc(m.name)}</b>
      <small>${esc(g?g.name:"")}${mt.no?"・"+cardNo(mt.no):""}</small><small>${n?`${mt.ts?ymd(mt.ts)+" 首次獲得・":""}擁有 ${n} 張`:"還沒有這張卡"}</small></div>
    <div class="cv-btns">${touch&&!cvGyroOn?`<button class="btn btn-soft btn-sm" data-a="cardGyro">📱 傾斜手機看光澤</button>`:""}</div>
    <small class="cv-tip">${touch?"也可以用手指拖動卡片":"拖動卡片看看光澤"}</small></div>`,"cardview");
  cvStart();
}
function cvStart(){
  cancelAnimationFrame(cvRaf); const el=document.getElementById("cvTilt"); if(!el) return;
  const st={x:0,y:0,tx:0,ty:0,user:0}; let ph=Math.random()*9; ui.cvSt=st;
  const mv=e=>{ const r=el.getBoundingClientRect(); st.tx=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5)); st.ty=Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5)); st.user=performance.now(); };
  el.addEventListener("pointermove",mv); el.addEventListener("pointerdown",mv);
  (function f(now){ if(document.getElementById("cvTilt")!==el) return; ph+=.018;
    if(now-st.user>1200){ st.tx=Math.sin(ph)*.22; st.ty=Math.cos(ph*.8)*.18; }
    st.x+=(st.tx-st.x)*.12; st.y+=(st.ty-st.y)*.12;
    el.style.transform=`rotateY(${st.x*30}deg) rotateX(${-st.y*30}deg)`; el.style.setProperty("--mx",(st.x+.5)*100+"%"); el.style.setProperty("--my",(st.y+.5)*100+"%"); el.style.setProperty("--ang",(st.x*300+st.y*140)+"deg");
    cvRaf=requestAnimationFrame(f); })(performance.now());
}
function cvOrient(e){ const st=ui.cvSt; if(!st||e.beta==null||!document.getElementById("cvTilt")) return; st.tx=Math.max(-.5,Math.min(.5,(e.gamma||0)/50)); st.ty=Math.max(-.5,Math.min(.5,((e.beta||0)-45)/50)); st.user=performance.now(); }
async function cardGyro(){
  try{ if(typeof DeviceOrientationEvent.requestPermission==="function"){ const p=await DeviceOrientationEvent.requestPermission(); if(p!=="granted"){ toast("沒有開啟動作權限，用手指拖也可以喔"); return; } }
    if(!cvGyroOn){ addEventListener("deviceorientation",cvOrient); cvGyroOn=true; }
    const b=layer.querySelector('[data-a="cardGyro"]'); if(b) b.remove(); toast("傾斜手機看看光澤");
  }catch(e){ toast("這裡還不能用傾斜，先用手指拖動看看"); }
}



/* 11/17 補發公放卡：公放卡功能上線前就投票的粉絲。App 只記了「哪天投給哪首」，同一天裡誰先誰後沒記 → 照日期排好、預設勾最早的 3 位，管理員確認後再發 */
const MCG="daisuki_mc_grant";
function mcVoters(gid){ const sids=new Set([...(getMShow().songs||[]),...(getMShow().ended||[])].filter(x=>x.gid===gid).map(x=>x.id)), out={}; const ks=new Set();
  try{ Object.keys(localStorage).forEach(k=>{ if(k.startsWith("daisuki_music_my_votes@")) ks.add(k); }); }catch(e){} try{ Object.keys(mem||{}).forEach(k=>{ if(k.startsWith("daisuki_music_my_votes@")) ks.add(k); }); }catch(e){} try{ Object.keys(HB.ver||{}).forEach(k=>{ if(k.startsWith("daisuki_music_my_votes@")) ks.add(k); }); }catch(e){}
  ks.forEach(k=>{ const em=k.slice(k.indexOf("@")+1), V=S.get(k,{})||{}; if(typeof mcSelfAcc==="function"&&mcSelfAcc(em,gid)) return; Object.entries(V).forEach(([dk,sid])=>{ if(!sids.has(sid)) return; const i=dk.lastIndexOf(":"), day=Date.parse(dk.slice(0,i)), sh=dk.slice(i+1); if(!day||!SHOWS.some(x=>x.id===sh)) return; const L=out[sh]=out[sh]||{}; if(!L[em]||day<L[em]) L[em]=day; }); });
  try{ const Q=S.get("daisuki_ms_seat",{})||{}; Object.values(Q).forEach(W=>Object.entries(W||{}).forEach(([sh,M])=>Object.entries(M||{}).forEach(([sid,o])=>{ if(!sids.has(sid)) return; Object.entries(o||{}).forEach(([em,t])=>{ if(mcSelfAcc(em,gid)) return; const L=out[sh]=out[sh]||{}; if(!L[em]||t<L[em]) L[em]=t; }); }))); }catch(e){}
  const res={}; SHOWS.forEach(sh=>{ res[sh.id]=Object.entries(out[sh.id]||{}).sort((a,b)=>a[1]-b[1]).map(([em,day])=>({em,day})); }); return res; }
function mcGrantSheet(){ const gid=ui.albG; if(!gid||!isAdminAcct()) return; const V=mcVoters(gid), G=S.get(MCG,[])||[], has=(em,sh)=>G.some(x=>x.gid===gid&&x.em===em&&x.sh===sh);
  ui.mcSel=ui.mcSel||{}; SHOWS.forEach(sh=>(V[sh.id]||[]).slice(0,3).forEach(v=>{ const k=sh.id+"|"+v.em; if(ui.mcSel[k]==null) ui.mcSel[k]=1; }));
  const nm=em=>esc((ACCOUNTS[em]||{}).name||acctUser(em)), d=t=>{ const x=new Date(t); return `${x.getMonth()+1}/${x.getDate()}`; };
  setLayer(`<div class="tiei art-alb"><header class="tiei-top"><button class="icon-btn" data-a="artAlb" aria-label="返回">${I.back}</button><b>補發公放卡</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ae-tip">投給 ${esc((groupOf(gid)||{}).name||"")} 的粉絲，照第一次投票的日期排。同一天裡誰先投的 App 沒有記，所以預設勾每個節目最早的 3 位，可以自己改。按「發送」後，他們下次打開 App 就會收到。</p>
    ${SHOWS.map(sh=>{ const L=V[sh.id]||[]; return `<div class="section-h">${esc(sh.name)}</div><section class="card studio">${L.length?L.map(v=>{ const k=sh.id+"|"+v.em, done=has(v.em,sh.id); return `<button class="list-btn" ${done?"disabled":`data-a="mcSelT" data-v="${esc(k)}"`}>${nm(v.em)}<span class="r">${d(v.day)}・${done?"已發":ui.mcSel[k]?"✓ 要發":"不發"}</span></button>`; }).join(""):`<p class="me-none">沒有人投過</p>`}</section>`; }).join("")}
    <button class="btn btn-main btn-block" data-a="mcGrantGo" style="margin-top:14px">發送</button></div></div>`); }
function mcGrantGo(){ const gid=ui.albG, G=S.get(MCG,[])||[], sel=Object.entries(ui.mcSel||{}).filter(([,on])=>on).map(([k])=>k.split("|")); let n=0;
  sel.forEach(([sh,em])=>{ if(G.some(x=>x.gid===gid&&x.em===em&&x.sh===sh)) return; G.push({id:uid("mcg"),gid,em,sh,ts:Date.now()}); n++; });
  S.set(MCG,G); ui.mcSel=null; toast(n?`已發給 ${n} 位，他們打開 App 就會收到`:"沒有新的要發"); artAlbumsSheet(); }
/* 11/18 公放卡週裡、在這個版本之前就投了票的粉絲：打開 App 時把自己的公放席補上（照投票那天排），前 3 位補發卡＋通知 */
function mcHeal(){ const s=session(); if(!s||s.role!=="fan"||Date.now()-(mcHeal.t||0)<30e3) return; mcHeal.t=Date.now(); const wk=curWeek(), me=myEmail(), V=S.get(K.msMine,{})||{}, got=S.get(K.mcGot,{}); let L=null;
  Object.entries(V).forEach(([dk,sid])=>{ const i=dk.lastIndexOf(":"), day=Date.parse(dk.slice(0,i)), sh=dk.slice(i+1), so=songOf(sid); if(!day||weekKey(day)!==wk||!so||so.demo||mcSelfAcc(me,so.gid)) return;
    const seat=showSeat(sid,sh,day); /* 這週投過的都補記到共用紀錄 */ if(mcWeek(so)!==wk||got[`${wk}|${sh}|${so.gid}`]||seat>=3) return; const c=giveMcCard(so.gid,sh); if(!c) return; const g=groupOf(so.gid), x=SHOWS.find(z=>z.id===sh); L=L||S.get(K.notifs,[]);
    L.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,group:so.gid,text:`你是這週 ${x?x.name:""} 最早幫 ${g?g.name:""} 投票的粉絲之一，送你一張公放卡`,ts:Date.now()}); });
  if(L){ S.set(K.notifs,L.slice(0,100)); S.set(K.unread,"1"); } }
/* 粉絲那邊：打開 App 時看有沒有補發給自己的，有就給卡、通知 */
function mcGrantRun(){ try{ mcHeal(); }catch(e){} try{ const s=session(); if(!s||s.role!=="fan") return; const me=myEmail(), G=(S.get(MCG,[])||[]).filter(x=>x.em===me); if(!G.length) return; const got=S.get(K.mcGot,{}); let L=null;
  G.forEach(x=>{ if(got["g:"+x.id]) return; const c=giveMcCard(x.gid,x.sh,"g:"+x.id); if(!c) return; L=L||S.get(K.notifs,[]); const g=groupOf(x.gid), sh=SHOWS.find(z=>z.id===x.sh);
    L.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,group:x.gid,text:`你是 ${sh?sh.name:""} 最早幫 ${g?g.name:""} 投票的粉絲之一，送你一張公放卡`,ts:Date.now()}); });
  if(L){ S.set(K.notifs,L.slice(0,100)); S.set(K.unread,"1"); } }catch(e){} }

/* 12/15 動態卡：按住 0.35 秒卡面開始動，放開就停 */
const motRe=()=>{ const sc=layer.querySelector(".tiei-body,.ae-body"), y=sc?sc.scrollTop:0; if(layer.querySelector(".ae")) openAlbumEditor(ui.aeId); else if(layer.querySelector(".art-alb")) artAlbumsSheet(); else sbRe(); const b=layer.querySelector(".tiei-body,.ae-body"); if(b) b.scrollTop=y; };
/* 12/15 動態小卡可以裁剪：存 cr={cx,cy,z}（照片中心點 0~1、放大倍率），播放時照這個位置擺；沒裁過的照舊置中填滿 */
const MOT_R=5.5/8.5;
function motFit(el,box,cr,mw,mh){ if(!mw||!mh) return; const W=box.clientWidth, H=box.clientHeight||W/MOT_R, R=W/H, cw0=Math.min(1,R*mh/mw), z=Math.max(1,(cr&&cr.z)||1), cw=cw0/z, ch=cw*mw/(R*mh);
  const cx=Math.max(cw/2,Math.min(1-cw/2,cr&&cr.cx!=null?cr.cx:.5)), cy=Math.max(ch/2,Math.min(1-ch/2,cr&&cr.cy!=null?cr.cy:.5)), ew=W/cw, eh=ew*mh/mw;
  Object.assign(el.style,{position:"absolute",width:ew+"px",height:eh+"px",left:(-(cx-cw/2)*ew)+"px",top:(-(cy-ch/2)*eh)+"px",maxWidth:"none",objectFit:"fill"}); return {cx,cy,cw,ch}; }
function motCrop(file){ return new Promise(done=>{ const url=URL.createObjectURL(file), gif=/gif$/i.test(file.type)||/\.gif$/i.test(file.name), cr={cx:.5,cy:.5,z:1};
  const w=document.createElement("div"); w.className="mcr"; w.setAttribute("role","dialog"); w.setAttribute("aria-label","裁剪動態");
  w.innerHTML=`<header class="crp-h"><button class="crp-x" type="button">取消</button><b>裁剪動態</b><button class="crp-ok" type="button">完成</button></header>
    <div class="mcr-st"><div class="mcr-fr">${gif?`<img alt="" src="${url}">`:`<video src="${url}" playsinline muted loop autoplay preload="auto" disablepictureinpicture disableremoteplayback></video>`}</div></div>
    <div class="mcr-z"><span>縮放</span><input type="range" min="1" max="4" step=".01" value="1"></div><p class="mcr-tip">拖曳移動位置，雙指或滑桿放大縮小</p>`;
  document.body.appendChild(w); const fr=w.querySelector(".mcr-fr"), md=fr.firstElementChild, rg=w.querySelector("input");
  let mw=0, mh=0, k=null; const paint=()=>{ k=motFit(md,fr,cr,mw,mh); if(k){ cr.cx=k.cx; cr.cy=k.cy; } };
  const meta=()=>{ mw=md.videoWidth||md.naturalWidth; mh=md.videoHeight||md.naturalHeight; paint(); };
  if(gif){ md.onload=meta; if(md.complete) meta(); } else { md.addEventListener("loadedmetadata",meta); md.play&&md.play().catch(()=>{}); }
  const P=new Map(); let g0=null; const begin=()=>{ const v=[...P.values()]; g0=v.length>=2?{d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y),z:cr.z}:v.length?{x:v[0].x,y:v[0].y,cx:cr.cx,cy:cr.cy}:null; };
  fr.addEventListener("pointerdown",e=>{ fr.setPointerCapture(e.pointerId); P.set(e.pointerId,{x:e.clientX,y:e.clientY}); begin(); });
  fr.addEventListener("pointermove",e=>{ if(!P.has(e.pointerId)||!g0||!k) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); const v=[...P.values()];
    if(v.length>=2&&g0.d){ cr.z=Math.max(1,Math.min(4,g0.z*Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)/g0.d)); rg.value=cr.z; }
    else if(v.length===1&&g0.x!=null){ cr.cx=g0.cx-(v[0].x-g0.x)/fr.clientWidth*k.cw; cr.cy=g0.cy-(v[0].y-g0.y)/fr.clientHeight*k.ch; } paint(); });
  const up=e=>{ P.delete(e.pointerId); begin(); }; fr.addEventListener("pointerup",up); fr.addEventListener("pointercancel",up);
  rg.addEventListener("input",()=>{ cr.z=+rg.value; paint(); });
  const end=v=>{ try{ md.pause&&md.pause(); }catch(e){} w.remove(); URL.revokeObjectURL(url); done(v); };
  w.querySelector(".crp-x").onclick=()=>end(null); w.querySelector(".crp-ok").onclick=()=>end({cx:+cr.cx.toFixed(4),cy:+cr.cy.toFixed(4),z:+cr.z.toFixed(3)}); }); }
function motArm(aid,pid){ const m=motOf(aid,pid), host=layer.querySelector(".s3"), f=layer.querySelector(".s3-f"); ui.motLp=0; if(!m||!m.m||!host||!f) return;
  f.insertAdjacentHTML("beforeend",`<div class="s3-mot">${m.gif?`<img alt="">`:`<video playsinline muted loop preload="auto" disablepictureinpicture disableremoteplayback></video>`}</div>`); const wr=f.querySelector(".s3-mot"), v=wr.firstElementChild; let src="";
  const fit=()=>motFit(v,wr,m.cr,v.videoWidth||v.naturalWidth,v.videoHeight||v.naturalHeight); v.addEventListener(m.gif?"load":"loadedmetadata",fit);
  let GF, gp=null; mediaSrc(m.m).then(u=>{ if(u&&v.isConnected){ src=u; v.src=u; if(m.gif) gifLoad(u).then(G=>{ GF=G; }); } }).catch(()=>{});
  if(m.gif){ v.play=()=>{ if(src){ v.src=""; v.src=src; } return Promise.resolve(); }; v.pause=()=>{}; }   /* GIF：每次按住都從頭播 */
  /* 12/15 修：有 3D 的手機，卡是畫在 3D 畫布上的，以前影片放在底下的 CSS 卡上 → 被 3D 畫布蓋住，按住看起來不會動。
     現在 3D 卡直接把卡面換成影片；GIF 沒辦法貼到 3D 上，按住時先把 3D 畫布藏起來、露出 CSS 卡播 GIF */
  const gl=()=>ui.s3&&ui.s3.gl&&ui.s3.mot?ui.s3:null, cvs=()=>host.querySelector("canvas");
  let glOn=false, cvHid=false;
  const glStart=()=>{ const g=gl(); if(!g) return; if(!m.gif){ let n=0; const go=()=>{ if(!on||glOn) return; if(v.readyState>=2&&v.videoWidth) glOn=g.mot.play(v,m.cr); if(!glOn&&n++<60) setTimeout(go,80); }; go(); }   /* 影片剛跳回開頭時還沒準備好：等它準備好再換（最多等約 5 秒） */
    else { const go=n=>{ if(!on||glOn) return; if(GF){ if(!gp) gp=gifPlayer(GF,()=>{ const g2=gl(); g2&&g2.mot.frame(); }); gp.start(); glOn=g.mot.play(gp.cv,m.cr); if(!glOn) gp.stop(); }
        if(!glOn&&GF===undefined&&n<40) setTimeout(()=>go(n+1),80); else if(!glOn){ const c=cvs(), ob=host.querySelector(".s3-obj"); if(c&&ob){ ob.style.display=""; c.style.opacity="0"; cvHid=true; } } }; go(0); } };   /* 12/18 GIF 也貼到 3D 卡正面播（自己解 GIF 畫到畫布上）；解不開才退回平面卡 */
  const glStop=()=>{ const g=gl(); if(gp) gp.stop(); if(glOn&&g) g.mot.stop(); glOn=false; if(cvHid){ const c=cvs(), ob=host.querySelector(".s3-obj"); if(c) c.style.opacity=""; if(ob) ob.style.display="none"; cvHid=false; } };
  let tm=0, x0=0, y0=0, on=false; const stop=()=>{ clearTimeout(tm); if(on){ on=false; wr.classList.remove("on"); glStop(); try{ v.pause(); }catch(e){} } };
  host.addEventListener("pointerdown",e=>{ x0=e.clientX; y0=e.clientY; clearTimeout(tm); tm=setTimeout(()=>{ on=true; ui.motLp=1; try{ v.currentTime=0; }catch(_){} v.play().catch(()=>{}); fit(); wr.classList.add("on"); glStart(); try{ navigator.vibrate&&navigator.vibrate(8); }catch(_){} },350); });
  host.addEventListener("pointermove",e=>{ if(!on&&Math.hypot(e.clientX-x0,e.clientY-y0)>10) clearTimeout(tm); });
  ["pointerup","pointercancel","pointerleave"].forEach(t=>host.addEventListener(t,stop));
  host.addEventListener("contextmenu",e=>e.preventDefault()); }
