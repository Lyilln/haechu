/* 12/28 她：短局的道具（只有 r.qk 的桌）。每人開場偷偷拿一個，整場用一次，只能白天用。
   名字和圖都是她定的：分身香水、全身而退、封口費、提線木偶、素人爆料。
   r.it＝誰拿到什麼、r.iu＝誰用過了、r.ir＝用過的紀錄（結束後才看得到） */
const QI={
  perf:["分身香水","用別人的名字發一句話，隔天早上才公布是假的","噴上去"],
  door:["全身而退","今晚爆料組動不了你","從後門走"],
  hush:["封口費","選一個人，他今天不能再說話，但還是可以投票","付錢"],
  pupp:["提線木偶","偷偷決定某個人今天投給誰","拉線"],
  leak:["素人爆料","匿名寫一句話，在全場的畫面炸開","發出去"]};
const qiImg=k=>`co/vs/ww/it/${k}.webp?v=1`;
const qiPre=()=>{ if(!qiPre.d){ qiPre.d=1; Object.keys(QI).forEach(k=>{ const i=new Image(); i.src=qiImg(k); }); } };
function qiDeal(r){ let P=[]; r.it={}; r.iu={}; r.ir=[]; const mix=L=>L.sort(()=>Math.random()-.5), U=wwU(r); mix(U.filter(u=>!qgBotU(u))).concat(mix(U.filter(qgBotU))).forEach(u=>{ if(!P.length) P=mix(Object.keys(QI)); r.it[u]=P.pop(); }); if(r.wit&&U.filter(u=>!qgBotU(u)).length===1) r.it[U.find(u=>!qgBotU(u))]=r.wit; }
const qiHas=(r,me)=>r.qk&&r.it&&r.it[me]&&!(r.iu||{})[me]?r.it[me]:"";
const qiCan=(r,me)=>!!(qiHas(r,me)&&r.st==="on"&&r.ph==="day"&&!r.lw&&!r.gs&&r.alive[me]);
const qiMute=(r,u)=>!!(r.qk&&r.hush&&r.hush.d===r.day&&r.ph==="day"&&!r.gs&&!r.lw&&r.hush.u.includes(u));
/* 真的用掉（玩家和電腦共用）；不能用就回一句原因 */
function qiDo(r,me,o,now){ const k=qiHas(r,me); if(!qiCan(r,me)) return "現在不能用"; const t=o.t, ok=t&&r.alive[t], tx=String(o.tx||"").replace(/\s+/g," ").trim().slice(0,40); let rec="";
  if((k==="perf"||k==="leak")&&!tx) return "先寫一句話"; if(k==="perf"||k==="leak"){ const b=qgBlock(r,me,tx); if(b) return b; }
  if((k==="perf"||k==="hush"||k==="pupp")&&(!ok||(t===me&&k!=="pupp"))) return "先選一個人";
  if(k==="perf"){ if(qiMute(r,t)) return "他今天不能說話，換一個人"; r.ch=(r.ch||[]).concat({u:t,n:wwNm(r,t),t:tx,c:"pub",ts:now,fk:1}).slice(-300); (r.fk=r.fk||[]).push({d:r.day,u:t,t:tx}); rec=`用 ${wwNm(r,t)} 的名字說「${tx}」`; }
  else if(k==="door"){ if(r.day>=QG_DAYS) return "今天是最後一天，晚上不會有人被爆料了"; (r.safe=r.safe||{})[me]=r.day+1; rec=`第 ${r.day+1} 晚全身而退`; }
  else if(k==="hush"){ if(qiMute(r,t)) return "他已經收過封口費了"; if(!r.hush||r.hush.d!==r.day) r.hush={d:r.day,u:[]}; r.hush.u.push(t); wwLog(r,`${wwNm(r,t)} 收了封口費，今天不能再說話`); rec=`讓 ${wwNm(r,t)} 閉嘴`; }
  else if(k==="pupp"){ if(!o.t2||!r.alive[o.t2]||o.t2===t) return "再選他要投給誰"; (r.pup=r.pup||[]).push({d:r.day,u:t,t:o.t2}); rec=`讓 ${wwNm(r,t)} 投給 ${wwNm(r,o.t2)}`; }
  else if(k==="leak"){ r.leak={id:now,d:r.day,t:tx,ts:now}; wwLog(r,`素人爆料：「${tx}」`); rec=`爆料「${tx}」`; }
  r.iu[me]=r.day; (r.ir=r.ir||[]).push({d:r.day,u:me,k,t:rec}); return ""; }
/* 投票開出來之前：木偶拉的線生效 */
function qiVote(r){ const L=(r.pup||[]).filter(p=>p.d===r.day&&!p.x&&r.alive[p.u]&&r.alive[p.t]&&!r.rev[p.u]); L.forEach(p=>{ p.x=1; (r.v=r.v||{})[p.u]=p.t; (r.vt=r.vt||{})[p.u]=Date.now(); }); if(L.length) wwLog(r,"今天有人的票被提線木偶動過"); }
/* 天亮：公布昨天哪一句是假的 */
function qiDawn(r){ fbDraw(r); (r.fk||[]).filter(f=>!f.x).forEach(f=>{ f.x=1; wwLog(r,`昨天 ${wwNm(r,f.u)} 說的「${f.t}」是假的，有人用了分身香水`); }); }
/* 電腦偶爾也會用（一天最多一個，代玩的人不會亂用他的道具） */
function qiBot(r,now){ const B=r.bt, d=r.day; if(!r.it||B.ib===d||now-r.at<14e3) return false; B.ib=d; if(Math.random()<.45) return false; const A=wwAl(r), L=A.filter(u=>qgBotU(u)&&qiHas(r,u)&&!(r.it[u]==="door"&&d>=QG_DAYS)); if(!L.length) return false; const u=wwRnd1(L), k=r.it[u], w=wwWolf(r,u), O=A.filter(x=>x!==u&&!(w&&wwWolf(r,x))), t=wwRnd1(O), o={t};
  if(k==="perf"){ const n=wwSeatN(r,wwRnd1(O.filter(x=>x!==t))||t); o.tx=wwRnd1([`我覺得 ${n} 號怪怪的`,"好啦其實我有點心虛",`今天投 ${n} 號吧`]); } else if(k==="leak"){ const n=wwSeatN(r,t); o.tx=wwRnd1([`我看到 ${n} 號昨晚跟記者講電話`,`${n} 號根本在演`,"有人在偷偷錄音，小心一點"]); } else if(k==="pupp") o.t2=wwRnd1(O.filter(x=>x!==t));
  return !qiDo(r,u,o,now); }

/* ---------- 畫面 ---------- */
const qiBtn=(r,me)=>qiCan(r,me)?`<button class="qi-b" data-a="qiOpen" aria-label="用道具 ${QI[r.it[me]][0]}"><img src="${qiImg(r.it[me])}" alt=""><span>${QI[r.it[me]][0]}</span></button>`:"";
const qiMuteBar=()=>`<div class="qi-mu"><img src="${qiImg("hush")}" alt=""><span>你收了封口費，今天不能再說話<br>還是可以投票</span></div>`;
/* 每件事每支手機只跳一次 */
function qiOnce(key){ const k0="hc_ww_it"; let o={}; try{ o=JSON.parse(localStorage.getItem(k0)||"{}")||{}; }catch(e){} if(o[key]) return false; o[key]=Date.now(); Object.keys(o).forEach(x=>{ if(Date.now()-o[x]>6048e5) delete o[x]; }); try{ localStorage.setItem(k0,JSON.stringify(o)); }catch(e){} return true; }
function qiPop(k,html,ms){ const o=document.getElementById("qiPop"); if(o) o.remove(); const el=document.createElement("div"); el.id="qiPop"; el.className="qi-p "+k; const im=`<img src="${qiImg(k)}" alt="">`; el.innerHTML=`<div class="qi-o"><i></i>${k==="perf"?im+im:im}</div><div class="qi-t">${html}</div>`; document.body.appendChild(el); const bye=()=>{ if(el._x) return; el._x=1; el.classList.add("bye"); setTimeout(()=>el.remove(),350); }; setTimeout(()=>{ el.onclick=bye; },500); setTimeout(bye,ms||2600); }
function qiShow(r){ const me=wwMe(), k=qiHas(r,me); if(!k||r.st!=="on"||document.getElementById("wwRv")||!r.alive[me]) return; let s={}; try{ s=JSON.parse(localStorage.getItem("hc_ww_seen")||"{}")||{}; }catch(e){} if(!s[r.id]||!qiOnce(r.id+":get")) return;
  const el=document.createElement("div"); el.id="wwRv"; el.className="ww-rv"; el.innerHTML=`<div class="ww-rvi"><small>你偷偷拿到一個道具</small><div class="qi-g"><i></i><img src="${qiImg(k)}" alt=""></div><div class="ww-rvt"><b>${QI[k][0]}</b><p>${QI[k][1]}</p></div><button class="wwg-btn">收好</button><p class="ww-sm">整場只能用一次，白天才能用</p></div>`;
  document.body.appendChild(el); setTimeout(()=>el.classList.add("in"),30); el.querySelector("button").onclick=()=>{ el.classList.remove("in"); setTimeout(()=>el.remove(),350); }; }
function qiCheck(r){ if(!r.qk||!r.it||wwRid()!==r.id) return; qiPre(); qiShow(r); if(document.getElementById("wwRv")||r.st!=="on"||r.ph!=="day") return; const me=wwMe(), l=r.leak;
  if(qiMute(r,me)&&qiOnce(`${r.id}:h${r.day}`)) qiPop("hush","<b>你收了封口費</b><p>今天不能再說話，還是可以投票</p>",3200);
  else if(l&&l.d===r.day&&Date.now()-l.ts<9e4&&!document.getElementById("qiPop")&&qiOnce(`${r.id}:l${l.id}`)) qiPop("leak",`<b>素人爆料</b><p class="q">「${esc(l.t)}」</p>`,4600); }
/* 用道具的框 */
function qiSheet(){ const r=wwGet(wwRid()), me=wwMe(); if(!r||!qiCan(r,me)) return; const k=r.it[me], D=ui.qiD=ui.qiD&&ui.qiD.id===r.id?ui.qiD:{id:r.id}, o=document.getElementById("wwSheet"), ta=document.getElementById("wwMail"), tx=ta&&o&&o._qi?ta.value:D.tx||"", el=o&&o._qi?o:document.createElement("div"); el._qi=1; el.id="wwSheet"; el.className="ww-sh"; D.tx=tx;
  const row=(key,L,h)=>`<p class="qi-h">${h}</p><div class="qi-l">${L.map(u=>`<button class="${D[key]===u?"on":""}" data-a="qiSel" data-k="${key}" data-u="${esc(u)}"><i>${wwSeatN(r,u)}</i>${esc(wwNm(r,u))}</button>`).join("")}</div>`, A=wwAl(r), O=A.filter(u=>u!==me);
  el.innerHTML=`<div class="ww-shc ww-ml qi-s"><img src="${qiImg(k)}" alt=""><h3>${QI[k][0]}</h3><p>${QI[k][1]}</p>
    ${k==="perf"?row("t",O,"用誰的名字"):k==="hush"?row("t",O,"要誰閉嘴"):k==="pupp"?row("t",A,"動誰的票")+(D.t?row("t2",A.filter(u=>u!==D.t),`讓 ${esc(wwNm(r,D.t))} 投給誰`):""):""}
    ${k==="perf"||k==="leak"?`<div class="ww-mlp"><textarea id="wwMail" rows="2" maxlength="40" placeholder="${k==="perf"?"他會說什麼？":"寫一句大家都會嚇到的話"}">${esc(tx)}</textarea><small id="wwMlN">${tx.length} / 40</small></div>`:""}
    <button class="wwg-btn" data-a="qiUse">${QI[k][2]}</button><p class="n">整場只能用一次</p></div>`; if(!el.parentNode){ if(o) o.remove(); document.body.appendChild(el); } }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='qi']"); if(!t||!wwRS()) return; const a=t.dataset.a, id=wwRid(), me=wwMe();
  if(a==="qiOpen"){ ui.qiD=null; qiSheet(); }
  else if(a==="qiSel"){ const D=ui.qiD, k=t.dataset.k, sc=document.querySelector("#wwSheet .ww-shc"), y=sc?sc.scrollTop:0; D[k]=t.dataset.u; if(k==="t"&&D.t2===D.t) D.t2=null; qiSheet(); const s2=document.querySelector("#wwSheet .ww-shc"); if(s2) s2.scrollTop=k==="t2"||D.t2===undefined&&k==="t"&&document.querySelector('.qi-l+.qi-h')?1e5:y; }
  else if(a==="qiUse"){ if(t._b) return; const D=ui.qiD||{}, ta=document.getElementById("wwMail"), o={t:D.t,t2:D.t2,tx:ta?ta.value:""}, r0=wwGet(id); if(!r0) return; const k=qiHas(r0,me), er=qiDo(JSON.parse(JSON.stringify(r0)),me,o,Date.now()); if(er){ toast(er); return; } t._b=1;
    if(k==="leak"&&r0.leak) qiOnce(id+":l"+r0.leak.id); wwEdit(id,r=>{ if(!r) return false; if(r.auto) delete r.auto[me]; return qiDo(r,me,o,Date.now())?false:r; }).then(ok=>{ t._b=0; if(!ok){ toast("沒送出，再試一次"); return; } ui.qiD=null; const w=document.getElementById("wwSheet"); if(w) w.remove(); if(k!=="leak") qiPop(k,`<b>${QI[k][0]}</b><p>${{perf:"他剛剛「說」了一句話",door:"今晚沒有人找得到你",hush:`${esc(wwNm(r0,o.t))} 今天不能再說話了`,pupp:`${esc(wwNm(r0,o.t))} 的票會投給 ${esc(wwNm(r0,o.t2))}`}[k]}</p>`); }); } });
/* 結束後的紀錄：誰用了什麼 */
const qiLogHtml=r=>r&&r.st==="done"&&(r.ir||[]).length?`<h4 class="qi-lh">誰用了道具</h4>${r.ir.map(x=>`<p class="ww-lg"><em>第 ${x.d} 天</em>${esc(wwNm(r,x.u))}・${QI[x.k][0]}：${esc(x.t)}</p>`).join("")}<h4 class="qi-lh">整場經過</h4>`:"";
const QI_HOW=["道具","",Object.keys(QI).map(k=>[QI[k][0],QI[k][1]])];
