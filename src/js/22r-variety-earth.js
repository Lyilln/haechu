/* 12/25 綜藝・地球娛樂室（지구오락실）：取代兩天一夜。一集隨機 3 個小遊戲
   疊疊樂、動物疊疊塔：輪流，弄倒的人這一關最後一名
   夾娃娃機、彈珠台、推硬幣機：每人 3 次（硬幣 5 枚），比分數
   三關名次加總：第一名冠軍（頭像金冠 3 天＋500），最後一名由粉絲投票決定頭像懲罰（3 天）
   每一步都存「輸入」（點哪裡、什麼時機），結果用固定亂數算，誰的手機算都一樣，粉絲看重播也一樣 */
const EA_G={jenga:{n:"疊疊樂",t:"抽到倒的人輸",turn:1},tower:{n:"動物疊疊塔",t:"疊到掉的人輸",turn:1},
  claw:{n:"夾娃娃機",t:"三次機會",tries:3},plinko:{n:"彈珠台",t:"三顆珠子",tries:3},coin:{n:"推硬幣機",t:"五枚硬幣",tries:5}};
const EA_FX={water:"水彈",flour:"麵粉",panda:"熊貓眼塗鴉",band:"꼴찌 頭帶",cloud:"頭上下雨"};
const EA_TURN=8*36e5, EA_JL=12, EA_JMAX=24, EA_TMAX=16;
const EA_PL=[10,30,60,100,60,30,10];
function eaNew(id,mids){ const r=obRng(id+"ea"), K=Object.keys(EA_G).sort(()=>r()-.5).slice(0,3); return {g:K,ord:mids.slice().sort((a,b)=>strHash(id+"o"+a)-strHash(id+"o"+b)),mv:{},pv:{}}; }
const eaMv=(ep,g)=>(ep.ea.mv[g]||[]);
/* ---------- 疊疊樂 ---------- */
function eaJState(ep){ const M=eaMv(ep,"jenga"), B={}; for(let l=0;l<EA_JL;l++) B[l]=[1,1,1]; let out=null, k=0, wob=0; const steps=[];
  for(const m of M){ if(out) break; const [l,p]=m.b; if(!B[l]||!B[l][p]){ k++; continue; } const r=obRng(ep.id+"j"+k)();
    B[l][p]=0; const left=B[l].reduce((a,b)=>a+b,0), lone=left===1&&!B[l][1], base=p===1?.05:.1, low=(EA_JL-l)/EA_JL*.05;
    const risk=Math.min(.95,base+low+(1-(m.q||0))*.28+(lone?.3:0)+wob); wob+=.012; const fall=r<risk; steps.push({m,risk,fall,wob}); if(fall) out=m.mid; k++; }
  return {B,out,steps,k,done:!!out||M.length>=EA_JMAX}; }
/* ---------- 動物疊疊塔 ---------- */
const EA_SH=[{s:"box",w:.9,h:.34},{s:"round",w:.7,h:.42},{s:"tri",w:.95,h:.4},{s:"box",w:.55,h:.5},{s:"bean",w:1.15,h:.26},{s:"round",w:.5,h:.5},{s:"box",w:1.05,h:.3}];
const eaPiece=(ep,i)=>EA_SH[Math.floor(obRng(ep.id+"tp"+i)()*EA_SH.length)];
function eaTState(ep){ const M=eaMv(ep,"tower"), P=[{x:0,w:1.3,h:.3,s:"base"}]; let out=null;
  for(let i=0;i<M.length&&!out;i++){ const pc=eaPiece(ep,i), x=Math.max(-.75,Math.min(.75,M[i].x)); const np={...pc,x}; P.push(np);
    /* 每一層：上面所有東西的重心要落在這層「頂面能撐住的範圍」裡 */
    for(let j=P.length-2;j>=0;j--){ const sup=P[j], up=P.slice(j+1), mass=up.reduce((a,q)=>a+q.w*q.h,0), cx=up.reduce((a,q)=>a+q.x*q.w*q.h,0)/mass;
      const half=sup.w/2*(sup.s==="round"?.35:sup.s==="tri"?.22:sup.s==="bean"?.8:1); if(Math.abs(cx-sup.x)>half||Math.abs(P[j+1].x-sup.x)>sup.w/2+P[j+1].w*.35){ out=M[i].mid; np.fall=1; break; } } }
  return {P,out,done:!!out||M.length>=EA_TMAX}; }
/* ---------- 輪到誰 ---------- */
function eaTurn(ep,g){ const st=g==="jenga"?eaJState(ep):eaTState(ep); if(st.done||ep.st!=="on") return null; const M=eaMv(ep,g), O=ep.ea.ord, last=M.length?M[M.length-1].ts:ep.ts;
  return {mid:O[M.length%O.length],dl:last+EA_TURN}; }
/* 輪到的人 8 小時沒動：系統幫他隨便做一步（誰的手機先看到誰補） */
function eaAuto(ep){ let ch=false; ["jenga","tower"].filter(g=>ep.ea.g.includes(g)).forEach(g=>{ for(let n=0;n<6;n++){ const t=eaTurn(ep,g); if(!t||Date.now()<t.dl) break; const r=obRng(ep.id+g+"auto"+eaMv(ep,g).length);
    let m; if(g==="jenga"){ const st=eaJState(ep), C=[]; for(let l=0;l<EA_JL-2;l++) [0,1,2].forEach(p=>{ if(st.B[l][p]) C.push([l,p]); }); if(!C.length) break; m={b:C[Math.floor(r()*C.length)],q:.3+r()*.4}; } else m={x:(r()-.5)*.9};
    (ep.ea.mv[g]=ep.ea.mv[g]||[]).push({...m,mid:t.mid,ts:t.dl,auto:1}); ch=true; } }); return ch; }
/* ---------- 單人關卡 ---------- */
const eaTries=(ep,g,mid)=>((ep.ea.mv[g]||[]).filter(m=>m.mid===mid));
const EA_PLUSH=7;
function eaClawRes(ep,mid,k,x){ const P=eaClawPos(ep,mid), got=eaTries(ep,"claw",mid).slice(0,k).filter(m=>m.r==="got").map(m=>m.p); let best=-1, d=9;
  P.forEach((q,i)=>{ if(got.includes(i)) return; const dd=Math.abs(q-x); if(dd<d){ d=dd; best=i; } }); const r=obRng(ep.id+"c"+mid+k)(), p=Math.max(.04,Math.min(.8,.82-d*7));
  return best<0?{r:"miss",p:-1}:r<p?{r:"got",p:best}:r<p+.18?{r:"drop",p:best}:{r:"miss",p:best}; }
const eaClawPos=(ep,mid)=>{ const r=obRng(ep.id+"cp"+mid); return Array.from({length:EA_PLUSH},(_,i)=>.1+(i+.15+r()*.7)/EA_PLUSH*.8); };
function eaPlinkoPath(ep,mid,k,x){ const r=obRng(ep.id+"p"+mid+k), rows=8, path=[x]; let cx=x; for(let i=0;i<rows;i++){ const off=(cx*7)%1; cx+= (r()<(off<.5?.62:.38)?-1:1)*.0625+(r()-.5)*.01; cx=Math.max(.03,Math.min(.97,cx)); path.push(cx); }
  return {path,slot:Math.max(0,Math.min(6,Math.floor(cx*7)))}; }
function eaCoinState(ep,mid){ const r0=obRng(ep.id+"cn"+mid), P=[0,1,2,3].map(i=>({x:.14+i*.24,e:.55+r0()*.4})); let won=0; const steps=[];
  eaTries(ep,"coin",mid).forEach((m,k)=>{ const r=obRng(ep.id+"cn"+mid+k), fell=[]; P.forEach((q,i)=>{ if(q.e<=0) return; const d=Math.abs(q.x-m.x); if(d<.2){ q.e-=.32*(1-d/.2)+r()*.12; if(q.e<=0){ won++; fell.push(i); } } }); steps.push({x:m.x,fell}); });
  return {P,won,steps}; }
function eaScore(ep,g,mid){ const T=eaTries(ep,g,mid); if(g==="claw") return T.filter(m=>m.r==="got").length*100; if(g==="plinko") return T.reduce((a,m,k)=>a+EA_PL[eaPlinkoPath(ep,mid,k,m.x).slot],0); if(g==="coin") return eaCoinState(ep,mid).won*150; return 0; }
const eaGDone=(ep,g)=>EA_G[g].turn?(g==="jenga"?eaJState(ep):eaTState(ep)).done:ep.mids.every(m=>eaTries(ep,g,m).length>=EA_G[g].tries);
/* ---------- 結算 ---------- */
function eaRank(ep){ const pts={}, sc={}; ep.mids.forEach(m=>{ pts[m]=0; sc[m]=0; });
  ep.ea.g.forEach(g=>{ if(EA_G[g].turn){ const o=(g==="jenga"?eaJState(ep):eaTState(ep)).out; ep.mids.forEach(m=>{ pts[m]+=o?(m===o?0:2):1; }); }
    else { const S=ep.mids.map(m=>[m,eaScore(ep,g,m)]).sort((a,b)=>b[1]-a[1]); S.forEach(([m,v])=>{ sc[m]+=v; pts[m]+=S.filter(x=>x[1]<v).length; }); } });
  const rk=ep.mids.slice().sort((a,b)=>pts[b]-pts[a]||sc[b]-sc[a]||strHash(ep.id+a)-strHash(ep.id+b)); return {rk,pts,sc}; }
const eaOver=ep=>ep.ea.g.every(g=>eaGDone(ep,g));
const eaNeed=(ep,mid)=>ep.st==="on"&&ep.ea.g.some(g=>EA_G[g].turn?((eaTurn(ep,g)||{}).mid===mid):eaTries(ep,g,mid).length<EA_G[g].tries);
function eaFinish(ep){ const {rk,pts,sc}=eaRank(ep), win=[rk[0]], last=rk[rk.length-1]; ep.st="done"; ep.res={rank:rk,win,mvp:win,sc:pts,raw:sc,betWin:[last],pun:{mid:last,fx:"ea",t:"懲罰"},at:Date.now()}; return ep; }
function eaPunK(ep){ const V=Object.values((ep.ea||{}).pv||{}), c={}; V.forEach(k=>{ if(EA_FX[k]) c[k]=(c[k]||0)+1; }); const K=Object.keys(EA_FX); return K.sort((a,b)=>(c[b]||0)-(c[a]||0)||(strHash(ep.id+a)-strHash(ep.id+b)))[0]; }
/* ---------- 存檔：只改這一集的這一關（不整份蓋掉別人剛做的） ---------- */
function eaSave(id,fn){ if(String(id).startsWith("demo_")){ const ep=vsGet(id); if(ep){ fn(ep); vsPut(ep); } return; }
  const ep0=vsGet(id); if(ep0){ fn(ep0); try{ const L=(S.get(VS_KEY,[])||[]).map(e=>e&&e.id===id?ep0:e); hbWriteLocal(VS_KEY,L); }catch(e){} }
  mkEdit(VS_KEY,v=>{ const L=(v||[]).slice(), i=L.findIndex(e=>e&&e.id===id); if(i<0) return false; const e=JSON.parse(JSON.stringify(L[i])); if(!e.ea) return false; if(fn(e)===false) return false; L[i]=e; return {v:L}; }).catch(()=>toast("沒送出，再試一次")); }
/* ---------- 粉絲也能玩（12/25）：只玩比分數的關卡，分數只跟藝人比著玩，不影響節目 ---------- */
const EAF=id=>"daisuki_eaf_"+id;
const eaFanAll=id=>String(id).startsWith("demo_")?(ui.eaFD||{}):(S.get(EAF(id),{})||{});
const eaFid=em=>"f_"+em;
const eaFanEp=(ep,em)=>({...ep,ea:{...ep.ea,mv:eaFanAll(ep.id)[em]||{}}});
const eaSoloG=ep=>ep.ea.g.filter(g=>!EA_G[g].turn);
const eaFanG=(ep,em)=>{ const S0=eaSoloG(ep), F=eaFanEp(ep,em); return S0.find(g=>eaTries(F,g,eaFid(em)).length<EA_G[g].tries)||S0[S0.length-1]; };
function eaFanRank(ep,g){ const A=eaFanAll(ep.id); return Object.keys(A).map(em=>{ const F={...ep,ea:{...ep.ea,mv:A[em]}}; return eaTries(F,g,eaFid(em)).length>=EA_G[g].tries?[em,eaScore(F,g,eaFid(em))]:null; }).filter(Boolean).sort((a,b)=>b[1]-a[1]); }
function eaFanSave(id,g,mv){ const em=myEmail(); if(!em) return; const T=EA_G[g].tries, add=o=>{ const mine={...(o[em]||{})}, arr=(mine[g]||[]).slice(); if(arr.length>=T||arr.some(q=>q.ts===mv.ts)) return null; arr.push(mv); mine[g]=arr; return {...o,[em]:mine}; };
  if(String(id).startsWith("demo_")){ const n=add(ui.eaFD||{}); if(n) ui.eaFD=n; return; }
  const n=add(S.get(EAF(id),{})||{}); if(n){ try{ hbWriteLocal(EAF(id),n); }catch(e){} }
  mkEdit(EAF(id),v=>{ const r=add(v||{}); return r?{v:r}:false; }).catch(()=>toast("沒送出，再試一次")); }
/* ---------- 畫面 ---------- */
const eaAvS=(m,s)=>`<span class="ea-av" style="--s:${s}px">${vsAv(m,s)}</span>`;
const eaAgo=ts=>{ const d=Math.max(0,Date.now()-ts)/6e4; return d<1?"剛剛":d<60?`${Math.floor(d)} 分鐘前`:d<1440?`${Math.floor(d/60)} 小時前`:`${Math.floor(d/1440)} 天前`; };
function eaLast(ep){ let best=null; ep.ea.g.forEach(g=>eaMv(ep,g).forEach((m,i)=>{ if(!best||m.ts>best.m.ts) best={g,m,i}; })); if(!best) return null; const {g,m}=best;
  let cap=""; if(EA_G[g].turn){ const L=eaList(ep,g); cap=(L[best.i]||{}).cap||""; } else { const k=eaTries(ep,g,m.mid).indexOf(m), L=eaList(ep,g,m.mid); cap=`${vsName(m.mid)} ${((L[k]||{}).cap||"").replace(/！$/,"")}！`.replace("沒中！","沒中").replace("啊，掉了！","夾起來又掉了"); }
  return {g,m,cap}; }
function eaHero(ep,big){ const on=ep.st==="on"; return `<div class="ea-hero${big?"":" s"}"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><button class="ea-i" data-a="eaInfo" aria-label="玩法">ⓘ</button>
  <div class="ea-ttl"><div class="ea-ep">${on?"<i></i>LIVE":"重播"} · ${esc(ep.title)}</div><h1>地球娛樂室</h1></div></div>`; }
function eaPage(ep,mid){ const me=mid&&ep.mids.includes(mid)?mid:null, on=ep.st==="on"; if(on&&eaAuto(ep)) eaSave(ep.id,e=>{ eaAuto(e); });
  const G=ui.eaG&&ui.eaG.id===ep.id?ui.eaG:null; if(G&&ep.ea.g.includes(G.g)) return eaGS(ep,G,me);
  const {rk,pts}=eaRank(ep);
  const cast=`<div class="ea-cast">${rk.map(m=>`<div class="${m===me?"me":""}">${eaAvS(m,40)}<span><b>${esc(vsName(m))}</b><small>${pts[m]} 分</small></span></div>`).join("")}</div>`;
  const card=(g,i)=>{ const T=EA_G[g], d=eaGDone(ep,g); let st="";
    if(T.turn){ const t=eaTurn(ep,g), o=(g==="jenga"?eaJState(ep):eaTState(ep)).out; st=o?`<span class="ea-pl dim">${esc(vsName(o))} 出局</span>`:d?`<span class="ea-pl ok">✓ 全員過關</span>`:t?(t.mid===me?`<span class="ea-pl go">輪到你</span>`:`<span class="ea-pl">${esc(vsName(t.mid))} 的回合</span>`):""; }
    else { const n=me?eaTries(ep,g,me).length:0; st=me&&on&&n<T.tries?`<span class="ea-pl go">${n?`剩 ${T.tries-n} 次`:"玩"}</span>`:me?`<span class="ea-pl ok">${fmt(eaScore(ep,g,me))} 分</span>`:d?`<span class="ea-pl ok">✓ 結束</span>`:`<span class="ea-pl">進行中</span>`; }
    return `<button class="ea-gm${/ go"/.test(st)?" on":""}" data-a="eaOpen" data-id="${ep.id}" data-v="${g}"><span class="n">0${i+1}</span><span class="t"><b>${T.n}</b><small>${T.t}</small></span>${st}</button>`; };
  const games=`<div class="ea-sec">${me?"GAMES":"每一關"}</div>${ep.ea.g.map(card).join("")}`;
  let fan="";
  if(!me){ const L=eaLast(ep), em=myEmail(), fg=eaFanG(ep,em), F=eaFanEp(ep,em), fn=eaTries(F,fg,eaFid(em)).length, fd=fn>=EA_G[fg].tries;
    fan=(L?`<button class="ea-now" data-a="eaOpen" data-id="${ep.id}" data-v="${L.g}" data-m="${L.m.mid}" data-rp="1"><span class="ea-th">${eaAvS(L.m.mid,46)}<i>▶</i></span><span><b>${esc(L.cap)}</b><small>${EA_G[L.g].n} · ${eaAgo(L.m.ts)}</small></span></button>`:"")
      +(on?eaBet(ep):"")
      +`<button class="ea-ply" data-a="eaOpen" data-id="${ep.id}" data-v="${fg}" data-fan="1"><span class="t"><b>${fd?`你的${EA_G[fg].n}：${fmt(eaScore(F,fg,eaFid(em)))} 分`:"你也來玩"}</b><small>${fd?"看你贏過誰":`${EA_G[fg].n}・看能不能贏過她們`}</small></span><span class="go2">${fd?"看":"玩"}</span></button>`; }
  return `<main class="page ea">${eaHero(ep,!!me||on)}${cast}${!on?eaResult(ep,me):""}${fan}${games}${vsDemoBar(ep)}<div style="height:40px"></div></main>`; }
function eaBet(ep){ const em=myEmail(), my=(ep.bets||{})[em], B=Object.values(ep.bets||{}), d=ui.vsBet||{}, n=d.n||VS_BETS[0];
  const pc=m=>B.length?Math.round(B.filter(b=>b.mid===m).length/B.length*100):0;
  return `<div class="ea-sec">誰會是最後一名？</div><div class="ea-bet">${ep.mids.map(m=>`<button class="${(my?my.mid:d.mid)===m?"sel":""}" ${my?"disabled":`data-a="vsBetM" data-v="${m}"`}>${eaAvS(m,54)}<b>${esc(vsName(m))}</b><span class="bar"><i style="width:${pc(m)}%"></i></span><small>${pc(m)}%</small></button>`).join("")}</div>
    ${my?`<p class="ea-bnote">你押了 ${fmt(my.n)} 在 ${esc(vsName(my.mid))}</p>`:`<div class="ea-amt">${VS_BETS.map(x=>`<button class="${x===n?"on":""}" data-a="vsBetN" data-v="${x}">${fmt(x)}</button>`).join("")}</div><button class="ea-cta" data-a="eaBetGo" data-id="${ep.id}" ${d.mid?"":"disabled"}>${d.mid?`押 ${fmt(n)} 給 ${esc(vsName(d.mid))}`:"選一個人"}</button>`}`; }
/* 一關的畫面：整個畫面只有遊戲 */
function eaGS(ep,G,me){ const g=G.g, T=EA_G[g], on=ep.st==="on", em=myEmail(), fan=!!G.fan&&!T.turn;
  const E=fan?eaFanEp(ep,em):ep, fm=fan?eaFid(em):null;
  let who=fan?fm:!T.turn?(me&&on&&!G.who?me:(G.who||me||ep.mids[0])):"";
  const left=!T.turn&&(fan||who===me)?T.tries-eaTries(E,g,who).length:0, canSolo=!T.turn&&left>0&&(fan||(on&&who===me));
  const t=T.turn?eaTurn(ep,g):null, st=T.turn?(g==="jenga"?eaJState(ep):eaTState(ep)):null, myTurn=on&&t&&t.mid===me;
  if(fan&&!left&&!ui.eaBusy) return eaFanRes(ep,g);
  const pill=T.turn?(st.out?"結束":myTurn?"輪到你":t?`${esc(vsName(t.mid))} 的回合`:"結束"):canSolo?`剩 ${left} 次`:`${fmt(eaScore(E,g,who))} 分`;
  const cap=T.turn?(st.out?`${vsName(st.out)} 出局！`:st.done?"全員過關！":""):"";
  const hint=g==="jenga"?(myTurn?(ui.eaSel?"白線到中間時按下去":"選一根"):""):g==="tower"?(myTurn?"點機台放手":""):canSolo?(g==="claw"?"按住爪子左右拖，放手就夾":g==="plinko"?"左右拖，放手珠子就掉下去":"左右拖，放手就投"):"";
  const chips=!T.turn&&!fan&&!(me&&on&&!G.who&&who===me)?`<div class="eag-who">${ep.mids.map(m=>`<button class="${m===who?"on":""}" data-a="eaWho" data-v="${m}">${esc(vsName(m))}</button>`).join("")}</div>`:"";
  const sc=T.turn?`<div class="eag-sc">${ep.ea.ord.map(m=>`<div class="${st.out===m?"out":t&&t.mid===m?"cur":""}">${eaAvS(m,34)}<small>${esc(vsName(m))}</small></div>`).join("")}</div>`
    :`<div class="eag-sc">${(fan?[fm]:[]).concat(ep.mids).map(m=>`<div class="${m===who?"cur":""}">${m===fm?`<span class="ea-av ea-you" style="--s:34px">我</span>`:eaAvS(m,34)}<b>${fmt(eaScore(m===fm?E:ep,g,m))}</b><small>${m===fm?"你":esc(vsName(m))}</small></div>`).join("")}</div>`;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">${pill}</span></header>${chips}
    <div class="eag-mach"><canvas id="eaCv" class="ea-cv" data-id="${ep.id}" data-g="${g}" data-m="${who||""}" data-fan="${fan?1:""}" data-play="${canSolo||myTurn?1:""}"></canvas></div>
    <div class="ea-big">${esc(cap)}</div>${hint?`<p class="eag-hint">${hint}</p>`:""}
    ${g==="jenga"&&myTurn?`<div class="ea-meter" id="eaMeter"><i></i></div><button class="ea-cta" data-a="eaJ" data-id="${ep.id}" ${ui.eaSel?"":"disabled"}>抽</button>`:""}
    ${sc}${!canSolo&&!myTurn?`<button class="eag-rp" data-a="eaReplay">▶ 重播</button>`:""}</main>`; }
function eaFanRes(ep,g){ const em=myEmail(), F=eaFanEp(ep,em), fm=eaFid(em), my=eaScore(F,g,fm), A=ep.mids.map(m=>[m,eaScore(ep,g,m)]), L=A.concat([[fm,my]]).sort((a,b)=>b[1]-a[1]), beat=A.filter(x=>x[1]<my).map(x=>vsName(x[0])), FR=eaFanRank(ep,g), r=FR.findIndex(x=>x[0]===em)+1;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${EA_G[g].n}</b><span></span></header>
    <div class="ea-res1"><small>你的分數</small><div class="big">${fmt(my)}</div><span class="win${beat.length?"":" no"}">${beat.length===ep.mids.length?"全部贏過了！":beat.length?`贏過 ${esc(beat.join("、"))} 了！`:"差一點點"}</span></div>
    <div class="ea-lb">${L.map(([m,v],i)=>`<div class="${m===fm?"you":""}"><span class="r">${i+1}</span>${m===fm?`<span class="ea-av ea-you" style="--s:40px">我</span>`:eaAvS(m,40)}<span class="nm">${m===fm?"你":esc(vsName(m))}</span><span class="p">${fmt(v)}</span></div>`).join("")}</div>
    ${r?`<p class="ea-fr">粉絲之中第 ${r} 名・共 ${FR.length} 人玩過</p>`:""}
    <div class="ea-btm"><button data-a="eaFanRp" data-id="${ep.id}">再看一次</button><button class="on" data-a="eaClose">回節目</button></div></main>`; }
function eaResult(ep,me){ const r=ep.res||{}, k=eaPunK(ep), last=(r.pun||{}).mid, em=myEmail(), my=(ep.ea.pv||{})[em], canVote=!me&&r.at&&Date.now()-r.at<864e5;
  return `<div class="ea-res"><div class="ea-pod">${(r.rank||[]).map((m,i)=>`<div class="${i===0?"w":m===last?"l":""}">${eaAvS(m,i===0?66:48)}<b>${esc(vsName(m))}</b><small>${i===0?"冠軍":m===last?"最後一名":`第 ${i+1} 名`}</small></div>`).join("")}</div>
    ${last?`<div class="ea-pv"><b>${esc(vsName(last))} 的懲罰</b>${canVote?`<div class="ea-fx">${Object.entries(EA_FX).map(([x,n])=>`<button class="${my===x?"on":""}" data-a="eaPv" data-id="${ep.id}" data-v="${x}">${n}<small>${Object.values(ep.ea.pv||{}).filter(v=>v===x).length}</small></button>`).join("")}</div>`:`<small>${EA_FX[k]}</small>`}</div>`:""}</div>`; }
/* ---------- 畫布 ---------- */
const EA_COL=["#FFB3CF","#B9A7F2","#9FD8FF","#FFE07A","#A8E6C1","#FFC39E"];
function eaDraw(cv,ep,g,an){ const c=cv.getContext("2d"), W=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,devicePixelRatio||1); if(cv.width!==Math.round(W*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H);
  const t=performance.now()/1000, rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  if(g==="jenga"){ const st=an&&an.st||eaJState(ep), bw=Math.min(40,W/9), bh=bw*.42, x0=W/2-bw*1.5, y0=H-24; c.save(); const wob=(st.wob||0)*(an&&an.shake?Math.sin(t*30)*3:1)+(st.out&&!an?.2:0);
    c.translate(W/2,y0); c.rotate((st.out&&!an?.35:0)+Math.sin(t*2)*(st.steps?st.steps.length*.0015:0)); c.translate(-W/2,-y0);
    for(let l=0;l<EA_JL;l++) for(let p=0;p<3;p++){ if(!st.B[l][p]) continue; const x=x0+p*bw, y=y0-(l+1)*bh, sel=ui.eaSel&&ui.eaSel[0]===l&&ui.eaSel[1]===p, slide=an&&an.b&&an.b[0]===l&&an.b[1]===p?an.k*bw*2.4:0;
      rr(x+1+slide,y+1,bw-2,bh-2,3); c.fillStyle=sel?"#FFE14D":l%2?"#E9C79A":"#DDB47F"; c.fill(); c.strokeStyle="#8a5a2b55"; c.stroke(); }
    c.restore(); cv._hit=(px,py)=>{ const l=Math.floor((y0-py)/bh), p=Math.floor((px-x0)/bw); return l>=0&&l<EA_JL-2&&p>=0&&p<3&&st.B[l][p]?[l,p]:null; }; }
  else if(g==="tower"){ const st=eaTState(ep), u=Math.min(W/2.6,110), base=H-30; let y=base; const drawP=(q,x,y,fall)=>{ const w=q.w*u, h=q.h*u, col=EA_COL[Math.abs(strHash(String(q.x)+q.s))%EA_COL.length]; c.save(); c.translate(x,y-h/2); if(fall) c.rotate(.6);
      c.fillStyle=q.s==="base"?"#C9B8E8":col; if(q.s==="round"){ c.beginPath(); c.ellipse(0,0,w/2,h/2,0,0,7); c.fill(); } else if(q.s==="tri"){ c.beginPath(); c.moveTo(-w/2,h/2); c.lineTo(w/2,h/2); c.lineTo(0,-h/2); c.closePath(); c.fill(); } else { rr(-w/2,-h/2,w,h,Math.min(h/2,q.s==="bean"?h/2:8)); c.fill(); }
      if(q.s!=="base"){ c.fillStyle="#3b2a4a"; c.beginPath(); c.arc(-w*.12,h*(q.s==="tri"?.12:-.04),2.2,0,7); c.arc(w*.12,h*(q.s==="tri"?.12:-.04),2.2,0,7); c.fill(); } c.restore(); };
    st.P.forEach((q,i)=>{ if(q.fall&&!an) return; drawP(q,W/2+q.x*u,y,false); y-=q.h*u; });
    if(an&&an.drop){ const q=an.drop, k=Math.min(1,an.k*1.4); drawP(q,W/2+q.x*u,(60)+(y-60)*k,an.fall&&k>=1); }
    else if(ep.st==="on"&&!st.done){ const nx=eaPiece(ep,eaMv(ep,"tower").length), sx=Math.sin(t*1.6)*.6; cv._sx=sx; c.strokeStyle="#ffffff55"; c.setLineDash([4,6]); c.beginPath(); c.moveTo(W/2+sx*u,20); c.lineTo(W/2+sx*u,y); c.stroke(); c.setLineDash([]); drawP(nx,W/2+sx*u,40+nx.h*u,false); } }
  else if(g==="claw"){ const m=cv.dataset.m, P=eaClawPos(ep,m), T=eaTries(ep,"claw",m), got=T.filter(x=>x.r==="got").map(x=>x.p), R=Math.min(30,W/12), fy=H-R-14;
    const ball=(px,py,i)=>{ const gr=c.createRadialGradient(px-R*.35,py-R*.4,R*.1,px,py,R*1.05), C=EA_COL[i%EA_COL.length]; gr.addColorStop(0,"#fff"); gr.addColorStop(.25,C); gr.addColorStop(1,C); c.fillStyle=gr; c.beginPath(); c.ellipse(px,py,R,R*.9,0,0,7); c.fill();
      c.fillStyle="#2A1A3A"; c.beginPath(); c.ellipse(px-R*.28,py-R*.02,R*.09,R*.11,0,0,7); c.ellipse(px+R*.28,py-R*.02,R*.09,R*.11,0,0,7); c.fill(); c.fillStyle="rgba(255,120,160,.35)"; c.beginPath(); c.ellipse(px-R*.5,py+R*.22,R*.14,R*.08,0,0,7); c.ellipse(px+R*.5,py+R*.22,R*.14,R*.08,0,0,7); c.fill(); };
    P.forEach((x,i)=>{ if(got.includes(i)&&!(an&&an.p===i&&an.k<.45)) return; ball(R+10+x*(W-2*R-20),fy-(i%2)*R*.8,i); });
    const cx=20+(an?an.x:(ui.eaCx==null?.5:ui.eaCx))*(W-40), k=an?an.k:0, dn=k<.4?k/.4:k<.7?1:1-(k-.7)/.3, cy=34+dn*(fy-R*1.6-34), open=k>.3&&k<.45?1:k<.45?.6:.15;
    c.fillStyle="rgba(255,255,255,.16)"; rr(22,22,W-44,6,3); c.fill();
    const mg=c.createLinearGradient(cx-14,0,cx+14,0); mg.addColorStop(0,"#9C95AE"); mg.addColorStop(.5,"#fff"); mg.addColorStop(1,"#8A839C");
    c.fillStyle=mg; rr(cx-18,16,36,16,6); c.fill(); c.fillStyle="#D9D3E6"; c.fillRect(cx-1.5,32,3,cy-32);
    c.fillStyle=mg; rr(cx-14,cy,28,16,7); c.fill(); c.strokeStyle=mg; c.lineWidth=5; c.lineCap="round";
    [-1,1].forEach(sd=>{ c.beginPath(); c.moveTo(cx+sd*8,cy+14); c.quadraticCurveTo(cx+sd*(16+open*10),cy+26,cx+sd*(8+open*8),cy+40); c.stroke(); }); c.lineWidth=1;
    if(an&&k>.45&&an.r!=="miss"&&!(an.r==="drop"&&k>.8)) ball(cx,cy+40+R*.6,an.p);
    if(an&&an.r==="drop"&&k>.8){ const f=(k-.8)/.2; ball(cx,cy+40+R*.6+f*(fy-cy-40-R*.6),an.p); } }
  else if(g==="plinko"){ const m=cv.dataset.m, rows=8, top=34, gap=(H-90)/rows; c.fillStyle="#ffffff88"; for(let i=0;i<rows;i++) for(let j=0;j<=7;j++){ const x=20+(j+(i%2?.5:0))/7*(W-40); if(x>W-14) continue; c.beginPath(); c.arc(x,top+i*gap,3,0,7); c.fill(); }
    EA_PL.forEach((v,i)=>{ const x=20+i/7*(W-40), w=(W-40)/7; rr(x+2,H-48,w-4,38,8); c.fillStyle=v>=100?"#FFE14D":v>=60?"#FF9EC4":"#ffffff22"; c.fill(); c.fillStyle=v>=60?"#2a1a00":"#fff"; c.font="bold 12px sans-serif"; c.textAlign="center"; c.fillText(v,x+w/2,H-24); });
    if(an){ const p=an.path, f=an.k*(p.length-1), i=Math.min(p.length-2,Math.floor(f)), fr=f-i, x=20+(p[i]+(p[i+1]-p[i])*fr)*(W-40), y=top-18+f*gap; c.fillStyle="#fff"; c.beginPath(); c.arc(x,Math.min(y,H-56),7,0,7); c.fill(); }
    else if(cv.dataset.play){ const x=20+(ui.eaX||.5)*(W-40); c.fillStyle="#fff"; c.beginPath(); c.arc(x,18,7,0,7); c.fill(); } }
  else if(g==="coin"){ const m=cv.dataset.m, st=eaCoinState(ep,m), shelf=H*.55, edge=W-30;
    rr(14,shelf,W-28,16,6); c.fillStyle="#C9B8E8"; c.fill(); const push=(Math.sin(t*2)+1)/2*16; rr(14,shelf-40,40+push,36,8); c.fillStyle="#ffffff33"; c.fill();
    st.P.forEach((q,i)=>{ if(q.e<=0&&!(an&&an.fell&&an.fell.includes(i)&&an.k<1)) return; const x=60+(1-Math.max(0,q.e))*(edge-90); c.save(); c.translate(0,0); rr(x,shelf-34,30,30,7); c.fillStyle=EA_COL[i%EA_COL.length]; c.fill(); c.restore(); c.fillStyle="#2a1a00"; c.font="bold 10px sans-serif"; c.textAlign="center"; c.fillText("+150",x+15,shelf-15); });
    c.strokeStyle="#FF2D5599"; c.setLineDash([4,4]); c.beginPath(); c.moveTo(edge,shelf-50); c.lineTo(edge,shelf+30); c.stroke(); c.setLineDash([]);
    const x=20+(an?an.x:(ui.eaX||.5))*(W-40), y=an?20+an.k*(shelf-40):18; c.fillStyle="#FFD45E"; c.beginPath(); c.arc(x,y,9,0,7); c.fill(); c.strokeStyle="#B8860B"; c.stroke(); } }
/* 動畫：做完一步、或按重播 */
function eaAnim(cv,ep,g,list,done){ let i=0; const run=()=>{ if(i>=list.length){ cv._an=null; done&&done(); return; } const a=list[i++], dur=a.dur||1400, t0=performance.now();
    const step=()=>{ if(!cv.isConnected) return; const k=Math.min(1,(performance.now()-t0)/dur); cv._an={...a,k}; if(a.cap){ const b=cv.parentNode.querySelector(".ea-big"); if(b&&k<.05) b.textContent=a.cap; } if(k<1) requestAnimationFrame(step); else setTimeout(run,a.fall||a.r==="got"?700:250); }; step(); }; run(); }
function eaList(ep,g,m){ const L=[];
  if(g==="jenga"){ const st=eaJState(ep); st.steps.forEach((s,i)=>L.push({b:s.m.b,cap:`${vsName(s.m.mid)}${s.fall?" 倒了！":" 過關"}`,fall:s.fall,shake:1})); }
  else if(g==="tower"){ const M=eaMv(ep,"tower"); M.forEach((x,i)=>{ const pc={...eaPiece(ep,i),x:x.x}, st=eaTState({...ep,ea:{...ep.ea,mv:{...ep.ea.mv,tower:M.slice(0,i+1)}}}); L.push({drop:pc,fall:!!st.out,cap:`${vsName(x.mid)}${st.out?" 掉了！":" 過關"}`,dur:900}); }); }
  else eaTries(ep,g,m).forEach((x,k)=>{ if(g==="claw") L.push({x:x.x,p:x.p,r:x.r,cap:x.r==="got"?"夾到了！":x.r==="drop"?"啊，掉了":"沒中",dur:2200});
    if(g==="plinko"){ const r=eaPlinkoPath(ep,m,k,x.x); L.push({path:r.path,cap:`+${EA_PL[r.slot]}`,dur:1800}); }
    if(g==="coin"){ const s=eaCoinState(ep,m).steps[k]; L.push({x:x.x,fell:s.fell,cap:s.fell.length?`+${s.fell.length*150}`:"沒中",dur:1100}); } }); return L; }
const eaCvEp=cv=>{ const e=vsGet(cv.dataset.id); return e&&cv.dataset.fan?eaFanEp(e,myEmail()):e; };
function eaMount(){ const cv=document.getElementById("eaCv"); if(!cv||cv._on) return; cv._on=1; const g=cv.dataset.g, ep0=eaCvEp(cv); if(!ep0) return;
  const loop=()=>{ if(!cv.isConnected) return; eaDraw(cv,eaCvEp(cv)||ep0,g,cv._an); const mt=document.querySelector("#eaMeter i"); if(mt){ const p=(Math.sin(performance.now()/260)+1)/2; mt.style.left=(p*100)+"%"; cv._q=1-Math.abs(p-.5)*2; } requestAnimationFrame(loop); }; loop();
  const fx=x=>{ const r=cv.getBoundingClientRect(); return Math.max(.03,Math.min(.97,(x-r.left-20)/(r.width-40))); }, set=v=>{ if(g==="claw") ui.eaCx=v; else ui.eaX=v; };
  cv.addEventListener("pointerdown",ev=>{ if(!cv.dataset.play||cv._an) return; ev.preventDefault();
    if(g==="tower"){ eaGo(cv,g); return; }
    if(g==="jenga"){ const r=cv.getBoundingClientRect(), h=cv._hit&&cv._hit(ev.clientX-r.left,ev.clientY-r.top); if(h){ ui.eaSel=h; const b=document.querySelector('[data-a="eaJ"]'); if(b) b.disabled=false; const tp=document.querySelector(".eag-hint"); if(tp) tp.textContent="白線到中間時按下去"; } return; }
    cv._drag=1; set(fx(ev.clientX)); try{ cv.setPointerCapture(ev.pointerId); }catch(e){} });
  cv.addEventListener("pointermove",ev=>{ if(cv._drag) set(fx(ev.clientX)); });
  const up=()=>{ if(!cv._drag) return; cv._drag=0; eaGo(cv,g); }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",()=>{ cv._drag=0; });
  const done=()=>{ ui.eaBusy=0; render(); };
  const pl=ui.eaPlay; if(pl&&pl.id===cv.dataset.id&&pl.g===g){ ui.eaPlay=null; const L=eaList(ep0,g,cv.dataset.m); eaAnim(cv,ep0,g,pl.all?L:L.slice(-1),done); }
  else if(ui.eaG&&ui.eaG.rp){ ui.eaG.rp=0; const L=eaList(ep0,g,cv.dataset.m); if(L.length) eaAnim(cv,ep0,g,L.slice(-1)); } }
setInterval(eaMount,250);
window.addEventListener("hashchange",()=>{ ui.eaG=null; ui.eaBusy=0; });
function eaPush(id,g,mv){ const ep=vsGet(id), s=session()||{}, m=s.member||(String(id).startsWith("demo_")&&ep&&ep.mids[0]); if(!ep||ep.st!=="on"||!m||!ep.mids.includes(m)) return;
  if(EA_G[g].turn){ const tt=eaTurn(ep,g); if(!tt||tt.mid!==m) return; } else if(eaTries(ep,g,m).length>=EA_G[g].tries) return;
  if(g==="claw"){ const k=eaTries(ep,g,m).length; Object.assign(mv,eaClawRes(ep,m,k,mv.x)); }
  ui.eaPlay={id,g}; ui.eaBusy=1; setTimeout(()=>{ ui.eaBusy=0; },6000); const ts=Date.now();
  eaSave(id,x=>{ if(x.st!=="on"||(x.ea.mv[g]||[]).some(q=>q.ts===ts&&q.mid===m)) return false; if(EA_G[g].turn){ const tt=eaTurn(x,g); if(!tt||tt.mid!==m) return false; } else if(eaTries(x,g,m).length>=EA_G[g].tries) return false; (x.ea.mv[g]=x.ea.mv[g]||[]).push({...mv,mid:m,ts}); });
  setTimeout(()=>render(),30); }
function eaGo(cv,g){ const id=cv.dataset.id, x=Math.round((g==="claw"?(ui.eaCx==null?.5:ui.eaCx):(ui.eaX||.5))*1000)/1000;
  if(cv.dataset.fan){ const ep=vsGet(id), em=myEmail(); if(!ep||!em) return; const F=eaFanEp(ep,em), fm=eaFid(em), k=eaTries(F,g,fm).length; if(k>=EA_G[g].tries) return;
    const mv={x,mid:fm,ts:Date.now()}; if(g==="claw") Object.assign(mv,eaClawRes(F,fm,k,x)); ui.eaPlay={id,g}; ui.eaBusy=1; setTimeout(()=>{ ui.eaBusy=0; },6000); eaFanSave(id,g,mv); setTimeout(()=>render(),30); return; }
  eaPush(id,g,g==="tower"?{x:Math.round((cv._sx||0)*1000)/1000}:{x}); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='ea']"); if(!t) return; const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id); e.stopImmediatePropagation();
  if(a==="eaOpen"){ ui.eaG={id,g:t.dataset.v,who:t.dataset.m||"",fan:t.dataset.fan?1:0,rp:t.dataset.rp?1:0}; ui.eaSel=null; render(); try{ window.scrollTo(0,0); }catch(x){} return; }
  if(a==="eaClose"){ ui.eaG=null; ui.eaBusy=0; render(); return; }
  if(a==="eaWho"){ if(ui.eaG) ui.eaG={...ui.eaG,who:t.dataset.v}; render(); return; }
  if(a==="eaInfo"){ ask("三關總分第一名是冠軍。\n最後一名接受懲罰。",()=>{},{ok:"知道了",title:"地球娛樂室"}); return; }
  if(a==="eaReplay"){ const cv=document.getElementById("eaCv"); if(!cv||cv._an) return; const e2=eaCvEp(cv); eaAnim(cv,e2,cv.dataset.g,eaList(e2,cv.dataset.g,cv.dataset.m)); return; }
  if(a==="eaFanRp"&&ui.eaG){ ui.eaBusy=1; ui.eaPlay={id,g:ui.eaG.g,all:1}; render(); return; }
  if(a==="eaBetGo"){ const d=ui.vsBet||{}; if(d.mid) vsBet(id,d.mid,d.n||VS_BETS[0]); ui.vsBet=null; render(); return; }
  if(a==="eaPv"&&ep){ const em=myEmail(); if(ep.mids.some(x=>(ACCOUNTS[em]||{}).member===x)) return; eaSave(id,x=>{ x.ea.pv=x.ea.pv||{}; x.ea.pv[em]=t.dataset.v; }); setTimeout(()=>render(),30); return; }
  if(a==="eaJ"){ if(!ui.eaSel) return; const cv=document.getElementById("eaCv"), q=cv&&cv._q!=null?cv._q:.5, b=ui.eaSel; ui.eaSel=null; eaPush(id,"jenga",{b,q:Math.round(q*100)/100}); return; }
},true);
/* 頭像懲罰特效：她生的圖（co/vs/fx）＋動畫 */
const EA_FXV="?v=1225b", eaIm=(f,c,st)=>`<img class="${c}" src="co/vs/fx/${f}.webp${EA_FXV}" alt=""${st?` style="${st}"`:""}>`;
const EA_FXH={
  cloud:()=>`<span class="fxe fxe-cloud">${[14,30,46,62,78,22,54,70].map((x,i)=>eaIm("drop","fxe-rd",`--i:${i};left:${x}%`)).join("")}${eaIm("cloud","fxe-cl")}</span>`,
  water:()=>`<span class="fxe fxe-water"><u class="fxe-wet"></u>${[22,40,58,74].map((x,i)=>eaIm("drop","fxe-dp",`--i:${i};left:${x}%`)).join("")}${eaIm("splash","fxe-sp")}${eaIm("balloon","fxe-bl")}</span>`,
  flour:()=>`<span class="fxe fxe-flour">${eaIm("flour","fxe-fl")}${[0,1,2].map(i=>eaIm("flour","fxe-fp",`--i:${i};left:${18+i*26}%`)).join("")}</span>`,
  panda:()=>`<span class="fxe fxe-panda"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="fxe-ey" d="M22 40 C20 30 36 28 40 36 C44 46 32 52 25 48 C19 45 22 36 30 35 C36 35 38 42 33 45"/><path class="fxe-ey r" d="M60 36 C64 28 80 30 78 40 C77 50 64 51 61 45 C58 39 64 34 70 36 C75 38 74 44 69 45"/><path class="fxe-wh" d="M16 62 L30 60 M16 68 L30 66 M84 62 L70 60 M84 68 L70 66"/></svg></span>`,
  band:()=>`<span class="fxe fxe-band">${eaIm("band","fxe-bd")}</span>`};
const eaFxImg=k=>EA_FXH[k]?EA_FXH[k]():"";
