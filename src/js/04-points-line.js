/* HAECHU｜LINE 登記積分 */
/* ===== LINE 登記積分 =====
   管理員在「加積分」點開一個人 → 把他在 LINE 留言區的登記整段貼上 → 照積分表（#KISS）逐項檢查 → 一次加分
   ・積分表放在 daisuki_pt_rules，管理員可以貼新版覆蓋（四個管理員共用）
   ・每一筆加分都記下「哪天、哪一項、幾分」（grant.reg），同一天同一項再登記會扣掉已經加過的，超過上限不會重複給
   ・HAECHU 裡的項目（TIE 訊息、直播留言、開直播、LOVE 發文、貼文留言、社群發文）會跟 App 的紀錄對，登記比實際多就照實際算 */
const PT_RULES_K="daisuki_pt_rules";
const PT_RULES_DEF=`#KISS

ʕっ•ᴥ•ʔっ 積分寶貝 ʕっ•ᴥ•ʔっ

✦ 每天
➞打卡 +50｜一天一次
➞sns發文（粉絲）+50｜一天最多 150 分
➞sns發文（藝人）+50｜一天最多 150 分
➞sns投稿（藝人）+50｜還沒開 sns 的藝人投給團體／公司帳號，跟 sns 發文共用上限
➞宣群 +100｜一個群，附截圖，一天最多 1,000 分
➞給予回饋 +100｜一個 Bug
➞帶領新人 +100｜一天最多 300 分
➞活躍氣氛 +100｜5 句以上，一天最多 300 分
➞幫忙管理員做事 +？？｜管理員決定

✦ HAECHU
➞TIE 發訊息（藝人）+10｜一天最多 100 分
➞TIE 發訊息（粉絲）+5｜一天最多 50 分
➞TIE 被翻牌 +50｜一天一次
➞直播留言（粉絲）+20｜一天最多 100 分
➞開直播（藝人）+5｜一分鐘，一天最多 600 分
➞LOVE 發文（藝人）+200｜一天最多 600 分
➞貼文留言互動（藝人）+10｜一天最多 100 分
➞貼文留言互動（粉絲）+10｜一天最多 100 分
➞推出主題（藝人）+500
➞sns 被藝人轉發 Story +300｜一天最多 300 分
➞社群發文（粉絲）+200｜一天最多 600 分
➞演唱會節奏挑戰 S 級 +300｜每場一次
➞線上簽售參與（粉絲）+100｜一場

✦ 創作
➞自戲 +500｜300 字以上，一天最多 1,000 分
➞對戲 +300｜雙方各 5 句以上，一天最多 900 分
➞採訪自戲 +500
➞挑戰自戲 +500｜兩人合寫一篇
➞粉絲信 +300｜一個月最多 3 封
➞填詞 +500｜至少到副歌一半
➞自選曲翻唱 +500｜30 秒以上，翻唱合計一天最多 20 首
➞指定曲翻唱 +800｜1 分鐘以上，翻唱合計一天最多 20 首

✦ 舞台
➞出道 showcase +3,000
➞回歸 +2,000
➞打歌一位 +2,000｜一個節目一次
➞5 台冠軍 +5,000｜同一首歌拿五個節目一位
➞AK +10,000｜同一週五個節目全拿
➞PAK +15,000｜4 個打歌週都一位
➞MC +500｜一週一次
➞見面會、簽售 +500｜一場
➞演唱會 +3,000｜一個月一場
➞世巡 +3,000｜一站，一年最多 5 站
➞年末大賞 +7,000
➞星探 +？？｜管理員決定

✦ App 自動加（照樣登記，不會重複加）
➞結尾妖精（團體藝人）+200｜一個舞台一次（自動）
➞綜藝出演（藝人）+100｜一集（自動）
➞綜藝冠軍（藝人）+500｜含出演費共 600（自動）
➞綜藝臥底獨吞（藝人）+1,500｜含出演費共 1,600（自動）
➞綜藝押注猜中（粉絲）｜平分押注（自動）
➞綜藝你也來玩（粉絲）+10｜一集一次（自動）
➞代言・雜誌（藝人）+？？｜看邀約（自動）
➞代言按讚（粉絲）+10｜一天最多 50 分（自動）
➞演唱會應援板被回應（粉絲）+30｜一塊（自動）
➞演唱會現場任務（粉絲）+20｜一場一次（自動）
➞生日咖啡廳到店（藝人）+300｜一年一次（自動）
➞生日咖啡廳留言卡（粉絲）+30｜一家店一次（自動）
➞咖啡廳點飲料（粉絲）+10｜一天一次（自動）
➞咖啡廳乾杯（粉絲）+5｜一天最多 25 分（自動）
➞佈置咖啡廳（粉絲）+50｜一家店最多 150 分（自動）
➞藝人回你的卡片（粉絲）+100｜一張（自動）
➞應援餐車送到（出錢的粉絲）+200｜一台一次（自動）
➞收到應援餐車（藝人）+100｜送到前每天，最多 30 天（自動）
➞分潤（藝人）｜粉絲花在你身上的積分，每月 3% 回到你（自動）
➞連號開獎｜5 張連號換 1 張扭蛋券，每月 1 號 21:00 開（自動）

怎麼扣⌫
➞專輯（寫真書版）−1,500｜一張
➞專輯（平台版）−1,000｜一張
➞小卡卡包 −500｜隨機 3 張，2/1 開賣
➞官方應援棒 −1,500｜永久
➞TIE 券（一位藝人）−500｜7 天
➞TIE 券（一位藝人）−1,500｜30 天
➞TIE 券（一位藝人）−12,000｜365 天（優惠中）
　✧ 全團＝人數 × 單人價・期間可以換 1 次藝人
➞Membership −1,500｜30 天
➞Membership −12,000｜365 天（優惠中）
➞生日咖啡廳應援（粉絲）｜−500、−1,000、−1,500 自己選
➞世巡門票（粉絲）−1,500｜一站，全部買打 9 折
➞演唱會座位（粉絲）｜趴欄 −1,500、內場 −1,000、外場 −500，二樓和山頂免費
➞應援餐車 −7,500｜最多 5 人分攤，一人 −1,500
➞TIE 連續 3 天沒發訊息（藝人）｜第 4 天起每天扣 30%（自動）
➞簽售沒到（藝人）−1,000｜粉絲花的積分會退她那一份（自動）
➞簽售專輯超過 48 小時沒簽（藝人）−500｜一天，最多 7 天（自動）
➞檢舉成立｜第一次提醒、第二次禁言 24 小時、之後每次 −1,000
➞違規第二次 −10,000｜禁言 7 天

App 外流、情節嚴重的請看 #NTK

≈ 每天在留言區登記，不用寫「共」和「總」 ≈
≈ 積分花掉低於門檻會降級 ≈`;
const PT_DEF_TS=Date.UTC(2026,11,25,14,0,0);   /* 12/25 精簡版（她說字太多）：在這之前後台貼的積分表一律換成這份；之後再貼的照貼的 */
/* 12/31 後台貼過新版的話，一樣補上今天更新的幾行（只補沒有的、換掉已經不賣的單抽，其他照貼的） */
const ptUp1231=t=>{ const add=(x,re,at,L)=>re.test(x)||!at.test(x)?x:x.replace(at,m=>m+"\n"+L); let x=String(t||"").replace(/^➞小卡單抽.*$/m,"➞小卡卡包 −500｜隨機 3 張，2/1 開賣");
  x=add(x,/^➞咖啡廳點飲料/m,/^➞生日咖啡廳留言卡.*$/m,"➞咖啡廳點飲料（粉絲）+10｜一天一次（自動）\n➞咖啡廳乾杯（粉絲）+5｜一天最多 25 分（自動）");
  return add(x,/^➞簽售沒到/m,/^➞TIE 連續 3 天沒發訊息.*$/m,"➞簽售沒到（藝人）−1,000｜粉絲花的積分會退她那一份（自動）\n➞簽售專輯超過 48 小時沒簽（藝人）−500｜一天，最多 7 天（自動）"); };
/* 1/1 全站改成三種價錢：後台貼過的舊積分表，扣分那幾行一起換成現在的價錢 */
const ptUp0101=t=>{ const D=PT_RULES_DEF.split("\n"), ln=re=>D.find(l=>re.test(l))||""; let x=String(t||""); [/^➞(買)?專輯（寫真書版）.*$/m,/^➞(買)?專輯（平台版）.*$/m,/^➞小卡卡包.*$/m,/^➞官方應援棒.*$/m,/^➞生日咖啡廳應援.*$/m,/^➞世巡門票.*$/m,/^➞應援餐車 −.*$/m].forEach(re=>{ const n=ln(re); if(n) x=x.replace(re,n); }); if(!/^➞演唱會座位/m.test(x)) x=x.replace(/^➞世巡門票.*$/m,m=>m+"\n"+ln(/^➞演唱會座位/)); return x; };
const ptRulesText=()=>ptUp0101(ptUp1231(wpRules(((((S.get(PT_RULES_K,null)||{}).ts||0)>PT_DEF_TS&&(S.get(PT_RULES_K,null)||{}).text)||PT_RULES_DEF).replace(/^➞(偶像運動會|加油第一名的團).*\n?/gm,"").replace(/➞粉絲信\s*\+100｜一封，一天最多\s*300\s*分/,"➞粉絲信 +300｜一封，一個月最多 3 封").replace("買專輯（寫真書版）−9,000","買專輯（寫真書版）−4,500").replace("買專輯（平台版）−3,000","買專輯（平台版）−1,500"))));   /* 11/14 起翻唱改成一天 2,000 分上限（存過的舊積分表也跟著換） */
const ptNz=v=>String(v||"").normalize("NFKC").toLowerCase().replace(/[\s·•・,、:;!?~\-—_|'"「」『』【】\[\]➞→➜*＊]/g,"");
const ptNum=v=>+String(v||"").replace(/[,，\s]/g,"");
function ptRulesParse(txt){ const out=[]; let sec="";
  String(txt||"").split(/\n/).forEach(raw=>{ const l=raw.trim(); if(!l) return;
    if(/^✦/.test(l)){ sec=l.replace(/^✦\s*/,"").replace(/[^\p{L}\p{N}（）()？?]+/gu," ").trim(); return; } if(/^怎麼扣/.test(l)){ sec="扣"; return; }
    if(!/^[➞→➜]/.test(l)) return; const body=l.replace(/^[➞→➜]\s*/,""), cut=body.search(/[｜|]/), head=(cut<0?body:body.slice(0,cut)).trim(), desc=cut<0?"":body.slice(cut+1).trim();
    const m=head.match(/^(.*?)\s*([+＋−-])\s*([\d,，]+|[？?]+)?\s*$/); let name=head, pts=null, neg=sec==="扣";
    if(m){ name=m[1].trim(); if(m[3]&&/\d/.test(m[3])) pts=ptNum(m[3]); if(m[2]==="−"||m[2]==="-") neg=true; }
    const auto=/自動/.test(desc+head), cm=desc.replace(/[^\s，,、。]{1,6}合計一天最多\s*[\d,，]+\s*分/,"").match(/一天最多\s*([\d,，]+)\s*分/), once=/一天一次/.test(desc);
    const role=/[（(]粉絲[）)]/.test(name)?"fan":/[（(]藝人[）)]/.test(name)?"artist":"", base=name.replace(/[（(][^）)]*[）)]/g,"").trim();
    out.push({name,base,key:ptNz(base),pts,ask:pts==null&&!auto,neg,auto,cap:cm?ptNum(cm[1]):once&&pts?pts:null,once,role,desc,per:/一分鐘/.test(desc)?"分鐘":"",...(()=>{ const g=desc.match(/([^\s，,、。]{1,6})合計一天最多\s*([\d,，]+)\s*首/), gp=desc.match(/([^\s，,、。]{1,6})合計一天最多\s*([\d,，]+)\s*分/); return g?{grp:g[1],capN:ptNum(g[2])}:gp?{grp:gp[1],capP:ptNum(gp[2])}:{}; })()}); });
  return out; }
/* 把一行登記對到積分表的哪一項：先找完整包含名字的，再用字元比對（「TIE訊息」也能對到「TIE 發訊息」） */
function ptMatch(seg,R,role){ const k=ptNz(seg), want=/粉絲/.test(seg)?"fan":/藝人/.test(seg)?"artist":"";
  const sc=r=>{ if(r.neg||!r.key) return 0; let v=0; if(k.includes(r.key)) v=10+r.key.length; else if((r.alias||[]).some(a=>a&&k.includes(a))) v=9+Math.max(...r.alias.filter(a=>k.includes(a)).map(a=>a.length))*.5; else { const ch=[...new Set([...r.key])], hit=ch.filter(c=>k.includes(c)).length; if(ch.length>=2&&hit/ch.length>=.8) v=hit/ch.length*5; }
    if(!v) return 0; const rr=want||role; if(r.role) v+=r.role===rr?2:-1.5; return v; };
  let best=null, bv=0; R.forEach(r=>{ const v=sc(r); if(v>bv){ bv=v; best=r; } }); return best; }
/* App 自己的紀錄：那天實際做了幾次（不知道的回傳 null） */
function ptAct(email,r,d){ const t0=new Date(d+"T00:00:00").getTime(), t1=t0+864e5, inD=ts=>ts>=t0&&ts<t1, mid=(ACCOUNTS[email]||{}).member, k=r.key;
  try{
    if(/tie/.test(k)&&/訊息/.test(k)){ const seen=new Set(), L=[]; [...tieAllGet(),...(S.get(K.whispers,[])||[])].forEach(w=>{ if(w&&!seen.has(w.id)){ seen.add(w.id); L.push(w); } });
      return r.role==="artist"?(mid?L.filter(w=>w.from==="artist"&&w.member===mid&&inD(w.ts)).length:0):L.filter(w=>w.from==="me"&&w.by===email&&inD(w.ts)).length; }
    if(/被翻牌/.test(k)){ const seen=new Set(), L=[]; [...tieAllGet(),...(S.get(K.whispers,[])||[])].forEach(w=>{ if(w&&!seen.has(w.id)){ seen.add(w.id); L.push(w); } });
      const mine=new Set(L.filter(w=>w.from==="me"&&w.by===email).map(w=>w.text)); return L.some(w=>w.from==="artist"&&w.reply&&inD(w.ts)&&mine.has(w.reply.text))?1:0; }
    if(/直播留言/.test(k)) return getLives().reduce((n,l)=>n+(l.msgs||[]).filter(m=>m.from==="me"&&m.by===email&&inD(m.ts)).length,0);
    if(/開直播/.test(k)){ if(!mid) return 0; return Math.floor(getLives().filter(l=>l.member===mid).reduce((n,l)=>{ const a=Math.max(l.startTs||l.ts||0,t0), b=Math.min(l.endTs||Date.now(),t1); return n+Math.max(0,b-a); },0)/60000); }
    if(/love發文/.test(k)) return mid?getPosts().filter(p=>p.member===mid&&inD(p.ts)).length:0;
    if(/貼文留言互動/.test(k)){ let n=0; (S.get(K.comments,[])||[]).forEach(c=>{ if(c.by===email&&inD(c.ts)) n++; (c.reps||[]).forEach(x=>{ if(x.by===email&&inD(x.ts)) n++; }); if(r.role==="artist"&&mid&&c.reply&&inD(c.reply.ts||0)){ const p=getPosts().find(x=>x.id===c.postId); if(p&&p.member===mid) n++; } }); return n; }
    if(/社群發文/.test(k)) return (S.get(K.fanPosts,[])||[]).filter(p=>p.by===email&&inD(p.ts)).length;
  }catch(e){} return null; }
/* 已經加過的（同一個人、同一天、同一項） */
const ptRegGot=(email,ds,name)=>{ const D=new Set(Array.isArray(ds)?ds:[ds]); return (S.get(K.ptGrants,[])||[]).filter(g=>g.reg&&g.to===email&&g.reg.k===name&&(g.reg.ds||[g.reg.d]).some(x=>D.has(x))).reduce((n,g)=>n+(g.n||0),0); };
const ymdK=t=>{ const x=new Date(t); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`; };
/* 常見的寫法 → 積分表上的名字（名字本身找得到時，以積分表為準） */
const PT_ALIAS=[[/sns發文/,["發文","發限動","限動","發ig","ig發文","貼文","sns"]],[/給予回饋/,["回饋","回報bug","bug"]],[/帶領新人/,["帶新人","新人"]],[/活躍氣氛/,["活躍","炒氣氛"]],[/宣群/,["宣傳"]],[/打卡/,["簽到"]],[/粉絲信/,["寫信"]],[/tie發訊息/,["tie","tie訊息","發tie","tie發訊息","tie留言","回tie"]],[/被翻牌/,["被翻牌","翻牌","被翻"]],[/指定曲翻唱/,["指定曲"]],[/自選曲翻唱/,["自選曲"]],[/幫忙管理員做事/,["幫管做事","幫管理員","幫管","幫忙做事","幫管理"]]];
/* 日期：1103、11/3、11.03、11月3日；區間 1103-1104、11/3~11/5、11/3-5 */
function ptDateLine(seg,yr,curMo){ const t=seg.normalize("NFKC").replace(/[(（]\s*(?:週|星期|禮拜)?\s*[一二三四五六日天]\s*[)）]|(?:週|星期|禮拜)[一二三四五六日天]|\b(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?/gi,"").replace(/[^\d\/.\-~到至月日年()（）\s]/g,"").replace(/[:：]\s*$/,"").trim(); if(/[+]\s*\d/.test(t)) return null; if(!/^[\s\d\/.\-~到至月日年()（）]+$/.test(t)||!/\d/.test(t)) return null;
  const parts=t.split(/\s*(?:[-~]|到|至)\s*/).filter(Boolean); if(!parts.length||parts.length>2) return null; let mo=curMo; const out=[];
  for(const p of parts){ let m=p.match(/^(?:(\d{4}|\d{2})[\/.年])?(\d{1,2})[\/.月](\d{1,2})日?$/), y=null, dd;
    if(m){ y=m[1]?(+m[1]<100?2000+(+m[1]):+m[1]):null; mo=+m[2]; dd=+m[3]; } else if((m=p.match(/^(\d{2})(\d{2})$/))){ mo=+m[1]; dd=+m[2]; } else if((m=p.match(/^(\d{1,2})日?$/))&&out.length){ dd=+m[1]; } else return null;
    if(!(mo>=1&&mo<=12&&dd>=1&&dd<=31)) return null; const now=new Date(); let yy=y||yr; if(!y&&mo>now.getMonth()+2) yy--; out.push(`${yy}-${String(mo).padStart(2,"0")}-${String(dd).padStart(2,"0")}`); }
  let [a,b]=[out[0],out[1]||out[0]]; if(b<a) [a,b]=[b,a]; const ds=[]; for(let t0=new Date(a+"T00:00:00").getTime(), t1=new Date(b+"T00:00:00").getTime(), x=t0; x<=t1&&ds.length<31; x+=864e5) ds.push(ymdK(x)); return ds; }
const ptDs=ds=>ds.length>1?`${ds[0].slice(5).replace("-","/")}–${ds[ds.length-1].slice(5).replace("-","/")}`:ds[0].slice(5).replace("-","/");
const PT_CAPP_FROM="2026-11-14";
/* 規則改之前寫的照舊規則算：11/15 以前的粉絲信 = +100、一天最多 300 分 */
const PT_OLD=[{name:"粉絲信",before:"2026-11-15",pts:100,cap:300}];
const ptOldRule=(r,ds)=>{ if(!r) return r; const o=PT_OLD.find(x=>x.name===r.name&&ds.length&&ds.every(d=>d<x.before)); return o?{...r,pts:o.pts,cap:o.cap}:r; };   /* 翻唱一天 2,000 分上限從這天開始算；之前登記的分數照舊 */
/* 12/8 期間限定的登記項目：只給後台登記用，不放進公開的積分表 */
const PT_EXTRA=()=>Date.now()<new Date(2027,0,1).getTime()?"✦ 期間限定\n➞聖誕小遊戲 +？？｜群裡的聖誕節小遊戲，管理員看結果填分數":Date.now()>=new Date(2027,0,21).getTime()&&Date.now()<new Date(2027,1,18).getTime()?"✦ 期間限定\n➞煮年糕湯（粉絲）+20｜一天一次（自動）\n➞抓石子 +10｜一天一次（自動）\n➞新年紅包｜一天開一個，抽到積分是 +20（自動）":"";   /* 12/31 新年活動：App 自己會加，登記了只對照、不重複加 */
function ptRegCheck(email,text,day0){ const R=ptRulesParse(ptRulesText()+"\n"+PT_EXTRA()), role=(ACCOUNTS[email]||{}).member?"artist":"fan", out=[], used={}, notes=[]; let ds=[day0], total=null;
  R.forEach(r=>{ r.alias=[]; PT_ALIAS.forEach(([re,al])=>{ if(re.test(r.key)) r.alias=al.map(ptNz); }); const bare=r.key.replace(/^[a-z]+/,""); if(bare!==r.key&&bare.length>=3&&!r.alias.includes(bare)) r.alias.push(bare); });   /* 「TIE 被翻牌」寫成「被翻牌」也對得到 */
  const now=new Date(), yr=now.getFullYear();
  const lines=String(text||"").replace(/\r/g,"").split("\n").flatMap(l=>l.replace(/([+＋]\s*[\d,，]+)\s*(?=[^\d\s,，分x×*＊Xｘ])/g,"$1\n").split("\n")).map(x=>x.trim()).filter(Boolean);
  lines.forEach(seg=>{
    const dl=ptDateLine(seg,yr,now.getMonth()+1); if(dl){ ds=dl; return; }
    { const pm=seg.normalize("NFKC").match(/^([\d\/.\-~～到至月日年]{3,})\s+(\S.*)$/); if(pm){ const d2=ptDateLine(pm[1],yr,now.getMonth()+1); if(d2){ ds=d2; seg=pm[2]; } } }   /* 日期寫在同一行前面：「1103~1105 打卡*4+200」 */
    const tm=seg.normalize("NFKC").match(/^(總計|總共|合計|共計|總分|一共|總|共)\s*[:：]?\s*[+]?\s*([\d,]+)/); if(tm){ total=ptNum(tm[2]); return; }
    const bm=seg.normalize("NFKC").match(/^(目前|現在|累積|累計|餘額|現有|積分)\s*[:：]?\s*([\d,]+)\s*分?$/); if(bm){ notes.push(`登記寫目前有 ${fmt(ptNum(bm[2]))} 分（只是參考，不會加分）`); return; }
    seg=seg.normalize("NFKC").replace(/[✓✔✅☑️]/g,"").trim(); if(!seg) return;
    const r=ptOldRule(ptMatch(seg,R,role),ds); let cl=seg.match(/[+]\s*([\d,]+)\s*(?:分)?(?:\s*[x×*]\s*(\d+))?/i); if(!cl){ const c2=seg.match(/(?:^|[^\d])([\d,]{2,})\s*分?\s*$/); if(c2&&!/(則|篇|個|句|場|封|首|次|張|群|位|人|分鐘|條|天)\s*$/.test(seg)) cl=[c2[0],c2[1]]; }
    const claim=cl?ptNum(cl[1])*(cl[2]?+cl[2]:1):null, d=ds[0], days=ds.length;
    if(!r){ if(claim!=null) out.push({seg,r:null,d,ds,claim,give:0,st:"no",why:["對不到積分表的項目"]}); return; }
    const rest=seg.replace(cl?cl[0]:"",""); let cnt=null; const um=rest.match(/(\d+)\s*(則|篇|個|句|場|封|首|次|張|群|位|人|分鐘|min|條|天)/i)||rest.match(/[x×＊*]\s*(\d+)/i);
    if(um&&!/字/.test(um[0])) cnt=+um[1]; const unit=r.pts;
    const it={seg,r,d,ds,claim,cnt:null,unit,act:null,give:0,st:"ok",why:[]};
    if(r.auto){ it.st="auto"; it.why.push("App 自己會加，這裡只是對照，不會重複加分（App 加了多少看最下面）"); out.push(it); return; }
    if(r.ask||unit==null){ it.st="ask"; it.give=claim||0; it.why.push("這項要管理員自己決定分數"); out.push(it); return; }
    if(cnt==null) cnt=claim!=null&&claim%unit===0?claim/unit:1;
    if(r.once&&cnt>days){ it.why.push(days>1?`一天只能一次，${days} 天最多 ${days} 次`:"一天只能一次"); cnt=days; }
    let act=null; ds.forEach(x=>{ const v=ptAct(email,r,x); if(v!=null) act=(act||0)+v; }); it.act=act; if(act!=null&&cnt>act){ it.why.push(`App 紀錄${days>1?"這幾天":"那天"}只有 ${act}${r.per?" 分鐘":" 次"}`); cnt=act; }
    if(r.capN){ const gk=ds.join(",")+"#"+r.grp, prev=R.filter(x=>x.grp===r.grp&&x.pts).reduce((n,x)=>n+Math.floor(ptRegGot(email,ds,x.name)/x.pts),0)+(used[gk]||0), lim=r.capN*days; if(cnt+prev>lim){ it.why.push(`${r.grp}${days>1?`${days} 天`:"一天"}最多 ${lim} 首${prev?`，已經登記 ${prev} 首`:""}`); cnt=Math.max(0,lim-prev); } used[gk]=(used[gk]||0)+cnt; }
    it.cnt=cnt; let give=unit*cnt; const kk=ds.join(",")+"|"+r.name, got=ptRegGot(email,ds,r.name)+(used[kk]||0), cap=r.cap!=null?r.cap*days:null;
    if(cap!=null&&give+got>cap){ const left=Math.max(0,cap-got); it.why.push(r.once?(got?`一天只能一次，${days>1?"這幾天":"那天"}已經加過了`:"一天只能一次"):got?`${days>1?`${days} 天`:"一天"}最多 ${fmt(cap)}，已經加過 ${fmt(got)}`:`${days>1?`${days} 天`:"一天"}最多 ${fmt(cap)}`); give=left; }
    if(r.capP){ const nd=ds.filter(x=>x>=PT_CAPP_FROM).length; if(nd){ const gk="P"+ds.join(",")+"#"+r.grp, prev=R.filter(x=>x.grp===r.grp).reduce((n,x)=>n+ptRegGot(email,ds,x.name),0)+(used[gk]||0), lim=r.capP*nd; if(give+prev>lim){ it.why.push(`${r.grp}${nd>1?`${nd} 天`:"一天"}合計最多 ${fmt(lim)} 分${prev?`，已經登記 ${fmt(prev)}`:""}`); give=Math.max(0,lim-prev); } used[gk]=(used[gk]||0)+give; } }
    used[kk]=(used[kk]||0)+give; it.give=give;
    if(claim!=null&&claim!==give&&!it.why.length) it.why.push(`${fmt(unit)} × ${cnt} = ${fmt(unit*cnt)}，登記寫 ${fmt(claim)}`);
    it.st=give===0?"no":(claim!=null&&claim!==give)||it.why.length?"fix":"ok"; out.push(it); });
  const res={items:out,total,notes,sum:out.reduce((n,x)=>n+(x.give||0),0),claimSum:out.reduce((n,x)=>n+(x.claim||0),0)}; try{ res.app=ptRegApp(email,[...new Set(out.flatMap(x=>x.ds||[x.d]))]); }catch(e){} return res; }
/* 管理員對照用：登記的那幾天，App 自己加給這個人的分（自動項目）＋藝人分潤（不用登記，自動算） */
function ptRegApp(email,days){ const a=ACCOUNTS[email]||{}, mid=a.member&&MEMBERS[a.member]?a.member:"", D=new Set(days.filter(Boolean)); if(!D.size) return null;
  const inD=ts=>D.has(ymdK(ts)), skip=g=>/^(lr|rev_|ufm_|ufg_|fixdup_)/.test(g.id)||/^(LINE 登記|登記算錯|照 LINE|撤銷)/.test(g.why||"");
  const EL=(()=>{ try{ const own=S.get(K.earnLog+"@"+email,null), pb=((S.get(PT_PUB,{})||{})[String(email).toLowerCase()]||{}).e; return ((own&&own.length?own:pb)||[]).filter(x=>inD(x.ts)).map(x=>({d:ymdK(x.ts),why:x.why||x.k,n:x.n||0})); }catch(e){ return []; } })();
  const L=EL.concat(ptGrants().filter(g=>inD(g.ts)&&!skip(g)&&(g.to===email||(mid&&g.mid===mid&&(g.art||String(g.id).startsWith("tqf2_"))))).map(g=>({d:ymdK(g.ts),why:g.why||"",n:g.n||0})));
  /* 12/5 這幾天在 App 裡花掉的積分（買東西、TIE、餐車…）也列出來對照 */
  try{ const em=String(email).toLowerCase(); (S.get(SPEND_K,[])||[]).filter(x=>String(x.u||"").toLowerCase()===em&&inD(x.ts)).forEach(x=>L.push({d:ymdK(x.ts),why:"花掉："+(x.l||x.w||"App 內消費"),n:-(x.n||0)})); }catch(e){}
  let share=null; if(mid){ const sh=revShare(); share={pct:sh,by:{}}; salesAll().forEach(x=>{ if((x.type==="tie"||x.type==="truck")&&x.mid===mid&&inD(x.ts)){ const k=ymdK(x.ts); share.by[k]=(share.by[k]||0)+x.pts; } }); share.n=Math.round(Object.values(share.by).reduce((n,v)=>n+v,0)*sh/100); }
  return {L,share,mid}; }
function ptRegRows(res){ const ic={ok:"✅",fix:"⚠️",no:"❌",ask:"✍️",auto:"🔄"};
  return res.items.length?res.items.map((x,i)=>`<div class="prg-r ${x.st}"><span class="prg-ic">${ic[x.st]}</span><div class="prg-b"><b>${x.r?esc(x.r.name):"？"}</b><small class="prg-sg">${esc(x.seg)}</small>${x.r&&x.unit!=null&&x.cnt!=null?`<small>${fmt(x.unit)} × ${x.cnt}${x.r.per?" 分鐘":""}${x.act!=null?`・App 紀錄 ${x.act}`:""}・${ptDs(x.ds||[x.d])}</small>`:x.r?`<small>${ptDs(x.ds||[x.d])}</small>`:""}${(Array.isArray(x.why)?x.why:[x.why]).filter(Boolean).map(w=>`<em>${esc(w)}</em>`).join("")}</div>
    ${x.st==="ask"?`<input class="prg-in" data-i="${i}" inputmode="numeric" value="${x.give||""}" placeholder="分數">`:`<span class="prg-n">${x.give?"+"+fmt(x.give):"0"}${x.claim!=null&&x.claim!==x.give?`<s>+${fmt(x.claim)}</s>`:""}</span>`}</div>`).join("")
   :`<p class="prg-e">貼上之後這裡會一項一項列出來</p>`; }
/* 加分前先算給管理員看：他現在有多少 ＋ 這次加的 ＝ 加完會是多少（還沒被他手機領走的加分也算進去） */
/* 11/20 每個粉絲的 App 把自己現在的積分放到一份大家共用、管理員讀得到的表（daisuki_pt_pub）：
   管理員那邊不一定讀得到別人「自己的」積分那筆，靠這份就一定對得到。積分有變、或超過 6 小時就更新一次。 */
const PT_PUB="daisuki_pt_pub";
function ptPub(){ try{ if(typeof HB==="undefined"||!HB_ON||!HB.tok||typeof kvCas!=="function") return; const s=session(); if(!s||!s.email||s.role!=="fan"||(s.admin&&!s.uni)) return; const e=String(s.email).toLowerCase(); if(e===DEMO_FAN||uniArt()) return;
  const p=Math.round(+points()||0), cur=(S.get(PT_PUB,{})||{})[e]; if(cur&&cur.p===p&&Date.now()-(cur.t||0)<6*36e5) return; if(ptPub.busy) return; ptPub.busy=1;
  kvCas(PT_PUB,v=>{ const o={...(v||{})}; const lim=Date.now()-14*864e5, el=(S.get(K.earnLog,[])||[]).filter(x=>x.ts>lim).slice(-120).map(x=>({k:x.k,n:x.n,why:x.why,ts:x.ts})); o[e]={p,t:Date.now(),e:el}; return {v:o}; })   /* 11/23 連 App 自動加分紀錄（14 天）一起回報，後台登記才對得到 */.catch(()=>{}).then(()=>{ ptPub.busy=0; }); }catch(e){} }
setTimeout(ptPub,6000); setInterval(ptPub,60000);
/* 11/19 修：有藝人身分的人（出道藝人、管理員本人）積分記在藝人積分上，不在粉絲那份 → 改讀藝人積分；email 一律小寫比對；
   有登入過新版但還沒賺過分（沒有積分那筆）的人算 0，不再說「還沒登入過」 */
function ptCurOf(email){ try{ email=String(email||"").toLowerCase(); const a=ACCOUNTS[email]||Object.entries(ACCOUNTS).find(([e])=>String(e).toLowerCase()===email)?.[1]||{}, m=a.member||a.home;
  if(m&&MEMBERS[m]&&typeof pointsOf==="function") return Math.round(((pointsOf(m)||{}).net)||0);
  let b=S.get(K.points+"@"+email,null); if(b==null){ const pb=(S.get(PT_PUB,{})||{})[email]; if(pb&&pb.p!=null){ const after=(S.get(K.ptGrants,[])||[]).filter(g=>g.to===email&&(g.ts||0)>(pb.t||0)).reduce((n,g)=>n+(+g.n||0),0); return Math.round(pb.p+after); } }   /* 公開表：他上次回報的積分＋之後才給他的分 */ if(b==null){ const seen=["ptGot","online","settings","notifs","owned"].some(k=>K[k]&&S.get(K[k]+"@"+email,null)!=null); if(!seen) return null; b=0; } const got=new Set(S.get(K.ptGot+"@"+email,[])||[]), pend=(S.get(K.ptGrants,[])||[]).filter(g=>g.to===email&&!got.has(g.id)).reduce((n,g)=>n+(+g.n||0),0); return Math.round(+b+pend); }catch(e){ return null; } }
/* 11/19 算分數時顯示等級：照積分算（跟 ME 頁同一套：練習生最高 T5、出道的至少 R1），加完會升／會掉就提醒 */
function lvAt(p,art){ let li=0,si=0; LV_TBL.forEach(([,th],i)=>th.forEach((v,j)=>{ if(p>=v){ li=i; si=j; } })); if(!art&&li>0){ li=0; si=4; } if(art&&li<1){ li=1; si=0; } return {li,si,k:li*10+si,code:lvCode(li,si),name:["練習生","新人","新銳","人氣","實力","當紅","王牌","巨星","傳奇"][li]}; }
function ptRegLv(email,c,n){ const a=ACCOUNTS[email]||{}, art=!!a.member, wl=isWealth(email), A=wl?wlAt(c):lvAt(c,art), B=wl?wlAt(c+n):lvAt(c+n,art), nm=String(a.name||"").replace(/^\S+\s+/,m=>/[\u{1D400}-\u{1D7FF}○¢¥€£$♦◆♛♔◈💎Λ]/u.test(m)?"":m).trim();   /* 名字前面原本的等級碼拿掉，換成新的 */
  return `<div class="prg-lv ${B.k>A.k?"up":B.k<A.k?"dn":""}"><span>${wl?"財富榜":"等級"}</span><b>${A.code} ${A.name}</b>${B.k===A.k?`<em>維持原樣</em>`:`<i>→</i><b>${B.code} ${B.name}</b><em>${B.k>A.k?"升級了！記得更新他的名字":"掉級了！記得更新他的名字"}</em>`}${B.k!==A.k&&nm?`<button class="prg-cp" data-a="prgCopy" data-v="${esc(B.code+" "+nm)}">複製新名字：${esc(B.code+" "+nm)}</button>`:""}</div>`; }
function ptRegMath(sum){ const P=ui.prg||{}, c=ptCurOf(P.email);
  return c==null?`<p class="prg-t">找不到他目前的積分：他打開更新後的 App 一次，這裡就會出現</p>`:`<div class="prg-math"><div><span>現在</span><b>${fmt(c)} 分</b></div><div><span>＋ 這次</span><b>${fmt(sum)} 分</b></div><hr><div class="t"><span>加完</span><b>${fmt(c+sum)} 分</b></div></div>${ptRegLv(P.email,c,sum)}`; }
function ptRegFoot(res){ const sum=res.items.reduce((n,x)=>n+(+x.give||0),0), bad=res.total!=null&&res.total!==res.claimSum, A=res.app;
  const app=A&&(A.L.length||A.share)?`<div class="prg-app"><b>App 裡的紀錄：自己加的、花掉的（不用登記，只是給你對照）</b>${A.L.map(g=>`<div><span>${ptDs([g.d])}・${esc(g.why)}</span><em>${g.n<0?"−":"+"}${fmt(Math.abs(g.n))}</em></div>`).join("")}${A.share?`<div><span>分潤（粉絲花在他身上的 ${A.share.pct}%）${Object.keys(A.share.by).length?"":"・這幾天沒有"}</span><em>+${fmt(A.share.n)}</em></div>`:""}${!A.L.length&&!A.share?"":""}</div>`:"";
  return `${app}${(res.notes||[]).map(n=>`<p class="prg-t">${esc(n)}</p>`).join("")}${res.total!=null?`<p class="prg-t ${bad?"bad":""}">登記寫總共 +${fmt(res.total)}${bad?`，但各項加起來是 +${fmt(res.claimSum)}`:""}</p>`:""}${sum>0?ptRegMath(sum):""}<button class="btn btn-main btn-block" data-a="prgGo" ${sum>0?"":"disabled"}>${sum>0?`加 ${fmt(sum)} 分`:"沒有可以加的分數"}</button>`; }
/* 檢查前先跟雲端同步到最新：大家剛傳的 TIE、留言、直播…都抓下來了才開始對數字 */
async function ptRegSync(){ const P=ui.prg; if(!P) return; P.sync=1; ptRegSt(); 
  try{ if(typeof HB!=="undefined"&&HB_ON&&HB.tok){ for(let i=0;i<8;i++){ const before=HB.since; await hbPoll(); if(HB.since===before) break; } } }catch(e){}
  if(ui.prg!==P) return; P.sync=0; P.syncAt=Date.now(); ptRegSt(); ptRegRun(); }
function ptRegSt(){ const P=ui.prg, el=document.getElementById("prgS"); if(!P||!el) return;
  el.innerHTML=P.sync?`<span class="prg-sp"></span>正在跟雲端同步最新資料，好了才會開始檢查…`:`<span>✓ 已同步到最新（${hm(P.syncAt)}）</span><button data-a="prgSync">再同步一次</button>`; el.classList.toggle("on",!!P.sync);
  const r=document.getElementById("prgR"), f=document.getElementById("prgF"); if(r) r.classList.toggle("wait",!!P.sync); if(f) f.classList.toggle("wait",!!P.sync); }
function ptRegOpen(email){ const a=ACCOUNTS[email]||{}; ui.prg={email,text:"",d:ymdK(Date.now()),res:null};
  setLayer(`<div class="tiei prg"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="返回">${I.back}</button><b>${esc(a.name||acctUser(email))} 的登記</b><span class="sh-sp"></span></header>
    <main class="tiei-body prg-p"><section class="card studio"><span class="fld-lab">哪一天（登記裡有寫日期就照寫的，像 1103-1104 會算成兩天）</span><label class="field"><input type="date" id="prgD" value="${ui.prg.d}"></label>
      <span class="fld-lab">把他在 LINE 的登記整段貼上</span><label class="field prg-ta"><textarea id="prgT" rows="7" placeholder="例如：\n11/10\n打卡 +50\n宣群 3 個 +300\n自戲 +500\n總共 +850"></textarea></label></section>
    <div class="section-h">檢查結果</div><p class="prg-s" id="prgS"></p><section class="card prg-l" id="prgR">${ptRegRows({items:[]})}</section><div id="prgF" class="prg-f">${ptRegFoot({items:[],total:null,claimSum:0})}</div></main></div>`,"prg"); ptRegSync(); }
function ptRegRun(){ const P=ui.prg; if(!P) return; if(P.sync){ const t=document.getElementById("prgT"); if(t) P.text=t.value; return; } const t=document.getElementById("prgT"), dd=document.getElementById("prgD"); if(t) P.text=t.value; if(dd&&dd.value) P.d=dd.value;
  P.res=ptRegCheck(P.email,P.text,P.d); const r=document.getElementById("prgR"), f=document.getElementById("prgF"); if(r) r.innerHTML=ptRegRows(P.res); if(f) f.innerHTML=ptRegFoot(P.res); }
document.addEventListener("input",e=>{ const id=e.target.id; if(id==="prgT"||id==="prgD"){ clearTimeout(ui.prgT); ui.prgT=setTimeout(ptRegRun,250); return; }
  if(e.target.classList&&e.target.classList.contains("prg-in")&&ui.prg&&ui.prg.res){ const x=ui.prg.res.items[+e.target.dataset.i]; if(x){ x.give=Math.max(0,Math.round(ptNum(e.target.value)||0)); const f=document.getElementById("prgF"); if(f) f.innerHTML=ptRegFoot(ui.prg.res); } } });
document.addEventListener("change",e=>{ if(e.target.id==="prgD") ptRegRun(); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="prgOpen"){ e.stopImmediatePropagation(); ptRegOpen(t.dataset.v); return; }
  if(a==="prgSync"){ e.stopImmediatePropagation(); ptRegSync(); return; }
  if(a==="prgCopy"){ e.stopImmediatePropagation(); const v=t.dataset.v||""; try{ navigator.clipboard.writeText(v).then(()=>toast("新名字複製好了"),()=>toast(v)); }catch(er){ toast(v); } return; }
  if(a==="prgGo"){ e.stopImmediatePropagation(); const P=ui.prg; if(!P||!P.res||P.sync) return; const by=myEmail(), now=Date.now(), L=S.get(K.ptGrants,[])||[]; let sum=0, n=0;
    P.res.items.forEach((x,i)=>{ const v=Math.round(+x.give||0); if(!x.r||v<=0) return; sum+=v; n++; L.push({id:"lr"+now.toString(36)+i+Math.random().toString(36).slice(2,5),to:P.email,n:v,why:`LINE 登記・${x.r.name}`.slice(0,30),by,ts:now,reg:{d:x.d,ds:x.ds||[x.d],k:x.r.name,n:v}}); });
    if(!sum){ toast("沒有可以加的分數"); return; } S.set(K.ptGrants,ptGrKeep(L)); layer.innerHTML=""; ui.prg=null; toast(`已加 ${fmt(sum)} 分給 ${acctUser(P.email)}（${n} 項）`); lsRerender(); return; }
  if(a==="prgRules"){ e.stopImmediatePropagation(); ui.prgRules=!ui.prgRules; const y=scrollY; render(); scrollTo(0,y); return; }
  if(a==="prgRulesSave"){ e.stopImmediatePropagation(); const v=((document.getElementById("prgRulesT")||{}).value||"").trim(); if(!v){ toast("先貼上積分表"); return; } const n=ptRulesParse(v).filter(r=>!r.neg).length; if(!n){ toast("看不懂這份積分表：每一項要用 ➞ 開頭，例如「➞打卡 +50｜一天一次」"); return; }
    S.set(PT_RULES_K,{text:v,ts:Date.now(),by:myEmail()}); toast(`積分表已更新（${n} 項）`); const y=scrollY; render(); scrollTo(0,y); return; }
  if(a==="prgRulesDef"){ e.stopImmediatePropagation(); ask("你貼的新版會被換掉，換回原本的積分表嗎？",()=>{ S.set(PT_RULES_K,null); render(); },{title:"換回原本的積分表",ok:"換回"}); return; }
},true);
function ptRegCard(){ const q=nz((ui.prgQ||"").trim()), L=Object.entries(ACCOUNTS).filter(([e,a])=>e!==DEMO_FAN&&!/^try_/.test(acctUser(e))).sort((a,b)=>acNo(a[1])-acNo(b[1])||acctUser(a[0]).localeCompare(acctUser(b[0]))).filter(([e,a])=>!q||hit(q,acctUser(e),a.name,realName(e)));
  const R=ptRulesParse(ptRulesText()).filter(r=>!r.neg), cur=S.get(PT_RULES_K,null);
  return `<section class="card studio prg-c"><h3>LINE 登記</h3><p class="prg-d">點一個人，把他在 LINE 留言區的登記貼上，會照積分表檢查算錯、超過上限、重複登記，再一次加分。</p>
    <label class="field">${I.search}<input id="prgQ" placeholder="輸入文字" value="${esc(ui.prgQ||"")}" autocomplete="off"></label>
    <div class="pta-list">${L.map(([e,a])=>`<button class="pta-r" data-a="prgOpen" data-v="${esc(e)}"><b>${esc(acctUser(e))}</b><small>${esc(a.name||"")}${realName(e)?"・"+esc(realName(e)):""}・${acKindLb[acKind(e,a)]}</small><i>›</i></button>`).join("")||`<p class="me-none">找不到</p>`}</div>
    <button class="prg-rh" data-a="prgRules" aria-expanded="${!!ui.prgRules}"><span>積分表（#KISS）<small>${R.length} 項・${cur?`${ymd(cur.ts)} ${esc(acctUser(cur.by||""))} 更新`:"原本那份"}</small></span><i class="${ui.prgRules?"up":""}">${I.back}</i></button>
    ${ui.prgRules?`<label class="field prg-ta"><textarea id="prgRulesT" rows="10" placeholder="把新版的積分表整份貼上">${esc(ptRulesText())}</textarea></label><p class="prg-d">每一項用 ➞ 開頭，例如「➞打卡 +50｜一天一次」「➞自戲 +500｜一篇 300 字以上，一天最多 1,000 分」。寫「（自動）」的不用登記，寫「+？？」的會讓管理員自己填分數。</p><div class="prg-rb"><button class="btn btn-main" data-a="prgRulesSave">儲存積分表</button>${cur?`<button class="btn btn-soft" data-a="prgRulesDef">換回原本的</button>`:""}</div>`:""}</section>`; }
document.addEventListener("input",e=>{ if(e.target.id!=="prgQ") return; ui.prgQ=e.target.value; const pos=e.target.selectionStart; lsRerender(); const i=document.getElementById("prgQ"); if(i){ i.focus(); i.setSelectionRange(pos,pos); } });
/* 清單：日曆找某一天（📅）＋ 太長先收起來 */
const calF=k=>((ui.calF||{})[k])||"";
function calFilter(k,L,ts){ const d=calF(k); if(!d) return L; const t0=new Date(d+"T00:00:00").getTime(); return L.filter(x=>{ const t=ts(x); return t>=t0&&t<t0+864e5; }); }
const calPick=k=>`<span class="cal-pk">${calF(k)?`<button class="cal-x" data-a="calClr" data-v="${k}">${calF(k).slice(5).replace("-","/")} ✕</button>`:""}<label class="cal-btn" aria-label="用日曆找"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg><input type="date" data-calf="${k}" value="${calF(k)}"></label></span>`;
const calMore=k=>((ui.calAll||{})[k])?1e9:10;
const calMoreBtn=(k,n)=>n>10?`<button class="cal-more" data-a="calAll" data-v="${k}">${((ui.calAll||{})[k])?"收起來":`顯示全部（${n}）`}</button>`:"";
document.addEventListener("change",e=>{ const k=e.target.dataset&&e.target.dataset.calf; if(!k) return; ui.calF={...(ui.calF||{}),[k]:e.target.value}; const y=scrollY; render(); scrollTo(0,y); });
document.addEventListener("input",e=>{ const id=e.target.id; if(!ui.ptD||!["ptQ","ptN","ptWhy"].includes(id)) return; const k={ptQ:"q",ptN:"n",ptWhy:"why"}[id]; ui.ptD[k]=e.target.value;
  if(id==="ptQ"){ const pos=e.target.selectionStart; lsRerender(); const i=document.getElementById("ptQ"); if(i){ i.focus(); i.setSelectionRange(pos,pos); } } });
function feedDeliver(){ ptCollect(); try{ const s=session(); if(!s||s.role!=="fan") return false; const F=S.get(K.feed,[]); let seen=S.get(K.feedSeen,null);
  if(seen===null){ S.set(K.feedSeen,F.map(e=>e.id).slice(0,500)); return false; }   // 新帳號：之前的通知不補送
  const have=new Set(seen), me=myEmail(), fol=followed(), st=getSettings(), add=[];
  F.forEach(e=>{ if(have.has(e.id)) return; have.add(e.id); seen.unshift(e.id); const a=String(e.aud||"");
    const ok=a==="all"?true:a.startsWith("g:")?fol.includes(a.slice(2)):a.startsWith("gs:")?a.slice(3).split(",").some(x=>fol.includes(x)):a.startsWith("tix:")?!!myTix()[a.slice(4)]:a.startsWith("tie:")?(isActive(a.slice(4))&&!tieSet(a.slice(4)).muted):a.startsWith("u:")?a.slice(2)===me:a.startsWith("us:")?a.slice(3).split(",").includes(me):false;   /* 12/22 us:＝好幾個人（一則就好，不洗掉大家的通知） */
    if(ok&&st[e.kind]!==false){ const {aud,...n}=e; if(n.vis==="ms"&&!isMember(n.group)) n.text="查看Membership貼文"; add.push(n); } });
  if(seen.length!==S.get(K.feedSeen,[]).length) S.set(K.feedSeen,seen.slice(0,500));
  if(add.length){ S.set(K.notifs,[...add,...S.get(K.notifs,[])].slice(0,100)); S.set(K.unread,"1"); setTimeout(()=>iaBanner(add[0]),60); return true; } return false; }catch(e){ return false; } }
