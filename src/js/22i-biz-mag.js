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
/* 內頁（1/1 她：你有看過雜誌排版嗎 → 整本重排）
   ・短答案＝大字當主角，一題一頁，三種構圖輪流：大字頁、直排＋半頁照片、滿版照片；長答案才用內文版面，會自己接到下一頁
   ・三個人以上的合輯，短答案一人一頁排在一起，不然太厚
   ・字體跟著那本雜誌：a 明體、b 粗黑、c 乾淨的黑體。一頁＝25em × 33em */
function mgFont(){ if(document.getElementById("mgSerif")) return; const l=document.createElement("link"); l.id="mgSerif"; l.rel="stylesheet"; l.href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@500;900&display=swap"; document.head.appendChild(l); }
const mgW=t=>[...String(t)].reduce((n,c)=>n+(/[ -~]/.test(c)?(c===" "?.3:/[A-Z0-9mw]/.test(c)?.68:.54):1),0);
/* 這些字放進 w×h 最大能多大 */
function mgFit(t,w,h,max,min,lh=1.32){ const L=String(t).split("\n"); for(let f=max;f>min;f-=.1){ const n=L.reduce((k,x)=>k+Math.max(1,Math.ceil(mgW(x)*f*1.03/w)),0); if(n*f*lh<=h) return +f.toFixed(2); } return min; }
/* 大字自己斷行：每行差不多長，不會最後掉一個字；標點不放行首、英文單字不拆。回傳 [字級, 排好的 html] */
function mgTok(t){ let T=null; try{ if(window.Intl&&Intl.Segmenter) T=[...new Intl.Segmenter("zh-Hant",{granularity:"word"}).segment(t)].map(x=>x.segment); }catch(e){} if(!T) T=t.match(/[!-~]+|[^!-~\s]|\s+/g)||[t];
  const o=[]; T.forEach(x=>{ const p=o[o.length-1]; if(p!=null&&(/^[，。！？、：；）」』》～…!?,.)\]]+$/.test(x)||/[「『《（(]$/.test(p)||/[!-~]$/.test(p)&&/^[!-~]/.test(x))) o[o.length-1]=p+x; else if(x.length>6&&!/[!-~]/.test(x)) o.push(...x); else o.push(x); }); return o; }
function mgBrk(t,n){ const T=mgTok(String(t)), W=T.map(mgW), tot=W.reduce((a,b)=>a+b,0), L=[]; let i=0, left=tot; for(let k=n;k>0;k--){ const goal=left/k; let w=0, s=""; while(i<T.length){ if(k>1&&s&&w+W[i]/2>goal) break; s+=T[i]; w+=W[i]; i++; } left-=w; if(s.trim()) L.push(s.trim()); } return L; }
function mgSet(t,w,h,max,min,lh=1.3){ const P=String(t).split("\n").map(x=>x.trim()).filter(Boolean); let best=null; for(let n=1;n<=7;n++){ const L=P.flatMap(x=>mgBrk(x,Math.max(1,Math.min(n,Math.ceil(mgW(x)/2))))), f=Math.min(max,w/(Math.max(...L.map(mgW))*1.03),h/(L.length*lh)); if(!best||f>best[0]*1.16) best=[f,L]; } return [+Math.max(min,best[0]).toFixed(2),best[1].map(esc).join("<br>")]; }
const mgShort=a=>[...a].length<=40&&a.split("\n").length<=3;
/* 長答案：標題是問題，內文一頁放滿再接下一頁；第一頁有空位就放照片 */
const MG_L=1.94, MG_C=18.6, MG_H=27.4;
function mgText(x,ph,ft){ const nl=t=>t.split("\n").reduce((n,l)=>n+Math.max(1,Math.ceil(mgW(l)/MG_C)),0), [qf,qt]=mgSet(x.q,21.2,7.4,2.3,1.4,1.34), qh=qt.split("<br>").length*qf*1.34+2, out=[]; let a=x.a, i=0;
  while(a){ const room=MG_H-(i?0:qh), cap=Math.floor(room/MG_L); let part=a; if(nl(a)>cap){ const C=[...a]; let k=0,r=""; while(k<C.length&&nl(r+C[k])<=cap) r+=C[k++]; const e=Math.max(r.lastIndexOf("。"),r.lastIndexOf("！"),r.lastIndexOf("？"),r.lastIndexOf("\n")); part=e>r.length*.55?r.slice(0,e+1):r; } a=[...a].slice([...part].length).join("").trim(); const left=room-nl(part)*MG_L, pic=left>9.5;
    out.push(`<div class="mg-tx">${pic?`<div class="ph" style="height:${Math.min(20,left-.8).toFixed(1)}em">${ph}</div>`:""}<div class="in">${i?"":`<h5 style="font-size:${qf}em">${qt}</h5>`}<p class="${!i&&[...part].length>70?"dc":""}">${esc(part).replace(/\n/g,"<br>")}</p></div>${ft()}</div>`); i++; } return out; }
/* 短答案：三種構圖 */
const mgVok=a=>[...a].length<=20&&(a.match(/[A-Za-z]/g)||[]).length<[...a].length*.3;
function mgBig(x,k,ph,ft,tone){ const a=x.a, n=[...a].length, vf=()=>{ const L=mgBrk(a.replace(/\n/g,""),n>10?2:1), f=Math.min(n>10?3.1:4.6,24/(Math.max(...L.map(x=>[...x].length))+.3)); return [f.toFixed(2),L.map(esc).join("<br>")]; };
  if(k===1){ const [f,t]=vf(); return `<div class="mg-vt"><div class="ph">${ph}</div><div class="tx"><h5>${esc(x.q)}</h5><p style="font-size:${f}em">${t}</p></div>${ft()}</div>`; }
  if(k===2){ const [f,t]=mgSet(a,21.4,9.6,3.8,1.6); return `<div class="mg-bl">${ph}<i></i><div class="tx"><h5>${esc(x.q)}</h5><p style="font-size:${f}em">${t}</p></div>${ft()}</div>`; }
  const [f,t]=mgSet(a,21.4,13,5.4,2); return `<div class="mg-bg" style="background:${tone[0]};color:${tone[1]}"><div class="ph">${ph}</div><h5>${esc(x.q)}</h5><div class="w"><p style="font-size:${f}em">${t}</p></div>${ft()}</div>`; }
function mgStack(L,ph,ft,nm){ return `<div class="mg-st"><div class="ph">${ph}</div><b class="nm">${esc(nm)}</b><dl>${L.map(x=>`<div><dt>${esc(x.q)}</dt><dd>${esc(x.a)}</dd></div>`).join("")}</dl>${ft()}</div>`; }
const MG_TONE={a:[["#F3EFE8","#1A1715"],["#EDE6E4","#1A1715"],["#E6E9EA","#1A1715"]],b:[["#FF4A26","#111"],["#2447F5","#fff"],["#F3E33F","#111"],["#111","#fff"]],c:[["#F1E3E0","#1A1715"],["#DDE6EC","#1A1715"],["#E3E8D8","#1A1715"]]};
function bzMagSides(b,full){ mgFont(); const sub=bzSubs(b), qa=m=>{ const a=b.ans[m]||{}; return bzQOf(b,m).map((q,i)=>a.qa&&a.qa[i]?{q,a:String(a.qa[i]).trim()}:null).filter(Boolean); }, [mo,y]=bzIss(b), cb=bzCb(b), nm=bzMh(b.name)[0], tp=bzMh(b.name)[4], h=strHash(b.id), tone=MG_TONE[tp][h%MG_TONE[tp].length], wr=x=>`<div class="mgx mgx-${tp}">${x}</div>`; let pg=48+h%60;
  const ft=()=>`<footer><span>${pg+=1}</span><span>${esc(nm)}</span></footer>`, S=[bzCover(b)];
  /* 先把每個人的頁排好，目錄才知道頁碼；目錄自己是第一頁 */
  const toc0=pg+1; pg=toc0; const body=[], list=[];
  sub.forEach((m,k)=>{ const L=qa(m), ph=bzPhoto(b,m), who=vsName(m), g=bzGrpName(m), t=k?who:b.concept||who, [of,ot]=mgSet(t,21.4,10.5,tp==="b"?5.6:4.8,2.2,1.16); pg++; list.push([pg,k||!b.concept?who:`${who}・${b.concept}`,1]);
    body.push(wr(`<div class="mg-op v${(h+k)%2}">${ph}<i class="mg-sc"></i><div><h4 style="font-size:${of}em">${ot}</h4><p>${esc([g!==who&&g,who!==t&&who,k===0&&cb&&`《${cb.s.title}》`].filter(Boolean).join("　"))}</p></div></div>`));
    if(sub.length>2&&L.length&&L.every(x=>mgShort(x.a))){ body.push(wr(mgStack(L,ph,ft,who))); return; }
    const od=h%2?[0,1,2]:[1,0,2]; let j=0, last=2; L.forEach(x=>{ if(sub.length<3) list.push([pg+1,x.q]); if(mgShort(x.a)) { let c=od[j++%3]; if(c===1&&!mgVok(x.a)) c=0; if(c===last) c=c?0:2; last=c; body.push(wr(mgBig(x,c,ph,ft,tone))); } else mgText(x,ph,ft).forEach(z=>{ last=-1; body.push(wr(z)); }); }); });
  S.push(wr(`<div class="mg-ct"><div class="ph">${bzPhoto(b,sub[0])}</div><span class="is">${mo} ${y}</span><h4>Contents</h4><ul>${list.slice(0,6).map(x=>`<li class="${x[2]?"m":""}"><b>${x[0]}</b><span>${esc(x[1])}</span></li>`).join("")}</ul><footer><span>${toc0}</span><span>${esc(nm)}</span></footer></div>`));
  if(!full){ S.push(body[0]); const p=body[1]||body[0]; S.push(`<div class="mg-lkp">${p}<section class="mg-lk"><b>後面還有 ${Math.max(1,body.length-1)} 頁</b><button data-a="bzTear" data-id="${b.id}">${fmt(b.price)} 積分看全本</button></section></div>`); return S; }
  S.push(...body);
  /* 封底：同一次回歸有拍廣告的話，就是那支廣告（真的雜誌封底也是廣告） */
  const ad=bzAll().find(x=>x.type==="ad"&&x.id!==b.id&&bzSubs(x).some(m=>sub.includes(m)||(MEMBERS[m]||{}).group===(MEMBERS[sub[0]]||{}).group)&&cb&&x.ts>=cb.rel-864e5&&x.ts<=cb.end), am=ad&&bzSubs(ad)[0];
  S.push(ad?`<div class="mg-ad">${bzPhoto(ad,am)}<b>${esc(ad.name)}</b></div>`:`<div class="mg-bk">${bzLogo(b.name)}<small>${mo} ${y}</small></div>`); return S; }
function bzMagHtml(b,own){ const me=myId(), bought=own||!!(b.buys||{})[me]||!!(b.buys||{})[myEmail()], peek=ui.bzPeek===b.id, tear=ui.bzTear===b.id;
  const sealed=(!bought&&!peek)||tear, S=bzMagSides(b,bought), N=S.length;
  const leaves=S.map((h,k)=>`<div class="bzc-pg" data-i="${k}"><div class="f">${h}</div><div class="b"></div><i class="sh"></i></div>`).reverse().join("");
  setTimeout(()=>bzMagMount(b.id,{tear,sealed}),0);
  return `<section class="mg"><div class="bzc-st" id="bzcSt" data-id="${b.id}"><i class="bzc-fl"></i>
      <div class="bzc-mag" id="bzcMag">${leaves}
        ${sealed?`<div class="bzc-wrap"></div>`:""}</div></div>
    <div class="mg-in">${sealed&&!tear?`<h2>${esc(b.name)}</h2><p>${esc(bzSubs(b).map(vsName).join("・"))}　全本 ${bzMagSides(b,true).length} 頁</p><div class="mg-bt"><button data-a="bzPeek" data-id="${b.id}">試閱</button><button class="m" data-a="bzTear" data-id="${b.id}">${fmt(b.price)} 積分撕開封膜</button></div>`
        :`<div class="mg-pw${tear?" t":""}"><p class="mg-pn"><b id="bzcPn">1</b> / ${N}</p><p>往左滑翻頁</p></div>`}</div></section>`; }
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
  const wrap=mag.querySelector(".bzc-wrap"), film=wrap?bzFilm(wrap):null; const W=()=>mag.offsetWidth, loop=()=>{ if(!mag.isConnected) return; vx=(vx+(tx-rx)*.06)*.82; vy=(vy+(ty-ry)*.06)*.82; rx+=vx; ry+=vy; const fl=open?0:Math.sin(Date.now()/900)*4;
    mag.style.transform=`translateY(${fl}px) rotateX(${open?0:rx}deg) rotateY(${open?0:ry}deg)`; if(film&&wrap.isConnected){ film.tx=ry*.011+Math.sin(Date.now()/1700)*.035; film.ty=rx*.011; film.draw(); } requestAnimationFrame(loop); }; loop();
  /* 封膜：22l-mag-film.js；買好後自己用手指撕 */
  if(tear){ ui.bzTear=null; const go=()=>{ st._mv=1; const pw=document.querySelector(".mg-pw"); if(pw) pw.classList.remove("t"); setTimeout(()=>turn(0,-180,900),260); }; if(film) bzFilmTear(film,st,mag,go); else { if(wrap) wrap.remove(); go(); } }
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
/* 點兩下：畫出來的愛心＋粒子＋「+10」（按讚本身照舊由 28-event-ui 的雙擊處理） */
document.addEventListener("dblclick",e=>{ const st=e.target.closest&&e.target.closest('[data-dbl="bzLike"]'); if(!st) return; const b=bzGet(st.dataset.id), me=myId(); if(!b||!me) return;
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
    sub.forEach(m=>recordSale("mag",{mid:m,pts:share,label:`雜誌・${b2.name}`})); bzPut(b2); ui.bzPeek=null; ui.bzTear=b2.id; (ui.bzPg=ui.bzPg||{})[b2.id]=0; render();  },{ok:"撕開",danger:false}); },true);
