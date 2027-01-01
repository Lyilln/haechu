/* =========================================================
   訪客試玩（登入頁「先玩玩看」）
   ・不用帳號：揮應援棒、抽一張小卡、送一台應援餐車
   ・全部只在畫面上：不存任何東西、不連雲端、看不到真正藝人的資料
   ・玩完就是「進 SUN KISS 才能繼續」
   ========================================================= */
const TRY_JOIN="https://line.me/ti/g2/7iT3j2hGOM4GHpnkZeunPHVJbPUODoTZg5zA_Q";   /* SUN KISS 社群 */
const TRY_LOCK=[["🌟","追藝人","動態、直播<br>舞台都看得到"],["💎","賺積分","打卡、應援<br>就能升等級"],["🎤","出道","從練習生<br>一路站上舞台"],["📺","綜藝","上節目做任務<br>押上積分"],["☕","生日咖啡廳","幫藝人開一間<br>生日咖啡廳"],["💌","TIE","跟藝人<br>一對一聊天"]];
const TRY={k:null,sw:0,t0:0,col:"#C7AEFF",ls:null,tm:0};
function tryOpen(k){ TRY.k=k||"menu"; clearTimeout(TRY.tm); try{ if(TRY.ls) TRY.ls.destroy(); }catch(e){} TRY.ls=null;
  const X=`<button class="try-x" data-a="tryX" aria-label="關閉">${XI}</button>`;
  layer.innerHTML=`<div class="try tk-${TRY.k}" role="dialog" aria-label="試玩">${X}${({menu:tryMenu,live:tryLive,card:tryCard,truck:tryTruck,end:tryEnd})[TRY.k]()}</div>`;
  if(TRY.k==="live") tryLiveOn(); if(TRY.k==="truck") tryTruckOn(); if(TRY.k==="card") tryCardOn(); }
function tryClose(){ clearTimeout(TRY.tm); try{ if(TRY.ls) TRY.ls.destroy(); }catch(e){} TRY.ls=null; TRY.k=null; layer.innerHTML=""; }

function tryMenu(){ return `<div class="try-menu">
  <header><h1 class="hc-wm big">${APP_NAME}</h1><span class="try-sk">SUN KISS</span></header>
  <button class="try-tile t-live" data-a="tryGo" data-v="live"><span class="tt-art"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b class="tt-stick"></b></span><span class="tt-l"><b>揮應援棒</b><small>LIVE</small></span></button>
  <button class="try-tile t-card" data-a="tryGo" data-v="card"><span class="tt-art"><em></em><em></em><em></em></span><span class="tt-l"><b>抽一張小卡</b><small>PHOTOCARD</small></span></button>
  <button class="try-tile t-truck" data-a="tryGo" data-v="truck"><span class="tt-art"><svg viewBox="0 0 120 70" aria-hidden="true"><rect x="8" y="16" width="70" height="36" rx="10" fill="#F2EEE8"/><rect x="78" y="26" width="30" height="26" rx="9" fill="#F2EEE8"/><rect x="16" y="22" width="40" height="16" rx="3" fill="#2C2733"/><path d="M14 22h44" stroke="#fff" stroke-width="5" stroke-dasharray="6 3"/><rect x="84" y="31" width="16" height="10" rx="3" fill="#5A5566"/><rect x="6" y="50" width="104" height="5" rx="2.5" fill="#4A2E36"/><circle cx="28" cy="57" r="8" fill="#1E1B22"/><circle cx="90" cy="57" r="8" fill="#1E1B22"/><circle cx="28" cy="57" r="3" fill="#B48E5C"/><circle cx="90" cy="57" r="3" fill="#B48E5C"/><circle cx="24" cy="8" r="6" fill="#E7C2C6"/><circle cx="34" cy="6" r="6" fill="#E6D5B5"/><path d="M24 14l4 8M34 12l-2 10" stroke="#B48E5C" stroke-width=".8"/></svg></span><span class="tt-l"><b>送一台應援餐車</b><small>CAFÉ TRUCK</small></span></button>
</div>`; }

/* ① 演唱會：揮應援棒，燈海跟著動 */
function tryLive(){ return `<div class="concert2 try-stage" data-glow="${TRY.col}">
  <span class="cc-sky" style="background:radial-gradient(120% 70% at 50% 105%,${TRY.col}66,transparent 60%),radial-gradient(80% 50% at 50% -10%,${TRY.col}33,transparent 70%),linear-gradient(#0B0820,#140B2E 55%,#1E0F3A)"></span>
  <span class="cc-beam b1" style="background:linear-gradient(${TRY.col}aa,transparent 75%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span><span class="cc-beam b2" style="background:linear-gradient(#ffffffaa,transparent 70%);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%)"></span>
  <canvas class="cc-sea"></canvas>
  <div class="try-hud"><span class="cc-pill"><i></i>SUN KISS・示範演唱會</span><b id="trySw">0</b></div>
  <div class="try-ls" id="tryLs"></div>
  <div class="try-cols">${LS_COLORS.map(h=>`<button class="${h===TRY.col?"on":""}" data-a="tryCol" data-v="${h}" style="background:${h}" aria-label="燈色"></button>`).join("")}</div>
</div>`; }
function tryLiveOn(){ TRY.sw=0; TRY.t0=Date.now(); SEA.color=TRY.col; SEA.boost=0;
  try{ seaRun(layer.querySelector(".try .cc-sea"),TRY.col); }catch(e){}
  const el=document.getElementById("tryLs"); let acc=0;
  TRY.ls=LS3D.mount(el,{glow:TRY.col},{swing:true,auto:false,glow:TRY.col,onSwing:v=>{ SEA.boost=Math.min(1.4,SEA.boost+v*.004); acc+=v; if(acc>90){ acc=0; TRY.sw++; const b=document.getElementById("trySw"); if(b){ b.textContent=TRY.sw; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } if(TRY.sw===24) TRY.tm=setTimeout(()=>tryOpen("end"),900); } }});
  TRY.tm=setTimeout(()=>{ if(TRY.k==="live") tryOpen("end"); },45000); }

/* ② 抽一張小卡：拆開、翻面，真正的藝人要進群才抽得到 */
function tryCard(){ return `<div class="try-cardw">
  <div class="try-pack" id="tryPack" data-a="tryFlip"><div class="try-card"><div class="tc-back"><span class="hc-wm">${APP_NAME}</span><i></i></div>
    <div class="tc-front"><span class="tc-holo"></span><svg class="tc-sil" viewBox="0 0 100 130" aria-hidden="true"><circle cx="50" cy="44" r="22"/><path d="M8 130c4-30 22-46 42-46s38 16 42 46z"/></svg><b class="tc-q">?</b><span class="tc-r">SSR</span><span class="tc-n">YOUR BIAS</span></div></div></div>
</div>`; }
function tryCardOn(){ const p=document.getElementById("tryPack"); if(!p) return;
  p.addEventListener("pointermove",e=>{ const r=p.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; p.style.setProperty("--rx",(-y*16).toFixed(1)+"deg"); p.style.setProperty("--ry",(x*18).toFixed(1)+"deg"); p.style.setProperty("--hx",(x*100+50).toFixed(0)+"%"); });
  p.addEventListener("pointerleave",()=>{ p.style.setProperty("--rx","0deg"); p.style.setProperty("--ry","0deg"); }); }
function tryFlip(){ const p=document.getElementById("tryPack"); if(!p||p.classList.contains("go")) return; p.classList.add("go"); setTimeout(()=>p.classList.add("flip"),650); TRY.tm=setTimeout(()=>{ if(TRY.k==="card") tryOpen("end"); },3600); }

/* ③ 應援餐車：換顏色、寫應援標語，車子真的會開過來 */
function tryTruck(){ return `<div class="try-trk"><div class="try-trk3d" id="tryTk"><span class="trk-load"></span></div>
  <div class="try-trk-p"><div class="try-pal">${TRUCK_PAL.map((p,i)=>`<button class="${i===0?"on":""}" data-a="tryPal" data-v="${i}" style="background:${p.body}" aria-label="${p.n}"></button>`).join("")}</div>
  <label class="field"><input id="trySlg" maxlength="16" placeholder="輸入文字"></label>
  <button class="btn btn-main btn-block" data-a="trySend">送出 🚚</button></div></div>`; }
const tryDeco=()=>({...TRUCK_DECO0(),pal:TRY.pal||0,slogan:(document.getElementById("trySlg")||{}).value||"",name:"YOUR BIAS",title:"SUN KISS",from:"YOU"});
function tryTruckOn(){ TRY.pal=0; const el=document.getElementById("tryTk"); TRUCK3D.mount(el,tryDeco(),{drive:true}).then(I=>{ const l=el&&el.querySelector(".trk-load"); if(I&&l) l.remove(); });
  const inp=document.getElementById("trySlg"); if(inp) inp.addEventListener("input",()=>{ clearTimeout(TRY.st); TRY.st=setTimeout(()=>TRUCK3D.set(tryDeco()),260); }); }

/* 玩完：想繼續，就進群 */
function tryEnd(){ return `<div class="try-end"><span class="try-glow"></span>
  <h2>想玩更多？</h2>
  <div class="try-lock">${TRY_LOCK.map(([e,l,d])=>`<span><i>${e}</i><b>${l}</b><small>${d}</small><u>🔒</u></span>`).join("")}</div>
  <button class="btn btn-main btn-block" data-a="tryJoin">加入 SUN KISS</button>
  <button class="try-again" data-a="tryGo" data-v="menu">再玩一次</button></div>`; }
function tryJoin(){ if(TRY_JOIN){ window.open(TRY_JOIN,"_blank"); return; } toast("到 LINE 搜尋「SUN KISS」"); }
