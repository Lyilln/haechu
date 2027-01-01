/* 12/23 自己組團出道：團長建團 → 邀請團員（被邀請的人要按「加入」才算）→ 大家一起填同一份出道申請（誰改了哪一區看得到）→ 團長正式送出
   團員聊天室：跟選秀出道組聊天室一樣（@、@All、收回、推播）；管理員看得到、可以用管理員身分回 */
const DBT="daisuki_db_team", DBTC="daisuki_db_tchat";
const dbtAll=()=>S.get(DBT,{})||{};
const dbtEd=(tid,fn)=>mkEdit(DBT,v=>{ const A={...(v||{})}; if(!A[tid]) return false; const T=JSON.parse(JSON.stringify(A[tid])); if(fn(T)===false) return false; A[tid]=T; return {v:A}; });
const dbtRec=T=>T&&T.sent?getDebut().find(x=>x.id===T.sent&&x.status!=="gone")||null:null;
const dbtIn=(T,e)=>!!(T&&T.mems&&T.mems[e]&&/^(ok|inv)$/.test(T.mems[e].st));
/* 我現在的團隊：我是團員或被邀請中、團還在、還沒正式出道 */
function dbtMine(em){ em=em||myEmail(); if(!em) return null; return Object.values(dbtAll()).filter(T=>T&&!T.gone&&dbtIn(T,em)&&(dbtRec(T)||{}).status!=="ok").sort((a,b)=>b.ts-a.ts)[0]||null; }
const dbtOrd=T=>[T.by,...(T.ord||Object.keys(T.mems||{})).filter(e=>e!==T.by)].filter((e,i,a)=>T.mems[e]&&a.indexOf(e)===i);
const dbtAct=T=>dbtOrd(T).filter(e=>dbtIn(T,e));
const dbtName=(T,e)=>String(((T.mems||{})[e]||{}).name||"").trim()||acctUser(e);
const dbtGn=T=>String((T.draft||{}).gname||T.gname||"").trim();
const dbtMiss=(T,e)=>{ const m=(T.mems||{})[e]||{}, o=[]; if(!String(m.name||"").trim()) o.push("藝名"); if(!m.bd) o.push("生日"); return o; };
const DBT_PATH="#/fan/core?p=dbteam";
/* 進度：跟申請表總覽算法一樣 */
const dbtProg=f=>{ const S=["基本資料","作品","宣傳排程","結尾妖精","一位感言"].map(h=>dbSecSt(f,h)), all=S.flatMap(x=>[...x.req,...x.opt]); return {ok:all.filter(x=>x[1]).length,all:all.length,mr:S.flatMap(x=>x.mr)}; };
function dbtPush(T,L,text,title){ try{ L=[...new Set((L||[]).filter(e=>e&&e!==myEmail()))]; if(L.length) feedPush({kind:"system",text,ptitle:title||"組團出道",path:DBT_PATH},"us:"+L.join(",")); }catch(e){} }
/* 帳號能不能被邀請：有這個帳號、不是藝人、沒在別的團隊或出道申請裡 */
function dbtAccBad(acc,me,skipT){ if(!acc) return "請輸入帳號"; if(acc===me) return "自己不用邀請"; const a=ACCOUNTS[acc]; if(!a) return `找不到帳號「${acc}」`;
  if(a.member||a.role==="artist"||a.role==="admin") return `「${acc}」已經是藝人了`;
  if(Object.values(dbtAll()).some(T=>T&&!T.gone&&T.id!==skipT&&T.mems&&T.mems[acc]&&T.mems[acc].st==="ok"&&(dbtRec(T)||{}).status!=="ok")) return `「${acc}」已經在別的團隊裡`;
  if(getDebut().some(y=>(y.status==="wait"||y.status==="pre")&&dbEms(y).includes(acc))) return `「${acc}」已經在別的出道申請裡`;
  return ""; }

/* ===== 申請表：團隊共用一份草稿；個人資料（藝名、生日、Position、介紹）存在每個團員身上 ===== */
const dbtClean=f=>{ const walk=o=>{ if(Array.isArray(o)) return o.map(walk); if(o&&typeof o==="object"){ const r={}; Object.keys(o).forEach(k=>{ if(k[0]==="_"||/^(busy|tm|tmLead|svRo)$/.test(k)) return; r[k]=walk(o[k]); }); return r; } return typeof o==="string"&&o.indexOf("blob:")===0?"":o; }; return walk(JSON.parse(JSON.stringify(f||{}))); };
const dbtPer=(T,f)=>{ const o={}; o[T.by]={name:f.name||"",bd:f.bd||"",pos:f.pos||"",intro:f.intro||""}; (f.mems||[]).forEach(m=>{ if(m.acc) o[m.acc]={name:m.name||"",bd:m.bd||"",pos:m.pos||"",intro:m.intro||""}; }); return o; };
const dbtStrip=o=>{ const x={...o}; ["name","bd","pos","intro","mems","kind"].forEach(k=>delete x[k]); return x; };
function dbtForm(T,keep){ const D=JSON.parse(JSON.stringify(T.draft||{})), L=T.mems[T.by]||{}, me=myEmail();
  const f={co:"",teaser:"",tPrev:"",mv:null,mPrev:"",...D,kind:"group",tm:T.id,tmLead:T.by===me,name:L.name||"",bd:L.bd||"",pos:L.pos||"",intro:L.intro||"",
    mems:dbtAct(T).filter(e=>e!==T.by).map(e=>{ const m=T.mems[e]; return {name:m.name||"",acc:e,bd:m.bd||"",pos:m.pos||"",intro:m.intro||""}; }),busy:""};
  if(!f.gname) f.gname=T.gname||"";
  if(keep){ ["tPrev","mPrev","mtPrev","logoP","txP"].forEach(k=>{ if(keep[k]&&!f[k]) f[k]=keep[k]; }); }
  f._orig=dbtClean(f); f._secBy=T.secBy||{}; f._touch={}; f._lastJ=JSON.stringify(f._orig); return f; }
/* 換區塊或儲存時：這一區有改過就記下來（等一下存的時候寫「X 最後修改」） */
function dbtTouch(){ const f=ui.dbF; if(!f||!f.tm) return; const j=JSON.stringify(dbtClean(f)); if(j!==f._lastJ){ const h=(f._secs||[])[ui.dbStep]; if(h&&ui.dbStep>=0) f._touch[h]=1; f._lastJ=j; } }
function dbtMerge(T,f){ const cur=dbtClean(f), org=f._orig||{}, nm=dbtName(T,myEmail());
  const mg=(base,mine,old)=>{ const out={...(base||{})}; new Set([...Object.keys(mine||{}),...Object.keys(old||{})]).forEach(k=>{ const a=JSON.stringify((mine||{})[k]), b=JSON.stringify((old||{})[k]); if(a===b) return;
      if(k==="pr"&&mine[k]&&typeof mine[k]==="object"&&!Array.isArray(mine[k])){ out.pr=mg((base||{}).pr,mine.pr,(old||{}).pr); return; } if((mine||{})[k]===undefined) delete out[k]; else out[k]=mine[k]; }); return out; };   /* 只寫我改過的欄位，別人同時改的不會被蓋掉 */
  T.draft=mg(T.draft,dbtStrip(cur),dbtStrip(org)); if(T.draft.gname) T.gname=T.draft.gname;
  const pc=dbtPer(T,cur), po=dbtPer(T,org); Object.keys(pc).forEach(e=>{ if(!T.mems[e]) return; ["name","bd","pos","intro"].forEach(k=>{ const a=pc[e][k]||"", b=(po[e]||{})[k]||""; if(a!==b) T.mems[e][k]=a; }); });
  T.secBy={...(T.secBy||{})}; Object.keys(f._touch||{}).forEach(h=>{ T.secBy[h]={n:nm,at:Date.now()}; }); T.savedAt=Date.now(); T.savedBy=nm; }
function dbtSave(quiet){ dbKeep(); dbtTouch(); const f=ui.dbF; if(!f||!f.tm) return Promise.resolve(false); if(f.busy){ toast(f.busy); return Promise.resolve(false); }
  return dbtEd(f.tm,T=>{ if(!dbtIn(T,myEmail())) return false; dbtMerge(T,f); }).then(r=>{ if(r===false){ toast("沒存到，再按一次"); return false; } const T=dbtAll()[f.tm]; if(T&&ui.dbF===f){ ui.dbF=dbtForm(T,f); if(!quiet) debutForm(); } if(!quiet) toast("存好了，團員都看得到"); return true; },()=>{ toast("網路不穩，沒存到，再按一次"); return false; }); }

/* ===== 團員聊天室 ===== */
const dbtChat=tid=>((S.get(DBTC,{})||{})[tid])||[];
function dbtChMem(T){ return dbtAct(T).filter(e=>T.mems[e].st==="ok").map(e=>({id:e,name:dbtName(T,e)})); }
function dbtChTxt(T,t){ let h=esc(t); dbtChMem(T).map(x=>esc(x.name)).sort((a,b)=>b.length-a.length).forEach(n=>{ h=h.split("@"+n).join(`<em class="sv4-at">@${n}</em>`); }); return h.replace(/@All\b/gi,'<em class="sv4-at">@All</em>'); }
function dbtChSend(T,txt,host){ txt=String(txt||"").replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").trim(); if(!txt) return; const me=myEmail(), m={id:uid("tc"),by:host?"host":me,n:host?"管理員":dbtName(T,me),t:txt.slice(0,1000),ts:Date.now()};
  try{ const mem=dbtChMem(T), isAll=(host||T.by===me)&&/@all\b/i.test(txt); if(isAll) m.all=1; const tag=mem.filter(x=>x.id!==me&&txt.includes("@"+x.name)).map(x=>x.id), rest=mem.map(x=>x.id).filter(e=>e!==me), hit=isAll?rest:tag, other=rest.filter(e=>!hit.includes(e)), sn=txt.replace(/\s+/g," ").slice(0,60), gn=dbtGn(T)||"團隊";
    dbtPush(T,hit,isAll?`📢 ${m.n} @All：${sn}`:`📣 ${m.n} 在${gn}聊天室提到你：${sn}`,gn+" 聊天室"); dbtPush(T,other,`💬 ${gn}・${m.n}：${sn}`,gn+" 聊天室"); }catch(e){}
  ui.dbtChP=[...(ui.dbtChP||[]),m];
  return mkEdit(DBTC,v=>{ const A={...(v||{})}; A[T.id]=[...(A[T.id]||[]),m].slice(-300); return {v:A}; }).then(r=>{ ui.dbtChP=(ui.dbtChP||[]).filter(x=>x.id!==m.id); if(r===false) toast("沒傳出去，再按一次傳送"); },()=>{ ui.dbtChP=(ui.dbtChP||[]).filter(x=>x.id!==m.id); toast("沒傳出去，網路不穩，再按一次傳送"); }); }
function dbtChatHtml(T,host){ const L0=dbtChat(T.id), me=myEmail(), L=[...L0,...(ui.dbtChP||[]).filter(p=>!L0.some(x=>x.id===p.id)).map(p=>({...p,pend:1}))], lead=T.by===me;
  { const k=T.id+":"+L.length, old=document.getElementById("svChL"), keep=old&&ui.svChK===k&&ui.svChUp?old.scrollTop:null; ui.svChK=k; if(keep==null) ui.svChUp=0; setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=keep!=null?keep:l.scrollHeight; },0); }
  const av=e=>`<i class="dbt-av" style="background:${grad(e==="host"?7:(String(e).length*3)%8)}">${e==="host"?"管":esc((dbtName(T,e)||"?")[0])}</i>`;
  return `<section class="sv4-ch big ${host?"bg2":""}"><div class="sv4-h"><b>${host?"團隊聊天室":"我們的聊天室"}</b><small>${host?"用管理員身分回・長按訊息可以複製、收回":"只有團員看得到・長按訊息可以複製・自己的可以收回"}</small></div>
    <div class="sv4-chl" id="svChL">${L.length?L.map(m=>{ const mine=host?m.by==="host":m.by===me; return `<div class="sv4-cm ${mine?"me":""} ${m.by==="host"?"hst":""}">${mine?"":`<span class="sv4-cav">${av(m.by)}</span>`}<div>${mine?"":`<small>${esc(m.n)}</small>`}${m.del?`<p class="sv4-del">${mine?"你":esc(m.n)}收回了一則訊息${m.delBy==="host"&&m.by!=="host"?"（管理員收回）":""}</p>`:`<p ${!m.pend&&!m.del?`data-svlp="dbtChDel" data-v="${m.id}" ${mine||host?'data-own="1"':""}`:""}>${m.all&&!/@all\b/i.test(m.t)?`<em class="sv4-at">@All</em> `:""}${dbtChTxt(T,m.t)}</p>`}${m.pend?`<small class="sv4-pd">傳送中…</small>`:""}</div></div>`; }).join(""):`<p class="sv4-chn">還沒有人說話。出道曲、MV、誰當 Center…都可以在這裡討論。</p>`}</div>
    <div class="sv4-ats">${host||lead?`<button data-a="dbtChAt" data-v="All" class="all">@All</button>`:""}${dbtChMem(T).filter(x=>host||x.id!==me).map(x=>`<button data-a="dbtChAt" data-v="${esc(x.name)}">@${esc(x.name)}</button>`).join("")}</div><div class="sv4-chi"><textarea id="svChIn" rows="1" maxlength="1000" placeholder="${host?"以管理員身分回覆…":"說點什麼…"}"></textarea><button data-a="dbtChSend" data-v="${host?"host":""}">傳送</button></div></section>`; }

/* ===== 團隊頁 ===== */
function viewDbTeam(){ const me=myEmail(), adm=isAdminAcct(), id=route().id, T=id?dbtAll()[id]:dbtMine(), hd=coreHead("組團出道");
  const wrap=b=>hd+`<main class="page sv2 g dbt">${b}</main>`;
  if(!T||T.gone) return wrap(`<section class="sv5-todo"><small>組團出道</small><h3>${T&&T.gone?"這個團隊已經解散了":"目前沒有在準備的團隊"}</h3><p>到 ME → 出道 → 申請出道，選「組團出道」就可以建立團隊、邀請團員。</p></section>`);
  const mine=T.mems[me]||{}, host=adm&&!dbtIn(T,me), lead=T.by===me, gn=dbtGn(T);
  if(!host&&!dbtIn(T,me)) return wrap(`<section class="sv5-todo"><small>組團出道</small><h3>你不在這個團隊裡</h3></section>`);
  if(mine.st==="inv") return wrap(`<section class="sv5-todo"><small>組團出道邀請</small><h3>${esc(dbtName(T,T.by))} 邀請你一起出道${gn?`<br>《${esc(gn)}》`:""}</h3><p>團員：${dbtAct(T).map(e=>esc(dbtName(T,e))+(T.mems[e].st==="inv"?"（邀請中）":"")).join("、")}<br>加入之後可以一起填出道申請、在團隊聊天室討論。出道申請由團長送出，管理員核准後每個人都會有自己的藝人帳號。</p><div class="sv5-2b"><button data-a="dbtJoin" data-v="${T.id}">加入</button><button class="gh" data-a="dbtNo" data-v="${T.id}">不要</button></div></section>`);
  const act=dbtAct(T), okN=act.filter(e=>T.mems[e].st==="ok").length, wait=act.filter(e=>T.mems[e].st==="inv"), f=dbtForm(T), pg=dbtProg(f), miss=pg.mr[0], pm=act.filter(e=>T.mems[e].st==="ok"&&dbtMiss(T,e).length), rec=dbtRec(T);
  const sent=rec&&(rec.status==="wait"||rec.status==="pre"), stp=wait.length?0:!sent?1:2;
  let todo;
  if(rec&&rec.status==="wait") todo=svCard5("現在","等管理員審核","出道申請送出了。審核期間不能修改，有事可以在下面聊天室說。","");
  else if(rec&&rec.status==="pre") todo=svCard5("現在",`已核准・${mdTxt(rec.day)} 出道`,"恭喜！出道日前會照時間表自動發 Teaser、MV。","");
  else if(wait.length) todo=svCard5("你們現在要做的事",`等 ${wait.map(e=>esc(dbtName(T,e))).join("、")} 回覆邀請`,`大家都按「加入」才能送出。${lead?"等的時候可以先開始填出道申請。":"等的時候可以先一起填出道申請。"}`,`<div class="sv5-2b"><button data-a="dbtOpen">${host?"看出道申請":"填出道申請"}</button>${lead?`<button class="gh" data-a="dbtInv">再邀請</button>`:""}</div>`);
  else if(miss||pm.length) todo=svCard5("你們現在要做的事",miss?`填「${esc(miss[0])}」`:`補 ${esc(dbtName(T,pm[0]))} 的${dbtMiss(T,pm[0]).join("、")}`,`每個人都可以填、可以改。填好按「儲存」，大家都看得到；誰改了哪一區會寫在總覽上。${pg.mr.length>1?`<br>必填還差：${pg.mr.map(x=>esc(x[0])).join("、")}`:""}`,`<button data-a="dbtOpen">${host?"看出道申請":"填出道申請"}</button>`);
  else todo=svCard5("你們現在要做的事",pg.ok<pg.all?"可以送出了（選填還沒全部填）":"正式送出出道申請",lead?"全部都填好了！確認沒問題就按「正式送出」，送給管理員審核。":`全部都填好了，等團長 ${esc(dbtName(T,T.by))} 按「正式送出」。`,`<button data-a="dbtOpen">${lead?"去送出":"看出道申請"}</button>`);
  const memRow=`<section class="sv7-mr"><div class="sv7-mh"><b>團員 ${okN} 位${wait.length?`・邀請中 ${wait.length}`:""}</b><small>${host?"":"點自己可以改資料"}</small></div><div class="sv7-ml">${dbtOrd(T).map(e=>{ const m=T.mems[e], mm=e===me, ed=!host&&!sent&&(mm||lead), ms=m.st==="ok"?dbtMiss(T,e):[];
      return `<${ed?`button data-a="dbtMem" data-v="${esc(e)}"`:"div"} class="sv7-m ${mm?"me":""} ${m.st!=="ok"?"dbt-off":""}"><span class="sv2-p"><i class="dbt-av big" style="background:${grad((e.length*3)%8)}">${esc(dbtName(T,e)[0]||"?")}</i>${e===T.by?`<em>團長</em>`:""}</span><b>${esc(dbtName(T,e))}</b><small>${m.st==="inv"?"等回覆":m.st==="no"?"不加入":m.st==="left"?"已退出":ms.length?`缺${ms.join("、")}`:esc(m.pos||"@"+acctUser(e))}</small>${ed?`<u>${mm?"編輯":"管理"}</u>`:""}</${ed?"button":"div"}>`; }).join("")}${lead&&!sent?`<button class="sv7-m dbt-add" data-a="dbtInv"><span class="sv2-p"><i class="dbt-av big">＋</i></span><b>邀請</b><small>加團員</small></button>`:""}</div></section>`;
  return wrap(svSt5(host?"管理員・團隊的準備":"組團出道・只有團員看得到",`<b>${esc(gn||"團名未定")}</b>`)
    +`<ol class="sv7-stp">${[["邀請團員",`${okN}／${act.length} 加入`],["填出道申請",`${pg.ok}／${pg.all}`],["送出審核",rec?{wait:"審核中",pre:"已核准",no:"沒通過"}[rec.status]||"":""]].map(([t,v],i)=>`<li class="${i<stp?"s-ok":i===stp?"s-cur":""}"><i>${i<stp?"✓":i+1}</i><b>${t}</b>${v?`<small>${v}</small>`:""}</li>`).join("")}</ol>`
    +(rec&&rec.status==="no"?`<p class="sv2-note">出道申請沒有通過，可以一起修改後由團長重新送出</p>`:"")
    +(T.savedAt?`<p class="dbt-sv">申請表最後由 <b>${esc(T.savedBy||"")}</b> 在 ${mdTxt(T.savedAt)} ${new Date(T.savedAt).toTimeString().slice(0,5)} 儲存</p>`:"")
    +todo+memRow+dbtChatHtml(T,host)
    +(host?"":sent?"":`<div class="dbt-ft">${lead?`<button data-a="dbtEnd">解散團隊</button>`:`<button data-a="dbtLeave">退出團隊</button>`}</div>`)); }

/* 管理員：出道申請後台多一區「組團準備中」 */
function dbtAdmHtml(){ const L=Object.values(dbtAll()).filter(T=>T&&!T.gone&&!(dbtRec(T)&&/^(wait|pre|ok)$/.test(dbtRec(T).status))).sort((a,b)=>b.ts-a.ts); if(!L.length) return "";
  return `<div class="section-h">組團準備中（還沒送出）</div><section class="card">${L.map(T=>{ const a=dbtAct(T), ok=a.filter(e=>T.mems[e].st==="ok").length, pg=dbtProg(dbtForm(T)); return `<a class="list-btn" href="${DBT_PATH}&id=${T.id}">${I.star}${esc(dbtGn(T)||"團名未定")}・團長 ${esc(dbtName(T,T.by))}<span class="r">${ok}／${a.length} 加入・申請 ${pg.ok}／${pg.all}</span></a>`; }).join("")}</section>`; }

/* ===== 建立團隊、邀請 ===== */
function dbtNewForm(){ const v=ui.dbtN||(ui.dbtN={gn:"",nm:"",acc:[""]});
  tieModal("組團出道",`<p class="fy-info">先建立團隊、邀請團員。被邀請的人按「加入」之後，大家可以一起填出道申請，最後由你（團長）送出。</p>
    <span class="fs-f-lab">團名（之後可以改）</span><input id="dbtGn" class="a-nick-in" maxlength="16" placeholder="還沒想好可以先空著" value="${esc(v.gn)}">
    <span class="fs-f-lab">你的藝名</span><input id="dbtNm" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(v.nm)}">
    <span class="fs-f-lab">邀請團員（輸入 HAECHU 帳號）</span>${v.acc.map((a,i)=>`<input id="dbtA${i}" class="a-nick-in dbt-ai" maxlength="40" placeholder="帳號" autocapitalize="off" autocomplete="off" value="${esc(a)}">`).join("")}${v.acc.length<DB_MAXM?`<button class="t-pill db-madd" data-a="dbtNAdd">＋ 再邀請一位</button>`:""}`,
    `<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="dbtNOk">建立並送出邀請</button>`); }
const dbtNKeep=()=>{ const v=ui.dbtN; if(!v) return; const g=id=>{ const e=document.getElementById(id); return e?e.value:null; }; if(g("dbtGn")!=null) v.gn=g("dbtGn"); if(g("dbtNm")!=null) v.nm=g("dbtNm"); v.acc=v.acc.map((a,i)=>g("dbtA"+i)??a); };
function dbtInvForm(T){ ui.dbtI=ui.dbtI||[""]; tieModal("邀請團員",`<p class="fy-info">輸入對方的 HAECHU 帳號，對方會收到通知，按「加入」才算數。</p>${ui.dbtI.map((a,i)=>`<input id="dbtI${i}" class="a-nick-in dbt-ai" maxlength="40" placeholder="帳號" autocapitalize="off" autocomplete="off" value="${esc(a)}">`).join("")}${dbtAct(T).length+ui.dbtI.length<=DB_MAXM?`<button class="t-pill db-madd" data-a="dbtIAdd">＋ 再一位</button>`:""}`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="dbtIOk">送出邀請</button>`); }
const dbtIKeep=()=>{ ui.dbtI=(ui.dbtI||[]).map((a,i)=>{ const e=document.getElementById("dbtI"+i); return e?e.value:a; }); };
function dbtMemForm(T,e){ const m=T.mems[e]||{}, me=myEmail(), mine=e===me;
  if(!mine) return tieModal(dbtName(T,e),`<p class="fy-info">@${esc(acctUser(e))}・${m.st==="inv"?"還沒回覆邀請":m.st==="no"?"不加入":"團員"}</p>`,`${m.st==="no"?`<button class="t-mbtn" data-a="dbtReInv" data-v="${esc(e)}">再邀請一次</button>`:""}<button class="t-mbtn" data-a="dbtKick" data-v="${esc(e)}">${m.st==="ok"?"移出團隊":"取消邀請"}</button><button class="t-mbtn main" data-a="tCloseLayer">好</button>`);
  tieModal("我的資料",`<span class="fs-f-lab">藝名</span><input id="dbtMn" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(m.name||"")}"><span class="fs-f-lab">生日</span><input id="dbtMb" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(m.bd||"")}"><span class="fs-f-lab">Position</span><input id="dbtMp" class="a-nick-in" maxlength="20" placeholder="例：主唱、主舞" value="${esc(m.pos||"")}"><span class="fs-f-lab">一句話介紹（選填）</span><input id="dbtMi" class="a-nick-in" maxlength="60" placeholder="輸入文字" value="${esc(m.intro||"")}">`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="dbtMemOk">儲存</button>`); }
function dbtTaken(nm,T){ const low=String(nm||"").trim().toLowerCase(); if(!low) return false; return GROUPS.some(g=>g.name.toLowerCase()===low)||Object.values(MEMBERS).some(m=>!m.official&&String(m.name).toLowerCase()===low)||(T?dbtAct(T).some(e=>e!==myEmail()&&dbtName(T,e).toLowerCase()===low):false); }

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^dbt/.test(a)) return; e.stopImmediatePropagation();
  const me=myEmail(), rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }, T0=route().id?dbtAll()[route().id]:dbtMine(), host=isAdminAcct()&&!dbtIn(T0,me);
  switch(a){
    case "dbtSolo": ui.dbF=null; layer.innerHTML=""; debutForm(); return;
    case "dbtNew": { if(svDbLock()){ toast("選秀參賽中不能組團"); return; } ui.dbtN=null; dbtNewForm(); return; }
    case "dbtNAdd": dbtNKeep(); if(ui.dbtN.acc.length<DB_MAXM) ui.dbtN.acc.push(""); dbtNewForm(); setTimeout(()=>{ const x=document.getElementById("dbtA"+(ui.dbtN.acc.length-1)); if(x) x.focus(); },60); return;
    case "dbtNOk": { dbtNKeep(); const v=ui.dbtN, nm=String(v.nm||"").trim(), gn=String(v.gn||"").trim(); if(!nm){ toast("請輸入你的藝名"); return; } if(nameBlock(nm)||(gn&&nameBlock(gn))) return; if(dbtTaken(nm)){ toast(`已經有「${nm}」這個名字了`); return; } if(gn&&dbtTaken(gn)){ toast(`已經有「${gn}」這個名字了`); return; }
      const accs=[...new Set(v.acc.map(normAcct).filter(Boolean))]; if(!accs.length){ toast("至少邀請一位團員"); return; } for(const x of accs){ const b=dbtAccBad(x,me); if(b){ toast(b); return; } }
      if(dbtMine()){ toast("你已經在一個團隊裡了"); return; }
      const now=Date.now(), id="dbt"+now.toString(36), T={id,by:me,gname:gn,ts:now,ord:[me,...accs],mems:{[me]:{st:"ok",name:nm,at:now}},draft:{gname:gn}}; accs.forEach(x=>{ T.mems[x]={st:"inv",at:now}; });
      mkEdit(DBT,w=>{ const A={...(w||{})}; A[id]=T; return {v:A}; }).then(r=>{ if(r===false){ toast("沒建立成功，再試一次"); return; } dbtPush(T,accs,`💌 ${nm} 邀請你一起組團出道${gn?`《${gn}》`:""}，打開看看要不要加入`,"組團出道邀請"); ui.dbtN=null; layer.innerHTML=""; location.hash=DBT_PATH; toast("團隊建好了，邀請送出去了"); },()=>toast("網路不穩，再試一次")); return; }
    case "dbtJoin": case "dbtNo": { const tid=t.dataset.v, T=dbtAll()[tid]; if(!T||!T.mems[me]||T.mems[me].st!=="inv") return; const yes=a==="dbtJoin";
      if(yes){ if(svDbLock()){ toast("選秀參賽中不能加入團隊"); return; } if(Object.values(dbtAll()).some(x=>x&&!x.gone&&x.id!==tid&&x.mems&&x.mems[me]&&x.mems[me].st==="ok"&&(dbtRec(x)||{}).status!=="ok")){ toast("你已經在別的團隊裡了，要先退出"); return; } const d=myDebut(); if(d&&(d.status==="wait"||d.status==="pre")){ toast("你已經有出道申請了"); return; } const ac=ACCOUNTS[me]||{}; if(ac.member||ac.role==="artist"){ toast("你已經是藝人了"); return; } }
      dbtEd(tid,X=>{ if(!X.mems[me]||X.mems[me].st!=="inv") return false; X.mems[me]={...X.mems[me],st:yes?"ok":"no",at:Date.now()}; }).then(r=>{ if(r===false) return; const X=dbtAll()[tid]||T; dbtPush(X,[X.by],yes?`✅ @${acctUser(me)} 加入了${dbtGn(X)?`《${dbtGn(X)}》`:"團隊"}`:`@${acctUser(me)} 不加入${dbtGn(X)?`《${dbtGn(X)}》`:"團隊"}`,"組團出道"); rr(); toast(yes?"加入了！先到「我的資料」填藝名和生日":"已回覆"); if(yes) setTimeout(()=>{ const Y=dbtAll()[tid]; if(Y) dbtMemForm(Y,me); },300); }); return; }
    case "dbtOpen": { const T=T0; if(!T) return; ui.dbF=dbtForm(T); if(host||!dbtIn(T,me)||T.mems[me].st!=="ok"){ ui.dbF.svRo=1; } ui.dbStep=-1; debutForm(); return; }
    case "dbtSave": dbtSave(); return;
    case "dbtInv": { if(!T0||T0.by!==me) return; ui.dbtI=[""]; dbtInvForm(T0); return; }
    case "dbtIAdd": dbtIKeep(); ui.dbtI.push(""); dbtInvForm(T0); return;
    case "dbtIOk": { dbtIKeep(); const T=T0; if(!T||T.by!==me) return; const accs=[...new Set(ui.dbtI.map(normAcct).filter(Boolean))].filter(x=>!dbtIn(T,x)); if(!accs.length){ toast("請輸入帳號"); return; } if(dbtAct(T).length+accs.length>DB_MAXM+1){ toast(`一團最多 ${DB_MAXM+1} 人`); return; } for(const x of accs){ const b=dbtAccBad(x,me,T.id); if(b){ toast(b); return; } }
      dbtEd(T.id,X=>{ accs.forEach(x=>{ X.mems[x]={...(X.mems[x]||{}),st:"inv",at:Date.now()}; if(!(X.ord||[]).includes(x)) X.ord=[...(X.ord||[]),x]; }); }).then(r=>{ if(r===false) return; dbtPush(T,accs,`💌 ${dbtName(T,me)} 邀請你一起組團出道${dbtGn(T)?`《${dbtGn(T)}》`:""}，打開看看要不要加入`,"組團出道邀請"); ui.dbtI=null; layer.innerHTML=""; rr(); toast("邀請送出去了"); }); return; }
    case "dbtMem": { if(!T0) return; dbtMemForm(T0,t.dataset.v); return; }
    case "dbtMemOk": { const T=T0; if(!T||!dbtIn(T,me)) return; const g=id=>((document.getElementById(id)||{}).value||"").trim(), nm=g("dbtMn"); if(!nm){ toast("請輸入藝名"); return; } if(nameBlock(nm)) return; if(dbtTaken(nm,T)){ toast(`已經有「${nm}」這個名字了`); return; }
      dbtEd(T.id,X=>{ X.mems[me]={...X.mems[me],name:nm,bd:g("dbtMb"),pos:g("dbtMp"),intro:g("dbtMi")}; }).then(r=>{ if(r===false) return; layer.innerHTML=""; rr(); toast("存好了"); }); return; }
    case "dbtReInv": case "dbtKick": { const T=T0, x=t.dataset.v; if(!T||T.by!==me||x===me) return; const go=()=>dbtEd(T.id,X=>{ if(!X.mems[x]) return false; if(a==="dbtReInv") X.mems[x]={...X.mems[x],st:"inv",at:Date.now()}; else X.mems[x]={...X.mems[x],st:"left",at:Date.now()}; }).then(r=>{ if(r===false) return; if(a==="dbtReInv") dbtPush(T,[x],`💌 ${dbtName(T,me)} 再邀請你一次：一起組團出道${dbtGn(T)?`《${dbtGn(T)}》`:""}`,"組團出道邀請"); layer.innerHTML=""; rr(); toast(a==="dbtReInv"?"邀請送出去了":"好了"); });
      if(a==="dbtKick"&&T.mems[x]&&T.mems[x].st==="ok") ask(`把 ${esc(dbtName(T,x))} 移出團隊？`,go,{ok:"移出"}); else go(); return; }
    case "dbtLeave": { const T=T0; if(!T||T.by===me) return; ask("退出這個團隊？之後要再加入得請團長重新邀請。",()=>dbtEd(T.id,X=>{ if(!X.mems[me]) return false; X.mems[me]={...X.mems[me],st:"left",at:Date.now()}; }).then(r=>{ if(r===false) return; dbtPush(T,[T.by],`@${acctUser(me)} 退出了${dbtGn(T)?`《${dbtGn(T)}》`:"團隊"}`); location.hash="#/fan?tab=me"; toast("退出了"); }),{ok:"退出"}); return; }
    case "dbtEnd": { const T=T0; if(!T||T.by!==me) return; ask("解散團隊？大家填的申請表和聊天室都會一起關掉。",()=>dbtEd(T.id,X=>{ X.gone=Date.now(); }).then(r=>{ if(r===false) return; dbtPush(T,dbtAct(T),`${dbtGn(T)?`《${dbtGn(T)}》`:"團隊"}解散了`); location.hash="#/fan?tab=me"; toast("團隊解散了"); }),{ok:"解散"}); return; }
    case "dbtChAt": { const inp=document.getElementById("svChIn"); if(!inp) return; const tag="@"+t.dataset.v+" ", v=inp.value, p=inp.selectionStart!=null?inp.selectionStart:v.length, pre=v.slice(0,p), sp=pre&&!/\s$/.test(pre)?" ":""; inp.value=pre+sp+tag+v.slice(p); const q=(pre+sp+tag).length; inp.focus(); try{ inp.setSelectionRange(q,q); }catch(x){} inp.dispatchEvent(new Event("input",{bubbles:true})); return; }
    case "dbtChSend": { const T=T0, inp=document.getElementById("svChIn"), v=inp&&inp.value; if(!T||!v||!v.trim()) return; if(!host&&!(dbtIn(T,me)&&T.mems[me].st==="ok")) return; const pr=dbtChSend(T,v,host); rr(); const sc=()=>setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=l.scrollHeight; },60); sc(); if(pr&&pr.then) pr.then(()=>{ rr(); sc(); }); return; }
    case "dbtChDel": { const T=T0, id=t.dataset.v, m=T&&dbtChat(T.id).find(x=>x.id===id); if(!m||m.del) return; if(!host&&m.by!==me) return; const by=host?"host":me;
      ask("收回這則訊息？大家都會看到「收回了一則訊息」。",()=>mkEdit(DBTC,v=>{ const A={...(v||{})}, L=A[T.id]||[]; if(!L.some(x=>x.id===id)) return false; A[T.id]=L.map(x=>x.id===id?{...x,t:"",del:1,delBy:by}:x); return {v:A}; }).then(r=>{ if(r===false) toast("找不到這則訊息"); else toast("收回了"); rr(); }),{ok:"收回",title:"收回訊息"}); return; }
  }
},true);

/* 12/24 出道組／組團聊天室：長按訊息才跳出「收回訊息」（點一下不會收回） */
let svLpT=0;
function svLpSheet(el){ ui.snLpAt=Date.now(); const items=[], tx=(el.innerText||el.textContent||"").trim(); if(tx){ ui.copyText=tx; items.push(["複製","tCopy"]); } if(el.dataset.own) items.push(["收回訊息",el.dataset.svlp,`class="dg" data-v="${el.dataset.v}"`]); if(!items.length) return; iosSheet(items); try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){} }
document.addEventListener("touchstart",e=>{ const el=e.target.closest&&e.target.closest("[data-svlp]"); if(!el) return; clearTimeout(svLpT); svLpT=setTimeout(()=>svLpSheet(el),550); },{passive:true});
["touchend","touchmove","touchcancel"].forEach(k=>document.addEventListener(k,()=>clearTimeout(svLpT),{passive:true}));
document.addEventListener("contextmenu",e=>{ const el=e.target.closest&&e.target.closest("[data-svlp]"); if(!el) return; e.preventDefault(); svLpSheet(el); });
/* 長按跳出選單後，手指放開那一下不能被當成「點空白處」把選單關掉、也不能點到下面的東西 */
document.addEventListener("click",e=>{ if(!ui.snLpAt||Date.now()-ui.snLpAt>650) return; const b=e.target.closest&&e.target.closest(".ios-sh button"); if(b) return; e.stopImmediatePropagation(); e.preventDefault(); },true);

/* 12/25 xinmo：不是隊長的成員打開出道申請，畫面還能填、能放照片，但沒有儲存鈕 → 關掉就不見。
   改成：只能看（翻頁、回總覽可以），任何輸入和放照片都按不動，上面寫清楚只有隊長能填 */
/* 1/1 修：掛在 window 才會比宣傳資料的按鈕（pr 開頭：手燈圖、概念照、專輯封面…）先擋到，之前那些隊員還按得動 */
window.addEventListener("click",e=>{ const ro=e.target.closest&&e.target.closest(".dbx.ro"); if(!ro) return; const b=e.target.closest("[data-a],label,input,textarea,select"); if(!b) return; const a=b.dataset&&b.dataset.a; if(a&&/^(dbStep|tCloseLayer|dbtSave)$/.test(a)) return; if(b.closest(".dbx-h")&&a==="tCloseLayer") return; e.stopImmediatePropagation(); e.preventDefault(); toast("只有隊長可以填，你這邊只能看"); },true);
document.addEventListener("focusin",e=>{ const t=e.target; if(t&&t.closest&&t.closest(".dbx.ro")&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) t.blur(); });
