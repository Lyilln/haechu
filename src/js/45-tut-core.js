/* HAECHU｜新手教學：共用的只有「畫面怎麼顯示」
   1/1 她：以前亂七八糟、不要有管理端教學、不准共用 → 整套重寫
   ・粉絲的內容在 45a-tut-fan.js，藝人的在 45b-tut-artist.js，兩邊完全分開；管理端沒有教學
   ・看到哪裡跟著「帳號＋身分」走（daisuki_tut@帳號 → fan／artist 各一份），不再是全站一包
   ・不塞示範團、示範動態：以前會寫進大家共用的資料
   ・流程：歡迎 → 三件事 → 結束。想知道某個功能怎麼玩，ME →「新手教學」自己挑 */
const TUT_K="daisuki_tut", TUT={};
const tutSide=()=>{ const s=session(), r=route().role; return s&&s.email&&(r==="fan"||r==="artist")&&s.role===r&&TUT[r]?r:""; };
const tutGet=(side,k)=>!!(((S.get(TUT_K,{})||{})[side]||{})[k]);
const tutSet=(side,k)=>{ if(!side||tutGet(side,k)) return; const o={...(S.get(TUT_K,{})||{})}; o[side]={...(o[side]||{}),[k]:Date.now()}; S.set(TUT_K,o); };
/* 第一次換成新的存法：以前看過教學的帳號，現在有的身分都算看過（之後才出道的，第一次進藝人端會看到藝人的） */
function tutReady(){ try{ const s=session(); if(!s||!s.email||(HB_ON&&!HB.pulled)) return false; const cur=S.get(TUT_K,{})||{}; if(cur.mig) return true;
  const e=s.email, T=S.get(K.tours,{})||{}, d=S.get(K.onboard,{})||{}, seen=!!d[e]||Object.keys(d).some(k=>k.startsWith(e+"|")), n=Date.now(), o={...cur,mig:n}, a=ACCOUNTS[e]||{};
  if(seen){ o.fan={w:n,...(cur.fan||{})}; if(T[e+"|nq:on"]&&!T[e+"|nq:end"]) o.fan.on=n; if(T[e+"|nq:rp"]) o.fan.rp=n; if(T[e+"|nq:card"]) o.fan.card=n; if(a.member||s.uni||s.role==="artist") o.artist={w:n,...(cur.artist||{})}; }
  S.set(TUT_K,o); return true; }catch(e){ return false; } }
/* 教學正在佔畫面、或歡迎頁還沒看：生日之類的慶祝先不要跳 */
const tutBusy=()=>{ const d=tutSide(); return !!document.getElementById("coach")||!!d&&!(tutReady()&&tutGet(d,"w")); };
function tutCheck(){ const d=tutSide(); if(!d||layer.innerHTML||document.getElementById("coach")||!document.querySelector(".nav")||!tutReady()||tutGet(d,"w")) return; tutWelcome(d); }

/* ---------- 畫面 ---------- */
const TUT_IC={heart:`<path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>`,play:`<circle cx="12" cy="12" r="9"/><path d="M10.200 8.600l5.300 3.400-5.300 3.400z"/>`,card:`<rect x="6" y="3.500" width="12" height="17" rx="2.500"/><path d="M12 8.200l1.200 2.500 2.700.4-2 1.900.5 2.700-2.400-1.300-2.400 1.300.5-2.700-2-1.900 2.700-.4z"/>`,pen:`<path d="M4 20l1-4L16.500 4.500a2 2 0 0 1 3 3L8 19z"/>`,chat:`<path d="M12 4.500c-4.700 0-8.500 3-8.500 6.900 0 2.200 1.200 4.100 3.100 5.300l-.5 3.100 3.500-1.800c.8.200 1.600.3 2.400.3 4.700 0 8.500-3 8.500-6.900s-3.800-6.900-8.500-6.900z"/>`,work:`<rect x="3.500" y="7.500" width="17" height="12" rx="2.500"/><path d="M9 7.500v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1M3.500 12.500h17"/>`,live:`<rect x="3" y="6.500" width="12.500" height="11" rx="2.500"/><path d="M15.500 11l5-2.800v7.600l-5-2.800z"/>`,vote:`<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H5v1.500a3 3 0 0 0 3 3M16 5.500h3v1.500a3 3 0 0 1-3 3M12 13v4M8.500 20h7M9.500 20a2.500 2.500 0 0 1 5 0"/>`,sign:`<path d="M4 17c3-7 5.500-10.500 7-9.500s-2 7-.500 7.500 3-3 4-2.500-.500 2.500 1 2.500 2.500-1 4-2M4 20.500h16"/>`,stage:`<path d="M12 3v7M8.500 21l2-8h3l2 8M5 6l2 2M19 6l-2 2M9 10h6v3H9z"/>`,photo:`<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.600"/><path d="M16.800 7.200h.01"/>`,bag:`<path d="M5.500 8.500h13l1 11.500h-15zM9 8.500V7a3 3 0 0 1 6 0v1.500"/>`};
const tutIc=k=>`<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${TUT_IC[k]}</svg></i>`;
const tutSheet=body=>`<div class="wel"><section class="wlc">${body}</section></div>`;
function tutMount(html){ let c=document.getElementById("coach"); if(!c){ c=document.createElement("div"); c.id="coach"; c.className="coach"; document.body.appendChild(c); } c.innerHTML=html; document.documentElement.classList.add("coach-lock"); try{ hcScSync(); }catch(e){} }
function tutClose(){ ui.tut=null; const c=document.getElementById("coach"); if(c) c.remove(); document.documentElement.classList.remove("coach-lock"); try{ hcScSync(); }catch(e){} tutTaskPaint(); }
function tutWelcome(side){ const C=TUT[side]; ui.tut={side,at:location.hash}; tutMount(tutSheet(`<h2>${esc(C.name()||"")}，歡迎</h2><p>${C.hi}</p><ol>${C.tasks.map(t=>`<li>${tutIc(t.ic)}<span><b>${t.n}</b><small>${t.w}</small></span></li>`).join("")}</ol><button class="btn btn-main btn-block" data-tut="start">開始</button><button class="au-lk" data-tut="self">我自己逛</button>`)); }
/* ME →「新手教學」：想看哪個點哪個 */
function tutMenu(){ const side=tutSide(); if(!side) return; ui.tut={side,at:location.hash}; tutMount(tutSheet(`<h2>想看哪個？</h2><div class="tut-g">${TUT[side].topics.map((t,i)=>`<button data-tut="topic" data-v="${i}">${tutIc(t.ic)}<b>${t.n}</b></button>`).join("")}</div><button class="au-lk" data-tut="close">關閉</button>`)); }
/* 一個功能幾步：亮框滑過去、可以上一步。那一頁目前沒有的東西就跳過，全部都沒有就只用文字說明 */
function tutTopic(i){ const side=(ui.tut||{}).side||tutSide(), t=TUT[side]&&TUT[side].topics[i]; if(!t) return; document.getElementById("coach")?.remove(); ui.tut=null; if(t.go) t.go(); if(location.hash!==t.h) navTo(t.h); else render(); window.scrollTo(0,0);
  const my=ui.tut={side,wait:1,n:t.n}, t0=Date.now(), see=sel=>{ const e=document.querySelector(sel); return e&&e.getBoundingClientRect().height>0; };
  const run=()=>{ if(ui.tut!==my) return; const L=t.steps.filter(x=>see(x[0])); if(L.length<t.steps.length&&Date.now()-t0<1600){ setTimeout(run,200); return; }
    my.wait=0; my.at=location.hash; if(!L.length){ tutMount(tutSheet(`<h2>${t.n}</h2><p>${t.d}</p><button class="btn btn-main btn-block" data-tut="close">知道了</button>`)); return; } my.L=L; my.i=0; tutTip(); }; setTimeout(run,500); }
function tutTip(){ const c=ui.tut; if(!c||!c.L) return; const [sel,title,text]=c.L[c.i], el=document.querySelector(sel); if(!el||!el.getBoundingClientRect().height){ tutClose(); return; }
  { const q=el.getBoundingClientRect(); if((q.top<70||q.bottom>innerHeight-110)&&c.sc!==c.i){ c.sc=c.i; el.scrollIntoView({block:"center"}); setTimeout(()=>{ if(ui.tut===c) tutTip(); },260); return; } }
  const z=ZM(), q=el.getBoundingClientRect(), r={l:q.left/z,t:q.top/z,w:q.width/z,h:q.height/z,b:q.bottom/z}, vw=innerWidth/z, vh=innerHeight/z, pad=6, below=r.t<vh/2&&r.b+216<vh, tall=r.h>vh*.5||(!below&&r.t<220), W=Math.min(320,vw-32), left=Math.max(16,Math.min(vw-W-16,r.l+r.w/2-W/2)), rd=Math.min(28,(parseFloat(getComputedStyle(el).borderTopLeftRadius)||12)+pad), last=c.i===c.L.length-1;
  let box=document.getElementById("coach"), hole=box&&box.querySelector(".coach-hole"); if(!hole){ tutMount(`<div class="coach-hole"></div><div class="coach-tipw"></div>`); box=document.getElementById("coach"); hole=box.querySelector(".coach-hole"); hole.style.transition="none"; requestAnimationFrame(()=>requestAnimationFrame(()=>{ hole.style.transition=""; })); }
  Object.assign(hole.style,{left:Math.max(0,r.l-pad)+"px",top:(tall?Math.max(r.t,8):r.t-pad)+"px",width:Math.min(vw,r.w+pad*2)+"px",height:(tall?Math.max(60,Math.min(r.b,vh-8)-Math.max(r.t,8)):r.h+pad*2)+"px",borderRadius:rd+"px"});
  box.querySelector(".coach-tipw").innerHTML=`<div class="coach-tip ${below?"below":"above"}" style="left:${left}px;width:${W}px;${tall?"bottom:24px":below?`top:${r.b+18}px`:`bottom:${vh-r.t+18}px`}"><span class="coach-arrow" style="${tall?"display:none;":""}left:${Math.max(22,Math.min(W-22,r.l+r.w/2-left))}px"></span>
      <div class="coach-th"><small>${c.n}</small><span class="coach-pg">${c.L.map((_,k)=>`<i class="${k<=c.i?"on":""}"></i>`).join("")}</span><button class="coach-x" data-tut="close" aria-label="結束教學">${XSVG}</button></div><b>${title}</b><p>${text}</p>
      <div class="coach-btns">${c.i?`<button class="coach-bk" data-tut="prev">上一步</button>`:"<span></span>"}<button class="coach-nx" data-tut="${last?"close":"next"}">${last?"知道了":"下一步"}</button></div></div>`; }

/* ---------- 三件事 ---------- */
function tutTaskPaint(){ let el=document.getElementById("nq"); try{ const d=tutSide(), C=TUT[d]; if(!C||!tutReady()||!tutGet(d,"on")||tutGet(d,"end")||document.getElementById("coach")||!document.querySelector(".nav")){ if(el) el.remove(); return; }
  const st=C.tasks.map(t=>!!t.ok()), all=st.every(Boolean), cur=st.indexOf(false), open=ui.tutOpen!==false;
  if(!el){ el=document.createElement("div"); el.id="nq"; el.className="nq"; document.body.appendChild(el); }
  const h=`<div class="nq-c ${open?"on":""}"><button class="nq-h" data-tut="fold" aria-expanded="${open}"><b>${all?"三件事都做完了":open?"先做三件事":`下一件：${C.tasks[cur].n}`}</b><span class="nq-bar">${st.map(x=>`<i class="${x?"on":""}"></i>`).join("")}</span><svg viewBox="0 0 24 24" class="nq-ar"><path d="M6 9.500l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    ${open?`<div class="nq-b">${all?`<p class="nq-fin">想知道其他功能怎麼玩，到 ME 點「新手教學」。</p><button class="nq-x" data-tut="end">好</button>`:C.tasks.map((t,i)=>{ const lock=t.need&&!st.slice(0,i).every(Boolean); return `<div class="nq-r ${st[i]?"ok":""} ${i===cur?"cur":""}">${st[i]?`<i class="nq-ck"></i>`:tutIc(t.ic)}<span><b>${t.n}</b><small>${st[i]?"完成":lock?t.need:t.s}</small></span>${st[i]||lock?"":`<button data-tut="task" data-v="${i}">${t.b||"去做"}</button>`}</div>`; }).join("")}</div>`:""}</div>`;
  if(el._h!==h){ el.innerHTML=h; el._h=h; } }catch(e){ if(el) el.remove(); } }
setInterval(tutTaskPaint,1500);

/* ---------- 點擊、換頁 ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-tut]");
  if(!t){ const c=document.getElementById("coach"), h=c&&c.contains(e.target)&&c.querySelector(".coach-hole"); if(!h) return; const r=h.getBoundingClientRect(); if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){ const b=c.querySelector(".coach-nx"); if(b) b.click(); } return; }
  e.preventDefault(); e.stopPropagation(); const a=t.dataset.tut, c=ui.tut||{}, d=c.side||tutSide();
  if(a==="start"){ tutSet(d,"w"); tutSet(d,"on"); ui.tutOpen=true; tutClose(); }
  else if(a==="self"){ tutSet(d,"w"); tutClose(); }
  else if(a==="close") tutClose();
  else if(a==="menu") tutMenu();
  else if(a==="topic") tutTopic(+t.dataset.v);
  else if(a==="next"&&c.L){ c.i=Math.min(c.L.length-1,c.i+1); tutTip(); }
  else if(a==="prev"&&c.L){ c.i=Math.max(0,c.i-1); c.sc=-1; tutTip(); }
  else if(a==="fold"){ ui.tutOpen=ui.tutOpen===false; tutTaskPaint(); }
  else if(a==="end"){ tutSet(d,"end"); tutTaskPaint(); }
  else if(a==="task"){ const k=TUT[d]&&TUT[d].tasks[+t.dataset.v]; if(k){ k.go(); ui.tutOpen=k.b?true:false; tutTaskPaint(); } } },true);
window.addEventListener("hashchange",()=>{ const c=ui.tut; if(c&&!c.wait&&c.at!==location.hash) tutClose(); setTimeout(tutTaskPaint,60); });
window.addEventListener("resize",()=>{ if(ui.tut&&ui.tut.L) tutTip(); });
["touchmove","wheel"].forEach(k=>window.addEventListener(k,e=>{ if(document.getElementById("coach")&&e.cancelable) e.preventDefault(); },{passive:false,capture:true}));
/* 舊教學塞進共用資料的示範內容（tdm_ 開頭）：清掉，只動那幾筆，1/31 之後不再跑 */
function tdmClean(){ try{ if(Date.now()>+new Date(2027,1,1)||!session()||(HB_ON&&!HB.pulled)) return; const T=x=>/^tdm_/.test(String(x&&x.id||"")); [K.lives,K.reports].forEach(k=>{ const L=S.get(k,[]); if(Array.isArray(L)&&L.some(T)) S.set(k,L.filter(x=>!T(x))); }); if((S.get(K.posts,[])||[]).some(T)) postsDel(T,"教學示範");
  const A=subs(); if(A.tdm_m){ delete A.tdm_m; S.set(K.tieSubs,A); } const F=S.get(K.fanArtists,[])||[]; if(F.includes("tdm_g")) S.set(K.fanArtists,F.filter(x=>x!=="tdm_g")); }catch(e){} }
setTimeout(tdmClean,20e3);
