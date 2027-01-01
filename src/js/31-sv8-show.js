/* ===== 11/24 選秀「本週節目」：像年末大賞的典禮一樣，全螢幕一段一段點下去（觀眾、練習生都有主持人帶）
   開場（主持人）→ 這週的任務 →（第一輪）1 分鐘 PR → 每一位的舞台一位一位看 → 結尾（觀眾：去 PICK／練習生：你要做的事）
   每天第一次進選秀自動播一次，之後在本週頁按「看本週節目」重看 ===== */
/* 上一個任務（這一輪的前一個；這一輪第一個就找上一輪最後一個） */
function svPrevMs(s){ const L=svMsList(s.ph), m=svMsNow(s), i=m?L.findIndex(x=>x.k===m.k):-1; if(i>0) return {ph:s.ph,m:L[i-1]}; const P={r2:"r1",final:"r2"}[s.ph]; if(!P) return null; const L2=svMsList(P); return L2.length?{ph:P,m:L2[L2.length-1]}:null; }
function svShSteps(s){ const m=svMsNow(s), tr=null, st=[{t:"open"}]; if(m) st.push({t:"ms"});
  try{ const c=s.ph==="r1"&&m&&(m.k==="th"||m.k==="lv")?svC1(s):null; if(c&&c.win) st.push({t:"pr"}); }catch(e){}   /* 12/2 修：1 號位的 1 分鐘 PR 只在第一集 */
  /* 11/24 等級評價那集：先一位一位看表演（虛擬練習生放照片）→ 導師講評、給等級。一樣套剪輯：整段播／惡剪／合集咻一下／沒鏡頭。可以跳過 */
  /* 11/24 決賽：先回顧一路走來，再一位一位介紹出道組候補，最後才是決賽舞台 */
  if(s.ph==="final"){ const fin=[...svAlive("final")]; if(fin.length){ st.push({t:"rc",k:"meet"}); if(s.grCen||s.demo) st.push({t:"rc",k:"cen"}); st.push({t:"rc",k:"r1"},{t:"rc",k:"r2"});
      fin.sort((a,b)=>svHash(s.id+"cd"+a)-svHash(s.id+"cd"+b)).forEach((id,i)=>st.push({t:"cand",id,i:i+1,n:fin.length}));
      const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); } }
  if(!tr&&s.ph==="r1"&&(!m||m.k==="th"||m.k==="lv")){ const G=s.demo?svGrDemo(s):s.grade||{}, ids=Object.keys(G);   /* 等級評價只在第一集播 */
    if(ids.length){ /* 11/24 照 PD 第一集：先一間公司一間公司入場（公司本身就是看點），之後也照公司順序上台評價 */
      const coOf=id=>svCoName(svById(id)||{}), cos=[...new Set(ids.map(coOf))].sort((a,b)=>(a==="個人練習生")-(b==="個人練習生")||svHash(s.id+a)-svHash(s.id+b));
      cos.forEach(co=>st.push({t:"co",co,ids:ids.filter(id=>coOf(id)===co)}));
      ids.sort((a,b)=>cos.indexOf(coOf(a))-cos.indexOf(coOf(b))||svHash(s.id+"ev"+a)-svHash(s.id+"ev"+b)); st.push({t:"evo"}); const pi=st.findIndex(z=>z.t==="pr"); if(pi>=0) st.push(st.splice(pi,1)[0]); const t1=svPhT0(s), t0=t1-SV_DUR.recruit*864e5, LV=svStages("r1","lv"), mont=[];
      ids.forEach((id,i)=>{ const t=svById(id)||{}, y=LV.find(z=>z.tid===id), fr=t.real&&!s.demo?(y&&y.ts?(y.ts>t1?.5:(y.ts-t0)/Math.max(1,t1-t0)):1):-1, r=(Math.imul(svHash(id+"ev"+s.id),2654435761)>>>16)%100;
        const ed=t.real&&!s.demo&&!y?"evil":t.real&&!s.demo?(fr>.75?"evil":fr<.4?"focus":r<70?"focus":"evil"):fr>.75?(r<70?"evil":"none"):fr>=0&&fr<.4?(r<75?"focus":"mont"):i<2?"focus":r<38?"focus":r<55?"evil":r<85?"mont":"none";   /* 11/24 真人有交就一定有鏡頭（整段／惡剪／合集），不會完全沒鏡頭 */
        if(!st.some(z=>z.t==="nx"&&z.co===coOf(id))){ if(mont.length) st.push({t:"evm",ids:mont.splice(0)}); st.push({t:"nx",co:coOf(id)}); } if(ed==="mont") mont.push(id); else if(ed!=="none") st.push({t:"ev",id,ed,lt:fr>.75,p:0},{t:"ev",id,ed,lt:fr>.75,p:1}); });
      if(mont.length) st.push({t:"evm",ids:mont.splice(0)});   /* 11/24 合集放在那間公司的評價最後，不會插在別人的表演和講評中間 */
      st.push({t:"gr"}); const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); } }   /* 等級評價播完才公布這週的主題曲任務 */
  /* 11/24 節目剪輯：不是每個人都有一樣的鏡頭。有人整段播（focus）、有人被惡剪（evil）、有人只在合集閃過（mont）、有人完全沒鏡頭。照季＋任務固定，大家看到的一樣 */
  /* 11/24 每一集播的是「上一個任務」大家交的舞台（剪輯過），最後才公布這週的新任務；第一集播的是等級評價 */
  const pv=svPrevMs(s), pm=pv&&pv.m;
  if(pm&&pm.k!=="lv"){ const L=svStages(pv.ph,pm.k).slice().sort((a,b)=>svHash(s.id+a.id)-svHash(s.id+b.id)), mont=[];
    const P0=((s.t0s||{})[pv.ph]||svPhT0(s)), t0=P0+pm.d[0]*864e5, t1=P0+pm.d[1]*864e5; const m=pm;
    L.forEach((x,i)=>{ const r=(Math.imul(svHash(x.tid+"ed"+s.id+m.k),2654435761)>>>16)%100, t=svById(x.tid)||{}, fr=t.real&&x.ts?(x.ts-t0)/Math.max(1,t1-t0):-1;
      let ed=fr>.75?(r<70?"evil":"none"):fr>=0&&fr<.4?(r<75?"focus":"mont"):i<2?"focus":r<38?"focus":r<58?"evil":r<82?"mont":"none"; if(t.real&&!s.demo&&(ed==="none"||ed==="mont")) ed=fr>.75?"evil":"focus";   /* 11/24 真人有交一定整段播＋後採訪，不會只在合集閃過 */
      if(s.ph==="final"&&ed==="evil") ed="focus"; if(ed==="mont") mont.push(x.id); else if(ed!=="none") st.push({t:"stg",id:x.id,ed,lt:fr>.75&&ed==="evil",ph:pv.ph}); });   /* 決賽前後不惡剪 */
    if(mont.length){ const fi=st.findIndex(z=>z.t==="stg"), nS=st.filter(z=>z.t==="stg").length; st.splice(fi<0?st.length:fi+Math.ceil(nS/2),0,{t:"mont",ids:mont.slice(0,6),ph:pv.ph}); }   /* 合集放在舞台們的中間，不會插進候補介紹 */
    const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); }
  st.push({t:"end"}); return st; }
/* 這一集的首播：任務開始那天晚上六點。首播一小時內在看＝LIVE，其他時間都是重播 */
const svShLive=s=>{ if(s.demo) return true; const m=svMsNow(s); let air=svPhT0(s)+((m&&m.d[0])||0)*864e5; if(s.airAt&&s.ph==="r1"&&Math.abs(s.airAt-air)<6*36e5) air=s.airAt; return Date.now()>=air&&Date.now()<air+36e5; };
const svShOpenTx=(s,m)=>s.ph==="r1"&&m&&m.k!=="lv"&&svDayN(s)<=7?"國民製作人們，《PRODUCE DAY》開始了！練習生們，一個一個進場了。":`國民製作人們，晚上好！${m?`這週的任務是「${esc(m.t)}」。`:""}`;
const SV_MSTV={th:"等級出來了，接下來是主題曲。照班級練習，C 位是誰呢？",gb:"這週是組別對決。同一首歌，兩組對決，贏的那組每個人都加分。",po:"這週是 Position 評價。Vocal、Rap、Dance，挑自己最強的。",co:"這週是概念評價。新歌、新概念。",de:"最後的舞台。出道組，今天決定。"};
/* 11/24 入場和上台前的竊竊私語：看公司有不有名，練習生、導師的反應不一樣 */
const svCoTier=co=>/^(HYBE|SM|JYP|YG)/i.test(co)?"big":co==="個人練習生"?"solo":/BLUE HOUR/i.test(co)?"mid":"small";
const SV_WH={big:["（全場一陣騷動）「是 {co} 欸……」","「大公司來了……」","「她們一定很強吧。」","（後排有人站起來看）","「完了，是 {co}。」","「我就知道 {co} 會來。」","（有人偷偷拿手機查名字）","「她們的衣服好整齊……」","「感覺練很久了。」","「好緊張，跟她們比……」"],
  mid:["「{co}……有聽過。」","「是那個團的公司吧？」","（有人點點頭）","「{co} 的練習生不好惹喔。」","「聽說她們很會跳。」","「中間那個好漂亮……」","「{co} 這次派了幾個？」"],
  small:["「{co}？那是哪裡？」","（全場安靜了一下）","「第一次聽到……」","「好像是新公司。」","「沒關係，小公司也有很強的。」","（有人小聲問旁邊的人）","「她們看起來好緊張。」","「名字好可愛。」","「我搜不到欸……」","（前排有人回頭看）"],
  solo:["「個人練習生……好勇敢。」","「一個人來的欸。」","（大家互看了一眼）","「沒有公司也能來喔？」","「她坐哪裡啊？」","「一個人一定很辛苦。」"]};
const SV_WHM={big:["導師：「期待一下。」","導師們互看了一眼"],mid:["導師：「好，開始吧。」"],small:["導師在名單上找了一下名字","導師：「沒聽過的公司，更要好好看。」"],solo:["導師：「一個人準備很辛苦吧。」"]};
/* 11/24 一位用「她」，兩位以上用「她們」；男團換成「他」 */
const svHe=(s,t,n)=>{ t=String(t||""); if(n===1) t=t.replace(/她們/g,"她"); if(s&&s.g==="b") t=t.replace(/她/g,"他"); return t; };
function svWh(s,co,n,k){ const cnt=svAll().filter(t=>svCoName(t)===co).length, tr=svCoTier(co), L=SV_WH[tr].filter(x=>cnt>1||!/中間那個|派了幾個/.test(x)), M=SV_WHM[tr], h=svHash(s.id+co+(k||"")), out=[];
  const same=[...new Set(svAll().map(t=>svCoName(t)))].filter(c=>svCoTier(c)===tr).sort(), j=Math.max(0,same.indexOf(co)), base=(j*n*2+(k?n:0)+svHash(s.id+tr))%L.length;   /* 同一種公司輪著用，不會每間都講一樣的話 */
  for(let i=0;i<n;i++) out.push(L[(base+i)%L.length].replace("{co}",co)); if(k) out.push(M[h%M.length]);
  return `<div class="svsh-wh">${out.map(t=>`<p>${esc(svHe(s,t,cnt))}</p>`).join("")}</div>`; }
const svCoName=t=>t.co||svCoOf(t.email)||"個人練習生";
const svShMed=(y,t)=>y&&y.url?(y.kind==="v"?`<video style="${svFp(y)}" src="${esc(y.url)}" playsinline webkit-playsinline controls autoplay preload="metadata"></video>`:`<img class="svsh-img" style="${svFp(y)}" src="${esc(y.url)}" alt="">`):`<div class="svsh-nov">${svPh(t||{})}</div>`;
const SV_INT={"focus": ["老實說，我想拿 A。", "叫到我名字的時候，嚇了一跳。", "我們公司很小，所以更想被看到。", "手一直在抖……有看出來嗎？", "高音那邊有點破掉，好可惜。", "練了兩個月，就為了今天。", "媽媽應該在看吧？", "我覺得……應該有 B 吧？", "上台前一直在想動作，腦袋都白了。", "導師一直沒表情，好可怕。", "副歌那邊，我覺得還不錯。", "我很想在這裡被記住。", "鏡頭好多，我不知道要看哪裡。", "最後那個 ending，我練了好久。", "其實腳有點受傷，但我不想說。", "我想站上主題曲的 C 位。", "評語聽起來很痛，但都是對的。", "下台的時候，我才發現自己在發抖。", "我一直覺得我唱得比跳得好。", "今天的舞台，我給自己六十分。", "我不想後悔，所以全部都拿出來了。", "前面的人太強了，我有點慌。"], "evil": ["我覺得還好啊，就正常發揮。", "導師說的我不太同意。", "其他人？沒在看。", "嗯……還好吧。", "反正等級又不代表什麼。", "練習？有啊，有練。", "我本來就不太緊張。", "那個音？有破嗎？", "其他組怎樣我不知道。", "我覺得我準備得夠了。", "可能是音響的問題吧。", "嗯，下一個問題。"]};
const SV_EDLV={"focus": ["（上台前，深呼吸三次）", "導師們停下了筆", "副歌一出來，後排的練習生坐直了", "（表演結束，現場拍手）", "導師們互看了一眼", "（她的手在抖）", "高音一出來，有人摀住了嘴", "（候場時，一直在默念歌詞）", "導師點了點頭", "（結束動作，停了三秒才放下手）", "（觀眾席，有人開始跟著打拍子）", "（她看了導師一眼，又低下頭）", "Dance 導師往前坐了一點", "（表演完，她先鞠了一個很深的躬）"], "evil": ["（特寫：翻白眼）", "（別人表演時，滑頭髮）", "（被叫到名字，嘆氣）", "（看著台上，嘴角一歪）", "（導師講評時，面無表情）", "（候場時，一直照鏡子）", "音樂一下，表情就沒了", "（現場安靜）", "（別人鼓掌的時候，她沒有）", "（導師說話時，她在看指甲）", "（走上台，沒有打招呼）", "（特寫：撇嘴）"], "late": ["（候場時，在滑手機）", "（別人在暖身，她坐著）", "（最後一個走上來）", "「我準備得很充分啊。」", "（特寫：打哈欠）", "（上台前，鞋帶還沒綁好）", "（音樂下了，她才站好位置）", "（候場區，她在補妝）"]};
const SV_ED={focus:["導師：「這才叫舞台。」", "（練習室的燈，她最後一個關）", "同組成員：「她真的很拼。」", "（凌晨兩點，還在對鏡子練）", "副歌一出來，導師們互看了一眼", "導師：「好，沒什麼要說的。」", "（休息時間，她還在對動作）", "同組成員：「她幫我抓了一整晚的拍子。」", "（結束後，她一個人蹲在地上哭）", "導師：「這一週，你進步最多。」", "（她把舞步寫在手背上）", "（鏡子前，同一個動作練了二十次）", "同組成員：「有她在，我比較不怕。」", "導師：「這個表情，就對了。」"],
  evil:["導師：「這是你準備了一週的東西？」","（全場安靜）","練習時間，她在角落滑手機……","同組成員：「她都不太來練習……」","音樂一下，表情就垮了","（導師放下了筆）","導師：「你自己覺得呢？」","（同組成員互看了一眼）","同組成員：「……嗯，她有她自己的節奏吧。」","（鏡頭掃過練習室裡空著的位置）","導師翻了翻資料，沒有說話","她說，自己準備得很充分","（後排有人小聲笑了）","導師：「舞台上不會有第二次機會。」","（休息時間，她一個人坐在角落）","（特寫：隊友說話時，她翻了個白眼）","（鏡頭掃過，她一臉不耐煩）","（隊友道歉時，她冷冷地轉過頭）"],
  late:["練習時間，她在角落滑手機……","同組成員：「她都不太來練習……」","（大家已經在暖身了，她才推門進來）","練習到一半，她說要先休息一下","同組成員：「我們先練吧，不等她了。」","導師：「你這一週都在做什麼？」","（其他人還在對動作，她已經收好包包）","她打了一個大大的哈欠"]};
function svSh(){ const s=svSeason(); if(!s||!svVoting()) return; try{ S.set(acK("daisuki_sv_shw"),svShK(s)); }catch(e){} ui.svSh={i:0,st:svShSteps(s)}; svShDraw(); }
function svShDraw(){ const S0=ui.svSh, s=svSeason(); if(!S0||!s) return; const x=S0.st[S0.i], m=svMsNow(s), tr=svTrainee(s), host=t=>`<div class="aws-say"><div><small>${esc(svHostN(s))}</small><p>${t}</p></div></div>`, prog=`<div class="aws-pg"><i style="width:${Math.round(S0.i/Math.max(1,S0.st.length-1)*100)}%"></i></div>`;
  let b="";
  if(x.t==="open") b=`<div class="aws-open"><small>${SV_PH[s.ph]}・第 ${svDayN(s)} 天</small><h1><i>PRODUCE DAY</i>本週節目</h1></div>${host(svShOpenTx(s,m))}`;
  else if(x.t==="ms"){ const end=svPhT0(s)+m.d[1]*864e5; b=`<div class="aws-cat"><small>這週的任務</small><b>${esc(m.t)}</b></div>${host(SV_MSTV[m.k]||`這週練習生們要挑戰「${esc(m.t)}」，一起看看他們的表現吧！`)}`; }
  else if(x.t==="pr"){ const c=svC1(s), w=c.win||{}, y=svStages("r1","lv").find(z=>z.tid===w.id)||{};
    b=`<div class="aws-cat"><small>1 分鐘 PR</small><b>${esc(w.name||"")}</b><span class="svsh-tag">${esc(w.co||svCoOf(w.email)||"個人練習生")}</span></div><div class="aws-v">${svShMed(y,w)}</div><div class="svsh-tmr"><i></i><b id="svPrT">1:00</b></div>${w.msg?`<p class="svsh-int"><small>${esc(w.name||"")}</small>「${esc(w.msg)}」</p>`:""}${host(svHe(s,`1 號位，${esc(w.name||"")}。給她一分鐘。`))}`; }
  else if(x.t==="co"){ const L=x.ids.map(id=>svById(id)).filter(Boolean), solo=x.co==="個人練習生";
    b=`<div class="aws-cat svsh-co"><small>${solo?"INDIVIDUAL TRAINEE":"ENTERTAINMENT"}</small><b>${esc(x.co)}</b></div><div class="svsh-mont fast">${L.map(t=>`<span><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></span>`).join("")}</div>${svWh(s,x.co,2)}`; }
  else if(x.t==="qt"){ const t=svById(x.id)||{}; b=`<div class="aws-cat svsh-evil"><small>⋯⋯</small><b>${esc(t.name||"")}</b></div><div class="aws-v"><div class="svsh-nov">${svPh(t)}</div></div><p class="svsh-cut ev">${esc(svHe(s,["（她的位置，空著）","（舞台上，沒有她）","（名牌被收了起來）"][svHash(x.id)%3]))}</p>${host("沒有交舞台的練習生，就沒有舞台。")}`; }
  else if(x.t==="rc"){ const fin=[...svAlive("final")], all=svAll(), T=id=>all.find(t=>t.id===id)||{}, G0=s.grade0||s.grade||(s.demo?svGrDemo(s):{}), tile=(id,tag)=>{ const t=T(id); return `<span><i class="svsh-ph">${svPh(t)}</i>${tag||""}<b>${esc(t.name||"")}</b></span>`; };
    if(x.k==="meet") b=`<div class="aws-cat"><small>回顧</small><b>第一次見面</b></div><div class="svsh-mont fast">${fin.map(id=>tile(id,G0[id]?`<em class="sv3-gr g${G0[id]}">${G0[id]}</em>`:"")).join("")}</div>${host(svHe(s,"第一次見面那天。"))}`;
    else if(x.k==="cen"){ const c=s.grCen||(s.demo?Object.keys(G0).find(id=>G0[id]==="A"):""); b=`<div class="aws-cat"><small>回顧</small><b>主題曲 C 位</b></div><div class="svsh-mont">${c?tile(c):""}</div>${host(svHe(s,`主題曲的 C 位，是練習生們一起投出來的 ${esc(T(c).name||"")}。${c&&!fin.includes(c)?"（她，已經不在這裡了）":""}`))}`; }
    else if(x.k==="r1"){ const r=svRank("r1"), k1=(s.keep||{}).r1||[]; b=`<div class="aws-cat"><small>回顧</small><b>第一次排名發表</b></div><div class="svsh-mont">${r.slice(0,3).map((id,i)=>tile(id,`<em class="svsh-rk">${i+1}</em>`)).join("")}</div>${host(`第一次排名發表，1 位是 ${esc(T(r[0]).name||"")}。${k1.length?`那天，${k1.length} 位練習生留了下來。`:""}`)}`; }
    else b=`<div class="aws-cat"><small>回顧</small><b>第二次排名發表</b></div><div class="svsh-mont fast">${fin.map(id=>tile(id)).join("")}</div>${host(`剩下 ${fin.length} 位。今天，出道組決定。`)}`; }
  else if(x.t==="cand"){ const t=svById(x.id)||{}, G0=s.grade0||s.grade||(s.demo?svGrDemo(s):{}), g0=G0[x.id], r1=((s.rk||{}).r1||svRank("r1")).indexOf(x.id)+1, sp=(t.sp||{}).r2||(t.real?t.msg:"")||svPk(S0,"itf",SV_INT.focus,x.id+"cd");
    b=`<div class="aws-cat"><small>出道組候補 ${x.i}／${x.n}</small><b>${esc(t.name||"")}</b><span class="svsh-tag">${esc(svCoName(t))}</span></div><div class="aws-v"><div class="svsh-nov">${svPh(t)}</div></div><div class="svsh-path">${g0?`<span>等級評價<b>${g0}</b></span>`:""}${r1?`<span>第一次排名<b>${r1} 位</b></span>`:""}<span>決賽<b>?</b></span></div><p class="svsh-int"><small>後採訪</small>「${esc(sp)}」</p>`; }
  else if(x.t==="nx") b=`<div class="aws-cat svsh-co"><small>NEXT</small><b>${esc(x.co)}</b></div>${svWh(s,x.co,2,"ev")}`;
  else if(x.t==="evo") b=`<div class="aws-cat"><small>EPISODE 1</small><b>等級評價</b></div><p class="svsh-how">${[...svAlive("r1")].length} 位練習生，全部入座。</p>${host("我是國民製作人代表。出道，由國民製作人決定。第一個任務，等級評價。")}`;
  else if(x.t==="ev"){ const t=svById(x.id)||{}, y=svStages("r1","lv").find(z=>z.tid===x.id)||{}, g=svGrade(t)||((s.demo?svGrDemo(s):s.grade||{})[x.id]), cm=svGrCm(s,t), ev=x.ed==="evil";
    if(!x.p){ const EP=ev&&x.lt&&svHash(x.id+"lt")%100<75?SV_EDLV.late:(SV_EDLV[x.ed]||SV_EDLV.focus), ec=svPk(S0,"ec"+(EP===SV_EDLV.late?"l":ev?"e":"f"),EP,s.id+x.id+"c"), it=y.iv?y.iv:t.real&&t.msg&&!ev?t.msg:svPk(S0,"it"+(ev?"e":"f"),SV_INT[ev?"evil":"focus"],x.id+"it");
      b=`<div class="aws-cat ${ev?"svsh-evil":""}"><small>${ev?"⋯⋯":"等級評價"}</small><b>${esc(t.name||"")}</b><span class="svsh-tag">${esc(t.co||svCoOf(t.email)||"個人練習生")}</span></div><div class="aws-v">${svShMed(y,t)}</div><p class="svsh-cut ${ev?"ev":""}">${esc(svHe(s,ec))}</p><p class="svsh-int"><small>後採訪</small>「${esc(it)}」</p><button class="svsh-skip" data-a="svShSkip">跳過，直接看等級結果 ›</button>`; }
    else b=`<div class="aws-cat"><small>${esc(cm.n)}</small><b>${esc(t.name||"")}</b></div><p class="svsh-crit">「${esc(cm.t)}」</p><div class="svsh-stamp g${g}"><i>${g}</i><small>${g} 班</small></div>`; }
  else if(x.t==="evm") b=`<div class="aws-cat"><small>等級評價</small><b>還有這些練習生</b></div><div class="svsh-mont fast">${x.ids.map(id=>{ const t=svById(id)||{}, g=svGrade(t)||((s.demo?svGrDemo(s):s.grade||{})[id]); return `<span><i class="svsh-ph">${svPh(t)}</i><em class="sv3-gr g${g}">${g}</em><b>${esc(t.name||"")}</b></span>`; }).join("")}</div>`;
  else if(x.t==="stg"){ const y=svStages(x.ph||s.ph).find(z=>z.id===x.id)||{}, t=svById(y.tid)||{}, lv=m&&svMyLv()[s.id+m.k], idx=S0.st.filter(z=>z.t==="stg").findIndex(z=>z.id===x.id)+1, tot=S0.st.filter(z=>z.t==="stg").length;
    const EP=x.ed==="evil"&&x.lt&&svHash(y.id+"lt")%100<75?SV_ED.late:(SV_ED[x.ed]||SV_ED.focus), ec=svPk(S0,"sc"+(EP===SV_ED.late?"l":x.ed),EP,s.id+y.id+"c");
    const rvM=y.mk&&(!m||y.mk!==m.k||(x.ph&&x.ph!==s.ph))?(svMsList(x.ph||s.ph).find(z=>z.k===y.mk)||{}).t:"";   /* 12/5 播的是上一個任務的舞台：標清楚是上集回顧 */
    b=`${rvM?`<p class="svsh-rv">上集回顧・${esc(rvM)}</p>`:""}<div class="aws-cat ${x.ed==="evil"?"svsh-evil":""}"><small>${x.ed==="evil"?"⋯⋯":"STAGE "+idx}</small><b>${esc(t.name||"")}</b>${y.team||y.pos?`<span class="svsh-tag">${esc(svTmLab(y))}</span>`:""}</div><div class="aws-v">${svShMed(y,t)}</div><p class="svsh-cut ${x.ed==="evil"?"ev":""}">${esc(svHe(s,ec))}</p>${y.cap&&x.ed!=="evil"?`<p class="svsh-how">${esc(y.cap)}</p>`:""}${(()=>{ const ev=x.ed==="evil", P=SV_INT[ev?"evil":"focus"], it=y.iv||(t.real?"":svPk(S0,"it"+(ev?"e":"f"),P,y.id+"it")); return it?`<p class="svsh-int"><small>後採訪</small>「${esc(it)}」</p>`:""; })()}${tr||!svVoting()||(x.ph&&(x.ph!==s.ph||y.mk!==(m&&m.k)))||!svLvOpen(s,y.mk).ok?"":`<button class="aws-btn ${lv?"off":""}" data-a="svLv" data-v="${y.id}" ${lv?"disabled":""}>${lv===y.id?"♥ 投了這個舞台":lv?"這個任務投過現場票了":"♥ 投現場票"}</button>`}`; }
  else if(x.t==="gr"){ const G=s.demo?svGrDemo(s):s.grade||{}, all=svAll(), A=Object.keys(G).filter(id=>G[id]==="A").map(id=>all.find(t=>t.id===id)).filter(Boolean);
    b=`<div class="aws-cat"><small>等級評價結果</small><b>A 班 ${A.length} 位</b></div><div class="svsh-mont">${A.slice(0,6).map(t=>`<span><i class="svsh-ph">${svPh(t)}</i><em class="sv3-gr gA">A</em><b>${esc(t.name||"")}</b></span>`).join("")}</div>${host(`A 班，${A.length} 位。主題曲的分量最多。其他班，還有重新評價的機會。`)}<button class="aws-btn" data-a="svShGr">看全部等級和評語</button>`; }
  else if(x.t==="mont"){ const L=x.ids.map(id=>svStages(x.ph||s.ph).find(z=>z.id===id)).filter(Boolean);
    b=`<div class="aws-cat"><small>其他練習生的舞台</small><b>還有這些練習生</b></div><div class="svsh-mont">${L.map(y=>{ const t=svById(y.tid)||{}; return `<button data-a="svStage" data-v="${y.id}"><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></button>`; }).join("")}</div>${host("還有這些練習生，也站上了舞台。")}`; }
  else if(x.t==="end"){ const L=svLeft(); b=`<div class="aws-open"><small>${SV_PH[s.ph]}</small><h1><i>SEE YOU</i>NEXT EPISODE</h1></div>${tr?host("練習生們，這週也辛苦了！別忘了在期限前交舞台，排名發表見。")+`<button class="aws-btn" data-a="svShX">回選秀</button>`:host(L?`國民製作人，今天還有 ${L} 票！快去選出你的練習生吧。`:"今天的票都投完了，明天見！")+`<button class="aws-btn" data-a="svShGo">${svFanNext(s)==="st"?"看舞台・投現場票":L?"去 PICK":"看排名"}</button>`}`; }
  clearInterval(ui.svPrI); if(x.t==="pr"){ const T0=Date.now(); ui.svPrI=setInterval(()=>{ const el=document.getElementById("svPrT"), left=Math.max(0,60-Math.floor((Date.now()-T0)/1000)); if(!el||!ui.svSh||ui.svSh.st[ui.svSh.i]!==x){ clearInterval(ui.svPrI); return; } el.textContent=left>=60?"1:00":`0:${String(left).padStart(2,"0")}`; const bar=el.previousElementSibling; if(bar) bar.style.width=(100-left/60*100)+"%"; if(!left){ clearInterval(ui.svPrI); ui.svSh.i++; svShDraw(); } },500); }
  setLayer(`<div class="aws svsh aw-c-${svTheme()==="g"?"svg":"svb"} ${(x.ed==="evil"&&!(x.t==="ev"&&x.p))||x.t==="qt"?"evil":""}" data-a="svShN"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${esc(SV_PH[s.ph]||"")}・第 ${svDayN(s)} 天</span>${svShLive(s)?`<em class="live">● LIVE</em>`:`<em>重播</em>`}</div><button class="svsh-x" data-a="svShX" aria-label="關閉">${I.x||"✕"}</button><div class="aws-in">${b}</div>${x.t!=="end"?`<p class="aws-tap">點一下繼續</p>`:""}</div>`); svShSub(); }
/* 電視字幕：旁白／惡剪字幕、後採訪直接疊在畫面上，依序淡入 */
const svShSub=()=>{ const v=document.querySelector(".aws.svsh .aws-v"); if(!v) return; const L=[...document.querySelectorAll(".aws.svsh .svsh-cut,.aws.svsh .svsh-int")]; if(!L.length) return;
  const w=document.createElement("div"); w.className="svsh-tv"; const nm=(document.querySelector(".aws.svsh .aws-cat b")||{}).textContent||"", co=(document.querySelector(".aws.svsh .aws-cat .svsh-tag")||{}).textContent||""; L.forEach((p,i)=>{ const sm=p.querySelector("small"); if(sm&&nm) sm.innerHTML=`<i>${esc(co)}</i>${esc(nm)}`; if(p.classList.contains("svsh-cut")) p.textContent=p.textContent.replace(/^（(.*)）$/,"$1"); p.style.animationDelay=(.5+i*1.8)+"s"; w.appendChild(p); }); v.appendChild(w); v.classList.add("svsub"); if(v.querySelector("video")) v.classList.add("svvid"); };
document.addEventListener("click",e=>{ const t0=e.target.closest&&e.target.closest("[data-a]"); if(!t0||!/^svSh/.test(t0.dataset.a)) return; const t=t0, a=t.dataset.a; e.stopImmediatePropagation();   /* 裡面的其他按鈕（投現場票、交舞台）交給原本的處理 */
  if(a==="svSh"){ svSh(); return; }
  if(a==="svShSkip"){ const S0=ui.svSh; if(!S0) return; const k=S0.st.findIndex(z=>z.t==="gr"); if(k>0){ S0.i=k; svShDraw(); } return; }
  if(a==="svShGr"){ ui.svSh=null; layer.innerHTML=""; navTo("#/fan/core?p=survival&v=gr"); return; }
  if(a==="svShX"){ ui.svSh=null; layer.innerHTML=""; return; }
  if(a==="svShGo"){ ui.svSh=null; layer.innerHTML=""; const nx=svFanNext(svSeason()); navTo((route().role==="artist"?"#/artist?tab=foc&p=survival":"#/fan/core?p=survival")+"&v="+(nx==="st"?"st":svLeft()?"pick":"rk")); return; }
  if(a==="svShN"){ if(e.target.closest("video,.aws-v")) return; const S0=ui.svSh; if(!S0) return; if(S0.i<S0.st.length-1){ S0.i++; svShDraw(); } return; }
},true);

window.addEventListener("hashchange",()=>{ if(ui.svSh){ ui.svSh=null; layer.innerHTML=""; } });
addEventListener("hashchange",()=>{ if(!/p=survival/.test(location.hash)) ui.svShIn=0; });   /* 離開選秀主頁再回來，就再開播一次 */
addEventListener("popstate",e=>{ if(ui.svSh&&!(e.state&&e.state.svsh)){ ui.svSh=null; layer.innerHTML=""; } });   /* 節目中按返回＝關掉節目回到選秀頁 */

/* 11/24 管理員的 App 開著就會準時開播（不用等換頁） */
setInterval(()=>{ try{ if(!isAdminAcct()||document.hidden||!svCloudOk()) return; const s=svReal(); if(s&&s.end&&s.ph!=="done"&&Date.now()>=s.end){ const b=JSON.stringify(s); svTick(); const a2=svReal(); if(a2&&JSON.stringify(a2)!==b&&a2.ph!==s.ph&&!document.querySelector(".sb-moving")) render(); } }catch(e){} },15000);   /* 只有真的換階段才重畫，不會在滑動時一直重畫 */

/* 交舞台：影片取景（拖曳＝移動，滑桿＝放大） */
(function(){ let d=null; const ap=()=>{ const f=ui.svU, v=document.querySelector("#svFr video"); if(f&&v) v.setAttribute("style",svFp(f)); };
  document.addEventListener("pointerdown",e=>{ const fr=e.target.closest&&e.target.closest("#svFr"); if(!fr||!ui.svU) return; if(!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; d={x:e.clientX,y:e.clientY,p:{...ui.svU.fp},w:fr.clientWidth,h:fr.clientHeight}; try{ fr.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); });
  document.addEventListener("pointermove",e=>{ if(!d||!ui.svU) return; const k=1/Math.max(1,d.p.z); ui.svU.fp.x=Math.max(0,Math.min(100,d.p.x-(e.clientX-d.x)/d.w*100*k)); ui.svU.fp.y=Math.max(0,Math.min(100,d.p.y-(e.clientY-d.y)/d.h*100*k)); ap(); });
  addEventListener("pointerup",()=>{ d=null; }); addEventListener("pointercancel",()=>{ d=null; });
  document.addEventListener("input",e=>{ if(e.target&&e.target.id==="svFz"&&ui.svU){ if(!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; ui.svU.fp.z=+e.target.value; ap(); } });
})();
