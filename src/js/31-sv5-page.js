/* ---------- 頁面 ---------- */
/* 11/24 節目播出條：取代 App 標題列（返回、ⓘ 照舊），左上 ON AIR、節目名、現在是第幾天、下一次發表倒數 */
function svAutoSh(s){
  try{ const shk=(svRehOn()?"reh":"")+s.id+(s.airN||"")+s.ph+((svMsNow(s)||{}).k||""); if(ui.svShK!==shk){ ui.svShK=shk; ui.svShIn=0; }   /* 換輪、換任務（示範切換也是）就重新開播 */
    const seenK=acK("daisuki_sv_shseen"), seen=S.get(seenK,{})||{}; let lsn={}; try{ lsn=JSON.parse(localStorage.getItem("hc_sv_shseen")||"{}")||{}; }catch(e){} if(!s.demo&&(seen[shk]||lsn[shk]||!svCloudOk())) ui.svShIn=1;   /* 12/2 雲端還沒讀到（不知道看過沒）就不自動播，這支手機也記一份 */   /* 11/24 一集每個人只會自動播一次（示範才可以一直重看） */
    if(!ui.svShIn){ ui.svShIn=1; if(!s.demo){ seen[shk]=Date.now(); S.set(seenK,seen); try{ lsn[shk]=Date.now(); localStorage.setItem("hc_sv_shseen",JSON.stringify(lsn)); }catch(e){} } setTimeout(()=>{ if(!session()||!/survival/.test(String(location.hash))) return; if(!ui.svSh&&!layer.innerHTML){ svSh(); } const mn=document.querySelector("main.svpend"); if(mn) mn.classList.remove("svpend"); },0); } }catch(e){}   /* 11/24 粉絲一進選秀＝節目開播，直接全螢幕播（按返回才回到頁面）；練習生照舊每個任務播一次 */
}
function svOnAir(s,hd){ if(route().role==="artist") return hd; const m=svMsNow(s), ph=s.reair1&&s.ph==="recruit"&&!s.demo?"即將開播":SV_PH[s.ph]||"", nx=SV_ANN[s.ph];
  return `<header class="top core-top svair ${svTheme()}"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="svair-t"><b>PRODUCE DAY</b><span>${esc(m?m.t:ph)}</span></div><button class="icon-btn" data-a="pgInfo" data-v="survival" aria-label="玩法說明"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></div>
    <div class="svair-tk"><em>${svVoting()?"ON AIR":"NOW"}</em><span>${esc(ph)}${svVoting()?`・第 ${svDayN(s)} 天`:""}</span>${nx&&svVoting()?`<span>${esc(nx)} ${svCd(s)}</span>`:""}</div></header>`; }
function viewSurvival(id){ const s=svSeason(), th=svTheme(), hd=(route().role==="artist"?focHead:coreHead)(id?"練習生":"選秀",id?"":"survival");
  const pre=(svRehOn()&&!s.demo?(()=>{ const n=svRehNext(); return `<div class="sv-closed svreh">預演中（真的這一季・只在這支手機）<br>${n?`<button class="sv2-cta" data-a="svRehGo">⏩ 時間跳到：${esc(n[1])}</button>`:""}${svMyEntry()?`<button class="sv5-sub" data-a="svRehFan">${ui.svRehFan?"切回參賽練習生":"切換成觀眾（粉絲）來看"}</button>`:""}<button class="sv5-sub" data-a="svReh">結束預演・一鍵清空</button></div>`; })():"")+(svOpen()?"":`<p class="sv-closed">目前沒有開放，這是管理員預覽</p>`);
  if(!s) return hd+`<main class="page sv2 ${th}">${pre}${svHero("下一季準備中","",svPyr([0,1,2,3,4,5],(x,i)=>`<div class="sv2-t svx-e"><span class="sv2-p"><i class="sv2-sil"></i></span><b>${i+1}位</b><span>？</span></div>`),"《COMING SOON》")}${svDemoOk()?`<button class="sv2-cta" data-a="svDemo" data-v="recruit">看示範</button>`:""}</main>`;
  if(id) return hd+svProfile(id);
  const dm=s.demo?`<div class="sv3-dm">${[["recruit","招募"],["r1","第一輪"],["a:r1","第一次發表"],["r2","第二輪"],["a:r2","第二次發表"],["final","決賽"],["a:final","出道發表"],["prep","出道準備"],["","結束示範"]].map(([k,l])=>`<button class="${k===s.ph?"on":""} ${k[0]==="a"?"an":""}" data-a="svDemo" data-v="${k}">${l}</button>`).join("")}<span class="sv3-dmv">看誰的畫面：</span><button class="${ui.svDemoT?"":"on"}" data-a="svDemoT" data-v="">投票的粉絲</button><button class="${ui.svDemoT?"on":""}" data-a="svDemoT" data-v="1">參賽的練習生</button></div>`:"";
  const sv5v=(String(location.hash).match(/[?&]v=(\w+)/)||[])[1], tabbed=svVoting()&&(!sv5v||["st","rk","pick"].includes(sv5v)), sub=!tabbed&&sv5v&&svSubHtml(s,sv5v); if(tabbed&&!id) svAutoSh(s);   /* 11/24 不管停在哪個分頁，新的一集都會跳出來 */
  return svOnAir(s,hd)+`<main class="page sv2 svtv ${th} ${tabbed?"sv6":""} ${!id&&tabbed&&!ui.svShIn?"svpend":""}">${s.demo?"":pre+svNextHtml(s)+sbSeniorHtml(s)}${tabbed?svTabsHtml(s,sv5v||"wk"):sub?sub:s.ph==="recruit"?svRecruitHtml(s):svVoting()?svVoteHtml(s):svAfterHtml(s)}${dm}</main>${svVoting()?svBasketHtml():""}`; }
const svCd=s=>svLeftTxt((s.end||0)-Date.now());
const svSeats=()=>{ const M={}; [...svEntries()].sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(e=>{ if(e.seat&&!M[e.seat]) M[e.seat]=e; }); return M; };
const svSeatHtml=(M,me,pick)=>`<div class="sv3-seats">${svPyr(Array.from({length:SV_N},(x,i)=>i+1),(n)=>{ const e=M[n], mine=me&&e&&e.email===me, sel=pick===n, ch=n===1&&e&&!mine&&pick!==undefined, chOn=ch&&!!(ui.svF&&ui.svF.ch1);
  if(ch) return `<button class="sv2-t tk ch1 ${chOn?"me":""}" data-a="svCh1"><span class="sv2-p"><i class="sv2-sil"></i></span><b>1</b><span>${chOn?"挑戰中":"挑戰"}</span></button>`;   /* 11/18 照 PRODUCE：1 號位有人坐了也可以上去挑戰 */
  return `<${pick!==undefined?"button":"div"} class="sv2-t ${e&&!mine?"tk":e?"":"svx-e"} ${sel||mine&&pick===undefined?"me":""}" ${pick!==undefined&&(!e||mine)?`data-a="svSeat" data-v="${n}"`:pick!==undefined?"disabled":""}><span class="sv2-p">${mine&&!sel&&pick!==undefined?`<i class="sv2-sil"></i>`:mine?svPh(e):`<i class="sv2-sil"></i>`}</span><b>${n}</b><span>${sel||mine&&pick===undefined?"我":e?"有人":"空位"}</span></${pick!==undefined?"button":"div"}>`; })}</div>`;
/* 任務的日期：這一輪開始那天＋第幾天 */
const svPhT0=s=>((s.t0s||{})[s.ph])||s.t0||Date.now();
const svMd=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
const svMsWhen=(s,m)=>{ const t0=svPhT0(s); return `${svMd(t0+m.d[0]*864e5)}～${svMd(t0+m.d[1]*864e5)} 18:00`; };   /* 12/2 修：任務到第 d[1] 天晚上六點，之前少算一天 */
const svMsSt=(s,m)=>{ const now=Date.now(), t0=svPhT0(s); return now<t0+m.d[0]*864e5?"還沒開始":now>=t0+m.d[1]*864e5?"已結束":"進行中"; };
function svBasketHtml(){ const B=ui.svB||{}, n=Object.values(B).reduce((a,b)=>a+b,0), all=svAll(); if(!n) return "";
  return `<div class="sv3-bk ${svTheme()}"><div class="sv3-bkl">${Object.entries(B).filter(([,c])=>c).map(([id,c])=>`<button data-a="svUnpick" data-v="${id}">${esc((all.find(t=>t.id===id)||{}).name||"")}${c>1?` ×${c}`:""}<i>✕</i></button>`).join("")}</div><button class="sv3-go" data-a="svSend">送出 ${n} 票</button></div>`; }
/* ===== 11/18 開場座位＋1 號位對決（照 PRODUCE 第一集）=====
   ・報名時 1 號位被坐了，可以「挑戰」（另外選一個備用座位）
   ・開播（第一輪）前 2 天：國民製作人投票（一人一票）決定誰坐 1 號位；平手由原本坐的人留下；沒人挑戰就直接是原本坐的人
   ・坐上 1 號位的人有「1 分鐘 PR」：第一輪頁面最上面放他的照片和自我介紹
   ・開場座位：開播後公開誰坐哪裡（輸的挑戰者坐備用座位；原本坐 1 號位的人輸了就換到贏家的備用座位）；虛擬練習生坐剩下的位子 */
const SVC1="daisuki_sv_c1v";
const svC1End=s=>((s.t0s||{}).r1||s.t0||0)+2*864e5;
function svC1(s){ const E=svEntries(), M=svSeats(), hold=M[1]||null, npc=svAll().filter(t=>!t.real&&svHash(s.id+"|c1|"+t.id)%100<7).slice(0,2), chs=[...E.filter(e=>e.ch1&&(!hold||e.id!==hold.id)),...npc], cand=[...(hold?[hold]:[]),...chs];   /* 虛擬練習生：每位大約 7% 機率搶 1 號位（最多 2 位） */
  const V0=s.demo?(ui.svC1V||{}):((S.get(SVC1,{})||{})[s.id]||{}), cnt=id=>(V0[id]||0)+(npc.some(t=>t.id===id)?svHash(s.id+"|c1v|"+id)%4:0), V=V0, done=s.demo?!!ui.svC1Done:Date.now()>=svC1End(s);
  let win=hold; if(chs.length&&done){ win=cand.slice().sort((a,b)=>cnt(b.id)-cnt(a.id)||(a===hold?-1:b===hold?1:0))[0]; }
  return {hold,chs,cand,win,done:!chs.length||done,cnt}; }
function svC1Vote(id){ const s=svSeason(); if(!s||s.ph!=="r1") return; if(svTrainee(s)){ toast("參賽的練習生不能投票"); return; } const c=svC1(s); if(c.done){ toast("1 號位對決已經結束了"); return; }
  if(s.demo){ ui.svC1V={...(ui.svC1V||{}),[id]:((ui.svC1V||{})[id]||0)+1}; ui.svC1Done=1; render(); toast("示範：投完直接看結果"); return; }
  const mine=S.get(acK("daisuki_sv_c1"),{})||{}; if(mine[s.id]){ toast("你已經投過了"); return; } mine[s.id]=id; S.set(acK("daisuki_sv_c1"),mine);
  mkEdit(SVC1,v=>{ const A={...(v||{})}; A[s.id]={...(A[s.id]||{})}; A[s.id][id]=(A[s.id][id]||0)+1; return {v:A}; }).then(()=>{ render(); toast("投好了"); }).catch(()=>{ delete mine[s.id]; S.set(acK("daisuki_sv_c1"),mine); toast("沒有投出去，再試一次"); }); }
/* 開場座位：誰坐哪裡 */
function svOpenSeats(s){ const E=svEntries(), c=svC1(s), out={}; E.forEach(e=>{ if(e.seat) out[e.seat]=e; }); let lost=null;
  if(c.win&&c.hold&&c.win.id!==c.hold.id){ const back=c.win.seat; out[1]=c.win; if(back&&out[back]&&out[back].id===c.win.id) out[back]=c.hold; else lost=c.hold; }
  else if(c.win&&!c.hold) out[1]=c.win;
  const npc=svAll().filter(t=>!t.real&&!Object.values(out).some(x=>x&&x.id===t.id)); let k=0; if(lost) for(let n=2;n<=SV_N;n++) if(!out[n]){ out[n]=lost; break; } for(let n=1;n<=SV_N;n++) if(!out[n]&&npc[k]) out[n]=npc[k++];
  return out; }
function svC1Html(s){ if(s.ph!=="r1") return ""; const c=svC1(s); if(!c.cand.length) return ""; const my=s.demo?null:((S.get(acK("daisuki_sv_c1"),{})||{})[s.id]);
  const tile=(t,lab,sub)=>`<div class="sv2-t ${my===t.id?"me":""}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name)}</b><span>${lab}</span>${sub||""}</div>`;
  let h="";
  if(!c.done){ const me=svTrainee(s), role=!me?"fan":c.hold&&me.id===c.hold.id?"hold":c.chs.some(t=>t.id===me.id)?"ch":"watch";
    const sec=`<section class="sv4-c1"><div class="sv4-h"><b>1 號位對決</b><small>${s.demo?"示範":"倒數 "+svLeftTxt(svC1End(s)-Date.now())}・${role==="fan"?"一人一票":"觀戰中"}</small></div><div class="sv4-c1l">${c.cand.map(t=>`<div class="sv4-c1i">${tile(t,t===c.hold?"原本坐 1 號位":"挑戰者",`<small>${fmt(c.cnt(t.id))} 票</small>`)}${my||role!=="fan"?"":`<button class="sv2-cta sm" data-a="svC1" data-v="${t.id}">投他</button>`}</div>`).join("")}</div></section>`;
    if(role==="fan") h=svHost(s,"有人想搶 1 號位！國民製作人，請選出誰坐上 1 號位，坐上的人有 1 分鐘 PR 時間。")+sec;
    else if(role==="hold") h=svHost(s,"你的 1 號位正在被挑戰！誰坐上 1 號位，交給國民製作人決定。")+sec;
    else if(role==="ch") h=svHost(s,"你正在挑戰 1 號位！誰坐上 1 號位，交給國民製作人決定。")+sec;
    else h=`<details class="sv4-seat sv4-c1w"><summary>1 號位對決進行中・觀戰</summary>${svHost(s,"1 號位的主人，交給國民製作人決定！")}${sec}</details>`; }
  else if(c.win) h=`<section class="sv4-pr"><div class="sv4-h"><b>1 分鐘 PR</b><small>${c.chs.length?"1 號位對決的贏家":"坐上 1 號位"}</small></div><div class="sv4-prb"><span class="sv4-prp">${svPh(c.win)}</span><div><b>${esc(c.win.name)}</b><small>${esc(c.win.co||svCoOf(c.win.email)||"個人練習生")}</small><p>${esc(c.win.msg||"")}</p><p class="sub">${esc(c.win.ps||"")}</p></div></div></section>`+svHost(s,`坐上 1 號位的 ${esc(c.win.name)}，給你 1 分鐘的 PR 時間！`);
  const O=svOpenSeats(s);
  h+=`<details class="sv4-seat"><summary>開場座位：誰坐在哪裡</summary>${svPyr(Array.from({length:SV_N},(x,i)=>i+1),n=>{ const t=O[n]; return `<div class="sv2-t ${t?"":"svx-e"}"><span class="sv2-p">${t?svPh(t):`<i class="sv2-sil"></i>`}</span><b>${n}</b><span>${t?esc(t.name):"空位"}</span></div>`; })}</details>`;
  return h; }
/* 出道組（還沒正式送出出道申請）才看得到出道準備；其他人看到節目結束 */
const svDbRec=s=>s.demo?null:getDebut().find(x=>x.sv===s.id&&x.status!=="gone");
/* 11/25 選秀收掉（done）後，出道組還沒送出出道申請：入口留著；這時候（或出道準備期限過了）每個成員都能改，不用等隊長 */
/* 1/1 她：選秀的出道申請送出後、管理員核准前還能改，但只有隊長能改，其他人只能看（只有選秀；自己申請、組團的送出後不能改） */
const svSentRec=s=>{ const r=s&&!s.demo&&svDbRec(s); return r&&r.status==="wait"?r:null; };
const svPrepAll=s=>!!s&&!s.demo&&!(svSentRec(s)&&svPrep().leader)&&(s.ph==="done"||(s.ph==="prep"&&s.end&&Date.now()>=s.end));
function svIsPrepMember(s){ if(!s||(s.ph!=="prep"&&s.ph!=="done")) return false; const me=svMe(s); if(!me||!(s.debut||[]).includes(me.id)) return false; if(s.demo) return !!ui.svDemoT; const db=svDbRec(s); return !db||db.status==="no"||db.status==="wait"; }
/* 11/23 藝人的選秀在藝人端 FOC（同一個帳號切到粉絲端就不再出現，免得被當成兩個人）；管理員兩邊都看得到 */
const svArtAcct=()=>{ try{ const se=session()||{}, a=ACCOUNTS[se.email]||{}, m=a.member||se.member; return !!(m&&MEMBERS[m]&&!MEMBERS[m].official)&&!isAdminAcct(); }catch(e){ return false; } };
function svFestShow(art){ try{ if(!art&&route().role!=="artist"&&svArtAcct()) return false; if(svDemoOk()) return true; const s=svReal(); if(!s) return svOpen(); if(["recruit","r1","r2","final"].includes(s.ph)) return true; if(svPreOn(s)) return true;   /* 12/22 出道準備期間下一季已經在收報名：選秀入口要一直留著，不然大家找不到報名 */ return svIsPrepMember(s); }catch(e){ return false; } }
/* 出道組聊天室（只有出道組看得到；管理員用主持人的身分回答） */
const SVCH="daisuki_sv_chat";
const svChat=s=>s.demo?(ui.svDCh||[]):(((S.get(SVCH,{})||{})[s.id])||[]);
function svChatSend(s,txt,host,all){ txt=String(txt||"").replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").trim(); if(!txt) return; const me=svMe(s), m={id:uid("sc"),by:host?"host":(me&&me.id)||"",n:host?svHostN(s):(me&&me.name)||"",t:txt.slice(0,1000),ts:Date.now(),...(all?{all:1}:{}),...(host?{he:myEmail(),hn:realName(myEmail())||realName(String(myEmail()).replace(/@.*$/,""))||""}:{})};   /* 本名也一起存進訊息（hn）：成員的手機查不到本名，存在訊息裡她們才看得到 */   /* 12/26 她：管理員都能用主持人身分回 → 記下是哪個管理員發的（he），管理員畫面在主持人名字旁標本名 */
  /* 12/22 聊天室每一則都通知出道組其他人；被 @ 的人、@All（隊長和主持人才能用）另外寫「提到你」。一種通知只寫一則（us:好幾個人），不會把大家的通知洗掉 */
  if(!s.demo){ try{ const E=S.get(SVE,[])||[], mem=svChMem(s), canAll=host||svPrep().leader===(me&&me.id), isAll=canAll&&(all||/@all\b/i.test(txt)); if(isAll) m.all=1;
    const tag=mem.filter(x=>x.id!==m.by&&txt.includes("@"+x.name)).map(x=>x.id), em=id=>{ const e=E.find(x=>x.id===id); return e&&e.email; }, sn=txt.replace(/\s+/g," ").slice(0,60);
    const rest=(s.debut||[]).filter(id=>id!==m.by), hit=isAll?rest:tag, other=rest.filter(id=>!hit.includes(id));
    const send=(L,text)=>{ L=[...new Set(L.filter(Boolean))]; if(L.length) feedPush({kind:"system",text,ptitle:"出道組聊天室",path:"#/fan/core?p=survival"},"us:"+L.join(",")); };
    const adm=host?[]:Object.keys(ACCOUNTS).filter(k=>(ACCOUNTS[k]||{}).role==="admin").map(k=>String(k).toLowerCase());   /* 12/22 管理員也收（手機推播） */
    send(hit.map(em),isAll?`📢 ${m.n} @All：${sn}`:`📣 ${m.n} 在出道組聊天室提到你：${sn}`); send([...other.map(em),...adm],`💬 出道組聊天室・${m.n}：${sn}`); }catch(e){} }
  if(s.demo){ ui.svDCh=[...(ui.svDCh||[]),m]; return Promise.resolve(); }
  ui.svChP=[...(ui.svChP||[]),m];   /* 12/22 先顯示「傳送中」，存好再換成正式的（之前要等下次重整才看得到自己傳的） */
  return mkEdit(SVCH,v=>{ const A={...(v||{})}; A[s.id]=[...(A[s.id]||[]),m].slice(-300); return {v:A}; }).then(r=>{ ui.svChP=(ui.svChP||[]).filter(x=>x.id!==m.id); if(r===false) toast("沒傳出去，再按一次傳送"); },()=>{ ui.svChP=(ui.svChP||[]).filter(x=>x.id!==m.id); toast("沒傳出去，網路不穩，再按一次傳送"); }); }
/* 可以 @ 的人：出道組成員（用她們現在的名字） */
function svChMem(s){ const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}; return (s.debut||[]).map(id=>({id,name:svMemOf(id,T).name})).filter(x=>x.name&&x.name!=="?"); }
function svChTxt(s,t){ let h=esc(t); const N=svChMem(s).map(x=>esc(x.name)).sort((a,b)=>b.length-a.length); N.forEach(n=>{ h=h.split("@"+n).join(`<em class="sv4-at">@${n}</em>`); }); return h.replace(/@All\b/gi,'<em class="sv4-at">@All</em>'); }
/* 12/26 主持人訊息有記發的人（he）、但當時沒存到本名（hn）→ 管理員手機打開聊天室時補上（只補 hn，不動其他內容；補過就有 hn，不會重跑） */
function svChHnFix(s){ try{ if(!isAdminAcct()||s.demo||(HB_ON&&(!HB.pulled||HB.ver[SVCH]==null))) return; const rn=e=>realName(e)||realName(String(e).replace(/@.*$/,""));
  const need=svChat(s).filter(m=>m.by==="host"&&m.he&&!m.hn&&rn(m.he)); if(!need.length||ui.svHnBusy) return; ui.svHnBusy=1;
  mkEdit(SVCH,v=>{ const A={...(v||{})}, L=(A[s.id]||[]).map(m=>m.by==="host"&&m.he&&!m.hn&&rn(m.he)?{...m,hn:rn(m.he)}:m); A[s.id]=L; return {v:A}; }).then(()=>{ ui.svHnBusy=0; },()=>{ ui.svHnBusy=0; }); }catch(e){} }
function svChatHtml(s,host){ if(host) setTimeout(()=>svChHnFix(s),0); const L0=svChat(s), me=svMe(s), all=svAll(), L=[...L0,...(ui.svChP||[]).filter(p=>!L0.some(x=>x.id===p.id)).map(p=>({...p,pend:1}))];
  /* 12/22 打開或有新訊息時捲到最下面（最新的）；重畫時保留原本捲到的位置 */
  { const k=s.id+":"+L.length, old=document.getElementById("svChL"), keep=old&&ui.svChK===k&&ui.svChUp?old.scrollTop:null; ui.svChK=k; if(keep==null) ui.svChUp=0; setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=keep!=null?keep:l.scrollHeight; },0); }
  return `<section class="sv4-ch big ${host?"bg2":""}"><div class="sv4-h"><b>${host?"出道組聊天室":"我們的聊天室"}</b><small>${host?`用主持人身分回答・長按可複製、收回`:"只有出道組看得到・長按可複製"}</small></div>
    <div class="sv4-chl" id="svChL">${L.length?L.map(m=>{ const mine=host?m.by==="host"&&(!m.he||m.he===myEmail()):me&&m.by===me.id, t=all.find(x=>x.id===m.by), rn=m.by!=="host"?"":m.hn||(host&&m.he?(realName(m.he)||realName(String(m.he).replace(/@.*$/,""))||String(m.he).replace(/@.*$/,"")):"");   /* 12/26 她：出道組成員也要看到是哪位管理員 */ return `<div class="sv4-cm ${mine?"me":""} ${m.by==="host"?"hst":""}">${mine?"":`<span class="sv4-cav">${m.by==="host"?SV_MIC:t?svPh(t):""}</span>`}<div>${mine?(rn?`<small class="sv4-rn">${esc(m.n)}・${esc(rn)}</small>`:""):`<small>${esc(m.n)}${rn?`・${esc(rn)}`:""}</small>`}${m.del?`<p class="sv4-del">${mine?"你":esc(m.n)}收回了一則訊息${m.delBy==="host"&&m.by!=="host"?"（主持人收回）":""}</p>`:`<p ${!m.pend&&!m.del?`data-svlp="svChDel" data-v="${m.id}" ${mine||host?'data-own="1"':""}`:""}>${m.all&&!/@all\b/i.test(m.t)?`<em class="sv4-at">@All</em> `:""}${svChTxt(s,m.t)}</p>`}${m.pend?`<small class="sv4-pd">傳送中…</small>`:""}</div></div>`; }).join(""):`<p class="sv4-chn">還沒有人說話。出道曲、MV、定位…都可以在這裡討論。</p>`}</div>
    <div class="sv4-ats">${host||svPrep().leader===(me&&me.id)?`<button data-a="svChAt" data-v="All" class="all">@All</button>`:""}${svChMem(s).filter(x=>!me||host||x.id!==me.id).map(x=>`<button data-a="svChAt" data-v="${esc(x.name)}">@${esc(x.name)}</button>`).join("")}</div><div class="sv4-chi"><textarea id="svChIn" rows="1" maxlength="1000" placeholder="${host?"以主持人身分回覆…":"說點什麼…"}"></textarea><button data-a="svChSend" data-v="${host?"host":""}">傳送</button></div></section>`; }
/* ===== 11/18 版面簡化：每個階段＝狀態一行＋「現在要做的事」一大塊＋主持人一句＋金字塔＋兩個入口；細節點進去（ui.svV）才看 ===== */
const SV_ANN={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"};
const svDayN=s=>Math.max(1,Math.floor((Date.now()-svPhT0(s))/864e5)+1);
const svDaysL=s=>Math.max(0,Math.ceil(((s.end||0)-Date.now())/864e5));
const svSt5=(l,r)=>`<div class="sv5-st"><span>${l}</span><span>${r}</span></div>`;
/* 11/23 節目表：一眼看到整季走到哪（像電視節目表，不講規則）＋這一輪的任務 */
const svCard5=(sm,h,p,btn,extra)=>`<section class="sv5-todo"><small>${sm}</small><h3>${h}</h3>${p?`<p>${p}</p>`:""}${btn||""}${extra||""}</section>`;
const svHero5=(sm,big,sub,btn)=>`<section class="sv5-hero"><small>${sm}</small><b>${big}</b><small>${sub}</small>${btn||""}</section>`;
const svTrio=L=>`<div class="sv5-me">${L.map(([b,s])=>`<div><b>${b}</b><small>${s}</small></div>`).join("")}</div>`;
const svPyr5=(h,ids,tile)=>`<section class="sv5-pyr"><h4>${h}</h4>${svPyr(ids,tile)}</section>`;
const svEnt5=L=>`<div class="sv5-ent">${L.map(([v,b,sm])=>`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=${v}"><b>${b}</b><small>${sm}</small></button>`).join("")}</div>`;
const svHow5=()=>`<button class="sv5-how" data-a="uniGo" data-v="#/fan/core?p=survival&v=how">怎麼玩？</button>`;
const svBack5=t=>`<div class="sv5-bk"><b>${t}</b></div>`;   /* 上面的返回鍵就能回去，不另外放「回選秀」 */
const svRecMe=s=>s.demo?(ui.svDemoT?svEntries()[0]:null):svMyEntry();

function svRecruitHtml(s){ const E=svEntries(), me=svRecMe(s), art=!s.demo&&((session()||{}).role!=="fan"||svIsArtist(myEmail()));
  if(s.reair1&&!s.demo){ const at=new Date(s.end), hm=`${at.getHours()%12||12}:${String(at.getMinutes()).padStart(2,"0")}`, card=`<section class="sv6-ep"><small>PRODUCE DAY・第一輪</small><h2>今晚 ${hm} 首播</h2><p>${E.length} 位練習生，報名已截止。${me?`開播前表演和報名資料都還能修改（還有 ${svCd(s)}）。`:"開播後直接在這裡看節目。"}</p></section>`; const rh="";   /* 11/24 預演測完了，按鈕拿掉（正在預演的話上面還是有「結束」可以清空） */ if(!me) return card+rh; return card+svRecMeCard(s,me)+rh; }
  return svSt5("練習生招募中",`截止 <b>還有 ${svCd(s)}</b>`)
    +(me?svRecMeCard(s,me)
      :svHero5("已經報名",`${E.length} 位`,"誰報名了，開播才公開",art||svNoGo(myEmail())?"":`<button data-a="svApply">我也要報名（當練習生）</button>`))
    +svHost(s,svHostTxt(s))
    +`<section class="sv5-pyr"><h4>座位・1 號在最頂端</h4>${svSeatHtml(svSeats(),me&&me.email)}</section>`+svHow5(); }
function svRecMeCard(s,me){ if(svRgOn(s)) return svRgCard(s,me);   /* 12/21 新一季：等級評價改音遊 */
  return (()=>{ const lv=s.demo?(ui.svDemoSt||{}).lv:svStages("r1","lv").find(x=>x.tid===me.id), chk=`<div class="sv5-chk"><span class="ok">① 報名・選座位 ✓</span><span class="${lv?"ok":""}">② 導師面前表演${lv?" ✓":""}</span><span>③ 開播公布等級</span></div>`;
      return lv?svCard5("你已經報名了",`坐在 ${me.seat||"?"} 號位・表演交了`,"開播當天導師直接公布 A～F 等級。截止前表演和資料都可以換。",`<button data-a="svUp">換表演</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`)
        :svCard5("下一步",`在導師面前表演`,`你坐在 ${me.seat||"?"} 號位。現在交一段 30 秒～1 分鐘的表演（唱、跳、才藝都可以），導師看完會給你 A～F 等級。<b>招募截止前要交，沒交的人等級會很低。</b>`,`<button data-a="svUp">交表演</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`); })(); }

function svC1Bn(s){ if(s.ph!=="r1") return ""; const c=svC1(s); if(!c.cand.length) return "";
  if(!c.done) return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=c1"><i>🔥</i><div><b>1 號位對決進行中</b><small>有人想搶 1 號位，國民製作人投票決定${s.demo?"":"・倒數 "+svLeftTxt(svC1End(s)-Date.now())}</small></div><em>›</em></button>`;
  if(c.win&&(s.demo||Date.now()<svC1End(s)+3*864e5)) return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=c1"><span class="sv5-bp">${svPh(c.win)}</span><div><b>1 分鐘 PR・${esc(c.win.name)}</b><small>坐上 1 號位的練習生・還有開場座位</small></div><em>›</em></button>`;
  return ""; }

function svTodoTr(s,me){ const m=svMsNow(s); if(!m) return ""; const my=svStages(s.ph,m.k).find(x=>x.tid===me.id), sp=!s.demo&&(me.sp||{})[s.ph], ann=SV_ANN[s.ph], dl=svMd(svPhT0(s)+m.d[1]*864e5)+" 18:00";
  const pe=m.k==="th"&&s.ph==="r1", need=pe?1:0, pr=!pe||!!svPeerMine(s,"cv",me);   /* 11/24 互評拿掉，改成主題曲週投 C 位 */
  const st=[["交舞台",my],...(pe?[["投 C 位",pr]]:[]),["寫感言",sp]];
  const chk=`<div class="sv5-chk">${st.map(([l,ok],i)=>`<span class="${ok?"ok":""}">${"①②③"[i]} ${l}${ok?" ✓":""}</span>`).join("")}</div>`,
    cm=my&&(my.cm||[]).length?`<div class="sv4-cmt"><b>導師評語</b>${my.cm.map(c=>`<p><span>${esc(c.n)}</span>${esc(c.t)}</p>`).join("")}</div>`:"";
  const tmL=m.team?(()=>{ const tm=svTeam(s,s.ph,m.k,me.id), mt=svAll().filter(x=>x.id!==me.id&&svAlive(s.ph).has(x.id)&&svTeam(s,s.ph,m.k,x.id)===tm); return tm?`<br>你是 <b>${esc(svTmName(s,s.ph,m.k,tm))}</b> ${svFcW(m.k).u}${mt.length?`，同${svFcW(m.k).u}有：${mt.map(x=>esc(x.name)).join("、")}`:""}。`:""; })():"";
  const sg=(m.fc||m.song)?svSong(s,s.ph,m.k):null, fcL=m.song?`<div class="svfc-song">${sg?`<i class="svfc-mi">♪</i><div><b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"決賽曲")}〉</b><small>決賽曲・用這首歌交你的個人舞台</small></div>`:`<div><b>決賽曲還沒公布</b><small>公布後會寫在這裡</small></div>`}</div>`:m.fc?`${`<div class="svfc-song">${sg?`${sg.url?`<a href="${esc(sg.url)}" target="_blank" rel="noopener">▶</a>`:`<i class="svfc-mi">♪</i>`}<div><b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉</b><small>${m.k==="co"?"這輪的主題曲・直拍跟這首歌卡點":"兩組都唱這首歌"}</small></div>`:`<div><b>主題曲還沒公布</b><small>公布後會寫在這裡</small></div>`}</div>`}<div class="svfc-mm">${svTeamMates(s,s.ph,m.k,me.id).map(t=>`<span class="${svStages(s.ph,m.k).some(x=>x.tid===t.id&&!x.v)?"ok":""}">${esc(t.name)}</span>`).join("")}</div>`:"";
  if(!my) return svCard5("你現在要做的事",m.k==="co"?`交「${esc(m.t)}」直拍`:`交「${esc(m.t)}」舞台`,`${esc(m.how)}${tmL}<br><b>${dl} 前交。</b>`,(m.fc||m.song)&&!sg?`<button disabled>${m.song?"決賽曲":"主題曲"}公布後才能交</button>`:`<button data-a="svUp">${m.k==="co"?"上傳我的直拍":"交舞台"}</button>`,fcL+chk+cm);
  if(!pr) return svCard5("你現在要做的事","投主題曲 C 位","A 班的練習生裡，你覺得誰最適合站主題曲 C 位？匿名，一人一票，不能投自己。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=peer">去投票</button>`,chk+cm);
  if(!sp) return svCard5("你現在要做的事",`寫${ann}的感言`,`${ann}時，主持人叫到你的名字會出現這段話。「${esc(m.t)}」舞台已經交了 ✓`,`<button data-a="svSpeak">寫感言</button>`,chk+cm);
  return svCard5("你現在要做的事","都準備好了！",`等${ann}。舞台可以換掉重交，感言也可以改${pe?"，互評也能改":""}。`,`<div class="sv5-2b"><button class="gh" data-a="svUp">換舞台</button>${pe?`<button class="gh" data-a="uniGo" data-v="#/fan/core?p=survival&v=peer">改互評</button>`:""}<button class="gh" data-a="svSpeak">改感言</button></div>`,chk+cm); }
function svVoteHtml(s){ const rk=svRank(), all=svAll(), my=svMine(), T=id=>all.find(x=>x.id===id)||{id}, tr=svTrainee(s), cut=s.ph==="r1"?SV_KEEP.r1:s.ph==="r2"?svK2(s):svDeb(), fin=s.ph==="final", m=svMsNow(s), lv=m&&svMyLv()[s.id+m.k];
  const head=svSt5(`${SV_PH[s.ph]}・第 ${svDayN(s)} 天`,`${svX2(s)?"<b>最後衝刺・今天每票算兩票</b>｜":""}${SV_ANN[s.ph]} <b>還有 ${svCd(s)}</b>`);
  const hid=svHid(s), top=rk.slice(0,fin?svDeb():6), pyr=hid?svHidPyr(s,my,tr):svPyr5(fin?"出道組在誰手上？":"現在的排名",top,(id,i)=>svTile(T(id),`${i+1}位`,null,!tr&&my[id]||tr&&tr.id===id));
  if(tr) return head+svTrio([[hid?"保密":`${rk.indexOf(tr.id)+1} 位`,"我現在的排名"],[svGrade(tr)||"－","我的等級"],[`${svDaysL(s)} 天`,SV_ANN[s.ph]]])
    +svTodoTr(s,tr)+svGrBn(s)+svC1Bn(s)+svHost(s,svHostTxt(s))+pyr
    +svEnt5([["rk","全部排名",hid?"排名保密中":fin?`前 ${svDeb()} 位出道`:`晉級線 TOP ${cut}`],["st","大家的舞台","看看其他人交了什麼"]])+svHow5();
  const L=svLeft(), done=!L;
  return head
    +(done?svHero5("今天的票","投完了","明天再來 PICK",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=rk">看排名</button>`)
      :svHero5(fin?"決賽每天只有":"今天還能 PICK",`${L} 票`,fin?`選出 ${svDeb()} 位出道組`:s.ph==="r2"?`剩 ${rk.length} 位，${svK2(s)} 位晉級`:"可以分給不同人，也可以全投同一位",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=pick">去 PICK</button>`))
    +svGrBn(s)+svC1Bn(s)+svHost(s,svHostTxt(s))+pyr
    +svEnt5([["rk","全部排名",hid?"排名保密中":`${rk.length} 位練習生`],["st",fin?"看決賽舞台":"看舞台",lv?"這個任務的現場票投了":"投現場票（還有 1 張）"]])+svHow5(); }
