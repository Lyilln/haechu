/* ---------- 出道準備（只有出道組看得到的工作區）
   ・每個人改自己的資料（藝名、生日、照片、介紹）
   ・匿名投票（隊長選舉、出道曲、隊內定位…只看得到票數，不知道誰投誰）
   ・被推舉為隊長的人可以改團體的全部內容（出道申請那一頁）
   ・存草稿＝只存在這支手機；儲存＝團員都看得到；正式送出＝交給管理員審核 ---------- */
const SVP="daisuki_sv_prep", SVPV="daisuki_sv_pv";
function svPrep(){ const s=svSeason(); if(!s) return {}; if(s.demo) return ui.svDP||(ui.svDP={leader:"",mem:{},polls:[]}); return ((S.get(SVP,{})||{})[s.id])||{leader:"",mem:{},polls:[]}; }
/* 12/24 事故：原本是「拿這支手機的整份資料蓋回去」，手機還沒同步到最新就會把別人剛改的（隊長、定位、出道申請）蓋掉。
   改成：畫面先照本機改（馬上看得到），真正存檔時去伺服器拿最新那份、只套用這一次的改動再存（mkEdit），不會再蓋掉別人的東西 */
function svPrepSet(fn){ const s=svSeason(); if(!s) return; if(s.demo){ fn(svPrep()); return; } const sid=s.id, D0={leader:"",mem:{},polls:[]}, J=x=>JSON.stringify(x===undefined?null:x);
  /* 12/24 第二版：fn 只跑一次（之前跑兩次，第二次視窗已經關了，讀到空白→生日、定位被清掉）。
     先在本機算出「改了哪些」，存檔時只把這些改動套到伺服器最新那份上 */
  const A0=S.get(SVP,{})||{}, old=JSON.parse(JSON.stringify(A0[sid]||D0)), P=JSON.parse(JSON.stringify(old)); fn(P);
  const patch=[]; new Set([...Object.keys(old),...Object.keys(P)]).forEach(k=>{ if(J(old[k])===J(P[k])) return;
    if(k==="mem"){ const o=old.mem||{}, n=P.mem||{}; Object.keys(n).forEach(id=>{ if(J(o[id])!==J(n[id])) patch.push(Q=>{ Q.mem=Q.mem||{}; Q.mem[id]={...(Q.mem[id]||{}),...n[id]}; }); }); }
    else if(k==="polls"){ const o={}; (old.polls||[]).forEach(p=>o[p.id]=J(p)); (P.polls||[]).forEach(p=>{ if(o[p.id]===J(p)) return; const c=JSON.parse(J(p)); patch.push(Q=>{ Q.polls=Q.polls||[]; const x=Q.polls.findIndex(y=>y.id===c.id); if(x>=0) Q.polls[x]=c; else Q.polls.push(c); }); }); }
    else if(k==="draft"&&P.draft){ const n=JSON.parse(J(P.draft)), o=JSON.parse(J(old.draft))||{}; patch.push(Q=>{ Q.draft=svDbClean(svDbMg(Q.draft,n,o)); if(Q.draft.mems) Q.draft.mems=svQuitMems(Q.draft.mems); }); }
    else { const v=P[k]===undefined?undefined:JSON.parse(J(P[k])); patch.push(Q=>{ if(v===undefined) delete Q[k]; else Q[k]=v; }); } });
  if(!patch.length) return;
  try{ hbWriteLocal(SVP,{...A0,[sid]:P}); }catch(e){}
  mkEdit(SVP,v=>{ const A={...(v||{})}, Q=JSON.parse(JSON.stringify(A[sid]||D0)); patch.forEach(f=>f(Q)); A[sid]=Q; return {v:A}; }).catch(()=>{ toast("沒存到，網路好一點再試一次"); }); }
const svPv=id=>{ const s=svSeason(); return s&&s.demo?((ui.svDPV||{})[id]||{}):(((S.get(SVPV,{})||{})[id])||{}); };
/* 12/23 誰投了哪個（只有管理員看）：存在大家共用的地方。之前投的票只記在自己手機帳號裡，成員打開 App 時自動補上（只補不蓋） */
const SVPVW="daisuki_sv_pvw";
function svPvWho(pid,mid,n){ mkEdit(SVPVW,v=>{ const A={...(v||{})}; A[pid]={...(A[pid]||{})}; if(A[pid][mid]===String(n)) return false; A[pid][mid]=String(n); return {v:A}; }).catch(()=>{}); }
function svPvBackfill(s){ try{ if(!s||s.demo||ui.svPvBf===s.id) return; const me=svMe(s); if(!me||!(s.debut||[]).includes(me.id)) return; ui.svPvBf=s.id; const M=svPvMine(), W=S.get(SVPVW,{})||{}, P=svPrep(), need=(P.polls||[]).filter(p=>M[p.id]&&!((W[p.id]||{})[me.id]));
  if(need.length) mkEdit(SVPVW,v=>{ const A={...(v||{})}; let ch=false; need.forEach(p=>{ A[p.id]={...(A[p.id]||{})}; if(!A[p.id][me.id]){ A[p.id][me.id]=String(M[p.id]); ch=true; } }); return ch?{v:A}:false; }).catch(()=>{}); }catch(e){} }
const svPvMine=()=>{ const s=svSeason(); return s&&s.demo?(ui.svDPVm||{}):(S.get(acK("daisuki_sv_pvd"),{})||{}); };
const svMe=s=>s.demo?svEntries()[0]:svMyEntry();
const svIsLeader=s=>{ const me=svMe(s), P=svPrep(); return !!me&&P.leader===me.id; };
/* 12/25 她：第 1 名出道的人一定是 C 位（官 C），定位裡永遠帶著「C位」，拿不掉 */
const svIsC=id=>{ try{ const s=svSeason(); return !!s&&(s.debut||[])[0]===id; }catch(e){ return false; } };
const svWithC=(id,pos)=>{ pos=String(pos||"").trim(); if(!svIsC(id)) return pos; if(/(^|[\s\/／、,，・·])(C\s*位|center|센터)/i.test(pos)||/^C\s*位/i.test(pos)) return pos; return pos?`C位 / ${pos}`:"C位"; };
/* 12/27 Yone 遇到的：申請表最上面那格是「填表的人」（隊長），不是打開來看的人。以前用打開的人去判斷 C 位 → 官 C 打開時，隊長那格就多出「C位」。
   填表的人＝出道組裡不在「其他成員」名單的那一位；找不到就用隊長 */
const svDbOwn=(s,f,P,me)=>{ const A=((f||{}).mems||[]).map(m=>normAcct(m.acc)).filter(Boolean), D=s.debut||[], L=D.filter(id=>{ const e=(svById(id)||{}).email; return e&&!A.includes(normAcct(acctUser(e)))&&!A.includes(normAcct(e)); }); return L.length===1?L[0]:L.includes(P.leader)||(!L.length&&P.leader)?P.leader:me; };
const svDbOwnSet=(s,f,P,me)=>{ const id=svDbOwn(s,f,P,me), x=svById(id)||{}; const mx=me&&svById(me); f.svEm=x.email||""; f.svLd=id===P.leader?"隊長":""; f.svMi=me&&me!==id&&mx?(f.mems||[]).findIndex(m=>[normAcct(acctUser(mx.email)),normAcct(mx.email)].includes(normAcct(m.acc))):-1;
  f.svWho=me&&(id===me||f.svMi>=0)?"":`${id===P.leader?"隊長・":""}${f.name||x.name||""}`; return id; };
const svMemOf=(id,T)=>{ const o={...T(id),...((svPrep().mem||{})[id]||{})}; o.pos=svWithC(id,o.pos); return o; };
function svPrepHtml(s){ svPvBackfill(s); setTimeout(()=>svPvAuto(s),0); const me=svMe(s), D=s.debut||[]; if(!me||!D.includes(me.id)) return ""; const P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, ld=P.leader, lead=ld===me.id;
  const f=P.draft||{}, ck=P.draft?dbCheck(f):[], done=ck.filter(x=>x[1]).length;
  const polls=(P.polls||[]).filter(p=>!p.closed).slice().reverse().map(p=>{ const V=svPv(p.id), tot=Object.values(V).reduce((a,b)=>a+b,0), selfI=p.lead?(p.ids||D).indexOf(me.id):-1, mine0=svPvMine()[p.id], redo=!p.closed&&selfI>=0&&mine0===String(selfI+1), mine=redo?"":mine0, show=mine||p.closed, mx=Math.max(0,...p.opts.map((o,i)=>V[i]||0));   /* 12/22 隊長選舉不能投自己；之前投到自己的人可以重投（只有她自己這一票會改） */
    return `<div class="sv3-pl"><b>${esc(p.q)}${p.lead?"<i>隊長選舉</i>":""}${p.closed?"<i>已結束</i>":""}</b>${p.opts.map((o,i)=>{ const n=V[i]||0, pc=tot?Math.round(n/tot*100):0; return show?`<div class="sv3-po ${p.closed?svPvWinCls(p,n,mx,i):""} ${mine===String(i+1)?"me":""}"><span style="width:${pc}%"></span><em>${esc(o)}</em><small>${n} 票</small></div>`:i===selfI?`<div class="sv3-po self"><em>${esc(o)}</em><small>你自己</small></div>`:`<button class="sv3-po" data-a="svPvo" data-v="${p.id}|${i}${redo?`|${selfI}`:""}"><em>${esc(o)}</em></button>`; }).join("")}${redo?`<p class="sv3-redo">你剛剛投到自己了，隊長選舉不能投自己，請重新選一位</p>`:""}
      <small class="sv3-pf">匿名・${tot} 人投了${p.closed?svPvHow(p):(()=>{ const h=svPvHalf(s,p); return h.tot*2>h.N&&h.tie?"・平手，等下一票":`・${h.need} 人投了就決定`; })()}${!p.closed&&(p.by===me.id||lead)?`<button data-a="svPvEnd" data-v="${p.id}">結束投票</button>`:""}</small></div>`; }).join("");
  return `<section class="sv3-prep">
    <div class="sv3-pc"><b>出道申請${P.draft?` <i class="sv7-n">${done}／${ck.length}</i>`:""}</b>${P.draft?`<p>${P.savedBy?`${esc(P.savedBy)} ${new Date(P.savedAt).toLocaleString()} 儲存`:""}${svSentRec(s)?"・已正式送出":""}</p><div class="sv3-ck">${ck.map(([l,ok])=>`<span class="${ok?"ok":""}">${ok?"✓":"○"} ${l}</span>`).join("")}${(k=>`<span class="${k?"ok":""}">${k?"✓":"○"} 手燈設計圖（選填）</span>`)((P.draft.pr||{}).stk)}</div>`:`<p>出道曲、MV、宣傳排程、結尾妖精、一位感言…都在團體出道申請頁裡填。</p>`}
      <button class="sv2-cta sm" data-a="svDebutApply">${lead?(svSentRec(s)?"修改出道申請":P.draft?"繼續填出道申請":"打開出道申請"):"看出道申請"}</button>${lead?"":`<p class="sv3-pf">只有隊長可以改內容</p>`}</div>
    <div class="sv3-pc"><b>匿名投票</b>${svPvDone(P)?`<div class="sv3-pvd">已決定　${svPvDone(P)}</div>`:""}<div class="ls-btns"><button class="btn btn-soft btn-sm" data-a="svPvNew" data-v="lead">隊長選舉</button><button class="btn btn-soft btn-sm" data-a="svPvNew">開新投票</button></div>${polls||`<p>出道曲、隊內定位、團名…大家意見不一樣就開投票，不會知道誰投誰。</p>`}</div></section>`; }
/* 12/22 管理員看出道組的工作區（只能看）：成員、出道申請填了什麼、投票結果 */
/* 聊天室輸入框跟著字變高（可以換行） */
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.id==="svChIn"){ t.style.height="auto"; t.style.height=Math.min(t.scrollHeight,160)+"px"; } },true);
/* 聊天室：自己往上捲去看舊訊息時，重畫不要把你拉回最下面 */
document.addEventListener("scroll",e=>{ const l=e.target; if(l&&l.id==="svChL") ui.svChUp=l.scrollHeight-l.scrollTop-l.clientHeight>40; },true);
/* 重新畫面時記得哪一塊是打開的 */
document.addEventListener("toggle",e=>{ const d=e.target; if(d&&d.classList&&d.classList.contains("sv-admd")) (ui.svAdmO=ui.svAdmO||{})[d.dataset.k]=d.open; },true);
function svPrepAdmHtml(s){ setTimeout(()=>svPvAuto(s),0); const P=svPrep(), D=s.debut||[], all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, f=P.draft||{}, ck=P.draft?dbCheck(f):[], pr=P.draft?prOf(f):{}, ld=P.leader;
  const row=(l,v)=>v?`<div class="sva-kv"><small>${l}</small><p>${esc(String(v)).replace(/\n/g,"<br>")}</p></div>`:"";
  /* 12/23 管理員看得到誰投了什麼（成員那邊還是匿名）：讀每位成員自己帳號裡記的那一票 */
  const W=S.get(SVPVW,{})||{}, VM=D.map(id=>({id,name:svMemOf(id,T).name,m:Object.keys(W).reduce((o,pid)=>{ if((W[pid]||{})[id]) o[pid]=W[pid][id]; return o; },{})}));
  const polls=(P.polls||[]).filter(p=>!p.closed).slice().reverse().map(p=>{ const V=svPv(p.id), tot=Object.values(V).reduce((a,b)=>a+b,0), mx=Math.max(0,...p.opts.map((o,i)=>V[i]||0)), who=i=>VM.filter(x=>x.m[p.id]===String(i+1)).map(x=>esc(x.name)), none=VM.filter(x=>!x.m[p.id]).map(x=>esc(x.name));
    return `<div class="sv3-pl"><b>${esc(p.q)}${p.lead?"<i>隊長選舉</i>":""}${p.closed?"<i>已結束</i>":""}</b>${p.opts.map((o,i)=>{ const n=V[i]||0, pc=tot?Math.round(n/tot*100):0, w=who(i); return `<div class="sv3-po ${svPvWinCls(p,n,mx,i)}"><span style="width:${pc}%"></span><em>${esc(o)}</em><small>${n} 票</small></div>${w.length?`<p class="sv3-vw">${w.join("、")}</p>`:""}`; }).join("")}<small class="sv3-pf">${(()=>{ const named=D.length-none.length; return `${tot} 人投了${named<tot?`・有 ${tot-named} 人的名字要等她打開 App 才會出現`:none.length?`・還沒投：${none.join("、")}`:"・大家都投了"}${p.closed?svPvHow(p):(()=>{ const h=svPvHalf(s,p); return h.tot*2>h.N&&h.tie?"・平手，等下一票或發起人結束":`・${h.need} 人投了就決定`; })()}`; })()}</small>${!p.closed&&tot&&svPvHalf(s,p).tie?`<div class="sv3-pick"><span>平手卡住了？主持人決定：</span>${p.opts.map((o,i)=>(V[i]||0)===mx?`<button data-a="svPvPick" data-v="${p.id}|${i}">${esc(o)}</button>`:"").join("")}<button class="dr" data-a="svPvPick" data-v="${p.id}|draw">抽籤</button></div>`:""}</div>`; }).join("");
  return `<section class="sv3-prep">
    <div class="sv3-pc"><b>成員</b><small class="sv3-pf" style="display:block;margin:-4px 0 8px">點成員可以設為隊長、改定位</small><div class="sv3-mm">${D.map(id=>{ const x=svMemOf(id,T); return `<button class="sv3-m sv3-mb" data-a="svAdmMem" data-v="${id}"><span class="sv2-p">${svPh(x)}</span><b>${esc(x.name)}${id===ld?"<i>隊長</i>":""}</b><small>${esc(x.pos||"定位未定")}</small></button>`; }).join("")}</div></div>
    <div class="sv3-pc"><b>團體出道申請</b>${P.draft?`<p>${ck.filter(x=>x[1]).length}／${ck.length} 項完成${P.savedBy?`・${esc(P.savedBy)} ${new Date(P.savedAt).toLocaleString()} 儲存`:""}${svSentRec(s)?"・已正式送出":""}</p><div class="sv3-ck">${ck.map(([l,ok])=>`<span class="${ok?"ok":""}">${ok?"✓":"○"} ${l}</span>`).join("")}</div><button class="sv2-cta sm" data-a="svDbView">看申請內容</button>
      ${f.teaser?`<img class="sva-tz" src="${esc(f.teaser)}" alt="">`:""}${row("團名",f.gname)}${row("專輯名稱",pr.album)}${row("曲目表",pr.trk)}${row("專輯介紹",pr.desc)}${row("製作人員",pr.credit)}${row("粉絲名",pr.fan)}`:`<p>隊長還沒打開出道申請。</p>`}</div>
    <div class="sv3-pc"><b>匿名投票</b>${svPvDone(P)?`<div class="sv3-pvd">已決定　${svPvDone(P)}</div>`:""}${(()=>{ try{ const u=snUser("o:pdg"); return u?`<div class="sv3-pvd">團體 SNS 帳號　<b>@${esc(u.u)}</b>${(P.draft||{}).gname?`・申請表團名：${esc(P.draft.gname)}`:""}</div>`:""; }catch(e){ return ""; } })()}${polls||svPvDone(P)&&`<p>現在沒有進行中的投票。</p>`||`<p>還沒有人開投票。</p>`}</div></section>`; }
/* 結束投票；隊長選舉票最多（不同票）的人當隊長 */
function svPvClose(id){ const s=svSeason(), V=svPv(id); svPrepSet(P=>{ const p=(P.polls||[]).find(x=>x.id===id); if(!p) return; p.closed=Date.now(); if(p.win==null){ const n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); if(mx&&n.filter(x=>x===mx).length===1) p.win=n.indexOf(mx); } if(P.draft&&!p.lead) svPvFill(P.draft,{polls:[p]}); if(p.lead){ const n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(...n); if(mx&&n.filter(x=>x===mx).length===1) P.leader=(p.ids||s.debut||[])[n.indexOf(mx)]||P.leader; } }); }
/* 12/24 她：已結束的投票不要留著；結果自動帶進出道申請（只補空白的欄位，隊長已經填的不蓋） */
const svPvRes=p=>{ if(!p.closed) return null; if(p.win!=null) return p.opts[p.win]; const V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); return mx&&n.filter(x=>x===mx).length===1?p.opts[n.indexOf(mx)]:null; };
const SV_PVF=[[/團名/,"gname"],[/粉絲名/,"pr.fan"],[/問候語|口號/,"greet"],[/專輯名/,"pr.album"],[/主打|出道曲|歌名/,"song"]];
function svPvFill(f,P){ (P.polls||[]).forEach(p=>{ if(p.lead) return; const r=svPvRes(p), m=r&&SV_PVF.find(x=>x[0].test(p.q)); if(!m) return; if(m[1].startsWith("pr.")){ const k=m[1].slice(3); f.pr=f.pr||{time:"18:00",cv:[],vk:"",trk:""}; if(!f.pr[k]) f.pr[k]=r; } else if(!f[m[1]]) f[m[1]]=r; }); return f; }
const svPvDone=P=>(P.polls||[]).filter(p=>p.closed&&!p.lead).map(p=>{ const r=svPvRes(p); return r?`<span>${esc(p.q)}：<b>${esc(r)}</b></span>`:""; }).join("");
/* 12/24 她：平手卡住 → 主持人（管理員）可以直接選一個、或抽籤。p.win＝最後決定的選項 */
const svPvWinCls=(p,n,mx,i)=>p.win!=null?(i===p.win?"win":""):(n===mx&&n?"win":"");
const svPvHow=p=>p.win==null?"":p.how==="draw"?`・平手，抽籤決定：${esc(p.opts[p.win]||"")}`:`・平手，主持人決定：${esc(p.opts[p.win]||"")}`;
function svPvPick(id,i,how){ const s=svSeason(); svPrepSet(P=>{ const p=(P.polls||[]).find(x=>x.id===id); if(!p||p.closed) return; p.closed=Date.now(); p.win=i; p.how=how; if(P.draft&&!p.lead) svPvFill(P.draft,{polls:[p]}); if(p.lead) P.leader=(p.ids||s.debut||[])[i]||P.leader; }); }
/* 12/24 她：一直沒上線的成員不能讓大家乾等 → 投票人數過半（7 人投到 4 票）而且第一名只有一個，就自動結束、照第一名決定；平手就等下一票或發起人按「結束投票」 */
function svPvHalf(s,p){ const N=(p.ids||s.debut||[]).length||(s.debut||[]).length, V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), tot=n.reduce((a,b)=>a+b,0), mx=Math.max(0,...n); return {N,tot,need:Math.floor(N/2)+1,tie:n.filter(x=>x===mx).length>1,ok:N>0&&tot*2>N&&mx>0&&n.filter(x=>x===mx).length===1}; }
function svPvAuto(s){ try{ if(!s||s.demo) return; if(typeof HB!=="undefined"&&HB_ON&&!HB.pulled) return;   /* 還沒跟伺服器同步完不要動任何東西 */ { const need=(svPrep().polls||[]).filter(p=>p.closed&&p.win==null&&!(ui.svPvWb||{})[p.id]).map(p=>{ const V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); return mx&&n.filter(x=>x===mx).length===1?[p.id,n.indexOf(mx)]:null; }).filter(Boolean);
      if(need.length){ need.forEach(([id])=>ui.svPvWb={...(ui.svPvWb||{}),[id]:1}); svPrepSet(P=>need.forEach(([id,i])=>{ const p=(P.polls||[]).find(x=>x.id===id); if(p&&p.win==null) p.win=i; })); } }   /* 12/25 已結束的投票把結果記在投票上（只補沒有的），帳號名、申請表都直接讀這個 */ (svPrep().polls||[]).forEach(p=>{ if(p.closed||(ui.svPvAc||{})[p.id]) return; if(svPvHalf(s,p).ok){ ui.svPvAc={...(ui.svPvAc||{}),[p.id]:1}; svPvClose(p.id); setTimeout(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); },60); } }); }catch(e){} }
/* 存出道申請：去掉上傳中的暫存網址 */
/* 12/29 事故（Yone）：以前只清最外層，小卡、公放卡、概念照的預覽圖（blob:，只有那次打開 App 有效）也被存進去，
   重開後預覽圖失效、蓋住真正的照片，看起來像照片不見了。現在每一層都清；讀出來時也清一次，已經存進去的不用重傳 */
const svDbClean=f=>{ const o=JSON.parse(JSON.stringify(f||{})); ["busy","editId","sent","svEm","svWho","svMi","svLd","svRo","_o"].forEach(k=>delete o[k]); const w=v=>{ if(Array.isArray(v)) return v.map(w); if(v&&typeof v==="object"){ Object.keys(v).forEach(k=>{ v[k]=w(v[k]); }); return v; } return typeof v==="string"&&v.startsWith("blob:")?"":v; }; return w(o); };
/* 兩個人同時開著申請表：只寫入「我改過的那幾格」，別人剛存的照片不會被蓋掉（base＝最新的、mine＝我的、old＝我打開時的） */
/* 1/1 成員名單一格一格合併：兩個人同時改自己的介紹，兩份都留著 */
function svDbMg(base,mine,old){ const O=x=>x&&typeof x==="object"&&!Array.isArray(x), J=x=>JSON.stringify(x===undefined?null:x), out={...(O(base)?base:{})}; new Set([...Object.keys(mine||{}),...Object.keys(old||{})]).forEach(k=>{ const m=(mine||{})[k], o=(old||{})[k]; if(J(m)===J(o)) return; if([m,o,out[k]].every(v=>Array.isArray(v)&&v.length&&v.length===m.length&&v.every(O))){ out[k]=out[k].map((b,i)=>svDbMg(b,m[i],o[i])); return; } if(O(m)&&(O(o)||O(out[k]))) out[k]=svDbMg(out[k],m,O(o)?o:{}); else if(m===undefined) delete out[k]; else out[k]=m; }); return out; }

/* 名次卡：叫到名字時跳出來（像節目的名次圖）。每一季換一種設計（三角／稜鏡／X），有跟上一次發表比的名次變化 */
function svFc(t,i,st,sp){ const s=svSeason(), L=layer.querySelector(".svx"); if(!s||!L) return; const d=svTheme()==="b"?1:0,   /* 11/18：女團從頭到尾粉紅；男團藍；不用 X 的設計 */ prev=st==="r2"?(s.rk||{}).r1:st==="final"?(s.rk||{}).r2:null, pi=prev?prev.indexOf(t.id):-1, ch=prev?(pi<0?`<em class="up">NEW</em>`:pi>i?`<em class="up">▲ ${pi-i}</em>`:pi<i?`<em class="dn">▼ ${i-pi}</em>`:`<em>－</em>`):"";
  const age=t.bd?Math.floor((Date.now()-new Date(t.bd).getTime())/315576e5):0, v=svRkV(s,st)[t.id], ttl={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"}[st], old=L.querySelector(".svx-fc"); if(old) old.remove();
  const crown='<svg viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 14h20M3 12 1.5 3l6 4.5L12 1l4.5 6.5 6-4.5L21 12z"/></svg>';
  L.insertAdjacentHTML("beforeend",`<div class="svx-fc d${d}" data-i="${i}"><div class="fc-in"><i class="fc-gl"></i><div class="fc-ph">${t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</div><i class="fc-sh"></i>
    <div class="fc-tag"><b>PRODUCE DAY</b><span>${ttl}</span></div>
    <div class="fc-tri"><i class="t1"></i><i class="t2"></i><i class="t3"></i><div class="fc-rk"><span class="fc-cr">${crown}</span><b>${i+1}</b><small>位</small></div></div>
    <div class="fc-bar"><div><small>${esc(t.co||"個人練習生")}${ch?` ${ch}`:""}</small><b>${esc(t.name)}${age?`<span>（${age}）</span>`:""}</b></div>${v!=null?`<div class="fc-vv"><b data-t="${v}">0</b><small>票</small></div>`:""}</div></div>${sp?`<p class="fc-sp">「${esc(sp)}」</p>`:""}</div>`);
  /* 12/8 票數從 0 跳上去 */ const nb=L.querySelector(".svx-fc .fc-vv b[data-t]"); if(nb){ const to=+nb.dataset.t, t0=Date.now()+650; const tk=()=>{ if(!nb.isConnected) return; const k=Math.max(0,Math.min(1,(Date.now()-t0)/1100)), e=1-Math.pow(1-k,3); nb.textContent=fmt(Math.round(to*e)); if(k<1) requestAnimationFrame(tk); }; requestAnimationFrame(tk); } }
/* 候補：主持人說話，鏡頭帶到每一位（跟發表卡同一個樣子，名次換成候補） */
function svCam(t,lab,line,st){ const s=svSeason(), L=layer.querySelector(".svx"); if(!s||!L) return; const d=svTheme()==="b"?1:0, ttl={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"}[st], old=L.querySelector(".svx-fc"); if(old) old.remove();
  L.insertAdjacentHTML("beforeend",`<div class="svx-fc d${d} cam"><div class="fc-in"><div class="fc-ph">${t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</div><i class="fc-sh"></i>
    <div class="fc-tag"><b>PRODUCE DAY</b><span>${ttl}</span></div><div class="fc-rec"><i></i>LIVE</div>
    <div class="fc-tri"><i class="t1"></i><i class="t2"></i><div class="fc-rk"><b class="q">?</b><small>${esc(lab)}</small></div></div>
    <div class="fc-bar"><div><small>${esc(t.co||"個人練習生")}</small><b>${esc(t.name)}</b></div></div></div>
    ${line?`<p class="fc-host"><span>${SV_MIC}</span><b>${esc(svHostN(s))}</b>${esc(line)}</p>`:""}</div>`); }
/* 12/8 卡片收掉時飛進金字塔的那一格（不是直接淡掉） */
const svFcOut=()=>{ const c=layer.querySelector(".svx-fc"); if(!c) return; const card=c.querySelector(".fc-in"), slot=c.dataset.i!=null&&layer.querySelector(`.svx [data-r="${c.dataset.i}"]`);
  if(card&&slot){ const a=card.getBoundingClientRect(), b=slot.getBoundingClientRect(), k=Math.max(.12,b.width/a.width); card.style.animation="none"; card.style.transition="transform .5s cubic-bezier(.5,0,.2,1),opacity .5s ease-in"; card.style.transformOrigin="center";
    requestAnimationFrame(()=>{ card.style.transform=`translate(${(b.left+b.width/2)-(a.left+a.width/2)}px,${(b.top+b.height/2)-(a.top+a.height/2)}px) scale(${k})`; card.style.opacity=".2"; }); c.classList.add("fly"); setTimeout(()=>c.remove(),500); return; }
  c.classList.add("out"); setTimeout(()=>c.remove(),420); };
