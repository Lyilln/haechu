/* =========================================================
   結尾妖精（ending fairy）
   ・真實的結尾妖精：每個舞台結束時，鏡頭特寫「一位」成員
   ・所以這裡：每首打歌中的歌，每個節目每週只有一位結尾妖精（一個欄位）
   ・團體：App 看這團有幾位成員，每週每個節目自動抽一位；被抽到的人上傳照片或影片，上傳就加分（機率、分數待討論）
   ・SOLOIST：不用抽，固定是本人（她說 SOLOIST 不用管）
   ・粉絲在節目模塊裡點歌：全螢幕播這首歌這個節目這週的結尾妖精
   ・資料 daisuki_fairy：{"週|節目|歌":{s0:{m,v,th,by,ts}}}
   ========================================================= */
const FAIRY_KEY="daisuki_fairy";



/* 11/10 她定的玩法：
   ・成員有幾位就有幾個欄位，每位成員都先放好自己的結尾妖精片段（約 3 秒，只能放人設的）
   ・每週每個節目播出時才揭曉這週是誰，之前大家都不知道是不是自己；被抽到的加分（機率、分數待討論，現在平均抽、+FAIRY_BONUS）
   ・SOLOIST 不用管：一格，永遠是本人，不抽也不加分 */
const FAIRY_BONUS=200, FAIRY_P=.3, FAIRY_CAP=3, FAIRY_MAX_SEC=5;   /* 她 11/10 定：每位成員各自 30%、沒人中就補抽 1 位、最多 3 位一起、一位 +200 */
const fairyClips=sid=>((S.get(FAIRY_KEY,{})||{})["clip|"+sid])||{};
const fairyMemsOf=sid=>{ const so=songOf(sid); return so?groupArtists(so.gid).slice().sort():[]; };
/* 發行當天就把整個打歌期（宣傳週＋4 個打歌週）每一個打歌舞台的結尾妖精全部抽好、存在後台；
   每個節目照真實播出的星期幾、時間才公布（例：星期四回歸 → 先公布當天 M COUNTDOWN，接著星期五 MUSIC BANK、星期日 INKIGAYO、下週二 THE SHOW…） */
const fairyPlanK=sid=>"plan|"+sid;
function fairyStages(rel){ const L=[], end=songEndTs(rel); for(let d=new Date(rel);d.getTime()<end+7*864e5;d.setDate(d.getDate()+1)){ SHOWS.forEach(sh=>{ const [wd,h,mi]=SHOW_END[sh.id]||[sh.day,18,0]; if(d.getDay()!==wd) return; const t=new Date(d); t.setHours(h,mi,0,0); const ts=t.getTime(); if(ts>=rel&&ts<end) L.push({show:sh.id,ts}); }); } return L.sort((a,b)=>a.ts-b.ts); }
function fairyMakePlan(so){ const mems=fairyMemsOf(so.id); if(!mems.length) return null; const C=fairyClips(so.id), pool=mems.filter(m=>C[m]).length?mems.filter(m=>C[m]):mems, rel=songRel(so)||Date.now();
  return fairyStages(rel).map(st=>{ let ms=pool.filter(()=>Math.random()<FAIRY_P); if(!ms.length) ms=[pool[Math.floor(Math.random()*pool.length)]]; if(ms.length>FAIRY_CAP) ms=ms.sort(()=>Math.random()-.5).slice(0,FAIRY_CAP); return {...st,mids:ms}; }); }
const stMids=st=>st?(st.mids||(st.mid?[st.mid]:[])):[];
const fairyPlan=sid=>((S.get(FAIRY_KEY,{})||{})[fairyPlanK(sid)])||null;
function fairyEnsurePlan(so){ if(!so||so.demo) return null; const F=S.get(FAIRY_KEY,{})||{}, k=fairyPlanK(so.id); if(F[k]) return F[k]; if(!isAdminAcct()) return null; const P=fairyMakePlan(so); if(!P) return null; F[k]=P; S.set(FAIRY_KEY,F); return P; }
/* 這週這個節目的結尾妖精：還沒播出 → ""（誰都不知道）；播出了才看得到 */
function fairyStage(sid,show,wk){ wk=wk||curWeek(); const P=fairyPlan(sid)||[]; return P.find(x=>x.show===show&&weekKey(x.ts)===wk)||null; }
function fairyWhoL(sid,show,wk,force){ const st=fairyStage(sid,show,wk); if(!st) return []; if(!force&&Date.now()<st.ts) return []; return stMids(st); }






/* 管理員：歌一開始打就把計畫存好；每個舞台播出時間到了，團體被抽到的人加分、通知 */
function fairyDrawTick(){ try{ if(!isAdminAcct()) return; if(HB_ON&&(HB.ver[K.mshow]==null||HB.ver[K.ptGrants]==null)) return; const now=Date.now(); let G=null;
  (getMShow().songs||[]).forEach(so=>{ if(so.demo) return; const P=fairyEnsurePlan(so); if(!P) return; const g=groupOf(so.gid)||{}; if(g.solo||groupArtists(so.gid).length<2) return;
    P.filter(st=>st.ts<=now).forEach(st=>stMids(st).forEach(mid=>{ G=G||(S.get(K.ptGrants,[])||[]).slice(); const gid=`fyw_${so.id}_${st.show}_${st.ts}_${mid}`, old=`fyw_${so.id}_${st.show}_${st.ts}`; if(G.some(x=>x.id===gid||(x.id===old&&x.mid===mid))||ptIds([]).has(gid)) return; const sh=SHOWS.find(x=>x.id===st.show)||{};
      G.push({id:gid,to:"art:"+mid,mid,n:FAIRY_BONUS,art:1,why:`${sh.name||""} 結尾妖精`,by:"auto",ts:now});
      Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===mid).forEach(e=>feedPush({kind:"core",self:true,text:`🧚 今天 ${sh.name||""} 的結尾妖精是你！+${fmt(FAIRY_BONUS)} 積分`},"u:"+e)); })); });
  if(G&&G.length!==(S.get(K.ptGrants,[])||[]).length) S.set(K.ptGrants,G); }catch(e){} }
setInterval(fairyDrawTick,60e3); setTimeout(fairyDrawTick,12e3);

/* 上傳一段結尾妖精片段（影片，約 3 秒，最多 FAIRY_MAX_SEC 秒）→ {m,v:1,th,dur} */
async function fairyUploadFile(f){ const th=await videoThumb(f); const dur=th&&th.dur||0; if(dur>FAIRY_MAX_SEC+.5){ toast(`最多 ${FAIRY_MAX_SEC} 秒`); return null; }
  const id="fy"+Date.now().toString(36)+Math.random().toString(36).slice(2,4); let thumb="", pv="";
  if(th&&th.blob){ const tb=await shrinkImg(th.blob,800); pv=URL.createObjectURL(tb); thumb=(HB_ON&&await hbImgUrl(id+"_t.jpg",tb))||""; }
  if(!await hbUpload(id,f)){ toast("影片沒有上傳成功，請再試一次"); return null; } memBlobs[id]=f; return {m:id,v:1,th:thumb,dur,ts:Date.now(),_pv:pv}; }
function fairySetClips(sid,M){ const F=S.get(FAIRY_KEY,{})||{}, k="clip|"+sid, o={...(F[k]||{})}; Object.keys(M).forEach(m=>{ const r={...M[m]}; delete r._pv; if(!o[m]) o[m]=r; }); F[k]=o; S.set(FAIRY_KEY,F); }
/* 12/8 修：出道／回歸表格裡的結尾妖精，以前只有「開始打歌那一刻」複製一次到打歌舞台；之後才補放的不會出現。現在打歌期間隨時對一次，缺的補上 */
function fairyFormSync(){ try{ if(typeof HB_ON!=="undefined"&&HB_ON&&(HB.ver[FAIRY_KEY]==null||HB.ver[K.mshow]==null)) return; const ms=getMShow(), songs=(ms.songs||[]).filter(q=>q&&!q.demo&&q.gid), F=S.get(FAIRY_KEY,{})||{}; let ch=0;
  const put=(gid,titles,M)=>{ if(!Object.keys(M).length) return; songs.filter(q=>q.gid===gid&&titles.includes(String(q.title||"").trim())).forEach(q=>{ const k="clip|"+q.id, o={...(F[k]||{})}; let c=0; Object.keys(M).forEach(m=>{ if(M[m]&&M[m].m&&!(o[m]&&o[m].m)){ const r={...M[m]}; delete r._pv; o[m]=r; c=1; } }); if(c){ F[k]=o; ch=1; } }); };
  const T=x=>[x.song||x.title,(x.pr||{}).t2].map(v=>String(v||"").trim()).filter(Boolean);
  getDebut().filter(x=>x&&x.status==="ok"&&x.gid).forEach(x=>{ const fy=(x.pr||{}).fy||{}, M={}; Object.keys(fy).forEach(k=>{ const mid=MEMBERS[k]?k:k==="me"?((x.mids||{})[x.email]||x.mid):((m=>m&&(x.mids||{})[m.email])((x.mems||[])[+k.slice(1)])); if(mid&&fy[k]&&fy[k].m) M[mid]=fy[k]; }); put(x.gid,T(x),M); });
  getCbr().forEach(c=>{ const fy=(c.pr||{}).fy||{}, M={}; Object.keys(fy).forEach(k=>{ if(MEMBERS[k]&&fy[k]&&fy[k].m) M[k]=fy[k]; }); put(c.gid,T(c),M); });
  (S.get(DF_KEY,[])||[]).filter(x=>x&&x.gid).forEach(x=>{ const fy=(x.pr||{}).fy||{}, M={}; Object.keys(fy).forEach(k=>{ if(MEMBERS[k]&&fy[k]&&fy[k].m) M[k]=fy[k]; }); put(x.gid,T(x),M); });
  if(ch) S.set(FAIRY_KEY,F); }catch(e){} }
setInterval(fairyFormSync,90e3); setTimeout(fairyFormSync,9e3);
function fairyPickFile(cb){ const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*"; inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(f) cb(f); }; pickClick(inp); }
/* 自動結尾妖精畫面：舞台燈光＋藝人照片慢慢推近＋閃光＋節目字卡（沒有片段、還沒揭曉、虛擬歌手都用這個） */
const FY_C={ts:["#FF8A00","#FF3D6E"],sc:["#FF4FA3","#7B5CFF"],mcd:["#00C2FF","#7A3CFF"],mb:["#FFC83D","#FF4141"],ink:["#3DDC97","#2E7BFF"]};
function fyStage(F,it){ const sh=SHOWS.find(x=>x.id===F.show)||{}, c=FY_C[F.show]||["#B794FF","#FF6FA8"], s=F.s, g=F.g||{};
  const mid=it&&it.mid&&MEMBERS[it.mid]?it.mid:"", gid=(it&&it.gid)||s.gid||"";
  const ph=it?(mid?(mPhoto(mid)||(artProf(mid)||{}).avatar||""):"")||(gid?gPhoto(gid):"")||(gid?albCov(gid,s.title):""):"";
  const name=it?(mid?stageNm(mid):(it.name||g.name||"")):"";
  const sp=Array.from({length:14},(_,i)=>{ const h=strHash(F.show+i+name); return `<i style="left:${h%100}%;top:${(h>>>7)%100}%;animation-delay:${((h>>>3)%30)/10}s;--z:${.5+((h>>>11)%10)/10}"></i>`; }).join("");
  const wait=!it, when=wait&&F.wait?`${mdTxt(F.wait)}（${WDAY[new Date(F.wait).getDay()]}）${hm(F.wait)}`:"";
  /* 11/12：SOLO（團裡只有一位）不用猜：還沒播也直接顯示她 */
  const solo=wait&&gid?(()=>{ const L=grpMembers(gid).filter(x=>MEMBERS[x]&&!MEMBERS[x].official); return L.length===1?L[0]:""; })():"";
  if(solo) return `<div class="fya ph wait solo" style="--c1:${c[0]};--c2:${c[1]}">
    ${(()=>{ const p2=mPhoto(solo)||(artProf(solo)||{}).avatar||gPhoto(gid)||""; return p2?`<span class="fya-ph" style="background-image:url('${esc(p2)}')"></span>`:`<span class="fya-mono">${esc((stageNm(solo)||"?").slice(0,1).toUpperCase())}</span>`; })()}
    <i class="fya-beam b1"></i><i class="fya-beam b2"></i><i class="fya-beam b3"></i><span class="fya-sp">${sp}</span><span class="fya-vg"></span>
    <span class="fya-logo">${esc(sh.name||"")}</span>
    <div class="fya-tag"><em>這週的結尾妖精</em><b>${esc(stageNm(solo))}</b><small>${when?esc(when)+" 播出・":""}結尾妖精畫面節目播出後就看得到 🧚</small></div></div>`;
  return `<div class="fya ${ph?"ph":"no"} ${wait?"wait":""}" style="--c1:${c[0]};--c2:${c[1]}">
    ${ph?`<span class="fya-ph" style="background-image:url('${esc(ph)}')"></span>`:`<span class="fya-mono">${esc(wait?"?":(name||"?").slice(0,1).toUpperCase())}</span>`}
    <i class="fya-beam b1"></i><i class="fya-beam b2"></i><i class="fya-beam b3"></i><span class="fya-sp">${sp}</span><span class="fya-vg"></span>
    <span class="fya-logo">${esc(sh.name||"")}</span>${wait?"":`<span class="fya-live"><i></i>ENDING FAIRY</span>`}
    <div class="fya-tag">${wait?`<em>這週的結尾妖精</em><b>${when?esc(when)+" 揭曉":"播出後揭曉"}</b><small>節目播出時才知道是誰 🧚</small>`:`<em>${esc(sh.name||"")} · ENDING FAIRY</em><b>${esc(name)}</b><small>《${esc(s.title||"")}》</small>`}</div></div>`; }
/* 粉絲：點歌 → 全螢幕播結尾妖精 */
let FV=null;
async function fairyView(sid,show,from,npc){ const s=npc?{id:"npc",title:npc.title,gid:"",npc:1}:songOf(sid); if(!s) return; const g=npc?{name:npc.name,g:strHash(npc.name)%8}:groupOf(s.gid), sh=SHOWS.find(x=>x.id===show)||{}, wk=curWeek();
  /* 誰是結尾妖精：有片段播片段；沒放片段（結尾妖精上線前出道的、虛擬歌手）就用自動做的舞台畫面，不會空空的 */
  let L=[], wait=0;
  if(npc){ if(!showEnded(show,wk)) wait=showEndTs(show,wk); else L=[{auto:1,name:npc.name}]; }
  else { const st=fairyStage(sid,show,wk), aired=st?Date.now()>=st.ts:showEnded(show,wk), C=fairyClips(sid);
    if(!aired&&!s.demo) wait=st?st.ts:showEndTs(show,wk);
    else { let mids=st?stMids(st):[]; if(!mids.length&&(g&&g.solo||s.demo)) mids=groupArtists(s.gid).slice(0,1); if(!mids.length) mids=fairyWhoL(sid,show,wk,true);
      L=mids.length?mids.map(m=>C[m]?{mid:m,...C[m]}:{mid:m,auto:1}):[{auto:1,gid:s.gid}]; } }
  fairyClose(1); const ov=document.createElement("div"); ov.className="fv2 s-"+show; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label","結尾妖精");
  ov.innerHTML=`<div class="fv2-bg" data-a="fvClose"></div><div class="fv2-box"><div class="fv2-card"><div class="fv2-st" id="fvSt"></div>${L.length>1&&!(g&&g.solo)?`<button class="fv2-prev" data-a="fvPrev" aria-label="上一位"></button><button class="fv2-next" data-a="fvNext" aria-label="下一位"></button>`:""}<i class="fv2-prog"><em id="fvProg"></em></i></div>
    <div class="fv2-ti"><span class="mu2-cv sm${npc?" npc":""}">${npc?esc(String(npc.name||"?")[0]):songCover(s.gid,s.title)}</span><span><b>${esc(s.title)}</b><small>${esc(g?g.name:"")}・${esc(sh.name||"")} 結尾妖精</small></span><button class="fv2-x" data-a="fvClose" aria-label="關閉">${XI}</button></div></div>`;
  document.body.appendChild(ov); document.documentElement.classList.add("fv-lock"); FV={s,g,show,L,wait,i:-1,t:0,au:null,ov,from,t0:Date.now(),dur:s.demo||npc?20:30};
  const c=ov.querySelector(".fv2-card"), r=c.getBoundingClientRect(), f=from&&from.isConnected?from.getBoundingClientRect():null;
  if(f&&r.width){ c.style.transform=`translate(${f.left-r.left}px,${f.top-r.top}px) scale(${f.width/r.width},${f.height/r.height})`; c.getBoundingClientRect(); }
  requestAnimationFrame(()=>{ ov.classList.add("on"); c.style.transform=""; });
  fairyTick(); FV.t=setInterval(fairyTick,200);
  /* 歌放多久，結尾妖精就播多久：歌的長度平分給每一位妖精 */
  try{ const b=npc?null:await songAudio(s); if(b&&FV&&FV.s===s){ const a=new Audio(URL.createObjectURL(b)); a.playsInline=true; FV.au=a;
      a.addEventListener("loadedmetadata",()=>{ if(FV&&FV.au===a&&isFinite(a.duration)&&a.duration>3){ FV.dur=a.duration; } });
      a.addEventListener("ended",()=>{ if(FV&&FV.au===a) fairyClose(); });
      a.play().then(()=>{ if(FV&&FV.au===a) FV.t0=Date.now()-a.currentTime*1000; }).catch(()=>{}); fairyMute(); } }catch(e){} }
function fairyMute(){ document.querySelectorAll("#fvSt video").forEach(v=>{ v.muted=!!(FV&&FV.au); }); }
/* 現在播到第幾秒 → 換到第幾位妖精；最下面一條細細的進度 */
function fairyTick(){ if(!FV) return; const a=FV.au, sec=a&&!a.paused&&a.currentTime>0?a.currentTime:(Date.now()-FV.t0)/1000, n=Math.max(1,FV.L.length), seg=FV.dur/n;
  const p=document.getElementById("fvProg"); if(p) p.style.width=Math.min(100,sec/FV.dur*100)+"%";
  if(sec>=FV.dur+.3&&!(a&&!a.paused)){ fairyClose(); return; }
  const m=FV.man, i=m?((m.i+Math.floor((sec-m.at)/seg))%n+n)%n:Math.min(n-1,Math.floor(sec/seg)); if(i!==FV.i){ FV.i=i; fairyShow(); } }
/* 團體：點左右兩邊換上一位／下一位（歌照常放，不會重新開始） */
function fairyGo(d){ if(!FV||FV.L.length<2) return; const n=FV.L.length, a=FV.au, sec=a&&!a.paused&&a.currentTime>0?a.currentTime:(Date.now()-FV.t0)/1000; FV.man={i:((FV.i+d)%n+n)%n,at:sec}; FV.i=FV.man.i; fairyShow(); }
function fairyShow(){ if(!FV) return; const st=document.getElementById("fvSt"); if(!st){ fairyStop(); return; } const it=FV.L[FV.i];
  const nm=it&&MEMBERS[it.mid]?stageNm(it.mid):"";
  if(!it){ st.innerHTML=fyStage(FV,null); return; }
  const box=document.createElement("div"); box.className="fv2-l";
  if(it.auto||it.demo) box.innerHTML=fyStage(FV,it);
  else if(it.v){ box.innerHTML=`<video playsinline autoplay loop ${FV.au?"muted":""}></video><span class="fv-nm">${esc(nm)}</span>`; const v=box.querySelector("video"); mediaSrc(it.m).then(u=>{ if(u&&v.isConnected){ v.src=u; v.play().catch(()=>{}); } }); }
  else box.innerHTML=`<img src="${esc(it.m)}" alt=""><span class="fv-nm">${esc(nm)}</span>`;
  st.appendChild(box); requestAnimationFrame(()=>box.classList.add("on"));   /* 淡入，舊的淡出後拿掉 */
  [...st.children].filter(x=>x!==box).forEach(x=>{ x.classList.remove("on"); setTimeout(()=>{ const v=x.querySelector("video"); if(v){ try{ v.pause(); v.removeAttribute("src"); v.load(); }catch(e){} } x.remove(); },500); }); }
function fairyStop(){ if(!FV) return; clearInterval(FV.t); try{ if(FV.au){ FV.au.pause(); FV.au.src=""; } }catch(e){} const v=FV.ov&&FV.ov.querySelector("video"); if(v){ try{ v.pause(); v.removeAttribute("src"); v.load(); }catch(e){} } }
function fairyClose(now){ if(!FV) return; const {ov,from}=FV; fairyStop(); FV=null; document.documentElement.classList.remove("fv-lock"); if(!ov) return;
  if(now){ ov.remove(); return; } const c=ov.querySelector(".fv2-card"), r=c.getBoundingClientRect(), f=from&&from.isConnected?from.getBoundingClientRect():null;
  ov.classList.remove("on"); ov.classList.add("off"); if(f&&r.width) c.style.transform=`translate(${f.left-r.left}px,${f.top-r.top}px) scale(${f.width/r.width},${f.height/r.height})`;
  setTimeout(()=>ov.remove(),420); }
/* 打開時背景不能滑 */
document.addEventListener("touchmove",e=>{ if(FV&&FV.ov&&e.cancelable) e.preventDefault(); },{passive:false,capture:true});
document.addEventListener("wheel",e=>{ if(FV&&FV.ov) e.preventDefault(); },{passive:false,capture:true});
/* 離開 App／換分頁就關掉，不背景播放 */
document.addEventListener("visibilitychange",()=>{ if(document.hidden) fairyClose(1); });
window.addEventListener("pagehide",()=>fairyClose(1)); window.addEventListener("hashchange",()=>fairyClose(1));
/* 藝人：打歌戰況裡上傳自己的結尾妖精 */
const fairyThumb=(c,lab,act,mine)=>`<button class="fy-s ${c?"on":""} ${mine?"me":""}" ${act?act:"disabled"} aria-label="${esc(lab)} 的結尾妖精">${c?`${c._pv||c.th?`<img src="${esc(c._pv||c.th)}" alt="">`:""}<i>▶</i>`:`<b>＋</b>`}<em>${esc(lab)}</em></button>`;
/* 打歌戰況：只看結尾妖精揭曉結果（片段在出道／回歸申請頁放；SOLOIST 不顯示） */
function fairyArtHtml(mid){ const gid=MEMBERS[mid].group, s=grpSong(gid); if(!s||s._done||s.demo) return ""; const g=groupOf(gid)||{};
  /* 補救：結尾妖精上線前就出道的歌，自己補放一段（SOLOIST 也可以；沒放的話打歌時會用自動舞台畫面） */
  const mine=fairyClips(s.id)[mid], solo=g.solo||groupArtists(gid).length<2;
  const up=`<section class="card fy-fix"><div class="fy-fix-r">${fairyThumb(mine,mine?"換一段":"放片段",`data-a="fyUp" data-v="${esc(mid)}"`,true)}<div class="fy-fix-t"><b>${mine?"你的結尾妖精放好了":"補放你的結尾妖精"}</b><small>《${esc(s.title)}》・影片最多 ${FAIRY_MAX_SEC} 秒・只能放人設的片段</small><small>${mine?"點左邊可以換一段。":"這首歌在結尾妖精上線前就發行了，現在放好，下一場打歌就會播出；沒放的話會用自動的舞台畫面。"}</small></div></div></section>`;
  if(solo) return `<div class="section-h fy-hh">結尾妖精<button class="i-tip" data-a="fyInfo" aria-label="結尾妖精說明">i</button></div>${up}`;
  const upG=mine?"":up;
  const P=fairyPlan(s.id); if(!P) return upG?`<div class="section-h fy-hh">結尾妖精<button class="i-tip" data-a="fyInfo" aria-label="結尾妖精說明">i</button></div>${upG}`:""; const now=Date.now(), past=P.filter(x=>x.ts<=now).slice(-3), next=P.filter(x=>x.ts>now).slice(0,4), nm=x=>(SHOWS.find(y=>y.id===x.show)||{}).name||"", dt=t=>`${mdTxt(t)}（${WDAY[new Date(t).getDay()]}）${hm(t)}`;
  const who=x=>{ const L=stMids(x); return L.length?(L.includes(mid)?"🧚 你！"+(L.length>1?`＋${L.filter(m=>m!==mid).map(m=>esc(stageNm(m))).join("、")}`:""):L.map(m=>esc(stageNm(m))).join("、")):"—"; };
  const nx=next[0];
  return `<div class="section-h fy-hh">結尾妖精<button class="i-tip" data-a="fyInfo" aria-label="結尾妖精說明">i</button></div>${upG}
    <section class="card fy-a"><details class="fy-dt"><summary><span>${nx?`下一場：${nm(nx)}・${dt(nx.ts)} 揭曉`:"這次打歌的結尾妖精都揭曉了"}</span>${past.length?`<i>看結果</i>`:""}</summary>${past.length?`<div class="fy-res">${past.map(x=>`<div class="fy-rr done"><b>${nm(x)}<small> ${mdTxt(x.ts)}</small></b><span>${who(x)}</span></div>`).join("")}</div>`:""}</details></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="muFairy"){ e.stopImmediatePropagation(); fairyView(t.dataset.v,t.dataset.s,t.closest(".mu3-r")||t); return; }
  if(a==="muFairyNpc"){ e.stopImmediatePropagation(); fairyView("",t.dataset.s,t.closest(".mu3-r")||t,{name:t.dataset.n,title:t.dataset.t}); return; }
  if(a==="fvNext"||a==="fvPrev"){ e.stopImmediatePropagation(); fairyGo(a==="fvNext"?1:-1); return; }
  if(a==="fvClose"){ e.stopImmediatePropagation(); fairyClose(); return; }
  if(a==="fyInfo"){ e.stopImmediatePropagation(); tieModal("結尾妖精",`<p class="fy-info">音樂節目的舞台最後，鏡頭會特寫成員大約 3 秒，這就是結尾妖精，有時候是一位，有時候是兩三位一起。<br><br>結尾妖精片段在申請出道／回歸時放好（影片，最多 ${FAIRY_MAX_SEC} 秒）。<br>⚠️ 只能放<b>人設（皮相）</b>的結尾妖精片段，不能放自己或其他人。<br><br>每個節目播出時才會揭曉，被選中的成員會有獎勵 🧚</p>`,`<button class="t-mbtn main" data-a="tCloseLayer">知道了</button>`); return; }
  if(a==="fyUp"){ e.stopImmediatePropagation(); const s0=session()||{}, me=s0.member, who=t.dataset.v; if(!who||!MEMBERS[who]) return; if(who!==me&&!isAdminAcct()) return; const s=grpSong(MEMBERS[who].group); if(!s||s.demo||s._done) return;
    fairyPickFile(async f=>{ toast("上傳中…"); try{ const rec=await fairyUploadFile(f); if(!rec) return; delete rec._pv; const F=S.get(FAIRY_KEY,{})||{}, k="clip|"+s.id; F[k]={...(F[k]||{}),[who]:rec}; S.set(FAIRY_KEY,F); lsRerender(); toast("結尾妖精放好了"); }catch(err){ toast("上傳失敗，請再試一次"); } }); return; }
},true);
