/* ===== 12/21 新一季的「等級評價」改成音遊（像 Rhythm Hive）=====
   ・第 2 季起（s.rg 或 s.prev）：不交表演影片，改玩一次音遊，等級照分數排 A～F
   ・歌：管理員在後台上傳，上傳時自動照節奏排好音符（大家玩的是同一份譜）
   ・只有一次：按開始就先寫一筆紀錄；玩的途中每幾秒存一次分數，App 被關掉也留著當時的分數
   ・4 軌、往下掉、有長按音符；PERFECT／GREAT／GOOD／MISS
   ・iPhone 靜音開關打開也聽得到：用 <audio> 播，不用 Web Audio 播 */
const SVRG="daisuki_sv_rg";
const svRgOn=s=>!!s&&(s.demo?!!svRgSong(s):!!(s.rg||s.prev));
const svRgSong=s=>{ const R=S.get(SVRG,{})||{}; return (s&&!s.demo&&R[s.id])||R.next||null; };
const svRgMine=(s,me)=>s&&me?(s.demo?(((ui.svDemoSt||{}).lv||{}).kind==="rg"?ui.svDemoSt.lv:null):svStages("r1","lv").find(x=>x.tid===me.id&&x.kind==="rg"))||null:null;
const PRH_J=[[.05,"PERFECT",1],[.09,"GREAT",.7],[.13,"GOOD",.3]], PRH_TR=1.5;
const prhFmt=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,",");

/* ---- 譜：從音檔自動排（低音／中音／高音的變化量抓重拍，再分到 4 軌）---- */
async function prhChart(buf){
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  const ab=await new Promise((ok,no)=>{ try{ const p=ctx.decodeAudioData(buf,ok,no); if(p&&p.then) p.then(ok,no); }catch(e){ no(e); } });
  try{ ctx.close(); }catch(e){}
  const sr=ab.sampleRate, n=ab.length, ch=[...Array(ab.numberOfChannels)].map((_,i)=>ab.getChannelData(i)), H=512, F=Math.floor(n/H);
  const aL=1-Math.exp(-2*Math.PI*160/sr), aM=1-Math.exp(-2*Math.PI*2200/sr);
  const eL=new Float32Array(F), eM=new Float32Array(F), eH=new Float32Array(F); let l=0,m=0;
  for(let f=0;f<F;f++){ let sl=0,sm=0,sh=0; for(let i=f*H,e=i+H;i<e;i++){ let x=0; for(let c=0;c<ch.length;c++) x+=ch[c][i]; x/=ch.length; l+=aL*(x-l); m+=aM*(x-m); sl+=l*l; sm+=(m-l)*(m-l); sh+=(x-m)*(x-m); } eL[f]=Math.log(1+sl*50); eM[f]=Math.log(1+sm*50); eH[f]=Math.log(1+sh*80); }
  const on=new Float32Array(F), bd=new Uint8Array(F);
  for(let f=1;f<F;f++){ const a=Math.max(0,eL[f]-eL[f-1]), b=Math.max(0,eM[f]-eM[f-1])*.85, c=Math.max(0,eH[f]-eH[f-1])*.7; on[f]=a+b+c; bd[f]=a>=b&&a>=c?0:b>=c?1:2; }
  const W=Math.round(.5*sr/H), dt=H/sr, cand=[]; let sum=0, sq=0;
  for(let f=0;f<F;f++){ sum+=on[f]; sq+=on[f]*on[f]; }
  const mean=sum/F, sd=Math.sqrt(Math.max(0,sq/F-mean*mean));
  for(let f=3;f<F-3;f++){ let lo=Math.max(0,f-W), hi=Math.min(F,f+W), s0=0; for(let k=lo;k<hi;k++) s0+=on[k]; const th=s0/(hi-lo)*1.35+sd*.35;
    if(on[f]>th&&on[f]>=on[f-1]&&on[f]>=on[f+1]&&on[f]>=on[f-2]&&on[f]>=on[f+2]) cand.push({t:f*dt,s:on[f],b:bd[f],f}); }
  const end=Math.min(n/sr,240)-1, pick=[]; cand.filter(x=>x.t>1.2&&x.t<end).sort((a,b)=>b.s-a.s).forEach(x=>{
    if(pick.some(y=>Math.abs(y.t-x.t)<.12)) return; if(pick.filter(y=>Math.abs(y.t-x.t)<.5).length>=2) return; pick.push(x); });   /* 最多每秒 4 顆 */
  pick.sort((a,b)=>a.t-b.t);
  const tot=eL.map((v,i)=>v+eM[i]+eH[i]), str=pick.map(x=>x.s).sort((a,b)=>a-b), big=str[Math.floor(str.length*.92)]||1e9;
  let hs=(pick.length*7)%97, prev=-1, prevT=-9; const out=[];
  pick.forEach((x,i)=>{ hs=(hs*1103515245+12345)&0x7fffffff;
    const pref=x.b===0?[1,2]:x.b===1?[0,1,2,3]:[0,3]; let lane=pref[hs%pref.length]; if(lane===prev&&x.t-prevT<.35) lane=(lane+1+(hs>>4)%3)%4;
    const nx=pick[i+1]?pick[i+1].t:end; let dur=0;
    if(nx-x.t>.75){ const p0=tot[x.f]; let k=x.f; while(k<F&&tot[k]>p0*.8&&(k-x.f)*dt<nx-x.t-.25) k++; const d=(k-x.f)*dt; if(d>=.5&&hs%3===0) dur=Math.min(d,2.5); }
    out.push([Math.round(x.t*1000),lane,Math.round(dur*1000)]);
    if(x.s>=big&&!dur&&nx-x.t>.3&&(i===0||x.t-pick[i-1].t>.3)) out.push([Math.round(x.t*1000),3-lane===lane?(lane+2)%4:3-lane,0]);   /* 特別重的拍：兩軌一起 */
    prev=lane; prevT=x.t; });
  return {chart:out,dur:Math.round(n/sr*1000)}; }

/* ---- 後台：上傳歌 ---- */
function svRgAdm(s){ if(!isAdminAcct()) return ""; const R=S.get(SVRG,{})||{}, key=s&&!s.demo&&svRgOn(s)&&(s.ph==="recruit"||s.ph==="r1")?s.id:"next", sg=R[key]||(key!=="next"?R.next:null), busy=ui.prhUpB;
  const lvDone=s&&key===s.id&&s.ph!=="recruit"&&!(s.reair1&&s.ph==="r1"&&!(s.grPub||{}).lv);
  return `<section class="card studio prh-adm"><b>等級評價・音遊歌曲</b><p class="ae-tip">${key==="next"?"下一季":"這一季"}的等級評價改成音遊：練習生只能玩一次，等級照分數排 A～F。上傳的歌會自動照節奏排好音符。</p>
    ${sg?`<div class="prh-as"><i>♪</i><div><b>${esc(sg.name||"未命名")}</b><small>${Math.round((sg.dur||0)/1000)} 秒・${(sg.chart||[]).length} 個音符</small></div></div>`:`<p class="ae-tip"><b>還沒上傳歌。</b>沒上傳的話，練習生會看到「歌曲還沒公布」，不能玩。</p>`}
    <div class="ls-btns">${lvDone?"":`<label class="btn btn-soft ${busy?"dis":""}">${busy?"分析中…":sg?"換一首歌":"上傳歌曲（mp3／m4a）"}<input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac" data-prhup="${esc(key)}" hidden ${busy?"disabled":""}></label>`}${sg?`<button class="btn btn-soft" data-a="prhTry">試玩一次（不算分）</button>`:""}</div></section>`; }
document.addEventListener("change",async e=>{ const i=e.target; if(!i||!i.dataset||!i.dataset.prhup) return; const f=i.files&&i.files[0], key=i.dataset.prhup; i.value=""; if(!f||!isAdminAcct()) return;
  const nm=(prompt("這首歌的歌名（練習生會看到）",f.name.replace(/\.[^.]+$/,""))||"").trim(); if(!nm) return;
  ui.prhUpB=1; render();
  try{ const buf=await f.arrayBuffer(), {chart,dur}=await prhChart(buf.slice(0)); if(chart.length<20){ toast("這首歌抓不到節奏，換一首試試"); return; }
    const blob=new Blob([buf],{type:f.type||"audio/mpeg"}), url=await hbImgUrl("svrg_"+Date.now().toString(36)+"."+((f.name.split(".").pop()||"mp3").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp3"),blob);
    const u=url||URL.createObjectURL(blob); if(!url) toast("沒有傳到雲端（只有這支手機能試玩）");
    await mkEdit(SVRG,v=>({v:{...(v&&typeof v==="object"?v:{}),[key]:{url:u,name:nm,chart,dur,ts:Date.now()}}}));
    toast(`歌上傳好了：${chart.length} 個音符`); }
  catch(err){ toast("這個檔案讀不出來，換 mp3 或 m4a 試試"); }
  finally{ ui.prhUpB=0; render(); } });

/* ---- 練習生的卡片 ---- */
function svRgCard(s,me){ const sg=svRgSong(s), mine=svRgMine(s,me), chk=`<div class="sv5-chk"><span class="ok">① 報名・選座位 ✓</span><span class="${mine?"ok":""}">② 導師面前表演（音遊）${mine?" ✓":""}</span><span>③ 開播公布等級</span></div>`;
  if(mine) return svCard5("你已經報名了",`坐在 ${me.seat||"?"} 號位・音遊玩過了`,`你的分數：<b>${prhFmt(mine.score)}</b>${mine.done?"":"（中途離開，照離開前的分數算）"}<br>開播當天導師照分數公布 A～F 等級。`,`<button disabled>只有一次機會，已經用掉了</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`);
  return svCard5("下一步",`在導師面前表演（音遊）`,`你坐在 ${me.seat||"?"} 號位。${sg?`跟著〈${esc(sg.name)}〉的節奏點掉下來的音符。`:""}<b>只有一次機會</b>，按開始後中途離開也算結束。招募截止前要玩，沒玩的人等級會很低。`,sg?`<button data-a="prhGo">開始音遊</button>`:`<button disabled>歌曲還沒公布</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`); }

/* ---- 遊戲 ---- */
const PRH={};
function prhOpen(mode){ const s=svSeason(), sg=svRgSong(s); if(!sg) return; const me=s?(svRecMe(s)||svMe(s)):null;
  if(mode==="real"&&svRgMine(s,me)){ toast("你已經玩過了"); return; }
  prhClose(); Object.assign(PRH,{mode,sg,me,sid:s&&s.id,demo:!!(s&&s.demo),notes:sg.chart.map(([t,l,d],i)=>({i,t:t/1000,l,d:d/1000,h:0,hd:0,tl:0})),sc:0,cb:0,mc:0,c:{PERFECT:0,GREAT:0,GOOD:0,MISS:0},st:"intro",held:{},fx:[],jt:null,lastSave:0,saved:false});
  const unit=PRH.notes.reduce((a,n)=>a+(n.d?2:1),0); PRH.unit=1e6/Math.max(1,unit);
  const el=document.createElement("div"); el.id="prh"; el.className="prh "+(svTheme()==="b"?"b":"g");
  el.innerHTML=`<canvas id="prhC"></canvas><div class="prh-hud"><div class="prh-top"><b class="prh-sc">0</b><span class="prh-nm">♪ ${esc(sg.name)}</span><i class="prh-pg"><i></i></i></div><div class="prh-j"><b></b><span></span></div></div>
    <div class="prh-ov" id="prhOv"><div class="prh-card"><small>PRODUCE DAY・等級評價</small><h2>${esc(sg.name)}</h2><p>音符掉到下面那條線時，點那一軌。<br>長的音符要按住到結束。</p>${mode==="real"?`<p class="prh-warn">只有一次機會，按開始後中途離開也算結束</p>`:`<p class="prh-tip">${mode==="try"?"試玩：不算分、不會存":"示範：不會存"}</p>`}<button class="prh-go" id="prhStart" disabled>載入中…</button><button class="prh-x" data-prh="x">${mode==="real"?"等一下再玩":"關閉"}</button></div></div>`;
  document.body.appendChild(el); document.documentElement.classList.add("prh-lock");
  const au=new Audio(); au.preload="auto"; au.playsInline=true; au.setAttribute("playsinline",""); PRH.au=au;
  const ready=()=>{ const b=document.getElementById("prhStart"); if(b&&PRH.st==="intro"){ b.disabled=false; b.textContent="開始"; } };
  (async()=>{ try{ let u=sg.url; if(/^https?:/.test(u)){ const r=await fetch(u); if(!r.ok) throw 0; u=URL.createObjectURL(await r.blob()); PRH.obj=u; } au.src=u; au.load(); au.addEventListener("canplaythrough",ready,{once:true}); setTimeout(ready,4000); }catch(e){ const b=document.getElementById("prhStart"); if(b) b.textContent="歌載不下來，等一下再試"; } })();
  prhSize(); }
function prhSize(){ const c=document.getElementById("prhC"); if(!c) return; const d=Math.min(2,window.devicePixelRatio||1); PRH.W=innerWidth; PRH.H=innerHeight; c.width=PRH.W*d; c.height=PRH.H*d; PRH.d=d; }
addEventListener("resize",()=>{ if(document.getElementById("prh")) prhSize(); });
function prhClose(){ cancelAnimationFrame(PRH.raf); clearInterval(PRH.svI); try{ PRH.au&&PRH.au.pause(); }catch(e){} try{ PRH.obj&&URL.revokeObjectURL(PRH.obj); }catch(e){} const el=document.getElementById("prh"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); PRH.st="off"; }
/* 只有一次：按開始那一刻先寫一筆（分數 0），之後每 4 秒更新 */
function prhSave(fin){ if(PRH.mode!=="real"||PRH.demo) return Promise.resolve(); const me=PRH.me, sid=PRH.sid; if(!me||!sid) return Promise.resolve();
  const row={kind:"rg",score:Math.round(PRH.sc),cnt:{...PRH.c},mc:PRH.mc,done:fin?1:0,song:PRH.sg.name};
  return mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===sid&&x.ph==="r1"&&x.mk==="lv"&&x.tid===me.id&&!x.del);
    if(i>=0){ if(L[i].kind!=="rg") return false; if(L[i].done&&!fin) return false; if((L[i].score||0)>row.score&&!fin) return false; L[i]={...L[i],...row,ets:Date.now()}; }
    else L.push({id:"st"+Date.now().toString(36),sid,ph:"r1",mk:"lv",tid:me.id,email:me.email,ts:Date.now(),...row});
    return {v:L}; }).catch(()=>{}); }
function prhBegin(){ const au=PRH.au; if(!au||PRH.st!=="intro") return;
  if(PRH.mode==="real"){ const s=svSeason(); if(svRgMine(s,PRH.me)){ toast("你已經玩過了"); prhClose(); render(); return; } prhSave(false); }
  const p=au.play(); if(p&&p.then) p.then(()=>{ au.pause(); au.currentTime=0; }).catch(()=>{}); else { au.pause(); }   /* iPhone：要在按下去那一下先解鎖聲音 */
  document.getElementById("prhOv").innerHTML=`<div class="prh-cd" id="prhCd">3</div>`; PRH.st="cd";
  let n=3; const tk=setInterval(()=>{ n--; const c=document.getElementById("prhCd"); if(!c){ clearInterval(tk); return; } if(n>0){ c.textContent=n; c.style.animation="none"; void c.offsetWidth; c.style.animation=""; return; } clearInterval(tk); document.getElementById("prhOv").innerHTML=""; document.getElementById("prhOv").classList.add("off");
    PRH.st="play"; PRH.t0=performance.now(); PRH.at=0; PRH.atT=PRH.t0; try{ au.currentTime=0; }catch(e){} const q=au.play(); if(q&&q.catch) q.catch(()=>{});
    PRH.svI=setInterval(()=>{ if(PRH.st==="play") prhSave(false); },4000); prhLoop(); },800);
  prhLoop(); }
/* 歌的時間：audio.currentTime 跳得很粗，用 performance.now() 補中間 */
function prhTime(){ const au=PRH.au, now=performance.now(); if(!au||PRH.st!=="play") return PRH.lt||0; const a=au.currentTime;
  if(a!==PRH.at){ PRH.at=a; PRH.atT=now; } let t=au.paused?a:PRH.at+(now-PRH.atT)/1000; if(PRH.lt!=null&&t<PRH.lt&&PRH.lt-t<.08) t=PRH.lt; PRH.lt=t; return t; }
function prhJudge(n,dt,tail){ const a=Math.abs(dt); let j=null; for(const x of PRH_J){ if(a<=x[0]){ j=x; break; } } return j; }
function prhHit(j,lane,tail){ const nm=j?j[1]:"MISS"; PRH.c[nm]++; if(j){ PRH.sc+=PRH.unit*j[2]; PRH.cb++; PRH.mc=Math.max(PRH.mc,PRH.cb); } else PRH.cb=0;
  PRH.jt={nm,cb:PRH.cb,t:performance.now()}; if(j) PRH.fx.push({l:lane,t:performance.now(),k:nm}); }
function prhLaneOf(x){ const W=PRH.W, w=Math.min(W*.9,520), L=(W-w)/2; const l=Math.floor((x-L)/(w/4)); return l<0||l>3?-1:l; }
function prhDown(lane,id){ if(PRH.st!=="play"||lane<0) return; const t=prhTime(); PRH.held[id]=lane; PRH.pr=PRH.pr||{}; PRH.pr[lane]=performance.now();
  const n=PRH.notes.find(n=>!n.h&&n.l===lane&&Math.abs(n.t-t)<=.16); if(!n) return; const j=prhJudge(n,n.t-t); n.h=1; if(!j){ prhHit(null,lane); n.tl=n.d?2:0; return; } prhHit(j,lane); if(n.d){ n.hd=1; n.hid=id; } }
function prhUp(id){ const lane=PRH.held[id]; delete PRH.held[id]; if(PRH.st!=="play"||lane==null) return; const t=prhTime();
  PRH.notes.forEach(n=>{ if(n.hd&&n.hid===id&&!n.tl){ n.hd=0; const e=n.t+n.d; if(t>=e-.18) { n.tl=1; prhHit(PRH_J[t>=e-.1?0:1],lane); } else { n.tl=2; prhHit(null,lane); } } }); }
function prhEnd(){ if(PRH.st!=="play") return; PRH.st="end"; clearInterval(PRH.svI); try{ PRH.au.pause(); }catch(e){} prhSave(true).then(()=>{ try{ render(); }catch(e){} });
  const tot=PRH.notes.reduce((a,n)=>a+(n.d?2:1),0), fc=PRH.c.MISS===0, ap=fc&&PRH.c.GREAT===0&&PRH.c.GOOD===0, ov=document.getElementById("prhOv"); ov.classList.remove("off");
  ov.innerHTML=`<div class="prh-card prh-res"><small>${PRH.mode==="real"?"表演結束":"試玩結束"}</small>${ap?`<em class="prh-badge">ALL PERFECT</em>`:fc?`<em class="prh-badge">FULL COMBO</em>`:""}<h2>${prhFmt(PRH.sc)}</h2><div class="prh-cnt">${["PERFECT","GREAT","GOOD","MISS"].map(k=>`<span class="k${k[0]}"><b>${PRH.c[k]}</b>${k}</span>`).join("")}</div><p>最高連擊 <b>${PRH.mc}</b>／${tot}</p>${PRH.mode==="real"?`<p class="prh-tip">分數存好了。開播當天導師照分數公布 A～F 等級。</p>`:""}<button class="prh-go" data-prh="x">完成</button></div>`; }
function prhLoop(){ cancelAnimationFrame(PRH.raf); const c=document.getElementById("prhC"); if(!c) return; const g=c.getContext("2d"), d=PRH.d, W=PRH.W, H=PRH.H; g.setTransform(d,0,0,d,0,0);
  const t=PRH.st==="play"?prhTime():0, now=performance.now();
  /* 背景：舞台、聚光燈 */
  const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#0B0718"); bg.addColorStop(.6,"#1A0F33"); bg.addColorStop(1,"#2A1340"); g.fillStyle=bg; g.fillRect(0,0,W,H);
  const beat=PRH.st==="play"?Math.max(0,1-((t*2)%1)*2):0;
  for(let k=0;k<3;k++){ const x=W*(.2+.3*k)+Math.sin(now/1700+k*2)*W*.08, sp=g.createLinearGradient(x,0,x,H*.8); sp.addColorStop(0,`rgba(${k===1?"236,180,255":"255,170,220"},${.16+beat*.06})`); sp.addColorStop(1,"rgba(255,170,220,0)"); g.fillStyle=sp; g.beginPath(); g.moveTo(x-8,0); g.lineTo(x+8,0); g.lineTo(x+W*.22,H*.8); g.lineTo(x-W*.22,H*.8); g.closePath(); g.fill(); }
  /* 軌道（近大遠小） */
  const w=Math.min(W*.9,520), L=(W-w)/2, cx=W/2, jy=H*.8, hy=H*.06, K=2.4, P=dd=>{ const s=1/(1+Math.max(-.2,dd)*K); return {s,y:hy+(jy-hy)*s}; }, X=(lx,s)=>cx+(lx-cx)*s;
  const pf=P(1.25), pn=P(-.05);
  g.fillStyle="rgba(10,6,24,.55)"; g.beginPath(); g.moveTo(X(L,pf.s),pf.y); g.lineTo(X(L+w,pf.s),pf.y); g.lineTo(X(L+w,pn.s),pn.y); g.lineTo(X(L,pn.s),pn.y); g.closePath(); g.fill();
  for(let i=0;i<=4;i++){ const lx=L+w*i/4; g.strokeStyle=i%4?"rgba(255,255,255,.12)":"rgba(255,200,240,.45)"; g.lineWidth=i%4?1:2; g.beginPath(); g.moveTo(X(lx,pf.s),pf.y); g.lineTo(X(lx,pn.s),pn.y); g.stroke(); }
  for(let i=0;i<4;i++){ const pr=PRH.pr&&PRH.pr[i], on=Object.values(PRH.held).includes(i); if(on||pr&&now-pr<160){ const a=on?.22:.22*(1-(now-pr)/160), lx=L+w*i/4; const lg=g.createLinearGradient(0,pf.y,0,jy); lg.addColorStop(0,"rgba(255,180,235,0)"); lg.addColorStop(1,`rgba(255,180,235,${a})`); g.fillStyle=lg; g.beginPath(); g.moveTo(X(lx,pf.s),pf.y); g.lineTo(X(lx+w/4,pf.s),pf.y); g.lineTo(X(lx+w/4,1),jy); g.lineTo(X(lx,1),jy); g.closePath(); g.fill(); } }
  /* 判定線 */
  g.fillStyle="rgba(255,255,255,.9)"; g.fillRect(L,jy-1.5,w,3); const jl=g.createLinearGradient(0,jy-14,0,jy+14); jl.addColorStop(0,"rgba(255,170,230,0)"); jl.addColorStop(.5,`rgba(255,170,230,${.35+beat*.25})`); jl.addColorStop(1,"rgba(255,170,230,0)"); g.fillStyle=jl; g.fillRect(L,jy-14,w,28);
  /* 音符 */
  const CL=["#FF8AD8","#B89CFF","#B89CFF","#FF8AD8"];
  if(PRH.st==="play"){ for(const n of PRH.notes){ if(!n.h&&t-n.t>.16){ n.h=1; prhHit(null,n.l); if(n.d) n.tl=2; }
      if(n.hd&&!n.tl&&t>=n.t+n.d){ n.hd=0; n.tl=1; prhHit(PRH_J[0],n.l); } } }
  for(let k=PRH.notes.length-1;k>=0;k--){ const n=PRH.notes[k], d0=(n.t-t)/PRH_TR, d1=(n.t+n.d-t)/PRH_TR; if(d0>1.3||d1<-.15) continue; if(n.h&&!n.d) continue; if(n.d&&n.tl) continue;
    const lx=L+w*n.l/4, pad=w/4*.08;
    if(n.d){ const a=P(Math.min(1.25,Math.max(n.hd?0:-.12,d0))), b=P(Math.min(1.25,d1)); if(b.y<a.y){ g.fillStyle=n.hd?"rgba(255,230,250,.85)":"rgba(255,170,230,.45)"; g.beginPath(); g.moveTo(X(lx+pad*2,a.s),a.y); g.lineTo(X(lx+w/4-pad*2,a.s),a.y); g.lineTo(X(lx+w/4-pad*2,b.s),b.y); g.lineTo(X(lx+pad*2,b.s),b.y); g.closePath(); g.fill(); } }
    if(n.h) continue; const p=P(d0), nh=16*p.s, x0=X(lx+pad,p.s), x1=X(lx+w/4-pad,p.s);
    const ng=g.createLinearGradient(0,p.y-nh/2,0,p.y+nh/2); ng.addColorStop(0,"#fff"); ng.addColorStop(1,CL[n.l]); g.fillStyle=ng; const r=Math.min(nh/2,6*p.s);
    g.beginPath(); g.moveTo(x0+r,p.y-nh/2); g.lineTo(x1-r,p.y-nh/2); g.quadraticCurveTo(x1,p.y-nh/2,x1,p.y); g.quadraticCurveTo(x1,p.y+nh/2,x1-r,p.y+nh/2); g.lineTo(x0+r,p.y+nh/2); g.quadraticCurveTo(x0,p.y+nh/2,x0,p.y); g.quadraticCurveTo(x0,p.y-nh/2,x0+r,p.y-nh/2); g.fill(); }
  /* 打到的光 */
  PRH.fx=PRH.fx.filter(f=>now-f.t<380); PRH.fx.forEach(f=>{ const a=(now-f.t)/380, x=L+w*(f.l+.5)/4, rr=w/8*(.6+a*1.1), rg=g.createRadialGradient(x,jy,0,x,jy,rr); rg.addColorStop(0,`rgba(255,255,255,${(1-a)*.9})`); rg.addColorStop(.4,`rgba(255,160,230,${(1-a)*.55})`); rg.addColorStop(1,"rgba(255,160,230,0)"); g.fillStyle=rg; g.beginPath(); g.arc(x,jy,rr,0,7); g.fill();
    g.strokeStyle=`rgba(255,255,255,${(1-a)*.8})`; g.lineWidth=2; g.beginPath(); g.arc(x,jy,w/10*(.4+a),0,7); g.stroke(); });
  /* 下方的按鍵 */
  for(let i=0;i<4;i++){ const x=L+w*(i+.5)/4, on=Object.values(PRH.held).includes(i); g.fillStyle=on?"rgba(255,190,240,.35)":"rgba(255,255,255,.06)"; g.beginPath(); g.arc(x,jy+H*.09,Math.min(w/10,34),0,7); g.fill(); g.strokeStyle="rgba(255,255,255,.28)"; g.lineWidth=1.5; g.stroke(); }
  /* 分數、判定、進度 */
  const sc=document.querySelector("#prh .prh-sc"); if(sc) sc.textContent=prhFmt(PRH.sc);
  const pg=document.querySelector("#prh .prh-pg i"); if(pg&&PRH.sg) pg.style.width=Math.min(100,t*1000/Math.max(1,PRH.sg.dur)*100)+"%";
  const J=document.querySelector("#prh .prh-j"); if(J&&PRH.jt&&PRH.jt.t!==PRH.jtS){ PRH.jtS=PRH.jt.t; J.className="prh-j on k"+PRH.jt.nm[0]; J.querySelector("b").textContent=PRH.jt.nm; J.querySelector("span").textContent=PRH.jt.cb>1?PRH.jt.cb+" COMBO":""; J.style.animation="none"; void J.offsetWidth; J.style.animation=""; }
  if(PRH.st==="play"){ const last=PRH.notes.reduce((a,n)=>Math.max(a,n.t+n.d),0); if(t>last+1.6||PRH.au.ended&&t>last) { prhEnd(); return; } }
  if(PRH.st==="play"||PRH.st==="cd"||PRH.st==="intro") PRH.raf=requestAnimationFrame(prhLoop); }
/* 觸控：多指，各自記哪一軌 */
document.addEventListener("touchstart",e=>{ if(!document.getElementById("prh")||PRH.st!=="play") return; if(e.target.closest&&e.target.closest(".prh-card,.prh-pz")) return; e.preventDefault(); for(const tc of e.changedTouches) prhDown(prhLaneOf(tc.clientX),"t"+tc.identifier); },{passive:false});
document.addEventListener("touchend",e=>{ if(!document.getElementById("prh")) return; for(const tc of e.changedTouches) prhUp("t"+tc.identifier); },{passive:false});
document.addEventListener("touchcancel",e=>{ if(!document.getElementById("prh")) return; for(const tc of e.changedTouches) prhUp("t"+tc.identifier); });
document.addEventListener("mousedown",e=>{ if(!document.getElementById("prh")||PRH.st!=="play"||PRH.tch) return; prhDown(prhLaneOf(e.clientX),"m"); });
document.addEventListener("mouseup",()=>{ if(document.getElementById("prh")) prhUp("m"); });
document.addEventListener("touchstart",()=>{ PRH.tch=1; },{passive:true,capture:true});
document.addEventListener("keydown",e=>{ if(!document.getElementById("prh")||e.repeat) return; const l="dfjk".indexOf(e.key); if(l>=0) prhDown(l,"k"+l); });
document.addEventListener("keyup",e=>{ if(!document.getElementById("prh")) return; const l="dfjk".indexOf(e.key); if(l>=0) prhUp("k"+l); });
/* 切到別的 App：歌停下來，回來可以繼續（分數已經先存了） */
document.addEventListener("visibilitychange",()=>{ if(!document.getElementById("prh")||PRH.st!=="play"||!document.hidden) return; PRH.st="pz"; try{ PRH.au.pause(); }catch(e){} Object.keys(PRH.held).forEach(prhUp); prhSave(false);
  const ov=document.getElementById("prhOv"); ov.classList.remove("off"); ov.innerHTML=`<div class="prh-card prh-pz"><small>暫停中</small><h2>${prhFmt(PRH.sc)}</h2><p>按繼續會從剛剛的地方接著播。</p><button class="prh-go" data-prh="re">繼續</button></div>`; });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#prh [data-prh],#prhStart,[data-a=\"prhGo\"],[data-a=\"prhTry\"]"); if(!b) return; e.stopPropagation();
  if(b.id==="prhStart"){ prhBegin(); return; }
  if(b.dataset.a==="prhTry"){ prhOpen("try"); return; }
  if(b.dataset.a==="prhGo"){ const s=svSeason(); prhOpen(s&&s.demo?"demo":"real"); return; }
  if(b.dataset.prh==="x"){ const fin=PRH.st==="end"; if(fin&&PRH.mode==="demo"){ ui.svDemoSt={...(ui.svDemoSt||{}),lv:{kind:"rg",score:Math.round(PRH.sc),done:1}}; } prhClose(); render(); return; }
  if(b.dataset.prh==="re"){ const ov=document.getElementById("prhOv"); ov.innerHTML=""; ov.classList.add("off"); PRH.st="play"; PRH.at=-1; const q=PRH.au.play(); if(q&&q.catch) q.catch(()=>{}); PRH.svI=PRH.svI||setInterval(()=>{ if(PRH.st==="play") prhSave(false); },4000); prhLoop(); } },true);
