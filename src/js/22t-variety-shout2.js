/* 12/25 沈默中的吶喊重做（她選「只有聲音」）：
   ・按住「喊」用手機麥克風錄音（最多 5 秒），放開可以聽一下／重錄，再送出
   ・下一棒聽的時候：人聲變悶＋蓋上一段很大聲的音樂＋偶爾斷掉（像戴著耳機），只能聽 2 次，聽完打字猜題目、再按住喊給下一棒
   ・最後一棒只猜不喊；粉絲可以聽到「現在傳到哪」的悶聲版，跟著猜一次
   ・收工播出：整條傳話的原音一棒一棒放出來
   舊的打字版集數照舊顯示（h.t） */
const SH_REC=5000, SH_HEAR=2;
const shAud=h=>h&&(h.a||h.t);
function shHeard2(ep,i){ for(let j=i-1;j>=0;j--){ const h=ep.rd.h[ep.rd.ord[j]]; if(shAud(h)) return {by:ep.rd.ord[j],t:h.t,a:h.a,d:h.d}; } return null; }
function shSave(id,fn){ if(String(id).startsWith("demo_")){ const ep=vsGet(id); if(ep){ fn(ep); vsPut(ep); vsCheck(ep); } return Promise.resolve(); }
  const ep0=vsGet(id); if(ep0){ fn(ep0); try{ hbWriteLocal(VS_KEY,(S.get(VS_KEY,[])||[]).map(e=>e&&e.id===id?ep0:e)); }catch(e){} }
  return mkEdit(VS_KEY,v=>{ const L=(v||[]).slice(), i=L.findIndex(e=>e&&e.id===id); if(i<0) return false; const e=JSON.parse(JSON.stringify(L[i])); if(!e.rd||e.st!=="on") return false; if(fn(e)===false) return false; L[i]=e; return {v:L}; }).then(()=>{ const e=vsGet(id); if(e) vsCheck(e); }).catch(()=>toast("沒送出，再試一次")); }
const shHearN=k=>{ try{ return (JSON.parse(localStorage.getItem("hc_sh_hear")||"{}"))[k]||0; }catch(e){ return 0; } };
const shHearAdd=k=>{ try{ const o=JSON.parse(localStorage.getItem("hc_sh_hear")||"{}"); o[k]=(o[k]||0)+1; localStorage.setItem("hc_sh_hear",JSON.stringify(o)); }catch(e){} };
/* ---------- 隔著耳機聽：悶聲＋大聲音樂＋偶爾斷掉 ---------- */
let SHP=null;
function shStop(){ if(SHP){ try{ SHP.c.close(); }catch(e){} SHP=null; } document.querySelectorAll(".sh2-play.on").forEach(b=>b.classList.remove("on")); document.querySelectorAll(".sh2-card.pl,.sh2g.pl").forEach(b=>b.classList.remove("pl")); }
async function shMuffle(url,btn,raw){ shStop(); const AC=window.AudioContext||window.webkitAudioContext; if(!AC||!url) return; const c=new AC(), me={c}; SHP=me; try{ c.resume(); }catch(e){} if(btn){ btn.classList.add("on"); const cd=btn.closest&&btn.closest(".sh2-card"); if(cd) cd.classList.add("pl"); }
  try{ const buf=await (await fetch(url)).arrayBuffer(); if(SHP!==me) return; const ab=await decodeAu(c,buf); if(SHP!==me) return;
    const t0=c.currentTime+.08, dur=ab.duration+(raw?.2:.9), v=c.createBufferSource(); v.buffer=ab;
    if(raw){ v.connect(c.destination); }
    else { const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=620; lp.Q.value=.6; const vg=c.createGain(), G=1.7; vg.gain.setValueAtTime(G,t0); v.connect(lp); lp.connect(vg); vg.connect(c.destination);
      const D=[0,1,2].map(()=>t0+.25+Math.random()*Math.max(.3,ab.duration-.5)).sort((a,b)=>a-b); let last=t0; D.forEach(t=>{ if(t<last+.32) return; vg.gain.setValueAtTime(G,t); vg.gain.linearRampToValueAtTime(.06,t+.05); vg.gain.setValueAtTime(.06,t+.24); vg.gain.linearRampToValueAtTime(G,t+.3); last=t+.3; });
      const mg=c.createGain(); mg.gain.value=.5; mg.connect(c.destination);
      const nb=c.createBuffer(1,c.sampleRate,c.sampleRate), nd=nb.getChannelData(0); let p=0; for(let k=0;k<nd.length;k++){ p=p*.96+(Math.random()*2-1)*.2; nd[k]=p; }
      const ns=c.createBufferSource(); ns.buffer=nb; ns.loop=true; const bp=c.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=1100; bp.Q.value=.5; const ng=c.createGain(); ng.gain.value=.9; ns.connect(bp); bp.connect(ng); ng.connect(mg); ns.start(t0); ns.stop(t0+dur);
      [220,277.2,329.6,440].forEach(f=>{ const o=c.createOscillator(), g=c.createGain(); o.type="triangle"; o.frequency.value=f; g.gain.value=.05; o.connect(g); g.connect(mg); o.start(t0); o.stop(t0+dur); });
      const BS=[55,55,65.4,49];
      for(let t=t0,k=0;t<t0+dur;t+=.42,k++){ const o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+.12); g.gain.setValueAtTime(1,t); g.gain.exponentialRampToValueAtTime(.001,t+.2); o.connect(g); g.connect(mg); o.start(t); o.stop(t+.22);
        const hs=c.createBufferSource(), hp=c.createBiquadFilter(), hg=c.createGain(); hs.buffer=nb; hp.type="highpass"; hp.frequency.value=6500; hg.gain.setValueAtTime(.5,t+.21); hg.gain.exponentialRampToValueAtTime(.001,t+.27); hs.connect(hp); hp.connect(hg); hg.connect(mg); hs.start(t+.21,Math.random()*.5); hs.stop(t+.28);
        if(k%2===0){ const b=c.createOscillator(), bl=c.createBiquadFilter(), bg=c.createGain(); b.type="sawtooth"; b.frequency.value=BS[(k/2)%4]; bl.type="lowpass"; bl.frequency.value=320; bg.gain.setValueAtTime(.32,t); bg.gain.linearRampToValueAtTime(.12,t+.8); b.connect(bl); bl.connect(bg); bg.connect(mg); b.start(t); b.stop(t+.84); } } }
    v.start(t0+(raw?0:.35)); setTimeout(()=>{ if(SHP===me) shStop(); },(dur+.5)*1000);
  }catch(e){ shStop(); toast("聽不到，再試一次"); } }
/* ---------- 錄音 ---------- */
const SHR={on:false};
function shMime(){ try{ if(!window.MediaRecorder||!MediaRecorder.isTypeSupported) return ""; return ["audio/mp4","audio/webm;codecs=opus","audio/webm","audio/aac"].find(t=>MediaRecorder.isTypeSupported(t))||""; }catch(e){ return ""; } }
async function shRecStart(id){ if(SHR.on) return; if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){ toast("這支手機不能錄音"); return; }
  shStop(); SHR.on=true; SHR.id=id; SHR.ch=[]; SHR.t0=Date.now(); SHR.up=false;
  try{ const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}); if(SHR.up){ s.getTracks().forEach(t=>t.stop()); SHR.on=false; return; }
    const mt=shMime(), r=new MediaRecorder(s,mt?{mimeType:mt,audioBitsPerSecond:64000}:undefined); SHR.r=r; SHR.s=s; SHR.t0=Date.now();
    r.ondataavailable=e=>{ if(e.data&&e.data.size) SHR.ch.push(e.data); };
    r.onstop=()=>{ s.getTracks().forEach(t=>t.stop()); SHR.on=false; const d=(Date.now()-SHR.t0)/1000; if(d<.5||!SHR.ch.length){ toast("按住久一點再放開"); shMicUi(); return; } const b=new Blob(SHR.ch,{type:r.mimeType||mt||"audio/mp4"}); if(ui.shRec&&ui.shRec.url) try{ URL.revokeObjectURL(ui.shRec.url); }catch(e){} ui.shRec={id:SHR.id,blob:b,url:URL.createObjectURL(b),d:Math.min(5,Math.round(d*10)/10)}; render(); };
    r.start(); shMicUi(); SHR.tm=setTimeout(shRecStop,SH_REC); clearInterval(SHR.iv); SHR.iv=setInterval(()=>{ const el=document.getElementById("shTm"); if(el) el.textContent="0:0"+Math.min(5,Math.floor((Date.now()-SHR.t0)/1000)); },200);
  }catch(e){ SHR.on=false; toast("要允許使用麥克風才能喊"); shMicUi(); } }
function shRecStop(){ SHR.up=true; clearTimeout(SHR.tm); clearInterval(SHR.iv); if(SHR.r&&SHR.r.state==="recording") try{ SHR.r.stop(); }catch(e){} }
function shMicUi(){ const b=document.getElementById("shMic"); if(!b) return; b.classList.toggle("rec",!!(SHR.r&&SHR.r.state==="recording")); const s=b.querySelector("b"); if(s) s.textContent=b.classList.contains("rec")?"放開送出錄音":"按住喊"; const tm=document.getElementById("shTm"); if(tm&&!b.classList.contains("rec")) tm.textContent="按住"; }
document.addEventListener("pointerdown",e=>{ const b=e.target.closest&&e.target.closest("#shMic"); if(!b) return; e.preventDefault(); shRecStart(b.dataset.id); },true);
["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,()=>{ if(SHR.on) shRecStop(); },true));
document.addEventListener("contextmenu",e=>{ if(e.target.closest&&e.target.closest("#shMic")) e.preventDefault(); },true);
/* ---------- 畫面 ---------- */
function shHero(ep,big,me){ const on=ep.st==="on"; return `<div class="ea-hero sh2-h${big?"":" s"}"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><button class="ea-i" data-a="shInfo" aria-label="玩法">ⓘ</button>
  <div class="ea-ttl"><div class="ea-ep">${on?`<i></i>${me?"錄影中":"播出中"}`:"已播出"} · ${esc(ep.title)}</div><h1>沈默中的吶喊</h1></div></div>`; }
function shRow(ep,me){ const O=ep.rd.ord, cur=ep.st==="on"?shTurn(ep):-1;
  return `<div class="sh2-ch">${O.map((m,i)=>{ const h=ep.rd.h[m], st=h?"done":i===cur?"cur":(ep.st!=="on"||shSkip(ep,i))?"sk":""; return `${i?`<span class="ln${h||st==="sk"?" ok":""}"></span>`:""}<div class="n ${st}">${st==="cur"?`<span class="hp"></span>`:""}${eaAvS(m,40)}<small>${m===me?"你":esc(vsName(m))}</small></div>`; }).join("")}</div>`; }
const shWave=`<span class="sh2-wv">${[10,22,30,16,26,12,28,18,8,24,14].map((h,i)=>`<i style="height:${h}px;-webkit-animation-delay:${i*.07}s;animation-delay:${i*.07}s"></i>`).join("")}</span>`;
function shHearCard(ep,hd,who,lim){ if(!hd) return `<div class="sh2-card"><small>前面的人都沒聽清楚…</small><b class="q">（一片安靜）</b></div>`;
  if(!hd.a) return `<div class="sh2-card"><small>${esc(vsName(hd.by))} 隔著耳機喊</small><b class="q">「${esc(hd.t)}」</b></div>`;
  const k=ep.id+"_"+who, n=shHearN(k), left=lim?Math.max(0,SH_HEAR-n):9;
  return `<div class="sh2-card"><small>${esc(vsName(hd.by))} 隔著耳機喊</small>${shWave}<button class="sh2-play" data-a="shHear" data-id="${ep.id}" data-u="${esc(hd.a)}" data-k="${esc(k)}" data-lim="${lim?1:""}" ${left?"":"disabled"}>${left?`▶ 聽${lim?`（剩 ${left} 次）`:""}`:"聽完了"}</button></div>`; }
function shMicHtml(ep){ const R=ui.shRec&&ui.shRec.id===ep.id?ui.shRec:null;
  return R?`<div class="sh2-got"><button class="sh2-play" data-a="shMine" data-u="${esc(R.url)}">▶ 聽我喊的（${R.d} 秒）</button><button class="sh2-re" data-a="shRe">重錄</button></div>`
    :`<div class="sh2-mic"><button id="shMic" data-id="${ep.id}"><span>喊！</span><b>按住喊</b></button><small>最多 5 秒・耳機音樂很大聲，她可能聽不清楚</small></div>`; }
/* 12/25 她說太雜、玩不懂：輪到自己時改成一步一頁（聽 → 猜 → 喊 → 確認），第一棒：題目 → 喊 → 確認，最後一棒：聽 → 猜 */
function shGame(ep,me,i){ const R=ep.rd, O=R.ord, n=O.length, first=i===0, last=i===n-1, hd=first?null:shHeard2(ep,i), nx=O[i+1], rec=ui.shRec&&ui.shRec.id===ep.id?ui.shRec:null;
  const ST=first?["word","shout"]:last?["hear","guess"]:["hear","guess","shout"], cur0=(ui.shSt&&ui.shSt.id===ep.id&&ST.includes(ui.shSt.s))?ui.shSt.s:ST[0], s=rec&&!last?"shout":cur0, idx=ST.indexOf(s);
  const k=ep.id+"_"+me, used=shHearN(k), left=Math.max(0,SH_HEAR-used), g=(ui.shG||{})[ep.id]||"";
  const again=left&&hd&&hd.a?`<button class="sh2g-sub lk" data-a="shHear" data-id="${ep.id}" data-u="${esc(hd.a)}" data-k="${esc(k)}" data-lim="1">再聽一次（剩 ${left} 次）</button>`:"";
  let m="";
  if(s==="word") m=`<div class="sh2g-k">題目・只有你看得到</div><div class="sh2g-word">${esc(R.w)}</div><button class="sh2g-big" data-a="shStep" data-id="${ep.id}" data-v="shout">下一步</button>`;
  else if(s==="hear"){ const hp=`<div class="sh2g-hp"><span class="arc"></span><span class="cup l"></span><span class="cup r"></span></div>`;
    m=!hd?`<div class="sh2g-k">前面的人都沒聽清楚…</div><div class="sh2g-h">一片安靜</div>${hp}<button class="sh2g-big" data-a="shStep" data-id="${ep.id}" data-v="guess">下一步</button>`
      :!hd.a?`<div class="sh2g-k">${esc(vsName(hd.by))} 隔著耳機喊給你</div><div class="sh2g-word sm">「${esc(hd.t)}」</div><button class="sh2g-big" data-a="shStep" data-id="${ep.id}" data-v="guess">下一步</button>`
      :`<div class="sh2g-k">${esc(vsName(hd.by))} 隔著耳機喊給你</div><div class="sh2g-h">戴上耳機聽聽看</div>${hp}${shWave}
        ${used?`<button class="sh2g-big" data-a="shStep" data-id="${ep.id}" data-v="guess">下一步</button>${again}`:`<button class="sh2g-big" data-a="shHear" data-id="${ep.id}" data-u="${esc(hd.a)}" data-k="${esc(k)}" data-lim="1">▶ 聽</button><div class="sh2g-sub">只能聽 ${SH_HEAR} 次</div>`}`; }
  else if(s==="guess") m=`<div class="sh2g-k">你聽到的是…</div><div class="sh2g-h">題目是什麼？</div><input id="shG2" data-id="${ep.id}" class="sh2g-in" maxlength="20" autocomplete="off" placeholder="輸入你猜的" value="${esc(g)}">
      ${last?`<button class="sh2g-big" data-a="shSend2" data-id="${ep.id}">送出答案</button>`:`<button class="sh2g-big" data-a="shStep" data-id="${ep.id}" data-v="shout">下一步</button>`}${again}`;
  else if(!rec) m=`${eaAvS(nx,64)}<div class="sh2g-h" style="margin-top:14px">喊給 ${esc(vsName(nx))}</div><div class="sh2g-k" style="margin-top:6px">${first?`把題目「${esc(R.w)}」喊出來`:`把你猜的「${esc(g)}」喊出來`}</div>
      <button id="shMic" class="sh2g-mic" data-id="${ep.id}"><span>喊！</span></button><div class="sh2g-tm" id="shTm">按住</div><div class="sh2g-sub">放開就停・最多 5 秒</div>`;
  else m=`<div class="sh2g-k">錄好了</div><div class="sh2g-h">要喊這個給 ${esc(vsName(nx))} 嗎？</div><button class="sh2g-big gh" data-a="shMine" data-u="${esc(rec.url)}">▶ 聽我喊的（${rec.d} 秒）</button>
      <div class="sh2g-row"><button data-a="shRe">重錄</button><button class="on" data-a="shSend2" data-id="${ep.id}">送出</button></div>`;
  return `<main class="page ea sh2g"><div class="sh2g-tp"><button class="eag-x" data-a="back" aria-label="關閉">✕</button><span>第 ${i+1} 棒・共 ${n} 棒</span><span class="sp"></span></div>
    <div class="sh2g-dots">${ST.map((x,j)=>`<i class="${j<=idx?"on":""}"></i>`).join("")}</div><div class="sh2g-mid">${m}</div><p class="sh2-dl">這一棒${vsLeft(shDl(ep,i))}</p></main>`; }
function shPage(ep,mid){ const me=mid&&ep.rd.ord.includes(mid)?mid:null, R=ep.rd, O=R.ord, on=ep.st==="on", cur=on?shTurn(ep):-1, em=myEmail(); let body="";
  if(!on){ const r=ep.res||{}, fg=Object.values(R.fg||{}), fy=fg.filter(x=>shOk(ep,x.g)).length, myG=(R.fg||{})[em];
    body=`<div class="ea-res sh2-res"><small>題目</small><b class="w">${esc(R.w)}</b><span class="${r.ok?"y":"n"}">${r.ok?"傳話成功！":"傳話失敗…"}</span></div>
      <div class="sh2-list">${O.map((m,i)=>{ const h=R.h[m]; return `<div class="it">${eaAvS(m,36)}<span class="t"><b>${esc(vsName(m))}</b>${h?`${i>0?`<small class="${shOk(ep,h.g)?"y":"n"}">猜「${esc(h.g||"")}」</small>`:`<small>第一棒</small>`}`:`<small>沒聽清楚</small>`}</span>${h&&h.a?`<button class="sh2-play sm" data-a="shRaw" data-u="${esc(h.a)}">▶ 原音</button>`:h&&h.t?`<em>「${esc(h.t)}」</em>`:""}</div>`; }).join("")}</div>
      ${fg.length?`<p class="maf2-wait">跟著猜的粉絲 ${fg.length} 位・猜對 ${fy} 位${myG?`・你猜「${esc(myG.g)}」${shOk(ep,myG.g)?" 猜對了！":""}`:""}</p>`:""}
      <button class="ea-cta sh2-cta" data-a="vsAir" data-id="${ep.id}">▶ 看這集</button>`; }
  else if(me){ const i=O.indexOf(me), mine=R.h[me], last=i===O.length-1, hd=i>0?shHeard2(ep,i):null;
    if(mine) body=`<div class="ea-sec">你傳好了</div><div class="sh2-card"><small>${i>0?`你猜「${esc(mine.g||"")}」`:"你看到的題目"}</small>${i===0?`<b class="q">${esc(R.w)}</b>`:""}${mine.a?`<button class="sh2-play" data-a="shMine" data-u="${esc(mine.a)}">▶ 聽我喊的</button>`:""}</div><p class="maf2-wait">答案收工才公布</p>`;
    else if(shSkip(ep,i)) body=`<p class="maf2-wait">這一棒時間到了，下一棒會聽到你前面那句</p>`;
    else if(i!==cur) body=`<div class="sh2-card"><small>戴上耳機等一下</small><b class="q sm">你是第 ${i+1} 棒</b></div><p class="maf2-wait">輪到你會通知你</p>`;
    else return shGame(ep,me,i);
    if(false) body=`${i===0?`<div class="ea-sec">題目</div><div class="sh2-card top"><small>只有你看得到</small><b class="q big">${esc(R.w)}</b></div>`:`<div class="ea-sec">你聽到</div>${shHearCard(ep,hd,me,true)}<div class="sh2-lb">你覺得題目是？</div><input id="shG2" class="maf2-in" maxlength="20" autocomplete="off" placeholder="輸入你猜的" value="${esc((ui.shG||{})[ep.id]||"")}">`}
      ${last?"":`<div class="sh2-lb">${i===0?`把題目喊給 ${esc(vsName(O[i+1]))}`:`再喊給 ${esc(vsName(O[i+1]))}`}</div>${shMicHtml(ep)}`}
      <button class="ea-cta sh2-cta" data-a="shSend2" data-id="${ep.id}">${last?"送出答案":"喊出去"}</button><p class="sh2-dl">這一棒${vsLeft(shDl(ep,i))}</p>`; }
  else { const myG=(R.fg||{})[em], cast=vsIsCast(ep), hd=cur>0?shHeard2(ep,cur):null;
    body=`<div class="ea-sec">現在傳到</div>${cur===0?`<div class="sh2-card"><small>${esc(vsName(O[0]))} 正在看題目</small><b class="q sm">……</b></div>`:cur>0?`<div class="sh2-live"><b>${hd?`${esc(vsName(hd.by))} 喊給 ${esc(vsName(O[cur]))}`:`${esc(vsName(O[cur]))} 正在聽`}</b>${shHearCard(ep,hd,"fan",false)}</div>`:""}
      ${em&&!cast?(myG?`<p class="maf2-wait">你猜「${esc(myG.g)}」・收工公布</p>`:`<div class="sh2-lb">你覺得題目是？（一人一次）</div><input id="shF2" class="maf2-in" maxlength="20" autocomplete="off" placeholder="輸入你猜的"><button class="ea-cta sh2-cta" data-a="shFan2" data-id="${ep.id}">送出</button>`):""}
      <p class="maf2-wait">收工後播出整條傳話，聽大家怎麼聽錯</p>`; }
  return `<main class="page ea sh2">${shHero(ep,!me||!on,me)}${shRow(ep,me)}${body}${vsDemoBar(ep)}<div style="height:40px"></div></main>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='sh']"); if(!t||!/^sh(Info|Hear|Mine|Raw|Re|Send2|Fan2|Step)$/.test(t.dataset.a)) return; e.stopImmediatePropagation();
  const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id), s=session()||{};
  if(a==="shInfo"){ ask("大家排成一排、戴著耳機傳話。\n第一棒看題目，按住「喊」把題目喊給下一棒。\n下一棒隔著耳機只能聽 2 次，猜題目、再喊給下一棒。\n最後一棒猜對就傳話成功。",()=>{},{ok:"知道了",title:"沈默中的吶喊"}); return; }
  if(a==="shStep"){ const gi=document.getElementById("shG2"); if(gi){ const v=gi.value.trim(); if(!v){ toast("先輸入你猜的"); return; } (ui.shG=ui.shG||{})[id]=v; } ui.shSt={id,s:t.dataset.v}; shStop(); render(); try{ window.scrollTo(0,0); }catch(x){} return; }
  if(a==="shHear"&&document.querySelector(".sh2g")){ const k=t.dataset.k; if(shHearN(k)>=SH_HEAR) return; shHearAdd(k); shMuffle(t.dataset.u,null); setTimeout(()=>{ render(); const m=document.querySelector(".sh2g"); if(m) m.classList.add("pl"); },30); return; }
  if(a==="shHear"){ if(t.classList.contains("on")){ shStop(); return; } const k=t.dataset.k; if(t.dataset.lim&&shHearN(k)>=SH_HEAR) return; if(t.dataset.lim) shHearAdd(k); shMuffle(t.dataset.u,t); setTimeout(()=>{ if(t.dataset.lim){ const n=Math.max(0,SH_HEAR-shHearN(k)); t.textContent=n?`▶ 聽（剩 ${n} 次）`:"聽完了"; if(!n) t.disabled=true; } t.classList.add("on"); },10); return; }
  if(a==="shMine"||a==="shRaw"){ if(t.classList.contains("on")){ shStop(); return; } shMuffle(t.dataset.u,t,true); return; }
  if(a==="shRe"){ ui.shRec=null; render(); return; }
  if(!ep||!ep.rd||ep.st!=="on") return;
  if(a==="shFan2"){ const em=myEmail(), g=((document.getElementById("shF2")||{}).value||"").trim(); if(!em||vsIsCast(ep)||(ep.rd.fg||{})[em]) return; if(!g){ toast("先輸入你猜的題目"); return; }
    shSave(id,x=>{ x.rd.fg=x.rd.fg||{}; if(x.rd.fg[em]) return false; x.rd.fg[em]={g,ts:Date.now()}; }); setTimeout(()=>render(),30); return; }
  if(a==="shSend2"){ const me=vsMe(ep)||(String(id).startsWith("demo_")&&ep.rd.ord[0]), O=ep.rd.ord, i=O.indexOf(me); if(i<0||shTurn(ep)!==i) return; const last=i===O.length-1, g=i>0?(((document.getElementById("shG2")||{}).value||"").trim()||((ui.shG||{})[id]||"").trim()):null, R=ui.shRec&&ui.shRec.id===id?ui.shRec:null;
    if(i>0&&!g){ toast("先猜題目"); return; } if(!last&&!R){ toast("先按住「喊」錄一句"); return; } if(g&&!isAdminAcct()&&typeof banBlock==="function"&&banBlock(g)) return;
    const go=async()=>{ let url=null;
      if(R){ toast("傳送中…"); try{ url=await hbImgUrl(`sh_${id}_${me}_${Date.now()}.${/webm/.test(R.blob.type)?"webm":"m4a"}`,R.blob); }catch(x){} if(!url){ if(HB_ON&&HB.tok&&!String(id).startsWith("demo_")){ toast("錄音沒有傳上去，再試一次"); return; } url=await new Promise(ok=>{ const fr=new FileReader(); fr.onload=()=>ok(fr.result); fr.onerror=()=>ok(null); fr.readAsDataURL(R.blob); }); } if(!url) return; }
      const h={...(i>0?{g}:{}),...(url?{a:url,d:R.d}:{}),ts:Date.now()};
      shSave(id,x=>{ if(x.rd.h[me]||shTurn(x)!==i) return false; x.rd.h[me]=h; });
      if(!last) vsPushMid(ep,O[i+1],`輪到你了：${vsName(me)} 隔著耳機喊給你`); ui.shRec=null; ui.shSt=null; if(ui.shG) delete ui.shG[id]; setTimeout(()=>render(),30); };
    if(last) ask("送出就不能改了",go,{danger:false,ok:"送出"}); else go(); return; }
},true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="shG2"&&e.target.dataset.id) (ui.shG=ui.shG||{})[e.target.dataset.id]=e.target.value; });
window.addEventListener("hashchange",()=>{ shStop(); });
