/* 12/2 綜藝・兩天一夜（新版；舊集數 ep.ob 照舊）
   抵達 → 晚餐복불복（選紙杯，喝到魚露沒晚餐）→ 寢室복불복（一半睡室內；抽到的結果只有自己知道）
   → 命運交換券（隨機一人，可以偷偷跟任何人交換房間）→ 起床任務（睡帳篷的人 6 小時內點「起床」就能逃出帳篷）
   睡室內 +500（含出演費 600）；沒逃出帳篷的人 SNS 大頭貼頂帳篷 3 天 */
const OB2_WAKE=6*36e5;
function ob2New(id,mids,pd){ const n=mids.length, r=obRng(id+"v2"), cups=n+1, bad=Math.max(1,Math.round(n/3)), ins=Math.max(1,Math.floor(n/2));
  return {pd:pd||"",cups:{n:cups,bad:obShuffle([...Array(cups).keys()],r).slice(0,bad)},room:{n,in:obShuffle([...Array(n).keys()],r).slice(0,ins)},tk:mids[Math.floor(r()*n)],pk:{1:{},2:{}},rev:{},sw:"",swd:0,wake:{},slept:{}}; }
function ob2Stage(ep){ const o=ep.ob2; if(ep.st!=="on") return "done"; return !o.rev[1]?"dinner":!o.rev[2]?"room":"morning"; }
const ob2Room=(ep,m)=>{ const o=ep.ob2; let k=o.pk[2][m]; if(o.sw&&m===o.tk) k=o.pk[2][o.sw]; else if(o.sw&&m===o.sw) k=o.pk[2][o.tk]; return k==null?null:o.room.in.includes(k); };
const ob2Fish=(ep,m)=>{ const k=ep.ob2.pk[1][m]; return k!=null&&ep.ob2.cups.bad.includes(k); };
const ob2Tent=ep=>ep.mids.filter(m=>ob2Room(ep,m)===false);
function ob2Fill(ep,s,N){ const o=ep.ob2, P=o.pk[s], r=obRng(ep.id+"a"+s), tk=new Set(Object.values(P)); ep.mids.forEach(m=>{ if(P[m]!=null) return; const f=[...Array(N).keys()].filter(i=>!tk.has(i)), c=f[Math.floor(r()*f.length)]; P[m]=c; tk.add(c); }); }
function ob2Tick(ep){ const o=ep.ob2, T=ep.end-ep.ts, now=Date.now(); let ch=false;
  if(!o.rev[1]&&(ep.mids.every(m=>o.pk[1][m]!=null)||now>=ep.ts+T/3)){ ob2Fill(ep,1,o.cups.n); o.rev[1]=now; ch=true; }
  if(o.rev[1]&&!o.rev[2]&&((ep.mids.every(m=>o.pk[2][m]!=null)&&(o.sw||o.swd))||now>=ep.ts+T*2/3)){ ob2Fill(ep,2,o.room.n); o.swd=1; o.rev[2]=now; ch=true; }
  return ch; }
const ob2Over=ep=>{ const o=ep.ob2; if(!o.rev[2]) return false; return Date.now()>=o.rev[2]+OB2_WAKE||ob2Tent(ep).every(m=>o.wake[m]||o.slept[m]); };
function ob2Need(ep,mid){ const o=ep.ob2, st=ob2Stage(ep); return st==="dinner"?o.pk[1][mid]==null:st==="room"?o.pk[2][mid]==null||(mid===o.tk&&!o.sw&&!o.swd):st==="morning"?ob2Room(ep,mid)===false&&!o.wake[mid]&&Date.now()<o.rev[2]+OB2_WAKE:false; }
function ob2Finish(ep){ const o=ep.ob2; if(!o.rev[1]){ ob2Fill(ep,1,o.cups.n); o.rev[1]=Date.now(); } if(!o.rev[2]){ ob2Fill(ep,2,o.room.n); o.swd=1; o.rev[2]=Date.now(); }
  const tent=ob2Tent(ep), saved=tent.filter(m=>o.wake[m]&&o.wake[m]<o.rev[2]+OB2_WAKE), pun=tent.filter(m=>!saved.includes(m)), win=ep.mids.filter(m=>ob2Room(ep,m));
  ep.st="done"; ep.res={rank:win.concat(saved,pun),win,sc:{},betWin:tent,tent,saved,fish:ep.mids.filter(m=>ob2Fish(ep,m)),pun:pun.length?{mid:pun[0],mids:pun,fx:"tent",t:"SNS 大頭貼頂帳篷 3 天"}:null,at:Date.now()}; return ep; }
const VS_TENT=`<svg class="vfx-tn" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 3 L57 41 L3 41 Z" fill="#F08A24" stroke="#8A4A0C" stroke-width="2" stroke-linejoin="round"/><path d="M30 3 L44 41 L30 41 Z" fill="#D9731A"/><path d="M30 18 L38 41 L22 41 Z" fill="#3A2212"/><path d="M30 3 L30 0" stroke="#8A4A0C" stroke-width="2"/><path d="M30 1 L38 4 L30 7 Z" fill="#FF3D6E"/></svg>`;

/* ===== 畫面 ===== */
const ob2Cup=(ep,i,o2={})=>{ const o=ep.ob2, m=Object.keys(o.pk[1]).find(x=>o.pk[1][x]===i), rev=!!o.rev[1], bad=o.cups.bad.includes(i);
  return `<button class="ob2-cup ${rev?(bad?"bad":"ok"):""} ${m?"tk":""} ${o2.my?"my":""}" ${o2.act||"disabled"}><span class="ob2-cb"><i>${rev?(bad?"魚露":"烤肉"):i+1}</i></span><small>${m?esc(vsName(m)):"　"}</small></button>`; };
function ob2Body(ep,me){ const o=ep.ob2, st=ob2Stage(ep), mine=me&&ep.mids.includes(me), demo=String(ep.id).startsWith("demo_"), T=ep.end-ep.ts;
  const steps=[["抵達",1],["晚餐",st!=="dinner"],["寢室",!!o.rev[2]],["起床",st==="done"]], cur={dinner:1,room:2,morning:3,done:4}[st];
  const tl=`<div class="ob2-tl">${steps.map(([t],i)=>`<span class="${i<cur?"ok":i===cur?"on":""}"><i></i>${t}</span>`).join("")}</div>`;
  const left=ms=>{ const l=Math.max(0,ms-Date.now()); return demo?"":`・剩 ${Math.floor(l/36e5)} 小時 ${Math.floor(l%36e5/6e4)} 分`; };
  const pd=t=>`<div class="ob2-pd"><i>PD</i><p>${esc(t)}</p></div>`;
  let h="";
  if(st==="dinner"){ const my=mine&&o.pk[1][me];
    h=`${pd(o.pd||"晚餐복불복！杯子裡有烤肉湯，也有魚露。喝到魚露的人今晚沒有晚餐。")}<div class="ob2-cups">${[...Array(o.cups.n).keys()].map(i=>ob2Cup(ep,i,{my:mine&&o.pk[1][me]===i,act:mine&&my==null&&!Object.values(o.pk[1]).includes(i)?`data-a="ob2Pick" data-id="${ep.id}" data-k="${i}"`:""})).join("")}</div>
      <p class="ob-wait">${mine&&my==null?"點一個杯子":`${ep.mids.filter(m=>o.pk[1][m]!=null).length}/${ep.mids.length} 人選好了`}${left(ep.ts+T/3)}</p>`; }
  else { const fish=ep.mids.filter(m=>ob2Fish(ep,m));
    h=`<details class="ob2-d"><summary>晚餐揭曉・${fish.length?fish.map(vsName).map(esc).join("、")+" 沒晚餐":"大家都吃到了"}</summary><div class="ob2-cups">${[...Array(o.cups.n).keys()].map(i=>ob2Cup(ep,i)).join("")}</div></details>`; }
  if(st==="room"){ const k=mine?o.pk[2][me]:null, n=ep.mids.filter(m=>o.pk[2][m]!=null).length;
    h+=pd(`寢室복불복！${o.room.in.length} 個人睡室內，其他人睡帳篷。抽到什麼只有自己知道。`);
    h+=`<div class="ob2-rm">${[...Array(o.room.n).keys()].map(i=>{ const m=Object.keys(o.pk[2]).find(x=>o.pk[2][x]===i), me1=mine&&k===i;
      return `<button class="ob2-rc ${me1?(o.room.in.includes(i)?"in":"out"):""}" ${mine&&k==null&&!m?`data-a="ob2Draw" data-id="${ep.id}" data-k="${i}"`:"disabled"}><b>${me1?(o.room.in.includes(i)?"室內":"帳篷"):"?"}</b><small>${m?esc(vsName(m)):"　"}</small></button>`; }).join("")}</div>`;
    if(mine&&k!=null&&me===o.tk&&!o.sw&&!o.swd){ const d=ui.ob2S||{};
      h+=`<div class="ob2-tk"><b>你拿到命運交換券</b><p>可以偷偷跟一個人交換房間（你不知道他抽到什麼）。早上才會公布。</p><div class="vs-pick">${ep.mids.filter(m=>m!==me).map(m=>`<button class="${d.id===ep.id&&d.t===m?"on":""}" data-a="ob2SwP" data-id="${ep.id}" data-v="${m}">${esc(vsName(m))}</button>`).join("")}</div>
        <div class="ob2-tkb"><button class="btn btn-ghost" data-a="ob2SwNo" data-id="${ep.id}">不用</button><button class="btn btn-main" data-a="ob2Sw" data-id="${ep.id}" ${d.id===ep.id&&d.t?"":"disabled"}>${d.id===ep.id&&d.t?`跟 ${esc(vsName(d.t))} 交換`:"選一個人"}</button></div></div>`; }
    else if(mine&&me===o.tk&&o.sw) h+=`<p class="ob-wait">你用了命運交換券：跟 ${esc(vsName(o.sw))} 交換了</p>`;
    h+=`<p class="ob-wait">${mine&&k==null?"抽一張房卡":`${n}/${ep.mids.length} 人抽了`}・有一個人拿到命運交換券${left(ep.ts+T*2/3)}</p>`; }
  if(st==="morning"||st==="done"){ const tent=ob2Tent(ep);
    h+=`<div class="ob2-fin">${ep.mids.map(m=>{ const inn=ob2Room(ep,m), w=o.wake[m]; return `<div class="ob2-p ${inn?"in":"out"}">${vsAv(m,40)}<b>${esc(vsName(m))}</b><span>${inn?"室內":w?"逃出帳篷":"帳篷"}</span>${o.sw&&(m===o.tk||m===o.sw)?`<em>交換券</em>`:""}</div>`; }).join("")}</div>`;
    if(o.sw) h+=`<p class="ob-wait">命運交換券：${esc(vsName(o.tk))} 跟 ${esc(vsName(o.sw))} 交換了房間</p>`;
    if(st==="morning"){ if(mine&&ob2Room(ep,me)===false&&!o.wake[me]) h+=`<div class="ob2-wk"><b>起床任務</b><p>睡帳篷的人，在時間內點「起床」就能逃出帳篷${left(o.rev[2]+OB2_WAKE)}</p><button class="btn btn-main btn-block" data-a="ob2Wake" data-id="${ep.id}">起床！</button></div>`;
      else h+=`<p class="ob-wait">起床任務進行中：${tent.length?tent.map(m=>`${esc(vsName(m))} ${o.wake[m]?"已起床":"還在睡"}`).join("・"):"沒有人睡帳篷"}${left(o.rev[2]+OB2_WAKE)}</p>`; }
    else h+=`<button class="btn btn-main btn-block" data-a="vsAir" data-id="${ep.id}">▶ 看這集播出</button>`; }
  return `<section class="card vs-sec ob2 dk-keep-ob2">${tl}${h}</section>`; }

/* ===== 播出 ===== */
function ob2Air(ep){ const o=ep.ob2, r=ep.res||{}, my=(ep.bets||{})[myEmail()], P=s=>`<div class="vsa-sc">${s}</div>`, hit=my&&(r.tent||[]).includes(my.mid);
  const B=Object.values(ep.bets||{}), pool=B.reduce((a,b)=>a+b.n,0), wp=B.filter(b=>(r.tent||[]).includes(b.mid)).reduce((a,b)=>a+b.n,0), back=hit&&wp?Math.floor(pool*(1-VS_CUT)*my.n/wp):0;
  const card=(m,f,b)=>`<div class="vsa-pc"><span class="nm">${esc(vsName(m))}</span><div class="bk">${b}</div><div class="fr">${vsAv(m,36)}<b class="h">${f}</b></div></div>`;
  const cups=ep.mids.map(m=>card(m,ob2Fish(ep,m)?"魚露":"烤肉","紙 杯")).join(""), room0={}; ep.mids.forEach(m=>{ const k=o.pk[2][m]; room0[m]=k!=null&&o.room.in.includes(k); });
  const rooms=ep.mids.map(m=>card(m,room0[m]?"室內":"帳篷","房 卡")).join(""), pun=(r.pun&&r.pun.mids)||[];
  setLayer(`<div class="vsa ob2a dk-keep-pop" style="--vsimg:url(co/vs/onetwo.webp?v=1208)"><i class="vsa-bg"></i><button class="vsa-x" data-a="vsAirX" aria-label="關閉">✕</button>
    ${P(`<span class="vsa-cap">1박 2일！</span><div class="vsa-t"><small>${esc(VSHOW[ep.show].name)}・${esc(ep.title)}</small><h1>今晚誰睡帳篷？</h1><p>${ep.mids.map(vsName).map(esc).join("・")}</p></div>`)}
    ${P(`<span class="vsa-cap c2">晚餐복불복！</span><div class="vsa-rule">杯子裡有烤肉湯，也有魚露。喝到魚露的人今晚沒有晚餐。</div><div class="vsa-g n${ep.mids.length}" data-k="1">${cups}</div>`)}
    ${P(`<span class="vsa-cap c2" data-k="cap">寢室복불복！</span><div class="vsa-rule">${o.room.in.length} 個人睡室內，其他人睡帳篷。</div><div class="vsa-g n${ep.mids.length}" data-k="2">${rooms}</div>`)}
    ${P(`<span class="vsa-cap c3">${pun.length?"帳篷之夜……":"全員逃出帳篷！"}</span><div class="vsa-win"><small>睡室內</small><div class="vsa-wav">${(r.win||[]).map(m=>vsAv(m,56)).join("")}</div><p>${(r.win||[]).map(vsName).map(esc).join("・")} 每人 +500 積分${(r.saved||[]).length?`<br>起床任務成功：${r.saved.map(vsName).map(esc).join("・")}`:""}</p></div>
      ${pun.length?`<div class="vsa-pun ob2-pn">${pun.map(m=>`<span class="vfx-av fx-tent" style="--s:56px">${vsAv(m,56)}${VS_TENT}</span>`).join("")}<div><b>${pun.map(vsName).map(esc).join("、")}</b><small>沒逃出帳篷・SNS 大頭貼懲罰</small><em>睡帳篷・3 天</em></div></div>`:""}
      ${my?`<div class="vsa-res"><small>你押 ${fmt(my.n)} 猜 ${esc(vsName(my.mid))} 睡帳篷</small><b>${hit?"你猜對了！":"這次沒猜中"}</b><em class="${hit?"":"x"}">${hit?(back>my.n?`+${fmt(back-my.n)}`:`拿回 ${fmt(back)}`):`−${fmt(my.n)}`}</em></div>`:""}`)}
    <div class="vsa-pg"><i></i></div></div>`);
  const W=layer.querySelector(".vsa"), sc=[...W.querySelectorAll(".vsa-sc")], T=[], at=(ms,f)=>T.push(setTimeout(()=>{ if(W.isConnected) f(); },ms)), show=i=>sc.forEach((s,j)=>s.classList.toggle("on",i===j));
  const cap=sc[2].querySelector("[data-k=cap]"), say=t=>{ cap.textContent=t; cap.classList.remove("on"); void cap.offsetWidth; cap.classList.add("on"); };
  W._T=T; show(0); const n=ep.mids.length; let t=3000;
  at(t,()=>show(1)); W.querySelectorAll('[data-k="1"] .vsa-pc').forEach((c,i)=>at(t+1200+i*600,()=>c.classList.add("f"))); t+=1200+n*600+2200;
  at(t,()=>show(2)); const rc=[...W.querySelectorAll('[data-k="2"] .vsa-pc')]; rc.forEach((c,i)=>at(t+1200+i*600,()=>c.classList.add("f"))); t+=1200+n*600+1800;
  if(o.sw){ at(t,()=>{ say(`命運交換券！${vsName(o.tk)} ↔ ${vsName(o.sw)}`); [o.tk,o.sw].forEach(m=>{ const c=rc[ep.mids.indexOf(m)]; if(!c) return; c.classList.remove("f"); const b=c.querySelector(".h"); setTimeout(()=>{ if(b) b.textContent=ob2Room(ep,m)?"室內":"帳篷"; c.classList.add("f","ob2-sw"); },900); }); }); t+=3400; }
  at(t,()=>{ say("起床任務！"); rc.forEach((c,i)=>{ const m=ep.mids[i]; if((r.saved||[]).includes(m)){ c.classList.add("ob2-sv"); const b=c.querySelector(".h"); if(b) b.textContent="逃出帳篷"; } else if(pun.includes(m)) c.classList.add("spy"); }); }); t+=3200;
  at(t,()=>{ show(3); if(!pun.length||hit){ const b=W.getBoundingClientRect(); try{ confetti(b.width/2,b.height*.3); }catch(e){} } });
  W.querySelector(".vsa-pg i").style.transitionDuration=t/1000+"s"; requestAnimationFrame(()=>W.querySelector(".vsa-pg i").style.width="100%"); }

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^ob2/.test(t.dataset.a)) return;
  const mid=(session()||{}).member, ep=vsGet(t.dataset.id); if(!ep||!ep.ob2||ep.st!=="on"||!ep.mids.includes(mid)) return; const o=ep.ob2, demo=String(ep.id).startsWith("demo_");
  const done=()=>{ if(demo) ob2DemoBots(ep); ob2Tick(ep); vsPut(ep); vsCheck(ep); const y=window.scrollY; render(); window.scrollTo(0,y); };
  switch(t.dataset.a){
    case "ob2Pick": { const k=+t.dataset.k; if(ob2Stage(ep)!=="dinner"||o.pk[1][mid]!=null) break; if(Object.values(o.pk[1]).includes(k)){ toast("這個被選走了，換一個"); break; } o.pk[1][mid]=k; done(); break; }
    case "ob2Draw": { const k=+t.dataset.k; if(ob2Stage(ep)!=="room"||o.pk[2][mid]!=null) break; if(Object.values(o.pk[2]).includes(k)){ toast("這張被抽走了，換一張"); break; } o.pk[2][mid]=k; done(); break; }
    case "ob2SwP": ui.ob2S={id:ep.id,t:t.dataset.v}; { const y=window.scrollY; render(); window.scrollTo(0,y); } break;
    case "ob2Sw": { const d=ui.ob2S||{}; if(mid!==o.tk||o.sw||o.swd||d.id!==ep.id||!d.t) break; ask(`跟 ${vsName(d.t)} 交換房間？用了就不能反悔。`,()=>{ const e2=vsGet(ep.id); e2.ob2.sw=d.t; ui.ob2S=null; if(demo) ob2DemoBots(e2); ob2Tick(e2); vsPut(e2); vsCheck(e2); render(); },{danger:false}); break; }
    case "ob2SwNo": if(mid!==o.tk||o.sw) break; o.swd=1; done(); break;
    case "ob2Wake": if(ob2Stage(ep)!=="morning"||ob2Room(ep,mid)!==false||o.wake[mid]) break; o.wake[mid]=Date.now(); toast("起床成功，逃出帳篷！"); done(); break;
  } });
/* 示範：其他來賓馬上跟著選 */
function ob2DemoBots(ep){ const o=ep.ob2, me=(session()||{}).member, R=()=>Math.random();
  if(!o.rev[1]&&o.pk[1][me]!=null){ ep.mids.forEach(m=>{ if(o.pk[1][m]!=null) return; const f=[...Array(o.cups.n).keys()].filter(i=>!Object.values(o.pk[1]).includes(i)); o.pk[1][m]=f[Math.floor(R()*f.length)]; }); return; }
  if(o.rev[1]&&!o.rev[2]&&o.pk[2][me]!=null){ ep.mids.forEach(m=>{ if(o.pk[2][m]!=null) return; const f=[...Array(o.room.n).keys()].filter(i=>!Object.values(o.pk[2]).includes(i)); o.pk[2][m]=f[Math.floor(R()*f.length)]; }); if(o.tk!==me&&!o.sw&&!o.swd){ if(R()<.6) o.sw=ep.mids.filter(m=>m!==o.tk)[Math.floor(R()*(ep.mids.length-1))]; else o.swd=1; } }
  if(o.rev[2]||(ep.mids.every(m=>o.pk[2][m]!=null)&&(o.sw||o.swd))){ ob2Tick(ep); ob2Tent(ep).forEach(m=>{ if(m!==me&&!o.wake[m]&&!o.slept[m]){ if(R()<.5) o.wake[m]=Date.now(); else o.slept[m]=1; } }); } }

/* 12/2 示範：HUSSEY／test 試玩用——「讓其他人動作」推進到下一步、收工後可以重玩（只在這支手機） */
const VS_DH=["很常見的東西","大家應該都有","跟心情有關","常常會想到","晚上比較常出現","跟朋友一起更好"], VS_DR=["謝謝你寄來這封信，我讀了好幾次。不管怎樣，今天的你已經很棒了。","先深呼吸一下！我們一起慢慢來，你不是一個人喔。","收到啦～下次見面要跟我說後續喔，約好了！"];
function vsDemoBar(ep){ if(!ep||!String(ep.id).startsWith("demo_")) return ""; if(ep.st!=="on") return `<section class="card vs-sec vs-demo"><p>示範模式・只在這支手機</p><button class="btn btn-ghost btn-block" data-a="vsDemoReset">重玩示範</button></section>`;
  if(!(ep.maf||ep.rd||ep.ob2)) return ""; return `<section class="card vs-sec vs-demo"><p>示範模式・只在這支手機。其他來賓（和粉絲）不會自己動，按下面讓他們做下一步。</p><button class="btn btn-main btn-block" data-a="vsDemoNext" data-id="${ep.id}">讓其他人動作</button></section>`; }
function vsDemoNext(ep){ const s=session()||{}, me=ep.mids.includes(s.member)?s.member:null, oth=ep.mids.filter(m=>m!==me), R=a=>a[Math.floor(Math.random()*a.length)];
  if(ep.maf){ const M=ep.maf, st=mafStage(ep);
    if(st==="hint") oth.forEach((m,i)=>{ if(!M.hint[m]) M.hint[m]=VS_DH[(i+strHash(ep.id))%VS_DH.length]; });
    else { oth.forEach(m=>{ if(!M.vote[m]) M.vote[m]=m!==M.spy&&Math.random()<.65?M.spy:R(ep.mids.filter(x=>x!==m)); }); } }
  else if(ep.rd&&ep.rd.w!=null){ const O=ep.rd.ord, SG=["很常見","大家都有","舞台上","粉絲會帶","亮亮的","晚上用"]; for(let k=0;k<O.length;k++){ const i=shTurn(ep); if(i<0||O[i]===me) break; const last=i===O.length-1, g=i===0?null:Math.random()<.55?ep.rd.w:R(SH_W); ep.rd.h[O[i]]={...(g!=null?{g}:{}),ts:Date.now()}; } }   /* 12/25 改成錄音版：示範的其他來賓只猜、不喊（大家聽的是你錄的） */
  else if(ep.rd){ const D=ep.rd, st=rdStage(ep);
    if(st==="mail"||oth.some(m=>!D.rep[m])) oth.forEach(m=>{ if(D.rep[m]) return; const free=Object.keys(D.q).filter(k=>!ep.mids.some(x=>(D.rep[x]||{}).q===k)); if(!free.length) D.q["demo_"+m]={n:"粉絲"+(Object.keys(D.q).length+1),t:"今天好累，可以跟我說一句加油嗎？",ts:Date.now()}; const k=free[0]||"demo_"+m; D.rep[m]={q:k,t:R(VS_DR),ts:Date.now()}; });
    else if(!me||D.rep[me]){ const L=ep.mids.filter(m=>D.rep[m]); for(let i=0;i<5;i++) D.vote["demo_f"+i]=R(L); vsFinish(ep); } }
  else if(ep.ob2){ const o=ep.ob2, fill=(s,N)=>oth.forEach(m=>{ if(o.pk[s][m]!=null) return; const f=[...Array(N).keys()].filter(i=>!Object.values(o.pk[s]).includes(i)); o.pk[s][m]=R(f); });
    if(!o.rev[1]) fill(1,o.cups.n); else if(!o.rev[2]){ fill(2,o.room.n); if(o.tk!==me&&!o.sw&&!o.swd){ if(Math.random()<.6) o.sw=R(ep.mids.filter(m=>m!==o.tk)); else o.swd=1; } }
    else ob2Tent(ep).forEach(m=>{ if(m!==me&&!o.wake[m]&&!o.slept[m]){ if(Math.random()<.5) o.wake[m]=Date.now(); else o.slept[m]=1; } });
    ob2Tick(ep); }
  vsPut(ep); vsCheck(ep); vsPut(ep); }
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="vsDemoNext"],[data-a="vsDemoReset"]'); if(!t) return;
  if(t.dataset.a==="vsDemoReset"){ ui.vsDemo=null; ui.mafV=ui.rdV=ui.ob2S=null; try{ const k="hc_vsair", S2=JSON.parse(localStorage.getItem(k)||"{}"); Object.keys(S2).forEach(x=>{ if(x.startsWith("demo_")) delete S2[x]; }); localStorage.setItem(k,JSON.stringify(S2)); }catch(er){} render(); return; }
  const ep=vsGet(t.dataset.id); if(!ep||ep.st!=="on") return; vsDemoNext(ep); const y=window.scrollY; render(); window.scrollTo(0,y); });
