/* 12/25 Running Man 重做：撕名牌大逃殺（她點頭的規則）
   1. 一個人當獵人，其他人逃跑。地圖 6 區
   2. 每回合逃跑的人選 1 區躲，獵人選 2 區撕名牌
   3. 獵人去過的區封鎖，之後誰都不能進去（6→4→2，最多 3 回合一定結束）
   4. 鑰匙每回合在 1 區，只有逃跑的人看得到；躲在有鑰匙的區又沒被撕，就拿到那把鑰匙
   5. 一起拿到 2 把鑰匙全員逃脫；被撕光就獵人贏
   粉絲：看得到鑰匙和每一回合的結果，這一回合大家躲哪裡要等回合結束才公布（免得有人通風報信），押「逃脫成功／全被抓」 */
const RM2_NEED=2;
function rm2New(id,mids){ const h=mids[strHash(id+"hunter")%mids.length]; return {hunter:h,run:mids.filter(m=>m!==h),alive:mids.filter(m=>m!==h),round:1,closed:[],got:0,kb:{},mv:{},pos:{},log:[],out:[],rt:Date.now()}; }
const rm2Open=ep=>RM_Z.map(x=>x[0]).filter(z=>!ep.rm2.closed.includes(z));
const rm2Keys=(ep,r)=>{ const o=rm2Open(ep); return o.slice().sort((a,b)=>strHash(ep.id+"k"+r+a)-strHash(ep.id+"k"+r+b)).slice(0,1); };   // 每回合鑰匙在 1 區（2 區的話第一回合就太容易逃掉）
const rm2Over=ep=>{ const R=ep.rm2; return R.got>=RM2_NEED||!R.alive.length||rm2Open(ep).length===0; };
const rm2Dl=ep=>(ep.rm2.rt||ep.ts)+RM_ROUND;
const rm2Who=ep=>[ep.rm2.hunter,...ep.rm2.alive];
function rm2Need(ep,mid){ const R=ep.rm2; if(ep.st!=="on"||rm2Over(ep)) return false; return rm2Who(ep).includes(mid)&&!((R.mv[R.round]||{})[mid]); }
function rm2Resolve(ep){ const R=ep.rm2, r=R.round, open=rm2Open(ep), mv=R.mv[r]||{}, H=R.hunter, rnd=k=>strHash(ep.id+k+r);
  let hz=(mv[H]&&mv[H].zs||[]).filter(z=>open.includes(z)); hz=[...new Set(hz)];
  while(hz.length<Math.min(2,open.length)){ const c=open.filter(z=>!hz.includes(z)); hz.push(c[rnd("h"+hz.length)%c.length]); }
  const pos={}; R.alive.forEach(m=>{ const z=mv[m]&&mv[m].z; pos[m]=open.includes(z)?z:open[rnd(m)%open.length]; });
  const caught=R.alive.filter(m=>hz.includes(pos[m])), keys=rm2Keys(ep,r), got=[];
  keys.forEach(z=>{ const by=R.alive.filter(m=>pos[m]===z&&!caught.includes(m)); if(by.length&&R.got<RM2_NEED){ R.got++; got.push({z,by}); by.forEach(m=>R.kb[m]=(R.kb[m]||0)+1); } });
  R.pos[r]={...pos}; R.closed=[...new Set([...R.closed,...hz])]; R.alive=R.alive.filter(m=>!caught.includes(m)); caught.forEach(m=>R.out.push({mid:m,r,z:pos[m]}));
  R.log.push({r,hz,caught,got,auto:[H,...Object.keys(pos)].filter(m=>!mv[m])}); R.round++; R.rt=Date.now(); return true; }
function rm2Finish(ep){ const R=ep.rm2, esc=R.got>=RM2_NEED, win=esc?R.run.slice():[R.hunter], mvp=esc?Object.keys(R.kb).filter(m=>R.kb[m]>0):[R.hunter];
  ep.st="done"; ep.res={esc,win,mvp:mvp.length?mvp:win,rank:[...win,...ep.mids.filter(m=>!win.includes(m))],betWin:[esc?"esc":"cat"],at:Date.now()}; return ep; }
function rm2Save(id,fn){ if(String(id).startsWith("demo_")){ const ep=vsGet(id); if(ep){ fn(ep); vsPut(ep); vsCheck(ep); } return; }
  const ep0=vsGet(id); if(ep0){ fn(ep0); try{ hbWriteLocal(VS_KEY,(S.get(VS_KEY,[])||[]).map(e=>e&&e.id===id?ep0:e)); }catch(e){} }
  mkEdit(VS_KEY,v=>{ const L=(v||[]).slice(), i=L.findIndex(e=>e&&e.id===id); if(i<0) return false; const e=JSON.parse(JSON.stringify(L[i])); if(!e.rm2||e.st!=="on") return false; if(fn(e)===false) return false; L[i]=e; return {v:L}; }).then(()=>{ const e=vsGet(id); if(e) vsCheck(e); }).catch(()=>toast("沒送出，再試一次")); }
/* 每支手機看到：大家都出手了、或時間到 → 結算這一回合（只改這一集） */
const RM2_T={};
function rm2Tick(ep){ if(!ep.rm2||ep.st!=="on"||rm2Over(ep)) return; const R=ep.rm2, mv=R.mv[R.round]||{}, all=rm2Who(ep).every(m=>mv[m]); if(!all&&Date.now()<rm2Dl(ep)) return;
  if(String(ep.id).startsWith("demo_")){ rm2Resolve(ep); vsPut(ep); return; }
  if(!HB.pulled&&HB_ON) return; const k=ep.id+":"+R.round; if(RM2_T[k]&&Date.now()-RM2_T[k]<60e3) return; RM2_T[k]=Date.now();
  const r0=R.round; rm2Save(ep.id,e=>{ if(e.rm2.round!==r0||rm2Over(e)) return false; const m2=e.rm2.mv[r0]||{}; if(!rm2Who(e).every(m=>m2[m])&&Date.now()<rm2Dl(e)) return false; rm2Resolve(e); }); }
/* ---------- 畫面 ---------- */
const RM2_KEY=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12.5 12H21M18 12v3.5M21 12v2.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
function rm2Line(ep,l){ const R=ep.rm2, H=R.hunter; return `第 ${l.r} 回合：獵人 <b>${esc(vsName(H))}</b> 搜了${l.hz.map(rmZN).join("、")}，${l.caught.length?`撕下 ${l.caught.map(m=>`<b>${esc(vsName(m))}</b>`).join("、")} 的名牌`:"沒撕到人"}${l.got.length?`，${l.got.map(g=>g.by.map(m=>`<b>${esc(vsName(m))}</b>`).join("、")).join("、")} 拿到鑰匙`:""}`; }
function rm2Page(ep,mid){ const R=ep.rm2, on=ep.st==="on"&&!rm2Over(ep), me=mid&&ep.mids.includes(mid)?mid:null, H=R.hunter, isH=me===H, isR=me&&R.run.includes(me), alive=me&&R.alive.includes(me);
  if(ep.st==="on") rm2Tick(ep);
  const r=R.round, open=rm2Open(ep), mv=R.mv[r]||{}, mine=me&&mv[me], keyZ=on?rm2Keys(ep,r):[], seeKey=!isH, d=ui.rm2&&ui.rm2.id===ep.id?ui.rm2:{id:ep.id,z:[]}, can=on&&(isH||alive)&&!mine;
  const last=R.log[R.log.length-1], lastPos=last?R.pos[last.r]||{}:{};
  const pins=z=>{ let L=[]; if(isR&&on) L=R.alive.filter(m=>mv[m]&&mv[m].z===z); else if(!on||!me) L=Object.keys(lastPos).filter(m=>lastPos[m]===z); return L.length?`<span class="pp">${L.map(m=>`<i class="${R.out.some(o=>o.mid===m&&o.r===(last||{}).r)&&!(isR&&on)?"x":""}">${eaAvS(m,24)}</i>`).join("")}</span>`:""; };
  const sel=z=>isH?(mine?mine.zs.includes(z):d.z.includes(z)):(mine?mine.z===z:d.z[0]===z);
  const zone=([z,n,x,y])=>{ const cl=R.closed.includes(z), k=seeKey&&keyZ.includes(z)&&!cl, s=!cl&&on&&me&&sel(z);
    return `${s?`<span class="rm2-ring${isH?" r":""}" style="left:${x}%;top:${y}%"></span>`:""}<button class="rm2-z${cl?" cl":""}${k?" key":""}${s?(isH?" hunt":" sel"):""}" style="left:${x}%;top:${y}%" ${can&&!cl?`data-a="rm2Z" data-id="${ep.id}" data-v="${z}"`:"disabled"}>${k?`<span class="k">${RM2_KEY}</span>`:""}<span class="lb">${n}</span>${pins(z)}</button>`; };
  const keys=`<span class="rm2-keys">${[...Array(RM2_NEED)].map((_,i)=>`<i class="${i<R.got?"on":""}">${RM2_KEY}</i>`).join("")}</span>`;
  let sh="";
  if(!on){ const res=ep.res||{}, esc0=res.esc!=null?res.esc:R.got>=RM2_NEED, my=(ep.bets||{})[myEmail()];
    sh=`<div class="rm2-big ${esc0?"y":"n"}">${esc0?"逃脫成功！":"全被抓了！"}</div><p class="rm2-sub">${esc0?`${R.run.map(vsName).map(esc).join("・")} 一起逃出去了`:`獵人 ${esc(vsName(H))} 贏了`}</p>
      ${my?`<p class="ea-bnote">你押了 ${fmt(my.n)} ${my.mid==="esc"?"逃脫成功":"全被抓"}・${(res.betWin||[]).includes(my.mid)?"猜中了！":"沒猜中"}</p>`:""}<div class="rm2-log">${R.log.map(l=>`<p>${rm2Line(ep,l)}</p>`).join("")}</div>`; }
  else if(isH){ const zs=mine?mine.zs:d.z;
    sh=`<div class="rm2-role">${eaAvS(me,46)}<span><b>${mine?`去搜${mine.zs.map(rmZN).join("、")}`:zs.length?`搜${zs.map(rmZN).join("、")}`:"選兩區去撕名牌"}</b><small>${mine?"等大家躲好":"你去過的區會被封鎖"}</small></span><span class="rm2-tag h">獵人</span></div>
      ${mine?"":`<button class="ea-cta rm2-cta r" data-a="rm2Go" data-id="${ep.id}" ${zs.length===Math.min(2,open.length)?"":"disabled"}>${zs.length===Math.min(2,open.length)?"出發去搜":`再選 ${Math.min(2,open.length)-zs.length} 區`}</button>`}`; }
  else if(alive){ const z=mine?mine.z:d.z[0];
    sh=`<div class="rm2-role">${eaAvS(me,46)}<span><b>${mine?`躲在${rmZN(mine.z)}`:z?`躲在${rmZN(z)}`:"選一區躲起來"}</b><small>${mine?"等大家出手":z&&keyZ.includes(z)?"這裡有鑰匙・獵人看不到鑰匙在哪":"有鑰匙的地方才拿得到鑰匙"}</small></span><span class="rm2-tag">逃跑</span></div>
      ${mine?"":`<button class="ea-cta rm2-cta" data-a="rm2Go" data-id="${ep.id}" ${z?"":"disabled"}>${z?"躲在這裡":"點地圖選一區"}</button>`}`; }
  else if(isR) sh=`<div class="rm2-role">${eaAvS(me,46)}<span><b>你的名牌被撕了</b><small>幫隊友加油吧</small></span></div>${last?`<p class="rm2-feed">${rm2Line(ep,last)}</p>`:""}`;
  else { const my=(ep.bets||{})[myEmail()], B=Object.values(ep.bets||{}), pc=k=>B.length?Math.round(B.filter(b=>b.mid===k).length/B.length*100):0, dv=(ui.rm2b&&ui.rm2b.id===ep.id)?ui.rm2b:{}, n=dv.n||VS_BETS[0], cast=vsIsCast(ep);
    sh=`<p class="rm2-feed">${last?rm2Line(ep,last):`獵人是 <b>${esc(vsName(H))}</b>，大家正在躲`}</p>
      ${cast?"":`<div class="rm2-bet">${[["esc","逃脫成功",`拿到 ${RM2_NEED} 把鑰匙`],["cat","全被抓","獵人贏"]].map(([k,t,s])=>`<button class="${(my?my.mid:dv.k)===k?"sel":""}" ${my?"disabled":`data-a="rm2B" data-id="${ep.id}" data-v="${k}"`}><b>${t}</b><small>${s}・${pc(k)}%</small></button>`).join("")}</div>
      ${my?`<p class="ea-bnote">你押了 ${fmt(my.n)} ${my.mid==="esc"?"逃脫成功":"全被抓"}</p>`:`<div class="ea-amt">${VS_BETS.map(x=>`<button class="${x===n?"on":""}" data-a="rm2N" data-id="${ep.id}" data-v="${x}">${fmt(x)}</button>`).join("")}</div><button class="ea-cta rm2-cta" data-a="rm2BetGo" data-id="${ep.id}" ${dv.k?"":"disabled"}>${dv.k?`押 ${fmt(n)} ${dv.k==="esc"?"逃脫成功":"全被抓"}`:"選一個"}</button>`}`}`; }
  return `<main class="page ea rm2"><div class="rm2-map">${RM_Z.map(zone).join("")}</div>
    <div class="rm2-top"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><span class="rm2-pill">${on?`第 ${r} 回合`:"結束"} ${keys}</span><button class="ea-i" data-a="rm2Info" aria-label="玩法">ⓘ</button></div>
    <div class="rm2-sheet">${sh}${on?`<p class="sh2-dl">這一回合${vsLeft(rm2Dl(ep))}</p>`:""}${vsDemoBar(ep)}</div></main>`; }
function rm2Bet(id,k,n){ const ep=vsGet(id); if(!ep||ep.st!=="on"||!ep.rm2) return; if(vsIsCast(ep)){ toast("來賓不能押自己這集"); return; } const me=myEmail(); if(!me) return; if((ep.bets||{})[me]){ toast("這集你已經押過了"); return; } if(points()<n){ toast("積分不夠，先補充積分吧"); return; }
  ask(`押 ${fmt(n)} 積分猜「${k==="esc"?"逃脫成功":"全被抓"}」？猜中的人平分全部的積分。`,()=>{ S.set(K.points,points()-n); rm2Save(id,e=>{ e.bets=e.bets||{}; if(e.bets[me]) return false; e.bets[me]={mid:k,n,ts:Date.now(),name:ME.name}; }); ui.rm2b=null; setTimeout(()=>render(),30); toast("押好了，等結果吧！"); },{ok:"押下去",danger:false}); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='rm2']"); if(!t) return; e.stopImmediatePropagation(); const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id), s=session()||{};
  if(a==="rm2Info"){ ask("一個人當獵人，其他人逃跑，地圖有 6 區。\n每回合逃跑的人選 1 區躲，獵人選 2 區撕名牌。\n獵人去過的區會封鎖。\n鑰匙只有逃跑的人看得到，躲在有鑰匙的區又沒被撕就拿到。\n一起拿到 2 把鑰匙就全員逃脫，被撕光就獵人贏。",()=>{},{ok:"知道了",title:"Running Man"}); return; }
  if(!ep||!ep.rm2||ep.st!=="on") return; const R=ep.rm2, me=s.member||(String(id).startsWith("demo_")&&R.hunter===ep.mids[0]?ep.mids[0]:String(id).startsWith("demo_")?ep.mids[0]:null);
  if(a==="rm2B"){ ui.rm2b={...(ui.rm2b&&ui.rm2b.id===id?ui.rm2b:{id}),k:t.dataset.v}; render(); return; }
  if(a==="rm2N"){ ui.rm2b={...(ui.rm2b&&ui.rm2b.id===id?ui.rm2b:{id}),n:+t.dataset.v}; render(); return; }
  if(a==="rm2BetGo"){ const d=ui.rm2b||{}; if(d.k) rm2Bet(id,d.k,d.n||VS_BETS[0]); return; }
  if(!me||!rm2Need(ep,me)) return; const isH=me===R.hunter, d=ui.rm2&&ui.rm2.id===id?ui.rm2:{id,z:[]};
  if(a==="rm2Z"){ const z=t.dataset.v; if(isH){ const L=d.z.includes(z)?d.z.filter(x=>x!==z):[...d.z,z].slice(-2); ui.rm2={id,z:L}; } else ui.rm2={id,z:[z]}; render(); return; }
  if(a==="rm2Go"){ const r0=R.round, open=rm2Open(ep); if(isH&&d.z.length!==Math.min(2,open.length)) return; if(!isH&&!d.z[0]) return; const mv=isH?{zs:d.z.slice(),ts:Date.now()}:{z:d.z[0],ts:Date.now()};
    rm2Save(id,x=>{ if(x.rm2.round!==r0||!rm2Need(x,me)) return false; (x.rm2.mv[r0]=x.rm2.mv[r0]||{})[me]=mv;
      if(String(id).startsWith("demo_")){ const o=rm2Open(x); rm2Who(x).forEach((m,i)=>{ if(x.rm2.mv[r0][m]) return; x.rm2.mv[r0][m]=m===x.rm2.hunter?{zs:[o[i%o.length],o[(i+1)%o.length]]}:{z:o[strHash(m+r0)%o.length]}; }); } });
    ui.rm2=null; toast(isH?"出發了！":"躲好了！"); setTimeout(()=>{ const e=vsGet(id); if(e&&e.rm2&&e.rm2.round!==r0&&!rm2Over(e)) rm2Who(e).filter(m=>m!==me).forEach(m=>vsPushMid(e,m,`第 ${e.rm2.round} 回合開始了`)); render(); },60); return; }
},true);
