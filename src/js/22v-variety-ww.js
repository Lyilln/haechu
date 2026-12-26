/* 12/26 她：驚人的星期六不再開新的，換成娛樂圈狼人殺（節目名還沒定，先叫 AFTER PARTY）。
   規則照專案文件「娛樂圈黑手黨・規則與生圖指令」：房間制、藝人粉絲都能玩；自己開房或隨機配對；即時局／慢速局。
   一桌一份資料（daisuki_ww_r_房號），大廳直接列出這支手機收到的所有桌。
   換階段沒有伺服器：誰的手機先發現時間到了／大家都做完了，就由誰結算（CAS，只會成功一次）。
   先只開給管理員試；大廳裡有「開放給大家」「隨機配對」兩個開關（只有管理員看得到）。 */
const WW_CFG="daisuki_ww_cfg", WW_P="daisuki_ww_r_", WW_NAME="AFTER PARTY", WW_V="1226";
const WWR={
  pap:["狗仔","w","paparazzi","每晚和隊友一起爆料一個人"],
  edi:["總編","w","editor","被投票出局時，可以再爆料一個人一起帶走"],
  lek:["爆料帳號","w","leaker","白天可以自爆刪帳號，直接帶走一個人"],
  mol:["內鬼","w","mole","經紀人查你，會顯示成公司的人"],
  man:["經紀人","g","manager","每晚查一個人是不是爆料組"],
  pr:["危機公關","g","pr","「撤稿」救一個人、「反爆料」讓一個人出局，整場各一次"],
  grd:["保鏢","g","guard","每晚保護一個人，不能連兩晚保護同一人"],
  fs:["站姐","g","fansite","出局時，可以公開一個人的身分"],
  cp:["CP 粉","g","cpfan","第一晚把兩個人配成秘密戀愛，一個出局另一個跟著出局"],
  mk:["忙內","g","maknae","被投票出局時翻牌，留下來繼續講話，但不能再投票"],
  law:["法務","g","legal","整場一次，白天提告一個人：對方是爆料組就出局，不是就換你出局"],
  eld:["元老前輩","g","elder","第一次被爆料不會倒；但被大家投出去，全桌失去能力"],
  trn:["練習生","g","trainee","沒有能力，靠推理和投票"],
  top:["話題王","t","trend","被投票出局就自己贏（黑紅也是紅）"]};
const WW_LT={fs:1,cp:1,mk:1,trn:1};
const WW_PRE={6:"pap pap man pr trn trn",7:"pap pap man pr grd trn trn",8:"pap pap edi man pr grd trn trn",9:"pap pap mol man pr fs trn trn trn",10:"pap pap edi man pr grd mk trn trn trn",11:"pap pap edi mol man pr grd fs mk trn trn",12:"pap pap edi lek man pr grd fs mk trn trn trn"};
const WW_FAC={w:"爆料組",g:"公司",t:"自己一國"};
const WW_RT={night:120e3,day:240e3};

/* ---------- 誰可以看到、我是誰 ---------- */
const wwCfg=()=>S.get(WW_CFG,{})||{};
const wwAdm=()=>{ try{ return isAdminAcct()||tstMe()==="husay"; }catch(e){ return false; } };
const wwSee=()=>!!wwCfg().open||wwAdm();
const wwMe=()=>myEmail();
function wwMyName(){ const s=session()||{}; if(s.role==="artist"&&MEMBERS[s.member]) return MEMBERS[s.member].name; const e=wwMe(); return (S.get(K.nicks,{})||{})[e]||(ACCOUNTS[e]||{}).name||ME.name||"粉絲"; }
const wwRS=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("s")==="ww"; }catch(e){ return false; } };
const wwRid=()=>{ try{ return new URLSearchParams(location.hash.split("?")[1]||"").get("r")||""; }catch(e){ return ""; } };

/* ---------- 資料 ---------- */
const wwKey=id=>WW_P+id, wwGet=id=>S.get(wwKey(id),null);
function wwRooms(){ const L=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf(WW_P)===0){ const r=S.get(k,null); if(r&&r.id&&r.st!=="gone") L.push(r); } } }catch(e){} const now=Date.now();
  return L.filter(r=>r.st==="on"||(r.st==="wait"&&now-(r.up||r.ts)<3*36e5)||(r.st==="done"&&now-(r.endAt||r.up)<12*36e5)); }
function wwEdit(id,fn,msg){ return mkEdit(wwKey(id),v=>{ const r=v?JSON.parse(JSON.stringify(v)):null, o=fn(r); if(!o) return false; o.up=Date.now(); return {v:o}; })
  .then(ok=>{ wwRr(); return ok; }).catch(()=>{ toast(msg||"沒送出，再試一次"); }); }
function wwRr(){ if(!wwRS()) return; const y=window.scrollY; render(); window.scrollTo(0,y); }

/* ---------- 規則引擎 ---------- */
const wwU=r=>r.seats.map(s=>s.u);
const wwAl=r=>wwU(r).filter(u=>r.alive[u]);
const wwFac=(r,u)=>WWR[r.roles[u]][1];
const wwWolf=(r,u)=>wwFac(r,u)==="w";
const wwCan=(r,u,k)=>!!(r.alive[u]&&r.roles[u]===k&&!(r.noAb&&WWR[k][1]==="g"));
const wwNm=(r,u)=>{ const s=r.seats.find(x=>x.u===u); return s?s.n:"?"; };
function wwDl(r,ph,now){ if(r.mode==="rt") return now+WW_RT[ph]; const d=new Date(now);
  if(ph==="night"){ d.setHours(9,0,0,0); if(d.getTime()<=now+2*36e5) d.setDate(d.getDate()+1); } else { d.setHours(21,0,0,0); if(d.getTime()<=now+36e5) d.setDate(d.getDate()+1); } return d.getTime(); }
function wwDeal(r){ const U=wwU(r), R=r.set.slice(); for(let i=R.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=R[i]; R[i]=R[j]; R[j]=t; }
  const now=Date.now(); r.roles={}; r.alive={}; U.forEach((u,i)=>{ r.roles[u]=R[i]; r.alive[u]=1; });
  Object.assign(r,{st:"on",day:1,ph:"night",at:now,dl:wwDl(r,"night",now),n:{},v:{},pot:{s:1,k:1},log:[],hot:[],priv:{},pend:{},rev:{},pub:{},mbox:[],mused:{},lamp:{},out:[],ch:(r.ch||[]).slice(-40)}); return r; }
function wwNeedN(r){ const N=[]; wwAl(r).forEach(u=>{ const k=r.roles[u]; if(WWR[k][1]==="w") N.push(u); else if((k==="man"||k==="grd")&&wwCan(r,u,k)) N.push(u);
  else if(k==="pr"&&wwCan(r,u,k)&&(r.pot.s||r.pot.k)) N.push(u); else if(k==="cp"&&r.day===1&&!r.lov&&wwCan(r,u,k)) N.push(u); }); return N; }
const wwNDone=r=>wwNeedN(r).every(u=>(r.n.done||{})[u]);
const wwWolvesDone=r=>wwAl(r).filter(u=>wwWolf(r,u)).every(u=>(r.n.done||{})[u]);
function wwTarget(r){ const W={}; let kill=null,mx=0; Object.keys(r.n.w||{}).forEach(u=>{ const t=r.n.w[u]; if(t&&t!=="x"&&r.alive[t]&&r.alive[u]){ W[t]=(W[t]||0)+1; if(W[t]>mx){ mx=W[t]; kill=t; } } }); return kill; }
const wwVoters=r=>wwAl(r).filter(u=>!r.rev[u]);
const wwVDone=r=>wwVoters(r).every(u=>(r.v||{})[u]);
function wwLog(r,t){ r.log.push({d:r.day,ph:r.ph,t}); }
function wwKill(r,list,why){ const q=list.slice(); while(q.length){ const u=q.shift(); if(!r.alive[u]) continue; r.alive[u]=0; r.out.push({u,d:r.day,why}); const k=r.roles[u];
    if(k==="fs"&&!r.noAb) r.pend[u]="fs"; if(k==="edi"&&why==="vote") r.pend[u]="edi";
    if(r.lov&&r.lov.includes(u)){ const o=r.lov[0]===u?r.lov[1]:r.lov[0]; if(r.alive[o]){ q.push(o); r.lovDie=1; } } } }
function wwWin(r){ if(r.win) return true; const A=wwAl(r), w=A.filter(u=>wwWolf(r,u)).length; if(!w) r.win="g"; else if(w>=A.length-w) r.win="w"; if(r.win){ r.st="done"; r.endAt=Date.now(); } return !!r.win; }
function wwNight(r,now){ const n=r.n||{}, kill=wwTarget(r), g=n.grd, pr=n.pr||{}, sv=pr.s?kill:null, ps=pr.k, before=wwAl(r); const dead=[];
  if(kill){ const prot=(g===kill)!==(sv===kill); if(!prot){ if(r.roles[kill]==="eld"&&!r.eh) r.eh=1; else dead.push(kill); } }
  if(ps&&r.alive[ps]&&dead.indexOf(ps)<0) dead.push(ps);
  r.lg=g||null; r.lovDie=0; wwKill(r,dead,"night");
  const gone=before.filter(u=>!r.alive[u]); r.ph="day"; r.at=now; r.dl=wwDl(r,"day",now); r.v={}; r.n={};
  r.hot=gone.length?gone.map(u=>({t:`${wwNm(r,u)} 被爆料・停止活動`,k:"out"})):[{t:"昨晚平安夜",k:"calm"}];
  if(r.lovDie) r.hot.push({t:"秘密戀愛曝光，兩個人一起停止活動",k:"love"});
  r.mbox.forEach(m=>r.hot.push({t:m.t,k:"mail"})); r.mbox=[];
  wwLog(r,gone.length?`天亮了：${gone.map(u=>wwNm(r,u)).join("、")} 停止活動`:"天亮了：昨晚平安夜"); wwWin(r); }
function wwLampTop(r){ const L=(r.lamp||{})[r.day]||{}, C={}; let top=null,mx=0,tie=false; Object.keys(L).forEach(u=>{ const t=L[u]; if(!r.alive[t]) return; C[t]=(C[t]||0)+1; });
  Object.keys(C).forEach(t=>{ if(C[t]>mx){ mx=C[t]; top=t; tie=false; } else if(C[t]===mx) tie=true; }); return tie?null:top; }
function wwTally(r){ const lt=wwLampTop(r), C={}; Object.keys(r.v||{}).forEach(u=>{ const t=r.v[u]; if(!r.alive[u]||r.rev[u]||!t||t==="x"||!r.alive[t]) return; C[t]=(C[t]||0)+(u===lt?2:1); }); return {C,lt}; }
function wwDay(r,now){ const {C,lt}=wwTally(r); let top=null,mx=0,tie=false; Object.keys(C).forEach(t=>{ if(C[t]>mx){ mx=C[t]; top=t; tie=false; } else if(C[t]===mx) tie=true; });
  r.vr={d:r.day,v:Object.assign({},r.v),C,lt};
  if(!top||tie) wwLog(r,top?"投票平手，今天沒有人出局":"今天沒有人被投出去");
  else { const k=r.roles[top];
    if(k==="top"){ r.win="t"; r.topW=top; r.st="done"; r.endAt=now; wwLog(r,`${wwNm(r,top)} 被投出去……翻牌是話題王！黑紅也是紅`); }
    else if(k==="mk"&&!r.rev[top]){ r.rev[top]=1; wwLog(r,`${wwNm(r,top)} 翻牌：「我是忙內啦」，留下來但不能再投票`); }
    else { if(k==="eld"){ r.noAb=1; } wwKill(r,[top],"vote"); wwLog(r,`${wwNm(r,top)} 被大家投出去，停止活動${k==="eld"?"（是元老前輩！全桌失去能力）":""}${r.lovDie?"；秘密戀愛的另一半也跟著停止活動":""}`); r.lovDie=0; } }
  if(!wwWin(r)) wwToNight(r,now); }
function wwToNight(r,now){ r.day++; r.ph="night"; r.at=now; r.dl=wwDl(r,"night",now); r.n={}; r.v={}; }
function wwStep(r,now){ if(!r) return false;
  if(r.st==="wait") return r.rnd&&r.seats.length>=r.size?wwDeal(r):false;
  if(r.st!=="on") return false;
  if(r.ph==="night"){ if(now>=r.dl||(r.mode==="rt"&&wwNDone(r))){ wwNight(r,now); return r; } return false; }
  if(now>=r.dl||(r.mode==="rt"&&wwVDone(r))){ wwDay(r,now); return r; } return false; }
let wwBusy=0;
function wwTick(){ if(!wwRS()) return; const id=wwRid(), r=id&&wwGet(id); document.querySelectorAll("[data-wwcd]").forEach(e=>{ e.textContent=wwCd(+e.dataset.wwcd); });
  if(!r||wwBusy) return; const c=JSON.parse(JSON.stringify(r)); if(!wwStep(c,Date.now())) return;
  wwBusy=1; wwEdit(id,x=>wwStep(x,Date.now())).then(()=>{ setTimeout(()=>{ wwBusy=0; },2500); }); }
setInterval(wwTick,1000);
function wwCd(t){ const s=Math.max(0,Math.ceil((t-Date.now())/1000)); if(s>=3600){ const h=Math.floor(s/3600), m=Math.floor(s%3600/60); return `${h} 小時 ${m} 分`; } return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }

/* ---------- 共用畫面零件 ---------- */
const wwImg=k=>`co/vs/ww/${k}.webp?v=${WW_V}`;
function wwCard(k,w,cls){ const R=WWR[k], nm=R?R[0]:"", fs=Math.min(w*.13,w*.62/Math.max(2,nm.replace(/\s/g,"").length));
  return `<div class="ww-cd ${cls||""}" style="width:${w}px;height:${Math.round(w*1.5)}px"><div class="ww-cf ww-bk" style="background-image:url(${wwImg("back")})"></div><div class="ww-cf ww-fr" style="background-image:url(${R?wwImg(R[2]):""})"><span class="ww-nm${WW_LT[k]?" lt":""}" style="font-size:${fs.toFixed(1)}px">${esc(nm)}</span></div></div>`; }
const wwIni=n=>esc(String(n||"?").trim().slice(0,1).toUpperCase());
function wwTop(title,sub,base){ return `<div class="ww-top"><button class="ww-ib" data-a="back" aria-label="返回">${I.back}</button><div class="ww-tt"><b>${esc(title)}</b>${sub?`<small>${sub}</small>`:""}</div><button class="ww-ib ww-i" data-a="wwInfo" aria-label="玩法">ⓘ</button></div>`; }

/* ---------- 開場（布幕拉開＋卡片翻面），每次打開 App 第一次進大廳播一次 ---------- */
function wwOpening(){ if(ui.wwOp||document.getElementById("wwOp")) return; ui.wwOp=1; const F=["trainee","paparazzi","manager","pr","fansite","cpfan","trend"];
  const el=document.createElement("div"); el.id="wwOp"; el.className="wwo"; el.innerHTML=`<div class="wwo-bg"></div><canvas class="wwo-dust"></canvas><div class="wwo-beam"></div><div class="wwo-floor"></div>
    <div class="wwo-tt"><small>THE PARTY GAME</small><h1>${esc(WW_NAME)}</h1><p>派對裡，混進了爆料組</p></div>
    <div class="wwo-deck"><div class="wwo-rig">${F.map(f=>`<div class="wwo-c"><div class="wwo-fl"><div class="wwo-f bk" style="background-image:url(${wwImg("back")})"></div><div class="wwo-f fr" style="background-image:url(${wwImg(f)})"><i></i></div></div></div>`).join("")}</div></div>
    <div class="wwo-cur l"></div><div class="wwo-cur r"></div><div class="wwo-val"></div><button class="wwo-go">進入派對</button><button class="wwo-skip" aria-label="略過">略過</button>`;
  document.body.appendChild(el); const C=[...el.querySelectorAll(".wwo-c")], N=C.length, SN=7, rig=el.querySelector(".wwo-rig");
  el.querySelectorAll(".wwo-cur").forEach(cu=>{ for(let j=0;j<SN;j++){ const s=document.createElement("s"); s.style.left=(j/SN*100)+"%"; s.style.width=(100/SN+.6)+"%"; s.style.backgroundPosition=(j/(SN-1)*100)+"% 0"; s.style.zIndex=j; s.style.transitionDelay=((SN-1-j)*.07)+"s"; s.dataset.j=j; cu.appendChild(s); } });
  C.forEach(c=>{ c._f=0; });
  const fan=o=>C.forEach((c,i)=>{ const k=i-(N-1)/2; c.style.zIndex=o?10+N-Math.round(Math.abs(k)*2)+(k>0?0:1):i; c.style.transform=o?`translate(${k*23}px,${Math.abs(k)*12}px) rotate(${k*8}deg)`:"translate(0,0)"; c.firstChild.style.transform=`perspective(700px) rotateY(${c._f?180:0}deg)`; });
  fan(0); const T=[]; const at=(ms,f)=>T.push(setTimeout(f,ms));
  at(500,()=>{ el.classList.add("open"); el.querySelectorAll(".wwo-cur s").forEach(s=>{ const j=+s.dataset.j, f=.19, nx=j*f*(1-.04*(SN-1-j)); s.style.transform=`translateX(${(nx-j)*100}%) scaleX(${f*1.25})`; }); });
  at(2800,()=>fan(1)); C.forEach((c,i)=>at(3600+i*160,()=>{ c._f=1; fan(1); }));
  let gx=0,gy=0,cx=0,cy=0,user=0,live=1; const pm=e=>{ user=performance.now(); gx=e.clientX/innerWidth*2-1; gy=e.clientY/innerHeight*2-1; }; addEventListener("pointermove",pm);
  const t0=performance.now(); (function loop(){ if(!live) return; const t=(performance.now()-t0)/1000; let tx=gx,ty=gy; if(performance.now()-user>2500){ tx=Math.sin(t*.4)*.55; ty=Math.sin(t*.6)*.35; } cx+=(tx-cx)*.08; cy+=(ty-cy)*.08; rig.style.transform=`rotateX(${(-cy*9).toFixed(2)}deg) rotateY(${(cx*13).toFixed(2)}deg)`; el.style.setProperty("--sx",(60-cx*60).toFixed(1)+"%"); requestAnimationFrame(loop); })();
  const cv=el.querySelector("canvas"), x=cv.getContext("2d"), dp=Math.min(2,devicePixelRatio||1); let W,H,P; const rs=()=>{ W=cv.width=innerWidth*dp; H=cv.height=innerHeight*dp; P=Array.from({length:55},()=>({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*2+.6)*dp,v:Math.random()*.25+.05,a:Math.random()*.5+.15,p:Math.random()*6})); }; rs();
  (function dr(){ if(!live) return; x.clearRect(0,0,W,H); const t=performance.now()/1000; P.forEach(p=>{ p.y-=p.v*dp; p.x+=Math.sin(t+p.p)*.15; if(p.y<-10) p.y=H+10; x.fillStyle=`rgba(225,235,255,${(p.a*(.6+.4*Math.sin(t*1.5+p.p))).toFixed(3)})`; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }); requestAnimationFrame(dr); })();
  const close=fast=>{ T.forEach(clearTimeout); el.classList.add("bye"); setTimeout(()=>{ live=0; removeEventListener("pointermove",pm); el.remove(); },fast?200:900);
    if(!fast){ C.forEach(c=>{ c._f=0; }); fan(0); setTimeout(()=>C.forEach((c,i)=>{ c.style.transform=`translate(0,${-700-i*10}px) rotate(${(i-3)*20}deg)`; }),350); } };
  el.querySelector(".wwo-go").onclick=()=>close(0); el.querySelector(".wwo-skip").onclick=()=>close(1); }

/* ---------- 大廳（走廊，每一桌是一扇門） ---------- */
function wwLobby(base){ const me=wwMe(), cfg=wwCfg(), R=wwRooms().sort((a,b)=>(a.seats.some(s=>s.u===me)?-1:0)-(b.seats.some(s=>s.u===me)?-1:0)||({wait:0,on:1,done:2}[a.st]-{wait:0,on:1,done:2}[b.st])||b.ts-a.ts);
  setTimeout(wwOpening,30);
  const door=r=>{ const mine=r.seats.some(s=>s.u===me), st=r.st==="wait"?`等人中 ${r.seats.length}/${r.size}`:r.st==="on"?`第 ${r.day} 天・${r.ph==="night"?"夜晚":"白天"}`:(r.win==="g"?"公司贏了":r.win==="w"?"爆料組贏了":"話題王贏了");
    return `<button class="ww-door${mine?" mine":""} ${r.st}" data-a="uniGo" data-v="${base}&s=ww&r=${r.id}"><span class="ww-dh"></span><span class="ww-dn">${esc(r.name)}</span><span class="ww-dm">${r.mode==="rt"?"即時局":"慢速局"}・${r.size} 人${r.rnd?"・配對":""}</span><span class="ww-ds"><i class="${r.st}"></i>${st}</span>${mine?`<span class="ww-dy">你在這桌</span>`:""}</button>`; };
  return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"派對狼人殺",base)}
    <div class="ww-lh"><h1>今晚的派對</h1><p>每一扇門是一桌，點門進去</p></div>
    <div class="ww-act">${cfg.rnd!==false?`<button class="ww-b gold" data-a="wwRnd">隨機配對</button>`:""}<button class="ww-b" data-a="wwNew">開一桌</button></div>
    ${R.length?`<div class="ww-doors">${R.map(door).join("")}</div>`:`<p class="ww-empty">現在還沒有人開桌，你可以開第一桌</p>`}
    ${wwAdm()?`<div class="ww-adm"><b>管理員</b><label><input type="checkbox" data-a="wwCfg" data-k="open" ${cfg.open?"checked":""}> 開放給大家（現在只有管理員看得到）</label><label><input type="checkbox" data-a="wwCfg" data-k="rnd" ${cfg.rnd!==false?"checked":""}> 開放隨機配對</label></div>`:""}
    <div style="height:40px"></div></main>`; }

/* 開一桌 */
function wwNewSheet(){ const d=ui.wwD||(ui.wwD={name:wwMyName()+" 的派對",mode:"rt",size:8,set:WW_PRE[8].split(" "),cus:0}); const C={}; d.set.forEach(k=>C[k]=(C[k]||0)+1);
  const el=document.getElementById("wwSheet")||document.createElement("div"); el.id="wwSheet"; el.className="ww-sh";
  el.innerHTML=`<div class="ww-shc"><h3>開一桌</h3><label class="ww-f"><span>桌名</span><input id="wwNm" maxlength="16" value="${esc(d.name)}"></label>
    <div class="ww-f"><span>節奏</span><div class="ww-seg"><button class="${d.mode==="rt"?"on":""}" data-a="wwD" data-k="mode" data-v="rt">即時局<small>大家同時在線，一場約 30 分鐘</small></button><button class="${d.mode==="slow"?"on":""}" data-a="wwD" data-k="mode" data-v="slow">慢速局<small>每天 21:00 天黑、09:00 天亮</small></button></div></div>
    <div class="ww-f"><span>人數</span><div class="ww-stp"><button data-a="wwD" data-k="size" data-v="-1" ${d.size<=6?"disabled":""}>−</button><b>${d.size} 人</b><button data-a="wwD" data-k="size" data-v="1" ${d.size>=12?"disabled":""}>＋</button></div></div>
    <div class="ww-f"><span>身分 <em>${d.set.length} 張${d.set.length!==d.size?`・要剛好 ${d.size} 張`:""}</em></span><div class="ww-seg sm"><button class="${d.cus?"":"on"}" data-a="wwD" data-k="cus" data-v="0">推薦組合</button><button class="${d.cus?"on":""}" data-a="wwD" data-k="cus" data-v="1">自己選</button></div>
      ${d.cus?`<div class="ww-rl">${Object.keys(WWR).map(k=>`<div class="ww-rr"><i class="${WWR[k][1]}">${WW_FAC[WWR[k][1]]}</i><b>${WWR[k][0]}</b><span class="ww-stp sm"><button data-a="wwD" data-k="r" data-r="${k}" data-v="-1" ${C[k]?"":"disabled"}>−</button><em>${C[k]||0}</em><button data-a="wwD" data-k="r" data-r="${k}" data-v="1">＋</button></span></div>`).join("")}</div>`
      :`<div class="ww-chips">${Object.keys(C).map(k=>`<span class="${WWR[k][1]}">${WWR[k][0]}${C[k]>1?` ×${C[k]}`:""}</span>`).join("")}</div>`}</div>
    <div class="ww-shb"><button class="ww-b ghost" data-a="wwShX">取消</button><button class="ww-b gold" data-a="wwCreate" ${d.set.length!==d.size?"disabled":""}>開桌</button></div></div>`;
  if(!el.parentNode) document.body.appendChild(el); }
function wwRoomNew(o){ const id="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,5); return Object.assign({id,ts:Date.now(),host:wwMe(),st:"wait",seats:[{u:wwMe(),n:wwMyName()}],ch:[]},o); }

/* ---------- 一桌 ---------- */
function wwRoom(base,id){ const r=wwGet(id); if(!r) return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"",base)}<p class="ww-empty">這一桌找不到了，可能已經散場</p></main>`;
  return r.st==="wait"?wwWait(base,r):wwGame(base,r); }
function wwWait(base,r){ const me=wwMe(), mine=r.seats.some(s=>s.u===me), host=r.host===me, full=r.seats.length>=r.size, C={}; r.set.forEach(k=>C[k]=(C[k]||0)+1);
  return `<main class="page ww ww-rm ww-n"><div class="ww-bg" style="background-image:url(${wwImg("night")})"></div>${wwTop(r.name,`${r.mode==="rt"?"即時局":"慢速局"}・等人中`,base)}
    <div class="ww-wt"><b>${r.seats.length}<small> / ${r.size}</small></b><p>${full?(r.rnd?"人到齊了，馬上發牌":host?"人到齊了，可以開始":"人到齊了，等桌主開始"):`還差 ${r.size-r.seats.length} 個人`}</p></div>
    <div class="ww-seats">${Array.from({length:r.size},(_,i)=>{ const s=r.seats[i]; return s?`<div class="ww-st${s.u===me?" me":""}"><i>${wwIni(s.n)}</i><b>${esc(s.n)}</b>${s.u===r.host?"<em>桌主</em>":""}</div>`:`<div class="ww-st empty"><i></i><b>空位</b></div>`; }).join("")}</div>
    <div class="ww-pn"><h4>這桌的身分</h4><div class="ww-chips">${Object.keys(C).map(k=>`<span class="${WWR[k][1]}">${WWR[k][0]}${C[k]>1?` ×${C[k]}`:""}</span>`).join("")}</div></div>
    <div class="ww-act">${mine?(host&&!r.rnd?`<button class="ww-b gold" data-a="wwStart" ${full?"":"disabled"}>開始發牌</button>`:"")+`<button class="ww-b ghost" data-a="wwLeave">${host&&r.seats.length===1?"解散這桌":"離開"}</button>`
      :full?"":`<button class="ww-b gold" data-a="wwJoin">坐下</button>`}</div>
    ${wwChat(r,"pub")}<div style="height:40px"></div></main>`; }

function wwPhaseTxt(r){ return r.ph==="night"?"天黑請閉眼":"天亮了"; }
function wwGame(base,r){ const me=wwMe(), seat=r.seats.some(s=>s.u===me), al=seat&&r.alive[me], k=seat?r.roles[me]:null, done=r.st==="done", night=r.ph==="night"&&!done, wolf=seat&&wwWolf(r,me);
  setTimeout(()=>wwRevealOnce(r),60);
  const know=u=>{ if(done||u===me) return r.roles[u]; if(r.pub[u]) return r.roles[u]; if(wolf&&wwWolf(r,u)) return r.roles[u]; return null; };
  const sel=ui.wwSel&&ui.wwSel[r.id], tgt=wwTgtMode(r,me);
  const seats=`<div class="ww-seats g">${r.seats.map(s=>{ const u=s.u, dead=!r.alive[u], kk=know(u), lov=r.lov&&r.lov.includes(me)&&r.lov.includes(u)&&u!==me, can=tgt&&!dead&&tgt.ok(u);
    return `<${can?"button":"div"} class="ww-st${u===me?" me":""}${dead?" dead":""}${sel===u?" sel":""}${can?" can":""}" ${can?`data-a="wwPick" data-u="${esc(u)}"`:""}><i>${wwIni(s.n)}</i><b>${esc(s.n)}</b>${dead?"<em>停止活動</em>":r.rev[u]?"<em>忙內・不能投票</em>":kk&&u!==me&&!done?`<em class="${WWR[kk][1]}">${WWR[kk][0]}</em>`:lov?"<em class='lv'>秘密戀愛</em>":""}${done&&kk?`<span class="ww-rk ${WWR[kk][1]}">${WWR[kk][0]}</span>`:""}</${can?"button":"div"}>`; }).join("")}</div>`;
  const head=done?`<div class="ww-ph end"><small>派對結束</small><h2>${r.win==="g"?"公司贏了":r.win==="w"?"爆料組贏了":`${esc(wwNm(r,r.topW))} 贏了`}</h2><p>${r.win==="g"?"爆料組全部被抓出來了":r.win==="w"?"爆料組的人數追上公司了":"話題王被投出去，黑紅也是紅"}</p></div>`
    :`<div class="ww-ph"><small>第 ${r.day} 天・${night?"夜晚":"白天"}</small><h2>${wwPhaseTxt(r)}</h2><p>${night?(r.mode==="rt"?"大家做完就天亮":"明天 09:00 天亮"):(r.mode==="rt"?"大家投完票就天黑":"今天 21:00 前投票")}・<span data-wwcd="${r.dl}">${wwCd(r.dl)}</span></p></div>`;
  const hot=!done&&r.ph==="day"&&r.hot&&r.hot.length?`<div class="ww-hot"><h4>熱搜榜</h4>${r.hot.map((h,i)=>`<div class="ww-hr ${h.k}"><b>${i+1}</b><span>${h.k==="mail"?"<i>匿名爆料</i>":""}#${esc(h.t)}</span></div>`).join("")}</div>`:"";
  return `<main class="page ww ww-rm ${night?"ww-n":"ww-d"}${done?" ww-over":""}"><div class="ww-bg" style="background-image:url(${wwImg(night?"night":"morning")})"></div>${wwTop(r.name,`${r.mode==="rt"?"即時局":"慢速局"}${seat?"":"・觀戰中"}`,base)}
    ${head}${hot}
    ${seat&&!done?`<div class="ww-me"><button class="ww-mc" data-a="wwMyCard" aria-label="看我的身分">${wwCard(k,64,"fr-on")}</button><div><small>你的身分</small><b>${WWR[k][0]}<i class="${WWR[k][1]}">${WW_FAC[WWR[k][1]]}</i></b><p>${al?WWR[k][3]:"你已經停止活動，可以留在觀眾席聊天、送應援燈"}</p></div></div>`:""}
    ${done?"":wwPanel(r,me)}
    ${seats}
    ${!done&&(!seat||!al)?wwLamp(r,me):""}
    ${!done&&al?wwMail(r,me):""}
    ${wwChat(r,!seat||!al?"aud":night?(wolf?"wolf":""):"pub")}
    ${r.log&&r.log.length?`<div class="ww-pn"><h4>派對紀錄</h4>${r.log.slice().reverse().map(l=>`<p class="ww-lg"><em>第 ${l.d} 天</em>${esc(l.t)}</p>`).join("")}</div>`:""}
    ${done?`<div class="ww-act"><button class="ww-b gold" data-a="uniGo" data-v="${base}&s=ww">回大廳</button></div>`:""}
    <div style="height:40px"></div></main>`; }

/* 現在要點誰（點座位） */
function wwTgtMode(r,me){ if(r.st!=="on"||!r.seats.some(s=>s.u===me)) return null; const k=r.roles[me], al=r.alive[me], m=ui.wwMode&&ui.wwMode[r.id];
  if(r.pend[me]) return {ok:u=>u!==me};
  if(!al) return null;
  if(r.ph==="night"){ const dn=(r.n.done||{})[me]; if(dn) return null;
    if(wwWolf(r,me)) return {ok:u=>true};
    if(k==="man"&&wwCan(r,me,k)) return {ok:u=>u!==me};
    if(k==="grd"&&wwCan(r,me,k)) return {ok:u=>u!==r.lg};
    if(k==="pr"&&wwCan(r,me,k)&&m==="k") return {ok:u=>u!==me};
    if(k==="cp"&&wwCan(r,me,k)&&r.day===1&&!r.lov) return {ok:u=>true};
    return null; }
  if(m==="lek"||m==="law") return {ok:u=>u!==me};
  if(!r.rev[me]) return {ok:u=>true};
  return null; }
/* 行動面板 */
function wwPanel(r,me){ const seat=r.seats.some(s=>s.u===me); if(!seat) return `<div class="ww-pn wwa"><p>你在觀戰。天黑時大家偷偷行動，天亮公布熱搜榜，白天投票。</p></div>`;
  const k=r.roles[me], sel=ui.wwSel&&ui.wwSel[r.id], m=ui.wwMode&&ui.wwMode[r.id], N=(n)=>esc(wwNm(r,n)), go=(lab,dis)=>`<button class="ww-b gold" data-a="wwAct" ${dis?"disabled":""}>${lab}</button>`;
  const pend=r.pend[me]; if(pend) return `<div class="ww-pn wwa hl"><h4>${pend==="edi"?"總編的最後一擊":"站姐爆身分"}</h4><p>${pend==="edi"?"你被投出去了，可以再帶走一個人。點一個座位。":"你停止活動了，可以公開一個人的身分。點一個座位。"}</p>${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go(pend==="edi"?"帶走他":"公開他的身分",!sel)}<button class="ww-b ghost" data-a="wwPendX">不用了</button></div></div>`;
  if(!r.alive[me]) return "";
  const dn=(r.n.done||{})[me];
  if(r.ph==="night"){
    if(dn) return `<div class="ww-pn wwa"><p>你今晚的行動送出了，等天亮。</p></div>`;
    if(wwWolf(r,me)){ const W=r.n.w||{}, mates=wwAl(r).filter(u=>wwWolf(r,u)&&u!==me); return `<div class="ww-pn wwa hl"><h4>今晚要爆料誰？</h4><p>點一個座位。隊友：${mates.length?mates.map(N).join("、"):"只剩你"}</p>${Object.keys(W).length?`<p class="ww-sm">隊友選了：${Object.keys(W).filter(u=>u!==me).map(u=>`${N(u)} → ${W[u]==="x"?"不爆料":N(W[u])}`).join("、")||"還沒有"}</p>`:""}${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go("爆料他",!sel)}<button class="ww-b ghost" data-a="wwAct" data-x="1">今晚不爆料</button></div></div>`; }
    if(k==="man"&&wwCan(r,me,k)){ return `<div class="ww-pn wwa hl"><h4>今晚要查誰？</h4><p>點一個座位，馬上就知道他是不是爆料組。</p>${wwPriv(r,me)}${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go("查他",!sel)}</div></div>`; }
    if(k==="grd"&&wwCan(r,me,k)) return `<div class="ww-pn wwa hl"><h4>今晚要保護誰？</h4><p>點一個座位。${r.lg?`昨晚保護了 ${N(r.lg)}，今晚不能再選他。`:""}</p>${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go("保護他",!sel)}<button class="ww-b ghost" data-a="wwAct" data-x="1">今晚不保護</button></div></div>`;
    if(k==="pr"&&wwCan(r,me,k)&&(r.pot.s||r.pot.k)){ if(!wwWolvesDone(r)) return `<div class="ww-pn wwa"><h4>危機公關</h4><p>爆料組還在決定……等他們選好，你就會知道今晚誰被爆料。</p></div>`;
      const t=wwTarget(r); return `<div class="ww-pn wwa hl"><h4>危機公關</h4><p>${t?`今晚被爆料的是：<b>${N(t)}</b>`:"今晚沒有人被爆料"}</p>
        <div class="ww-opts">${r.pot.s&&t?`<button class="${m==="s"?"on":""}" data-a="wwMode" data-v="s">撤稿・救 ${N(t)}</button>`:""}${r.pot.k?`<button class="${m==="k"?"on":""}" data-a="wwMode" data-v="k">反爆料・讓一個人出局</button>`:""}</div>
        ${m==="k"?`<p>點一個座位。${sel?`選了：<b>${N(sel)}</b>`:""}</p>`:""}<div class="ww-act">${m?go(m==="s"?"撤稿":"反爆料",m==="k"&&!sel):""}<button class="ww-b ghost" data-a="wwAct" data-x="1">今晚不出手</button></div><p class="ww-sm">撤稿還有 ${r.pot.s} 次、反爆料還有 ${r.pot.k} 次（整場各一次，同一晚只能用一種）</p></div>`; }
    if(k==="cp"&&wwCan(r,me,k)&&r.day===1&&!r.lov){ const P=(ui.wwCp&&ui.wwCp[r.id])||[]; return `<div class="ww-pn wwa hl"><h4>配一對秘密戀愛</h4><p>點兩個座位（可以包含你自己）。一個出局，另一個跟著出局。</p>${P.length?`<p class="ww-pk">選了：<b>${P.map(N).join(" ♡ ")}</b></p>`:""}<div class="ww-act">${go("配對",P.length!==2)}</div></div>`; }
    return `<div class="ww-pn wwa"><p>${k==="trn"?"練習生晚上沒有事要做。":"你今晚沒有要做的事。"}閉上眼睛，等天亮。</p>${k==="man"?wwPriv(r,me):""}</div>`; }
  /* 白天 */
  const myV=(r.v||{})[me], lt=wwLampTop(r), ext=[];
  if(r.roles[me]==="lek") ext.push(`<button class="${m==="lek"?"on":""}" data-a="wwMode" data-v="lek">自爆刪帳號・帶走一個人</button>`);
  if(r.roles[me]==="law"&&!r.lawU&&wwCan(r,me,"law")) ext.push(`<button class="${m==="law"?"on":""}" data-a="wwMode" data-v="law">提告一個人</button>`);
  if(m==="lek"||m==="law") return `<div class="ww-pn wwa hl"><h4>${m==="lek"?"自爆刪帳號":"法務提告"}</h4><p>${m==="lek"?"發完最後一篇就刪帳號：你和你點的人一起停止活動，今天直接天黑。":"對方是爆料組就出局；不是的話，換你出局。整場只有一次。"}</p>${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go(m==="lek"?"自爆":"提告",!sel)}<button class="ww-b ghost" data-a="wwMode" data-v="">取消</button></div></div>`;
  return `<div class="ww-pn wwa hl"><h4>${r.rev[me]?"你已經翻牌是忙內，不能投票":"投票：要把誰投出去？"}</h4>${r.rev[me]?"":`<p>點一個座位再按投票，結束前都可以改。${lt?`今天 <b>${N(lt)}</b> 拿到最多應援燈，他的票算兩票。`:""}</p>${myV?`<p class="ww-pk">你投了：<b>${myV==="x"?"棄票":N(myV)}</b></p>`:""}${sel?`<p class="ww-pk">選了：<b>${N(sel)}</b></p>`:""}<div class="ww-act">${go("投票",!sel)}<button class="ww-b ghost" data-a="wwAct" data-x="1">棄票</button></div>`}
    <p class="ww-sm">已投票 ${wwVoters(r).filter(u=>(r.v||{})[u]).length} / ${wwVoters(r).length}</p>${ext.length?`<div class="ww-opts">${ext.join("")}</div>`:""}${r.roles[me]==="man"?wwPriv(r,me):""}</div>`; }
function wwPriv(r,me){ const P=r.priv[me]||[]; return P.length?`<div class="ww-pv">${P.map(p=>`<span class="${p.bad?"w":"g"}">第 ${p.d} 晚・${esc(wwNm(r,p.t))}：${p.bad?"爆料組":"公司的人"}</span>`).join("")}</div>`:""; }
function wwLamp(r,me){ const L=(r.lamp||{})[r.day]||{}, mine=L[me], C={}; Object.values(L).forEach(t=>C[t]=(C[t]||0)+1);
  return `<div class="ww-pn"><h4>應援燈</h4><p>觀眾和停止活動的人每天可以送一盞。白天拿到最多燈的人，投票算兩票。</p><div class="ww-lamps">${wwAl(r).map(u=>`<button class="${mine===u?"on":""}" data-a="wwLampGo" data-u="${esc(u)}" ${mine?"disabled":""}>${esc(wwNm(r,u))}${C[u]?`<i>${C[u]}</i>`:""}</button>`).join("")}</div>${mine?`<p class="ww-sm">今天送給了 ${esc(wwNm(r,mine))}</p>`:""}</div>`; }
function wwMail(r,me){ const used=r.mused[me]===r.day; return `<div class="ww-pn"><h4>匿名爆料信箱</h4><p>每天一則，可真可假，明天早上出現在熱搜榜，沒人知道是誰寫的。</p>${used?`<p class="ww-sm">今天已經投過了</p>`:`<div class="ww-in"><input id="wwMail" maxlength="40" placeholder="例如：我看到某人晚上偷偷出門"><button class="ww-b sm" data-a="wwMailGo">投信</button></div>`}</div>`; }
function wwChat(r,c){ if(!c) return `<div class="ww-pn"><h4>聊天</h4><p class="ww-sm">晚上不能說話</p></div>`; const me=wwMe(), L=(r.ch||[]).filter(m=>m.c===c).slice(-60), T={pub:r.st==="wait"?"等人聊天":"大家討論",wolf:"爆料組密談（只有隊友看得到）",aud:"觀眾席（場上的人看不到）"};
  return `<div class="ww-pn ww-chat ${c}"><h4>${T[c]}</h4><div class="ww-msgs">${L.length?L.map(m=>`<p class="${m.u===me?"me":""}"><b>${esc(m.n)}</b>${esc(m.t)}</p>`).join(""):`<p class="ww-sm">還沒有人說話</p>`}</div><div class="ww-in"><input id="wwMsg" maxlength="80" placeholder="說點什麼…" data-c="${c}"><button class="ww-b sm" data-a="wwSay" data-c="${c}">送出</button></div></div>`; }

/* 第一次看到這桌開始：翻卡看自己的身分 */
function wwRevealOnce(r){ const me=wwMe(); if(r.st!=="on"||!r.seats.some(s=>s.u===me)) return; const k0="hc_ww_seen"; let o={}; try{ o=JSON.parse(localStorage.getItem(k0)||"{}")||{}; }catch(e){} if(o[r.id]) return; o[r.id]=1; try{ localStorage.setItem(k0,JSON.stringify(o)); }catch(e){} wwShowCard(r.roles[me],true); }
function wwShowCard(k,first){ if(document.getElementById("wwRv")) return; const w=Math.min(230,innerWidth*.58), el=document.createElement("div"); el.id="wwRv"; el.className="ww-rv";
  el.innerHTML=`<div class="ww-rvi"><small>${first?"發牌了，這是你的身分":"你的身分"}</small><div class="ww-rvc">${wwCard(k,w,"")}</div><div class="ww-rvt"><b>${WWR[k][0]}</b><i class="${WWR[k][1]}">${WW_FAC[WWR[k][1]]}</i><p>${WWR[k][3]}</p></div><button class="ww-b gold">記住了</button><p class="ww-sm">別讓別人看到你的手機</p></div>`;
  document.body.appendChild(el); setTimeout(()=>el.classList.add("in"),30); setTimeout(()=>el.querySelector(".ww-cd").classList.add("fr-on"),first?700:120); el.querySelector("button").onclick=()=>{ el.classList.remove("in"); setTimeout(()=>el.remove(),350); }; }

function wwInfo(){ const el=document.createElement("div"); el.className="ww-sh"; el.id="wwSheet";
  el.innerHTML=`<div class="ww-shc info"><h3>怎麼玩</h3><p>年末頒獎典禮後的派對，公司裡混進了「爆料組」。每個人拿到一張身分卡，只有自己看得到。</p>
    <p><b>晚上</b>：爆料組偷偷爆料一個人，有能力的人偷偷行動。<br><b>早上</b>：公布熱搜榜，看昨晚誰停止活動。<br><b>白天</b>：大家討論，投票把可疑的人投出去。</p>
    <p><b>誰會贏</b>：爆料組全部被抓出來，公司贏；爆料組人數追上公司，爆料組贏；話題王被投出去，話題王自己贏。</p>
    <p><b>即時局</b>大家同時在線，每段幾分鐘；<b>慢速局</b>每天 21:00 天黑、09:00 天亮。</p>
    <div class="ww-rl info">${Object.keys(WWR).map(k=>`<div class="ww-rr"><i class="${WWR[k][1]}">${WW_FAC[WWR[k][1]]}</i><b>${WWR[k][0]}</b><span>${WWR[k][3]}</span></div>`).join("")}</div>
    <div class="ww-shb"><button class="ww-b gold" data-a="wwShX">知道了</button></div></div>`; const o=document.getElementById("wwSheet"); if(o) o.remove(); document.body.appendChild(el); }

function wwPage(base){ if(!wwSee()) return `<main class="page ww ww-lb"><div class="ww-bg" style="background-image:url(${wwImg("hall")})"></div>${wwTop(WW_NAME,"",base)}<p class="ww-empty">派對還沒開始，敬請期待</p></main>`;
  const id=wwRid(); return id?wwRoom(base,id):wwLobby(base); }

/* ---------- 按鈕 ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a^='ww']"); if(!t) return; const a=t.dataset.a, id=wwRid(), me=wwMe(), sh=document.getElementById("wwSheet");
  const setSel=v=>{ (ui.wwSel=ui.wwSel||{})[id]=v; wwRr(); };
  switch(a){
    case "wwInfo": wwInfo(); break;
    case "wwShX": if(sh) sh.remove(); break;
    case "wwCfg": { const c=Object.assign({},wwCfg()); c[t.dataset.k]=t.checked; S.set(WW_CFG,c); toast(t.checked?"開了":"關了"); break; }
    case "wwNew": ui.wwD=null; wwNewSheet(); break;
    case "wwD": { const d=ui.wwD, k=t.dataset.k, v=t.dataset.v; const nm=document.getElementById("wwNm"); if(nm) d.name=nm.value;
      if(k==="mode") d.mode=v; else if(k==="size"){ d.size=Math.max(6,Math.min(12,d.size+(+v))); if(!d.cus) d.set=WW_PRE[d.size].split(" "); }
      else if(k==="cus"){ d.cus=+v; if(!d.cus) d.set=WW_PRE[d.size].split(" "); }
      else if(k==="r"){ const r0=t.dataset.r; if(+v>0) d.set.push(r0); else { const i=d.set.lastIndexOf(r0); if(i>=0) d.set.splice(i,1); } }
      wwNewSheet(); break; }
    case "wwCreate": { const d=ui.wwD, nm=((document.getElementById("wwNm")||{}).value||"").trim()||d.name; if(d.set.length!==d.size) break;
      if(!d.set.some(k=>WWR[k][1]==="w")){ toast("至少要有一個爆料組"); break; } if(d.set.filter(k=>WWR[k][1]!=="w").length<=d.set.filter(k=>WWR[k][1]==="w").length){ toast("爆料組太多了，公司的人要比較多"); break; }
      const r=wwRoomNew({name:nm.slice(0,16),mode:d.mode,size:d.size,set:d.set.slice()}); if(sh) sh.remove();
      wwEdit(r.id,()=>r).then(ok=>{ if(ok) navTo(location.hash.replace(/&r=.*/,"")+"&r="+r.id); }); break; }
    case "wwRnd": { const R=wwRooms().filter(r=>r.rnd&&r.st==="wait"&&r.seats.length<r.size).sort((a,b)=>b.seats.length-a.seats.length), base=location.hash.replace(/&r=.*/,"");
      const mineW=wwRooms().find(r=>r.st!=="done"&&r.seats.some(s=>s.u===me)); if(mineW){ navTo(base+"&r="+mineW.id); break; }
      const join=r0=>wwEdit(r0.id,r=>{ if(!r||r.st!=="wait"||r.seats.length>=r.size||r.seats.some(s=>s.u===me)) return false; r.seats.push({u:me,n:wwMyName()}); return wwStep(r,Date.now())||r; }).then(ok=>{ if(ok) navTo(base+"&r="+r0.id); else toast("那桌剛好滿了，再按一次"); });
      if(R.length) join(R[0]); else { const r=wwRoomNew({name:"隨機配對桌",mode:"rt",size:8,set:WW_PRE[8].split(" "),rnd:1}); wwEdit(r.id,()=>r).then(ok=>{ if(ok){ navTo(base+"&r="+r.id); toast("開了一桌，等其他人配對進來"); } }); } break; }
    case "wwJoin": wwEdit(id,r=>{ if(!r||r.st!=="wait"||r.seats.length>=r.size||r.seats.some(s=>s.u===me)) return false; r.seats.push({u:me,n:wwMyName()}); return wwStep(r,Date.now())||r; },"沒坐下，可能滿了"); break;
    case "wwLeave": wwEdit(id,r=>{ if(!r||r.st!=="wait") return false; r.seats=r.seats.filter(s=>s.u!==me); if(!r.seats.length) r.st="gone"; else if(r.host===me) r.host=r.seats[0].u; return r; }).then(()=>navTo(location.hash.replace(/&r=.*/,""))); break;
    case "wwStart": wwEdit(id,r=>r&&r.st==="wait"&&r.host===me&&r.seats.length===r.size?wwDeal(r):false); break;
    case "wwMyCard": { const r=wwGet(id); if(r&&r.roles) wwShowCard(r.roles[me],false); break; }
    case "wwPick": { const u=t.dataset.u, r=wwGet(id); if(!r) break; if(r.ph==="night"&&r.roles[me]==="cp"&&!r.pend[me]){ const P=((ui.wwCp=ui.wwCp||{})[id]||[]).slice(), i=P.indexOf(u); if(i>=0) P.splice(i,1); else { P.push(u); if(P.length>2) P.shift(); } ui.wwCp[id]=P; wwRr(); break; } setSel(ui.wwSel&&ui.wwSel[id]===u?null:u); break; }
    case "wwMode": { (ui.wwMode=ui.wwMode||{})[id]=t.dataset.v||null; (ui.wwSel=ui.wwSel||{})[id]=null; wwRr(); break; }
    case "wwPendX": wwEdit(id,r=>{ if(!r||!r.pend[me]) return false; delete r.pend[me]; return r; }); break;
    case "wwAct": { const r0=wwGet(id); if(!r0) break; const x=!!t.dataset.x, sel=ui.wwSel&&ui.wwSel[id], m=ui.wwMode&&ui.wwMode[id], cp=(ui.wwCp&&ui.wwCp[id])||[];
      const clr=()=>{ (ui.wwSel=ui.wwSel||{})[id]=null; (ui.wwMode=ui.wwMode||{})[id]=null; };
      wwEdit(id,r=>{ if(!r||r.st!=="on") return false; const k=r.roles[me], d=r.n.done=r.n.done||{};
        if(r.pend[me]){ const p=r.pend[me]; if(!sel||!r.seats.some(s=>s.u===sel)) return false; delete r.pend[me];
          if(p==="edi"){ if(!r.alive[sel]) return false; r.lovDie=0; wwKill(r,[sel],"edi"); wwLog(r,`總編的最後一擊：${wwNm(r,sel)} 也停止活動了${r.lovDie?"（秘密戀愛的另一半跟著出局）":""}`); r.lovDie=0; wwWin(r); }
          else { r.pub[sel]=1; wwLog(r,`站姐爆身分：${wwNm(r,sel)} 是「${WWR[r.roles[sel]][0]}」`); } return r; }
        if(!r.alive[me]) return false;
        if(r.ph==="night"){ if(d[me]) return false;
          if(wwWolf(r,me)){ (r.n.w=r.n.w||{})[me]=x?"x":sel; if(!x&&!r.alive[sel]) return false; d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="man"&&wwCan(r,me,k)){ if(!sel||sel===me) return false; r.n.man=sel; (r.priv[me]=r.priv[me]||[]).push({d:r.day,t:sel,bad:wwWolf(r,sel)&&r.roles[sel]!=="mol"}); d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="grd"&&wwCan(r,me,k)){ if(!x&&(!sel||sel===r.lg)) return false; r.n.grd=x?null:sel; d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="pr"&&wwCan(r,me,k)){ if(!wwWolvesDone(r)) return false; const p=r.n.pr={};
            if(!x&&m==="s"){ if(!r.pot.s||!wwTarget(r)) return false; p.s=1; r.pot.s=0; } else if(!x&&m==="k"){ if(!r.pot.k||!sel||!r.alive[sel]) return false; p.k=sel; r.pot.k=0; }
            d[me]=1; return wwStep(r,Date.now())||r; }
          if(k==="cp"&&wwCan(r,me,k)){ if(cp.length!==2||r.lov) return false; r.lov=cp.slice(); r.n.cp=cp.slice(); d[me]=1; return wwStep(r,Date.now())||r; }
          return false; }
        if(m==="lek"){ if(k!=="lek"||!sel||!r.alive[sel]) return false; r.lovDie=0; wwKill(r,[me,sel],"lek"); wwLog(r,`${wwNm(r,me)} 是爆料帳號！自爆刪帳號，帶走了 ${wwNm(r,sel)}，直接天黑`); r.lovDie=0; if(!wwWin(r)) wwToNight(r,Date.now()); return r; }
        if(m==="law"){ if(k!=="law"||r.lawU||!wwCan(r,me,k)||!sel||!r.alive[sel]) return false; r.lawU=1; const bad=wwWolf(r,sel); r.lovDie=0; wwKill(r,[bad?sel:me],"law"); wwLog(r,`法務提告 ${wwNm(r,sel)}：${bad?`告成功了，${wwNm(r,sel)} 是爆料組，停止活動`:`告錯人了，法務 ${wwNm(r,me)} 自己停止活動`}`); r.lovDie=0; wwWin(r); return r; }
        if(r.rev[me]) return false; if(!x&&(!sel||!r.alive[sel])) return false; (r.v=r.v||{})[me]=x?"x":sel; return wwStep(r,Date.now())||r; });
      clr(); break; }
    case "wwLampGo": { const u=t.dataset.u; wwEdit(id,r=>{ if(!r||r.st!=="on"||(r.seats.some(s=>s.u===me)&&r.alive[me])) return false; const L=(r.lamp[r.day]=r.lamp[r.day]||{}); if(L[me]||!r.alive[u]) return false; L[me]=u; return r; }); break; }
    case "wwMailGo": { const v=((document.getElementById("wwMail")||{}).value||"").trim(); if(!v){ toast("先寫一句"); break; } wwEdit(id,r=>{ if(!r||r.st!=="on"||!r.alive[me]||r.mused[me]===r.day) return false; r.mused[me]=r.day; r.mbox.push({t:v.slice(0,40)}); return r; }).then(ok=>{ if(ok) toast("投進信箱了，明天早上公開"); }); break; }
    case "wwSay": { const inp=document.getElementById("wwMsg"), v=((inp||{}).value||"").trim(), c=t.dataset.c; if(!v) break; if(inp) inp.value="";
      wwEdit(id,r=>{ if(!r) return false; const seat=r.seats.some(s=>s.u===me), al=seat&&(r.st!=="on"||r.alive[me]);
        if(c==="pub"&&!(seat&&(r.st!=="on"||(r.alive[me]&&r.ph==="day")))) return false; if(c==="wolf"&&!(r.st==="on"&&al&&wwWolf(r,me)&&r.ph==="night")) return false; if(c==="aud"&&al&&r.st==="on") return false;
        const n=seat?wwNm(r,me):wwMyName(); r.ch=(r.ch||[]).concat({u:me,n,t:v.slice(0,80),c,ts:Date.now()}).slice(-300); return r; }); break; }
  } });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target&&e.target.id==="wwMsg"){ e.preventDefault(); const b=document.querySelector('[data-a="wwSay"]'); if(b) b.click(); } });
