/* 12/18 她：管理員後台能自己決定發多少小卡單抽券、發給誰（跟「全部帳號各發 15 張」那顆按鈕是兩回事，分開放）
   ・發券紀錄跟全部發的放在同一張表（daisuki_rw_drop），多一個 to（名單，小寫帳號）和 why（原因，對方會看到）
   ・對方打開 App 自己領，每一批只領一次；60 天內沒打開就領不到 */
const rgAccts=()=>Object.keys(ACCOUNTS||{}).filter(e=>{ const a=ACCOUNTS[e]||{}; return e&&!(typeof isDemoAcct==="function"&&isDemoAcct(e))&&!(a.member&&MEMBERS[a.member]&&MEMBERS[a.member].npc); })
  .map(e=>{ const a=ACCOUNTS[e]||{}; return {e:String(e).toLowerCase(),nm:(typeof realName==="function"&&realName(e))||a.name||String(e).replace(/@.*$/,""),k:typeof acKind==="function"?acKind(e,a):""}; })
  .sort((x,y)=>String(x.nm).localeCompare(String(y.nm)));
function viewRwGive(){ ui.rgN=ui.rgN||1; ui.rgSel=ui.rgSel||{}; const all=!!ui.rgAll, L=rgAccts(), D=(S.get(RWDROP,[])||[]).filter(Boolean).slice().reverse(), md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
  const nSel=L.filter(x=>ui.rgSel[x.e]).length;
  return `<main class="page rwg">
    <section class="rg-card">
      <div class="rg-lb">每人幾張小卡單抽券</div>
      <div class="rg-st"><button data-a="rgN" data-v="-1" aria-label="少一張">−</button><b id="rgN">${ui.rgN}</b><button data-a="rgN" data-v="1" aria-label="多一張">＋</button><div class="rg-qk">${[1,5,10,15].map(n=>`<button data-a="rgSet" data-v="${n}">${n}</button>`).join("")}</div></div>
      <div class="rg-lb">發給誰</div>
      <div class="rg-sg"><button class="${all?"on":""}" data-a="rgAll" data-v="1">全部帳號</button><button class="${all?"":"on"}" data-a="rgAll" data-v="0">選人</button></div>
      ${all?`<p class="rg-tip">全部 ${L.length} 個帳號都會收到（虛擬藝人不算）</p>`:`<input class="rg-q" id="rgQ" placeholder="搜尋名字或帳號" autocomplete="off">
      <div class="rg-l">${L.map(x=>`<button class="rg-r${ui.rgSel[x.e]?" on":""}" data-a="rgPick" data-v="${esc(x.e)}" data-s="${esc((x.nm+" "+x.e).toLowerCase())}"><i class="rg-cb" aria-hidden="true"></i><span>${esc(x.nm)}<small>${esc(x.e.replace(/@.*$/,""))}</small></span><em>${esc(acKindLb[x.k]||"")}</em></button>`).join("")}</div>`}
      <div class="rg-lb">原因（對方會看到，可不填）</div>
      <input class="rg-q" id="rgWhy" maxlength="30" placeholder="例如：活動第一名獎勵" value="${esc(ui.rgWhy||"")}" autocomplete="off">
      <button class="rg-go" data-a="rgGo" id="rgGo">${all?`發給全部帳號，每人 ${ui.rgN} 張`:nSel?`發給 ${nSel} 個人，每人 ${ui.rgN} 張`:"先選要發給誰"}</button>
    </section>
    <div class="rp-h"><b>發券紀錄</b><span>${D.length} 次</span></div>
    <div class="rg-log">${D.map(d=>`<div class="rg-lr"><b>${md(d.ts)}・每人 ${d.n||1} 張</b><span>${Array.isArray(d.to)?`${d.to.length} 個人：${esc(d.to.slice(0,4).map(e=>{ const x=L.find(q=>q.e===e); return x?x.nm:e.replace(/@.*$/,""); }).join("、"))}${d.to.length>4?"…":""}`:"全部帳號"}</span>${d.why?`<small>${esc(d.why)}</small>`:""}</div>`).join("")||`<p class="rp-empty">還沒有發過</p>`}</div></main>`; }
const rgBtn=()=>{ const b=document.getElementById("rgGo"); if(!b) return; const n=Object.keys(ui.rgSel||{}).filter(e=>ui.rgSel[e]).length; b.textContent=ui.rgAll?`發給全部帳號，每人 ${ui.rgN} 張`:n?`發給 ${n} 個人，每人 ${ui.rgN} 張`:"先選要發給誰"; const q=document.getElementById("rgN"); if(q) q.textContent=ui.rgN; };
document.addEventListener("input",e=>{ if(e.target.id==="rgQ"){ const q=e.target.value.trim().toLowerCase(); document.querySelectorAll(".rg-r").forEach(r=>{ r.hidden=!!q&&!r.dataset.s.includes(q); }); } if(e.target.id==="rgWhy") ui.rgWhy=e.target.value; });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="rg"]'); if(!t||!["rgN","rgSet","rgAll","rgPick","rgGo"].includes(t.dataset.a)) return; e.stopImmediatePropagation(); e.preventDefault(); const a=t.dataset.a;
  if(a==="rgN"){ ui.rgN=Math.max(1,Math.min(50,(ui.rgN||1)+(+t.dataset.v))); rgBtn(); return; }
  if(a==="rgSet"){ ui.rgN=+t.dataset.v; rgBtn(); return; }
  if(a==="rgAll"){ ui.rgAll=t.dataset.v==="1"; const y=window.scrollY; render(); window.scrollTo(0,y); return; }
  if(a==="rgPick"){ const k=t.dataset.v; ui.rgSel[k]=!ui.rgSel[k]; t.classList.toggle("on",!!ui.rgSel[k]); rgBtn(); return; }
  if(a==="rgGo"){ const to=ui.rgAll?null:Object.keys(ui.rgSel||{}).filter(k=>ui.rgSel[k]), n=ui.rgN||1, why=String(ui.rgWhy||"").trim().slice(0,30); if(to&&!to.length){ toast("先選要發給誰"); return; }
    ask(`${to?`發給 ${to.length} 個人`:"發給全部帳號"}，每人 ${n} 張小卡單抽券？\n對方打開 App 時自己領，每人只領一次。發出去不會收回。`,()=>{
      const d={id:"d"+Date.now().toString(36),type:"gacha",n,why:why||"管理員送的",ts:Date.now(),end:Date.now()+60*864e5,...(to?{to}:{})};
      Promise.resolve(mkEdit(RWDROP,v=>{ const L=Array.isArray(v)?v.slice():[]; L.push(d); return {v:L}; })).then(()=>{ rwdFeed(d); toast("發出去了"); ui.rgSel={}; ui.rgWhy=""; const y=window.scrollY; render(); window.scrollTo(0,y); }); },{title:"發小卡單抽券",ok:"發"}); } },true);
