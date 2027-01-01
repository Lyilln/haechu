/* =========================================================
   星探（SNS 官方帳號 haechu.scout）＋ 廣告代言・雜誌拍攝
   星探：素人在 LINE 記事本「星探看板」留言 → 管理員把他的 SNS 帳號加進名單
        → 管理員的手機每 10 分鐘看一次，達到條件就由星探帳號私訊他、在他最新的貼文留言
        已簽公司（管理員勾選）、已出道的人不會被挖
   代言・雜誌：管理員發邀約 → 藝人接下、上傳照片和文字 → 粉絲看、按讚；雜誌要用積分買
   ========================================================= */
const SC_KEY="daisuki_scout";
const SC_DEF={days:14,posts:3,fol:5,likes:3,msg:"您好！我們是 {公司} 星探 ✨\n一直有在關注你的 SNS，覺得你很有魅力。\n有興趣聊聊出道的可能嗎？期待你的回覆！"};
const scGet=()=>{ const v=S.get(SC_KEY,null)||{}; return {list:v.list||[],cfg:{...SC_DEF,...(v.cfg||{})},coCfg:v.coCfg||{},picked:v.picked||{},by:v.by||{},accs:v.accs||[],resp:v.resp||{},decl:v.decl||{}}; };
/* 12/22 粉絲回覆星探：yes（我有興趣）／no（不了）。答應：那家公司設定「自動簽約」就直接簽，不然等管理員按「同意簽約」；婉拒：30 天後別家（或同一家）可以再挖 */
const SC_REDO=30*864e5;
const scDeclOld=(sc,uid)=>!!(sc.decl[uid]&&Date.now()-sc.decl[uid]>SC_REDO);
function scSign(uid,co,who){ const em=String(uid).slice(2).toLowerCase();
  return mkEdit("daisuki_acc_co",v=>{ const M={...(v||{})}; if(M[em]) return false; M[em]=co; return {v:M}; }).catch(()=>{}).then(()=>{
    mkEdit(SC_KEY,v=>{ const o={...(v||{})}, L=(o.list||[]).slice(), x=L.find(y=>y.uid===uid); if(x) x.signed=true; else L.unshift({uid,ts:Date.now(),signed:true}); o.list=L; return {v:o}; }).catch(()=>{});
    dmAppend(who,uid,{text:`🎉 歡迎加入 ${co}！\n從今天起你就是 ${co} 的練習生了，之後的消息會在這裡通知你，請多多指教 ✨`,ts:Date.now(),scout:2});
    try{ feedPush({kind:"system",text:`🎉 你已經和 ${co} 簽約了！`},"u:"+em); }catch(e){} }); }
/* 11/18：挖掘條件分公司設定；有星探帳號的公司才會去挖人 */
const scCos=sc=>[...new Set(sc.accs.map(a=>a.co).filter(Boolean))];
const scCfgOf=(sc,co)=>({...sc.cfg,...((sc.coCfg||{})[co]||{})});
/* 星探帳號：每間公司可以有好幾個，管理員自己新增（帳號名稱、頭貼、自我介紹）；挖人時自動輪流派一個出去 */
const SK_COS=["HYBE","SM","JYP","YG","PAPERMOON","BLUE HOUR","DOLPUNG Lab."];
const scAcc=id=>scGet().accs.find(a=>a.id===id)||null;
const scWho=(sc,uid)=>sc.by[uid]&&(sc.by[uid]==="o:scout"||sc.accs.some(a=>a.id===sc.by[uid]))?sc.by[uid]:"o:scout";
function scNext(sc,co){ const A=co?sc.accs.filter(a=>a.co===co):sc.accs; if(!A.length) return "o:scout"; const n={}; Object.values(sc.by).forEach(v=>n[v]=(n[v]||0)+1); const min=Math.min(...A.map(a=>n[a.id]||0)), C=A.filter(a=>(n[a.id]||0)===min); return C[Math.floor(Math.random()*C.length)].id; }   /* 派最少出過任務的那幾個裡隨機一個 */
const scSet=v=>S.set(SC_KEY,v);
/* 11/18 跟帳號的「公司」（daisuki_acc_co，選秀也用這個）連動：帳號已經有公司＝已簽，不會再被挖；按「已簽公司」會把挖他的那家公司寫進帳號 */
const scCoOf=uid=>((S.get("daisuki_acc_co",{})||{})[String(uid).slice(2).toLowerCase()])||"";
const scByCo=(sc,uid)=>{ const a=sc.by[uid]&&scAcc(sc.by[uid]); return a&&a.co||""; };
const scArtist=uid=>{ const e=uid.slice(2), a=ACCOUNTS[e]; return !!(a&&a.member&&MEMBERS[a.member]); };
function scStat(d,uid,cfg){ const lim=Date.now()-cfg.days*864e5, P=d.posts.filter(p=>p.uid===uid), recent=P.filter(p=>p.ts>=lim), lk=P.length?P.reduce((s,p)=>s+snLikes(d,p),0)/P.length:0;
  const st={posts:recent.length,fol:snFollowers(d,uid),likes:Math.round(lk*10)/10}; st.ok=st.posts>=cfg.posts&&st.fol>=cfg.fol&&st.likes>=cfg.likes; return st; }
function scPick(uid,sc,d,co0){ const me=scNext(sc,co0); sc.by[uid]=me; delete sc.resp[uid]; delete sc.decl[uid]; const co=(scAcc(me)||sc.accs.find(a=>a.id===me)||{}).co||"HAECHU"; dmAppend(me,uid,{text:String(sc.cfg.msg).split("{公司}").join(co).split("HAECHU 星探").join(co+" 星探"),ts:Date.now(),scout:1});
  const last=d.posts.filter(p=>p.uid===uid).sort((a,b)=>b.ts-a.ts)[0]; if(last){ (d.cms[last.id]=d.cms[last.id]||[]).push({id:"sc"+Date.now(),uid:me,text:"您好，我們注意到你了 ✨ 請查看私訊",ts:Date.now()}); snSave(d); }
  sc.picked[uid]=Date.now(); }
/* 12/22 收回挖掘：刪掉星探那則私訊、留在他貼文的留言；這個人留在名單（觀察中），之後不會自動再挖 */
function scUndo(uid){ const sc=scGet(), who=sc.by[uid]||"o:scout", k=dmKey(who,uid), L=S.get(k,[])||[], L2=L.filter(m=>!(m.from===who&&m.scout));
  if(L2.length!==L.length){ if(L2.length) S.set(k,L2); else S.set(k,[]); }
  const d=snDB(); let ch=false; d.posts.filter(p=>p.uid===uid).forEach(p=>{ const C=d.cms[p.id]; if(!C) return; const C2=C.filter(c=>!(c.uid===who&&String(c.id).startsWith("sc"))); if(C2.length!==C.length){ d.cms[p.id]=C2; ch=true; } }); if(ch) snSave(d);
  delete sc.picked[uid]; delete sc.by[uid]; const x=sc.list.find(y=>y.uid===uid); if(x){ x.hold=1; delete x.auto; } scSet(sc); }
/* 自動挖掘：只在管理員的手機跑（不會重複私訊） */
/* 不能挖的人：已出道、已簽公司（帳號有公司或名單勾了）、已經挖過、正在參加選秀 */
/* 11/18 選秀節目進行中（招募～決賽）：星探全部暫停，誰都不私訊；節目結束後再恢復 */
const scPause=()=>{ try{ const s=typeof svReal==="function"&&svReal(); return !!(s&&["recruit","r1","r2","pr","final"].includes(s.ph)); }catch(e){ return false; } };
const scBlock=(sc,uid)=>{ const x=sc.list.find(y=>y.uid===uid); return isWealth(String(uid).slice(2))||scArtist(uid)||!!scCoOf(uid)||!!(x&&x.signed)||(!!sc.picked[uid]&&!scDeclOld(sc,uid))||(typeof svInShow==="function"&&svInShow(String(uid).slice(2))); };
/* 自動挖掘：只在管理員的手機跑。每位粉絲都看（不用先加名單）→ 哪幾家公司的條件達到了 → 派出最少挖過人的那家，私訊後自動放進名單 */
function scAuto(){ try{ if(!isAdminAcct()||ui.svDemo||scPause()) return; if(HB_ON&&HB.ver[SC_KEY]==null&&!Object.keys(HB.ver||{}).length) return; const sc=scGet(), C=scCos(sc); if(!C.length) return; const d=snDB(); let n=0;
  const cnt={}; Object.values(sc.by).forEach(id=>{ const a=scAcc(id); if(a) cnt[a.co]=(cnt[a.co]||0)+1; });
  Object.keys(ACCOUNTS).forEach(e=>{ const a=ACCOUNTS[e]; if(!a||a.role&&a.role!=="fan") return; const uid="u:"+String(e).toLowerCase(); if(scBlock(sc,uid)||!snUser(uid)||(sc.list.find(y=>y.uid===uid)||{}).hold) return;   /* 12/22 收回過的人不再自動挖，要管理員自己按「挖掘」 */
    const ok=C.filter(co=>scStat(d,uid,scCfgOf(sc,co)).ok); if(!ok.length) return; const mn=Math.min(...ok.map(co=>cnt[co]||0)), P=ok.filter(co=>(cnt[co]||0)===mn), co=P[Math.floor(Math.random()*P.length)];
    scPick(uid,sc,d,co); cnt[co]=(cnt[co]||0)+1; if(!sc.list.some(x=>x.uid===uid)) sc.list.unshift({uid,note:"",ts:Date.now(),auto:1}); n++; });
  if(n){ scSet(sc); if(route().p==="scout") render(); } }catch(e){} }
setInterval(scAuto,10*60e3); setTimeout(scAuto,15e3);
function snScoutPage(d){ if(!isAdminAcct()) return snProfile(d,"o:scout"); const sc=scGet(), CO=scCos(sc), co=CO.includes(ui.scCo)?ui.scCo:CO[0]||"", c=scCfgOf(sc,co), f=ui.scF||"all";
  const rows=sc.list.map(x=>{ const u=snUser(x.uid); if(!u) return null; const s=scStat(d,x.uid,c), pk=sc.picked[x.uid], art=scArtist(x.uid), st=art?"debut":x.signed||scCoOf(x.uid)?"signed":pk&&sc.decl[x.uid]?"no":pk&&(sc.resp[x.uid]||{}).r==="yes"?"yes":pk?"picked":typeof svInShow==="function"&&svInShow(String(x.uid).slice(2))?"show":s.ok?"ok":"watch"; return {x,u,s,pk,st}; }).filter(Boolean);
  const N=k=>rows.filter(r=>r.st===k).length, show=rows.filter(r=>f==="all"||r.st===f);
  const SL={watch:"觀察中",ok:"符合條件",picked:"已挖掘",yes:"答應了・等確認",no:"婉拒",signed:"已簽公司",debut:"已出道",show:"選秀中"};
  const bar=(l,v,n)=>`<div class="scx-bar ${v>=n?"ok":""}"><span>${l}</span><i><u style="width:${n?Math.min(100,v/n*100):100}%"></u></i><b>${v}<small>/${n}</small></b></div>`;
  const step=(k,l,v,u)=>`<div class="scx-step"><span>${l}</span><div><button data-a="scStep" data-k="${k}" data-d="-1" aria-label="減少">－</button><b id="scV_${k}">${v}</b><em>${u}</em><button data-a="scStep" data-k="${k}" data-d="1" aria-label="增加">＋</button></div></div>`;
  return `<header class="sn-top"><button class="sn-ib" data-a="back" aria-label="返回">${si("back")}</button><b>星探</b><span class="sn-sp"></span><button class="sn-ib" data-a="snsGo" data-v="profile" data-id="o:scout" aria-label="星探帳號">${si("dots")}</button></header>
  <main class="scx">
    ${(()=>{ const tb=ui.scTab==="set"?"set":"list"; ui.scTabNow=tb; return `<nav class="scx-tabs"><button class="${tb==="list"?"on":""}" data-a="scTab" data-v="list">名單 <em>${rows.length}</em></button><button class="${tb==="set"?"on":""}" data-a="scTab" data-v="set">設定</button></nav>
    ${scPause()?`<p class="scx-pause">選秀節目進行中，星探暫停：條件達到也不會私訊，節目結束後自動恢復。</p>`:""}`; })()}
    ${ui.scTabNow==="set"?`<p class="scx-how">怎麼運作：App 每 10 分鐘自動檢查所有粉絲，達到某家公司的條件，就由那家的星探帳號私訊他、在他最新貼文留言，並自動放進「名單」。</p>
    <section class="scx-card"><h3>星探帳號<button data-a="scAccEd" data-v="">＋ 新增</button></h3>${sc.accs.length?`<div class="scx-acl">${sc.accs.map(a=>{ const nU=Object.keys(sc.by).filter(u=>sc.by[u]===a.id).length; return `<div class="scx-ar"><button data-a="scInbox" data-v="${a.id}">${snAv(snUser(a.id),44)}<div class="scx-at"><b>${esc(a.name||a.u)}</b><small>@${esc(a.u)}・私訊 ${nU} 人</small></div><em>${esc(a.co||"未選公司")}</em><i>›</i></button><button class="scx-ed" data-a="scAccEd" data-v="${a.id}">編輯</button></div>`; }).join("")}</div><p class="scx-empty">點帳號可以打開它的私訊，用這個帳號回覆。</p>`:`<p class="scx-empty">還沒有星探帳號，挖人時會用 haechu.scout</p>`}</section>
    <section class="scx-card"><h3>挖掘條件</h3>${CO.length?`<p class="scx-empty">每家公司各自設定。已出道、已簽公司、正在參加選秀的人不會被挖。</p><nav class="scx-f">${CO.map(k=>`<button class="${k===co?"on":""}" data-a="scCoTab" data-v="${esc(k)}">${esc(k)}</button>`).join("")}</nav>${step("days","最近",c.days,"天")}${step("posts","發文至少",c.posts,"則")}${step("fol","粉絲至少",c.fol,"人")}${step("likes","平均讚數至少",c.likes,"個")}<button class="scx-sw" data-a="scAutoSign" role="switch" aria-checked="${!!c.autoSign}"><span>粉絲答應後自動簽約<small>${c.autoSign?`開著：粉絲按「我有興趣」就直接簽進 ${esc(co)}`:"關著：粉絲答應後，你按「同意簽約」才簽"}</small></span><b class="tg-sw ${c.autoSign?"on":""}"><i></i></b></button>`:`<p class="scx-empty">先新增星探帳號（選好公司），才能設定那家公司的挖掘條件。</p>`}</section>
    <section class="scx-card"><h3>星探私訊<button data-a="scMsgEd">${ui.scMsgEd?"完成":"編輯"}</button></h3>
      <div class="scx-dm"><span class="scx-av sm">✦</span>${ui.scMsgEd?`<textarea id="scMsg" rows="5" placeholder="輸入文字">${esc(c.msg)}</textarea>`:`<p>${esc(c.msg).replace(/\n/g,"<br>")}</p>`}</div><p class="scx-empty">{公司} 會自動換成那家公司的名字。</p></section>`:`
    <div class="scx-lh"><b>名單</b><button class="scx-add" data-a="scAddOpen">＋ 手動加入</button></div>
    <p class="scx-empty">符合條件的人會自動挖、自動加進來；想先觀察某個人，也可以手動加入。</p>
    <nav class="scx-f">${[["all","全部",rows.length],["watch","觀察中",N("watch")],["ok","符合・還沒挖",N("ok")],["picked","已挖掘・等回覆",N("picked")],["yes","答應了",N("yes")],["no","婉拒",N("no")],["signed","已簽公司",N("signed")]].map(([k,l,n])=>`<button class="${f===k?"on":""}" data-a="scF" data-v="${k}">${l}<em>${n}</em></button>`).join("")}</nav>
    ${show.length?show.map(({x,u,s,pk,st})=>{ const art=st==="debut"; const who=scWho(sc,x.uid), dm=pk?(S.get(dmKey(who,x.uid),[])||[]):[], open=ui.scOpen===x.uid;
      return `<article class="scx-i ${st}"><div class="scx-ih"><button class="sn-hu" data-a="snsGo" data-v="profile" data-id="${x.uid}">${snAv(u,46)}</button><div class="scx-who2"><b>${esc(u.u)}</b>${u.name?`<small>${esc(u.name)}</small>`:""}</div><em class="scx-pill ${st}">${SL[st]}</em></div>
        ${st==="debut"?"":`<div class="scx-bars">${bar("發文",s.posts,c.posts)}${bar("粉絲",s.fol,c.fol)}${bar("平均讚",s.likes,c.likes)}</div>`}
        ${pk?(()=>{ const ac=scAcc(who), su=snUser(who), dd=new Date(pk); return `<div class="scx-src"><span>由 ${ac&&ac.co?`<u>${esc(ac.co)}</u>`:""}${su?` @${esc(su.u)}`:""} 在 ${dd.getMonth()+1}/${dd.getDate()} 挖掘</span>${st==="picked"?`<button data-a="scUndo" data-v="${x.uid}">收回</button>`:""}</div>${st==="yes"?`<button class="scx-ok" data-a="scAgree" data-v="${x.uid}">同意簽約（${esc(ac&&ac.co||"")}）</button>`:""}${st==="no"?`<p class="scx-hold">${scDeclOld(sc,x.uid)?"婉拒超過 30 天了，可以再挖":`婉拒・${(d0=>`${d0.getMonth()+1}/${d0.getDate()}`)(new Date(sc.decl[x.uid]+SC_REDO))} 之後可以再挖`}</p>`:""}`; })():""}
        ${x.note?`<p class="scx-note">${esc(x.note)}</p>`:""}${x.hold&&!pk?`<p class="scx-hold">收回過・不會自動挖，要挖請按「挖掘」選公司</p>`:""}
        <div class="scx-act"><button class="${x.signed||scCoOf(x.uid)?"on":""}" data-a="scSigned" data-v="${x.uid}">${x.signed||scCoOf(x.uid)?`✓ 已簽${scCoOf(x.uid)?" "+esc(scCoOf(x.uid)):"公司"}`:"已簽公司"}</button><button data-a="scNote" data-v="${x.uid}">備註</button>${pk?`<button data-a="scThr" data-v="${x.uid}" data-as="${esc(who)}">對話${dm.length?` ${dm.length}`:""}</button>`:!scBlock(sc,x.uid)&&!scPause()?`<button class="pri" data-a="scNow" data-v="${x.uid}">挖掘</button>`:""}<button class="x" data-a="scDel" data-v="${x.uid}" aria-label="移除">×</button></div>
        ${false&&pk&&open?`<div class="scx-chat">${dm.slice(-12).map(m=>`<p class="${m.from===who?"me":""}">${m.mid?"📷":esc(m.text||"").replace(/\n/g,"<br>")}</p>`).join("")}<form class="sc-rf" data-v="${x.uid}"><textarea rows="1" class="ag" placeholder="輸入文字" autocomplete="off"></textarea><button type="submit">傳送</button></form></div>`:""}</article>`; }).join(""):`<div class="scx-none"><span class="scx-av">✦</span><b>${rows.length?"這裡沒有人":"名單是空的"}</b>${rows.length?"":`<button class="scx-add" data-a="scAddOpen">＋ 加入第一位</button>`}</div>`}`}
  </main>`; }
function scAddSheet(){ const sc=scGet(), q=nz((ui.scQ||"").trim()), U=snAllUsers().filter(u=>u.id.startsWith("u:")&&!scArtist(u.id)&&!sc.list.some(x=>x.uid===u.id)&&(!q||nz(u.u).includes(q)||nz(u.name).includes(q))).slice(0,40);
  return `<div class="sn-shw open" data-a="tCloseLayer"><div class="sn-sh" role="dialog" aria-label="加入名單"><i class="sn-grab"></i><b class="sn-sht">加入名單</b><label class="sn-q scx-q">${si("search")}<input id="scQ" placeholder="搜尋" autocomplete="off" value="${esc(ui.scQ||"")}"></label>
    <div class="sn-tpl">${U.map(u=>`<button data-a="scAdd" data-v="${u.id}">${snAv(u,40)}<span><b>${esc(u.u)}</b><small>${esc(u.name)}</small></span><em class="scx-plus">＋</em></button>`).join("")||`<p class="sn-none">找不到</p>`}</div></div></div>`; }
document.addEventListener("input",e=>{ if(e.target.id!=="scQ") return; ui.scQ=e.target.value; const pos=e.target.selectionStart; const w=layer.querySelector(".sn-tpl"); if(w){ const tmp=document.createElement("div"); tmp.innerHTML=scAddSheet(); w.innerHTML=tmp.querySelector(".sn-tpl").innerHTML; } });
document.addEventListener("submit",e=>{ const f=e.target.closest(".sc-rf"); if(!f) return; e.preventDefault(); const i=f.querySelector("textarea,input"), v=(i.value||"").trim(); if(!v||!isAdminAcct()) return; dmAppend(scWho(scGet(),f.dataset.v),f.dataset.v,{text:v,ts:Date.now()}); render(); });

/* ===== 廣告代言・雜誌拍攝 ===== */
const BZ_KEY="daisuki_biz";
const bzAll=()=>(S.get(BZ_KEY,[])||[]).filter(x=>x&&x.id).map(x=>{ if(x.price>0) x.price=pxFit(x.price); return x; }).concat(bzDemo());
function bzDemo(){ if(!demoOn()) return []; if(ui.bzDemo) return ui.bzDemo; const me=demoMid(), now=Date.now();
  if(sbxOn()&&route().role==="fan"&&MEMBERS[me]){ /* 試玩：粉絲端看得到已經拍好的廣告和雜誌 */
    const pic=(id,a,b,txt)=>{ if(!memBlobs[id]){ const c=document.createElement("canvas"); c.width=480; c.height=600; const x=c.getContext("2d"), gr=x.createLinearGradient(0,0,480,600); gr.addColorStop(0,a); gr.addColorStop(1,b); x.fillStyle=gr; x.fillRect(0,0,480,600); x.fillStyle="rgba(255,255,255,.92)"; x.textAlign="center"; x.font="700 44px Georgia,serif"; x.fillText(txt,240,300); MDB.put(id,b64Blob(c.toDataURL("image/jpeg",.85)),true); } return id; };
    ui.bzDemo=[{id:"demo_ad",type:"ad",name:"AMUSE",concept:"夏日清透妝感",qs:[],mids:[me],reward:500,price:0,ts:now-864e5,end:now-1000,st:"on",ans:{[me]:{st:"ok",img:pic("demo_bz1","#F8C8DC","#A8C8F8","AMUSE"),w:4,h:5,text:"讓光，留在你的臉上。",ts:now}},likes:{},buys:{}},
      {id:"demo_mag",type:"mag",name:"VOGUE KOREA",issue:"試玩",concept:"冬日星空",qs:["最近的小確幸是什麼？","想對粉絲說的話？"],mids:[me],reward:1000,price:500,ts:now-1,end:now-1000,st:"on",ans:{[me]:{st:"ok",img:pic("demo_bz2","#2B2A4C","#B48CFF","VOGUE"),w:4,h:5,qa:["晚上喝一杯熱可可。","謝謝你們一直都在 💜"],ts:now}},likes:{},buys:{}}]; return ui.bzDemo; }
  ui.bzDemo=[{id:"demo_ad",type:"ad",name:"AMUSE",concept:"夏日清透妝感，拍一張像在海邊的照片",qs:[],mids:[me],reward:500,price:0,ts:now,end:now+5*864e5,st:"on",ans:{},likes:{},buys:{}},
    {id:"demo_mag",type:"mag",name:"VOGUE KOREA",issue:"示範",concept:"冬日星空",qs:["最近的小確幸是什麼？","想對粉絲說的話？"],mids:[me],reward:1000,price:500,ts:now-1,end:now+5*864e5,st:"on",ans:{},likes:{},buys:{}}]; return ui.bzDemo; }
const bzGet=id=>bzAll().find(x=>x.id===id);
function bzPut(b){ if(String(b.id).startsWith("demo_")){ const D=bzDemo(), i=D.findIndex(x=>x.id===b.id); if(i>=0) D[i]=b; return; } const L=S.get(BZ_KEY,[])||[], i=L.findIndex(x=>x.id===b.id); if(i>=0) L[i]=b; else L.unshift(b); S.set(BZ_KEY,L.slice(0,200)); }
const bzOpen=b=>b.st!=="done"&&Date.now()<b.end;
/* 1/1 她：人（藝人或帳號）已經刪掉，廣告和雜誌也要跟著收起來。只是不顯示，資料不動；同一本裡還在的人照常 */
let bzGA=null, bzGT=0;
function bzGone(m){ if(/^sv:|^pr:/.test(String(m))) return false; if(!MEMBERS[m]) return Object.keys(MEMBERS).length>0; if(MEMBERS[m].npc||MEMBERS[m].official) return false; if(!bzGA||Date.now()-bzGT>2000){ bzGT=Date.now(); bzGA=new Set(Object.values(ACCOUNTS||{}).map(a=>a&&a.member).filter(Boolean)); } return bzGA.size>1&&!bzGA.has(m); }
const bzSubs=b=>b.mids.filter(m=>((b.ans||{})[m]||{}).img&&(String(b.id).startsWith("demo_")||!bzGone(m)));
const bzKind=b=>b.type==="mag"?"雜誌":"代言";
/* 1/2 她：廣告也跟雜誌一樣，交件後先保密，截止那天才一起公開。在這之前已經公開的不收回去（BZ_OPEN0 以前交件的） */
const BZ_OPEN0=Date.UTC(2027,0,1,17,0), bzOld=b=>b.type==="ad"&&Object.values(b.ans||{}).some(a=>a&&a.img&&(a.t0||a.ts||0)<BZ_OPEN0);
const bzOut=b=>bzOld(b)||!bzOpen(b);
const bzOutAt=b=>bzOld(b)?Math.max(b.ts||0,...Object.values(b.ans||{}).filter(a=>a&&a.img).map(a=>a.t0||a.ts||0)):b.end;
function bzArtTodo(mid){ return bzAll().some(b=>bzOpen(b)&&b.mids.includes(mid)&&!((b.ans||{})[mid]||{}).img&&((b.ans||{})[mid]||{}).st!=="no"); }
const bzArtSub=mid=>bzArtTodo(mid)?"● 有新邀約":`接過 ${bzAll().filter(b=>((b.ans||{})[mid]||{}).img).length} 個`;
const bzFanSub=()=>{ const n=bzAll().filter(b=>b.type==="mag"&&bzOut(b)&&bzSubs(b).length).length, a=bzAll().filter(b=>b.type==="ad"&&bzOut(b)&&bzSubs(b).length).length; return a||n?`${a} 支廣告・${n} 本雜誌`:"藝人的廣告和畫報"; };
/* 交件就發酬勞、雜誌賣出的錢記進營收（管理員的手機發，不會重複） */
function bzPay(){ try{ if(!isAdminAcct()) return; if(HB_ON&&HB.ver[BZ_KEY]==null) return; const L=S.get(K.ptGrants,[])||[], have=ptIds(L); let add=0;
  bzAll().forEach(b=>!String(b.id).startsWith("demo_")&&bzSubs(b).forEach(m=>{ const id=`bz_${b.id}_${m}`; if(have.has(id)) return; const em=Object.keys(ACCOUNTS).find(e=>ACCOUNTS[e]&&ACCOUNTS[e].member===m); if(!em) return;
    L.push({id,to:em,n:b.reward||0,why:`${bzKind(b)}・${b.name}`,by:"auto",ts:Date.now()}); have.add(id); add++; if(b.type==="ad"&&!bzOld(b)) return; if(bzOut(b)) gnAuto(gnOfMid(m),`📸 ${artName(m,"feed")} ${bzKind(b)}「${b.name}」公開`,"","bz:"+id); else gnAuto(gnOfMid(m),bzSoonT(b,m),"","bz:"+id); }));
  if(add) S.set(K.ptGrants,ptGrKeep(L)); bzMagGn(); }catch(e){} }
/* 1/1 修：雜誌交件時還沒上架，公告卻寫「公開」→ 交件寫「幾號上架」，真的上架那天再發一則 */
const bzSoonT=(b,m)=>{ const d=new Date(b.end); return `📸 ${artName(m,"feed")} 登上「${b.name}」，${d.getMonth()+1}/${d.getDate()} 上架`; };
function bzMagGn(){ const G=S.get(K.gNotices,[])||[], n=Date.now(); let ch=0; const M0=bzAll().filter(b=>!String(b.id).startsWith("demo_")&&!bzOld(b)&&bzSubs(b).length), M=M0.filter(b=>b.type==="mag");
  const N=G.map(x=>{ if(!x||!x.auto||!/雜誌「.+」公開$/.test(x.title||"")) return x; for(const b of M) if(!bzOut(b)) for(const m of bzSubs(b)) if(x.id==="gna_"+strHash(`bz:bz_${b.id}_${m}`).toString(36)){ ch=1; const t=bzSoonT(b,m); return {...x,title:t,body:t}; } return x; }); if(ch) S.set(K.gNotices,N);   /* 已經發出去、寫錯的那幾則直接改對 */
  M0.filter(b=>bzOut(b)&&b.end>Date.UTC(2027,0,1,14)&&n-b.end<3*864e5).forEach(b=>{ const g=[...new Set(bzSubs(b).map(gnOfMid).filter(Boolean))]; g.forEach(gid=>{ const who=bzSubs(b).filter(m=>gnOfMid(m)===gid).map(m=>artName(m,"feed")).join("、"); gnAuto(gid,b.type==="ad"?`📸 ${who} 代言「${b.name}」公開`:`📸 ${who} 的「${b.name}」上架了`,"",`bzout:${b.id}:${gid}`); }); }); }
setInterval(bzPay,60e3); setTimeout(bzPay,13e3);
function bzPhoto(b,m,cls=""){ const a=(b.ans||{})[m]||{}; if(a.srcs) return `<span class="bz-img bz-duo ${cls}">${a.srcs.map(u=>`<i style="background-image:url('${esc(u)}')"></i>`).join("")}</span>`; if(a.src) return `<img class="bz-img ${cls}" src="${esc(a.src)}" alt="" style="aspect-ratio:4/5">`; return a.img&&a.img!=="x"?`<img class="bz-img ${cls}" data-mid="${a.img}" alt="" style="aspect-ratio:${a.w||4}/${a.h||5}">`:`<span class="bz-img ph ${cls}" style="background:${grad((MEMBERS[m]||{}).g||0)}"></span>`; }
/* 1/1 代言・雜誌的畫面都搬到 22k-biz-ui.js */
function bzAKeep(){ const d=ui.bzA; if(!d) return; const g=id=>document.getElementById(id); if(g("bzAName")) d.name=g("bzAName").value; if(g("bzAIssue")) d.issue=g("bzAIssue").value; if(g("bzACon")) d.concept=g("bzACon").value; document.querySelectorAll(".bzAQ").forEach(x=>{ d.qs[+x.dataset.i]=x.value; }); }
function bzKeep(){ const d=ui.bzD; if(!d) return; const t=document.getElementById("bzTxt"); if(t) d.text=t.value; document.querySelectorAll(".bzQa").forEach(x=>{ d.qa[+x.dataset.i]=x.value; }); try{ const k=acK("hc_bzdr"), o=JSON.parse(localStorage.getItem(k)||"{}"); o[d.id+"|"+((session()||{}).member||"")]={text:d.text,qa:d.qa,t:Date.now()}; Object.keys(o).sort((a,b)=>o[b].t-o[a].t).slice(8).forEach(x=>delete o[x]); localStorage.setItem(k,JSON.stringify(o)); }catch(e){} }
/* 打到一半的回答存在這支手機：App 更新、重開都還在 */
function bzDrGet(b,mid){ try{ const x=JSON.parse(localStorage.getItem(acK("hc_bzdr"))||"{}")[b.id+"|"+mid]; return x?{text:x.text||"",qa:(x.qa||[]).slice()}:{}; }catch(e){ return {}; } }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^(sc|bz)[A-Z]/.test(a)) return;
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); };
  switch(a){
    case "scCoTab": ui.scCo=t.dataset.v; rr(); break;
    case "scStep": { const sc=scGet(), CO=scCos(sc), co=CO.includes(ui.scCo)?ui.scCo:CO[0]; if(!co) break; const k=t.dataset.k, mn=k==="days"?1:0, cur=scCfgOf(sc,co); sc.coCfg={...sc.coCfg,[co]:{...(sc.coCfg[co]||{}),[k]:Math.max(mn,Math.min(999,(+cur[k]||0)+(+t.dataset.d)))}}; scSet(sc); const b=document.getElementById("scV_"+k); if(b) b.textContent=sc.coCfg[co][k]; clearTimeout(ui.scT); ui.scT=setTimeout(()=>{ scAuto(); rr(); },900); break; }
    case "scMsgEd": { if(ui.scMsgEd){ const v=((document.getElementById("scMsg")||{}).value||"").trim(); const sc=scGet(); sc.cfg.msg=v||SC_DEF.msg; scSet(sc); toast("已儲存"); } ui.scMsgEd=!ui.scMsgEd; rr(); break; }
    case "scF": ui.scF=t.dataset.v; rr(); break;
    case "scTab": ui.scTab=t.dataset.v; rr(); break;
    case "scOpen": ui.scOpen=ui.scOpen===t.dataset.v?null:t.dataset.v; rr(); break;
    case "scAccEd": { const a=scAcc(t.dataset.v)||{id:"",u:"",name:"",co:SK_COS[0],bio:"",av:""}; ui.scAv=a.av||"";
      tieModal(a.id?"編輯星探帳號":"新增星探帳號",`<div class="sca-f"><label class="sca-av">${a.av?`<img src="${esc(a.av)}" alt="">`:`<span>＋</span>`}<input type="file" accept="image/*" id="scAvIn"></label>
        <span class="fs-f-lab">公司 <small>只在私訊裡說，帳號上不會顯示</small></span><select id="scCo" class="a-nick-in">${SK_COS.map(c=>`<option ${c===a.co?"selected":""}>${esc(c)}</option>`).join("")}</select>
        <span class="fs-f-lab">顯示名稱</span><input id="scNm" class="a-nick-in" maxlength="30" placeholder="輸入文字" value="${esc(a.name||"")}"><span class="fs-f-lab">用戶名稱（@ 後面那個）</span><input id="scU" class="a-nick-in" maxlength="30" placeholder="輸入文字" value="${esc(a.u)}" autocapitalize="off">
        <span class="fs-f-lab">自我介紹</span><textarea id="scBio" class="a-nick-in" maxlength="150" rows="3" placeholder="輸入文字">${esc(a.bio||"")}</textarea></div>`,
        `<button class="t-mbtn main" data-a="scAccOk" data-v="${a.id}">儲存</button>${a.id?`<button class="t-mbtn danger" data-a="scAccDel" data-v="${a.id}">刪除</button>`:""}<button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
    case "scAccOk": { const u=((document.getElementById("scU")||{}).value||"").trim().toLowerCase().replace(/\s+/g,""), co=(document.getElementById("scCo")||{}).value||"", bio=((document.getElementById("scBio")||{}).value||"").trim(), nm=((document.getElementById("scNm")||{}).value||"").trim();
      if(!nm){ toast("請輸入顯示名稱"); break; } if(!u){ toast("請輸入用戶名稱"); break; } const sc=scGet(); if(sc.accs.some(a=>a.u===u&&a.id!==t.dataset.v)||snAllUsers().some(x=>x.u===u)){ toast("這個帳號名稱已經有人用了"); break; }
      const id=t.dataset.v||("o:sc_"+Date.now().toString(36)), o={id,u,name:nm,co,bio,av:ui.scAv||""}; sc.accs=t.dataset.v?sc.accs.map(a=>a.id===id?o:a):[...sc.accs,o]; scSet(sc); layer.innerHTML=""; rr(); toast("已儲存"); break; }
    case "scAccDel": { const v=t.dataset.v; ask("刪除這個星探帳號？已經發出的私訊會留著。",()=>{ const sc=scGet(); sc.accs=sc.accs.filter(a=>a.id!==v); scSet(sc); layer.innerHTML=""; rr(); }); break; }
    case "scAddOpen": ui.scQ=""; setLayer(scAddSheet(),"scadd"); setTimeout(()=>{ const i=document.getElementById("scQ"); if(i) i.focus(); },250); break;
    
    case "scAdd": { const sc=scGet(); if(!sc.list.some(x=>x.uid===t.dataset.v)) sc.list.unshift({uid:t.dataset.v,note:"",ts:Date.now()}); scSet(sc); ui.scQ=""; layer.innerHTML=""; rr(); toast("已加入名單"); scAuto(); break; }
    case "scDel": { const v=t.dataset.v; ask("從名單移除？",()=>{ const sc=scGet(); sc.list=sc.list.filter(x=>x.uid!==v); scSet(sc); rr(); }); break; }
    case "scSigned": { const sc=scGet(), x=sc.list.find(y=>y.uid===t.dataset.v); if(!x) break; const em=String(x.uid).slice(2).toLowerCase(), M={...(S.get("daisuki_acc_co",{})||{})}, co=scByCo(sc,x.uid), on=!(x.signed||scCoOf(x.uid));
      x.signed=on; if(on&&co&&!M[em]){ M[em]=co; S.set("daisuki_acc_co",M); toast(`已簽 ${co}，帳號的公司也改好了`); } else if(!on&&M[em]&&(!co||M[em]===co)){ delete M[em]; S.set("daisuki_acc_co",M); toast("已取消，帳號的公司也拿掉了"); } else if(on&&!co) toast("已標成已簽公司；還沒被星探私訊過，公司請到帳號管理設定");
      scSet(sc); rr(); break; }
    case "scNote": { const sc=scGet(), x=sc.list.find(y=>y.uid===t.dataset.v); if(!x) break; tieModal("備註",`<textarea id="scNoteIn" class="a-nick-in sn-caped" rows="4" placeholder="輸入文字">${esc(x.note||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="scNoteOk" data-v="${x.uid}">儲存</button>`,"row"); break; }
    case "scNoteOk": { const sc=scGet(), x=sc.list.find(y=>y.uid===t.dataset.v); if(x){ x.note=((document.getElementById("scNoteIn")||{}).value||"").trim(); scSet(sc); } layer.innerHTML=""; rr(); break; }
    case "scNow": { const v=t.dataset.v; if(scPause()){ toast("選秀節目進行中，星探暫停"); break; } const CO=scCos(scGet());   /* 12/22 手動挖：先選哪家公司 */
      if(CO.length>1){ tieModal("用哪家公司挖他？","選好就會由那家的星探帳號私訊他、在他最新貼文留言。",CO.map(c=>`<button class="t-mbtn" data-a="scNowCo" data-v="${esc(v)}" data-co="${esc(c)}">${esc(c)}</button>`).join("")+`<button class="t-mbtn" data-a="tCloseLayer">取消</button>`); break; }
      ask(`現在就用${CO[0]?` ${CO[0]} 的`:""}星探帳號私訊他？`,()=>{ const sc=scGet(), d=snDB(); if(sc.picked[v]) return; scPick(v,sc,d,CO[0]||""); const x=sc.list.find(y=>y.uid===v); if(x) delete x.hold; scSet(sc); rr(); toast("已私訊"); },{danger:false}); break; }
    case "scNowCo": { const v=t.dataset.v, co=t.dataset.co, sc=scGet(), d=snDB(); layer.innerHTML=""; if(sc.picked[v]) break; scPick(v,sc,d,co); const x=sc.list.find(y=>y.uid===v); if(x) delete x.hold; scSet(sc); rr(); toast(`已用 ${co} 的星探私訊`); break; }
    case "scAutoSign": { const sc=scGet(), CO=scCos(sc), co=CO.includes(ui.scCo)?ui.scCo:CO[0]; if(!co) break; const on=!scCfgOf(sc,co).autoSign; sc.coCfg={...sc.coCfg,[co]:{...(sc.coCfg[co]||{}),autoSign:on?1:0}}; scSet(sc); rr(); break; }
    case "scAgree": { const v=t.dataset.v, sc=scGet(), who=sc.by[v], ac=scAcc(who); if(!ac||!ac.co){ toast("找不到是哪家公司挖的"); break; } ask(`讓他簽進 ${ac.co}？`,()=>{ scSign(v,ac.co,who).then(()=>{ toast(`簽好了，已經私訊恭喜他`); rr(); }); },{danger:false}); break; }
    case "scThr": { ui.scAs=t.dataset.as; navTo("#/admin/sns?p=thread&id="+encodeURIComponent(t.dataset.v)); break; }
    case "scInbox": { ui.scAs=t.dataset.v; navTo("#/admin/sns?p=dm"); break; }
    case "scAsOff": { ui.scAs=null; navTo("#/admin/sns?p=scout"); break; }
    case "scResp": { const r=t.dataset.v, by=t.dataset.by, me=snMeId(); if(!me.startsWith("u:")) break; const sc0=scGet(); if(sc0.resp[me]||sc0.by[me]!==by) break; const ac=scAcc(by), co=ac&&ac.co||"";
      const go=()=>{ dmAppend(me,by,{text:r==="yes"?"我有興趣！":"不了，謝謝",ts:Date.now()});
        mkEdit(SC_KEY,v=>{ const o={...(v||{})}; if((o.resp||{})[me]) return false; o.resp={...(o.resp||{}),[me]:{r,ts:Date.now()}}; if(r==="no") o.decl={...(o.decl||{}),[me]:Date.now()}; return {v:o}; }).then(()=>{
          const auto=co&&r==="yes"&&scCfgOf(scGet(),co).autoSign;
          if(r==="no") dmAppend(by,me,{text:"謝謝你的回覆！尊重你的決定，祝你一切順利 ✨",ts:Date.now(),scout:2});
          else if(auto) scSign(me,co,by);
          else { dmAppend(by,me,{text:"謝謝你的回覆！我們確認後會再通知你 ✨",ts:Date.now(),scout:2}); try{ const adm=Object.keys(ACCOUNTS).filter(k=>(ACCOUNTS[k]||{}).role==="admin").map(k=>String(k).toLowerCase()); if(adm.length) feedPush({kind:"system",text:`📩 ${(snUser(me)||{}).u||""} 答應了 ${co} 的星探邀請，去星探名單按「同意簽約」`,ptitle:"星探",path:"#/admin/sns?p=scout"},"us:"+adm.join(",")); }catch(e){} }
          rr(); },()=>toast("沒送出去，網路不穩，再按一次")); };
      if(r==="no") ask("確定不了嗎？",go,{danger:false}); else go(); break; }
    case "scUndo": { const v=t.dataset.v, sc=scGet(), ac=scAcc(sc.by[v]); ask(`收回${ac&&ac.co?` ${ac.co} 的`:""}挖掘？\n會刪掉星探傳給他的私訊和貼文留言（他回覆的話會留著）。他會留在名單，之後不會自動再挖。`,()=>{ scUndo(v); rr(); toast("收回了"); }); break; }
    case "bzAT": bzAKeep(); ui.bzA.type=t.dataset.v; rr(); break;
    case "bzAM": { bzAKeep(); const L=ui.bzA.mids, i=L.indexOf(t.dataset.v); if(i>=0) L.splice(i,1); else L.push(t.dataset.v); rr(); break; }
    case "bzAD": bzAKeep(); ui.bzA.days=+t.dataset.v; rr(); break;
    case "bzAR": bzAKeep(); ui.bzA.reward=+t.dataset.v; rr(); break;
    case "bzAP": bzAKeep(); ui.bzA.price=+t.dataset.v; rr(); break;
    case "bzAGo": { bzAKeep(); const d=ui.bzA; if(!(d.name||"").trim()){ toast(d.type==="mag"?"填雜誌名稱":"填品牌名稱"); break; } if(!d.mids.length){ toast("至少邀請一位藝人"); break; }
      const qs=d.type==="mag"?d.qs.map(x=>(x||"").trim()).filter(Boolean):[]; if(d.type==="mag"&&!qs.length){ toast("至少一題專訪題目"); break; }
      bzPut({id:"bz"+Date.now().toString(36),type:d.type,name:d.name.trim(),issue:(d.issue||"").trim(),concept:(d.concept||"").trim(),qs,mids:d.mids.slice(),reward:d.reward,price:d.price,ts:Date.now(),end:Date.now()+d.days*864e5,st:"on",ans:{},likes:{},buys:{},...(d.type==="ad"&&d.amb?{amb:ambNew(MEMBERS[d.mids[0]].group)}:{})});
      ui.bzA=null; ui.bzAddOpen=0; render(); window.scrollTo(0,0); toast("邀約發出去了"); break; }
    case "bzOk": case "bzNo": { const b=bzGet(t.dataset.id), mid=(session()||{}).member; if(!b||!b.mids.includes(mid)) break; ((b.ans=b.ans||{})[mid]=b.ans[mid]||{}).st=a==="bzOk"?"ok":"no"; if(a==="bzOk") bzQSet(b,mid); bzPut(b); rr(); break; }
    case "bzSend": { bzKeep(); const b=bzGet(t.dataset.id), mid=(session()||{}).member, d=ui.bzD; if(!b||!d||!b.mids.includes(mid)) break; if(!d.img){ toast("先上傳照片"); break; }
      if(b.type==="ad"&&!(d.text||"").trim()){ toast("寫一句廣告文案"); break; } if(b.type==="mag"&&bzQOf(b,mid).some((q,i)=>!(d.qa[i]||"").trim())){ toast("每一題都要回答"); break; }
      const txt=[d.text,...d.qa].join(" "); if(!isAdminAcct()&&banBlock(txt)) break;
      b.ans[mid]={...(b.ans[mid]||{}),st:"ok",img:d.img,w:d.w,h:d.h,raw:d.raw||"",pl:d.pl||null,pr:d.pr||null,text:(d.text||"").trim(),qa:d.qa.map(x=>(x||"").trim()),t0:(b.ans[mid]||{}).img?b.ans[mid].t0||b.ans[mid].ts:Date.now(),ts:Date.now()}; bzPut(b); ui.bzD=null; const re=ui.bzEdit===b.id; ui.bzEdit=""; render(); window.scrollTo(0,0); toast(re?"改好了":"交件了！酬勞稍後入帳"); break; }
    case "bzLike": { const b=bzGet(t.dataset.id), me=myId(); if(!b||!me) break; const L=(b.likes=b.likes||{})[t.dataset.v]=b.likes[t.dataset.v]||[], i=L.indexOf(me); if(i>=0) L.splice(i,1); else { L.push(me); fanEarn("bzlike",10,{cap:50,once:"bz_"+b.id+"_"+t.dataset.v,why:"代言按讚"}); } bzPut(b); rr(); break; }
  } });
document.addEventListener("input",e=>{ if(e.target.id==="bzTxt"||e.target.classList.contains("bzQa")) bzKeep(); if(["bzAName","bzAIssue","bzACon"].includes(e.target.id)||e.target.classList.contains("bzAQ")) bzAKeep(); });
document.addEventListener("change",async e=>{ if(e.target.id!=="bzPic") return; const f=e.target.files&&e.target.files[0]; if(!f||!ui.bzD) return; bzKeep(); try{ const {blob,w,h}=await prepPhoto(f), id="bzp"+Date.now(); await MDB.put(id,blob); Object.assign(ui.bzD,{img:id,w,h,raw:"",pl:null,pr:null}); render(); }catch(err){ toast("這張照片讀不出來"); } });
