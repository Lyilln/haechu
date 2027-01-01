/* HAECHU｜等級掉了的通知、數字滾動 */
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
