/* 12/28 AFTER PARTY 賺積分（她在群裡公告今天更新）：玩完 +100、贏了再 +100，一天最多 3 場。
   ・真人至少 3 位才算（自己跟電腦玩不給分）、自己練習不算、被電腦代玩到結束的不算
   ・每個人的手機只發自己的那一筆，編號固定（ww_場次_帳號），不會重複發；只發更新以後結束的場次，不補發、不動舊的分數 */
const WP_T0=Date.UTC(2026,11,28,6,20), WP_DONE=100, WP_WIN=100, WP_CAP=3, WP_MIN=3;
const wpReal=r=>r.seats.filter(s=>!/^bot:/.test(s.u)&&!(r.auto||{})[s.u]).length;
const wpAcct=()=>{ const s=session(); return !!(s&&s.email&&!(s.admin&&!s.uni)); };
const wpOk=(r,u)=>!!(r&&r.st==="done"&&r.win&&!r.pr&&(r.endAt||0)>=WP_T0&&r.seats.some(s=>s.u===u)&&!(r.auto||{})[u]&&wpReal(r)>=WP_MIN);
const wpDay=ts=>new Date(ts+8*36e5).toISOString().slice(0,10), wpId=(r,u)=>`ww_${r.id}_${u}`;
const wpN=(r,u)=>WP_DONE+(wwWon(r,u)?WP_WIN:0);
const wpToday=(L,u,ts)=>L.filter(g=>g&&g.to===u&&String(g.id).indexOf("ww_")===0&&wpDay(g.et||g.ts)===wpDay(ts)).length;
let wpBusy=0;
function wpPay(){ try{ const me=wwMe(); if(wpBusy||!me||!wpAcct()||!wwNet()||(HB_ON&&(!HB.tok||HB.ver[K.ptGrants]==null))) return; const now=Date.now(), have=new Set(ptGrantsAll().map(g=>g.id)), R=[];
  for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!k||k.indexOf(WW_P)!==0) continue; const r=S.get(k,null); if(r&&r.id&&wpOk(r,me)&&now-r.endAt<3*864e5&&!have.has(wpId(r,me))) R.push(r); }
  if(!R.length) return; R.sort((a,b)=>a.endAt-b.endAt); wpBusy=1;
  mkEdit(K.ptGrants,L0=>{ const L=(L0||[]).slice(), hv=new Set(L.map(g=>g&&g.id)); let add=0; R.forEach(r=>{ const id=wpId(r,me); if(hv.has(id)||wpToday(L,me,r.endAt)>=WP_CAP) return; L.push({id,to:me,n:wpN(r,me),why:`AFTER PARTY・${wwWon(r,me)?"贏了":"玩完一場"}`,by:"auto",ts:Date.now(),et:r.endAt}); hv.add(id); add++; }); return add?{v:ptGrKeep(L)}:false; })
    .then(ok=>{ wpBusy=0; if(ok){ ptCollect(); if(wwRid()) wwRr(); } }).catch(()=>{ wpBusy=0; }); }catch(e){ wpBusy=0; } }
setInterval(wpPay,9000);
/* 結算頁：這場拿到多少 */
function wpHtml(r,me){ if(r.pr||!r.seats.some(s=>s.u===me)||(r.endAt||0)<WP_T0) return ""; if(!wpAcct()) return ""; const g=ptGrantsAll().find(x=>x.id===wpId(r,me)); if(g) return `<p class="wp-g">+${g.n} 積分</p>`;
  return `<p class="wp-g no">${(r.auto||{})[me]?"這場由電腦代玩，沒有積分":wpReal(r)<WP_MIN?`真人 ${WP_MIN} 位以上才有積分`:wpToday(ptGrantsAll(),me,r.endAt)>=WP_CAP?`今天已經拿滿 ${WP_CAP} 場的積分了`:"積分計算中…"}</p>`; }
/* 積分表：後台貼過的版本沒有這兩行就自動補上 */
const WP_RULE=`➞AFTER PARTY 玩完 +${WP_DONE}｜一場，真人 ${WP_MIN} 位以上，一天最多 ${WP_CAP} 場（自動）\n➞AFTER PARTY 贏了 +${WP_WIN}｜跟玩完的分數一起加（自動）`;
const wpRules=t=>/AFTER PARTY/i.test(t)?t:/^➞綜藝你也來玩.*$/m.test(t)?t.replace(/^➞綜藝你也來玩.*$/m,m=>m+"\n"+WP_RULE):/^✦ App 自動加.*$/m.test(t)?t.replace(/^✦ App 自動加.*$/m,m=>m+"\n"+WP_RULE):t;
