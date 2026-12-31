/* =========================================================
   12/14 農曆新年活動（2027/1/21～2/10，照台灣寒假；新年地圖照舊 2/1～2/20）
   ・煮年糕湯（떡국）：一天煮一碗送給喜歡的藝人；藝人挑「今年最好吃的一碗」，
     上傳小卡照片＋親筆簽名 → 管理員審核 → 被挑中的粉絲拿到特別小卡（之前看到「等待中」）
   ・12/30 她：擲柶、偶像股市、新年解謎拿掉；首頁改成過年的客廳，年糕湯（lazy/tteok.js）從客廳點進去（12/31 她：大老二不屬於新年活動，拿掉；只在 HOTEL）
   ・活動開始前：管理員、HUSSEY 可以先預覽（預覽時的資料標 pv，正式開始後不算）
   資料：自己的 K.lny（跟帳號走）；共用 daisuki_lny_tk（年糕湯）、daisuki_lny_pk（藝人挑的碗）、daisuki_lny_hb（紅包的全站大獎被誰抽走）
   ・12/31 她的新客廳圖：三個東西可以點 → 鍋子（年糕湯）、石子（lazy/gng.js 抓石子）、紅包（lazy/lyb.js 每天三選一）
   ========================================================= */
const LNY_A=new Date(2027,0,21).getTime(), LNY_B=new Date(2027,1,11).getTime()-1, LNY_TK="daisuki_lny_tk", LNY_PK="daisuki_lny_pk", LNY_HB="daisuki_lny_hb", LNY_HBN="daisuki_lny_hbn", LNY_GG="daisuki_lny_gg";
const lnyPre=()=>{ try{ return Date.now()<LNY_A&&(isAdminAcct()||(typeof isHussey==="function"&&isHussey())); }catch(e){ return false; } };
const lnyOn=()=>{ const n=Date.now(); return n>=LNY_A&&n<=LNY_B||lnyPre(); };
const lnyEnded=()=>Date.now()>LNY_B;
const lnyPv=()=>Date.now()<LNY_A;
const lnyDay=()=>{ const n=Math.min(Math.max(Date.now(),LNY_A),LNY_B), d=new Date(n); return Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()-LNY_A)/864e5); };   /* 第幾天（0 開始） */
const lnyDayKey=()=>{ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
const lnyData=()=>{ const o=S.get(K.lny,{})||{}; if(o.pv&&!lnyPv()) return {}; return o; };   /* 預覽時玩的，正式開始就清掉 */
const lnyPut=o=>{ if(lnyPv()) o.pv=1; else delete o.pv; S.set(K.lny,o); };
const lnyLive=L=>(L||[]).filter(x=>x&&(lnyPv()||!x.pv));
function lnyPts(n,why){ if(!(n>0)) return; S.set(K.points,points()+n); try{ const lg=S.get(K.earnLog,[])||[]; lg.push({k:"lny",n,why,ts:Date.now()}); S.set(K.earnLog,lg.slice(-600)); }catch(e){} }
const lnyMems=()=>{ const f=followed(); return f.flatMap(g=>grpMembers(g).filter(m=>MEMBERS[m]&&!MEMBERS[m].official)); };
const lnyAllMems=()=>Object.keys(MEMBERS).filter(m=>!MEMBERS[m].official&&groupOf(MEMBERS[m].group));
const lnyAv=m=>`<i class="ln-av" style="background:${grad((MEMBERS[m]||{}).g||0)}">${mAvIn(m)}</i>`;

/* ---------- 首頁：過年的客廳（12/31 她生的圖，天花板往上接了 110px、地毯往下接 40px） ----------
   圖 1051×2060，座標從第 414 列算起（上面 414 列是接出來的天花板，手機越長露出越多）；左右一定看得到 108～1020（福袋到鍋子的把手），不能再裁掉東西；LNR＝點得到的地方在圖上的位置。點了鏡頭推近，再開那個遊戲；關掉再拉遠 */
const LNR={W:1051,H:1646,up:414,L:108,R:1020,tk:[901,858,2.5],gg:[506,1224,2.5],hb:[815,1262,2.3]}, LNR_L={tk:["tteok",()=>tkOpen()],gg:["gng",()=>gngOpen()],hb:["lyb",()=>lybOpen()]};
/* 大小直接量畫面上的框：iPhone 整頁縮放時 innerWidth 的算法不一定一樣，用算的牌子可能跑出畫面 */
const lnrGeo=()=>{ const m=document.querySelector("main.lnr"), z=ZM(), W=m&&m.clientWidth||innerWidth/z, H=m&&m.clientHeight||innerHeight/z, A=LNR.H+LNR.up, s=Math.max(W/LNR.W,H/A,Math.min(W/(LNR.R-LNR.L),H/1250)); return {W,H,s,x:Math.max(W-LNR.W*s,Math.min(0,W/2-(LNR.L+LNR.R)/2*s)),y:H-LNR.H*s}; };
const lnrBg=g=>`${(LNR.W*g.s).toFixed(1)}px ${((LNR.H+LNR.up)*g.s).toFixed(1)}px|${g.x.toFixed(1)}px ${(g.y-LNR.up*g.s).toFixed(1)}px`.split("|");
function viewLny(id){ if(!lnyOn()&&!lnyEnded()) return coreHead("新年活動")+`<main class="page"><p class="me-none">新年活動 1/21 開始</p></main>`;
  if(id==="tk") return coreHead("年糕湯")+lnyTkHtml();
  const g=lnrGeo(), o=lnyData(), tk=(o.tk||{})[lnyDayKey()], my=lnyLive(S.get(LNY_TK,[])).filter(x=>x.fan===myEmail()).length, pin=(k,n,t,dy)=>`<button class="lnr-p" data-a="lnyRoom" data-v="${k}" data-dy="${dy}" style="left:${(g.x+LNR[k][0]*g.s).toFixed(1)}px;top:${(g.y+(LNR[k][1]+dy)*g.s).toFixed(1)}px"><b>${n}</b><small>${t}</small></button>`;
  setTimeout(()=>{ lnrFit(); lnrFx(); },0); setTimeout(lnrFit,400);
  return `<main class="page lnr"><div class="lnr-in" style="background-size:${lnrBg(g)[0]};background-position:${lnrBg(g)[1]}"><canvas id="lnrFx"></canvas>${lnyEnded()?"":pin("tk","煮年糕湯",tk?"今天送出了":"送給喜歡的藝人",-150)+pin("gg","抓石子",(o.gg||{}).best?`最高 ${o.gg.best} 歲`:"공기놀이",-140)+pin("hb","今天的紅包",(o.hb||{})[lnyDayKey()]&&!lnyPv()?"開過了":"三個選一個",-172)}</div>
    <button class="lnr-bk" data-a="back" aria-label="返回">${I.back}</button><div class="lnr-t"><h1>새해 복 많이 받으세요</h1><p>${lnyPv()?"預覽中・1/21 正式開始":lnyEnded()?"活動已結束":"新年快樂・到 2/10"}</p></div>
    ${my||isAdminAcct()?`<button class="lnr-my" data-a="coreGo" data-v="lny&id=tk">${isAdminAcct()?"年糕湯紀錄・審核":`我煮過的 ${my} 碗`}</button>`:""}</main>`; }
/* 牌子放到圖上的位置，左右一定留在畫面裡 */
function lnrFit(){ const g=lnrGeo(), q=document.querySelector(".lnr-in"); if(q){ const b=lnrBg(g); q.style.backgroundSize=b[0]; q.style.backgroundPosition=b[1]; } document.querySelectorAll(".lnr-p").forEach(b=>{ const k=LNR[b.dataset.v], h=b.offsetWidth/2+10; if(!k) return; b.style.left=Math.max(h,Math.min(g.W-h,g.x+k[0]*g.s)).toFixed(1)+"px"; b.style.top=(g.y+(k[1]+(+b.dataset.dy))*g.s).toFixed(1)+"px"; }); }
window.addEventListener("resize",()=>setTimeout(lnrFit,60));
/* 窗外下雪、鍋子冒煙 */
const LNX={on:0,sn:[],st:[],t:0};
function lnrFx(){ if(LNX.on||!document.getElementById("lnrFx")) return; LNX.on=1; if(!LNX.sn.length) for(let i=0;i<70;i++) LNX.sn.push({x:386+Math.random()*462,y:518+Math.random()*290,v:16+Math.random()*34,r:1+Math.random()*2.4,p:Math.random()*6}); requestAnimationFrame(lnrTick); }
function lnrTick(ts){ const c=document.getElementById("lnrFx"); if(!c){ LNX.on=0; return; } const dt=Math.min(.05,(ts-(LNX.t||ts))/1000); LNX.t=ts; requestAnimationFrame(lnrTick); if(document.getElementById("tk")||document.getElementById("gng")||document.getElementById("lyb")||AN.rm()) return; const g=lnrGeo(), D=Math.min(2,devicePixelRatio||1), w=Math.round(g.W*D), h=Math.round(g.H*D); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } const x=c.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,w,h); x.setTransform(g.s*D,0,0,g.s*D,g.x*D,g.y*D);
  x.fillStyle="#fff"; LNX.sn.forEach(p=>{ p.y+=p.v*dt; p.x+=Math.sin(ts/900+p.p)*9*dt; if(p.y>808){ p.y=518; p.x=386+Math.random()*462; } if(p.x<484&&p.y>600||p.x<388||p.x>846) return; x.globalAlpha=(.25+p.r*.22)*Math.min(1,(808-p.y)/70); x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); });
  if(LNX.st.length<16&&Math.random()<dt*7) LNX.st.push({x:901+(Math.random()-.5)*110,y:826,t:0,r:16+Math.random()*18,p:Math.random()*6}); LNX.st=LNX.st.filter(p=>{ p.t+=dt/3.4; if(p.t>1) return false; p.y-=52*dt; const r=p.r*(1+p.t*2.2), X=p.x+Math.sin(p.t*4+p.p)*16, q=x.createRadialGradient(X,p.y,0,X,p.y,r); q.addColorStop(0,"rgba(255,248,238,.5)"); q.addColorStop(1,"rgba(255,248,238,0)"); x.globalAlpha=Math.sin(p.t*Math.PI)*.42; x.fillStyle=q; x.fillRect(X-r,p.y-r,r*2,r*2); return true; }); x.globalAlpha=1; }
/* 鏡頭：推近到鍋子、石子或紅包 */
function lnrCam(k){ const e=document.querySelector(".lnr-in"); if(!e) return; const m=document.querySelector("main.lnr"); m.classList.toggle("go",!!k); if(!k||AN.rm()){ e.style.webkitTransform=e.style.transform="none"; return; } const g=lnrGeo(), p=LNR[k], z=p[2], cl=(v,a,b)=>Math.max(a,Math.min(b,v)), x=cl(g.W/2-(g.x+p[0]*g.s)*z,g.W-g.W*z,0), y=cl(g.H*.45-(g.y+p[1]*g.s)*z,g.H-g.H*z,0); e.style.webkitTransform=e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${z})`; }
window.lnrBack=()=>{ const e=document.querySelector(".lnr-in"); if(!e) return; render(); const k=LNX.k; if(!k||AN.rm()){ lnrCam(""); return; } const n=document.querySelector(".lnr-in"); n.style.webkitTransition=n.style.transition="none"; lnrCam(k); n.getBoundingClientRect(); n.style.webkitTransition=n.style.transition=""; requestAnimationFrame(()=>lnrCam("")); };
function lnrGo(k){ if(LNX.b) return; if(!LNR_L[k]||lnyEnded()) return; LNX.b=1; LNX.k=k; lnrCam(k); const w=new Promise(r=>setTimeout(r,AN.rm()?0:620)); Promise.all([lazy(LNR_L[k][0]),w]).then(()=>{ LNX.b=0; if(!document.querySelector("main.lnr")) return; LNR_L[k][1](); }).catch(()=>{ LNX.b=0; lnrCam(""); }); }

/* ============ 煮年糕湯 ============ */
const LNY_BR=[["bone","牛骨湯"],["anch","鯷魚昆布湯"]];
const LNY_TOP=[["rc","年糕片"],["egg","蛋絲"],["nori","海苔"],["beef","牛肉"],["onion","蔥花"],["mandu","水餃"]];
function lnyTkHtml(){ const my=lnyLive(S.get(LNY_TK,[])).filter(x=>x.fan===myEmail()).sort((a,b)=>b.ts-a.ts), PK=S.get(LNY_PK,{})||{};
  const stOf=x=>{ const p=PK[x.mid]; if(!p||p.bowl!==x.id) return ""; return p.st==="ok"?`<em class="ln-ok">被 ${esc(artName(x.mid,"feed"))} 選為今年最好吃的一碗・特別小卡已送到 ME 的獎品</em>`:`<em class="ln-wt">被 ${esc(artName(x.mid,"feed"))} 選為今年最好吃的一碗・特別小卡等待中</em>`; };
  return `<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・1/21 正式開始，現在煮的不算數</p>`:""}<p class="ln-tip">藝人會挑出「今年最好吃的一碗」，被挑中的人拿到她親筆簽名的特別小卡。</p>
    <div class="ln-sh">我煮過的</div>${my.length?`${my.map(x=>`<div class="ln-bw">${lnyAv(x.mid)}<span><b>給 ${esc(artName(x.mid,"feed"))}・${x.score} 分</b><small>${esc(lnyBrN(x.br))}・${x.tops.map(lnyTopN).join("、")}${x.msg?`・「${esc(x.msg)}」`:""}</small>${stOf(x)}</span></div>`).join("")}`:`<p class="me-none">還沒有送出年糕湯</p>`}
    ${isAdminAcct()?lnyAdmHtml():""}</main>`; }
const lnyBrN=k=>(LNY_BR.find(x=>x[0]===k)||["",""])[1];
const lnyTopN=k=>(LNY_TOP.find(x=>x[0]===k)||["",""])[1];
/* 送出（lazy/tteok.js 煮好叫這個）；成功回 true */
async function lnySend(g){ if(!g||!g.mid||!MEMBERS[g.mid]||lnyEnded()) return false; if((lnyData().tk||{})[lnyDayKey()]&&!lnyPv()){ toast("今天已經送過一碗了"); return false; } const msg=g.msg||"", me=myEmail(), gid=MEMBERS[g.mid].group;
  const b={id:"tk"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),fan:me,fanName:(typeof fsMyName==="function"&&fsMyName(gid))||ME.name||"",mid:g.mid,br:g.br,tops:g.tops,score:g.score,msg,ts:Date.now(),...(lnyPv()?{pv:1}:{})};
  try{ await mkEdit(LNY_TK,v=>({v:[...((v||[]).filter(y=>y&&y.id)),b].slice(-4000)})); }catch(e){ toast("沒有送出去，再試一次"); return false; }
  const o=lnyData(); (o.tk=o.tk||{})[lnyDayKey()]=b.id; lnyPut(o); if(!lnyPv()) lnyPts(20,"新年年糕湯");   /* 預覽時煮的不給積分 */
  try{ if(!lnyPv()) Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===g.mid).forEach(e=>feedPush({kind:"core",self:true,text:`有粉絲煮了年糕湯給你，到「我的 SHOP → 新年年糕湯」看看`},"u:"+e)); }catch(e){}
  toast(lnyPv()?`送給 ${artName(g.mid,"feed")} 了（預覽，不算數）`:`送給 ${artName(g.mid,"feed")} 了・+20 積分`); return true; }

/* 藝人：收到的年糕湯，挑一碗 → 上傳小卡照片並簽名 */
const lnyArtMine=()=>{ const s=session()||{}; return s.member?lnyLive(S.get(LNY_TK,[])).filter(x=>x.mid===s.member):[]; };
const lnyArtTodo=()=>{ const s=session()||{}; if(!s.member||!lnyOn()&&!(lnyEnded()&&Date.now()<LNY_B+7*864e5)) return 0; const p=(S.get(LNY_PK,{})||{})[s.member]; return lnyArtMine().length&&(!p||p.st==="no")?1:0; };
function lnyArtSheet(){ const s=session()||{}, mid=s.member, L=lnyArtMine().sort((a,b)=>b.score-a.score||a.ts-b.ts), p=(S.get(LNY_PK,{})||{})[mid];
  const lock=p&&p.st!=="no";
  setLayer(`<div class="tiei ash"><header class="tiei-top"><button class="icon-btn" data-a="artShop" aria-label="返回">${I.back}</button><b>新年年糕湯</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ash-tip">粉絲煮給你的年糕湯。挑「今年最好吃的一碗」，拍一張你親手簽名的小卡上傳，再在上面簽名；管理員審核過，那位粉絲就會收到這張特別小卡。</p>
    ${p?`<div class="ln-st ${p.st}">${p.st==="rev"?"已送出・等管理員審核":p.st==="ok"?"審核通過・已送給粉絲":"管理員退回了"+(p.note?`：${esc(p.note)}`:"")+"・可以重挑重傳"}</div>`:""}
    ${L.length?L.map(x=>`<div class="ln-bw"><span><b>${esc(x.fanName||"粉絲")}・${x.score} 分</b><small>${esc(lnyBrN(x.br))}・${x.tops.map(lnyTopN).join("、")}${x.msg?`・「${esc(x.msg)}」`:""}</small></span>${p&&p.bowl===x.id?`<em class="ln-ok">你選的</em>`:lock?"":`<button class="t-pill" data-a="lnyPick" data-v="${x.id}">選這碗</button>`}</div>`).join(""):`<p class="me-none">還沒有粉絲煮給你</p>`}</div></div>`,"sh"); }
function lnyPad(bowl){ const x=lnyArtMine().find(y=>y.id===bowl); if(!x) return; ui.lnyImg=null;
  setLayer(`<div class="fs-pad-w" role="dialog" aria-label="特別小卡"><div class="fs-pad"><b>給 ${esc(x.fanName||"粉絲")} 的特別小卡</b><small class="ln-pt">1. 上傳一張你的小卡照片　2. 在上面簽名</small>
    <div class="fs-pad-c ln-padc"><label class="ln-up" id="lnyUpL">選小卡照片<input type="file" accept="image/*" id="lnyUp" hidden></label><canvas id="lnyCv" width="610" height="920"></canvas></div>
    <div class="t-mb mrow"><button class="t-mbtn" data-a="lnyClr">重簽</button><button class="t-mbtn" data-a="lnyArt">取消</button><button class="t-mbtn main" data-a="lnyPkOk" data-v="${bowl}">送審</button></div></div></div>`,"pad");
  const cv=document.getElementById("lnyCv"), c=cv.getContext("2d"); c.lineCap="round"; c.lineJoin="round"; let last=null; cv._n=0;
  const P=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]; };
  cv.addEventListener("pointerdown",e=>{ if(!ui.lnyImg){ toast("先選小卡照片"); return; } e.preventDefault(); last=P(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener("pointermove",e=>{ if(!last) return; const p=P(e); c.strokeStyle="#16121a"; c.lineWidth=Math.max(5,Math.min(11,11-Math.hypot(p[0]-last[0],p[1]-last[1])/8)); c.beginPath(); c.moveTo(last[0],last[1]); c.lineTo(p[0],p[1]); c.stroke(); last=p; cv._n++; });
  ["pointerup","pointercancel"].forEach(k=>cv.addEventListener(k,()=>{ last=null; })); }
function lnyDrawImg(){ const cv=document.getElementById("lnyCv"); if(!cv||!ui.lnyImg) return; const c=cv.getContext("2d"), im=ui.lnyImg, s=Math.max(cv.width/im.width,cv.height/im.height), w=im.width*s, h=im.height*s; c.clearRect(0,0,cv.width,cv.height); c.drawImage(im,(cv.width-w)/2,(cv.height-h)/2,w,h); cv._n=0; const l=document.getElementById("lnyUpL"); if(l) l.classList.add("has"); }
document.addEventListener("change",e=>{ const t=e.target; if(!t||t.id!=="lnyUp") return; const f=t.files&&t.files[0]; if(!f) return; const u=URL.createObjectURL(f), im=new Image(); im.onload=()=>{ ui.lnyImg=im; lnyDrawImg(); setTimeout(()=>URL.revokeObjectURL(u),2000); }; im.src=u; });
async function lnyPkOk(bowl){ const cv=document.getElementById("lnyCv"); if(!cv) return; if(!ui.lnyImg){ toast("先選小卡照片"); return; } if(!cv._n){ toast("要在小卡上簽名"); return; }
  const x=lnyArtMine().find(y=>y.id===bowl); if(!x) return; const img=cv.toDataURL("image/jpeg",.84);
  try{ await mkEdit(LNY_PK,v=>{ const o={...(v||{})}; o[x.mid]={bowl:x.id,fan:x.fan,fanName:x.fanName,img,st:"rev",ts:Date.now(),...(x.pv?{pv:1}:{})}; return {v:o}; }); }catch(e){ toast("沒有送出去，再試一次"); return; }
  toast("已送出，等管理員審核"); lnyArtSheet(); }
/* 管理員審核 */
function lnyAdmHtml(){ const PK=S.get(LNY_PK,{})||{}, L=Object.keys(PK).filter(m=>MEMBERS[m]&&PK[m]&&(lnyPv()||!PK[m].pv));
  return `<div class="ln-sh">管理員審核：藝人挑的年糕湯小卡</div>${L.length?L.map(m=>{ const p=PK[m]; return `<div class="ln-adm"><img src="${p.img}" alt=""><span><b>${esc(artName(m,"feed"))} → ${esc(p.fanName||p.fan)}</b><small>${p.st==="rev"?"待審核":p.st==="ok"?"已通過":"已退回"}</small>${p.st==="rev"?`<span class="ln-admb"><button class="t-pill" data-a="lnyAdmOk" data-v="${m}">通過</button><button class="t-pill off" data-a="lnyAdmNo" data-v="${m}">退回</button></span>`:""}</span></div>`; }).join(""):`<p class="me-none">還沒有藝人送審</p>`}`; }
async function lnyAdm(m,ok){ const note=ok?"":((await askText("退回原因","",{ph:"藝人會看到，可以不寫",max:40}))||"").slice(0,40);
  try{ await mkEdit(LNY_PK,v=>{ const o={...(v||{})}; if(!o[m]) return false; o[m]={...o[m],st:ok?"ok":"no",note,rts:Date.now()}; return {v:o}; }); }catch(e){ toast("沒有存到"); return; }
  const p=(S.get(LNY_PK,{})||{})[m]||{};
  try{ if(ok) feedPush({kind:"core",self:true,text:`${artName(m,"feed")} 把你煮的年糕湯選為今年最好吃的一碗！特別小卡在 ME 的獎品`},"u:"+p.fan); Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===m).forEach(e=>feedPush({kind:"core",self:true,text:ok?"年糕湯特別小卡審核通過，已送給粉絲":"年糕湯特別小卡被退回了，到「我的 SHOP → 新年年糕湯」重傳"},"u:"+e)); }catch(e){}
  render(); toast(ok?"已通過":"已退回"); }
/* 粉絲：通過的小卡收進獎品（每台手機每張只收一次） */
function lnyTkTick(){ try{ const me=myEmail(); if(!me) return; const PK=S.get(LNY_PK,{})||{}, L=rwAll(); let n=0;
  Object.keys(PK).forEach(m=>{ const p=PK[m]; if(!p||p.fan!==me||p.st!=="ok"||!MEMBERS[m]||L.some(x=>x.type==="lnyc"&&x.bowl===p.bowl)) return; L.push({id:"rw"+Date.now().toString(36)+n,type:"lnyc",mid:m,bowl:p.bowl,img:p.img,why:"新年年糕湯",ts:Date.now()}); n++; });
  if(n){ rwSave(L); toast("收到年糕湯特別小卡，在 ME 的獎品"); } }catch(e){} }
setInterval(lnyTkTick,60e3); setTimeout(lnyTkTick,12e3);

/* ---------- 按鈕 ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^lny[A-Z]/.test(a)) return; e.stopPropagation(); const v=t.dataset.v, y=window.scrollY, re=()=>{ render(); window.scrollTo(0,y); };
  if(a==="lnyRoom") lnrGo(v);
  else if(a==="lnyArt") lnyArtSheet();
  else if(a==="lnyPick") lnyPad(v);
  else if(a==="lnyClr") lnyDrawImg();
  else if(a==="lnyPkOk") lnyPkOk(v);
  else if(a==="lnyAdmOk") lnyAdm(v,true);
  else if(a==="lnyAdmNo") lnyAdm(v,false);
  else if(a==="lnyCard"){ const x=rwAll().find(z=>z.id===v); if(!x) return; setLayer(`<div class="t-modal-w ln-cv" data-a="tCloseLayer"><div class="ln-cvc"><img src="${x.img}" alt="特別小卡"><b>${esc(artName(x.mid,"feed"))}・2027 新年特別小卡</b><small>今年最好吃的一碗年糕湯</small></div></div>`,"modal"); } },true);
/* 12/14 開簽售：改開場時間時，下面的「報名截止」日期跟著變 */
document.addEventListener("change",e=>{ if(!e.target||e.target.id!=="fsStartAt") return; const el=document.getElementById("fsCloseTxt"), t=new Date(e.target.value).getTime(); if(el) el.innerHTML=t?`報名截止並抽籤：<b>${fsWhen(t-5*864e5)}</b>（開始前 5 天）${t-5*864e5<=Date.now()?`・<em style="color:#d23c3c;font-style:normal">已經來不及，要選 5 天以後</em>`:""}`:""; });
