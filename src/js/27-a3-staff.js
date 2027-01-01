/* =========================================================
   人事異動（管理員：人員 → 藝人與團 → 點團 → 人事異動）
   ・合約到期不續約／提前解約 → 團變「無所屬」
   ・轉到別的公司 → 冷卻期照新公司算（coGap 讀 g.co）
   ・成員退團 → 貼文刪掉、TIE 結束（粉絲那邊照剩下的天數退積分）、帳號變回一般粉絲；退到沒人＝解散
   ・解散 → 全部成員退團，團從名單拿掉
   ・公司帳號先發聲明，新聞晚 10 分鐘（js/09 newsAuto 會從 CO_NOTE 做新聞）
   ・沒有公司的團：用 HAECHU 公告發
   ========================================================= */
const HR_DEP="daisuki_departed";   /* {"m:<mid>":{ts,name,gid}, "g:<gid>":{ts,name}} → 粉絲那邊拿來退積分 */
const HR_KIND={coEnd:"合約到期不續約",term:"提前解約",move:"轉到別的公司",leave:"成員退團",disband:"解散",unit:"小分隊（UNIT）",msolo:"成員 SOLO 出道",renew:"續約",pause:"暫停活動",join:"新成員加入",extend:"延長活動",reunite:"重組",svDisband:"提前解散"};
/* 12/19 選秀限定團：出道紀錄（K.debut 裡有 sv 的那筆）；結束了＝ltdOff */
const hrSv=gid=>{ try{ return getDebut().find(x=>x.gid===gid&&x.sv&&x.status==="ok")||null; }catch(e){ return null; } };
const hrSvEnd=x=>(x.day||x.appr||x.ts||0)+(x.ltd||0)*864e5;
const hrPaused=g=>g&&g.pause&&g.pause>Date.now()?g.pause:0;
const hrMembers=gid=>grpMembers(gid).filter(m=>MEMBERS[m]&&!MEMBERS[m].official);
const hrYmd=ts=>{ const d=new Date(ts); return `${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日`; };
/* 聲明範本（照真實公司聲明的順序：問候 → 說明 → 感謝 → 祝福 → 之後怎麼走） */
function hrDraft(o){ const g=groupOf(o.gid)||{name:""}, G=g.name, co=coInfo(g.co||"").n, co2=o.co2?coInfo(o.co2).n:"", date=hrYmd(o.eff||Date.now()), yrs=Math.max(1,Math.round((Date.now()-(idTs(o.gid,/^g/)||Date.now()))/(365*864e5))), hasCo=!!g.co;
  const who=(o.mids||[]).map(m=>stageNm(m)).join("、"), rest=hrMembers(o.gid).filter(m=>!(o.mids||[]).includes(m)).length, me=hasCo?co:APP_NAME;
  { const ug=groupOf(o.gid); if(ug&&ug.parent&&o.kind==="disband"){ const pg=groupOf(ug.parent), PN=pg?pg.name:"", who=hrMembers(o.gid).map(m=>stageNm(m)).join("、"), solo=ug.kind==="msolo";
    return {title:`[公告] ${G} ${solo?"SOLO":"小分隊"}活動告一段落相關說明`, body:`您好，這裡是 ${me}。\n\n感謝一直以來支持 ${G} 的粉絲們。\n\n${G} 的${solo?" SOLO ":"小分隊"}活動將於 ${date} 告一段落。${who?`${who} 今後會專心在 ${PN} 的活動上。`:""}\n\n這段時間 ${G} 帶給大家的音樂與舞台，都是因為有粉絲們的陪伴。也請大家繼續支持 ${PN}。\n\n謝謝。`,
      newsTitle:`${G} ${solo?"SOLO":"小分隊"}活動告一段落…專心 ${PN} 活動`, newsBody:`${me} 今天發表官方聲明，${G} 的${solo?" SOLO ":"小分隊"}活動將於 ${date} 告一段落，成員會專心在 ${PN} 的活動上。`}; } }
  if(o.kind==="coEnd"||o.kind==="term") return {title:`[公告] ${G} 專屬合約${o.kind==="term"?"終止":"到期"}相關說明`,
    body:`您好，這裡是 ${co}。\n\n首先，感謝一直以來支持 ${G} 的粉絲們。\n\n${o.kind==="term"?`經過長時間的慎重討論，${G} 與本公司雙方協議，決定自 ${date} 起提前終止專屬合約。`:`${G} 與本公司的專屬合約已於 ${date} 到期。經過長時間的慎重討論，雙方決定不續約，並尊重彼此的選擇。`}\n\n${G} 出道以來，以真誠的音樂與舞台陪伴著大家。本公司由衷感謝 ${G} 這段期間付出的努力，也感謝始終給予支持的粉絲們。\n\n雖然與本公司的旅程在此告一段落，我們會真心為 ${G} 的新開始加油，也懇請大家繼續給予 ${G} 溫暖的支持。\n\n謝謝。`,
    newsTitle:`${G} 與 ${co} ${o.kind==="term"?"提前終止專屬合約":"合約到期，決定不續約"}`,
    newsBody:`${co} 今天發表官方聲明，宣布${o.kind==="term"?`與 ${G} 經雙方協議，自 ${date} 起提前終止專屬合約`:`與 ${G} 的專屬合約已於 ${date} 到期，雙方決定不續約`}。\n\n${co} 在聲明中感謝 ${G} 這段期間的努力，並表示會真心支持 ${G} 的新開始。\n\n${G} 今後的動向，請持續關注 HAECHU 娛樂新聞。`};
  if(o.kind==="move"&&!hasCo) return {title:`[公告] 歡迎 ${G} 加入 ${co2}`,
    body:`您好，這裡是 ${co2}。\n\n我們很高興地宣布，${G} 已與本公司簽訂專屬合約，自 ${date} 起成為 ${co2} 的一員。\n\n本公司將全力支持 ${G} 今後的活動，請大家多多期待 ${G} 在 ${co2} 的新篇章。\n\n謝謝。`,
    newsTitle:`${G} 簽約 ${co2}`, newsBody:`${co2} 今天發表官方聲明，${G} 自 ${date} 起與 ${co2} 簽訂專屬合約。\n\n${co2} 表示將全力支持 ${G} 今後的活動。`};
  if(o.kind==="move") return {title:`[公告] ${G} 專屬合約相關說明`,
    body:`您好，這裡是 ${co}。\n\n首先，感謝一直以來支持 ${G} 的粉絲們。\n\n${G} 與本公司經過長時間的討論，決定自 ${date} 起結束專屬合約，${G} 將轉往 ${co2} 繼續活動。\n\n本公司由衷感謝 ${G} 這段期間的努力，也會真心為 ${G} 的新篇章加油。懇請大家今後也繼續給予 ${G} 溫暖的支持。\n\n謝謝。`,
    welcome:`您好，這裡是 ${co2}。\n\n我們很高興地宣布，${G} 已與本公司簽訂專屬合約，自 ${date} 起成為 ${co2} 的一員。\n\n本公司將全力支持 ${G} 今後的活動，請大家多多期待 ${G} 在 ${co2} 的新篇章。\n\n謝謝。`,
    newsTitle:`${G} 簽約 ${co2}，開啟新篇章`,
    newsBody:`${co} 與 ${co2} 今天先後發表官方聲明，${G} 將自 ${date} 起結束與 ${co} 的合約，轉往 ${co2} 繼續活動。\n\n${co2} 表示將全力支持 ${G} 今後的活動。`};
  if(o.kind==="disband"||(o.kind==="leave"&&rest===0)) return {title:`[公告] ${G} 團體活動結束相關說明`,
    body:`您好，這裡是 ${me}。\n\n首先，向一直以來深愛 ${G} 的粉絲們致上深深的感謝。\n\n在此告知，${G} 將於 ${date} 結束團體活動，正式解散。${hasCo?"本公司與成員們經過長時間的討論，最終決定尊重每一位成員對未來的選擇。":""}\n\n${G} 這 ${yrs} 年來帶給大家許多珍貴的回憶，這一切都是因為有粉絲們的陪伴。突然傳達這個消息，讓大家擔心了，我們深感抱歉。\n\n雖然 ${G} 的旅程在此畫下句點，請大家記得一起度過的時光，也為成員們各自的新開始送上祝福。\n\n謝謝。`,
    newsTitle:`${G} 宣布解散，結束 ${yrs} 年團體活動`,
    newsBody:`${me} 今天發表官方聲明，宣布 ${G} 將於 ${date} 結束團體活動，正式解散。\n\n聲明中表示，這是尊重每位成員對未來的選擇後做出的決定，並感謝粉絲們一路以來的陪伴。`};
  if(o.kind==="leave") return {title:`[公告] ${G} 成員 ${who} 相關說明`,
    body:`您好，這裡是 ${me}。\n\n在此向一直以來支持 ${G} 的粉絲們，告知關於成員 ${who} 的消息。\n\n${who} 經過長時間的思考，表達了希望走上不同道路的意願。${hasCo?"本公司與成員們":"成員們"}經過多次慎重討論後，決定尊重 ${who} 的決定。${who} 將自 ${date} 起退出 ${G}${hasCo?"，並結束與本公司的專屬合約":""}。\n\n突然傳達這個消息，讓粉絲們擔心，我們深感抱歉。\n\n${G} 今後將以 ${rest} 人體制繼續活動${hasCo?"，本公司也會全力支持成員們":""}。請大家為 ${who} 的新開始，以及繼續前進的 ${G} 送上溫暖的支持。\n\n謝謝。`,
    newsTitle:`${who} 退出 ${G}，${G} 將以 ${rest} 人體制繼續活動`,
    newsBody:`${me} 今天發表官方聲明，${G} 成員 ${who} 將自 ${date} 起退出團體。\n\n聲明表示，這是尊重 ${who} 希望走上不同道路的意願後做出的決定。${G} 今後將以 ${rest} 人體制繼續活動。`};
  const sv=hrSv(o.gid), svMe=`${G} 營運團隊`, end=o.eff?hrYmd(o.eff):"";
  if(o.kind==="unit"){ const nm=o.un||"新小分隊", who=(o.mids||[]).map(m=>stageNm(m)); return {title:`[公告] ${G} 首個小分隊 ${nm} 相關說明`,
    body:`您好，這裡是 ${sv?svMe:me}。\n\n在此向一直以來支持 ${G} 的粉絲們，告知一個新的消息。\n\n${G} 將推出小分隊「${nm}」${who.length?`，由 ${who.join("、")} 組成`:""}。${nm} 會在 ${G} 的活動之外，帶來不同風格的音樂與舞台。\n\n${who.length?who.join("、"):"成員們"}今後也會照常以 ${G} 的身分活動，請大家期待 ${G} 和 ${nm} 兩邊的樣子。\n\n謝謝。`,
    newsTitle:`${G} 推出小分隊「${nm}」${who.length?`…${who.join("、")} 組成`:""}`, newsBody:`${sv?svMe:me} 今天發表官方聲明，${G} 將推出小分隊「${nm}」${who.length?`，成員是 ${who.join("、")}`:""}。\n\n成員們今後也會繼續以 ${G} 的身分活動。`}; }
  if(o.kind==="msolo"){ const m0=(o.mids||[])[0], who=m0?stageNm(m0):"成員", nm=o.un||who; return {title:`[公告] ${G} ${who} SOLO 出道相關說明`,
    body:`您好，這裡是 ${sv?svMe:me}。\n\n在此向一直以來支持 ${G} 的粉絲們，告知一個好消息。\n\n${G} 的 ${who} 將以「${nm}」的名義 SOLO 出道，帶來屬於自己的音樂。\n\n${who} SOLO 活動期間，也會照常以 ${G} 的身分活動，並不是退團。請大家給予 ${who} 的新挑戰溫暖的支持。\n\n謝謝。`,
    newsTitle:`${G} ${who} 確定 SOLO 出道…不退團，兩邊一起活動`, newsBody:`${sv?svMe:me} 今天發表官方聲明，${G} 成員 ${who} 將以「${nm}」的名義 SOLO 出道。\n\n${who} 會同時繼續 ${G} 的活動，並不是退團。`}; }
  if(o.kind==="renew") return {title:`[公告] ${G} 與 ${co||me} 續約相關說明`,
    body:`您好，這裡是 ${co||me}。\n\n首先，感謝一直以來支持 ${G} 的粉絲們。\n\n很高興在此告知，${G} 已與本公司完成續約，今後也將在 ${co||me} 繼續活動。\n\n${G} 與本公司經過充分的討論，彼此對未來的方向有深厚的信任，因此決定繼續攜手前進。\n\n本公司會一如既往，全力支持 ${G} 的音樂與舞台。也請大家繼續給予 ${G} 溫暖的支持。\n\n謝謝。`,
    newsTitle:`${G} 與 ${co||me} 完成續約…「繼續攜手前進」`, newsBody:`${co||me} 今天發表官方聲明，宣布 ${G} 已完成續約，今後將繼續在 ${co||me} 活動。\n\n聲明表示，雙方對未來的方向有深厚的信任，因此決定繼續攜手前進。`};
  if(o.kind==="pause") return {title:`[公告] ${G} 暫停活動相關說明`,
    body:`您好，這裡是 ${sv?svMe:me}。\n\n在此告知關於 ${G} 今後活動的消息。\n\n${G} 出道以來一直全力奔跑，為了讓成員們好好休息、充電，並準備更好的音樂與舞台，${G} 將暫停活動一段時間，預計在 ${end} 回來和大家見面。\n\n暫停期間，成員們會好好照顧自己的身心。突然傳達這個消息，讓大家擔心了，我們深感抱歉。\n\n請大家給 ${G} 一點時間，我們會帶著更好的樣子回來。\n\n謝謝。`,
    newsTitle:`${G} 暫停活動…預計 ${end} 回歸`, newsBody:`${sv?svMe:me} 今天發表官方聲明，${G} 將暫停活動一段時間，讓成員休息充電、準備新的音樂，預計在 ${end} 回來。`};
  if(o.kind==="join"){ const nm=o.jn||"新成員"; return {title:`[公告] ${G} 新成員 ${nm} 加入相關說明`,
    body:`您好，這裡是 ${sv?svMe:me}。\n\n在此向一直以來支持 ${G} 的粉絲們，告知一個新的消息。\n\n經過長時間的準備，${nm} 將自 ${date} 起以 ${G} 新成員的身分一起活動。${G} 今後將以 ${hrMembers(o.gid).length+1} 人體制，帶來更豐富的音樂與舞台。\n\n請大家給予 ${nm} 溫暖的歡迎，也繼續支持全新的 ${G}。\n\n謝謝。`,
    newsTitle:`${G} 迎來新成員 ${nm}…以 ${hrMembers(o.gid).length+1} 人體制活動`, newsBody:`${sv?svMe:me} 今天發表官方聲明，${nm} 將自 ${date} 起以新成員身分加入 ${G}。\n\n${G} 今後將以 ${hrMembers(o.gid).length+1} 人體制活動。`}; }
  if(o.kind==="extend"){ const keep=(o.mids||[]).map(m=>stageNm(m)), go=hrMembers(o.gid).filter(m=>!(o.mids||[]).includes(m)).map(m=>stageNm(m)), e0=sv?hrYmd(hrSvEnd(sv)):"";
    return {title:`[公告] ${G} 延長活動相關說明`,
    body:`您好，這裡是 ${svMe}。\n\n首先，感謝一直以來給予 ${G} 滿滿愛與支持的粉絲們。\n\n${G} 原本的活動期間將在 ${e0} 結束。經過與成員們、各成員所屬公司的長時間討論，${go.length?`${keep.join("、")} ${keep.length} 位成員決定延長合約，`:"全體成員決定延長合約，"}${G} 將繼續活動到 ${end}。${go.length?`\n\n${go.join("、")} 經過慎重的考慮，將在原本的活動期間結束後，回到原本的公司，開始新的旅程。我們由衷感謝 ${go.join("、")} 這段時間的努力。`:""}\n\n${G} 今後${go.length?`將以 ${keep.length} 人體制`:""}繼續帶來更好的音樂與舞台，也請大家繼續支持。\n\n謝謝。`,
    newsTitle:go.length?`${G} 延長活動…${keep.length} 人續約，${go.join("、")} 回原公司`:`${G} 全員續約，活動延長到 ${end}`,
    newsBody:`${svMe} 今天發表官方聲明，選秀限定團 ${G} 的活動將延長到 ${end}。${go.length?`\n\n${keep.join("、")} 決定延長合約，${go.join("、")} 則會在原本的活動期間結束後回到原本的公司。`:"\n\n全體成員都決定延長合約。"}`}; }
  if(o.kind==="reunite"){ const who=(o.mids||[]).map(m=>stageNm(m));
    return {title:`[公告] ${G} 重組相關說明`,
    body:`您好，這裡是 ${svMe}。\n\n一直等待著 ${G} 的粉絲們，好久不見。\n\n很高興在此告知，${G} 將自 ${date} 起重新集合，再次以 ${G} 的名字活動到 ${end}。${who.length?`這次參與的成員是 ${who.join("、")}。`:""}\n\n這一切都要感謝粉絲們這段時間沒有忘記 ${G}。請大家期待 ${G} 再一次的舞台。\n\n謝謝。`,
    newsTitle:`${G} 重組！${who.length} 人再次集合，活動到 ${end}`, newsBody:`${svMe} 今天發表官方聲明，${G} 將自 ${date} 起重新集合，活動到 ${end}。${who.length?`\n\n參與的成員是 ${who.join("、")}。`:""}`}; }
  if(o.kind==="svDisband"||o.kind==="ltdEnd") return {title:`[公告] ${G} 活動${o.kind==="ltdEnd"?"期間結束":"提前結束"}相關說明`,
    body:`您好，這裡是 ${svMe}。\n\n首先，向一直以來深愛 ${G} 的粉絲們致上深深的感謝。\n\n${o.kind==="ltdEnd"?`${G} 的活動期間已於 ${date} 結束。`:`經過長時間的慎重討論，${G} 將於 ${date} 提前結束活動。`}成員們將回到各自原本的公司，開始新的旅程。\n\n${G} 這段時間帶給大家許多珍貴的回憶，這一切都是因為有粉絲們的陪伴。\n\n請大家記得和 ${G} 一起度過的時光，也為成員們各自的新開始送上祝福。\n\n謝謝。`,
    newsTitle:o.kind==="ltdEnd"?`選秀限定團 ${G} 活動期間結束…成員回到原公司`:`選秀限定團 ${G} 提前結束活動`, newsBody:`${svMe} 今天發表官方聲明，${G} ${o.kind==="ltdEnd"?`的活動期間已於 ${date} 結束`:`將於 ${date} 提前結束活動`}，成員們將回到各自原本的公司。`};
  if(o.kind==="leave"&&sv) return {title:`[公告] ${G} 成員 ${who} 相關說明`,
    body:`您好，這裡是 ${svMe}。\n\n在此向一直以來支持 ${G} 的粉絲們，告知關於成員 ${who} 的消息。\n\n經過與成員及所屬公司的長時間討論，${who} 將自 ${date} 起結束 ${G} 的活動，回到原本的公司。\n\n${G} 今後將以 ${rest} 人體制繼續活動。請大家為 ${who} 的新開始，以及繼續前進的 ${G} 送上溫暖的支持。\n\n謝謝。`,
    newsTitle:`${who} 結束 ${G} 活動回原公司，${G} 以 ${rest} 人繼續`, newsBody:`${svMe} 今天發表官方聲明，${G} 成員 ${who} 將自 ${date} 起回到原本的公司。${G} 今後將以 ${rest} 人體制繼續活動。`};
  return {title:"",body:""}; }

/* 管理員：團的頁面最下面 */
function hrHtml(g){ if(!g) return ""; if(g.parent){ const p=groupOf(g.parent), b2=(k,l,d)=>`<button class="list-btn" data-a="hrNew" data-v="${k}" data-g="${g.id}">${l}<span class="r">${d||""}</span></button>`, pz2=hrPaused(g);
    return `<div class="section-h">人事異動</div><section class="card hr-c"><div class="hr-st">${g.kind==="msolo"?"成員 SOLO":"小分隊"}・${esc(p?p.name:"")} 的成員<small>${hrMembers(g.id).map(m=>esc(stageNm(m))).join("、")}</small></div></section><div class="hr-sh">其他</div><section class="card hr-c">${pz2?b2("pause","暫停活動中",`到 ${mdTxt(pz2)}・按這裡提前恢復`):b2("pause","暫停活動","休息一段時間")}${b2("disband",g.kind==="msolo"?"結束 SOLO 活動":"結束小分隊活動","成員還在本團")}</section>`; }
  const b=(k,l,d)=>`<button class="list-btn" data-a="hrNew" data-v="${k}" data-g="${g.id}">${l}<span class="r">${d||""}</span></button>`, sv=hrSv(g.id), pz=hrPaused(g), sec=(h,x)=>x?`<div class="hr-sh">${h}</div><section class="card hr-c">${x}</section>`:"";
  /* 12/19 她：好消息放上面；會自己分一般團體／SOLO／選秀限定團 */
  if(sv){ const end=hrSvEnd(sv), off=!!sv.ltdOff, left=Math.max(0,Math.ceil((end-Date.now())/864e5));
    return `<div class="section-h">人事異動</div><section class="card hr-c"><div class="hr-st">選秀限定團・${off?`活動已結束（${hrYmd(sv.ltdOff)}）`:`活動到 ${hrYmd(end)}<small>還有 ${left} 天${sv.ltdKeep?"・已延長，到期時沒續約的成員回原公司":""}</small>`}</div></section>
      ${off?sec("好消息",b("reunite","重組","再次集合")):sec("好消息",b("extend","延長活動","選誰留下")+b("unit","小分隊（UNIT）","選成員、取名")+b("msolo","成員 SOLO 出道","不退團"))+sec("其他",(pz?b("pause","暫停活動中",`到 ${mdTxt(pz)}・按這裡提前恢復`):b("pause","暫停活動","休息一段時間"))+b("leave","成員退團","回原公司")+b("svDisband","提前解散"))}`; }
  const good=g.co?b("renew","續約",esc(g.co))+(g.solo?"":b("join","新成員加入")+b("unit","小分隊（UNIT）","選成員、取名")+b("msolo","成員 SOLO 出道","不退團"))+b("move","轉到別的公司"):(g.solo?"":b("join","新成員加入")+b("unit","小分隊（UNIT）","選成員、取名")+b("msolo","成員 SOLO 出道","不退團"))+b("move","簽約公司","無所屬");
  const other=(pz?b("pause","暫停活動中",`到 ${mdTxt(pz)}・按這裡提前恢復`):b("pause","暫停活動","休息一段時間"))+(g.solo?"":b("leave","成員退團"))+(g.co?b("coEnd","合約到期不續約")+b("term","提前解約"):"")+b("disband",g.solo?"結束活動":"解散");
  return `<div class="section-h">人事異動</div>${sec("好消息",good)}${sec("其他",other)}`; }
function hrSheet(){ const o=ui.hr; if(!o) return; const g=groupOf(o.gid); if(!g) return; const ms=hrMembers(o.gid);
  if(!o.edited){ const d=hrDraft(o); o.title=d.title; o.body=d.body; }
  const sv=hrSv(o.gid), memChips=lab=>`<span class="fs-f-lab">${lab}</span><div class="chips wrap">${ms.map(m=>`<button class="chip ${(o.mids||[]).includes(m)?"on":""}" data-a="hrMem" data-v="${m}">${esc(stageNm(m))}</button>`).join("")}</div>`;
  const effLab=o.kind==="pause"?"休息到哪一天（這天恢復）":o.kind==="extend"||o.kind==="reunite"?"活動到哪一天":"生效日期";
  const opts=o.kind==="unit"||o.kind==="msolo"?`<span class="fs-f-lab">${o.kind==="unit"?"小分隊名字":"SOLO 名字（通常就是藝名）"}</span><input id="hrUn" class="a-nick-in" maxlength="24" value="${esc(o.un||"")}">`+memChips(o.kind==="unit"?"成員（至少 2 位）":"誰要 SOLO（選 1 位）"):o.kind==="extend"?memChips("要留下的成員（沒選到的，到原本結束那天回原公司）"):o.kind==="reunite"?memChips("回來的成員"):o.kind==="join"?`<span class="fs-f-lab">新成員的藝名</span><input id="hrJn" class="a-nick-in" maxlength="16" value="${esc(o.jn||"")}"><span class="fs-f-lab">新成員的帳號</span><select id="hrJe" class="a-nick-in">${fanAccOpts()}</select>`:o.kind==="move"?`<span class="fs-f-lab">新公司</span><div class="chips wrap co-chips">${SK_COS.filter(c=>c!==g.co).map(c=>`<button class="chip ${o.co2===c?"on":""}" data-a="hrCo" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>`
    :o.kind==="leave"?`<span class="fs-f-lab">退團的成員</span><div class="chips wrap">${ms.map(m=>`<button class="chip ${(o.mids||[]).includes(m)?"on":""}" data-a="hrMem" data-v="${m}">${esc(stageNm(m))}</button>`).join("")}</div>`:"";
  tieModal(`${esc(g.name)}・${g.co||o.kind!=="move"?HR_KIND[o.kind]:"簽約公司"}`,`${opts}<span class="fs-f-lab">${effLab}</span><input id="hrEff" class="a-nick-in" type="date" value="${esc(ymdIn(o.eff||Date.now()))}">
    <span class="fs-f-lab">公告標題</span><input id="hrTi" class="a-nick-in" maxlength="60" placeholder="輸入文字" value="${esc(o.title||"")}">
    <span class="fs-f-lab">公告內容</span><textarea id="hrBody" class="a-nick-in hr-body" rows="12" placeholder="輸入文字">${esc(o.body||"")}</textarea>`,
    `<button class="t-mbtn main" data-a="hrGo">發布</button><button class="t-mbtn" data-a="tCloseLayer">取消</button>`); }
function hrKeep(){ const o=ui.hr; if(!o) return; const v=id=>{ const e=document.getElementById(id); return e?e.value:null; }, ti=v("hrTi"), bd=v("hrBody"), ef=v("hrEff"), jn=v("hrJn"), je=v("hrJe"), un=v("hrUn");
  if(un!=null&&un.trim()!==(o.un||"")){ o.un=un.trim(); o.unT=1; if(!o.edited){ const d=hrDraft(o); o.title=d.title; o.body=d.body; const t1=document.getElementById("hrTi"), b1=document.getElementById("hrBody"); if(t1) t1.value=o.title; if(b1) b1.value=o.body; } }
  if(je!=null) o.je=je; if(ef!=null){ const t=ymdTs(ef); if(t&&t!==o.eff){ o.eff=t; } }
  if(ti!=null&&bd!=null&&(ti!==o.title||bd!==o.body)){ o.title=ti; o.body=bd; o.edited=true; }
  if(jn!=null&&jn.trim()!==(o.jn||"")){ o.jn=jn.trim(); if(!o.edited){ const d=hrDraft(o); o.title=d.title; o.body=d.body; const t1=document.getElementById("hrTi"), b1=document.getElementById("hrBody"); if(t1) t1.value=o.title; if(b1) b1.value=o.body; } } }
/* 真的執行 */
function hrRemoveMember(mid,now){ const m=MEMBERS[mid]; if(!m) return; try{ saveRoster(r=>{ (r.groups||[]).forEach(x=>{ if(x.mems&&x.mems.includes(mid)) x.mems=x.mems.filter(y=>y!==mid); }); }); GROUPS.forEach(x=>{ if(x.mems&&x.mems.includes(mid)) x.mems=x.mems.filter(y=>y!==mid); }); }catch(e){}   /* 12/21 退團的人也從小分隊／SOLO 拿掉 */ const D=S.get(HR_DEP,{})||{}; D["m:"+mid]={ts:now,name:m.name,gid:m.group}; S.set(HR_DEP,D);
  const P=S.get(K.posts,[])||[], gone=new Set(P.filter(p=>p.member===mid).map(p=>p.id)); if(gone.size){ postsDel(p=>gone.has(p.id),"成員離開"); S.set(K.comments,(S.get(K.comments,[])||[]).filter(c=>!gone.has(c.postId))); }
  Object.keys(ACCOUNTS).filter(e=>(ACCOUNTS[e]||{}).member===mid).forEach(e=>unbindArtist(e));
  saveRoster(r=>{ delete r.members[mid]; }); delete MEMBERS[mid]; }
function hrDisband(gid,now){ const g=groupOf(gid); if(!g) return; if(!g.parent){ hrMembers(gid).forEach(m=>hrRemoveMember(m,now)); grpSubs(gid).forEach(u=>hrDisband(u.id,now)); }   /* 12/21 小分隊／SOLO 結束：只收掉分身團，成員還在本團；本團解散時小分隊一起收 */ const D=S.get(HR_DEP,{})||{}; D["g:"+gid]={ts:now,name:g.name}; S.set(HR_DEP,D);
  saveRoster(r=>{ r.groups=(r.groups||[]).filter(x=>x.id!==gid); delete r.members[gid+"_o"]; }); const i=GROUPS.findIndex(x=>x.id===gid); if(i>=0) GROUPS.splice(i,1); delete MEMBERS[gid+"_o"]; }
function hrSetCo(gid,co){ saveRoster(r=>{ const x=(r.groups||[]).find(y=>y.id===gid); if(x){ if(co) x.co=co; else delete x.co; } }); const g=groupOf(gid); if(g){ if(co) g.co=co; else delete g.co; } }
function hrSetPause(gid,ts){ saveRoster(r=>{ const x=(r.groups||[]).find(y=>y.id===gid); if(x){ if(ts) x.pause=ts; else delete x.pause; } }); const g=groupOf(gid); if(g){ if(ts) g.pause=ts; else delete g.pause; } }
/* 限定團：改出道紀錄那一筆（只改這一團的） */
function hrSvEdit(gid,fn){ const L=getDebut().map(x=>x&&x.gid===gid&&x.sv&&x.status==="ok"?fn({...x})||x:x); S.set(K.debut,L); }
const hrEmOf=mid=>Object.keys(ACCOUNTS).find(e=>(ACCOUNTS[e]||{}).member===mid)||"";
function hrGo(){ hrKeep(); const o=ui.hr, g=o&&groupOf(o.gid); if(!g) return; const now=Date.now(), title=(o.title||"").trim(), body=(o.body||"").trim(), sv=hrSv(o.gid);
  if(o.kind==="move"&&!o.co2){ toast("請選新公司"); return; } if((o.kind==="leave"||o.kind==="extend"||o.kind==="reunite")&&!(o.mids||[]).length){ toast(o.kind==="leave"?"請選退團的成員":o.kind==="extend"?"請選要留下的成員":"請選回來的成員"); return; }
  if(o.kind==="join"&&!o.jn){ toast("請輸入新成員的藝名"); return; }
  if(o.kind==="unit"&&(!o.un||(o.mids||[]).length<2)){ toast(!o.un?"請輸入小分隊名字":"小分隊至少要 2 位成員"); return; } if(o.kind==="msolo"&&(!(o.mids||[]).length||!o.un)){ toast(!(o.mids||[]).length?"請選要 SOLO 的成員":"請輸入 SOLO 名字"); return; } if(!title||!body){ toast("請輸入公告內容"); return; }
  if(o.kind==="pause"&&!(o.eff>now)){ toast("恢復的日期要在今天以後"); return; }
  if(o.kind==="extend"&&!(sv&&o.eff>hrSvEnd(sv))){ toast("延長到的日期要比原本結束的那天晚"); return; }
  if(o.kind==="reunite"&&!(o.eff>now)){ toast("活動到的日期要在今天以後"); return; }
  const d=hrDraft(o), oldCo=g.co||"", disb=o.kind==="disband"||(o.kind==="leave"&&hrMembers(o.gid).every(m=>o.mids.includes(m))), L=S.get(CO_NOTE,[])||[], nid="hr"+now.toString(36);
  if(sv) L.push({id:nid,co:"",sv:1,gid:o.gid,kind:o.kind,title,body,ts:now,newsTitle:d.newsTitle,newsBody:d.newsBody,gname:g.name});   /* 限定團：發在團的官方 SNS（不發成員原本公司的帳號） */
  else if(o.kind==="move"&&!oldCo) L.push({id:nid,co:o.co2,gid:o.gid,kind:"join",title,body,ts:now,newsTitle:d.newsTitle,newsBody:d.newsBody,gname:g.name});
  else if(oldCo) L.push({id:nid,co:oldCo,gid:o.gid,kind:o.kind,title,body,ts:now,newsTitle:d.newsTitle,newsBody:d.newsBody,gname:g.name});
  else { publishAnnounce(title); L.push({id:nid,co:"",gid:o.gid,kind:o.kind,title,body,ts:now,newsTitle:d.newsTitle,newsBody:d.newsBody,gname:g.name}); }
  if(o.kind==="move"&&oldCo) L.push({id:"hw"+now.toString(36),co:o.co2,gid:o.gid,kind:"join",title:`[公告] 歡迎 ${g.name} 加入 ${coInfo(o.co2).n}`,body:d.welcome||"",ts:now+1000,noNews:1,gname:g.name});
  S.set(CO_NOTE,L);
  if(o.kind==="renew"){}
  else if(o.kind==="unit"||o.kind==="msolo"){ const id="gu"+now.toString(36), ng={id,name:o.un,g:g.g,parent:g.id,kind:o.kind,mems:[...o.mids],ts:now,...(g.co?{co:g.co}:{}),...(o.kind==="msolo"?{solo:1}:{})}; saveRoster(r=>{ (r.groups=r.groups||[]).push(ng); }); if(!GROUPS.some(x=>x.id===id)) GROUPS.push({...ng}); }
  else if(o.kind==="pause") hrSetPause(o.gid,dayStart(o.eff));
  else if(o.kind==="join"){ const id="m"+now, m={name:o.jn,group:o.gid,g:g.g}; saveRoster(r=>{ r.members[id]=m; }); MEMBERS[id]=m; if(o.je) bindArtist(o.je,id); }
  else if(o.kind==="extend"){ const keep=o.mids.map(hrEmOf).filter(Boolean); hrSvEdit(o.gid,x=>{ x.ltdKeep=keep; x.ltdTo=dayStart(o.eff); return x; }); }
  else if(o.kind==="reunite"){ const st=sv.day||sv.appr||sv.ts||now, M=sv.ltdMap||{}; hrMembers(o.gid).forEach(m=>{ if(!o.mids.includes(m)) hrRemoveMember(m,now); });
    o.mids.forEach(m=>{ const em=Object.keys(M).find(e=>M[e]===m); if(em) bindArtist(em,m); }); hrSvEdit(o.gid,x=>{ delete x.ltdOff; delete x.ltdKeep; delete x.ltdTo; x.ltd=Math.ceil((dayStart(o.eff)-st)/864e5); x.reTs=now; return x; }); }
  else if(o.kind==="svDisband"){ const M={}; hrMembers(o.gid).forEach(m=>{ const em=hrEmOf(m); if(em){ M[em]=m; try{ unbindArtist(em); }catch(e){} } }); hrSvEdit(o.gid,x=>{ x.ltdOff=now; x.ltdMap={...(x.ltdMap||{}),...M}; delete x.ltdKeep; delete x.ltdTo; return x; }); }
  else if(o.kind==="coEnd"||o.kind==="term") hrSetCo(o.gid,"");
  else if(o.kind==="move") hrSetCo(o.gid,o.co2);
  else if(disb) hrDisband(o.gid,now);
  else o.mids.forEach(m=>hrRemoveMember(m,now));
  ui.hr=null; layer.innerHTML=""; if(disb) navTo("#/admin?tab=roster"); render(); toast("已發布"); }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t||!/^hr[A-Z]/.test(t.dataset.a)) return; e.stopImmediatePropagation(); const a=t.dataset.a;
  if(a==="hrNew"){ const k=t.dataset.v, gid=t.dataset.g, g=groupOf(gid), sv=hrSv(gid);
    if(k==="pause"&&hrPaused(g)){ ask(`讓 ${g.name} 提前恢復活動？`,()=>{ hrSetPause(gid,0); render(); toast("已恢復活動"); }); return; }
    const D=864e5, eff=k==="pause"?dayStart(Date.now()+30*D):k==="extend"&&sv?dayStart(hrSvEnd(sv)+365*D):k==="reunite"?dayStart(Date.now()+180*D):dayStart(Date.now());
    ui.hr={kind:k,gid,mids:k==="extend"||k==="reunite"?hrMembers(gid):[],eff}; hrSheet(); return; }
  hrKeep(); const o=ui.hr; if(!o) return;
  if(a==="hrCo"){ o.co2=o.co2===t.dataset.v?"":t.dataset.v; hrSheet(); return; }
  if(a==="hrMem"){ const v=t.dataset.v; hrKeep(); if(o.kind==="msolo"){ o.mids=[v]; if(!o.unT) o.un=stageNm(v); } else o.mids=o.mids.includes(v)?o.mids.filter(x=>x!==v):[...o.mids,v]; hrSheet(); return; }
  if(a==="hrGo"){ const g=groupOf(o.gid), n=o.kind==="leave"?(o.mids||[]).map(m=>stageNm(m)).join("、"):(g||{}).name;
    ask(o.kind==="disband"&&(groupOf(o.gid)||{}).parent?"確定要發布嗎？只會結束這個分身團的活動，成員都還在本團，帳號、貼文、TIE 都不會動。":o.kind==="svDisband"?`確定要發布嗎？${n} 的成員帳號會變回一般粉絲帳號，團留著當紀錄。`:o.kind==="leave"||o.kind==="disband"?`確定要發布嗎？${n} 的貼文會刪掉、TIE 會結束（粉絲照剩下的天數退積分），帳號變回一般粉絲。`:"確定要發布嗎？",hrGo); return; }
},true);
/* 選項變了、還沒自己改過內容 → 範本跟著換 */
document.addEventListener("change",e=>{ if(!e.target||!ui.hr) return; if(e.target.id==="hrJn"||e.target.id==="hrUn"){ hrKeep(); return; } if(e.target.id==="hrEff"){ hrKeep(); if(!ui.hr.edited) hrSheet(); } });   /* 藝名改了：範本在原地換字（不重畫，免得按「發布」那一下被吃掉） */

/* ---------- 粉絲那邊：藝人退團／解散 → TIE、Membership 結束，照剩下的天數退積分 ---------- */
function hrRefund(){ try{ const D=S.get(HR_DEP,{})||{}; if(!Object.keys(D).length) return; const s=session(); if(!s) return;
  const day=864e5, tieRate=(PLANS.find(p=>p.id==="d30")||PLANS[0]), msRate=(MS_PLANS.find(p=>p.id==="m30")||MS_PLANS[0]); let pts=0; const why=[];
  const A=subs(); let ch=false; Object.keys(A).forEach(mid=>{ const d=D["m:"+mid]; if(!d) return; const left=Math.max(0,(A[mid].expires||0)-d.ts); const n=Math.round(left/day*tieRate.pts/tieRate.days); if(n>0){ pts+=n; why.push(`${d.name} 的 ${WHISPER_NAME}`); } delete A[mid]; ch=true; });
  if(ch) S.set(K.tieSubs,A);
  const M=getMS(); let cm=false; Object.keys(M).forEach(gid=>{ const d=D["g:"+gid]; if(!d) return; const left=Math.max(0,(M[gid].expires||0)-d.ts); const n=Math.round(left/day*msRate.pts/msRate.days); if(n>0){ pts+=n; why.push(`${d.name} 的 Membership`); } delete M[gid]; cm=true; });
  if(cm) S.set(K.membership,M);
  if(pts>0){ S.set(K.points,points()+pts); const L=S.get(K.notifs,[]); L.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,text:`退還 ${fmt(pts)} 積分・${why.join("、")}（照剩下的天數）`,ts:Date.now()}); S.set(K.notifs,L.slice(0,100)); S.set(K.unread,"1"); }
  if(ch||cm) setTimeout(()=>{ if(!document.querySelector("input:focus,textarea:focus")) render(); },0); }catch(e){} }
setTimeout(hrRefund,4000); setInterval(()=>{ if(!document.hidden) hrRefund(); },5*60e3);
