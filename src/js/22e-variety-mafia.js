/* 12/2 驚人的星期六改成「마피아（臥底）」：
   1. 寫提示：大家拿到同一個詞，只有臥底拿到不一樣的詞，每人寫一句提示（只有自己看得到自己的詞）
   2. 投票：大家都交提示（或過了一半時間）→ 看全部提示、投誰是臥底
   3. 收工：抓到臥底＝其他人贏（各 +500）；沒抓到＝臥底獨吞（+1500）。輸的人 SNS 大頭貼頂雞冠 3 天，贏的人戴金冠 3 天
   粉絲：大家都交提示後才看得到提示（看不到詞），押積分猜誰是臥底。錄影中，這集的來賓看不到粉絲的押注和留言（照帳號判斷，切到粉絲端也一樣）
   播出：收工後粉絲（和來賓）看一段「播出」：提示翻開 → 投票 → 詞揭曉 → 結果 → 懲罰 */
const MAF_W=[["炸雞","披薩"],["咖啡","奶茶"],["演唱會","見面會"],["手燈","螢光棒"],["簽售會","握手會"],["練習室","錄音室"],["泡麵","拉麵"],["雨傘","雨衣"],["耳機","喇叭"],["自拍","合照"],["冰淇淋","剉冰"],["火鍋","烤肉"],["貓","狗"],["海邊","游泳池"],["粉絲信","明信片"],["打歌舞台","頒獎典禮"],["珍珠奶茶","鮮奶茶"],["遊樂園","動物園"]];
const MAF_FX=3*864e5;   // 金冠／雞冠維持 3 天
function mafNew(id,mids,pair){ const h=strHash(id), p=pair&&pair[0]&&pair[1]?pair:MAF_W[h%MAF_W.length], sw=(h>>3)%2;
  return {pair:sw?[p[1],p[0]]:[p[0],p[1]],spy:mids[(h>>5)%mids.length],hint:{},vote:{}}; }
const mafWord=(ep,mid)=>mid===ep.maf.spy?ep.maf.pair[1]:ep.maf.pair[0];
const mafHintsDone=ep=>ep.mids.every(m=>ep.maf.hint[m]);
function mafStage(ep){ if(ep.st!=="on") return "done"; return mafHintsDone(ep)||Date.now()>=ep.ts+(ep.end-ep.ts)/2?"vote":"hint"; }
function mafNeed(ep,mid){ const st=mafStage(ep); return st==="hint"?!ep.maf.hint[mid]:st==="vote"?!ep.maf.vote[mid]:false; }
const mafAllVoted=ep=>ep.mids.every(m=>ep.maf.vote[m]);
/* 這集的來賓（同一個帳號切到粉絲端也算） */
function vsIsCast(ep){ try{ const s=session()||{}, a=ACCOUNTS[s.email]||{}; return [s.member,a.member,s.home,s.email&&vsSvId(s.email)].some(m=>m&&ep.mids.includes(m)); }catch(e){ return false; } }
function mafFinish(ep){ const V=ep.maf.vote||{}, cnt={}; ep.mids.forEach(m=>cnt[m]=0); Object.values(V).forEach(t=>{ if(t in cnt) cnt[t]++; });
  const mx=Math.max(0,...Object.values(cnt)), tops=ep.mids.filter(m=>cnt[m]===mx&&mx>0), spy=ep.maf.spy, caught0=tops.length===1&&tops[0]===spy, flip=caught0&&mafGuessOk(ep), caught=caught0&&!flip;
  const cit=ep.mids.filter(m=>m!==spy), wrong=tops.filter(m=>m!==spy), pun=caught?spy:(wrong[0]||cit[strHash(ep.id)%cit.length]);   /* 翻盤：沒有抓錯人，懲罰隨機一位 */
  const win=caught?cit:[spy];
  ep.st="done"; ep.res={rank:ep.mids.slice().sort((a,b)=>cnt[b]-cnt[a]),win,sc:cnt,spy,caught,flip,mvp:win,betWin:[spy],pun:{mid:pun,t:"SNS 大頭貼頂雞冠 3 天",fx:"pun"},at:Date.now()}; return ep; }
/* SNS 特效：3 天內最近一集的結果（懲罰優先） */
function vsFx(mid){ try{ const now=Date.now(); let best=null; vsAll().forEach(e=>{ const r=e.res; if(!r||!r.at||now-r.at>MAF_FX||!(r.pun&&r.pun.fx||r.mvp)) return; const k=r.pun&&r.pun.fx&&(r.pun.mids||[r.pun.mid]).includes(mid)?(r.pun.fx==="ea"?"ea_"+eaPunK(e):r.pun.fx):(r.mvp||[]).includes(mid)?"mvp":""; if(!k) return; if(!best||r.at>best.at||(k!=="mvp"&&best.k==="mvp"&&r.at===best.at)) best={k,at:r.at,ep:e}; });
  return best?{k:best.k,left:Math.max(1,Math.ceil((best.at+MAF_FX-now)/864e5)),ep:best.ep}:null; }catch(e){ return null; } }
const VS_CROWN=`<svg class="vfx-c" viewBox="0 0 60 44" aria-hidden="true"><defs><linearGradient id="vfxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".45" stop-color="#F2C94C"/><stop offset="1" stop-color="#B8860B"/></linearGradient></defs><path d="M6 38 L3 12 L17 24 L30 4 L43 24 L57 12 L54 38 Z" fill="url(#vfxg)" stroke="#8A6400" stroke-width="1.5" stroke-linejoin="round"/><rect x="6" y="35" width="48" height="7" rx="2" fill="url(#vfxg)" stroke="#8A6400" stroke-width="1.5"/><circle cx="30" cy="4" r="3" fill="#FF5C8A"/><circle cx="3" cy="12" r="2.5" fill="#8FD0FF"/><circle cx="57" cy="12" r="2.5" fill="#8FD0FF"/><circle cx="30" cy="38.5" r="2.4" fill="#FF5C8A"/></svg>`;
const VS_COMB=`<svg class="vfx-cb" viewBox="0 0 52 40" aria-hidden="true"><path d="M6 38 C2 24 8 14 14 18 C12 6 22 2 26 12 C28 0 40 0 38 14 C44 8 52 16 46 38 Z" fill="#E8394E" stroke="#9E1B2C" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 22 C16 28 20 32 24 34" stroke="#FF8A99" stroke-width="2" fill="none" stroke-linecap="round"/></svg><svg class="vfx-gl" viewBox="0 0 80 30" aria-hidden="true"><circle cx="20" cy="15" r="12" fill="rgba(255,255,255,.35)" stroke="#1E1A28" stroke-width="3.5"/><circle cx="60" cy="15" r="12" fill="rgba(255,255,255,.35)" stroke="#1E1A28" stroke-width="3.5"/><path d="M32 13 Q40 8 48 13" stroke="#1E1A28" stroke-width="3.5" fill="none"/><circle cx="23" cy="17" r="3" fill="#1E1A28"/><circle cx="57" cy="13" r="3" fill="#1E1A28"/></svg>`;
const vsFxHtml=(f,big)=>!f?"":(f.k==="mvp"?VS_CROWN:f.k==="tent"?VS_TENT:/^ea_/.test(f.k)?eaFxImg(f.k.slice(3)):VS_COMB)+(big?`<em class="vfx-b ${f.k==="mvp"?"mvp":"pun"}">${f.k==="mvp"?"MVP":f.k==="tent"?"睡帳篷":"懲罰中"}・剩 ${f.left} 天</em>`:"");

/* ===== 節目內容 ===== */
const mafCard=(ep,m,o={})=>`<div class="maf-c ${o.sel?"sel":""} ${o.spy?"spy":""}" ${o.act||""}>${o.sel?`<span class="maf-ck">${si("check")}</span>`:""}${vsAv(m,34)}<b>${esc(vsName(m))}</b><p>${o.word?`<span class="maf-w">${esc(o.word)}</span>`:ep.maf.hint[m]?`「${esc(ep.maf.hint[m])}」`:`<small>沒交提示</small>`}</p>${o.votes!=null?`<em>${o.votes} 票</em>`:""}${o.spy?`<i class="maf-st">마피아!</i>`:""}</div>`;
function mafBody(ep,me){ const st=mafStage(ep), M=ep.maf, n=ep.mids.filter(m=>M.hint[m]).length, d=ui.mafV||{};
  const rule=`<p class="maf-rule">大家拿到同一個詞，只有一個人是臥底、拿到的詞不一樣。每人寫一句提示，再投票抓臥底。</p>`;
  if(st==="done"){ const r=ep.res||{};
    return `<section class="card vs-sec maf"><h3>마피아・揭曉</h3>${rule}<div class="maf-g">${ep.mids.map(m=>mafCard(ep,m,{word:mafWord(ep,m),votes:(r.sc||{})[m]||0,spy:m===M.spy})).join("")}</div>
      <div class="maf-hl">${ep.mids.map(m=>`<span>${esc(vsName(m))}：「${esc(M.hint[m]||"沒交")}」${M.vote[m]?` → 投 ${esc(vsName(M.vote[m]))}`:""}</span>`).join("")}</div>
      <button class="btn btn-main btn-block" data-a="vsAir" data-id="${ep.id}">▶ 看這集播出</button></section>`; }
  if(me){ const steps=`<span class="maf-sp">STEP ${st==="hint"?1:2}／2</span>`;
    if(st==="hint"&&!M.hint[me]) return `<section class="card vs-sec maf"><h3>${steps}輪到你・寫一句提示</h3>${rule}<div class="maf-word"><small>你拿到的詞（只有你看得到）</small><b>${esc(mafWord(ep,me))}</b></div>
      <input id="mafHint" class="vs-in" maxlength="24" placeholder="輸入文字" value="${esc((ui.mafH||{})[ep.id]||"")}"><p class="maf-tip">說太白會被認出來，太含糊會被懷疑。</p><button class="btn btn-main btn-block" data-a="vsMafHint" data-id="${ep.id}">交出提示</button>
      <p class="maf-who">${ep.mids.filter(m=>m!==me).map(m=>`${vsAv(m,20)}${M.hint[m]?"已交":"寫提示中"}`).join("　")}</p></section>`;
    if(st==="hint") return `<section class="card vs-sec maf"><h3>${steps}已交出提示</h3><div class="maf-word"><small>你的詞</small><b>${esc(mafWord(ep,me))}</b></div><p class="vs-wait">等其他人交提示（${n}/${ep.mids.length}）</p></section>`;
    if(!M.vote[me]) return `<section class="card vs-sec maf"><h3>${steps}輪到你・抓臥底</h3><div class="maf-word sm"><small>你的詞</small><b>${esc(mafWord(ep,me))}</b></div>
      <div class="maf-g">${ep.mids.map(m=>m===me?mafCard(ep,m,{}):mafCard(ep,m,{sel:d.id===ep.id&&d.t===m,act:`data-a="vsMafPick" data-id="${ep.id}" data-v="${m}" role="button"`})).join("")}</div>
      <button class="btn btn-main btn-block" data-a="vsMafVote" data-id="${ep.id}" ${d.id===ep.id&&d.t?"":"disabled"}>${d.id===ep.id&&d.t?`投 ${esc(vsName(d.t))} 是臥底`:"點一張提示選臥底"}</button></section>`;
    return `<section class="card vs-sec maf"><h3>${steps}已投票</h3><p class="vs-wait">你投了 ${esc(vsName(M.vote[me]))}，等其他人（${ep.mids.filter(m=>M.vote[m]).length}/${ep.mids.length}）</p></section>`; }
  /* 粉絲 */
  if(st==="hint") return `<section class="card vs-sec maf"><h3>來賓正在寫提示</h3>${rule}<p class="vs-wait">${n}/${ep.mids.length} 人交了，大家都交完就看得到提示</p></section>`;
  return `<section class="card vs-sec maf"><h3>${ep.mids.length} 個人的提示<small>看不到他們拿到的詞</small></h3><div class="maf-g">${ep.mids.map(m=>mafCard(ep,m,{})).join("")}</div></section>`; }

/* ===== 播出 ===== */
/* 12/2 播出＝可以重播的影片：暫停、拖進度條、看當時的留言（跟直播重播一樣） */
const VSP_ICON={play:`<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>`,pause:`<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>`,again:`<svg viewBox="0 0 24 24"><path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4v5.5h5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
const vspT=ms=>{ const s=Math.max(0,Math.round(ms/1000)); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };
/* html：各場景；evs：[[毫秒, (W,ff)=>{}]]（ff＝拖進度時快轉，不跑動畫和彩紙）；cm：這集的留言（平均分在影片裡飄過） */
function vsPlayer(o){ const P={pos:0,on:true,T:[],raf:0,t0:0}, dur=o.dur, cm=(o.cm||[]).slice(-40);
  const cmEv=cm.map((c,i)=>[Math.round((i+1)*dur/(cm.length+1)),c]);
  const ui=()=>`<div class="vsp-ui"><button class="vsp-pp" data-a="vspPP" aria-label="播放／暫停">${VSP_ICON.pause}</button><span class="vsp-tm">0:00</span><input class="vsp-bar" type="range" min="0" max="${dur}" step="100" value="0" aria-label="進度"><span class="vsp-tm">${vspT(dur)}</span></div>`;
  const build=()=>{ setLayer(`<div class="vsa dk-keep-pop ${o.cls||""}" style="--vsimg:url(${o.img})"><i class="vsa-bg"></i><button class="vsa-x" data-a="vsAirX" aria-label="關閉">✕</button>${o.html}<div class="vsp-dm"></div>${ui()}</div>`);
    P.W=layer.querySelector(".vsa"); P.W._P=P; P.bar=P.W.querySelector(".vsp-bar"); P.tm=P.W.querySelector(".vsp-tm"); P.pp=P.W.querySelector(".vsp-pp"); P.dm=P.W.querySelector(".vsp-dm");
    P.bar.addEventListener("input",()=>{ P.drag=1; P.tm.textContent=vspT(+P.bar.value); }); P.bar.addEventListener("change",()=>{ P.drag=0; seek(+P.bar.value); }); };
  const stop=()=>{ P.T.forEach(clearTimeout); P.T=[]; cancelAnimationFrame(P.raf); };
  const dm=(c,ff)=>{ if(ff||!P.dm) return; const e=document.createElement("span"); e.textContent=`${c.mid?vsName(c.mid):c.name||""}：${c.text}`; e.style.top=(57+Math.random()*8)+"%"; P.dm.appendChild(e); setTimeout(()=>e.remove(),7000); };
  const tick=()=>{ P.pos=Math.min(dur,Date.now()-P.t0); if(!P.drag){ P.bar.value=P.pos; P.tm.textContent=vspT(P.pos); P.bar.style.setProperty("--p",P.pos/dur*100+"%"); } if(P.pos>=dur){ P.on=false; P.pp.innerHTML=VSP_ICON.again; return; } P.raf=requestAnimationFrame(tick); };
  const play=()=>{ stop(); P.on=true; P.W.classList.remove("pz"); P.pp.innerHTML=VSP_ICON.pause; P.t0=Date.now()-P.pos; o.evs.forEach(([t,f])=>{ if(t>P.pos) P.T.push(setTimeout(()=>{ if(P.W.isConnected) f(P.W,false); },t-P.pos)); }); cmEv.forEach(([t,c])=>{ if(t>P.pos) P.T.push(setTimeout(()=>dm(c,false),t-P.pos)); }); P.raf=requestAnimationFrame(tick); };
  const pause=()=>{ stop(); P.W.classList.add("pz"); P.on=false; P.pos=Math.min(dur,Date.now()-P.t0); P.pp.innerHTML=VSP_ICON.play; };
  const seek=x=>{ stop(); P.pos=Math.max(0,Math.min(dur,x)); const was=P.on||P.pos<dur; build(); P.W.classList.add("ff"); o.evs.forEach(([t,f])=>{ if(t<=P.pos) f(P.W,true); }); void P.W.offsetWidth; requestAnimationFrame(()=>P.W&&P.W.classList.remove("ff")); P.bar.value=P.pos; P.tm.textContent=vspT(P.pos); P.bar.style.setProperty("--p",P.pos/dur*100+"%"); if(was) play(); else { P.on=false; P.pp.innerHTML=VSP_ICON.play; } };
  P.toggle=()=>{ if(P.pos>=dur) seek(0); else if(P.on) pause(); else play(); }; P.stop=stop;
  build(); o.evs.filter(e=>e[0]===0).forEach(([,f])=>f(P.W,false)); play(); return P; }
const vsAirOk=ep=>!!(ep&&ep.st==="done"&&ep.res&&(ep.maf||ep.rd||ep.ob2));
const vsAirDur=ep=>ep.maf?4200+ep.mids.length*700+900+9500:0;
function vsAir(ep){ if(ep&&ep.rd&&ep.st==="done") return rdAir(ep); if(ep&&ep.ob2&&ep.st==="done") return ob2Air(ep); if(!ep||!ep.maf||ep.st!=="done") return; const M=ep.maf, r=ep.res||{}, my=(ep.bets||{})[myEmail()], P=s=>`<div class="vsa-sc">${s}</div>`, hit=my&&my.mid===M.spy;
  const B=Object.values(ep.bets||{}), pool=B.reduce((a,b)=>a+b.n,0), wp=B.filter(b=>b.mid===M.spy).reduce((a,b)=>a+b.n,0), back=hit&&wp?Math.floor(pool*(1-VS_CUT)*my.n/wp):0;
  const fan=ep.mids.map(m=>[m,B.filter(b=>b.mid===m).reduce((a,b)=>a+b.n,0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,2);
  const cards=ep.mids.map((m,i)=>`<div class="vsa-pc" data-i="${i}"><span class="nm">${esc(vsName(m))}</span><div class="bk">? ? ?</div><div class="fr">${vsAv(m,36)}<b class="h">「${esc(M.hint[m]||"……")}」</b><b class="w">${esc(mafWord(ep,m))}</b><em>${(r.sc||{})[m]||0} 票</em></div><i class="stp">마피아!</i></div>`).join("");
  const html=`${P(`<span class="vsa-cap">마피아 특집！</span><div class="vsa-t"><small>${esc(VSHOW[ep.show].name)}・${esc(ep.title)}</small><h1>臥底就在我們之中？！</h1><p>${ep.mids.map(vsName).map(esc).join("・")}</p></div>`)}
    ${P(`<span class="vsa-cap c2" data-k="cap">提示說太白會被抓！</span><div class="vsa-rule">大家拿到同一個詞，只有一個人是臥底、拿到的詞不一樣。每人寫一句提示，再投票抓臥底。</div><div class="vsa-g n${ep.mids.length}">${cards}</div>${fan.length?`<div class="vsa-fan"><small>播出前粉絲猜的臥底</small>${fan.map(([m,v])=>`<div><b>${esc(vsName(m))}</b><i style="width:${Math.round(v/pool*100)}%"></i><span>${Math.round(v/pool*100)}%</span></div>`).join("")}</div>`:""}`)}
    ${P(`<span class="vsa-cap c3">${r.flip?"臥底猜中詞，翻盤了！！":r.caught?"臥底被抓到了！！":"臥底成功騙過大家！！"}</span><div class="vsa-win"><small>${r.caught?"抓到臥底":"臥底獲勝"}</small><div class="vsa-wav">${(r.win||[]).map(m=>vsAv(m,64)).join("")}</div><p>${(r.win||[]).map(vsName).map(esc).join("・")} ${r.caught?"每人 +500 積分":"獨吞 +1,500 積分"}</p></div>
      ${r.pun&&MEMBERS[r.pun.mid]?`<div class="vsa-pun"><span class="vfx-av fx-pun">${vsAv(r.pun.mid,64)}${VS_COMB}</span><div><b>${esc(vsName(r.pun.mid))}</b><small>${r.flip?"被臥底翻盤":r.caught?"被抓到的臥底":"抓錯人了"}・SNS 大頭貼懲罰</small><em>懲罰中・3 天</em></div></div>`:""}
      ${my?`<div class="vsa-res"><small>你押 ${fmt(my.n)} 猜 ${esc(vsName(my.mid))}</small><b>${hit?"你猜對了！":"這次沒猜中"}</b><em class="${hit?"":"x"}">${hit?(back>my.n?`+${fmt(back-my.n)}`:`拿回 ${fmt(back)}`):`−${fmt(my.n)}`}</em></div>`:""}`)}`;
  const sc=W=>[...W.querySelectorAll(".vsa-sc")], show=(W,i)=>sc(W).forEach((s,j)=>s.classList.toggle("on",i===j)), cap=W=>sc(W)[1].querySelector("[data-k=cap]");
  const say=(W,t)=>{ const c=cap(W); c.textContent=t; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); };
  const n=ep.mids.length, t2=4200+n*700+900, evs=[[0,W=>show(W,0)],[3000,W=>{ show(W,1); cap(W).classList.add("on"); }]];
  ep.mids.forEach((m,i)=>evs.push([4200+i*700,W=>{ const c=W.querySelectorAll(".vsa-pc")[i]; if(c) c.classList.add("f"); }]));
  evs.push([t2,W=>{ say(W,"誰最可疑？"); W.classList.add("vote"); const f=W.querySelector(".vsa-fan"); if(f) f.classList.add("on"); }],
    [t2+2600,W=>{ say(W,`${vsName(M.spy)} 的詞不一樣？！`); W.classList.add("word"); }],
    [t2+3500,W=>W.querySelectorAll(".vsa-pc").forEach(c=>{ if(ep.mids[+c.dataset.i]===M.spy) c.classList.add("spy"); })],
    [t2+6000,(W,ff)=>{ show(W,2); W.classList.add("end"); if(!ff&&(r.caught||hit)){ const b=W.getBoundingClientRect(); try{ confetti(b.width/2,b.height*.3); }catch(e){} } }]);
  vsPlayer({img:"co/vs/nolto.webp?v=1208",html,evs,dur:vsAirDur(ep),cm:ep.cm}); }
/* 收工後第一次打開這集：自動播一次（每台手機每集一次） */
function vsAirOnce(ep){ try{ if(!ep||!(ep.maf||ep.rd||ep.ob2)||ep.st!=="done") return; const k="hc_vsair", S2=JSON.parse(localStorage.getItem(k)||"{}"); if(S2[ep.id]) return; S2[ep.id]=1; localStorage.setItem(k,JSON.stringify(S2)); setTimeout(()=>vsAir(vsGet(ep.id)),400); }catch(e){} }

document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^vs(Maf|Air)|^vspPP$/.test(a)) return;
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }, mid=vsMe(t.dataset.id&&vsGet(t.dataset.id));
  switch(a){
    case "vsMafHint": { const v=((document.getElementById("mafHint")||{}).value||"").trim(), ep=vsGet(t.dataset.id); if(!v){ toast("先寫一句提示"); break; } if(!ep||ep.st!=="on"||!ep.mids.includes(mid)) break; if(!isAdminAcct()&&typeof banBlock==="function"&&banBlock(v)) break;
      if(vsNorm(v).includes(vsNorm(mafWord(ep,mid)))){ toast("提示裡不能直接寫出你的詞"); break; }
      ask("交出去就不能改了，確定嗎？",()=>{ const e2=vsGet(ep.id); e2.maf.hint[mid]=v; vsPut(e2); vsCheck(e2); rr(); },{danger:false}); break; }
    case "vsMafPick": ui.mafV={id:t.dataset.id,t:t.dataset.v}; rr(); break;
    case "vsMafVote": { const d=ui.mafV||{}, ep=vsGet(t.dataset.id); if(!ep||ep.st!=="on"||!ep.mids.includes(mid)||d.id!==ep.id||!d.t) break;
      ask(`投 ${vsName(d.t)} 是臥底？投了就不能改。`,()=>{ const e2=vsGet(ep.id); e2.maf.vote[mid]=d.t; vsPut(e2); ui.mafV=null; vsCheck(e2); rr(); },{danger:false}); break; }
    case "vsAir": vsAir(vsGet(t.dataset.id)); break;
    case "vsAirX": { try{ shStop(); }catch(x){} const W=layer.querySelector(".vsa"); if(W&&W._T) W._T.forEach(clearTimeout); if(W&&W._P) W._P.stop(); layer.innerHTML=""; break; }
    case "vspPP": { const W=layer.querySelector(".vsa"); if(W&&W._P) W._P.toggle(); break; }
  } });
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="mafHint"){ const s=document.querySelector('[data-a="vsMafHint"]'); if(s) (ui.mafH=ui.mafH||{})[s.dataset.id]=e.target.value; } });
