/* HAECHU｜新聞稿、回歸申請、補出道資料、打歌、結尾妖精 */
/* =========================================================
   娛樂新聞稿（App 自動快訊用）：照韓國娛樂新聞的寫法
   ・標題：【公式】【快訊】【焦點】、今日（5日）、「怪物新人」、…連接
   ・內文：誰、哪天、做了什麼 → 成員／作品 → 接下來的行程 → 粉絲可以做什麼
   ・每則新聞用自己的編號挑句子，同一則永遠長一樣，不同則會換說法
   ========================================================= */
const nwP=(id,salt,a)=>a[strHash(id+"|"+salt)%a.length];
const nwWD=ts=>"日一二三四五六"[new Date(ts).getDay()];
const nwD=ts=>new Date(ts).getDate();
const nwKind=solo=>solo?"SOLO 歌手":"新團";
const nwList=a=>a.length<=1?a.join(""):a.slice(0,-1).join("、")+"和"+a[a.length-1];

/* 出道當天 */
function nwDebut(id,{name,solo,ms,t,song,today,co,rtype}){ const D=nwD(t), M=new Date(t).getMonth()+1, Y=new Date(t).getFullYear(), n=ms.length, k=nwKind(solo), when=today?`今日（${D}日）`:`${M}月${D}日`; const V={name,solo,ms,t,song,co,n,D,M};
  const title=nwV("debut",V,id,"t",[
    `【公式】${k} ${name}，${when}正式出道`,
    `「怪物新人」${name} 登場…${M}月${D}日正式出道`,
    `【焦點】${Y} 年最受矚目的新人？${name} 正式揭開面紗`,
    `${name} ${when}出道…HAECHU 新人版圖再添${solo?"一位":"一組"}`,
    `【快訊】${name} 出道！星期${nwWD(t)}正式與粉絲見面`,
    ...(song?[`${name} 出道曲《${song}》公開…正式踏上舞台`,`新人 ${name} 以《${song}》出道…首次亮相`]:[]),
    ...(!solo&&n>1?[`${n} 人${k} ${name} ${when}出道…「完全體」正式登場`]:[]),
    ...(co?[`【公式】${co} 新人 ${name}，${when}正式出道`,`${co} 推出的${solo?" SOLO 歌手":"新團"} ${name}…${M}月${D}日出道`]:[]),
    ...(solo?[`一個人也能撐起舞台…SOLO 新人 ${name} 出道`]:[])]);
  const lead=nwV("debut",V,id,"l",[
    `${k}「${name}」於${when}正式出道，展開出道後的第一輪活動。`,
    `備受期待的新人 ${name}，終於在 ${M}月${D}日揭開面紗。`,
    `${name} 於 ${M}月${D}日透過 HAECHU 正式出道，成為 ${Y} 年最新加入的${solo?"歌手":"團體"}。`,
    `經過一週的出道預告，${name} 在 ${M}月${D}日正式與大家見面。`,
    `新人 ${name} 在 ${M}月${D}日（星期${nwWD(t)}）正式出道，一出道就成為話題。`,
    ...(co?[`${co} 推出的${solo?" SOLO 歌手":"新團"}「${name}」於${when}正式出道。`,`所屬社 ${co} 宣布，旗下${solo?"新人":"新團"} ${name} 在 ${M}月${D}日正式出道。`]:[])]);
  const who=solo?nwV("debut",V,id,"w",[`${name} 以 SOLO 歌手身分出道，一個人撐起整個舞台。`,`和團體不同，${name} 選擇以個人身分出道，從舞台到社群都由自己一手包辦。`,`${name} 是 HAECHU 的 SOLO 新人，出道作品完整展現個人色彩。`])
    :n?nwV("debut",V,id,"w",[`${name} 由 ${nwList(ms)} 共 ${n} 位成員組成。`,`成員有 ${nwList(ms)}，${n} 個人各有各的魅力。`,`${n} 位成員 ${nwList(ms)} 從出道第一天起就展現出好默契。`]):"";
  const work=song?nwV("debut",V,id,"s",[`出道曲《${song}》${rtype?`以${rtype}形式發行，`:""}與 MV 同步公開，在 HAECHU 上就能欣賞。`,`出道曲《${song}》是 ${name} 交出的第一張成績單，MV 一公開就引起討論。`,`《${song}》作為出道曲，濃縮了 ${name} 想讓大家看見的樣子。`])
    :nwV("debut",V,id,"s",[`出道 MV 已在 HAECHU 公開。`,`出道當天，MV 與預告照一起公開，讓人一次看見 ${name} 的完整概念。`,`${name} 的出道 MV 同步上線，成為當天最多人點開的影片。`]);
  const next=nwV("debut",V,id,"n",[`接下來 ${name} 將陸續登上音樂節目，展開出道宣傳。`,`新人獎的競爭，也因為 ${name} 的加入變得更激烈。`,`${name} 能不能在出道後拿下第一座音樂節目一位，也備受關注。`,`官方社群與 SKpedia 頁面同步開放，${name} 的出道故事正式開始。`]);
  const fan=nwV("debut",V,id,"f",[`粉絲可以搶先加入社群、開通 TIE，第一時間收到 ${name} 的消息。`,`從出道當天起，粉絲就能在 TIE 和 ${name} 直接聊天。`,`想第一個應援的話，現在就可以到 ${name} 的社群留言祝賀。`]);
  return {title,body:`【${NW_BY}】${lead}\n\n${[who,work].filter(Boolean).join("")}\n\n${next}${fan}`}; }

/* 出道預告（官方公告發出那天） */
function nwDebutPre(id,{name,day,t,co,grp,nm,nt}){ const M=new Date(day).getMonth()+1, D=nwD(day), left=Math.max(1,Math.round((dayStart(day)-dayStart(t))/864e5)), who=grp?"新團":"新人", W=nwWD(day); const V={name,t,co,grp,nm,nt,M,D,left,W};
  const title=nwV("dpre",V,id,"t",[`【公式】新人「${name}」確定 ${M}月${D}日出道`,`下一位新人是誰？${name} ${M}月${D}日出道確定`,`${name} 出道倒數 D-${left}…HAECHU 公開出道預告`,`【快訊】HAECHU 新人 ${name}，${M}月${D}日正式出道`,`「${name}」是誰？出道預告一發出就引起好奇`,...(co?[`【公式】${co} 新${grp?"團":"人"}「${name}」${M}月${D}日出道確定`]:[]),...(grp?[`新團「${name}」${M}月${D}日出道…完整陣容即將公開`]:[])]);
  const lead=nwV("dpre",V,id,"l",[
    `HAECHU 發布出道預告，${who}「${name}」確定將在 ${M}月${D}日（星期${W}）正式出道。`,
    `${who}「${name}」的出道日正式確定，就在 ${M}月${D}日。距離出道只剩 ${left} 天。`,
    `HAECHU 迎來新面孔。官方宣布，「${name}」將在 ${M}月${D}日出道，出道倒數正式開始。`,
    ...(co?[`${co} 準備已久的${who}「${name}」，終於確定出道日：${M}月${D}日。`,`所屬社 ${co} 發布出道預告，旗下${who}「${name}」將在 ${M}月${D}日與大家見面。`]:[])]);
  const p2=grp?nwV("dpre",V,id,"g",[`「${name}」是一個 ${nm||"多"} 人團體。成員是誰、各自負責什麼位置，官方目前還沒有公開，預計會在出道當天一次揭曉。`,`這次出道的是 ${nm||"多"} 人團體「${name}」。目前只公開了團名和預告照，成員的名字仍是秘密。`,`「${name}」由 ${nm||"多"} 位成員組成，官方表示，完整陣容會在出道當天公開。`])
    :nwV("dpre",V,id,"g",[`「${name}」將以 SOLO 歌手身分出道，從舞台到社群都由自己一個人撐起。`,`和團體不同，「${name}」選擇以個人身分出道，備受期待。`,`這次出道的是 SOLO 歌手「${name}」，目前公開的資訊只有藝名和預告照。`]);
  const p3=nt>1?nwV("dpre",V,id,"p",[`官方同步公開了 ${nt} 張預告照，每一張的氛圍都不一樣，粉絲已經開始猜測出道曲的概念。`,`這次一口氣釋出 ${nt} 張預告照，從畫面就能感受到「${name}」想展現的風格。`,`${nt} 張預告照一公開，就在粉絲之間引起討論。`])
    :nwV("dpre",V,id,"p",[`官方同步公開了預告照，畫面中的「${name}」讓人更好奇出道作品的模樣。`,`預告照已在 HAECHU 官方公告中公開，「${name}」的概念引起粉絲好奇。`,`第一張預告照公開後，「${name}」的名字就開始在粉絲之間流傳。`]);
  const p4=nwV("dpre",V,id,"s",[`出道當天，出道 MV 會和音源一起公開。HAECHU 也將在同一天開放「${name}」的官方社群、TIE 和 SKpedia 頁面。`,`官方表示，出道 MV 將在 ${M}月${D}日當天公開。出道後，「${name}」會陸續登上音樂節目，展開第一輪宣傳。`,`${M}月${D}日當天，「${name}」的出道 MV、官方社群和 TIE 會同步上線。出道後的音樂節目舞台也已經在準備中。`]);
  const p5=nwV("dpre",V,id,"e",[`想第一時間認識「${name}」的粉絲，可以先到 HAECHU 公告看預告照，出道當天再加入社群、開通 TIE。`,`距離出道還有 ${left} 天，粉絲可以先在公告留言，為「${name}」的出道加油。`,`出道倒數 D-${left}，「${name}」的故事即將開始。`]);
  return {title,body:`【${NW_BY}】${lead}\n\n${p2}\n\n${p3}${p4}\n\n${p5}`}; }

/* 回歸當天 */
function nwCb(id,{g,s,n,t,gap,today,co}){ const D=nwD(t), M=new Date(t).getMonth()+1, when=today?`今日（${D}日）`:`${M}月${D}日`; const V={g,s,n,t,gap,co,D,M};
  const title=nwV("cb",V,id,"t",[
    `${g} 攜新曲《${s}》${n>1?`第 ${n} 次`:""}回歸…本週起登上音樂節目`,
    `【公式】${g}，${when}以《${s}》回歸`,
    `「回歸即話題」${g} 新曲《${s}》今日上線`,
    `${g} 第 ${n} 次回歸正式起跑…主打曲《${s}》公開`,
    `【快訊】${g} 回來了！新曲《${s}》${when}公開`,
    ...(gap>=30?[`${g} 睽違 ${gap} 天回歸…新曲《${s}》公開`]:[]),
    ...(n===1?[`出道後首次回歸，${g} 以《${s}》再出發`]:[])]);
  const lead=nwV("cb",V,id,"l",[`${g} 於${when}帶著新曲《${s}》正式回歸。`,`${g} 在 ${M}月${D}日公開新曲《${s}》，正式展開回歸活動。`,`${gap>=30?`睽違 ${gap} 天，`:""}${g} 以《${s}》回到舞台。`,`${g} 的新曲《${s}》在 ${M}月${D}日（星期${nwWD(t)}）上線，宣告回歸。`,...(co?[`${co} 旗下的 ${g}，於${when}帶著新曲《${s}》回歸。`]:[])]);
  const mid=nwV("cb",V,id,"m",[`《${s}》是 ${g} ${n>1?`出道以來第 ${n} 次回歸的主打曲`:"的首張主打曲"}。`,`這是 ${g} 的第 ${n} 次回歸，也是一次全新的嘗試。`,`《${s}》延續 ${g} 的風格，又多了不一樣的面貌。`]);
  const next=nwV("cb",V,id,"x",[`本週起，${g} 將陸續登上 ${SHOWS.map(x=>x.name).join("、")} 等音樂節目的打歌舞台。`,`${g} 這週就會站上音樂節目的舞台，能不能拿下一位備受關注。`,`接下來的打歌舞台，是《${s}》的第一場考驗。`]);
  const fan=nwV("cb",V,id,"f",[`粉絲可以到 FEST →「打歌」為《${s}》應援。`,`想幫 ${g} 衝一位的話，到 FEST →「打歌」投票應援。`,`《${s}》的應援，現在就可以在 FEST →「打歌」開始。`]);
  return {title,body:`【${NW_BY}】${lead}\n\n${mid}${next}\n\n${fan}`}; }

/* 回歸預告 */
function nwCbPre(id,{g,s,day,t,co,n,gap}){ const M=new Date(day).getMonth()+1, D=nwD(day), left=Math.max(1,Math.round((dayStart(day)-dayStart(t))/864e5)), W=nwWD(day); const V={g,s,t,co,n,gap,M,D,left,W};
  const title=nwV("cpre",V,id,"t",[`【公式】${g} 確定 ${M}月${D}日回歸…新曲《${s}》`,`${g} 回歸倒數 D-${left}…新曲名稱《${s}》公開`,`【快訊】${g} 要回來了！${M}月${D}日帶著《${s}》回歸`,...(co?[`${co} 旗下的 ${g}，${M}月${D}日以《${s}》回歸`]:[]),...(gap>=60?[`睽違 ${gap} 天…${g} 確定回歸`]:[])]);
  const lead=nwV("cpre",V,id,"l",[`HAECHU 發布回歸預告，${g} 確定將在 ${M}月${D}日（星期${W}）帶著新曲《${s}》回歸。`,`${g} 的回歸日正式確定，新曲《${s}》將在 ${M}月${D}日公開。`,`距離 ${g} 回歸只剩 ${left} 天，新曲名稱《${s}》先一步公開。`,...(co?[`所屬社 ${co} 宣布，${g} 將在 ${M}月${D}日以新曲《${s}》回歸。`]:[])]);
  const p2=nwV("cpre",V,id,"m",[`這是 ${g} ${n>1?`出道以來的第 ${n} 次回歸`:"出道後的第一次回歸"}${gap?`，距離上一次活動已經過了 ${gap} 天`:""}。`,`${n>1?`第 ${n} 次回歸`:"首次回歸"}的 ${g}，會帶來什麼樣的新面貌，備受關注。`,`《${s}》是 ${g} ${n>1?`的第 ${n} 首主打曲`:"出道後的第一首回歸主打曲"}，官方目前還沒有透露更多細節。`]);
  const p3=nwV("cpre",V,id,"s",[`回歸當天，《${s}》的 MV 會和音源一起公開，${g} 也將從那一週起登上音樂節目的打歌舞台。`,`《${s}》MV 將在 ${M}月${D}日公開。回歸後，${g} 會陸續站上 ${SHOWS.map(x=>x.name).join("、")} 的舞台。`,`官方表示，回歸當天會同步公開 MV，接下來的打歌行程也已經排定。`]);
  const p4=nwV("cpre",V,id,"e",[`粉絲可以先在公告留言，回歸當天再到 FEST →「打歌」為《${s}》應援。`,`回歸倒數 D-${left}，粉絲已經開始準備應援。`,`想幫 ${g} 衝一位的粉絲，回歸當天記得到 FEST →「打歌」投票。`]);
  return {title,body:`【${NW_BY}】${lead}\n\n${p2}${p3}\n\n${p4}`}; }

/* 音樂節目一位 */
function nwWin(id,{g,s,show,k,n,cr,t,days}){ const D=nwD(t), V={g,s,show,k,n,cr,t,days,D,rot:n};
  const title=cr?nwV("win",V,id,"t",[`${g}《${s}》${show} 連續三週一位…達成三冠王`,`【快訊】${g} ${show} 三冠王！《${s}》連續三週奪冠`,`三週都是第一…${g}《${s}》${show} 三冠王`])
    :n===1?nwV("win",V,id,"t",[`${g}《${s}》拿下 ${show} 一位…出道後首座音樂節目一位`,`【快訊】${g} 出道${days?` ${days} 天`:""}拿下第一個一位！`,`${g} 首個一位誕生…《${s}》${show} 奪冠`])
    :nwV("win",V,id,"t",[`${g}《${s}》拿下 ${show} 一位…出道以來第 ${n} 座獎盃`,`【快訊】${g} ${show} 一位！《${s}》第 ${k} 冠`,`${g}，${show} 奪冠…《${s}》氣勢正旺`,`《${s}》又拿一位…${g} 第 ${n} 座獎盃`]);
  const lead=nwV("win",V,id,"l",[`${g} 在 ${D}日播出的 ${show} 中，以《${s}》拿下本週一位${cr?"，並以連續三週一位達成這個節目的「三冠王」":""}。`,`${D}日播出的 ${show}，一位由 ${g} 的《${s}》拿下${cr?"，這也是連續第三週，正式達成三冠王":""}。`]);
  const mid=nwV("win",V,id,"m",[`這是《${s}》的第 ${k} 座一位獎盃，也是 ${g} 出道以來的第 ${n} 座${n===1?"，意義格外特別":""}。`]);
  return {title,body:`【${NW_BY}】${lead}\n\n${mid}`}; }

/* =========================================================
   藝人申請回歸（跟出道一樣：藝人送出 → 管理員核准 → 排進回歸預告）
   ・歌名、回歸日、Teaser 照片（可不放）、MV 和 MV Teaser（必填）
   ・回歸日最快 7 天後，而且要跟上一次出道／回歸隔夠久（看公司：CO_GAP）
   ・同一團同時只能有一筆在審核
   ・核准＝放進 ms.pre（跟管理員「排定回歸」一樣），回歸那天 MV 自動放進影音
   ========================================================= */
const CBR_KEY="daisuki_cb_req";
const REL_T=["單曲","數位單曲","EP","迷你專輯","正規專輯","改版專輯","電子專輯"];   /* 發行型態 */
/* 11/25 發行型態決定表格要填什麼（alb 專輯名稱／介紹、trk 曲目表、hl Highlight Medley、cv 概念照至少幾版） */
const REL_CFG={"數位單曲":{alb:0,trk:0,hl:0,cv:1,tip:"只在音源平台發 1～2 首歌，沒有實體專輯：不用專輯名稱、曲目表、Highlight Medley。"},"單曲":{alb:1,trk:1,hl:0,cv:1,tip:"單曲專輯：1～3 首歌，有實體專輯。"},"EP":{alb:1,trk:1,hl:1,cv:2,tip:"EP：3～6 首歌，概念照至少 2 個版本。"},"迷你專輯":{alb:1,trk:1,hl:1,cv:2,tip:"迷你專輯：4～7 首歌，概念照至少 2 個版本。"},"正規專輯":{alb:1,trk:1,hl:1,cv:3,tip:"正規專輯：8 首以上，概念照至少 3 個版本。"},"改版專輯":{alb:1,trk:1,hl:1,cv:1,tip:"改版專輯：上一張專輯＋新歌，曲目表把新歌標出來（例：★）。"},"電子專輯":{alb:1,trk:1,hl:1,cv:2,tip:"只有數位版、沒有實體專輯，一樣要曲目表。"}};
const relCfg=rt=>REL_CFG[rt]||{alb:1,trk:0,hl:1,cv:2,tip:""};
const relChips=(cur,act)=>`<div class="chips wrap co-chips">${REL_T.map(c=>`<button class="chip ${cur===c?"on":""}" data-a="${act}" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
const getCbr=()=>(S.get(CBR_KEY,[])||[]).filter(x=>x&&x.id);
const cbrWait=()=>getCbr().filter(x=>x.status==="wait").length;
/* 這團最快哪天可以回歸 */
function cbrMin(gid){ const last=Math.max(0,...grpOccs(gid)); return dayStart(Math.max(Date.now()+PRE_MIN,last?addMon(last,coGap(gid)):0)); }
const cbrMine=gid=>getCbr().filter(x=>x.gid===gid&&x.status==="wait")[0]||null;
const cbrPre=gid=>(getMShow().pre||[]).filter(p=>p.gid===gid&&p.day>Date.now()).sort((a,b)=>a.day-b.day)[0]||null;
/* 藝人 ME 的那一行 */
function cbrRow(mid){ const m=MEMBERS[mid]; if(!m) return ""; const w=cbrMine(m.group), p=cbrPre(m.group);
  return `<button class="list-btn" data-a="cbrAsk">${I.star}申請回歸<span class="r">${typeof hrPaused==="function"&&hrPaused(groupOf(m.group))?`暫停活動中・${mdTxt(hrPaused(groupOf(m.group)))} 恢復`:w?"審核中":p?`${mdTxt(p.day)} 回歸`:""}</span></button>`; }
/* =========================================================
   管理員「補出道資料」：先出道、後補 MV 的團，出道宣傳（預告照、概念照、曲目表、專輯介紹…）後來再補
   ・當作出道那時候發的：照出道日往前排，不會洗到動態最上面
   ・存在 daisuki_dbfill；宣傳來源（promoSrcs）把它當成一筆出道
   ========================================================= */
const DF_KEY="daisuki_dbfill";
const getDf=()=>(S.get(DF_KEY,[])||[]).filter(x=>x&&groupOf(x.gid));
function dfDebutDay(gid){ const db=getDebut().find(x=>x.gid===gid&&x.day&&x.status!=="gone"), t=db?db.day:idTs(gid,/^g/); return t?dayStart(t):0; }   /* 出道日：跟新聞同一個（出道申請排的那天，沒有就用團建立那天），不是 MV 上傳那天 */
const dfMv=gid=>{ const so=dfDebutSong(gid), v=so&&songMv(so); return v&&v.mid?{mid:v.mid,thumb:v.thumb||""}:null; };
function dfDebutSong(gid){ const m=getMShow(), L=[...m.songs,...(m.ended||[])].filter(x=>x.gid===gid).sort((a,b)=>songRel(a)-songRel(b)); return L.find(x=>x.debut)||L[0]||null; }
function dfOpen(gid){ const x=getDf().find(y=>y.gid===gid), so=dfDebutSong(gid), v=so&&songMv(so), day=dfDebutDay(gid)||(so&&songRel(so)?dayStart(songRel(so)):0);
  const fy0=so?JSON.parse(JSON.stringify(fairyClips(so.id)||{})):{};
  ui.dbF={cb:true,fill:true,adm:true,gid,sid:so?so.id:"",base:x?JSON.parse(JSON.stringify(x)):null,title:x?x.title:(so?so.title:""),rtype:x?x.rtype||"":"",date:day?ymdIn(day):"",day,teaser:x?x.teaser||"":"",tx:x?[...(x.teasers||[])]:[],txP:[],mv:v&&v.mid?{mid:v.mid}:null,mvt:x?x.mvt||null:null,pr:{...(x?promoLoad(x.pr):promoLoad(null)),fy:{...fy0,...((x&&x.pr&&x.pr.fy)||{})}},mPrev:"",mtPrev:"",busy:""}; cbrForm(); }
function dfForm(){ const f=ui.dbF, gid=f.gid, G=GROUPS.filter(g=>!g.npc&&dfDebutSong(g.id)&&!getDebut().some(d=>d.gid===g.id&&d.status==="ok"));
  dbPage("補出道資料","cbrDfSave",f,[
    ["藝人","選要補資料的 SOLOIST／團（要先有出道曲）",G.length?`<div class="chips wrap">${G.map(g=>`<button class="chip ${gid===g.id?"on":""}" data-a="cbrDfGid" data-v="${g.id}">${esc(g.name)}</button>`).join("")}</div>`:`<p class="dbx-d">還沒有已經出道的團</p>`],
    ["作品","出道專輯和出道曲。核准後記得到 ME → 專輯・小卡 放公放卡（必放）",dbWorkF(f,"cbTitle","出道曲")],
    ["宣傳素材",`會當作出道那時候發的：照出道日 ${f.day?mdTxt(f.day):""} 往前排，不會出現在動態最上面`,dbPromoF(f,"")],
    ["結尾妖精",(groupOf(gid)||{}).solo?"放一段本人的結尾妖精，每個打歌節目都會播":"每位成員放一段，打歌時每個節目會揭曉",dbFairyF(f)],
    ["一位感言","",dbSpkF(f)],
    ["出道當天","",dbDayF(f,"出道")]]); }
function cbrForm(){ const f=ui.dbF; if(!f||!f.cb) return; if(f.fill) return dfForm(); const gid=f.gid, min=cbrMin(gid); f.tx=f.tx||[]; f.txP=f.txP||[];
  const tp=f.tPrev||f.teaser, t=tp?`<img src="${esc(tp)}" alt="">`:`<b>＋</b>`, vid=(v,pv)=>v?(pv?`<img src="${esc(pv)}" alt=""><i>▶</i>`:`<i>▶</i>`):`<b>＋</b>`;
  const tx=[1,2,3].map(i=>{ const u=f.txP[i-1]||f.tx[i-1]; return `<button class="db-slot t sm" data-a="dbTeaser" data-i="${i}" aria-label="Teaser 照片 ${i+1}">${u?`<img src="${esc(u)}" alt="">`:`<b>＋</b>`}</button>`; }).join("");
  const amin=f.adm?dayStart(grpFresh(gid)?Date.now():Date.now()+PRE_MIN):min; if(!f.date) f.date=ymdIn(f.adm?amin:min);
  dbPage(f.adm?"新增回歸":f.editId?"修改回歸申請":"回歸申請","cbrSend",f,[
    ...(f.adm?[["藝人","要回歸的 SOLOIST／團",`<div class="chips wrap">${GROUPS.filter(g=>!g.npc).map(g=>`<button class="chip ${gid===g.id?"on":""}" data-a="cbrAdmGid" data-v="${g.id}">${esc(g.name)}</button>`).join("")}</div>`]]:[]),
    ["作品","這次回歸的專輯和主打歌。核准後記得到 ME → 專輯・小卡 放公放卡（必放）",dbWorkF(f,"cbTitle","主打歌")],
    ["宣傳排程",f.adm?"儲存後照日期自動發；只有歌名是必填，其他有放才會發":"核准後會照日期自動發；回歸前 7 天開始",dbPromoF(f,`<span class="fs-f-lab">回歸日</span><input id="dbDate" class="a-nick-in" type="date" min="${ymdIn(f.adm?amin:min)}" value="${esc(f.date&&ymdTs(f.date)>=(f.adm?amin:min)?f.date:ymdIn(f.adm?amin:min))}">`)],
    ["結尾妖精","打歌時每週每個節目會揭曉一位",dbFairyF(f)],
    ["一位感言","",dbSpkF(f)],
    ["回歸當天","",dbDayF(f,"回歸")]]); }
const cbrMedia=x=>dbMedia({...x,id:"cbr_"+x.id});
/* 管理員：回歸申請 */
function cbrAdmHtml(){ const L=getCbr().slice().sort((a,b)=>b.ts-a.ts), W=L.filter(x=>x.status==="wait"), H=L.filter(x=>x.status!=="wait");
  const row=x=>{ const g=groupOf(x.gid)||{}, st=x.status==="ok"?["ok",`已排定・${mdTxt(x.day)}`]:x.status==="no"?["no","未通過"]:x.status==="wait"?["wait",`審核中・想在 ${mdTxt(x.day)} 回歸`]:["no","已撤回"], pr=x.pr||{};
    return `<div class="db2"><div class="db2-h"><span class="db-av" style="background:${grad(g.g||0)}">${esc((g.name||"?")[0])}</span><div class="db2-t"><b>${esc(g.name||"")}</b><small>${x.adm?"管理員排定":esc(x.byName||acctUser(x.by))+" 申請"}</small></div><span class="db2-st ${st[0]}">${st[1]}</span></div>
      <div class="db2-i"><span>《${esc(x.title)}》${x.rtype?" "+esc(x.rtype):""}</span>${pr.album?`<span>💿 ${esc(pr.album)}</span>`:""}<span>${coOf(x.gid)||"沒有公司"}</span><span>${ago(x.ts)} ${x.adm?"排定":"申請"}</span></div>
      ${cbrMedia(x)}
      ${x.status==="wait"?`<div class="db2-a"><button class="btn btn-sm btn-soft" data-a="cbrEdit" data-v="${x.id}">修改</button><button class="btn btn-sm btn-soft" data-a="cbrNo" data-v="${x.id}">不核准</button><button class="btn btn-sm btn-main" data-a="cbrOk" data-v="${x.id}">核准</button></div>`:""}</div>`; };
  return `<main class="page">${W.length?`<section class="card">${W.map(row).join("")}</section>`:`<div class="t-empty"><span class="t-empty-ico">${I.star}</span><p>目前沒有申請</p></div>`}${H.length?`<div class="section-h">紀錄</div><section class="card">${H.slice(0,30).map(row).join("")}</section>`:""}${muSchedHtml()}</main>`; }
const cbrEms=gid=>Object.keys(ACCOUNTS).filter(e=>{ const m=MEMBERS[(ACCOUNTS[e]||{}).member]; return m&&m.group===gid; });
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^cbr[A-Z]/.test(t.dataset.a)) return; const a=t.dataset.a, s=session()||{};
  if(a==="cbrAsk"){ const m=MEMBERS[s.member]; if(!m) return; const gid=artGid(s.member), w=cbrMine(gid), p=cbrPre(gid); { const pz=typeof hrPaused==="function"&&hrPaused(groupOf(gid)); if(pz){ toast(`暫停活動中，${mdTxt(pz)} 恢復後才能申請回歸`); return; } }
    if(w){ tieModal("申請回歸",`<span class="info-row"><em>歌名</em>《${esc(w.title)}》${w.rtype?`・${esc(w.rtype)}`:""}</span><span class="info-row"><em>回歸日</em>${mdTxt(w.day)}</span><span class="info-row"><em>狀態</em>審核中</span>${cbrMedia(w)}`,`${w.by===myEmail()?`<button class="t-mbtn" data-a="cbrCancel" data-v="${w.id}">撤回申請</button>`:""}<button class="t-mbtn main" data-a="tCloseLayer">好</button>`); hydrateMedia(layer); return; }
    if(p){ tieModal("回歸",`<span class="info-row"><em>歌名</em>《${esc(p.title)}》</span><span class="info-row"><em>回歸日</em>${mdTxt(p.day)}（D-${dLeft(p.day)}）</span>`,`<button class="t-mbtn main" data-a="tCloseLayer">好</button>`); return; }
    if(!ui.dbF||!ui.dbF.cb||ui.dbF.gid!==gid||ui.dbF.editId) ui.dbF={cb:true,gid,title:"",teaser:"",tPrev:"",mv:null,mPrev:"",busy:""}; cbrForm(); return; }
  if(a==="cbrEdit"){ const x=getCbr().find(y=>y.id===t.dataset.v); if(!x) return; ui.dbF={cb:true,editId:x.id,gid:x.gid,title:x.title,rtype:x.rtype||"",date:ymdIn(x.day),teaser:x.teaser||"",tx:[...(x.teasers||[])],txP:[],mv:x.mv,mvt:x.mvt,pr:promoLoad(x.pr),mPrev:"",mtPrev:"",busy:""}; cbrForm(); return; }
  if(a==="cbrRel"){ dbKeep(); const f=ui.dbF; if(!f) return; f.rtype=f.rtype===t.dataset.v?"":t.dataset.v; cbrForm(); return; }
  if(a==="cbrDfNew"){ if(!isAdminAcct()) return; const g=GROUPS.find(x=>!x.npc&&dfDebutSong(x.id)&&!getDebut().some(d=>d.gid===x.id&&d.status==="ok")); if(!g){ toast("還沒有已經出道的團"); return; } const sg=selfGroup(); dfOpen(sg&&dfDebutSong(sg)&&!getDebut().some(d=>d.gid===sg&&d.status==="ok")?sg:g.id); return; }
  if(a==="cbrDfGid"){ if(ui.dbF&&ui.dbF.fill) dfOpen(t.dataset.v); return; }
  if(a==="cbrDfSave"){ dbKeep(); const f=ui.dbF; if(!f||!f.fill||f.busy) return; const title=String(f.title||"").trim(); if(!title){ toast("請輸入出道曲"); return; } if(!f.day){ toast("找不到出道日"); return; }
    const all=S.get(DF_KEY,[])||[], cur=all.find(x=>x&&x.gid===f.gid), mine={id:"df_"+f.gid,gid:f.gid,title,rtype:f.rtype||"",day:f.day,appr:f.day-PRE_ANN,teaser:f.teaser||"",teasers:(f.tx||[]).filter(Boolean),mvt:f.mvt||null,pr:promoClean(f.pr),ts:Date.now()};
    /* 同團的人一起補：只蓋掉「我這次改過的地方」，別人剛存的不會被我舊的畫面蓋回去 */
    let rec=mine; try{ if(cur){ const b=f.base||{}; rec=hbMerge(b,mine,cur); rec.ts=Date.now(); } }catch(e){ rec=mine; }
    S.set(DF_KEY,[...all.filter(x=>x&&x.gid!==f.gid),rec]);
    try{ const fy=(rec.pr||{}).fy||{}; if(f.sid&&Object.keys(fy).length){ const F=S.get(FAIRY_KEY,{})||{}, k="clip|"+f.sid; F[k]={...(F[k]||{}),...Object.fromEntries(Object.entries(fy).map(([m,r])=>{ const o={...r}; delete o._pv; return [m,o]; }))}; S.set(FAIRY_KEY,F); } }catch(e){}
    ui.dbF=null; layer.innerHTML=""; try{ OFM.t=0; OFS=0; }catch(e){} toast("已補上出道資料"); render(); return; }
  if(a==="cbrAdmNew"){ if(!isAdminAcct()) return; const g0=GROUPS.find(g=>!g.npc); if(!g0){ toast("還沒有藝人"); return; } ui.dbF={cb:true,adm:true,gid:g0.id,title:"",teaser:"",tPrev:"",mv:null,mPrev:"",busy:""}; cbrForm(); return; }
  if(a==="cbrAdmGid"){ dbKeep(); const f=ui.dbF; if(!f||!f.adm) return; f.gid=t.dataset.v; cbrForm(); return; }
  if(a==="cbrSend"&&ui.dbF&&ui.dbF.adm){ dbKeep(); const f=ui.dbF; if(!isAdminAcct()) return; if(f.busy){ toast(f.busy); return; } const ti=(f.title||"").trim(), gid=f.gid, g=groupOf(gid); if(!g){ toast("請選藝人"); return; } if(!ti){ toast("請輸入歌名"); return; }
    const min=dayStart(grpFresh(gid)?Date.now():Date.now()+PRE_MIN); { const d0=ymdTs(f.date); if(!d0||d0<min) f.date=ymdIn(min); } const day=ymdTs(f.date);
    if(!f.teaser&&(f.tx||[]).some(Boolean)){ const i=f.tx.findIndex(Boolean); f.teaser=f.tx[i]; f.tx[i]=null; }
    const L=getCbr(), x={id:"cr"+Date.now(),gid,by:myEmail(),byName:"管理員",title:ti,rtype:f.rtype||"",...(f.au?{au:f.au}:{}),day,teaser:f.teaser||"",teasers:(f.tx||[]).filter(Boolean),mv:f.mv||null,mvt:f.mvt||null,pr:promoClean(f.pr),ts:Date.now(),status:"ok",done:Date.now(),adm:1}; L.push(x); S.set(CBR_KEY,L);
    const ms=getMShow(), p={id:"p"+Date.now(),gid,title:ti,...(x.rtype?{rtype:x.rtype}:{}),...(x.au?{au:x.au}:{}),day,req:x.id,...(x.mv?{mv:x.mv}:{}),...(x.mvt?{mvt:x.mvt}:{}),...(x.teaser?{teaser:x.teaser}:{})}; ms.pre=[...(ms.pre||[]),p]; S.set(K.mshow,ms); if(day-Date.now()<=PRE_ANN){ cbAnn(p); S.set(K.mshow,ms); }
    ui.dbF=null; layer.innerHTML=""; if(typeof preTick==="function") preTick(); render(); toast(`排好了，${mdTxt(day)} 回歸`); return; }
  if(a==="cbrSend"){ dbKeep(); const f=ui.dbF; if(!f||!f.cb) return; if(f.busy){ toast(f.busy); return; } const ti=(f.title||"").trim(), gid=f.gid;
    if(!ti){ toast("請輸入歌名"); return; } if(!f.editId&&banBlock(ti)) return; if(!f.editId&&cbrMine(gid)){ toast("這團已經有一筆在審核了"); return; }
    if(!f.rtype){ toast("請選擇發行型態"); return; } if(!f.mv){ toast("請放上 MV"); return; } if(!f.mvt){ toast("請放上 MV Teaser"); return; } { const pe=promoCheck(f); if(pe){ toast(pe); return; } }
    const min=cbrMin(gid); { const d0=ymdTs(f.date); if(!d0||d0<min) f.date=ymdIn(min); } const day=ymdTs(f.date);
    if(!f.teaser&&(f.tx||[]).some(Boolean)){ const i=f.tx.findIndex(Boolean); f.teaser=f.tx[i]; f.tx[i]=null; }
    if(f.editId){ const L=getCbr(), x=L.find(y=>y.id===f.editId); if(!x) return; Object.assign(x,{title:ti,rtype:f.rtype,day,teaser:f.teaser||"",teasers:(f.tx||[]).filter(Boolean),mv:f.mv,mvt:f.mvt,pr:promoClean(f.pr),edited:Date.now()}); S.set(CBR_KEY,L); ui.dbF=null; layer.innerHTML=""; render(); toast("已修改"); return; }
    const L=getCbr(); L.push({id:"cr"+Date.now(),gid,by:myEmail(),byName:stageNm(s.member),title:ti,rtype:f.rtype,...(f.au?{au:f.au}:{}),day,teaser:f.teaser||"",teasers:(f.tx||[]).filter(Boolean),mv:f.mv,mvt:f.mvt,pr:promoClean(f.pr),ts:Date.now(),status:"wait"}); S.set(CBR_KEY,L);
    ui.dbF=null; layer.innerHTML=""; render(); toast("已送出，等管理員核准"); return; }
  if(a==="cbrCancel"){ const L=getCbr(), x=L.find(y=>y.id===t.dataset.v); if(!x) return; x.status="gone"; S.set(CBR_KEY,L); layer.innerHTML=""; render(); toast("已撤回申請"); return; }
  if(a==="cbrOk"){ const L=getCbr(), x=L.find(y=>y.id===t.dataset.v); if(!x||x.status!=="wait") return; const g=groupOf(x.gid); if(!g){ toast("找不到這個團"); return; }
    const day=Math.max(x.day,dayStart(Date.now()+PRE_MIN)); x.day=day; x.status="ok"; x.done=Date.now(); S.set(CBR_KEY,L);
    const ms=getMShow(), p={id:"p"+Date.now(),gid:x.gid,title:x.title,...(x.rtype?{rtype:x.rtype}:{}),...(x.au?{au:x.au}:{}),day,req:x.id,...(x.mv?{mv:x.mv}:{}),...(x.mvt?{mvt:x.mvt}:{}),...(x.teaser?{teaser:x.teaser}:{})}; ms.pre=[...(ms.pre||[]),p]; S.set(K.mshow,ms); if(day-Date.now()<=PRE_ANN){ cbAnn(p); S.set(K.mshow,ms); }
    cbrEms(x.gid).forEach(e=>feedPush({kind:"core",self:true,text:`🎉 回歸申請通過了！《${x.title}》${mdTxt(day)} 回歸`},"u:"+e)); render(); toast(`已核准，${mdTxt(day)} 回歸`); return; }
  if(a==="cbrNo"){ const L=getCbr(), x=L.find(y=>y.id===t.dataset.v); if(!x) return; ask(`不核准《${x.title}》的回歸申請嗎？`,()=>{ x.status="no"; x.done=Date.now(); S.set(CBR_KEY,L); cbrEms(x.gid).forEach(e=>feedPush({kind:"core",self:true,text:`《${x.title}》的回歸申請沒有通過`},"u:"+e)); render(); }); return; }
});
/* 回歸那天：申請時放的 MV、MV Teaser 放進這團的影音 */
function cbrMvPublish(p){ try{ const g=groupOf(p.gid); if(!g) return; [[p.mv,"MV",`${g.name}｜《${p.title}》MV`],[p.mvt,"MV Teaser",`${g.name}｜《${p.title}》MV Teaser`]].forEach(([v,sec,title])=>{ if(!v||!v.mid) return; const V=S.get(K.vods,[])||[]; if(V.some(y=>y.mid===v.mid)) return;
    const VS=S.get(K.vsec,{})||{}; let s=(VS[p.gid]||[]).find(y=>y.title===sec); if(!s){ s={id:uid("s"),title:sec}; VS[p.gid]=[...(VS[p.gid]||[]),s]; S.set(K.vsec,VS); }
    S.set(K.vods,[...V,{id:uid("v"),gid:p.gid,sec:s.id,title,mid:v.mid,thumb:v.thumb,dur:v.dur||0,ts:Date.now(),views:0}]); }); }catch(e){} }
