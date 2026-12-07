/* =========================================================
   12/1 視訊簽售改版（藝人端「簽售台」＋ 粉絲端「簽售室」同一套）
   ・像視訊通話：對方佔大畫面、自己在右上小窗；倒數圈在小窗旁邊；下面是接力順序的膠囊
   ・對話＝字幕：置中、沒有框，一次一句（往上翻淡入、下一句來時往上翻淡出）；中文以外的話下面接白色虛線＋中文翻譯
   ・動作：粉絲可以請求（兔子耳朵…）、藝人按「動作」做出來；有上傳動作照就換成那張，沒有就用濾鏡
   ・切小屏：藝人點小窗＝自己變大、粉絲變小；粉絲那邊看不出來，但有機率被發現 → 上新聞
   ・照片：藝人＝簽售照 → TIE 大頭貼 → 公式照；粉絲＝SNS 大頭貼 → 吉祥物
   ========================================================= */
const FS_MV=[["ear","🐰","兔子耳朵"],["heart","🫶","比愛心"],["v","✌️","比 V"],["pout","😗","嘟嘴"],["cat","🐱","貓耳"],["crown","👑","皇冠"],["wave","👋","揮手"],["shy","🙈","害羞"]];
const fsMvOf=k=>FS_MV.find(x=>x[0]===k)||["","✨",""];
const fsArtPh=mid=>{ if(PCI["fsp|"+mid]) return PCI["fsp|"+mid]; try{ return (artProf(mid)||{}).avatar||mPhoto(mid)||""; }catch(e){ return ""; } };
const fsFanPh=fk=>{ try{ const e=String(fk||"").replace(/^fan:/,""); const u=e&&e!=="me"?snUser("u:"+e):null; return (u&&u.av)||""; }catch(e){ return ""; } };
const fsImg=(url,fb,cls,id)=>`<div class="fsx-img ${cls}"${id?` id="${id}"`:""}>${url?`<i style="background-image:url('${esc(url)}')"></i>`:`<b class="fsx-fb">${fb}</b>`}${id==="fsArtI"?`<div class="fsx-fx" id="fsFx"></div>`:""}</div>`;
const fsArtImg=(mid,cls)=>{ const m=MEMBERS[mid]; return fsImg(fsArtPh(mid),`<span style="background:${grad(m?m.g:0)}">${esc(m?ini(m.name):"")}</span>`,cls,"fsArtI"); };
const fsFanImg=(s,cls)=>fsImg(fsFanPh(s.fk),mascot(s.fk),cls,"");
/* 這一組（粉絲 fk × 成員 mid）的對話 */
const fsPairMsgs=(ev,fk,mid)=>((ev.chats||{})[fk]||[]).filter(x=>!x.mid||x.mid===mid);
const fsSubMsgs=(ev,fk,mid)=>fsPairMsgs(ev,fk,mid).filter(x=>!x.kind);   /* 字幕只放講的話，動作、請求不出字 */
function fsSubHtml(ev,x,fanName){ if(!x) return ""; const who=x.from==="fan"?fanName:(MEMBERS[x.mid]?artName(x.mid,"feed"):""), tr=x.zh&&!isZhText(x.text)?x.zh:"", wait=!tr&&!x.kind&&!isZhText(x.text);
  return `<span class="who">${esc(who)}</span><span class="t">${esc(x.text)}</span>${tr?`<span class="tr">${esc(tr)}</span>`:wait?`<span class="tr wait">翻譯中…</span>`:""}`; }
/* 動作效果：最後一個動作 12 秒內有效 */
function fsFxHtml(ev,fk,mid){ const L=fsPairMsgs(ev,fk,mid), x=[...L].reverse().find(y=>y.kind==="mv"&&y.mid===mid); if(!x||Date.now()-x.ts>7e3) return "";
  const ph=PCI["fsm|"+mid+"|"+x.mv]; if(ph) return `<i class="fsx-pose" style="background-image:url('${esc(ph)}')"></i>`;
  if(x.mv==="ear"||x.mv==="cat") return `<svg class="fsx-ears" viewBox="0 0 70 44">${x.mv==="ear"?`<ellipse cx="20" cy="22" rx="9" ry="21" fill="#fff" transform="rotate(-12 20 22)"/><ellipse cx="20" cy="24" rx="4.5" ry="15" fill="#f7b6c8" transform="rotate(-12 20 24)"/><ellipse cx="50" cy="22" rx="9" ry="21" fill="#fff" transform="rotate(12 50 22)"/><ellipse cx="50" cy="24" rx="4.5" ry="15" fill="#f7b6c8" transform="rotate(12 50 24)"/>`:`<path d="M8 42 14 4l20 24z" fill="#2b2530"/><path d="M62 42 56 4 36 28z" fill="#2b2530"/><path d="M14 36 17 14l10 13z" fill="#f7b6c8"/><path d="M56 36 53 14 43 27z" fill="#f7b6c8"/>`}</svg>`;
  if(x.mv==="crown") return `<em class="fsx-crown">👑</em>`;
  return `<em class="fsx-emo">${fsMvOf(x.mv)[1]}</em>`; }
/* 剛收到的動作請求（藝人端浮出來 15 秒） */
function fsRqHtml(ev,fk,mid,fanName){ const x=[...fsPairMsgs(ev,fk,mid)].reverse().find(y=>y.kind==="rq"); if(!x||Date.now()-x.ts>15e3) return ""; const done=fsPairMsgs(ev,fk,mid).some(y=>y.kind==="mv"&&y.ts>x.ts&&y.mv===x.mv); if(done) return "";
  const m=fsMvOf(x.mv); return `<button class="fsx-rq" data-a="fsMvPick" data-v="${ev.id}" data-m="${x.mv}">${m[1]} ${esc(fanName)} 想看：${esc(m[2])}<em>做給他看</em></button>`; }
function fsSay(id,fk,from,text,mid,extra){ const ev=fsGet(id); if(!ev) return; const ts=Date.now(), msg={from,text,ts,...(mid?{mid}:{}),...(extra||{})}; (ev.chats[fk]=ev.chats[fk]||[]).push(msg); fsSave(ev);
  if(fk===FS_ME){ const l=S.get(K.signedAlbums,[]); l.filter(x=>x.ev===id).forEach(r=>{ r.chat=ev.chats[fk]; }); S.set(K.signedAlbums,l); }
  if(!msg.kind&&text&&!isZhText(text)&&!ev.demo) (async()=>{ try{ let out=await translateMany([hasHangul(text)?koPre(text):text],"zh"); const zh=out&&aiClean(out[0]); if(!zh) return; const e2=fsGet(id), m2=e2&&(e2.chats[fk]||[]).find(y=>y.ts===ts&&y.text===text); if(m2){ m2.zh=zh; fsSave(e2); if(fk===FS_ME){ const l=S.get(K.signedAlbums,[]); l.filter(x=>x.ev===id).forEach(r=>{ r.chat=e2.chats[fk]; }); S.set(K.signedAlbums,l); } } }catch(e){} })(); }
/* ---------- 共用：通話畫面 ---------- */
function fsCallView(ev,{desk,i,s,mid}){ if(ev.loc) return fslView(ev,{desk,i,s,mid});   /* 12/7 現場簽售 */
  const fanName=s.name||"", me=desk?mid:null, swap=ui.fsSwap===ev.id, M=ev.members||[], key=fsSignKey(ev,s), sign=ev.signed[key];
  const artBig=desk?swap:!swap, fanS=desk?s:{fk:FS_ME}, big=artBig?fsArtImg(mid,"big"):fsFanImg(fanS,desk?"big blur":"big"), small=artBig?fsFanImg(fanS,"pip"):fsArtImg(mid,"pip");
  const title=desk?`${s.special?"⭐ ":""}${esc(fanName)}`:esc(artName(mid,"feed"));
  let pills="";
  if(desk){ const nx=[]; for(let j=i;j<(ev.slots||[]).length&&nx.length<4;j++){ const x=ev.slots[j]; if(!x||x.absent) continue; if(ev.type==="solo"&&x.mid!==me) continue; nx.push(x); } pills=nx.map((x,k)=>`<span class="${k?"":"cur"}">${x.special?"⭐":""}${esc(x.name)}</span>`).join("<i>›</i>"); }
  else if(ev.type!=="solo"){ const k=M.indexOf(mid); pills=M.map((x,j)=>`<span class="${j<k?"done":j===k?"cur":""}">${j<k?"✔ ":""}${esc(artName(x,"feed"))}</span>`).join("<i>›</i>"); }
  const n=sign&&sign.sigs?Object.keys(sign.sigs).length:0, need=ev.type==="solo"?1:M.length, mine=desk&&sign&&sign.sigs&&sign.sigs[me];
  const L=fsSubMsgs(ev,s.fk,mid), last=L[L.length-1];
  return `<div class="fs-room ${desk?"desk":""} fsx dk-keep-fsx" data-fs="${ev.id}" data-fk="${esc(s.fk)}" data-mid="${mid}" data-sub="${last?last.ts+":"+(last.zh?1:0):""}">
    ${big}<i class="fsx-sh"></i>
    <header class="fsx-top">${desk?"":`<button class="fsx-back" data-a="fsLeave" aria-label="返回">${I.back}</button>`}<div class="fsx-hd"><small>VIDEO FANSIGN · ${String(i+1).padStart(2,"0")} / ${String((ev.slots||[]).length).padStart(2,"0")}</small><b>${title}</b><span class="fsx-st"><i></i>通話中${desk&&s.special?"・特別粉絲":""}</span></div>
      <div class="fsx-tr"><div class="fsx-ring" id="fsTimer">${fsCallRing(ev)}</div><div class="fsx-pipw" data-a="fsSwap" data-v="${ev.id}">${small}<span class="fsx-swi">⇄</span></div></div></header>
    ${pills?`<div class="fsx-pills">${pills}</div>`:""}
    ${desk&&ev.toSign?`<div class="fsx-to">✍️ To. ${esc(fsToOf(s))}${(s.greet||[]).length?"・"+s.greet.map(g=>esc(g)).join("、"):""}</div>`:""}
    <div class="fsx-cut" id="fsCutC">${desk?fsCutHtml(ev,s.fk,mid,fanName):""}</div><div class="fsx-rqw" id="fsRqC">${desk?fsRqHtml(ev,s.fk,mid,fanName):""}</div>
    <div class="fsx-sub" id="fsSub">${last?`<div class="fsx-ln">${fsSubHtml(ev,last,fanName)}</div>`:`<div class="fsx-ln hint"><span class="t">${desk?"打聲招呼吧 👋":"說聲你好吧 👋"}</span></div>`}</div>
    <form class="fsx-in" id="fsForm"><label class="fsx-inb"><textarea rows="1" id="fsIn" autocomplete="off" placeholder="輸入文字" aria-label="輸入訊息"></textarea></label><button type="submit" id="fsSend" class="fsx-send" aria-label="送出">${TI.send}</button></form>
    <nav class="fsx-ctl">
      <button class="fsx-albt" ${desk?`data-a="fsPad" data-v="${ev.id}"`:""} aria-label="簽名專輯"><span class="fsx-albw" id="fsAlbT">${fsAlbum(ev,sign,{sm:true,fan:!desk,to:fsToOf(s)})}</span><small id="fsAlbN">${n}/${need} 簽名</small></button>
      <button class="fsx-c" data-a="${desk?"fsMv":"fsRq"}" data-v="${ev.id}"><i>🐰</i><small>${desk?"動作":"請求動作"}</small></button>
      ${desk?`<button class="fsx-c main" data-a="fsPad" data-v="${ev.id}"><i>✍️</i><small>${mine?"重簽":"簽名"}</small></button>`:""}
      <button class="fsx-c red" data-a="fsLeave"><i>✕</i><small>離開</small></button></nav></div>`;
}
/* ---------- 共用：等待畫面（藝人、粉絲同一個樣子） ---------- */
function fsWaitView(ev,{desk,title,big,sub,card,photo,dots}){
  return `<div class="fs-room ${desk?"desk":""} fsx fsx-w dk-keep-fsx" data-fs="${ev.id}">${photo}<i class="fsx-sh"></i>
    <header class="fsx-top">${desk?`<button class="fsx-back" data-a="fsLeave" aria-label="離開">${I.back}</button>`:`<button class="fsx-back" data-a="fsLeave" aria-label="返回">${I.back}</button>`}<div class="fsx-hd"><small>${ev.loc?"FAN SIGN":"VIDEO FANSIGN"} · ${esc(fsTypeName(ev))}</small><b>${title}</b><span class="fsx-st w"><i></i>${sub}</span></div></header>
    <div class="fsx-wc">${big?`<div class="fsx-big">${big}</div>`:""}${card}${dots||""}</div></div>`; }
function viewFsDesk(id){
  const ev=fsGet(id); if(!ev||ev.status!=="live") return null; const me=(session()||{}).member, i=fsPairIdx(ev,me);
  if(i>=0) return fsCallView(ev,{desk:true,i,s:ev.slots[i],mid:me});
  const photo=fsImg(fsArtPh(me),"","big blur2",""), N=(ev.slots||[]).length;
  if(fsPipe(ev)){ const k=ev.members.indexOf(me), st=ev.step||0, M=ev.members;
    if(st<k) return fsWaitView(ev,{desk:true,title:"等待第一位粉絲",sub:"等待中",photo,card:`<div class="fsx-gl"><small>全體簽售・接力</small><p>${M.map((x,j)=>`${j===k?"<b>":""}${esc(artName(x,"feed"))}${j===k?"</b>":""}`).join(" › ")}</p><small>前面的成員聊完，第一位粉絲就會接到你這裡</small></div>`});
    if(st-k>=N) return fsWaitView(ev,{desk:true,title:"你的粉絲都聊完了",sub:"辛苦了 💜",photo,card:`<div class="fsx-gl"><p>其他成員還在跟最後幾位粉絲聊</p></div>`});
    return fsWaitView(ev,{desk:true,title:"這位粉絲缺席了",sub:"等下一位",photo,card:`<div class="fsx-gl"><p>下一位粉絲接上來時會自動接通</p></div>`}); }
  const nx=ev.slots.findIndex((x,j)=>j>=ev.cur&&(ev.type!=="solo"||x.mid===me)), tm=fsTalking(ev);
  return fsWaitView(ev,{desk:true,title:nx<0?"你的名單都聊完了":"等待中",sub:nx<0?"辛苦了 💜":`現在是 ${esc(MEMBERS[tm]?artName(tm,"feed"):"")} 在通話`,photo,big:nx<0?"":`${nx-ev.cur}<em>位</em>`,card:`<div class="fsx-gl"><p>${nx<0?"這場你的粉絲都聊完了":"之後輪到你的粉絲，輪到時會自動接通"}</p></div>`});
}
function viewFsFanRoom(id){
  const ev=fsGet(id); if(!ev) return coreHead("簽售")+`<main class="page">${emptyBox("✍️","這場簽售已經不在了","")}</main>`;
  const mine=fsMySlots(ev); if(!mine.length) return viewFsFanRoom0(id);
  if(ev.status==="done"||(ev.status==="live"&&fsMyNext(ev)<0)){ const g0=groupOf(ev.group), sg=mine.map(x=>ev.signed[fsSignKey(ev,x.s)]).filter(Boolean);
    return fsWaitView(ev,{desk:false,title:esc(fsName(ev)),sub:"通話結束",photo:fsImg(g0?gPhoto(g0.id):"","","big blur2",""),big:"",
      card:`<div class="fsx-done">${sg.map(x=>fsAlbum(ev,x,{fan:true,big:true})).join("")||`<span class="fsx-done-e">✍️</span>`}</div>${ev.loc?fslMine(ev):""}<b class="fsx-dt">${sg.length?"拿到簽名專輯了 💜":"簽售結束了"}</b><small class="fsx-ds">${sg.length?"已收進 ME 的「簽名專輯」・參加積分 +100":"謝謝你的參加"}</small>
        <div class="fsx-db"><button class="fsx-gb" data-a="openSigned">看簽名專輯</button>${sg.length?`<button class="fsx-wb" data-a="fsShare" data-v="${ev.id}">分享到 SNS</button>`:""}</div>`}); }
  const c=fsMyCall(ev); if(c) return fsCallView(ev,{desk:false,i:c.i,s:c.s,mid:c.mid});
  const g=groupOf(ev.group), nx=fsMyNext(ev), photo=fsImg(g?gPhoto(g.id):"","","big blur2",""), live=ev.status==="live", n=live?fsAhead(ev):nx+1, me0=mine[0].s;
  const per=fsSec(ev)*(ev.type==="solo"?1:1), mins=Math.max(1,Math.round(n*per/60));
  const cur=live?(fsPipe(ev)?(ev.step||0):ev.cur):-1, from=Math.max(0,Math.min(cur<0?0:cur,nx-4)), q=(ev.slots||[]).slice(from,from+6);
  if(ev.loc&&live) return fslWait(ev,{i:mine[0].i,n,mins});   /* 12/7 現場簽售：一進來就坐在會場位子上等 */
  const dots=`<div class="fsx-q">${q.map((x,k)=>{ const j=from+k; return `${k?"<s></s>":""}<i class="${j<cur?"done":j===cur?"cur":""} ${x.fk===FS_ME?"me":""}">${x.fk===FS_ME?"你":j+1}</i>`; }).join("")}</div>`;
  return fsWaitView(ev,{desk:false,title:esc(fsName(ev)),sub:live?"等待中":"簽售還沒開始",photo,big:live?`${n}<em>位</em>`:`<span>${fsWhen(ev.startTs)}</span>`,dots,
    card:`<div class="fsx-gl"><small>${live?"前面還有":"你是第 "+(nx+1)+" 位"}</small><p>${live?`大約 ${mins} 分鐘後輪到你・輪到時會自動接通`:"開始後輪到你時會自動接通"}</p>${ev.toSign?`<small>✍️ To 簽：${esc(fsToOf(me0))}${ev.status!=="live"?` <button class="fsx-ed" data-a="fsNote" data-v="${ev.id}">改</button>`:""}</small>`:""}<small>${ev.demo?"示範：前面每位只算 3 秒":"輪到你時 20 秒內沒進來，會換候補的人"}</small>${ev.demo?`<button class="fsx-ed" data-a="fsDemoSkip" data-v="${ev.id}">跳過，直接輪到我 ⏭</button>`:""}</div>`});
}
/* 動作選單（藝人做動作／粉絲請求） */
function fsMvSheet(id,req){ const me=(session()||{}).member;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet fsx-mvs dk-keep-pop" role="dialog" aria-label="動作"><div class="cs-h"><h3>${req?"想看什麼動作？":"做個動作"}</h3><div class="spacer"></div><button class="icon-btn sm" data-a="closeSheet" aria-label="關閉">${XI}</button></div>
    ${req?"":`<p class="fsx-mvt">📷 是你上傳過的動作照；其他用濾鏡</p>`}<div class="fsx-mvg">${FS_MV.map(([k,e,n])=>`<button data-a="fsMvPick" data-v="${id}" data-m="${k}" data-r="${req?1:0}"><i>${e}</i><small>${n}${!req&&PCI["fsm|"+me+"|"+k]?" 📷":""}</small></button>`).join("")}</div></div></div>`,"fsmv"); }
function fsMvSend(id,mv,req){ const ev=fsGet(id); if(!ev||ev.status!=="live") return; const m=fsMvOf(mv); layer.innerHTML="";
  if(req){ const c=fsMyCall(ev); if(!c) return; fsSay(id,FS_ME,"fan",`${m[1]} 想看：${m[2]}`,c.mid,{kind:"rq",mv}); toast(`已經跟 ${artName(c.mid,"feed")} 說了`); return; }
  const me=(session()||{}).member, i=fsPairIdx(ev,me); if(i<0) return; fsSay(id,ev.slots[i].fk,"artist",`${m[1]} ${m[2]}`,me,{kind:"mv",mv}); }
/* 切小屏：粉絲看不出來；有機率被發現 → 新聞 */
function fsSwap(id){ const ev=fsGet(id); if(!ev) return; const on=ui.fsSwap!==id; ui.fsSwap=on?id:null; render();
  if(!on||ev.demo||ev.id==="fsshow") return; const desk=(session()||{}).role==="artist";
  if(desk){ const me=(session()||{}).member, i=fsPairIdx(ev,me); if(i<0) return; const cut=ev.cut||(ev.cut={}); if(cut[me]) return;
    if(Math.random()<.2){ cut[me]=Date.now(); fsSave(ev); try{ fsCutNews(ev,me); }catch(e){} } return; }
  /* 粉絲也能切小屏（花錢的是粉絲）；有機率被這位成員發現 */
  const c=fsMyCall(ev); if(!c) return; const k=FS_ME+"|"+c.mid, fc=ev.fcut||(ev.fcut={}); if(fc[k]) return; if(Math.random()<.2){ fc[k]=Date.now(); fsSave(ev); } }
/* 藝人端：發現粉絲把自己切成小窗（10 秒） */
function fsCutHtml(ev,fk,mid,fanName){ const t=((ev.fcut||{})[fk+"|"+mid])||0; if(!t||Date.now()-t>10e3) return ""; return `<span class="fsx-cutc">👀 ${esc(fanName)} 好像把你切成小窗了…</span>`; }

function fsCutNews(ev,mid){ const nm=artName(mid,"feed"), gn=fsName(ev), d=new Date();
  const title=`${gn} ${nm} 視訊簽售疑似「切小屏」　粉絲錄影曝光引熱議`;
  const body=[`${gn} 成員 ${nm} 日前在「${ev.title}」視訊簽售中，被一名參加的粉絲指出疑似有「切小屏」的情形。所謂切小屏，是指偶像在視訊簽售時把粉絲的畫面縮到角落的小視窗，讓自己的畫面佔滿螢幕；在粉絲圈中，這被普遍視為不夠專心、不尊重粉絲的行為。`,
    `事件起因於一段在社群上流傳的螢幕錄影。影片中，通話進行到一半時，畫面的大小似乎出現了變化，發文的粉絲表示：「我準備了很久、買了好多張專輯才抽中，結果聊到一半就覺得對方好像在看自己。」貼文在短時間內累積大量轉發，相關話題也一度登上社群熱搜。`,
    `對此，網友的看法相當分歧。有人認為「花了那麼多錢只換到一分多鐘，至少要好好看著粉絲」，也有人替 ${nm} 緩頰，指出把自己切成大畫面可能只是想確認自己的樣子，「靠臉吃飯的偶像在意自己的形象很正常」；另外也有粉絲提醒，影片可能被剪輯過，不應該只憑片段下定論。`,
    `事實上，「切小屏」爭議近年在 K-POP 圈並不少見，每當有偶像被指出有類似行為，總會引發一波討論。不少粉絲因此呼籲經紀公司在簽售前對藝人做好說明，甚至有人建議把「不切小屏」列為視訊簽售的基本禮儀。`,
    `截至 ${d.getMonth()+1} 月 ${d.getDate()} 日為止，${gn} 所屬經紀公司尚未對此事做出正式回應。這次的視訊簽售仍在進行中，粉絲們也在關注後續的通話中，是否會出現不一樣的狀況。`].join("\n\n");
  const n={id:"nw"+Date.now()+"cut",title,body,img:fsArtPh(mid)||"",gids:[ev.group],ts:Date.now()}; S.set(K.news,[n,...getNewsM()].slice(0,200));
  try{ feedPush({kind:"news",group:ev.group,text:title.slice(0,80),newsId:n.id,direct:true},"all"); }catch(e){} }
/* 藝人：簽售照、動作照 */
function fsPhotoSheet(){ const me=(session()||{}).member; if(!me) return;
  setLayer(`<div class="tiei ash fsph"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>簽售照片</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="ash-tip">簽售照：通話時你的畫面。沒放的話用 TIE 大頭貼，再沒有就用公式照</p><div class="ash-up fsph-one">${upCell("fsp|"+me,"簽售照","3/4")}</div>
    <p class="ash-tip">動作照：粉絲請求動作時換成這張；沒放的動作會用濾鏡</p><div class="ash-up fsph-g">${FS_MV.map(([k,e,n])=>upCell("fsm|"+me+"|"+k,e+" "+n,"3/4")).join("")}</div></div></div>`); }
/* 簽售的專輯＝SHOP 這期的專輯（最新一張） */
const fsShopAlb=gid=>{ try{ const L=getAlbums().filter(a=>a.gid===gid&&(a.vers||[]).length&&(String(a.id).startsWith("demo_")||(a.vers[0].inc||[]).some(it=>(it.pool||[]).length)));   /* 12/7 沒放小卡的專輯不算（單曲出道沒有專輯） */ return L.sort((a,b)=>(b.rel||b.ts||0)-(a.rel||a.ts||0))[0]||null; }catch(e){ return null; } };
/* 在 SHOP 買這團的專輯：每張＝這團報名中的簽售抽籤機會 +1（個人簽售：加在你報名的成員；從簽售頁買的就加在那位） */
function fsAlbEntry(gid,qty,mid){ let got=0; fsAll().filter(e=>e.group===gid&&e.status==="open"&&e.id!=="fsshow"&&!e.demo).forEach(ev=>{
    if(ev.type==="solo"){ const ms=mid&&ev.members.includes(mid)?[mid]:ev.members.length===1?ev.members:[]; ms.forEach(m=>{ const ent=ev.entries[m]||(ev.entries[m]={}); ent[FS_ME]=(ent[FS_ME]||0)+qty; got+=qty; }); }
    else { ev.entries[FS_ME]=(ev.entries[FS_ME]||0)+qty; got+=qty; } fsSave(ev); });
  if(got) setTimeout(()=>toast(`🎟️ 簽售抽籤機會 +${got}`),400); }
/* 即時更新：字幕（往上翻）、專輯、動作、請求 */
setInterval(()=>{ const room=document.querySelector(".fsx[data-fk]"); if(!room) return; const ev=fsGet(room.dataset.fs); if(!ev) return;
  const fk=room.dataset.fk, mid=room.dataset.mid, desk=room.classList.contains("desk"), s=(ev.slots||[]).find(x=>x.fk===fk&&(ev.type!=="solo"||x.mid===mid))||{}, nm=s.name||"";
  const L=fsSubMsgs(ev,fk,mid), last=L[L.length-1], sig=last?last.ts+":"+(last.zh?1:0):"", sub=document.getElementById("fsSub");
  if(sub&&sig!==room.dataset.sub){ const same=last&&room.dataset.sub.split(":")[0]===String(last.ts); room.dataset.sub=sig;
    if(same){ const ln=sub.querySelector(".fsx-ln:not(.out)"); if(ln) ln.innerHTML=fsSubHtml(ev,last,nm); }
    else { const olds=[...sub.querySelectorAll(".fsx-ln")]; olds.forEach(x=>{ x.classList.add("out"); setTimeout(()=>x.remove(),420); });
      const go=()=>{ const d=document.createElement("div"); d.className="fsx-ln in"; d.innerHTML=fsSubHtml(ev,last,nm); sub.appendChild(d); requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove("in"))); }; olds.length?setTimeout(go,360):go(); } }
  const fx=document.getElementById("fsFx"); if(fx){ const h=fsFxHtml(ev,fk,mid); if(fx.dataset.h!==h){ fx.dataset.h=h; fx.innerHTML=h; } }
  const cu=document.getElementById("fsCutC"); if(cu&&desk){ const h=fsCutHtml(ev,fk,mid,nm); if(cu.dataset.h!==h){ cu.dataset.h=h; cu.innerHTML=h; } }
  const rq=document.getElementById("fsRqC"); if(rq&&desk){ const h=fsRqHtml(ev,fk,mid,nm); if(rq.dataset.h!==h){ rq.dataset.h=h; rq.innerHTML=h; } }
  const sg=ev.signed[fsSignKey(ev,s)], ns=sg&&sg.sigs?Object.keys(sg.sigs).length:0, at=document.getElementById("fsAlbT");
  if(at&&at.dataset.n!==String(ns)){ const grow=at.dataset.n!=null&&ns>+at.dataset.n; at.dataset.n=ns; at.innerHTML=fsAlbum(ev,sg,{sm:true,fan:!desk,to:fsToOf(s)}); const an=document.getElementById("fsAlbN"); if(an) an.textContent=`${ns}/${ev.type==="solo"?1:(ev.members||[]).length} 簽名`;
    if(grow&&!desk){ const b=at.getBoundingClientRect(); try{ confetti(b.left+28,b.top+20); }catch(e){} } }
},350);

/* 送出鈕跟 TIE 一樣：沒字是淡的、有字變亮 */
document.addEventListener("input",e=>{ if(e.target&&e.target.id==="fsIn"){ const b=document.getElementById("fsSend"); if(b) b.classList.toggle("on",!!e.target.value.trim()); } });
document.addEventListener("submit",()=>{ setTimeout(()=>{ const b=document.getElementById("fsSend"), i=document.getElementById("fsIn"); if(b&&i) b.classList.toggle("on",!!i.value.trim()); },0); },true);
/* 個人簽售報名中：買專輯時先選這張要算給哪位成員（一張只算一位） */
function fsSoloMs(gid){ const set=[]; fsAll().filter(e=>e.group===gid&&e.type==="solo"&&e.status==="open"&&e.id!=="fsshow"&&!e.demo).forEach(e=>e.members.forEach(m=>{ if(!set.includes(m)) set.push(m); })); return set; }
function fsPickMidSheet(pid,ms){ const qty=ui.pQty||1;
  setLayer(`<div class="scrim" data-a="closeSheet"><div class="sheet" role="dialog" aria-label="選成員"><div class="cs-h"><h3>要應募誰的簽售？</h3><div class="spacer"></div><button class="icon-btn sm" data-a="closeSheet" aria-label="關閉">${XI}</button></div>
    <p class="fsx-pk-t">現在有個人簽售在報名。這次買的 ${qty} 張專輯，${qty>1?"每張":""}都算給你選的成員，抽籤機會 +${qty}</p>
    <div class="fsx-pk">${ms.map(m=>`<button data-a="fsPickMid" data-v="${m}" data-p="${esc(pid)}">${fsMav(m)}<b>${esc(artName(m,"feed"))}</b></button>`).join("")}</div>
    <button class="btn btn-soft btn-block" data-a="fsPickMid" data-v="" data-p="${esc(pid)}">這次不應募，直接買</button></div></div>`,"fspick"); }

/* 分享到 SNS：直接分享拿到的那張簽名專輯 */
async function fsShareAlbum(evId){ try{
  const rec=S.get(K.signedAlbums,[]).filter(x=>x.ev===evId).slice(-1)[0]; const ev0=fsGet(evId);
  if(!rec){ return false; } const ev={group:rec.group,title:rec.title,type:rec.type,members:rec.members||[],toSign:rec.toSign}, c=fsColor(ev), g=groupOf(rec.group);
  const W=1080,H=1350,cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d");
  let bg=x.createLinearGradient(0,0,W,H); bg.addColorStop(0,"#1a1422"); bg.addColorStop(1,"#0e0b13"); x.fillStyle=bg; x.fillRect(0,0,W,H);
  const glow=x.createRadialGradient(W/2,560,60,W/2,560,620); glow.addColorStop(0,c[0]+"88"); glow.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=glow; x.fillRect(0,0,W,H);
  const A=760,ax=(W-A)/2,ay=170, rr=(X,Y,w,h,r)=>{ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); };
  x.save(); x.shadowColor="rgba(0,0,0,.55)"; x.shadowBlur=60; x.shadowOffsetY=30; rr(ax,ay,A,A,40); const ag=x.createLinearGradient(ax,ay,ax+A,ay+A); ag.addColorStop(0,c[0]); ag.addColorStop(1,c[1]); x.fillStyle=ag; x.fill(); x.restore();
  x.fillStyle="rgba(255,255,255,.95)"; x.font="800 40px system-ui,-apple-system,sans-serif"; x.textBaseline="top"; x.fillText(String(g?g.name:"").toUpperCase(),ax+44,ay+40);
  x.font="500 26px system-ui,-apple-system,sans-serif"; x.fillStyle="rgba(255,255,255,.8)"; x.fillText(rec.title||"",ax+44,ay+92);
  const order=(ev.members.length?ev.members:Object.keys(rec.sigs||{})), mids=Object.keys(rec.sigs||{}), cells=fsSigCells(Math.max(1,ev.type==="solo"?1:order.length||mids.length));
  for(const mid of mids){ const i=ev.type==="solo"?0:Math.max(0,order.indexOf(mid)), p=cells[Math.min(i,cells.length-1)], im=new Image(); im.src=rec.sigs[mid]; await new Promise(r=>{ im.onload=r; im.onerror=r; setTimeout(r,1500); });
    const w=p.w*A, cx=ax+p.x*A, cy=ay+p.y*A, rot=((strHash(mid)%13)-6)*Math.PI/180; x.save(); x.translate(cx,cy); x.rotate(rot);
    if(ev.toSign&&rec.to){ x.font="italic 600 "+Math.round(w*.11)+"px Georgia,serif"; x.fillStyle="rgba(20,14,30,.85)"; x.textAlign="center"; x.fillText("To. "+rec.to,0,-w*.5); }
    try{ x.drawImage(im,-w/2,-w/2+w*.08,w,w*(im.height/im.width||1)*.84); }catch(e){}
    const msg=(rec.msgs||{})[mid]; if(ev.toSign&&msg){ x.font="600 "+Math.round(w*.09)+"px system-ui,sans-serif"; x.fillStyle="rgba(20,14,30,.85)"; x.textAlign="center"; x.fillText(String(msg).split(NICK_TK).join(rec.to||""),0,w*.42); }
    x.restore(); }
  x.textAlign="center"; x.fillStyle="#fff"; x.font="800 54px system-ui,-apple-system,sans-serif"; x.fillText("拿到簽名專輯了 💜",W/2,ay+A+80);
  x.font="500 30px system-ui,-apple-system,sans-serif"; x.fillStyle="rgba(255,255,255,.7)"; x.fillText(`${g?g.name:""}〈${rec.title||""}〉${ev0?fsTypeName(ev0):""}`,W/2,ay+A+160);
  x.font="700 24px system-ui,sans-serif"; x.fillStyle="rgba(255,255,255,.4)"; x.fillText("HAECHU",W/2,H-70);
  const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.92)), id="sn"+Date.now()+"f"; await MDB.put(id,blob);
  ui.snDraft={media:[{mid:id,w:W,h:H}],cap:`${g?g.name:""}〈${rec.title||""}〉${ev0?fsTypeName(ev0):""}\n拿到簽名專輯了 💜${rec.to?`\nTo. ${rec.to}`:""}`,mode:"post"}; try{ layer.innerHTML=""; }catch(e){} navTo("#/fan/sns?p=new"); return true;
}catch(e){ return false; } }
