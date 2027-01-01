/* =========================================================
   各公司的官方文案（出道／回歸預告、排程表、Teaser、概念照、曲目表、影片、發行）
   ・四大公司照真實官方帳號的寫法：
     SM   ：英文標籤式，專輯名用【】，「➫ 2025.02.24 6PM (KST)」，最後一排 hashtag
     HYBE ：Weverse 公告式（[Notice]、您好，這裡是…），內容貼文用 '單引號' 和 Ver.
     JYP  ：<專輯名>、日期後面加（星期）、M/V Teaser
     YG   ：全大寫、[專輯名]、TEASER POSTER、0AM (KST)、出道用 WHO'S NEXT?
   ・自創三間：參考中小公司，各自一種風格
     PAPERMOON   ：月亮、紙信、小寫、詩句
     BLUE HOUR   ：時刻表、倒數、時間碼
     DOLPUNG Lab.：實驗室報告、編號、進度條
   ・App 裡的時間就當作 KST
   ========================================================= */
/* App 裡的時間就當作 KST（藝人選的發布時間原樣顯示） */
const KST=ts=>{ const d=new Date(ts); return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),h:d.getHours(),mi:d.getMinutes(),w:d.getDay()}; };
const p2=n=>String(n).padStart(2,"0");
const kDot=ts=>{ const k=KST(ts); return `${k.y}.${p2(k.m)}.${p2(k.d)}`; };
const kDash=ts=>{ const k=KST(ts); return `${k.y}-${p2(k.m)}-${p2(k.d)}`; };
const kAP=ts=>{ const k=KST(ts), h=k.h===0?0:(k.h%12||12); return `${h}${k.mi?":"+p2(k.mi):""}${k.h<12?"AM":"PM"}`; };   /* 午夜寫 0AM（韓國公司的寫法） */
const k24=ts=>{ const k=KST(ts); return `${p2(k.h)}:${p2(k.mi)}`; };
const kW=ts=>["SUN","MON","TUE","WED","THU","FRI","SAT"][KST(ts).w];
const kWzh=ts=>"日一二三四五六"[KST(ts).w];
const kZh=ts=>{ const k=KST(ts); return `${k.y} 年 ${k.m} 月 ${k.d} 日（${kWzh(ts)}）${k.h<12?"上午":k.h<18?"下午":"晚上"} ${k.h%12||12} 點${k.mi?` ${k.mi} 分`:""}`; };
const REL_EN={"單曲":"Single","數位單曲":"Digital Single","EP":"EP","迷你專輯":"Mini Album","正規專輯":"Album","改版專輯":"Repackage Album","電子專輯":"E-Album"};
const relEn=s=>REL_EN[s.rtype]||"";   /* 沒選發行型態就不寫，不要亂寫成 Album */
const tag=v=>"#"+String(v||"").replace(/[\s'"「」《》【】<>\[\]]/g,"");
const lc=v=>String(v||"").toLowerCase();
/* 這一則要用的時間：預告、排程表寫發行時間；其他寫自己的時間 */
function capTimes(s,x){ const plan=promoPlan(s), rel=plan.find(y=>y.k==="rel"), relTs=rel?rel.ts:s.day, days=Math.max(0,Math.ceil((relTs-((x&&x.ts)||Date.now()))/864e5)); return {relTs,days}; }

function coCap0(co,k,s,x){ x=x||{}; const N=s.name, T=s.title||N, db=s.k==="db", {relTs,days}=capTimes(s,x), n=x.no||1, tot=x.tot||1, R=relEn(s), RZ=s.rtype||"作品", R1=R?`${db?"The 1st ":""}${R} `:"";
  const kindEn={sched:"Scheduler",teaser:"Teaser Image",concept:"Concept Photo",trk:"Track List",medley:"Highlight Medley",film:"Concept Film",mvt:"MV Teaser"};
  if(x.nm&&k!=="rel"&&k!=="sc"&&k!=="annDb"&&k!=="annCb"){ kindEn._nm=x.nm; k="_nm"; }   /* 自己改的名稱：用這間公司一般的寫法，名稱換成她的 */
  switch(co){
  case "SM": { const hd=`${N} ${R1}【${T}】`, when=`➫ ${kDot(relTs)} ${kAP(relTs)} (KST)`, tg=`${tag(N)} ${tag(T)}`;
    if(k==="annDb") return {t:"SM NEW ARTIST",b:`${N}\n${R1}【${T}】\n\n${when}\n\n${tg}`};
    if(k==="annCb") return {t:hd,b:`${when}\n\n${tg}`};
    if(k==="rel") return {t:hd,b:`➫ NOW ON SALE\n\n${tg}`};
    if(k==="concept") return {t:hd,b:`${x.n?`'${x.n}' `:""}Concept Photo${tot>1?` #${n}`:""}\n${when}\n\n${tg}`};
    if(k==="teaser") return {t:hd,b:`Teaser Image #${n}\n${when}\n\n${tg}`};
    if(k==="mvt") return {t:hd,b:`'${T}' MV Teaser\n${when}\n\n${tg}`};
    return {t:hd,b:`${kindEn[k]}\n${when}\n\n${tg}`}; }
  case "HYBE": { const when=`${kDot(relTs)} ${kAP(relTs)} (KST)`, tg=`${tag(N)} ${tag(T)}`;
    if(k==="annDb"||k==="annCb") return {t:db?`[Notice] ${N} 出道相關公告`:`[Notice] ${N} ${RZ}《${T}》發行相關公告`,
      b:`您好，這裡是 HYBE。\n\n${db?`新人${s.solo?"SOLO 藝人":""} ${N} 將於 ${kZh(relTs)}（韓國時間）發行出道${RZ}《${T}》，正式出道。`:`${N} 將於 ${kZh(relTs)}（韓國時間）發行${RZ}《${T}》。`}\n\n發行前將陸續公開概念照、預告影片等內容，詳細日程請參考之後公開的排程表。\n\n請大家給予 ${N} 溫暖的關注與支持。\n謝謝。`};
    if(k==="rel") return {t:`${N} '${T}' Official MV`,b:`Out Now\n\n${tg}`};
    if(k==="concept") return {t:`${N} '${T}' Concept Photo`,b:`${x.n?`'${x.n}' Ver.`:`Ver. ${n}`}\n\n${when}\n${tg}`};
    if(k==="teaser") return {t:`${N} '${T}' Teaser Image`,b:`${tot>1?`#${n}\n\n`:""}${when}\n${tg}`};
    if(k==="mvt") return {t:`${N} '${T}' Official MV Teaser`,b:`${when}\n${tg}`};
    if(k==="sched") return {t:`${N} '${T}' Promotion Schedule`,b:`${when}\n${tg}`};
    return {t:`${N} '${T}' ${kindEn[k]}`,b:`${when}\n${tg}`}; }
  case "JYP": { const when=`${kDot(relTs)} (${kW(relTs)}) ${kAP(relTs)} KST`, tg=`${tag(N)} ${tag(T)}`, hd=`${N} <${T}>`;
    if(k==="annDb") return {t:"JYP NEW ARTIST",b:`${N}\n${R?`1st ${R} `:""}<${T}>\n\n${when}\n\n${tg}`};
    if(k==="annCb") return {t:hd,b:`${R?R+"\n\n":""}${when}\n\n${tg}`};
    if(k==="rel") return {t:hd,b:`"${T}" M/V\nOUT NOW\n\n${tg}`};
    if(k==="mvt") return {t:`${N} "${T}" M/V Teaser`,b:`${when}\n\n${tg}`};
    if(k==="concept") return {t:hd,b:`Concept Photo${x.n?` - ${x.n}`:` ${n}`}\n\n${when}\n\n${tg}`};
    if(k==="teaser") return {t:hd,b:`Teaser Image ${n}\n\n${when}\n\n${tg}`};
    return {t:hd,b:`${kindEn[k]}\n\n${when}\n\n${tg}`}; }
  case "YG": { const U=String(N).toUpperCase(), RU=R?((db?"1ST ":"")+R.toUpperCase()+" "):"", when=`${kDot(relTs)} ${kAP(relTs)} (KST)`, tg=`${tag(N)} ${tag(T)} #YG`;
    if(k==="annDb") return {t:"WHO'S NEXT?",b:`YG NEW ARTIST\n${U}\n\n${when}\n\n${tg}`};
    if(k==="annCb") return {t:`${U} - ${RU}[${T}]`,b:`COMING SOON\n${when}\n\n${tg}`};
    if(k==="rel") return {t:`${U} - '${T}' M/V`,b:`OUT NOW\n\n${tg}`};
    if(k==="mvt") return {t:`[${U}] '${T}' M/V TEASER`,b:`${when}\n\n${tg}`};
    if(k==="teaser") return {t:`${U} - ${RU}[${T}] TEASER POSTER`,b:`${tot>1?`#${n}\n`:""}${when}\n\n${tg}`};
    if(k==="concept") return {t:`${U} - ${RU}[${T}] ${x.n?String(x.n).toUpperCase()+" ":""}CONCEPT PHOTO`,b:`${when}\n\n${tg}`};
    if(k==="sched") return {t:`${U} - ${RU}[${T}] PROMOTION SCHEDULE`,b:`${when}\n\n${tg}`};
    return {t:`${U} - [${T}] ${kindEn[k].toUpperCase()}`,b:`${when}\n\n${tg}`}; }
  case "PAPERMOON": { const n0=lc(N), when=`${kDot(relTs)} · ${k24(relTs)}`;
    if(k==="annDb") return {t:"🌙 papermoon letter",b:`紙做的月亮上，又多了一顆星。\n\n${n0}\n「${lc(T)}」\n${when} kst\n\n一起等月亮升起吧。`};
    if(k==="annCb") return {t:"🌙 papermoon letter",b:`${n0} 寫了一封新的信。\n\n「${lc(T)}」\n${when} kst\n\n請在月亮最圓的那天打開它。`};
    if(k==="rel") return {t:`🌙 ${n0} — 「${lc(T)}」`,b:`今晚，月亮升起了。\nout now.`};
    if(k==="sched") return {t:`🌙 ${n0} — moon calendar`,b:`還有 ${days} 個夜晚。\n${when} kst`};
    if(k==="teaser") return {t:`🌙 ${n0} — 「${lc(T)}」`,b:`teaser image no.${n}\n${when} kst`};
    if(k==="concept") return {t:`🌙 ${n0} — 「${lc(T)}」`,b:`concept photo · ${lc(x.n||"no."+n)}\n${when} kst`};
    if(k==="trk") return {t:`🌙 ${n0} — tracklist`,b:`這封信裡，一共有幾首歌呢？\n${when} kst`};
    return {t:`🌙 ${n0} — 「${lc(T)}」`,b:`${lc(kindEn[k])}\n${when} kst`}; }
  case "BLUE HOUR": { const U=String(N).toUpperCase(), d=`${p2(KST(relTs).m)}.${p2(KST(relTs).d)} ${kW(relTs)} ${k24(relTs)} KST`, cd=days>0?`T-${days} DAYS`:"T-0";
    if(k==="annDb") return {t:`BLUE HOUR ── ${k24(relTs)}`,b:`[ NEW ARTIST ]\n${U}\n${T}\n\n${d}\n${cd}`};
    if(k==="annCb") return {t:`BLUE HOUR ── ${k24(relTs)}`,b:`[ ${U} ]\n${T}\n\n${d}\n${cd}`};
    if(k==="rel") return {t:`[${U}] ${T}`,b:`── 00:00:00\nNOW PLAYING`};
    if(k==="sched") return {t:`[${U}] ${T}`,b:`TIMETABLE\n${d}\n${cd}`};
    if(k==="teaser") return {t:`[${U}] ${T}`,b:`TEASER IMAGE ${n}/${tot}\n${d}\n${cd}`};
    if(k==="concept") return {t:`[${U}] ${T}`,b:`CONCEPT PHOTO ── ${String(x.n||n).toUpperCase()}\n${d}\n${cd}`};
    return {t:`[${U}] ${T}`,b:`${kindEn[k].toUpperCase()}\n${d}\n${cd}`}; }
  case "DOLPUNG Lab.": { const i=(x.idx||0)+1, all=x.all||1, pct=k==="rel"?100:Math.round(i/all*100), bar="▓".repeat(Math.round(pct/10))+"░".repeat(10-Math.round(pct/10)), rep=`REPORT #${String((strHash(s.id)%900)+100)}-${p2(i)}`, launch=`${kDash(relTs)} ${k24(relTs)} KST`;
    if(k==="annDb"||k==="annCb") return {t:`DOLPUNG Lab. ${rep}`,b:`PROJECT  ${N}\nTYPE  ${db?"DEBUT":"COMEBACK"}${R?" · "+R.toUpperCase():""}\nTITLE  ${T}\nLAUNCH  ${launch}\n\nWE BELIEVE IN INNOVATION.`};
    if(k==="rel") return {t:`DOLPUNG Lab. / ${N}`,b:`PROJECT ${N} — LAUNCHED.\n${T} OUT NOW.\nPROGRESS ${bar} 100%`};
    const f={sched:"EXPERIMENT SCHEDULE",teaser:`FILE ${p2(n)} — TEASER IMAGE`,concept:`FILE ${p2(n)} — CONCEPT PHOTO${x.n?` (${String(x.n).toUpperCase()})`:""}`,trk:"TRACK DATA",medley:"AUDIO SAMPLE — HIGHLIGHT MEDLEY",film:"VISUAL DATA — CONCEPT FILM",mvt:"VISUAL DATA — MV TEASER"}[k]||kindEn[k];
    return {t:`DOLPUNG Lab. / ${N}`,b:`${f}\nLAUNCH ${launch}\nPROGRESS ${bar} ${pct}%`}; }
  default: return {t:k==="annDb"?`✨ 出道預告｜「${N}」`:k==="annCb"?`📢 回歸預告｜${N}《${T}》`:`${N}《${T}》${x.nm||PR_KIND[k]||""}`,b:k==="annDb"||k==="annCb"?`${mdTxt(relTs)} 見！`:""}; } }
/* 歌名／專輯名：不要【】<>[]「」這些括號，改用粗體特殊字；標題裡的歌名自己換一行 */
const TT0="\u0001", TT1="\u0002";
/* 歌手、團體名字也不要括號 */
function capNoBr(c,N){ if(!N) return c; const es=v=>String(v).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), alt=[N,N.toLowerCase(),N.toUpperCase()].map(es).join("|");
  const re=new RegExp(`[【<\\[「'"]\\s*(${alt})\\s*[】>\\]」'"]`,"g"), re2=new RegExp(`(^|[^#\\w\u0003-])(${alt})(?![\\w-])`,"g"),
    f=v=>String(v||"").replace(re,"$1").replace(re2,(m,p1,g)=>p1+"\u0003"+g+"\u0004"); return {t:f(c.t),b:f(c.b)}; }
function coCap(co,k,s,x){ if(k==="sc"){ const db=s.k==="db", pr=s.pr||{}; return {t:`${s.name} ${db?"DEBUT":"COMEBACK"} SHOWCASE`,b:`${s.name}${s.title?`《${s.title}》`:""} ${db?"出道":"回歸"} Showcase 今天 ${pr.sc} 開始！\n一起見證${db?"出道":"回歸"}後的第一個舞台 💜`}; }
  const c=capNoBr(coCap0(co,k,s,x),s&&s.name), T=(s&&s.title)||""; if(!T) return c;
  const es=v=>String(v).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), alt=[T,T.toLowerCase(),T.toUpperCase()].map(es).join("|");
  const re=new RegExp(`(^|[^#\\w-])[【<\\[「'"]?(${alt})[】>\\]」'"]?(?![\\w-])`,"g"), mark=v=>String(v||"").replace(re,(m,p1,g)=>p1+TT0+g+TT1);
  let t=mark(c.t), b=mark(c.b); const i=t.indexOf(TT0); if(i>0) t=t.slice(0,i).replace(/\s+$/,"")+"\n"+t.slice(i);
  return {t,b}; }
const capRich=v=>esc(String(v||"").replace(/「([^」《》]{1,30})」(?=[^\s，。！？、｜）)])/g,"\u0003$1\u0004 ").replace(/「([^」《》]{1,30})」/g,"\u0003$1\u0004")).replace(/\u0003([\s\S]*?)\u0004/g,'<b class="cp-nm">$1</b>').replace(/\u0001([\s\S]*?)\u0002/g,'<b class="cp-tt">$1</b>').replace(/\n/g,"<br>");

const capHtml=c=>`<p class="cp-t">${capRich(c.t)}</p>${c.b?`<p class="cp-x cp-cap">${capRich(c.b)}</p>`:""}`;
