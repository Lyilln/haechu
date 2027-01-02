/* ---------- 出道組有人退出（1/2 她：有人要自己 SOLO 出道，後台沒有地方可以移除） ----------
   管理員在後台「選秀」或出道組工作區按「退出出道組」：
   ・出道組名單、出道申請（草稿和已經送出、還沒核准的）拿掉這個人；照成員順序放的結尾妖精、小卡、公放卡跟著往前補，不會對錯人
   ・帳號本來就還是粉絲帳號，退出後不再鎖住：可以自己申請 SOLO 出道，也能報名下一季
   ・是隊長的話，隊長變回未定；要重選或由管理員指定。C 位由名單上的第一位接
   ・資料都留在 s.quit，可以「加回」。已經核准出道的團不走這裡，走團的「成員退團」 */
const svQAcc=e=>normAcct(acctUser(String(e||"")));
const svQuits=s=>((s||{}).quit||[]).filter(q=>q&&!q.back);
const SVQ_K=/^(me|m\d+)(.*)$/;
const svQIdx=k=>k==="me"?0:+k.slice(1)+1, svQKey=i=>i?"m"+(i-1):"me";
/* pr 裡「每位成員一格」的東西（結尾妖精、小卡、公放卡）照順序記成 me、m0、m1…：拿掉第 r 位，後面往前補；回傳拿掉的那些 */
function svQRekey(pr,r){ const keep={}; Object.keys(pr||{}).forEach(f=>{ const o=pr[f]; if(!o||typeof o!=="object"||Array.isArray(o)) return; const ks=Object.keys(o); if(!ks.length||!ks.every(k=>SVQ_K.test(k))) return; const n={}; ks.forEach(k=>{ const [,a,sf]=k.match(SVQ_K), i=svQIdx(a); if(i===r) (keep[f]=keep[f]||{})[sf]=o[k]; else n[svQKey(i>r?i-1:i)+sf]=o[k]; }); pr[f]=n; }); return keep; }
/* 申請表拿掉一個人。own＝最上面那格（填表的人）就是這個人 */
function svQDrop(f,acc,own){ if(!f) return null; const M=f.mems||[], i=M.findIndex(m=>svQAcc(m.acc||m.email)===acc); if(i<0&&!own) return null;
  if(i>=0){ const m=M[i], pr=svQRekey(f.pr,i+1); f.mems=M.filter((_,k)=>k!==i); return {m,pr}; }
  const m={name:f.name||"",acc,bd:f.bd||"",pos:f.pos||"",intro:f.intro||""}, pr=svQRekey(f.pr,0), n=M[0]; f.mems=M.slice(1); if(n){ f.name=n.name||""; f.bd=n.bd||""; f.pos=n.pos||""; f.intro=n.intro||""; } return {m,pr,own:1}; }
/* 手機裡存著舊的申請表（還有退出的人）：打開、送出時拿掉 */
function svQuitF(f){ try{ if(!f||!f.sv||f.sv==="demo"||!Array.isArray(f.mems)) return f; svQuits(svReal()).forEach(q=>{ const a=svQAcc(q.email); if(f.mems.some(m=>svQAcc(m.acc)===a)) svQDrop(f,a); }); }catch(e){} return f; }
const svQuitMems=L=>{ try{ const Q=new Set(svQuits(svReal()).map(q=>svQAcc(q.email))); return Q.size&&Array.isArray(L)?L.filter(m=>!Q.has(svQAcc(m.acc))):L; }catch(e){ return L; } };

function svQuitAsk(id){ const s=svReal(), x=svMemOf(id,i=>svById(i)||{}), rec=s&&getDebut().find(y=>y.sv===s.id&&(y.status==="pre"||y.status==="ok")); if(!isAdminAcct()||!s||!(s.debut||[]).includes(id)) return;
  if(rec){ toast("這團已經核准出道了，要到那一團的「成員退團」處理"); return; } const n=s.debut.length-1, ld=svPrep().leader===id; layer.innerHTML="";
  ask(`讓 ${esc(x.name)} 退出出道組？\n\n・出道組剩 ${n} 位，出道申請裡也會拿掉\n・帳號可以自己申請出道，也能報名下一季\n${ld?"・隊長要重新選\n":""}・按錯了可以加回來`,()=>svQuitGo(id),{title:"退出出道組",ok:"退出"}); }
async function svQuitGo(id){ const s0=svReal(), x=svMemOf(id,i=>svById(i)||{}), em=String((svById(id)||{}).email||""), acc=svQAcc(em), P0=svPrep(); if(!em||svQuitGo.b) return; svQuitGo.b=1;
  const own=!!P0.draft&&!(P0.draft.mems||[]).some(m=>svQAcc(m.acc)===acc)&&svDbOwn(s0,P0.draft,P0,"")===id, q={id,email:em,name:x.name||"",i:s0.debut.indexOf(id),ts:Date.now(),by:myEmail()};
  try{ const r=await mkEdit(SVS,v=>{ if(!v||v.id!==s0.id||!(v.debut||[]).includes(id)) return false; q.i=v.debut.indexOf(id); return {v:{...v,debut:v.debut.filter(y=>y!==id),won:(v.won||[]).filter(e=>svQAcc(e)!==acc),quit:[...(v.quit||[]).filter(y=>y.id!==id),q]},out:1}; }); if(!r) throw 0;
    let st=null; await mkEdit(SVP,v=>{ const A={...(v||{})}, P=A[s0.id]&&JSON.parse(JSON.stringify(A[s0.id])); if(!P) return false; st=svQDrop(P.draft,acc,own); if(P.leader===id) delete P.leader; P.polls=(P.polls||[]).filter(p=>!(p.lead&&!p.closed&&(p.ids||[]).includes(id))); A[s0.id]=P; return {v:A,out:1}; });
    if(st) await mkEdit(SVS,v=>v&&v.id===s0.id?{v:{...v,quit:(v.quit||[]).map(y=>y.id===id?{...y,st}:y)},out:1}:false);
    /* 已經送出、還在等審核的那份 */
    if(getDebut().some(y=>y.sv===s0.id&&/^(wait|no)$/.test(y.status))) await mkEdit(K.debut,L=>{ let ch=0; const N=(Array.isArray(L)?L:[]).map(y=>{ if(!y||y.sv!==s0.id||!/^(wait|no)$/.test(y.status)) return y; const o=JSON.parse(JSON.stringify(y)), top=svQAcc(o.email)===acc, M=o.mems||[], i=M.findIndex(m=>svQAcc(m.email||m.acc)===acc); if(i<0&&!top) return y; ch=1;
        if(i>=0){ svQRekey(o.pr,i+1); o.mems=M.filter((_,k)=>k!==i); } else { svQRekey(o.pr,0); const n=M[0]; o.mems=M.slice(1); if(n){ o.email=n.email||o.email; o.me=n.name||""; o.bd=n.bd||""; o.gx={...(o.gx||{}),pos:n.pos||"",intro:n.intro||""}; } } return o; }); return ch?{v:N,out:1}:false; });
    await mkEdit(SVCH,v=>{ const A={...(v||{})}; A[s0.id]=[...(A[s0.id]||[]),{id:uid("sc"),by:"host",n:svHostN(s0),t:`${x.name} 退出了出道組。`,ts:Date.now(),he:myEmail(),hn:realName(myEmail())||""}].slice(-300); return {v:A,out:1}; }).catch(()=>{});
    feedPush({kind:"system",text:"你已經退出出道組了，可以用自己的帳號申請出道",ptitle:"PRODUCE DAY",path:"#/fan"},"us:"+em.toLowerCase()); render(); toast(`${x.name} 退出出道組了`);
  }catch(e){ toast("沒有完成，網路好一點再按一次"); render(); } svQuitGo.b=0; }
function svQuitBack(id){ const s=svReal(), q=svQuits(s).find(y=>y.id===id); if(!q||!isAdminAcct()) return; const em=String(q.email||"").toLowerCase(), a=ACCOUNTS[em]||{};
  if(a.member||a.role==="artist"){ toast(`${q.name} 已經用自己的帳號出道了，不能加回`); return; } if(getDebut().some(y=>y.sv!==s.id&&/^(wait|pre)$/.test(y.status)&&dbEms(y).some(e=>svQAcc(e)===svQAcc(em)))){ toast(`${q.name} 有自己的出道申請，先處理那一份`); return; }
  if(getDebut().some(y=>y.sv===s.id&&/^(wait|pre|ok)$/.test(y.status))){ toast("團體出道申請已經送出了，現在不能加回"); return; }
  ask(`把 ${esc(q.name)} 加回出道組？`,async()=>{ try{ const r=await mkEdit(SVS,v=>{ if(!v||v.id!==s.id||(v.debut||[]).includes(id)) return false; const D=[...(v.debut||[])]; D.splice(Math.min(q.i,D.length),0,id); return {v:{...v,debut:D,quit:(v.quit||[]).map(y=>y.id===id?{...y,back:Date.now(),st:null}:y)},out:1}; }); if(!r) throw 0;
      if(q.st) await mkEdit(SVP,v=>{ const A={...(v||{})}, P=A[s.id]&&JSON.parse(JSON.stringify(A[s.id])); if(!P||!P.draft||(P.draft.mems||[]).some(m=>svQAcc(m.acc)===svQAcc(em))) return false; const f=P.draft; f.mems=[...(f.mems||[]),{...q.st.m,acc:q.st.m.acc||acctUser(em)}]; const k=svQKey(f.mems.length); f.pr=f.pr||{}; Object.keys(q.st.pr||{}).forEach(z=>{ f.pr[z]={...(f.pr[z]||{})}; Object.keys(q.st.pr[z]).forEach(sf=>{ f.pr[z][k+sf]=q.st.pr[z][sf]; }); }); A[s.id]=P; return {v:A,out:1}; });
      render(); toast(`${q.name} 回到出道組了`); }catch(e){ toast("沒有完成，再按一次"); } },{title:"加回出道組",ok:"加回",danger:false}); }
/* 後台「選秀」出道準備期間最上面的名單 */
function svQuitAdm(s){ const D=s.debut||[], P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, Q=svQuits(s); return `<section class="card studio sva-card sva-list svq"><b class="sva-ct">出道組 ${D.length} 位</b>${D.map(id=>{ const x=svMemOf(id,T); return `<div class="sva-r"><span class="sv2-p svq-p">${svPh(x)}</span><div class="sva-nm"><b>${esc(x.name)}${id===P.leader?"<em>隊長</em>":""}</b><small>${esc(acctUser(x.email||""))}</small></div><button class="sva-b sm" data-a="svAdmMem" data-v="${esc(id)}">管理</button></div>`; }).join("")}${Q.length?`<b class="sva-ct svq-h">已退出</b>${Q.map(q=>`<div class="sva-r"><div class="sva-nm"><b>${esc(q.name)}</b><small>${ymd(q.ts)} 退出・${esc(acctUser(q.email))}</small></div><button class="sva-b sm" data-a="svQBack" data-v="${esc(q.id)}">加回</button></div>`).join("")}`:""}</section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="svQuit0"],[data-a="svQBack"]'); if(!t) return; e.stopImmediatePropagation(); if(t.dataset.a==="svQuit0") svQuitAsk(t.dataset.v); else svQuitBack(t.dataset.v); },true);
