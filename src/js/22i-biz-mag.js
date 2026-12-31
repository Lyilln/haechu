/* HAECHU｜代言・雜誌 12/7 改版（照示範影片）
   雜誌：像真的實體雜誌（刊名、刊號、條碼）＋封膜；付積分＝撕開封膜，封面自己翻開；內頁用手指拖著翻
   廣告：地鐵燈箱（燈管閃幾下才亮、玻璃反光跟著手指）；點兩下按讚＝畫出來的愛心＋粒子＋「+10」
   這裡的 bzWorks 會蓋過 22-variety-scout-cafe.js 裡的舊版 */
const BZ_HEART='<path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/>';
const BZ_MON=["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
function bzMhSize(t,w){ const n=[...String(t||"")].reduce((k,c)=>k+(/[　-鿿가-힯]/.test(c)?1.05:.62),0)||1; return Math.max(20,Math.min(w*.24,Math.floor(w*.9/n))); }
function bzGrpName(m){ const g=MEMBERS[m]&&groupOf(MEMBERS[m].group); return g?g.name:""; }
/* 1/1 重做：每本雜誌的刊名各用各的字形（都是免費字體排的，不是原本的商標圖），封面三種排法，內頁一頁一頁翻
   ・BZ_MH：[顯示的字, 字體, 那行字的寬度（em）, 大寫高度, 封面排法]
   ・em＝雜誌寬度 ÷ 25，所以大本、小封面都是同一套排版 */
const BZ_MH={"DAZED KOREA":["DAZED","archivo",3.778,.688,"b"],"W KOREA":["W","jost",1.02,.7,"b"],"ELLE KOREA":["ELLE","bodoni",2.507,.75,"a"],"VOGUE KOREA":["VOGUE","bodoni",3.679,.75,"a"],"HARPER'S BAZAAR KOREA":["BAZAAR","bodoni",4.403,.75,"a"],"COSMOPOLITAN KOREA":["COSMOPOLITAN","gothic",4.205,.735,"c"],"MARIE CLAIRE KOREA":["marie claire","jost",5.188,.7,"c"],"SINGLES":["Singles","jost",3.186,.7,"c"]};
function bzMh(name){ const k=String(name||"").trim().toUpperCase().replace(/’/g,"'"); if(BZ_MH[k]) return BZ_MH[k]; const t=String(name||"").trim(), cj=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(t); return [t,cj?"sys":"bodoni",[...t].reduce((n,c)=>n+(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(c)?1:/[a-z\s.]/.test(c)?.5:.74),0)||1,cj?.86:.75,["a","b","c"][strHash(t)%3]]; }
function bzLogo(name,cls=""){ const [t,f,w,cap]=bzMh(name), W=t==="W"?34:92, fs=Math.min(W/w,46), h=fs*cap, hs=/[gpqyj]/.test(t)?fs*.24:0; return `<svg class="mg-mh f-${f} ${cls}" viewBox="0 0 100 ${(h+hs+1).toFixed(1)}" aria-label="${esc(name)}"><text x="${t==="W"?4:50}" y="${(h+.4).toFixed(1)}" text-anchor="${t==="W"?"start":"middle"}" font-size="${fs.toFixed(2)}"${fs<46&&t!=="W"?` textLength="${W}" lengthAdjust="spacingAndGlyphs"`:""}>${esc(t)}</text></svg>`; }
const bzFirst=(b,n)=>{ for(const m of bzSubs(b)) for(const a of ((b.ans[m]||{}).qa||[])){ const x=String(a||"").split(/[。！？!?\n]/)[0].trim(); if(x.length>=5) return x.length>n?x.slice(0,n)+"…":x; } return ""; };
const bzIss=b=>{ const m=String(b.issue||"").split("."), d=new Date(b.ts||Date.now()), y=+m[0]||d.getFullYear(), k=(+m[1]||d.getMonth()+1)-1; return [BZ_MON[k]||BZ_MON[0],y]; };
const bzCb=b=>{ const m=bzSubs(b)[0]||(b.mids||[])[0], g=MEMBERS[m]&&MEMBERS[m].group; return g?cbAt(g,b.ts||0):null; };
/* 封面（清單的小封面也用這個，sm＝小） */
function bzCover(b,{sm=false}={}){ const sub=bzSubs(b), m=sub[0], [mo,y]=bzIss(b), g=bzGrpName(m), solo=sub.length===1, big=solo?vsName(m):(g||sub.map(vsName).join(" ")), lat=/^[\x20-\x7e]+$/.test(big), cb=bzCb(b), tp=bzMh(b.name)[4], q=bzFirst(b,tp==="a"?16:20), n=[...big].reduce((k,c)=>k+(/[\x20-\x7e]/.test(c)?.68:1),0)||1, fs=Math.min(tp==="b"?5.4:4.2,(tp==="c"?13:22)/n);
  const nm=`<b class="mg-nm${lat?"":" cj"}" style="font-size:${fs.toFixed(2)}em">${esc(big)}</b>`, who=solo?(g&&g!==big?g:""):sub.map(vsName).join("  "), co=b.concept?`<span class="mg-cc">${esc(b.concept)}</span>`:"", sg=cb?`<span class="mg-sg">《${esc(cb.s.title)}》回歸畫報</span>`:"", qt=q?`<span class="mg-qt">「${esc(q)}」</span>`:"", w=who?`<span class="mg-wh">${esc(who)}</span>`:"";
  return `<div class="mg-cov mgt-${tp} ${sm?"sm":""}">${m?bzPhoto(b,m):""}<i class="mg-sc"></i><div class="mg-hd">${bzLogo(b.name)}<div class="mg-is"><span>KOREA</span><span>${mo} ${y}</span></div></div>
    <div class="mg-ln">${tp==="c"?`${co}${qt}${w}${nm}${sg}`:tp==="b"?`${w}${nm}${co}${sg}`:`${qt}${nm}${w}${co}${sg}`}</div>
    <div class="mg-bar"><i></i><s>${String(strHash(b.id)%1e8).padStart(8,"8")}  ${String(BZ_MON.indexOf(mo)+1).padStart(2,"0")}</s></div></div>`; }
/* 內頁：問答照行數分頁，太長的回答會接到下一頁，不會被切掉 */
const BZ_CPL=20, BZ_ROW=12.4;   /* 一頁幾行：有名字的第一頁 12.4，後面的頁多 1.8 */
function bzFlow(L){ const P=[Object.assign([],{r:0})], nl=t=>String(t).split("\n").reduce((n,x)=>n+Math.max(1,Math.ceil([...x].length/BZ_CPL)),0), cur=()=>P[P.length-1], cap=()=>BZ_ROW+(P.length>1?1.8:0), add=()=>P.push(Object.assign([],{r:0}));
  L.forEach(x=>{ const qr=nl(x.q)*.86+.3; if(cur().r&&cur().r+qr+2>cap()) add(); cur().push({q:x.q}); cur().r+=qr; let a=String(x.a).trim(); while(a){ const left=Math.floor(cap()-cur().r), need=nl(a); if(need<=left){ cur().push({a}); cur().r+=need+.65; a=""; } else { const C=[...a]; let k=Math.max(BZ_CPL,left*BZ_CPL-4); const cut=C.slice(0,k).join(""), e=Math.max(cut.lastIndexOf("。"),cut.lastIndexOf("，"),cut.lastIndexOf("\n")); if(e>k*.5) k=[...cut.slice(0,e+1)].length; cur().push({a:C.slice(0,k).join("")}); cur().r+=left; a=C.slice(k).join("").trim(); add(); } } });
  return P.filter(p=>p.length); }
function bzMagSides(b,full){ const sub=bzSubs(b), qa=m=>{ const a=b.ans[m]||{}; return (b.qs||[]).map((q,i)=>a.qa&&a.qa[i]?{q,a:a.qa[i]}:null).filter(Boolean); }, [mo,y]=bzIss(b), cb=bzCb(b), nm=bzMh(b.name)[0]; let pg=48+strHash(b.id)%60;
  const ft=()=>`<footer><span>${pg+=1}</span><span>${esc(nm)}</span></footer>`, body=p=>p.map((x,i)=>x.q?`<h6>${esc(x.q)}</h6>`:`<p>${esc(x.a).replace(/\n/g,"<br>")}</p>`).join("");
  const I=sub.map(m=>({m,F:bzFlow(qa(m)),q:(qa(m).slice(-1)[0]||{}).a||""})), S=[bzCover(b)]; let at=pg+1; const no=I.map(x=>{ const k=at+1; at+=1+x.F.length+(sub.length>1?0:1); return k; });
  S.push(`<div class="mg-toc"><h4>CONTENTS</h4><div class="mg-tp">${bzPhoto(b,sub[0])}</div><ul>${I.map((x,k)=>`<li><b>${no[k]}</b><span>${esc(vsName(x.m))}<small>${k?"INTERVIEW":esc(b.concept||"COVER STORY")}</small></span></li>`).join("")}</ul>${ft()}</div>`);
  const open=(x,k)=>`<div class="mg-op">${bzPhoto(b,x.m)}<i class="mg-sc"></i><div><small>${k?"INTERVIEW":"COVER STORY"}</small><h4>${esc(k?vsName(x.m):b.concept||vsName(x.m))}</h4><p>${esc([bzGrpName(x.m)!==vsName(x.m)&&bzGrpName(x.m),vsName(x.m)].filter(Boolean).join("  "))}</p></div></div>`;
  const iv=(x,p,i)=>`<div class="mg-iv">${i?"":`<header><b>${esc(vsName(x.m))}</b>${cb?`<span>《${esc(cb.s.title)}》</span>`:""}</header>`}<div class="${i?"":"dc"}">${body(p)}</div>${p.r<8.4?`<div class="mg-fp">${bzPhoto(b,x.m)}</div>`:""}${ft()}</div>`;
  if(!full){ const x=I[0]; S.push(open(x,0)); pg++; const p=x.F[0]||[]; S.push(`<div class="mg-iv lk"><header><b>${esc(vsName(x.m))}</b></header><div class="dc">${body(p)}</div><section class="mg-lk"><b>後面還有 ${Math.max(1,at-pg)} 頁</b><button data-a="bzTear" data-id="${b.id}">${fmt(b.price)} 積分看全本</button></section></div>`); return S; }
  I.forEach((x,k)=>{ S.push(open(x,k)); pg++; x.F.forEach((p,i)=>S.push(iv(x,p,i))); if(sub.length===1&&x.q){ const t=String(x.q).split(/[。！？\n]/)[0].trim(); S.push(`<div class="mg-pq">${bzPhoto(b,x.m)}<p>${esc([...t].length>42?[...t].slice(0,42).join("")+"…":t)}</p></div>`); pg++; } });
  /* 封底：同一次回歸有拍廣告的話，就是那支廣告（真的雜誌封底也是廣告） */
  const ad=bzAll().find(x=>x.type==="ad"&&x.id!==b.id&&bzSubs(x).some(m=>sub.includes(m)||(MEMBERS[m]||{}).group===(MEMBERS[sub[0]]||{}).group)&&cb&&x.ts>=cb.rel-864e5&&x.ts<=cb.end), am=ad&&bzSubs(ad)[0];
  S.push(ad?`<div class="mg-ad">${bzPhoto(ad,am)}<b>${esc(ad.name)}</b></div>`:`<div class="mg-bk">${bzLogo(b.name)}<small>${mo} ${y}</small></div>`); return S; }
function bzMagHtml(b,own){ const me=myId(), bought=own||!!(b.buys||{})[me]||!!(b.buys||{})[myEmail()], peek=ui.bzPeek===b.id, tear=ui.bzTear===b.id;
  const sealed=(!bought&&!peek)||tear, S=bzMagSides(b,bought), N=S.length;
  const leaves=S.map((h,k)=>`<div class="bzc-pg" data-i="${k}"><div class="f">${h}</div><div class="b"></div><i class="sh"></i></div>`).reverse().join("");
  setTimeout(()=>bzMagMount(b.id,{tear,sealed}),0);
  return `<section class="mg"><div class="bzc-st" id="bzcSt" data-id="${b.id}"><i class="bzc-fl"></i>
      <div class="bzc-mag" id="bzcMag">${leaves}
        ${sealed?`<div class="bzc-wrap"><i class="w a"></i><i class="w c"></i><svg viewBox="0 0 300 378" preserveAspectRatio="none"><g stroke="#fff" stroke-width=".7" fill="none"><path d="M10 40l40 18 30-6"/><path d="M220 20l30 30 40 4"/><path d="M8 300l50-10 22 20"/><path d="M200 340l40-20 50 10"/><path d="M290 160l-30 20-6 40"/></g></svg></div>`:""}</div></div>
    <div class="mg-in">${sealed&&!tear?`<h2>${esc(b.name)}</h2><p>${esc(bzSubs(b).map(vsName).join("・"))}　全本 ${bzMagSides(b,true).length} 頁</p><div class="mg-bt"><button data-a="bzPeek" data-id="${b.id}">試閱</button><button class="m" data-a="bzTear" data-id="${b.id}">${fmt(b.price)} 積分撕開封膜</button></div>`
        :`<p class="mg-pn"><b id="bzcPn">1</b> / ${N}</p><p>往左滑翻頁</p>`}</div></section>`; }
/* 雜誌：立體轉動（彈簧）、撕封膜、翻頁 */
function bzMagMount(id,{tear,sealed}){ const st=document.getElementById("bzcSt"), mag=document.getElementById("bzcMag"); if(!st||!mag||st.dataset.on) return; st.dataset.on="1";
  const P=[...mag.querySelectorAll(".bzc-pg")].sort((a,b)=>a.dataset.i-b.dataset.i), ang=P.map(()=>0), pos=(ui.bzPg=ui.bzPg||{});
  let cur=sealed&&!tear?0:Math.min(P.length-1,pos[id]||0), tx=0,ty=0,rx=0,ry=0,vx=0,vy=0, open=cur>0;
  const setA=(i,a)=>{ ang[i]=a; P[i].style.transform=`translateZ(${(a<-90?i+1:P.length-i)*.6}px) rotateY(${a}deg)`; P[i].querySelector(".sh").style.opacity=(Math.sin(Math.min(180,-a)*Math.PI/180)*.9).toFixed(3); };
  const dots=()=>{ const e=document.getElementById("bzcPn"); if(e) e.textContent=Math.min(P.length,cur+1); };
  P.forEach((p,i)=>setA(i,i<cur?-180:0)); dots();
  const turn=(i,to,ms=650)=>{ const from=ang[i], t0=performance.now(); const f=t=>{ let k=Math.min(1,(t-t0)/ms); k=1-Math.pow(1-k,3)+Math.sin(k*Math.PI)*.04; setA(i,from+(to-from)*k); if(k<1) requestAnimationFrame(f); else setA(i,to); }; requestAnimationFrame(f);
    cur=to===-180?i+1:i; pos[id]=cur; open=cur>0; dots(); };
  st.addEventListener("pointermove",e=>{ if(open) return; const r=st.getBoundingClientRect(); tx=((e.clientY-r.top)/r.height-.45)*-22; ty=((e.clientX-r.left)/r.width-.5)*30; });
  st.addEventListener("pointerleave",()=>{ tx=ty=0; });
  const W=()=>mag.offsetWidth, loop=()=>{ if(!mag.isConnected) return; vx=(vx+(tx-rx)*.06)*.82; vy=(vy+(ty-ry)*.06)*.82; rx+=vx; ry+=vy; const fl=open?0:Math.sin(Date.now()/900)*4;
    mag.style.transform=`translateY(${fl}px) rotateX(${open?0:rx}deg) rotateY(${open?0:ry}deg)`; mag.style.setProperty("--sx",(50-ry*2.2)+"%"); requestAnimationFrame(loop); }; loop();
  /* 撕封膜：沿鋸齒線裂成兩片，各自帶著速度、重力、旋轉掉下去 */
  if(tear){ ui.bzTear=null; const wr=mag.querySelector(".bzc-wrap"), stk=mag.querySelector(".bzc-stk"), pts=Array.from({length:12},(_,i)=>`${100-i*8.3}% ${18+i*5.6+(i%2?3:-3)}%`).join(",");
    const a=wr&&wr.querySelector(".a"), c=wr&&wr.querySelector(".c"); if(a&&c){ const ca=`polygon(0 0,100% 0,100% 18%,${pts},0 86%)`, cc=`polygon(100% 18%,${pts},0 86%,0 100%,100% 100%)`; a.style.clipPath=a.style.webkitClipPath=ca; c.style.clipPath=c.style.webkitClipPath=cc; }
    setTimeout(()=>{ if(stk) stk.style.opacity=0; const svg=wr&&wr.querySelector("svg"); if(svg) svg.style.opacity=0;
      [[a,-3,-9,-.9],[c,4,-5,.7]].forEach(([el,X,Y,R])=>{ if(!el) return; let x=0,y=0,r=0,o=1; const f=()=>{ Y+=.55; x+=X; y+=Y; r+=R*3; o-=.022; el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`; el.style.opacity=Math.max(0,o); if(o>0) requestAnimationFrame(f); else wr.remove(); }; requestAnimationFrame(f); });
      try{ navigator.vibrate&&navigator.vibrate(18); }catch(e){} setTimeout(()=>turn(0,-180,900),650); },380); }
  /* 翻頁：繞著書背轉，可以拖；放手後依角度和速度決定翻過去或彈回來 */
  let drag=null;
  st.addEventListener("pointerdown",e=>{ st._mv=0; if(mag.querySelector(".bzc-wrap")) return; if(e.target.closest("button")) return; drag={x:e.clientX,y:e.clientY,i:null,t:performance.now()}; });
  st.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x; if(drag.i==null){ if(Math.abs(e.clientY-drag.y)>Math.abs(dx)+4){ drag=null; return; } st._mv=1; if(dx<-6&&cur<P.length-1) drag.i=cur; else if(dx>6&&cur>0) drag.i=cur-1; else return; drag.a0=ang[drag.i]; }
    if(drag.i>=P.length-1) return; setA(drag.i,Math.max(-180,Math.min(0,drag.a0+dx*.62))); drag.v=dx/Math.max(1,performance.now()-drag.t); });
  const up=()=>{ if(!drag||drag.i==null||drag.i>=P.length){ drag=null; return; } const i=drag.i, a=ang[i], v=drag.v||0; turn(i,(a<-90||v<-.5)&&!(v>.5)?-180:0,450); drag=null; };
  st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up);
  /* 沒拖、只點一下：點右半邊往後翻，左半邊往回翻 */
  st.addEventListener("click",e=>{ if(mag.querySelector(".bzc-wrap")||e.target.closest("button")) return; if(st._mv) return; const r=st.getBoundingClientRect();
    if(e.clientX>r.left+r.width*.5){ if(cur<P.length-1) turn(cur,-180); } else if(cur>0) turn(cur-1,0); }); }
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
  if(b.type==="ad") return bzAdHtml(b,artist)+cbTagM(artist?[(session()||{}).member]:sub,b.ts,artist);
  if(!bzOut(b)&&!own) return "";
  return bzMagHtml(b,own)+cbTagM(artist?[(session()||{}).member]:sub,b.ts,artist); }
/* 撕封膜：先問要不要花積分，買好才播撕開的動畫 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="bzTear"],[data-a="bzPeek"]'); if(!t) return; e.stopImmediatePropagation(); const b=bzGet(t.dataset.id), me=myId(); if(!b||!me) return;
  if(t.dataset.a==="bzPeek"){ ui.bzPeek=b.id; (ui.bzPg=ui.bzPg||{})[b.id]=1; render(); return; }
  if((b.buys||{})[me]) return; if(points()<b.price){ toast("積分不夠，先補充積分吧"); return; }
  ask(`用 ${fmt(b.price)} 積分撕開《${b.name}》的封膜？`,()=>{ const b2=bzGet(b.id); if(!b2||(b2.buys||{})[me]) return; S.set(K.points,points()-b2.price); (b2.buys=b2.buys||{})[me]=Date.now(); const sub=bzSubs(b2), share=Math.floor(b2.price/Math.max(1,sub.length));
    sub.forEach(m=>recordSale("mag",{mid:m,pts:share,label:`雜誌・${b2.name}`})); bzPut(b2); ui.bzPeek=null; ui.bzTear=b2.id; (ui.bzPg=ui.bzPg||{})[b2.id]=0; render(); setTimeout(()=>toast("已解鎖，可以一直看"),900); },{ok:"撕開",danger:false}); },true);
