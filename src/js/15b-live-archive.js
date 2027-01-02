/* =========================================================
   12/8 演唱會 LIVE ARCHIVE（黑膠）＋ 世巡 WORLD TOUR ARCHIVE（資料夾・票根・拍立得・入境章）
   ・粉絲：看自己去過的；藝人：看自己辦過的
   ・粉絲的出席紀錄 = 票根（K.stubs，每個帳號自己的）：演唱會離場時待滿 20 秒就留一張
   ========================================================= */
const LA_VENUE={首爾:"KSPO Dome",釜山:"Busan Asiad",東京:"Tokyo Dome",大阪:"Kyocera Dome",名古屋:"Vantelin Dome",福岡:"PayPay Dome",台北:"Taipei Arena",高雄:"Kaohsiung Arena",香港:"AsiaWorld-Arena",澳門:"Galaxy Arena",曼谷:"Impact Arena",新加坡:"Indoor Stadium",吉隆坡:"Axiata Arena",馬尼拉:"Mall of Asia Arena",雅加達:"Indonesia Arena",雪梨:"Qudos Bank Arena",洛杉磯:"Kia Forum",倫敦:"The O2",巴黎:"Accor Arena"};
const LA_F=[["#e9d3d6","#9b3d58"],["#d6dfe8","#35577e"],["#eadfcd","#94622b"],["#dbe4d3","#4f7340"],["#e2d9e8","#6a4a8a"]];
const laEN=c=>(typeof TR_EN!=="undefined"&&TR_EN[c])||c;
const laTitle=s=>{ const x=String(laEN(s)).toLowerCase(); return x.replace(/\b[a-z]/g,m=>m.toUpperCase()); };
const laVenue=c=>LA_VENUE[c]||laTitle(c)+" Arena";
const laDay=ts=>{ const d=new Date(ts); return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`; };
const laWk=ts=>["SUN","MON","TUE","WED","THU","FRI","SAT"][new Date(ts).getDay()];
const laHM=ts=>{ const d=new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const laMon=ts=>{ const d=new Date(ts); return `${pad(d.getDate())}·${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][d.getMonth()]}`; };
const laCol=gid=>{ try{ return gTheme(gid)||"#8843FB"; }catch(e){ return "#8843FB"; } };
const laPh=gid=>{ try{ return gPhoto(gid)||""; }catch(e){ return ""; } };
const laLab=gid=>{ const p=laPh(gid), c=laCol(gid); return p?`url('${p}') 50% 25%/cover`:`linear-gradient(150deg,#fff,${c} 85%)`; };
const laSeat=(id)=>{ const h=strHash(id+"|"+((session()||{}).email||"")); return `${["FLOOR A","FLOOR B","SEC 1","SEC 2","SEC 3"][h%5]} · ROW ${pad(1+h%24)} · SEAT ${pad(1+(h>>3)%30)}`; };
const laStubs=()=>(S.get(K.stubs,[])||[]).filter(x=>x&&groupOf(x.group));

/* 演唱會離場：待滿 20 秒就留一張票根（同一場留一張，留最高的） */
const _laOff=concertOff;
concertOff=function(){ try{ const g=ui.ccGroup, t0=ui.ccStart, ls=typeof lightsea==="function"?lightsea():null;
    if(g&&t0&&Date.now()-t0>=20000&&!(ls&&ls.demo&&!(ls.run&&!(ui.lsDemo||{}).view))){ const L=S.get(K.stubs,[])||[], cid=ls&&(ls.cid||ls.id)||"c"+t0, i=L.findIndex(x=>x.cid===cid), m=(groupOf(g)||{}).members||Object.keys(MEMBERS).filter(k=>MEMBERS[k].group===g);
      const rec={cid,group:g,member:Array.isArray(m)?m[0]:"",ts:Date.now(),title:ls?ls.title:"",stop:ls&&ls.stop||(ui.lsDemo||{}).stop||"",seat:ui.ccSeatT||laSeat(cid),swings:ui.swings||0,score:ui.chantBest||0,...(ui.ccRank?{rank:ui.ccRank}:{})};
      if(i>=0) L[i]={...L[i],swings:Math.max(L[i].swings||0,rec.swings),score:Math.max(L[i].score||0,rec.score)}; else L.push(rec); S.set(K.stubs,L); } }catch(e){}
  ui.ccStart=0; return _laOff.apply(this,arguments); };

/* ---------- 黑膠 ---------- */
const laRec=(lab,cls="")=>`<div class="la-rec ${cls}" style="--lab:${lab}"><div class="lb"></div></div>`;
function laConcertBlock({gids,head,sub,hero,stats,crate,re}){
  return `<section class="la-a"><div class="la-hd"><div><div class="la-k">${head}</div><h2>${sub}</h2></div></div><i class="la-rule"></i>
    ${hero}${stats?`<div class="la-st">${stats.map(([v,k])=>`<div><b>${v}</b><span class="la-k">${k}</span></div>`).join("")}</div>`:""}
    ${crate&&crate.length?`<div class="la-cr"><div class="la-k">Collection</div><div class="la-row">${crate.join("")}</div></div>`:""}${re||""}</section>`; }
function laHero(gid,cap,right){ const g=groupOf(gid), p=laPh(gid);
  return `<div class="la-hero ${ui.laStk?"la-in la-lk":""}"><div class="la-slv" style="${p?`background-image:url('${p}')`:`background:linear-gradient(150deg,${laCol(gid)},#1a1420)`}"><b>${esc(g?g.name:"")}</b><small>LIVE ARCHIVE</small></div><button class="la-rb" data-a="laStick" data-v="${gid}" aria-label="看 ${esc(g?g.name:"")} 的應援棒">${laRec(laLab(gid))}</button><div class="la-sk">${ui.laStk?`<div class="ls-box" data-ls="${gid}"></div>`:""}</div>
    <div class="la-cap"><h3>${cap}</h3><span>${right||""}</span></div><div class="la-cap la-c2"><h3>${(getSticks()||{})[gid]?"官方應援棒":"應援棒（還沒設計）"}</h3>${hasStick(gid)||(session()||{}).role!=="fan"?`<span>點封面，黑膠會回來</span>`:`<button data-a="tab" data-v="shop">到 SHOP 買</button>`}</div></div>`; }
/* 點黑膠：收進封套，應援棒浮出來；點封面：應援棒收起來，黑膠滑回來。點下面的收藏：換成那一團（正在看應援棒就直接換那一團的） */
function laStickOn(h,gid,on){ if(!h) return; const k=h.querySelector(".la-sk"); ui.laStk=on; clearTimeout(h._t); if(on){ h.classList.add("la-in"); h._t=setTimeout(()=>{ if(!h.isConnected) return; k.innerHTML=`<div class="ls-box" data-ls="${gid}"></div>`; mountSticks(k); h.classList.add("la-lk"); },480); } else { h.classList.remove("la-lk"); h._t=setTimeout(()=>{ k.innerHTML=""; h.classList.remove("la-in"); },300); } }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"), sl=e.target.closest(".la-slv"), h=e.target.closest(".la-hero"); if(sl&&h){ const b=h.querySelector(".la-rb"); laStickOn(h,b.dataset.v,!h.classList.contains("la-in")); return; } if(!t) return;
  if(t.dataset.a==="laStick") laStickOn(h,t.dataset.v,true);
  else if(t.dataset.a==="laPick"){ const a=t.closest(".la-a"), x=t.closest(".la-row"), sx=x?x.scrollLeft:0, on=ui.laStk; if(!a||ui.laSel===t.dataset.v) return; ui.laSel=t.dataset.v; ui.coreStick=t.dataset.v; const d=document.createElement("div"); d.innerHTML=laFanConcert(); const n=d.firstElementChild; if(!n) return; a.replaceWith(n); const r=n.querySelector(".la-row"); if(r) r.scrollLeft=sx; const nh=n.querySelector(".la-hero"); nh.classList.add("la-sw"); if(on) mountSticks(nh); } });
/* 粉絲：我去過的演唱會 */
function laFanConcert(){ const st=laStubs().sort((a,b)=>b.ts-a.ts), fg=followed(), by={};
  st.forEach(x=>{ (by[x.group]=by[x.group]||[]).push(x); });
  const gs=Object.keys(by), all=[...new Set([...gs,...fg])].filter(g=>groupOf(g)), top=ui.laSel&&all.includes(ui.laSel)?ui.laSel:all[0]||(GROUPS.find(g=>!g.npc)||GROUPS[0]||{}).id; if(!top||!groupOf(top)) return "";
  const L=by[top]||[], last=L[0];
  const crate=(all.length>1?all:[]).slice(0,24).map(g=>{ const n=(by[g]||[]).length;
    return `<button class="la-it ${g===top?"on":""}" data-a="laPick" data-v="${g}">${laRec(laLab(g),"sm")}<h4 style="--c:${laCol(g)}"><i></i>${esc(groupOf(g).name)}</h4><p>${n?`${n} NIGHT${n>1?"S":""}`:"NOT YET"}</p></button>`; });
  try{ rwVinyls().forEach(v=>crate.unshift(`<div class="la-it">${laRec("radial-gradient(circle,#fff3c8,#d9a648 60%,#7a5412)","sm gold")}<h4 style="--c:#e2bd73"><i></i>XMAS ${XM_Y}</h4><p>LIMITED GOLD</p></div>`)); }catch(e){}
  return laConcertBlock({head:"Live Archive · "+new Date().getFullYear(),sub:"我的演唱會",
    hero:laHero(top,last?`最近一場・${new Date(last.ts).getMonth()+1} 月 ${new Date(last.ts).getDate()} 日`:"還沒去過演唱會",last?esc(last.title||""):"進場待滿 20 秒就會留下紀錄"),
    stats:[[L.length,"Nights"],[fmt(L.reduce((s,x)=>s+(x.swings||0),0)),"Cheers"],[L.length?fmt(Math.max(...L.map(x=>x.score||0))):"—","Best"]],crate,re:ccReHtml(top,true)}); }
/* 藝人：我辦過的演唱會 */
function laArtConcert(gid){ if(!groupOf(gid)) return ""; const n=Date.now(), done=getConcerts().filter(c=>c.gid===gid&&(c.ended||c.endTs<=n)).sort((a,b)=>b.startTs-a.startTs), last=done[0];
  const tours=(typeof toursShown==="function"?toursShown():[]).filter(t=>t.gid===gid&&t.status==="approved"&&!t.demo);
  const crate=done.slice(1,7).map(c=>`<div class="la-it">${laRec(laLab(gid),"sm")}<h4 style="--c:${laCol(gid)}"><i></i>${esc(String(c.title||"LIVE").slice(0,10))}</h4><p>${laDay(c.startTs)}</p></div>`);
  return laConcertBlock({head:"Live Archive",sub:"我辦過的演唱會",hero:laHero(gid,last?`上一場・${esc(last.title||"")}`:"還沒辦過演唱會",last?laDay(last.startTs):""),
    stats:[[done.length,"Nights"],[done.filter(c=>c.tour).length,"Tour Stops"],[tours.length,"Tours"]],crate,re:ccReHtml(gid,false)}); }

/* ---------- 世巡資料夾 ---------- */
function laTour(t,{artist=false}={}){ if(!t) return ""; const g=groupOf(t.gid); if(!g) return ""; const L=tourStops(t), tix=myTix(), stp=myStamps(), sb=laStubs(), ph=laPh(t.gid);
  const went=st=>!artist&&!!stp[st.id], N=L.filter(st=>stopState(st)!=="off").length, nw=L.filter(went).length;
  const LR=trFromKr(L), W=342, xs=LR.map((_,i)=>LR.length<2?W/2:18+i*(W-36)/(LR.length-1));
  const path=xs.slice(1).map((x,i)=>`M${xs[i].toFixed(0)} 20 Q${((xs[i]+x)/2).toFixed(0)} ${i%2?36:4} ${x.toFixed(0)} 20`).join(" ");
  const on=st=>st.kr?true:artist?stopState(st)==="done":went(st);
  const route=`<div class="la-route"><svg viewBox="0 0 ${W} 40" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="${artist?"0":"3 4"}"/></svg>${LR.map((st,i)=>`<div class="c ${on(st)?"":"no"}" style="left:${(xs[i]/W*100).toFixed(1)}%"><i></i>${esc(laEN(st.city)).slice(0,3)}</div>`).join("")}</div>`;
  const fo=(st,i)=>{ const s=stopState(st), c=stopCC(st), ts=c?c.startTs:st.startTs, [f,tc]=LA_F[i%LA_F.length], v2=trV(t), bd=v2&&trFlyOk(t,st,artist), has=!v2&&(t.demo||!!tix[st.id]), me=sb.find(x=>x.stop===st.id), title=laTitle(st.city), ven=laVenue(st.city);
    const tk=`<div class="la-tk"><div class="a"><div class="la-k">World Tour · ${esc(t.title)}</div><b>${esc(title)}</b><p>${esc(g.name)}<br>${laDay(ts)} ${laWk(ts)} ${laHM(ts)}<br>${artist||v2&&!me?esc(ven):v2?esc(me.seat):laSeat(st.id)}</p></div><i class="bc"></i><i class="foil"></i></div>`;
    const pol=ph?`<div class="la-pol" style="--ph:url('${ph}')"><span></span><small>${esc(st.city)}</small></div>`:"";
    const wait=(a,b2,c2)=>`<div class="la-wait">${a}<b>${b2}</b>${c2}</div>`;
    const btn=v2?(bd?`<button class="la-go" data-a="trGo" data-v="${t.id}" data-s="${st.id}">登機</button>`:artist&&!t.demo&&(s==="live"||s==="soon")?`<button class="la-go" data-a="trRec" data-v="${st.cid}">錄這一站</button>`:!artist&&s==="live"&&trHome(st)?`<button class="la-go" data-a="coreGo" data-v="concert">進場</button>`:""):artist?(s==="live"?`<button class="la-go" data-a="${t.demo?"lsDemo":"stOn"}">進場</button>`:s==="soon"&&!st.msg&&!t.demo?`<button class="la-go" data-a="trSay" data-v="${t.id}" data-s="${st.id}">留一句話</button>`:"")
      :(s==="live"?(has?`<button class="la-go" data-a="${t.demo?"lsDemoPlay":"concertOn"}" ${t.demo?`data-v="demo"`:""}>進場</button>`:`<button class="la-go" data-a="tourBuy" data-v="${t.id}" data-s="${st.id}">購票 ${fmt(TOUR_TIX)}</button>`)
        :s==="soon"&&!has?`<button class="la-go" data-a="tourBuy" data-v="${t.id}" data-s="${st.id}">購票 ${fmt(TOUR_TIX)}</button>`:"");
    let top="", tag="", ft="", off=false, stamp="";
    if(s==="off"){ off=true; tag="Cancelled"; ft=`<span>取消</span>`; }
    else if(artist){ if(s==="done"){ top=tk+pol; tag="Completed"; stamp=`<div class="la-stamp">${esc(laEN(st.city)).slice(0,9)}<br>${laMon(ts)}<br>DONE</div>`; ft=`<span>+${fmt(TOUR_STOP_PTS)}</span><span>${laDay(ts)}</span>`; }
      else { top=wait(s==="live"?"On stage now":"Next stop",esc(ven),`— ${laDay(ts)} —`); tag=s==="live"?"● Live":"Upcoming"; ft=st.msg?`<span>「${esc(st.msg).slice(0,14)}」</span>`:`<span>${evWhen(ts)}</span>`; } }
    else if(went(st)){ top=tk+pol; tag="Attended"; stamp=`<div class="la-stamp">${esc(laEN(st.city)).slice(0,9)}<br>${laMon(stp[st.id])}<br>ENTRY</div>`; ft=`<span>${me?fmt(me.swings||0)+" CHEERS":"ENTERED"}</span><span>${me&&me.score?fmt(me.score)+" PTS":laDay(stp[st.id])}</span>`; }
    else if(s==="done"){ off=true; tag="Missed"; ft=`<span>沒去</span>`; }
    else if(has){ top=tk+pol; tag=s==="live"?"● Live now":"Ticketed"; ft=`<span>${s==="live"?"現在進場":evWhen(ts)}</span>`; }
    else { top=wait(s==="live"?"On stage now":v2?(bd?"Boarding":"Next stop"):"Tickets open",esc(ven),`— ${laDay(ts)} —`); tag=s==="live"?"● Live now":v2?(bd?"Now Boarding":"Upcoming"):"Now Booking"; const d=Math.ceil((ts-Date.now())/864e5); ft=`<span>${s==="live"?"進行中":d>0?`還剩 ${d} 天`:"今天"}</span>`; }
    return `<div class="la-fo ${off?"off":""}">${top}<div class="la-fd" style="--f:${f};--tc:${tc}"><div class="tag">${tag}</div><h3>${esc(title)}</h3><p>${esc(ven)} · ${esc(st.city)}</p>${stamp}<div class="ft">${ft}${btn}</div></div></div>`; };
  return `<section class="la-b"><div class="la-hd"><div class="la-k">World Tour Archive</div><h2><span>${esc(t.title)}</span>${esc(g.name)} 世巡</h2>
    <p>${artist?`已完成 ${L.filter(st=>stopState(st)==="done").length} / ${N} 站`:`去過 ${nw} 站・共 ${N} 站`}${!artist?`<button class="la-pass" data-a="tourOpen" data-v="${t.id}">巡演護照 ›</button>`:""}</p></div>
    ${route}<div class="la-grid">${L.map(fo).join("")}</div></section>`; }
