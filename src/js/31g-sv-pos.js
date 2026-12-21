/* ===== 12/21 Position 評價改成在 App 裡玩（第 2 季起，不用上傳影片）=====
   ・先選位置（Vocal／Dance／Rap，有人數上限），再玩那個位置的小遊戲，只有一次
   ・Vocal「聽音辨音」：先聽一個音，再聽 3～4 個音，選出一樣高的那個；10 題，越後面差越少
   ・Dance「隊形走位」：舞台 12 個點，先看一次你這幾拍站哪裡，再照記憶點出來；3→4→5→6 步，共 18 步
   ・Rap「快嘴挑戰」：繞口令拆成字塊打散，照順序點；5 句，越快越準越高分
   ・按開始那一刻先寫一筆（0 分），玩完更新；舞台卡顯示位置＋分數，現場票照舊（各位置第 1 名拿加分）
   資料：SVST 裡 mk:"po" 那筆 kind:"pos"、pos、score、done */
const PO_G={Vocal:["聽音辨音","先聽一個音，再從後面幾個音裡選出一樣高的。"],Dance:["隊形走位","先看一次你在隊形裡站哪裡，再照記憶點出你的位置。"],Rap:["快嘴挑戰","繞口令的字會打散，照順序點，又快又準越高分。"]};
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
  document.getElementById("poOv").innerHTML=`<div class="prh-card"><small>${pos}</small><h2>${PO_G[pos][0]}</h2><p>${PO_G[pos][1]}${pos==="Vocal"?"<br>請打開聲音（戴耳機更準）。":""}</p><p class="prh-warn">只有一次機會，按開始後中途離開也算結束</p><button class="prh-go" data-po="go">開始</button><button class="prh-x" data-po="x0">等一下再玩</button></div>`; }
function poClose(){ clearTimeout(PO.tm); clearInterval(PO.iv); try{ PO.au&&PO.au.pause(); }catch(e){} const el=document.getElementById("pox"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); PO.st="off"; }
function poSave(fin){ const s=PO.s, me=PO.me; if(PO.demo){ if(fin) ui.svDemoSt={...(ui.svDemoSt||{}),po:{kind:"pos",pos:PO.pos,score:PO.score,done:1}}; return Promise.resolve(); } if(!s||!me) return Promise.resolve();
  const row={kind:"pos",url:"",pos:PO.pos,score:Math.round(PO.score),done:fin?1:0};
  return mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===s.id&&x.ph==="r2"&&x.mk==="po"&&x.tid===me.id&&!x.del);
    if(i>=0){ if(L[i].done||L[i].kind!=="pos"||(L[i].score||0)>row.score&&!fin) return false; L[i]={...L[i],...row,ets:Date.now()}; } else L.push({id:uid("svs"),sid:s.id,ph:"r2",mk:"po",tid:me.id,email:me.email,ts:Date.now(),...row}); return {v:L}; }).catch(()=>{}); }
function poHud(r){ const R=document.getElementById("poR"), S0=document.getElementById("poS"); if(R) R.textContent=r||""; if(S0) S0.textContent=Math.round(PO.score); }
function poEnd(){ PO.st="end"; clearTimeout(PO.tm); clearInterval(PO.iv); PO.score=Math.max(0,Math.min(100,Math.round(PO.score))); poHud(""); poSave(true).then(()=>{ try{ render(); }catch(e){} });
  const ov=document.getElementById("poOv"); ov.classList.remove("off"); ov.innerHTML=`<div class="prh-card prh-res"><small>${PO.pos}・${PO_G[PO.pos][0]}</small><div class="prh-rk">${PO.score}</div><p>${PO.demo?"示範：不會存。":"分數存好了。同一個位置的人互相比，現場票最高的拿加分票。"}</p><button class="prh-go" data-po="x">完成</button></div>`; }
function poBegin(){ if(PO.st!=="intro") return; const s=PO.s; if(!PO.demo&&poMine(s)){ toast("已經玩過了"); poClose(); render(); return; } poSave(false); PO.st="play"; document.getElementById("poOv").classList.add("off"); prhAcOk(); ({Vocal:voStart,Dance:daStart,Rap:raStart})[PO.pos](); }

/* ---- Vocal：聽音辨音 ---- */
function voWav(freqs,dur,gap){ const sr=22050, segs=freqs.map(f=>f), len=Math.ceil((segs.length*(dur+gap)+.2)*sr), b=new ArrayBuffer(44+len*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+len*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,len*2,true);
  segs.forEach((f,k)=>{ if(!f) return; const s0=Math.round((.1+k*(dur+gap))*sr), n=Math.round(dur*sr); for(let i=0;i<n;i++){ const t=i/sr, env=Math.min(1,t/.03)*Math.min(1,(dur-t)/.12), a=(Math.sin(2*Math.PI*f*t)*.6+Math.sin(4*Math.PI*f*t)*.25+Math.sin(6*Math.PI*f*t)*.12)*env*.6; v.setInt16(44+(s0+i)*2,Math.max(-1,Math.min(1,a))*30000,true); } });
  return new Blob([b],{type:"audio/wav"}); }
function voStart(){ PO.k=0; PO.N=10; voRound(); }
function voRound(){ const k=PO.k; if(k>=PO.N){ poEnd(); return; } const n=k<4?3:4, cents=Math.round(320-k*30), base=220*Math.pow(2,(Math.random()*14)/12), ans=Math.floor(Math.random()*n);
  const opts=[...Array(n)].map((_,i)=>i===ans?base:base*Math.pow(2,((i<ans?-1:1)*(cents*(1+Math.floor(Math.abs(i-ans)/1)*.5)))/1200));
  PO.vo={ans,opts,base,n,picked:null,replay:1}; const B=document.getElementById("poB"); poHud(`第 ${k+1}／${PO.N} 題`);
  B.innerHTML=`<div class="vo-ref"><i></i><span>先聽這個音</span></div><div class="vo-opts">${opts.map((_,i)=>`<button data-vo="${i}" disabled><b>${"①②③④"[i]}</b><i></i></button>`).join("")}</div><button class="vo-re" data-vo="re" disabled>再聽一次</button>`;
  voPlay(); }
function voPlay(){ const v=PO.vo, D=.5, G=.22, au=PO.au||(PO.au=new Audio()); const seq=[v.base,0,...v.opts]; try{ PO.obj&&URL.revokeObjectURL(PO.obj); }catch(e){} PO.obj=URL.createObjectURL(voWav(seq,D,G)); au.src=PO.obj; au.currentTime=0; const p=au.play(); if(p&&p.catch) p.catch(()=>{});
  const B=document.getElementById("poB"), btn=[...B.querySelectorAll("[data-vo]")], t0=performance.now(); btn.forEach(b=>b.disabled=true);
  clearInterval(PO.iv); PO.iv=setInterval(()=>{ const t=(performance.now()-t0)/1000-.1, k=Math.floor(t/(D+G)), inS=(t%(D+G))<D; const ref=B.querySelector(".vo-ref"); if(ref) ref.classList.toggle("on",k===0&&inS);
    btn.forEach((b,i)=>{ if(b.dataset.vo!=="re") b.classList.toggle("on",k===i+2&&inS); }); if(t>(seq.length)*(D+G)){ clearInterval(PO.iv); btn.forEach(b=>{ if(b.dataset.vo==="re") b.disabled=!v.replay; else b.disabled=false; }); } },30); }
function voPick(i){ const v=PO.vo; if(!v||v.picked!=null) return; v.picked=i; const ok=i===v.ans; if(ok) PO.score+=10; const B=document.getElementById("poB"); B.querySelectorAll("[data-vo]").forEach(b=>{ b.disabled=true; const j=+b.dataset.vo; if(j===v.ans) b.classList.add("ok"); else if(j===i) b.classList.add("ng"); });
  try{ prhTick(ok?"PERFECT":"GOOD"); }catch(e){} poHud(`第 ${PO.k+1}／${PO.N} 題・${ok?"答對":"差一點"}`); PO.k++; PO.tm=setTimeout(voRound,900); }

/* ---- Dance：隊形走位 ---- */
function daStart(){ PO.L=[3,4,5,6]; PO.li=0; PO.tot=18; daRound(); }
function daGrid(){ return `<div class="da-st"><small>舞台前方・觀眾席</small><div class="da-g">${[...Array(12)].map((_,i)=>`<button data-da="${i}"><i></i></button>`).join("")}</div><small>舞台後方</small></div>`; }
function daRound(){ if(PO.li>=PO.L.length){ poEnd(); return; } const n=PO.L[PO.li], seq=[]; let p=Math.floor(Math.random()*12); for(let i=0;i<n;i++){ let q; do{ q=Math.floor(Math.random()*12); }while(q===p); seq.push(q); p=q; }
  PO.da={seq,i:0,phase:"show"}; const B=document.getElementById("poB"); B.innerHTML=daGrid()+`<p class="da-tip">看好你站的位置（${n} 步）</p>`; poHud(`第 ${PO.li+1}／4 段・${n} 步`);
  const btn=[...B.querySelectorAll("[data-da]")], others=k=>{ const o=new Set(); while(o.size<4){ const x=Math.floor(Math.random()*12); if(x!==seq[k]) o.add(x); } return o; };
  let k=0; const step=()=>{ btn.forEach(b=>b.className=""); if(k>=n){ PO.da.phase="go"; B.querySelector(".da-tip").textContent=`換你了：照順序點出你的 ${n} 個位置`; btn.forEach(b=>b.disabled=false); return; } const O=others(k); O.forEach(x=>btn[x].classList.add("m")); btn[seq[k]].classList.add("me"); try{ prhTick("GOOD"); }catch(e){} k++; PO.tm=setTimeout(()=>{ btn.forEach(b=>b.className=""); PO.tm=setTimeout(step,180); },900); };
  btn.forEach(b=>b.disabled=true); PO.tm=setTimeout(step,700); }
function daTap(j){ const d=PO.da; if(!d||d.phase!=="go") return; const B=document.getElementById("poB"), b=B.querySelector(`[data-da="${j}"]`), ok=d.seq[d.i]===j; if(ok) PO.score+=100/PO.tot;
  b.className=ok?"ok":"ng"; if(!ok){ const r=B.querySelector(`[data-da="${d.seq[d.i]}"]`); if(r) r.classList.add("me"); } try{ prhTick(ok?"PERFECT":"GOOD"); }catch(e){} poHud(`第 ${PO.li+1}／4 段・${d.i+1}／${d.seq.length}`);
  d.i++; if(d.i>=d.seq.length){ d.phase="wait"; PO.li++; PO.tm=setTimeout(daRound,900); } else setTimeout(()=>{ if(b) b.className=""; B.querySelectorAll(".me").forEach(x=>x.classList.remove("me")); },350); }

/* ---- Rap：快嘴挑戰 ---- */
const RA_TW=["吃葡萄不吐葡萄皮","四是四十是十","八百標兵奔北坡","紅鳳凰粉鳳凰","黑化肥會發灰","扁擔長板凳寬","牛郎年年戀劉娘","粉紅牆上畫鳳凰"];
function raStart(){ const L=RA_TW.slice().sort(()=>Math.random()-.5).slice(0,5); PO.ra={L,k:-1}; raNext(); }
function raNext(){ const r=PO.ra; r.k++; if(r.k>=r.L.length){ poEnd(); return; } const txt=r.L[r.k], ch=[...txt], tiles=ch.map((c,i)=>({c,i})).sort(()=>Math.random()-.5);
  Object.assign(r,{txt,ch,pos:0,err:0,t0:performance.now()}); poHud(`第 ${r.k+1}／5 句`);
  const B=document.getElementById("poB"); B.innerHTML=`<div class="ra-line">${ch.map((c,i)=>`<i data-ri="${i}">${c}</i>`).join("")}</div><div class="ra-bar"><i id="raT"></i></div><div class="ra-tiles">${tiles.map(x=>`<button data-ra="${esc(x.c)}">${esc(x.c)}</button>`).join("")}</div>`;
  clearInterval(PO.iv); PO.iv=setInterval(()=>{ const e=(performance.now()-r.t0)/1000, T=document.getElementById("raT"); if(T) T.style.width=Math.max(0,100-e/8*100)+"%"; if(e>8){ clearInterval(PO.iv); raFin(); } },50); }
function raTap(b){ const r=PO.ra; if(!r||r.pos>=r.ch.length) return; const c=b.dataset.ra; if(c===r.ch[r.pos]&&!b.classList.contains("used")){ b.classList.add("used"); b.disabled=true; const l=document.querySelector(`#pox [data-ri="${r.pos}"]`); if(l) l.classList.add("ok"); r.pos++; try{ prhTick("PERFECT"); }catch(e){} if(r.pos>=r.ch.length){ clearInterval(PO.iv); raFin(); } }
  else { r.err++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); try{ prhTick("GOOD"); }catch(e){} } }
function raFin(){ const r=PO.ra, e=(performance.now()-r.t0)/1000, done=r.pos/r.ch.length, pts=Math.max(0,20*done-Math.max(0,e-2.5)*1.6*done-r.err*2); PO.score+=pts; poHud(`第 ${r.k+1}／5 句・+${Math.round(pts)}`); PO.tm=setTimeout(raNext,700); }

/* ---- 舞台卡 ---- */
function poCov(x,t){ const sc=poScore(x); return `<span class="poc p${(x.pos||"V")[0]}"><small>${esc(x.pos||"")}</small><b>${sc!=null?sc:"…"}</b><span>${esc((PO_G[x.pos]||[""])[0])}</span></span>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#pox [data-po],#pox [data-vo],#pox [data-da],#pox [data-ra],[data-a=\"poPk\"],[data-a=\"poGo\"]"); if(!b) return; e.stopPropagation(); const a=b.dataset.a;
  if(a==="poPk"){ if(b.disabled) return; ui.poPk=b.dataset.v; poSheet(); return; }
  if(a==="poGo"){ if(!ui.poPk) return; const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!s.demo&&me){ const P=svPosInfo(s,"r2","po",me.id); if(P.n[ui.poPk]>=P.cap){ toast(`${ui.poPk} 已經滿了，換一個`); poSheet(); return; } } layer.innerHTML=""; poOpen(ui.poPk); return; }
  if(b.dataset.po==="go"){ poBegin(); return; }
  if(b.dataset.po==="x0"||b.dataset.po==="x"){ poClose(); render(); return; }
  if(b.dataset.vo!=null){ if(b.disabled) return; if(b.dataset.vo==="re"){ PO.vo.replay=0; voPlay(); return; } voPick(+b.dataset.vo); return; }
  if(b.dataset.da!=null){ if(b.disabled) return; daTap(+b.dataset.da); return; }
  if(b.dataset.ra!=null){ if(b.disabled) return; raTap(b); return; } },true);
