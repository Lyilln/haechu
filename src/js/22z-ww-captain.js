/* 12/27 她：「為什麼沒有警長、為什麼沒有遺言」「大家習慣狼人殺了，要讓大家一看到就知道怎麼玩」
   隊長＝警長：第一天天亮後先參選（上警）、沒參選的人投票，平手的人再投一次，還是平手就沒有隊長；一票算 1.5 票；出局時交給別人或不交（撕警徽）。
   遺言：第一晚出局的人（第一天結束前都能寫）、被投票出局的人（大家等他說完才天黑）。
   r.el＝選隊長中、r.lw＝留遺言中，都算在白天裡；正在進行的舊桌沒有 r.cf，就照舊不選。 */
const WW_EL={rt:{run:40e3,vote:60e3,lw:60e3},slow:{run:36e5,vote:72e5,lw:36e5}};
const wwElT=(r,k)=>r.qk&&QG_T[k]?QG_T[k]:(WW_EL[r.mode]||WW_EL.slow)[k];
const wwVw=(r,u)=>r.qk?fbVw(r,u):r.sh===u?1.5:1;
const wwTill=r=>r.gs?r.gs.dl:r.lw?r.lw.dl:r.el?r.el.dl:r.dl;
function wwTillSet(r,t){ if(r.gs) r.gs.dl=t; else if(r.lw) r.lw.dl=t; else if(r.el) r.el.dl=t; else r.dl=t; }
const wwStg=r=>r.gs?"G":r.lw?"L":r.el?r.el.st+(r.el.pk||""):"";
const wwStT=r=>r.lw?"遺言":r.el?"選隊長":"白天討論";
const wwElC=r=>wwAl(r).filter(u=>r.el&&(r.el.run||{})[u]);
const wwElRun=(r,u)=>!!(r.st==="on"&&r.el&&r.alive[u]&&(r.el.run||{})[u]);
const wwElV=r=>{ const A=wwAl(r), N=A.filter(u=>!(r.el.run||{})[u]); return N.length?N:A; };   /* 全部的人都參選，就大家互投 */
function wwElStart(r,now){ r.el={st:"run",dl:now+wwElT(r,"run"),run:{},v:{}}; if(r.mode==="rt") r.dl=now+WW_RT.day+6e5; }
function wwElDone(r,u,now,why){ delete r.el; r.v={}; r.sh=u||null; r.dl=wwDl(r,"day",now); wwLog(r,u?`${wwNm(r,u)} 當選隊長，投票算 1.5 票`:why); return r; }
function wwElStep(r,now){ const e=r.el, A=wwAl(r), late=!r.pr&&now>=e.dl, rt=r.mode==="rt";
  if(e.st==="run"){ if(!late&&!(rt&&A.every(u=>(e.run||{})[u]!==undefined))) return false; const C=wwElC(r);
    if(C.length<2) return wwElDone(r,C[0],now,"沒有人參選，這場沒有隊長"); e.st="vote"; e.v={}; e.dl=now+wwElT(r,"vote"); wwLog(r,`參選隊長：${C.map(u=>wwNm(r,u)).join("、")}`); return r; }
  if(!late&&!(rt&&wwElV(r).every(u=>(e.v||{})[u]))) return false;
  const T={}, V=wwElV(r); V.forEach(u=>{ const t=(e.v||{})[u]; if(t&&t!=="x"&&(e.run||{})[t]&&r.alive[t]) T[t]=(T[t]||0)+1; }); const mx=Math.max(0,...Object.values(T)), top=Object.keys(T).filter(t=>T[t]===mx);
  if(!top.length) return wwElDone(r,null,now,"沒有人投票，這場沒有隊長"); if(top.length===1) return wwElDone(r,top[0],now);
  if(e.pk) return wwElDone(r,null,now,"又平手了，這場沒有隊長"); e.pk=1; A.forEach(u=>e.run[u]=top.includes(u)?1:0); e.v={}; e.dl=now+wwElT(r,"vote"); wwLog(r,`隊長平手：${top.map(u=>wwNm(r,u)).join("、")}，再投一次`); return r; }
/* 被投出去：大家先聽他說完，再天黑。r.dl 往後放，還沒更新的手機才不會搶著跑下一步 */
function wwLwStart(r,u,now){ r.v={}; (r.lwq=r.lwq||{})[u]=1; r.lw={u,dl:now+wwElT(r,"lw")}; r.dl=r.lw.dl+6e5; }
/* 被投出去的人還有槍或隊長要處理：等他弄完再天黑 */
const wwLwMore=(r,u)=>(r.pend||{})[u]?"最後一個動作":r.cp&&r.cp.u===u?"交接隊長":"";
function wwLwCut(r,u){ if(r.lw&&r.lw.u===u&&!(r.lwq||{})[u]) r.lw.dl=wwLwMore(r,u)?Math.max(r.lw.dl,Date.now()+3e4):Math.min(r.lw.dl,Date.now()+6e3); }
/* ---------- 畫面 ---------- */
const wwNo=(r,u)=>`${r.seats.findIndex(s=>s.u===u)+1} 號 ${esc(wwNm(r,u))}`;
function wwLwHtml(r,me,ph){ const v=r.lw&&r.lw.u===me, s=r.seats.find(x=>x.u===me);
  return ph("你的遺言",v?undefined:false)+`<div class="wwg-ann" id="wwAnn"><div class="wwg-af"><i>${wwIni(s.n)}</i></div><h2>你停止活動了</h2><p>${v?"大家在等你說最後一段話":(r.clash&&r.clash.u===me?"保護和撤稿同時用在你身上，互相抵銷了，可以留最後一段話":"昨晚你被爆料了，可以留最後一段話")}<br>說完就不能再說話了</p><input id="wwLw" class="wwg-lwi" maxlength="80" placeholder="留下遺言…"><div class="wwg-two"><button class="wwg-btn" data-a="wwLwGo">送出遺言</button><button class="wwg-rib" data-a="wwLwX">${wwRib("不留了")}</button></div></div>`; }
function wwCapHtml(r,me,ph,sel){ const items=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>r.alive[x.u]), si=items.findIndex(x=>x.u===sel);
  setTimeout(()=>wwFanMount(r.id+":cap:"+r.day,items,si,k=>{ (ui.wwSel=ui.wwSel||{})[r.id]=items[k].u; wwRr(); }),0);
  return ph("交接隊長",false)+`<div class="wwg-pr" id="wwPr"><b>要把隊長交給誰？</b><small>${si>=0?`選了 <em>${wwNo(r,sel)}</em>`:"他的票會變成 1.5 票，不交就沒有隊長"}</small></div>${wwFanHtml()}<div class="wwg-bt"><button class="wwg-btn" data-a="wwCapGo" ${si>=0?"":"disabled"}>${si>=0?`交給 ${wwNo(r,sel)}`:"選一個人"}</button><button class="wwg-rib" data-a="wwCapX">${wwRib("不交（撕警徽）")}</button></div>`; }
function wwStageHtml(r,me,ph,wrap,sel){ const e=r.el, chat=(b,m)=>wrap("",ph(wwStT(r))+`<div class="wwg-wt">${wwFeed(r,me,m||"pub")}${b}</div>`), al=r.alive[me];
  if(r.lw) return chat(`<span class="wwg-lb">${(r.lwq||{})[r.lw.u]?`等 ${esc(wwNm(r,r.lw.u))} 留下遺言`:wwLwMore(r,r.lw.u)?`等 ${esc(wwNm(r,r.lw.u))} ${wwLwMore(r,r.lw.u)}`:"馬上天黑"}</span>`,"ro");
  if(!al) return chat("","ro");
  if(e.st==="run"){ const c=(e.run||{})[me]; return chat(`<span class="wwg-lb">${c===undefined?"要參選隊長（警長）嗎？隊長的票算 1.5 票":c?"你參選了・等其他人決定":"你不參選・等等投票選隊長"}</span><div class="wwg-ribs mid"><button class="wwg-btn sm" data-a="wwElR" data-v="1" ${c===1?"disabled":""}>參選</button><button class="wwg-rib wwm-b" data-a="wwElR" data-v="0" ${c===0?"disabled":""}>${wwRib("不參選","m")}</button></div>`); }
  const can=wwElV(r).includes(me), C=wwElC(r).filter(u=>u!==me), my=(e.v||{})[me], dv=(ui.wwDV||{})[r.id]||"chat", nm=wwElC(r).map(u=>wwNo(r,u)).join("、");
  if(!can) return chat(`<span class="wwg-lb">你參選了，說說為什麼要選你</span>`);
  if(dv!=="vote") return chat(`<span class="wwg-lb">${e.pk?"平手，再投一次：":"參選："}${nm}</span><div class="wwg-ribs"><button class="wwg-btn sm" data-a="wwDV" data-v="vote">${my?"改投":"選隊長"}</button></div>`);
  const items=r.seats.map((s,i)=>({u:s.u,n:i+1})).filter(x=>C.includes(x.u)), si=items.findIndex(x=>x.u===sel);
  setTimeout(()=>wwFanMount(r.id+":el:"+(e.pk||0),items,si,k=>{ (ui.wwSel=ui.wwSel||{})[r.id]=items[k].u; wwRr(); }),0);
  return wrap("wwg-act",ph("選隊長")+`<div class="wwg-pr" id="wwPr"><b>要選誰當隊長？</b><small>${si>=0?`選了 <em>${wwNo(r,sel)}</em>`:my?`你選了 <em>${my==="x"?"棄票":wwNo(r,my)}</em>・可以改`:"只有參選的人在扇子上"}</small><small class="wwg-cnt">已投票 ${wwElV(r).filter(u=>(e.v||{})[u]).length} / ${wwElV(r).length}</small></div>${wwFanHtml()}<div class="wwg-bt"><button class="wwg-btn" data-a="wwElV" ${si>=0?"":"disabled"}>${si>=0?`選 ${wwNo(r,sel)}`:"選一個人"}</button><div class="wwg-ribs"><button class="wwg-rib sm" data-a="wwElV" data-x="1">${wwRib("棄票","sm")}</button><button class="wwg-rib sm" data-a="wwDV" data-v="chat">${wwRib("回去討論","sm")}</button></div></div>`); }
/* 主持人小抄 */
function wwStageCue(r,o){ const e=r.el; o.wait=[]; if(r.lw){ const n=wwNm(r,r.lw.u), w=(r.lwq||{})[r.lw.u]; if(w) o.wait.push(`${n} 的遺言`); o.now="被投出去的人留遺言"; o.next="說完或時間到，就會天黑"; o.vote=w?`等 ${n} 的遺言`:wwLwMore(r,r.lw.u)?`等 ${n} ${wwLwMore(r,r.lw.u)}`:"馬上天黑"; return [`${n} 被大家投出去了，請留下遺言`]; }
  const run=e.st==="run", L=run?wwAl(r):wwElV(r), Q=run?e.run||{}:e.v||{}; L.forEach(u=>{ if(run?Q[u]===undefined:!Q[u]) o.wait.push(wwNm(r,u)); }); o.vote=`${run?"已決定":"已投票"} ${L.length-o.wait.length} / ${L.length}`;
  o.now=run?"大家決定要不要參選隊長（警長）":"沒參選的人投票選隊長"; o.next=run?"有兩個人以上參選，就投票選一個":"最高票的人當隊長，然後開始討論";
  return run?["天亮了！先選隊長，想當的人按「參選」，隊長的票算 1.5 票"]:["參選的人說說為什麼要選你，其他人按「選隊長」投票"]; }
document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest("[data-a]"); if(!t||!/^ww(ElR|ElV|LwGo|LwX|CapGo|CapX)$/.test(t.dataset.a)) return; const a=t.dataset.a, id=wwRid(), me=wwMe(), sel=ui.wwSel&&ui.wwSel[id], x=!!t.dataset.x, clr=()=>{ (ui.wwSel=ui.wwSel||{})[id]=null; };
  const go=f=>wwEdit(id,r=>{ if(!r||r.st!=="on") return false; const y=f(r); if(!y) return false; return wwStep(r,Date.now())||r; });
  if(a==="wwElR") go(r=>{ if(!r.el||r.el.st!=="run"||!r.alive[me]) return 0; (r.el.run=r.el.run||{})[me]=+t.dataset.v; return 1; });
  else if(a==="wwElV"){ go(r=>{ if(!r.el||r.el.st!=="vote"||!wwElV(r).includes(me)) return 0; if(!x&&(!sel||sel===me||!wwElC(r).includes(sel))) return 0; (r.el.v=r.el.v||{})[me]=x?"x":sel; return 1; }); clr(); (ui.wwDV=ui.wwDV||{})[id]="chat"; }
  else if(a==="wwCapGo"||a==="wwCapX"){ go(r=>{ if(!r.cp||r.cp.u!==me) return 0; if(a==="wwCapGo"){ if(!sel||!r.alive[sel]) return 0; r.sh=sel; wwLog(r,`${wwNm(r,me)} 把隊長交給 ${wwNm(r,sel)}`); } else wwLog(r,`${wwNm(r,me)} 沒有交出隊長（撕警徽），之後沒有隊長`); delete r.cp; wwLwCut(r,me); return 1; }); clr(); }
  else { const i=document.getElementById("wwLw"), v=((i||{}).value||"").trim().slice(0,80); if(a==="wwLwGo"&&!v){ toast("先寫一句，或按「不留了」"); return; }
    const bk=a==="wwLwGo"?qgBlock(wwGet(id),me,v):""; if(bk){ toast(bk); return; } go(r=>{ if(!(r.lwq||{})[me]) return 0; delete r.lwq[me]; const vt=r.lw&&r.lw.u===me; if(a==="wwLwGo") r.ch=(r.ch||[]).concat({u:me,n:wwNm(r,me),t:v,c:"pub",lw:vt?2:1,d:r.day,ts:Date.now()}).slice(-300); if(vt) wwLwCut(r,me); return 1; }); } });
