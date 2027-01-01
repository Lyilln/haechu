/* HAECHU｜回歸行程：把打歌、簽售、綜藝、廣告、雜誌、演唱會排在同一張行程上（1/1，她：看不出來這些有連結）
   ・cbAt(團, 時間)：那個時間點屬於哪一次回歸；cbEvs：那次回歸的所有活動，都是現有資料算出來的，不另外存
   ・藝人 FOC →「回歸行程」、粉絲社群 →「宣傳行程」看的是同一張；藝人多看得到邀約怎麼來的、還缺什麼
   ・廣告、雜誌、綜藝、演唱會、新聞裡面都有一條「《歌名》回歸活動」，點了回到這張 */
const cbSongs=gid=>{ const m=getMShow(); return [...m.songs,...(m.ended||[])].filter(s=>s&&!s.demo&&s.gid===gid&&songRel(s)); };
function cbAt(gid,ts){ if(!gid||!groupOf(gid)||isNpcG(gid)) return null; const s=cbSongs(gid).filter(s=>ts>=songRel(s)-864e5&&ts<=songEndTs(songRel(s))).sort((a,b)=>songRel(b)-songRel(a))[0]; if(!s) return null; const r=songRel(s), pe=songPromoEnd(r), n=Date.now();
  return {id:gid+"|"+weekKey(r),gid,s,rel:r,pe,end:songEndTs(r),wk:n<pe?0:Math.floor((n-pe)/6048e5)+1}; }
const cbLast=gid=>{ const s=cbSongs(gid).filter(s=>songRel(s)<=Date.now()).sort((a,b)=>songRel(b)-songRel(a))[0]; return s?cbAt(gid,songRel(s)):null; };
const cbHref=(gid,art)=>art?"#/artist?tab=foc&p=cb":"#/fan/core?p=cbs&id="+encodeURIComponent(gid);
const cbCovH=cb=>`<span class="cbs-cv">${songCover(cb.gid,cb.s.title)}</span>`;
const CS_I={mv:'<path d="M9 7.5v9l7-4.5z"/><rect x="3" y="4" width="18" height="16" rx="3"/>',win:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.5 3.4 5M17 6h3c0 3-1 4.5-3.4 5M12 14v4M8 20h8"/>',stage:'<path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4"/>',sign:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',concert:'<path d="M12 3v9M9 21h6M10 12h4l-1 9h-2zM12 3l2 2-2 3-2-3zM4 6l2 2M20 6l-2 2"/>'};
const csIc=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${CS_I[k]}</svg>`;
/* 這次回歸的所有活動 */
function cbEvs(cb,art){ const n=Date.now(), M=new Set(cbMids(cb.gid)), L=[], inn=t=>t>=cb.rel-864e5&&t<=cb.end, has=a=>(a||[]).some(m=>M.has(m)), rec=cbRec(cb), B=art?"#/artist?tab=foc&p=":"#/fan/core?p=";
  const why=k=>{ if(!art) return ""; const r=rec[k]; return r&&r.why==="heat"?`熱度到 ${CB_TH[k]} 倍找上門`:r&&r.why==="base"?"公司幫你們談的":""; };
  L.push({ts:cb.rel,k:"mv",t:"MV・音源公開",s:songName(cb.s),im:songCover(cb.gid,cb.s.title)}); if(cb.pe>cb.rel) L.push({ts:cb.pe,k:"stage",t:"開始打歌",s:"音樂節目開始排名",go:B+(art?"honor":"promo")});
  const W=getMShow().wins||{}; for(const w in W) SHOWS.forEach(x=>{ if(W[w]&&W[w][x.id]===cb.s.id) L.push({ts:wkDate(w).getTime()+((x.day+6)%7)*864e5+20*36e5,k:"win",t:`${x.name} 一位`,s:"打歌舞台",go:B+(art?"honor":"promo")}); });
  fsAll().filter(e=>e.group===cb.gid&&e.id!=="fsshow"&&inn(e.startTs||e.ts||0)).forEach(e=>L.push({ts:e.startTs||e.ts,k:"sign",t:e.title||"視訊簽售",s:e.status==="live"?"進行中":e.status==="done"?"結束了":"買專輯就能抽",go:art?B+"sign":"#/fan/core?p=fsl"}));
  if(art&&rec.show&&rec.show.st==="wait"&&n<cb.end) L.push({ts:rec.show.ts,k:"show",t:`《${VSHOW[rec.show.k].name}》想找${cbYou(cb.gid)}`,s:why("show"),bg:`co/vs/${rec.show.k}.webp?v=1228`,hot:"回覆",go:B+"show"});
  vsAll().filter(e=>!String(e.id).startsWith("demo_")&&VSHOW[e.show]&&inn(e.ts)&&has(e.mids)).forEach(e=>L.push({ts:e.ts,k:"show",t:VSHOW[e.show].name,s:[e.st==="on"?"播出中":"綜藝",rec.show&&rec.show.ep===e.id?why("show"):""].filter(Boolean).join("・"),bg:`co/vs/${e.show}.webp?v=1228`,go:B+"show&id="+e.id}));
  bzAll().filter(b=>!String(b.id).startsWith("demo_")&&inn(b.ts)&&has(b.mids)).forEach(b=>{ const sub=bzSubs(b), my=art&&(session()||{}).member, a=my&&(b.ans||{})[my]||{}, todo=art&&bzOpen(b)&&b.mids.includes(my)&&!a.img&&a.st!=="no"; if(!art&&(!sub.length||!bzOut(b))) return; if(art&&!sub.length&&!bzOpen(b)) return;
    L.push({ts:b.ts,k:b.type,t:b.type==="mag"?`${b.name} ${b.issue?+String(b.issue).split(".")[1]+" 月號":""}`:`${b.name} 廣告`,s:[todo?(a.st==="ok"?"等你交照片":"等你回覆"):b.type==="mag"?(bzOut(b)?"雜誌上架":"拍攝中"):sub.length&&bzOut(b)?"廣告公開":"拍攝中",rec[b.type]&&rec[b.type].id===b.id?why(b.type):""].filter(Boolean).join("・"),im:sub.length?bzPhoto(b,sub[0]):`<i style="background:var(--ink)">${esc(b.name.slice(0,1))}</i>`,hot:todo?(a.st==="ok"?"交件":"回覆"):"",go:B+"biz&id="+b.id}); });
  const RE=new Set(ccReList(cb.gid,!art).map(c=>c.id));
  getConcerts().filter(c=>c.gid===cb.gid&&inn(c.startTs)).forEach(c=>{ const S0=c.setlist||[], so=S0.filter(x=>x.sid).length, tk=S0.filter(x=>x.tk).length, over=c.ended||c.endTs<=n, on=!over&&c.startTs<=n, sub=[];
    if(!over&&art) sub.push([so?"歌單":"排歌單",[so?`${so} 首`:"還沒排",tk?`中間說話 ${tk} 次`:""].filter(Boolean).join("・"),`data-a="uniGo" data-v="${B}concert"`]); if(RE.has(c.id)) sub.push(["散場重看",`${Math.max(1,Math.round(ccReLen(c)/60))} 分`,`data-a="ccRe" data-id="${c.id}"`]);
    L.push({ts:c.startTs,k:"concert",t:c.title||"演唱會",s:`${on?"演唱會進行中":over?"演唱會":evWhen(c.startTs)+" 開演"}${c.tour?"・世巡":""}`,go:B+"concert",sub}); });
  return L.sort((a,b)=>a.ts-b.ts); }
function csRow(e,p){ const d=new Date(e.ts), same=p&&dayStart(p.ts)===dayStart(e.ts), tag=e.go?"button":"div";
  return `<${tag} class="cbs-e${same?" same":""}${e.sub&&e.sub.length?" nob":""}"${e.go?` data-a="uniGo" data-v="${esc(e.go)}"`:""}><time><b>${d.getDate()}</b><i>${"日一二三四五六"[d.getDay()]}</i></time><span class="cbs-th"${e.bg?` style="background-image:url(${e.bg})"`:""}>${e.bg?"":e.im||csIc(e.k)}</span><span class="cbs-x"><b>${esc(e.t)}</b><small${e.hot?' class="hot"':""}>${esc(e.s||"")}</small></span>${e.hot?`<em>${e.hot}</em>`:""}</${tag}>${e.sub&&e.sub.length?`<div class="cbs-sub">${e.sub.map(([a,b,at])=>`<button ${at}>${a}<span>${b}</span></button>`).join("")}</div>`:""}`; }
/* 整張行程 */
function csHtml(cb,art){ const n=Date.now(), E=cbEvs(cb,art), cur=n>cb.end?9:cb.wk; let h=`<section class="cbs-h">${cbCovH(cb)}<div><small>${esc(groupOf(cb.gid).name)}</small><h2>${esc(cb.s.title||"")}</h2><small>${cur>MSA.WEEKS?"宣傳結束了":`${cbWkN(cb.wk)}　到 ${cbD(cb.end-1)}`}</small></div></section><div class="cbs-bar">${[0,1,2,3,4].map(i=>`<i class="${i<cur?"ok":i===cur?"on":""}"></i>`).join("")}</div>`;
  for(let i=0;i<=MSA.WEEKS;i++){ const a=i?cb.pe+(i-1)*6048e5:Math.min(cb.rel,cb.pe), b=i?a+6048e5:cb.pe; if(b<=a) continue; const L=E.filter(e=>(i===0||e.ts>=a)&&(e.ts<b||i===MSA.WEEKS)); if(!L.length&&i>cur&&i<MSA.WEEKS&&!art) continue;
    h+=`<section class="cbs-w ${i>cur?"off":""}"><header><b>${cbWkN(i)}</b><span>${cbD(a)} – ${cbD(b-1)}</span>${i===cur?"<em>現在</em>":""}</header>${L.map((e,j)=>csRow(e,L[j-1])).join("")||`<p class="cbs-no">${i<cur?"這週沒有其他活動":"還沒有活動"}</p>`}</section>`; }
  return h; }
/* 藝人：還可以加什麼。綜藝、廣告、雜誌照熱度來，直接寫還差多少 */
function csMore(cb){ const got=cbGot(cb), x=ccHeat(cb.gid).x, n=Date.now(), fs=fsAll().some(e=>e.group===cb.gid&&(e.startTs||e.ts||0)>=cb.rel), cc=getConcerts().some(c=>c.gid===cb.gid&&!c.ended&&c.endTs>n), R=[];
  ["show","ad","mag"].forEach(k=>{ if(!got[k]) R.push(`<div class="r"><b>${CB_N[k]}</b><span>熱度到 ${CB_TH[k]} 倍會找上門</span></div>`); else if(k==="show"&&got[k].st==="no") R.push(`<div class="r"><b>綜藝</b><span>這次婉拒了</span></div>`); });
  if(!fs) R.push(`<button data-a="focGo" data-v="sign"><b>簽售</b><span>這次還沒辦</span><em>去看</em></button>`); if(!cc) R.push(`<button data-a="focGo" data-v="concert"><b>演唱會</b><span>排歌單、說話時間</span><em>開一場</em></button>`);
  return `<section class="cbs-m"><h3>還可以加的</h3><p class="cbs-ht">${x==null?"熱度還在記錄，滿兩週就比得出來。":`這週熱度 <b>${x.toFixed(1)} 倍</b>，跟前四週比。`}投票、買專輯、播 MV、按愛心、追蹤都算。</p>${R.join("")}</section>`; }
function viewComeback(mid){ const gid=MEMBERS[mid].group, cb=cbNow(gid), old=!cb&&cbLast(gid); if(!cb) return focHead("回歸行程")+`<main class="page foc cbs">${old?csHtml(old,true):`<section class="cb-top"><h2>下一次回歸</h2><p>新歌的 MV 公開那天開始算，宣傳一週、打歌四週。簽售、綜藝、廣告、雜誌、演唱會都會排在這裡。</p></section>`}</main>`;
  return focHead("回歸行程")+`<main class="page foc cbs">${csHtml(cb,true)}${csMore(cb)}</main>`; }
/* 粉絲 */
function viewCbsFan(gid){ const cb=groupOf(gid)&&(cbNow(gid)||cbLast(gid)); return coreHead("宣傳行程")+`<main class="page cbs">${cb?csHtml(cb,false):`<p class="me-none">還沒有行程</p>`}</main>`; }
/* 社群首頁：接下來的三個（都過了就放最近三個） */
function cbHomeSec(gid){ try{ const cb=cbNow(gid); if(!cb) return ""; const E=cbEvs(cb,false), n=dayStart(Date.now()), nx=E.filter(e=>e.ts>=n), L=(nx.length>=3?nx:E).slice(nx.length>=3?0:-3); if(nx.length>=3) L.length=3;
  return `${cmSec("Promotion")}<section class="card cm-card cbs-pv">${L.map((e,i)=>csRow(Object.assign({},e,{sub:0}),L[i-1])).join("")}<button class="cm-go" data-a="uniGo" data-v="${cbHref(gid)}">《${esc(cb.s.title)}》的宣傳行程 <span>→</span></button></section>`; }catch(e){ console.warn("cbHome",e); return ""; } }
/* 那一條：這是哪次回歸的活動 */
function cbTag(gid,ts,art,own){ try{ const cb=own||cbAt(gid,ts); if(!cb) return ""; return `<button class="cbs-tag" data-a="uniGo" data-v="${cbHref(cb.gid,art)}">${cbCovH(cb)}<span><b>《${esc(cb.s.title)}》回歸活動</b><small>${esc(groupOf(cb.gid).name)}・看整個行程</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`; }catch(e){ return ""; } }
const cbTagM=(mids,ts,art)=>{ for(const m of mids||[]){ const g=MEMBERS[m]&&MEMBERS[m].group, h=g&&cbTag(g,ts,art); if(h) return h; } return ""; };
