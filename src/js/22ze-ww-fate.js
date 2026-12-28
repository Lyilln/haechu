/* 12/28 她：哈利波特的火盃——「名字突然被抽出來，不想參加也不行」。
   每天早上小鬼從袋子裡抽一個名字，那個人就是今天的「倒楣鬼」，要照規定說話。
   犯規＝今天的票不算；說滿 2 句都沒犯規＝今天的票算 2 票。只有短局有。 */
const FB_N=2, fbC=t=>String(t||"").normalize("NFKC").trim(), fbL=t=>[...fbC(t).replace(/[\s.,，。、!！?？~～…:：;；「」"'()（）]/g,"")].length;
/* [規定, 沒照做就回 true, 電腦怎麼照做] */
const FB={
  me:["不能說「我」",t=>/我/.test(t),t=>t.replace(/我/g,"本人")],
  meow:["每句話最後都要加「喵」",t=>!/喵[\s.,，。!！?？~～…]*$/.test(fbC(t)),t=>t.replace(/[。.？?！!]*$/,"")+"喵"],
  ask:["不能問問題",t=>/[?？]|嗎|呢$|為什麼|為何|什麼|誰|哪|怎麼|幾號|是不是|有沒有|好不好/.test(fbC(t)),()=>wwRnd1(["先聽大家說","不要亂投，想清楚","今天要快一點"])],
  five:["每句話最多 5 個字",t=>fbL(t)>5,()=>wwRnd1(["再想想","有點怪","先等等","好難選","不要急"])],
  num:["不能提到號碼和名字",(t,r)=>/\d|[一二三四五六七八九十][號号]/.test(fbC(t))||qgHits(r,t).length>0,()=>wwRnd1(["有人一直在帶風向吧","最安靜的那位可以說話嗎","不要亂投，想清楚"])],
  sorry:["每句話都要用「不好意思」開頭",t=>!/^不好意思/.test(fbC(t)),t=>"不好意思，"+t],
  loud:["每句話都要用「！」結尾",t=>!/[!！]$/.test(fbC(t)),t=>t.replace(/[。.？?！!]*$/,"")+"！"],
  de:["不能用「的」",t=>/的/.test(t),t=>t.replace(/的/g,"")]};
function fbDraw(r){ if(!r.qk||r.st!=="on"||r.win) return; const A=wwAl(r); if(!A.length) return; const D=r.fbd=r.fbd||{}, K=Object.keys(FB).filter(k=>!(r.fbk||[]).includes(k)), P=A.filter(u=>!D[u]), L=(P.length?P:A).reduce((a,u)=>a.concat(qgBotU(u)?[u]:[u,u]),[]), u=wwRnd1(L), k=wwRnd1(K.length?K:Object.keys(FB)); D[u]=1; r.fbk=(r.fbk||[]).concat(k); r.fb={d:r.day,u,k,n:0,s:Math.random()<.5?"f":"m"};
  r.hot=(r.hot||[]).concat({t:`今天的倒楣鬼 ${wwNm(r,u)}：${FB[k][0]}`,k:"fb"}); wwLog(r,`今天的倒楣鬼是 ${wwNm(r,u)}，${FB[k][0]}`); }
const fbOn=r=>r.qk&&r.fb&&r.fb.d===r.day&&r.ph==="day"?r.fb:null;
/* 他說話了：檢查有沒有照規定（分身香水假冒的不算他的） */
function fbHit(r,m){ const f=fbOn(r); if(!f||m.u!==f.u||m.c!=="pub"||m.fk||m.lw||f.bad) return; if(FB[f.k][1](m.t,r)){ f.bad=1; m.gf="ng"; m.gs=f.s; wwLog(r,`${wwNm(r,f.u)} 犯規了！今天的票不算`); } else f.n++; }
const fbVw=(r,u)=>{ const f=fbOn(r); return f&&f.u===u?(f.bad?0:f.n>=FB_N?2:1):1; };
function fbEnd(r){ const f=fbOn(r); if(f&&!f.bad&&f.n>=FB_N&&!f.x&&r.alive[f.u]){ f.x=1; wwLog(r,`${wwNm(r,f.u)} 撐過去了，他的票算 2 票`); } }
const fbBot=(r,u,t)=>{ const f=fbOn(r); return f&&f.u===u&&!f.bad&&Math.random()<.78?FB[f.k][2](t):t; };

/* ---------- 畫面 ---------- */
const fbTag=(r,u)=>{ const f=fbOn(r); return f&&f.u===u&&r.st==="on"&&r.alive[u]?`<span class="wwg-vc fb-t">${f.bad?"犯規":"倒楣鬼"}</span>`:""; };
function fbBar(r,me){ const f=fbOn(r); return !f||f.u!==me||r.lw||r.gs?"":`<div class="fb-b${f.bad?" bad":f.n>=FB_N?" ok":""}"><b>${FB[f.k][0]}</b><span>${f.bad?"犯規了，今天的票不算":f.n>=FB_N?"撐住！你的票算 2 票":`再說 ${FB_N-f.n} 句沒犯規，票就算 2 票`}</span></div>`; }
function fbShow(r){ const f=r.fb, me=wwMe(), mine=f.u===me, A=r.seats.map(s=>s.n), el=document.createElement("div"); el.id="fbPop"; el.className="fb-p"; el.innerHTML=`<canvas></canvas><div class="fb-c"><small>今天的倒楣鬼是</small><h2></h2><div class="fb-k"><p>${FB[f.k][0]}</p><span>說滿 ${FB_N} 句沒犯規，票算 2 票<br>犯規的話，今天的票不算</span></div></div>`; document.body.appendChild(el);
  const g=ghMake(el.querySelector("canvas"),f.s), h=el.querySelector("h2"), c=el.querySelector(".fb-c"), at=(ms,fn)=>setTimeout(()=>{ if(el.isConnected&&!el._x) fn(); },ms), bye=()=>{ if(el._x) return; el._x=1; el.classList.add("bye"); setTimeout(()=>{ if(g) g.stop(); el.remove(); },350); };
  if(g){ g.G.pose="f"; g.G.s=g.G.ts=.62; g.at(2.2,.1); g.G.k=6; g.to(0,0); at(900,()=>g.jelly(4)); at(1300,()=>g.jelly(4)); }
  at(1150,()=>c.classList.add("on")); let i=0,d=60; const roll=()=>{ if(el._x||!el.isConnected) return; h.textContent=A[i++%A.length]; d*=1.13; if(d<420) setTimeout(roll,d); else { h.textContent=mine?"你！":wwNm(r,f.u); c.classList.add("hit"); if(g){ g.pose("b"); g.G.ts=.8; g.jelly(5); at(900,()=>{ g.pose("i"); g.G.ts=.72; }); } if(mine) try{ navigator.vibrate&&navigator.vibrate([40,60,40]); }catch(e){} setTimeout(()=>{ el.onclick=bye; },400); setTimeout(bye,mine?5200:4000); } }; at(1250,roll); }
function fbCheck(r){ const f=fbOn(r); if(!f||r.st!=="on"||document.getElementById("fbPop")||document.getElementById("wwRv")||document.getElementById("wwDw")||document.getElementById("qiPop")||document.getElementById("wwSheet")||document.getElementById("wwAnn")||document.activeElement&&document.activeElement.id==="wwMsg") return false; let s={}; try{ s=JSON.parse(localStorage.getItem("hc_ww_seen")||"{}")||{}; }catch(e){} if(r.alive[wwMe()]&&!s[r.id]) return false; if(!qiOnce(`${r.id}:f${r.day}`)) return false; if(Date.now()-r.at>9e4) return false; fbShow(r); return true; }
setInterval(()=>{ const r=qgRoom(); if(r&&fbOn(r)&&!document.hidden) fbCheck(r); },1500);   /* 前一個畫面（身分牌、天亮）關掉後就接著抽 */
