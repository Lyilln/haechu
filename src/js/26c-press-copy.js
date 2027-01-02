/* HAECHU｜各報社的備稿和題材（1/1）
   ・每一社固定跑自己的題材（nwOut），不再隨機分：
     Dispatcher＝事前爆料（出道／回歸預告、世巡和演唱會確定）、紀念日企劃
     Newsence＝快訊（出道、回歸當天、卡包、生日、大賞、選秀）
     OSEŃ＝K-POP 現場（演唱會、世巡各站、簽售、綜藝）
     START NEWS＝打歌（一位、三冠王、AK、PAK、每週總整理、打歌結算）
     BNŤ NEWS＝畫報（雜誌、專訪、廣告）；照 bnt news 取的
     人事＝藝人自己的公司
   ・NWC0 之後的新聞才用加長的備稿、才出新題材；以前發過的一個字都不會變
   ・內容只寫 App 裡真的有的紀錄，不寫查不到的數字 */
const NWC0=+new Date(2027,0,1,13);
function nwV(key,V,id,salt,a){ const f=V.t>=NWC0&&(NWX[key]||{})[salt], b=f?f(V).filter(Boolean):[], L=[...a,...b]; if(b.length&&V.rot!=null) return L[(strHash(V.g+salt)+V.rot)%L.length];   /* 同一團連著拿一位：照順序輪，不會連兩篇一樣 */ return nwP(id,salt,L); }
const NWX={
 debut:{
  t:v=>[`${v.name} 出道，第一支 MV 公開`,`${v.M}月${v.D}日，${v.name} 的第一天`,`${v.name} 正式出道…「從今天開始」`,v.song&&`出道曲是《${v.song}》…${v.name} 登場`,v.n>1&&`${v.ms[0]}等 ${v.n} 人，以 ${v.name} 之名出道`,v.co&&`${v.co} 新人 ${v.name} 今起活動`,`等到了，${v.name} 出道`],
  l:v=>[`${v.name} 在 ${v.M}月${v.D}日出道了。`,`HAECHU 又多了一個新名字。${v.name} 在 ${v.M}月${v.D}日公開出道作品，開始正式活動。`,`${v.M}月${v.D}日是 ${v.name} 的出道日，從這天起以歌手身分活動。`],
  w:v=>v.solo?[`${v.name} 是 SOLO 歌手，舞台和社群都由自己一個人負責。`,`這次出道沒有隊友，${v.name} 一個人站上舞台。`]:v.n?[`隊伍由 ${nwList(v.ms)} 組成，一共 ${v.n} 人。`,`${v.n} 位成員是 ${nwList(v.ms)}。`]:[],
  s:v=>v.song?[`出道曲是《${v.song}》，MV 已經上線。`,`第一首歌選了《${v.song}》，MV 在出道當天一起公開。`]:[`出道 MV 已經上線，可以在社群裡看到。`],
  n:v=>[`下一週開始，${v.name} 就要站上打歌舞台。`,`接下來是連續幾週的打歌行程。`,`出道後的第一站是音樂節目。`],
  f:v=>[`社群和 TIE 在出道當天同時開放。`,`想留言的話，${v.name} 的社群已經開了。`,`${v.name} 的第一則貼文，可以在社群裡看到。`]},
 dpre:{
  t:v=>[`${v.name}，${v.M}月${v.D}日出道`,`出道日定了…${v.name} ${v.M}月${v.D}日登場`,`還有 ${v.left} 天，${v.name} 要出道了`,v.co&&`${v.co} 下一${v.grp?"團":"位"}是「${v.name}」`,v.grp&&v.nm&&`${v.nm} 人新團「${v.name}」要來了`],
  l:v=>[`${v.name} 的出道日定在 ${v.M}月${v.D}日（星期${v.W}）。`,`「${v.name}」這個名字第一次出現在官方公告上，出道日是 ${v.M}月${v.D}日。`,v.co&&`${v.co} 要推新人了。「${v.name}」${v.M}月${v.D}日出道。`],
  g:v=>v.grp?[`這次是 ${v.nm||"多"} 人團，成員名單還沒有公開。`,`預告裡只寫了團名，成員要等到出道當天才會公布。`]:[`「${v.name}」是 SOLO 歌手。`,`沒有隊友，「${v.name}」會一個人出道。`],
  p:v=>v.nt>1?[`預告照一共放出 ${v.nt} 張。`,`公告裡附了 ${v.nt} 張照片。`]:[`公告裡附了一張預告照。`,`目前看得到的只有一張預告照。`],
  s:v=>[`MV、社群和 TIE 都會在出道那天開放。`,`出道之後，接著就是打歌行程。`],
  e:v=>[`從公告那天算起，還有 ${v.left} 天。`,`預告照可以在官方公告裡看到。`]},
 cb:{
  t:v=>[`${v.g} 回歸，新歌是《${v.s}》`,`《${v.s}》上線…${v.g} 第 ${v.n} 次回歸`,`${v.g}，新曲《${v.s}》MV 公開`,`聽到了嗎？${v.g}《${v.s}》今天公開`,`${v.g} 帶著《${v.s}》回來了`,v.gap>=30&&`隔了 ${v.gap} 天，${v.g} 新歌《${v.s}》上線`,v.co&&`${v.co} ${v.g}，以《${v.s}》開始回歸活動`,`「《${v.s}》來了」${v.g} 回歸首日`],
  l:v=>[`${v.g} 的新歌《${v.s}》在 ${v.M}月${v.D}日公開。`,`${v.g} 回歸了。新曲《${v.s}》的音源和 MV 在 ${v.M}月${v.D}日一起上線。`,`《${v.s}》在 ${v.M}月${v.D}日公開，${v.g} 的回歸活動從這天開始。`],
  m:v=>[v.gap?`距離上一次活動是 ${v.gap} 天。`:"",`算上這次，${v.g} 已經回歸 ${v.n} 次。`,`這是 ${v.g} 第 ${v.n} 次用新歌回到舞台。`],
  x:v=>[`宣傳週過後，就會進入四週的打歌期。`,`下一步是音樂節目，打歌期一共四週。`,`打歌的第一週從下週開始。`],
  f:v=>[`MV 可以在 ${v.g} 的社群裡看。`,`投票在 FEST 的「打歌」裡。`,`《${v.s}》的 MV 按愛心，也會算進打歌分數。`]},
 cpre:{
  t:v=>[`${v.g}，${v.M}月${v.D}日回歸`,`${v.g} 新歌叫《${v.s}》…${v.M}月${v.D}日公開`,`回歸日定了…${v.g} ${v.M}月${v.D}日`,`還有 ${v.left} 天，${v.g} 要回來了`,`先看到歌名了…${v.g}《${v.s}》`,v.gap>=60&&`${v.g} 隔 ${v.gap} 天再出新歌`],
  l:v=>[`${v.g} 的下一次回歸定在 ${v.M}月${v.D}日（星期${v.W}）。`,`${v.g} 要回歸了。新歌叫《${v.s}》，${v.M}月${v.D}日公開。`,`${v.g} 的回歸預告出來了，日期是 ${v.M}月${v.D}日。`],
  m:v=>[`這會是 ${v.g} 的第 ${v.n} 次回歸。`,v.gap?`上一次活動到現在，中間隔了 ${v.gap} 天。`:"",`除了歌名和日期，其他內容還沒有公開。`],
  s:v=>[`音源和 MV 會在同一天上線。`,`回歸之後先宣傳一週，接著打歌四週。`],
  e:v=>[`從預告那天算起，還有 ${v.left} 天。`,`預告可以在官方公告裡看到。`]},
 win:{
  t:v=>v.cr?[`${v.g} ${v.show} 三冠王…《${v.s}》連三週第一`,`第三週還是第一，${v.g}《${v.s}》達成三冠王`,`《${v.s}》從 ${v.show} 畢業…${v.g} 三冠王`,`${v.show} 連續三週都是 ${v.g}`]
   :v.n===1?[`第一座獎盃…${v.g} ${v.show} 一位`,`${v.g} 拿到第一個一位了`,`${v.g} 出道後第一次拿一位，歌是《${v.s}》`,v.days?`出道第 ${v.days} 天，${v.g} 拿下首個一位`:""]
   :[`${v.show} 本週一位，${v.g}《${v.s}》`,`${v.g} 把 ${v.show} 的獎盃帶走了`,`《${v.s}》第 ${v.k} 座獎盃，這次在 ${v.show}`,`${v.g} 累計 ${v.n} 冠…${v.show} 一位`,`一位名單又出現《${v.s}》…${v.g} 第 ${v.k} 冠`,`${v.show} 喊出的名字是 ${v.g}`,`${v.g}《${v.s}》${v.show} 奪冠，總數來到 ${v.n}`,v.k===1?`《${v.s}》首冠到手…${v.g} ${v.show} 一位`:`《${v.s}》還在贏…${v.k} 座一位`],
  l:v=>[`${v.show} 的本週一位是 ${v.g}，得獎歌曲是《${v.s}》。`,`${v.g} 在 ${v.D}日的 ${v.show} 拿到一位。`,`${v.D}日 ${v.show} 公布排名，${v.g} 的《${v.s}》排在第一。`,`《${v.s}》在 ${v.D}日的 ${v.show} 拿下一位。`],
  m:v=>[`《${v.s}》累計 ${v.k} 座，${v.g} 出道到現在一共 ${v.n} 座。`,`算上這座，《${v.s}》有 ${v.k} 座一位，${v.g} 總共 ${v.n} 座。`,v.days?`出道第 ${v.days} 天，${v.g} 的一位來到 ${v.n} 座，其中 ${v.k} 座來自《${v.s}》。`:""]},
 ak:{t:v=>[`${SHOWS.length} 個節目全是第一…${v.g}《${v.s}》All-Kill`,`${v.g} 一週全勝！《${v.s}》達成 AK`,`這一週的一位都是《${v.s}》…${v.g} All-Kill`],
  b:v=>[`${SHOWS.length} 個音樂節目，${SHOWS.length} 座獎盃，全都是 ${v.g}。\n\n${v.g} 的《${v.s}》在 ${v.d} 這一週拿下 ${SHOWS.map(x=>x.name).join("、")} 的一位，達成 All-Kill（AK）。\n\nAK 是指同一週內拿下所有音樂節目的一位。`,`${v.g} 在 ${v.d} 這一週沒有輸過。\n\n《${v.s}》從 ${SHOWS[0].name} 開始，到 ${SHOWS[SHOWS.length-1].name} 為止，${SHOWS.length} 個音樂節目都拿到一位，達成 All-Kill。`]},
 pak:{t:v=>[`四週都有一位…${v.g}《${v.s}》Perfect All-Kill`,`${v.g}《${v.s}》達成 PAK`,`打歌四週沒有空手過…${v.g} PAK`],
  b:v=>[`${v.g} 的《${v.s}》在打歌期的四週裡，每一週都拿到一位，達成 Perfect All-Kill（PAK）。\n\n《${v.s}》這次一共拿下 ${v.k} 座一位。`,`四個打歌週，每週都有獎盃。${v.g} 的《${v.s}》達成 Perfect All-Kill（PAK），一位累計 ${v.k} 座。`]},
 tour:{t:v=>[`${v.g} 要開世巡了…「${v.ti}」走 ${v.N} 個城市`,`${v.c0}開跑…${v.g} 世巡「${v.ti}」行程公開`,`${v.g} 世巡城市名單出爐，第一站${v.c0}`],
  b:v=>[`${v.g} 的世界巡演定了，名稱是「${v.ti}」。\n\n第一站是 ${v.d0} 的${v.c0}，接著是 ${v.rest||v.c0}，一共 ${v.N} 站。\n\n每站門票 ${fmt(TOUR_TIX)} 積分，在 FEST 的「世巡」購票，進場會在巡演護照上蓋章。`]},
 tstop:{t:v=>[`${v.g} 世巡${v.c}站結束${v.nx?`，下一站${v.nx}`:""}`,`${v.c}站落幕…${v.g}「${v.ti}」`,`${v.g} 在${v.c}…「${v.ti}」第 ${v.i} 站現場`,v.nx&&`從${v.c}到${v.nx}，${v.g} 世巡繼續`],
  b:v=>[`${v.g} 的世界巡演「${v.ti}」${v.c}站，在 ${v.d} 結束。\n\n這是第 ${v.i} 站，全部一共 ${v.N} 站。${v.msg?`開場前，${v.g} 對${v.c}的粉絲說：「${v.msg}」`:""}\n\n${v.nx?`下一站是 ${v.nd} 的${v.nx}。`:"巡演到這站全部結束。"}`]},
 tdone:{t:v=>[`${v.N} 個城市走完…${v.g}「${v.ti}」結束`,`${v.g} 世巡最終站${v.c}落幕`],b:v=>[`${v.g} 的世界巡演「${v.ti}」全部結束了。\n\n從${v.c0}開始，到${v.c}結束，一共 ${v.N} 站：${v.all}。\n\n各站的回顧可以在「世巡」看到。`]},
 pk:{t:v=>[`${v.g} ${v.mo} 月小卡，今晚 8 點`,`${v.g} 卡包 Vol.${v.v} 開賣…共 ${v.P} 款`,`今晚搶卡？${v.g} ${v.mo} 月號登場`]},
 mag:{t:v=>[`${v.who}，登上《${v.b}》${v.mo}`,`${v.who} × ${v.b}…主題是「${v.c}」`,`《${v.b}》${v.mo}，這次是 ${v.who}`,`${v.who} 的${v.b}畫報公開了`,v.q&&`「${v.q}」…${v.who}《${v.b}》專訪`],
  b:v=>[`《${v.b}》公開了 ${v.who} 的${v.mo}畫報。\n\n拍攝主題是「${v.c}」。${v.song?`${v.g} 目前正在${v.song}的活動期。`:""}\n\n${v.qa}\n\n完整畫報收在《${v.b}》${v.mo}，可以到「代言・雜誌」翻閱。`,`${v.who} 出現在《${v.b}》${v.mo}的內頁。\n\n這次以「${v.c}」為主題拍攝。\n\n${v.qa}\n\n其他照片和訪談，可以在「代言・雜誌」看到。`]},
 ad:{t:v=>[`${v.who} 的 ${v.b} 廣告來了`,`${v.b} 新廣告，${v.who} 出演`,`${v.who} × ${v.b} 廣告公開`,v.q&&`「${v.q}」…${v.who} ${v.b} 廣告`],
  b:v=>[`${v.b} 公開了和 ${v.who} 合作的新廣告。\n\n${v.c?`這次的主題是「${v.c}」。`:""}${v.q?`廣告上寫著「${v.q}」。`:""}\n\n${v.song?`${v.g} 目前正在${v.song}的活動期。`:""}海報可以在「代言・雜誌」看到。`]}
};
/* 新題材：全部從 App 的紀錄長出來 */
function nwStories({songs,gT0,wins}){ const L=[], D=864e5, now=Date.now(), P=(t,id,s,a)=>nwP(id,s,a.filter(Boolean)), add=o=>{ if(o.ts>=NWC0&&o.ts<=now) L.push({np:1,...o}); }, real=g=>g&&!isNpcG(g.id), cr=(id,re)=>{ const m=re.exec(String(id)); return m?+m[1]:0; };
  const winN=(gid,a,b)=>{ let n=0; Object.keys(wins).forEach(w=>SHOWS.forEach(x=>{ const s=songOf((wins[w]||{})[x.id]); if(!s||s.gid!==gid) return; const t=wkDate(w).getTime()+((x.day+6)%7)*D+20*36e5; if(t>=(a||0)&&t<=b) n++; })); return n; };
  /* START NEWS：每週總整理 */
  Object.keys(wins).forEach(w=>{ const ts=wkDate(w).getTime()+7*D+10*36e5; if(ts<NWC0||ts>now) return; const R=SHOWS.slice().sort((a,b)=>((a.day+6)%7)-((b.day+6)%7)).map(x=>{ const s=songOf((wins[w]||{})[x.id]), g=s&&groupOf(s.gid); return g?{x,s,g}:null; }).filter(Boolean); if(R.length<2) return; const C={}; R.forEach(r=>C[r.g.id]=(C[r.g.id]||0)+1); const top=Object.keys(C).sort((a,b)=>C[b]-C[a]), G=groupOf(top[0]), n=C[top[0]], tie=top.length>1&&C[top[1]]===n, id="au_wk_"+w, d0=wkDate(w), wl=`${d0.getMonth()+1}月第 ${Math.ceil(d0.getDate()/7)} 週`, rg=`${nwMD(wkDate(w).getTime())}～${nwMD(wkDate(w).getTime()+6*D)}`;
    add({id,tag:"week",ts,gids:top,title:P(0,id,"t",tie?[`${wl}音樂節目一位總整理`,`${wl}，獎盃分給了 ${nwList(top.map(x=>groupOf(x).name))}`]:[`${wl}音樂節目，${G.name} 拿走 ${n} 座一位`,`[總整理] ${G.name} ${n} 冠…${wl}一位名單`,`${wl}的一位是誰？${G.name} 最多，${n} 座`,`${G.name} 是${wl}的贏家…${n} 座一位`]),body:`${rg} 的音樂節目一位都公布了。\n\n${R.map(r=>`${r.x.name}：${r.g.name}《${r.s.title}》`).join("\n")}\n\n${tie?`這週沒有人獨占，${nwList(top.filter(x=>C[x]===n).map(x=>groupOf(x).name))} 各拿 ${n} 座。`:`${G.name} 拿下 ${n} 座，是這週最多的。`}`}); });
  /* START NEWS：打歌結算 */
  songs.forEach(s=>{ const g=groupOf(s.gid), r=songRel(s); if(!real(g)||!r||s.demo) return; const ts=songEndTs(r)+11*36e5; if(ts<NWC0||ts>now) return; const st=songStats(s.id), k=st.wins.length, id="au_end_"+s.id; 
    add({id,tag:"week",ts,gids:[g.id],title:P(0,id,"t",k?[`${g.name}《${s.title}》打歌結束…${k} 座一位`,`《${s.title}》四週活動收官，${g.name} 帶走 ${k} 座獎盃`,`${g.name} 結束《${s.title}》活動，成績是 ${k} 冠`]:[`${g.name}《${s.title}》打歌活動結束`,`《${s.title}》四週舞台落幕…${g.name} 辛苦了`]),body:`${g.name} 的《${s.title}》結束了四週的打歌活動。\n\n${k?`這次一共拿下 ${k} 座一位，分別在 ${[...st.shows].map(x=>(SHOWS.find(y=>y.id===x)||{}).name).filter(Boolean).join("、")}。${st.pak?"每一週都有獎盃，達成 PAK。":st.five?"五個音樂節目都拿過一位。":""}`:`這次沒有拿到一位，但四週的舞台都完整走完了。`}`}); });
  /* Dispatcher：演唱會確定；OSEŃ：演唱會現場（世巡的站另外有） */
  getConcerts().forEach(c=>{ const g=groupOf(c.gid); if(!real(g)||c.tour||c.demo) return; const t0=cr(c.id,/^cc(\d{13})/), so=(c.setlist||[]).filter(x=>x&&x.sid).map(x=>{ const s=songOf(x.sid); return s?s.title:""; }).filter(Boolean), id="au_cc_"+c.id;
    if(t0&&c.startTs>t0) add({id,tag:"plan",ts:t0,gids:[g.id],title:P(0,id,"t",[`${g.name}，${nwMD(c.startTs)}開演唱會`,`${g.name} 演唱會「${c.title}」日期定了`,`確認了，${g.name} ${nwMD(c.startTs)}舉辦「${c.title}」`]),body:`${g.name} 要開演唱會了。\n\n演唱會名稱是「${c.title}」，${c.run?`${evWhen(c.startTs)} 首播，到 ${nwMD(c.endTs)}為止，粉絲隨時都能進場。\n\n趴欄和內場的位子每天會重新開放一次`:`時間是 ${evWhen(c.startTs)}。\n\n開演後，粉絲可以從 FEST 的「演唱會」進場`}。`});
    const te=c.ended?Math.min(c.endTs,now):c.endTs; if(te<=now&&c.startTs<te) add({id:id+"_e",tag:"live",ts:te+30*6e4,gids:[g.id],title:P(0,id,"e",[`${g.name}「${c.title}」落幕`,`${g.name} 演唱會現場…「${c.title}」`,so.length?`從《${so[0]}》開始…${g.name} 演唱會「${c.title}」結束`:"",`${nwMD(c.startTs)}，${g.name} 和粉絲的「${c.title}」`]),body:`${g.name} 在 ${nwMD(c.startTs)}舉辦了演唱會「${c.title}」。\n\n${so.length?`這場的歌單有${so.slice(0,8).map(x=>`《${x}》`).join("、")}${so.length>8?`等 ${so.length} 首`:""}。\n\n`:""}有開放重看的話，可以在「演唱會」找到。`}); });
  /* OSEŃ：簽售 */
  fsAll().filter(e=>e&&!e.demo&&/^fs\d{13}/.test(e.id)).forEach(e=>{ const g=groupOf(e.group); if(!real(g)) return; const t0=cr(e.id,/^fs(\d{13})/), id="au_fs_"+e.id, ty=e.type==="solo"?"個人":"全體";
    add({id,tag:"sign",ts:t0,gids:[g.id],title:P(0,id,"t",[`${g.name} 要辦${ty}簽售了`,`${g.name}「${e.title}」…${nwMD(e.startTs)}舉行`,`想見 ${g.name}？${nwMD(e.startTs)}有簽售`]),body:`${g.name} 的簽售「${e.title}」定在 ${evWhen(e.startTs)}。\n\n這次是${ty}簽售${e.quota?`，名額 ${e.quota} 位`:""}${e.toSign?"，專輯會寫上粉絲的名字":""}。\n\n買專輯就能參加抽選，在 FEST 的「簽售」報名。`});
    if(e.status==="done"&&e.startTs<now) add({id:id+"_e",tag:"sign",ts:e.startTs+3*36e5,gids:[g.id],title:P(0,id,"e",[`${g.name} 簽售結束…「${e.title}」`,`${g.name} 和粉絲見面了…「${e.title}」`,`一個一個簽完…${g.name} 簽售結束`]),body:`${g.name} 的簽售「${e.title}」在 ${nwMD(e.startTs)}結束。\n\n抽中的粉絲可以在「我的專輯」看到簽名。`}); });
  /* OSEŃ：綜藝（只寫誰上了什麼節目，不寫結果和身分） */
  vsAll().filter(e=>!String(e.id).startsWith("demo_")&&e.ts>=NWC0&&!e.pr).forEach(e=>{ const v=VSHOW[e.show], M=(e.mids||[]).filter(m=>MEMBERS[m]&&!MEMBERS[m].npc&&groupOf(MEMBERS[m].group)); if(!v||!M.length) return; const id="au_vs_"+e.id, N=M.map(vsName), a=N.length>3?`${N.slice(0,2).join("、")}等 ${N.length} 人`:nwList(N);
    add({id,tag:"show",ts:e.ts,gids:[...new Set(M.map(m=>MEMBERS[m].group))],title:P(0,id,"t",[`${a}，出演《${v.name}》`,`《${v.name}》這集來賓是 ${a}`,`${a} 上綜藝了…《${v.name}》`,`《${v.name}》新一集，${a} 登場`]),body:`《${v.name}》公開了新一集，來賓是 ${nwList(N)}。\n\n這集玩的是${v.tip}。\n\n節目可以在 FEST 的「綜藝」看到。`}); });
  /* Newsence：生日 */
  const B=getBdays(), y=new Date().getFullYear(); Object.keys(MEMBERS).forEach(mid=>{ const m=MEMBERS[mid], g=m&&groupOf(m.group); if(!m||m.official||m.npc||!real(g)) return; const q=/^(\d{1,2})-(\d{1,2})$/.exec(String(B[mid]||m.bday||"")); if(!q) return; [y,y-1].forEach(Y=>{ const t=new Date(Y,+q[1]-1,+q[2]); if(t.getDate()!==+q[2]) return; const id=`au_bd_${mid}_${Y}`, nm=g.solo?g.name:`${g.name} ${m.name}`;
    add({id,tag:"bday",ts:+t+36e5*.1,gids:[g.id],title:P(0,id,"t",[`今天是 ${nm} 生日`,`${nm}，${+q[1]}月${+q[2]}日生日快樂`,`${nm} 過生日…粉絲送上祝福`]),body:`${+q[1]}月${+q[2]}日是 ${nm} 的生日。\n\n粉絲可以到 ${g.name} 的社群留言，說一聲生日快樂。`}); }); });
  /* Dispatcher：紀念日企劃（用真的成績回顧） */
  Object.keys(gT0).forEach(gid=>{ const g=groupOf(gid); if(!real(g)) return; const t0=dayStart(gT0[gid]); [[50," 50 天"],[100," 100 天"],[200," 200 天"],[300," 300 天"],[365,"一週年"],[500," 500 天"],[730,"兩週年"],[1000," 1,000 天"]].forEach(([n,lab])=>{ const ts=t0+n*D+12*36e5; if(ts<NWC0||ts>now) return; const id=`au_dy_${gid}_${n}`, S0=songs.filter(s=>s.gid===gid&&songRel(s)<=ts).sort((a,b)=>songRel(a)-songRel(b)), w=winN(gid,0,ts), cc=getConcerts().filter(c=>c.gid===gid&&c.endTs<=ts).length, ms=g.solo?[]:groupArtists(gid).map(x=>MEMBERS[x]&&MEMBERS[x].name).filter(Boolean);
    add({id,tag:"day",ts,gids:[gid],title:P(0,id,"t",[`${g.name} 出道${lab}`,`出道${lab}，${g.name} 走到哪裡了`,`${g.name} 出道${lab}…${S0.length?`${S0.length} 首歌`:"從出道到現在"}${w?`、${w} 座一位`:""}`]),body:`${g.name} 出道${lab}了。從 ${ymd(t0)} 出道那天算起，Dispatcher 整理了這段時間的紀錄。\n\n${ms.length>1?`成員是 ${nwList(ms)}。`:""}${S0.length?`到現在活動過的歌有${S0.map(s=>`《${s.title}》`).join("、")}。`:"目前還沒有公開新的歌。"}\n\n${w?`音樂節目一位累計 ${w} 座。`:"音樂節目一位還沒有到手，下一次活動值得等等看。"}${cc?`演唱會辦過 ${cc} 場。`:""}`}); }); });
  return L; }
