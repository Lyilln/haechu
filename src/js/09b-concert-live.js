/* HAECHU｜演唱會現場（2027 改版）
   ・場館：lazy/stage3d.js 即時算的 3D；載不到或手機不支援就用原本的燈海
   ・應援（個人賽）：歌唱到要喊的地方，音符滑到線上時按下去；越準分數越高，連著不漏有加成，現場看得到自己第幾名
   ・即時：開演時才連後端的即時通道（broadcast），人越多傳得越疏，不會爆量；連不上也能玩，只是看不到名次
   ・音樂：時間到自己播，不用按加入 */
const CC={tot:{},st:null,au:null,net:null,view:"",log:[],hit:new Map(),mine:0};
const ccOn=()=>layer.querySelector(".concert2");
const ccCheerOn=()=>!!CC.game;   /* 1/1 進場先看表演，按「應援」才開始玩；每次進場都重新來 */
const ccMe=()=>myEmail()||"me";

/* ---------- 每首歌要喊什麼：同一首歌，每支手機算出來都一樣 ---------- */
function ccNotes(sid,tr,gid){ if(!tr) return []; const g=groupOf(gid)||{}, dur=tr.dur||180, spb=tr.bpm?60/tr.bpm:0; let C=(tr.chant||[]).filter(c=>c&&c.text&&c.t<dur-.4).map(c=>({t:c.t,text:c.text}));
  if(!C.length){ const ms=grpMembers(gid).filter(x=>!MEMBERS[x].official).map(id=>MEMBERS[id].name), W=[g.name,...(ms.length>1?ms:[]),"사랑해"].filter(Boolean), gap=spb?spb*8:4, t0=(tr.offset||0)+Math.max(8,gap*2); for(let t=t0,i=0;t<dur-6;t+=gap,i++) C.push({t,text:W[i%W.length]+"!"}); }
  C.sort((a,b)=>a.t-b.t); const LN=[1,0,2,1,2,0], out=C.map((c,i)=>{ const nx=C[i+1]?C[i+1].t-c.t:4, txt=String(c.text).trim(), len=[...txt].length; return {type:"c",t:c.t,text:txt,lane:LN[i%6],d:len>=7&&nx>2.2?Math.min(1.1,nx*.35):0}; });
  if(spb){ const sec=tr.sec&&tr.sec.ch||[], inC=t=>sec.some(([a,b])=>t>=a&&t<b); let k=0; for(let t=(tr.offset||0)+spb*8;t<dur-4;t+=spb*4,k++){ if(sec.length?!inC(t):k%2) continue; const at=t+spb*2; if(out.some(n=>n.type==="c"&&at>n.t-.95&&at<n.t+n.d+.95)) continue; out.push({type:"s",t:at,text:"揮"}); } }
  out.sort((a,b)=>a.t-b.t); out.forEach((n,i)=>{ n.i=i; }); return out; }

/* ---------- 音樂：照「這首從幾點幾分開始」對時，中途進場也會接在同一秒 ---------- */
function ccAudioStop(){ const a=CC.au; CC.au=null; if(!a) return; a.dead=true; try{ a.src&&a.src.stop(); }catch(e){} if(a.media) mediaStop(); }
async function ccAudio(sid,at,gid,ch){ ccAudioStop(); const tr=trackOf(sid); if(!tr) return; const a=CC.au={key:sid+"@"+at,sid,at,tr,zero:performance.now()+(at-Date.now()),notes:ch===false?[]:ccNotes(sid,tr,gid),dead:false,hits:0,score:CC.tot[sid+"@"+at]||0,combo:0,max:0,p:0,g:0,m:0}; { const t0=(Date.now()-at)/1000; a.notes.forEach(n=>{ if(n.t<t0+.3) n.ms=1; }); } CC.hit=new Map();
  let buf=null; try{ buf=await trackBuffer(sid); }catch(e){} if(a.dead) return; const c=audioCtx();
  if(buf&&c){ const go=()=>{ if(a.dead||a.src) return; const lat=(c.outputLatency||0)+(c.baseLatency||0), s=(a.zero-performance.now())/1000, src=c.createBufferSource(); src.buffer=buf; a.an=rgAnalyser(c,src); if(s>=0) src.start(c.currentTime+s); else if(-s<buf.duration) src.start(0,-s); a.src=src; a.lat=lat; ccTap(false); };
    if(c.state==="running") go(); else { a.go=()=>{ c.resume().then(go).catch(()=>{}); }; ccTap(true); c.resume().then(()=>{ if(c.state==="running") go(); }).catch(()=>{}); } return; }
  const m=await mediaLoad(sid).catch(()=>null); if(a.dead) return; if(!m){ a.mute=true; return; }
  const play=()=>{ if(a.dead) return; try{ m.currentTime=Math.max(0,(performance.now()-a.zero)/1000); }catch(e){} mediaPlay(m).then(()=>{ a.media=m; ccTap(false); }).catch(()=>{ a.go=play; ccTap(true); }); }; const w=a.zero-performance.now(); if(w>0) setTimeout(play,w); else play(); }
function ccTap(on){ const e=document.getElementById("ccSnd"); if(e) e.hidden=!on; }
const ccT=()=>{ const a=CC.au; if(!a) return null; if(a.media&&!a.media.paused){ const z=performance.now()-a.media.currentTime*1000; if(Math.abs(z-a.zero)>40) a.zero=z; } return (performance.now()-a.zero)/1000-(a.lat||0); };

/* ---------- 即時通道 ---------- */
const NETU=()=>window.__ccWs||HB_URL.replace(/^http/,"ws")+"/realtime/v1/websocket?apikey="+encodeURIComponent(HB_KEY)+"&vsn=1.0.0";
function ccNetOn(cid){ ccNetOff(); if(!window.__ccWs&&(!HB_ON||!HB.tok)) return; const n=CC.net={cid,ok:false,who:{},q:[],sw:0,ref:1,try:0,dead:false,top:"realtime:cc-"+cid};
  const open=()=>{ if(n.dead) return; let ws; try{ ws=n.ws=new WebSocket(NETU()); }catch(e){ return; }
    const tx=(event,payload,topic)=>{ if(ws.readyState===1) ws.send(JSON.stringify({topic:topic||n.top,event,payload,ref:String(n.ref++)})); }; n.tx=tx;
    ws.onopen=()=>{ tx("phx_join",{config:{broadcast:{ack:false,self:false},presence:{key:""},postgres_changes:[],private:false},access_token:HB.tok||undefined}); };
    ws.onmessage=e=>{ let m; try{ m=JSON.parse(e.data); }catch(x){ return; } if(m.topic!==n.top) return; if(m.event==="phx_reply"&&m.payload&&m.payload.status==="ok"&&!n.ok){ n.ok=true; n.try=0; ccSend({k:"p",n:ccNm(),sc:ccTotal()}); } else if(m.event==="broadcast"&&m.payload&&m.payload.payload) ccRecv(m.payload.payload); };
    ws.onclose=()=>{ n.ok=false; if(!n.dead&&n.try++<8) setTimeout(open,Math.min(20e3,1500*n.try)); }; };
  open(); n.hb=setInterval(()=>{ if(n.ws&&n.ws.readyState===1) n.tx("heartbeat",{},"phoenix"); },25e3); n.pg=setInterval(()=>{ ccSend({k:"p",n:ccNm(),sc:ccTotal()}); ccWho(); },12e3); n.fl=0; }
function ccNetOff(){ const n=CC.net; CC.net=null; if(!n) return; n.dead=true; clearInterval(n.hb); clearInterval(n.pg); clearTimeout(n.ft); try{ n.ws&&n.ws.close(); }catch(e){} }
function ccSend(o){ const n=CC.net; if(!n||!n.ok) return false; o.u=ccMe(); o.r=(session()||{}).role==="artist"?1:0; n.tx("broadcast",{type:"broadcast",event:"cc",payload:o}); return true; }
const ccWho=()=>{ const n=CC.net, now=Date.now(); let c=1; if(n) for(const u in n.who){ if(now-n.who[u].ts>32e3) delete n.who[u]; else if(!n.who[u].r) c++; } const e=document.getElementById("ccCount"); if(e) e.textContent=(session()||{}).role==="artist"?`${c-1} 位粉絲在場`:c>1?`${c} 人在場`:""; return c; };
/* 一起喊：把這幾秒按到的一次送出。每多一個人，隔久一點再送（15 個人大約 4 秒一次） */
function ccPush(i){ const n=CC.net; if(!n||!n.ok) return; n.q.push(i); if(n.ft) return; const c=Object.keys(n.who).length+1, gap=Math.min(6000,Math.max(250,c*(c+1)/60*1000)), w=Math.max(120+Math.random()*180,gap-(Date.now()-n.fl)); n.ft=setTimeout(()=>{ n.ft=0; n.fl=Date.now(); const a=CC.au, h=n.q.splice(0); if(a&&h.length) ccSend({k:"c",s:a.key,h,sc:ccTotal()}); },w); }
function ccRecv(o){ const n=CC.net; if(!n||!o||typeof o!=="object"||typeof o.u!=="string"||o.u===ccMe()) return; const fresh=!n.who[o.u]; n.who[o.u]=Object.assign(n.who[o.u]||{},{ts:Date.now(),r:o.r?1:0}); if(o.k==="m"){ n.who[o.u].mt=+o.t; n.who[o.u].mn=Math.max(0,Math.min(400,o.n|0)); } if(typeof o.sc==="number") n.who[o.u].sc=Math.max(0,Math.min(5e6,o.sc|0)); if(o.n&&o.k==="p") n.who[o.u].n=String(o.n).slice(0,20); if(fresh){ ccWho(); CC.wT=0; if(o.k==="p"&&!o.b) setTimeout(()=>ccSend({k:"p",b:1,n:ccNm(),sc:ccTotal()}),Math.random()*2500); }
  if(o.k==="c"&&CC.au&&o.s===CC.au.key&&Array.isArray(o.h)){ o.h.slice(0,40).forEach(i=>ccHitBy(i|0,o.u)); }
  else if(o.k==="w"&&o.r&&typeof o.m==="string"){ const ls=lightsea(); if(CC.st&&CC.st.walk&&ls&&MEMBERS[o.m]&&MEMBERS[o.m].group===ls.gid) CC.st.walk(o.m,o.off?null:+o.x,+o.z,+o.a); }
  else if(o.k==="t"&&typeof o.x==="string"){ if(muteState("fan:"+String(o.u||"").toLowerCase())) return; ccLog(String(o.n||"").slice(0,20),o.x.slice(0,40)); }
  else if(o.k==="y"){ clearTimeout(n.yt); n.yt=setTimeout(()=>{ try{ hbPoll(); }catch(e){} },200); } }
const ccNudge=()=>{ setTimeout(()=>ccSend({k:"y"}),1100); };   /* 藝人改了燈、說了話：存進雲端後，叫大家馬上來拿 */
function ccHitBy(i,u){ let s=CC.hit.get(i); if(!s) CC.hit.set(i,s=new Set()); if(s.has(u)) return; s.add(u); const c=Math.max(1,ccWho()), st=CC.st; if(st){ st.ripple(.25+.6*s.size/c); st.st.boost=Math.min(1.4,st.st.boost+.12); } }
/* 分數：Perfect 100、Good 50，連擊最多再加 100；整場加總比名次 */
const ccNm=()=>(session()||{}).name||"粉絲", ccTotal=()=>{ let t=0; for(const k in CC.tot) t+=CC.tot[k]; return t; };
function ccRank(){ const n=CC.net, me=ccTotal(), L=[{u:ccMe(),n:ccNm(),sc:me,me:1}]; if(n) for(const u in n.who){ const w=n.who[u]; if(!w.r&&w.sc) L.push({u,n:w.n||"粉絲",sc:w.sc}); } L.sort((a,b)=>b.sc-a.sc); return {L,i:L.findIndex(x=>x.me)+1}; }
function ccHud(){ const e=document.getElementById("ccScore"); if(!e) return; const t=ccTotal(); if(!t){ e.innerHTML=""; return; } const R=ccRank(); e.innerHTML=`<b>${fmt(t)}</b>${R.L.length>1?`<small>第 ${R.i} 名</small>`:""}`; }
function ccJudge(j,c){ const e=document.getElementById("ccTog"); if(!e) return; e.innerHTML=`<span>${j}</span>${c>1?`<b>${c}</b>`:""}`; e.className="cc3-tog "+j.toLowerCase(); void e.offsetWidth; e.classList.add("go"); }

/* 全場任務：每個人揮了幾下，真的加起來 */
function ccMission(cmd,mine){ const n=CC.net; let v=mine; if(n){ for(const u in n.who) if(n.who[u].mt===cmd.ts) v+=n.who[u].mn||0; const c=Object.keys(n.who).length+1; if(mine&&n._mn!==mine&&Date.now()-(n._mt||0)>Math.max(700,c*(c+1)/50*1000)){ n._mn=mine; n._mt=Date.now(); ccSend({k:"m",t:cmd.ts,n:mine}); } } return v; }

/* ---------- 留言 ---------- */
function ccLog(n,x){ const L=document.getElementById("ccLog"); if(!L) return; const p=document.createElement("p"); p.innerHTML=`<b>${esc(n)}</b>${esc(x)}`; L.appendChild(p); while(L.children.length>3) L.firstChild.remove(); setTimeout(()=>{ p.classList.add("out"); setTimeout(()=>p.remove(),600); },9000); }
function ccChat(){ if(muteState("fan:"+ccMe())){ toast("你現在不能留言"); return; } askText("留言","",{ph:"大家都看得到",max:40,ok:"送出"}).then(v=>{ v=(v||"").trim(); if(!v||!ccOn()) return; if(!isAdminAcct()&&banBlock(v)) return; const n=(session()||{}).name||"粉絲"; const ls=lightsea(); if(!ccSend({k:"t",n,x:v})&&!(ls&&ls.demo)){ toast("連線中，等一下再試"); return; } ccLog(n,v); if(!(ls&&ls.demo)) try{ ccRec({c:[n.slice(0,20),v.slice(0,40),ccMe()]}); }catch(e){} }); }
function ccSay(){ askText("跟大家說","",{ph:"會變成大螢幕底下的字幕",max:60,ok:"送出"}).then(v=>{ v=(v||"").trim(); if(!v||!ccOn()) return; if(!isAdminAcct()&&banBlock(v)) return; lsCtl({say:{t:v,by:ui.stMid,ts:Date.now()}}); ccNudge(); ccSub(); }); }
function ccSub(){ const ls=lightsea(), s=ls&&ls.say, e=document.getElementById("ccSub"), on=!!(s&&s.t&&Date.now()-s.ts<Math.max(7000,[...s.t].length*420)); CC.talk=on||!!(s&&Date.now()-s.ts<14e3); CC.talkBy=s&&s.by; if(!e) return; const k=on?String(s.ts):""; if(e.dataset.k===k) return; e.dataset.k=k; e.innerHTML=on?`<small>${esc(MEMBERS[s.by]?artName(s.by,"feed"):"")}</small><p>${esc(s.t)}</p>`:""; e.classList.toggle("on",on); }

/* ---------- 大螢幕放什麼：團體照 → 每位成員 → 最近貼文的照片；正在說話的人先放 ---------- */
function ccShots(gid,by){ const L=[], add=(u,y)=>{ if(u&&typeof u==="string"&&!L.some(x=>x.u===u)) L.push({u,y}); }, ms=grpMembers(gid).filter(x=>!MEMBERS[x].official); if(by&&MEMBERS[by]){ add(mPhoto(by),.28); add((artProf(by)||{}).avatar,.35); if(L.length) return L; }
  add(gPhoto(gid),.35); ms.forEach(m=>add(mPhoto(m),.28)); try{ getPosts().filter(p=>p.group===gid&&!p.hidden&&(!p.vis||p.vis==="all")).slice(0,30).forEach(p=>{ [].concat(p.img||[],p.imgs||[]).slice(0,1).forEach(u=>{ if(L.length<14) add(u,.35); }); }); }catch(e){} if(!L.length) ms.forEach(m=>add((artProf(m)||{}).avatar,.35)); return L; }

/* ---------- 排字：主辦方（後台）先排好哪首歌開場、散場前排什麼字，時間到全場手燈一起亮；沒排的話，散場前排團名 ---------- */
function ccWord(ls){ ls=ls||lightsea(); if(!ls) return ""; const cmd=activeCmd(); if(cmd&&cmd.type==="text") return String(cmd.text||""); const c=curConcert(); if(!c) return ""; const W=c.words||{}, tl=ls.tl, n=Date.now(), nm=String((groupOf(ls.gid)||{}).name||"").slice(0,12);
  if(tl&&tl.cur){ const w=W[tl.i]!=null?W[tl.i]:c.demo&&!c.re&&!tl.i?nm:"", d=n-tl.cur.at; return w&&d>-4900&&d<8500?w:""; }
  if(tl&&tl.done){ let e=c.startTs; c.setlist.forEach(x=>{ e+=ccItDur(x); }); const d=n-e; return d>1500&&d<16e3?(W.end!=null?W.end:nm):""; } return ""; }
/* 粉絲：你手上這支在哪個字裡 */
function ccWordBan(ls,art){ const e=document.getElementById("ccCmd"); if(!e||art) return; const w=ccWord(ls); if((e.dataset.w||"")===w) return; e.dataset.w=w; if(!w){ if(!activeCmd()) e.className="cc3-cmd"; return; } const L=[...w.replace(/\s/g,"")], me=L[strHash(ls.cid+"|"+ccMe())%L.length]; e.className="cc3-cmd on"; e.innerHTML=`全場排字<small>你的手燈在「${esc(me)}」裡</small>`; }

/* ---------- 每 0.4 秒看一次：現在哪首、要不要換鏡頭 ---------- */
function ccBeat(){ const box=ccOn(); if(!box){ ccEnd(); return; } const ls=lightsea(); if(!ls) return; const art=box.classList.contains("stage"), p=ls.play, tl=ls.tl;
  if(CC.net&&CC.net.cid!==ls.cid) ccNetOn(ls.cid);
  if(p&&p.sid){ const k=p.sid+"@"+p.at, tr=trackOf(p.sid), left=tr?p.at+tr.dur*1000-Date.now():0; if(!CC.au||CC.au.key!==k){ if(CC.au) ccSongEnd(CC.au,art); if(left>0) ccAudio(p.sid,p.at,ls.gid,p.ch); else ccAudioStop(); } } else if(CC.au){ ccSongEnd(CC.au,art); ccAudioStop(); }
  const a=CC.au, t=ccT(); if(a&&t>a.tr.dur+.4&&!a.done){ a.done=true; ccSongEnd(a,art); }
  ccSub(); { const tk=tl&&tl.talk; if(tk){ CC.talk=true; if(!(ls.say&&ls.say.ts>=tk.at-3000)) CC.talkBy=""; const e=document.getElementById("ccTkT"); if(e) e.textContent=ccMin(Math.max(0,(tk.end-Date.now())/1000)); } } const st=CC.st, cmd=activeCmd(), cue=lsCue(), glow=box.dataset.glow, S2=st&&st.st;
  if(tl&&tl.done&&!CC.fin&&Date.now()-(CC.sumT||0)>7000&&!ccWord(ls)&&(CC.fin0=CC.fin0||Date.now())<Date.now()-2500){ CC.fin=1; if(CC.st){ CC.st.confetti(); CC.st.sparks(5); } setTimeout(()=>{ const l=lightsea(); if(l&&ccOn()) ccFinal(l); },1500); } const n=document.getElementById("ccNow"); if(n) n.textContent=a&&!a.done&&t>-4?`《${trackName(a.sid)}》${tl?`　${tl.sn}／${tl.total}`:""}`:tl&&tl.talk?"說話時間":tl&&tl.done?"謝謝大家":"";
  ccWordBan(ls,art); { const w=ccWord(ls), l=!art&&layer.querySelector(".concert-ls"); if(l&&l._ls&&!!w!==!!CC.wd){ CC.wd=!!w; l._ls._col=""; if(w){ l._ls._dk=0; l._ls.set("glow","#FFFFFF"); l._ls._col=SEA.color; } } } const live=!!(a&&!a.done&&t>-4), cheer=!art&&ccCheerOn()&&live&&!(ccWord(ls)&&!a.notes.some(x=>x.t>t-.5&&x.t<t+2.6))&&a.notes.some(x=>x.t>t-2&&x.t<t+7);
  box.classList.toggle("cheer",cheer); if(!S2) return;
  S2.col=ls.color?(ls.color.toUpperCase()==="#FFFFFF"?"#FFFFFF":ccVivid(ls.color)):box.dataset.lit; S2.col2=ls.color?ccMix(ls.color):box.dataset.glow2; S2.fx=cue&&!(ls.fxTs&&a&&ls.fxTs>a.at)?(cue.fx==="flash"?"wave":cue.fx):ls.fx||"breath"; S2.dim=cue?Math.max(.12,cue.dim):live?1:.78; S2.white=cmd&&cmd.type==="white"?1:0; S2.wave=cmd&&(cmd.type==="wave"||cmd.type==="mission"&&ui.misHide!==cmd.ts)?1:0; S2.text=ccWord(ls); const ch=!!(cue&&cue.ph==="副歌"); if(ch&&!S2.chorus&&st){ st.sparks(2.6); st.ripple(1); } S2.chorus=ch;
  S2.title=!live&&!CC.talk&&!CC.fin&&Date.now()-(CC.sumT||0)>7500?String(ls.title||""):live&&t<5&&Date.now()-(CC.sumT||0)>6500?trackName(a.sid):""; S2.sub=S2.title&&!live?(groupOf(ls.gid)||{}).name||"":"";
  const v=art?"stage":cheer?"cheer":CC.talk?"close":"seat"; if(v!==S2.view) S2.view=v; S2.talkBy=CC.talk?CC.talkBy||"":""; ccCastNow(ls);
  const by=CC.talk?CC.talkBy||"":"", sk=ls.gid+"|"+by+"|"+(by||!tl||!tl.it?"":(tl.it.scr||"")+tl.it.sid); if(CC.sk!==sk){ CC.sk=sk; ccScreen(st,ls.gid,tl&&tl.it,by); }
  if(cmd&&cmd.type==="pop"&&CC.pop!==cmd.ts){ CC.pop=cmd.ts; st.confetti(); st.sparks(3); st.ripple(1.3); } }
/* 燈光要有顏色：代表色太淡的團，保留色相、把彩度拉起來（純白、純灰就給很淡的藍白） */
function ccHsl(h){ const m=/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h||""); if(!m) return [330,.8,.65]; const [r,g,b]=[1,2,3].map(i=>parseInt(m[i],16)/255), mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn; if(!d) return [0,0,l]; const s=d/(1-Math.abs(2*l-1)), k=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4; return [k*60,s,l]; }
function ccHex(h,s,l){ const a=s*Math.min(l,1-l), f=n=>{ const k=(n+h/30)%12; return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,"0"); }; return "#"+f(0)+f(8)+f(4); }
function ccVivid(h){ const [a,s,l]=ccHsl(h); if(s*(1-Math.abs(2*l-1))<.05) return "#A9BCFF"; return ccHex(a,Math.max(s,.86),Math.max(.52,Math.min(.68,l))); }
function ccMix(h){ const [a,s]=ccHsl(ccVivid(h)); return ccHex((a+(a>200&&a<300?52:a>=300||a<20?-48:a<75?-24:34)+360)%360,s,.66); }
/* 每一格：拍子、歌的秒數（給跑道）、音量 */
function ccTickF(api,time,dt){ const a=CC.au, s=api.st; if(a&&!a.done&&a.notes.length&&s.view==="cheer"){ const t=ccT(); for(const n of a.notes){ if(n.t>t-.24) break; if(!n.r&&!n.ms){ n.ms=1; a.m++; a.combo=0; ccJudge("Miss",0); } } } s.btz=0; if(!a||a.done){ s.beat*=Math.exp(-dt*4); s.song=null; s.en+=(.45-s.en)*dt; return; } const t=ccT(), bpm=a.tr.bpm||0; let b=0; if(bpm&&t>0){ const ph=((t-(a.tr.offset||0))*bpm/60)%1; b=Math.exp(-(ph<0?ph+1:ph)*4.2); } if(a.an&&t>0){ try{ a.an.getByteFrequencyData(a.an._d); let v=0; for(let i=2;i<14;i++) v+=a.an._d[i]; v/=12*255; b=bpm?b*(.4+.8*v):Math.max(0,v-.45)*2; }catch(e){} } s.beat=b; s.song={t,notes:a.notes,bt:(t-(a.tr.offset||0))*(bpm||108)/60};
  const c=Math.max(1,CC.net?Object.keys(CC.net.who).length+1:1); let r=0,k=0; for(let i=a.notes.length-1;i>=0&&k<4;i--){ const n=a.notes[i]; if(n.t>t-1||n.type!=="c") continue; k++; r+=Math.min(1,((CC.hit.get(i)||{}).size||0)/c); } s.en+=((.5+.5*(k?r/k:0)+(s.chorus?.12:0))-s.en)*Math.min(1,dt*1.5); }

/* ---------- 喊、揮 ---------- */
function ccDo(kind,tp,x){ const a=CC.au, st=CC.st; if(!a||a.done||!ccOn()||!ccOn().classList.contains("cheer")) return false; const now=(tp-a.zero)/1000-(a.lat||0), ln=x!=null&&st&&st.laneAt?st.laneAt(x):null; let best=null, bd=9; for(const n of a.notes){ if(n.t-now>.26) break; if(n.r||n.ms||now-n.t>.24) continue; if(kind==="swing"&&n.type!=="s") continue; if(kind==="down"&&n.type==="s") continue; const d=Math.abs(n.t-now)+(n.type==="c"&&ln!=null&&ln!==n.lane?.06:0); if(d<bd){ bd=d; best=n; } } if(!best) return false;
  const pf=bd<=.095; best.r=pf?"p":"g"; best.rt=performance.now(); a.hits++; a[best.r]++; a.combo++; a.max=Math.max(a.max,a.combo); a.score+=(pf?100:50)+Math.min(a.combo,50)*2; CC.tot[a.key]=a.score; ccJudge(pf?"Perfect":"Good",a.combo); ccHud(); if(st){ st.hit(best); if(best.type==="c") st.say(best.text); } ccHitBy(best.i,ccMe()); ccPush(best.i); try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} return true; }
/* 手指：應援時是按音符、揮手燈；其他時候一指拖曳轉頭、兩指縮放、點兩下回到原本的方向。走動用左下角的搖桿 */
function ccInput(box){ const P=new Map(); let p=null, pd=0, tap0=0; const stage=box.classList.contains("stage"), stick=()=>{ const e=box.querySelector(".concert-ls"); return e&&e._ls; };
  const zx=e=>{ const r=box.getBoundingClientRect(); return (e.clientX-r.left)/r.width*box.clientWidth; }, gap=()=>{ const a=[...P.values()]; return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); };
  box.addEventListener("pointerdown",e=>{ if(e.target.closest("button,.st-shw,.st-bd,.cc3-joy")) return; const a=CC.au; if(a&&a.go){ const g=a.go; a.go=null; audioUnlock(); g(); } const play=box.classList.contains("cheer"); P.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(P.size===2){ pd=gap(); if(!play){ p=null; return; } } p={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:performance.now(),d:0,id:e.pointerId,play,u:play&&ccDo("down",performance.now(),zx(e))}; });
  box.addEventListener("pointermove",e=>{ const q=P.get(e.pointerId); if(!q) return; q.x=e.clientX; q.y=e.clientY; if(P.size===2&&!(p&&p.play)){ const g=gap(); if(pd&&CC.st&&CC.st.zoom) CC.st.zoom(g/pd); pd=g; return; } if(!p||p.id!==e.pointerId) return; const dx=e.clientX-p.lx, dy=e.clientY-p.ly; p.lx=e.clientX; p.ly=e.clientY;
    if(!p.play&&CC.st&&CC.st.turn) CC.st.turn(dx,dy); if(stage) return; const v=Math.abs(dx)+Math.abs(dy), l=stick(); if(l){ l.set("rv",dx*.0042); if(l.st) l.st.sv+=dy*.0024; } onSwingMove(v); if(!p.play) return; if(CC.st) CC.st.st.boost=Math.min(1.2,CC.st.st.boost+v*.0025); p.d+=dx; if(Math.abs(p.d)>26){ p.d=0; ccDo("swing",performance.now()-30); } });
  const up=e=>{ P.delete(e.pointerId); pd=0; if(!p||p.id!==e.pointerId) return; const still=performance.now()-p.t<260&&Math.hypot(p.lx-p.x,p.ly-p.y)<14; if(p.play){ if(!p.u&&performance.now()-p.t<260&&Math.abs(p.lx-p.x)<20) ccDo("tap",p.t); } else if(still){ const n=performance.now(); if(n-tap0<340){ tap0=0; ccFol(""); if(CC.st&&CC.st.home) CC.st.home(); } else tap0=n; } p=null; };
  box.addEventListener("pointerup",up); box.addEventListener("pointercancel",e=>{ P.delete(e.pointerId); p=null; pd=0; }); ccJoy(box); }
function ccJoy(box){ const j=box.querySelector(".cc3-joy"); if(!j) return; const k=j.firstElementChild; let id=null; const mv=e=>{ const r=j.getBoundingClientRect(), R=r.width/2; let x=(e.clientX-r.left-R)/(R*.72), y=(e.clientY-r.top-R)/(R*.72); const d=Math.hypot(x,y); if(d>1){ x/=d; y/=d; } k.style.transform=`translate(${x*R*.5}px,${y*R*.5}px)`; if(CC.st&&CC.st.joy) CC.st.joy(x,-y); };
  const end=e=>{ if(e.pointerId!==id) return; id=null; k.style.transform=""; j.classList.remove("on"); if(CC.st&&CC.st.joy) CC.st.joy(0,0); }; j.addEventListener("pointerdown",e=>{ id=e.pointerId; try{ j.setPointerCapture(id); }catch(x){} j.classList.add("on"); e.preventDefault(); mv(e); }); j.addEventListener("pointermove",e=>{ if(e.pointerId===id) mv(e); }); j.addEventListener("pointerup",end); j.addEventListener("pointercancel",end); j.addEventListener("lostpointercapture",end); }
/* 藝人走到哪，粉絲那邊也看得到：走動時傳，停下來再傳一次，之後每 10 秒報一次；人越多傳得越疏 */
function ccWalk(){ const st=CC.st, mid=ui.stMid; if(!st||!st.where||!ccOn()||!ccOn().classList.contains("stage")) return; const b=document.getElementById("ccBk"); if(b) b.hidden=!st.st.man; if(!st.st.man) return; const w=st.where(); if(!w) return; const n=CC.net, c=n?Object.keys(n.who).length+1:1, ar=n?Object.values(n.who).filter(x=>x.r).length+1:1, mv=w.sp>.15, t=Date.now(), gp=mv?Math.max(600,c*ar/40*1000):CC.wMv?0:10e3; if(t-(CC.wT||0)<gp) return; if(ccSend({k:"w",m:mid,x:+w.x.toFixed(2),z:+w.z.toFixed(2),a:+w.r.toFixed(2)})){ CC.wT=t; CC.wMv=mv; } }
/* 台上有誰、長什麼樣子：髮型髮色自己選（沒選的每個人固定一種），第二首歌換一套衣服 */
const CC_HR=["短髮","鮑伯","側馬尾","長髮"], CC_HC=["#1b1618","#4a2a1e","#8a5a3a","#d9b077","#e9e4e2","#e58fae","#b23a4e","#7c6bd0","#4f86c6","#5f9c86"];
const ccLook=mid=>{ const o=((S.get(K.ccLook,{})||{})[mid])||{}, h=strHash("lk"+mid); return {h:o.h>=0&&o.h<4?+o.h:h%4, c:CC_HC.includes(o.c)?o.c:CC_HC[[0,1,2,3,0,5,1][(h>>>3)%7]]}; };
function ccCastNow(ls){ const st=CC.st; if(!st||!st.cast||!ls) return; let ms=grpMembers(ls.gid).filter(x=>MEMBERS[x]&&!MEMBERS[x].official); const me=ccOn()&&ccOn().classList.contains("stage")?ui.stMid:""; if(me&&MEMBERS[me]&&MEMBERS[me].group===ls.gid&&!ms.includes(me)) ms.push(me); if(ms.length>24) ms=ms.filter((x,i)=>i<23||x===me).slice(0,24); const fit=ls.tl?(ls.tl.sn||1)>1&&(ls.tl.sn||1)%2===0?1:0:0; st.cast(ms.map(id=>{ const k=ccLook(id); return {id,hair:k.h,hc:k.c,fit}; }),me); }
function ccFol(id){ CC.fol=id||""; if(CC.st&&CC.st.follow) CC.st.follow(CC.fol); const b=document.getElementById("ccFo"); if(b){ b.textContent=CC.fol?artName(CC.fol,"feed"):"直拍"; b.classList.toggle("on",!!CC.fol); } const o=layer.querySelector(".cc3-who"); if(o) o.remove(); }
function ccWhoS(){ const ls=lightsea(), box=ccOn(), o=layer.querySelector(".cc3-who"); if(o){ o.remove(); return; } if(!ls||!box) return; const ms=grpMembers(ls.gid).filter(x=>MEMBERS[x]&&!MEMBERS[x].official).slice(0,24); const d=document.createElement("div"); d.className="cc3-who"; d.innerHTML=`${CC.fol?`<button data-a="ccFoG" data-v="">看全景</button>`:""}${ms.map(m=>`<button data-a="ccFoG" data-v="${m}" class="${CC.fol===m?"on":""}"><span class="av" style="background:${grad(MEMBERS[m].g)}">${mAvIn(m)}</span>${esc(artName(m,"feed"))}</button>`).join("")}`; box.appendChild(d); }
function ccLookS(){ const mid=ui.stMid, k=ccLook(mid); stSheet(`<b class="st-sht">髮型</b><div class="cc3-tx">${CC_HR.map((n,i)=>`<button class="${k.h===i?"on":""}" data-a="ccLk" data-k="h" data-v="${i}">${n}</button>`).join("")}</div><b class="st-sht">髮色</b><div class="st-cols cc3-hc">${CC_HC.map(c=>`<button class="${k.c===c?"on":""}" data-a="ccLk" data-k="c" data-v="${c}" style="background:${c}" aria-label="髮色"></button>`).join("")}</div>`); const w=layer.querySelector(".st-shw"); if(w) w.classList.add("clr"); }
/* 一首歌結束：等級、分數、名次；整場結束再出前五名（S 級照原本的積分規則） */
function ccSongEnd(a,art){ if(!a||a.sum) return; a.sum=true; const tot=a.notes.length; if(art||!a.hits||!tot) return; const acc=(a.p+a.g*.6)/tot, gr=acc>=.95?"S":acc>=.85?"A":acc>=.7?"B":"C"; ui.chantBest=Math.max(ui.chantBest||0,ccTotal());
  const ls=lightsea(); if(ls&&!ls.demo){ try{ const A=S.get(K.ccCheer,{})||{}; Object.keys(A).forEach(k=>{ if(ccOld(k)) delete A[k]; }); const c=A[ls.cid]=A[ls.cid]||{}, o=c[ccMe()]; c[ccMe()]={n:ccNm(),s:Math.max(ccTotal(),(o&&o.s)||0)}; S.set(K.ccCheer,A); }catch(e){} }
  ccSend({k:"p",n:ccNm(),sc:ccTotal()}); const R=ccRank(); ui.ccRank=R.L.length>1?R.i:0;
  ccSumShow(`<small>《${esc(trackName(a.sid))}》</small><b>${gr}</b><p class="big">${fmt(a.score)}</p><p>Perfect ${a.p}　Good ${a.g}　Miss ${tot-a.p-a.g}<br>最高連擊 ${a.max}${R.L.length>1?`　目前第 ${R.i} 名`:""}</p>`,6500); if(CC.st&&(gr==="S"||gr==="A")) CC.st.confetti(); }
function ccSumShow(h,ms){ const e=document.getElementById("ccSum"); if(!e) return; e.innerHTML=h; e.classList.add("on"); CC.sumT=Date.now(); clearTimeout(CC.sumO); if(ms) CC.sumO=setTimeout(()=>e.classList.remove("on"),ms); }
function ccFinal(ls){ const A=(S.get(K.ccCheer,{})||{})[ls.cid]||{}, by={}; ccRank().L.forEach(x=>{ by[x.u]=x; }); for(const u in A){ const x=A[u]; if(x&&x.s) by[u]={u,n:x.n||"粉絲",sc:Math.max(x.s,(by[u]||{}).sc||0),me:u===ccMe()?1:0}; } const L=Object.values(by).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc); if(!L.length) return; const i=L.findIndex(x=>x.me); ui.ccRank=i>=0&&L.length>1?i+1:0;
  ccSumShow(`<small>今晚的名次</small><ol>${L.slice(0,5).map((x,k)=>`<li class="${x.me?"me":""}"><i>${k+1}</i><span>${esc(x.n)}</span><em>${fmt(x.sc)}</em></li>`).join("")}${i>4?`<li class="me"><i>${i+1}</i><span>${esc(L[i].n)}</span><em>${fmt(L[i].sc)}</em></li>`:""}</ol>`,0); }

/* ---------- 畫面 ---------- */
const cc3dLoad=()=>loadThree().then(()=>lazy("stageav").catch(()=>{})).then(()=>lazy("stage3d"));
function ccMount(box,view,re){ const host=box.querySelector(".cc-3d"), cv=box.querySelector(".cc-sea"), glow=box.dataset.glow, ld=box.querySelector(".cc3-ld"), done=()=>{ box.classList.add("rdy"); }; const old=()=>{ done(); if(cv&&cv.isConnected){ seaRun2D(cv,glow); seaRun(cv,glow); } }; if(!C3.gl()){ old(); return; }
  cc3dLoad().then(()=>{ if(!box.isConnected) return; try{ const s=STG.mount(host,{view,tick:ccTickF,size:CC.size,seat:CC.seat,intro:!re,wait:!!window.STAV,onready:done}); CC.st=s; CC.sk=""; s.st.col=box.dataset.lit; s.st.col2=box.dataset.glow2; s.onfol=()=>ccFol(""); s.onlost=()=>{ if(!box.isConnected||CC.st!==s) return; box.classList.remove("rdy"); s.destroy(); CC.st=null; if((CC.lost=(CC.lost||0)+1)<4) ccMount(box,view,1); else old(); }; box.classList.add("is3d"); ccBeat(); setTimeout(done,14e3); }catch(e){ console.warn("stage3d",e); old(); } }).catch(old); }
/* 在演唱會頁面就先把場館和人物抓好，按進場才不用等 */
function ccPre(){ if(CC.pre||!C3.gl()) return; CC.pre=1; setTimeout(()=>{ cc3dLoad().then(()=>window.STAV&&STAV.load("co/av/")).catch(()=>{ CC.pre=0; }); },600); }
function ccEnd(){ clearInterval(CC.iv); CC.iv=null; ccAudioStop(); ccNetOff(); if(CC.st){ CC.st.destroy(); CC.st=null; } CC.sk=""; CC.talk=false; CC.hit=new Map(); CC.fin=0; CC.fin0=0; CC.wd=false; CC.sumT=0; CC.game=false; CC.fol=""; CC.lost=0; CC.wT=0; ui.ccRank=0; }
function ccStart(box,view){ ccEnd(); const ls=lightsea(); if(CC.cid!==ls.cid+"|"+ls.ts){ CC.cid=ls.cid+"|"+ls.ts; CC.tot={}; } CC.size=ls.size||3; setTimeout(ccHud,0); CC.seat=CC.seatN||"floor"; ccMount(box,view); if(!ls.demo||window.__ccWs) ccNetOn(ls.cid); ccInput(box); CC.iv=setInterval(()=>{ ccBeat(); ccWalk(); },400); ccBeat(); ccWho(); }
const ccShell=(ls,g,glow,cls,x,inner)=>`<div class="concert2 cc3 ${cls}" role="dialog" aria-label="演唱會" data-glow="${glow}" data-lit="${ccVivid(glow)}" data-glow2="${ccMix(glow)}"><canvas class="cc-sea"></canvas><div class="cc-3d"></div><i class="cc-shade"></i><div class="cc3-ld"><b>${esc((g||{}).name||"")}</b><small>入場中</small></div><div class="cc3-joy" aria-label="走動"><i></i></div>
    <header class="cc3-top"><button class="cc3-x" data-a="${x}" aria-label="離開"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><div><b>${esc(ls.title||"")}</b><small id="ccNow"></small></div><span class="r"><i id="ccScore"></i><i id="ccCount"></i></span></header>
    <button id="ccSnd" class="cc3-snd" data-a="ccSnd" hidden>點一下開聲音</button>
    <div id="ccTog" class="cc3-tog"></div><div id="ccSum" class="cc3-sum"></div><div id="ccCmd" class="cc3-cmd"></div><div id="ccMis" class="cc-mis" hidden><i></i><b></b></div>
    <div id="ccSub" class="cc3-sub"></div>${inner}</div>`;
concertOn=function(){ const ls=lightsea(); if(!ls){ toast("現在沒有演唱會"); return; } if(!ls.demo&&!tourGate()) return; audioUnlock(); const cc=curConcert(), z=ccMySeat(cc); if(!z){ ccPick(cc,()=>concertOn()); return; } CC.seatN=z; ui.ccSeatT=ls.demo?"":ccSeatTxt(cc,z);
  const gid0=ls.gid, own=hasStick(gid0), gid=own?gid0:"generic", g=groupOf(gid0), glow=gTheme(gid0)||stickOf(gid).glow||GRADS[g.g%GRADS.length][0]; ui.ccCount=1; ui.swings=0; ui.heat=0; ui.ccStart=Date.now(); ui.ccGroup=gid0;
  layer.innerHTML=ccShell(ls,g,glow,"","concertOff",`<div class="ls-box concert-ls" data-ls="${gid}" data-o="swing,bright,pulse,still${rwGold()?",gold":""}"></div><div id="ccLog" class="cc3-log"></div>
    <nav class="cc3-ft"><button data-a="ccCheer" class="${ccCheerOn()?"on":""}">應援</button><button data-a="ccFo" id="ccFo">直拍</button><button data-a="ccChg">座位</button>${cc&&cc.re?`<button data-a="ccReS">曲目</button></nav>`:""}${cc&&cc.re?"":`<button data-a="bdOpen" id="ccBd">舉牌</button><button data-a="ccChat">留言</button></nav>`}`);
  mountSticks(layer); const box=ccOn(); clearInterval(ccTimer); ccTimer=setInterval(ccTick,400); ccStart(box,"seat"); ccTick(); };
artStageOn=function(){ const s=session(), mid=s.member||uniMe(), ls=lightsea(); if(!ls){ toast("現在沒有演唱會"); return; } audioUnlock(); const g=groupOf(ls.gid), glow=gTheme(ls.gid)||GRADS[g.g%GRADS.length][0]; ui.stMid=mid; ui.ccCount=1;
  layer.innerHTML=ccShell(ls,g,glow,"stage","stOff",`<div class="st-bds" id="stBds"></div><nav class="cc3-rt"><button data-a="ccBk" id="ccBk" hidden>回隊形</button><button data-a="ccFp">第一人稱</button><button data-a="ccLkS">造型</button></nav><div id="ccLog" class="cc3-log"></div><div class="st-dock" id="stDock">${stDockHtml()}</div>`);
  const box=ccOn(); clearInterval(ccTimer); ccTimer=setInterval(()=>{ ccTick(); stTick(); },400); ccStart(box,"stage"); ccTick(); clearInterval(ui.stBdT); ui.stBdT=setInterval(stBoardPop,2300); setTimeout(stBoardPop,700); };
/* 藝人的控台：平常只有「跟大家說」和一排字；燈色、效果按了才打開 */
stDockHtml=function(){ const ls=lightsea(); if(!ls||!stCan()) return ""; const cc=curConcert(), tl=cc&&ccTimeline(cc), nx=tl&&tl.next, left=tl&&tl.cur?Math.max(0,Math.round((tl.cur.at+(trackOf(tl.cur.sid)||{dur:180}).dur*1000-Date.now())/6e4)):0;
  return `${tl&&tl.talk?`<p class="cc3-nx">說話時間　還有 <b id="ccTkT">${ccMin(Math.max(0,(tl.talk.end-Date.now())/1000))}</b>${nx?`　下一首《${esc(trackName(nx.sid))}》`:""}</p>`:nx?`<p class="cc3-nx">下一首　《${esc(trackName(nx.sid))}》${left?`　約 ${left} 分後`:""}</p>`:""}<button class="cc3-say" data-a="ccSay">跟大家說…</button><nav class="cc3-ft"><button data-a="ccLight">燈光</button><button data-a="ccCmds">指揮</button><button data-a="ccPop">彩帶</button><button data-a="stMenu">更多</button></nav>`; };
function ccLight(){ setTimeout(()=>{ const w=layer.querySelector(".st-shw"); if(w) w.classList.add("clr"); },0); const ls=lightsea()||{}, col=ls.color||"", fx=ls.fx||"breath", mid=ui.stMid; stSheet(`<b class="st-sht">燈色</b><div class="st-cols">${[["",grad(MEMBERS[mid].g)],...LS_COLORS.map(h=>[h,h])].map(([v,bg])=>`<button class="${col===v?"on":""}" data-a="stColor" data-v="${v}" style="background:${bg}" aria-label="燈色"></button>`).join("")}</div><b class="st-sht">效果</b><div class="cc3-tx">${Object.entries(LS_FX).map(([k,l])=>`<button class="${fx===k?"on":""}" data-a="stFx" data-v="${k}">${l}</button>`).join("")}</div>`); }
const ccReLight=()=>{ if(layer.querySelector(".st-shw .st-cols")){ layer.querySelector(".st-shw").remove(); ccLight(); const w=layer.querySelector(".st-shw"); if(w){ w.style.transition="none"; w.firstElementChild.style.transition="none"; w.classList.add("open"); } } };
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!ccOn()) return; const a=t.dataset.a;
  if(a==="ccCheer"){ const v=CC.game=!ccCheerOn(); t.classList.toggle("on",v); if(v){ ccFol(""); if(CC.st) CC.st.home(); const u=CC.au; toast(u&&!u.done?"音符滑到線上就按下去":"下一首開始就能跟著喊"); } ccBeat(); }
  else if(a==="ccFo") ccWhoS(); else if(a==="ccFoG"){ if(CC.game&&t.dataset.v){ CC.game=false; const c=layer.querySelector('[data-a="ccCheer"]'); if(c) c.classList.remove("on"); } ccFol(t.dataset.v); ccBeat(); }
  else if(a==="ccFp"){ const s=CC.st&&CC.st.st; if(s){ s.fp=s.fp?0:1; t.textContent=s.fp?"看到自己":"第一人稱"; } }
  else if(a==="ccBk"){ if(CC.st){ CC.st.back(); CC.st.home(); ccSend({k:"w",m:ui.stMid,off:1}); t.hidden=true; } }
  else if(a==="ccLkS") ccLookS(); else if(a==="ccLk"){ const mid=ui.stMid, A=S.get(K.ccLook,{})||{}, o=A[mid]=Object.assign({},A[mid]); if(t.dataset.k==="h") o.h=+t.dataset.v; else o.c=t.dataset.v; S.set(K.ccLook,A); t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b===t)); ccBeat(); ccNudge(); }
  else if(a==="ccChat") ccChat(); else if(a==="ccChg"){ const c=curConcert(); if(c){ ccEnd(); ccPick(c,()=>concertOn()); } } else if(a==="ccSay") ccSay(); else if(a==="ccLight") ccLight();
  else if(a==="ccCmds") stSheet(`<div class="cc3-ls">${[["wave","一起揮"],["white","亮白燈"],["mission","全場任務"]].map(([k,l])=>`<button data-a="stCmd" data-v="${k}">${l}</button>`).join("")}</div>`);
  else if(a==="ccPop"){ lsCmd("pop"); ccBeat(); ccNudge(); }
  else if(a==="ccSnd"){ audioUnlock(); const u=CC.au; if(u&&u.go){ const g=u.go; u.go=null; g(); } else ccTap(false); }
  else if(a==="stColor"||a==="stFx"){ ccNudge(); setTimeout(()=>{ ccReLight(); ccBeat(); },0); }
  else if(a==="stCmd"){ ccNudge(); if(t.dataset.v!=="text") setTimeout(()=>{ const w=layer.querySelector(".st-shw"); if(w) w.remove(); ccBeat(); },0); }
  else if(a==="stPlay"||a==="stEnd") ccNudge(); });
/* 離開：關掉聲音、通道、3D */
const _ccOff=concertOff; concertOff=function(){ const a=CC.au; if(a) ccSongEnd(a,true); ccEnd(); const d=!!ui.lsDemo; ui.lsDemo=null; ui.ccDemoSeat=""; _ccOff.apply(this,arguments); if(d) try{ render(); }catch(e){} };
const _stOff9=stOff; stOff=function(){ ccEnd(); ui.lsDemo=null; return _stOff9.apply(this,arguments); };
rgSync=function(){};   /* 舊的「加入音樂挑戰」不再跳出來；管理員在後台試玩節拍還是用原本的 */
/* 試看（管理員）：5 秒後開始唱，只在這支手機上，不會通知任何人 */
function ccDemoSet(gid,sid){ const T=getTracks(), own=Object.keys(T).filter(id=>{ const x=songOf(id); return x&&x.gid===gid; }).slice(0,2), set=sid?[sid]:[...own,"demo"]; ui.rgDemoG=gid; const n=Date.now(); ui.lsDemo={id:"demo",demo:true,gid,title:(groupOf(gid)||{}).name+" LIVE",startTs:n+5000,endTs:n+30*60e3,setlist:sid?set.map(x=>({sid:x})):[{sid:set[0]},{tk:60},...set.slice(1).map(x=>({sid:x}))],nIa:set.length+1,size:ui.ccDemoSize||ccSizeNow(gid)}; audioUnlock(); trackBuffer(set[0]).catch(()=>{}); }
demoConcert=function(sid){ const x=sid!=="demo"&&songOf(sid); ccDemoSet(x?x.gid:coreStickGroup(),sid); concertOn(); };
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; if(t.dataset.a==="ccTry"&&isAdminAcct()&&!liveConcert()){ const me=(session()||{}).member||uniMe(), g=MEMBERS[me]&&MEMBERS[me].group; ccDemoSet(followed().includes(g)||!followed().length?g||coreStickGroup():coreStickGroup()); concertOn(); } });
