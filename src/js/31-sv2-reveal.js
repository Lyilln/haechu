/* ---------- 粉絲：排名發表（每一次發表，第一次打開 App 時跳出來）
   照 PRODUCE 的發表：從後面的名次一位一位叫上台 → 1位候補 → 3位、2位、1位（C位，永遠在三角形最上面）→ 最後一席候補 → 最後一席 ---------- */
function svRevealCheck(){ try{ if(!session()||!myEmail()||/auth|login/.test(String(location.hash))) return;   /* 12/8 修：登出後沒有帳號，「看過了」的紀錄讀不到，排名發表會在登入畫面跳出來 */ const s=svReal(); if(!s||!s.ann||!svOpen()) return; const seen=S.get(acK("daisuki_sv_seen"),{})||{}; const st=["final","r2","r1"].find(k=>s.ann[k]&&!seen[s.id+k]); if(!st||layer.innerHTML) return;
  seen[s.id+st]=Date.now(); S.set(acK("daisuki_sv_seen"),seen); svRevIntro(st); }catch(e){} }
const svMine=()=>{ const s=svSeason(); return s&&s.demo?(ui.svDV||{}):(S.get(acK("daisuki_sv_my"),{})||{}); };
/* 三角形：1、2、3…一排比一排多；最後一排太少就併到上一排（7 位＝1・2・4） */
function svRows0(n){ const R=[]; let k=1; while(n>0){ const c=Math.min(k,n); R.push(c); n-=c; k++; } if(R.length>1&&R[R.length-1]<R[R.length-2]&&R[R.length-1]+R[R.length-2]<=6){ const l=R.pop(); R[R.length-1]+=l; } return R; }
/* 12/15 修：金字塔每一排都要比上一排多（以前 9 位排成 1、2、3、3，最後兩排一樣寬，不像三角形）
   → 先排 1、2、3…，多出來的人從最下面一排往上補，排完一定是上窄下寬：9 位＝1、3、5；7 位＝1、2、4；11 位＝1、2、3、5 */
function svRows(n){ if(n<=0) return []; if(n>15) return svRows0(n);   /* 開場 24 個座位維持原本排法 */ const R=[]; let k=1, s=0; while(s+k<=n){ R.push(k); s+=k; k++; } let left=n-s; if(R.length<2){ if(left) R.push(left); return R; }
  while(left>0){ for(let i=R.length-1;i>=1&&left>0;i--){ const cap=i===R.length-1?Infinity:R[i+1]-1; if(R[i]<cap){ R[i]++; left--; } } } return R; }
const svPyr=(ids,tile)=>{ let i=0; return svRows(ids.length).map(c=>`<div class="sv2-r n${c}">${ids.slice(i,i+c).map((id,j)=>tile(id,i+j)).join("")}${(i+=c,"")}</div>`).join(""); };
/* 等級評價 A～F（PRODUCE 的分班）：管理員在後台標；虛擬練習生自動給一個，管理員也可以改 */
const SV_GR=["A","B","C","D","F"];
const svGrade=t=>{ const s=svSeason(); if(!s||!t||s.ph==="recruit") return ""; if(s.demo) return svGrDemo(s)[t.id]||""; return (s.grade||{})[t.id]||""; };   /* 11/18：公布後才有，自動算，管理員不能改 */
const svGrB=(t,c)=>{ const g=svGrade(t); return g?`<i class="sv3-gr ${c||""} g${g}">${g}</i>`:""; };
const svTile=(t,b,sub,me,tag)=>`<${tag||"button"} class="sv2-t ${me?"me":""}" ${tag?"":`data-a="uniGo" data-v="#/fan/core?p=survival&id=${t.id}"`}><span class="sv3-av"><span class="sv2-p">${svPh(t)}</span>${svGrB(t)}</span><b>${b}</b><span>${esc(t.name)}</span>${sub!=null?`<small>${sub}</small>`:""}</${tag||"button"}>`;
const svHero=(rib,chip,body,foot)=>`<section class="sv2-pyr"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${rib}</span></div>${chip?`<span class="sv2-date">${chip}</span>`:""}<div class="sv2-rows"><i class="sv2-crown">👑</i>${body}</div><div class="sv2-foot">${foot}</div></section>`;
const svBar=L=>`<div class="sv2-bar">${L.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>`;
/* 11/24 發表前先全屏開場（像節目一樣鋪陳），再進排名發表 */
const SV_RVI={r1:[["第一次排名發表","今晚，第一次排名發表。"],["","15 位能留下來，剩下的練習生，今天就要離開。"],["","國民製作人投出的票，全部都在這裡。"],["","那麼，現在開始發表。"]],
  r2:[["第二次排名發表","今晚，第二次排名發表。"],["","這一輪，排名一直都是保密的。"],["","能進決賽的，只有 {K2} 位。"],["","現在開始發表。"]],
  final:[["出道組發表","《PRODUCE DAY》最終回。"],["","從第一天的金字塔，走到今天。"],["","練習生們，準備好了嗎？"],["","出道組，只有 7 個位置。"],["","國民製作人選出的出道組——現在開始發表。"]]};
function svRevIntro(st){ const s=svSeason(); if(!s) return; const L=(SV_RVI[st]||[["",""]]).map(x=>x.map(y=>String(y).replace("{K2}",((s.keep||{}).r2||[]).length||svK2(s)))); let i=0; clearTimeout(ui.svRvT);
  const draw=()=>{ if(i>=L.length){ svReveal(st); return; } const [ttl,line]=L[i]; setLayer(`<div class="aws svsh svrvi aw-c-${svTheme()==="g"?"svg":"svb"}" data-a="svRvN"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${esc(SV_RVI[st]?SV_RVI[st][0][0]:"")}</span><em class="live">● LIVE</em></div><div class="aws-in">${i===0?`<div class="aws-open"><small>PRODUCE DAY</small><h1><i>${st==="final"?"FINAL":"RANKING"}</i>${esc(ttl)}</h1></div>`:""}<div class="aws-say"><div><small>${esc(svHostN(s))}</small><p>${esc(line)}</p></div></div></div><p class="aws-tap">點一下繼續</p></div>`,"svx"); };
  ui.svRvN=()=>{ i++; draw(); }; draw(); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="svRvN"]'); if(!t) return; e.stopImmediatePropagation(); ui.svRvN&&ui.svRvN(); },true);
/* 12/8 分數揭曉：候補三人先看粉絲票，再一項一項加上舞台加分、SNS 加分，名次可能在眼前被翻過去 */
function svRaceHtml(o,v,prev,mx,pl,fin){ const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, pr=prev?Object.keys(prev).sort((a,b)=>prev[b]-prev[a]):null;
  return `<div class="svrc"><div class="svrc-h">${esc(pl)}</div>${o.map((id,i)=>{ const up=pr&&pr.indexOf(id)>i, from=prev?prev[id]:0; return `<div class="svrc-r ${i===0?"lead":""} ${up?"up":""} ${fin&&i===0?"win":""}"><span class="svrc-p">${svPh(T(id))}</span><b>${esc(T(id).name)}</b><div class="svrc-b"><i style="width:${(from/mx*100).toFixed(1)}%" data-w="${(v[id]/mx*100).toFixed(1)}"></i></div><em data-f="${from}" data-t="${v[id]}">${fmt(from)}</em>${up?`<small>▲</small>`:i===0?`<small>${fin?"1位":"領先"}</small>`:"<small></small>"}</div>`; }).join("")}</div>`; }
function svRaceRun(){ requestAnimationFrame(()=>{ document.querySelectorAll(".svrc-b i[data-w]").forEach(b=>{ b.style.width=b.dataset.w+"%"; }); const N=[...document.querySelectorAll(".svrc em[data-t]")], t0=Date.now(), D=1400;
  const tick=()=>{ const k=Math.min(1,(Date.now()-t0)/D), e=1-Math.pow(1-k,3); N.forEach(n=>{ const f=+n.dataset.f, t=+n.dataset.t; n.textContent=fmt(Math.round(f+(t-f)*e)); }); if(k<1&&N[0]&&N[0].isConnected) requestAnimationFrame(tick); }; tick(); try{ navigator.vibrate&&navigator.vibrate(15); }catch(e){} }); }
/* 11/24 發表當下的票數（存起來，之後怎麼看都一樣；舊的沒存就用現在的） */
const svRkV=(s,st)=>((s.rkv||{})[st])||svScores(st)||{};
function svReveal(st){ const s=svSeason(); if(!s) return; ui.svSpU={}; const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, rk=(s.rk||{})[st]||[], V0=svRkV(s,st), K=(st==="final"?(s.debut||[]):((s.keep||{})[st]||[])).slice().sort((a,b)=>(V0[b]||0)-(V0[a]||0)), n=K.length, my=svMine(), tok=ui.svxT=Date.now();
  const title=st==="final"?"出道組發表":st==="r1"?"第一次排名發表":"第二次排名發表";
  const seat=(id,i)=>`<div class="sv2-t svx-e" data-r="${i}"><span class="sv2-p"><i class="sv2-sil"></i></span><b>${i+1}位</b><span>？</span></div>`;
  setLayer(`<div class="svx sv2 ${svTheme()} ${n>10?"many":""}" role="dialog" aria-label="${title}"><section class="sv2-pyr"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${title}</span></div><span class="sv2-date">${st==="final"?`出道 ${n} 位`:`晉級 ${n} 位`}</span>
    <div class="svx-call"><small>${st==="final"?"出道的是…":"晉級的是…"}</small><b>　</b></div><div class="sv2-rows"><i class="sv2-crown">👑</i>${svPyr(K,seat)}</div><div class="sv2-foot">《1位～${n}位》</div></section>
    <div class="svx-a"><button class="s" data-a="svxSkip">跳過</button></div></div>`,"svx");
  const L=()=>layer.querySelector(".svx"), call=(sm,b,html)=>{ const c=L()&&L().querySelector(".svx-call"); if(!c) return; c.classList.remove("pop"); void c.offsetWidth; c.innerHTML=`<small>${sm}</small>${html||`<b>${b}</b>`}`; c.classList.add("pop"); };
  const fill=i=>{ const el=L()&&L().querySelector(`[data-r="${i}"]`); if(!el||!el.classList.contains("svx-e")) return; const t=T(K[i]); el.className=`sv2-t svx-in ${my[t.id]?"me":""}`; el.innerHTML=`<span class="sv2-p">${svPh(t)}</span><b>${i+1}位</b><span>${esc(t.name)}</span>`; try{ navigator.vibrate&&navigator.vibrate(i?18:[30,40,60]); }catch(e){} };
  const cands=(ids,win,sm)=>call(sm,"",`<div class="svx-cands">${ids.map(id=>svTile(T(id),"",esc(T(id).co||"個人練習生"),0,"div").replace('class="sv2-t ',`data-c="${id}" class="sv2-t `)).join("")}</div>`);
  const pick=win=>{ const c=L(); if(!c) return; c.querySelectorAll("[data-c]").forEach(x=>x.classList.add(x.dataset.c===win?"win":"lose")); };
  const Q=[], step=(f,ms)=>Q.push([f,ms]), say=i=>{ step(()=>{ const t=T(K[i]), sp=svSpeech(t,st); call(i===0?(st==="final"?"C位・1位":"1位"):`${i+1}位`,"",`<b>${esc(t.name)}</b>`); svFc(t,i,st,sp); },i===0?5200:(svSpeech(T(K[i]),st)?4600:3400)); step(()=>{ svFcOut(); setTimeout(()=>fill(i),460); },900); };
  step(()=>call(title,st==="final"?"出道組是…":"現在開始發表"),1500);
  if(n>=5){ for(let i=n-2;i>=3;i--) say(i);
    const cam=(ids,lab,lines)=>{ ids.forEach((id,j)=>step(()=>svCam(T(id),lab,lines[j]||"",st),j?2300:3400)); step(()=>svFcOut(),600); };
    const BK=(s.rkb||{})[st]||(s.demo?(()=>{ const o={}; rk.forEach((id,i)=>{ const tot=1200-i*22; o[id]=[Math.round(tot*.7+i*30),Math.max(0,Math.round(tot*.2-i*22)),0]; o[id][2]=Math.max(0,tot-o[id][0]-o[id][1]); }); return o; })():null), race=(ids,lab)=>{ if(!BK||!ids.every(id=>BK[id])) return; const P=[["粉絲投票",b=>b[0]],["＋ 舞台加分",b=>b[0]+b[1]],["＋ SNS 加分",b=>b[0]+b[1]+b[2]]], mx=Math.max(1,...ids.map(id=>BK[id].reduce((a,c)=>a+c,0)));
      let prev=null; P.forEach(([pl,f],j)=>step(()=>{ const v=Object.fromEntries(ids.map(id=>[id,f(BK[id])])), o=ids.slice().sort((a,b)=>v[b]-v[a]); call(lab,"",svRaceHtml(o,v,prev,mx,pl,j===2)); prev=v; svRaceRun(); },j===2?4200:3200)); };
    const top3=K.slice(0,3).sort((a,b)=>svHash(a)-svHash(b));
    cam(top3,st==="final"?"C位候補":"1位候補",[st==="final"?"出道組 C 位的候補，是這三位練習生。":"第 1 位的候補，是這三位練習生。","她是第二位候補。","最後一位候補。"]); race(top3,st==="final"?"C位候補・分數揭曉":"1位候補・分數揭曉"); say(2); say(1); say(0);
    const lc=[K[n-1],...rk.filter(id=>!K.includes(id)).slice(0,2)].sort((a,b)=>svHash(a)-svHash(b));
    cam(lc,"最後一席候補",[st==="final"?"最後一個出道位，是這三位其中一位。":"最後一個晉級名額，是這三位其中一位。","第二位候補。","第三位候補。"]); race(lc,"最後一席・分數揭曉"); say(n-1);
  } else for(let i=n-1;i>=0;i--) say(i);
  const done=()=>{ const c=L(); if(!c) return; svFcOut(); for(let i=0;i<n;i++) fill(i); const out=Object.keys(my).filter(id=>rk.includes(id)&&!K.includes(id)).map(id=>T(id).name);
    call(title,"",`<b>${st==="final"?`恭喜 ${n} 位出道`:`${n} 位晉級`}</b>${out.length?`<span class="svx-out">${out.map(esc).join("、")} 這次沒有晉級</span>`:""}`);
    c.querySelector(".svx-a").innerHTML=`<button class="s" data-a="svRevealGo">看完整排名</button>${st==="final"?`<button class="m" data-a="svNextEp" data-v="final">結束 ›</button>`:`<button class="m" data-a="svNextX">結束</button>`}`;
    try{ confetti(innerWidth/2,innerHeight*.3,{n:90,cols:svTheme()==="g"?["#FF4F9A","#FFFFFF","#FFD6E8","#FF9CC6"]:["#2E7BEF","#FFFFFF","#CFE2FF","#8DBBFF"]}); const cf=document.getElementById("confetti"); if(cf) cf.style.zIndex="310"; }catch(e){} };
  ui.svxDone=done; let k=0; const go=()=>{ if(ui.svxT!==tok||!L()) return; if(k>=Q.length){ done(); return; } const [f,ms]=Q[k++]; f(); setTimeout(go,ms); }; setTimeout(go,500); }

/* 11/24 排名發表完 → 片尾：下週預告（剪幾段這輪的舞台畫面＋預告字幕，自動輪播）；決賽發表完 → 節目結束 */
const SV_TZ={"r2": ["「這次的位置，我不會讓。」", "「Vocal 1 位，我要拿。」", "導師：「再來一次。」", "（練習室，突然安靜下來）", "「我是隊長，我來扛。」", "「說真的，我很不甘心。」", "「……對不起，是我拖累大家。」", "又一次，有人要離開", "「這個部分，給我唱吧。」", "同組成員：「我們能贏嗎？」", "「我不想再在後面了。」", "（凌晨的練習室，只剩她一個）"], "final": ["「最後一次了。」", "「一分鐘，夠嗎？」", "「我想出道。真的很想。」", "導師：「這是你們的最後一個舞台。」", "（後台，有人哭了）", "「我們，一起出道吧。」", "出道組，只剩最後幾個位置", "「我不想留下遺憾。」", "（決賽前一晚，練習室的燈沒關）", "「謝謝你，陪我走到這裡。」"]};
const svCovSeek=v=>{ try{ if(v.dataset.sk) return; v.dataset.sk=1; const d=v.duration; if(d&&isFinite(d)) v.currentTime=Math.min(Math.max(.8,d*.4),d-.2); }catch(e){} };   /* 封面取 4 成的地方，避開開頭黑畫面和還沒站好 */
const svCov=(x,t,cls="")=>x&&x.mk==="sb"?sbCov(x,t):x&&x.mk==="po"&&(x.kind==="pos"||x.v&&poOn(svSeason()))?poCov(x,t):x&&x.url?(x.kind==="v"&&svPu(x.url)?`<img class="${cls}" style="${svFp(x)}" src="${esc(svPu(x.url))}" alt="">`:x.kind==="v"?`<video class="${cls}" style="${svFp(x)}" src="${esc(x.url)}#t=1.5" muted playsinline webkit-playsinline preload="metadata" onloadedmetadata="svCovSeek(this)"></video>`:`<img class="${cls}" style="${svFp(x)}" src="${esc(x.url)}" alt="">`):svPh(t||{});
function svNextEp(st){ const s=svSeason(); if(!s) return; clearInterval(ui.svNxI); const all=svAll(), T=id=>all.find(x=>x.id===id)||{};
  const K=st==="final"?(s.debut||[]):((s.keep||{})[st]||[]), nx=st==="r1"?"r2":st==="r2"?"final":"", St=svStages(st).filter(x=>x.url);
  const wrap=b=>`<div class="aws svsh svnx aw-c-${svTheme()==="g"?"svg":"svb"}"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${st==="final"?"最終回":"下週預告"}</span></div><div class="aws-in">${b}</div></div>`;
  if(!nx){ setLayer(wrap(`<div class="aws-open"><small>PRODUCE DAY</small><h1><i>THANK YOU</i>FOR WATCHING</h1></div><div class="svsh-mont">${K.map(id=>{ const t=T(id); return `<span><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></span>`; }).join("")}</div><p class="svnx-t">${s.gname?`${esc(s.gname)}，`:""}出道組 ${K.length} 位。國民製作人，謝謝你們一路陪到最後。</p><button class="aws-btn" data-a="svNextX">結束</button>`),"svx"); return; }
  const Z={}, P=SV_TZ[nx], ids=K.slice().sort((a,b)=>svHash(s.id+st+a)-svHash(s.id+st+b)).slice(0,5);
  const clips=ids.map((id,i)=>{ const t=T(id), x=St.find(y=>y.tid===id); return `<div class="svnx-c ${i?"":"on"}"><div class="aws-v svsub">${x&&x.kind==="v"?`<video style="${svFp(x)}" src="${esc(x.url)}#t=2" muted playsinline webkit-playsinline autoplay loop preload="auto" onloadedmetadata="svCovSeek(this)"></video>`:x?`<img class="svsh-img" style="${svFp(x)}" src="${esc(x.url)}" alt="">`:`<div class="svsh-nov">${svPh(t)}</div>`}<div class="svsh-tv"><p class="svsh-cut">${esc(svPk(Z,"tz",P,s.id+id+"tz"))}</p></div></div></div>`; }).join("");
  const ms=nx==="final"?"出道評價":svMsList(nx).map(m=>m.t).join(" → ");
  setLayer(wrap(`<div class="aws-cat"><small>NEXT WEEK</small><b>${nx==="final"?"決賽":"第二輪"}</b><span class="svsh-tag">${esc(ms)}</span></div><div class="svnx-r">${clips}</div><p class="svnx-t">${nx==="final"?"剩下的人，只有一部分能出道。":`${K.length} 位練習生，繼續往下走。`}下週晚上六點見。</p><div class="svx-a"><button class="s" data-a="svRevealGo">看完整排名</button><button class="m" data-a="svNextX">好</button></div>`),"svx");
  let k=0; ui.svNxI=setInterval(()=>{ const L=[...document.querySelectorAll(".svnx-c")]; if(!L.length){ clearInterval(ui.svNxI); return; } L[k%L.length].classList.remove("on"); k++; const c=L[k%L.length]; c.classList.add("on"); c.querySelectorAll(".svsh-tv p").forEach(p=>{ p.style.animation="none"; void p.offsetWidth; p.style.animation=""; }); },2200); }
