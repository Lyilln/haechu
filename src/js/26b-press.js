/* HAECHU｜報社版面（1/1 重做，照韓國娛樂新聞入口網站的手機版，每則寫是哪一社的）
   ・清單：報頭 → 分類文字列 → 頭條大圖 → 兩則並排 → 文字在左小圖在右 → PHOTO → 主要新聞排行
   ・內文：標題 → 副標 → 記者・輸入時間 → 照片和「▲」圖說 → [HAECHU＝記者] 開頭 → 中間插關聯新聞 → 著作權行 → 同一團的新聞
   ・沒放圖的快訊自動用那一團自己的照片（同一團輪著用，不會每則都一樣） */
const NW_SEC=[["all","最新"],["mine",""],["d","Dispatcher"],["o","Newsence"],["t","OSEŃ"],["s","START NEWS"],["m","BNŤ NEWS"]];   /* 1/1 分頁改成照報社分，每一社只有自己的題材 */
const NW_K={hr:"人事",tour:"世巡",debut:"出道",cb:"回歸",win:"打歌",crown:"打歌",ak:"打歌",pak:"打歌",off:"K-POP",md:"周邊",biz:"畫報",week:"打歌",plan:"演唱會",live:"演唱會",sign:"簽售",show:"綜藝",bday:"生日",day:"紀念日"};
/* 1/1 報社：Dispatcher 是 HAECHU 自己的報社（她取的名字），Newsence、OSEŃ、START NEWS 也是她取的（1/1），BNŤ NEWS 專門發畫報（照韓國的 bnt news 取）。各社跑什麼題材寫在 26c。人事（加入、離開、換公司…）是藝人自己的公司發的官方公告，沒有公司的才寫 HAECHU。文章是編的，所以不掛真的報社，報頭、著作權行和照片角落都有 HAECHU（她不要另外加虛構說明）。後台發新聞可以自己選 */
const NW_P={d:["Dispatcher","HAECHU 獨家"],s:["START NEWS","打歌"],o:["Newsence","快訊"],t:["OSEŃ","K-POP 現場"],m:["BNŤ NEWS","畫報"],h:["藝人的公司","官方公告"]};
const NW_TAGO={win:"s",crown:"s",ak:"s",pak:"s",week:"s",biz:"m",md:"o",bday:"o",live:"t",sign:"t",show:"t",plan:"d",day:"d",hr:"h"};
function nwOut(n){ if(n.outSet&&NW_P[n.out]) return n.out; const id=String(n.id||"");
  if(!n.auto&&n.tag==="off"){ if("dsotm".includes(n.out||"-")&&n.out) return n.out; const t=String(n.title||""); return /畫報|雜誌|代言|廣告|封面|VOGUE|ELLE|W KOREA/i.test(t)?"m":/大賞|AWARDS|練習生|選秀|排名|出道組|C 位|生日|應援|集資/.test(t)?"o":/一位|打歌|三冠王|All-Kill/i.test(t)?"s":/演唱會|世巡|巡演|簽售|綜藝/.test(t)?"t":(n.gids||[]).length?"o":"h"; }
  if(/^au_(dbp|cbp|tr)_/.test(id)) return "d"; if(n.tag==="tour") return "t"; if(n.tag==="debut"||n.tag==="cb") return "o"; return NW_TAGO[n.tag]||"o"; }
const NW_DESK={d:"採訪組",s:"音樂節目組 記者",o:"娛樂快訊組 記者",t:"K-POP 組 記者",m:"畫報編輯部",h:"官方公告"};
const nwCo=n=>{ const g=(n.gids||[])[0], c=n.co||(g&&coOfGid(g))||""; return (c&&(coInfo(c)||{}).n)||"HAECHU"; }, nwPn=n=>nwOut(n)==="h"?nwCo(n):NW_P[nwOut(n)][0], nwSrc=n=>`<b class="nw-s p-${nwOut(n)}">${esc(nwPn(n))}</b>`;
const nwT0=n=>String(n.title||"").replace(/【公式】/g,"[官方] ").replace(/【([^】]*)】\s*/g,"[$1] ");
const nwT=n=>{ const t=nwT0(n); const o=nwOut(n), k=o==="d"?(n.tag==="day"?"企劃":"獨家"):o==="m"&&n.auto?(n.bk||"畫報"):""; return k?`[${k}] `+t.replace(/^\[[^\]]*\]\s*/,""):t; };
const newsTag=n=>`<em class="nw-k">${NW_K[n.tag]||"K-POP"}</em>`;
/* 圖：自己放的 → 那一團的照片 */
function nwShots(gid){ const L=[]; try{ ccShots(gid,"").forEach(x=>{ if(x&&x.u) L.push(x); }); }catch(e){} const p=gPhoto(gid); if(p&&!L.some(x=>x.u===p)) L.push({u:p,y:.3}); return L; }
function nwPic(n,k){ const g=(n.gids||[])[0]; if(n.img&&!k) return {u:n.img,y:.3}; if(n.ims&&n.ims[k||0]) return {m:n.ims[k||0],y:.25}; const L=g?nwShots(g).filter(x=>x.u!==n.img):[]; if(!L.length) return null; return L[(strHash(n.id)+(k||0))%L.length]; }
const newsThumb=n=>{ const p=nwPic(n), g=groupOf((n.gids||[])[0]); return p?`<img ${p.m?`data-mid="${esc(p.m)}"`:`src="${esc(p.u)}"`} alt="" loading="lazy" style="object-position:50% ${Math.round((p.y==null?.3:p.y)*100)}%">`:`<span class="nw-ph" style="--gt:${g?gTheme(g.id):"#3a3a42"}"><b>${esc(g?g.name:"HAECHU")}</b></span>`; };
const nwPara=n=>String(n.body||"").replace(/^【[^】]*】\s*/,"").split(/\n{2,}/).map(x=>x.trim()).filter(Boolean);
const nwAgo=ts=>{ const m=Math.floor((Date.now()-ts)/6e4); if(m<60) return `${Math.max(1,m)} 分鐘前`; if(m<1440) return `${Math.floor(m/60)} 小時前`; const d=new Date(ts); return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`; };
/* 主要新聞：這 10 天裡先放大事（出道、三冠王、AK、管理員發的），再放一位、回歸 */
const NW_W={day:5,plan:4,live:3,week:3,bday:3,sign:1,show:2,pak:9,ak:8,crown:7,debut:6,off:6,tour:5,cb:4,win:3,biz:2,hr:2,md:1};
function nwTop(){ const c=Date.now()-10*864e5, by={}; return newsAll().filter(n=>n.ts>c).sort((a,b)=>(NW_W[b.tag]||0)-(NW_W[a.tag]||0)||b.ts-a.ts).filter(n=>{ const k=(n.gids||[])[0]||n.id; return (by[k]=(by[k]||0)+1)<=2; }).slice(0,5); }
const nwAt=(n,b)=>`data-a="newsOpen" data-v="${esc(n.id)}" data-b="${b}"`;
const nwRow=(n,b)=>`<button class="nw-row" ${nwAt(n,b)}><span class="nw-i"><b>${esc(nwT(n))}</b><small>${nwSrc(n)}<i></i>${nwAgo(n.ts)}</small></span>${nwPic(n)?`<span class="nw-th sm">${newsThumb(n)}</span>`:""}</button>`;
const nwRank=b=>{ const T=nwTop(); return T.length>2?`<section class="nw-top5"><h3>主要新聞</h3><ol>${T.map((n,i)=>`<li><button ${nwAt(n,b)}><b>${i+1}</b><span>${esc(nwT(n))}</span></button></li>`).join("")}</ol></section>`:""; };
function newsListHtml(base,mine,mineLab){ const ar=base[2]==="a", F0=ar?ui.newsFa||"mine":ui.newsF, f=F0==="mine"||NW_P[F0]&&F0!=="h"?F0:"all", all=newsAll(), L=f==="all"?all:f==="mine"?all.filter(n=>!ar&&!(n.gids||[]).length||(n.gids||[]).some(g=>mine.includes(g))):all.filter(n=>nwOut(n)===f), N=ui.nwN||14, d=new Date();
  setTimeout(()=>{ const v=document.getElementById("nwNav"), o=v&&v.querySelector(".on"); if(o) v.scrollLeft=Math.max(0,o.offsetLeft-v.offsetLeft-(v.clientWidth-o.offsetWidth)/2); },0); const top=L.slice(0,6).find(n=>nwPic(n))||L[0], r=L.filter(n=>n!==top), h=top, two=r.filter(n=>nwPic(n)).slice(0,2), rest=r.filter(n=>!two.includes(n)).slice(0,N), ph=L.filter(n=>n.img&&n!==h&&!two.includes(n)).slice(0,8);
  return `<main class="page nw ${NW_P[f]?`nw-o out-${f}`:""}"><header class="nw-mast"><b>${NW_P[f]?NW_P[f][0]:"HAECHU"}</b><span>${NW_P[f]?NW_P[f][1]:"娛樂新聞"}</span><time>${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${"日一二三四五六"[d.getDay()]}</time></header>
    <nav class="nw-nav" id="nwNav">${(ar?[NW_SEC.find(x=>x[0]==="mine"),...NW_SEC.filter(x=>x[0]!=="mine")]:NW_SEC).map(([k,l])=>`<button class="${f===k?"on":""}" data-a="newsF" data-v="${k}">${l||mineLab}</button>`).join("")}</nav>
    ${h&&!nwPic(h)?nwRow(h,base):h?`<button class="nw-hero" ${nwAt(h,base)}><span class="nw-th">${newsThumb(h)}</span><span class="nw-i"><b>${esc(nwT(h))}</b><p>${esc(nwPara(h).join(" ").slice(0,90))}</p><small>${nwSrc(h)}<i></i>${nwAgo(h.ts)}</small></span></button>`:`<p class="nw-non">${ar&&f==="mine"?"還沒有關於你們的報導<br>回歸、拿一位、上綜藝、拍廣告都會寫成新聞":"這裡還沒有新聞"}</p>`}
    ${two.length===2?`<div class="nw-two">${two.map(n=>`<button ${nwAt(n,base)}><span class="nw-th">${newsThumb(n)}</span><b>${esc(nwT(n))}</b><small>${nwSrc(n)}<i></i>${nwAgo(n.ts)}</small></button>`).join("")}</div>`:two.map(n=>nwRow(n,base)).join("")}
    ${rest.length?`<section class="nw-list">${rest.slice(0,5).map(n=>nwRow(n,base)).join("")}</section>`:""}
    ${ph.length>2?`<section class="nw-pho"><h3>PHOTO</h3><div>${ph.map(n=>`<button ${nwAt(n,base)}><span>${newsThumb(n)}</span><b>${esc(nwT(n))}</b></button>`).join("")}</div></section>`:""}
    ${f==="all"?nwRank(base):""}
    ${rest.length>5?`<section class="nw-list">${rest.slice(5).map(n=>nwRow(n,base)).join("")}</section>`:""}
    ${r.length-two.length>N?`<button class="nw-more" data-a="nwMore">更多新聞</button>`:""}</main>`; }
/* 副標：從內文挑一兩個重點 */
function nwDeck(n){ if(["專訪"].includes(n.bk)||n.tag==="week"||n.tag==="bday") return []; const g=groupOf((n.gids||[])[0]), s=n.sid&&songOf(n.sid); if(s&&g){ const st=songStats(s.id), D=[]; if(["win","crown","ak","pak"].includes(n.tag)){ const k=st.wins.length; D.push(`《${s.title}》到現在 ${k} 座一位`); if(st.five) D.push("五個音樂節目都拿過一位"); } else D.push(`主打曲《${s.title}》MV 同步公開`); const cb=cbAt(g.id,songRel(s)||n.ts); if(cb) D.push(`打歌活動到 ${cbD(cb.end-1)}`); return D; }
  const P=nwPara(n).slice(1).join("").split(/[。！？]/).map(x=>x.trim()).filter(x=>x.length>=8&&x.length<=30); return P.slice(0,2); }
/* 快訊太短：補上同一次回歸的其他活動（都是 App 裡真的有的） */
function nwMoreP(n){ if(!n.sid||!n.auto) return []; const s=songOf(n.sid), g=s&&groupOf(s.gid), cb=g&&cbAt(g.id,n.ts); if(!cb) return []; const E=cbEvs(cb,false), P=[], W=E.filter(e=>e.k==="win"&&e.ts<=n.ts+36e5), M=E.filter(e=>["mag","ad","show"].includes(e.k)&&e.ts<=n.ts+864e5), C=E.find(e=>e.k==="concert"&&e.ts>n.ts);
  if(["win","crown"].includes(n.tag)&&W.length>1) P.push(`《${s.title}》這次回歸已經拿下 ${W.map(e=>`${new Date(e.ts).getDate()}日 ${e.t.replace(" 一位","")}`).slice(-5).join("、")}，一共 ${W.length} 座一位。`);
  if(M.length) P.push(`打歌之外的行程也沒停。${g.name} 在這次回歸期間${M.map(e=>e.k==="show"?`登上綜藝《${e.t}》`:e.k==="mag"?`拍了《${e.t.trim()}》的畫報`:`拍了 ${e.t}`).join("，")}。`);
  if(C) P.push(`${g.name} 還會在 ${nwMD(C.ts)} 舉行演唱會「${C.t}」。`);
  P.push(`《${s.title}》的打歌活動會進行到 ${nwMD(cb.end-1)}。`); return P; }
const NW_FS=["","m","l"], nwFs=()=>{ try{ return +(localStorage.getItem("hc_nw_fs")||0)%3; }catch(e){ return 0; } };
function newsDetailHtml(id){ const n=newsOf(id), H=S.get(K.newsHide,{})||{}; if(!n||H[n.id]) return `<main class="page"><p class="me-none">這則新聞已經撤下</p></main>`;
  const g=groupOf((n.gids||[])[0]), base=route().role==="artist"||/^#\/artist/.test(location.hash)?"#/artist?tab=foc&p=news":"#/fan/core?p=news", art=base[2]==="a", gs=(n.gids||[]).map(groupOf).filter(Boolean), co=g?coInfo(coOfGid(g.id)).n||"":"", d=new Date(n.ts), ap=d.getHours()<12?"上午":"下午", hh=d.getHours()%12||12;
  const P=nwPara(n), X=nwMoreP(n), B=X.length?[...P.slice(0,-1),...X,...P.slice(-1)]:P, p0=nwPic(n), p1=B.length>3?nwPic(n,1):null, all=newsAll().filter(x=>x.id!==n.id), rel=g?all.filter(x=>(x.gids||[]).includes(g.id)).slice(0,4):[], mid=rel[0], dk=nwDeck(n);
  const fig=(p,cap)=>`<figure><img ${p.m?`data-mid="${esc(p.m)}"`:`src="${esc(p.u)}"`} alt=""><figcaption>▲ ${esc(cap)}${nwOut(n)==="d"?"　照片＝Dispatcher":co?`　照片提供＝${esc(co)}`:""}</figcaption></figure>`, one=p1&&p0&&(p1.u||p1.m)!==(p0.u||p0.m);
  return `<main class="page nw nw-d nwz-${NW_FS[nwFs()]||"s"} out-${nwOut(n)}"><header class="nw-mast"><b>${esc(nwPn(n))}</b><span>${NW_P[nwOut(n)][1]}</span></header>
    ${newsTag(n)}<h1>${esc(nwT(n))}</h1>${dk.length?`<div class="nw-dk">${dk.map(x=>`<p>${esc(x)}</p>`).join("")}</div>`:""}
    <div class="nw-by"><span><b>${esc(nwPn(n))} ${NW_DESK[nwOut(n)]}</b><small>輸入 ${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}. ${ap} ${hh}:${pad(d.getMinutes())}</small></span><button data-a="nwFs" aria-label="文字大小"><span>가<i>가</i></span><em>${[0,1,2].map(q=>`<s class="${q<=nwFs()?"on":""}"></s>`).join("")}</em></button></div>
    <article class="nw-body">${p0?fig(p0,g?g.name:"HAECHU"):""}${B.map((x,i)=>`${i===2&&one?fig(p1,g?g.name:""):""}${i===Math.min(3,B.length-1)&&i>0&&mid?`<button class="nw-in" ${nwAt(mid,base)}><i>關聯新聞</i><b>${esc(nwT(mid))}</b></button>`:""}<p>${i?"":`<b class="nw-dl">[${esc(nwPn(n))}＝${NW_DESK[nwOut(n)]}]</b> `}${esc(x).replace(/\n/g,"<br>")}</p>`).join("")}
      <p class="nw-cp">＜著作權者 ⓒ ${nwOut(n)==="d"?"HAECHU Dispatcher":nwOut(n)==="h"?"HAECHU":esc(nwPn(n))}　禁止擅自轉載、散布＞</p></article>
    ${gs.length?`<div class="nw-gs">${gs.map(x=>`<button data-a="uniGo" data-v="${art?base:grpHash(x.id)}"># ${esc(x.name)}</button>`).join("")}</div>`:""}
    ${g?cbTag(g.id,n.ts,art&&artGid((session()||{}).member)===g.id):""}
    ${rel.length?`<section class="nw-rel"><h3>${esc(g.name)} 的其他新聞</h3>${rel.map(x=>nwRow(x,base)).join("")}</section>`:""}${nwRank(base)}</main>`; }
/* 廣告、雜誌公開也會上新聞（1/1 之後公開的才寫，舊的不補） */
const NWB0=+new Date(2027,0,1);
function nwBiz(){ return bzAll().filter(b=>!String(b.id).startsWith("demo_")&&b.ts>=NWB0&&bzSubs(b).length&&bzOut(b)).map(b=>{ const sub=bzSubs(b), m=sub[0], gid=(MEMBERS[m]||{}).group, g=groupOf(gid); if(!g) return null; const who=g.solo||sub.length>1&&sub.length===cbMids(gid).length?g.name:`${g.name} ${nwList(sub.map(vsName))}`, id="au_bz_"+b.id, ts=bzOutAt(b), cb=cbAt(gid,b.ts), mo=b.issue?+String(b.issue).split(".")[1]:0;
    const q=((b.ans[m]||{}).qa||[]).find(x=>String(x||"").trim()), qs=String(q||"").split(/[。！？\n]/)[0].trim().slice(0,26), song=cb?`《${cb.s.title}》`:"";
    const mm=mo?`${mo} 月號`:"", V={t:ts,who,g:g.name,b:b.name,mo:mm,c:b.concept||"",q:b.type==="mag"?(qs&&qs.length>5?qs:""):"",song,qa:bzQOf(b,m).map((x,i)=>{ const a=((b.ans[m]||{}).qa||[])[i]; return a?`被問到「${x}」，${vsName(m)} 回答：「${String(a).trim().replace(/[。\s]+$/,"")}。」`:""; }).filter(Boolean)[0]||""};
    if(b.type==="mag") return {id,tag:"biz",bk:"畫報",bn:b.name,ims:sub.map(x=>b.ans[x].img),ts,gids:[gid],title:nwV("mag",{...V,c:V.c||"畫報"},id,"t",[qs&&qs.length>5?`${who}「${qs}」…${b.name} 畫報`:`${who}，${b.name}${mo?` ${mo} 月號`:""}畫報公開`]),body:nwV("mag",{...V,c:V.c||"畫報"},id,"b",[`${who} 登上時尚雜誌《${b.name}》${mo?` ${mo} 月號`:""}。\n\n這次的主題是「${b.concept||"畫報"}」。${song?`正在進行${song}回歸活動的 ${g.name}，在打歌行程之間抽空走進攝影棚。`:""}\n\n${bzQOf(b,m).map((x,i)=>{ const a=((b.ans[m]||{}).qa||[])[i]; return a?`被問到「${x}」，${vsName(m)} 回答：「${String(a).trim().replace(/[。\s]+$/,"")}。」`:""; }).filter(Boolean).slice(0,1).join("")}\n\n完整的照片和專訪收錄在《${b.name}》${mo?` ${mo} 月號`:""}，可以在「代言・雜誌」看到。`])};
    const tx=String((b.ans[m]||{}).text||"").trim(); if(tx&&tx.length<=24) V.q=tx; return {id,tag:"biz",bk:"廣告",bn:b.name,ims:sub.map(x=>b.ans[x].img),ts,gids:[gid],title:nwV("ad",V,id,"t",[`${who}，${b.name} 廣告公開${tx&&tx.length<=16?`…「${tx}」`:""}`]),body:nwV("ad",V,id,"b",[`${who} 拍攝的 ${b.name} 廣告公開了。\n\n${b.concept?`${b.concept}。`:""}${tx?`廣告文案寫著「${tx}」。`:""}\n\n${song?`${g.name} 目前正在進行${song}的回歸活動。`:""}廣告可以在「代言・雜誌」看到，粉絲點兩下海報就能按讚。`])}; }).filter(Boolean).concat(nwQa()); }
/* BNŤ NEWS 專訪：藝人自己在雜誌裡回答的話，雜誌公開隔天再出一篇（每位有答兩題以上的成員一篇） */
function nwQa(){ const L=[], now=Date.now(); bzAll().filter(b=>!String(b.id).startsWith("demo_")&&b.type==="mag"&&b.end>=NWC0&&bzOut(b)).forEach(b=>bzSubs(b).forEach((mid,i)=>{ const m=MEMBERS[mid], g=m&&groupOf(m.group); if(!g) return; const A=((b.ans[mid]||{}).qa||[]).map((a,j)=>[String(bzQOf(b,mid)[j]||"").trim(),String(a||"").trim()]).filter(x=>x[0]&&x[1]); if(A.length<2) return; const ts=b.end+864e5+i*36e5, id=`au_bq_${b.id}_${mid}`; if(ts>now) return; const nm=g.solo?g.name:`${g.name} ${m.name}`, last=A[A.length-1][1].split(/[。！？\n]/)[0].slice(0,24);
  L.push({id,np:1,tag:"biz",bk:"專訪",bn:b.name,ims:[b.ans[mid].img],ts,gids:[g.id],title:nwP(id,"t",[`${nm}「${last}」`,`和 ${nm} 聊了 ${A.length} 個問題`,`${nm}：「${last}」…《${b.name}》專訪`]),body:`${nm} 在《${b.name}》的拍攝空檔，回答了幾個問題。\n\n${A.map(x=>`問：${x[0]}\n答：${x[1]}`).join("\n\n")}\n\n畫報可以在「代言・雜誌」看到。`}); })); return L; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; if(t.dataset.a==="nwMore"){ ui.nwN=(ui.nwN||14)+14; lsRerender(); } else if(t.dataset.a==="nwFs"){ const k=(nwFs()+1)%3; try{ localStorage.setItem("hc_nw_fs",k); }catch(x){} document.querySelectorAll(".nw-d").forEach(m=>{ m.className=m.className.replace(/\bnwz-\w/,"nwz-"+(NW_FS[k]||"s")); m.querySelectorAll(".nw-by button s").forEach((x,q)=>x.classList.toggle("on",q<=k)); }); toast("文字大小："+["標準","大","特大"][k]); } else if(t.dataset.a==="newsF") ui.nwN=14; },true);
