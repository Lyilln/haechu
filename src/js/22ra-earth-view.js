/* 12/27 她定的地球娛樂室畫面：像追一集韓綜，不是遊樂場。
   一次只看一關：節目進度 → 這關藝人的表現 → 重播 → 粉絲挑戰 → 這關結算；總排名（節目積分）一直看得到。
   分數分三種，名字不能混：機台得分（遊戲裡）、節目積分（藝人排名用）、HAECHU 積分（粉絲挑戰的獎勵）。
   練習：五種都能玩，只放在這支手機的記憶體，不存檔、不扣積分、不給獎勵。 */
const EA_SN={claw:"夾娃娃",jenga:"疊疊樂",tower:"疊疊塔",plinko:"彈珠台",coin:"推硬幣"};
const EA_TIP={claw:"按住爪子左右拖，放手就夾",plinko:"左右拖珠子，放手就掉下去，中間最高分",coin:"左右拖對準獎品，放手丟硬幣，推過粉紅線才算",jenga:"點一根木條，白線跑到中間時按「抽」",tower:"動物會左右晃，看準位置點一下就放下去"};
const eaOut=(ep,g)=>(g==="jenga"?eaJState(ep):eaTState(ep)).out;
const eaPlayed=(ep,g,m)=>eaTries(ep,g,m).length>0;
/* 這關第幾名（同分並列） */
function eaNth(ep,g,m){ const v=eaScore(ep,g,m), P=ep.mids.filter(x=>eaPlayed(ep,g,x)); return {n:P.filter(x=>eaScore(ep,g,x)>v).length+1,tie:P.some(x=>x!==m&&eaScore(ep,g,x)===v),of:P.length}; }
const eaNthT=(ep,g,m)=>{ const r=eaNth(ep,g,m); return `${r.tie?"並列":""}第 ${r.n} 名`; };
const eaLeftT=ep=>vsLeft(ep.end).replace("剩 ","還有 ")+"收工";
/* 三格：機台得分／本關第幾名／節目積分，下面一句怎麼換算 */
function eaTri(ep,g,m,me){ const all=ep.st!=="on", p=eaGPts(ep,g,all)[m]||0, un=ep.mids.filter(x=>!eaPlayed(ep,g,x)).length, open=!all&&un>0;
  return `<div class="ea-tri"><p>${m===me?"你":esc(vsName(m))+" "}的成績</p><div><span><small>機台得分</small><b>${fmt(eaScore(ep,g,m))}</b></span><span><small>${open?"目前":"本關"}</small><b>${eaNthT(ep,g,m)}</b></span><span class="k"><small>節目積分</small><b>${p}</b></span></div><em>機台得分贏過 ${p} 個人，所以拿 ${p} 分${open?`<br>還有 ${un} 個人沒玩，全部玩完才定案`:""}</em></div>`; }
/* ---------- 節目頁 ---------- */
function eaPage(ep,mid){ const me=mid&&ep.mids.includes(mid)?mid:null, on=ep.st==="on"; if(ui.eaPr) return eaPrPage(); if(on&&eaAuto(ep)) eaSave(ep.id,e=>{ eaAuto(e); });
  const G=ui.eaG&&ui.eaG.id===ep.id?ui.eaG:null; if(G&&ep.ea.g.includes(G.g)) return eaGS(ep,G,me);
  const need=g=>me&&on&&(EA_G[g].turn?(eaTurn(ep,g)||{}).mid===me:eaTries(ep,g,me).length<EA_G[g].tries), GS=ep.ea.g, over=g=>!on||eaGDone(ep,g), nDone=GS.filter(over).length;
  const ng=GS.find(need), g=ui.eaTab&&ui.eaTab.id===ep.id&&GS.includes(ui.eaTab.g)?ui.eaTab.g:(ng||GS.find(x=>!over(x))||GS[0]), k=GS.indexOf(g), T=EA_G[g];
  const stx=x=>{ if(over(x)){ if(!EA_G[x].turn) return "結束"; const o=eaOut(ep,x); return o?`${vsName(o)} 弄倒了`:"沒人弄倒"; } if(need(x)) return "輪到你"; if(EA_G[x].turn){ const t=eaTurn(ep,x); return t?`${vsName(t.mid)} 的回合`:""; } const n=ep.mids.filter(m=>eaTries(ep,x,m).length>=EA_G[x].tries).length; return `${n}/${ep.mids.length} 人玩完`; };
  const next=!me||!on?"":ng?`<button class="ea-next" data-a="eaOpen" data-id="${ep.id}" data-v="${ng}">${eaIc(ng)}<span><b>輪到你：${EA_G[ng].n}</b><small>${EA_TIP[ng]}</small></span><i>›</i></button>`
    :`<div class="ea-next off"><span><b>你這輪都玩完了</b><small>${GS.filter(x=>EA_G[x].turn&&!eaGDone(ep,x)).map(x=>{ const t=eaTurn(ep,x); return t?`${EA_G[x].n}：等 ${vsName(t.mid)}`:""; }).filter(Boolean).join("・")||"等大家玩完就揭曉"}</small></span></div>`;
  const prog=`<div class="ea-sec">節目進度<em>${on?`${nDone} / 3 關結束・${eaLeftT(ep)}`:"3 關都結束了"}</em></div><div class="ea-tiles ea-ch">${GS.map((x,i)=>`<button class="${x===g?"on":""}${over(x)?" ok":""}${need(x)?" me":""}" data-a="eaTab" data-id="${ep.id}" data-v="${x}"><u>第 ${i+1} 關</u>${eaIc(x)}<b>${EA_G[x].n}</b><small>${esc(stx(x))}</small></button>`).join("")}</div>`;
  /* 這關藝人的表現：點一個人看他的重播 */
  const anyone=T.turn?eaMv(ep,g).length>0:ep.mids.some(m=>eaPlayed(ep,g,m)), out=T.turn?eaOut(ep,g):null, tn=T.turn&&on?eaTurn(ep,g):null;
  const perf=`<div class="ea-lk"><h2><small>第 ${k+1} 關</small>${T.n}</h2><p>${T.turn?"大家輪流，弄倒的人輸":`每人 ${T.tries} 次機會，比機台得分`}</p>
    <div class="eag-sc2"${ep.mids.length===5?' style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px"':""}>${(T.turn?ep.ea.ord:ep.mids.slice().sort((a,b)=>(eaPlayed(ep,g,b)-eaPlayed(ep,g,a))||eaScore(ep,g,b)-eaScore(ep,g,a))).map(m=>{ const n=T.turn?eaMv(ep,g).filter(x=>x.mid===m).length:0, pl=T.turn?n:eaPlayed(ep,g,m);
      return T.turn?`<div class="${out===m?"bad":tn&&tn.mid===m?"cur":""}">${eaAvS(m,38)}<b>${out===m?"弄倒了":tn&&tn.mid===m?(g==="jenga"?"在抽":"在疊"):n?`過關 ${n} 次`:on?"還沒輪到":"沒輪到"}</b><small>${m===me?"你":esc(vsName(m))}</small></div>`
        :`<button class="${pl?"":"np"}" ${pl?`data-a="eaOpen" data-id="${ep.id}" data-v="${g}" data-m="${m}" data-rp="1" data-all="1"`:"disabled"}>${eaAvS(m,38)}<b>${pl?fmt(eaScore(ep,g,m)):"-"}</b><small>${m===me?"你":esc(vsName(m))}</small></button>`; }).join("")}</div>
    ${anyone?`<button class="ea-wt" data-a="eaOpen" data-id="${ep.id}" data-v="${g}" data-rp="1" data-all="1">▶ 看這關的重播</button>`:`<p class="ea-nt">還沒有人玩，藝人玩了就能看重播</p>`}</div>`;
  /* 粉絲挑戰：只有一次，跟藝人的排名分開 */
  let ch=""; if(!me){ const em=myEmail(), F=eaFanEp(ep,em), n=T.turn?0:eaTries(F,g,eaFid(em)).length, fd=!T.turn&&n>=T.tries;
    ch=`<div class="ea-sec">粉絲挑戰</div>`+(T.turn?`<div class="ea-fc"><span><b>這關要大家輪流，粉絲不能挑戰</b><small>想玩可以練習，不算成績</small></span><button class="eprc" data-a="eaPrGo" data-v="${g}">練習</button></div>`
      :`<div class="ea-fc"><span><b>${fd?`你的機台得分 ${fmt(eaScore(F,g,eaFid(em)))}`:"跟藝人玩同一台"}</b><small>${fd?"看你贏過誰":n?`還有 ${T.tries-n} 次`:`${T.tries} 次機會・只能挑戰一回<br>HAECHU 積分 +10`}</small></span><button class="eprc" data-a="eaPrGo" data-v="${g}">練習</button><button class="go" data-a="eaOpen" data-id="${ep.id}" data-v="${g}" data-fan="1">${fd?"看成績":n?"繼續":"挑戰"}</button></div>`); }
  else ch=`<button class="ea-prl" data-a="eaPrGo" data-v="${g}">${on?"先練習":"練習"} ${T.n}<small>不算成績</small></button>`;
  /* 這關結算 */
  const P=eaGPts(ep,g,!on), fin=over(g), rows=ep.mids.slice().sort((a,b)=>(P[b]==null?-1:P[b])-(P[a]==null?-1:P[a])||eaScore(ep,g,b)-eaScore(ep,g,a));
  const settle=`<div class="ea-sec">第 ${k+1} 關結算<em>${fin?"已經定案":"還沒定案"}</em></div><div class="ea-board ea-st">${T.turn&&!fin&&!out?`<p class="ea-nt">有人弄倒，或全部疊完才結算<br>弄倒的人 0 分，其他人各 2 分</p>`:`${rows.map(m=>{ const v=P[m], pl=T.turn||eaPlayed(ep,g,m); return `<div class="${pl?"":"np2"}">${eaAvS(m,32)}<span class="nm"><b>${m===me?"你":esc(vsName(m))}</b><small>${T.turn?(m===out?"弄倒了":out?"沒弄倒":"沒人弄倒"):pl?`機台得分 ${fmt(eaScore(ep,g,m))}・${eaNthT(ep,g,m)}`:"還沒玩"}</small></span><span class="pt">${v==null?"-":`+${v}`}</span></div>`; }).join("")}<p class="ea-nt">${T.turn?(out?"弄倒的人 0 分，其他人各 2 分":"沒人弄倒，大家各 1 分"):"機台得分贏過幾個人，就拿幾分節目積分"}</p>`}</div>`;
  /* 總排名 */
  const {rk,pts}=eaRank(ep), LP={}, HV={}; GS.forEach(x=>{ const o=eaGPts(ep,x,!on); ep.mids.forEach(m=>{ LP[m]=(LP[m]||0)+(o[m]||0); if(o[m]!=null) HV[m]=1; }); }); const V=on?LP:pts, R=on?rk.slice().sort((a,b)=>(HV[b]||0)-(HV[a]||0)||LP[b]-LP[a]):((ep.res||{}).rank||rk);
  const total=`<div class="ea-sec">總排名<em>節目積分${on?"・錄影中，還會變":""}</em></div><div class="ea-board ea-tt">${R.map((m,i)=>`<div class="${!on&&i===0?"w":!on&&i===R.length-1?"l":""}"><i>${HV[m]||!on?(on?R.filter(x=>HV[x]&&V[x]>V[m]).length+1:i+1):"-"}</i>${eaAvS(m,32)}<span class="nm"><b>${m===me?"你":esc(vsName(m))}</b></span><span class="pt">${HV[m]||!on?V[m]:"-"}</span></div>`).join("")}</div>`;
  let bet=""; if(!me&&on){ const my=(ep.bets||{})[myEmail()], bo=ui.eaBetOpen===ep.id; bet=my?`<div class="ea-g2"><span class="t"><b>你猜 ${esc(vsName(my.mid))} 最後一名</b><small>押了 ${fmt(my.n)}・收工揭曉</small></span></div>`:`<button class="ea-g2" data-a="eaBetOpen" data-id="${ep.id}"><span class="t"><b>猜誰最後一名</b><small>押 HAECHU 積分，猜中平分大家的押注</small></span><span class="go3">${bo?"收起":"去猜"}</span></button>${bo?eaBet(ep,1):""}`; }
  return `<main class="page ea eav">${eaHero(ep,!on,me)}${on?"":eaResult(ep,me)}${next}${on?"":total}${prog}${perf}${ch}${settle}${on?total:""}${bet}${vsDemoBar(ep)}<div style="height:40px"></div></main>`; }
/* 一段一段換行，不會把「第 3 名」拆成兩行 */
const eaNb=(t,c)=>String(t).split(c).map((x,i,A)=>`<span class="ea-nb">${esc(x)}${i<A.length-1?c:""}</span>`).join("");
/* ---------- 收工結算：誰贏、誰受罰、為什麼、同分怎麼分 ---------- */
function eaWhy(ep,m,top){ const {rk,pts,sc}=eaRank(ep), R=(ep.res||{}).rank||rk, o=top?R[1]:R[R.length-2], L=ep.ea.g.map(g=>{ const v=eaGPts(ep,g,1)[m]; if(EA_G[g].turn) return eaOut(ep,g)===m?`${EA_SN[g]}弄倒了`:`${EA_SN[g]}沒弄倒`; return eaPlayed(ep,g,m)?`${EA_SN[g]}${eaNthT(ep,g,m)}`:`${EA_SN[g]}沒玩`; });
  let tie=""; if(o&&o!==m&&pts[o]===pts[m]) tie=sc[o]!==sc[m]?`跟 ${vsName(o)} 同分，機台得分總和 ${fmt(sc[m])} 對 ${fmt(sc[o])}`:`跟 ${vsName(o)} 同分，機台得分也一樣，由系統抽籤決定`;
  return {p:pts[m],l:L.join("・"),tie}; }
function eaResult(ep,me){ const r=ep.res||{}, k=eaPunK(ep), last=(r.pun||{}).mid, win=(r.win||[])[0], em=myEmail(), my=(ep.ea.pv||{})[em], canVote=!me&&r.at&&Date.now()-r.at<864e5; if(!win) return "";
  const W=eaWhy(ep,win,1), Z=last?eaWhy(ep,last,0):null, row=(m,c,t,w)=>`<div class="ea-fin ${c}">${eaAvS(m,c==="w"?72:56)}<span><small>${t}</small><b>${m===me?"你":esc(vsName(m))}</b><em>節目積分 ${w.p} 分，${c==="w"?"最高":"最低"}</em><p>${eaNb(w.l,"・")}</p>${w.tie?`<p class="t">${eaNb(w.tie,"，")}</p>`:""}</span></div>`;
  return `<div class="ea-res ea-rs">${row(win,"w","冠軍",W)}${last?row(last,"l","受罰",Z):""}${last?`<div class="ea-pv"><b>${esc(vsName(last))} 的懲罰${canVote?"・粉絲投票決定":""}</b>${canVote?`<div class="ea-fx">${Object.entries(EA_FX).map(([x,n])=>`<button class="${my===x?"on":""}" data-a="eaPv" data-id="${ep.id}" data-v="${x}">${n}<small>${Object.values(ep.ea.pv||{}).filter(v=>v===x).length}</small></button>`).join("")}</div>`:`<small>${EA_FX[k]}</small>`}</div>`:""}</div>`; }
/* ---------- 進遊戲前：一定先看到一句怎麼玩 ---------- */
const eaTag=(k,g)=>k==="pr"?`<span class="ea-tag eprc">練習・不算成績</span>`:k==="fan"?`<span class="ea-tag fan">粉絲挑戰・正式</span>`:`<span class="ea-tag on">正式錄影</span>`;
function eaStart(g,k,n){ const seen=eaSeen(g), T=EA_G[g];
  return `<main class="page ea eag ea-intro${k==="pr"?" prc":""}"><header class="eag-top"><button class="eag-x" data-a="${k==="pr"?"eaPrX":"eaClose"}" aria-label="關閉">✕</button><b></b><span></span></header>
    <div class="ea-in">${eaTag(k,g)}<h2>${T.n}</h2><div class="art">${EA_ART[g].map(([i,w,x,y])=>`<img src="co/vs/ea/${i}.webp?v=1225" style="width:${w}px;left:${x}px;top:${y}px" alt="">`).join("")}<span class="finger ${g}"></span></div>
    ${seen?`<p class="ea-one">${EA_TIP[g]}</p>`:`<div class="steps">${EA_INTRO[g].map(([a,b],i)=>`<div class="st"><i>${i+1}</i><span>${a}<small>${b}</small></span></div>`).join("")}</div>`}
    <p class="ea-nt">${k==="pr"?"想玩幾次都可以，不扣積分，也沒有獎勵":k==="fan"?`剩 ${n} 次・玩完不能重來`:T.turn?"只有這一步，按下去就算數":`剩 ${n} 次・玩完不能重來`}</p></div>
    <button class="ea-cta ea-go2" data-a="eaIntroOk" data-v="${g}">${k==="pr"?"開始練習":k==="fan"?"開始挑戰":"開始"}</button></main>`; }
/* ---------- 一關的畫面 ---------- */
function eaGS(ep,G,me){ const g=G.g, T=EA_G[g], on=ep.st==="on", em=myEmail(), fan=!!G.fan&&!T.turn, E=fan?eaFanEp(ep,em):ep, fm=fan?eaFid(em):null, P1=ep.mids.filter(m=>eaPlayed(ep,g,m));
  const who=fan?fm:!T.turn?(me&&on&&!G.who&&!G.rp&&!G.seen&&eaTries(ep,g,me).length<T.tries?me:(G.who||(me&&eaPlayed(ep,g,me)?me:P1.slice().sort((a,b)=>eaScore(ep,g,b)-eaScore(ep,g,a))[0])||me||ep.mids[0])):""; if(G.rp) G.seen=1;
  const left=!T.turn&&(fan||who===me)?T.tries-eaTries(E,g,who).length:0, canSolo=!T.turn&&left>0&&!G.seen&&(fan||(on&&who===me));
  const t=T.turn?eaTurn(ep,g):null, st=T.turn?(g==="jenga"?eaJState(ep):eaTState(ep)):null, myTurn=on&&t&&t.mid===me&&!G.seen;
  if(fan&&!left&&!ui.eaBusy) return eaFanRes(ep,g);
  if((canSolo||myTurn)&&!G.go) return eaStart(g,fan?"fan":"on",left);
  const waitC=T.turn&&on&&t&&t.mid!==me&&me&&ep.mids.includes(me)&&!st.out&&!G.seen?(()=>{ const O=ep.ea.ord, ci=O.indexOf(t.mid), mi=O.indexOf(me), k=(mi-ci+O.length)%O.length, hrs=Math.max(1,Math.ceil((t.dl-Date.now())/36e5));
    return `<div class="ea-wait">${eaAvS(t.mid,74)}<b>${esc(vsName(t.mid))} 正在${g==="jenga"?"抽":"疊"}</b><small>${k===1?"她做完就輪到你":`再 ${k} 個人就輪到你`}<br>最晚 ${hrs} 小時後換下一個人<br>輪到你會通知你</small>
      <div class="ord">${O.map((m,i)=>`${i?`<span class="ln"></span>`:""}<span class="o${m===t.mid?" cur":""}${m===me?" me":""}">${eaAvS(m,36)}${m===me?"你":esc(vsName(m))}</span>`).join("")}</div></div>`; })():"";
  const play=canSolo||myTurn, view=!play&&!fan;
  if(view&&!T.turn&&!P1.length) return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">還沒人玩</span></header><div class="eag-empty">${eaIc(g)}<b>還沒有人玩這一關</b><small>藝人玩了之後，這裡就能看重播和分數</small></div></main>`;
  const pill=view?"重播":T.turn?(st.out?"結束":myTurn?"輪到你":t&&on?`${esc(vsName(t.mid))} 的回合`:"結束"):`剩 ${left} 次`;
  const cap=T.turn&&!(G.all||ui.eaBusy)?(st.out?`${vsName(st.out)} 弄倒了！`:st.done?"沒有人弄倒":""):"", hint=g==="jenga"?(myTurn?(ui.eaSel?"白線到中間時按下去":"選一根木條"):""):play?EA_TIP[g]:"";
  const doneSolo=view&&!T.turn&&eaPlayed(ep,g,who)&&!ui.eaBusy;
  const foot=waitC||play?"":T.turn?`<div class="eag-sc">${ep.ea.ord.map(m=>`<div class="${st.out===m?"out":t&&on&&t.mid===m?"cur":""}">${eaAvS(m,34)}<small>${m===me?"你":esc(vsName(m))}</small></div>`).join("")}</div>${st.out||!on?`<p class="ea-nt">${st.out?`${esc(vsName(st.out))} 節目積分 0，其他人各 2`:"大家節目積分各 1"}</p>`:""}`
    :`${doneSolo?eaTri(ep,g,who,me):""}<div class="ea-sec eag-rk">換一個人看</div><div class="eag-sc2"${ep.mids.length===5?' style="grid-template-columns:repeat(5,minmax(0,1fr));gap:6px"':""}>${ep.mids.slice().sort((a,b)=>(eaPlayed(ep,g,b)-eaPlayed(ep,g,a))||eaScore(ep,g,b)-eaScore(ep,g,a)).map(m=>{ const pl=eaPlayed(ep,g,m); return `<button class="${m===who?"cur":""}${pl?"":" np"}" ${pl?`data-a="eaWho" data-v="${m}"`:"disabled"}>${eaAvS(m,32)}<b>${pl?fmt(eaScore(ep,g,m)):"-"}</b><small>${m===me?"你":esc(vsName(m))}${pl?"":" 還沒玩"}</small></button>`; }).join("")}</div>`;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">${pill}</span></header>${play?`<p class="ea-tgw">${eaTag(fan?"fan":"on")}</p>`:view&&!T.turn?`<p class="eag-now"><b>${who===me?"你":esc(vsName(who))}</b> 的重播</p>`:""}${waitC}
    <div class="eag-mach"><canvas id="eaCv" class="ea-cv" data-id="${ep.id}" data-g="${g}" data-m="${who||""}" data-fan="${fan?1:""}" data-play="${play?1:""}"></canvas></div>
    <div class="ea-big">${esc(cap)}</div>${hint?`<p class="eag-hint">${hint}</p>`:""}
    ${g==="jenga"&&myTurn?`<div class="ea-meter" id="eaMeter"><i></i></div><button class="ea-cta" data-a="eaJ" data-id="${ep.id}" ${ui.eaSel?"":"disabled"}>抽</button>`:""}
    ${view?`<button class="eag-rp" data-a="eaReplay">▶ 再看一次</button>`:""}${foot}${waitC?`<p class="ea-also">先去玩別的關也可以</p>`:""}</main>`; }
/* ---------- 粉絲挑戰的成績：不排進藝人的名次 ---------- */
function eaFanRes(ep,g){ const em=myEmail(), F=eaFanEp(ep,em), my=eaScore(F,g,eaFid(em)), A=ep.mids.filter(m=>eaPlayed(ep,g,m)).map(m=>[m,eaScore(ep,g,m)]).sort((a,b)=>b[1]-a[1]), beat=A.filter(x=>x[1]<my).length, FR=eaFanRank(ep,g), r=FR.filter(x=>x[1]>my).length+1;
  return `<main class="page ea eag"><header class="eag-top"><button class="eag-x" data-a="eaClose" aria-label="關閉">✕</button><b>${EA_G[g].n}</b><span></span></header>
    <div class="ea-res1">${eaTag("fan")}<small>你的機台得分</small><div class="big">${fmt(my)}</div><span class="win">粉絲第 ${r} 名・${FR.length} 人挑戰過</span></div>
    <div class="ea-sec">跟藝人比比看<em>${A.length?`你贏過 ${beat} / ${A.length} 位`:""}</em></div><div class="ea-board">${A.map(([m,v])=>`<div>${eaAvS(m,32)}<span class="nm"><b>${esc(vsName(m))}</b><small>機台得分 ${fmt(v)}</small></span><span class="vs ${v<my?"y":""}">${v<my?"你贏了":v===my?"平手":"差 "+fmt(v-my)}</span></div>`).join("")||`<p class="ea-nt">藝人還沒玩這一關，晚點回來看</p>`}</div>
    <p class="ea-nt">粉絲挑戰只是比著玩，不會影響藝人的節目排名</p>
    <div class="ea-btm"><button data-a="eaFanRp" data-id="${ep.id}">再看一次</button><button class="on" data-a="eaClose">回節目</button></div></main>`; }
/* ---------- 練習：只在這支手機，不存檔 ---------- */
function eaPrNew(g){ const ts=Date.now(), id="demo_eapr_"+ts.toString(36)+Math.random().toString(36).slice(2,5); ui.eaCx=null; ui.eaX=null; ui.eaSel=null; ui.eaPlay=null; ui.eaBusy=0;
  return {g,go:0,ep:{id,pr:1,show:"earth",title:"練習",mids:["pr:me"],ts,end:ts+864e5,st:"on",a:{},bets:{},cm:[],ea:{g:[g],ord:["pr:me"],mv:{},pv:{},v:2,tm:864e5}}}; }
function eaPrPage(){ const X=ui.eaPr, g=X.g, me="pr:me";
  if(!g) return `<main class="page ea eag prc"><header class="eag-top"><button class="eag-x" data-a="eaPrX" aria-label="關閉">✕</button><b>練習</b><span></span></header><p class="ea-tgw">${eaTag("pr")}</p><p class="ea-nt">想玩幾次都可以，不扣積分，也沒有獎勵</p>
    <div class="ea-pl5">${Object.keys(EA_G).map(k=>`<button data-a="eaPrGo" data-v="${k}">${eaIc(k)}<span><b>${EA_G[k].n}</b><small>${EA_TIP[k]}</small></span></button>`).join("")}</div></main>`;
  const ep=X.ep, T=EA_G[g], M=eaMv(ep,g), st=T.turn?(g==="jenga"?eaJState(ep):eaTState(ep)):null, end=T.turn?st.done:M.length>=T.tries, left=T.turn?0:T.tries-M.length; if(!X.go) return eaStart(g,"pr",0);
  if(end&&!ui.eaBusy){ const ok=T.turn?(st.out?M.length-1:M.length):eaScore(ep,g,me);
    return `<main class="page ea eag prc"><header class="eag-top"><button class="eag-x" data-a="eaPrX" aria-label="關閉">✕</button><b>${T.n}</b><span></span></header><div class="ea-res1">${eaTag("pr")}<small>${T.turn?(g==="jenga"?"你抽了":"你疊了"):"這次的機台得分"}</small><div class="big">${T.turn?ok+(g==="jenga"?" 根":" 隻"):fmt(ok)}</div><span class="win no">${T.turn?(st.out?"然後倒了":"全部過關！"):"不會存下來，也不會排名"}</span></div>
      <div class="ea-btm"><button data-a="eaPr">換一台</button><button class="on" data-a="eaPrGo" data-go="1" data-v="${g}">再練一次</button></div></main>`; }
  return `<main class="page ea eag prc"><header class="eag-top"><button class="eag-x" data-a="eaPrX" aria-label="關閉">✕</button><b>${T.n}</b><span class="ea-pl">${T.turn?`${g==="jenga"?"抽了":"疊了"} ${M.length}`:`剩 ${left} 次`}</span></header><p class="ea-tgw">${eaTag("pr")}</p>
    <div class="eag-mach"><canvas id="eaCv" class="ea-cv" data-id="${ep.id}" data-g="${g}" data-m="${T.turn?"":me}" data-play="${end?"":1}"></canvas></div><div class="ea-big"></div><p class="eag-hint">${g==="jenga"?(ui.eaSel?"白線到中間時按下去":"選一根木條"):EA_TIP[g]}</p>
    ${g==="jenga"?`<div class="ea-meter" id="eaMeter"><i></i></div><button class="ea-cta" data-a="eaJ" data-id="${ep.id}" ${ui.eaSel?"":"disabled"}>抽</button>`:""}</main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="eaPr"],[data-a="eaPrGo"],[data-a="eaPrX"],[data-a="eaTab"],[data-a="eaRlX"],.ea-rl'); if(!t) return; const a=t.dataset.a, top=()=>{ render(); try{ window.scrollTo(0,0); }catch(x){} };
  if(!a){ if(e.target===t) t.remove(); return; } e.stopImmediatePropagation();
  if(a==="eaTab"){ const y=window.scrollY; ui.eaTab={id:t.dataset.id,g:t.dataset.v}; render(); window.scrollTo(0,y); }
  else if(a==="eaPr"){ ui.eaPr={g:""}; top(); }
  else if(a==="eaPrGo"){ const h=ui.eaPr&&!ui.eaPr.from&&!ui.eaPr.g?1:(ui.eaPr||{}).list; ui.eaPrY=ui.eaPr?ui.eaPrY:window.scrollY; ui.eaPr={...eaPrNew(t.dataset.v),list:h}; if(t.dataset.go) ui.eaPr.go=1; top(); }
  else if(a==="eaPrX"){ const back=ui.eaPr&&ui.eaPr.g&&ui.eaPr.list; ui.eaPr=back?{g:""}:null; ui.eaBusy=0; ui.eaPlay=null; ui.eaSel=null; render(); window.scrollTo(0,back?0:ui.eaPrY||0); if(!back) ui.eaPrY=0; }
  else if(a==="eaRlX"){ const x=document.getElementById("eaRl"); if(x) x.remove(); } },true);
/* ---------- ⓘ 完整規則 ---------- */
function eaRules(){ const o=document.getElementById("eaRl"); if(o) o.remove(); const el=document.createElement("div"); el.id="eaRl"; el.className="ea-rl"; const S=(h,L)=>`<h4>${h}</h4>${L.map(x=>`<p>${x}</p>`).join("")}`;
  el.innerHTML=`<div><h3>地球娛樂室怎麼比</h3><div class="sc">${S("一集 3 關",["每集從 5 種遊戲抽 3 種。3 關的節目積分加起來，最高的是冠軍，最低的受罰。"])}${S("節目積分怎麼算",["夾娃娃機、彈珠台、推硬幣機：機台得分贏過幾個人，就拿幾分。沒玩算 0 分。","疊疊樂、動物疊疊塔：弄倒的人 0 分，其他人各 2 分。收工時沒人弄倒，大家各 1 分。"])}${S("同分怎麼辦",["先比 3 關的機台得分加起來，高的在前面。","還是一樣，就由系統抽籤。"])}${S("輪到了沒動",["輪流的關卡，太久沒動，系統會幫他隨便做一步。"])}${S("懲罰",["收工後 24 小時內，粉絲投票決定頭像要戴什麼。"])}${S("粉絲挑戰",["玩藝人玩過的同一台，每台只能正式挑戰一回，HAECHU 積分 +10（一集一次）。成績跟藝人的節目排名分開。"])}${S("練習",["5 種都能玩，不限次數。不算成績、不扣積分、沒有獎勵。"])}</div><button class="ea-cta" data-a="eaRlX">知道了</button></div>`; document.body.appendChild(el); }
