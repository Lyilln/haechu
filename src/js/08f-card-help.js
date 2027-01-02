/* ===== 12/19 她：「我的小卡」每一頁右上角放一個 i，點了用最白話的方式把那一頁從頭講到尾（不能簡短，要當大家完全不懂） ===== */
const CM_HELP={
cl:{t:"COLLECTION 是什麼？",s:[
 ["一句話","COLLECTION 就是你「平常做的小卡」。每個月一期，像雜誌一樣：12 月出的叫 Vol.1（12 月號），1 月出的叫 Vol.2（1 月號），以此類推。"],
 ["粉絲怎麼拿到","粉絲沒辦法指定要哪一張，只能「抽」：<br>・用「小卡單抽券」抽（活動送的券）<br>・2027 年 2 月起，SHOP 會賣「卡包」，一包 500 積分、隨機 3 張<br>所以你放的卡越好看，粉絲越想抽。"],
 ["你要做什麼（照順序）","1. 上面確認現在是哪一期（例如「Vol.1・12 月號」）<br>2. 按「＋ 新增一張」<br>3. 下面會滑出一張設定卡，點「正面」放照片（一定要放，不放粉絲抽不到）<br>4. 點「背面」放卡背（不放就用預設的卡背）<br>5. 選照片類型、稀有度（下面有解釋）<br>6. 完成。這張卡馬上就會進到可以抽的卡池"],
 ["「這期還能放 3 張＋HIDDEN 1」是什麼意思","每個人每一期最多可以放：<br>・一般卡＋SPECIAL 卡，加起來 3 張<br>・HIDDEN 卡 1 張<br>右上角會一直告訴你還剩幾張。放滿了，「＋ 新增一張」就會消失。"],
 ["照片類型（SELFIE／BEHIND／DAILY／CONCEPT）","只是幫卡分類，寫在卡上給粉絲看，不影響好不好抽：<br>・SELFIE：自拍<br>・BEHIND：幕後花絮、後台<br>・DAILY：日常生活照<br>・CONCEPT：概念照、像畫報那種"],
 ["稀有度（一般／SPECIAL／HIDDEN）","決定這張卡「多難抽到」：<br>・一般：最好抽到<br>・SPECIAL EDITION：比較難抽到<br>・HIDDEN CARD：最難抽到，而且粉絲抽到之前看不到卡面長怎樣<br>抽中 COLLECTION 的時候：一般 80%、SPECIAL 17%、HIDDEN 3%。"],
 ["什麼時候關","每個月最後一天晚上 12 點，這一期就關了。關了以後：<br>・粉絲抽不到這一期的卡了<br>・已經抽到的粉絲，卡會一直留著，不會不見<br>・這一期會跑到下面的「ARCHIVE」（檔案庫）<br>隔天就是新的一期，你又可以放新的 3＋1 張。"],
 ["卡包（2027/2/1 起）","每個月 1 號，你們團這一期的卡放滿 3 張以上，官方 SNS 就會自動發卡包公告、出一篇新聞，晚上 8 點在你們團的 SHOP 開賣。<br>沒放滿 3 張，就不會有公告、也不會開賣。<br>第一次開賣（2 月號）會多放 Vol.1、Vol.2 裡沒有任何人抽到過的 HIDDEN，只有這一次。<br>所以記得每個月初就放好。"],
 ["注意","・正面放了照片的卡不能刪掉（可能已經有粉絲抽到了）。放之前想清楚。<br>・照片可以換，換了以後粉絲手上那張也會一起換成新的。<br>・傳照片時要等到跳出「照片上傳好了，大家都看得到」才算好。如果跳的是「還沒傳上雲端」，就先不要關 App，等它自己傳完。"]]},
ch:{t:"CHAPTER 是什麼？",s:[
 ["一句話","CHAPTER 是「回歸限定卡」。你們每發一首新歌（回歸一次），就會自動開一章（CHAPTER），只有這次回歸期間抽得到。"],
 ["什麼時候開、什麼時候關","・發新歌（MV 公開）那一週是宣傳週，CHAPTER 自動打開<br>・接下來 4 個打歌週，都還開著<br>・打歌期結束，這一章就關了，跑到下面的「ARCHIVE」<br>沒有在回歸的時候，這一頁會寫「現在沒有回歸」，這是正常的。"],
 ["粉絲怎麼拿到","跟 COLLECTION 放在一起抽（用小卡單抽券，或之後的卡包）。不會另外佔機率，就是讓那段時間的卡池多了你們這次回歸的卡。"],
 ["你要做什麼","1. 回歸的時候打開這一頁<br>2. 按「＋ 新增一張」<br>3. 放正面照片（必放）、卡背（可以不放）<br>4. 選類型、稀有度<br>建議放跟這首歌有關的照片：MV 截圖、概念照、打歌服、後台。"],
 ["可以放幾張","每個人每一章：一般＋SPECIAL 最多 3 張、HIDDEN 最多 1 張。右上角會顯示還剩幾張。"],
 ["稀有度","跟 COLLECTION 一樣：一般最好抽，SPECIAL 比較難，HIDDEN 最難而且抽到前看不到卡面。"],
 ["注意","・正面放了照片的卡不能刪掉。<br>・關掉以後粉絲手上的卡照樣保留。"]]},
ss:{t:"SEASON 是什麼？",s:[
 ["一句話","SEASON 是「季節限定卡」。一年分四季，每一季有自己的卡，季節過了就抽不到。"],
 ["四季怎麼分","・WINTER（冬）：12 月、1 月、2 月<br>・SPRING（春）：3、4、5 月<br>・SUMMER（夏）：6、7、8 月<br>・AUTUMN（秋）：9、10、11 月<br>換季是自動的，你不用做什麼。"],
 ["現在這季：2026 WINTER SEASON","原本叫「聖誕限定」的卡，現在改名叫「2026 冬季限定（2026 WINTER SEASON）」，開到 2027 年 2 月 28 日。<br>以前放的卡都還在，粉絲抽到的卡也不會亂，只是名字換了。"],
 ["「聖誕」標記","冬季的卡可以標「聖誕」。標了「聖誕」的卡只抽到 12 月 26 日，之後就抽不到了（因為聖誕節過了）。沒標的冬季卡可以抽到 2 月底。"],
 ["粉絲怎麼拿到","用小卡單抽券抽。抽中季節限定的機率是 15%。"],
 ["你要做什麼","1. 按「＋ 新增一張」<br>2. 放正面照片（必放）、卡背（可以不放）<br>3. 想要的話標「聖誕」<br>建議放有季節感的照片：冬天就圍巾、雪、聖誕帽；夏天就海邊、清涼的。"],
 ["可以放幾張","每個人每一季最多 2 張。以前已經放超過 2 張的不會被刪，只是不能再加。"],
 ["注意","・正面放了照片的卡不能刪掉。<br>・季節過了會跑到下面的「ARCHIVE」，粉絲手上的卡照常保留。"]]},
lk:{t:"LUCKY 是什麼？",s:[
 ["一句話","BIRTHDAY LUCKY CARD 是「生日幸運卡」。每位成員每年一張，只有在你生日那天，到你的生日咖啡廳打卡的粉絲才拿得到。"],
 ["粉絲怎麼拿到","・你生日當天，粉絲到你的生日咖啡廳「來店打卡」<br>・打卡的粉絲會拿到這張卡<br>・每位粉絲每年只能拿一張<br>・這張卡不會出現在抽卡裡，錯過生日當天就拿不到了"],
 ["你要做什麼","1. 點你自己那一格<br>2. 放正面照片（必放）、卡背（可以不放）<br>3. 要在生日之前放好！生日當天才放，前面來打卡的粉絲會拿到沒有照片的卡<br>建議放特別一點的照片，例如拿著生日蛋糕、寫一句謝謝的話。"],
 ["一年一張","每年會有新的一張（格子下面寫的年份）。去年的那張會留著，粉絲手上的也會留著。"]]},
sk:{t:"手燈卡是什麼？",s:[
 ["一句話","手燈卡是附在「官方應援棒」盒子裡的小卡。粉絲買了應援棒、拆開盒子就會拿到一張。"],
 ["粉絲怎麼拿到","・在 SHOP 買應援棒，拆盒時拿到<br>・SOLO 拿到你本人的卡<br>・團體是隨機一位成員<br>・一支應援棒只附一張，Membership 附贈的應援棒沒有盒子，不會附"],
 ["你要做什麼","點自己那一格，放正面照片（必放）、卡背（可以不放）。建議放拿著應援棒的照片。"],
 ["還沒放會怎樣","粉絲拆盒時卡的位置會是空的。你放好以後，他們在 ME 的應援棒那裡可以補領。"]]},
mc:{t:"公放卡是什麼？",s:[
 ["一句話","公放卡是「打歌節目卡」。粉絲在打歌節目幫你們投票，最快投的幾位會拿到。現實裡就是去打歌節目現場（公開放送）才拿得到的卡。"],
 ["粉絲怎麼拿到","・你們出道或回歸後的「第一個打歌週」才發<br>・每個打歌節目，最先投票的 3 位粉絲各拿 1 張<br>・同一位粉絲同一個節目只拿 1 張<br>・卡上有編號（0001～0015），是隨機給的"],
 ["你要做什麼（這頁是「必放」）","1. 上面有一排節目名稱，一個一個點<br>2. 每個節目，每個人都要放一張正面照片<br>3. 卡背可以不放（不放就用預設卡背）<br>4. 每個節目都放好，上面會變成「✓ 已放好」<br>建議放打歌服、節目後台的照片。"],
 ["沒放會怎樣","還沒放的節目，粉絲會先拿到你們之前放的那一款；你補放之後會自動換成新的。但還是盡量在回歸前放好。"],
 ["注意","・每個節目是不同的一款卡，粉絲會想集滿。<br>・傳照片要等到跳「大家都看得到」才算好。"]]},
al:{t:"專輯是什麼？",s:[
 ["一句話","這一頁管的是「實體專輯」和專輯裡附的小卡。現實裡買專輯，拆開會隨機附幾張小卡，這裡就是在設定那些卡。"],
 ["什麼時候需要","有出實體專輯才需要。沒有出專輯的話，這頁不用管。"],
 ["粉絲怎麼拿到","粉絲在 SHOP 買你們的專輯，拆開時隨機拿到這張專輯的小卡。另外小卡單抽券也抽得到專輯小卡（機率 25%）。"],
 ["你要做什麼","1. 按「＋ 新增專輯」或是點已經有的專輯「編輯」<br>2. 放專輯封面、版本<br>3. 每個成員的小卡放正面照片、卡背<br>4. 可以設哪幾張是「貴卡」：比較難拆到（是一般卡的四分之一），還能加特效（珠光／流光）"],
 ["注意","・專輯刪掉之前想清楚，已經買的粉絲還是會有。<br>・傳照片要等到跳「大家都看得到」才算好。"]]}};
const CM_HELP_ALL=["每張卡都可以設的東西（點一張卡，下面滑出來那張）",
 "・正面：卡的照片，一定要放，不放就抽不到<br>・背面：卡背，可以不放<br>・SIGNATURE：照片上有你的親筆簽名，就打開它，卡上會寫「SIGNATURE」（App 看不出照片上有沒有簽名，所以要你自己標）<br>・動態：可以放影片或 GIF，這張就會變成光柵卡，粉絲長按會動<br>・看效果：先看粉絲看到的樣子<br>・下面一排成員名字：只看某一個人的卡"];
function cmHelp(tab){ const h=CM_HELP[tab]||CM_HELP.cl, o=document.createElement("div"); o.className="km-hp"; o.setAttribute("role","dialog"); o.setAttribute("aria-label",h.t);
  o.innerHTML=`<i class="km-dim" data-x="1"></i><div class="km-hps"><i class="km-gr" aria-hidden="true"></i><header><b>${h.t}</b><button class="km-hpx" data-x="1" aria-label="關閉">${I.x||"×"}</button></header>
    <div class="km-hpb">${h.s.map(([a,b])=>`<section><h3>${a}</h3><p>${b}</p></section>`).join("")}${tab!=="al"?`<section class="all"><h3>${CM_HELP_ALL[0]}</h3><p>${CM_HELP_ALL[1]}</p></section>`:""}</div>
    <button class="km-hpok" data-x="1">我看懂了</button></div>`;
  o.addEventListener("click",e=>{ if(e.target.closest("[data-x]")){ o.classList.add("out"); setTimeout(()=>o.remove(),220); } }); document.body.appendChild(o); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cmHelp"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault(); cmHelp(t.dataset.v); },true);
/* 12/19 她：說明、單張設定這兩個從下面滑上來的，要能按住往下拖關掉（拖上面那條線或標題一定可以；拖內容時，內容捲到最上面才算） */
(function kmDrag(){ let d=null; const SH=".km-hps,.km-sh";
  const scOf=sh=>sh.querySelector(".km-hpb")||sh;
  document.addEventListener("touchstart",e=>{ const sh=e.target.closest&&e.target.closest(SH); if(!sh) return; const hd=e.target.closest(".km-gr,header,.km-top"), sc=scOf(sh);
    if(!hd&&sc.scrollTop>0) return; if(e.target.closest("input,textarea,select,.km-cards")) return; const t=e.touches[0]; d={sh,y0:t.clientY,t:performance.now(),dy:0,on:false}; },{passive:true});
  document.addEventListener("touchmove",e=>{ if(!d) return; const dy=e.touches[0].clientY-d.y0; if(dy<0&&!d.on){ d=null; return; } if(!d.on&&dy<6) return; d.on=true; d.dy=Math.max(0,dy);
    d.sh.style.transition="none"; d.sh.style.webkitTransform=d.sh.style.transform=`translateY(${d.dy}px)`; const dim=d.sh.parentNode&&d.sh.parentNode.querySelector(".km-dim"); if(dim) dim.style.opacity=String(Math.max(.2,1-d.dy/600)); if(e.cancelable) e.preventDefault(); },{passive:false});
  document.addEventListener("touchend",()=>{ if(!d) return; const x=d; d=null; if(!x.on) return; const v=x.dy/Math.max(1,performance.now()-x.t), close=x.dy>x.sh.offsetHeight*.25||v>.55&&x.dy>40, w=x.sh.parentNode, dim=w&&w.querySelector(".km-dim");
    x.sh.style.transition="transform .24s cubic-bezier(.2,.8,.3,1)"; x.sh.style.webkitTransform=x.sh.style.transform=close?"translateY(110%)":""; if(dim){ dim.style.transition="opacity .24s"; dim.style.opacity=close?"0":""; }
    if(close) setTimeout(()=>{ if(w&&w.id==="cmEd"){ w.remove(); ui.cmEd=null; } else if(w) w.remove(); },230); },{passive:true});
})();
