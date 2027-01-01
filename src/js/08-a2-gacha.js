/* 音效：只用一個 AudioContext（NSY 每次都新開一個，iPhone 會吃不消）。iPhone 靜音模式可能聽不到 */
let sfxCtx=null;
const sfxOn=()=>S.get(K.gachaSnd,true);
function sfx(type){
  if(!sfxOn()) return;
  try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; if(!sfxCtx) sfxCtx=new AC(); if(sfxCtx.state==="suspended") sfxCtx.resume();
    const ctx=sfxCtx, t0=ctx.currentTime;
    const tone=(f,st,d,tp="sine",v=.08)=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type=tp; o.frequency.setValueAtTime(f,t0+st); g.gain.setValueAtTime(.0001,t0+st); g.gain.exponentialRampToValueAtTime(v,t0+st+.02); g.gain.exponentialRampToValueAtTime(.0001,t0+st+d); o.connect(g); g.connect(ctx.destination); o.start(t0+st); o.stop(t0+st+d+.05); };
    if(type==="whoosh"){ const o=ctx.createOscillator(), g=ctx.createGain(), fl=ctx.createBiquadFilter(); o.type="triangle"; fl.type="lowpass";
      o.frequency.setValueAtTime(120,t0); o.frequency.exponentialRampToValueAtTime(900,t0+1.1); fl.frequency.setValueAtTime(400,t0); fl.frequency.exponentialRampToValueAtTime(3000,t0+1.1);
      g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(.06,t0+.7); g.gain.exponentialRampToValueAtTime(.0001,t0+1.3); o.connect(fl); fl.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0+1.4); }
    else if(type==="flip") tone(660,0,.16,"sine",.05);
    else if(type==="t2"){ tone(659,0,.25); tone(988,.08,.32); }
    else if(type==="t3"){ [523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.45,"triangle",.08)); tone(1568,.36,.7,"sine",.05); }
  }catch(e){}
}

/* =========================================================
   抽卡演出 v3（參考乙女遊戲的抽卡）
   ① 許願：把星星往上滑（或點一下）送出去
   ② 光的顏色先預告：紫＝都是 ★、粉＝有 ★★、金＝有 ★★★
   ③ 一張一張全螢幕登場：卡片從光裡翻出來、星星一顆顆亮起、名字浮現、成員說一句話
      ★★★ 登場前會先暗下來，金色的光聚起來，跳出「流光」
   ④ 最後是結算，可以直接再抽一次
   ・右上角「跳過」直接看結算
   ========================================================= */
const GC_LINES={
  1:["今天也辛苦了，記得早點休息。","剛練習完，第一個想到的就是你。","吃飯了嗎？不要又隨便打發喔。","這張是今天的我，收好喔。","路過的時候想起你，就拍下來了。","累的時候看看這張，我在這裡。"],
  2:["舞台上的燈很亮，但我還是找到你了。","剛剛那段副歌，是唱給你的。","下台的時候手還在抖，因為你在看。","應援聲我都聽到了，謝謝你。","下一個舞台，也要在台下等我喔。"],
  3:["這一刻，只想讓你一個人看見。","不管多遠，我都會走到你面前。","把這道光收好，它是我留給你的。","你一直都在，所以我才能一直發光。","如果星星會說話，它大概會說我想你。"]};
const GC_COL={1:["#C7AEFF","#A47BFF","#F0ABFC","#FFFFFF"],2:["#F9A8D4","#F472B6","#FBCFE8","#E9D5FF","#FFFFFF"],3:["#FDE68A","#FBBF24","#FFF7D6","#F9A8D4","#FFFFFF"]};
let gcRaf=0;
const gcTier=c=>+c.split(":")[1];
function gcStart(r){
  cancelAnimationFrame(gcRaf);
  const best=Math.max(...r.got.map(gcTier));
  ui.gc={r,best,i:-1,phase:"rit",lines:r.got.map(c=>{const L=GC_LINES[gcTier(c)];return L[Math.random()*L.length|0];})};
  setLayer(`<div class="gc-w t${best}" id="gcW" data-a="gcTap" role="dialog" aria-label="抽卡"><canvas id="gcCv"></canvas><div class="gc-flash" id="gcFl"></div><div class="gc-st" id="gcSt"></div>
    <div class="gc-tb"><button class="gc-ib" data-a="gdSnd" aria-label="音效開關">${sfxOn()?"🔊":"🔈"}</button><button class="gc-ib gc-skip" data-a="gcSkip">跳過 ››</button></div></div>`,"gc"+Date.now());
  gcBg();
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ gcSum(); return; }
  gcRitual();
}
function gcBg(){
  const cv=document.getElementById("gcCv"); if(!cv) return;
  const ctx=cv.getContext("2d"), dpr=Math.min(devicePixelRatio||1,2), W=innerWidth, H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr);
  const stars=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*H,r:.4+Math.random()*1.3,p:Math.random()*6.28,v:.08+Math.random()*.22}));
  const P=ui.gcP=[]; PH.reset(W,H); let lt=performance.now();
  (function f(){ if(document.getElementById("gcCv")!==cv) return; ctx.clearRect(0,0,W,H); const nt=performance.now(), dt=(nt-lt)/1000; lt=nt;
    stars.forEach(s=>{ s.p+=.03; s.y-=s.v; if(s.y<-4){ s.y=H+4; s.x=Math.random()*W; } ctx.globalAlpha=.3+.5*Math.sin(s.p)**2; ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill(); });
    for(let k=P.length-1;k>=0;k--){ const q=P[k]; q.x+=q.vx; q.y+=q.vy; q.vx*=q.fr; q.vy=q.vy*q.fr+q.g; q.a-=q.d; if(q.a<=0){ P.splice(k,1); continue; }
      ctx.globalAlpha=Math.min(1,q.a); ctx.fillStyle=q.c; ctx.beginPath(); ctx.arc(q.x,q.y,q.s,0,6.283); ctx.fill(); }
    ctx.globalAlpha=1; PH.draw(ctx,dt); gcRaf=requestAnimationFrame(f); })();
}
function gcBurst(x,y,tier,n=70,sp=9){ const P=ui.gcP; if(!P) return; const C=GC_COL[tier]; if(n>=40) PH.burst(x,y,C,Math.round(n*.5));   /* 大爆發：另外噴真的紙片（planck.js） */
  for(let i=0;i<n;i++){ const a=Math.random()*6.283, v=sp*(.25+Math.random()); P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,fr:.95,g:.035,s:.8+Math.random()*2.4,c:C[Math.random()*C.length|0],a:1.2,d:.008+Math.random()*.012}); } }
function gcGather(x,y,tier,n=80){ const P=ui.gcP; if(!P) return; const C=GC_COL[tier];
  for(let i=0;i<n;i++){ const a=Math.random()*6.283, R=150+Math.random()*200, sx=x+Math.cos(a)*R, sy=y+Math.sin(a)*R, st=45+Math.random()*20|0; P.push({x:sx,y:sy,vx:(x-sx)/st,vy:(y-sy)/st,fr:1,g:0,s:.8+Math.random()*2,c:C[Math.random()*C.length|0],a:1,d:1/st}); } }
function gcFlash(t){ const f=document.getElementById("gcFl"); if(!f) return; f.className="gc-flash"; void f.offsetWidth; f.className="gc-flash on t"+t; }

function gcRitual(){
  const st=document.getElementById("gcSt"); ui.gc.phase="rit";
  st.innerHTML=`<div class="gc-rit"><p class="gc-rt">${ui.gc.r.got.length===1?"單 抽":"十 連 抽"}</p><div class="gc-trk"><i></i><i></i><i></i></div>
    <button class="gc-orb" id="gcOrb" data-a="gcLaunch" aria-label="送出願望"><span>✦</span></button><p class="gc-rh">把星星往上滑，送出願望</p><small class="gc-rs">也可以直接點一下星星</small></div>`;
  const orb=document.getElementById("gcOrb"); let y0=null;
  orb.addEventListener("pointerdown",e=>{ y0=e.clientY; try{ orb.setPointerCapture(e.pointerId); }catch(_){} });
  orb.addEventListener("pointermove",e=>{ if(y0==null) return; const dy=Math.min(0,e.clientY-y0); orb.style.transform=`translateY(${dy}px) scale(${1+Math.min(.3,-dy/400)})`; if(dy<-110){ y0=null; gcLaunch(); } });
  const up=()=>{ y0=null; };
  orb.addEventListener("pointerup",up); orb.addEventListener("pointercancel",up);
}
function gcLaunch(){
  const g=ui.gc; if(!g||g.phase!=="rit") return; g.phase="fly";
  const orb=document.getElementById("gcOrb"), b=orb.getBoundingClientRect(), x=b.left+b.width/2, y=b.top+b.height/2, ty=innerHeight*.2;
  sfx("whoosh"); orb.style.transform=""; orb.classList.add("fly"); document.querySelector(".gc-rit").classList.add("go");
  for(let k=0;k<16;k++) setTimeout(()=>gcBurst(x,y-(y-ty)*k/16,1,5,1.2),k*30);
  setTimeout(()=>{ if(ui.gc!==g) return; document.getElementById("gcW").classList.add("sky"); gcFlash(g.best); gcBurst(innerWidth/2,ty,g.best,150,12); if(g.best>=2) sfx(g.best===3?"t3":"t2"); },540);
  setTimeout(()=>{ if(ui.gc===g&&g.phase==="fly") gcNext(); },g.best===3?1700:1300);
}
function gcNext(){
  const g=ui.gc; if(!g) return; g.i++;
  if(g.i>=g.r.got.length){ gcSum(); return; }
  if(gcTier(g.r.got[g.i])===3) gcPre3(); else gcShow(g.i);
}
function gcPre3(){
  const g=ui.gc; g.phase="pre"; const i=g.i;
  document.getElementById("gcSt").innerHTML=`<div class="gc-pre"><span class="gc-pre-l"></span><b>流光</b><small>SUPER RARE</small><span class="gc-pre-l"></span></div>`;
  document.getElementById("gcW").classList.add("dim");
  gcGather(innerWidth/2,innerHeight*.45,3,110); sfx("whoosh");
  setTimeout(()=>{ if(ui.gc!==g||g.i!==i) return; document.getElementById("gcW").classList.remove("dim"); gcFlash(3); gcShow(i); },1500);
}
function gcShow(i){
  const g=ui.gc, c=g.r.got[i], mid=c.split(":")[0], t=gcTier(c), m=MEMBERS[mid], gr=m&&groupOf(m.group), nw=(g.r.fresh||[]).includes(i), n=g.r.got.length;
  g.phase="card"; g.shownAt=Date.now();
  document.getElementById("gcSt").innerHTML=`<div class="gc-card t${t}">
      <div class="gc-ci"><span class="gc-rays"></span>${cardFace(c,{big:true})}${nw?'<em class="gc-new">NEW</em>':""}</div>
      <div class="gc-meta"><span class="gc-tier">${TIERS[t].name}<i>${"<s>★</s>".repeat(t)}</i></span>
        <b class="gc-nm">${[...(m?m.name:"")].map((ch,k)=>`<s style="animation-delay:${.6+k*.05}s">${ch===" "?"&nbsp;":esc(ch)}</s>`).join("")}</b>
        <small>${esc(gr?gr.name:"")}</small><p class="gc-q">「${esc(g.lines[i])}」</p></div></div>
    <small class="gc-ct">${n>1?`${i+1} / ${n}　`:""}點一下${i+1<n?"看下一張":"看結果"}</small>`;
  if(t<3) gcFlash(t);
  sfx(t===3?"t3":t===2?"t2":"flip");
  if(t>=2) setTimeout(()=>{ if(ui.gc===g&&g.i===i) gcBurst(innerWidth/2,innerHeight*.4,t,t===3?130:50,t===3?11:7); },250);
}
function gcTap(){ const g=ui.gc; if(!g||g.phase!=="card") return; if(Date.now()-g.shownAt<500) return; gcNext(); }
function gcSum(){
  const g=ui.gc; if(!g) return; g.phase="sum"; g.i=g.r.got.length;
  const got=g.r.got, fresh=new Set(g.r.fresh||[]); ui.drawGot=got; ui.drawFresh=fresh;
  const w=document.getElementById("gcW"); w.classList.remove("dim"); w.classList.add("sky","sum");
  const nw=fresh.size, r3=got.filter(c=>gcTier(c)===3).length, r2=got.filter(c=>gcTier(c)===2).length, n=got.length;
  document.getElementById("gcSt").innerHTML=`<div class="gc-sum"><b class="gc-sh">${n===1?"單抽":"十連抽"}結果</b>
    <div class="gd-grid n${n}">${got.map((c,i)=>`<span class="gd-card open ${gcTier(c)===3?"rare":""}" style="animation-delay:${i*.05}s"><span class="gd-face">${cardFace(c)}${fresh.has(i)?'<em class="gd-new">NEW</em>':""}</span></span>`).join("")}</div>
    <p class="gd-sum">${[nw?`NEW ${nw} 張`:"",r3?`★★★ ${r3} 張`:"",r2?`★★ ${r2} 張`:""].filter(Boolean).join("・")||"都是收過的卡，張數 +1"}</p>
    <div class="gc-sb"><button class="btn btn-soft" data-a="gcAgain" data-v="${n}">再抽${n===1?"一次":"十連"}・${fmt(GC_COST(n))} 積分</button><button class="btn btn-main" data-a="gdDone">收進卡冊</button></div></div>`;
  if(r3) setTimeout(()=>gcBurst(innerWidth/2,innerHeight*.35,3,90,9),200);
}

function cardFace(cid,{big=false}={}){
  if(String(cid).startsWith("it|")) return itemFace(cid,{big});
  const [mid,t]=cid.split(":"), m=MEMBERS[mid]; if(!m) return "";
  const c=GRADS[m.g%GRADS.length], tier=+t, g=groupOf(m.group);
  return `<div class="pc t${tier} ${big?"big":""}" style="--c1:${c[0]};--c2:${c[1]}"><span class="pc-bg"></span>${tier>=2?`<span class="pc-holo${tier===2?" lite":""}"></span>`:""}<span class="pc-glare"></span>
    <span class="pc-in">${esc(ini(m.name))}</span><span class="pc-sp">✦</span>
    <span class="pc-ft"><b>${esc(m.name)}</b><small>${gTag(g)}${TIERS[tier].name}</small><i>${"★".repeat(tier)}</i></span></div>`;
}

/* 卡池一覽：先看得到這期有哪些卡、每張多少機率，還沒有的卡會霧掉 */
function openPool(){
  const pool=cardPool(), own=getCards(), only=!!ui.poolMiss; if(!pool.length){ toast("先追蹤藝人才有卡池喔"); return; }
  const N=pool.length, have=pool.reduce((n,id)=>n+[1,2,3].filter(t=>own[id+":"+t]).length,0);
  const per=t=>+(TIERS[t].rate*100/N).toFixed(3);
  const gs=followed().map(groupOf).filter(Boolean).map(g=>esc(g.name)).join("、");
  const secs=[3,2,1].map(t=>{ const ids=pool.filter(id=>!only||!own[id+":"+t]); if(!ids.length) return "";
    return `<div class="pl-sec t${t}">${"★".repeat(t)} ${TIERS[t].name}<small>${ids.length} 張</small></div><div class="pl-grid">${ids.map(id=>{const cid=id+":"+t;
      return own[cid]?`<button class="pl-c" data-a="cardView" data-v="${cid}">${cardFace(cid)}</button>`:`<div class="pl-c lock">${cardFace(cid)}<span class="pl-q">?</span></div>`;}).join("")}</div>`; }).join("");
  setLayer(`<div class="t-sheet-w" data-a="tCloseLayer"><div class="t-sheet pl" role="dialog" aria-label="卡池一覽"><div class="grab"></div>
    <div class="pl-h"><b>卡池一覽</b><small>共 ${N*3} 張・你收集了 ${have} 張</small></div>
    <div class="pl-rate">${[3,2,1].map(t=>`<div class="t${t}"><i>${"★".repeat(t)}</i><b>${TIERS[t].name} ${Math.round(TIERS[t].rate*100)}%</b><small>每張 ${per(t)}%</small></div>`).join("")}</div>
    <p class="pl-note">卡池是你追蹤的團（${gs}）的成員。十連保底一張 ★★ 以上，${GC_PITY} 抽內保底一張 ★★★（還差 ${GC_PITY-(+S.get(K.gcPity,0)||0)} 抽）。</p>
    <div class="pl-tg"><button class="${only?"":"on"}" data-a="poolMiss" data-v="0">全部</button><button class="${only?"on":""}" data-a="poolMiss" data-v="1">只看還沒有的</button></div>
    ${secs||`<p class="me-none">全部都收集到了！🎉</p>`}
  </div></div>`,"pool");
}
