/* ===== 12/21 新一季的「等級評價」改成音遊（像 Rhythm Hive）=====
   ・第 2 季起（s.rg 或 s.prev）：不交表演影片，改玩一次音遊，等級照分數排 A～F
   ・歌：管理員在後台上傳 → 自動抓 BPM 和第一拍，音符對齊到 16 分音符格子（大家玩的是同一份譜）
   ・只有一次：按開始那一刻先寫一筆紀錄；玩的途中每 4 秒存一次分數，App 被關掉也留著當時的分數
   ・4 軌往下掉、長按音符、同時按（雙押）；PERFECT／GREAT／GOOD／MISS，太早太晚標 FAST／SLOW
   ・開始前可以「對拍練習」（不算分）：藍牙耳機有延遲的人，練習完自動校正
   ・iPhone 靜音開關打開也聽得到：歌用 <audio> 播；打擊音才用 Web Audio（靜音時沒有也沒關係）
   ・畫面：舞台地板往前捲、跟著拍子閃的聚光燈、觀眾席燈海跟著歌的音量亮、軌道上的拍線、打中的爆光和碎光 */
const SVRG="daisuki_sv_rg";
const svRgOn=s=>!!s&&(s.demo?!!svRgSong(s):!!(s.rg||s.prev));
const svRgSong=s=>{ const R=S.get(SVRG,{})||{}; return (s&&!s.demo&&R[s.id])||R.next||null; };
const svRgMine=(s,me)=>s&&me?(s.demo?(((ui.svDemoSt||{}).lv||{}).kind==="rg"?ui.svDemoSt.lv:null):svStages("r1","lv").find(x=>x.tid===me.id&&x.kind==="rg"))||null:null;
const PRH_J=[[.045,"PERFECT",1],[.09,"GREAT",.7],[.135,"GOOD",.3]], PRH_SPD={slow:[1.9,"慢"],std:[1.45,"標準"],fast:[1.05,"快"]};
const prhFmt=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+$)/g,",");
const prhLs=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem("hc_prh_"+k); localStorage.setItem("hc_prh_"+k,String(v)); }catch(e){ return null; } };
const prhOff=()=>{ const v=parseFloat(prhLs("off")); return isFinite(v)?Math.max(-.3,Math.min(.4,v)):0; };
const prhRank=sc=>sc>=990000?"S+":sc>=950000?"S":sc>=900000?"A+":sc>=850000?"A":sc>=750000?"B":sc>=600000?"C":"D";

/* ---- 譜（12/21 Beatmap Studio）：先分析一次歌（prhAnalyze），再照難度排譜（prhGen）----
   ・分析：低／中／高三段音量的變化抓重音 → 自相關抓 BPM → 最小平方法對齊第一拍 → 音量曲線分主歌／副歌（強度 0～1）
   ・排譜照難度：能用的格子（EASY 四分、NORMAL 八分、HARD 十六分、SUPER HARD 十六分＋不在格子上的）、最短間隔、每秒最多幾顆、雙押、長按
   ・兩隻拇指：左手管 1、2 軌，右手管 3、4 軌；同一隻手兩顆之間一定留夠時間（EASY 0.45 秒 → SUPER HARD 0.11 秒），長按期間那隻手算忙，按不到的就不放
   ・副歌（強度高）音符比較多，主歌比較少 */
const PRH_DF={e:{n:"EASY",grid:4,gap:.36,per:2,th:.45,dbl:0,hold:.5},n:{n:"NORMAL",grid:2,gap:.2,per:3,th:.26,dbl:.05,hold:.34},h:{n:"HARD",grid:1,gap:.12,per:5,th:.17,dbl:.1,hold:.3},x:{n:"SUPER HARD",grid:0,gap:.09,per:7,th:.115,dbl:.18,hold:.28}};
async function prhAnalyze(buf){
  const AC=window.AudioContext||window.webkitAudioContext, ctx=new AC();
  const ab=await new Promise((ok,no)=>{ try{ const p=ctx.decodeAudioData(buf,ok,no); if(p&&p.then) p.then(ok,no); }catch(e){ no(e); } });
  try{ ctx.close(); }catch(e){}
  const sr=ab.sampleRate, n=ab.length, ch=[...Array(ab.numberOfChannels)].map((_,i)=>ab.getChannelData(i)), H=512, F=Math.floor(n/H), dt=H/sr;
  const aL=1-Math.exp(-2*Math.PI*160/sr), aM=1-Math.exp(-2*Math.PI*2200/sr);
  const eL=new Float32Array(F), eM=new Float32Array(F), eH=new Float32Array(F), rms=new Float32Array(F); let l=0,m=0;
  for(let f=0;f<F;f++){ let sl=0,sm=0,sh=0,sa=0; for(let i=f*H,e=i+H;i<e;i++){ let x=0; for(let c=0;c<ch.length;c++) x+=ch[c][i]; x/=ch.length; l+=aL*(x-l); m+=aM*(x-m); sl+=l*l; sm+=(m-l)*(m-l); sh+=(x-m)*(x-m); sa+=x*x; }
    eL[f]=Math.log(1+sl*50); eM[f]=Math.log(1+sm*50); eH[f]=Math.log(1+sh*80); rms[f]=Math.sqrt(sa/H); }
  const on=new Float32Array(F), bd=new Uint8Array(F);
  for(let f=1;f<F;f++){ const a=Math.max(0,eL[f]-eL[f-1]), b=Math.max(0,eM[f]-eM[f-1])*.85, c=Math.max(0,eH[f]-eH[f-1])*.7; on[f]=a+b+c; bd[f]=a>=b&&a>=c?0:b>=c?1:2; }
  let sum=0, sq=0; for(let f=0;f<F;f++){ sum+=on[f]; sq+=on[f]*on[f]; } const mean=sum/F, sd=Math.sqrt(Math.max(0,sq/F-mean*mean));
  /* BPM：自相關（70～180，偏好 88～145） */
  let best=0, bl=0; const l0=Math.round(60/180/dt), l1=Math.round(60/70/dt);
  for(let L=l0;L<=l1;L++){ let s=0; for(let f=L;f<F;f++) s+=on[f]*on[f-L]; const bpm=60/(L*dt), w=bpm>=88&&bpm<=145?1.12:1; s*=w/Math.sqrt(F-L); if(s>best){ best=s; bl=L; } }
  let per=bl*dt, bs=-1; for(let k=-20;k<=20;k++){ const p=bl*dt*(1+k*.0015); let s=0; for(let t=p;t<n/sr;t+=p){ const f=Math.round(t/dt); s+=Math.max(on[f]||0,on[f+1]||0,on[f-1]||0); } if(s>bs){ bs=s; per=p; } }
  let ph=0, ps=-1; for(let k=0;k<48;k++){ const p0=per*k/48; let s=0; for(let t=p0;t<n/sr;t+=per){ const f=Math.round(t/dt); s+=Math.max(on[f]||0,on[f+1]||0); } if(s>ps){ ps=s; ph=p0; } }
  const tOf=f=>{ const a=on[f-1]||0, b=on[f], c=on[f+1]||0, den=a-2*b+c, o=den<0?Math.max(-.5,Math.min(.5,(a-c)/(2*den))):0; return (f+o-.07)*dt; };
  { const pk=[]; for(let f=2;f<F-2;f++) if(on[f]>mean*2&&on[f]>=on[f-1]&&on[f]>on[f+1]) pk.push(f);
    for(let it=0;it<3;it++){ let n0=0,sx=0,sy=0,sxx=0,sxy=0; pk.forEach(f=>{ const t=tOf(f), k=Math.round((t-ph)/per); if(Math.abs(t-(ph+k*per))<per*.12){ n0++; sx+=k; sy+=t; sxx+=k*k; sxy+=k*t; } });
      if(n0<8) break; const dn=n0*sxx-sx*sx; if(!dn) break; const p2=(n0*sxy-sx*sy)/dn, q2=(sy-p2*sx)/n0; if(p2>per*.97&&p2<per*1.03){ per=p2; ph=q2; } }
    while(ph<0) ph+=per; while(ph>=per) ph-=per; }
  const step=per/4, W=Math.round(.5/dt), cand=[];
  for(let f=3;f<F-3;f++){ const lo=Math.max(0,f-W), hi=Math.min(F,f+W); let s0=0; for(let k=lo;k<hi;k++) s0+=on[k]; const th=s0/(hi-lo)*1.15+sd*.2;
    if(on[f]>th&&on[f]>=on[f-1]&&on[f]>=on[f+1]&&on[f]>=on[f-2]&&on[f]>=on[f+2]){ const tf=tOf(f), q=Math.round((tf-ph)/step), gt=ph+q*step, snap=Math.abs(gt-tf)<step*.42;
      cand.push({t:snap?gt:tf,q:snap?((q%4)+4)%4:-1,s:on[f]/(sd||1),b:bd[f],f}); } }
  const tot=new Float32Array(F); for(let f=0;f<F;f++) tot[f]=eL[f]+eM[f]+eH[f];
  /* 音量曲線（每 0.05 秒一格）＋強度（4 小節平滑，0～1：主歌低、副歌高） */
  const E=[], seg=Math.max(1,Math.round(.05/dt)); let mx=1e-6; for(let f=0;f<F;f+=seg){ let s=0; for(let k=f;k<Math.min(F,f+seg);k++) s+=rms[k]; E.push(s/seg); mx=Math.max(mx,s/seg); }
  const win=Math.max(4,Math.round(per*8/.05)), I=E.map((_,i)=>{ let s=0,c=0; for(let k=Math.max(0,i-win);k<Math.min(E.length,i+win);k++){ s+=E[k]; c++; } return s/c; });
  const iS=I.slice().sort((a,b)=>a-b), lo=iS[Math.floor(iS.length*.1)]||0, hi=iS[Math.floor(iS.length*.95)]||1, In=I.map(v=>Math.max(0,Math.min(1,(v-lo)/((hi-lo)||1))));
  const env=E.map(v=>String.fromCharCode(48+Math.round(Math.pow(v/mx,.7)*74))).join(""), int=In.map(v=>String.fromCharCode(48+Math.round(v*74))).join("");
  return {F,dt,tot,cand,per,ph,step,dur:n/sr,end:Math.min(n/sr,300)-1.2,bpm:Math.round(60/per*1e4)/1e4,env,int,In}; }
function prhGen(A,dk){ const D=PRH_DF[dk], {F,dt,tot,cand,step,end,In}=A, iAt=t=>In[Math.min(In.length-1,Math.max(0,Math.floor(t/.05)))]||0;
  const C=cand.filter(x=>x.t>1.5&&x.t<end&&(D.grid===0||x.q>=0&&x.q%D.grid===0)).map(x=>({...x,w:x.s*(.55+.9*iAt(x.t))*(x.q===0?1.3:x.q===2?1.1:1)}));
  const pick=[]; C.sort((a,b)=>b.w-a.w).forEach(x=>{ if(x.w<(dk==="e"?1.6:dk==="n"?1.15:dk==="h"?.8:.55)) return; if(pick.some(y=>Math.abs(y.t-x.t)<D.gap)) return; if(pick.filter(y=>Math.abs(y.t-x.t)<.5).length>=D.per) return; pick.push(x); });
  pick.sort((a,b)=>a.t-b.t);
  const ws=pick.map(x=>x.w).sort((a,b)=>a-b), big=ws[Math.floor(ws.length*(1-D.dbl))]||1e9;
  let sd=(pick.length*7919+F*31+dk.charCodeAt(0))>>>0; const rnd=()=>{ sd=(sd+0x6D2B79F5)>>>0; let t=sd; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };   /* 同一首歌每次排出來都一樣 */
  const busy=[-9,-9], lastL=[-1,-1], out=[];
  pick.forEach((x,i)=>{ const t=x.t, nx=pick[i+1]?pick[i+1].t:end, r1=rnd(), r2=rnd(), r3=rnd();
    const pref=x.b===0?[1,2]:x.b===1?[0,1,2,3]:[0,3]; let lane=r1<.35?Math.floor(r2*4):pref[Math.floor(r2*pref.length)], hand=lane<2?0:1;   /* 35% 隨機換軌，不要整段都在同一邊 */
    if(t-busy[hand]<D.th){ hand=1-hand; lane=hand===0?(lane===3?0:1):(lane===0?3:2); if(t-busy[hand]<D.th) return; }   /* 兩隻手都來不及就不放 */
    if(lane===lastL[hand]&&t-busy[hand]<D.th*1.6) lane=hand===0?1-lane:5-lane;   /* 同一軌連打太快就換旁邊那軌 */
    let dur=0; if(nx-t>.7&&D.hold){ const f0=Math.round(t/dt), p0=tot[f0]; let k=f0; while(k<F&&tot[k]>p0*.82&&(k-f0)*dt<nx-t-.25) k++; let d=Math.round((k-f0)*dt/step)*step; if(d>=.5&&r3<D.hold) dur=Math.min(d,dk==="e"?2:3); }
    out.push([Math.round(t*1000),lane,Math.round(dur*1000)]); busy[hand]=t+dur; lastL[hand]=lane;
    if(D.dbl&&x.w>=big&&!dur&&nx-t>.25&&t-busy[1-hand]>=D.th){ const l2=hand===0?(r1<.5?2:3):(r1<.5?0:1); out.push([Math.round(t*1000),l2,0]); busy[1-hand]=t; lastL[1-hand]=l2; } });
  return out; }
async function prhChart(buf){ const A=await prhAnalyze(buf), charts={}; Object.keys(PRH_DF).forEach(k=>{ charts[k]=prhGen(A,k); });
  return {charts,diff:"n",chart:charts.n,dur:Math.round(A.dur*1000),bpm:A.bpm,ph:Math.round(A.ph*1000),env:A.env,int:A.int}; }
const prhChartOf=(sg,dk)=>sg?((sg.charts||{})[dk||sg.diff||"n"]||sg.chart||[]):[];

/* ---- 後台：上傳歌 ---- */
function svRgAdm(s){ if(!isAdminAcct()) return ""; const R=S.get(SVRG,{})||{}, key=s&&!s.demo&&svRgOn(s)&&(s.ph==="recruit"||s.ph==="r1")?s.id:"next", sg=R[key]||(key!=="next"?R.next:null), busy=ui.prhUpB;
  const lvDone=s&&key===s.id&&s.ph!=="recruit"&&!(s.reair1&&s.ph==="r1"&&!(s.grPub||{}).lv);
  return `<section class="card studio prh-adm"><b>等級評價・音遊歌曲</b><p class="ae-tip">${key==="next"?"下一季":"這一季"}的等級評價改成音遊：練習生只能玩一次，等級照分數排 A～F。上傳的歌會自動抓拍子、排好音符。</p>
    ${sg?`<div class="prh-as"><i>♪</i><div><b>${esc(sg.name||"未命名")}</b><small>${Math.round((sg.dur||0)/1000)} 秒・${prhChartOf(sg).length} 個音符（${(PRH_DF[sg.diff||"n"]||PRH_DF.n).n}）${sg.bpm?`・BPM ${Math.round(sg.bpm)}`:""}</small></div></div>`:`<p class="ae-tip"><b>還沒上傳歌。</b>沒上傳的話，練習生會看到「歌曲還沒公布」，不能玩。</p>`}
    <div class="ls-btns">${lvDone?"":`<label class="btn btn-soft ${busy?"dis":""}">${busy?"分析中…":sg?"換一首歌":"上傳歌曲（mp3／m4a）"}<input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac" data-prhup="${esc(key)}" hidden ${busy?"disabled":""}></label>`}${sg?`<button class="btn btn-soft" data-a="prhStu" data-v="${esc(key)}">譜面工作室</button><button class="btn btn-soft" data-a="prhTry">試玩</button>`:""}</div></section>`; }
document.addEventListener("change",async e=>{ const i=e.target; if(!i||!i.dataset||!i.dataset.prhup) return; const f=i.files&&i.files[0], key=i.dataset.prhup; i.value=""; if(!f||!isAdminAcct()) return;
  const nm=((await askText("這首歌的歌名",f.name.replace(/\.[^.]+$/,""),{ph:"練習生會看到"}))||"").trim(); if(!nm) return;
  ui.prhUpB=1; render();
  try{ const buf=await f.arrayBuffer(), R=await prhChart(buf.slice(0)); if(prhChartOf(R).length<20){ toast("這首歌抓不到節奏，換一首試試"); return; }
    const blob=new Blob([buf],{type:f.type||"audio/mpeg"}), url=await hbImgUrl("svrg_"+Date.now().toString(36)+"."+((f.name.split(".").pop()||"mp3").toLowerCase().replace(/[^a-z0-9]/g,"")||"mp3"),blob);
    const u=url||URL.createObjectURL(blob); if(!url) toast("沒有傳到雲端（只有這支手機能試玩）");
    await mkEdit(SVRG,v=>({v:{...(v&&typeof v==="object"?v:{}),[key]:{url:u,name:nm,...R,ts:Date.now()}}}));
    toast(`歌上傳好了：BPM ${Math.round(R.bpm)}・四種難度都排好了`); try{ prhStudio(key); }catch(e){} }
  catch(err){ toast("這個檔案讀不出來，換 mp3 或 m4a 試試"); }
  finally{ ui.prhUpB=0; render(); } });

/* ---- 練習生的卡片 ---- */
function svRgCard(s,me){ const sg=svRgSong(s), mine=svRgMine(s,me), chk=`<div class="sv5-chk"><span class="ok">① 報名・選座位 ✓</span><span class="${mine?"ok":""}">② 導師面前表演（音遊）${mine?" ✓":""}</span><span>③ 開播公布等級</span></div>`;
  if(mine) return svCard5("你已經報名了",`坐在 ${me.seat||"?"} 號位・音遊玩過了`,`你的分數：<b>${prhFmt(mine.score)}</b>${mine.done?"":"（中途離開，照離開前的分數算）"}<br>開播當天導師照分數公布 A～F 等級。`,`<button disabled>只有一次機會，已經用掉了</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`);
  return svCard5("下一步",`在導師面前表演（音遊）`,`你坐在 ${me.seat||"?"} 號位。${sg?`跟著〈${esc(sg.name)}〉的節奏點掉下來的音符。`:""}<b>只有一次機會</b>，按開始後中途離開也算結束。開始前可以先做「對拍練習」，不算分。招募截止前要玩，沒玩的人等級會很低。`,sg?`<button data-a="prhGo">開始音遊</button>`:`<button disabled>歌曲還沒公布</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`); }

/* ---- 聲音：打擊音（Web Audio，短短一聲）＋手機震動 ---- */
let prhAC=null;
function prhAcOk(){ try{ if(!prhAC){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; prhAC=new AC(); } if(prhAC.state==="suspended") prhAC.resume(); return prhAC; }catch(e){ return null; } }
function prhTick(k){ if(prhLs("sfx")==="0") return; const c=prhAC; if(!c||c.state!=="running") return; try{ const t=c.currentTime, o=c.createOscillator(), g=c.createGain(), hp=c.createBiquadFilter();
  o.type="triangle"; o.frequency.setValueAtTime(k==="PERFECT"?1760:k==="GREAT"?1320:990,t); o.frequency.exponentialRampToValueAtTime(440,t+.06); g.gain.setValueAtTime(.16,t); g.gain.exponentialRampToValueAtTime(.0001,t+.08); hp.type="highpass"; hp.frequency.value=500;
  o.connect(hp); hp.connect(g); g.connect(c.destination); o.start(t); o.stop(t+.09); }catch(e){} }
const prhBuzz=ms=>{ try{ navigator.vibrate&&navigator.vibrate(ms); }catch(e){} };

/* ---- 對拍練習用的節拍聲：用程式做一段 wav（跟歌一樣用 <audio> 播，延遲才會一樣） ---- */
function prhClickWav(bpm,beats,lead){ const sr=22050, per=60/bpm, len=Math.ceil((lead+per*beats+.6)*sr), b=new ArrayBuffer(44+len*2), v=new DataView(b), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  w(0,"RIFF"); v.setUint32(4,36+len*2,true); w(8,"WAVEfmt "); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,"data"); v.setUint32(40,len*2,true);
  for(let k=0;k<beats;k++){ const s0=Math.round((lead+k*per)*sr), hi=k%4===0; for(let i=0;i<sr*.07;i++){ const t=i/sr, a=Math.sin(2*Math.PI*(hi?1568:1046)*t)*Math.exp(-t*60)*.7+Math.sin(2*Math.PI*120*t)*Math.exp(-t*30)*.25; const j=s0+i; if(j<len) v.setInt16(44+j*2,Math.max(-1,Math.min(1,a))*30000,true); } }
  return new Blob([b],{type:"audio/wav"}); }

/* ---- 遊戲本體 ---- */
const PRH={};
function prhOpen(mode,ret){ const s=svSeason(); let sg=svRgSong(s);
  if(mode==="cal"){ const bpm=100, lead=2, N=24; sg={name:"對拍練習",bpm,ph:lead*1000,dur:(lead+N*.6+.6)*1000,chart:[...Array(N)].map((_,k)=>[Math.round((lead+k*.6)*1000),[1,2,1,2,0,3,0,3][k%8],0]),blob:prhClickWav(bpm,N,lead)}; }
  if(!sg) return; const me=s?(svRecMe(s)||svMe(s)):null;
  if(mode==="real"&&svRgMine(s,me)){ toast("你已經玩過了"); return; }
  prhClose();
  Object.assign(PRH,{mode,ret:ret||null,sg,me,sid:s&&s.id,demo:!!(s&&s.demo),notes:prhChartOf(sg,mode==="real"||mode==="demo"||mode==="cal"?null:(PRH_DF[ui.prhDk]?ui.prhDk:null)).map(([t,l,d],i)=>({i,t:t/1000+(sg.off||0)/1000,l,d:d/1000,h:0,hd:0,tl:0})).sort((a,b)=>a.t-b.t||a.l-b.l),
    sc:0,ss:0,cb:0,mc:0,c:{PERFECT:0,GREAT:0,GOOD:0,MISS:0},fs:{f:0,s:0},st:"intro",held:{},pr:{},fx:[],pt:[],ms:null,jt:null,errs:[],lt:null,rdy:0,brk:0,spd:PRH_SPD[prhLs("spd")]?prhLs("spd"):"std"});
  PRH.notes.forEach(n=>{ n.dbl=PRH.notes.some(o=>o!==n&&Math.abs(o.t-n.t)<.002); });
  PRH.unit=1e6/Math.max(1,PRH.notes.reduce((a,n)=>a+(n.d?2:1),0));
  PRH.env=sg.env?[...sg.env].map(ch=>(ch.charCodeAt(0)-48)/74):null;
  PRH.beat=sg.bpm?60/sg.bpm:.5; PRH.ph=(sg.ph||0)/1000;
  const el=document.createElement("div"); el.id="prh"; el.className="prh";
  el.innerHTML=`<canvas id="prhC"></canvas><div class="prh-hud"><div class="prh-top"><b class="prh-sc">0</b><span class="prh-nm">♪ ${esc(sg.name)}</span><button class="prh-pzb" data-prh="pz" aria-label="暫停"><i></i><i></i></button></div><i class="prh-pg"><i></i></i>
    <div class="prh-cb"><b></b><small>COMBO</small></div><div class="prh-j"><b></b><span></span></div><div class="prh-ms"></div></div><div class="prh-ov" id="prhOv"></div>`;
  document.body.appendChild(el); document.documentElement.classList.add("prh-lock");
  prhIntro();
  const au=new Audio(); au.preload="auto"; au.playsInline=true; au.setAttribute("playsinline",""); au.setAttribute("webkit-playsinline",""); PRH.au=au;
  const ready=()=>{ if(PRH.au!==au||PRH.rdy) return; PRH.rdy=1; if(PRH.st==="intro") prhIntro(); };
  (async()=>{ try{ let u=sg.blob?URL.createObjectURL(sg.blob):sg.url; if(sg.blob) PRH.obj=u; else if(/^https?:/.test(u)){ const r=await fetch(u); if(!r.ok) throw 0; u=URL.createObjectURL(await r.blob()); PRH.obj=u; }
      au.src=u; au.load(); au.addEventListener("canplaythrough",ready,{once:true}); au.addEventListener("loadeddata",()=>setTimeout(ready,600),{once:true}); setTimeout(ready,5000); }
    catch(e){ const b=document.getElementById("prhStart"); if(b) b.textContent="歌載不下來，等一下再試"; } })();
  prhSize(); prhLoop(); }
function prhIntro(){ const ov=document.getElementById("prhOv"); if(!ov) return; const sg=PRH.sg, m=PRH.mode, off=Math.round(prhOff()*1000);
  ov.classList.remove("off");
  if(m==="cal"){ ov.innerHTML=`<div class="prh-card"><small>對拍練習・不算分</small><h2>跟著「嗒」的聲音點</h2><p>音符掉到線上、聽到聲音的那一下，點那一軌。<br>練完會自動校正延遲（戴藍牙耳機的人特別需要）。</p><button class="prh-go" id="prhStart" ${PRH.rdy?"":"disabled"}>${PRH.rdy?"開始練習":"準備中…"}</button><button class="prh-x" data-prh="back">返回</button></div>`; return; }
  const n=PRH.notes.length, sec=Math.round((sg.dur||0)/1000);
  ov.innerHTML=`<div class="prh-card"><small>PRODUCE DAY・等級評價</small><h2>${esc(sg.name)}</h2><div class="prh-meta"><span><b>${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}</b>長度</span><span><b>${n}</b>音符</span>${sg.bpm?`<span><b>${Math.round(sg.bpm)}</b>BPM</span>`:""}</div>
    <p>音符掉到下面那條線時，點那一軌（畫面分成左右 4 塊）。<br>長的音符要按住到結束，兩顆一起掉就兩指一起按。</p>
    ${m==="try"&&sg.charts?`<div class="prh-opt"><span>難度</span><div class="prh-seg sm">${Object.keys(PRH_DF).map(k=>`<button class="${(PRH_DF[ui.prhDk]?ui.prhDk:(sg.diff||"n"))===k?"on":""}" data-prh="dk" data-v="${k}">${PRH_DF[k].n.replace("SUPER ","S.")}</button>`).join("")}</div></div>`:sg.charts?`<div class="prh-opt"><span>難度</span><b>${(PRH_DF[sg.diff||"n"]||PRH_DF.n).n}</b></div>`:""}
    <div class="prh-opt"><span>音符速度</span><div class="prh-seg">${Object.keys(PRH_SPD).map(k=>`<button class="${PRH.spd===k?"on":""}" data-prh="spd" data-v="${k}">${PRH_SPD[k][1]}</button>`).join("")}</div></div>
    <div class="prh-opt"><span>延遲校正 <b>${off>0?"+":""}${off} ms</b></span><button class="prh-cal" data-prh="cal">對拍練習</button></div>
    <div class="prh-opt"><span>打擊音</span><div class="prh-seg">${[["1","開"],["0","關"]].map(([v,l])=>`<button class="${(prhLs("sfx")||"1")===v?"on":""}" data-prh="sfx" data-v="${v}">${l}</button>`).join("")}</div></div>
    ${m==="real"?`<p class="prh-warn">只有一次機會，按開始後中途離開也算結束</p>`:`<p class="prh-tip">${m==="try"?"試玩：不算分、不會存":"示範：不會存"}</p>`}
    <button class="prh-go" id="prhStart" ${PRH.rdy?"":"disabled"}>${PRH.rdy?(m==="real"?"開始（只有一次）":"開始"):"載入中…"}</button><button class="prh-x" data-prh="x">${m==="real"?"等一下再玩":"關閉"}</button></div>`; }
function prhSize(){ const c=document.getElementById("prhC"); if(!c) return; const d=Math.min(2,window.devicePixelRatio||1); PRH.W=innerWidth; PRH.H=innerHeight; c.width=Math.round(PRH.W*d); c.height=Math.round(PRH.H*d); PRH.d=d; PRH.bgc=null; }
addEventListener("resize",()=>{ if(document.getElementById("prh")) prhSize(); });
function prhClose(){ cancelAnimationFrame(PRH.raf); clearInterval(PRH.svI); clearInterval(PRH.cdI); PRH.svI=null; try{ PRH.au&&PRH.au.pause(); }catch(e){} try{ PRH.obj&&URL.revokeObjectURL(PRH.obj); }catch(e){} PRH.obj=null; try{ PRH.wl&&PRH.wl.release(); }catch(e){} PRH.wl=null;
  const el=document.getElementById("prh"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); PRH.st="off"; }
/* 只有一次：按開始那一刻先寫一筆（分數 0），之後每 4 秒更新 */
function prhSave(fin){ if(PRH.mode!=="real"||PRH.demo) return Promise.resolve(); const me=PRH.me, sid=PRH.sid; if(!me||!sid) return Promise.resolve();
  const row={kind:"rg",score:Math.round(PRH.sc),cnt:{...PRH.c},fs:{...PRH.fs},mc:PRH.mc,done:fin?1:0,song:PRH.sg.name,off:Math.round(prhOff()*1000)};
  return mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===sid&&x.ph==="r1"&&x.mk==="lv"&&x.tid===me.id&&!x.del);
    if(i>=0){ if(L[i].kind!=="rg") return false; if(L[i].done&&!fin) return false; if((L[i].score||0)>row.score&&!fin) return false; L[i]={...L[i],...row,ets:Date.now()}; }
    else L.push({id:"st"+Date.now().toString(36),sid,ph:"r1",mk:"lv",tid:me.id,email:me.email,ts:Date.now(),...row});
    return {v:L}; }).catch(()=>{}); }
function prhBegin(){ const au=PRH.au; if(!au||PRH.st!=="intro"||!PRH.rdy) return;
  if(PRH.mode==="real"){ const s=svSeason(); if(svRgMine(s,PRH.me)){ toast("你已經玩過了"); prhClose(); render(); return; } prhSave(false); }
  prhAcOk();
  const p=au.play(); if(p&&p.then) p.then(()=>{ if(PRH.st==="cd"){ au.pause(); au.currentTime=0; } }).catch(()=>{}); else au.pause();   /* iPhone：要在按下去那一下先解鎖聲音 */
  try{ navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>{ PRH.wl=w; }).catch(()=>{}); }catch(e){}
  const ov=document.getElementById("prhOv"); ov.innerHTML=`<div class="prh-cd" id="prhCd">3</div>`; PRH.st="cd";
  let n=3; PRH.cdI=setInterval(()=>{ n--; const c=document.getElementById("prhCd"); if(!c){ clearInterval(PRH.cdI); return; } if(n>0){ c.textContent=n; c.style.animation="none"; void c.offsetWidth; c.style.animation=""; return; }
    clearInterval(PRH.cdI); ov.innerHTML=""; ov.classList.add("off"); PRH.st="play"; PRH.at=-1; PRH.lt=null; try{ au.currentTime=0; }catch(e){} const q=au.play(); if(q&&q.catch) q.catch(()=>{});
    if(PRH.mode==="real") PRH.svI=setInterval(()=>{ if(PRH.st==="play") prhSave(false); },4000); },800); }
/* 歌的時間：audio.currentTime 跳得很粗，用 performance.now() 補中間；再扣掉這支手機（耳機）的延遲 */
function prhTime(){ const au=PRH.au, now=performance.now(); if(!au||PRH.st!=="play") return PRH.lt==null?-2:PRH.lt; const a=au.currentTime;
  if(a!==PRH.at){ PRH.at=a; PRH.atT=now; } let t=au.paused?a:PRH.at+Math.min(.25,(now-PRH.atT)/1000); if(PRH.lt!=null&&t<PRH.lt&&PRH.lt-t<.1) t=PRH.lt; PRH.lt=t; return t; }
const prhT=()=>prhTime()-(PRH.mode==="cal"?0:prhOff());
function prhHit(j,lane,err){ const nm=j?j[1]:"MISS"; PRH.c[nm]++; const now=performance.now();
  if(j){ PRH.sc+=PRH.unit*j[2]; PRH.cb++; PRH.mc=Math.max(PRH.mc,PRH.cb); PRH.fx.push({l:lane,t:now,k:nm}); prhTick(nm); if(nm==="PERFECT") prhBuzz(6);
    if(PRH.lx){ const x=PRH.lx(lane+.5), y=PRH.jy, nP=nm==="PERFECT"?14:8; for(let i=0;i<nP;i++){ const a=-Math.PI*(.1+.8*Math.random()), v=2+Math.random()*5; PRH.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:now,life:420+Math.random()*300,c:nm==="PERFECT"?(i%2?"#FFE3F6":"#fff"):"#D9CCFF",r:1.2+Math.random()*2.2}); } }
    if(PRH.cb>0&&PRH.cb%50===0) PRH.ms={t:now,n:PRH.cb}; }
  else { if(PRH.cb>=10) PRH.brk=now; PRH.cb=0; }
  let fs=""; if(j&&nm!=="PERFECT"&&err!=null){ fs=err<0?"FAST":"SLOW"; PRH.fs[err<0?"f":"s"]++; }
  PRH.jt={nm,cb:PRH.cb,t:now,fs}; }
function prhLaneOf(x){ const l=Math.floor(x/(PRH.W/4)); return l<0?0:l>3?3:l; }   /* 整個畫面分成 4 塊，手機上比較好按 */
function prhDown(lane,id){ if(PRH.st!=="play") return; const t=prhT(); PRH.held[id]=lane; PRH.pr[lane]=performance.now();
  let n=null; for(const x of PRH.notes){ if(x.h||x.l!==lane) continue; if(x.t-t>.18) break; if(Math.abs(x.t-t)<=.18){ n=x; break; } } if(!n) return;
  const dt=t-n.t; n.h=1; if(PRH.mode==="cal") PRH.errs.push(dt); const a=Math.abs(dt); let j=null; for(const x of PRH_J){ if(a<=x[0]){ j=x; break; } }
  if(!j){ prhHit(null,lane); n.tl=n.d?2:0; return; } prhHit(j,lane,dt); if(n.d){ n.hd=1; n.hid=id; } }
function prhUp(id){ const lane=PRH.held[id]; delete PRH.held[id]; if(PRH.st!=="play"||lane==null) return; const t=prhT();
  PRH.notes.forEach(n=>{ if(n.hd&&n.hid===id&&!n.tl){ n.hd=0; const e=n.t+n.d; if(t>=e-.2){ n.tl=1; prhHit(PRH_J[t>=e-.12?0:1],lane); } else { n.tl=2; prhHit(null,lane); } } }); }
function prhEnd(){ if(PRH.st!=="play") return; PRH.st="end"; clearInterval(PRH.svI); PRH.svI=null; try{ PRH.au.pause(); }catch(e){} try{ PRH.wl&&PRH.wl.release(); }catch(e){}
  const ov=document.getElementById("prhOv"); ov.classList.remove("off");
  if(PRH.mode==="cal"){ const E=PRH.errs.slice(4).sort((a,b)=>a-b); if(E.length<8){ ov.innerHTML=`<div class="prh-card"><small>對拍練習</small><h2>點的次數不夠</h2><p>要跟著聲音點完大部分的音符，才算得出延遲。</p><button class="prh-go" data-prh="cal">再練一次</button><button class="prh-x" data-prh="back">返回</button></div>`; return; }
    const med=E[E.length>>1], off=Math.max(-.3,Math.min(.4,med)); prhLs("off",off.toFixed(3)); const ms=Math.round(off*1000);
    ov.innerHTML=`<div class="prh-card"><small>對拍練習・完成</small><h2>${Math.abs(ms)<15?"剛剛好":`你平均${ms>0?"慢":"快"}了 ${Math.abs(ms)} ms`}</h2><p>${Math.abs(ms)<15?"你的手機幾乎沒有延遲。":"已經幫你校正好了，正式玩的時候會照這個時間判定。"}</p><button class="prh-go" data-prh="back">好，回去</button><button class="prh-x" data-prh="cal">再練一次</button></div>`; return; }
  prhSave(true).then(()=>{ try{ render(); }catch(e){} });
  const tot=PRH.notes.reduce((a,n)=>a+(n.d?2:1),0), fc=PRH.c.MISS===0, ap=fc&&PRH.c.GREAT===0&&PRH.c.GOOD===0, rk=prhRank(PRH.sc), acc=(PRH.c.PERFECT+PRH.c.GREAT*.7+PRH.c.GOOD*.3)/Math.max(1,tot)*100;
  ov.innerHTML=`<div class="prh-card prh-res"><small>${PRH.mode==="real"?"表演結束":"試玩結束"}</small><div class="prh-rk r${rk[0]}">${rk}</div>${ap?`<em class="prh-badge">ALL PERFECT</em>`:fc?`<em class="prh-badge">FULL COMBO</em>`:""}<h2 id="prhFin">0</h2>
    <div class="prh-cnt">${["PERFECT","GREAT","GOOD","MISS"].map(k=>`<span class="k${k[0]}"><b>${PRH.c[k]}</b>${k}</span>`).join("")}</div>
    <div class="prh-st"><span>最高連擊<b>${PRH.mc}</b></span><span>準確度<b>${acc.toFixed(1)}%</b></span><span>FAST／SLOW<b>${PRH.fs.f}／${PRH.fs.s}</b></span></div>
    ${PRH.mode==="real"?`<p class="prh-tip">分數存好了。開播當天導師照分數公布 A～F 等級。</p>`:""}<button class="prh-go" data-prh="x">完成</button></div>`;
  const F=document.getElementById("prhFin"), t0=performance.now(), goal=PRH.sc; (function up(){ const k=Math.min(1,(performance.now()-t0)/1100), e=1-Math.pow(1-k,3); if(F) F.textContent=prhFmt(goal*e); if(k<1) requestAnimationFrame(up); })(); }

/* ---- 畫面 ---- */
function prhBg(W,H){ /* 不會動的背景先畫一次存起來 */ const c=document.createElement("canvas"), d=PRH.d; c.width=Math.round(W*d); c.height=Math.round(H*d); const g=c.getContext("2d"); g.setTransform(d,0,0,d,0,0);
  const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#07040F"); bg.addColorStop(.42,"#140B2A"); bg.addColorStop(1,"#22103A"); g.fillStyle=bg; g.fillRect(0,0,W,H);
  const hz=g.createRadialGradient(W/2,H*.1,0,W/2,H*.1,W*.8); hz.addColorStop(0,"rgba(190,120,255,.28)"); hz.addColorStop(1,"rgba(190,120,255,0)"); g.fillStyle=hz; g.fillRect(0,0,W,H*.6);
  return c; }
function prhLoop(){ cancelAnimationFrame(PRH.raf); const c=document.getElementById("prhC"); if(!c) return; const g=c.getContext("2d"), d=PRH.d, W=PRH.W, H=PRH.H; g.setTransform(d,0,0,d,0,0);
  const now=performance.now(), t=PRH.st==="play"||PRH.st==="pz"||PRH.st==="rcd"||PRH.st==="end"?prhT():-2, TR=PRH_SPD[PRH.spd][0];
  const bp=t>=0?((t-PRH.ph)/PRH.beat):now/600, bf=((bp%1)+1)%1, beat=Math.pow(1-bf,3), bar=Math.floor(bp)%4===0?1:.6;
  const ev=PRH.env&&t>=0?(PRH.env[Math.floor(t*20)]||0):.35+.15*Math.sin(now/700);
  const tier=PRH.cb>=100?2:PRH.cb>=30?1:0, TC=[["255,150,220","190,140,255"],["255,120,200","130,200,255"],["255,215,120","255,130,210"]][tier];
  if(!PRH.bgc) PRH.bgc=prhBg(W,H); g.drawImage(PRH.bgc,0,0,W,H);
  /* 觀眾席燈海（跟著歌的音量） */
  const hy=H*.16; for(let i=0;i<46;i++){ const x=((i*73.13)%1)*W, y=hy-8+((i*37.7)%1)*22, tw=.35+.65*Math.abs(Math.sin(now/600+i*1.7)), a=Math.min(1,(.15+ev*.9)*tw); g.fillStyle=`rgba(${i%3?TC[0]:TC[1]},${a})`; g.fillRect(x,y,2,2); }
  /* 聚光燈：跟著拍子擺、閃 */
  for(let k=0;k<4;k++){ const sx=W*(.12+.25*k), sw=Math.sin(now/1500+k*1.9+bp*.25)*W*.16, a=.07+beat*.13*bar+ev*.06, sp=g.createLinearGradient(sx,0,sx+sw,H*.85);
    sp.addColorStop(0,`rgba(${k%2?TC[1]:TC[0]},${a})`); sp.addColorStop(1,`rgba(${k%2?TC[1]:TC[0]},0)`); g.fillStyle=sp; g.beginPath(); g.moveTo(sx-6,0); g.lineTo(sx+6,0); g.lineTo(sx+sw+W*.2,H*.85); g.lineTo(sx+sw-W*.2,H*.85); g.closePath(); g.fill(); }
  /* 軌道（近大遠小） */
  const w=Math.min(W*.9,520), L=(W-w)/2, cx=W/2, jy=H*.8, K=2.6, P=dd=>{ const s=1/(1+Math.max(-.2,dd)*K); return {s,y:hy+(jy-hy)*s}; }, X=(lx,s)=>cx+(lx-cx)*s;
  PRH.jy=jy; PRH.lx=v=>L+w*v/4;
  const pf=P(1.35), pn=P(-.06);
  /* 地板格線往前捲 */
  g.strokeStyle="rgba(200,160,255,.07)"; g.lineWidth=1; for(let k=0;k<12;k++){ const dd=1.35-((k+((now/1000*1.2)%1))/12)*1.41, p=P(dd); g.beginPath(); g.moveTo(0,p.y); g.lineTo(W,p.y); g.stroke(); }
  const fl=g.createLinearGradient(0,pf.y,0,pn.y); fl.addColorStop(0,"rgba(12,6,28,.35)"); fl.addColorStop(1,"rgba(12,6,28,.82)"); g.fillStyle=fl;
  g.beginPath(); g.moveTo(X(L,pf.s),pf.y); g.lineTo(X(L+w,pf.s),pf.y); g.lineTo(X(L+w,pn.s),pn.y); g.lineTo(X(L,pn.s),pn.y); g.closePath(); g.fill();
  /* 拍線：每一拍一條，小節線比較亮 */
  if(t>=0) for(let k=Math.ceil((t-PRH.ph)/PRH.beat-.2),z=0;z<40;k++,z++){ const bt=PRH.ph+k*PRH.beat, dd=(bt-t)/TR; if(dd>1.35) break; if(dd<-.05) continue; const p=P(dd), ms=((k%4)+4)%4===0;
    g.fillStyle=`rgba(255,255,255,${ms?.22:.08})`; g.fillRect(X(L,p.s),p.y-(ms?1:.5),w*p.s,ms?2:1); }
  for(let i=1;i<4;i++){ const lx=L+w*i/4; g.strokeStyle="rgba(255,255,255,.1)"; g.lineWidth=1; g.beginPath(); g.moveTo(X(lx,pf.s),pf.y); g.lineTo(X(lx,pn.s),pn.y); g.stroke(); }
  for(const side of [0,1]){ const lx=side?L+w:L, rg=g.createLinearGradient(X(lx,pf.s),pf.y,X(lx,1),jy); rg.addColorStop(0,`rgba(${TC[0]},0)`); rg.addColorStop(1,`rgba(${TC[0]},${.5+beat*.5})`); g.strokeStyle=rg; g.lineWidth=2.5+beat*2; g.beginPath(); g.moveTo(X(lx,pf.s),pf.y); g.lineTo(X(lx,pn.s),pn.y); g.stroke(); }
  /* 按下去的軌道光 */
  const heldL=Object.values(PRH.held);
  for(let i=0;i<4;i++){ const pr=PRH.pr[i], on=heldL.includes(i); if(on||pr&&now-pr<180){ const a=on?.26:.26*(1-(now-pr)/180), lx=L+w*i/4; const lg=g.createLinearGradient(0,pf.y,0,jy); lg.addColorStop(0,`rgba(${TC[0]},0)`); lg.addColorStop(1,`rgba(${TC[0]},${a})`); g.fillStyle=lg; g.beginPath(); g.moveTo(X(lx,pf.s),pf.y); g.lineTo(X(lx+w/4,pf.s),pf.y); g.lineTo(X(lx+w/4,1),jy); g.lineTo(X(lx,1),jy); g.closePath(); g.fill(); } }
  /* 判定線 */
  const jl=g.createLinearGradient(0,jy-18,0,jy+18); jl.addColorStop(0,`rgba(${TC[0]},0)`); jl.addColorStop(.5,`rgba(${TC[0]},${.3+beat*.35})`); jl.addColorStop(1,`rgba(${TC[0]},0)`); g.fillStyle=jl; g.fillRect(L-6,jy-18,w+12,36);
  g.fillStyle="rgba(255,255,255,.95)"; g.fillRect(L,jy-1.5,w,3);
  /* 自動判 MISS、長按按到底；按著長音符時冒碎光 */
  if(PRH.st==="play"){ for(const n of PRH.notes){ if(n.t-t>.3) break; if(!n.h&&t-n.t>.16){ n.h=1; prhHit(null,n.l); if(n.d) n.tl=2; } if(n.hd&&!n.tl&&t>=n.t+n.d){ n.hd=0; n.tl=1; prhHit(PRH_J[0],n.l); } }
    if((PRH.fr=(PRH.fr||0)+1)%5===0) for(const n of PRH.notes){ if(n.hd&&!n.tl) for(let q=0;q<2;q++) PRH.pt.push({x:L+w*(n.l+.5)/4+(Math.random()-.5)*w/8,y:jy,vx:(Math.random()-.5)*1.5,vy:-2-Math.random()*3,t:now,life:380,c:"#FFE3F6",r:1.5}); } }
  /* 音符（遠的先畫） */
  const CL=["#FF8AD8","#B89CFF","#B89CFF","#FF8AD8"], vis=[];
  for(const n of PRH.notes){ const d0=(n.t-t)/TR; if(d0>1.4) break; const d1=(n.t+n.d-t)/TR; if(d1<-.1) continue; if(n.h&&!n.d) continue; if(n.d&&n.tl) continue; vis.push([n,d0,d1]); }
  for(let k=vis.length-1;k>=0;k--){ const [n,d0,d1]=vis[k], lx=L+w*n.l/4, pad=w/4*.07;
    if(n.d){ const a=P(Math.min(1.35,Math.max(n.hd?0:-.06,d0))), b=P(Math.min(1.35,d1)); if(b.y<a.y){ const hg=g.createLinearGradient(0,b.y,0,a.y); hg.addColorStop(0,n.hd?"rgba(255,235,250,.55)":"rgba(255,160,230,.2)"); hg.addColorStop(1,n.hd?"rgba(255,235,250,.95)":"rgba(255,160,230,.55)"); g.fillStyle=hg;
        g.beginPath(); g.moveTo(X(lx+pad*2.2,a.s),a.y); g.lineTo(X(lx+w/4-pad*2.2,a.s),a.y); g.lineTo(X(lx+w/4-pad*2.2,b.s),b.y); g.lineTo(X(lx+pad*2.2,b.s),b.y); g.closePath(); g.fill();
        g.strokeStyle=n.hd?"rgba(255,255,255,.9)":"rgba(255,200,240,.6)"; g.lineWidth=1.5; g.beginPath(); g.moveTo(X(lx+pad*2.2,a.s),a.y); g.lineTo(X(lx+pad*2.2,b.s),b.y); g.moveTo(X(lx+w/4-pad*2.2,a.s),a.y); g.lineTo(X(lx+w/4-pad*2.2,b.s),b.y); g.stroke();
        const ep=P(Math.min(1.35,d1)), eh=10*ep.s; g.fillStyle="rgba(255,255,255,.85)"; g.fillRect(X(lx+pad*1.5,ep.s),ep.y-eh/2,(w/4-pad*3)*ep.s,eh); } }
    if(n.h) continue; const p=P(d0), nh=17*p.s, x0=X(lx+pad,p.s), x1=X(lx+w/4-pad,p.s), r=Math.min(nh/2,6*p.s);
    if(d0<.25&&d0>-.05){ const ga=(1-d0/.25)*.45, gl=g.createRadialGradient((x0+x1)/2,p.y,0,(x0+x1)/2,p.y,(x1-x0)*.8); gl.addColorStop(0,`rgba(${TC[0]},${ga})`); gl.addColorStop(1,`rgba(${TC[0]},0)`); g.fillStyle=gl; g.fillRect(x0-(x1-x0)*.3,p.y-(x1-x0)*.8,(x1-x0)*1.6,(x1-x0)*1.6); }
    const ng=g.createLinearGradient(0,p.y-nh/2,0,p.y+nh/2); ng.addColorStop(0,"#fff"); ng.addColorStop(.45,n.dbl?"#FFE7A8":"#fff"); ng.addColorStop(1,n.dbl?"#FFB84D":CL[n.l]); g.fillStyle=ng;
    g.beginPath(); g.moveTo(x0+r,p.y-nh/2); g.lineTo(x1-r,p.y-nh/2); g.quadraticCurveTo(x1,p.y-nh/2,x1,p.y); g.quadraticCurveTo(x1,p.y+nh/2,x1-r,p.y+nh/2); g.lineTo(x0+r,p.y+nh/2); g.quadraticCurveTo(x0,p.y+nh/2,x0,p.y); g.quadraticCurveTo(x0,p.y-nh/2,x0+r,p.y-nh/2); g.fill();
    g.fillStyle="rgba(255,255,255,.7)"; g.fillRect(x0+r,p.y-nh/2+1.2*p.s,Math.max(0,x1-x0-2*r),1.4*p.s); }
  /* 雙押：中間連一條線 */
  for(let k=0;k<vis.length;k++){ const [n,d0]=vis[k]; if(!n.dbl||n.h) continue; const o=vis.find(v=>v[0]!==n&&!v[0].h&&Math.abs(v[0].t-n.t)<.002&&v[0].l>n.l); if(!o) continue; const p=P(d0); g.strokeStyle="rgba(255,220,150,.55)"; g.lineWidth=2*p.s; g.beginPath(); g.moveTo(X(L+w*(n.l+.85)/4,p.s),p.y); g.lineTo(X(L+w*(o[0].l+.15)/4,p.s),p.y); g.stroke(); }
  /* 打中的光：圓環＋一整條光柱 */
  PRH.fx=PRH.fx.filter(f=>now-f.t<420); PRH.fx.forEach(f=>{ const a=(now-f.t)/420, x=L+w*(f.l+.5)/4, rr=w/8*(.55+a*1.2), pk=f.k==="PERFECT";
    const col=g.createLinearGradient(0,jy-H*.35,0,jy); col.addColorStop(0,`rgba(${TC[0]},0)`); col.addColorStop(1,`rgba(255,255,255,${(1-a)*(pk?.35:.2)})`); g.fillStyle=col; g.fillRect(x-w/8*(1-a*.5),jy-H*.35,w/4*(1-a*.5),H*.35);
    const rg=g.createRadialGradient(x,jy,0,x,jy,rr); rg.addColorStop(0,`rgba(255,255,255,${(1-a)*.95})`); rg.addColorStop(.35,`rgba(${TC[0]},${(1-a)*.6})`); rg.addColorStop(1,`rgba(${TC[0]},0)`); g.fillStyle=rg; g.beginPath(); g.arc(x,jy,rr,0,7); g.fill();
    g.strokeStyle=`rgba(255,255,255,${(1-a)*.85})`; g.lineWidth=2.5*(1-a)+.5; g.beginPath(); g.arc(x,jy,w/9*(.35+a*1.1),0,7); g.stroke();
    if(pk){ g.save(); g.translate(x,jy); g.rotate(a*1.2); g.strokeStyle=`rgba(255,240,200,${(1-a)*.8})`; g.lineWidth=1.5; for(let q=0;q<4;q++){ g.rotate(Math.PI/2); g.beginPath(); g.moveTo(w/16,0); g.lineTo(w/16+w/10*(1-a),0); g.stroke(); } g.restore(); } });
  /* 碎光 */
  PRH.pt=PRH.pt.filter(q=>now-q.t<q.life); if(PRH.pt.length>260) PRH.pt.splice(0,PRH.pt.length-260);
  PRH.pt.forEach(q=>{ const k=(now-q.t)/16.7, a=1-(now-q.t)/q.life; g.globalAlpha=Math.max(0,a); g.fillStyle=q.c; g.beginPath(); g.arc(q.x+q.vx*k,q.y+q.vy*k+.06*k*k,q.r,0,7); g.fill(); }); g.globalAlpha=1;
  /* 下面的按鍵 */
  for(let i=0;i<4;i++){ const x=L+w*(i+.5)/4, on=heldL.includes(i), yy=jy+Math.min(H*.09,70), rr=Math.min(w/10,32);
    const kg=g.createRadialGradient(x,yy,0,x,yy,rr); kg.addColorStop(0,on?`rgba(${TC[0]},.55)`:"rgba(255,255,255,.07)"); kg.addColorStop(1,on?`rgba(${TC[0]},.15)`:"rgba(255,255,255,.02)"); g.fillStyle=kg; g.beginPath(); g.arc(x,yy,rr,0,7); g.fill();
    g.strokeStyle=on?"rgba(255,255,255,.8)":"rgba(255,255,255,.25)"; g.lineWidth=1.5; g.stroke(); }
  /* 斷 combo：畫面邊緣紅一下 */
  if(PRH.brk&&now-PRH.brk<350){ const a=(1-(now-PRH.brk)/350)*.35, vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75); vg.addColorStop(0,"rgba(255,40,80,0)"); vg.addColorStop(1,`rgba(255,40,80,${a})`); g.fillStyle=vg; g.fillRect(0,0,W,H); }
  /* 分數、combo、判定、進度（DOM） */
  PRH.ss+=(PRH.sc-PRH.ss)*.25; if(Math.abs(PRH.sc-PRH.ss)<1) PRH.ss=PRH.sc;
  const sc=document.querySelector("#prh .prh-sc"); if(sc) sc.textContent=prhFmt(PRH.ss);
  const pg=document.querySelector("#prh .prh-pg i"); if(pg&&PRH.sg) pg.style.width=Math.max(0,Math.min(100,t*1000/Math.max(1,PRH.sg.dur)*100))+"%";
  const cb=document.querySelector("#prh .prh-cb"); if(cb){ const sh=PRH.cb>=5; cb.className="prh-cb"+(sh?" on":"")+" t"+tier; if(sh&&cb.dataset.n!==String(PRH.cb)){ cb.dataset.n=PRH.cb; cb.querySelector("b").textContent=PRH.cb; const b=cb.querySelector("b"); b.style.animation="none"; void b.offsetWidth; b.style.animation=""; } }
  const J=document.querySelector("#prh .prh-j"); if(J&&PRH.jt&&PRH.jt.t!==PRH.jtS){ PRH.jtS=PRH.jt.t; J.className="prh-j on k"+PRH.jt.nm[0]; J.querySelector("b").textContent=PRH.jt.nm; J.querySelector("span").textContent=PRH.jt.fs; J.style.animation="none"; void J.offsetWidth; J.style.animation=""; }
  const MS=document.querySelector("#prh .prh-ms"); if(MS&&PRH.ms&&PRH.ms.t!==PRH.msS){ PRH.msS=PRH.ms.t; MS.textContent=PRH.ms.n+" COMBO!"; MS.className="prh-ms on"; MS.style.animation="none"; void MS.offsetWidth; MS.style.animation=""; }
  const pzb=document.querySelector("#prh .prh-pzb"); if(pzb) pzb.hidden=PRH.st!=="play";
  if(PRH.st==="play"){ const last=PRH.notes.reduce((a,n)=>Math.max(a,n.t+n.d),0); if(t>last+1.8||PRH.au.ended&&t>last){ prhEnd(); } }
  if(PRH.st!=="off") PRH.raf=requestAnimationFrame(prhLoop); }
function prhPause(){ if(PRH.st!=="play") return; PRH.st="pz"; try{ PRH.au.pause(); }catch(e){} Object.keys(PRH.held).forEach(id=>{ delete PRH.held[id]; PRH.notes.forEach(n=>{ if(n.hd&&n.hid===id&&!n.tl){ n.hd=0; n.tl=2; PRH.c.MISS++; PRH.cb=0; } }); }); prhSave(false);
  const ov=document.getElementById("prhOv"); ov.classList.remove("off"); ov.innerHTML=`<div class="prh-card prh-pz"><small>暫停中</small><h2>${prhFmt(PRH.sc)}</h2><p>按繼續會倒數 3 秒，倒回 1 秒前接著播。</p><button class="prh-go" data-prh="re">繼續</button>${PRH.mode!=="real"?`<button class="prh-x" data-prh="x">離開</button>`:""}</div>`; }
function prhResume(){ if(PRH.st!=="pz") return; const ov=document.getElementById("prhOv"); ov.innerHTML=`<div class="prh-cd" id="prhCd">3</div>`; let n=3; PRH.st="rcd";
  try{ const p=PRH.au.play(); if(p&&p.then) p.then(()=>{ if(PRH.st==="rcd") PRH.au.pause(); }).catch(()=>{}); }catch(e){}   /* 按下去那一下先解鎖聲音 */
  PRH.cdI=setInterval(()=>{ n--; const c=document.getElementById("prhCd"); if(n>0&&c){ c.textContent=n; c.style.animation="none"; void c.offsetWidth; c.style.animation=""; return; } clearInterval(PRH.cdI); ov.innerHTML=""; ov.classList.add("off");
    const back=Math.max(0,(PRH.lt||0)-1.2); try{ PRH.au.currentTime=back; }catch(e){} PRH.notes.forEach(x=>{ if(!x.h&&x.t<back+.35){ x.h=1; if(x.d) x.tl=1; } });   /* 倒回去那段的音符不算 */
    PRH.st="play"; PRH.at=-1; PRH.lt=null; const q=PRH.au.play(); if(q&&q.catch) q.catch(()=>{}); },800); }
/* 觸控：多指，各自記哪一軌 */
document.addEventListener("touchstart",e=>{ if(!document.getElementById("prh")) return; PRH.tch=1; if(PRH.st!=="play") return; if(e.target.closest&&e.target.closest(".prh-card,.prh-pzb")) return; e.preventDefault(); for(const tc of e.changedTouches) prhDown(prhLaneOf(tc.clientX),"t"+tc.identifier); },{passive:false});
document.addEventListener("touchend",e=>{ if(!document.getElementById("prh")) return; for(const tc of e.changedTouches) prhUp("t"+tc.identifier); },{passive:false});
document.addEventListener("touchcancel",e=>{ if(!document.getElementById("prh")) return; for(const tc of e.changedTouches) prhUp("t"+tc.identifier); });
document.addEventListener("mousedown",e=>{ if(!document.getElementById("prh")||PRH.st!=="play"||PRH.tch) return; if(e.target.closest&&e.target.closest(".prh-pzb")) return; prhDown(prhLaneOf(e.clientX),"m"); });
document.addEventListener("mouseup",()=>{ if(document.getElementById("prh")) prhUp("m"); });
document.addEventListener("keydown",e=>{ if(!document.getElementById("prh")||e.repeat) return; const l="dfjk".indexOf(e.key); if(l>=0) prhDown(l,"k"+l); });
document.addEventListener("keyup",e=>{ if(!document.getElementById("prh")) return; const l="dfjk".indexOf(e.key); if(l>=0) prhUp("k"+l); });
/* 切到別的 App、來電：暫停，回來倒數再繼續（分數已經先存了） */
document.addEventListener("visibilitychange",()=>{ if(document.getElementById("prh")&&document.hidden&&PRH.st==="play") prhPause(); });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#prh [data-prh],#prhStart,[data-a=\"prhGo\"],[data-a=\"prhTry\"]"); if(!b) return; e.stopPropagation(); const k=b.dataset.prh;
  if(b.id==="prhStart"){ prhBegin(); return; }
  if(b.dataset.a==="prhTry"){ ui.prhDk=null; prhOpen("try"); return; }
  if(b.dataset.a==="prhGo"){ const s=svSeason(); prhOpen(s&&s.demo?"demo":"real"); return; }
  if(k==="dk"){ ui.prhDk=b.dataset.v; prhOpen("try"); return; }
  if(k==="spd"){ PRH.spd=b.dataset.v; prhLs("spd",PRH.spd); prhIntro(); return; }
  if(k==="sfx"){ prhLs("sfx",b.dataset.v); if(b.dataset.v==="1"){ prhAcOk(); setTimeout(()=>prhTick("PERFECT"),30); } prhIntro(); return; }
  if(k==="cal"){ prhOpen("cal",PRH.mode==="cal"?PRH.ret:PRH.mode); return; }
  if(k==="back"){ prhOpen(PRH.ret||"try"); return; }
  if(k==="pz"){ prhPause(); return; }
  if(k==="re"){ prhResume(); return; }
  if(k==="x"){ const fin=PRH.st==="end"; if(fin&&PRH.mode==="demo"){ ui.svDemoSt={...(ui.svDemoSt||{}),lv:{kind:"rg",score:Math.round(PRH.sc),done:1}}; } prhClose(); render(); return; } },true);
