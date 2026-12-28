/* 12/26 狼人殺遊戲畫面（照她點頭的樣圖）：
   ・晚上：中間是自己的身分卡，下面打開洛可可摺扇選人（可以點、也可以手指滑），選好按雕花牌送出
   ・白天：熱搜＋大家討論；按「去投票」打開扇子投票，票數寫在上面頭像的名字下面
   ・出局：可以選「留下來看戰況」（看得到每個人的身分、只能看）或「離開，玩新的一局」
   ・不要觀眾席、不要應援燈、不要面具
   扇子是一整張圖（不切片）：打開＝從左邊掃開的遮罩＋一根扇柄帶著跑；選中＝其他地方暗下來、只亮那一片 */
const WWF={IW:1000,IH:512,PX:491,PY:486,A0:186,A1:-6,GL:175.2,GR:5.2,LL:488,LR:506,B0:173,B1:7};
const wwFS={key:"",items:[],sel:-1,prog:0,open:false,holeC:null,holeT:null,dimA:0,dimT:0,clAng:null,clOp:0,drg:null,anim:0,ph:{r:0,vr:0,x:0,vx:0,y:0,vy:0}};
const wwSc=()=>Math.min(360,innerWidth-34)/WWF.IW;
const wwFW=()=>(WWF.B0-WWF.B1)/Math.max(1,wwFS.items.length), wwOB=WWF.A0-WWF.B0;
function wwFanHtml(){ return `<div class="wwf" id="wwFan"><div class="wwf-img" id="wwFi"></div><div class="wwf-dim" id="wwFd"></div><div class="wwf-sh"></div><div class="wwf-cl" id="wwFc2"></div><div class="wwf-cl" id="wwFc"></div><div class="wwf-hit"></div></div>`; }
/* 每次畫面重畫後把扇子接回去：同一個階段已經打開過就直接是打開的，不會每 4 秒重播一次 */
function wwFanMount(key,items,sel,onPick){ const el=document.getElementById("wwFan"); if(!el) return; const S=wwSc(), F=WWF;
  const same=wwFS.key===key&&wwFS.items.map(x=>x.u).join()===items.map(x=>x.u).join(); wwFS.items=items; wwFS.onPick=onPick; wwFS.sel=sel;
  if(!same){ wwFS.key=key; wwFS.prog=0; wwFS.open=false; wwFS.holeC=null; wwFS.dimA=0; wwFS.clOp=0; wwFS.clAng=F.GL; }
  /* 同一把扇子還在畫面上：只換選到誰，數字和手勢都不重裝 */
  const mk=key+"|"+items.map(x=>x.n).join()+"|"+S.toFixed(4); const setSel=()=>{ if(sel>=0){ wwFS.holeT=wwOB+(sel+.5)*wwFW(); wwFS.dimT=1; if(same&&wwFS.holeC==null) wwFS.holeC=wwFS.holeT; } else if(!wwFS.drg) wwFS.dimT=0; el.classList.toggle("pick",sel>=0); el.querySelectorAll(".wwf-n").forEach(b=>b.classList.toggle("on",+b.dataset.k===sel)); };
  if(same&&el._mk===mk){ setSel(); return; }
  if(el._mk){ const n=document.createElement("div"); n.innerHTML=wwFanHtml(); el.innerHTML=n.firstElementChild.innerHTML; } el._mk=mk;
  ["--px",F.PX*S,"--py",F.PY*S,"--fw",F.IW*S,"--fh",F.IH*S].forEach((v,i,a)=>{ if(i%2===0) el.style.setProperty(v,a[i+1]+"px"); });
  const w=wwFW(), rr=372*S; el.insertAdjacentHTML("beforeend",items.map((it,k)=>{ const c=F.B0-w*(k+.5), x=Math.cos(c*Math.PI/180)*rr, y=-Math.sin(c*Math.PI/180)*rr;
    return `<b class="wwf-n" data-k="${k}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--gd:${(k*.35).toFixed(2)}s;transform:rotate(${(90-c).toFixed(1)}deg)"><span data-n="${esc(String(it.n))}">${esc(String(it.n))}</span></b>`; }).join(""));
  setSel();
  const hit=el.querySelector(".wwf-hit"), K=(x,y)=>{ const r=el.getBoundingClientRect(), dx=x-r.left, dy=r.top-y, d=Math.hypot(dx,dy); let a=Math.atan2(dy,dx)*180/Math.PI; if(a<-90) a+=360; const o=F.A0-a; return {d,o,k:Math.max(0,Math.min(items.length-1,Math.floor((o-wwOB)/wwFW())))}; };
  const mv=e=>{ const q=K(e.clientX,e.clientY), w2=wwFW(); wwFS.holeT=Math.max(wwOB+w2/2,Math.min(F.A0-F.B1-w2/2,q.o)); wwFS.dimT=1; wwFS.drg.k=q.k; el.querySelectorAll(".wwf-n").forEach(b=>b.classList.toggle("hv",+b.dataset.k===q.k)); };
  hit.addEventListener("pointerdown",e=>{ if(!wwFS.open||!onPick) return; const q=K(e.clientX,e.clientY); if(q.d<70*S||q.d>500*S) return; wwFS.drg={k:q.k}; try{ hit.setPointerCapture(e.pointerId); }catch(x){} el.classList.add("drag"); mv(e); e.preventDefault(); });
  hit.addEventListener("pointermove",e=>{ if(wwFS.drg) mv(e); });
  const up=()=>{ if(!wwFS.drg) return; const k=wwFS.drg.k; wwFS.drg=null; wwFS.ph.vr-=wwFS.ph.r*.6; el.classList.remove("drag"); onPick(k); };
  hit.addEventListener("pointerup",up); hit.addEventListener("pointercancel",up);
  el.classList.toggle("open",wwFS.open); el.classList.toggle("ro",!onPick); wwFanDraw();
  if(!same) setTimeout(()=>wwFanAnim(1,1000),250); }
function wwGd(el,kind,L,ang,op){ const g=kind==="g", ih=g?2006:2086, py=g?1909:1989, k=L/1894*wwSc(); if(el._k!==kind){ el._k=kind; el.style.backgroundImage=`url(${wwImg(g?"guard":"closed")})`; }
  el.style.width=(181*k)+"px"; el.style.height=(ih*k)+"px"; el.style.left=(-92.8*k)+"px"; el.style.top=(-py*k)+"px"; el.style.transformOrigin=`${92.8*k}px ${py*k}px`; el.style.transform=`rotate(${(90-ang).toFixed(2)}deg)`; el.style.opacity=op.toFixed(3); }
const wwCg=st=>{ const S=wwSc(); return `conic-gradient(from ${(90-WWF.A0).toFixed(1)}deg at ${(WWF.PX*S).toFixed(1)}px ${(WWF.PY*S).toFixed(1)}px,${st})`; };
function wwFanDraw(){ const el=document.getElementById("wwFan"); if(!el) return; const F=WWF, fs=wwFS, im=document.getElementById("wwFi"), dm=document.getElementById("wwFd"), span=F.A0-F.A1, P=fs.prog*span;
  const m=fs.prog>=1?"none":wwCg(`#000 0deg,#000 ${Math.max(0,P-.5).toFixed(2)}deg,transparent ${(P+.5).toFixed(2)}deg`); im.style.webkitMaskImage=im.style.maskImage=m;
  const ang=fs.clAng!=null?fs.clAng:F.GL, t=(F.GL-ang)/(F.GL-F.GR); wwGd(document.getElementById("wwFc"),fs.open&&fs.prog>=1?"g":"c",F.LL+(F.LR-F.LL)*Math.max(0,Math.min(1,t)),ang,fs.clOp); wwGd(document.getElementById("wwFc2"),"g",F.LL,F.GL,fs.clOp);
  el.querySelectorAll(".wwf-n").forEach(b=>{ const c=wwOB+(+b.dataset.k+.5)*wwFW(); b.style.opacity=Math.max(0,Math.min(1,(P-c-2)/10)).toFixed(3); });
  if(fs.holeC==null){ dm.style.opacity=0; return; } const w=wwFW(), f=2.2, a=fs.holeC-w/2, z=fs.holeC+w/2, D="rgba(12,9,4,.5)";
  dm.style.background=wwCg(`${D} 0deg,${D} ${Math.max(0,a-f).toFixed(2)}deg,transparent ${a.toFixed(2)}deg,transparent ${z.toFixed(2)}deg,${D} ${(z+f).toFixed(2)}deg,${D} 360deg`); dm.style.opacity=fs.dimA.toFixed(3); }
function wwTw(ms,f,done,ease){ const t0=performance.now(), id=++wwFS.anim; (function st(){ if(id!==wwFS.anim) return; const t=Math.min(1,(performance.now()-t0)/ms); f((ease||(x=>1-Math.pow(1-x,3)))(t)); wwFanDraw(); if(t<1) requestAnimationFrame(st); else done&&done(); })(); }
const wwIo=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function wwFanAnim(to,ms,done){ const F=WWF, fs=wwFS, span=F.GL-F.GR, setP=e=>{ const lead=F.GL-e*span; fs.clAng=lead; fs.prog=Math.min(1,(F.A0-lead+2)/(F.A0-F.A1)); }; fs.ph.vr+=to?-2.4:1.6;
  if(to===1){ setP(0); wwTw(160,e=>{ fs.clOp=e; },()=>wwTw(ms,e=>{ setP(e); },()=>{ setP(1); fs.open=true; const el=document.getElementById("wwFan"); if(el) el.classList.add("open"); done&&done(); },wwIo)); }
  else { fs.open=false; const el=document.getElementById("wwFan"); if(el) el.classList.remove("open"); wwTw(ms,e=>{ setP(1-e); },()=>wwTw(180,e=>{ fs.clOp=1-e; },()=>{ fs.prog=0; wwFanDraw(); done&&done(); }),wwIo); } }
/* 光（慢慢滑過去）＋彈簧物理（手指拖到哪就往那邊傾，放開會彈回來晃兩下） */
(function wwFanLoop(){ const fs=wwFS, el=document.getElementById("wwFan"); if(el){ let ch=false;
    if(fs.holeT!=null){ if(fs.holeC==null) fs.holeC=fs.holeT; const d=fs.holeT-fs.holeC; if(Math.abs(d)>.05){ fs.holeC+=d*(fs.drg?.35:.16); ch=true; } else if(d){ fs.holeC=fs.holeT; ch=true; } }
    const dd=fs.dimT-fs.dimA; if(Math.abs(dd)>.004){ fs.dimA+=dd*.12; ch=true; } else if(dd){ fs.dimA=fs.dimT; ch=true; if(!fs.dimT){ fs.holeC=null; fs.holeT=null; } }
    if(ch) wwFanDraw();
    const P=fs.ph, t=performance.now()/1000, sp=.09, dp=.82; let tr=Math.sin(t*.9)*.45, tx=0, ty=Math.sin(t*.7)*1.2;
    if(fs.drg&&fs.holeC!=null){ const mid=(WWF.A0-WWF.A1)/2, off=(fs.holeC-mid)/mid; tr=off*3.2; tx=6; ty=-off*9; }
    P.vr=(P.vr+(tr-P.r)*sp)*dp; P.r+=P.vr; P.vx=(P.vx+(tx-P.x)*sp)*dp; P.x+=P.vx; P.vy=(P.vy+(ty-P.y)*sp)*dp; P.y+=P.vy;
    el.style.transform=`perspective(900px) rotateX(${P.x.toFixed(2)}deg) rotateY(${P.y.toFixed(2)}deg) rotate(${P.r.toFixed(2)}deg)`; }
  if(el) requestAnimationFrame(wwFanLoop); else setTimeout(wwFanLoop,250); })();   /* 沒有扇子的畫面就不要一直跑 */

/* ---------- 畫面 ---------- */
function wwKnow(r,me,u,watch){ if(r.st==="done"||watch||u===me||r.pub[u]) return r.roles[u]; const seat=r.seats.some(s=>s.u===me); if(seat&&wwWolf(r,me)&&wwWolf(r,u)&&r.roles[u]!=="mol") return r.roles[u]; return null; }
function wwRowHtml(r,me,o){ const T={}; if(r.ph==="day"&&r.st==="on") { const Q=r.el?r.el.v||{}:r.v||{}; Object.keys(Q).forEach(u=>{ const t=Q[u]; if(t&&t!=="x"&&r.alive[u]&&(r.el||!r.rev[u])) T[t]=(T[t]||0)+(r.el?1:wwVw(r,u)); }); }
  return `<div class="wwg-row${r.seats.length>8?" c6":""}">${r.seats.map((s,i)=>{ const u=s.u, dead=r.st==="on"&&!r.alive[u], k=wwKnow(r,me,u,o.watch), lov=r.lov&&r.lov.includes(me)&&r.lov.includes(u)&&u!==me;
    return `<div class="wwg-st${dead?" dead":""}${dead&&r.qk?" gh":""}${o.sel===u?" sel":""}${u===me?" me":""}"><div class="wwg-fr"><div class="wwg-cam">${dead&&r.qk?ghHead(r,u):`<u>${wwIni(s.n)}</u>`}</div><span class="wwg-no">${i+1}</span>${r.sh===u&&!dead?`<span class="wwg-cap" aria-label="隊長"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/></svg></span>`:""}${wwMark(r,me,u,o.watch)}${o.ok&&!dead&&o.ok(u)?`<span class="wwg-ok">✓</span>`:""}</div><span class="wwg-nt"><span class="wwg-nm">${esc(s.n)}</span>${k&&(u!==me||o.watch)?`<span class="wwg-rl${WWR[k][1]==="w"?" w":WWR[k][1]==="t"?" t":""}">${WWR[k][0]}</span>`:lov?`<span class="wwg-rl lv">秘密戀愛</span>`:r.rev[u]?`<span class="wwg-rl">忙內</span>`:wwSeen(r,me,u)||qgLb(r,me,u)}${wwElRun(r,u)?`<span class="wwg-vc">參選</span>`:""}${T[u]&&!dead?`<span class="wwg-vc">${T[u]} 票</span>`:fbTag(r,u)||qgTag(r,u,(k&&u!==me)||wwSeen(r,me,u)||qgLb(r,me,u))}</span></div>`; }).join("")}</div>`; }
function wwGame(base,r){ const A=ui.wwAt=ui.wwAt||{}; const ak=r.at+":"+wwStg(r); if(A[r.id]!==ak){ if(A[r.id]) ["wwSel","wwMode","wwCp","wwDV"].forEach(k=>{ if(ui[k]) delete ui[k][r.id]; }); A[r.id]=ak; }   /* 換階段：上一段選到一半的東西清掉 */
  const me=wwMe(), seat=r.seats.some(s=>s.u===me), al=seat&&r.alive[me], k=seat?r.roles[me]:null, done=r.st==="done", night=r.ph==="night"&&!done, id=r.id;
  setTimeout(()=>wwRevealOnce(r),60); if(r.qk) setTimeout(()=>{ qiCheck(r); ghCheck(r); },900); setTimeout(()=>wwWolfLive(r),0); setTimeout(()=>{ wwFxCheck(r); wwDawn(r); },80); wwStick("wwCm"); wwNeed=1; const lay=()=>{ if(wwNeed) wwLay(); }; setTimeout(lay,20); setTimeout(lay,400);
  const mc=wwIsMc(r)&&!seat, watch=done||(seat&&!al&&(ui.wwWatch||{})[id])||(!seat), sel=ui.wwSel&&ui.wwSel[id];
  const top=`<div class="ww-bg" style="background-image:url(${wwImg(night?"night":"morning")})"></div><div class="wwg-top"><button class="wwg-ib" data-a="back" aria-label="返回">${I.back}</button><b>${esc(r.name)}</b><button class="wwg-ib" data-a="wwInfo" aria-label="玩法">ⓘ</button></div>`;
  const row=wwRowHtml(r,me,{ok:mc&&!done?u=>night?(r.n.done||{})[u]:r.el?(r.el.st==="run"?(r.el.run||{})[u]!==undefined:(r.el.v||{})[u]):(r.v||{})[u]:null,sel,watch:watch&&(done||seat||mc)});
  const ph=(t,sub)=>`<div class="wwg-ph" id="wwPh"><small>${night?"NIGHT":"DAY"} ${r.day}${r.qk?` / ${QG_DAYS}`:""}</small><h1>${t}</h1>${sub===false?"":`<div class="wwg-tm"><i></i>${r.pr?"<span>不限時間</span>":`<span data-wwcd="${wwTill(r)}">${wwCd(wwTill(r))}</span>`}${k?`<span id="wwMyr" style="display:none">・你是 <b>${WWR[k][0]}</b></span>`:""}</div>`}${night&&!mc&&sub!==false?wwVoteSay(r)+wwMcSay(r):""}</div>`;
  const wrap=(cls,inner)=>`<main class="page ww wwg ${night?"wwg-n":"wwg-d"} ${cls}${inner.includes('class="wwg-wt"')?" wwg-talk":""}" id="wwG">${top}${row}${inner}</main>`;
  if(done) return wrap("wwg-end",wwEndHtml(r,me,base));
  if(r.gs) return qgGuessHtml(r,me,ph,wrap,sel);
  if(mc) return wrap("wwg-mc",wwMcView(r,me));
  /* 出局：先選要留下來看還是離開 */
  const pend=r.pend[me];   /* 站姐、總編出局：先做完最後一個動作，才問要留下還是離開 */
  if(seat&&!al&&(r.lwq||{})[me]) return wrap("wwg-out",wwLwHtml(r,me,ph));
  if(!pend&&r.cp&&r.cp.u===me) return wrap("wwg-act",wwCapHtml(r,me,ph,sel));
  if(!pend&&seat&&!al&&!(ui.wwWatch||{})[id]){ const s=r.seats.find(x=>x.u===me), out=(r.out||[]).filter(x=>x.u===me).pop()||{}, why=out.via==="love"?"秘密戀愛的對象出局，你也跟著停止活動":out.via==="charm"?"跟你傳緋聞的人出局，你也跟著停止活動":{night:r.clash&&r.clash.u===me?"保護和撤稿同時用在你身上，互相抵銷了":"昨晚你被爆料了",vote:"你被大家投出去了",edi:"總編帶走了你",lek:k==="lek"?`你自爆刪帳號，帶走了 ${(r.out||[]).filter(x=>x.why==="lek"&&x.u!==me&&!x.via).map(x=>wwNo(r,x.u)).join("、")}`:"爆料帳號帶走了你",law:k==="law"?"你告錯人了，換你停止活動":"法務告了你",fs:"站姐開槍帶走了你",bomb:"你最後投了炎上體質，一起被燒到了"}[out.why]||"你停止活動了";
    if(r.qk){ setTimeout(ghMount,0); return wrap("wwg-out",ph(night?"天黑請閉眼":"天亮了",false)+ghOutHtml(r,me,why)); }
    return wrap("wwg-out",ph(night?"天黑請閉眼":"天亮了",false)+`<div class="wwg-ann" id="wwAnn"><div class="wwg-af"><i>${wwIni(s.n)}</i></div><h2>你停止活動了</h2><p>${why}<br>要留下來看戰況，還是去玩新的一局？</p><div class="wwg-two"><button class="wwg-btn" data-a="wwWatch">留下來看戰況</button><button class="wwg-rib lg" data-a="wwQuit">${wwRib("離開，玩新的一局","lg")}</button></div></div>`); }
  if(watch&&!pend) return wrap("wwg-watch",ph(night?"天黑請閉眼":wwStT(r))+`<div class="wwg-wt"><span class="wwg-lb">— ${seat?"你在看戰況・看得到每個人的身分":"你在看戰況"} —</span>${wwFeed(r,me,"ro")}${seat?ghBar(r,me):""}${seat?`<button class="wwg-rib lg" data-a="wwQuit">${wwRib("離開，玩新的一局","lg")}</button>`:""}</div>`);
  /* 晚上 */
  if(night&&!pend){ const dn=(r.n.done||{})[me], tg=wwTargets(r,me);
    const card=`<div class="wwg-card" id="wwCard" data-a="wwMyCard" role="button" aria-label="看我的身分">${wwCard(k,118,"fr-on")}</div>`;
    if(!al) return wrap("",ph("天黑請閉眼"));
    if(dn||!tg) return wrap("wwg-idle",ph("天黑請閉眼")+card+`<div class="wwg-pr" id="wwPr"><b>${dn?"今晚的行動送出了":"閉上眼睛，等天亮"}</b><small>${dn?"等其他人做完就天亮":r.qk&&k==="man"?"你已經知道爆料組是誰了<br>想想明天怎麼暗示":r.qk&&k==="ceo"?"想想哪一個才是真的經紀人":k==="trn"?"練習生晚上沒有事要做":k==="hr"&&!r.noAb?wwHrT(r,me)||"昨天沒有人被投出去，今晚沒有新資料":k==="ast"&&!r.noAb?"你在門外偷聽，天亮就知道聽到什麼":k==="mol"&&wwWolf(r,me)?`隊友在選人，你先藏好<br>隊友：${wwMates(r,me).filter(u=>r.alive[u]).map(u=>wwNo(r,u)).join("、")}`:"你今晚沒有要做的事"}</small></div>${wwKw(r,me)&&wwMates(r,me).some(u=>r.alive[u])?`<div class="wwg-bt"><button class="wwg-rib" data-a="wwSheet" data-v="wolf">${wwRib("隊友密談")}</button></div>`:""}`);
    return wrap("wwg-act",ph("天黑請閉眼")+card+`<div class="wwg-pr" id="wwPr">${tg.pr}</div>${tg.fan?wwFanHtml():""}<div class="wwg-bt">${tg.bt}</div>`); }
  /* 被投出去的總編／出局的站姐：最後一個動作 */
  if(pend){ const items=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>x.u!==me&&r.alive[x.u]), si=items.findIndex(x=>x.u===sel), N=sel?`${r.seats.findIndex(s=>s.u===sel)+1} 號 ${esc(wwNm(r,sel))}`:"";
    setTimeout(()=>wwFanMount(id+":p:"+r.day,items,si,k2=>{ (ui.wwSel=ui.wwSel||{})[id]=items[k2].u; wwRr(); }),0);
    return wrap("wwg-act",ph(pend==="edi"?"總編的最後一擊":"站姐開槍",false)+`<div class="wwg-pr" id="wwPr"><b>${pend==="edi"?"再帶走一個人":"要帶走誰？"}</b><small>${sel?`選了 <em>${N}</em>`:"點或滑扇子上的號碼"}</small></div>${wwFanHtml()}<div class="wwg-bt"><button class="wwg-btn" data-a="wwAct" ${sel?"":"disabled"}>${sel?`帶走 ${N}`:"選一個人"}</button><button class="wwg-rib" data-a="wwPendX">${wwRib("不用了")}</button></div>`); }
  /* 白天：討論／投票 */
  if(r.el||r.lw) return wwStageHtml(r,me,ph,wrap,sel);
  const dv=(ui.wwDV||{})[id]||"chat", m=ui.wwMode&&ui.wwMode[id];
  if(dv==="vote"&&al){ const can=!r.rev[me]||m, items=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>r.alive[x.u]&&x.u!==me), si=items.findIndex(x=>x.u===sel), myV=(r.v||{})[me], N=sel?`${r.seats.findIndex(s=>s.u===sel)+1} 號 ${esc(wwNm(r,sel))}`:"";
    if(can) setTimeout(()=>wwFanMount(id+":v:"+r.day+":"+(m||""),items,si,k2=>{ (ui.wwSel=ui.wwSel||{})[id]=items[k2].u; wwRr(); }),0);
    const ext=[]; if(k==="lek"&&!m) ext.push(`<button class="wwg-rib sm" data-a="wwMode" data-v="lek">${wwRib("自爆刪帳號","sm")}</button>`); if(k==="law"&&!r.lawU&&wwCan(r,me,"law")&&!m) ext.push(`<button class="wwg-rib sm" data-a="wwMode" data-v="law">${wwRib("提告","sm")}</button>`);
    const T=m==="lek"?"自爆刪帳號":m==="law"?"法務提告":"要把誰投出去？", sub=m==="lek"?"你和你選的人一起停止活動，直接天黑":m==="law"?"對方是爆料組就出局，不是的話換你出局":r.rev[me]?"你已經翻牌是忙內，不能投票":sel?`選了 <em>${N}</em>・結束前都可以改`:myV?`你投了 <em>${myV==="x"?"棄票":esc(wwNm(r,myV))}</em>・可以改`:"點或滑扇子上的號碼・名字下面是現在的票數";
    return wrap("wwg-act",ph("投票時間")+`<div class="wwg-pr" id="wwPr"><b>${T}</b><small>${sub}</small><small class="wwg-cnt">${wwSnding(r.id)?"送出中…":`已投票 ${wwVoters(r).filter(u=>(r.v||{})[u]).length} / ${wwVoters(r).length}`}</small></div>${can?wwFanHtml():""}<div class="wwg-bt">${can?`<button class="wwg-btn" data-a="wwAct" ${sel?"":"disabled"}>${sel?(m==="lek"?`帶走 ${N}`:m==="law"?`告 ${N}`:`投 ${N}`):m?"選一個人":"投票"}</button>`:""}<div class="wwg-ribs">${m?`<button class="wwg-rib sm" data-a="wwMode" data-v="">${wwRib("取消","sm")}</button>`:`${can?`<button class="wwg-rib sm" data-a="wwAct" data-x="1">${wwRib("棄票","sm")}</button>`:""}${ext.join("")}<button class="wwg-rib sm" data-a="wwDV" data-v="chat">${wwRib("回去討論","sm")}</button>`}</div></div>`); }
  const RV=r.mused[me]!==r.day&&(k==="lek"||(k==="law"&&!r.lawU&&wwCan(r,me,"law")))?"r3":"m", RC=RV==="r3"?"sm":"wwm-b";
  return wrap("",ph(r.ph==="day"?"白天討論":"天亮了")+`<div class="wwg-wt">${qgAwayBar(r,me)}${wwFeed(r,me,al?"pub":"ro")}${al?`${fbBar(r,me)}${qgChips(r,me)}<div class="wwg-ribs${RV==="r3"?" r3":""}"><button class="wwg-btn sm" data-a="wwDV" data-v="vote">去投票</button>${qiBtn(r,me)}${k==="lek"?`<button class="wwg-rib ${RC}" data-a="wwMode" data-v="lek" data-go="1">${wwRib("自爆刪帳號",RV)}</button>`:k==="law"&&!r.lawU&&wwCan(r,me,"law")?`<button class="wwg-rib ${RC}" data-a="wwMode" data-v="law" data-go="1">${wwRib("提告",RV)}</button>`:""}${r.qk||r.mused[me]===r.day?"":`<button class="wwg-rib ${RC}" data-a="wwSheet" data-v="mail">${wwRib("匿名爆料",RV)}</button>`}</div>`:""}</div>`); }
/* 晚上每個身分要做什麼：扇子選誰、按鈕寫什麼 */
function wwTargets(r,me){ const id=r.id, k=r.roles[me], sel=ui.wwSel&&ui.wwSel[id], m=ui.wwMode&&ui.wwMode[id], N=u=>`${r.seats.findIndex(s=>s.u===u)+1} 號 ${esc(wwNm(r,u))}`, all=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>r.alive[x.u]);
  const fan=(items,label,go,x)=>{ const si=items.findIndex(t=>t.u===sel); setTimeout(()=>wwFanMount(id+":n:"+r.day+":"+(m||""),items,si,k2=>{ (ui.wwSel=ui.wwSel||{})[id]=items[k2].u; wwRr(); }),0);
    return {fan:1,pr:`<b>${label}</b><small>${sel&&si>=0?`選了 <em>${N(sel)}</em>`:"點或滑扇子上的號碼"}</small>`,bt:`<button class="wwg-btn" data-a="wwAct" ${sel&&si>=0?"":"disabled"}>${sel&&si>=0?`${go} ${N(sel)}`:"選一個人"}</button><div class="wwg-ribs">${x?`<button class="wwg-rib sm" data-a="wwAct" data-x="1">${wwRib(x,"sm")}</button>`:""}</div>`}; };
  if(wwWolf(r,me)&&!wwKw(r,me)) return null;
  if(k==="bty"&&(r.n.w||{})[me]) return fan(all.filter(x=>x.u!==me&&x.u!==r.lc),"今晚跟誰傳緋聞？","傳緋聞","今晚不傳");
  if(wwWolf(r,me)){ const W=r.n.w||{}, mates=wwMates(r,me).filter(u=>r.alive[u]), o=fan(all,"今晚，要爆料誰？","爆料","今晚不爆料"); o.pr+=`<small class="wwg-sm">${mates.length?`隊友：${mates.map(u=>N(u)+(W[u]?`（選了 ${W[u]==="x"?"不爆料":N(W[u])}）`:"")).join("、")}`:k==="mol"?"隊友都停止活動了，換你爆料":wwMates(r,me).length?"看得到的隊友都停止活動了":r.set.includes("mol")?"看得到的隊友沒有別人":"這場的爆料組只有你一個"}${mates.length&&r.set.includes("mol")||k!=="mol"&&!mates.length&&r.set.includes("mol")?"・這桌有內鬼，你不知道是誰":""}</small>`; if(mates.length) o.bt=o.bt.replace(/<\/div>$/,`<button class="wwg-rib sm" data-a="wwSheet" data-v="wolf">${wwRib("隊友密談","sm")}</button></div>`); return o; }
  if(k==="man"&&!r.qk&&wwCan(r,me,k)) return fan(all.filter(x=>x.u!==me),"今晚要查誰？","查");
  if(k==="grd"&&wwCan(r,me,k)) return fan(all.filter(x=>x.u!==r.lg),"今晚要保護誰？"+(r.lg?"":""),"保護","今晚不保護");
  if(k==="cp"&&wwCan(r,me,k)&&r.day===1&&!r.lov){ const P=(ui.wwCp&&ui.wwCp[id])||[], items=all, si=items.findIndex(t=>t.u===P[P.length-1]);
    setTimeout(()=>wwFanMount(id+":cp",items,si,k2=>{ const u=items[k2].u, L=((ui.wwCp=ui.wwCp||{})[id]||[]).filter(x=>x!==u); L.push(u); ui.wwCp[id]=L.slice(-2); wwRr(); }),0);
    return {fan:1,pr:`<b>配一對秘密戀愛</b><small>${P.length?`選了 <em>${P.map(N).join(" ♡ ")}</em>${P.length<2?"・再選一個":""}`:"選兩個人（可以選自己），一個出局另一個跟著出局"}</small>`,bt:`<button class="wwg-btn" data-a="wwAct" ${P.length===2?"":"disabled"}>${P.length===2?"配成一對":"選兩個人"}</button>`}; }
  if(k==="wf"&&r.day===1&&!(r.idol||{})[me]) return fan(all.filter(x=>x.u!==me),"誰是你的本命？","本命是");
  if(k==="psh"){ const L=wwPushLeft(r,me); if(!L.length) return null; const need=Math.min(2,L.length), items=all.filter(x=>L.includes(x.u)), P=((ui.wwCp&&ui.wwCp[id])||[]).filter(u=>L.includes(u)), si=items.findIndex(t=>t.u===P[P.length-1]), tot=all.filter(x=>r.roles[x.u]!=="psh").length;
    setTimeout(()=>wwFanMount(id+":ps:"+r.day,items,si,k2=>{ const u=items[k2].u, Q=((ui.wwCp=ui.wwCp||{})[id]||[]).filter(x=>x!==u); Q.push(u); ui.wwCp[id]=Q.slice(-need); wwRr(); }),0);
    return {fan:1,pr:`<b>今晚要推坑誰？</b><small>${P.length?`選了 <em>${P.map(N).join("、")}</em>${P.length<need?"・再選一個":""}`:`選 ${need} 個人・已經入坑 ${tot-L.length} / ${tot}`}</small>`,bt:`<button class="wwg-btn" data-a="wwAct" ${P.length===need?"":"disabled"}>${P.length===need?"推坑":`選 ${need} 個人`}</button>`}; }
  if(k==="pr"&&wwCan(r,me,k)&&(r.pot.s||r.pot.k)){ if(!wwWolvesDone(r)) return {pr:`<b>危機公關</b><small>爆料組還在決定……等他們選好，你就知道今晚誰被爆料</small>`,bt:""};
    const t=wwTarget(r); if(m==="k") return fan(all.filter(x=>x.u!==me),"反爆料：讓一個人出局","反爆料","取消");
    return {pr:`<b>${t?`今晚被爆料的是 ${N(t)}`:"今晚沒有人被爆料"}</b><small>點一瓶用掉，每瓶整場只有一次</small>`,
      bt:`<div class="wwg-pot">${[["save","撤稿",r.pot.s&&t,`data-a="wwPrS"`],["expose","反爆料",r.pot.k,`data-a="wwMode" data-v="k"`]].map(b=>`<button ${b[3]} ${b[2]?"":"disabled"}><img src="${wwFxI(b[0]+(b[0]==="save"&&!r.pot.s||b[0]==="expose"&&!r.pot.k?"_e":""))}" alt="">${b[1]}</button>`).join("")}</div><div class="wwg-ribs"><button class="wwg-rib sm" data-a="wwAct" data-x="1">${wwRib("今晚不出手","sm")}</button></div>`}; }
  return null; }
/* 人事：昨天被投出去的人是哪一邊 */
function wwHrT(r,me){ if(r.roles[me]!=="hr") return ""; const p=((r.priv||{})[me]||[]).filter(x=>x.d===r.day).pop(); return p?`昨天離開的 ${wwNo(r,p.t)}：<em>${p.bad?"爆料組":"公司的人"}</em>`:r.day===1?"第一天還沒有人離開":""; }
/* 頭框上的小記號：查過的蠟封、守著的盾牌、入坑的緞帶花、本命的墜子、秘密戀愛的鎖（只有自己看得到） */
const wwLastSeen=(r,me,u)=>((r.priv||{})[me]||[]).filter(p=>p.t===u).pop();
function wwMark(r,me,u,watch){ if(watch||u===me&&!(r.lov&&r.lov.includes(me))) return ""; const k=r.roles[me], p=k==="man"&&wwLastSeen(r,me,u);
  const n=p?(p.bad?"sealr":"seal"):k==="grd"&&(r.ph==="night"?(r.n||{}).grd:r.lg)===u?"shield":k==="psh"&&(r.push||{})[u]?"rosette":k==="wf"&&(r.idol||{})[me]===u&&!(r.turn||{})[me]?"locket":r.lov&&r.lov.includes(me)&&r.lov.includes(u)?"lock":""; return n?`<img class="wwg-mk" src="${wwFxI(n)}" alt="">`:""; }
function wwSeen(r,me,u){ const p=/^(man|hr)$/.test(r.roles[me])&&wwLastSeen(r,me,u); if(p) return `<span class="wwg-rl${p.bad?" w":""}">${p.bad?"爆料組":"公司的人"}</span>`; return r.roles[me]==="wf"&&(r.idol||{})[me]===u?`<span class="wwg-rl lv">本命</span>`:""; }
/* ---------- 主持人 ---------- */
/* 晚上玩家看不到聊天室，主持人說的話顯示在倒數下面 */
function wwVoteSay(r){ const l=wwVoteRes(r).pop(); const w=(r.ch||[]).filter(m=>m.lw===2&&m.d===r.day-1).pop(); return (l?`<p class="wwg-say">${esc(l.t)}</p>`:"")+(w&&!(r.qk&&innerHeight<700)?`<p class="wwg-say"><b>${esc(w.n)} 的遺言</b>${esc(w.t)}</p>`:""); }
function wwMcSay(r){ const m=(r.ch||[]).filter(x=>x.mc&&x.c==="pub"&&x.ts>=r.at).pop(); return m?`<p class="wwg-say"><b>主持人</b>${esc(m.t)}</p>`:""; }
/* 小抄：現在在做什麼、接下來會怎樣、可以說什麼（台詞不會洩漏身分） */
function wwCue(r){ const no=u=>`${r.seats.findIndex(s=>s.u===u)+1} 號 ${wwNm(r,u)}`, rl=u=>WWR[r.roles[u]][0], pd=Object.keys(r.pend||{}), n=r.n||{}, said=(r.ch||[]).filter(m=>m.mc&&m.ts>=r.at).map(m=>m.t), o={did:[],wait:[]}; let L;
  if(r.ph==="night"){ const N=wwNeedN(r), dn=n.done||{}, act=u=>{ const k=r.roles[u]; if(wwWolf(r,u)){ const t=(n.w||{})[u]; return (!t||t==="x"?"今晚不爆料":`爆料 ${wwNm(r,t)}`)+(k==="bty"&&n.chm?`、跟 ${wwNm(r,n.chm)} 傳緋聞`:""); }
        if(k==="man") return `查 ${wwNm(r,n.man)}`; if(k==="grd") return n.grd?`保護 ${wwNm(r,n.grd)}`:"不保護"; if(k==="pr"){ const p=n.pr||{}; return p.s?"撤稿救人":p.k?`反爆料 ${wwNm(r,p.k)}`:"不出手"; }
        if(k==="cp") return `配對 ${(r.lov||[]).map(x=>wwNm(r,x)).join("、")}`; if(k==="wf") return `本命是 ${wwNm(r,(r.idol||{})[u])}`; return "推坑完了"; };
    [...new Set([...Object.keys(dn),...N])].filter(u=>r.alive[u]).forEach(u=>dn[u]?o.did.push(`${wwNm(r,u)}（${rl(u)}）${act(u)}`):o.wait.push(`${wwNm(r,u)}（${rl(u)}）`));
    o.now="爆料組在選要爆料誰，有能力的人也在偷偷行動"; o.next="全部做完或時間到，就會天亮";
    const vr=(wwVoteRes(r).pop()||{}).t; L=[r.day===1?"歡迎來到派對！天黑請閉眼，有能力的人請開始行動":`${vr?vr+"。":""}天黑請閉眼，有能力的人請開始行動`,"還沒行動的人動作要快，時間到就天亮囉"]; }
  else { const gone=(r.out||[]).filter(x=>x.d===r.day&&x.why==="night").map(x=>wwNm(r,x.u)), V=wwVoters(r); V.forEach(u=>{ if(!(r.v||{})[u]) o.wait.push(wwNm(r,u)); });
    o.now="大家聊天找爆料組，然後投票選一個人出局"; o.next="全部投完或時間到，最高票的人出局，再天黑"; o.vote=`已投票 ${V.length-o.wait.length} / ${V.length}`;
    L=[gone.length?`天亮了，昨晚 ${gone.join("、")} 停止活動。大家覺得誰最可疑？`:"天亮了，昨晚是平安夜！大家覺得誰最可疑？","還沒說話的人也說一下，你懷疑誰？","差不多該投票了，還沒投的人按「去投票」"]; }
  if(r.el||r.lw) L=wwStageCue(r,o);
  if(r.cp) o.wait.unshift(`${wwNm(r,r.cp.u)} 交接隊長`);
  pd.forEach(u=>o.wait.unshift(`${wwNm(r,u)}（${rl(u)}）最後一個動作`)); o.line=L.find(t=>!said.includes(t))||""; return o; }
function wwMcView(r,me){ const c=wwCue(r), now=ui.wwSkip&&ui.wwSkip.id===r.id&&ui.wwSkip.at===r.at+wwStg(r)&&Date.now()-ui.wwSkip.t<4000;
  const w=c.wait, nt=r.ph==="night", t=nt?(!w.length?"都做完了，馬上天亮":w.length>2?`等 ${w.length} 個人行動`:`等 ${w.join("、")}`):r.lw?c.vote:Object.keys(r.pend||{}).length||r.cp?`等 ${w[0]}`:c.vote;
  return `<div class="wwg-ph wwm-h" id="wwPh"><h1>第 ${r.day} ${nt?"晚":"天"}<span data-wwcd="${wwTill(r)}">${wwCd(wwTill(r))}</span></h1><p>${esc(t)}</p><button data-a="wwMcD">${nt?"看誰做了什麼":r.el?"看誰還沒選":r.lw?"看現在的狀況":"看誰還沒投"} ›</button></div><div class="wwg-wt">
    ${c.line?`<button class="wwm-l" data-a="wwMcL" data-t="${esc(c.line)}"><span>${esc(c.line)}</span><i>說</i></button>`:""}
    ${wwFeed(r,me,"mc")}<div class="wwg-ribs"><button class="wwg-rib wwm-b" data-a="wwMcT">${wwRib("多給 1 分鐘","m")}</button><button class="wwg-rib wwm-b" data-a="wwMcN">${wwRib(now?"再按一次確定":r.ph==="night"?"直接天亮":r.el?"直接下一步":"直接天黑","m")}</button></div></div>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='wwMc']"); if(!t) return; const id=wwRid(), a=t.dataset.a, r0=wwGet(id); if(!wwIsMc(r0)||r0.st!=="on") return; const me=wwMe();
  if(a==="wwMcD"){ const c=wwCue(r0), o=document.getElementById("wwSheet"), el=document.createElement("div"); if(o) o.remove(); el.className="ww-sh"; el.id="wwSheet"; const R=(h,L)=>L.length?`<h4>${h}</h4>${L.map(x=>`<p>${esc(x)}</p>`).join("")}`:"";
    el.innerHTML=`<div class="ww-shc wwm-d"><h3>第 ${r0.day} ${r0.ph==="night"?"晚":"天"}</h3><h4>現在</h4><p>${c.now}</p><h4>接著</h4><p>${c.next}</p>${R(r0.ph==="night"?"還沒行動":r0.el?"還沒選":r0.lw?"等他":"還沒投票",c.wait)}${R("已經做了",c.did)}</div>`; document.body.appendChild(el); }
  else if(a==="wwMcL"){ const v=t.dataset.t; wwEdit(id,r=>{ if(!r||r.mc!==me) return false; r.ch=(r.ch||[]).concat({u:me,n:"主持人",t:v,c:"pub",mc:1,ts:Date.now()}).slice(-300); return r; }); }
  else if(a==="wwMcT") wwEdit(id,r=>{ if(!r||r.mc!==me||r.st!=="on") return false; wwTillSet(r,Math.max(Date.now(),wwTill(r))+60e3); return r; }).then(ok=>{ if(ok) toast("多了 1 分鐘"); });
  else if(a==="wwMcN"){ const k=ui.wwSkip; if(!k||k.id!==id||k.at!==r0.at+wwStg(r0)||Date.now()-k.t>4000){ ui.wwSkip={id,at:r0.at+wwStg(r0),t:Date.now()}; wwRr(); setTimeout(()=>{ if(ui.wwSkip&&Date.now()-ui.wwSkip.t>=4000){ ui.wwSkip=null; wwRr(); } },4100); return; }
    ui.wwSkip=null; const at0=r0.at+wwStg(r0); wwEdit(id,r=>{ if(!r||r.mc!==me||r.st!=="on"||r.at+wwStg(r)!==at0) return false; wwTillSet(r,0); return wwStep(r,Date.now())||r; }); } });
/* ---------- 聊天室（12/27 她：對標 TIE）：自己的在右邊、別人的在左邊；同一個人連著講不重複頭像名字；最新一則貼在輸入列上面 ---------- */
function wwRows(r,me,L,sec){ let last=null; const out=[]; L.forEach((x,i)=>{ if(x.h){ out.push(x.h); last=null; return; } const m=x.m;
    if(m.lw){ out.push(`<div class="wwc-lw"><b>${esc(m.n)} 的遺言</b><span>${esc(m.t)}</span></div>`); last=null; return; }
    const same=(a,b)=>a&&b&&!b.h&&!b.m.lw&&a.u===b.m.u&&a.c===b.m.c&&!!a.mc===!!b.m.mc&&Math.abs(b.m.ts-a.ts)<18e4, first=!same(last,x), end=!same(m,L[i+1]), tm=end?`<time>${timeHM(m.ts)}</time>`:"", no=r.seats.findIndex(s=>s.u===m.u)+1, ck=(m.c==="wolf"?" wf":"")+(m.mc?" hst":""); last=m;
    out.push(m.u===me?`<div class="wwc-r me${ck}${first?" f":""}${m.gf?" gf "+m.gf:""}">${tm}<p>${esc(m.t)}</p></div>`
      :`<div class="wwc-r${ck}${first?" f":""}${m.gf?" gf "+m.gf:""}"><span class="wwc-a">${first?`<span class="wwq-f"><u>${wwIni(m.n)}</u></span>${no?`<i>${no}</i>`:""}`:""}</span><div>${first?`<b>${esc(m.n)}${m.c==="wolf"&&!sec?"・密談":""}</b>`:""}<div class="wwc-b"><p>${esc(m.t)}</p>${tm}</div></div></div>`); });
  return out.join(""); }
const wwInp=c=>`<div class="wwc-f"><input id="wwMsg" placeholder="說點什麼…" data-c="${c}" autocomplete="off" enterkeyhint="send"><button data-a="wwSay" data-c="${c}" aria-label="送出"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 12L20 4l-5 16-3.500-6.500z"/></svg></button></div>`;
/* 熱搜釘在聊天室上層，怎麼滑都在；第一則訊息從它下面開始（--hh 是它的高度）。點一下收成一行 */
function wwHotHtml(r){ if(!(r.ph==="day"&&r.hot&&r.hot.length)) return ""; const k=r.id+":"+r.day, sm=ui.wwHotX===k, n=r.hot.length;
  return `<button class="wwg-hot${sm?" sm":""}" data-a="wwHotX" data-v="${k}" aria-expanded="${!sm}"><span class="wwg-rib">${wwRib("熱搜","sm")}</span>${r.hot.map((h,i)=>`<span class="wwg-hr"><b>${i+1}</b><span>#${esc(h.t)}</span>${h.k==="mail"?"<small>匿名爆料</small>":""}</span>`).join("")}${n>1?`<em>${n}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></em>`:""}</button>`; }
function wwFeed(r,me,mode){ const day=r.ph==="day", hot=wwHotHtml(r), today=(r.log||[]).filter(l=>l.d===r.day), t0=Math.min(...today.map(l=>l.ts||9e15),9e15), at=t0<9e15?t0+1:9e15, X=[], add=(ts,t,c)=>X.push({ts,h:`<p class="wwc-s${c||""}">${t}</p>`});
  (r.ch||[]).filter(m=>m.c==="pub"||(mode==="mc"&&m.c==="wolf")).forEach(m=>X.push({ts:m.ts,m}));
  (day?today:wwVoteRes(r)).forEach(l=>add(l.ts||9e15,esc(l.t)));
  const hr=((r.hear||{})[me]||[]).filter(h=>h.d===r.day).pop(); if(day&&r.alive[me]&&wwHrT(r,me)&&r.day>1) add(at,wwHrT(r,me)," me2");
  if(r.clash&&day&&r.clash.d===r.day&&(mode==="pub"||mode==="ro")&&/^(pr|grd)$/.test(r.roles[me])&&r.alive[me]) add(at,`${r.roles[me]==="pr"?"你撤稿救的":"你保護的"} ${wwNo(r,r.clash.u)}，${r.roles[me]==="pr"?"保鏢也在保護他":"危機公關也撤稿救他"}。兩個互相抵銷，他還是停止活動了`," me2");
  if(r.qk&&day&&r.day===1&&!r.gs&&r.roles[me]&&qgNote(r,me)) add(r.at-1,qgNote(r,me)," me2");
  if(hr) add(at,`你昨晚偷聽到：「${esc(hr.t)}」`," me2");
  X.sort((a,b)=>a.ts-b.ts); if(r.qk&&day&&r.day===1){ const i=X.findIndex(x=>x.ts===r.at-1&&x.h); if(i>0) X.splice(0,i); }   /* 等人時的閒聊不要壓在開場提示上面 */ const rows=wwRows(r,me,X);   /* 照時間排，「天亮了」不會跑到後來的留言下面 */
  return `<div class="wwc${hot?" hot":""}">${hot}<div class="wwc-m" id="wwCm"><div class="wwc-i">${rows||`<p class="wwc-s">${day?"還沒有人說話":"晚上不能說話"}</p>`}</div></div>${mode==="pub"&&qiMute(r,me)?qiMuteBar():mode==="mc"||(mode==="pub"&&day)?wwInp("pub"):`<div class="wwc-ro">${mode==="ro"?"只能看，不能說話":"晚上不能說話"}</div>`}</div>`; }
/* 爆料組密談 */
function wwWolfHtml(r){ const me=wwMe(), L=(r.ch||[]).filter(m=>m.c==="wolf").map(m=>({ts:m.ts,m})); return wwRows(r,me,L,1)||`<p class="wwc-s">還沒有人說話</p>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="wwHotX"]'); if(!t) return; const m=document.getElementById("wwCm"), h0=t.offsetHeight; ui.wwHotX=ui.wwHotX===t.dataset.v?null:t.dataset.v; wwRr(); if(m&&m._sk===false) m.scrollTop+=t.offsetHeight-h0; });
document.addEventListener("input",e=>{ if(e.target.id!=="wwMail") return; const c=document.getElementById("wwMlN"); if(c) c.textContent=`${e.target.value.length} / 40`; });

/* 捲動規則（跟 TIE 一樣）
   ・本來停在最新一則 → 有新訊息、鍵盤打開、輸入列變高都還是貼在最新一則
   ・往上翻舊訊息 → 不會被拉回來；手指還在螢幕上時程式絕對不動它（以前會硬拉，滑到一半就卡住）
   ・iPhone 的清單停在最頂或最底時再拉，整個手勢會被底下的頁面搶走、一兩秒滑不動 → 手指碰到時先離開邊緣 1px */
const wwT={dn:false,ut:0};
const wwEnd=m=>{ if(!wwT.dn&&m._sk!==false){ const y=m.scrollHeight-m.clientHeight; if(Math.abs(m.scrollTop-y)>1) m.scrollTop=y; } };
const wwRO=typeof ResizeObserver==="function"?new ResizeObserver(L=>L.forEach(x=>{ const t=x.target; if(t.classList.contains("wwg-hot")){ const c=t.closest(".wwc"); if(c) c.style.setProperty("--hh",t.offsetHeight+"px"); } const w=t.closest(".wwc,.wwq,.wwk-s"), m=w&&w.querySelector(".wwc-m"); if(m) wwEnd(m); })):null;
function wwStick(id){ requestAnimationFrame(()=>{ const m=document.getElementById(id); if(!m) return; if(!m._ob){ m._ob=1; if(wwRO){ wwRO.observe(m); if(m.firstElementChild) wwRO.observe(m.firstElementChild); } }
    const h=m.parentNode.querySelector(".wwg-hot"); if(h&&!h._ob){ h._ob=1; m.parentNode.style.setProperty("--hh",h.offsetHeight+"px"); if(wwRO) wwRO.observe(h); } wwEnd(m); }); }
window.addEventListener("touchstart",e=>{ wwT.dn=true; wwT.ut=Date.now(); const m=e.target.closest&&e.target.closest(".wwc-m"); if(!m) return; const y=m.scrollHeight-m.clientHeight; if(y>1){ if(m.scrollTop<=0) m.scrollTop=1; else if(m.scrollTop>=y) m.scrollTop=y-1; } },{passive:true,capture:true});
["touchend","touchcancel"].forEach(k=>window.addEventListener(k,e=>{ if(e.touches.length) return; wwT.dn=false; wwT.ut=Date.now(); },{passive:true,capture:true}));
window.addEventListener("wheel",()=>{ wwT.ut=Date.now(); },{passive:true,capture:true});
document.addEventListener("scroll",e=>{ const m=e.target; if(!m||!m.classList||!m.classList.contains("wwc-m")) return; if(wwT.dn||Date.now()-wwT.ut<1500){ if(!wwT.dn) wwT.ut=Date.now(); m._sk=m.scrollHeight-m.scrollTop-m.clientHeight<48; } },true);
/* 遊戲畫面上不能捲的地方：不要讓後面的頁面跟著動 */
document.addEventListener("touchmove",e=>{ const t=e.target; if(!t.closest||!t.closest("main.wwg,main.wwq")||!e.cancelable) return; for(let x=t;x&&x.tagName!=="MAIN";x=x.parentElement) if(x.scrollHeight>x.clientHeight+1&&/auto|scroll/.test(getComputedStyle(x).overflowY)) return; if(/^(INPUT|TEXTAREA)$/.test(t.tagName)) return; e.preventDefault(); },{passive:false});
/* 打字時：畫面高度＝鍵盤上面真正看得到的高度（跟 TIE 同一個算法），聊天內容不會被推走 */
function wwKb(){ const de=document.documentElement, a=document.activeElement, vv=window.visualViewport, on=!!a&&/^ww(Msg|Mail)$/.test(a.id)&&!!vv&&vv.height<(screen.height||innerHeight)*.75;
  if(on){ if(scrollY) scrollTo(0,0); const z=parseFloat(getComputedStyle(de).zoom)||1; de.style.setProperty("--wwh",(vv.height/z)+"px"); de.style.setProperty("--wwt",(vv.offsetTop/z)+"px"); }
  if(de.classList.contains("wwk")!==on){ de.classList.toggle("wwk",on); if(!on&&document.querySelector("main.ww")&&scrollY) scrollTo(0,0); } }
if(window.visualViewport) ["resize","scroll"].forEach(k=>visualViewport.addEventListener(k,wwKb));
["focusin","focusout"].forEach(k=>document.addEventListener(k,e=>{ if(e.target&&/^ww(Msg|Mail)$/.test(e.target.id)) [0,60,180,350,600].forEach(t=>setTimeout(wwKb,t)); }));
window.addEventListener("hashchange",()=>setTimeout(wwKb,60));
/* 最後一個出局的人是誰、什麼身分（結算太快，要讓人看得懂為什麼結束） */
function wwEndWhy(r){ const L=(r.out||[]).filter(x=>x.d===r.day), h=L[L.length-1]; if(!h) return ""; const W=L.filter(x=>x.why===h.why||x.via), nt=(r.log||[]).filter(l=>l.fin).pop();
  return `<div class="wwg-why"><p>最後出局：${W.map(x=>`${wwSeatN(r,x.u)} 號 ${esc(wwNm(r,x.u))}（${WWR[r.roles[x.u]][0]}）`).join("、")}</p>${nt?`<p>${esc(nt.t)}</p>`:""}</div>`; }
/* 我自己贏了沒、為什麼（唯粉、話題王、推坑王不能只看哪一邊贏） */
function wwEndMe(r,me){ if(!r.seats.some(s=>s.u===me)) return ""; const k=r.roles[me], w=wwWon(r,me), i=(r.idol||{})[me]; let y="";
  if(k==="wf") y=(r.turn||{})[me]?`本命出局後你加入了爆料組，爆料組${w?"贏了":"輸了"}`:i?`你的本命 ${wwNo(r,i)} ${wwWon(r,i)?"贏了":"沒有贏"}`:"你沒有選到本命";
  else if(k==="top") y=w?"大家把你投出去了":"你沒有被投票出局"; else if(k==="psh"){ const n=wwPushLeft(r,me).length; y=w?"場上的人全部被你推坑":n?`還有 ${n} 個人沒被推坑`:"你先出局了"; }
  else y=`你是${WW_FAC[WWR[k][1]]}的人`; return `<div class="wwg-why me"><p><b>${w?"你贏了":"你沒有贏"}</b>・${y}</p></div>`; }
function wwEndHtml(r,me,base){ const W=r.win, win=u=>wwWon(r,u);
  return `<div class="wwg-ph"><small>THE PARTY IS OVER</small><h1>${W==="g"?"公司贏了":W==="w"?"爆料組贏了":`${esc(wwNm(r,r.topW))} 贏了`}</h1><p>${qgEndT(r)?qgEndT(r):W==="g"?"爆料組全部被抓出來了":W==="w"?"爆料組的人數追上公司了":W==="p"?"推坑王把全場都推入坑了":"話題王被投出去，黑紅也是紅"}</p></div>
    <div class="wwg-cards${r.seats.length>8?" c6":""}">${r.seats.map((s,i)=>{ const k=r.roles[s.u]; return `<div class="wwg-ec${win(s.u)?" win":""}${r.alive[s.u]?"":" dd"}">${wwCard(k,r.seats.length>8?52:64,"fr-on")}<b>${r.sh===s.u?`<i class="cp" aria-label="隊長">★</i>`:""}${i+1} ${esc(s.n)}</b><small>${(r.turn||{})[s.u]?"脫粉回踩":WW_FAC[WWR[k][1]]}</small></div>`; }).join("")}${wwEndMe(r,me)}${wpHtml(r,me)}${wwEndWhy(r)}</div>
    <div class="wwg-bt">${r.pr?`<button class="wwg-btn" data-a="wwPrac">再練一次</button>`:`<button class="wwg-btn" data-a="wwQuit">回大廳</button>`}<button class="wwg-rib" data-a="wwSheet" data-v="log">${wwRib("看這場紀錄")}</button></div>`; }
/* 天亮時：有人出局就先跳一個公布畫面，3 秒後自己收起來（每天只跳一次） */
const wwDawnT=(r,me)=>{ const k=r.roles[me]; return wwWolf(r,me)?"你還在派對裡，別讓大家發現你":k==="top"?"你還在派對裡，想辦法讓大家把你投出去":k==="psh"?"你還在派對裡，低調一點，今晚繼續推坑":k==="wf"?"你還在派對裡，幫你的本命活下去":"你還在派對裡，白天一起找出爆料組"; };
function wwDawn(r){ const me=wwMe(); if(wwFxBusy()||r.st!=="on"||r.ph!=="day"||!r.seats.some(s=>s.u===me)||!r.alive[me]) return; const k0="hc_ww_dawn", key=r.id+":"+r.day; let o={}; try{ o=JSON.parse(localStorage.getItem(k0)||"{}")||{}; }catch(e){} if(o[key]) return;
  const gone=(r.out||[]).filter(x=>x.d===r.day&&x.why==="night"); o[key]=1; try{ localStorage.setItem(k0,JSON.stringify(o)); }catch(e){} if(!gone.length||document.getElementById("wwDw")) return;
  const el=document.createElement("div"); el.id="wwDw"; el.className="wwg-dawn"; el.innerHTML=`<div><small>DAY ${r.day}</small><h1>天亮了</h1>${gone.map(g=>{ const i=r.seats.findIndex(s=>s.u===g.u); return `<div class="wwg-af"><i>${wwIni(wwNm(r,g.u))}</i></div><h2>${i+1} 號 ${esc(wwNm(r,g.u))}</h2>`; }).join("")}<p>昨晚被爆料，停止活動了<br>${wwDawnT(r,me)}</p><span class="wwg-dots">${r.el?"馬上選隊長":"馬上開始討論"} <i></i><i></i><i></i></span></div>`;
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("on")); const bye=()=>{ el.style.pointerEvents="none"; el.classList.remove("on"); setTimeout(()=>{ el.remove(); wwFxNext(); },600); }; el.onclick=bye; setTimeout(bye,3400); }
/* 版面：照手機高度排，身分卡放不下就收起來、改在倒數旁邊寫「你是 ○○」；提示一定在扇子上面 */
function wwLay(){ const G=document.getElementById("wwG"); if(!G) return; G.scrollTop=0; G.scrollLeft=0; if(G.classList.contains("wwg-talk")) return;   /* 聊天畫面用 CSS 自己排，不用量 */
  /* 12/27 結算：上面那排頭像跟下面的身分牌是同一批人，人多時還會壓到標題 → 結算不放頭像排；標題、牌、按鈕照實際高度往下排 */
  if(G.classList.contains("wwg-end")){ const p=G.querySelector(".wwg-ph"), c=G.querySelector(".wwg-cards"), b=G.querySelector(".wwg-bt"), t=G.querySelector(".wwg-top"); if(!p||!c||!b||!t) return; const H=e=>e.getBoundingClientRect(), put=(e,y)=>{ e.style.top=y+"px"; const d=y-H(e).top; if(Math.abs(d)>.5) e.style.top=(y+d)+"px"; };
    c.style.transform=""; const t0=H(t).bottom, bt=H(b).top, free=bt-t0-H(p).height-H(c).height, g=Math.max(8,Math.min(30,free/4)); put(p,t0+g); const y=H(p).bottom+Math.max(10,g*.7); put(c,y); const over=H(c).bottom+8-bt; if(over>0){ c.style.transformOrigin="50% 0"; c.style.transform=`scale(${Math.max(.6,1-over/H(c).height).toFixed(3)})`; put(c,y); } return; }
  const ph=document.getElementById("wwPh"), fan=document.getElementById("wwFan"), pr=document.getElementById("wwPr"), card=document.getElementById("wwCard"), myr=document.getElementById("wwMyr"), ann=document.getElementById("wwAnn"), S=wwSc();
  const row=G.querySelector(".wwg-row"); if(row&&ph) ph.style.top=(row.getBoundingClientRect().bottom+16)+"px"; if(row&&ph){ const g=row.getBoundingClientRect().bottom+8-ph.getBoundingClientRect().top; if(g>0) ph.style.top=(parseFloat(ph.style.top)+g)+"px"; }
  if(ann&&ph){ const want=ph.getBoundingClientRect().bottom+18; ann.style.top=want+"px"; const d=want-ann.getBoundingClientRect().top; if(Math.abs(d)>1) ann.style.top=(want+d)+"px"; }
  const wt=G.querySelector(".wwg-wt"); if(wt&&ph){ const want=ph.getBoundingClientRect().bottom+12; wt.style.top=want+"px"; const d=want-wt.getBoundingClientRect().top; if(Math.abs(d)>1) wt.style.top=(want+d)+"px"; }
  if(!pr||!ph) return; const pb=ph.getBoundingClientRect().bottom, bt=G.querySelector(".wwg-bt"), btTop=bt?bt.getBoundingClientRect().top:innerHeight-60;
  let prTop; if(fan){ fan.style.bottom=(innerHeight-btTop+16)+"px"; prTop=fan.getBoundingClientRect().top-WWF.IH*S-pr.offsetHeight-12; } else prTop=Math.min(btTop-pr.offsetHeight-20,pb+(card?220:30));
  pr.style.top=prTop+"px"; if(card){ const room=prTop-pb-28, h=Math.min(177,room); card.style.display=room<60?"none":""; if(myr) myr.style.display=room<60?"":"none"; if(room>=60){ const c=card.querySelector(".ww-cd"); card.style.top=(pb+14)+"px"; if(c){ const sc=h/177; c.style.transform=`scale(${sc.toFixed(3)})`; card.style.height=h+"px"; card.style.width=(h/1.5)+"px"; } const d=(pb+14)-card.getBoundingClientRect().top; if(Math.abs(d)>1) card.style.top=(parseFloat(card.style.top)+d)+"px"; if(fan){ const q=(c||card).getBoundingClientRect(), g=q.bottom+10-pr.getBoundingClientRect().top; if(g>0){ const k=(q.height-g)/q.height; if(q.height-g<64){ card.style.display="none"; if(myr) myr.style.display=""; } else if(c){ c.style.transform=`scale(${(h/177*k).toFixed(3)})`; card.style.height=(h*k)+"px"; card.style.width=(h*k/1.5)+"px"; } } }
    if(!fan){ const cb=(c||card).getBoundingClientRect().bottom+16, g=cb-pr.getBoundingClientRect().top; if(g>0) pr.style.top=(parseFloat(pr.style.top)+g)+"px"; } } } }   /* 小螢幕整頁會縮放，量完再往下推，字才不會壓到牌 */
let wwNeed=1, wwChg=0, wwLayH=0; setInterval(()=>{ if(document.getElementById("wwG")&&innerHeight!==wwLayH){ wwLayH=innerHeight; wwLay(); } },400);
addEventListener("resize",()=>wwLay());

/* ---------- 按鈕（新的部分；送出行動還是用 22v 的 wwAct） ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a, id=wwRid(); if(!/^ww(Watch|Quit|DV|PrS|Sheet)$/.test(a)) return;
  if(a==="wwWatch"){ (ui.wwWatch=ui.wwWatch||{})[id]=1; wwRr(); }
  else if(a==="wwQuit"){ navBackTo(wwLobH()); }
  else if(a==="wwDV"){ (ui.wwDV=ui.wwDV||{})[id]=t.dataset.v; (ui.wwSel=ui.wwSel||{})[id]=null; (ui.wwMode=ui.wwMode||{})[id]=null; wwRr(); }
  else if(a==="wwPrS"){ (ui.wwMode=ui.wwMode||{})[id]="s"; const b=document.createElement("button"); b.dataset.a="wwAct"; b.style.display="none"; document.body.appendChild(b); b.click(); b.remove(); }
  else if(a==="wwSheet"){ const r=wwGet(id); if(!r) return; const v=t.dataset.v, me=wwMe(), el=document.createElement("div"); el.className="ww-sh"; el.id="wwSheet";
    el.innerHTML=v==="mail"?`<div class="ww-shc ww-ml"><img src="${wwFxI("sealr")}" alt=""><h3>匿名爆料</h3><p>明天早上會上熱搜，沒人知道是誰寫的<br>真的假的都可以</p><div class="ww-mlp"><textarea id="wwMail" rows="2" maxlength="40" placeholder="我看到某人晚上偷偷出門…"></textarea><small id="wwMlN">0 / 40</small></div><button class="wwg-btn" data-a="wwMailGo">投信</button><p class="n">一天只能投一則</p></div>`
      :v==="wolf"?`<div class="ww-shc wwk-s"><h3>爆料組密談</h3><p>只有隊友看得到</p><div class="wwc-m" id="wwWm"><div class="wwc-i">${wwWolfHtml(r)}</div></div>${wwInp("wolf")}</div>`
      :`<div class="ww-shc"><h3>這場的紀錄</h3>${qiLogHtml(r)}${(r.log||[]).map(l=>`<p class="ww-lg"><em>第 ${l.d} 天</em>${esc(l.t)}</p>`).join("")||`<p class="ww-sm">沒有紀錄</p>`}<div class="ww-shb"><button class="ww-b ghost" data-a="wwShX">關閉</button></div></div>`;
    const o=document.getElementById("wwSheet"); if(o) o.remove(); document.body.appendChild(el); if(v==="wolf") wwStick("wwWm"); }
});

/* ---------- 只換有變的地方（12/26 試玩回報：卡頓、行高亂跳） ----------
   以前有人講一句話，整頁連背景、扇子、輸入框都拆掉重畫。現在拿新舊畫面一格一格比，一樣的不動。
   量版面時寫上去的 style 要留著（_st 記的是原本畫面給的 style）；扇子自己管自己，不進去比。 */
function wwMorph(o,n){ if(o.id==="wwFan"||(o.id==="ghMe"&&o.dataset.s===n.dataset.s)) return;
  if(o.tagName==="BUTTON"&&(o.dataset.a!==n.dataset.a||o.dataset.v!==n.dataset.v)) o._ch=Date.now();
  const st=n.getAttribute("style")||""; if(o._st===undefined) o._st=st?null:""; if(o._st!==st){ if(st) o.setAttribute("style",st); else o.removeAttribute("style"); o._st=st; wwChg++; }
  [...n.attributes].forEach(x=>{ if(x.name!=="style"&&o.getAttribute(x.name)!==x.value) { o.setAttribute(x.name,x.value); wwChg++; } });
  [...o.attributes].forEach(x=>{ if(x.name!=="style"&&!n.hasAttribute(x.name)){ o.removeAttribute(x.name); wwChg++; } });
  if(o.tagName==="svg"||o.tagName==="INPUT") return; const N=[...n.childNodes], K=e=>e.nodeType===1?e.tagName+"#"+e.id+"."+String(e.getAttribute("class")||"").split(" ")[0]:"t"; let c=o.firstChild;
  const g0=wwChg; N.forEach(x=>{ if(c&&K(c)===K(x)){ if(x.nodeType===1) wwMorph(c,x); else if(c.nodeValue!==x.nodeValue){ c.nodeValue=x.nodeValue; if(!o.dataset.wwcd) wwChg++; } c=c.nextSibling; return; }
    let m=null; if(x.nodeType===1) for(let y=c;y;y=y.nextSibling) if(K(y)===K(x)){ m=y; break; }
    if(m&&!N.slice(N.indexOf(x)+1).some(z=>c&&K(z)===K(c))){ while(c!==m){ const d=c; c=c.nextSibling; d.remove(); } wwMorph(m,x); c=m.nextSibling; } else { o.insertBefore(x,c); if(x.nodeType===1) (x.tagName==="BUTTON"?[x]:[...x.querySelectorAll("button")]).forEach(b=>{ b._ch=Date.now(); }); } wwChg++; });
  while(c){ const d=c; c=c.nextSibling; d.remove(); wwChg++; }
  if(o.id==="wwCm") wwChg=g0; }   /* 聊天多一句不影響版面，不用重量 */
/* 防誤點：只擋兩種——手指在畫面換掉之前就按下去的，和在同一個位置連點兩下的第二下。看到新按鈕才按的一律算數（12/27 原本 0.3 秒全擋，會吃掉「去投票」後馬上按的「棄票」） */
{ let D=null, C=null; window.addEventListener("pointerdown",e=>{ D={t:Date.now(),x:e.clientX,y:e.clientY}; },true);
  window.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest(".ww button"), n=Date.now(), c=C; C={t:n,x:e.clientX,y:e.clientY}; if(!b||!b._ch||n-b._ch>=1000) return;
    const early=D&&n-D.t<1000&&D.t<b._ch, dbl=c&&e.detail&&n-c.t<300&&Math.abs(c.x-e.clientX)<24&&Math.abs(c.y-e.clientY)<24; if(early||dbl){ e.stopImmediatePropagation(); e.preventDefault(); } },true); }
function wwPatch(html){ const o=root.querySelector("main.ww.wwg,main.ww.wwq"); if(!o||!/^\s*<main class="page ww ww[gq][ "]/.test(html)) return false; const t=document.createElement("template"); t.innerHTML=html; const n=t.content.firstElementChild; if(!n||n.id!==o.id||t.content.childElementCount!==1) return false;
  wwChg=0; try{ wwMorph(o,n); }catch(e){ return false; } ui._pHtml=html; wwNeed=wwChg; if(o.id==="wwG"&&wwNeed) wwLay(); return true; }
