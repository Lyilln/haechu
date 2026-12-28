/* 12/28 她：短局（狼人殺＋阿瓦隆的身分）。r.qk＝1 的桌才走這裡，一般的桌完全不受影響。
   ・經紀人開場就知道爆料組是誰（內鬼看不到），但不能說：說太明的話送不出去；爆料組全部被抓到後，還能猜一次誰是經紀人，猜中就翻盤
   ・執行長（派西維爾）看到兩個名字，一個是經紀人、一個是冒牌經紀人（莫甘娜）
   ・最多 3 天、第一天直接從白天開始；3 天沒抓完爆料組贏
   ・湊人：開桌 3 分鐘沒滿就用電腦補位；玩到一半整天沒講話也沒投票的，電腦先幫他玩，回來按一下就接回去
   先只有管理員開得了（派對設定裡可以開放給大家）。 */
/* QG_READ：電腦好人看人的眼光（0＝亂猜）。模擬過：真人當經紀人、會暗示時大約一半會贏 */
const QG_READ=.7, QG_DAYS=3, QG_FILL=180e3, QG_T={day:150e3,night:40e3,lw:25e3,gs:45e3,first:20e3};
const QG_PRE={7:"pap fak man ceo trn trn trn",8:"pap fak man ceo grd trn trn trn",9:"pap fak man ceo grd trn trn trn trn",10:"pap fak man ceo grd trn trn trn trn trn"};
const QG_TX={man:"阿瓦隆的梅林。你知道爆料組是誰，但不能直接說。最後被猜中是你，他們就翻盤",
  ceo:"阿瓦隆的派西維爾。你會看到兩個名字，一個是經紀人，一個是冒牌的。想辦法分出來，別讓經紀人被認出來",
  fak:"阿瓦隆的莫甘娜。執行長會看到你和經紀人兩個名字，騙他相信你才是真的",
  mol:"阿瓦隆的莫德雷德。經紀人看不到你。你認得隊友，隊友不知道有你；隊友都出局後，換你爆料",
  pap:"狼人殺的狼人。晚上跟隊友爆料一個人。快輸的時候還能猜一次誰是經紀人，猜中就翻盤"};
const QG_DO={pap:["跟隊友一起選一個人爆料，先猜誰最像經紀人","假裝自己是練習生，留意誰一直投對人。隊友全部出局後，還能一起猜經紀人"],
  man:["不用做什麼，你一開始就知道爆料組是誰","暗示大家往對的方向想。說太明會送不出去，每次都投對也會被認出來"],
  ceo:["沒有事，等天亮","你看到的兩個人裡有一個是真的經紀人。跟著真的那個走，也可以替他擋"],
  fak:["跟隊友一起選一個人爆料","學經紀人講話，讓執行長相信你。隊友全部出局後，還能一起猜經紀人"]};
const qgRoom=()=>{ const r=wwRS()&&wwRid()?wwGet(wwRid()):null; return r&&r.qk?r:null; };
const qgCan=()=>wwAdm()||(wwLive()&&wwCfg().qk===true);
const qgBotU=u=>/^bot:/.test(u);
const qgAuto=(r,u)=>qgBotU(u)||!!(r.auto||{})[u];
const qgBad=r=>wwU(r).filter(u=>wwWolf(r,u));
const qgSeen=r=>qgBad(r).filter(u=>r.roles[u]!=="mol");              /* 經紀人看得到的 */
const qgPair=r=>wwU(r).filter(u=>/^(man|fak)$/.test(r.roles[u]));     /* 執行長看到的兩個（照座位排，看不出誰是誰） */

/* ---------- 開始 ---------- */
function qgDeal(r,now){ r.size=r.seats.length; r.set=QG_PRE[r.size].split(" "); r.cap=0; wwDeal(r); const U=wwU(r), mix=L=>L.sort(()=>Math.random()-.5), hum=U.filter(u=>!qgBotU(u)), bot=mix(U.filter(qgBotU)), sp=mix(r.set.filter(k=>k!=="trn")), tr=r.set.filter(k=>k==="trn");
  /* 電腦先拿練習生；真人不夠時，剩下的身分才輪到電腦 */
  const left=[]; bot.forEach(u=>{ if(tr.length) r.roles[u]=tr.pop(); else left.push(u); }); const pool=mix(sp.concat(tr)); mix(hum.concat(left)).forEach(u=>r.roles[u]=pool.pop());
  if(r.want&&hum.length===1&&r.set.includes(r.want)&&r.roles[hum[0]]!==r.want){ const o=U.find(u=>r.roles[u]===r.want); r.roles[o]=r.roles[hum[0]]; r.roles[hum[0]]=r.want; }
  const m=U.find(u=>r.roles[u]==="man"); r.priv[m]=qgSeen(r).map(t=>({d:0,t,bad:true}));
  Object.assign(r,{ph:"day",day:1,at:now,dl:now+QG_T.day+QG_T.first,hot:[],vt:{},vr:null,cf:0,auto:{},vh:{},bt:{sus:{},said:{},exp:{}}}); qiDeal(r); fbDraw(r); return r; }
function qgFill(r,now){ r.seats=r.seats.filter(s=>s.in); const n=r.size, used=new Set(r.seats.map(s=>String(s.n).toLowerCase())), N=WW_BN.filter(x=>!used.has(x.toLowerCase())).sort(()=>Math.random()-.5); for(let i=r.seats.length;i<n;i++) r.seats.push({u:"bot:"+(i+1),n:N.pop()||"電腦 "+(i+1),in:1}); r.seats.sort(()=>Math.random()-.5); return qgDeal(r,now); }

/* ---------- 不能說的話 ----------
   身分的稱呼：這桌所有人都不能打（只擋經紀人的話，敢說的就一定不是他，等於幫爆料組刪掉選項）
   經紀人自己：不能把爆料組的號碼或名字，跟「狗仔、一定是」這種話放在一起；也不能一次點完全部的爆料組
   分兩則送也算（前一則很短時會接起來看） */
const qgN=t=>String(t||"").normalize("NFKC").toLowerCase().replace(/[\u200b-\u200f\ufe0f\u20e3\s.,，。、!！?？~～…·・\-_*'"「」()（）\/|]/g,"");
const QG_ROLE=/[經经][紀纪济濟理]人?|梅林|[預预]言家|merlin|manager|ㄐㄧㄥㄐㄧ|jingji|執行長|执行长|派西維爾|莫甘娜|冒牌/;
const QG_SURE=/爆料[組组]|狗仔|內鬼|内鬼|狼|[壞坏]人|[查]殺|查杀|臥底|卧底|兇手|凶手|一定是|[絕绝][對对]|就是|[確确]定|肯定|百分|100%|相信我|我知道|看得到|保[證证]|真的是/;
function qgHits(r,t){ const C="一二三四五六七八九十", H=new Set(), x=qgN(t); (String(t||"").normalize("NFKC").match(/\d{1,2}(?!\d|\s*[天票個个點点次秒分%])/g)||[]).forEach(n=>{ const s=r.seats[+n-1]; if(s) H.add(s.u); }); (x.match(/[一二三四五六七八九十](?=[號号])/g)||[]).forEach(c=>{ const s=r.seats[C.indexOf(c)]; if(s) H.add(s.u); });
  r.seats.forEach(s=>{ const n=qgN(s.n); if([...n].length>=2&&x.includes(n)) H.add(s.u); }); return [...H]; }
function qgBlock(r,me,t){ if(!r||!r.qk||r.st!=="on") return ""; if(QG_ROLE.test(qgN(t))) return "這桌不能說出身分的名字，換個說法";
  if(r.roles[me]!=="man") return ""; const p=(r.ch||[]).filter(m=>m.u===me&&m.c==="pub"&&!m.fk).pop(), near=p&&Date.now()-p.ts<9e4&&qgN(p.t).length<=7&&qgN(t).length<=7, all=near?p.t+" "+t:t, H=qgHits(r,all), B=qgSeen(r).filter(u=>r.alive[u]);
  if(!B.some(u=>H.includes(u))) return ""; if(QG_SURE.test(qgN(all))) return "講太明了，爆料組會認出你。換成暗示"; if(B.length>1&&B.every(u=>H.includes(u))&&H.length===B.length) return "一次把兩個都點出來，太明顯了"; return ""; }

/* ---------- 時間到、沒上線的人 ---------- */
const qgSaid=(r,u)=>qiMute(r,u)||(r.ch||[]).some(m=>m.u===u&&m.c==="pub"&&!m.lw&&!m.fk&&m.ts>=r.at);
function qgAway(r){ if(r.ph!=="day"||r.lw||r.gs) return; const L=wwVoters(r).filter(u=>!qgAuto(r,u)&&!(r.v||{})[u]&&!qgSaid(r,u)); L.forEach(u=>{ (r.auto=r.auto||{})[u]=1; }); if(L.length) wwLog(r,`${L.map(u=>wwNm(r,u)).join("、")} 今天沒有上線，先由電腦代玩`); }
function qgOver(r,win,now){ r.win=win; r.st="done"; r.endAt=now; r.pend={}; return true; }
/* 每次投票後記下誰投對：最後猜經紀人時，電腦會看誰一直投對 */
function qgVoted(r){ Object.keys(r.v||{}).forEach(u=>{ const t=r.v[u]; if(t&&t!=="x"&&!wwWolf(r,u)) (r.vh=r.vh||{})[u]=(r.vh[u]||0)+(wwWolf(r,t)?1:-.7); }); }
function qgGuessStart(r,now){ r.gs={dl:now+QG_T.gs,v:{}}; delete r.lw; r.lwq={}; r.pend={}; r.at=now; r.dl=r.gs.dl+6e5; wwLog(r,"爆料組全部被抓到了！他們還能猜一次誰是經紀人"); return true; }
const qgCands=r=>wwU(r).filter(u=>!wwWolf(r,u));
function qgAutoGuess(r){ const L=qgCands(r), E=(r.bt||{}).exp||{}, w=L.map(u=>Math.exp(((r.vh||{})[u]||0)*.5+(E[u]||0)*.6)), s=w.reduce((a,b)=>a+b,0); let x=Math.random()*s; for(let i=0;i<L.length;i++){ x-=w[i]; if(x<=0) return L[i]; } return L[0]; }
function qgGuessEnd(r,now){ const V=r.gs.v, C={}; Object.keys(V).forEach(u=>{ C[V[u]]=(C[V[u]]||0)+1; }); const mx=Math.max(0,...Object.values(C)), T=Object.keys(C).filter(t=>C[t]===mx), t=T.length?wwRnd1(T):qgAutoGuess(r); r.gd={t,ok:r.roles[t]==="man"}; delete r.gs;
  wwLog(r,`爆料組猜經紀人是 ${wwNm(r,t)}，${r.gd.ok?"猜中了，直接翻盤":"猜錯了"}`); return qgOver(r,r.gd.ok?"w":"g",now); }

/* ---------- 電腦（補位的、代玩的） ---------- */
function qgSus(r,now){ const B=r.bt, M=(r.ch||[]).filter(m=>m.c==="pub"&&!m.lw&&m.ts>(B.hr||0)); if(!M.length) return; B.hr=M[M.length-1].ts; M.forEach(m=>{ if(qgBotU(m.u)&&!m.fk) return; const H=qgHits(r,m.t).filter(u=>u!==m.u&&r.alive[u]), ok=/金水|好人|沒問題|相信|不是/.test(m.t); H.forEach(u=>{ B.sus[u]=(B.sus[u]||0)+(ok?-1.2:/狗仔|爆料組|狼|一定|就是/.test(m.t)?1.9:1.8); if(!m.fk&&!wwWolf(r,m.u)&&wwWolf(r,u)&&!ok) B.exp[m.u]=(B.exp[m.u]||0)+.5; }); if(H.length&&H[0]!==m.u) B.ans={u:H[0],f:m.u,ok:ok?1:0}; else if(!H.length) B.ans={f:m.u}; }); }
const qgSay=(r,u,t,now)=>{ wwBotSay(r,u,fbBot(r,u,t),"pub",now); r.bt.said[r.day+u]=1; return true; };
function qgLine(r,u){ const A=wwAl(r).filter(x=>x!==u), S=r.bt.sus, w=wwWolf(r,u), man=r.roles[u]==="man", L=w?A.filter(x=>!wwWolf(r,x)):man&&Math.random()<.6?A.filter(x=>qgSeen(r).includes(x)):A; const t=wwRnd1(L.length?L:A), n=wwSeatN(r,t);
  if(Math.random()<.68){ S[t]=(S[t]||0)+(man?.8:.55); return wwRnd1([`${n} 號剛剛是不是有點緊張`,`我想聽 ${n} 號說一下`,`${n} 號今天話好少`,`我對 ${n} 號沒什麼把握`,`先看 ${n} 號好不好`]); } return wwRnd1(["先聽大家說","不要亂投，想清楚","只有 3 天，要快一點","有人一直在帶風向吧","誰都不講話最可疑"]); }
function qgPick(r,u){ const A=wwAl(r), w=wwWolf(r,u); if(r.roles[u]==="man"&&Math.random()<.3) return wwRnd1(A.filter(x=>x!==u)); if(w||r.roles[u]==="man") return wwBotPick(r,u,A)||"x"; const S=r.bt.sus; return A.filter(x=>x!==u).map(x=>[x,(S[x]||0)+(wwWolf(r,x)?QG_READ:0)+Math.random()*2]).sort((a,b)=>b[1]-a[1])[0][0]; }
function qgBots(r,now){ const B=r.bt=r.bt||{sus:{},said:{},exp:{}}, A=wwAl(r), auto=A.filter(u=>qgAuto(r,u)), due=ms=>now-Math.max(B.t||0,r.at)>=ms, act=()=>{ B.t=now; return true; }; B.exp=B.exp||{};
  if(r.lw){ const u=r.lw.u; if((r.lwq||{})[u]&&qgAuto(r,u)&&due(2200)){ delete r.lwq[u]; r.ch=(r.ch||[]).concat({u,n:wwNm(r,u),t:wwRnd1(["大家加油，我先下線了","記得看誰一直帶風向","你們會後悔的","我真的不是"]),c:"pub",lw:2,d:r.day,ts:now}).slice(-300); wwLwCut(r,u); return act(); } return false; }
  if(r.ph==="night"){ if(!due(3000)) return false; const d=r.n.done=r.n.done||{}; let did=0; wwNeedN(r).filter(u=>auto.includes(u)&&!d[u]).forEach(u=>{ const k=r.roles[u], good=A.filter(x=>!wwWolf(r,x)); if(wwWolf(r,u)){ const W=r.n.w=r.n.w||{}, hw=A.filter(x=>wwKw(r,x)&&!qgAuto(r,x)); if(hw.some(x=>!W[x])&&now<r.dl-6e3) return; const f=Object.values(W).find(x=>x&&x!=="x"); W[u]=f||wwRnd1(good)||"x"; }
      else if(k==="grd") r.n.grd=wwRnd1(A.filter(x=>x!==r.lg))||null; else if(k==="pr"){ if(!wwWolvesDone(r)) return; const p=r.n.pr={}; if(r.pot.s&&wwTarget(r)&&Math.random()<.6){ p.s=1; r.pot.s=0; } } d[u]=1; did=1; }); return did?act():false; }
  qgSus(r,now); if(B.ans&&due(2600)){ const a=B.ans; delete B.ans; if(a.u&&qiMute(r,a.u)) a.ok=1; const L=auto.filter(u=>u!==a.f&&!qiMute(r,u)), s=a.u&&auto.includes(a.u)&&!a.ok?a.u:wwRnd1(L.filter(u=>u!==a.u)); if(s){ const n=a.u?wwSeatN(r,a.u):0; return qgSay(r,s,s===a.u?wwRnd1(["我不是，為什麼懷疑我？","我只是在想事情"]):a.u?(a.ok?`好，${n} 號先放著`:wwRnd1([`我也覺得 ${n} 號可以看一下`,`${n} 號你怎麼說？`])):wwRnd1(["那你懷疑誰？","有道理","我再想想"]),now)&&act(); } }
  if(due(3000)&&(qiBot(r,now)||ghBot(r,now))) return act();
  const q=auto.filter(u=>!B.said[r.day+u]&&!qiMute(r,u)); if(q.length&&due(5200)) { const u=wwRnd1(q); return qgSay(r,u,qgLine(r,u),now)&&act(); }
  const V=wwVoters(r).filter(u=>qgAuto(r,u)&&!(r.v||{})[u]), H=wwVoters(r).filter(u=>!qgAuto(r,u)); if(V.length&&!q.length&&(H.length?H.every(u=>(r.v||{})[u]):now-r.at>2e4)||V.length&&now>r.dl-12e3){ r.v=r.v||{}; r.vt=r.vt||{}; V.forEach((u,i)=>{ r.v[u]=qgPick(r,u); r.vt[u]=now+i; }); return act(); } return false; }
/* 每一秒檢查一次（從 wwStep 進來） */
function qgStep(r,now){ if(r.st==="wait"){ const inN=r.seats.filter(s=>s.in).length; if(!inN) return false; if(inN>=r.size&&!r.seats.some(s=>s.tg)) return qgDeal(r,now); if(now<(r.fa||9e15)) return false; if(!r.want&&inN<2){ r.fa=now+QG_FILL; return r; } return qgFill(r,now); }
  if(r.st!=="on") return false; if(r.win){ wwWin(r); return r; }
  if(now-wwTill(r)>6e4){ wwTillSet(r,now+4e4); r.bt.t=now; return r; }   /* 剛剛大家都不在（手機關掉）：多給 40 秒，不要一回來就一路跳過去 */
  if(r.gs){ const N=qgBad(r).filter(u=>!qgAuto(r,u)); if(N.length?(N.every(u=>r.gs.v[u])||now>=r.gs.dl):now-r.at>6e3) return qgGuessEnd(r,now),r; return false; }
  if(qgBots(r,now)) return r;
  if(r.ph==="night"){ if(now>=r.dl||wwNDone(r)){ if(now>=r.dl) wwAl(r).filter(u=>wwKw(r,u)&&!(r.n.w||{})[u]).forEach(u=>{ (r.n.w=r.n.w||{})[u]=Object.values(r.n.w).find(x=>x&&x!=="x")||wwRnd1(wwAl(r).filter(x=>!wwWolf(r,x)))||"x"; }); wwNight(r,now); return r; } return false; }
  if(r.lw){ if(now<r.lw.dl) return false; wwToNight(r,now); return r; }
  if(now>=r.dl||wwVDone(r)){ if(now>=r.dl) qgAway(r); wwDay(r,now); return r; } return false; }

/* ---------- 畫面 ---------- */
const qgLb=(r,me,u)=>r.roles&&r.roles[me]==="ceo"&&u!==me&&qgPair(r).includes(u)?`<span class="wwg-rl lv">經紀人？</span>`:"";
const qgTag=(r,u,x)=>r.qk&&qiMute(r,u)&&r.alive[u]?`<span class="wwg-vc sh">封口</span>`:!r.qk||x||r.st!=="on"||!r.alive[u]?"":qgBotU(u)?`<span class="wwg-vc sh">電腦</span>`:qgAuto(r,u)?`<span class="wwg-vc sh">代玩中</span>`:"";
function qgNote(r,me){ const k=r.roles[me], nm=L=>L.map(u=>wwNo(r,u)).join("、"); return k==="man"?`爆料組是 ${nm(qgSeen(r))}。${r.set.includes("mol")?"還有一個內鬼你看不到。":""}<br>只有你知道，不能直接說，用暗示的`:k==="ceo"?`${nm(qgPair(r))}，其中一個是經紀人，另一個是冒牌的`:k==="fak"?`執行長會看到你和經紀人兩個名字。隊友：${nm(wwMates(r,me))||"沒有"}`:""; }
/* 今天還沒講話：給三句現成的，按一下就送出，不用打字 */
function qgChips(r,me){ if(!r.qk||r.st!=="on"||r.ph!=="day"||r.lw||r.gs||!r.alive[me]||qgSaid(r,me)||fbOn(r)&&r.fb.u===me) return ""; const A=wwAl(r).filter(u=>u!==me), h=(r.day*7+me.length*3+(r.at%97))%A.length, n=wwSeatN(r,A[h]); return `<div class="qg-q">${[`${n} 號今天話好少`,"大家懷疑誰？","我先聽大家說"].map(t=>`<button data-a="qgSay" data-t="${t}">${t}</button>`).join("")}</div>`; }
function qgAwayBar(r,me){ return r.qk&&r.st==="on"&&(r.auto||{})[me]?`<button class="qg-bk" data-a="qgBack">你剛剛不在，電腦在幫你玩。<b>按這裡換回自己玩</b></button>`:""; }
function qgGuessHtml(r,me,ph,wrap,sel){ const seat=r.seats.some(s=>s.u===me), bad=seat&&wwWolf(r,me), my=bad&&r.gs.v[me];
  if(!bad||my) return wrap("",ph("最後一次機會")+`<div class="wwg-wt"><span class="wwg-lb">${my?`你猜 ${wwNo(r,my)}・等隊友選好`:seat&&r.roles[me]==="man"?"爆料組正在猜誰是經紀人……希望他們沒發現你":"爆料組全部被抓到了，正在猜誰是經紀人"}</span>${wwFeed(r,me,"ro")}</div>`);
  const C=qgCands(r), items=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>C.includes(x.u)), si=items.findIndex(x=>x.u===sel); setTimeout(()=>wwFanMount(r.id+":gs",items,si,k=>{ (ui.wwSel=ui.wwSel||{})[r.id]=items[k].u; wwRr(); }),0);
  return wrap("wwg-act",ph("最後一次機會")+`<div class="wwg-pr" id="wwPr"><b>誰是經紀人？</b><small>${si>=0?`選了 <em>${wwNo(r,sel)}</em>`:"你們都被抓到了，但猜中就直接翻盤"}</small></div>${wwFanHtml()}<div class="wwg-bt"><button class="wwg-btn" data-a="qgGs" ${si>=0?"":"disabled"}>${si>=0?`猜 ${wwNo(r,sel)}`:"選一個人"}</button></div>`); }
const qgEndT=r=>r.gd?(r.gd.ok?`猜中了！經紀人就是 ${esc(wwNm(r,r.gd.t))}`:`爆料組猜 ${esc(wwNm(r,r.gd.t))}，猜錯了`):r.tmo?`${QG_DAYS} 天到了，還有爆料組沒被抓到`:"";
const QG_HOW=["短局不一樣的地方","",[["最多 3 天","第一天直接開始聊天。3 天內沒抓完，爆料組就贏"],["經紀人","一開始就知道爆料組是誰，但不能直接說。說太明的話會送不出去"],["不能說","所有人都不能打出「經紀人」這類的稱呼"],["執行長","看到兩個名字，一個是真的經紀人，一個是冒牌的"],["最後翻盤","爆料組全部被抓到後，可以一起猜一次誰是經紀人，猜中就贏"],["道具","每人開場偷偷拿一個，整場用一次，白天才能用，出局就不能用了"],["倒楣鬼","每天早上抽一個人，要照規定說話。說滿 2 句沒犯規，票算 2 票；犯規的話，今天的票不算"],["出局","變成小鬼，每天可以鬧一個還在玩的人：把他的話翻過來、偷幾個字，或嚇他一跳"],["沒上線","整天沒講話也沒投票，電腦會先幫你玩，回來按一下就換回自己"]]];
const QG_WHOW=x=>x[0]==="在玩什麼"||x[0]==="怎麼贏"||x==="ROLES"||x[0]==="我們的詞";

/* ---------- 開桌 ---------- */
function qgSheet(){ const d=ui.qgD||(ui.qgD={n:7,k:""}), el=document.getElementById("wwSheet")||document.createElement("div"), S=Object.keys(wwCnt(QG_PRE[d.n].split(" "))); if(d.k&&!S.includes(d.k)) d.k=""; el.id="wwSheet"; el.className="ww-sh"; const C=wwCnt(QG_PRE[d.n].split(" "));
  el.innerHTML=`<div class="ww-shc ww-nw"><button class="ww-sx" data-a="wwShX" aria-label="關閉">${WW_X}</button><h3>短局</h3><p class="ww-ps">最多 3 天，大約 10 分鐘。3 分鐘沒坐滿，電腦會補位</p>
    <div class="ww-rw"><span>人數</span><div class="ww-num"><button data-a="qgD" data-n="-1" aria-label="少一人" ${d.n<=7?"disabled":""}>−</button><b>${d.n} 人</b><button data-a="qgD" data-n="1" aria-label="多一人" ${d.n>=10?"disabled":""}>＋</button></div></div>
    <div class="ww-hd"><span>自己試玩，我要當</span><button data-a="qgD" data-k="">${d.k?"改成隨機":"隨機"}</button></div>
    <div class="ww-cg pick">${S.map(k=>`<div class="${d.k===k?"fo":d.k?"no":""}"><button data-a="qgD" data-k="${k}" aria-label="${WWR[k][0]}">${wwMini(k,C[k])}${WWR[k][0]}</button></div>`).join("")}</div>
    <div class="ww-nb"><p class="ww-int">${d.k?`<b>${WWR[d.k][0]}<i class="${WWR[d.k][1]}">${WW_FAC[WWR[d.k][1]]}</i></b>${QG_TX[d.k]||wwTx(d.k)}`:"大家都看得到這桌，可以進來坐。選了身分就是自己試玩，別人看不到"}</p><button class="wwg-btn" data-a="qgGo">開桌</button></div></div>`; if(!el.parentNode) document.body.appendChild(el); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='qg']"); if(!t||!/^qg(New|D|Go|Now|Wait|Say|Back|Gs)$/.test(t.dataset.a)||!wwRS()) return; const a=t.dataset.a, id=wwRid(), me=wwMe();
  if(a==="qgNew"){ if(!qgCan()) return; ui.qgD=null; qgSheet(); }
  else if(a==="qgD"){ const d=ui.qgD; if(t.dataset.n) d.n=Math.max(7,Math.min(10,d.n+(+t.dataset.n))); else d.k=t.dataset.k; qgSheet(); }
  else if(a==="qgGo"){ if(!qgCan()||t._b) return; t._b=1; const d=ui.qgD, sh=document.getElementById("wwSheet"), r=wwRoomNew({name:(wwMyName()+" 的短局").slice(0,16),mode:"rt",size:d.n,cap:0,qk:1,fa:Date.now()+QG_FILL,set:QG_PRE[d.n].split(" ")}); if(d.k) r.want=d.k; wwEdit(r.id,()=>r).then(ok=>{ t._b=0; if(!ok) return; if(sh) sh.remove(); navTo(location.hash.replace(/&r=.*/,"")+"&r="+r.id); }); }
  else if(a==="qgNow") wwEdit(id,r=>r&&r.qk&&r.st==="wait"&&r.host===me&&r.seats.some(s=>s.in)?qgFill(r,Date.now()):false).then(ok=>{ const r=ok&&wwGet(id); if(r) wwPush(r,r.seats.map(s=>s.u).filter(u=>!qgBotU(u)),"開始了！快來看你的身分"); });
  else if(a==="qgWait") wwEdit(id,r=>{ if(!r||!r.qk||r.st!=="wait"||r.host!==me) return false; r.fa=Math.max(r.fa||0,Date.now())+3e5; return r; });
  else if(a==="qgSay"){ const v=t.dataset.t; wwEdit(id,r=>{ if(!r||r.st!=="on"||r.ph!=="day"||!r.alive[me]||r.gs||r.lw) return false; if(qiMute(r,me)) return false; delete (r.auto||{})[me]; r.ch=(r.ch||[]).concat({u:me,n:wwNm(r,me),t:v,c:"pub",ts:Date.now()}).slice(-300); ghHit(r); return r; }); }
  else if(a==="qgBack") wwEdit(id,r=>{ if(!r||!(r.auto||{})[me]) return false; delete r.auto[me]; if(r.v) delete r.v[me]; return r; }).then(ok=>{ if(ok) toast("換回你自己玩了"); });
  else if(a==="qgGs"){ const sel=ui.wwSel&&ui.wwSel[id]; if(!sel) return; wwEdit(id,r=>{ if(!r||!r.gs||!r.seats.some(s=>s.u===me)||!wwWolf(r,me)||!qgCands(r).includes(sel)) return false; r.gs.v[me]=sel; return wwStep(r,Date.now())||r; }).then(ok=>{ if(ok) (ui.wwSel=ui.wwSel||{})[id]=null; }); } });
