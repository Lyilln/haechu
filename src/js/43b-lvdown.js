/* 12/27 她：等級掉了的通知點進去找不到是誰，後台也沒地方看 → 「等級下降」頁：誰、從哪級掉到哪級、複製新名字、改好了
   存在 daisuki_lvdown：{L:[{em,f,t,p,ts}], d:{帳號:處理到什麼時候}}。更新前的那幾次從通知的文字補回來（只讀，不改） */
/* 1/1 她：改成財富榜的粉絲還寫 T5 → T3 → 一律用他「現在」那張表的等級 */
const lvdTb=c=>WL_SYM.includes([...String(c||"")][0])?"W":"L", lvdAt=(k,p)=>isWealth(k)?wlAt(p).code:lvAt(p,!!(ACCOUNTS[k]||{}).member).code;
const lvdRank=c=>{ if(lvdTb(c)==="W"){ for(let i=0;i<WL_TBL.length;i++) for(let j=0;j<WL_TBL[i].length;j++) if(wlCode(i,j)===c) return i*10+j; return -1; } for(let i=0;i<LV_TBL.length;i++) for(let j=0;j<LV_TBL[i][1].length;j++) if(lvCode(i,j)===c) return i*10+j; return -1; };
function lvdWho(n){ n=String(n||"").trim(); const u=/（@([^）]+)）$/.exec(n); const E=Object.entries(ACCOUNTS); let x=u&&E.find(([e])=>acctUser(e)===u[1]); if(!x){ const b=n.replace(/（@[^）]+）$/,""); x=E.find(([e,a])=>a.name===b||acctUser(e)===b||(a.member&&MEMBERS[a.member]&&artName(a.member,"feed")===b)); } return x?String(x[0]).toLowerCase():""; }
/* 通知分粉絲、藝人、管理三份存 → 這支手機上有的全部找一遍 */
function lvdOld(){ const c=lvdOld.c; if(c&&Date.now()-c.t<5000) return c.L; const L=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf(K.notifs)!==0) continue; const v=localStorage.getItem(k); if(!v||v.indexOf("等級下降")<0) continue; const o=JSON.parse(v); if(Array.isArray(o)) L.push(...o.filter(n=>n&&/^等級下降/.test(n.text||""))); } }catch(e){} lvdOld.c={t:Date.now(),L}; return L; }
function lvdRows(){ const o=S.get(LVD_K,{})||{}, L=(o.L||[]).slice(), D=o.d||{};
  [...(S.get(K.feed,[])||[]),...lvdOld()].forEach(n=>{ const m=/^等級下降：(.+?)\s*從 (\S+) 掉到 (\S+)（現在 ([\d,]+)/.exec((n&&n.text)||""); if(!m) return; const em=lvdWho(m[1]), x={em,nm:em?"":m[1],f:m[2],t:m[3],p:+m[4].replace(/,/g,""),ts:n.ts||0};
    if(!L.some(y=>(y.em||y.nm)===(x.em||x.nm)&&y.f===x.f&&y.t===x.t&&Math.abs(y.ts-x.ts)<36e5)) L.push(x); });
  /* 1/1 她：通知點進來每次都是空的 → 以前用這支手機重算他的積分，算太高就當成「升回去了」藏起來。
     改成相信他自己手機回報的；有回報過的人一定列得出來，分「還沒改名字」「又升回去了」「改好了」 */
  const G={}, lim=Date.now()-30*864e5; L.forEach(x=>{ const k=x.em||x.nm; if(k) (G[k]=G[k]||[]).push(x); });
  return Object.entries(G).map(([k,l])=>{ l.sort((a,b)=>a.ts-b.ts); const a=ACCOUNTS[k]||{}, ok=!!ACCOUNTS[k], z=l[l.length-1], dk=D[k]||0, nw=l.filter(x=>x.ts>dk), dr=nw.filter(x=>!x.u), c=lvdCur(k,a,z), tb=ok&&isWealth(k)?"W":"L", sw=x=>ok&&lvdTb(x)!==tb, base={k,a,ok,ts:z.ts,p:c.p};
    if(!dr.length){ const y=l.filter(x=>!x.u).pop(); return y&&dk>lim?{...base,s:2,f:sw(y.f)?"":y.f,now:sw(y.t)?c.code:y.t,ts:dk}:null; }
    if(sw(dr[dr.length-1].t)) return {...base,s:0,f:"",now:c.code}; const f=(dr.find(x=>!sw(x.f))||dr[0]).f, rf=lvdRank(f), rn=lvdRank(c.code), up=c.code===f||(rf>=0&&rn>=rf); return up&&z.ts<lim?null:{...base,s:up?1:0,f,now:c.code,t:dr[dr.length-1].t}; })
    .filter(Boolean).sort((a,b)=>a.s-b.s||b.ts-a.ts); }
/* 現在幾級：藝人照共用的積分算；粉絲看他手機最後一次回報（比掉級那次新才用，不然就用掉級當下的數字） */
function lvdCur(k,a,z){ try{ if(a.member&&MEMBERS[a.member]){ const v=artLevel(a.member); return {code:v.code,p:v.p}; } const q=(S.get(PT_PUB,{})||{})[k]; if(q&&q.p!=null&&(q.t||0)>z.ts){ const v=isWealth(k)?wlAt(q.p):lvAt(q.p,false); return {code:v.code,p:q.p}; } }catch(e){} const ws=ACCOUNTS[k]&&lvdTb(z.t)!==(isWealth(k)?"W":"L"); return {code:ws?lvdAt(k,z.p||0):z.t,p:z.p}; }
const lvdN=()=>{ try{ return isAdminAcct()?lvdRows().filter(x=>!x.s).length:0; }catch(e){ return 0; } };
function viewLvd(){ const L=lvdRows(), tm=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`; };
  const who=x=>{ const nm=String(x.a.name||"").replace(/^\S+\s+/,m=>/[\u{1D400}-\u{1D7FF}○¢¥€£$♦◆♛♔◈💎Λ]/u.test(m)?"":m).trim()||x.k; return x.a.member&&MEMBERS[x.a.member]?artName(x.a.member,"feed"):nm; };
  const card=x=>{ const m=who(x), nn=x.now+" "+m, sm=!!x.s; return `<section class="card lvd"><button class="lvd-h" ${x.ok?`data-a="acEdit" data-v="${esc(x.k)}"`:"disabled"}><span><b>${esc(realName(x.k)||m)}</b><small>${x.ok?`@${esc(acctUser(x.k))}・${esc(m)}`:""}</small></span>${x.ok?UI_S.chev:""}</button>
      <p class="lvd-l">${x.f?`<b>${esc(x.f)}</b>`:`<span>${isWealth(x.k)?"改用財富榜":"改用練習生表"}</span>`}<i>→</i>${x.s===1&&x.t&&x.t!==x.now?`<b class="dn">${esc(x.t)}</b><i>→</i>`:""}<b class="${x.s===1?"":"dn"}">${esc(x.now)}</b><small>${x.s===2?`改好了・${tm(x.ts)}`:`現在 ${fmt(x.p)} 積分・${tm(x.ts)}`}</small></p>
      ${x.s===2&&x.f?"":`<button class="prg-cp" data-a="prgCopy" data-v="${esc(nn)}">複製${sm?"現在的":"新"}名字：${esc(nn)}</button>`}${x.s===2?"":`<button class="btn ${sm?"btn-soft":"btn-main"} btn-block" data-a="lvdOk" data-v="${esc(x.k)}">${sm?"知道了":"改好了"}</button>`}</section>`; };
  return `<main class="page"><p class="reach" style="margin:4px 2px 12px">等級掉了的人會出現在這裡。去群組改好名字後，按「改好了」。</p>${[["還沒改名字",0],["掉了又升回去，沒改過就不用改",1],["最近 30 天改好的",2]].map(([t,s])=>{ const A=L.filter(x=>x.s===s); return A.length?`<h3 class="lvd-t">${t}</h3>${A.map(card).join("")}`:""; }).join("")||`<section class="card uni-empty">現在沒有人掉級</section>`}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="lvdOk"]'); if(!t||t._b||!isAdminAcct()) return; t._b=1; const k=t.dataset.v, ts=Date.now();
  mkEdit(LVD_K,o=>{ const x={...(o||{})}; x.d={...(x.d||{}),[k]:ts}; return {v:x}; }).then(()=>{ toast("收起來了"); render(); },()=>{ t._b=0; toast("沒存到，再按一次"); }); });
