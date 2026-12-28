/* 12/27 她：讓 0030 試玩，「但又沒有人陪他玩怎麼辦？」→ 練習桌：其他位子是電腦，不限時間、可以指定身分。
   只有本人和管理員看得到；電腦由本人的手機帶著跑（關掉 App 就停在那裡，回來繼續）；不發推播。 */
const WW_BN=["小月","栗子","阿海","Coco","豆豆","Nini","多多","阿樹","小星","Lulu","可樂","米米","球球","阿福","小滿"];
function wwPracSet(n,k){ const L=WW_PRE[n].split(" "); if(!k||L.includes(k)) return L; const f=WWR[k][1], paps=L.filter(x=>x==="pap").length, i=k==="mol"?(L.includes("edi")?L.indexOf("edi"):paps>1?L.indexOf("pap"):L.lastIndexOf("trn")):f==="w"&&paps?L.indexOf("pap"):L.lastIndexOf("trn");   /* 內鬼也算爆料組：換掉一個，不能多一個（7 人 3 狼第一晚就結束） */
  L[i<0?L.length-1:i]=k; return L; }
const wwPracOld=()=>wwRooms().find(r=>r.pr&&r.st==="on"&&r.host===wwMe());
function wwPracSheet(){ const d=ui.wwPD||(ui.wwPD={n:6,k:""}), el=document.getElementById("wwSheet")||document.createElement("div"), o=el.querySelector(".ww-shc"), y=o?o.scrollTop:0; el.id="wwSheet"; el.className="ww-sh";
  el.innerHTML=`<div class="ww-shc ww-nw"><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button><h3>自己練習</h3><p class="ww-ps">其他人是電腦，不限時間</p><button class="ww-old ez" data-a="wwPGo" data-ez="1"><b>第一次玩？從入門局開始 ›</b><small>6 人，只有狗仔、經紀人、危機公關、練習生</small></button>
    <div class="ww-rw"><span>人數</span><div class="ww-num"><button data-a="wwPD" data-k="n" data-v="-1" aria-label="少一人" ${d.n<=6?"disabled":""}>−</button><b>${d.n} 人</b><button data-a="wwPD" data-k="n" data-v="1" aria-label="多一人" ${d.n>=12?"disabled":""}>＋</button></div></div>
    <div class="ww-hd"><span>我要當</span><button data-a="wwPD" data-k="k" data-v="">${d.k?"改成隨機":"隨機"}</button></div>
    <div class="ww-cg pick">${wwKeys().map(k=>`<div class="${d.k===k?"fo":"no"}"><button data-a="wwPD" data-k="k" data-v="${k}" aria-label="${WWR[k][0]}">${wwMini(k,0)}${WWR[k][0]}</button></div>`).join("")}</div>
    <div class="ww-nb"><p class="ww-int">${wwPracOld()?`<button class="ww-old" data-a="uniGo" data-v="${esc(wwLobH()+"&r="+wwPracOld().id)}">繼續上一場（還沒打完） ›</button>`:""}${d.k?`<b>${WWR[d.k][0]}<i class="${WWR[d.k][1]}">${WW_FAC[WWR[d.k][1]]}</i></b>${wwTx(d.k)}`:"身分隨機發，想練哪個就點哪張"}</p><button class="wwg-btn" data-a="wwPGo">${wwPracOld()?"重新開一場":"開始"}</button></div></div>`;
  if(!el.parentNode) document.body.appendChild(el); el.querySelector(".ww-shc").scrollTop=y; }
function wwPracNew(n,k){ const me=wwMe(), used=new Set([wwMyName(),...Object.values(ACCOUNTS).map(a=>a&&a.name),...Object.values(MEMBERS).map(m=>m&&m.name)].filter(Boolean).map(x=>String(x).toLowerCase())), N=WW_BN.filter(x=>!used.has(x.toLowerCase())).sort(()=>Math.random()-.5);
  const S=[{u:me,n:wwMyName(),in:1}]; for(let i=1;i<n;i++) S.push({u:"bot:"+i,n:N[i-1]||"電腦 "+i,in:1}); S.sort(()=>Math.random()-.5);
  const r=wwDeal(wwRoomNew({name:(wwMyName()+" 的練習").slice(0,16),mode:"rt",size:n,pr:1,set:wwPracSet(n,k),seats:S})); if(k&&r.roles[me]!==k){ const o=wwU(r).find(u=>r.roles[u]===k); r.roles[o]=r.roles[me]; r.roles[me]=k; } r.bt={sus:{},said:{}}; return r; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='wwP']"); if(!t) return; const a=t.dataset.a, d=ui.wwPD;
  if(a==="wwPrac"){ if(!wwSee()) return; ui.wwPD=null; wwPracSheet(); }
  else if(a==="wwPD"){ if(t.dataset.k==="n") d.n=Math.max(6,Math.min(12,d.n+(+t.dataset.v))); else d.k=t.dataset.v; wwPracSheet(); }
  else if(a==="wwPGo"){ if(t._b||!wwSee()) return; const ez=!!t.dataset.ez; if(ez&&wwPracOld()&&!t._ok){ ask("上一場還沒打完，要放棄嗎？",()=>{ t._ok=1; t.click(); },{title:"開入門局",ok:"開新的",danger:false}); return; }
    t._b=1; const me=wwMe(), old=wwRooms().filter(r=>r.pr&&r.st==="on"&&r.host===me), r=ez?wwPracNew(6,""):wwPracNew(d.n,d.k), sh=document.getElementById("wwSheet"); if(ez) r.easy=1;   /* 入門局：只有最基本的 4 種身分，一定先看教學 */
    wwEdit(r.id,()=>r).then(ok=>{ t._b=0; if(!ok) return; if(sh) sh.remove(); old.forEach(o=>wwEdit(o.id,x=>{ if(!x||!x.pr||x.host!==me) return false; x.st="gone"; return x; })); navTo(location.hash.replace(/&r=.*/,"")+"&r="+r.id); }); } });

/* ---------- 電腦 ---------- */
const wwRnd1=L=>L[Math.floor(Math.random()*L.length)];
const wwSeatN=(r,u)=>r.seats.findIndex(s=>s.u===u)+1;
function wwBotTick(r){ if(wwBusy||r.host!==wwMe()||document.hidden||wwFxBusy()||document.querySelector("#wwTu,#wwRv,#wwDw")) return; const c=JSON.parse(JSON.stringify(r)); if(!wwBotStep(c,Date.now())) return;
  wwBusy=1; wwEdit(r.id,x=>x&&x.pr&&x.st==="on"&&wwBotStep(x,Date.now())?x:false).then(()=>{ wwBusy=0; },()=>{ wwBusy=0; }); }
/* 懷疑誰：公開說過的查殺、玩家提到的號碼會加分；爆料組不害隊友，秘密戀愛不害對方 */
function wwBotPick(r,u,L){ const S=(r.bt||{}).sus||{}, wolf=wwWolf(r,u), A=L.filter(x=>x!==u&&!(wolf&&wwWolf(r,x)&&r.roles[x]!=="mol")&&!(r.lov&&r.lov.includes(u)&&r.lov.includes(x))), P=A.length?A:L.filter(x=>x!==u); if(!P.length) return null;
  const K=((r.priv||{})[u]||[]).reduce((o,p)=>{ o[p.t]=p.bad?9:-9; return o; },{}); return P.map(x=>[x,(S[x]||0)+(K[x]||0)+Math.random()*2.4]).sort((a,b)=>b[1]-a[1])[0][0]; }
function wwBotSay(r,u,t,c,now){ r.ch=(r.ch||[]).concat({u,n:wwNm(r,u),t,c:c||"pub",ts:now}).slice(-300); ghHit(r); }
function wwBotLast(r,u){ const k=r.roles[u], p=((r.priv||{})[u]||[]).pop(); return k==="man"&&p?`我是經紀人，${wwSeatN(r,p.t)} 號是${p.bad?"爆料組":"公司的人"}`:k==="trn"?"我真的是練習生，你們再想想":wwWolf(r,u)?"我是公司的人，你們會後悔的":wwRnd1(["大家加油，我先下線了","記得看誰一直帶風向","我沒有騙人"]); }
/* 晚上：能做的都做掉。玩家也是爆料組的話，等他選好再跟票 */
function wwBotNight(r,now){ const H=r.host, d=r.n.done=r.n.done||{}, A=wwAl(r), hk=A.includes(H)&&wwKw(r,H), hw=(r.n.w||{})[H]; let did=0; const ok=u=>{ d[u]=1; did=1; };
  wwNeedN(r).filter(u=>u!==H&&!d[u]).forEach(u=>{ const k=r.roles[u], good=A.filter(x=>!wwWolf(r,x)||r.roles[x]==="mol");
    if(wwWolf(r,u)){ if(hk&&!hw){ if(r.bt.wc!==r.day){ r.bt.wc=r.day; wwBotSay(r,u,"你選吧，我跟你","wolf",now); did=1; } return; }
      const W=r.n.w=r.n.w||{}, f=Object.values(W).find(x=>x&&x!=="x"); if(!W[u]){ W[u]=hk&&hw==="x"?"x":f||wwRnd1(good.filter(x=>x!==u))||"x"; if(!hk&&W[u]!=="x"&&A.filter(x=>wwWolf(r,x)).length>1) wwBotSay(r,u,wwRnd1([`今晚選 ${wwSeatN(r,W[u])} 號`,`${wwSeatN(r,W[u])} 號太會講了，先處理`]),"wolf",now); }
      if(k==="bty") r.n.chm=wwRnd1(good.filter(x=>x!==u&&x!==r.lc))||null; ok(u); return; }
    if(k==="man"){ const P=(r.priv[u]=r.priv[u]||[]), t=wwRnd1(A.filter(x=>x!==u&&!P.some(p=>p.t===x)))||wwRnd1(A.filter(x=>x!==u)); r.n.man=t; P.push({d:r.day,t,bad:wwWolf(r,t)&&r.roles[t]!=="mol"}); ok(u); return; }
    if(k==="grd"){ r.n.grd=wwRnd1(A.filter(x=>x!==r.lg))||null; ok(u); return; }
    if(k==="pr"){ if(!wwWolvesDone(r)) return; const p=r.n.pr={}, t=wwTarget(r); if(t&&r.pot.s&&Math.random()<.6){ p.s=1; r.pot.s=0; } else if(r.pot.k&&r.day>1&&Math.random()<.35){ p.k=wwBotPick(r,u,A); if(p.k) r.pot.k=0; } ok(u); return; }
    if(k==="cp"){ const L=A.slice().sort(()=>Math.random()-.5); r.lov=L.slice(0,2); r.n.cp=r.lov.slice(); ok(u); return; }
    if(k==="psh"){ r.push=r.push||{}; wwPushLeft(r,u).sort(()=>Math.random()-.5).slice(0,2).forEach(x=>r.push[x]=1); ok(u); return; }
    if(k==="wf"){ (r.idol=r.idol||{})[u]=wwRnd1(A.filter(x=>x!==u)); ok(u); } }); return did; }
/* 白天每個人講一句 */
function wwBotLine(r,u){ const k=r.roles[u], S=r.bt.sus, p=((r.priv||{})[u]||[]).filter(x=>x.d===r.day).pop(), t=wwBotPick(r,u,wwAl(r)), n=t?wwSeatN(r,t):0;
  if(k==="man"&&p&&r.alive[p.t]){ if(p.bad){ S[p.t]=(S[p.t]||0)+4; return `我是經紀人，昨晚查 ${wwSeatN(r,p.t)} 號，查殺`; } if(Math.random()<.4){ S[p.t]=(S[p.t]||0)-3; return `我跳經紀人，${wwSeatN(r,p.t)} 號是金水`; } }
  if(k==="hr"&&p&&Math.random()<(p.bad?.35:.7)) return `我是人事，昨天走的 ${wwSeatN(r,p.t)} 號是${p.bad?"爆料組":"公司的人，我們投錯了"}`;
  if(wwWolf(r,u)&&!r.bt.fake&&t&&Math.random()<.22){ r.bt.fake=1; S[t]=(S[t]||0)+2; return `我才是經紀人，${n} 號查殺`; }
  if(k==="top"&&Math.random()<.5) return wwRnd1(["對，就是我，你們投我啊","我昨晚做了什麼不能說"]);
  if(t&&Math.random()<.6){ S[t]=(S[t]||0)+.6; return wwRnd1([`${n} 號剛剛講話怪怪的`,`我想聽 ${n} 號說一下`,`${n} 號一直沒重點，我會投他`,`我懷疑 ${n} 號`]); }
  return wwRnd1(["我是練習生，沒有資訊","先聽大家說","不要亂投，想清楚","經紀人要不要出來帶一下","昨晚的結果有點奇怪","我覺得可以歸票"]); }
/* 回玩家的話：有講號碼就跟著看那個人 */
function wwBotHear(r,m,now){ const n=+(/(\d{1,2})\s*號?/.exec(m.t)||[])[1], s=n&&r.seats[n-1], S=r.bt.sus, B=wwAl(r).filter(u=>u!==r.host&&!(s&&s.u===u)), u=wwRnd1(B);
  if(/(投|票)我/.test(m.t)&&!/(別|不要|不准|不能|誰|為什麼|幹嘛).{0,3}(投|票)我/.test(m.t)){ S[r.host]=(S[r.host]||0)+6; if(u) wwBotSay(r,u,wwRnd1(["你自己說的喔，那我投你","好啊，那就投你"]),"pub",now); return; }   /* 自己叫大家投他（想測炎上體質） */
  if(s&&r.alive[s.u]&&s.u!==r.host){ const good=/金水|好人|公司的人|不是/.test(m.t); S[s.u]=(S[s.u]||0)+(good?-2:/查殺|爆料組|狼/.test(m.t)?3:1.5); if(s.u.indexOf("bot:")===0&&!good&&Math.random()<.5){ wwBotSay(r,s.u,wwRnd1(["我不是，你為什麼懷疑我？","我是公司的人，別投我"]),"pub",now); return; } if(u) wwBotSay(r,u,good?`好，${n} 號先放著`:wwRnd1([`我也覺得 ${n} 號可以看一下`,`${n} 號你怎麼說？`]),"pub",now); return; }
  if(u) wwBotSay(r,u,wwRnd1(["你懷疑誰？","有道理，我再想想","你是什麼身分？","那要投幾號？"]),"pub",now); }
function wwBotStep(r,now){ if(r.st!=="on"||(r.pend||{})[r.host]||(r.lwq||{})[r.host]||(r.cp&&r.cp.u===r.host)) return false;   /* 玩家的遺言、開槍、交接還沒弄完就等他 */
  const H=r.host, B=r.bt=r.bt||{sus:{},said:{}}, due=ms=>now-Math.max(B.t||0,r.at)>=ms, act=()=>{ B.t=now; return true; }, bots=L=>L.filter(u=>u!==H), A=wwAl(r); B.sus=B.sus||{}; B.said=B.said||{};
  if(r.ph==="night"){ if(!due(2600)) return false; if(wwBotNight(r,now)) return act(); if(wwBotAfter(r,now,due)) return act(); if(wwNDone(r)&&now-r.at>4200){ wwNight(r,now); return act(); } return false; }
  if(r.lw){ const u=r.lw.u; if((r.lwq||{})[u]){ if(u===H||!due(1800)) return false; delete r.lwq[u]; r.ch=(r.ch||[]).concat({u,n:wwNm(r,u),t:wwBotLast(r,u),c:"pub",lw:2,d:r.day,ts:now}).slice(-300); wwLwCut(r,u); return act(); }
    if(wwBotAfter(r,now,due)) return act(); if(wwLwMore(r,u)||now<r.lw.dl) return false; wwToNight(r,now); return act(); }
  const q=bots(Object.keys(r.lwq||{}))[0]; if(q&&due(1500)){ delete r.lwq[q]; r.ch=(r.ch||[]).concat({u:q,n:wwNm(r,q),t:wwBotLast(r,q),c:"pub",lw:1,d:r.day,ts:now}).slice(-300); return act(); }
  if(wwBotAfter(r,now,due)) return act();
  const e=r.el; if(e){ if(e.st==="run"){ const L=bots(A).filter(u=>(e.run||{})[u]===undefined); if(L.length){ if(!due(1800)) return false; e.run=e.run||{}; L.forEach(u=>e.run[u]=Math.random()<.35?1:0); wwElStep(r,now); return act(); } return wwElStep(r,now)?act():false; }
    const key="e"+(e.pk||0), c=bots(wwElC(r)).find(u=>!B.said[key+u]); if(c){ if(!due(1500)) return false; B.said[key+c]=1; wwBotSay(r,c,wwRnd1(["選我，我會帶大家歸票","我想當隊長，我是公司的人","我參選，選我不會後悔","隊長給我，我會認真聽大家說"]),"pub",now); return act(); }
    const V=bots(wwElV(r)).filter(u=>!(e.v||{})[u]); if(V.length){ if(!due(2200)) return false; e.v=e.v||{}; V.forEach(u=>{ const C=wwElC(r).filter(x=>x!==u); e.v[u]=wwRnd1(C)||"x"; }); wwElStep(r,now); return act(); } return wwElStep(r,now)?act():false; }
  const hm=(r.ch||[]).filter(m=>m.u===H&&m.c==="pub"&&!m.lw&&m.ts>r.at).pop(); if(hm&&hm.ts>(B.hr||0)&&now-hm.ts>1300){ B.hr=hm.ts; wwBotHear(r,hm,now); return act(); }
  const sp=bots(A).filter(u=>!B.said[r.day+u]); if(sp.length){ if(!due(2300)) return false; const u=sp.find(x=>r.roles[x]==="man"&&((r.priv||{})[x]||[]).some(p=>p.d===r.day&&p.bad))||wwRnd1(sp); B.said[r.day+u]=1; wwBotSay(r,u,wwBotLine(r,u),"pub",now); return act(); }
  if(wwVoters(r).includes(H)&&!(r.v||{})[H]) return false; if(!due(1600)) return false;   /* 等玩家先投 */
  if(B.sk!==r.day){ B.sk=r.day; const hot=A.filter(u=>(B.sus[u]||0)>=3).sort((a,b)=>B.sus[b]-B.sus[a])[0], law=A.find(u=>u!==H&&!r.lawU&&wwCan(r,u,"law")), lek=A.find(u=>u!==H&&r.roles[u]==="lek"); if(law&&hot&&hot!==law&&Math.random()<.6){ wwLawDo(r,law,hot); return act(); } if(lek&&hot===lek&&Math.random()<.6){ const t=wwBotPick(r,lek,A); if(t){ wwLekDo(r,lek,t); return act(); } } }
  const V=bots(wwVoters(r)).filter(u=>!(r.v||{})[u]); if(V.length){ r.v=r.v||{}; r.vt=r.vt||{}; V.forEach(u=>{ r.v[u]=wwBotPick(r,u,A)||"x"; r.vt[u]=now-Math.floor(Math.random()*15e3); }); return act(); }
  if(wwVDone(r)&&due(1800)){ wwDay(r,now); return act(); } return false; }
/* 電腦出局後的開槍、交接隊長 */
function wwBotAfter(r,now,due){ if(!due(2200)) return 0; const A=wwAl(r), u=Object.keys(r.pend||{}).find(x=>x!==r.host&&!(r.lwq||{})[x]); if(u){ const p=r.pend[u]; delete r.pend[u]; const t=wwBotPick(r,u,A); if(t) wwPendDo(r,u,t,p); else wwLwCut(r,u); return 1; }
  if(r.cp&&r.cp.u!==r.host&&!(r.lwq||{})[r.cp.u]){ const c=r.cp.u, t=Math.random()<.8?wwRnd1(A):null; delete r.cp; if(t) r.sh=t; wwLog(r,t?`${wwNm(r,c)} 把隊長交給 ${wwNm(r,t)}`:`${wwNm(r,c)} 沒有交出隊長（撕警徽），之後沒有隊長`); wwLwCut(r,c); return 1; } return 0; }
