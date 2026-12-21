/* ===== 12/21 學姐合作舞台：學姐出題、學妹接招（不用上傳影片）=====
   ・學妹在「交舞台」選一位第 1 季的學姐 → 學姐收到通知、選秀頁最上面出現「出題」
   ・學姐出題：跟著節拍聲（100 BPM，4 拍預備＋16 拍）在畫面上滑上／下／左／右或點一下，錄下一段舞步（至少 6 步），可以重錄
   ・學妹接招：先看學姐跳一次（看得到方向），再換自己跳（只看得到哪幾拍有動作，方向要記住），照方向和時間算分（0～100）
   ・粉絲：舞台卡是兩人並排＋默契分數，點進去可以看兩人舞步並排回放；現場票照舊，前三名學妹拿加分票
   資料：SVST 裡 mk:"sb" 那筆：sb／sbn／sbe（學姐 id／名字／email）、q（學姐的舞步 [[半拍位置,方向]]）、a（學妹的 {s:[[時間,方向]],sc}） */
const SB_BPM=100, SB_PER=60/SB_BPM, SB_LEAD=4, SB_N=16, SB_DIR={u:"↑",d:"↓",l:"←",r:"→",t:"✦"};
const sbMineJ=s=>{ const me=svMyEntry(); return me?svStages("r2","sb").find(x=>x.tid===me.id&&!x.v)||null:null; };
const sbForMe=s=>{ const em=String(myEmail()||"").toLowerCase(); if(!em||!s||s.demo) return []; return svStages("r2","sb").filter(x=>!x.v&&String(x.sbe||"").toLowerCase()===em); };
const sbScore=x=>x&&x.a&&x.a.sc!=null?x.a.sc:x&&x.v?40+svHash(x.id)%58:null;
let sbWav=null; const sbAudioUrl=()=>sbWav||(sbWav=URL.createObjectURL(prhClickWav(SB_BPM,SB_LEAD+SB_N,1)));

/* 學妹：選學姐（取代上傳） */
function sbPickSheet(){ const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!me) return; const cur=s.demo?(ui.svDemoSt||{}).sb:sbMineJ(s), SB=svSbList(s), pick=ui.sbPk||(cur&&cur.sb)||"";
  if(cur&&cur.q){ sbPlay("ans",cur); return; }
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>學姐合作舞台</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="sv3-how">學姐出題、你接招：學姐先跟著節拍跳一段舞步，你看一次之後照著跳回來，跳得越像默契分數越高。不用上傳影片。</p>
    ${cur?`<p class="svf-pt"><b>已經邀請 ${esc(cur.sbn||"")} 學姐，等她出題。</b>出題之後這裡會變成「接招」。還沒出題前可以換人。</p>`:""}
    <label class="svf-l">找哪位學姐</label>${SB.length?`<div class="chips wrap co-chips svf-pos">${SB.map(x=>{ const n=s.demo?0:svSbCnt(s,"r2",x.id,me.id), full=n>=2&&pick!==x.id; return `<button class="chip ${pick===x.id?"on":""} ${full?"full":""}" data-a="sbPk" data-v="${esc(x.id)}" ${full?"disabled":""}>${esc(x.name)}<small>${full?"已滿":`${n+(pick===x.id?1:0)}／2`}</small></button>`; }).join("")}</div><p class="svf-pt">先在社群跟學姐約好再選她。每位學姐最多帶 2 位學妹，先選先贏。</p>`:`<p class="svf-pt">上一季沒有練習生資料，請找管理員。</p>`}
    <label class="svf-l">想對學姐說的話 <em>選填・會放在舞台卡上</em></label><textarea id="sbMsg" class="svf-in" rows="2" maxlength="60" placeholder="例：學姐請手下留情">${esc(ui.sbMsg!=null?ui.sbMsg:(cur&&cur.cap)||"")}</textarea>
    <button class="sv2-cta" data-a="sbInv">${cur?"更新邀請":"邀請學姐出題"}</button></div></div>`); }
function sbInvite(){ const s=svSeason(), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(); if(!s||!me) return; const pk=ui.sbPk||((s.demo?(ui.svDemoSt||{}).sb:sbMineJ(s))||{}).sb; if(!pk){ toast("請選一位學姐"); return; }
  const msg=((document.getElementById("sbMsg")||{}).value||"").trim(), sen=s.demo?{id:pk,name:(svSbList(s).find(x=>x.id===pk)||{}).name,email:""}:(S.get(SVE,[])||[]).find(e=>e&&e.id===pk&&e.sid===s.prev);
  if(!sen){ toast("找不到這位學姐"); return; }
  if(s.demo){ const q=[]; for(let i=0;i<10;i++) q.push([i*3%32,"udlrt"[i%5]]); ui.svDemoSt={...(ui.svDemoSt||{}),sb:{id:"dsb",mk:"sb",sb:sen.id,sbn:sen.name,cap:msg,q,kind:"sb"}}; ui.sbPk=null; ui.sbMsg=null; layer.innerHTML=""; render(); toast("示範：學姐已經出題了，再按一次「交舞台」接招"); return; }
  if(svSbCnt(s,"r2",sen.id,me.id)>=2){ toast("這位學姐已經帶 2 位學妹了，換一位"); return; }
  const row={kind:"sb",url:"",sb:sen.id,sbn:sen.name,sbe:sen.email,cap:msg,ts:Date.now()};
  mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.sid===s.id&&x.ph==="r2"&&x.mk==="sb"&&x.tid===me.id&&!x.del);
    if(i>=0){ if(L[i].q&&L[i].sb!==sen.id) return false; L[i]={...L[i],...row,ts:L[i].ts}; } else L.push({id:uid("svs"),sid:s.id,ph:"r2",mk:"sb",tid:me.id,email:me.email,...row}); return {v:L}; })
    .then(()=>{ try{ feedPush({kind:"core",self:true,text:`學妹 ${me.name} 想跟你合作舞台，到選秀頁出題吧`},"u:"+String(sen.email||"").toLowerCase()); }catch(e){} ui.sbPk=null; ui.sbMsg=null; layer.innerHTML=""; render(); toast(`邀請好了，等 ${sen.name} 學姐出題`); }).catch(()=>toast("沒有送出去，再按一次")); }

/* 學姐：選秀頁最上面的卡片 */
function sbSeniorHtml(s){ try{ if(!s||s.demo||s.ph!=="r2") return ""; const L=sbForMe(s); if(!L.length) return ""; const all=svAll();
  return `<section class="sbx-card"><small>學姐合作舞台</small>${L.map(x=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<div class="sbx-r"><span class="sbx-av">${svFcAv(t)}</span><div><b>學妹 ${esc(t.name||"")}</b><span>${x.q?(x.a?`接招完成・默契 ${sbScore(x)} 分`:"已出題，等學妹接招"):x.cap?`「${esc(x.cap)}」`:"想跟你合作，請出題"}</span></div>${x.a?"":`<button data-a="sbQ" data-v="${esc(x.id)}">${x.q?"重新出題":"出題"}</button>`}</div>`; }).join("")}</section>`; }catch(e){ return ""; } }

/* ---- 出題／接招／回放 共用的畫面 ---- */
const SBX={};
function sbPlay(mode,rec){ sbClose(); Object.assign(SBX,{mode,rec,rec2:[],st:"intro",t0:0,fx:[],shown:{}});
  const el=document.createElement("div"); el.id="sbx"; el.className="sbx "+svTheme();
  const t=(svAll().find(y=>y.id===rec.tid)||{}), who=mode==="q"?`跟學妹 ${t.name||""} 的合作舞台`:`${rec.sbn||""} 學姐出的題`;
  el.innerHTML=`<header class="sbx-h"><small>${mode==="q"?"學姐出題":mode==="ans"?"學妹接招":"合作舞台回放"}</small><b>${esc(who)}</b><button class="sbx-x" data-sb="x" aria-label="關閉">${XI}</button></header>
    <div class="sbx-stage"><div class="sbx-beat"><i></i><b id="sbxB"></b></div><div class="sbx-arrow" id="sbxA"></div><div class="sbx-arrow sm" id="sbxA2"></div></div>
    <div class="sbx-tl" id="sbxTl"></div><div class="sbx-ov" id="sbxOv"></div>`;
  document.body.appendChild(el); document.documentElement.classList.add("prh-lock");
  const au=new Audio(); au.preload="auto"; au.setAttribute("playsinline",""); au.src=sbAudioUrl(); SBX.au=au; sbIntro(); sbTl(); SBX.raf=requestAnimationFrame(sbLoop); }
function sbClose(){ cancelAnimationFrame(SBX.raf); try{ SBX.au&&SBX.au.pause(); }catch(e){} const el=document.getElementById("sbx"); if(el) el.remove(); document.documentElement.classList.remove("prh-lock"); SBX.st="off"; }
function sbIntro(){ const ov=document.getElementById("sbxOv"); if(!ov) return; ov.classList.remove("off"); const m=SBX.mode;
  ov.innerHTML=m==="q"?`<div class="prh-card"><small>學姐出題</small><h2>跟著節拍跳一段</h2><p>先數 4 拍，接著 16 拍：在畫面上<b>往上、下、左、右滑</b>，或<b>點一下</b>（拍手）。<br>至少 6 個動作。跳完可以重錄，滿意再送出。</p><button class="prh-go" data-sb="go">開始</button></div>`
    :m==="ans"?`<div class="prh-card"><small>學妹接招</small><h2>先看學姐跳一次</h2><p>${SBX.rec.cap?`你的留言：「${esc(SBX.rec.cap)}」<br>`:""}學姐跳的時候方向都看得到，<b>記住它</b>。<br>換你跳的時候只會提示哪幾拍有動作，方向要靠記憶。<br><b>只能跳一次</b>，看學姐示範可以看很多次。</p><button class="prh-go" data-sb="demo">看學姐跳</button></div>`
    :`<div class="prh-card"><small>合作舞台回放</small><h2>${esc(SBX.rec.sbn||"")} × ${esc((svAll().find(y=>y.id===SBX.rec.tid)||{}).name||"")}</h2><p>上面大的是學姐，下面小的是學妹。默契 <b>${sbScore(SBX.rec)??"－"}</b> 分</p><button class="prh-go" data-sb="rp">播放</button></div>`; }
function sbTl(){ const tl=document.getElementById("sbxTl"); if(!tl) return; const q=SBX.rec.q||[], show=SBX.mode!=="q"&&SBX.st!=="ans", hint=SBX.st==="ans", R=SBX.st==="rec"?SBX.rec2:[];
  tl.innerHTML=[...Array(SB_N*2)].map((_,i)=>{ const a=q.find(x=>x[0]===i), r=R.find(x=>x[0]===i); return `<i class="${i%2?"h":""} ${a?"on":""}" data-i="${i}">${r?SB_DIR[r[1]]:a&&show&&SBX.mode!=="q"?SB_DIR[a[1]]:a&&hint?"•":""}</i>`; }).join(""); }
function sbStart(st){ const au=SBX.au; SBX.st=st; SBX.rec2=st==="rec"?[]:SBX.rec2; SBX.ans=st==="ans"?[]:SBX.ans; SBX.shown={}; const ov=document.getElementById("sbxOv"); ov.innerHTML=""; ov.classList.add("off"); sbTl();
  try{ au.currentTime=0; }catch(e){} const p=au.play(); if(p&&p.catch) p.catch(()=>{}); SBX.at=-1; SBX.lt=null; }
const sbT=()=>{ const au=SBX.au, now=performance.now(); if(!au) return 0; const a=au.currentTime; if(a!==SBX.at){ SBX.at=a; SBX.atT=now; } let t=au.paused?a:SBX.at+Math.min(.25,(now-SBX.atT)/1000); if(SBX.lt!=null&&t<SBX.lt&&SBX.lt-t<.1) t=SBX.lt; SBX.lt=t; return t-1-SB_LEAD*SB_PER-(SBX.st==="ans"?prhOff():0); };   /* 0＝第 1 拍 */
function sbLoop(){ cancelAnimationFrame(SBX.raf); if(!document.getElementById("sbx")) return; const t=sbT(), bf=t/SB_PER, B=document.getElementById("sbxB"), A=document.getElementById("sbxA"), A2=document.getElementById("sbxA2");
  if(/rec|demo|ans|rp/.test(SBX.st)){ if(B){ const k=Math.floor(bf); B.textContent=k<0?String(-k):k<SB_N?String(k%4+1):""; B.parentNode.classList.toggle("pre",k<0); B.parentNode.style.setProperty("--p",String(1-((bf%1)+1)%1)); }
    const tl=document.getElementById("sbxTl"); if(tl){ const cur=Math.floor(bf*2); tl.querySelectorAll("i").forEach((e,i)=>e.classList.toggle("now",i===cur)); }
    if(SBX.st==="demo"||SBX.st==="rp"){ (SBX.rec.q||[]).forEach(([h,d])=>{ const k="q"+h; if(!SBX.shown[k]&&t>=h*SB_PER/2-.02){ SBX.shown[k]=1; sbFlash(A,d); } });
      if(SBX.st==="rp") ((SBX.rec.a||{}).s||[]).forEach(([tt,d],i)=>{ const k="a"+i; if(!SBX.shown[k]&&t>=tt){ SBX.shown[k]=1; sbFlash(A2,d); } }); }
    if(t>SB_N*SB_PER+.3||(SBX.au.ended&&t>0)) sbDone(); }
  SBX.raf=requestAnimationFrame(sbLoop); }
function sbFlash(el,d){ if(!el) return; el.textContent=SB_DIR[d]; el.className=el.className.replace(/ ?(go|d[udlrt])/g,"")+" d"+d; void el.offsetWidth; el.classList.add("go"); }
function sbInput(d){ if(!/rec|ans/.test(SBX.st)) return; const t=sbT(); if(t<-SB_PER*.5||t>SB_N*SB_PER) return; sbFlash(document.getElementById("sbxA"),d); try{ prhAcOk(); prhTick("GREAT"); }catch(e){}
  if(SBX.st==="rec"){ const h=Math.max(0,Math.min(SB_N*2-1,Math.round(t/(SB_PER/2)))); SBX.rec2=SBX.rec2.filter(x=>x[0]!==h); SBX.rec2.push([h,d]); sbTl(); }
  else SBX.ans.push([Math.round(t*1000)/1000,d]); }
/* 默契分數：學姐每一步找學妹最近的一下；方向對＋時間準 → 滿分，晚一點打折；學妹多跳的不扣分 */
function sbGrade(q,ans){ if(!q.length) return 0; const used=new Set(); let sum=0; q.forEach(([h,d])=>{ const tq=h*SB_PER/2; let bi=-1, be=9; ans.forEach(([ta,da],i)=>{ if(used.has(i)) return; const e=Math.abs(ta-tq); if(e<be&&e<=.22){ be=e; bi=i; } }); if(bi<0) return; used.add(bi); const ok=ans[bi][1]===d; sum+=ok?(be<=.08?1:be<=.15?.75:.45):.1; }); return Math.round(sum/q.length*100); }
function sbDone(){ const st=SBX.st; SBX.st="end"; try{ SBX.au.pause(); }catch(e){} const ov=document.getElementById("sbxOv"); ov.classList.remove("off");
  if(st==="rec"){ const n=SBX.rec2.length; SBX.rec2.sort((a,b)=>a[0]-b[0]); ov.innerHTML=`<div class="prh-card"><small>學姐出題</small><h2>${n} 個動作</h2><p>${n<6?"至少要 6 個動作，再跳一次。":"下面那排就是你的舞步。滿意就送出，學妹會收到通知。"}</p>${n>=6?`<button class="prh-go" data-sb="send">送出這段舞步</button>`:""}<button class="prh-x" data-sb="go">重錄</button></div>`; return; }
  if(st==="demo"){ ov.innerHTML=`<div class="prh-card"><small>學妹接招</small><h2>記住了嗎？</h2><p>換你跳的時候，下面只會用小點提示哪幾拍有動作。</p><button class="prh-go" data-sb="ans">換我跳（只有一次）</button><button class="prh-x" data-sb="demo">再看一次</button></div>`; return; }
  if(st==="ans"){ const sc=sbGrade(SBX.rec.q||[],SBX.ans); SBX.sc=sc; sbSaveA(sc); ov.innerHTML=`<div class="prh-card prh-res"><small>接招完成</small><div class="prh-rk">${sc}</div><p>默契分數（滿分 100）。粉絲會看到你們兩個的舞步並排回放。</p><button class="prh-go" data-sb="x">完成</button></div>`; return; }
  sbIntro(); }
function sbSaveQ(){ const r=SBX.rec, q=SBX.rec2.slice(); if(q.length<6) return; mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.id===r.id); if(i<0||L[i].a) return false; L[i]={...L[i],q,qts:Date.now()}; return {v:L}; })
  .then(()=>{ try{ const t=(S.get(SVE,[])||[]).find(e=>e&&e.id===r.tid); if(t) feedPush({kind:"core",self:true,text:`${r.sbn||"學姐"} 學姐出題了，到選秀頁「交舞台」接招`},"u:"+String(t.email||"").toLowerCase()); }catch(e){} sbClose(); render(); toast("出好題了，等學妹接招"); }).catch(()=>toast("沒有送出去，再按一次")); }
function sbSaveA(sc){ const r=SBX.rec, a={s:SBX.ans.slice(0,80),sc,ts:Date.now()}; if(svSeason()&&svSeason().demo){ ui.svDemoSt={...(ui.svDemoSt||{}),sb:{...r,a}}; return; }
  mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x&&x.id===r.id); if(i<0||L[i].a) return false; L[i]={...L[i],a,ets:Date.now()}; return {v:L}; }).catch(()=>{}); }
/* 手勢 */
document.addEventListener("touchstart",e=>{ const el=document.getElementById("sbx"); if(!el||!/rec|ans/.test(SBX.st)||e.target.closest(".prh-card,.sbx-h")) return; e.preventDefault(); const tc=e.changedTouches[0]; SBX.ts={x:tc.clientX,y:tc.clientY}; SBX.tch=1; },{passive:false});
document.addEventListener("touchend",e=>{ if(!document.getElementById("sbx")||!SBX.ts) return; const tc=e.changedTouches[0], dx=tc.clientX-SBX.ts.x, dy=tc.clientY-SBX.ts.y; SBX.ts=null; const a=Math.max(Math.abs(dx),Math.abs(dy)); sbInput(a<22?"t":Math.abs(dx)>Math.abs(dy)?(dx>0?"r":"l"):(dy>0?"d":"u")); },{passive:false});
document.addEventListener("mousedown",e=>{ if(!document.getElementById("sbx")||SBX.tch||!/rec|ans/.test(SBX.st)||e.target.closest(".prh-card,.sbx-h")) return; SBX.ms={x:e.clientX,y:e.clientY}; });
document.addEventListener("mouseup",e=>{ if(!SBX.ms) return; const dx=e.clientX-SBX.ms.x, dy=e.clientY-SBX.ms.y; SBX.ms=null; const a=Math.max(Math.abs(dx),Math.abs(dy)); sbInput(a<22?"t":Math.abs(dx)>Math.abs(dy)?(dx>0?"r":"l"):(dy>0?"d":"u")); });
document.addEventListener("keydown",e=>{ if(!document.getElementById("sbx")) return; const d={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r"," ":"t"}[e.key]; if(d){ e.preventDefault(); sbInput(d); } });
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("#sbx [data-sb],[data-a=\"sbPk\"],[data-a=\"sbInv\"],[data-a=\"sbQ\"],[data-a=\"sbRp\"]"); if(!b) return; e.stopPropagation(); const k=b.dataset.sb, a=b.dataset.a;
  if(a==="sbPk"){ if(b.disabled) return; ui.sbMsg=(document.getElementById("sbMsg")||{}).value; ui.sbPk=b.dataset.v; sbPickSheet(); return; }
  if(a==="sbInv"){ sbInvite(); return; }
  if(a==="sbQ"){ const r=svStages("r2","sb").find(x=>x.id===b.dataset.v); if(r) sbPlay("q",r); return; }
  if(a==="sbRp"){ const s=svSeason(), r=svStages("r2","sb").find(x=>x.id===b.dataset.v)||(s&&s.demo?(ui.svDemoSt||{}).sb:null); layer.innerHTML=""; if(r&&r.v){ const q=[]; for(let i=0;i<10;i++) q.push([(i*3+svHash(r.id))%32,"udlrt"[(i+svHash(r.id))%5]]); r.q=q; r.a={s:q.map(([h,d])=>[h*SB_PER/2+.03,d]),sc:sbScore(r)}; } if(r&&r.q) sbPlay("rp",r); else toast("學姐還沒出題"); return; }
  if(k==="x"){ sbClose(); render(); return; }
  if(k==="go"){ sbStart("rec"); return; }
  if(k==="send"){ sbSaveQ(); return; }
  if(k==="demo"){ sbStart("demo"); return; }
  if(k==="ans"){ if(SBX.rec.a&&!(svSeason()||{}).demo){ toast("已經跳過了"); return; } sbStart("ans"); return; }
  if(k==="rp"){ sbStart("rp"); return; } },true);
/* 舞台卡（粉絲看到的）：兩人並排＋默契分數 */
function sbCov(x,t){ const s=svSeason(); const sen=(S.get(SVE,[])||[]).find(e=>e&&e.id===x.sb)||{name:x.sbn}; const sc=sbScore(x);
  return `<span class="sbc"><span class="sbc-pp"><span class="sbc-p">${sen.photo?`<img src="${esc(sen.photo)}" alt="">`:`<em>${esc((x.sbn||"?")[0])}</em>`}</span><span class="sbc-p">${t&&t.photo?`<img src="${esc(t.photo)}" alt="">`:`<em>${esc(((t&&t.name)||"?")[0])}</em>`}</span></span><b>${sc!=null?sc:"…"}</b><small>${sc!=null?"默契":x.q?"等學妹接招":"等學姐出題"}</small></span>`; }
