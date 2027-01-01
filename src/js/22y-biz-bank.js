/* HAECHU｜代言品牌和雜誌專訪題庫（1/1 她：列的種類全部都要、要分級、題目要多備）
   ・品牌：都查過真的有韓國偶像代言或合作（她：不能編）；不放酒類
   ・分級：1 新人、2 有名氣、3 當紅。看團現在開得起多大的場館（出道多久＋這週熱度），拿過一位再加一級
   ・題庫：十一類。一次三題、三題不同類，同一團問過的不再問，全部問完才會重來；標 m 的兩人以上才問 */
const CB_AD=[
  ["CU","便利商店廣告：凌晨兩點的宵夜",1,"吃的"],["elite","校服廣告：開學第一天",1,"服飾"],["MEGA MGC COFFEE","咖啡廣告：一人一杯，誰的最大杯",1,"飲料"],["NARANGD","汽水廣告：沒有糖，還是很有精神",1,"飲料"],["YOAJEONG","優格冰淇淋廣告：配料加到看不見冰",1,"吃的"],["Domino's Pizza","披薩廣告：最後一片要猜拳",1,"吃的"],["HAITAI ICE","冰棒廣告：融化之前吃完",1,"吃的"],["SWEETiO","香蕉廣告：早餐只有三分鐘",1,"吃的"],["rolarola","服飾廣告：放學後的約會",1,"服飾"],["EIDER","羽絨外套廣告：等車的十分鐘",1,"服飾"],["PERIPERA","唇釉廣告：出門前照鏡子的最後一眼",1,"美妝"],["fino","護髮膜廣告：回頭那一下",1,"日用"],["꼬순내 지킴이","流浪動物認養廣告：今天一起回家",1,"公益"],
  ["PEPERO","巧克力棒廣告：不敢說的話，先遞一盒",2,"吃的"],["JIN RAMEN","泡麵廣告：等三分鐘，聊三分鐘",2,"吃的"],["BBQ CHICKEN","炸雞廣告：第一口的聲音",2,"吃的"],["McDonald's","漢堡廣告：下班直接開過去",2,"吃的"],["A TWOSOME PLACE","蛋糕廣告：只剩最後一塊",2,"吃的"],["GONG CHA","珍珠奶茶廣告：甜度自己決定",2,"飲料"],["COMPOSE COFFEE","咖啡廣告：練習到半夜，外帶一杯走回宿舍",2,"飲料"],["Sprite","汽水廣告：夏天、頂樓、第一口",2,"飲料"],["POCARI SWEAT","運動飲料廣告：跳到最後一遍",2,"飲料"],["Hapa Kristin","隱形眼鏡廣告：眼睛先說話",2,"美妝"],["AMUSE","腮紅廣告：剛跑完步的臉",2,"美妝"],["Dr.Althea","保養品廣告：卸完妝的樣子",2,"美妝"],["MEDIHEAL","面膜廣告：敷著面膜視訊",2,"日用"],["Matin Kim","服飾廣告：下班路上最想穿的那一件",2,"服飾"],["MLB","帽子廣告：素顏出門的那天",2,"服飾"],["GUESS","牛仔褲廣告：穿了三年還是這條",2,"服飾"],["New Balance","球鞋廣告：下雨也要跑完的那一圈",2,"運動"],["FC MOBILE","手機遊戲廣告：最後一分鐘進球",2,"遊戲"],["CookieRun: Kingdom","手機遊戲廣告：我的餅乾今天很勇敢",2,"遊戲"],["Pokémon GO","手機遊戲廣告：再走一百步就好",2,"遊戲"],["VISIT SEOUL","首爾觀光大使廣告：帶你走我回家的路",2,"旅行"],["WWF","保育廣告：今天幫北極熊過生日",2,"公益"],
  ["SHIN RAMYUN","泡麵廣告：辣到說不出話",3,"吃的"],["Samsung Galaxy","手機廣告：拍下還沒發生的事",3,"3C"],["Beats","耳機廣告：全世界先等我聽完這首",3,"3C"],["Bose","耳機廣告：聽得到音樂，也聽得到你",3,"3C"],["Dyson","吹風機廣告：上台前五分鐘",3,"3C"],["PUBG MOBILE","手機遊戲廣告：活到最後的那個人",3,"遊戲"],["Nike","運動服廣告：第一百次練習",3,"運動"],["Gentle Monster","眼鏡廣告：不笑也很有戲",3,"精品"],["LANVIN","香水廣告：聞到這個味道會想起誰",3,"精品"],["CHANEL","精品廣告：剪掉多餘的",3,"精品"],["DIOR","精品廣告：走進來的那一秒",3,"精品"],["PRADA","精品廣告：不解釋",3,"精品"],["MIU MIU","精品廣告：乖，但不完全",3,"精品"],["CELINE","精品廣告：凌晨的巴黎",3,"精品"],["SAINT LAURENT","精品廣告：全黑",3,"精品"],["LOUIS VUITTON","精品廣告：下一站還沒決定",3,"精品"],["RIMOWA","行李箱廣告：每一道刮痕都去過一個地方",3,"精品"],["Tiffany & Co.","珠寶廣告：送給自己的那一份",3,"精品"],["Cartier","珠寶廣告：戴上就不想拿下來",3,"精品"],["BVLGARI","珠寶廣告：燈關掉還在亮",3,"精品"],["SK-II","保養品廣告：靠近一點看",3,"美妝"],["Sulhwasoo","保養品廣告：慢慢來的美",3,"美妝"],["KOREAN AIR","航空公司廣告：窗邊的位子留給你",3,"旅行"],["LOTTE DUTY FREE","免稅店廣告：登機前最後三十分鐘",3,"旅行"],["VISIT KOREA","韓國觀光大使廣告：來我長大的地方",3,"旅行"],["UNICEF","公益廣告：先喜歡自己",3,"公益"]];
/* 雜誌：每本好幾個拍攝主題，[主題, 先問哪一類] */
const CB_MAGT=[["DAZED KOREA",[["一個人的房間","d"],["凌晨四點","h"],["亂髮","l"],["沒有訊號的地方","i"]]],["W KOREA",[["深夜的首爾","d"],["黑色的花","s"],["鏡子裡的另一個人","h"],["下一幕","i"]]],["ELLE KOREA",[["學生時代","t"],["雨停之後","h"],["一封沒寄的信","p"],["窗邊","d"]]],["VOGUE KOREA",[["歌詞裡的人","c"],["白襯衫","l"],["金色的午後","d"],["站上去之前","s"]]],["Harper's BAZAAR KOREA",[["後台","s"],["最後一班飛機","i"],["絲絨","l"],["十年後","i"]]],["COSMOPOLITAN KOREA",[["放假的一天","d"],["二十四小時","d"],["派對結束以後","x"],["我的包包裡","x"]]],["marie claire KOREA",[["第一次","f"],["海邊的冬天","h"],["媽媽的衣櫃","l"],["散步","d"]]],["Singles",[["現在的我","h"],["搬家第一天","f"],["早餐","d"],["給自己的花","p"]]]];
const BQ={
 c:["{S}公開的前一晚，你在做什麼？","{S}裡你最捨不得哪一段？","{S}是唱給誰聽的？","{S}的哪一句歌詞最像你自己？","{S}如果可以重錄一句，會是哪句？","第一次聽到{S}，你的表情是什麼？","{S}錄音的時候，哪一句錄最多次？","準備{S}的時候，最想放棄的是哪一天？","{MV}MV 裡哪個鏡頭其實拍了很久？","{S}適合在什麼時候聽？","{A}裡，你私心最推哪一首？","{S}的概念，你第一眼喜歡嗎？","如果給{S}換一個名字，你會叫它什麼？","{S}裡你偷偷加了什麼小細節，還沒有人發現？"],
 s:["上台前最後一件事是什麼？","舞台上出過什麼錯，現在想起來還是會笑？","燈亮起來的那一秒，你在想什麼？","下台以後第一句話通常是什麼？","最想再站一次的舞台是哪一個？","哪一個動作練最久？","在台上，你最先找誰的眼睛？","耳機壞掉的時候怎麼辦？","表演完那天晚上睡得著嗎？","看自己的舞台影片，最先看哪裡？","如果下一個舞台什麼都可以用，你要什麼？","有沒有一次，在台上差點哭出來？","上台的自己和平常的自己，差在哪裡？"],
 t:["當練習生最想放棄的是哪一天？","想對那時候的自己說什麼？","以前上課都在想什麼？","練習生的時候，口袋裡最常放什麼？","第一次月評，你表演了什麼？","誰跟你說過一句話，讓你撐下來？","那時候最羨慕誰？","收到出道消息的時候，你人在哪裡？","練習室裡哪個角落是你的位子？","那段時間吃最多的東西是什麼？","有沒有一雙捨不得丟的舞鞋？","如果沒有當藝人，現在在做什麼？"],
 d:["突然多一天假，你會怎麼過？","手機裡最後一張照片是什麼？","半夜睡不著會做什麼？","起床後第一件事是什麼？","最近重複聽哪一首歌？","出門一定要帶什麼？","房間裡最亂的是哪裡？","最近學會煮什麼？","外送都點什麼？","一個人的時候會自言自語嗎？說什麼？","最近一次大笑是因為什麼？","天氣很好的日子，你會去哪裡？","睡前最後看的是什麼？","搭車的時候你坐哪一邊？","最近收到最沒用、但很喜歡的東西是什麼？"],
 h:["最近哭是因為什麼？","最近學會拒絕什麼？","現在的你，最喜歡自己哪一點？","緊張的時候，你都怎麼騙自己？","什麼話聽了會記很久？","你最怕別人誤會你什麼？","有沒有一件事，到現在才敢說？","累的時候，誰看得出來？","最近一次覺得自己長大了，是什麼時候？","如果可以跟一年前的自己說一句話？","你怎麼跟自己和好？","什麼時候會想關掉手機？","現在心裡最放不下的是什麼？","被稱讚的時候，你真的會相信嗎？"],
 m:["誰最會照顧大家？舉一個例子。","團員不知道的你是什麼樣子？","誰最常讓大家等？","半夜餓了會去敲誰的門？","吵架都怎麼和好？","團員說過最好笑的一句話是什麼？","如果跟一位團員交換一天，你選誰？","團員身上你最想偷走什麼？","誰的手機鈴聲最吵？","第一次見到團員，你在想什麼？","大家一起哭的是哪一天？","宿舍裡誰的東西最多？","最近哪位團員讓你覺得很帥？","跟哪位團員單獨待在一起，不說話也不尷尬？"],
 f:["第一次站上舞台，記得什麼？","第一筆收入拿去做什麼？","還有什麼第一次想試？","第一次在路上聽到自己的歌是在哪裡？","第一次被認出來的時候，你做了什麼？","第一次一個人旅行想去哪？","第一次練到天亮是為了什麼？","第一次跟粉絲說話，說了什麼？","第一次看到自己的應援棒是什麼感覺？","第一個誇你會唱歌的人是誰？"],
 p:["最近收到最喜歡的一封信寫了什麼？","在台上看過最難忘的應援板寫什麼？","想對粉絲說，但一直沒說的話？","粉絲幫你取的綽號，你最喜歡哪一個？","如果可以幫粉絲做一件事，你想做什麼？","粉絲教會你什麼？","最想帶粉絲去哪裡？","如果今天換你當粉絲，你會怎麼追自己？","什麼時候會特別想見粉絲？","粉絲最常擔心你什麼？你想怎麼回答？","最想跟粉絲一起過哪個節日？"],
 i:["五年後想在哪裡醒來？","如果可以暫停時間一小時，你會做什麼？","給你一張去哪裡都可以的機票，你去哪？","如果你的人生是一部電影，現在演到哪裡？","明天開始可以會一種新的語言，你選什麼？","如果可以跟任何一位歌手合唱，你想找誰？","三十歲的你，會怎麼看現在的你？","可以隱形一天，你想去看什麼？","如果要開一家店，賣什麼？","你希望別人十年後怎麼介紹你？","如果可以把今天存起來，你會在什麼時候打開？","世界上只剩一首歌，你留哪一首？"],
 x:["包包裡最奇怪的東西是什麼？","最近花錢買了什麼不後悔？","吃什麼都可以，但絕對不吃什麼？","手機電量剩百分之五，你會打給誰？","你最會模仿誰？","最沒有人相信、但是真的的一件事？","如果有一個沒用的超能力，你要什麼？","最想在凌晨吃的東西是什麼？","你的搜尋紀錄最後三個是什麼？","迷路的時候，你問人還是硬走？","最近在哪裡輸了一場猜拳？","剪刀石頭布，你第一個出什麼？","一句話形容昨天。"],
 l:["衣櫃裡穿最多次的是哪一件？","有沒有一件買了從來沒穿的衣服？","頭髮換過最喜歡的顏色是哪一次？","出門前猶豫最久的是什麼？","身上哪一樣東西有故事？","素顏的時候，你最在意哪裡？","最想再穿一次的舞台服是哪一套？","你偷穿過誰的衣服？","今天這套，你自己挑了哪一樣？","香水只在什麼時候噴？","你覺得自己適合什麼顏色？誰說的？","如果只能留一雙鞋？"]};
const BQ_N=Object.values(BQ).reduce((n,x)=>n+x.length,0);
/* 抽三題：第一題照拍攝主題，其他兩題換別類；used＝這團問過的 */
function bzQs(mids,first,n=3,skip=[]){ const F0=bzFact((mids||[])[0]), TX=k=>BQ[k].map(x=>bzFill(x,F0)).filter(Boolean), g=(MEMBERS[(mids||[])[0]]||{}).group, used=new Set(skip), sh=L=>L.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); bzAll().forEach(b=>{ if(b.type==="mag"&&g&&(b.mids||[]).some(m=>(MEMBERS[m]||{}).group===g)) (b.qs||[]).forEach(q=>used.add(q)); });
  const grp=(mids||[]).length>1, K=sh(Object.keys(BQ).filter(k=>k!=="m"||grp)), ord=[...new Set([first&&BQ[first]?first:"",...(grp&&Math.random()<.7?["m"]:[]),...K].filter(Boolean))], out=[]; for(const k of ord){ if(out.length>=n) break; const q=sh(TX(k).filter(x=>!used.has(x)))[0]; if(q) out.push(q); } for(const k of ord){ if(out.length>=n) break; const q=sh(TX(k).filter(x=>!out.includes(x)&&!skip.includes(x)))[0]; if(q) out.push(q); } return out; }
const bzMagOf=(name,mids)=>{ const x=CB_MAGT.find(m=>m[0]===name); if(!x) return null; const c=x[1][Math.random()*x[1].length|0]; return {name:x[0],concept:c[0],qs:bzQs(mids,c[1])}; };
/* ---------- 看是誰才出題（1/1 她：偵測帳號，給對應的問題）----------
   ・只用 App 裡真的有的紀錄：發過的歌和專輯、出道日、一位、演唱會、綜藝、廣告、簽售、公開貼文、生日、團員。沒有那項紀錄就不會問那一題
   ・藝人按「接下」的時候出題，每位成員的題目不一樣，存在 b.qm[成員]；管理員自己寫題目的邀約照管理員寫的 */
const bzDay=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
function bzFact(mid,at){ const m=MEMBERS[mid], gid=m&&m.group, g=gid&&groupOf(gid); if(!g) return {}; const n=at||Date.now(), t=s=>`《${String(s||"").trim()}》`; let W={songs:[],cc:[],wins:{}}; try{ W=wkAuto(gid); }catch(e){}
  const songs=W.songs.filter(s=>String(s.title||"").trim()&&!/^出道$/.test(String(s.title).trim())&&(+songRel(s)||0)<=n+7*864e5), s=songs[songs.length-1], F={mid,gid,songs:songs.map(x=>t(x.title)),S:s?t(s.title):"",MV:"",A:""};
  if(s){ try{ const mv=songMv(s); if(s.mv||mv&&String(mv.title||"").includes(s.title)) F.MV=t(s.title); }catch(e){} try{ const a=wkSongRel(s).album; if(a) F.A=t(a); }catch(e){} }
  try{ const d=getDebut().filter(x=>x.gid===gid&&x.status==="ok"&&x.day&&x.day<=n).sort((a,b)=>a.day-b.day)[0]; F.debut=d?d.day:0; }catch(e){}
  try{ const o=Object.fromEntries(songs.map(x=>[x.id,x])); F.wins=Object.keys(getMShow().wins||{}).sort().flatMap(w=>Object.entries(getMShow().wins[w]||{}).filter(x=>o[x[1]]).map(x=>({s:t(o[x[1]].title),sh:(SHOWS.find(y=>y.id===x[0])||{}).name||""}))); }catch(e){ F.wins=[]; }
  try{ F.cc=W.cc.slice(-2).map(c=>t(c.title)); }catch(e){} try{ F.vs=[...new Set(vsAll().filter(e=>(e.mids||[]).includes(mid)&&e.st==="done"&&!e.demo&&!/^demo/.test(String(e.id))).map(e=>t(VSHOW[e.show].name)))]; }catch(e){}
  try{ F.ad=[...new Set(bzAll().filter(b=>b.type==="ad"&&bzOut(b)&&!/^demo_/.test(String(b.id))&&((b.ans||{})[mid]||{}).img).map(b=>b.name))]; }catch(e){} try{ F.fs=fsAll().filter(e=>e.gid===gid&&(e.endTs||e.ended)&&(e.endTs||0)<n).length; }catch(e){}
  try{ const p=getPosts().filter(p=>p.member===mid&&p.ts>n-30*864e5&&p.ts<n&&p.media&&!p.vis).sort((a,b)=>b.ts-a.ts)[0]; F.post=p?bzDay(p.ts):""; }catch(e){}
  try{ const b=/^(\d+)-(\d+)$/.exec((S.get(K.bdays,{})||{})[mid]||""); if(b){ let d=new Date(new Date(n).getFullYear(),b[1]-1,+b[2]).getTime(); if(d<n-864e5) d=new Date(new Date(n).getFullYear()+1,b[1]-1,+b[2]).getTime(); F.bd=Math.ceil((d-n)/864e5); } }catch(e){}
  F.mates=groupArtists(gid).filter(x=>x!==mid).map(vsName); return F; }
const bzFill=(q,F)=>{ let ok=1; const r=q.replace(/\{(\w+)\}/g,(_,k)=>{ const v=(F||{})[k]; if(!v) ok=0; return v||""; }).replace("》MV","》的 MV"); return ok?r:""; };
/* 照這個人的紀錄出的題，分成幾類，一次一類只拿一題 */
function bzOwnQ(F){ const Q={}, one=F.songs||[], L=(k,...x)=>{ Q[k]=(Q[k]||[]).concat(x.filter(Boolean)); }, n=Date.now();
  if(F.S) L("song",...BQ.c.map(x=>bzFill(x,F)));
  if(one.length>1){ const a=one[0], z=one[one.length-1], o=one[one.length-2]; L("songs",`從${a}到${z}，你覺得自己變最多的是哪裡？`,`${a}和${z}，哪一首更像你？`,`現在再唱一次${a}，會有什麼不一樣？`,o!==a&&`${o}和${z}連續準備，哪一次比較累？`); }
  if(F.debut){ const d=Math.floor((n-F.debut)/864e5)+1; L("debut",`${bzDay(F.debut)} 出道那天，你記得最清楚的是什麼？`,d>=14&&`出道第 ${d} 天了，跟第一天比，哪裡不一樣？`,`出道那天晚上，你傳訊息給誰？`); }
  const W=F.wins||[]; if(W.length){ const w=W[W.length-1], f=W[0]; L("win",`${w.s}在 ${w.sh} 拿到一位，喊到名字的那一秒你在想什麼？`,`第一次拿一位是${f.s}，那天晚餐吃什麼？`,W.length>1&&`拿過 ${W.length} 次一位，最難忘的是哪一次？`); }
  (F.cc||[]).forEach(c=>L("cc",`${c}演唱會結束那天，回到休息室第一件事是什麼？`,`${c}演唱會，最想再來一次的是哪一段？`,`在${c}演唱會的舞台上，你看到了什麼？`));
  (F.vs||[]).forEach(v=>L("vs",`上${v}的時候，鏡頭沒拍到的是什麼？`,`${v}錄影那天，誰最好笑？`,`如果再上一次${v}，你要跟誰一隊？`));
  (F.ad||[]).forEach(b=>L("ad",`幫 ${b} 拍廣告那天，哪一幕重拍最多次？`,`拍完 ${b} 的廣告，第一個傳給誰看？`));
  if(F.fs) L("fs","簽售會上，哪一位粉絲說的話你到現在還記得？","簽售會上，粉絲問過你最難回答的問題是什麼？");
  if(F.post) L("post",`你 ${F.post} 發的那張照片，拍的時候在想什麼？`,`你 ${F.post} 發的那張照片，旁邊其實還有什麼？`);
  if(F.bd<=30) L("bd",F.bd<=0?"今天生日，想怎麼過？":`再 ${F.bd} 天就是你的生日，想怎麼過？`,"今年生日，你想許什麼願？");
  (F.mates||[]).forEach(x=>L("mate",`${x} 最近做了什麼，讓你覺得很可愛？`,`如果跟 ${x} 交換一天，你最想做什麼？`,`你覺得 ${x} 最厲害的是什麼？`,`第一次見到 ${x} 的時候，你在想什麼？`,`${x} 身上，你最想學的是什麼？`));
  return Q; }
/* 這位成員的三題：一題照拍攝主題、兩題問他自己的事；紀錄不夠就用一般題補 */
function bzQMake(b,mid){ const F=bzFact(mid), sh=L=>L.map(x=>[Math.random(),x]).sort((a,c)=>a[0]-c[0]).map(x=>x[1]), used=new Set(); bzAll().forEach(x=>{ if(x.type!=="mag") return; if((x.mids||[]).includes(mid)) bzQOf(x,mid).forEach(q=>used.add(q)); if(x.id===b.id) Object.values(x.qm||{}).forEach(l=>l.forEach(q=>used.add(q))); });
  const Q=bzOwnQ(F), ks=sh(Object.keys(Q).filter(k=>k!=="song")), out=[], add=L=>{ const q=sh(L.filter(x=>!used.has(x)&&!out.includes(x)))[0]; if(q) out.push(q); return !!q; };
  const fk=((CB_MAGT.find(x=>x[0]===b.name)||[0,[]])[1].find(x=>x[0]===b.concept)||[])[1]||"d"; add(BQ[fk].map(x=>bzFill(x,F)).filter(Boolean)); if(Q.song) add(Q.song); for(const k of ks){ if(out.length>=3) break; add(Q[k]); }
  if(out.length<3) out.push(...bzQs([mid],"",3-out.length,[...used,...out])); return [out[0],...sh(out.slice(1))]; }
/* 看這位成員要答哪幾題：有專屬的用專屬的；以前發的照原題，只把「這首歌」「這張專輯」換成歌名，不然不知道在問哪一首 */
function bzQOf(b,mid){ if(b&&b.qm&&Array.isArray(b.qm[mid])) return b.qm[mid]; const qs=(b&&b.qs)||[]; if(!qs.some(q=>/這首歌|這張專輯|這次回歸|這次的概念|這次你偷偷|^收錄曲裡|^MV 裡/.test(q))) return qs; const F=bzFact(mid,b.ts), s=F.S; if(!s) return qs;
  return qs.map(q=>BQ_OLD.has(q)?q.replace("這張專輯裡",(F.A||s)+"裡").replace("這首歌",s).replace("這次回歸",s+"的回歸").replace("這次的概念",s+"的概念").replace("這次你偷偷",s+"裡你偷偷").replace(/^收錄曲裡/,(F.A||s)+"的收錄曲裡").replace(/^MV 裡/,s+"的 MV 裡"):q); }
/* 接下邀約的那一刻出題；已經有題目、已經交件、管理員自己寫題目的不動 */
function bzQSet(b,mid){ try{ if(b.type!=="mag"||!b.cb||(b.qm&&b.qm[mid])||((b.ans||{})[mid]||{}).img) return; const q=bzQMake(b,mid); if(q.length>=3) b.qm={...(b.qm||{}),[mid]:q}; }catch(e){} }
const BQ_OLD=new Set(["這張專輯裡你最捨不得哪一段？","這首歌是唱給誰聽的？","第一次聽到這首歌，你的表情是什麼？","準備這次回歸，最想放棄的是哪一天？","MV 裡哪個鏡頭其實拍了很久？","這首歌適合在什麼時候聽？","收錄曲裡，你私心最推哪一首？","這次的概念，你第一眼喜歡嗎？","如果給這首歌換一個名字，你會叫它什麼？","這次你偷偷加了什麼小細節，還沒有人發現？"]);
/* ---------- 名氣分級 ---------- */
const CB_TN=["","新人","有名氣","當紅"];
function cbTier(gid){ try{ const z=ccSizeNow(gid), m=getMShow(), sid=new Set([...m.songs,...(m.ended||[])].filter(s=>s.gid===gid).map(s=>s.id)), won=Object.values(m.wins||{}).some(w=>Object.values(w||{}).some(s=>sid.has(s))); return Math.max(1,Math.min(3,(z>=3?3:z)+(won&&z<3?1:0))); }catch(e){ return 1; } }
/* 挑品牌：自己這一級最多，偶爾低一級；這團接過的不再來，同一種類也不連兩次 */
function cbAdPick(gid){ const t=cbTier(gid), mine=bzAll().filter(b=>b.type==="ad"&&(b.mids||[]).some(m=>(MEMBERS[m]||{}).group===gid)), had=new Set(mine.map(b=>b.name)), lastC=(CB_AD.find(x=>mine[0]&&x[0]===mine[0].name)||[])[3], rec=new Set(bzAll().slice(0,12).map(b=>b.name)), HA=ambHold(), mineA=b=>b.mids.some(m=>(MEMBERS[m]||{}).group===gid), no=new Set(HA.map(b=>b.name)), noC=new Set(HA.filter(mineA).map(b=>(CB_AD.find(x=>x[0]===b.name)||[])[3])), L0=CB_AD.filter(x=>x[2]===t||x[2]===t-1), L1=L0.filter(x=>!no.has(x[0])&&!noC.has(x[3])), L=L1.length?L1:L0, W=x=>(x[2]===t?4:1)*(rec.has(x[0])?.15:1)*(x[3]===lastC?.2:1), P=L.filter(x=>!had.has(x[0])), C=P.length?P:L; let r=Math.random()*C.reduce((n,x)=>n+W(x),0); for(const x of C){ r-=W(x); if(r<=0) return x; } return C[0]; }
