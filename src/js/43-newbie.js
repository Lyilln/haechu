/* =========================================================
   12/14 新手三件事（粉絲端第一次登入）：不再一路按「下一個」看完整套教學，
   先做三件事：追一位藝人 → 看一次重播 → 收第一張小卡；其他功能第一次點開時才跳那一頁的小教學
   ・進度記在 K.tours（跟帳號走）：nq:on 開始、nq:rp 看過重播、nq:card 收過卡、nq:end 收起來
   ========================================================= */
const nqK=k=>{ const s=session()||{}; return (s.email||"")+"|nq:"+k; };
const nqGet=k=>!!(S.get(K.tours,{})||{})[nqK(k)];
const nqSet=k=>{ const T=S.get(K.tours,{})||{}; if(T[nqK(k)]) return; T[nqK(k)]=Date.now(); S.set(K.tours,T); };
const nqFol=()=>followed().some(g=>g!=="tdm_g"&&groupOf(g)&&grpMembers(g).some(m=>MEMBERS[m]&&!MEMBERS[m].official));
const nqSteps=()=>[nqFol(),nqGet("rp"),nqGet("card")||myCardN()>0];
function nqStart(){ const s=session()||{}, e=s.email||"", T=S.get(K.tours,{})||{}; T[e+"|full:fan"]=true; T[e+"|fan:home"]=true; T[e+"|nq:on"]=Date.now(); S.set(K.tours,T);
  const d=S.get(K.onboard,{}); d[e]=true; S.set(K.onboard,d); tourDemoOff(); ui.coach=null; const c=document.getElementById("coach"); if(c) c.remove(); document.documentElement.classList.remove("coach-lock"); nqPaint(); }
function nqPaint(){ let el=document.getElementById("nq"); try{ const s=session(); const show=s&&s.role==="fan"&&!s.uni&&nqGet("on")&&!nqGet("end")&&route().role==="fan"&&!document.getElementById("coach");
  if(!show){ if(el) el.remove(); return; } const st=nqSteps(), n=st.filter(Boolean).length, all=n===3;
  if(!el){ el=document.createElement("div"); el.id="nq"; el.className="nq"; document.body.appendChild(el); }
  const open=ui.nqOpen!==false, cur=st.indexOf(false);
  const rows=[["追一位藝人","在「探索」找喜歡的按加入","nqFol","fol"],["看一場重播","在「直播」裡點一場","nqRp","play"],["收第一張小卡",st[0]&&st[1]?"送你的，現在就能拿":"前兩件做完就送你","nqCard","card"]];
  const h=`<div class="nq-c ${open?"on":""}"><button class="nq-h" data-a="nqTg" aria-expanded="${open}"><b>${all?"三件事都做完了":open||!rows[cur]?"新手三件事":`下一件：${rows[cur][0]}`}</b><span class="nq-bar">${st.map(x=>`<i class="${x?"on":""}"></i>`).join("")}</span><svg viewBox="0 0 24 24" class="nq-ar"><path d="M6 9.500l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    ${open?`<div class="nq-b">${all?`<p class="nq-fin">其他功能第一次點開時，會有那一頁的小教學。</p><button class="nq-x" data-a="nqEnd">好</button>`:rows.map(([t,d,a,ic],i)=>`<div class="nq-r ${st[i]?"ok":""} ${i===cur?"cur":""}">${st[i]?`<i class="nq-ck"></i>`:cwIc(ic)}<span><b>${t}</b><small>${st[i]?"完成":d}</small></span>${st[i]?"":i===2?(st[0]&&st[1]?`<button data-a="${a}">拿小卡</button>`:""):`<button data-a="${a}">去做</button>`}</div>`).join("")}</div>`:""}</div>`;
  if(el._h!==h){ el.innerHTML=h; el._h=h; } }catch(e){ if(el) el.remove(); } }
setInterval(nqPaint,1200); window.addEventListener("hashchange",()=>{ try{ if(/\/replay\?id=/.test(location.hash)) nqSet("rp"); }catch(e){} setTimeout(nqPaint,60); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a^="nq"]'); if(!t) return; const a=t.dataset.a; if(!/^nq[A-Z]/.test(a)) return; e.stopPropagation();
  if(a==="nqTg"){ ui.nqOpen=ui.nqOpen===false; }
  else if(a==="nqFol"){ ui.feedTab="discover"; navRoot("#/fan"); window.scrollTo(0,0); ui.nqOpen=false; }
  else if(a==="nqRp"){ ui.feedTab="live"; navRoot("#/fan"); window.scrollTo(0,0); ui.nqOpen=false; }
  else if(a==="nqCard"){ const c=typeof rwPcDraw==="function"?rwPcDraw():""; nqSet("card");
    if(c){ const prev=serIds(c); giveItem([c]); try{ rwPcLog(c,"新手"); }catch(_){} render(); setTimeout(()=>{ try{ openNewCard(c,prev); confetti(innerWidth/2,innerHeight*.4); }catch(_){} },120); toast("第一張小卡收進卡冊了"); }
    else { rwGive("gacha",{why:"新手三件事"}); toast("你追的藝人還沒有小卡，先送你一張小卡單抽券，卡池開放就能抽"); } }
  else if(a==="nqEnd"){ nqSet("end"); }
  nqPaint(); },true);
const LVD_K="daisuki_lvdown";
/* 12/14 等級掉了：本人收到通知，管理員也收到（以前只要本人不講，管理員就不知道有人被降級） */
function lvWatch(){ try{ const s=session(); if(!s||!s.email||(typeof sbxOn==="function"&&sbxOn())) return; if(HB_ON&&!HB.pulled) return; const v=myLevel(); if(!v||!v.code) return;
  const k=acK("hc_lv_last_"+s.role), rank=x=>x.li*10+x.si; let last=null; try{ last=JSON.parse(localStorage.getItem(k)||"null"); }catch(e){} if(last&&lvdTb(last.code)!==lvdTb(v.code)) last=null;   /* 練習生表換成財富榜（或換回來）不算掉級 */
  /* 1/1 連續兩次（隔一分鐘）都比較低才算真的掉：資料還沒載完的那一下不要亂通知 */
  const dn=!!last&&rank(v)<rank(last); if(dn&&!(lvWatch.q&&lvWatch.q.k===k&&lvWatch.q.c===v.code&&Date.now()-lvWatch.q.t>4e4)){ if(!lvWatch.q||lvWatch.q.k!==k||lvWatch.q.c!==v.code) lvWatch.q={k,c:v.code,t:Date.now()}; return; } lvWatch.q=null;
  localStorage.setItem(k,JSON.stringify({li:v.li,si:v.si,code:v.code,ts:Date.now()}));
  if(!last||!dn){ if(last&&rank(v)>rank(last)){ const em=String(s.email).toLowerCase(), o=S.get(LVD_K,{})||{}, z=(o.L||[]).find(x=>x.em===em); if(z&&!z.u&&z.ts>((o.d||{})[em]||0)) mkEdit(LVD_K,q=>{ const x={...(q||{})}; x.L=[{em,f:last.code,t:v.code,p:Math.round(+points()||0),ts:Date.now(),u:1}].concat(x.L||[]).slice(0,200); return {v:x}; }).catch(()=>{}); } return; }   /* 升回去也記一筆，後台才知道不用改名字了 */
  const who=s.role==="artist"&&s.member&&MEMBERS[s.member]?artName(s.member,"feed"):((ACCOUNTS[s.email]||{}).name||s.email), txt=`${who}（@${acctUser(s.email)}）從 ${last.code} 掉到 ${v.code}（現在 ${fmt(points())} 積分）`;
  const it={em:String(s.email).toLowerCase(),f:last.code,t:v.code,p:Math.round(+points()||0),ts:Date.now()}; mkEdit(LVD_K,o=>{ const x={...(o||{})}; x.L=[it].concat(x.L||[]).slice(0,200); return {v:x}; }).catch(()=>{});
  feedPush({kind:"core",self:true,text:`你的等級從 ${last.code} 掉到 ${v.code}，積分再回到門檻就會升回去`},"u:"+s.email);
  Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).role==="admin"&&e!==s.email).forEach(e=>feedPush({kind:"core",self:true,text:`等級下降：${txt}`},"u:"+e)); }catch(e){} }
setInterval(lvWatch,60e3); setTimeout(lvWatch,15e3);
/* 12/14 數字滾動（照 ola 的做法：數字從舊值順順地滾到新值，不是直接跳）。
   用法：<span data-roll="key" data-v="123">123</span>；同一個 key 換值時就滾，第一次出現不滾 */
const ROLL={};
const rollFmt=(v,el)=>el.dataset.sign&&v>0?"+"+fmt(v):fmt(v);
function rollScan(){ try{ const red=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-roll]").forEach(el=>{ const k=el.dataset.roll, v=Math.round(+el.dataset.v||0); if(el._rv===v) return; const from=ROLL[k]; ROLL[k]=v; el._rv=v;
    if(from==null||from===v||red){ el.textContent=rollFmt(v,el); return; }
    const t0=performance.now(), D=Math.min(900,350+Math.abs(v-from)/4); el.textContent=rollFmt(from,el);
    const step=t=>{ if(el._rv!==v) return; const p=Math.min(1,(t-t0)/D), e=1-Math.pow(1-p,3); el.textContent=rollFmt(Math.round(from+(v-from)*e),el); if(p<1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); }catch(e){} }
let _rollQ=0; new MutationObserver(()=>{ if(_rollQ) return; _rollQ=requestAnimationFrame(()=>{ _rollQ=0; rollScan(); }); }).observe(document.body,{childList:true,subtree:true});
const rollN=(k,v,sign)=>`<span data-roll="${k}" data-v="${Math.round(v)}"${sign?' data-sign="1"':""}>${sign&&v>0?"+":""}${fmt(Math.round(v))}</span>`;
