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
const clList=gid=>{ const L=(S.get(COLL,{})||{})[gid]; return Array.isArray(L)?L:[]; };
function clAlb(gid){ const g=groupOf(gid); if(!g) return null; const L=clList(gid), now=clVolNow(), vs=[...new Set([now,...L.map(x=>x.vol)])].sort((a,b)=>b-a);
  return {id:"cl_"+gid,gid,title:"PHOTOCARD COLLECTION",ord:"COLLECTION",sys:1,ts:0,vers:[],ex:vs.map(n=>({id:"v"+n,rule:"cl",vol:n,name:`${n<now?"ARCHIVE・":""}Vol.${n}・${clVolMonth(n)} 月號`,w:5.5,h:8.5,
    pool:L.filter(x=>x.vol===n).map(x=>({id:x.id,mid:x.mid,ty:x.ty,rar:x.rar,sp:x.rar==="sp"||x.rar==="hd"?1:0,hd:x.rar==="hd"?1:0}))}))}; }
function clEdit(gid,fn){ return mkEdit(COLL,v=>{ const o={...(v||{})}, L=(Array.isArray(o[gid])?o[gid]:[]).map(x=>({...x})); if(fn(L)===false) return false; o[gid]=L; return {v:o,out:1}; }); }
/* 這位成員這期還能放幾張 */
const clLeft=(gid,mid,vol)=>{ const L=clList(gid).filter(x=>x.mid===mid&&x.vol===vol); return {n:CL_MAX.n-L.filter(x=>x.rar!=="hd").length,hd:CL_MAX.hd-L.filter(x=>x.rar==="hd").length}; };

/* ---------- 小卡管理頁（藝人：專輯・小卡） ---------- */
const CM_TABS=[["cl","COLLECTION"],["xm","冬季限定"],["mc","公放卡"],["al","專輯"]];
function cmTile(aid,iid,p,sub){ const f=PCI[`ph|${aid}|${p.id}|f`]||(p.base?PCI[`ph|${aid}|${p.base}|f`]:""), own=!!PCI[`ph|${aid}|${p.id}|f`], tg=[];
  if(motOf(aid,p.id)) tg.push("動態"); if(sigOf(aid,p.id)) tg.push("簽名"); if(p.xmas) tg.push("聖誕"); if(p.rar==="sp") tg.push("SPECIAL"); if(p.rar==="hd") tg.push("HIDDEN");
  return `<button class="km-t${own?"":" empty"}" data-a="cmEd" data-k="${aid}|${iid}|${p.id}" aria-label="${esc((MEMBERS[p.mid]||{}).name||"")} ${esc(sub||"")}">${f?`<img src="${f}" alt="" loading="lazy">`:`<span class="km-ph">＋<small>放照片</small></span>`}
    ${tg.length?`<span class="km-tg">${tg.map(x=>`<em>${x}</em>`).join("")}</span>`:""}${sub?`<i class="km-sub">${esc(sub)}</i>`:""}<b class="km-nm">${esc(p.mid&&MEMBERS[p.mid]?artName(p.mid,"feed"):"")}</b></button>`; }
function artAlbumsSheet(){ ui.itPv=null; const s=session()||{}, gid=(MEMBERS[s.member]||{}).group; if(!gid) return; ui.albG=gid;
  const tab=CM_TABS.some(t=>t[0]===ui.cmTab)?ui.cmTab:"cl", ms=[...new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m]))], fm=ms.includes(ui.cmM)?ui.cmM:"", me=ms.includes(s.member)?s.member:ms[0]||"", who=fm||me, okM=p=>!fm||p.mid===fm;
  const sc=layer.querySelector(".art-alb .tiei-body"), y=sc?sc.scrollTop:0, same=!!layer.querySelector(`.art-alb[data-tab="${tab}"]`);
  let body="";
  if(tab==="cl"){ const a=clAlb(gid), n=clVolNow(), it=a.ex.find(e=>e.vol===n), lf=clLeft(gid,who,n), d=new Date(clVolEnd(n)-1);
    body=`<div class="km-q"><div><b>Vol.${n}・${clVolMonth(n)} 月號</b><small>到 ${d.getMonth()+1}/${d.getDate()}，月底這期就關了</small></div><div class="km-left"><small>${esc(artName(who,"feed"))} 這期還能放</small><b>${Math.max(0,lf.n)}<i>張</i>＋HIDDEN ${Math.max(0,lf.hd)}</b></div></div>
      <div class="km-g">${it.pool.filter(okM).map(p=>cmTile(a.id,it.id,p,CL_TY[p.ty]||"")).join("")}${lf.n+lf.hd>0?`<button class="km-t km-add" data-a="clAdd" data-g="${gid}" data-v="${who}"><span class="km-ph">＋<small>新增一張</small></span><b class="km-nm">${esc(artName(who,"feed"))}</b></button>`:""}</div>
      ${a.ex.some(e=>e.vol<n&&e.pool.length)?`<div class="km-h">ARCHIVE<small>關掉的期數，抽不到了，粉絲手上的卡照常保留</small></div>${a.ex.filter(e=>e.vol<n&&e.pool.length).map(e=>`<div class="km-vh">Vol.${e.vol}・${clVolMonth(e.vol)} 月號</div><div class="km-g">${e.pool.filter(okM).map(p=>cmTile(a.id,e.id,p,CL_TY[p.ty]||"")).join("")}</div>`).join("")}`:""}`; }
  else if(tab==="xm"){ const xa=xmAlb(gid), xp=xa?xa.ex[0].pool:[];
    body=xmCardOn()?`<div class="km-q"><div><b>2026 WINTER SEASON</b><small>到 2/28；標「聖誕」的只到 12/26</small></div></div>
      <div class="km-g">${xp.filter(okM).map(p=>cmTile(xa.id,"xm26",p,"")).join("")}<button class="km-t km-add" data-a="xmcAdd" data-g="${gid}" data-v="${who}"><span class="km-ph">＋<small>新增一張</small></span><b class="km-nm">${esc(artName(who,"feed"))}</b></button></div>`
      :`<p class="km-none">冬季限定已經結束了</p>`; }
  else if(tab==="mc"){ const mc=mcAlb(gid), sh=SHOWS.some(x=>x.id===ui.mcSh)?ui.mcSh:SHOWS[0].id, e=mc&&mc.ex.find(q=>q.show===sh);
    body=`<div class="km-q"><div><b>公放卡 <span class="mc-must ${mcDone(gid)?"ok":""}">${mcDone(gid)?"✓ 已放好":"必放"}</span></b><small>每個打歌節目各一款，每位成員一張</small></div></div>
      <div class="chips wrap mc-shs">${SHOWS.map(x=>`<button class="chip ${x.id===sh?"on":""}" data-a="cmSh" data-v="${x.id}">${esc(x.name)}${mcDone(gid,x.id)?" ✓":""}</button>`).join("")}</div>
      <div class="km-g">${(e?e.pool:[]).filter(okM).map(p=>cmTile(mc.id,e.id,p,"")).join("")}</div>
      <details class="km-rule"><summary>公放卡怎麼發</summary><ul><li>新歌 MV 公開那一週是宣傳週（不排名），下一週起連續 4 個打歌週。</li><li>只在出道／回歸後的第一個打歌週發：每個節目最先投票的 3 位粉絲各拿 1 張，同一位粉絲同一個節目只拿 1 張。</li><li>還沒傳的節目，粉絲會先拿到你們之前傳的那款；背面沒放就用預設卡背。</li></ul></details>
      ${isAdminAcct()?`<button class="btn btn-soft btn-block" data-a="mcGrantOpen" style="margin-top:12px">補發公放卡給之前投票的粉絲</button>`:""}`; }
  else { const L=getAlbums().filter(a=>a.gid===gid);
    body=`<p class="ae-tip">有出實體專輯（迷你、正規…）再新增；單曲、數位單曲出道不用放，只要放公放卡就好。</p>
      <section class="card studio">${L.map(a=>`<div class="leak-row"><span>《${esc(a.title)}》<small>${esc(a.ord)}・${a.vers.length} 個版本</small></span><span style="display:flex;gap:6px"><button class="btn btn-soft btn-sm" data-a="albDel" data-v="${a.id}">刪除</button><button class="btn btn-main btn-sm" data-a="aeOpen" data-v="${a.id}">編輯</button></span></div>`).join("")||`<p class="me-none">還沒有專輯</p>`}
      <button class="btn btn-soft btn-block" data-a="aeNew" style="margin-top:8px">＋ 新增專輯</button></section>`; }
  setLayer(`<div class="tiei art-alb" data-tab="${tab}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>我的小卡</b><span class="sh-sp"></span></header>
    <div class="km-tabs" role="tablist">${CM_TABS.map(([k,n])=>`<button role="tab" class="${k===tab?"on":""}" aria-selected="${k===tab}" data-a="cmTab" data-v="${k}">${n}</button>`).join("")}</div>
    ${tab!=="al"&&ms.length>1?`<div class="km-ms" data-noswipe="1"><button class="${fm?"":"on"}" data-a="cmM" data-v="">全部</button>${ms.map(m=>`<button class="${fm===m?"on":""}" data-a="cmM" data-v="${m}">${esc(artName(m,"feed"))}</button>`).join("")}</div>`:""}
    <div class="tiei-body">${body}</div></div>`);
  if(same&&y){ const n2=layer.querySelector(".art-alb .tiei-body"); if(n2) n2.scrollTop=y; }   /* 改了東西重畫：留在原本捲到的地方 */
  if(ui.cmEd) cmEdOpen(ui.cmEd); }

/* ---------- 單張設定（從下面滑上來） ---------- */
function cmEdOpen(k){ const [aid,iid,pid]=String(k).split("|"), a=albumOf(aid), it=a&&(a.ex||[]).find(e=>e.id===iid), p=it&&(it.pool||[]).find(q=>q.id===pid);
  let d=document.getElementById("cmEd"); if(!p){ if(d) d.remove(); ui.cmEd=null; return; } ui.cmEd=k;
  const fresh=!d; if(!d){ d=document.createElement("div"); d.id="cmEd"; d.className="km-ed"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","小卡設定"); document.body.appendChild(d); }
  const gid=a.gid, cl=aid.startsWith("cl_"), xm=aid.startsWith("xm_"), up=!!PCI[`ph|${aid}|${pid}|f`], mo=motOf(aid,pid), sg=sigOf(aid,pid), cid=`it|${aid}|${iid}|${pid}`;
  const series=cl?`COLLECTION Vol.${it.vol}・${clVolMonth(it.vol)} 月號`:xm?"2026 WINTER SEASON":it.name||"";
  const lf=cl?clLeft(gid,p.mid,it.vol):null, canR=r=>!cl||p.rar===r||(r==="hd"?lf.hd>0:(p.rar==="hd"?lf.n>0:true));
  d.innerHTML=`<i class="km-dim" data-x="1"></i><div class="km-sh${fresh?" in":""}"><i class="km-gr" aria-hidden="true"></i>
    <div class="km-top"><div class="km-cards">${upCell(`ph|${aid}|${pid}|f`,"正面","5.5/8.5")}${upCell(`ph|${aid}|${pid}|b`,"背面","5.5/8.5")}</div>
      <div class="km-info"><b>${esc(p.mid&&MEMBERS[p.mid]?artName(p.mid,"feed"):(groupOf(gid)||{}).name||"")}</b><small>${esc(series)}</small><p>點卡面換照片${xm||cl?"":"・背面可以不放"}</p></div></div>
    ${cl?`<div class="km-lb">照片類型</div><div class="km-seg n4">${Object.keys(CL_TY).map(t=>`<button class="${p.ty===t?"on":""}" data-a="clTy" data-g="${gid}" data-k="${pid}" data-v="${t}">${CL_TY[t]}</button>`).join("")}</div>
      <div class="km-lb">稀有度</div><div class="km-seg n3">${Object.keys(CL_RAR).map(r=>`<button class="${(p.rar||"n")===r?"on":""}" data-a="clRar" data-g="${gid}" data-k="${pid}" data-v="${r}" ${canR(r)?"":"disabled"}>${CL_RAR[r]}</button>`).join("")}</div>`:""}
    <div class="km-tgl"><span>SIGNATURE<small>卡面有簽名</small></span><button class="km-sw${sg?" on":""}" data-a="pcSig" data-k="${aid}|${pid}" role="switch" aria-checked="${sg}" aria-label="SIGNATURE"></button></div>
    ${xm?`<div class="km-tgl"><span>聖誕<small>只到 12/26</small></span><button class="km-sw${p.xmas?" on":""}" data-a="xmcXmas" data-g="${gid}" data-v="${pid}" role="switch" aria-checked="${!!p.xmas}" aria-label="聖誕"></button></div>`:""}
    <div class="km-tgl"><span>動態<small>${mo?"按住卡會播":"影片或 GIF"}</small></span>${mo?`<span class="km-mo"><button data-a="pcMot" data-k="${aid}|${pid}">換一段</button><button data-a="pcMotDel" data-k="${aid}|${pid}">拿掉</button></span>`:`<button class="km-sw" data-a="pcMot" data-k="${aid}|${pid}" role="switch" aria-checked="false" aria-label="動態"></button>`}</div>
    <div class="km-act"><button class="p" data-a="cmPv" data-v="${cid}" ${up?"":"disabled"}>看效果</button>${(cl||xm)&&!up?`<button data-a="${cl?"clDel":"xmcDel"}" data-g="${gid}" data-v="${pid}" data-k="${pid}">拿掉這張</button>`:""}<button data-x="1">好了</button></div></div>`;
  d.onclick=e=>{ if(e.target.closest("[data-x]")){ d.remove(); ui.cmEd=null; } }; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="cm"],[data-a^="cl"]'); if(!t) return; const a=t.dataset.a;
  if(!["cmTab","cmM","cmSh","cmEd","cmPv","clAdd","clTy","clRar","clDel"].includes(a)) return; e.stopImmediatePropagation(); e.preventDefault();
  if(a==="cmTab"){ ui.cmTab=t.dataset.v; ui.cmEd=null; artAlbumsSheet(); return; }
  if(a==="cmM"){ ui.cmM=t.dataset.v; artAlbumsSheet(); return; }
  if(a==="cmSh"){ ui.mcSh=t.dataset.v; artAlbumsSheet(); return; }
  if(a==="cmEd"){ cmEdOpen(t.dataset.k); return; }
  if(a==="cmPv"){ const d=document.getElementById("cmEd"); if(d) d.remove(); ui.cvSid=""; ui.itPv=t.dataset.v; openItemView(t.dataset.v); return; }   /* 看完關掉會回到這頁，設定面板也會自己再打開 */
  const gid=t.dataset.g;
  if(a==="clAdd"){ const mid=t.dataset.v, n=clVolNow(), lf=clLeft(gid,mid,n); if(lf.n+lf.hd<=0){ toast("這期已經放滿了"); return; } const id=(mid||"g")+"_cl"+Date.now().toString(36);
    clEdit(gid,L=>{ const l2=L.filter(x=>x.mid===mid&&x.vol===n); if(l2.filter(x=>x.rar!=="hd").length>=CL_MAX.n&&l2.filter(x=>x.rar==="hd").length>=CL_MAX.hd) return false; L.push({id,mid,vol:n,ty:"selfie",rar:l2.filter(x=>x.rar!=="hd").length>=CL_MAX.n?"hd":"n",ts:Date.now()}); })
      .then(()=>{ ui.cmEd=`cl_${gid}|v${n}|${id}`; artAlbumsSheet(); }); return; }   /* 新增完直接打開那張的設定，不會跳回最上面 */
  if(a==="clTy"||a==="clRar"){ const id=t.dataset.k, v=t.dataset.v; clEdit(gid,L=>{ const x=L.find(q=>q.id===id); if(!x) return false;
      if(a==="clRar"&&v!==x.rar){ const l2=L.filter(q=>q.mid===x.mid&&q.vol===x.vol&&q.id!==id); if(v==="hd"&&l2.filter(q=>q.rar==="hd").length>=CL_MAX.hd) return false; if(v!=="hd"&&x.rar==="hd"&&l2.filter(q=>q.rar!=="hd").length>=CL_MAX.n) return false; }
      x[a==="clTy"?"ty":"rar"]=v; }).then(()=>artAlbumsSheet()); return; }
  if(a==="clDel"){ const id=t.dataset.k; if(PCI[`ph|cl_${gid}|${id}|f`]){ toast("已經傳了圖的不能拿掉（可能已經有粉絲抽到）"); return; } clEdit(gid,L=>{ const i=L.findIndex(q=>q.id===id); if(i<0) return false; L.splice(i,1); }).then(()=>{ ui.cmEd=null; artAlbumsSheet(); }); }
},true);
