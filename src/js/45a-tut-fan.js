/* HAECHU｜新手教學：粉絲（內容、三件事、進度都只屬於粉絲） */
TUT.fan={ name:()=>ME.name, hi:"先做三件事就會玩了",
  tasks:[
    {ic:"heart",n:"追一位藝人",w:"他的動態會出現在首頁",s:"在「探索」找喜歡的按加入",ok:()=>followed().some(g=>groupOf(g)&&grpMembers(g).some(m=>MEMBERS[m]&&!MEMBERS[m].official)),go:()=>{ ui.feedTab="discover"; navRoot("#/fan"); render(); window.scrollTo(0,0); }},
    {ic:"play",n:"看一場重播",w:"先認識他說話的樣子",s:"在「直播」裡點一場",ok:()=>tutGet("fan","rp"),go:()=>{ ui.feedTab="live"; navRoot("#/fan"); render(); window.scrollTo(0,0); }},
    {ic:"card",n:"收第一張小卡",w:"完成前兩件就送你",s:"送你的，現在就能拿",need:"前兩件做完就送你",b:"拿小卡",ok:()=>tutGet("fan","card")||myCardN()>0,go:()=>{ if(tutGet("fan","card")) return; const c=typeof rwPcDraw==="function"?rwPcDraw():""; tutSet("fan","card");
      if(c){ const prev=serIds(c); giveItem([c]); try{ rwPcLog(c,"新手"); }catch(_){} render(); setTimeout(()=>{ try{ openNewCard(c,prev); confetti(innerWidth/2,innerHeight*.4); }catch(_){} },120); toast("第一張小卡收進卡冊了"); }
      else { rwGive("gacha",{why:"新手三件事"}); toast("你追的藝人還沒有小卡，先送你一張小卡單抽券，卡池開放就能抽"); } }}],
  topics:[
    {ic:"heart",n:"動態",h:"#/fan",go:()=>{ ui.feedTab="feed"; },d:"你追的藝人發的動態都在這裡。",steps:[
      ['[data-a="ft"][data-v="feed"]',"動態","你追的藝人發的都在這裡，最新的在最上面。"],
      ['[data-a="ft"][data-v="discover"]',"探索","還沒追的團在這裡，按「加入」就會出現在動態。"],
      ['[data-a="ft"][data-v="live"]',"直播","直播中的從這裡進去，錯過的有重播。"],
      ['[data-a="openNotifs"]',"通知","藝人發文、回你、開直播，這裡會有數字。"]]},
    {ic:"chat",n:"TIE",h:"#/fan?tab=whisper",d:"你跟藝人的一對一聊天室。在 SHOP 買 TIE 券就會出現。",steps:[
      [".t-room","聊天室","每位藝人一間，只有你們兩個。"],
      ['[data-a="goSubs"]',"還沒有 TIE","到 SHOP 買一張 TIE 券就能開始聊。"],
      ['.nav-btn[data-v="whisper"]',"有新訊息","藝人傳來時，這裡會有紅點。"]]},
    {ic:"vote",n:"打歌投票",h:"#/fan/core?p=promo",d:"藝人回歸後會上五個音樂節目，每天都能投票。",steps:[
      [".mu2-wk","這週能不能投","發歌那週是宣傳週，不能投；下一週起連續 4 週可以投。"],
      [".mu3-list","五個節目","每個節目各自排名、各自投。點一下展開排行。"],
      ['[data-a="muVote3"]',"投票","每個節目每天 1 票。最早投的前三位還會拿到公放卡。"],
      ['[data-a="coreTip"]',"完整規則","分數怎麼算都寫在這裡。"]]},
    {ic:"card",n:"小卡",h:"#/fan/core?p=cards",d:"拆專輯、投票、簽售拿到的小卡都收在卡冊。",steps:[
      [".cb-al","卡冊","每張專輯一格，看得到收了幾張、還缺哪幾張。"],
      ['[data-a="goAlbums"]',"還沒有小卡","到 SHOP 買專輯，拆開就有。"],
      ['[data-a="mkOpen"]',"市場","跟其他粉絲用積分買賣，也能貼「我在找」。"]]},
    {ic:"sign",n:"簽售",h:"#/fan/core?p=fsl",d:"有簽售時會出現在這裡。報名後等抽籤，抽中就能跟藝人視訊。",steps:[
      [".fs-card","正在報名的","點進去看時間和名額。"],
      ['[data-a="fsJoin"]',"報名","報名後等抽籤，抽中會收到通知。"]]},
    {ic:"stage",n:"演唱會",h:"#/fan/core?p=concert",d:"演唱會開始時進場，舉起應援棒一起變成燈海。",steps:[
      [".cc2 .xv-hero","下一場","時間到了就能從這裡進場。"]]},
    {ic:"photo",n:"SNS",h:"#/fan/sns",d:"你自己的帳號，可以發照片、追蹤、私訊。",steps:[
      ['[data-a="snCreate"]',"發貼文","選照片、寫幾句話，可以 @ 人。"],
      ['[data-a="snsGo"][data-v="reels"]',"Reels","大家的短影片，上下滑著看。"],
      ['[data-a="snsGo"][data-v="profile"]',"你的檔案","頭貼、簡介、發過的貼文。"],
      ['[data-a="snsExit"]',"離開","從這裡回到 HAECHU。"]]},
    {ic:"bag",n:"SHOP",h:"#/fan?tab=shop",d:"用積分買專輯、TIE 券和周邊。",steps:[
      [".ws-pts","積分","你現在有多少。每個地方都用它買。"],
      [".wsp-pc","商品","專輯、TIE 券、Membership、周邊都在這裡。"]]}]};
window.addEventListener("hashchange",()=>{ try{ if(/^#\/fan\/replay\?id=/.test(location.hash)&&tutGet("fan","on")) tutSet("fan","rp"); }catch(e){} });
