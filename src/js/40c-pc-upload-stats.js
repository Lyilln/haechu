/* 12/18 她：後台要看得到各個藝人放了多少張小卡、長什麼樣子
   ・只算「進得了小卡單抽卡池」的卡：專輯小卡、公放卡、聖誕限定、會動的卡（特典、簽售卡不算）
   ・公放卡沒傳的節目會先借用舊的那張 → 借來的不算張數，只算真的傳的
   ・虛擬藝人不列（12/18 她：虛擬藝人的不用）
   ・每位成員一排：四種各幾張＋卡面縮圖，點縮圖看正反面；一張都沒放的也列出來 */
function pcupData(){ const G=[], CAT=(aid,pid,def)=>{ try{ if(motOf(aid,pid)) return "mo"; }catch(e){} return def; };
  GROUPS.filter(g=>!g.npc).forEach(g=>{ const ms=(grpMembers(g.id)||[]).filter(m=>MEMBERS[m]), rows={}, row=m=>rows[m||""]||(rows[m||""]={mid:m||"",c:{cl:0,al:0,mc:0,xm:0,mo:0},L:[]});
    ms.forEach(row);
    const add=(a,p,def,lab)=>{ const f=PCI[`ph|${a.id}|${p.id}|f`]; if(!f) return; const k=CAT(a.id,p.id,def), r=row(p.mid&&MEMBERS[p.mid]?p.mid:""); r.c[k]++; r.L.push({k,f,b:PCI[`ph|${a.id}|${p.id}|b`]||"",lab:lab+(sigOf(a.id,p.id)?"・SIGNATURE":""),ts:p.ts||0}); };
    getAlbums().filter(a=>a.gid===g.id).forEach(a=>{ (a.vers||[]).forEach(v=>(v.inc||[]).forEach(it=>{ if(it.k&&it.k!=="pc"&&it.k!=="polaroid") return; (it.pool||[]).forEach(p=>add(a,p,"al",`${a.title||"專輯"}・${v.name||""}`)); }));
      (a.ex||[]).forEach(it=>{ if(it.rule!=="mc"||(it.k&&it.k!=="pc"&&it.k!=="polaroid")) return; (it.pool||[]).forEach(p=>add(a,p,"mc",`${a.title||"專輯"}・${it.name||"公放卡"}`)); }); });
    try{ const ma=mcAlb(g.id); ma&&ma.ex.forEach(it=>(it.pool||[]).forEach(p=>add(ma,p,"mc",it.name||"公放卡"))); }catch(e){}
    try{ const ca=clAlb(g.id); ca&&ca.ex.forEach(it=>it.pool.forEach(p=>add(ca,p,"cl",`COLLECTION Vol.${it.vol}・${CL_TY[p.ty]||""}${p.rar&&p.rar!=="n"?"・"+CL_RAR[p.rar]:""}`))); }catch(e){}
    try{ const ha=chAlb(g.id); ha&&ha.ex.forEach(it=>it.pool.forEach(p=>add(ha,p,"cl",`${it.name.replace("ARCHIVE・","")}・${CL_TY[p.ty]||""}${p.rar&&p.rar!=="n"?"・"+CL_RAR[p.rar]:""}`))); }catch(e){}
    try{ const sa=ssAlb(g.id); sa&&sa.ex.forEach(it=>it.pool.forEach(p=>add(sa,p,"xm",ssName(it.ss)))); }catch(e){}
    try{ const xa=xmAlb(g.id); xa&&xa.ex[0].pool.forEach(p=>add(xa,p,"xm",p.xmas?"2026 冬季限定・聖誕":"2026 冬季限定")); }catch(e){}
    const R=Object.values(rows).filter(r=>r.mid||r.L.length), n=R.reduce((s,r)=>s+r.L.length,0); G.push({g,R,n}); });
  return G; }
function viewPcUp(){ const G=pcupData(), K4=["cl","al","mc","xm","mo"], tot={cl:0,al:0,mc:0,xm:0,mo:0}; G.forEach(x=>x.R.forEach(r=>K4.forEach(k=>tot[k]+=r.c[k]))); const N=K4.reduce((s,k)=>s+tot[k],0);
  const f=ui.pcupF||"", nm=r=>r.mid?(MEMBERS[r.mid].name||artName(r.mid)):"團體";
  const card=(r,g)=>{ const L=r.L.filter(c=>!f||c.k===f), n=r.L.length;
    return `<div class="pu-m${n?"":" zero"}"><div class="pu-mh"><b>${esc(nm(r))}</b><span class="pu-n">${n?`${n} 張`:"還沒放"}</span></div>
      ${n?`<div class="pu-ch">${K4.map(k=>r.c[k]?`<span class="k-${k}"><i></i>${RW_NM[k]} ${r.c[k]}</span>`:"").join("")}</div>`:""}
      ${L.length?`<div class="pu-th" data-noswipe="1">${L.map((c,i)=>`<button class="pu-c k-${c.k}" data-a="pcupV" data-v="${esc(g.id)}|${esc(r.mid)}|${r.L.indexOf(c)}" aria-label="${esc(nm(r))} ${RW_NM[c.k]}"><img src="${c.f}" alt="" loading="lazy"><i></i></button>`).join("")}</div>`:""}</div>`; };
  return `<main class="page pcup">
    <div class="rp-h"><b>卡池裡全部的卡</b><span>${N} 張・${G.filter(x=>x.n).length} 團有放</span></div>
    <div class="pu-f" role="group" aria-label="只看哪一種">${[["","全部",N]].concat(K4.map(k=>[k,RW_NM[k],tot[k]])).map(([k,lb,n])=>`<button class="${f===k?"on":""} ${k?"k-"+k:""}" data-a="pcupF" data-v="${k}">${k?"<i></i>":""}${lb}<em>${n}</em></button>`).join("")}</div>
    <p class="rp-note">只算抽得到的卡（COLLECTION、專輯小卡、公放卡、冬季限定、會動的卡），特典和簽售卡不算。公放卡還沒傳的節目會先借舊的那張，借的不算張數。點卡面看正反面。</p>
    ${G.slice().sort((a,b)=>b.n-a.n).map(x=>`<section class="pu-g"><div class="pu-gh"><b>${esc(x.g.name)}</b><span>${x.n} 張</span></div>${x.R.map(r=>card(r,x.g)).join("")}</section>`).join("")}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="pcupF"],[data-a="pcupV"]'); if(!t) return; e.stopImmediatePropagation();
  if(t.dataset.a==="pcupF"){ ui.pcupF=t.dataset.v; const y=window.scrollY; render(); window.scrollTo(0,y); return; }
  const [gid,mid,i]=t.dataset.v.split("|"), x=pcupData().find(q=>q.g.id===gid), r=x&&x.R.find(q=>q.mid===mid), c=r&&r.L[+i]; if(!c) return;
  const d=document.createElement("div"); d.className="pu-ov"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","小卡正反面");
  d.innerHTML=`<div class="pu-ovi"><div class="pu-two"><figure><img src="${c.f}" alt=""><figcaption>正面</figcaption></figure><figure>${c.b?`<img src="${c.b}" alt="">`:`<span class="pu-nob">沒有放背面</span>`}<figcaption>背面</figcaption></figure></div>
    <p><b class="k-${c.k}"><i></i>${RW_NM[c.k]}</b>${esc((r.mid?MEMBERS[r.mid].name:x.g.name)||"")}・${esc(c.lab)}</p><button data-x="1">關閉</button></div>`;
  d.addEventListener("click",ev=>{ if(ev.target===d||ev.target.closest("[data-x]")) d.remove(); }); document.body.appendChild(d); },true);
