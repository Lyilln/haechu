/* HAECHU｜代言・雜誌 12/7 改版（照示範影片）
   雜誌：像真的實體雜誌（刊名、刊號、條碼）＋封膜；付積分＝撕開封膜，封面自己翻開；內頁用手指拖著翻
   廣告：地鐵燈箱（燈管閃幾下才亮、玻璃反光跟著手指）；點兩下按讚＝畫出來的愛心＋粒子＋「+10」
   這裡的 bzWorks 會蓋過 22-variety-scout-cafe.js 裡的舊版 */
const BZ_HEART='<path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/>';
const BZ_MON=["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
function bzMhSize(t,w){ const n=[...String(t||"")].reduce((k,c)=>k+(/[　-鿿가-힯]/.test(c)?1.05:.62),0)||1; return Math.max(20,Math.min(w*.24,Math.floor(w*.9/n))); }
function bzGrpName(m){ const g=MEMBERS[m]&&groupOf(MEMBERS[m].group); return g?g.name:""; }
/* 封面（清單的小封面也用這個，sm＝小） */
function bzCover(b,{sm=false}={}){ const sub=bzSubs(b), m=sub[0], d=new Date(b.ts||Date.now()), W=sm?170:300;
  const big=sub.length===1?vsName(m):(bzGrpName(m)||sub.map(vsName).join("・")), pre=sub.length===1&&bzGrpName(m)?`${bzGrpName(m)}’s`:"special issue";
  return `<div class="bzc-cov ${sm?"sm":""}">${m?bzPhoto(b,m):""}<i class="bzc-sc"></i>
    <b class="bzc-mh" style="font-size:${bzMhSize(b.name,W)}px">${esc(b.name)}</b>
    <div class="bzc-is"><span>KOREA</span><span>${BZ_MON[d.getMonth()]} ${d.getFullYear()}</span><span>${esc(b.issue||"No."+(d.getMonth()+1))}</span></div>
    ${!sm&&b.concept?`<div class="bzc-cr"><i>Special</i>${esc(b.concept)}</div>`:""}
    <div class="bzc-cl"><em>${esc(pre)}</em><b style="font-size:${bzMhSize(big,sm?150:230)*.78}px">${esc(big)}</b></div>
    ${sm?"":`<span class="bzc-pr">${fmt(b.price||0)} P</span><div class="bzc-bar"><i></i><s>${String(strHash(b.id)%1e10).padStart(10,"8")}</s></div>`}</div>`; }
/* 雜誌內頁 */
function bzMagSides(b,full){ const sub=bzSubs(b), qa=m=>{ const a=b.ans[m]||{}; return (b.qs||[]).map((q,i)=>a.qa&&a.qa[i]?{q,a:a.qa[i]}:null).filter(Boolean); };
  let pn=12; const P=()=>`<span class="bzc-pn">— ${pn+=1}</span>`;
  const toc=`<div class="bzc-toc"><h4>Contents</h4><div class="ln">${sub.map((m,k)=>`<b>${14+k*2}</b><span>${esc(vsName(m))}<br>${k?"INTERVIEW":esc(b.concept||"INTERVIEW")}</span>`).join("")}</div><div class="ft"><span>${esc(b.name)}</span><span>CONTENTS</span></div></div>`;
  const ph=(m,q)=>`<div class="bzc-ph">${bzPhoto(b,m)}<span class="cap">${esc(b.name)}</span>${q?`<div class="q">${esc(q)}</div>`:""}</div>`;
  const iv=(m,lock)=>{ const L=qa(m), first=L[0];
    return `<div class="bzc-iv"><div class="k">INTERVIEW · 專訪</div><h4>${esc(vsName(m))}${bzGrpName(m)?`<em>of ${esc(bzGrpName(m))}</em>`:""}</h4>
      <div class="qa">${(lock?L.slice(0,1):L).map(x=>`<b>Q. ${esc(x.q)}</b><p>${esc(x.a)}</p>`).join("")}</div>
      ${lock?`<div class="bzc-blur">${(L.slice(1).length?L.slice(1):[{q:"……",a:"……………………………………"}]).map(x=>`<b>Q. ${esc(x.q)}</b><p>${esc(x.a)}</p>`).join("")}</div>
        <div class="bzc-lock"><b>後面還有 ${Math.max(1,sub.length*2+(L.length-1))} 頁</b><button data-a="bzTear" data-id="${b.id}">撕開封膜・${fmt(b.price)} 積分</button></div>`:""}${P()}</div>`; };
  const S=[bzCover(b),toc];
  if(!full){ const m=sub[0]; S.push(ph(m,(qa(m)[0]||{}).a),iv(m,true)); return S; }
  sub.forEach(m=>{ const L=qa(m); S.push(ph(m,(L[L.length-1]||{}).a),iv(m,false)); });
  S.push(`<div class="bzc-end"><b>${esc(b.name)}</b><small>THANK YOU FOR READING</small></div>`); return S; }
function bzMagHtml(b,own){ const me=myId(), bought=own||!!(b.buys||{})[me]||!!(b.buys||{})[myEmail()], peek=ui.bzPeek===b.id, tear=ui.bzTear===b.id, full=bought;
  const sealed=(!bought&&!peek)||tear, S=bzMagSides(b,full||false), N=Math.ceil(S.length/2);
  const leaves=Array.from({length:N},(_,k)=>`<div class="bzc-pg" data-i="${k}"><div class="f">${S[k*2]}</div><div class="b">${S[k*2+1]||`<div class="bzc-end"><b>${esc(b.name)}</b></div>`}</div><i class="sh"></i></div>`).reverse().join("");
  setTimeout(()=>bzMagMount(b.id,{tear,sealed}),0);
  return `<section class="bzx"><div class="bzc-st" id="bzcSt" data-id="${b.id}"><i class="bzc-fl"></i>
      <div class="bzc-mag" id="bzcMag">${leaves}
        ${sealed?`<div class="bzc-wrap"><i class="w a"></i><i class="w c"></i><svg viewBox="0 0 300 378" preserveAspectRatio="none"><g stroke="#fff" stroke-width=".7" fill="none"><path d="M10 40l40 18 30-6"/><path d="M220 20l30 30 40 4"/><path d="M8 300l50-10 22 20"/><path d="M200 340l40-20 50 10"/><path d="M290 160l-30 20-6 40"/></g></svg></div>
          <div class="bzc-stk"><b>${fmt(b.price)}</b><small>積分</small></div>`:""}</div></div>
    <div class="bzc-inf" id="bzcInf"><small>MAGAZINE${b.issue?" · "+esc(b.issue):""}</small><h2>${esc(bzSubs(b).map(vsName).join("・"))} × ${esc(b.name)}</h2>
      ${sealed&&!tear?`<p>試閱 2 頁・全本 ${N*2} 頁・解鎖後可以一直看</p><div class="bzc-cta"><button class="s" data-a="bzPeek" data-id="${b.id}">試閱</button><button class="m" data-a="bzTear" data-id="${b.id}">撕開封膜・${fmt(b.price)} 積分</button></div>`
        :`<div class="bzc-dots" id="bzcDots">${Array.from({length:N+1},(_,k)=>`<i class="${k?"":"on"}"></i>`).join("")}</div><p class="bzc-hint">往左拖，翻開下一頁</p>`}</div></section>`; }
/* 雜誌：立體轉動（彈簧）、撕封膜、翻頁 */
function bzMagMount(id,{tear,sealed}){ const st=document.getElementById("bzcSt"), mag=document.getElementById("bzcMag"); if(!st||!mag||st.dataset.on) return; st.dataset.on="1";
  const P=[...mag.querySelectorAll(".bzc-pg")].sort((a,b)=>a.dataset.i-b.dataset.i), ang=P.map(()=>0), pos=(ui.bzPg=ui.bzPg||{});
  let cur=sealed&&!tear?0:(pos[id]||0), tx=0,ty=0,rx=0,ry=0,vx=0,vy=0, open=cur>0;
  const setA=(i,a)=>{ ang[i]=a; P[i].style.transform=`translateZ(${(a<-90?i+1:P.length-i)*.6}px) rotateY(${a}deg)`; P[i].querySelector(".sh").style.opacity=(Math.sin(Math.min(180,-a)*Math.PI/180)*.9).toFixed(3); };
  const dots=()=>document.querySelectorAll("#bzcDots i").forEach((d,k)=>d.classList.toggle("on",k===cur));
  P.forEach((p,i)=>setA(i,i<cur?-180:0)); dots();
  const turn=(i,to,ms=650)=>{ const from=ang[i], t0=performance.now(); const f=t=>{ let k=Math.min(1,(t-t0)/ms); k=1-Math.pow(1-k,3)+Math.sin(k*Math.PI)*.04; setA(i,from+(to-from)*k); if(k<1) requestAnimationFrame(f); else setA(i,to); }; requestAnimationFrame(f);
    cur=to===-180?i+1:i; pos[id]=cur; open=cur>0; dots(); };
  st.addEventListener("pointermove",e=>{ if(open) return; const r=st.getBoundingClientRect(); tx=((e.clientY-r.top)/r.height-.45)*-22; ty=((e.clientX-r.left)/r.width-.5)*30; });
  st.addEventListener("pointerleave",()=>{ tx=ty=0; });
  const W=()=>mag.offsetWidth, loop=()=>{ if(!mag.isConnected) return; vx=(vx+(tx-rx)*.06)*.82; vy=(vy+(ty-ry)*.06)*.82; rx+=vx; ry+=vy; const fl=open?0:Math.sin(Date.now()/900)*4;
    mag.style.transform=`translateX(${open?W()*.09:0}px) translateY(${fl}px) rotateX(${open?6:rx+6}deg) rotateY(${open?0:ry}deg)`; mag.style.setProperty("--sx",(50-ry*2.2)+"%"); requestAnimationFrame(loop); }; loop();
  /* 撕封膜：沿鋸齒線裂成兩片，各自帶著速度、重力、旋轉掉下去 */
  if(tear){ ui.bzTear=null; const wr=mag.querySelector(".bzc-wrap"), stk=mag.querySelector(".bzc-stk"), pts=Array.from({length:12},(_,i)=>`${100-i*8.3}% ${18+i*5.6+(i%2?3:-3)}%`).join(",");
    const a=wr&&wr.querySelector(".a"), c=wr&&wr.querySelector(".c"); if(a&&c){ const ca=`polygon(0 0,100% 0,100% 18%,${pts},0 86%)`, cc=`polygon(100% 18%,${pts},0 86%,0 100%,100% 100%)`; a.style.clipPath=a.style.webkitClipPath=ca; c.style.clipPath=c.style.webkitClipPath=cc; }
    setTimeout(()=>{ if(stk) stk.style.opacity=0; const svg=wr&&wr.querySelector("svg"); if(svg) svg.style.opacity=0;
      [[a,-3,-9,-.9],[c,4,-5,.7]].forEach(([el,X,Y,R])=>{ if(!el) return; let x=0,y=0,r=0,o=1; const f=()=>{ Y+=.55; x+=X; y+=Y; r+=R*3; o-=.022; el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`; el.style.opacity=Math.max(0,o); if(o>0) requestAnimationFrame(f); else wr.remove(); }; requestAnimationFrame(f); });
      try{ navigator.vibrate&&navigator.vibrate(18); }catch(e){} setTimeout(()=>turn(0,-180,900),650); },380); }
  /* 翻頁：繞著書背轉，可以拖；放手後依角度和速度決定翻過去或彈回來 */
  let drag=null;
  st.addEventListener("pointerdown",e=>{ st._mv=0; if(mag.querySelector(".bzc-wrap")) return; if(e.target.closest("button")) return; drag={x:e.clientX,y:e.clientY,i:null,t:performance.now()}; });
  st.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x; if(drag.i==null){ if(Math.abs(e.clientY-drag.y)>Math.abs(dx)+4){ drag=null; return; } st._mv=1; if(dx<-6&&cur<P.length) drag.i=cur; else if(dx>6&&cur>0) drag.i=cur-1; else return; drag.a0=ang[drag.i]; }
    if(drag.i>=P.length) return; setA(drag.i,Math.max(-180,Math.min(0,drag.a0+dx*.62))); drag.v=dx/Math.max(1,performance.now()-drag.t); });
  const up=()=>{ if(!drag||drag.i==null||drag.i>=P.length){ drag=null; return; } const i=drag.i, a=ang[i], v=drag.v||0; turn(i,(a<-90||v<-.5)&&!(v>.5)?-180:0,450); drag=null; };
  st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up);
  /* 沒拖、只點一下：點右半邊往後翻，左半邊往回翻 */
  st.addEventListener("click",e=>{ if(mag.querySelector(".bzc-wrap")||e.target.closest("button")) return; if(st._mv) return; const r=st.getBoundingClientRect();
    if(e.clientX>r.left+r.width*.5){ if(cur<P.length) turn(cur,-180); } else if(cur>0) turn(cur-1,0); }); }
/* 廣告：地鐵燈箱 */
function bzAdHtml(b,artist){ const me=myId(), sub=bzSubs(b), lit=(ui.bzLit=ui.bzLit||{}), first=!lit[b.id]; lit[b.id]=1;
  setTimeout(bzGlass,0);
  return `<section class="bzx bzx-ad">${sub.map(m=>{ const a=b.ans[m]||{}, L=(b.likes||{})[m]||[], on=L.includes(me);
    return `<div class="bzl-w"><div class="bzl ${first?"lit":""}" ${artist?"":`data-dbl="bzLike" data-id="${b.id}" data-v="${m}"`}><div class="bzl-in"><div class="bzl-ps">${bzPhoto(b,m)}
        <b class="bzl-logo" style="font-size:${bzMhSize(b.name,240)*.62}px">${esc(b.name)}</b>${a.text?`<p class="bzl-sl">${esc(a.text)}</p>`:""}<div class="bzl-pd"><span>${esc(b.concept||"").slice(0,24)}</span><b>with ${esc(vsName(m))}</b></div></div><i class="bzl-gl"></i></div></div><i class="bzl-bl"></i>
      <div class="bzl-lk"><button class="hb ${on?"on":""}" data-a="bzLike" data-id="${b.id}" data-v="${m}" ${artist?"disabled":""}><svg viewBox="0 0 24 24">${BZ_HEART}</svg>${fmt(L.length)}</button><small>${artist?"粉絲點兩下海報按讚":"點兩下海報按讚 +10"}</small></div></div>`; }).join("")}</section>`; }
function bzGlass(){ document.querySelectorAll(".bzl:not([data-g])").forEach(el=>{ el.dataset.g="1"; el.addEventListener("pointermove",e=>{ const r=el.getBoundingClientRect(); el.style.setProperty("--gx",(85-(e.clientX-r.left)/r.width*50)+"%"); }); }); }
/* 點兩下：畫出來的愛心＋粒子＋「+10」（按讚本身照舊由 28-event-ui 的雙擊處理） */
document.addEventListener("dblclick",e=>{ const st=e.target.closest&&e.target.closest('.bzl[data-dbl="bzLike"]'); if(!st) return; const b=bzGet(st.dataset.id), me=myId(); if(!b||!me) return;
  const had=(((b.likes||{})[st.dataset.v])||[]).includes(me), x=e.clientX, y=e.clientY, fx=document.createElement("div"); fx.className="bzl-fx"; document.body.appendChild(fx);
  fx.innerHTML=`<svg class="hrt" viewBox="0 0 24 24" style="left:${x}px;top:${y}px"><defs><linearGradient id="bzHg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="var(--violet)" style="stop-color:var(--violet)"/><stop offset="1" stop-color="#2a1060"/></linearGradient></defs><g fill="url(#bzHg)" stroke="rgba(255,255,255,.7)" stroke-width=".6">${BZ_HEART}</g><ellipse cx="7.6" cy="8" rx="2" ry="1.2" fill="#fff" opacity=".6" transform="rotate(-30 7.6 8)"/></svg>${had?"":`<b class="pl" style="left:${x+36}px;top:${y-40}px">+10</b>`}`;
  for(let k=0;k<20;k++){ const p=document.createElement("i"), s=4+Math.random()*6, a=Math.random()*Math.PI*2, v=4+Math.random()*6; p.className="pt"+(k%3?"":" w"); Object.assign(p.style,{width:s+"px",height:s+"px",left:x+"px",top:y+"px"}); fx.appendChild(p);
    let px=0,py=0,vx=Math.cos(a)*v,vy=Math.sin(a)*v-3,o=1; const f=()=>{ vy+=.28; vx*=.97; px+=vx; py+=vy; o-=.025; p.style.transform=`translate(${px}px,${py}px)`; p.style.opacity=o; if(o>0) requestAnimationFrame(f); else p.remove(); }; requestAnimationFrame(f); }
  setTimeout(()=>fx.remove(),1300); });
/* 作品：代言＝燈箱；雜誌＝封膜雜誌 */
function bzWorks(b,artist){ const sub=bzSubs(b); if(!sub.length) return ""; const own=artist||(isAdminAcct()&&!sbxOn());   /* 試玩時管理員也當一般粉絲，才看得到封膜 */
  if(b.type==="ad") return bzAdHtml(b,artist);
  if(!bzOut(b)&&!own) return "";
  return bzMagHtml(b,own); }
/* 撕封膜：先問要不要花積分，買好才播撕開的動畫 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="bzTear"],[data-a="bzPeek"]'); if(!t) return; e.stopImmediatePropagation(); const b=bzGet(t.dataset.id), me=myId(); if(!b||!me) return;
  if(t.dataset.a==="bzPeek"){ ui.bzPeek=b.id; (ui.bzPg=ui.bzPg||{})[b.id]=1; render(); return; }
  if((b.buys||{})[me]) return; if(points()<b.price){ toast("積分不夠，先補充積分吧"); return; }
  ask(`用 ${fmt(b.price)} 積分撕開《${b.name}》的封膜？`,()=>{ const b2=bzGet(b.id); if(!b2||(b2.buys||{})[me]) return; S.set(K.points,points()-b2.price); (b2.buys=b2.buys||{})[me]=Date.now(); const sub=bzSubs(b2), share=Math.floor(b2.price/Math.max(1,sub.length));
    sub.forEach(m=>recordSale("mag",{mid:m,pts:share,label:`雜誌・${b2.name}`})); bzPut(b2); ui.bzPeek=null; ui.bzTear=b2.id; (ui.bzPg=ui.bzPg||{})[b2.id]=0; render(); setTimeout(()=>toast("已解鎖，可以一直看"),900); },{ok:"撕開",danger:false}); },true);
