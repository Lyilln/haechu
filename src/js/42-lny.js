/* =========================================================
   12/14 農曆新年活動（2027/1/21～2/10，照台灣寒假；新年地圖照舊 2/1～2/20）
   ・煮年糕湯（떡국）：一天煮一碗送給喜歡的藝人；藝人挑「今年最好吃的一碗」，
     上傳小卡照片＋親筆簽名 → 管理員審核 → 被挑中的粉絲拿到特別小卡（之前看到「等待中」）
   ・擲柶（윷놀이）：一天 3 次，擲到윷、모再擲一次；繞一圈有獎
   ・偶像股市：每人 3,000 壓歲錢（不是積分）買藝人股票，股價看新年期間 TIE、SNS 發文、打歌一位、粉絲留言；
     2/10 結束後結算，賺的部分換成真積分
   ・新年解謎：每天一題，用 App 裡的資料自動出題（SKpedia、社群頁、SNS），第一個解出的有大獎，解出的人有小獎
   ・活動開始前：管理員、HUSSEY 可以先預覽（預覽時的資料標 pv，正式開始後不算）
   資料：自己的 K.lny（跟帳號走）；共用 daisuki_lny_tk（年糕湯）、daisuki_lny_pk（藝人挑的碗）、daisuki_lny_hunt（解謎名次）
   ========================================================= */
const LNY_A=new Date(2027,0,21).getTime(), LNY_B=new Date(2027,1,11).getTime()-1, LNY_TK="daisuki_lny_tk", LNY_PK="daisuki_lny_pk", LNY_HT="daisuki_lny_hunt", LNY_CASH=3000;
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

/* ---------- 首頁 ---------- */
function viewLny(id){ if(!lnyOn()&&!lnyEnded()) return coreHead("新年活動")+`<main class="page"><p class="me-none">新年活動 1/21 開始</p></main>`;
  if(id==="tk") return coreHead("煮年糕湯")+lnyTkHtml();
  if(id==="yut") return coreHead("擲柶")+lnyYutHtml();
  if(id==="stock") return coreHead("偶像股市")+lnyStHtml();
  if(id==="hunt") return coreHead("新年解謎")+lnyHtHtml();
  const o=lnyData(), st=lnyStVal(o), ht=(o.h||{})[lnyDay()], yl=lnyYutLeft(o), tk=(o.tk||{})[lnyDayKey()];
  const card=(k,t,s,tag)=>`<button class="ln-card ln-${k}" data-a="coreGo" data-v="lny&id=${k}"><span class="ln-ci"></span><span class="ln-ct"><b>${t}</b><small>${s}</small></span>${tag?`<em>${tag}</em>`:""}</button>`;
  return coreHead("新年活動")+`<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・1/21 正式開始，現在玩的不算數</p>`:""}
    <div class="ln-hero"><small>SEOLLAL · 2027</small><h1>새해 복 많이 받으세요</h1><p>新年快樂・1/21～2/10${lnyEnded()?"・活動已結束":""}</p></div>
    <div class="ln-cards">${card("tk","煮年糕湯","一天一碗，送給喜歡的藝人",tk?"今天煮好了":"今天還沒煮")}
    ${card("yut","擲柶","一天 3 次，繞一圈有獎",yl?`還可以擲 ${yl} 次`:"今天擲完了")}
    ${card("stock","偶像股市",`壓歲錢 ${fmt(Math.round(st.val))}・${st.val>=LNY_CASH?"賺":"賠"} ${fmt(Math.abs(Math.round(st.val-LNY_CASH)))}`,lnyEnded()?(o.stDone?"已結算":"可以結算"):"")}
    ${card("hunt","新年解謎","每天一題，線索藏在 App 裡",ht?"今天解出來了":"今天還沒解")}</div></main>`; }

/* ============ 煮年糕湯 ============ */
const LNY_BR=[["bone","牛骨湯"],["anch","鯷魚昆布湯"]];
const LNY_TOP=[["rc","年糕片"],["egg","蛋絲"],["nori","海苔"],["beef","牛肉"],["onion","蔥花"],["mandu","水餃"]];
function lnyTkHtml(){ const o=lnyData(), today=(o.tk||{})[lnyDayKey()], my=lnyLive(S.get(LNY_TK,[])).filter(x=>x.fan===myEmail()).sort((a,b)=>b.ts-a.ts), PK=S.get(LNY_PK,{})||{};
  const stOf=x=>{ const p=PK[x.mid]; if(!p||p.bowl!==x.id) return ""; return p.st==="ok"?`<em class="ln-ok">被 ${esc(artName(x.mid,"feed"))} 選為今年最好吃的一碗・特別小卡已送到 ME 的獎品</em>`:`<em class="ln-wt">被 ${esc(artName(x.mid,"feed"))} 選為今年最好吃的一碗・特別小卡等待中</em>`; };
  const g=ui.lnyTk;
  const play=lnyEnded()?`<p class="me-none">活動已結束</p>`:today?`<div class="ln-done"><b>今天的年糕湯煮好了</b><small>明天可以再煮一碗</small></div>`:!g?`<button class="ln-big" data-a="lnyTkGo">開始煮</button>`:lnyTkStep(g);
  return `<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・1/21 正式開始，現在煮的不算數</p>`:""}<div class="ln-sec"><p class="ln-tip">韓國過年要喝年糕湯（떡국），喝一碗就長一歲。一天煮一碗送給喜歡的藝人，藝人會挑「今年最好吃的一碗」，被挑中的人拿到藝人親筆簽名的特別小卡。</p>${play}</div>
    ${my.length?`<div class="ln-sh">我煮過的</div>${my.map(x=>`<div class="ln-bw">${lnyAv(x.mid)}<span><b>給 ${esc(artName(x.mid,"feed"))}・${x.score} 分</b><small>${esc(lnyBrN(x.br))}・${x.tops.map(lnyTopN).join("、")}${x.msg?`・「${esc(x.msg)}」`:""}</small>${stOf(x)}</span></div>`).join("")}`:""}
    ${isAdminAcct()?lnyAdmHtml():""}</main>`; }
const lnyBrN=k=>(LNY_BR.find(x=>x[0]===k)||["",""])[1];
const lnyTopN=k=>(LNY_TOP.find(x=>x[0]===k)||["",""])[1];
function lnyTkStep(g){
  if(g.s===0) return `<div class="ln-step"><b>1／4　選湯底</b><div class="ln-opts">${LNY_BR.map(([k,n])=>`<button class="${g.br===k?"on":""}" data-a="lnyBr" data-v="${k}">${n}</button>`).join("")}</div><button class="ln-big" data-a="lnyNext" ${g.br?"":"disabled"}>下一步</button></div>`;
  if(g.s===1) return `<div class="ln-step"><b>2／4　放料（最多 4 樣，年糕片一定要放）</b><div class="ln-opts">${LNY_TOP.map(([k,n])=>`<button class="${g.tops.includes(k)?"on":""}" data-a="lnyTop" data-v="${k}">${n}</button>`).join("")}</div><button class="ln-big" data-a="lnyNext" ${g.tops.includes("rc")?"":"disabled"}>下鍋</button></div>`;
  if(g.s===2) return `<div class="ln-step"><b>3／4　看火候，指針到綠色時按「起鍋」</b><div class="ln-heat"><i class="ln-zone"></i><i class="ln-ptr" id="lnyPtr"></i></div><button class="ln-big" data-a="lnyHeat">起鍋</button></div>`;
  const M=lnyMems(), pick=g.mid;
  return `<div class="ln-step"><b>4／4　送給誰？・${g.score} 分</b><div class="ln-bowl">${g.tops.map(k=>`<i class="t-${k}"></i>`).join("")}</div>
    ${M.length?`<div class="ln-mems">${M.map(m=>`<button class="${pick===m?"on":""}" data-a="lnyMid" data-v="${m}">${lnyAv(m)}<small>${esc(artName(m,"feed"))}</small></button>`).join("")}</div>`:`<p class="me-none">先追蹤藝人才能送</p>`}
    <input id="lnyMsg" class="ln-in" maxlength="30" placeholder="想跟藝人說的一句話（選填）" value="${esc(g.msg||"")}"><button class="ln-big" data-a="lnySend" ${pick?"":"disabled"}>送出</button></div>`; }
function lnyHeatRun(){ const el=document.getElementById("lnyPtr"); if(!el||!ui.lnyTk||ui.lnyTk.s!==2) return; const t=(Date.now()%1800)/1800, x=t<.5?t*2:2-t*2; ui.lnyTk.h=x; el.style.left=(x*100)+"%"; requestAnimationFrame(lnyHeatRun); }
async function lnySend(){ const g=ui.lnyTk; if(!g||!g.mid) return; const msg=((document.getElementById("lnyMsg")||{}).value||"").trim().slice(0,30), me=myEmail(), gid=MEMBERS[g.mid].group;
  const b={id:"tk"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),fan:me,fanName:(typeof fsMyName==="function"&&fsMyName(gid))||ME.name||"",mid:g.mid,br:g.br,tops:g.tops,score:g.score,msg,ts:Date.now(),...(lnyPv()?{pv:1}:{})};
  try{ await mkEdit(LNY_TK,v=>({v:[...((v||[]).filter(y=>y&&y.id)),b].slice(-4000)})); }catch(e){ toast("沒有送出去，再試一次"); return; }
  const o=lnyData(); (o.tk=o.tk||{})[lnyDayKey()]=b.id; lnyPut(o); lnyPts(20,"新年年糕湯"); ui.lnyTk=null;
  try{ if(!lnyPv()) Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===g.mid).forEach(e=>feedPush({kind:"core",self:true,text:`有粉絲煮了年糕湯給你，到「我的 SHOP → 新年年糕湯」看看`},"u:"+e)); }catch(e){}
  render(); toast(`送給 ${artName(g.mid,"feed")} 了・+20 積分`); try{ confetti(innerWidth/2,innerHeight*.4); }catch(e){} }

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

/* ============ 擲柶 ============ */
/* 四根柶（一根背面有記號）：翻面數 1 도、2 개、3 걸、4 윷、0 모；只有記號那根翻面＝빽도（退一格）。윷、모再擲一次 */
const LNY_YN=[["빽도","退 1 格",-1],["도","1 格",1],["개","2 格",2],["걸","3 格",3],["윷","4 格・再擲一次",4],["모","5 格・再擲一次",5]];
const LNY_CELL=20;
const LNY_SP={5:["pt",30],10:["pt",50],15:["pt",30],3:["pt",10],8:["pt",10],13:["pt",10],18:["pt",10]};   /* 停在這些格子有紅包 */
const lnyYutLeft=o=>{ o=o||lnyData(); if(!lnyOn()) return 0; const y=o.yut||{}; return y.day===lnyDayKey()?Math.max(0,(y.left==null?3:y.left)):3; };
function lnyThrow(){ const S4=[0,1,2,3].map(()=>Math.random()<.6), fl=S4.filter(Boolean).length; let r=fl===0?5:fl; if(fl===1&&S4[0]) r=0; return {sticks:S4,r}; }
function lnyYutHtml(){ const o=lnyData(), y=o.yut||{}, pos=y.pos||0, left=lnyYutLeft(o), last=ui.lnyYt;
  const xy=i=>{ i=((i%LNY_CELL)+LNY_CELL)%LNY_CELL; return i<=5?[5-i,5]:i<=10?[0,10-i]:i<=15?[i-10,0]:[5,i-15]; };   /* 右下角起點，逆時針繞 6×6 外圈 */
  const cells=Array.from({length:LNY_CELL},(_,i)=>{ const [c,r]=xy(i), sp=LNY_SP[i]; return `<i class="ln-yc ${i===0?"st":""} ${i%5===0?"cn":""} ${sp?"sp":""}" style="grid-column:${c+1};grid-row:${r+1}">${i===0?"出發":sp?`<small>+${sp[1]}</small>`:""}</i>`; }).join("");
  const [tc,tr]=xy(pos);
  return `<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・現在擲的不算數</p>`:""}<div class="ln-sec"><p class="ln-tip">韓國過年玩的윷놀이。四根柶一起丟，看翻面幾根決定走幾格；擲到윷、모可以再擲一次。停在紅包格有積分，繞一圈回到出發 +100 積分，繞滿 3 圈再送一張小卡單抽券。</p></div>
    <div class="ln-yb">${cells}<i class="ln-tok" style="grid-column:${tc+1};grid-row:${tr+1}"></i><div class="ln-ym"><div class="ln-sticks">${(last?last.sticks:[0,0,0,0]).map((f,i)=>`<i class="${f?"fl":""} ${i===0?"mk":""}"></i>`).join("")}</div>${last?`<b>${LNY_YN[last.r][0]}</b><small>${LNY_YN[last.r][1]}</small>`:`<b>윷놀이</b><small>已繞 ${y.lap||0} 圈</small>`}</div></div>
    <button class="ln-big" data-a="lnyYut" ${left&&!lnyEnded()?"":"disabled"}>${lnyEnded()?"活動已結束":left?`擲柶・今天還有 ${left} 次`:"今天擲完了，明天再來"}</button></main>`; }
function lnyYutGo(){ const o=lnyData(), y=o.yut=o.yut||{}; if(y.day!==lnyDayKey()){ y.day=lnyDayKey(); y.left=3; } if(!(y.left>0)) return;
  const t=lnyThrow(), mv=LNY_YN[t.r][2]; ui.lnyYt=t; if(t.r<4) y.left--;
  let p=(y.pos||0)+mv, msg=[]; if(p<0) p=0;
  if(p>=LNY_CELL){ p-=LNY_CELL; y.lap=(y.lap||0)+1; lnyPts(100,"擲柶繞一圈"); msg.push("繞一圈 +100"); if(y.lap%3===0){ rwGive("gacha",{why:"擲柶繞 3 圈"}); msg.push("小卡單抽券 ×1"); } }
  y.pos=p; const sp=LNY_SP[p]; if(sp&&mv>0){ lnyPts(sp[1],"擲柶紅包"); msg.push(`紅包 +${sp[1]}`); }
  lnyPut(o); hap(12); render(); toast(`${LNY_YN[t.r][0]}・${LNY_YN[t.r][1]}${msg.length?"・"+msg.join("・"):""}`); }

/* ============ 偶像股市 ============ */
/* 股價：100 起，看新年期間（到 t 為止）這位藝人的 TIE 訊息、SNS 發文、打歌一位、粉絲留言；每天有一點小漲跌 */
let _lnyAct=null;
function lnyAct(){ if(_lnyAct&&Date.now()-_lnyAct.t<30e3) return _lnyAct.v; const A=lnyPv()?Date.now()-21*864e5:LNY_A, B=Math.min(Date.now(),LNY_B), V={}, add=(m,k,ts,n)=>{ if(!m||ts<A||ts>B) return; ((V[m]=V[m]||[])).push([ts,k,n||1]); };
  try{ (S.get(K.whispers,[])||[]).forEach(w=>{ if(w&&w.from==="artist"&&!w.recalled) add(w.member,"tie",w.ts); }); }catch(e){}
  try{ (snDB().posts||[]).forEach(p=>{ if(p&&String(p.uid||"").indexOf("m:")===0) add(p.uid.slice(2),"sns",p.ts); }); }catch(e){}
  try{ const P={}; (S.get(K.posts,[])||[]).forEach(p=>{ if(p&&p.member) P[p.id]=p.member; }); (S.get(K.comments,[])||[]).forEach(c=>{ if(c&&P[c.postId]) add(P[c.postId],"cm",c.ts); }); }catch(e){}
  try{ const w=getMShow().wins||{}, sg={}; promoSongs().forEach(s=>{ sg[s.id]=s.gid; }); Object.keys(w).forEach(wk=>{ const t=new Date(wk).getTime()+5*864e5; Object.values(w[wk]||{}).forEach(sid=>{ const g=sg[sid]; if(g) grpMembers(g).forEach(m=>add(m,"win",t)); }); }); }catch(e){}
  _lnyAct={t:Date.now(),v:V}; return V; }
const LNY_W={tie:2.5,sns:4,cm:.4,win:25};
function lnyPrice(m,t){ t=t||Date.now(); const L=(lnyAct()[m]||[]); let sc=0; L.forEach(([ts,k,n])=>{ if(ts<=t) sc+=LNY_W[k]*n; });
  const d=new Date(t), dk=`${d.getMonth()}-${d.getDate()}`, nz=((strHash(m+dk)%1000)/1000-.5)*.08; return Math.max(20,Math.round(100*(1+sc/100)*(1+nz))); }
function lnyHist(m){ const A=lnyPv()?Date.now()-6*864e5:LNY_A, E=Math.min(Date.now(),LNY_B), H=[]; for(let t=A;t<E;t+=864e5) H.push(lnyPrice(m,Math.min(E,t+864e5-1))); H.push(lnyPrice(m,E)); return H.slice(-21); }
const lnySt=o=>{ const s=o.st||{cash:LNY_CASH,h:{}}; s.h=s.h||{}; return s; };
function lnyStVal(o){ const s=lnySt(o||lnyData()); let v=s.cash; Object.keys(s.h).forEach(m=>{ if(MEMBERS[m]) v+=s.h[m]*lnyPrice(m,Math.min(Date.now(),LNY_B)); }); return {s,val:v}; }
function lnySpark(H){ if(H.length<2) return ""; const mn=Math.min(...H), mx=Math.max(...H), r=mx-mn||1, pts=H.map((v,i)=>`${(i/(H.length-1)*60).toFixed(1)},${(18-(v-mn)/r*16).toFixed(1)}`).join(" "); return `<svg class="ln-sp ${H[H.length-1]>=H[0]?"up":"dn"}" viewBox="0 0 60 20"><polyline points="${pts}" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`; }
function lnyStHtml(){ const o=lnyData(), {s,val}=lnyStVal(o), F=new Set(lnyMems()), all=lnyAllMems(), q=String(ui.lnyQ||"").toLowerCase(), end=lnyEnded();
  const L=all.filter(m=>!q||String(artName(m,"feed")).toLowerCase().includes(q)||String((groupOf(MEMBERS[m].group)||{}).name||"").toLowerCase().includes(q)).sort((a,b)=>(F.has(b)?1:0)-(F.has(a)?1:0)||(s.h[b]||0)-(s.h[a]||0)||lnyPrice(b)-lnyPrice(a)).slice(0,ui.lnyN||30);
  const row=m=>{ const H=lnyHist(m), p=H[H.length-1], ch=H.length>1?Math.round((p-H[H.length-2])/H[H.length-2]*1000)/10:0, n=s.h[m]||0;
    return `<div class="ln-sr">${lnyAv(m)}<span class="ln-sn"><b>${esc(artName(m,"feed"))}</b><small>${esc((groupOf(MEMBERS[m].group)||{}).name||"")}${n?`・持有 ${n} 股`:""}</small></span>${lnySpark(H)}<span class="ln-spx"><b>${rollN("lnyp:"+m,p)}</b><small class="${ch>=0?"up":"dn"}">${ch>=0?"+":""}${ch}%</small></span>${end?"":`<span class="ln-sb"><button data-a="lnyBuy" data-v="${m}" ${s.cash>=p?"":"disabled"}>買</button><button data-a="lnySell" data-v="${m}" ${n?"":"disabled"}>賣</button></span>`}</div>`; };
  const gain=Math.round(val-LNY_CASH);
  return `<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・股價用最近 3 週的資料試算，正式開始會重來</p>`:""}
    <div class="ln-wal"><small>壓歲錢總值</small><b>${rollN("lnyval",val)}</b><span class="${gain>=0?"up":"dn"}">${gain<0?"−":""}${rollN("lnygain",Math.abs(gain),gain>=0)}</span><small>現金 ${fmt(s.cash)}・2/10 結束後結算，賺的部分換成真積分</small>
    ${end?(o.stDone?`<em class="ln-ok">已結算${o.stGot?`・換到 ${fmt(o.stGot)} 積分`:""}</em>`:`<button class="ln-big" data-a="lnySettle">結算</button>`):""}</div>
    <p class="ln-tip">每人 ${fmt(LNY_CASH)} 壓歲錢（不是積分，不能拿去 SHOP）。股價看新年期間藝人傳的 TIE、SNS 發文、打歌拿一位、粉絲在貼文的留言，越熱鬧漲越多。</p>
    <input class="ln-in" id="lnyQ" placeholder="搜尋藝人或團名" value="${esc(ui.lnyQ||"")}">
    <div class="ln-sl">${L.map(row).join("")||`<p class="me-none">找不到</p>`}</div>${all.length>(ui.lnyN||30)&&!q?`<button class="ln-more" data-a="lnyMore">看更多</button>`:""}</main>`; }
document.addEventListener("input",e=>{ if(!e.target||e.target.id!=="lnyQ") return; ui.lnyQ=e.target.value; clearTimeout(ui.lnyQT); ui.lnyQT=setTimeout(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); const i=document.getElementById("lnyQ"); if(i){ i.focus(); try{ i.setSelectionRange(i.value.length,i.value.length); }catch(_){} } },350); });
function lnyTrade(m,buy){ if(lnyEnded()||!MEMBERS[m]) return; const o=lnyData(), s=o.st=lnySt(o), p=lnyPrice(m);
  if(buy){ if(s.cash<p){ toast("壓歲錢不夠"); return; } s.cash-=p; s.h[m]=(s.h[m]||0)+1; } else { if(!(s.h[m]>0)) return; s.cash+=p; s.h[m]--; if(!s.h[m]) delete s.h[m]; }
  lnyPut(o); hap(8); const y=window.scrollY; render(); window.scrollTo(0,y); toast(`${buy?"買":"賣"}了 1 股 ${artName(m,"feed")}・${fmt(p)}`); }
function lnySettle(){ if(!lnyEnded()) return; const o=lnyData(); if(o.stDone) return; const {val}=lnyStVal(o), g=Math.max(0,Math.round(val-LNY_CASH)); o.stDone=Date.now(); o.stGot=g; lnyPut(o); if(g) lnyPts(g,"偶像股市結算"); render(); toast(g?`結算完成・換到 ${fmt(g)} 積分`:"結算完成・這次沒有賺到"); }

/* ============ 新年解謎 ============ */
/* 用大家手機上都一樣的資料出題（藝人、團、生日、SNS 帳號），每天固定一題 */
function lnyQz(day){ const seed=n=>strHash("lny27:"+day+":"+n), M=lnyAllMems().sort(), G=GROUPS.filter(g=>!g.solo&&grpMembers(g.id).filter(m=>MEMBERS[m]&&!MEMBERS[m].official).length>1).map(g=>g.id).sort(); if(!M.length) return null;
  const bd=getBdays(), cnt={}; M.forEach(m=>{ if(bd[m]) cnt[bd[m]]=(cnt[bd[m]]||0)+1; }); const BD=M.filter(m=>bd[m]&&cnt[bd[m]]===1);
  const T=["bd","grp","cnt","sns"].filter(k=>k!=="bd"||BD.length).filter(k=>k!=="cnt"||G.length);
  for(let i=0;i<8;i++){ const k=T[seed("t"+i)%T.length];
    if(k==="bd"){ const m=BD[seed("m"+i)%BD.length], [mo,da]=String(bd[m]).split("-"); return {k,where:"SKpedia",q:`生日是 ${+mo} 月 ${+da} 日的藝人是誰？`,a:[MEMBERS[m].name,artName(m,"feed")],hint:"到 SKpedia 翻翻藝人的資料"}; }
    if(k==="grp"){ const gm=M.filter(m=>!(groupOf(MEMBERS[m].group)||{}).solo); if(!gm.length) continue; const m=gm[seed("g"+i)%gm.length], g=groupOf(MEMBERS[m].group); return {k,where:"社群頁",q:`「${artName(m,"feed")}」是哪一團的成員？`,a:[g.name],hint:"到社群頁的 About 看看"}; }
    if(k==="cnt"){ const g=groupOf(G[seed("c"+i)%G.length]); return {k,where:"社群頁",q:`「${g.name}」有幾位成員？（填數字）`,a:[String(grpMembers(g.id).filter(m=>MEMBERS[m]&&!MEMBERS[m].official).length)],hint:"社群頁最下面有成員"}; }
    if(k==="sns"){ const m=M[seed("s"+i)%M.length]; let u=""; try{ u=(snUser("m:"+m)||{}).u||""; }catch(e){} if(!u) continue; return {k,where:"SNS",q:`SNS 帳號 @${u} 是哪位藝人？`,a:[MEMBERS[m].name,artName(m,"feed")],hint:"在 SNS 搜尋這個帳號"}; } }
  return null; }
const lnyNorm=v=>String(v||"").toLowerCase().replace(/[\s・·.\-_@「」]/g,"");
function lnyHtHtml(){ const o=lnyData(), d=lnyDay(), Q=lnyQz(d), h=(o.h||{})[d], R=((S.get(LNY_HT,{})||{})[(lnyPv()?"pv":"")+d]||[]), tries=((o.ht||{})[d]||0);
  if(!Q) return `<main class="page ln"><p class="me-none">今天的題目還沒準備好</p></main>`;
  return `<main class="page ln">${lnyPv()?`<p class="ln-pv">預覽中・現在解的不算數</p>`:""}<div class="ln-q"><small>第 ${d+1} 天・線索在 ${Q.where}</small><h2>${esc(Q.q)}</h2><p>${esc(Q.hint)}</p></div>
    ${h?`<div class="ln-done"><b>答對了！${h.rk===0?"你是今天第一個解出來的":`你是今天第 ${h.rk+1} 個`}</b><small>${h.rk===0?"+500 積分・小卡單抽券 ×1":"+50 積分"}</small></div>`
      :lnyEnded()?`<p class="me-none">活動已結束</p>`:tries>=5?`<div class="ln-done"><b>今天的 5 次機會用完了</b><small>明天還有新題目</small></div>`:`<input class="ln-in" id="lnyAns" placeholder="輸入答案" autocomplete="off"><button class="ln-big" data-a="lnyAns">送出答案・還有 ${5-tries} 次</button>`}
    <p class="ln-tip">每天一題。第一個解出來的人 +500 積分和一張小卡單抽券，其他解出來的人 +50 積分。今天已經有 ${R.length} 人解出來。</p></main>`; }
async function lnyAns(){ const o=lnyData(), d=lnyDay(), Q=lnyQz(d); if(!Q||(o.h||{})[d]) return; const v=lnyNorm((document.getElementById("lnyAns")||{}).value); if(!v){ toast("先輸入答案"); return; }
  if(!Q.a.some(a=>lnyNorm(a)===v)){ o.ht=o.ht||{}; o.ht[d]=(o.ht[d]||0)+1; lnyPut(o); hap(20); render(); toast(o.ht[d]>=5?"答錯了・今天的機會用完了":"答錯了，再想想"); return; }
  const me=myEmail(), key=(lnyPv()?"pv":"")+d; let rk=0;
  try{ await mkEdit(LNY_HT,x=>{ const O={...(x||{})}, L=(O[key]||[]).slice(); if(!L.includes(me)) L.push(me); rk=L.indexOf(me); O[key]=L; return {v:O}; }); }catch(e){ toast("沒有送出去，再試一次"); return; }
  const o2=lnyData(); (o2.h=o2.h||{})[d]={rk,ts:Date.now()}; lnyPut(o2);
  if(rk===0){ lnyPts(500,"新年解謎第一名"); rwGive("gacha",{why:"新年解謎第一名"}); } else lnyPts(50,"新年解謎");
  render(); try{ confetti(innerWidth/2,innerHeight*.35); }catch(e){} }

/* ---------- 按鈕 ---------- */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^lny[A-Z]/.test(a)) return; e.stopPropagation(); const v=t.dataset.v, y=window.scrollY, re=()=>{ render(); window.scrollTo(0,y); };
  if(a==="lnyTkGo"){ ui.lnyTk={s:0,br:"",tops:["rc"],mid:""}; re(); }
  else if(a==="lnyBr"){ ui.lnyTk.br=v; re(); }
  else if(a==="lnyTop"){ const T=ui.lnyTk.tops, i=T.indexOf(v); if(i>=0){ if(v!=="rc") T.splice(i,1); } else if(T.length<4) T.push(v); else toast("最多 4 樣"); re(); }
  else if(a==="lnyNext"){ ui.lnyTk.s++; re(); if(ui.lnyTk.s===2) requestAnimationFrame(lnyHeatRun); }
  else if(a==="lnyHeat"){ const g=ui.lnyTk, h=g.h||0, acc=Math.max(0,1-Math.abs(h-.62)/.12); g.score=Math.round(40+acc*40+g.tops.length*5); g.s=3; hap(15); re(); toast(acc>.6?"火候剛好！":acc>0?"有一點點差":"煮過頭了…"); }
  else if(a==="lnyMid"){ const i=document.getElementById("lnyMsg"); if(i) ui.lnyTk.msg=i.value; ui.lnyTk.mid=v; re(); }
  else if(a==="lnySend") lnySend();
  else if(a==="lnyArt") lnyArtSheet();
  else if(a==="lnyPick") lnyPad(v);
  else if(a==="lnyClr") lnyDrawImg();
  else if(a==="lnyPkOk") lnyPkOk(v);
  else if(a==="lnyAdmOk") lnyAdm(v,true);
  else if(a==="lnyAdmNo") lnyAdm(v,false);
  else if(a==="lnyYut") lnyYutGo();
  else if(a==="lnyBuy") lnyTrade(v,true);
  else if(a==="lnySell") lnyTrade(v,false);
  else if(a==="lnyMore"){ ui.lnyN=(ui.lnyN||30)+30; re(); }
  else if(a==="lnySettle") lnySettle();
  else if(a==="lnyAns") lnyAns();
  else if(a==="lnyCard"){ const x=rwAll().find(z=>z.id===v); if(!x) return; setLayer(`<div class="t-modal-w ln-cv" data-a="tCloseLayer"><div class="ln-cvc"><img src="${x.img}" alt="特別小卡"><b>${esc(artName(x.mid,"feed"))}・2027 新年特別小卡</b><small>今年最好吃的一碗年糕湯</small></div></div>`,"modal"); } },true);
/* 12/14 開簽售：改開場時間時，下面的「報名截止」日期跟著變 */
document.addEventListener("change",e=>{ if(!e.target||e.target.id!=="fsStartAt") return; const el=document.getElementById("fsCloseTxt"), t=new Date(e.target.value).getTime(); if(el) el.innerHTML=t?`報名截止並抽籤：<b>${fsWhen(t-5*864e5)}</b>（開始前 5 天）${t-5*864e5<=Date.now()?`・<em style="color:#d23c3c;font-style:normal">已經來不及，要選 5 天以後</em>`:""}`:""; });
