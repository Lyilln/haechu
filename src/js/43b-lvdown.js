/* 12/27 她：等級掉了的通知點進去找不到是誰，後台也沒地方看 → 「等級下降」頁：誰、從哪級掉到哪級、複製新名字、改好了
   存在 daisuki_lvdown：{L:[{em,f,t,p,ts}], d:{帳號:處理到什麼時候}}。更新前的那幾次從通知的文字補回來（只讀，不改） */
const lvdRank=c=>{ for(let i=0;i<LV_TBL.length;i++) for(let j=0;j<LV_TBL[i][1].length;j++) if(lvCode(i,j)===c) return i*10+j; return -1; };
function lvdWho(n){ n=String(n||"").trim(); const u=/（@([^）]+)）$/.exec(n); const E=Object.entries(ACCOUNTS); let x=u&&E.find(([e])=>acctUser(e)===u[1]); if(!x){ const b=n.replace(/（@[^）]+）$/,""); x=E.find(([e,a])=>a.name===b||acctUser(e)===b||(a.member&&MEMBERS[a.member]&&artName(a.member,"feed")===b)); } return x?String(x[0]).toLowerCase():""; }
/* 通知分粉絲、藝人、管理三份存 → 這支手機上有的全部找一遍 */
function lvdOld(){ const c=lvdOld.c; if(c&&Date.now()-c.t<5000) return c.L; const L=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf(K.notifs)!==0) continue; const v=localStorage.getItem(k); if(!v||v.indexOf("等級下降")<0) continue; const o=JSON.parse(v); if(Array.isArray(o)) L.push(...o.filter(n=>n&&/^等級下降/.test(n.text||""))); } }catch(e){} lvdOld.c={t:Date.now(),L}; return L; }
function lvdRows(){ const o=S.get(LVD_K,{})||{}, L=(o.L||[]).slice(), D=o.d||{};
  [...(S.get(K.feed,[])||[]),...lvdOld()].forEach(n=>{ const m=/^等級下降：(.+?)\s*從 (\S+) 掉到 (\S+)（現在 ([\d,]+)/.exec((n&&n.text)||""); if(!m) return; const em=lvdWho(m[1]), x={em,nm:em?"":m[1],f:m[2],t:m[3],p:+m[4].replace(/,/g,""),ts:n.ts||0};
    if(!L.some(y=>(y.em||y.nm)===(x.em||x.nm)&&y.f===x.f&&y.t===x.t&&Math.abs(y.ts-x.ts)<36e5)) L.push(x); });
  const G={}; L.forEach(x=>{ const k=x.em||x.nm; if(!k||x.ts<=(D[k]||0)) return; (G[k]=G[k]||[]).push(x); });
  return Object.entries(G).map(([k,l])=>{ l.sort((a,b)=>a.ts-b.ts); const a=ACCOUNTS[k]||{}, z=l[l.length-1], v=ACCOUNTS[k]?acLevel(k,a):null, now=v?v.code:z.t, rf=lvdRank(l[0].f), rn=lvdRank(now); return {k,a,ok:!!ACCOUNTS[k],f:l[0].f,now,p:v?v.p:z.p,ts:z.ts,up:now===l[0].f||(rf>=0&&rn>=rf)}; })
    .filter(x=>!x.up).sort((a,b)=>b.ts-a.ts); }
const lvdN=()=>{ try{ return isAdminAcct()?lvdRows().length:0; }catch(e){ return 0; } };
function viewLvd(){ const L=lvdRows(), tm=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`; };
  return `<main class="page"><p class="reach" style="margin:4px 2px 12px">等級掉了的人會出現在這裡。去群組改好名字後，按「改好了」。</p>${L.map(x=>{ const nm=String(x.a.name||"").replace(/^\S+\s+/,m=>/[\u{1D400}-\u{1D7FF}○¢¥€£$♦◆♛♔◈💎Λ]/u.test(m)?"":m).trim()||x.k, m=x.a.member&&MEMBERS[x.a.member]?artName(x.a.member,"feed"):nm, nn=x.now+" "+m;
    return `<section class="card lvd"><button class="lvd-h" ${x.ok?`data-a="acEdit" data-v="${esc(x.k)}"`:"disabled"}><span><b>${esc(realName(x.k)||m)}</b><small>${x.ok?`@${esc(acctUser(x.k))}・${esc(m)}`:""}</small></span>${x.ok?UI_S.chev:""}</button>
      <p class="lvd-l"><b>${esc(x.f)}</b><i>→</i><b class="dn">${esc(x.now)}</b><small>現在 ${fmt(x.p)} 積分・${tm(x.ts)}</small></p>
      <button class="prg-cp" data-a="prgCopy" data-v="${esc(nn)}">複製新名字：${esc(nn)}</button><button class="btn btn-main btn-block" data-a="lvdOk" data-v="${esc(x.k)}">改好了</button></section>`; }).join("")||`<section class="card uni-empty">現在沒有人掉級</section>`}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="lvdOk"]'); if(!t||t._b||!isAdminAcct()) return; t._b=1; const k=t.dataset.v, ts=Date.now();
  mkEdit(LVD_K,o=>{ const x={...(o||{})}; x.d={...(x.d||{}),[k]:ts}; return {v:x}; }).then(()=>{ toast("收起來了"); render(); },()=>{ t._b=0; toast("沒存到，再按一次"); }); });
