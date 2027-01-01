/* HAECHU｜新手教學：藝人（內容、三件事、進度都只屬於藝人） */
TUT.artist={ name:()=>{ const s=session()||{}; return MEMBERS[s.member]?artName(s.member,"feed"):""; }, hi:"出道後先做這三件事",
  tasks:[
    {ic:"pen",n:"發第一則動態",w:"粉絲會收到通知",s:"寫一句話也可以",ok:()=>{ const m=(session()||{}).member; return (S.get(K.posts,[])||[]).some(p=>p.member===m); },go:()=>navTo("#/artist/write?p=all")},
    {ic:"chat",n:"傳第一則 TIE",w:"打 @@@ 會變成每個人的名字",s:"打 @@@ 會變成每個人的名字",ok:()=>{ const m=(session()||{}).member; return (S.get(K.whispers,[])||[]).some(w=>w.member===m&&w.from==="artist"); },go:()=>navRoot("#/artist?tab=whisper")},
    {ic:"live",n:"開第一場直播",w:"用打字跟粉絲聊天",s:"用打字跟粉絲聊天",ok:()=>{ const m=(session()||{}).member; return (getLives()||[]).some(l=>l.member===m); },go:()=>navRoot("#/artist?tab=live")}],
  topics:[
    {ic:"heart",n:"個人頁",h:"#/artist?tab=home",d:"粉絲點你的名字時看到的就是這一頁。",steps:[
      [".ap2-hero","你的個人頁","粉絲點你的名字時看到的就是這裡。"],
      [".ap2-fo","編輯","背景、頭貼、名字、簡介都在這裡改。"],
      [".art-fab","發表","貼文、只給 Membership 看的、要猜密碼的，都從這裡。"]]},
    {ic:"pen",n:"發動態",h:"#/artist/write?p=all",d:"寫好按發布，粉絲會收到通知。",steps:[
      ['.aw-ic[aria-label="加入照片或影片"]',"照片、影片","最多四張照片，或一支影片。"],
      ['[data-a="pollNew"]',"票選","出一題讓粉絲投。"],
      ['[data-a="publish"],#pubBtn',"發布","發出去，粉絲就會收到通知。"]]},
    {ic:"chat",n:"TIE",h:"#/artist?tab=whisper",d:"傳一則，所有訂閱你的粉絲都會收到。",steps:[
      ["#win","傳訊息","所有訂閱你的粉絲都會收到。"],
      [".t-nick","@@@","打這個，每個人看到的都是自己的名字。"],
      [".t-plus","照片、語音","也可以傳照片或錄一段話。"],
      [".t-dots","選單","TIE 的頭貼、名字、歡迎語在這裡改。"]]},
    {ic:"live",n:"直播",h:"#/artist?tab=live",d:"用打字直播，粉絲的留言會出現在旁邊。",steps:[
      ["#ltitle","標題","幫這場取個名字。"],
      ['[data-a="bgmOpen"]',"背景音樂","先放幾首歌，開播後粉絲會一起聽到。"],
      ['[data-a="startLive"]',"開始直播","開播後點粉絲的留言就能回他。"]]},
    {ic:"work",n:"FOC",h:"#/artist?tab=foc",d:"打歌、簽售、演唱會、綜藝、代言都在這裡。",steps:[
      [".foc-now,.mu4-card","你的打歌","名次、冷卻期、回歸倒數都看這裡。"],
      ['[data-a="focGo"][data-v="biz"]',"代言・雜誌","廣告和畫報的邀請。"],
      ['[data-a="focGo"][data-v="show"]',"綜藝","輪到你的時候會提醒。"],
      ['[data-a="focGo"][data-v="concert"]',"演唱會","排歌單、開演。"]]},
    {ic:"stage",n:"回歸",h:"#/artist?tab=me",d:"在 ME 申請回歸，送出後等公司審核。",steps:[
      ['[data-a="cbrAsk"]',"申請回歸","填歌名、日期，放 Teaser 和 MV，送給公司審核。"]]}]};
