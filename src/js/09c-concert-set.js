/* HAECHU｜演唱會：歌單順序、說話時間、大螢幕、散場重看（12/31 她同意）
   ・歌單 setlist 每一項：{sid,ch,scr} 是歌；{tk:秒,scr} 是說話時間。scr = 大螢幕：空白是成員輪播、"cov" 專輯封面、"m:成員" 只拍他、"p:照片" 自己放的
   ・一場最長 30 分。說話時間現場可以提早結束、也可以多講
   ・重看：現場藝人改的燈、說的話、指揮，還有粉絲的留言都記時間（CC_LOG，留最近 8 場），重看時照原本的時間再演一次；不加積分、不算名次 */
const CC_MAX=30*60, CC_LOG="daisuki_cc_log", CC_TK=[60,120,180,300], CC_KEEP=8, CC_LOGN=250;
const ccSetLen=L=>(L||[]).reduce((a,x)=>a+ccItDur(x)/1000,0);
const ccMin=s=>`${Math.floor(s/60)}:${pad(Math.floor(s%60))}`;
const ccItN=x=>x.tk?"說話時間":x.sid==="demo"?"示範曲":(songOf(x.sid)||{}).title||trackName(x.sid)||"歌";

/* ---------- 大螢幕 ---------- */
const ccScrN=(x,gid)=>!x.scr?(x.tk?"誰說話拍誰":"成員輪播"):x.scr==="cov"?"專輯封面":x.scr[0]==="m"&&MEMBERS[x.scr.slice(2)]?`拍 ${artName(x.scr.slice(2),"feed")}`:x.scr[0]==="p"?"自己的照片":"成員輪播";
function ccScrShots(gid,x){ if(!x||!x.scr) return null; const v=x.scr; if(v==="cov"){ const c=x.sid&&albCov(gid,(songOf(x.sid)||{}).title); return c?[{u:c,y:.5}]:null; } if(v[0]==="m"){ const m=v.slice(2); return MEMBERS[m]?ccShots(gid,m):null; } return null; }
/* 現在該放什麼：有人在說話先拍他，再來是這一項排好的，都沒有就輪播 */
function ccScreen(st,gid,x,by){ if(by||!x||!x.scr){ st.shots(ccShots(gid,by||"")); return; } if(x.scr[0]!=="p"){ st.shots(ccScrShots(gid,x)||ccShots(gid,"")); return; }
  const id=x.scr.slice(2), k=CC.sk; mediaSrc(id).then(u=>{ if(CC.st===st&&CC.sk===k) st.shots(u?[{u,y:.4}]:ccShots(gid,"")); }).catch(()=>{ if(CC.st===st&&CC.sk===k) st.shots(ccShots(gid,"")); }); }

/* ---------- 排歌單（開新的一場、改排好的一場共用） ---------- */
const CC_DR="hc_cc_set";
const acSave=()=>{ const e=document.getElementById("acTitle"); if(e) ui.acTitle=e.value; if(ui.acK==="new"){ try{ localStorage.setItem(CC_DR,JSON.stringify({m:(session()||{}).member,t:ui.acTitle||"",L:ui.acL||[]})); }catch(x){} } };
function acInit(mid,nc){ const k=nc?nc.id:"new"; if(ui.acK===k&&ui.acM===mid&&ui.acL) return; ui.acK=k; ui.acM=mid; ui.acL=nc?(nc.setlist||[]).map(x=>Object.assign({},x)):[]; ui.acTitle=""; if(!nc) try{ const d=JSON.parse(localStorage.getItem(CC_DR)||"null"); if(d&&d.m===mid){ ui.acL=(d.L||[]).filter(x=>x.tk||trackOf(x.sid)); ui.acTitle=d.t||""; } }catch(e){} }
const acSongsOf=gid=>{ const T=getTracks(), L=ccSongs(gid).filter(s=>T[s.id]&&!T[s.id].nu); return L.length?L:[{id:"demo",title:"示範曲"}]; };
function acSetHtml(gid){ const L=ui.acL||[], s=ccSetLen(L); let n=0;
  return `<div class="cse-l" id="cseL">${L.map((x,i)=>`<div class="cse-r ${x.tk?"cse-tk":""}" data-i="${i}"><i class="cse-h" aria-label="拖曳排順序"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9h14M5 15h14"/></svg></i><button data-a="cseE" data-v="${i}"><b>${x.tk?"":`<u>${++n}</u>`}${esc(ccItN(x))}</b><small>${esc(ccScrN(x,gid))}${!x.tk&&x.ch===0?"　只聽":""}</small></button><em>${x.tk&&ccAcRun()?"":ccMin(ccItDur(x)/1000)}</em></div>`).join("")}</div>
    <div class="cse-ad"><button data-a="cseS">加歌</button><button data-a="cseT">加說話時間</button></div>
    ${L.length?`<p class="cse-t ${s>CC_MAX?"no":""}">全長 <b>${Math.max(1,Math.round(s/60))} 分</b>　${s>CC_MAX?"最長 30 分，要拿掉一些":s>16*60?"一場建議 10 到 15 分鐘":""}</p>`:""}`; }
/* 這次排的是「先錄好、開三天」的嗎（世巡的站還是現場） */
const ccAcRun=()=>ui.acK==="new"||!!(getConcerts().find(c=>c.id===ui.acK)||{}).run;
const acPaint=()=>{ const b=document.getElementById("cseB"); if(b) b.innerHTML=acSetHtml(MEMBERS[ui.acM].group); acSave(); };
acOpenCard=function(mid,nc){ const gid=MEMBERS[mid].group, z=nc?ccSize(nc):ccSizeNow(gid); acInit(mid,nc);
  return `<div class="cc3-op">${nc?"":`<input id="acTitle" class="cc3-in" placeholder="演唱會名稱" value="${esc(ui.acTitle||"")}">`}<div id="cseB">${acSetHtml(gid)}</div>
    ${nc?`<button class="btn btn-main btn-block" data-a="acKeep" data-id="${nc.id}">存好歌單</button>`:`<p class="cc3-vn">場館　<b>${CC_VN[z][0]}</b>　${CC_VN[z][1]}</p><button class="btn btn-main btn-block" data-a="acLater">10 分鐘後開演</button><button class="cc3-tx2" data-a="acNow">現在開演</button>`}</div>`; };
const cseSheet=(t,body,ok)=>{ const o=layer.querySelector(".cse-s"), y=o?o.querySelector(".cse-b").scrollTop:0; layer.innerHTML=`<div class="t-modal-w btsh${o?" nm":""}" data-a="tCloseLayer"><div class="t-modal at-m cse-s" role="dialog" aria-label="${t}" data-a="noop"><header class="at-h"><button data-a="tCloseLayer">關閉</button><b>${t}</b>${ok||`<span style="min-width:64px"></span>`}</header><div class="cse-b">${body}</div></div></div>`; layer.querySelector(".cse-b").scrollTop=y; hydrateMedia(layer); };
function cseSongs(){ const gid=MEMBERS[ui.acM].group, L=ui.acL; cseSheet("加歌",acSongsOf(gid).map(s=>{ const n=L.filter(x=>x.sid===s.id).length; return `<button class="cse-o" data-a="cseSA" data-v="${s.id}"><b>${esc(s.title)}</b><span>${n?`已經排 ${n} 次`:ccMin((trackOf(s.id)||{dur:180}).dur)}</span></button>`; }).join("")+`<p class="cse-n">同一首可以排兩次，當安可。</p>`); }
function cseEdit(i){ const x=(ui.acL||[])[i]; if(!x) return; ui.acI=i; const gid=MEMBERS[ui.acM].group, ms=cbMids(gid), cov=x.sid&&albCov(gid,(songOf(x.sid)||{}).title), O=[["",x.tk?"誰說話拍誰":"成員輪播"],...(cov?[["cov","專輯封面"]]:[]),...(ms.length>1?ms.map(m=>["m:"+m,`一直拍 ${artName(m,"feed")}`]):[])], cur=x.scr||"";
  cseSheet(esc(ccItN(x)),`${x.tk&&ccAcRun()?`<p class="cse-n">長度看大家寫多少，開了之後每個人打自己要說的話。</p>`:x.tk?`<h4>多久</h4><div class="cse-c">${CC_TK.map(s=>`<button class="${x.tk===s?"on":""}" data-a="cseK" data-v="${s}">${s/60} 分</button>`).join("")}</div>`:`<h4>粉絲</h4><div class="cse-c"><button class="${x.ch!==0?"on":""}" data-a="cseCh" data-v="1">跟著應援</button><button class="${x.ch===0?"on":""}" data-a="cseCh" data-v="0">只聽</button></div>`}
    ${!x.tk&&ccMs(gid).length>1&&ccAcRun()?`<h4>燈光、彩帶誰負責</h4><div class="cse-c ccr-lw">${ccMs(gid).map(m=>`<button class="${(x.ld||"")===m?"on":""}" data-a="cseLd" data-v="${m}">${esc(artName(m,"feed"))}</button>`).join("")}</div>`:""}<h4>大螢幕</h4>${O.map(([v,l])=>`<button class="cse-o ${cur===v?"on":""}" data-a="cseV" data-v="${v}"><b>${esc(l)}</b><i></i></button>`).join("")}<label class="cse-o ${cur[0]==="p"?"on":""}"><b>${cur[0]==="p"?"自己的照片　點這裡換":"放一張自己的照片"}</b>${cur[0]==="p"?`<img data-mid="${esc(cur.slice(2))}" alt="">`:""}<i></i><input type="file" accept="image/*" id="cseP" hidden></label>
    <button class="cse-rm" data-a="cseX">從歌單拿掉</button>`); }
document.addEventListener("change",async e=>{ if(e.target.id!=="cseP") return; const f=e.target.files&&e.target.files[0], x=(ui.acL||[])[ui.acI]; if(!f||!x) return; try{ const r=await cfUp(f,"ccs"); x.scr="p:"+r.id; if(layer.querySelector(".cse-s")) cseEdit(ui.acL.indexOf(x)); acPaint(); }catch(err){ toast("這張照片讀不出來"); } });
/* 換順序：按住左邊兩條線拖 */
{ let d=null; const end=()=>{ if(!d) return; const o=d; d=null; o.box.classList.remove("drag"); if(o.to!==o.i){ const x=ui.acL.splice(o.i,1)[0]; ui.acL.splice(o.to,0,x); } acPaint(); };
  document.addEventListener("pointerdown",e=>{ const h=e.target.closest&&e.target.closest(".cse-h"); if(!h) return; e.preventDefault(); const r=h.parentElement, box=r.parentElement, R=[...box.children], i=R.indexOf(r); d={r,box,R,i,to:i,y:e.clientY,h:r.offsetHeight,k:box.getBoundingClientRect().width/box.offsetWidth||1}; box.classList.add("drag"); r.classList.add("up"); },{passive:false});
  document.addEventListener("pointermove",e=>{ if(!d) return; if(!d.r.isConnected){ d=null; return; } const dy=Math.max(-d.i*d.h,Math.min((d.R.length-1-d.i)*d.h,(e.clientY-d.y)/d.k)); d.to=Math.max(0,Math.min(d.R.length-1,d.i+Math.round(dy/d.h))); d.r.style.transform=`translateY(${dy}px)`; d.R.forEach((x,j)=>{ if(x===d.r) return; x.style.transform=j>d.i&&j<=d.to?`translateY(${-d.h}px)`:j<d.i&&j>=d.to?`translateY(${d.h}px)`:""; }); });
  document.addEventListener("pointerup",end); document.addEventListener("pointercancel",end); document.addEventListener("touchmove",e=>{ if(d||e.target.closest&&e.target.closest(".cse-h")) e.preventDefault(); },{passive:false}); }
const acClean=()=>(ui.acL||[]).map(x=>x.tk?{tk:x.tk,...(x.scr?{scr:x.scr}:{})}:{sid:x.sid,ch:x.ch===0?0:1,...(x.scr?{scr:x.scr}:{}),...(x.ld?{ld:x.ld}:{}),...(x.rp?{rp:x.rp}:{})}).map((x,i)=>({...x,u:(ui.acL[i]||{}).u||(ui.acL[i].u=ccU())}));
function acBad(L){ if(!L.some(x=>x.sid)){ toast("至少要有 1 首歌"); return true; } if(ccSetLen(L)>CC_MAX){ toast("超過 30 分了，先拿掉一些"); return true; } return false; }
async function acKeep(id){ const L=acClean(); if(acBad(L)) return; { const r=getConcerts().find(x=>x.id===id); if(r&&r.run) ccLdFill(r.gid,L); } const ok=await mkEdit(K.concerts,v=>{ v=(v||[]).slice(); const i=v.findIndex(x=>x.id===id); if(i<0||v[i].ended||v[i].startTs<=Date.now()) return false; const c=v[i]=Object.assign({},v[i]), O=c.setlist||[], W=c.words, use=new Set();
    if(W){ const N=W.end!=null?{end:W.end}:{}; L.forEach((x,j)=>{ const k=O.findIndex((y,q)=>!use.has(q)&&x.sid&&y.sid===x.sid); if(k>=0){ use.add(k); if(W[k]!=null) N[j]=W[k]; } }); c.words=N; }
    c.setlist=L; c.nIa=L.length; c.endTs=Math.max(c.endTs,c.startTs+ccSetLen(L)*1000+15*60e3); return {v}; }).catch(()=>null);
  if(ok===null) toast("沒存到，再試一次"); else if(!ok) toast("已經開演，不能改了"); else { toast("歌單存好了"); lsRerender(); } }
function acGo(later){ acSave(); const title=(ui.acTitle||"").trim(), mid=session().member, L=acClean(); if(!title){ toast("先填演唱會名稱"); return; } if(acBad(L)) return; const gid=MEMBERS[mid].group; if(L.some(x=>x.sid==="demo")){ ui.rgDemoG=gid; trackBuffer("demo"); }
  const r=concertCreate({gid,title,startTs:later?Date.now()+600000:Date.now()-1000,mins:Math.ceil(ccSetLen(L)/60)+15,host:mid,setlist:L,nIa:L.length}); if(r.err){ toast(r.err); return; } try{ localStorage.removeItem(CC_DR); }catch(e){} ui.acK=null; ui.acL=null; ui.acTitle=""; concertTick(); render(); if(later) toast("排好了，10 分鐘後開演"); else setTimeout(artStageOn,120); }

/* ---------- 現場：說話時間 ---------- */
async function ccTalkSet(more){ const c=curConcert(), tl=c&&ccTimeline(c); if(!tl||!tl.talk||!stCan()) return; const i=tl.i, at=tl.talk.at, f=x=>{ const L=x.setlist.map(y=>Object.assign({},y)); if(!L[i]||!L[i].tk) return false; if(more){ L[i].tk+=60; x.endTs+=60e3; } else L[i].tk=Math.max(1,Math.ceil((Date.now()-at)/1000)+4); x.setlist=L; return true; };
  if(c.demo){ f(c); stRefresh(); return; } const ok=await mkEdit(K.concerts,v=>{ v=(v||[]).slice(); const j=v.findIndex(x=>x.id===c.id); if(j<0) return false; v[j]=Object.assign({},v[j]); return f(v[j])?{v}:false; }).catch(()=>false); if(!ok){ toast("沒送出去，再按一次"); return; } ccNudge(); stRefresh(); if(!more) toast("4 秒後接下一首"); }
const _stDk=stDockHtml; stDockHtml=function(){ const h=_stDk(); if(!h) return h; const c=curConcert(), tl=c&&ccTimeline(c); return tl&&tl.talk?h.replace('<nav class="cc3-ft">','<div class="cc3-tk"><button data-a="ccTkEnd">說完了</button><button data-a="ccTkMore">多講 1 分</button></div><nav class="cc3-ft">'):h; };

/* ---------- 紀錄：現場改了什麼、說了什麼 ---------- */
const CCR={q:[],t:0};
function ccRec(o){ const c=liveConcert(); if(!c||c.demo||sbxOn()) return; CCR.q.push([c.id,Date.now(),o]); if(!CCR.t) CCR.t=setTimeout(ccRecGo,2500); }
async function ccRecGo(){ CCR.t=0; const q=CCR.q.splice(0); if(!q.length) return; try{ await mkEdit(CC_LOG,v=>{ v=Object.assign({},v||{}); q.forEach(([id,t,o])=>{ const r=v[id]=v[id]?{ts:v[id].ts,L:v[id].L.slice()}:{ts:t,L:[]}; if(r.L.length<CC_LOGN||!o.c) r.L.push([t,o]); if(r.L.length>CC_LOGN+100) r.L.shift(); }); const ks=Object.keys(v).sort((a,b)=>v[b].ts-v[a].ts); ks.slice(CC_KEEP).forEach(k=>delete v[k]); return {v}; }); }catch(e){ CCR.q.unshift(...q); if(CCR.q.length<120) CCR.t=setTimeout(ccRecGo,8000); } }
const _lsCtl9=lsCtl; lsCtl=function(p){ _lsCtl9(p); try{ ccRec(p); }catch(e){} };
const ccLogOf=id=>((S.get(CC_LOG,{})||{})[id]||{}).L||[];

/* ---------- 散場重看 ---------- */
const ccReLen=c=>{ if(c.run) return ccRunLen(c); const real=(c.endTs-c.startTs)/1000; return c.setlist&&c.setlist.length?Math.min(ccSetLen(c.setlist)+20,real):real; };
function ccReList(gid,fan){ const n=Date.now(), T=fan?myTix():null; return getConcerts().filter(c=>c.gid===gid&&(c.ended||c.endTs<=n)&&c.startTs<n&&ccReLen(c)>=60&&((c.setlist||[]).some(x=>x.sid&&trackOf(x.sid))||ccLogOf(c.id).some(x=>x[1].play&&x[1].play.sid))&&(!T||!c.stop||c.run||T[c.stop])).sort((a,b)=>b.startTs-a.startTs).slice(0,6); }
function ccReHtml(gid,fan){ const L=ccReList(gid,fan); return L.length?`<div class="la-re"><h3>散場重看</h3>${L.map(c=>`<button data-a="ccRe" data-id="${c.id}"><span><b>${esc(c.title)}</b><small>${laDay(c.startTs)}　${Math.max(1,Math.round(ccReLen(c)/60))} 分</small></span><i><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></i></button>`).join("")}</div>`:""; }
/* 把當時的紀錄照重看的時間再放一次 */
function ccReCtl(c){ const n=Date.now(), sh=c.startTs-c.reAt, o={}; for(const [t,p] of c.reL){ if(t+sh>n) break; if(p.c) continue; const q=Object.assign({},p); if(q.say) q.say=Object.assign({},q.say,{ts:q.say.ts+sh}); if(q.cmd) q.cmd=Object.assign({},q.cmd,{ts:q.cmd.ts+sh,until:q.cmd.until+sh},q.cmd.type==="mission"?{type:"wave"}:{}); if(q.fxTs) q.fxTs+=sh; if(q.fx&&!q.fxTs) q.fxTs=t+sh; if(q.play) q.play=Object.assign({},q.play,{at:q.play.at+sh}); Object.assign(o,q); } return o; }
function ccReplay(id,from){ const c=getConcerts().find(x=>x.id===id); if(!c) return; if(c.run){ ccRunOn(id); return; } if(liveConcert()){ toast("現在有演唱會，結束後再看"); return; } const n=Date.now()+(from?1200:3500), len=ccReLen(c), seat=ccMySeat(c)||"floor"; audioUnlock();
  ui.lsDemo={id:"re_"+c.id,demo:true,re:c.id,reAt:c.startTs,reL:ccLogOf(c.id),gid:c.gid,title:c.title,startTs:n-(from||0)*1000,endTs:n-(from||0)*1000+len*1000+22e3,setlist:c.setlist,nIa:0,words:c.words,size:ccSize(c),tour:c.tour,stop:c.stop}; ui.ccDemoSeat=ui.ccDemoSeat&&from!=null?ui.ccDemoSeat:seat; CC.reT=Date.now(); concertOn(); }
function ccReSongs(){ const c=ui.lsDemo, box=ccOn(); if(!c||!c.re||!box) return; let t=0; const end=(c.endTs-c.startTs)/1000-25; const tl=ccTimeline(c), J=(c.setlist||[]).map((x,i)=>{ const a=t; t+=ccItDur(x)/1000; return i&&a>=end?"":`<button class="${tl&&tl.i===i?"on":""}" data-a="ccReJ" data-v="${a}"><b>${esc(ccItN(x))}</b><span>${ccMin(a)}</span></button>`; }); if(!J.length){ const L=c.reL.filter(x=>x[1].play&&x[1].play.sid); L.forEach(x=>J.push(`<button data-a="ccReJ" data-v="${Math.max(0,(x[1].play.at-c.reAt)/1000-1)}"><b>${esc(ccItN(x[1].play))}</b><span>${ccMin(Math.max(0,(x[1].play.at-c.reAt)/1000))}</span></button>`)); }
  const w=document.createElement("div"); w.className="st-shw"; w.dataset.a="ccReC"; w.innerHTML=`<div class="st-sh ccre-l" data-a="noop">${J.join("")}</div>`; box.appendChild(w); requestAnimationFrame(()=>w.classList.add("open")); }
/* 跳到某一段：把開演時間往前挪 */
function ccReJump(s){ const c=ui.lsDemo; if(!c||!c.re) return; const len=c.endTs-c.startTs, w=layer.querySelector(".st-shw"); if(w) w.remove(); if(CC.au) CC.au.sum=true; c.startTs=Date.now()+1200-s*1000; c.endTs=c.startTs+len; CC.reT=Date.now()+1200; CC.fin=0; CC.fin0=0; const e=document.getElementById("ccSum"); if(e) e.classList.remove("on"); ccBeat(); }
/* 留言照時間飄出來；真的有人開演唱會了就先離開 */
setInterval(()=>{ const c=ui.lsDemo; if(!c||!c.re||!ccOn()) return; if(liveConcert()){ concertOff(); toast("有演唱會開演了，重看先停在這裡"); return; } const n=Date.now(), sh=c.startTs-c.reAt, a=CC.reT||n; CC.reT=Math.max(a,n); if(n<=a) return; c.reL.forEach(([t,p])=>{ if(p.c&&t+sh>a&&t+sh<=n&&!muteState("fan:"+(p.c[2]||""))) ccLog(p.c[0],p.c[1]); }); },500);
const _ccOffR=concertOff; concertOff=function(){ const re=ui.lsDemo&&ui.lsDemo.re; const r=_ccOffR.apply(this,arguments); if(re) ui.chantBest=0; return r; };

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a, v=t.dataset.v, x=(ui.acL||[])[ui.acI];
  if(a==="cseS"){ acSave(); cseSongs(); } else if(a==="cseSA"){ ui.acL.push({sid:v,ch:1}); cseSongs(); acPaint(); }
  else if(a==="cseT"){ ui.acL.push({tk:120}); acPaint(); cseEdit(ui.acL.length-1); }
  else if(a==="cseE") { acSave(); cseEdit(+v); }
  else if(a==="cseK"&&x){ x.tk=+v; cseEdit(ui.acI); acPaint(); } else if(a==="cseCh"&&x){ x.ch=+v; cseEdit(ui.acI); acPaint(); } else if(a==="cseV"&&x){ if(v) x.scr=v; else delete x.scr; cseEdit(ui.acI); acPaint(); }
  else if(a==="cseX"&&x){ ui.acL.splice(ui.acI,1); layer.innerHTML=""; acPaint(); }
  else if(a==="acKeep"){ if(!t._b){ t._b=1; acKeep(t.dataset.id).finally(()=>{ t._b=0; }); } } else if(a==="acLater"||a==="acNow") acGo(a==="acLater");
  else if(a==="ccTkEnd") ccTalkSet(false); else if(a==="ccTkMore") ccTalkSet(true);
  else if(a==="ccRe") ccReplay(t.dataset.id); else if(a==="ccReS") ccReSongs(); else if(a==="ccReJ") ccReJump(+v); else if(a==="ccReC"&&e.target===t) t.remove(); });
