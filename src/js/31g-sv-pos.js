/* ===== 12/21 Position 評價改成在 App 裡玩（第 2 季起，不用上傳影片）=====
   ・先選位置（Vocal／Dance／Rap，有人數上限），再玩那個位置的小遊戲，只有一次
   ・玩法見下面「三個位置的新玩法」（12/21 晚上改：唱歌打分／伸展台跑酷／Flow 衝刺）
   ・按開始那一刻先寫一筆（0 分），玩完更新；舞台卡顯示位置＋分數，現場票照舊（各位置第 1 名拿加分）
   資料：SVST 裡 mk:"po" 那筆 kind:"pos"、pos、score、done */
const PO_G={Vocal:["唱歌打分","開麥克風，先聽一句旋律，再照著唱出來，看你唱得準不準（像 KTV 打分，不錄音）。"],Dance:["伸展台跑酷","在伸展台上往前跑：左右滑換道、上滑跳、下滑蹲，躲道具、吃應援棒；粉紅色舞步門要在拍子上滑出門上的方向。"],Rap:["Flow 衝刺","方塊自動往前衝，尖刺排在 rap 的重拍上，點一下跳過；跳過就亮一個字，整關就是一段 rap。"]};
const poOn=s=>!!s&&svSbOn(s);
const poMine=s=>{ const me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!me) return null; return s.demo?((ui.svDemoSt||{}).po||null):svStages("r2","po").find(x=>x.tid===me.id&&!x.v&&x.kind==="pos")||null; };
const poScore=x=>x&&x.kind==="pos"?x.score||0:x&&x.v?35+svHash(x.id+"po")%60:null;

function poSheet(){ const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!me) return; const mine=poMine(s);
  if(mine){ toast(`已經玩過了：${mine.pos} ${mine.score} 分`); return; }
  const P=svPosInfo(s,"r2","po",me.id), pk=ui.poPk||"";
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>Position 評價</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="sv3-how">選一個最能讓你發光的位置，玩那個位置的挑戰。<b>只有一次機會</b>，按開始後中途離開也算結束。同一個位置的人互相比，現場票最高的拿加分票。</p>
    <label class="svf-l">位置</label><div class="po-pk">${["Vocal","Dance","Rap"].map(k=>{ const full=P.n[k]>=P.cap&&pk!==k; return `<button class="${pk===k?"on":""}" data-a="poPk" data-v="${k}" ${full?"disabled":""}><b>${k}</b><span>${PO_G[k][0]}</span><small>${full?"已滿":`${P.n[k]+(pk===k?1:0)}／${P.cap}`}</small></button>`; }).join("")}</div>
    ${pk?`<p class="svf-pt"><b>${PO_G[pk][0]}</b>：${PO_G[pk][1]}</p>`:`<p class="svf-pt">每個位置最多 ${P.cap} 人，先選先贏。</p>`}
    <button class="sv2-cta" data-a="poGo" ${pk?"":"disabled"}>開始（只有一次）</button></div></div>`); }

/* ---- 共用的全螢幕 ---- */
const PO={};
function poOpen(pos){ poClose(); const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); Object.assign(PO,{pos,s,me,demo:!!s.demo,score:0,st:"intro"});
  const el=document.createElement("div"); el.id="pox"; el.className="sbx pox "+svTheme();
  el.innerHTML=`<header class="sbx-h"><small>POSITION・${pos.toUpperCase()}</small><b>${PO_G[pos][0]}</b></header><div class="pox-hud"><span id="poR"></span><b id="poS">0</b></div><div class="pox-body" id="poB"></div><div class="sbx-ov" id="poOv"></div>`;
  document.body.appendChild(el); document.documentElement.classList.add("prh-lock");
  document.getElementById("poOv").innerHTML=`<div class="prh-card"><small>${pos}</small><h2>${PO_G[pos][0]}</h2><p>${PO_G[pos][1]}${pos==="Vocal"?"<br>請在可以出聲的地方玩，會用到麥克風；開聲音聽旋律（不用戴耳機）。":"<br>請打開聲音，跟著節拍玩。"}</p><p class="prh-warn">只有一次機會，按開始後中途離開也算結束</p><button class="prh-go" data-po="go">開始</button><button class="prh-x" data-po="x0">等一下再玩</button></div>`; }
function poClose(){ clearTimeout(PO.tm); clearInterval(PO.iv); cancelAnimationFrame(PO.raf); try{ voStop(); }catch(e){} try{ PO.obj&&URL.revokeObjectURL(PO.obj); }catch(e){} try{ PO.au&&PO.au.pause(); }catch(e){} const el=document.getElementById("pox"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); PO.st="off"; }
function poSave(fin){ const s=PO.s, me=PO.me; if(PO.demo){ if(fin) ui.svDemoSt={...(ui.svDemoSt||{}),po:{kind:"pos",pos:PO.pos,score:PO.score,done:1}}; return Promise.resolve(); } if(!s||!me) return Promise.resolve();
  const row={kind:"pos",url:"",pos:PO.pos,score:Math.round(PO.score),done:fin?1:0};
  return mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===s.id&&x.ph==="r2"&&x.mk==="po"&&x.tid===me.id&&!x.del);
    if(i>=0){ if(L[i].done||L[i].kind!=="pos"||(L[i].score||0)>row.score&&!fin) return false; L[i]={...L[i],...row,ets:Date.now()}; } else L.push({id:uid("svs"),sid:s.id,ph:"r2",mk:"po",tid:me.id,email:me.email,ts:Date.now(),...row}); return {v:L}; }).catch(()=>{}); }
function poHud(r){ const R=document.getElementById("poR"), S0=document.getElementById("poS"); if(R) R.textContent=r||""; if(S0) S0.textContent=Math.round(PO.score); }
function poEnd(){ PO.st="end"; clearTimeout(PO.tm); clearInterval(PO.iv); cancelAnimationFrame(PO.raf); try{ PO.au&&PO.au.pause(); }catch(e){} try{ voStop(); }catch(e){} PO.score=Math.max(0,Math.min(100,Math.round(PO.score))); poHud(""); poSave(true).then(()=>{ try{ render(); }catch(e){} });
  const ov=document.getElementById("poOv"); ov.classList.remove("off"); ov.innerHTML=`<div class="prh-card prh-res"><small>${PO.pos}・${PO_G[PO.pos][0]}</small><div class="prh-rk">${PO.score}</div><p>${PO.demo?"示範：不會存。":"分數存好了。同一個位置的人互相比，現場票最高的拿加分票。"}</p><button class="prh-go" data-po="x">完成</button></div>`; }
function poBegin(){ if(PO.st!=="intro") return; const s=PO.s; if(!PO.demo&&poMine(s)){ toast("已經玩過了"); poClose(); render(); return; } poSave(false); PO.st="play"; document.getElementById("poOv").classList.add("off"); prhAcOk(); ({Vocal:voStart,Dance:daStart,Rap:raStart})[PO.pos](); }

/* ===== 12/21 三個位置的新玩法（她 12/21 晚上定的）=====
   ・Vocal「唱歌打分」：開麥克風。先唱一聲「啊～」抓你舒服的音高，再一句一句：App 先放旋律（聽），換你唱（麥克風抓音高），跟 KTV 一樣看你唱得準不準；不錄音、不存聲音
   ・Dance「伸展台跑酷」：在伸展台上往前跑，左右滑換道、上滑跳、下滑蹲，躲道具、吃應援棒；粉紅色「舞步門」要在拍子上滑出門上的方向
   ・Rap「Flow 衝刺」：方塊自動往前衝，尖刺排在 rap 的重拍上，點一下跳過，跳過就亮一個字，整關就是一段 rap
   共用：節拍聲用程式做的鼓（<audio> 播，開靜音也聽得到）；時間跟著音檔走 */
function poBeatWav(bpm,beats,lead,hat16){ const sr=22050, per=60/bpm, len=Math.ceil((lead+per*beats+1)*sr), b=new ArrayBuffer(44+len*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); }, A=new Float32Array(len);
  w(0,"RIFF"); v.setUint32(4,36+len*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,len*2,true);
  let sd=7; const rn=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647*2-1; };
  const add=(t0,dur,fn)=>{ const s0=Math.round(t0*sr); for(let i=0;i<dur*sr;i++){ const j=s0+i; if(j<len) A[j]+=fn(i/sr); } };
  for(let k=0;k<beats;k++){ const t=lead+k*per;
    if(k%2===0||k%8===7) add(t,.3,x=>Math.sin(2*Math.PI*(55+90*Math.exp(-x*28))*x)*Math.exp(-x*9)*.9);
    if(k%2===1) add(t,.2,x=>(rn()*.55+Math.sin(2*Math.PI*190*x)*.3)*Math.exp(-x*22)*.7);
    const hs=hat16?4:2; for(let q=0;q<hs;q++) add(t+q*per/hs,.05,x=>rn()*Math.exp(-x*90)*(q===0?.22:.14));
    if(k%4===0) add(t,per*3.6,x=>(Math.sin(2*Math.PI*[55,49,44,41][(k/4)%4]*x)*.22)*Math.exp(-x*.9)); }
  for(let i=0;i<len;i++) v.setInt16(44+i*2,Math.max(-1,Math.min(1,A[i]))*29000,true);
  return new Blob([b],{type:"audio/wav"}); }
function poAudio(blob){ const au=new Audio(); au.setAttribute("playsinline",""); PO.obj=URL.createObjectURL(blob); au.src=PO.obj; PO.au=au; PO.at=-1; PO.lt=null; return au; }
function poT(){ const au=PO.au, now=performance.now(); if(!au) return 0; const a=au.currentTime; if(a!==PO.at){ PO.at=a; PO.atT=now; } let t=au.paused?a:PO.at+Math.min(.25,(now-PO.atT)/1000); if(PO.lt!=null&&t<PO.lt&&PO.lt-t<.1) t=PO.lt; PO.lt=t; return t-(prhOff()||0); }
function poCanvas(){ const B=document.getElementById("poB"); B.innerHTML=`<canvas id="poC"></canvas><div class="po-j" id="poJ"></div>`; B.classList.add("cv"); const c=document.getElementById("poC"), d=Math.min(2,devicePixelRatio||1), r=c.getBoundingClientRect(); c.width=r.width*d; c.height=r.height*d; PO.c=c; PO.W=r.width; PO.H=r.height; PO.d=d; return c; }
function poJudge(txt,cls){ const J=document.getElementById("poJ"); if(!J) return; J.textContent=txt; J.className="po-j on "+(cls||""); J.style.animation="none"; void J.offsetWidth; J.style.animation=""; }
/* 滑手勢（Dance／Rap 共用） */
document.addEventListener("touchstart",e=>{ if(!document.getElementById("pox")||PO.st!=="play"||e.target.closest(".prh-card")) return; e.preventDefault(); const t=e.touches[0]; PO.ts={x:t.clientX,y:t.clientY}; if(PO.pos==="Rap") raJump(); },{passive:false});
document.addEventListener("touchend",e=>{ if(!PO.ts||!document.getElementById("pox")) return; const t=e.changedTouches[0], dx=t.clientX-PO.ts.x, dy=t.clientY-PO.ts.y; PO.ts=null; if(PO.pos!=="Dance") return; const a=Math.max(Math.abs(dx),Math.abs(dy)); if(a<24) return; daSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?"r":"l"):(dy>0?"d":"u")); },{passive:false});
document.addEventListener("keydown",e=>{ if(!document.getElementById("pox")||PO.st!=="play") return; const d={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r"}[e.key]; if(PO.pos==="Dance"&&d){ e.preventDefault(); daSwipe(d); } if(PO.pos==="Rap"&&(e.key===" "||e.key==="ArrowUp")){ e.preventDefault(); raJump(); } });
document.addEventListener("mousedown",e=>{ if(!document.getElementById("pox")||PO.st!=="play"||e.target.closest(".prh-card")||PO.ts) return; if(PO.pos==="Rap") raJump(); PO.ms={x:e.clientX,y:e.clientY}; });
document.addEventListener("mouseup",e=>{ if(!PO.ms) return; const dx=e.clientX-PO.ms.x, dy=e.clientY-PO.ms.y; PO.ms=null; if(PO.pos!=="Dance") return; if(Math.max(Math.abs(dx),Math.abs(dy))<24) return; daSwipe(Math.abs(dx)>Math.abs(dy)?(dx>0?"r":"l"):(dy>0?"d":"u")); });

/* ---- Dance：伸展台跑酷 ---- */
const DA_BPM=120, DA_N=72, DA_LEAD=1, DA_TR=1.3;
function daStart(){ const per=60/DA_BPM; let sd=(Date.now()%9973)+11; const rn=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const ev=[]; let last=-9; for(let k=8;k<DA_N-2;k++){ const t=DA_LEAD+k*per, gap=k<32?2:1; if(k-last<gap) continue; const r=rn();
    if(k%8===0||r<.22){ ev.push({t,ty:"g",dir:"udlr"[Math.floor(rn()*4)]}); last=k; }
    else if(r<.62){ const ty=["low","high","wall"][Math.floor(rn()*3)]; ev.push({t,ty,l:Math.floor(rn()*3)}); if(k>=40&&rn()<.35) ev.push({t,ty:"wall",l:(ev[ev.length-1].l+1+Math.floor(rn()*2))%3}); last=k; }
    else if(r<.85){ ev.push({t,ty:"stick",l:Math.floor(rn()*3)}); } }
  Object.assign(PO,{ev,lane:1,lx:1,jump:-9,slide:-9,cb:0,got:0,max:ev.reduce((a,e)=>a+(e.ty==="g"?1:e.ty==="stick"?.3:.5),0),crash:-9});
  poCanvas(); poHud("左右滑換道・上滑跳・下滑蹲"); poAudio(poBeatWav(DA_BPM,DA_N,DA_LEAD,false)); const p=PO.au.play(); if(p&&p.catch) p.catch(()=>{}); PO.raf=requestAnimationFrame(daLoop); }
function daSwipe(d){ const t=poT(); const g=PO.ev.find(e=>e.ty==="g"&&!e.done&&Math.abs(e.t-t)<=.2);
  if(g){ g.done=1; const err=Math.abs(g.t-t), ok=d===g.dir; const q=!ok?0:err<=.08?1:err<=.14?.7:.4; PO.got+=q; if(q){ PO.cb++; poJudge(q===1?"PERFECT":q>.5?"GREAT":"GOOD",q===1?"p":"g"); try{ prhTick(q===1?"PERFECT":"GREAT"); }catch(e){} } else { PO.cb=0; poJudge("MISS","m"); } return; }
  if(d==="l") PO.lane=Math.max(0,PO.lane-1); else if(d==="r") PO.lane=Math.min(2,PO.lane+1); else if(d==="u") PO.jump=t; else PO.slide=t; }
function daLoop(){ if(PO.st!=="play"||PO.pos!=="Dance") return; const t=poT(), c=PO.c, g=c.getContext("2d"), W=PO.W, H=PO.H; g.setTransform(PO.d,0,0,PO.d,0,0);
  PO.lx+=(PO.lane-PO.lx)*.28; const jmp=t-PO.jump<.5, sld=t-PO.slide<.55;
  PO.ev.forEach(e=>{ if(e.done||t<e.t) return; if(e.ty==="g"){ if(t>e.t+.2){ e.done=1; PO.cb=0; poJudge("MISS","m"); } return; } e.done=1; const hit=e.l===PO.lane;
    if(e.ty==="stick"){ if(hit){ PO.got+=.3; poJudge("+應援棒","s"); try{ prhTick("GOOD"); }catch(er){} } return; }
    const safe=!hit||(e.ty==="low"&&jmp)||(e.ty==="high"&&sld); if(safe){ PO.got+=.5; } else { PO.cb=0; PO.crash=t; poJudge("撞到了","m"); try{ navigator.vibrate&&navigator.vibrate(40); }catch(er){} } });
  PO.score=Math.round(PO.got/PO.max*100); const S0=document.getElementById("poS"); if(S0) S0.textContent=PO.score;
  /* 畫面 */
  const hy=H*.12, jy=H*.82, K=2.4, P=dd=>{ const s=1/(1+Math.max(-.15,dd)*K); return {s,y:hy+(jy-hy)*s}; }, w=Math.min(W*.88,440), cx=W/2, X=(f,s)=>cx+(f-1.5)*(w/3)*s;
  const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#0B0718"); bg.addColorStop(1,"#2A1340"); g.fillStyle=bg; g.fillRect(0,0,W,H);
  const beat=Math.pow(1-((((t-DA_LEAD)*DA_BPM/60)%1)+1)%1,3);
  for(let i=0;i<30;i++){ g.fillStyle=`rgba(255,${150+i%3*30},220,${.15+.5*Math.abs(Math.sin(i*1.7+t*2))})`; g.fillRect(((i*67.3)%1)*W,hy-10+((i*31.7)%1)*20,2,2); }
  const pf=P(1.3), pn=P(-.1); g.fillStyle="rgba(255,255,255,.06)"; g.beginPath(); g.moveTo(X(0,pf.s),pf.y); g.lineTo(X(3,pf.s),pf.y); g.lineTo(X(3,pn.s),pn.y); g.lineTo(X(0,pn.s),pn.y); g.fill();
  for(let k=0;k<14;k++){ const dd=1.3-((k+((t*DA_BPM/60)%1))/14)*1.4, p=P(dd); g.fillStyle=`rgba(255,180,235,${.05+.1*(1-dd)})`; g.fillRect(X(0,p.s),p.y,w*p.s,1); }
  [0,3].forEach(f=>{ g.strokeStyle=`rgba(255,138,216,${.5+beat*.5})`; g.lineWidth=3; g.beginPath(); g.moveTo(X(f,pf.s),pf.y); g.lineTo(X(f,pn.s),pn.y); g.stroke(); });
  [1,2].forEach(f=>{ g.strokeStyle="rgba(255,255,255,.1)"; g.lineWidth=1; g.beginPath(); g.moveTo(X(f,pf.s),pf.y); g.lineTo(X(f,pn.s),pn.y); g.stroke(); });
  PO.ev.slice().reverse().forEach(e=>{ const dd=(e.t-t)/DA_TR; if(dd>1.3||dd<-.12||(e.done&&e.ty==="stick"&&e.l===PO.lane)) return; const p=P(dd), s=p.s, lw=w/3*s;
    if(e.ty==="g"){ g.strokeStyle=e.done?"rgba(255,255,255,.25)":"#FF8AD8"; g.lineWidth=4*s; g.strokeRect(X(0,s)+4*s,p.y-90*s,w*s-8*s,90*s); g.fillStyle="rgba(255,138,216,.12)"; g.fillRect(X(0,s)+4*s,p.y-90*s,w*s-8*s,90*s); g.fillStyle="#fff"; g.font=`900 ${Math.round(40*s)}px sans-serif`; g.textAlign="center"; g.fillText({u:"↑",d:"↓",l:"←",r:"→"}[e.dir],cx,p.y-32*s); return; }
    const x0=X(e.l,s)+lw*.12, ww=lw*.76;
    if(e.ty==="stick"){ g.fillStyle="#FDE68A"; g.fillRect(cx+(e.l-1)*(w/3)*s-3*s,p.y-40*s,6*s,26*s); g.beginPath(); g.arc(cx+(e.l-1)*(w/3)*s,p.y-44*s,8*s,0,7); g.fill(); return; }
    if(e.ty==="low"){ g.fillStyle="#F59E0B"; g.fillRect(x0,p.y-18*s,ww,14*s); }
    if(e.ty==="high"){ g.fillStyle="#60A5FA"; g.fillRect(x0,p.y-86*s,ww,14*s); g.fillRect(x0,p.y-86*s,4*s,86*s); g.fillRect(x0+ww-4*s,p.y-86*s,4*s,86*s); }
    if(e.ty==="wall"){ g.fillStyle="#7C3AED"; g.fillRect(x0,p.y-70*s,ww,70*s); g.fillStyle="rgba(255,255,255,.25)"; g.fillRect(x0,p.y-70*s,ww,6*s); } });
  /* 練習生 */
  const px=cx+(PO.lx-1)*(w/3), ju=jmp?Math.sin(Math.min(1,(t-PO.jump)/.5)*Math.PI):0, py=jy-ju*70, sq=sld?.55:1, run=Math.sin(t*16), fl=t-PO.crash<.5&&Math.floor(t*20)%2;
  if(!fl){ g.fillStyle="rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(px,jy+4,22-ju*8,6,0,0,7); g.fill();
    g.strokeStyle="#FFE3F6"; g.lineWidth=7; g.lineCap="round"; const hb=py-56*sq; g.beginPath(); g.moveTo(px,hb+16); g.lineTo(px,py-20*sq); g.moveTo(px,hb+26); g.lineTo(px-16,hb+40+run*6); g.moveTo(px,hb+26); g.lineTo(px+16,hb+40-run*6); g.moveTo(px,py-20*sq); g.lineTo(px-10-run*6,py); g.moveTo(px,py-20*sq); g.lineTo(px+10+run*6,py); g.stroke();
    g.fillStyle="#FF8AD8"; g.beginPath(); g.arc(px,hb+4,13,0,7); g.fill(); }
  const cbE=document.getElementById("poR"); if(cbE&&PO.cb>=3) cbE.textContent=`${PO.cb} COMBO`; else if(cbE&&t>3) cbE.textContent="";
  if(t>DA_LEAD+DA_N*60/DA_BPM+.5||PO.au.ended){ poEnd(); return; }
  PO.raf=requestAnimationFrame(daLoop); }

/* ---- Rap：Flow 衝刺 ---- */
const RA_BPM=96, RA_LEAD=1, RA_AIR=.44, RA_W=["Yo","Check","It","Out","我","站","上","舞","台","Flow","Go","Up","Hey","誰","能","擋","住","我","Mic","Drop","Bounce","Let's","Go","HAECHU"];
function raStart(){ const per=60/RA_BPM; let sd=(Date.now()%7919)+5; const rn=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const sp=[]; const PAT=[[0,2],[0,1,2,3],[0,1.5,3],[0,2,3],[0,1,2.5],[0,1.5,2.5],[0,.75,1.5,3],[0,1,1.75,2.5,3.25]];
  for(let bar=2;bar<14;bar++){ const lvl=Math.min(PAT.length-1,Math.floor((bar-2)/1.6)+Math.floor(rn()*2)), pt=PAT[Math.max(0,lvl)]; pt.forEach(b=>{ const t=RA_LEAD+(bar*4+b)*per; if(!sp.length||t-sp[sp.length-1].t>=.5) sp.push({t,w:RA_W[sp.length%RA_W.length]}); }); }
  Object.assign(PO,{sp,js:-9,cb:0,got:0,inv:-9,lyr:[]});
  poCanvas(); poHud("點一下跳過尖刺"); poAudio(poBeatWav(RA_BPM,16*4,RA_LEAD,true)); const p=PO.au.play(); if(p&&p.catch) p.catch(()=>{}); PO.raf=requestAnimationFrame(raLoop); }
function raJump(){ const t=poT(); if(t-PO.js<RA_AIR) return; PO.js=t; try{ prhTick("GOOD"); }catch(e){} }
function raLoop(){ if(PO.st!=="play"||PO.pos!=="Rap") return; const t=poT(), c=PO.c, g=c.getContext("2d"), W=PO.W, H=PO.H; g.setTransform(PO.d,0,0,PO.d,0,0);
  const V=W*.55, gy=H*.66, px=W*.28, JH=Math.min(110,H*.16), u=(t-PO.js)/RA_AIR, air=u>=0&&u<=1, y=air?4*u*(1-u)*JH:0, per=60/RA_BPM, beat=Math.pow(1-((((t-RA_LEAD)/per)%1)+1)%1,3);
  PO.sp.forEach(s=>{ if(s.done||t<s.t) return; s.done=1; const uu=(s.t-PO.js)/RA_AIR; if(uu>.13&&uu<.87){ const ideal=Math.abs(uu-.5)*RA_AIR; const q=ideal<.06?1:ideal<.12?.75:.45; PO.got+=q; PO.cb++; s.ok=q; poJudge(q===1?"PERFECT":q>.5?"GREAT":"GOOD",q===1?"p":"g"); } else { s.ok=0; PO.cb=0; PO.inv=t; poJudge("MISS","m"); try{ navigator.vibrate&&navigator.vibrate(40); }catch(e){} } });
  PO.score=Math.round(PO.got/PO.sp.length*100); const S0=document.getElementById("poS"); if(S0) S0.textContent=PO.score;
  const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#0B0718"); bg.addColorStop(1,"#3A1E33"); g.fillStyle=bg; g.fillRect(0,0,W,H);
  /* 城市剪影（視差） */
  for(let layer=0;layer<2;layer++){ const sp=(layer?.25:.12)*V, off=(t*sp)%80; g.fillStyle=layer?"rgba(122,60,150,.55)":"rgba(70,35,100,.6)"; for(let i=-1;i<W/40+2;i++){ const x=i*40-off+layer*20, hh=(layer?60:100)+((i*37+layer*13)%5)*18*(layer?.6:1); g.fillRect(x,gy-hh,34,hh); if(!layer){ g.fillStyle=`rgba(253,230,138,${.25+beat*.3})`; for(let k=0;k<3;k++) g.fillRect(x+6+k*9,gy-hh+12,4,5); g.fillStyle="rgba(70,35,100,.6)"; } } }
  g.fillStyle="#1A0F2E"; g.fillRect(0,gy,W,H-gy); g.fillStyle=`rgba(255,138,216,${.6+beat*.4})`; g.fillRect(0,gy,W,3);
  /* 拍線 */
  for(let k=Math.floor((t-RA_LEAD)/per)-2;k<Math.floor((t-RA_LEAD)/per)+8;k++){ const x=px+(RA_LEAD+k*per-t)*V; if(x<-5||x>W+5) continue; g.fillStyle=k%4===0?"rgba(255,255,255,.25)":"rgba(255,255,255,.08)"; g.fillRect(x,gy+3,k%4===0?2:1,H-gy); }
  /* 尖刺＋字 */
  PO.sp.forEach(s=>{ const x=px+(s.t-t)*V; if(x<-40||x>W+40) return; const col=s.done?(s.ok?"rgba(255,138,216,.25)":"rgba(248,113,113,.4)"):"#60A5FA"; g.fillStyle=col; g.beginPath(); g.moveTo(x-16,gy); g.lineTo(x,gy-34); g.lineTo(x+16,gy); g.closePath(); g.fill();
    g.font="900 15px sans-serif"; g.textAlign="center"; g.fillStyle=s.done?(s.ok?"#FF8AD8":"rgba(255,255,255,.3)"):"rgba(255,255,255,.75)"; g.fillText(s.w,x,gy+28); if(s.done&&s.ok&&t-s.t<.5){ g.globalAlpha=1-(t-s.t)/.5; g.font=`900 ${22+(t-s.t)*30}px sans-serif`; g.fillStyle="#FFE3F6"; g.fillText(s.w,x,gy-60-(t-s.t)*60); g.globalAlpha=1; } });
  /* 方塊 */
  const fl=t-PO.inv<.4&&Math.floor(t*20)%2; if(!fl){ g.save(); g.translate(px,gy-14-y); g.rotate(air?u*Math.PI:0); const cg=g.createLinearGradient(-14,-14,14,14); cg.addColorStop(0,"#FFE3F6"); cg.addColorStop(1,"#FF8AD8"); g.fillStyle=cg; g.fillRect(-14,-14,28,28); g.strokeStyle="#fff"; g.lineWidth=2; g.strokeRect(-14,-14,28,28); g.restore(); }
  for(let k=1;k<6;k++){ g.fillStyle=`rgba(255,138,216,${.18-k*.03})`; g.fillRect(px-14-k*10,gy-14-y+4,8,20); }
  /* 下面的歌詞 */
  const done=PO.sp.filter(s=>s.done).slice(-8); g.font="800 14px sans-serif"; g.textAlign="left"; let lx=16; done.forEach(s=>{ g.fillStyle=s.ok?"#FF8AD8":"rgba(255,255,255,.3)"; g.fillText(s.w,lx,H-24); lx+=g.measureText(s.w).width+8; });
  const cbE=document.getElementById("poR"); if(cbE) cbE.textContent=PO.cb>=3?`FLOW ×${PO.cb}`:(t<RA_LEAD+8*per?"點一下跳過尖刺":"");
  if(t>RA_LEAD+16*4*per+.3||PO.au.ended){ poEnd(); return; }
  PO.raf=requestAnimationFrame(raLoop); }

/* ---- Vocal：唱歌打分 ---- */
function voTone(notes,lead){ const sr=22050, end=notes.reduce((a,n)=>Math.max(a,n.t+n.d),0)+lead+.3, len=Math.ceil(end*sr), b=new ArrayBuffer(44+len*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+len*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,len*2,true);
  notes.forEach(n=>{ const s0=Math.round((lead+n.t)*sr), N=Math.round(n.d*sr); for(let i=0;i<N;i++){ const x=i/sr, env=Math.min(1,x/.04)*Math.min(1,(n.d-x)/.08), a=(Math.sin(2*Math.PI*n.f*x)*.55+Math.sin(4*Math.PI*n.f*x)*.25+Math.sin(6*Math.PI*n.f*x)*.1)*env*.55*(1+.02*Math.sin(2*Math.PI*5.5*x)); v.setInt16(44+(s0+i)*2,Math.max(-1,Math.min(1,a))*30000,true); } });
  return new Blob([b],{type:"audio/wav"}); }
function voPitch(buf,sr){ let rms=0; for(let i=0;i<buf.length;i++) rms+=buf[i]*buf[i]; rms=Math.sqrt(rms/buf.length); if(rms<.012) return 0;
  const n=buf.length, mn=Math.floor(sr/1000), mx=Math.floor(sr/80); let best=-1, bl=0; const c=new Float32Array(mx+2);
  for(let L=mn;L<=mx+1;L++){ let s=0, e1=0, e2=0; for(let i=0;i<n-L;i++){ s+=buf[i]*buf[i+L]; e1+=buf[i]*buf[i]; e2+=buf[i+L]*buf[i+L]; } c[L]=s/Math.sqrt(e1*e2||1); }
  for(let L=mn+1;L<=mx;L++){ if(c[L]>.82&&c[L]>=c[L-1]&&c[L]>=c[L+1]){ bl=L; best=c[L]; break; } } if(!bl) return 0;
  const a=c[bl-1], b=c[bl], cc=c[bl+1], d=a-2*b+cc, o=d?(a-cc)/(2*d):0; return sr/(bl+o); }
async function voStart(){ const B=document.getElementById("poB"); B.innerHTML=`<div class="vo-cal"><i></i><b>開麥克風中…</b><span>等一下會跳出「允許使用麥克風」，請按允許</span></div>`;
  try{ PO.ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}); }catch(e){ B.innerHTML=`<div class="vo-cal"><b>沒有拿到麥克風</b><span>要在 iPhone 的「設定 → Safari（或 HAECHU）→ 麥克風」打開，再重新開 App。這次不算，你的機會還在。</span></div>`; PO.st="nomic"; poSave(false); try{ if(!PO.demo) mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===PO.s.id&&x.ph==="r2"&&x.mk==="po"&&x.tid===PO.me.id&&!x.done&&!x.score); if(i<0) return false; L.splice(i,1); return {v:L}; }); }catch(er){} return; }
  try{ navigator.audioSession&&(navigator.audioSession.type="play-and-record"); }catch(e){}
  const AC=window.AudioContext||window.webkitAudioContext; PO.ac=new AC(); try{ await PO.ac.resume(); }catch(e){} const src=PO.ac.createMediaStreamSource(PO.ms), an=PO.ac.createAnalyser(); an.fftSize=2048; src.connect(an); PO.an=an; PO.buf=new Float32Array(2048);
  B.innerHTML=`<div class="vo-cal"><i class="on"></i><b>唱一聲舒服的「啊～」</b><span>不用很大聲，用你最輕鬆的音高唱 2 秒</span></div>`;
  const got=[]; const t0=performance.now(); await new Promise(res=>{ const it=setInterval(()=>{ an.getFloatTimeDomainData(PO.buf); const f=voPitch(PO.buf,PO.ac.sampleRate); if(f>80&&f<900) got.push(f); if((performance.now()-t0>2600&&got.length>12)||performance.now()-t0>9000){ clearInterval(it); res(); } },40); PO.iv=it; });
  got.sort((a,b)=>a-b); const base=got.length>5?got[got.length>>1]:220; PO.base=base;
  const SC=[0,2,4,7,9,12,14,-3,-5], PH=[[[0,.5],[2,.5],[4,.5],[2,.8]],[[4,.5],[7,.5],[4,.5],[2,.5],[0,.9]],[[0,.4],[4,.4],[7,.6],[9,.4],[7,1]],[[7,.5],[9,.4],[12,.6],[9,.4],[7,.4],[4,1]],[[0,.4],[-3,.4],[0,.4],[4,.4],[7,.4],[12,1.4]]];
  PO.ph=PH.map(p=>{ let t=0; return p.map(([s,d])=>{ const n={s,f:base*Math.pow(2,s/12),t,d}; t+=d+.05; return n; }); }); PO.k=0; PO.got=0; PO.max=PO.ph.reduce((a,p)=>a+p.reduce((x,n)=>x+n.d,0),0);
  poCanvas(); voPhrase(); }
function voPhrase(){ if(PO.st!=="play") return; const k=PO.k; if(k>=PO.ph.length){ voStop(); poEnd(); return; } const N=PO.ph[k], dur=N[N.length-1].t+N[N.length-1].d;
  poHud(`第 ${k+1}／${PO.ph.length} 句・先聽`); PO.mode="listen"; PO.pts=[]; PO.au&&PO.au.pause(); try{ PO.obj&&URL.revokeObjectURL(PO.obj); }catch(e){} poAudio(voTone(N,.3)); PO.p0=performance.now()+300; const p=PO.au.play(); if(p&&p.catch) p.catch(()=>{});
  clearTimeout(PO.tm); PO.tm=setTimeout(()=>{ PO.mode="ready"; poHud(`第 ${k+1}／${PO.ph.length} 句・預備…`); PO.tm=setTimeout(()=>{ PO.mode="sing"; PO.p0=performance.now(); poHud(`第 ${k+1}／${PO.ph.length} 句・換你唱！`);
    PO.tm=setTimeout(()=>{ PO.mode="score"; let s=0; N.forEach(n=>{ const P=PO.pts.filter(p=>p.t>=n.t+.06&&p.t<=n.t+n.d-.02&&p.f).map(p=>{ let c=1200*Math.log2(p.f/n.f); c=((c%1200)+1800)%1200-600; return Math.abs(c); }); if(!P.length) return; P.sort((a,b)=>a-b); const m=P[P.length>>1], cov=Math.min(1,P.length/(n.d*18)); s+=n.d*cov*(m<=50?1:m<=100?.75:m<=200?.4:0); n.c=m; });
      const pct=s/N.reduce((a,n)=>a+n.d,0); PO.got+=s; PO.score=Math.round(PO.got/PO.max*100); poHud(""); poJudge(pct>.85?"PERFECT":pct>.6?"GREAT":pct>.3?"GOOD":"再努力",pct>.6?"p":pct>.3?"g":"m"); try{ prhTick(pct>.6?"PERFECT":"GOOD"); }catch(e){}
      PO.k++; PO.tm=setTimeout(voPhrase,1300); },dur*1000+400); },700); },dur*1000+500);
  cancelAnimationFrame(PO.raf); PO.raf=requestAnimationFrame(voLoop); }
function voLoop(){ if(PO.st!=="play"||PO.pos!=="Vocal") return; const N=PO.ph[PO.k]; if(!N){ return; } const c=PO.c, g=c.getContext("2d"), W=PO.W, H=PO.H; g.setTransform(PO.d,0,0,PO.d,0,0);
  const t=(performance.now()-PO.p0)/1000, dur=N[N.length-1].t+N[N.length-1].d;
  if(PO.mode==="sing"&&PO.an){ PO.an.getFloatTimeDomainData(PO.buf); const f=voPitch(PO.buf,PO.ac.sampleRate); PO.pts.push({t,f:f>70&&f<1100?f:0}); }
  g.fillStyle="#120822"; g.fillRect(0,0,W,H); const top=H*.12, bot=H*.78, sMin=-7, sMax=16, Y=s=>bot-(s-sMin)/(sMax-sMin)*(bot-top), X=tt=>24+tt/dur*(W-48);
  for(let s=sMin;s<=sMax;s+=2){ g.fillStyle="rgba(255,255,255,.05)"; g.fillRect(0,Y(s),W,1); }
  N.forEach(n=>{ g.fillStyle=PO.mode==="listen"&&t>=n.t&&t<n.t+n.d?"#FFE3F6":"rgba(255,255,255,.22)"; const y=Y(n.s); g.beginPath(); const x0=X(n.t), x1=X(n.t+n.d), r=8; g.moveTo(x0+r,y-r); g.lineTo(x1-r,y-r); g.arc(x1-r,y,r,-Math.PI/2,Math.PI/2); g.lineTo(x0+r,y+r); g.arc(x0+r,y,r,Math.PI/2,Math.PI*1.5); g.fill();
    if(PO.mode==="score"&&n.c!=null){ g.fillStyle=n.c<=50?"#4ADE80":n.c<=100?"#FDE68A":"#F87171"; g.font="800 11px sans-serif"; g.textAlign="center"; g.fillText(n.c<=50?"準":n.c<=100?"差一點":"偏了",(x0+x1)/2,y-14); } });
  const fold=f=>{ let s=12*Math.log2(f/PO.base); while(s<sMin-2) s+=12; while(s>sMax+2) s-=12; return s; };
  if(PO.mode==="sing"||PO.mode==="score"){ g.strokeStyle="#FF8AD8"; g.lineWidth=4; g.lineCap="round"; g.beginPath(); let on=0; PO.pts.forEach(p=>{ if(!p.f){ on=0; return; } const x=X(p.t), y=Y(fold(p.f)); if(on) g.lineTo(x,y); else g.moveTo(x,y); on=1; }); g.stroke();
    const lp=PO.pts[PO.pts.length-1]; if(PO.mode==="sing"&&lp&&lp.f){ g.fillStyle="#fff"; g.beginPath(); g.arc(X(lp.t),Y(fold(lp.f)),8,0,7); g.fill(); } }
  if(PO.mode==="listen"||PO.mode==="sing"){ g.fillStyle=PO.mode==="sing"?"#FF8AD8":"rgba(255,255,255,.6)"; g.fillRect(X(Math.max(0,Math.min(dur,t))),top-10,2,bot-top+20); }
  g.fillStyle="rgba(255,255,255,.8)"; g.font="800 15px sans-serif"; g.textAlign="center"; g.fillText(PO.mode==="listen"?"♪ 先聽這一句":PO.mode==="ready"?"預備…":PO.mode==="sing"?"換你唱！照著灰條的高低":"",W/2,H*.9);
  PO.raf=requestAnimationFrame(voLoop); }
function voStop(){ try{ PO.ms&&PO.ms.getTracks().forEach(t=>t.stop()); }catch(e){} PO.ms=null; try{ PO.ac&&PO.ac.close(); }catch(e){} PO.ac=null; PO.an=null; }

/* ---- 舞台卡 ---- */
function poCov(x,t){ const sc=poScore(x); return `<span class="poc p${(x.pos||"V")[0]}"><small>${esc(x.pos||"")}</small><b>${sc!=null?sc:"…"}</b><span>${esc((PO_G[x.pos]||[""])[0])}</span></span>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#pox [data-po],#pox [data-vo],#pox [data-da],#pox [data-ra],[data-a=\"poPk\"],[data-a=\"poGo\"]"); if(!b) return; e.stopPropagation(); const a=b.dataset.a;
  if(a==="poPk"){ if(b.disabled) return; ui.poPk=b.dataset.v; poSheet(); return; }
  if(a==="poGo"){ if(!ui.poPk) return; const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!s.demo&&me){ const P=svPosInfo(s,"r2","po",me.id); if(P.n[ui.poPk]>=P.cap){ toast(`${ui.poPk} 已經滿了，換一個`); poSheet(); return; } } layer.innerHTML=""; poOpen(ui.poPk); return; }
  if(b.dataset.po==="go"){ poBegin(); return; }
  if(b.dataset.po==="x0"||b.dataset.po==="x"){ poClose(); render(); return; }
 },true);
