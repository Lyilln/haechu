/* =========================================================
   演唱會音樂節奏遊戲
   ・管理員在 FOC 幫每首歌上傳音樂（存在這支手機的 IndexedDB），App 自動抓節拍（BPM、第一拍）
   ・應援詞：管理員先打好「一行一句」，播歌時在該喊的地方點一下，時間就記下來
   ・演唱會中，藝人在燈控台按播放 → 燈海裡的粉絲 3 秒後一起從同一秒開始
   ・畫面：音符從上面掉下來；← → 是揮應援棒（往那個方向滑），中間黃色的應援詞是點一下
   ・正式版接上 Firebase 後，音樂檔放雲端，每支手機才會自動下載
   ========================================================= */
const getTracks=()=>S.get(K.tracks,{});
const rgLv=()=>S.get(K.rgLv,"normal");
const DEMO_TRACK={name:"Starlight Beat",bpm:120,offset:.5,dur:64,demo:true};
function trackOf(sid){
  if(sid==="demo"){ const lc=liveConcert()||(ui.lsDemo&&ui.lsDemo.endTs>Date.now()?ui.lsDemo:null); const g=groupOf((lc||{}).gid)||groupOf(ui.rgDemoG)||GROUPS[0];
    const ms=grpMembers(g.id).map(id=>MEMBERS[id].name);
    const words=[g.name+"！",...ms.map(n=>n+"！"),"사랑해！","♡ "+g.name+" ♡"], chant=[]; for(let b=8,i=0;b<116;b+=8,i++) chant.push({t:DEMO_TRACK.offset+b*.5,text:words[i%words.length]});
    return {...DEMO_TRACK,chant}; }
  return getTracks()[sid]||null;
}
const trackName=sid=>{ if(sid==="demo") return DEMO_TRACK.name; const s=songOf(sid); return (s&&s.title)||songName(s); };   /* 只給歌名，不帶團名（畫面上都會自己加《》） */
let auCtx=null; const auBuf={};
function audioCtx(){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(e){}   // iPhone 靜音開關打開也能聽到
  if(!auCtx){ auCtx=sfxCtx||new AC(); sfxCtx=auCtx; } if(auCtx.state!=="running"&&auCtx.state!=="closed"){ try{ auCtx.resume(); }catch(e){} } return auCtx; }
let rgMedia=null, silentURL=null;
function mediaEl(){ if(!rgMedia){ rgMedia=document.createElement("audio"); rgMedia.playsInline=true; rgMedia.setAttribute("playsinline",""); rgMedia.setAttribute("webkit-playsinline",""); rgMedia.preload="auto";
    rgMedia.style.cssText="position:fixed;left:-20px;top:-20px;width:2px;height:2px;opacity:0;pointer-events:none"; document.body.appendChild(rgMedia); } return rgMedia; }
function silentWav(){ if(silentURL) return silentURL; const n=2205, ab=new ArrayBuffer(44+n*2), v=new DataView(ab), w=(o,t)=>{ for(let i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+n*2,true); w(8,"WAVE"); w(12,"fmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,22050,true); v.setUint32(28,44100,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,n*2,true);
  return silentURL=URL.createObjectURL(new Blob([ab],{type:"audio/wav"})); }
/* iPhone 規定：聲音要在「手指點下去的那一刻」先播過一次，之後才能自動播 */
function mediaUnlock(){ const m=mediaEl(); try{ if(!m.paused) return; if(!m.dataset.sid) m.src=silentWav(); const tok=m._u=Math.random(); m.muted=true; const p=m.play(); const done=()=>{ if(m._u!==tok) return; m.pause(); m.muted=false; m._u=0; }; if(p&&p.then) p.then(done).catch(()=>{ if(m._u===tok){ m.muted=false; m._u=0; } }); else done(); }catch(e){} }
function mediaPlay(m){ m._u=0; m.muted=false; return m.play(); }
async function demoBlob(){ if(memBlobs.au_demo) return memBlobs.au_demo; const b=await trackBuffer("demo"); if(!b) return null; return memBlobs.au_demo=await compactWav(b); }
async function mediaLoad(sid){ const m=mediaEl(); if(m.dataset.sid===sid) return m; const blob=sid==="demo"?await demoBlob():await auGet(sid); if(!blob) return null;
  if(m._url) URL.revokeObjectURL(m._url); m._url=URL.createObjectURL(blob); m.src=m._url; m.dataset.sid=sid; try{ m.load(); }catch(e){}
  await new Promise(r=>{ const t=setTimeout(r,5000); m.onloadedmetadata=()=>{ clearTimeout(t); r(); }; }); return m; }
function mediaStop(){ if(rgMedia){ try{ rgMedia.pause(); }catch(e){} } }
function mediaDur(blob){ return new Promise(res=>{ const v=document.createElement("video"), u=URL.createObjectURL(blob); let done=false; const fin=x=>{ if(done) return; done=true; URL.revokeObjectURL(u); res(x); };
  v.preload="metadata"; v.playsInline=true; v.muted=true; v.onloadedmetadata=()=>fin(isFinite(v.duration)?v.duration:0); v.onerror=()=>fin(0); setTimeout(()=>fin(0),8000); v.src=u; }); }
function audioUnlock(){ mediaUnlock(); const c=audioCtx(); if(!c) return; try{ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); }catch(e){} }
const decodeAu=(c,ab)=>new Promise((res,rej)=>{ try{ const p=c.decodeAudioData(ab,res,rej); if(p&&p.then) p.then(res,rej); }catch(e){ rej(e); } });
async function trackBuffer(sid){
  if(auBuf[sid]) return auBuf[sid]; const c=audioCtx(); if(!c) return null; if(sid!=="demo"&&(getTracks()[sid]||{}).media) return null;
  if(sid==="demo") return auBuf[sid]=await demoSong();
  const blob=await auGet(sid); if(!blob) return null; auTrim(Object.keys(auBuf).pop()||"-");   /* 解開的歌一首約 60MB：最多留兩首 */
  return auBuf[sid]=await decodeAu(c,await blob.arrayBuffer());
}
/* 示範曲：App 自己合成的 64 秒節拍（不需要上傳） */
async function demoSong(){
  const sr=22050, d=DEMO_TRACK.dur, OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, oc=new OC(1,sr*d,sr), spb=60/DEMO_TRACK.bpm, o=DEMO_TRACK.offset;
  const out=oc.createGain(); out.gain.value=.8; out.connect(oc.destination);
  const noise=oc.createBuffer(1,sr*.2,sr); { const ch=noise.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1; }
  const chords=[[261.6,329.6,392],[196,246.9,293.7],[220,261.6,329.6],[174.6,220,261.6]], nb=Math.floor((d-o-1)/spb);
  const env=(g,t,v,a,len)=>{ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+len); };
  for(let b=0;b<nb;b++){ const t=o+b*spb, ch=chords[(b/4|0)%4];
    { const os=oc.createOscillator(), g=oc.createGain(); os.frequency.setValueAtTime(150,t); os.frequency.exponentialRampToValueAtTime(45,t+.12); env(g,t,.9,.005,.26); os.connect(g); g.connect(out); os.start(t); os.stop(t+.3); }
    { const s=oc.createBufferSource(), f=oc.createBiquadFilter(), g=oc.createGain(), tt=t+spb/2; s.buffer=noise; f.type="highpass"; f.frequency.value=7000; env(g,tt,.22,.003,.07); s.connect(f); f.connect(g); g.connect(out); s.start(tt); s.stop(tt+.09); }
    if(b%2===1){ const s=oc.createBufferSource(), f=oc.createBiquadFilter(), g=oc.createGain(); s.buffer=noise; f.type="bandpass"; f.frequency.value=1500; env(g,t,.5,.003,.16); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t+.18); }
    if(b%4===0) ch.forEach(fq=>{ const os=oc.createOscillator(), g=oc.createGain(); os.type="triangle"; os.frequency.value=fq; env(g,t,.06,.05,spb*4-.05); os.connect(g); g.connect(out); os.start(t); os.stop(t+spb*4); });
    [0,1].forEach(k=>{ const tt=t+k*spb/2, os=oc.createOscillator(), g=oc.createGain(); os.frequency.value=ch[(b*2+k)%3]*2; env(g,tt,.05,.01,spb/2-.02); os.connect(g); g.connect(out); os.start(tt); os.stop(tt+spb/2); });
  }
  return await new Promise((res,rej)=>{ oc.oncomplete=e=>res(e.renderedBuffer); const p=oc.startRendering(); if(p&&p.then) p.then(res,rej); });
}
/* 把聲音存成小一點的 WAV（單聲道 22kHz），影片或大檔就不用整個存起來 */
/* 演唱會音樂放 R2（不用 Supabase）：上傳的手機傳上去；粉絲手機第一次用到時下載，存在自己手機，之後不再下載 */
async function auR2Put(sid,blob){ if(!blob||blob.size>45*1024*1024||!MEDIA_URL||!HB_ON||!HB.tok||sbxOn()) return null; const id="au_"+sid+"_"+Date.now().toString(36);
  for(let i=0;i<3;i++){ try{ const r=await fetch(MEDIA_URL+"/media/"+encodeURIComponent(id),{method:"PUT",headers:{Authorization:"Bearer "+HB.tok,"Content-Type":blob.type||"audio/wav"},body:blob}); if(r.ok||r.status===409) return MEDIA_URL+"/media/"+encodeURIComponent(id); if(r.status===401) await hbRefresh(); }catch(e){} await new Promise(r=>setTimeout(r,1500*(i+1))); } return null; }
function auShare(sid,blob){ auR2Put(sid,blob).then(u=>{ if(!u) return; try{ localStorage.setItem("au_u_"+sid,u); }catch(e){} const T=getTracks(); if(!T[sid]) return; T[sid]={...T[sid],url:u}; S.set(K.tracks,T); }); }
const AU_DL={};
async function auGet(sid){ let b=null; try{ b=await MDB.get("au_"+sid); }catch(e){} const u=(getTracks()[sid]||{}).url; if(b&&(!u||MDB_AU_URL(sid)===u)) return b; if(!u) return b;
  if(!AU_DL[sid]) AU_DL[sid]=(async()=>{ try{ const r=await fetch(u); if(!r.ok) return b; const nb=await r.blob(); try{ await MDB.put("au_"+sid,nb,true); localStorage.setItem("au_u_"+sid,u); }catch(e){} return nb; }catch(e){ return b; } finally{ delete AU_DL[sid]; } })();
  return AU_DL[sid]; }
const MDB_AU_URL=sid=>{ try{ return localStorage.getItem("au_u_"+sid)||""; }catch(e){ return ""; } };
/* 之前只存在管理員手機的歌：打開 App 時補傳一次 */
setTimeout(async()=>{ try{ if(!isAdminAcct()||!MEDIA_URL) return; const T=getTracks(); for(const sid of Object.keys(T)){ if(T[sid].url||sid==="demo") continue; const b=await MDB.get("au_"+sid); if(b) auShare(sid,b); } }catch(e){} },8000);
async function compactWav(buf){
  const sr=22050, len=Math.ceil(buf.duration*sr), OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, oc=new OC(1,len,sr), src=oc.createBufferSource(); src.buffer=buf; src.connect(oc.destination); src.start(0);
  const out=await new Promise((res,rej)=>{ oc.oncomplete=e=>res(e.renderedBuffer); const p=oc.startRendering(); if(p&&p.then) p.then(res,rej); });
  const d=out.getChannelData(0), ab=new ArrayBuffer(44+d.length*2), v=new DataView(ab), w=(o,str)=>{ for(let i=0;i<str.length;i++) v.setUint8(o+i,str.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+d.length*2,true); w(8,"WAVE"); w(12,"fmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,d.length*2,true);
  for(let i=0;i<d.length;i++){ const x=Math.max(-1,Math.min(1,d[i])); v.setInt16(44+i*2,x<0?x*32768:x*32767,true); }
  return new Blob([ab],{type:"audio/wav"});
}
/* 自動抓節拍：把音量的「突然變大」畫成一條線，找出最整齊的拍子（85–170 BPM）跟第一拍的位置 */
function analyzeBeats(buf){
  const sr=buf.sampleRate, hop=Math.round(sr*.0116), a=buf.getChannelData(0), b=buf.numberOfChannels>1?buf.getChannelData(1):null, n=Math.floor(a.length/hop), env=new Float32Array(n);
  let prev=0; for(let i=0;i<n;i++){ let e=0; const s=i*hop; for(let j=0;j<hop;j+=2){ const v=b?(a[s+j]+b[s+j])*.5:a[s+j]; e+=v*v; } e=Math.sqrt(e/(hop/2)); env[i]=Math.max(0,e-prev); prev=e; }
  const fps=sr/hop;
  const score=bpm=>{ const P=fps*60/bpm; let best=-1, ph=0; for(let p=0;p<P;p+=1){ let s=0, c=0; for(let x=p;x<n;x+=P){ s+=env[Math.round(x)]||0; c++; } s/=c; if(s>best){ best=s; ph=p; } } return {s:best,ph}; };
  let bb=120, bs=-1; for(let bpm=85;bpm<=170;bpm+=1){ const r=score(bpm); if(r.s>bs){ bs=r.s; bb=bpm; } }
  let fb=bb, fs=-1, fph=0; for(let bpm=bb-1;bpm<=bb+1;bpm+=.05){ const r=score(bpm); if(r.s>fs){ fs=r.s; fb=bpm; fph=r.ph; } }
  const P=60/fb; let off=fph/fps; while(off-P>=0) off-=P;
  return {bpm:Math.round(fb*100)/100,offset:Math.round(off*1000)/1000,dur:buf.duration};
}
function buildNotes(tr,lv){
  if(!tr.bpm) return (tr.chant||[]).map(c=>({t:c.t,type:"c",text:c.text}));
  const spb=60/tr.bpm, step=lv==="easy"?2:1, ch=(tr.chant||[]).map(c=>({t:c.t,type:"c",text:c.text})), notes=[...ch];
  let d=-1; for(let k=4;;k+=step){ const t=tr.offset+k*spb; if(t>tr.dur-1) break; if(ch.some(c=>Math.abs(c.t-t)<.3)) continue; notes.push({t,type:"s",d}); d=-d; }
  return notes.sort((x,y)=>x.t-y.t);
}

/* ---------- 遊戲本體 ---------- */
async function rgStart({sid,at,mode}){
  rgStop(); const tr=trackOf(sid); if(!tr) return;
  chantStop(); const cb=document.getElementById("chant"); if(cb){ cb.hidden=true; cb.innerHTML=""; }
  const st=ui.rg={key:sid+"@"+at,sid,tr,mode,notes:buildNotes(tr,rgLv()),i:0,zero:performance.now()+(at-Date.now()),score:0,combo:0,max:0,p:0,g:0,m:0,ended:false,fx:[]};
  const w=document.createElement("div"); w.id="rgW"; w.className="rg-w m-"+mode;
  w.innerHTML=`<canvas id="rgCv"></canvas>
    <div class="rg-hud"><div class="rg-song"><b>♪ ${esc(trackName(sid))}</b><i><u id="rgProg"></u></i></div><div class="rg-sc"><b id="rgScore">0</b><small id="rgCombo"></small></div><button class="rg-x" data-a="rgQuit" aria-label="離開">${XI}</button></div>
    <p class="rg-tip" id="rgTip"><span>← 往左滑</span><span>點一下喊</span><span>往右滑 →</span></p>
    <p class="rg-cd" id="rgCd"></p><em class="rg-j" id="rgJ"></em><b class="rg-shout" id="rgShout"></b><p class="rg-msg" id="rgMsg"></p>`;
  document.body.appendChild(w); document.body.classList.add("rg-on"); rgInput(w); requestAnimationFrame(rgLoop);
  let buf=null; try{ buf=await trackBuffer(sid); }catch(e){}
  if(ui.rg!==st) return; const c=audioCtx();
  if(buf&&c){ const lat=(c.outputLatency||0)+(c.baseLatency||0), startIn=(st.zero-performance.now())/1000;
    const src=c.createBufferSource(); src.buffer=buf; st.an=rgAnalyser(c,src);
    if(startIn>=0) src.start(c.currentTime+startIn); else if(-startIn<buf.duration) src.start(0,-startIn); st.src=src; st.zero+=lat*1000; }
  else if(!(await rgMediaStart(st))){ const m=document.getElementById("rgMsg"); if(m) m.innerHTML=`這支手機上讀不到這首歌的音樂，請管理員重新上傳一次 <button class="rg-snd" data-a="sndTest" data-v="${st.sid}">聲音測試</button>`; }
}
async function rgMediaStart(st){
  const m=await mediaLoad(st.sid); if(!m) return false; if(ui.rg!==st) return true;
  const go=async()=>{ if(ui.rg!==st||st.ended) return; const t=(performance.now()-st.zero)/1000; try{ m.currentTime=Math.max(0,t); await mediaPlay(m); st.media=m; }catch(e){ st.needTap=true; const el=document.getElementById("rgMsg"); if(el) el.textContent="點一下畫面開始播放音樂"; } };
  const wait=st.zero-performance.now(); if(wait>0) setTimeout(go,wait); else go(); setTimeout(()=>rgVerify(st),Math.max(0,wait)+1500); return true;
}
async function rgVerify(st){ if(ui.rg!==st||st.ended||st.needTap) return; const m=st.media; if(m&&!m.paused&&m.currentTime>.1) return;
  const el=document.getElementById("rgMsg"); if(el) el.innerHTML=`放不出聲音，先跟著音符玩 <button class="rg-snd" data-a="sndTest" data-v="${st.sid}">聲音測試</button>`; }
function rgStop(){ const st=ui.rg; if(st&&st.src){ try{ st.src.stop(); }catch(e){} } if(st&&st.media) mediaStop(); ui.rg=null; document.body.classList.remove("rg-on"); const w=document.getElementById("rgW"); if(w) w.remove(); }
function rgInput(w){
  let p=null;
  w.addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; e.preventDefault(); const st=ui.rg; if(st&&st.needTap){ st.needTap=false; const m=mediaEl(); try{ m.currentTime=Math.max(0,(performance.now()-st.zero)/1000); mediaPlay(m).then(()=>{ st.media=m; const el=document.getElementById("rgMsg"); if(el) el.textContent=""; }).catch(()=>{}); }catch(err){} }
    p={x:e.clientX,y:e.clientY,t:performance.now(),used:false}; },{passive:false});
  w.addEventListener("pointermove",e=>{ if(!p||p.used) return; const dx=e.clientX-p.x; if(Math.abs(dx)>=26){ p.used=true; rgHit("swipe",dx<0?-1:1,performance.now()-30); } });
  const up=e=>{ if(!p) return; if(!p.used&&Math.abs(e.clientX-p.x)<22&&Math.abs(e.clientY-p.y)<30) rgHit("tap",0,p.t); p=null; };
  w.addEventListener("pointerup",up); w.addEventListener("pointercancel",()=>{ p=null; });
}
function rgHit(kind,dir,tp){
  const st=ui.rg; if(!st||st.ended) return; const now=(tp-st.zero)/1000;
  if(kind==="swipe"){ try{ onSwingMove(60); const el=layer.querySelector(".concert-ls"); if(el&&el._ls) el._ls.set("rv",dir*.35); }catch(e){} }
  let best=null, bd=1; for(let i=st.i;i<st.notes.length;i++){ const n=st.notes[i]; if(n.t-now>.25) break; if(n.r) continue; if((kind==="tap")!==(n.type==="c")) continue; const d=Math.abs(n.t-now); if(d<bd){ bd=d; best=n; } }
  if(!best||bd>.2) return;
  let j=bd<=.085?"Perfect":"Good"; if(kind==="swipe"&&best.d!==dir) j="Good";
  best.r=j==="Perfect"?"p":"g"; st[best.r]++; st.combo++; st.max=Math.max(st.max,st.combo); st.score+=(j==="Perfect"?100:50)+Math.min(st.combo,50)*2;
  const W=(document.getElementById("rgCv")||{}).clientWidth||innerWidth; st.fx.push({x:best.type==="c"?W*.5:best.d<0?W*.2:W*.8,t:now,c:best.type==="c"?"#FDE68A":j==="Perfect"?"#FFFFFF":"#F9A8D4"});
  if(best.type==="c"){ const s=document.getElementById("rgShout"); if(s){ s.textContent=best.text; s.classList.remove("go"); void s.offsetWidth; s.classList.add("go"); } }
  rgJudge(j);
}
function rgJudge(j){ const st=ui.rg, e=document.getElementById("rgJ"); if(e){ e.textContent=j; e.className="rg-j "+j.toLowerCase(); void e.offsetWidth; e.classList.add("pop"); }
  const s=document.getElementById("rgScore"), c=document.getElementById("rgCombo"); if(s&&st) s.textContent=fmt(st.score); if(c&&st) c.textContent=st.combo>1?st.combo+" COMBO":""; }
const rr=(x,a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
/* 頻譜（11/17，自己寫，不用 audioMotion：它是 AGPL 授權）
   ・音樂先經過分析器再出去，聲音一模一樣；只有音樂是「整首先解碼」的那條路才有（iPhone 上最穩）
   ・畫在判定線下面那塊空地，顏色跟著全場應援棒的燈色，透明度壓低，不搶音符的戲
   ・手機開「減少動態效果」就不畫 */
function rgAnalyser(c,src){ try{ const an=c.createAnalyser(); an.fftSize=2048; an.smoothingTimeConstant=.8; src.connect(an); an.connect(c.destination); an._d=new Uint8Array(an.frequencyBinCount); an._sr=c.sampleRate; return an; }catch(e){ src.connect(c.destination); return null; } }
function rgSpec(x,st,W,H){ const an=st.an; if(!an||AN.rm()) return; an.getByteFrequencyData(an._d);
  const N=36, x0=W*.06, x1=W*.94, gap=3, bw=(x1-x0-gap*(N-1))/N, base=H*.95, top=H*.84, mh=base-top, hz=an._sr/an.fftSize, col=SEA.color||"#C7AEFF";
  if(st.specCol!==col){ st.specCol=col; const m=/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(col)||[0,"c7","ae","ff"]; st.specRGB=[1,2,3].map(i=>parseInt(m[i],16)).join(","); }
  for(let i=0;i<N;i++){ const f0=50*Math.pow(240,i/N), f1=50*Math.pow(240,(i+1)/N); let v=0, k=0;
    for(let b=Math.max(1,Math.floor(f0/hz)),e=Math.max(b+1,Math.ceil(f1/hz));b<e&&b<an._d.length;b++){ v+=an._d[b]; k++; }
    const a=k?Math.pow(v/k/255,1.6):0, h=Math.max(2,a*mh); x.fillStyle=`rgba(${st.specRGB},${.18+a*.32})`; rr(x,x0+i*(bw+gap),base-h,bw,h,Math.min(2,bw/2)); x.fill(); } }
function rgLoop(){
  const st=ui.rg, cv=document.getElementById("rgCv"); if(!st||!cv) return;
  if(st.mode==="concert"&&!layer.querySelector(".concert2")){ rgStop(); return; }
  if(st.media&&!st.media.paused){ const z=performance.now()-st.media.currentTime*1000; if(Math.abs(z-st.zero)>35) st.zero=z; }   // 跟著影片的時間走
  const now=(performance.now()-st.zero)/1000;
  for(let i=st.i;i<st.notes.length;i++){ const n=st.notes[i]; if(n.t>now-.2) break; if(!n.r){ n.r="m"; st.m++; st.combo=0; rgJudge("Miss"); } }
  while(st.i<st.notes.length&&st.notes[st.i].r&&st.notes[st.i].t<now-.5) st.i++;
  const cd=document.getElementById("rgCd"); if(cd){ const s=Math.ceil(-now); cd.textContent=now<0&&s<=3?s:""; }
  const pg=document.getElementById("rgProg"); if(pg) pg.style.width=Math.max(0,Math.min(100,now/st.tr.dur*100))+"%";
  const tip=document.getElementById("rgTip"); if(tip&&now>8) tip.classList.add("off");
  const dpr=Math.min(2,devicePixelRatio||1), W=cv.clientWidth, H=cv.clientHeight; if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  const x=cv.getContext("2d"); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H);
  const JY=H*.74, TOP=H*.13, SPD=(JY-TOP)/1.5, LX={L:W*.2,C:W*.5,R:W*.8};
  x.textAlign="center"; x.textBaseline="middle";
  for(const k of ["L","C","R"]){ const g=x.createLinearGradient(0,TOP,0,JY); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(1,k==="C"?"rgba(253,230,138,.35)":"rgba(255,255,255,.25)"); x.strokeStyle=g; x.lineWidth=2; x.beginPath(); x.moveTo(LX[k],TOP); x.lineTo(LX[k],JY); x.stroke(); }
  rgSpec(x,st,W,H);
  x.strokeStyle="rgba(255,255,255,.3)"; x.lineWidth=2; x.beginPath(); x.moveTo(W*.05,JY); x.lineTo(W*.95,JY); x.stroke();
  for(const k of ["L","R"]){ x.strokeStyle=k==="L"?"rgba(249,168,212,.95)":"rgba(196,181,253,.95)"; x.lineWidth=3; x.beginPath(); x.arc(LX[k],JY,25,0,6.283); x.stroke(); }
  x.strokeStyle="rgba(253,230,138,.9)"; x.lineWidth=3; rr(x,W*.5-46,JY-19,92,38,19); x.stroke();
  for(let i=st.i;i<st.notes.length;i++){ const n=st.notes[i], dt=n.t-now; if(dt>1.7) break; if(n.r==="p"||n.r==="g") continue;
    const y=JY-dt*SPD, a=n.r==="m"?Math.max(0,1-(now-n.t)*2.5):Math.min(1,(1.7-dt)*3); if(a<=0) continue; x.globalAlpha=a;
    if(n.type==="c"){ x.font="900 15px sans-serif"; const tw=Math.min(W*.56,x.measureText(n.text).width+30); x.fillStyle="#FDE68A"; x.shadowColor="rgba(253,230,138,.8)"; x.shadowBlur=14; rr(x,W*.5-tw/2,y-18,tw,36,18); x.fill(); x.shadowBlur=0; x.fillStyle="#5B21B6"; x.fillText(n.text,W*.5,y+1,tw-18); }
    else { const lx=n.d<0?LX.L:LX.R, col=n.d<0?"244,114,182":"167,139,250", g=x.createRadialGradient(lx,y,2,lx,y,24); g.addColorStop(0,"#fff"); g.addColorStop(.5,`rgba(${col},1)`); g.addColorStop(1,`rgba(${col},0)`); x.fillStyle=g; x.beginPath(); x.arc(lx,y,24,0,6.283); x.fill(); x.fillStyle="#fff"; x.font="900 17px sans-serif"; x.fillText(n.d<0?"←":"→",lx,y+1); }
    x.globalAlpha=1; }
  st.fx=st.fx.filter(f=>now-f.t<.4); for(const f of st.fx){ const p=(now-f.t)/.4; x.globalAlpha=1-p; x.strokeStyle=f.c; x.lineWidth=5*(1-p)+1; x.beginPath(); x.arc(f.x,JY,26+p*34,0,6.283); x.stroke(); } x.globalAlpha=1;
  if(now>st.tr.dur+.3&&!st.ended){ rgFinish(); return; }
  if(!st.ended) requestAnimationFrame(rgLoop);
}
function rgFinish(stopped){
  const st=ui.rg; if(!st||st.ended) return; st.ended=true; if(st.src){ try{ st.src.stop(); }catch(e){} } if(st.media) mediaStop();
  const tot=st.notes.length||1, played=st.p+st.g+st.m, acc=(st.p+st.g*.6)/Math.max(1,stopped?played:tot), gr=acc>=.95?"S":acc>=.85?"A":acc>=.7?"B":"C";
  const best=S.get(K.rgBest,{}), nb=st.score>(best[st.sid]||0); if(nb&&!stopped){ best[st.sid]=st.score; S.set(K.rgBest,best); }
  const w=document.getElementById("rgW"); if(!w) return;
  const box=document.createElement("div"); box.className="rg-res";
  box.innerHTML=`<small>${stopped?"藝人停止了這首歌":"演出結束"}</small><b class="rg-gr g${gr}">${gr}</b><strong>${fmt(st.score)}</strong>${nb&&!stopped?'<em>NEW BEST ✨</em>':""}
    <div class="rg-st"><span><i>Perfect</i>${st.p}</span><span><i>Good</i>${st.g}</span><span><i>Miss</i>${st.m}</span><span><i>最高連擊</i>${st.max}</span></div>
    <div class="rg-rb">${st.mode==="preview"?`<button class="btn btn-soft" data-a="rgClose">關閉</button><button class="btn btn-main" data-a="rgAgain" data-v="${st.sid}">再玩一次</button>`:`<button class="btn btn-main" data-a="rgClose">回到燈海</button>`}</div>`;
  w.appendChild(box); if(gr==="S") confetti(innerWidth/2,innerHeight*.4,{cols:["#FDE68A","#FBBF24","#F9A8D4","#C084FC","#FFFFFF"]});
}
function demoConcert(sid){ const g=sid!=="demo"&&songOf(sid)?songOf(sid).gid:coreStickGroup(); ui.rgDemoG=g; ui.lsDemo={id:"demo",demo:true,gid:g,title:"示範演唱會",startTs:Date.now(),endTs:Date.now()+15*60e3}; trackBuffer(sid); concertOn(); lsCtl({play:{sid,at:Date.now()+4000}}); }
function rgClose(){ const st=ui.rg; if(st) ui.rgQuit=st.key; rgStop(); }
/* 演唱會裡：藝人按播放就開始、按停止就結束 */
function rgSync(){
  const ls=lightsea(), p=ls&&ls.play, st=ui.rg;
  if(p&&p.ia===false){ const iv0=document.getElementById("ccInv"); if(iv0) iv0.hidden=true; return; }
  if(p){ const tr=trackOf(p.sid); if(tr&&p.at+tr.dur*1000>Date.now()){ const key=p.sid+"@"+p.at; if(ui.rgQuit===key||(st&&st.key===key)) return; ui.rgInv={sid:p.sid,at:p.at}; const iv=document.getElementById("ccInv"); if(iv) iv.hidden=false; return; } }
  { const iv=document.getElementById("ccInv"); if(iv&&!p) iv.hidden=true; }
  if(st&&st.mode==="concert"&&!st.ended&&(!p||st.key!==p.sid+"@"+p.at)) rgFinish(true);
}
