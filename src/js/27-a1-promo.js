/* HAECHU｜宣傳排程、試玩訊息、人事異動、官方文案 */
/* =========================================================
   出道／回歸的宣傳排程（公司官方帳號自動發）
   ・申請表多了：每天發布時間、排程表、曲目表、概念照（多版本）、Highlight Medley／概念影片（二選一）
   ・核准後，從隔天開始照藝人選的時間一則一則發，到出道／回歸當天「發行」
   ・發文是「算出來的」：不寫資料、不跑排程 → 兩支手機不會打架，也不會多用雲端
   ・粉絲：LOVE 動態裡跟藝人動態排在一起；通知頁置頂大卡
   ・藝人：通知頁最上面的置頂大卡
   ・照片會出現在那個團社群的「影音」→「照片」
   ・專輯可以設定「跟著發行」：發行那一刻才在 SHOP 出現
   ========================================================= */
const CO_INFO={"SM":{n:"SM Entertainment",l:"co/sm.webp"},"HYBE":{n:"HYBE",l:"co/hybe.webp"},"JYP":{n:"JYP Entertainment",l:"co/jyp.webp"},"YG":{n:"YG Entertainment",l:"co/yg.webp"},
  "PAPERMOON":{n:"PAPERMOON Entertainment",l:"co/papermoon.webp"},"BLUE HOUR":{n:"BLUE HOUR Entertainment",l:"co/bluehour.webp"},"DOLPUNG Lab.":{n:"DOLPUNG Lab.",l:"co/dolpung.webp"},"OVERTONE":{n:"OVERTONE Entertainment",l:""}};   /* 11/24 PRODUCE DAY 出道組（限定團）的專屬經紀公司 */
const coInfo=co=>CO_INFO[co]||{n:APP_NAME,l:""};
const CO_IC={chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  cm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.3.2 4 1.8 4.6 4.6"/></svg>',
  tie:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 10.5h7"/></svg>',
  sns:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/></svg>',
  wk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10.5"/><path d="M9 8.5h5"/></svg>'};
const coAv=(co,cls="")=>{ const c=coInfo(co); return `<span class="co-av ${cls}">${c.l?`<img src="${esc(c.l)}" alt="${esc(c.n)}">`:esc(c.n[0])}</span>`; };
const PR_KIND={sc:"SHOWCASE",sched:"SCHEDULE",teaser:"Teaser Image",concept:"Concept Photo",trk:"Track List",medley:"Highlight Medley",film:"Concept Film",mvt:"MV Teaser",rel:"OUT NOW"};

/* ---------- 有哪些出道／回歸要發 ---------- */
function promoSrcs(all){ const L=[], now=Date.now();
  getDebut().filter(x=>(x.status==="pre"||x.status==="ok")&&x.day&&x.appr).forEach(x=>L.push({k:"db",id:x.id,gid:x.gid||"",name:x.name,title:x.song||"",day:x.day,appr:x.appr,mv:x.mv||null,co:coOfGid(x.gid)||x.co||"",teaser:x.teaser,teasers:x.teasers||[],mvt:x.mvt,pr:x.pr||{},rtype:x.rtype||"",g:x.g||0,solo:x.kind!=="group"}));
  try{ getDf().forEach(x=>{ const g=groupOf(x.gid), day=dfDebutDay(x.gid)||x.day; L.push({k:"db",id:x.id,gid:x.gid,name:g.name,title:x.title||"",day,appr:day-PRE_ANN,mv:dfMv(x.gid),co:coOf(x.gid)||"",teaser:x.teaser,teasers:x.teasers||[],mvt:x.mvt,pr:x.pr||{},rtype:x.rtype||"",g:g.g||0,solo:!!g.solo,fill:1}); }); }catch(e){}
  /* 已經出道、但沒有出道申請也沒補資料的（例如直接開好的團）：一樣自動當成一筆出道，公司帳號照樣發；之後補資料會接著用同一個編號 */
  try{ const have=new Set(L.map(x=>x.gid)); GROUPS.forEach(g=>{ if(!g||g.id==="tdm_g"||have.has(g.id)||g.demo||g.npc) return; if(getDebut().some(d=>d.gid===g.id&&d.status!=="gone")) return; const so=dfDebutSong(g.id); if(!so||so.demo) return; const day=dfDebutDay(g.id)||(songRel(so)?dayStart(songRel(so)):0); if(!day) return;
    L.push({k:"db",id:"df_"+g.id,gid:g.id,name:g.name,title:so.title||"",day,appr:day-PRE_ANN,mv:dfMv(g.id),co:coOf(g.id)||"",teaser:"",teasers:[],mvt:null,pr:{},rtype:so.rtype||"",g:g.g||0,solo:!!g.solo,fill:1,auto:1}); }); }catch(e){}
  const P=getMShow().pre||[];
  getCbr().filter(x=>x.status==="ok"&&x.done).forEach(x=>{ const g=groupOf(x.gid); if(!g) return; const p=P.find(y=>y.req===x.id); L.push({k:"cb",id:x.id,gid:x.gid,name:g.name,title:x.title,day:p?p.day:x.day,appr:x.done,mv:x.mv||null,co:coOf(x.gid),teaser:x.teaser,teasers:x.teasers||[],mvt:x.mvt,pr:x.pr||{},rtype:x.rtype||"",g:g.g||0,solo:!!g.solo}); });
  return all?L:L.filter(s=>now-s.day<45*864e5); }
/* 一筆出道／回歸的排程：核准隔天開始，平均排到前一天，最後一格是發行 */
function promoPlan(s){ const D=864e5, pr=s.pr||{}, tm=/^(\d{1,2}):(\d{2})$/.exec(pr.time||"")||[0,18,0], at=((+tm[1])*60+(+tm[2]))*60e3, it=[{k:"sched"}];
  [s.teaser,...(s.teasers||[])].filter(Boolean).forEach(u=>it.push({k:"teaser",imgs:[u]}));
  (pr.cv||[]).filter(v=>(v.ph||[]).some(Boolean)).forEach(v=>it.push({k:"concept",n:v.n||"",imgs:v.ph.filter(Boolean)}));
  if((String(pr.trk||"").trim()||trkIm(pr).length)&&(!s.rtype||needsTrk(s.rtype))) it.push({k:"trk",...(trkIm(pr).length?{imgs:trkIm(pr)}:{})});
  if(pr.vid&&pr.vid.mid) it.push({k:pr.vk==="film"?"film":"medley",vid:pr.vid});
  if(s.mvt&&s.mvt.mid) it.push({k:"mvt",vid:s.mvt});
  const st=Math.max(s.appr,s.day-PRE_ANN), d0=dayStart(st)+D, dl=dayStart(s.day)-D, nd=Math.max(1,Math.round((dl-d0)/D)+1);
  /* 排程表：核准的當下就發；其他從隔天開始平均排 */
  const R=it.length-1; it.forEach((x,i)=>{ let ts=i===0?st:d0>dl?st+i*60e3:d0+Math.min(nd-1,Math.floor((i-1)*nd/Math.max(1,R)))*D+at; x.ts=Math.min(ts,s.day-60e3); x.id=`cp_${s.id}_${i}`; x.src=s; });
  it.push({k:"rel",ts:s.day+at,id:`cp_${s.id}_rel`,src:s,imgs:[pr.cov||s.teaser].filter(Boolean),...(s.mv&&s.mv.mid?{vid:{mid:s.mv.mid,thumb:s.mv.thumb||""}}:{})});
  { const sc=/^(\d{1,2}):(\d{2})$/.exec(pr.sc||""); if(sc){ const sat=((+sc[1])*60+(+sc[2]))*60e3; it.push({k:"sc",ts:s.day+Math.max(sat,at+60e3),id:`cp_${s.id}_sc`,src:s,imgs:[s.teaser].filter(Boolean)}); } }
  const cnt={}; it.forEach(x=>{ cnt[x.k]=(cnt[x.k]||0)+1; x.no=cnt[x.k]; }); it.forEach((x,i)=>{ x.tot=cnt[x.k]; x.idx=i; x.all=it.length; });
  /* 12/2 藝人自己定的發文時間優先（沒定的才幫她平均排）；不能晚於發行 */
  const AT=pr.at||{}; it.forEach(x=>{ const v=+AT[x.k+x.no]; if(v&&x.k!=="rel"&&x.k!=="sc"){ x.ts=Math.min(v,s.day+at-60e3); x.own=1; } });
  /* 12/2 藝人自己改的名稱（排程表、官方貼文、照片標籤都跟著換） */
  const NM=pr.nm||{}; it.forEach(x=>{ const v=String(NM[x.k+x.no]||"").trim(); if(v&&x.k!=="rel"&&x.k!=="sc") x.nm=v; }); return it; }
const prLab=x=>x.nm||(x.k==="concept"&&x.n?`Concept Photo・${x.n}`:PR_KIND[x.k]||x.k);
const coPosts=()=>{ const now=Date.now(); return promoSrcs().flatMap(promoPlan).filter(x=>x.ts<=now).sort((a,b)=>b.ts-a.ts); };


/* 照片：給社群「照片」和置頂大卡用 */
const promoImgs=gid=>coPosts().filter(x=>x.src.gid===gid&&(x.k==="teaser"||x.k==="concept")).flatMap(x=>x.imgs.map(u=>({u,t:x.nm||(x.k==="concept"?(x.n||"Concept Photo"):"Teaser Image"),ts:x.ts})));

/* ---------- 自動做的排程表、曲目表（沒上傳圖片時） ---------- */
function promoSchedCard(s){ const L=promoPlan(s).filter(x=>x.k!=="sched");
  return `<div class="pr-auto" style="--c:${(GRADS[s.g%GRADS.length]||[])[0]||"#8b5cf6"}">${s.teaser?`<span class="pr-abg" style="background-image:url('${esc(s.teaser)}')"></span>`:""}
    <div class="pr-ah"><em>${s.k==="db"?"DEBUT":"COMEBACK"} SCHEDULE</em><b>${esc(s.name)}</b>${s.title?`<small>《${esc(s.title)}》</small>`:""}</div>
    <ol class="pr-al">${L.map(x=>`<li><time>${mdTxt(x.ts)}${x.k==="rel"?"":" "+hm(x.ts)}</time><span>${esc(prLab(x))}</span></li>`).join("")}</ol></div>`; }
/* 曲目照藝人自己排；跟出道曲／回歸歌名一樣的那一首才標 TITLE */
const trkNorm=v=>String(v||"").toLowerCase().replace(/[\s'"「」《》【】<>()（）\[\]]/g,"");
const trkIsTitle=(t,s)=>(!!s.title&&trkNorm(t)===trkNorm(s.title))||(!!(s.pr||{}).t2&&trkNorm(t)===trkNorm(s.pr.t2));
function promoTrkCard(s){ const T=String((s.pr||{}).trk||"").split("\n").map(x=>x.trim()).filter(Boolean);
  return `<div class="pr-auto trk" style="--c:${(GRADS[s.g%GRADS.length]||[])[0]||"#8b5cf6"}">${s.teaser?`<span class="pr-abg" style="background-image:url('${esc(s.teaser)}')"></span>`:""}
    <div class="pr-ah"><em>TRACK LIST</em><b>${esc(s.name)}</b>${s.rtype?`<small>${esc(s.rtype)}</small>`:""}</div>
    <ol class="pr-at">${T.map((t,i)=>`<li><i>${String(i+1).padStart(2,"0")}</i><span>${esc(t)}</span>${trkIsTitle(t,s)?`<em>TITLE</em>`:""}</li>`).join("")}</ol></div>`; }
const hm=ts=>{ const d=new Date(ts); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };

/* ---------- 一則公司官方貼文 ---------- */
function coPostCard(x){ if(x.k==="ann"){ const a=x.ann, src=annSrc(a), cap=src?coCap(x.co,src.k==="db"?"annDb":"annCb",src,{ts:a.ts}):null; return `<article class="card post cp">${coHead(x.co,a.ts)}${cap?capHtml(cap):`<p class="cp-x cp-body">${esc(a.text)}</p>`}${a.img?`<button class="cp-img cp-aimg" data-a="cpPh" data-v="${esc(a.img)}"><img src="${esc(a.img)}" alt=""></button>`:""}</article>`; } if(x.k==="news") return coNewsCard(x); if(x.k==="note") return coNoteCard(x); const s=x.src, body=coBodyOf(x);
  const cap=coCap(s.co,x.k,s,x);
  return `<article class="card post cp" id="post-${x.id}">${coHead(s.co,x.ts)}${capHtml(cap)}${body}${relExtra(x)}</article>`; }
const relExtra=x=>{ if(x.k!=="rel") return ""; const pr=(x.src||{}).pr||{}; if(!pr.album&&!pr.desc&&!pr.credit&&!pr.lyr) return "";
  return `<div class="cp-rx">${pr.album?`<p class="cp-ra">💿 ${esc(pr.album)}</p>`:""}${pr.desc?`<p class="cp-x">${esc(pr.desc).replace(/\n/g,"<br>")}</p>`:""}${pr.credit?`<p class="cp-rc">${esc(pr.credit).replace(/\n/g,"<br>")}</p>`:""}${pr.lyr?`<details class="cp-ly"><summary>主打歌歌詞</summary><p>${esc(pr.lyr).replace(/\n/g,"<br>")}</p></details>`:""}</div>`; };
function coBodyOf(x){ const s=x.src, pr=s.pr||{}; let body="";
  if(x.k==="sched") body=pr.sched?`<button class="cp-img" data-a="cpPh" data-v="${esc(pr.sched)}"><img src="${esc(pr.sched)}" alt=""></button>`:promoSchedCard(s);
  else if(x.k==="trk"&&!(x.imgs||[]).length) body=promoTrkCard(s);
  else if(x.vid){ const pv=s.teaser||(s.teasers||[])[0]||((pr.cv||[]).flatMap(v=>v.ph||[]).filter(Boolean)[0])||""; body=`<button class="cp-vid" data-a="cpVid" data-v="${esc(x.vid.mid)}">${x.vid.thumb?`<img data-mid="${esc(x.vid.thumb)}" alt=""${pv?` src="${esc(pv)}"`:""}>`:pv?`<img src="${esc(pv)}" alt="">`:""}<i>▶</i></button>`; }
  else if((x.imgs||[]).length) body=x.imgs.length>1?`<div class="cp-sw${x.k==="trk"?" ct":""}"><div class="cp-swr">${x.imgs.map(u=>`<button class="cp-img" data-a="cpPh" data-v="${esc(u)}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div><div class="cp-swd">${x.imgs.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div></div>`:`<button class="cp-img cp-one" data-a="cpPh" data-v="${esc(x.imgs[0])}"><img src="${esc(x.imgs[0])}" alt="" loading="lazy"></button>`;   /* 很多張：左右滑 */
  return body; }
/* ---------- SOLOIST／團的官方帳號：同一套出道／回歸宣傳自動發到團社群（圖在上、帳號和文字在下） ---------- */
const ofAv=gid=>{ const g=groupOf(gid)||{}, ph=gPhoto(gid); return `<span class="av ofc-av" style="background:${grad(g.g||0)}">${ph?`<span class="av-img av-bgi" style="background-image:url('${esc(ph)}')"></span>`:esc(ini(g.name||"?"))}</span>`; };

const ofPromo=gid=>coPosts().filter(x=>x.src&&x.src.gid===gid&&groupOf(gid));

/* ---------- MEET•Media：每張專輯一個分區，橫滑縮圖（像 Weverse LIVE•Media） ---------- */
const dotYmd=ts=>{ const d=new Date(ts); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; };
const albName=s=>{ const pr=s.pr||{}, nm=pr.album||s.title||""; return `${s.rtype?esc(s.rtype)+" ":s.k==="db"?"Debut ":""}${nm?`&lt;${esc(nm)}&gt;`:""}`.trim()||esc(s.name||""); };
const albTitle=x=>{ const s=x.src, q=s.title?`'${s.title}' `:""; if(x.nm) return q+x.nm; return x.k==="concept"&&x.n?`${q}Concept Photo・${x.n}`:x.k==="rel"?`${q}${x.vid?"M/V":"OUT NOW"}`:x.k==="sched"?`${q}${s.k==="db"?"Debut":"Comeback"} Schedule`:`${q}${PR_KIND[x.k]||""}`; };
function albThumb(x){ const s=x.src, pr=s.pr||{}, imgs=x.imgs||[];
  if(x.vid){ const pv=s.teaser||(s.teasers||[])[0]||((pr.cv||[]).flatMap(v=>v.ph||[]).filter(Boolean)[0])||""; return {a:"cpVid",v:x.vid.mid,h:`${x.vid.thumb?`<img data-mid="${esc(x.vid.thumb)}" alt=""${pv?` src="${esc(pv)}"`:""}>`:pv?`<img src="${esc(pv)}" alt="">`:""}<i class="alb-p">▶</i>`}; }
  if(x.k==="sched"||x.k==="trk"&&!imgs.length){ const u=x.k==="sched"?pr.sched:""; if(u) return {a:"cpPh",v:u,h:`<img src="${esc(u)}" alt="" loading="lazy">`};
    return {a:"cmAlbP",v:x.id,h:`<div class="snof-sc">${x.k==="sched"?promoSchedCard(s):promoTrkCard(s)}</div>`}; }
  if(!imgs.length) return null;
  return imgs.length>1?{a:"cmAlbP",v:x.id,h:`<img src="${esc(imgs[0])}" alt="" loading="lazy"><i class="alb-n">${si("carousel","sm")}${imgs.length}</i>`}:{a:"cpPh",v:imgs[0],h:`<img src="${esc(imgs[0])}" alt="" loading="lazy">`}; }
function grpAlbums(gid){ const by={}; ofPromo(gid).forEach(x=>{ (by[x.src.id]=by[x.src.id]||{s:x.src,L:[]}).L.push(x); });
  const G=Object.values(by).sort((a,b)=>b.s.day-a.s.day); if(!G.length) return "";
  setTimeout(()=>document.querySelectorAll(".alb-t img[data-mid]:not([data-hyd])").forEach(memHyd),0);
  return G.map(({s,L})=>{ const C=L.sort((a,b)=>b.ts-a.ts).map(x=>{ const t=albThumb(x); return t?`<button class="alb-c" data-a="ofOpen" data-v="${esc(x.id)}"><span class="alb-t">${t.h}</span><b>${esc(albTitle(x))}</b><small>${dotYmd(x.ts)}</small></button>`:""; }).join("");
    return C?`<div class="cm-sh alb-h"><h3>${albName(s)} <span>›</span></h3></div><div class="alb-r">${C}</div>`:""; }).join(""); }

/* ---------- 官方媒體貼文（像 Weverse）：首頁動態裡跟藝人貼文混排，點開是媒體頁 ---------- */
const OFLK="daisuki_oflk", OFBM="daisuki_ofbm";
const ofLikes=id=>(S.get(OFLK,{})[id]||[]), ofMeK=()=>{ const s=session()||{}; return s.email||s.name||"me"; };
function ofLike(id){ const L=S.get(OFLK,{}), a=L[id]||[], me=ofMeK(), on=a.includes(me); L[id]=on?a.filter(x=>x!==me):[...a,me]; S.set(OFLK,L);
  document.querySelectorAll(`[data-a="ofLk"][data-v="${CSS.escape(id)}"]`).forEach(b=>{ b.classList.toggle("on",!on); const n=b.querySelector("b"); if(n) n.textContent=fmt(L[id].length); }); }
function ofBmT(id){ const B=S.get(OFBM,[]), on=B.includes(id); S.set(OFBM,on?B.filter(x=>x!==id):[...B,id]); document.querySelectorAll(`[data-a="ofBm"][data-v="${CSS.escape(id)}"]`).forEach(b=>b.classList.toggle("on",!on)); }
const ofBar=id=>{ const L=ofLikes(id), on=L.includes(ofMeK()), bm=S.get(OFBM,[]).includes(id); return `<div class="ofm-bar"><button class="ofm-lk ${on?"on":""}" data-a="ofLk" data-v="${esc(id)}" aria-label="喜歡">${OF_IC.heart}<b>${fmt(L.length)}</b></button><i class="ofm-sp"></i><button class="ofm-bm ${bm?"on":""}" data-a="ofBm" data-v="${esc(id)}" aria-label="收藏">${OF_IC.bm}</button></div>`; };
const OF_IC={send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 12 20 4l-4 16-4-7z"/><path d="m12 13 8-9"/></svg>',heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20.2s-7.6-4.7-7.6-10.4A4.4 4.4 0 0 1 12 7.1a4.4 4.4 0 0 1 7.6 2.7c0 5.7-7.6 10.4-7.6 10.4z"/></svg>',cm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 4.2c4.6 0 8.2 3.2 8.2 7.4s-3.6 7.4-8.2 7.4c-1.1 0-2.2-.2-3.2-.5L4.6 19.8l1.2-3.6A7 7 0 0 1 3.8 11.6c0-4.2 3.6-7.4 8.2-7.4z"/></svg>',bm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6.5 3.8h11v16.6L12 16.3l-5.5 4.1z"/></svg>'};
const ofWhen=ts=>{ const d=new Date(ts), z=n=>String(n).padStart(2,"0"); return `${d.getMonth()+1}. ${d.getDate()}. ${z(d.getHours())}:${z(d.getMinutes())}`; };
const ofAcct=gid=>{ const g=groupOf(gid)||{}; return `<b class="ofm-n">${esc(g.name||"")} ${I.verified}</b>`; };
function ofMediaCard(x){ const t=albThumb(x); if(!t) return ""; const gid=x.src.gid;
  return `<article class="card ofm" id="post-of-${x.id}"><button class="ofm-t" data-a="ofOpen" data-v="${esc(x.id)}">${t.h}</button>
    <div class="ofm-b" data-a="ofOpen" data-v="${esc(x.id)}"><span class="ofm-h"><button class="ofm-go" data-a="ofGrp" data-v="${esc(gid)}">${ofAv(gid)}</button><span><button class="ofm-go" data-a="ofGrp" data-v="${esc(gid)}">${ofAcct(gid)}</button><small>${ofWhen(x.ts)}</small></span></span><p class="ofm-tt">${esc(albTitle(x))}</p></div>${ofBar(x.id)}</article>`; }
function ofMix(posts,ofs,more){ const L=[...posts.map(p=>({ts:p.ts||0,h:()=>postCard(p)})),...ofs.map(x=>({ts:x.ts,h:()=>ofMediaCard(x)})),...(more||[])].sort((a,b)=>b.ts-a.ts);
  setTimeout(()=>document.querySelectorAll(".ofm-t img[data-mid]:not([data-hyd])").forEach(memHyd),0);
  return L.map(o=>o.h()).join(""); }
function ofOpen(id){ const all=coPosts(), x=all.find(y=>y.id===id); if(!x) return; const s=x.src, pr=s.pr||{}, gid=s.gid, cap=coCap(s.co,x.k,s,x), imgs=x.imgs||[];
  let med="";
  if(x.vid) med=`<div class="ofd-v"><video playsinline controls preload="metadata" data-vmid="${esc(x.vid.mid)}"${x.vid.thumb?` data-pmid="${esc(x.vid.thumb)}"`:""}></video></div>`;
  else if(x.k==="sched"||x.k==="trk"&&!imgs.length) med=`<div class="ofd-ph">${coBodyOf(x)}</div>`;
  else if(imgs.length) med=`<div class="ofd-ph">${imgs.map(u=>`<button class="cp-img" data-a="cpPh" data-v="${esc(u)}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div>`;
  const info=`<div class="ofd-i">${albName(s)?`<span class="ofd-tag">${esc(String(albName(s)).replace(/&lt;/g,"<").replace(/&gt;/g,">"))}</span>`:""}<h2>${esc(albTitle(x))}</h2><span class="ofm-h"><button class="ofm-go" data-a="ofGrp" data-v="${esc(gid)}">${ofAv(gid)}</button><span><button class="ofm-go" data-a="ofGrp" data-v="${esc(gid)}">${ofAcct(gid)}</button></span></span><small class="ofd-d">${ofWhen(x.ts)}</small>${cap&&cap.b?`<p class="ofd-x">${capRich(cap.b)}</p>`:""}${relExtra(x)}</div>`;
  const rel=all.filter(y=>y.src&&y.src.id===s.id&&y.id!==id&&albThumb(y)), now=Date.now();
  const relH=rel.length?`<h3 class="ofd-rh">相關媒體</h3><div class="ofd-rl">${rel.map(y=>`<button class="ofd-r" data-a="ofOpen" data-v="${esc(y.id)}"><span class="alb-t">${albThumb(y).h}</span><b>${esc(albTitle(y))}</b>${now-y.ts<864e5?`<em>NEW</em>`:""}</button>`).join("")}</div>`:"";
  setLayer(`<div class="ofd" role="dialog" aria-label="${esc(albTitle(x))}"><header class="ofd-top"><button class="ofd-cl" data-a="tCloseLayer" aria-label="關閉">${XI}</button></header>
    <div class="ofd-body">${x.vid?med+info:info+med}${relH}</div>
    ${ofBar(id)}</div>`,"ofd");
  setTimeout(()=>{ const L=document.querySelector(".ofd"); if(!L) return; L.querySelectorAll("video[data-vmid]").forEach(async v=>{ const u=await mediaSrc(v.dataset.vmid); if(u) v.src=u; if(v.dataset.pmid){ const pu=await mediaSrc(v.dataset.pmid); if(pu) v.poster=pu; } });
    L.querySelectorAll(".alb-t img[data-mid]").forEach(async el=>{ const u=await mediaSrc(el.dataset.mid); if(u) el.src=u; }); },0); }
/* 打歌名單：歌名只寫「出道」的佔位歌（同一團已經有真正的出道曲）刪掉，一位紀錄移到真正那首 */
function songPhFix(){ try{ const ms=getMShow(), all=[...(ms.songs||[]),...(ms.ended||[])], ph=x=>/^\s*出道\s*$/.test(String(x.title||"")), bad=all.filter(ph); if(!bad.length) return;
  let ch=false; bad.forEach(b=>{ const same=all.filter(x=>x.gid===b.gid&&!ph(x)), keep=same.find(x=>x.debut&&x.mv)||same.find(x=>x.debut)||same.sort((a,c)=>songRel(a)-songRel(c))[0]; if(!keep) return;
    Object.values(ms.wins||{}).forEach(w=>{ if(w) Object.keys(w).forEach(k=>{ if(w[k]===b.id) w[k]=keep.id; }); });
    ms.songs=(ms.songs||[]).filter(x=>x.id!==b.id); ms.ended=(ms.ended||[]).filter(x=>x.id!==b.id); ch=true; });
  if(ch) S.set(K.mshow,ms); }catch(e){} }
setInterval(songPhFix,15e3); setTimeout(songPhFix,4e3);
/* 之前一直重複跳的「《出道》出道 MV 公開」通知：清掉 */
function ntPhClean(){ try{ const re=/《出道》出道 MV 公開/; [K.notifs,K.feed].forEach(k=>{ const L=S.get(k,[])||[], L2=L.filter(n=>!re.test(String(n&&n.text||""))); if(L2.length!==L.length) S.set(k,L2); }); }catch(e){} }
setInterval(ntPhClean,20e3); setTimeout(ntPhClean,3e3);
/* 影片只在上傳的人手機裡、雲端沒有（之前沒傳成功）：上傳的人打開 App 時自動補傳，大家才看得到 */
/* 影片封面：畫面上任何還沒載入的 data-mid 縮圖都自動載入（不靠每一頁自己記得叫） */
{ const hyd=root=>{ try{ root.querySelectorAll(".cp-vid img[data-mid]:not([data-hyd]),.alb-t img[data-mid]:not([data-hyd]),.ofm-t img[data-mid]:not([data-hyd]),.ofd-r img[data-mid]:not([data-hyd])").forEach(async el=>{ el.dataset.hyd="1"; const u=await mediaSrc(el.dataset.mid)||await (async()=>{ const b=await MDB.get(el.dataset.mid); return b?URL.createObjectURL(b):null; })(); if(u) el.src=u; }); }catch(e){} };
  let qd=0; new MutationObserver(()=>{ if(qd) return; qd=1; requestAnimationFrame(()=>{ qd=0; hyd(document); }); }).observe(document.body,{childList:true,subtree:true}); }
{ let tT=0; const SCR=new WeakMap(); ["touchstart","touchmove","wheel","pointerdown","keydown"].forEach(k=>document.addEventListener(k,()=>{ tT=Date.now(); },{passive:true,capture:true}));
  document.addEventListener("scroll",e=>{ const el=e.target; if(!(el instanceof Element)||!el.matches(".tiei-body,.tst-b,.ofd-body,.sn-cl")) return; const prev=SCR.get(el)||0, cur=el.scrollTop;
    if(cur<4&&prev>200&&Date.now()-tT>900){ el.scrollTop=prev; return; } SCR.set(el,cur); },true); }
/* 粉絲貼文加照片：縮小後放雲端（不行就先存在資料裡） */
document.addEventListener("change",async e=>{ const t=e.target; if(!t||t.id!=="cwFile") return; const fs=[...(t.files||[])].slice(0,10-(ui.cwImgs||[]).length); t.value=""; if(!fs.length) return; toast("上傳中…");
  for(const f of fs){ try{ const b=await shrinkImg(f,1080); if(!b) continue; let u=HB_ON?await hbImgUrl("fp_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+".jpg",b):null; if(!u) u=await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); }); (ui.cwImgs=ui.cwImgs||[]).push(u); }catch(err){} }
  const tx=(document.getElementById("cwTxt")||{}).value||""; render(); const ta=document.getElementById("cwTxt"); if(ta) ta.value=tx; const bt=document.getElementById("cwOk"); if(bt) bt.disabled=!tx.trim()&&!(ui.cwImgs||[]).length; });
