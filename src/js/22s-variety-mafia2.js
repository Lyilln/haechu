/* 12/25 驚人的星期六（臥底）照她點頭的樣圖重做：
   ① 看詞、寫提示（詞直接顯示，別人的手機本來就看不到）② 看大家的提示、投臥底
   ③ 新玩法「最後機會」：臥底被票出來後，可以猜一次大家的詞，猜中就翻盤（臥底贏）
   粉絲：大家交完提示後看得到提示（看不到詞）、押誰是臥底；投票結束到收工之間不公開被抓的人（留給播出） */
const MAF_LC=12*36e5;   // 最後機會：投完票後 12 小時內要猜（不超過這集結束）
function mafTop(ep){ const V=ep.maf.vote||{}, c={}; ep.mids.forEach(m=>c[m]=0); Object.values(V).forEach(t=>{ if(t in c) c[t]++; }); const mx=Math.max(0,...Object.values(c)), T=ep.mids.filter(m=>c[m]===mx&&mx>0); return {c,top:T.length===1?T[0]:null}; }
const mafCaught=ep=>mafTop(ep).top===ep.maf.spy;
const mafLcDl=ep=>Math.min(ep.end,Math.max(ep.ts,...Object.values(ep.maf.vt||{}))+MAF_LC);
const mafLcOpen=ep=>ep.st==="on"&&mafAllVoted(ep)&&mafCaught(ep)&&ep.maf.guess==null&&Date.now()<mafLcDl(ep);
const mafGuessOk=ep=>ep.maf.guess!=null&&vsNorm(ep.maf.guess)===vsNorm(ep.maf.pair[0]);
/* 存檔：只改這一集的 maf（跟地球娛樂室一樣，不整份蓋掉） */
function mafSave(id,fn){ if(String(id).startsWith("demo_")){ const ep=vsGet(id); if(ep){ fn(ep); vsPut(ep); vsCheck(ep); } return; }
  const ep0=vsGet(id); if(ep0){ fn(ep0); try{ hbWriteLocal(VS_KEY,(S.get(VS_KEY,[])||[]).map(e=>e&&e.id===id?ep0:e)); }catch(e){} }
  mkEdit(VS_KEY,v=>{ const L=(v||[]).slice(), i=L.findIndex(e=>e&&e.id===id); if(i<0) return false; const e=JSON.parse(JSON.stringify(L[i])); if(!e.maf||e.st!=="on") return false; if(fn(e)===false) return false; L[i]=e; return {v:L}; }).then(()=>{ const e=vsGet(id); if(e) vsCheck(e); }).catch(()=>toast("沒送出，再試一次")); }
function mafHero(ep,big,me){ const on=ep.st==="on"; return `<div class="ea-hero maf-h${big?"":" s"}"><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><button class="ea-i" data-a="mafInfo" aria-label="玩法">ⓘ</button>
  <div class="ea-ttl"><div class="ea-ep">${on?`<i></i>${me?"錄影中":"播出中"}`:"已播出"} · ${esc(ep.title)}</div><h1>驚人的星期六</h1></div></div>`; }
const mafStep=n=>`<div class="maf2-st">${[1,2,3].map(i=>`<span class="${i<=n?"on":""}"></span>`).join("")}</div>`;
const mafPlate=(ep,m,o={})=>`<${o.act?"button":"div"} class="maf2-pl${o.sel?" sel":""}${o.spy?" spy":""}" ${o.act||""}>${o.sel?`<span class="maf2-stamp">臥底？</span>`:""}${o.spy?`<span class="maf2-stamp red">臥底</span>`:""}<span class="h">${eaAvS(m,34)}<b>${esc(vsName(m))}</b></span>${o.me?`<span class="me">我</span>`:""}
  <span class="scr">${o.word?`<em>${esc(o.word)}</em>`:""}${ep.maf.hint[m]?esc(ep.maf.hint[m]):`<small>沒交提示</small>`}</span>${o.votes!=null?`<span class="vt">${o.votes} 票</span>`:""}</${o.act?"button":"div"}>`;
function mafPage(ep,mid){ const me=mid&&ep.mids.includes(mid)?mid:null, M=ep.maf, on=ep.st==="on", st=on?(mafLcOpen(ep)?"last":mafStage(ep)):"done", n=ep.mids.filter(m=>M.hint[m]).length;
  const ring=`<div class="maf2-who">${ep.mids.filter(m=>m!==me).map(m=>`<span class="${(st==="hint"?M.hint[m]:M.vote[m])?"ok":""}">${eaAvS(m,40)}<small>${esc(vsName(m))}</small></span>`).join("")}</div>`;
  let body="";
  if(st==="done"){ const r=ep.res||{}, {c}=mafTop(ep);
    body=`<div class="ea-res maf2-res"><div class="maf2-big">${r.flip?"臥底猜中詞，翻盤了！":r.caught?"臥底被抓到了！":"臥底騙過大家了！"}</div><div class="maf2-ws"><span>大家的詞<b>${esc(M.pair[0])}</b></span><span>臥底的詞<b>${esc(M.pair[1])}</b></span></div>
      ${M.guess!=null?`<p class="maf2-gs">${esc(vsName(M.spy))} 猜「${esc(M.guess)}」</p>`:""}</div>
      <div class="maf2-desk">${ep.mids.map(m=>mafPlate(ep,m,{spy:m===M.spy,votes:c[m]||0})).join("")}</div>
      <button class="ea-cta maf2-air" data-a="vsAir" data-id="${ep.id}">▶ 看這集播出</button>${!me?mafMyBet(ep):""}`; }
  else if(me){
    if(st==="hint"&&!M.hint[me]) body=`${mafStep(1)}<div class="ea-sec">寫提示</div><div class="maf2-word"><small>你的詞</small><b>${esc(mafWord(ep,me))}</b></div>
      <input id="mafHint" class="maf2-in" maxlength="20" autocomplete="off" placeholder="寫一句提示，不能說到詞" value="${esc((ui.mafH||{})[ep.id]||"")}"><div class="maf2-cnt"><span id="mafCnt">${((ui.mafH||{})[ep.id]||"").length}</span> / 20</div>
      <button class="ea-cta maf2-go" data-a="mafHint2" data-id="${ep.id}">送出提示</button>${ring}`;
    else if(st==="hint") body=`${mafStep(1)}<div class="ea-sec">寫提示</div><div class="maf2-word"><small>你的詞</small><b>${esc(mafWord(ep,me))}</b><span class="mine">你的提示：${esc(M.hint[me])}</span></div><p class="maf2-wait">等大家交提示 ${n}/${ep.mids.length}</p>${ring}`;
    else if(st==="vote"){ const d=ui.mafV&&ui.mafV.id===ep.id?ui.mafV.t:"", my=M.vote[me];
      body=`${mafStep(2)}<div class="ea-sec">誰是臥底？<span class="maf2-mw">你的詞：${esc(mafWord(ep,me))}</span></div><div class="maf2-desk">${ep.mids.map(m=>mafPlate(ep,m,{me:m===me,sel:(my||d)===m,act:!my&&m!==me?`data-a="mafPick2" data-id="${ep.id}" data-v="${m}"`:""})).join("")}</div>
      ${my?`<p class="maf2-wait">等大家投票 ${ep.mids.filter(m=>M.vote[m]).length}/${ep.mids.length}</p>`:`<button class="ea-cta maf2-red" data-a="mafVote2" data-id="${ep.id}" ${d?"":"disabled"}>${d?`投 ${esc(vsName(d))}`:"點一個人"}</button>`}`; }
    else if(st==="last"){ const left=mafLcDl(ep)-Date.now(), pc=Math.max(0,Math.min(100,left/MAF_LC*100));
      if(me===M.spy) return `<main class="page ea maf2-lc"><div class="maf2-dark"></div><button class="ea-bk" data-a="back" aria-label="返回">${I.back}</button><div class="maf2-lcin">${eaAvS(me,96)}<span class="tag">你被抓到了</span><h2>最後機會<br>猜中大家的詞就翻盤</h2><p>你的詞是「${esc(mafWord(ep,me))}」</p><div class="maf2-tm"><i style="width:${pc}%"></i></div>
        <input id="mafGuess" class="maf2-in" maxlength="12" autocomplete="off" placeholder="大家的詞是…"><button class="ea-cta maf2-red" data-a="mafGuess" data-id="${ep.id}">就是這個</button></div></main>`;
      body=`${mafStep(3)}<div class="maf2-lcb">${eaAvS(M.spy,56)}<b>${esc(vsName(M.spy))} 被抓到了！</b><small>她正在猜你們的詞…猜中就翻盤</small></div><div class="maf2-desk">${ep.mids.map(m=>mafPlate(ep,m,{me:m===me,spy:m===M.spy})).join("")}</div>`; } }
  else { /* 粉絲 */
    if(st==="hint") body=`<div class="ea-sec">來賓正在寫提示</div><p class="maf2-wait l">${n}/${ep.mids.length} 人交了，交完就看得到提示</p>${ring}`;
    else if(st==="last") body=`<div class="ea-sec">大家的提示</div><div class="maf2-desk">${ep.mids.map(m=>mafPlate(ep,m)).join("")}</div><p class="maf2-wait l">投票結束了，收工後播出結果</p>${mafMyBet(ep)}`;
    else body=`<div class="ea-sec">大家的提示</div><div class="maf2-desk">${ep.mids.map(m=>mafPlate(ep,m)).join("")}</div>${mafBet(ep)}`; }
  return `<main class="page ea maf2">${mafHero(ep,st==="hint"||st==="done",me)}${body}${vsDemoBar(ep)}<div style="height:40px"></div></main>`; }
function mafMyBet(ep){ const my=(ep.bets||{})[myEmail()]; if(!my) return ""; const r=ep.res; return `<p class="ea-bnote">你押了 ${fmt(my.n)} 在 ${esc(vsName(my.mid))}${r?`・${my.mid===ep.maf.spy?"猜中了！":"沒猜中"}`:""}</p>`; }
function mafBet(ep){ const em=myEmail(), my=(ep.bets||{})[em], B=Object.values(ep.bets||{}), d=ui.vsBet||{}, n=d.n||VS_BETS[0], pc=m=>B.length?Math.round(B.filter(b=>b.mid===m).length/B.length*100):0;
  return `<div class="ea-sec">你覺得誰是臥底？</div><div class="ea-bet">${ep.mids.map(m=>`<button class="${(my?my.mid:d.mid)===m?"sel":""}" ${my?"disabled":`data-a="vsBetM" data-v="${m}"`}>${eaAvS(m,54)}<b>${esc(vsName(m))}</b><span class="bar"><i style="width:${pc(m)}%"></i></span><small>${pc(m)}%</small></button>`).join("")}</div>
    ${my?mafMyBet(ep):`<div class="ea-amt">${VS_BETS.map(x=>`<button class="${x===n?"on":""}" data-a="vsBetN" data-v="${x}">${fmt(x)}</button>`).join("")}</div><button class="ea-cta" data-a="mafBetGo" data-id="${ep.id}" ${d.mid?"":"disabled"}>${d.mid?`押 ${fmt(n)} 給 ${esc(vsName(d.mid))}`:"選一個人"}</button>`}`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='maf']"); if(!t||!/^maf(Info|Hint2|Pick2|Vote2|Guess|BetGo)$/.test(t.dataset.a)) return; e.stopImmediatePropagation();
  const a=t.dataset.a, id=t.dataset.id, ep=id&&vsGet(id), s=session()||{}, me=(ep&&vsMe(ep))||(String(id).startsWith("demo_")&&ep&&ep.mids[0]);
  if(a==="mafInfo"){ ask("大家拿到同一個詞，只有一個人是臥底，拿到的詞不一樣。\n每人寫一句提示，再投票抓臥底。\n臥底被抓到還能猜一次大家的詞，猜中就翻盤。",()=>{},{ok:"知道了",title:"驚人的星期六"}); return; }
  if(!ep||ep.st!=="on") return;
  if(a==="mafBetGo"){ const d=ui.vsBet||{}; if(mafLcOpen(ep)){ toast("投票結束了"); return; } if(d.mid) vsBet(id,d.mid,d.n||VS_BETS[0]); ui.vsBet=null; render(); return; }
  if(!me||!ep.mids.includes(me)) return;
  if(a==="mafHint2"){ const v=((document.getElementById("mafHint")||{}).value||"").trim(); if(!v){ toast("先寫一句提示"); return; } if(!isAdminAcct()&&typeof banBlock==="function"&&banBlock(v)) return;
    if(vsNorm(v).includes(vsNorm(mafWord(ep,me)))){ toast("不能說到你的詞"); return; }
    ask("送出就不能改了",()=>{ mafSave(id,x=>{ if(x.maf.hint[me]) return false; x.maf.hint[me]=v; }); setTimeout(()=>{ const e=vsGet(id); if(e&&mafHintsDone(e)) e.mids.filter(m=>m!==me).forEach(m=>vsPushMid(e,m,"大家的提示都交了，來投臥底")); render(); },60); },{danger:false,ok:"送出"}); return; }
  if(a==="mafPick2"){ ui.mafV={id,t:t.dataset.v}; render(); return; }
  if(a==="mafVote2"){ const d=ui.mafV||{}; if(d.id!==id||!d.t) return; ask(`投 ${vsName(d.t)}？投了就不能改`,()=>{ const ts=Date.now(); mafSave(id,x=>{ if(x.maf.vote[me]) return false; x.maf.vote[me]=d.t; x.maf.vt={...(x.maf.vt||{}),[me]:ts}; }); ui.mafV=null; setTimeout(()=>render(),30); },{danger:false,ok:"投"}); return; }
  if(a==="mafGuess"){ const v=((document.getElementById("mafGuess")||{}).value||"").trim(); if(!v){ toast("寫下你猜的詞"); return; } if(me!==ep.maf.spy) return;
    ask(`猜「${v}」？只有一次機會`,()=>{ mafSave(id,x=>{ if(x.maf.guess!=null) return false; x.maf.guess=v; }); setTimeout(()=>render(),60); },{danger:false,ok:"就是這個"}); return; }
},true);
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="mafHint"){ const b=document.querySelector('[data-a="mafHint2"]'); if(b) (ui.mafH=ui.mafH||{})[b.dataset.id]=e.target.value; const c=document.getElementById("mafCnt"); if(c) c.textContent=e.target.value.length; } });
