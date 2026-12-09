/* =========================================================
   12/9 打歌舞台・追鏡頭：舞台上好幾台攝影機，正在拍的那台亮紅燈（ON AIR），點它＝抓住鏡頭
   ・抓對亮綠燈、抓錯亮紅燈；上面的提詞器會先提示下一台
   ・每首歌、每個節目、每週，每位成員玩一輪（20 秒）；分數＝鏡頭表現（0～100）
   ・鏡頭表現加到那個節目的票數：全部成員鏡頭表現的平均 ÷ 10（最多 +10 票），沒玩的成員算 0
   ========================================================= */
const CAMG="daisuki_camg", CAM_N=5, CAM_SEC=20;
const camAll=()=>S.get(CAMG,{})||{};
const camScores=(sid,show,wk)=>((((camAll()[wk||curWeek()]||{})[show])||{})[sid])||{};
function camBonus(sid,show,wk){ try{ const so=songOf(sid); if(!so||so.demo) return 0; const mems=Object.keys(MEMBERS).filter(m=>MEMBERS[m].group===so.gid); if(!mems.length) return 0; const C=camScores(sid,show,wk); return Math.round(mems.reduce((a,m)=>a+(+C[m]||0),0)/mems.length/10); }catch(e){ return 0; } }
const camMine=(sid,show,mid,wk)=>{ const v=camScores(sid,show,wk)[mid]; return v==null?null:+v; };
/* 打歌戰況那一列右邊的小按鈕 */
const camOn=mid=>{ try{ return String((MEMBERS[mid]||{}).name||"").toUpperCase()==="HUSSEY"; }catch(e){ return false; } };   /* 12/9 先只開給 HUSSEY 帳號試 */
function camBtn(sid,show,mid){ if(!sid||!mid||!camOn(mid)) return ""; const v=camMine(sid,show,mid); return v!=null?`<button class="cam-go" data-a="camGo" data-v="${show}" data-s="${sid}" data-m="${mid}" data-t="1">鏡頭 ${v}・再玩</button>`:`<button class="cam-go" data-a="camGo" data-v="${show}" data-s="${sid}" data-m="${mid}">追鏡頭</button>`; }
const CAM_POS=[[14,60],[24,30],[50,22],[76,30],[86,60]];
const CAM_TP=["看這裡！","表情再一次","副歌要來了","最後一句，看鏡頭","笑一個","轉身之後找鏡頭","手指鏡頭","眨眼一下"];
function camOpen(show,sid,mid,test){ mid=mid||(ACCOUNTS[myEmail()]||{}).member||""; if(!mid){ toast("要用藝人帳號才能上台"); return; } if(!test&&camMine(sid,show,mid)!=null){ toast("這個節目這週已經上過台了"); return; }
  const sh=(SHOWS.find(x=>x.id===show)||{}).name||"";
  const el=document.createElement("div"); el.className="cam"; el.innerHTML=`<div class="cam-st"><i class="cam-beam b1"></i><i class="cam-beam b2"></i><i class="cam-beam b3"></i><div class="cam-floor"></div></div>
    <header class="cam-h"><b>${esc(sh)}</b><span class="cam-t">0:${CAM_SEC}</span><span class="cam-sc">0</span></header>
    <div class="cam-tp"><small>PROMPTER</small><b>準備好了嗎？</b></div>
    ${CAM_POS.map(([x,y],i)=>`<button class="cam-c" data-i="${i}" style="left:${x}%;top:${y}%"><i class="cam-tl"></i><svg viewBox="0 0 48 34"><rect x="2" y="6" width="32" height="22" rx="4"/><path d="M34 13l12-6v20l-12-6z"/><circle cx="18" cy="17" r="6" class="ln"/></svg><small>CAM ${i+1}</small></button>`).join("")}
    <div class="cam-me"><span>${esc((MEMBERS[mid]||{}).name||"")}</span></div>
    <div class="cam-intro"><b>追鏡頭</b><p>亮紅燈的攝影機正在拍你。<br>它一亮就點它，抓住鏡頭！<br>提詞器會先告訴你下一台。</p><button class="cam-start">上台</button><button class="cam-x">先不要</button></div>`;
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("on"));
  const $=s=>el.querySelector(s), cams=[...el.querySelectorAll(".cam-c")], tp=$(".cam-tp b");
  let score=0, hit=0, miss=0, wrong=0, live=-1, liveT=0, nextI=-1, combo=0, t0=0, timers=[], ended=false, maxP=0;
  const close=()=>{ timers.forEach(clearTimeout); el.classList.remove("on"); setTimeout(()=>el.remove(),300); };
  $(".cam-x").onclick=close;
  const flash=(c,k)=>{ c.classList.remove("ok","ng"); void c.offsetWidth; c.classList.add(k); setTimeout(()=>c.classList.remove(k),380); };
  const setScore=()=>{ $(".cam-sc").textContent=score; };
  const step=(n)=>{ if(ended) return; const left=CAM_SEC-(Date.now()-t0)/1000; if(left<=0) return finish();
    const win=Math.max(650,1300-n*35);
    if(live>=0){ cams[live].classList.remove("live"); if(!cams[live]._got){ miss++; combo=0; } }
    live=nextI>=0?nextI:Math.floor(Math.random()*CAM_N); cams[live]._got=false; cams[live].classList.add("live"); liveT=Date.now(); maxP+=15;
    do{ nextI=Math.floor(Math.random()*CAM_N); }while(nextI===live);
    tp.textContent=Math.random()<.45?CAM_TP[Math.floor(Math.random()*CAM_TP.length)]:`下一台：CAM ${nextI+1}`;
    timers.push(setTimeout(()=>{ tp.textContent=`下一台：CAM ${nextI+1}`; },win*.45));
    timers.push(setTimeout(()=>step(n+1),win)); };
  const finish=()=>{ if(ended) return; ended=true; timers.forEach(clearTimeout); cams.forEach(c=>c.classList.remove("live")); clearInterval(clk);
    const pct=Math.max(0,Math.min(100,Math.round(score/Math.max(1,maxP)*100))); tp.textContent="收工！";
    if(!test) mkEdit(CAMG,v=>{ const o={...(v||{})}, wk=curWeek(); Object.keys(o).sort().slice(0,-2).forEach(k=>{ if(k!==wk) delete o[k]; }); o[wk]={...(o[wk]||{})}; o[wk][show]={...(o[wk][show]||{})}; o[wk][show][sid]={...(o[wk][show][sid]||{})}; if(o[wk][show][sid][mid]==null) o[wk][show][sid][mid]=pct; return {v:o}; }).then(()=>{ try{ render(); }catch(e){} }).catch(()=>toast("分數沒存到，網路好了再看看"));
    const r=document.createElement("div"); r.className="cam-end"; r.innerHTML=`<small>鏡頭表現</small><b>${pct}</b><p>抓到 ${hit} 次・抓錯 ${wrong} 次・漏掉 ${miss} 次</p><p class="cam-tip">成員們的鏡頭表現，會變成這個節目的票數。</p><button class="cam-ok">完成</button>`; el.appendChild(r); r.querySelector(".cam-ok").onclick=close; };
  let clk=0;
  $(".cam-start").onclick=()=>{ $(".cam-intro").remove(); let k=3; tp.textContent=k; const cd=setInterval(()=>{ k--; if(k>0){ tp.textContent=k; return; } clearInterval(cd); tp.textContent="ON AIR"; el.classList.add("air"); t0=Date.now();
    clk=setInterval(()=>{ const l=Math.max(0,CAM_SEC-Math.floor((Date.now()-t0)/1000)); $(".cam-t").textContent=`0:${String(l).padStart(2,"0")}`; if(l<=0) finish(); },250); step(0); },700); };
  cams.forEach((c,i)=>c.onclick=()=>{ if(ended||!t0) return; if(i===live&&!c._got){ c._got=true; hit++; combo++; const fast=Math.max(0,1-(Date.now()-liveT)/900); const p=10+Math.round(fast*5); score+=p; flash(c,"ok"); try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} }
    else { wrong++; combo=0; score=Math.max(0,score-5); flash(c,"ng"); } setScore(); });
}
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="camGo"]'); if(!t) return; e.stopPropagation(); camOpen(t.dataset.v,t.dataset.s,t.dataset.m,!!t.dataset.t); },true);
