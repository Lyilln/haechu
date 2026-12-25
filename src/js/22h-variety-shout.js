/* 12/3 綜藝・沈默中的吶喊（고요 속의 외침，取代偶像電台）
   來賓排成一排、戴著耳機傳話：第一棒看得到題目，用 8 個字以內「喊」給下一棒（不能喊到題目裡的字）；
   下一棒只看得到上一棒喊的，先猜題目、再喊給下一棒……最後一棒只猜。
   每一棒有自己的時間（整集時間平分），時間到還沒動作就算「沒聽清楚」，下一棒拿到的是再前面那一句。
   粉絲：只看得到最新喊出來的那句，可以跟著猜一次；收工後播出整條傳話鏈。 */
const SH_W=["應援棒","打歌舞台","粉絲簽名會","練習室","拍立得","演唱會","炸雞啤酒","機場時尚","偶像劇","安可","小卡","一位","回歸預告","頒獎典禮","後台","耳返","應援口號","宿舍","經紀人","直播","泡麵","生日咖啡廳","團體照","舞蹈挑戰","自拍"];
const SH_MAX=8;
const shN=s=>String(s||"").replace(/[\s.,，。!！?？~～、:：;；'"「」『』()（）]/g,"").toLowerCase();
const shOk=(ep,g)=>!!g&&shN(g)===shN(ep.rd.w);
function shNew(id,mids,w){ const o=mids.slice().sort((a,b)=>strHash(id+a)-strHash(id+b)); return {w:String(w||"").trim()||SH_W[strHash(id)%SH_W.length],ord:o,h:{},fg:{}}; }
/* 每一棒的期限：整集時間平分 */
const shDl=(ep,i)=>ep.ts+(ep.end-ep.ts)*(i+1)/ep.rd.ord.length;
const shSkip=(ep,i)=>!ep.rd.h[ep.rd.ord[i]]&&Date.now()>shDl(ep,i);
function shTurn(ep){ const O=ep.rd.ord; for(let i=0;i<O.length;i++){ if(ep.rd.h[O[i]]||shSkip(ep,i)) continue; return i; } return -1; }
/* 第 i 棒聽到的：前面最近一句有喊出來的 */
function shHeard(ep,i){ for(let j=i-1;j>=0;j--){ const h=ep.rd.h[ep.rd.ord[j]]; if(h&&(h.t||h.a)) return {by:ep.rd.ord[j],t:h.t||"",a:h.a}; } return null; }
const shStage=ep=>ep.st!=="on"?"done":"relay";
const shNeed=(ep,mid)=>ep.st==="on"&&ep.rd.ord[shTurn(ep)]===mid;
const shOver=ep=>shTurn(ep)<0;
/* 計分：自己猜對 +1、自己喊的被下一個人猜對 +1（第一棒喊得好、最後一棒猜得準都有分） */
function shScore(ep){ const O=ep.rd.ord, H=ep.rd.h, c={}; O.forEach(m=>c[m]=0);
  O.forEach((m,i)=>{ const h=H[m]; if(!h) return; if(i>0&&shOk(ep,h.g)) c[m]++; if(h.t||h.a){ for(let j=i+1;j<O.length;j++){ const n=H[O[j]]; if(!n) continue; if(shOk(ep,n.g)) c[m]++; break; } } }); return c; }
function shFinish(ep){ const O=ep.rd.ord, last=[...O].reverse().find(m=>ep.rd.h[m]&&ep.rd.h[m].g!=null), ok=!!last&&shOk(ep,ep.rd.h[last].g), c=shScore(ep), mx=Math.max(0,...Object.values(c)), win=mx?O.filter(m=>c[m]===mx):[];
  ep.st="done"; ep.res={ok,last:last||null,win,mvp:win,sc:c,rank:O.slice().sort((a,b)=>c[b]-c[a]),at:Date.now()}; return ep; }
const SH_RULE=`<p class="maf-rule">來賓排成一排、戴著耳機傳話。第一棒看得到題目，用 ${SH_MAX} 個字以內喊給下一棒，不能喊到題目裡的字；下一棒只聽得到上一棒喊的，先猜、再喊給下一棒。最後一棒猜對就是傳話成功。每一棒有自己的時間，時間到就換下一棒。</p>`;
/* 傳話鏈：沒輪到的棒只看到頭像（題目和內容收工才公布） */
function shChain(ep,o={}){ const O=ep.rd.ord, H=ep.rd.h, cur=shTurn(ep);
  return `<ol class="shc">${O.map((m,i)=>{ const h=H[m], sk=!h&&(ep.st!=="on"||shSkip(ep,i)), st=h?"ok":sk?"sk":i===cur?"cur":"";
    return `<li class="${st}">${vsAv(m,40)}<b>${esc(vsName(m))}</b><small>${i===0?"第一棒":i===O.length-1?"最後一棒":`第 ${i+1} 棒`}</small>${o.full&&h?`${i>0?`<p class="shc-g ${shOk(ep,h.g)?"y":"n"}">猜：${esc(h.g||"")}</p>`:""}${h.t?`<p class="shc-t">喊：「${esc(h.t)}」</p>`:""}`:""}<em>${h?"傳好了":sk?"沒聽清楚":i===cur?"輪到他":""}</em></li>`; }).join("")}</ol>`; }
function shBody(ep,me){ const R=ep.rd, O=R.ord, cur=shTurn(ep), em=myEmail(), hd=cur>0?shHeard(ep,cur):null, nb=O.filter(m=>R.h[m]).length;
  if(ep.st!=="on"){ const r=ep.res||{}, fg=Object.values(R.fg||{}), fy=fg.filter(x=>shOk(ep,x.g)).length;
    return `<section class="card vs-sec sh"><h3>沈默中的吶喊・揭曉</h3><div class="sh-ans"><small>題目</small><b>${esc(R.w)}</b><span class="${r.ok?"y":"n"}">${r.ok?"傳話成功":"傳話失敗"}</span></div>${shChain(ep,{full:1})}
      ${fg.length?`<p class="vs-wait">跟著猜的粉絲 ${fg.length} 位，猜對 ${fy} 位</p>`:""}<button class="btn btn-main btn-block" data-a="vsAir" data-id="${ep.id}">▶ 看這集</button></section>`; }
  const dl=cur>=0?shDl(ep,cur):0, tl=dl?`<p class="vs-wait">這一棒${vsLeft(dl)}</p>`:"";
  if(me){ const i=O.indexOf(me), mine=R.h[me];
    if(mine) return `<section class="card vs-sec sh"><h3>你傳好了</h3>${i>0?`<p class="sh-me">你猜：<b>${esc(mine.g)}</b></p>`:""}${mine.t?`<p class="sh-me">你喊：<b>「${esc(mine.t)}」</b></p>`:""}<p class="vs-wait">答案收工才公布（${nb}/${O.length} 棒傳好了）</p>${shChain(ep)}</section>`;
    if(shSkip(ep,i)) return `<section class="card vs-sec sh"><h3>這一棒時間到了</h3><p class="vs-wait">算你沒聽清楚，下一棒會聽到你前面那句</p>${shChain(ep)}</section>`;
    if(i!==cur) return `<section class="card vs-sec sh"><h3>戴上耳機等一下</h3>${SH_RULE}<p class="vs-wait">還沒輪到你（你是第 ${i+1} 棒），輪到你會通知你</p>${shChain(ep)}</section>`;
    const last=i===O.length-1, H0=(ui.shH||{})[ep.id]||{};
    return `<section class="card vs-sec sh"><h3>輪到你了</h3>${SH_RULE}
      ${i===0?`<div class="sh-ans"><small>題目（只有你看得到）</small><b>${esc(R.w)}</b></div>`:`<div class="sh-hd"><small>${hd?`${esc(vsName(hd.by))} 隔著耳機喊：`:"前面的人都沒聽清楚……"}</small><b>${hd?`「${esc(hd.t)}」`:"（一片安靜）"}</b></div>
        <label class="sh-lb">你覺得題目是？</label><input id="shG" class="vs-in" maxlength="20" placeholder="輸入你猜的題目" value="${esc(H0.g||"")}">`}
      ${last?"":`<label class="sh-lb">喊給下一棒（${SH_MAX} 個字以內，不能有題目裡的字）</label><input id="shT" class="vs-in" maxlength="${SH_MAX}" placeholder="輸入你要喊的" value="${esc(H0.t||"")}">`}
      <button class="btn btn-main btn-block" data-a="shSend" data-id="${ep.id}">${last?"送出答案":i===0?"喊出去":"送出"}</button>${tl}${shChain(ep)}</section>`; }
  /* 粉絲 */
  const myG=(R.fg||{})[em], cast=vsIsCast(ep);
  return `<section class="card vs-sec sh"><h3>沈默中的吶喊<small>${nb}/${O.length} 棒</small></h3>${SH_RULE}
    <div class="sh-hd"><small>${hd?`${esc(vsName(hd.by))} 剛剛喊：`:cur===0?`${esc(vsName(O[0]))} 正在看題目`:"現在聽到的："}</small><b>${hd?`「${esc(hd.t)}」`:"……"}</b></div>${cur>=0?`<p class="vs-wait">現在輪到 ${esc(vsName(O[cur]))}・${vsLeft(dl)}</p>`:""}
    ${shChain(ep)}
    ${em&&!cast?(myG?`<p class="sh-me">你猜：<b>${esc(myG.g)}</b>・收工公布</p>`:`<label class="sh-lb">你也跟著猜（一人一次）</label><input id="shF" class="vs-in" maxlength="20" placeholder="輸入你猜的題目"><button class="btn btn-main btn-block" data-a="shFan" data-id="${ep.id}">送出</button>`):""}</section>`; }

/* ===== 播出 ===== */
function shAir(ep){ const R=ep.rd, r=ep.res||{}, O=R.ord, em=myEmail(), myG=(R.fg||{})[em], fg=Object.values(R.fg||{}), fy=fg.filter(x=>shOk(ep,x.g)).length, P=s=>`<div class="vsa-sc">${s}</div>`, mv=r.mvp||[];
  setLayer(`<div class="vsa sha dk-keep-pop" style="--vsimg:url(co/vs/shout.webp?v=1208)"><i class="vsa-bg"></i><button class="vsa-x" data-a="vsAirX" aria-label="關閉">✕</button>
    ${P(`<div class="vsa-t"><small>${esc(ep.title)}</small><h1>沈默中的吶喊</h1><p>${O.map(vsName).map(esc).join(" → ")}</p></div>`)}
    ${P(`<span class="vsa-cap c1">今天的題目是</span><div class="sha-w"><b>${esc(R.w)}</b><small>只有第一棒 ${esc(vsName(O[0]))} 看得到</small></div>`)}
    ${P(`<div class="sha-st"><div class="sha-who"><span class="sha-av"></span><b></b><small></small></div><div class="sha-g"></div><div class="sha-t"></div></div>`)}
    ${P(`<span class="vsa-cap c3">${r.ok?"傳話成功！":"傳話失敗……"}</span><div class="sha-end"><div class="sha-w end"><small>題目</small><b>${esc(R.w)}</b>${r.last?`<small>最後一棒 ${esc(vsName(r.last))} 猜「${esc((R.h[r.last]||{}).g||"")}」</small>`:""}</div>
      ${mv.length?`<div class="vsa-win"><small>MVP</small><div class="vsa-wav">${mv.map(m=>`<span class="vfx-av fx-mvp" style="--s:64px">${vsAv(m,64)}${VS_CROWN}</span>`).join("")}</div><p>${mv.map(vsName).map(esc).join("・")}・頂金冠 3 天</p></div>`:""}</div>
      ${fg.length||myG?`<div class="vsa-res"><small>跟著猜的粉絲 ${fg.length} 位・猜對 ${fy} 位</small>${myG?`<b>你猜「${esc(myG.g)}」</b><em class="${shOk(ep,myG.g)?"":"x"}">${shOk(ep,myG.g)?"猜對了！":"差一點"}</em>`:""}</div>`:""}`)}
    <div class="vsa-pg"><i></i></div></div>`);
  const W=layer.querySelector(".vsa"), sc=[...W.querySelectorAll(".vsa-sc")], T=[], at=(ms,f)=>T.push(setTimeout(()=>{ if(W.isConnected) f(); },ms)), show=i=>sc.forEach((s,j)=>s.classList.toggle("on",i===j));
  const st=W.querySelector(".sha-st"), g=st.querySelector(".sha-g"), tt=st.querySelector(".sha-t");
  W._T=T; show(0); let t=3000; at(t,()=>show(1)); t+=3200; at(t,()=>show(2));
  O.forEach((m,i)=>{ const h=R.h[m];
    at(t,()=>{ st.classList.remove("g","t","in"); st.querySelector(".sha-av").innerHTML=vsAv(m,72); st.querySelector(".sha-who b").textContent=vsName(m); st.querySelector(".sha-who small").textContent=i===0?"第一棒":i===O.length-1?"最後一棒":`第 ${i+1} 棒`; g.className="sha-g"; g.textContent=""; tt.textContent=""; void st.offsetWidth; st.classList.add("in"); });
    if(!h){ at(t+900,()=>{ tt.textContent="（沒聽清楚……）"; st.classList.add("t"); }); t+=2600; return; }
    let k=t+900; if(i>0){ at(k,()=>{ g.textContent=`「${h.g||""}」？`; g.classList.add(shOk(ep,h.g)?"y":"n"); st.classList.add("g"); }); k+=1800; }
    if(h.a){ at(k,()=>{ tt.textContent="（原音）"; st.classList.add("t"); try{ shMuffle(h.a,null,true); }catch(x){} }); k+=Math.max(2200,(h.d||3)*1000+900); } else if(h.t){ at(k,()=>{ tt.textContent=h.t; st.classList.add("t"); }); k+=2200; } t=k+400; });
  at(t,()=>{ show(3); if(r.ok){ const b=W.getBoundingClientRect(); try{ confetti(b.width/2,b.height*.3); }catch(e){} } });
  W.querySelector(".vsa-pg i").style.transitionDuration=t/1000+"s"; requestAnimationFrame(()=>W.querySelector(".vsa-pg i").style.width="100%"); }

document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="shSend"],[data-a="shFan"]'); if(!t) return;
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }, mid=(session()||{}).member, em=myEmail(), ep=vsGet(t.dataset.id); if(!ep||!ep.rd||ep.rd.w==null||ep.st!=="on") return;
  const v=id=>((document.getElementById(id)||{}).value||"").trim();
  if(t.dataset.a==="shFan"){ const g=v("shF"); if(!em||vsIsCast(ep)||(ep.rd.fg||{})[em]) return; if(!g){ toast("先輸入你猜的題目"); return; }
    const e2=vsGet(ep.id); (e2.rd.fg=e2.rd.fg||{})[em]={g,ts:Date.now()}; vsPut(e2); rr(); return; }
  const O=ep.rd.ord, i=O.indexOf(mid); if(i<0||shTurn(ep)!==i) return; const last=i===O.length-1, g=i>0?v("shG"):null, tx=last?"":v("shT");
  if(i>0&&!g){ toast("先猜題目"); return; } if(!last&&!tx){ toast("先輸入要喊的"); return; }
  if(tx&&[...tx].length>SH_MAX){ toast(`最多 ${SH_MAX} 個字`); return; }
  if(tx){ const bad=[...new Set([...shN(ep.rd.w)])].filter(c=>shN(tx).includes(c)); if(bad.length){ toast(`不能喊到題目裡的字：${bad.join("、")}`); return; } }
  if(!isAdminAcct()&&typeof banBlock==="function"&&banBlock((g||"")+" "+tx)) return;
  ask(last?"送出就不能改了，確定嗎？":"喊出去就不能改了，確定嗎？",()=>{ const e2=vsGet(ep.id); if(e2.rd.h[mid]||shTurn(e2)!==i) return; e2.rd.h[mid]={...(i>0?{g}:{}),...(tx?{t:tx}:{}),ts:Date.now()}; vsPut(e2); vsCheck(e2); if(ui.shH) delete ui.shH[ep.id]; rr(); },{danger:false}); });
document.addEventListener("input",e=>{ const i=e.target&&e.target.id; if(i!=="shG"&&i!=="shT") return; const b=document.querySelector('[data-a="shSend"]'); if(!b) return; const H=(ui.shH=ui.shH||{}), o=H[b.dataset.id]=H[b.dataset.id]||{}; o[i==="shG"?"g":"t"]=e.target.value; });
