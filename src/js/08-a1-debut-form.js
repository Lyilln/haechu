/* HAECHU｜PHOTOCARD 抽卡、專輯 */
/* =========================================================
   PHOTOCARD 抽卡 v2（參考 NSY 取精華去糟粕）
   ・卡池＝你追蹤的團的成員，每人 3 種卡：★ 日常、★★ 舞台、★★★ 流光
   ・機率：★★★ 3%、★★ 15%、★ 82%；十連保底至少一張 ★★；單抽 100 點、十連 900 點
   ・從 NSY 留下：抽卡前的光門過場、翻卡音效、要全部翻開才收下、「翻開其餘 N 張」、
     卡池一覽、抽卡紀錄、會跟著手指／手機傾斜的光澤
   ・自己加的：NEW 標記、稀有卡背面先透光、卡號與首次獲得日、每張卡的機率
   ・沒有留下：每日免費領積分、另一種貨幣、隨機覆蓋卡冊格子、手機震動（iPhone 不支援）、
     「第 n 格／預覽占位」這種後台用語、每抽一次就發一則通知
   ========================================================= */
const TIERS={1:{name:"日常",rate:.82},2:{name:"舞台",rate:.15},3:{name:"流光",rate:.03}};
/* 藝人（不管團體或 SOLO，管理員也一樣）不能買自己團的任何東西，不能幫自己衝銷量 */
/* 出道申請：粉絲在 ME 填藝名 → 管理員核准 → 自動建 SOLOIST 並綁定帳號 */
const getDebut=()=>S.get(K.debut,[])||[];
/* 團體出道：申請的人（email）＋其他成員（mems:[{name,email}]），核准後每個人一個藝人（mids:{email:mid}） */
const dbEms=x=>[x.email,...(x.mems||[]).map(m=>m.email)].filter(Boolean);
const dbMids=x=>x.mids?Object.values(x.mids):(x.mid?[x.mid]:[]);
const myDebut=()=>{ const em=myEmail(); return em?getDebut().filter(x=>dbEms(x).includes(em)&&x.status!=="gone").sort((a,b)=>b.ts-a.ts)[0]||null:null; };
function debutSync(){ try{ const s=session(), d=myDebut(); const mid=d&&((d.mids||{})[s&&s.email]||d.mid); if(!s||s.home||!d||d.status!=="ok"||!mid||!MEMBERS[mid]) return; const a=ACCOUNTS[s.email]; if(a&&!a.member) ACCOUNTS[s.email]={...a,role:a.role==="admin"?"admin":"artist",member:mid}; SS.set({...s,home:mid}); }catch(e){} }
/* 12/8 正在參加選秀的練習生不能另外申請出道（淘汰後才可以；選上出道組的走選秀出道） */
const svDbLock=()=>{ try{ const s=typeof svReal==="function"&&svReal(), e=s&&svMyEntry(); if(!s||!e||e.out) return false; if(s.ph==="recruit") return true; if(/^(r1|r2|pr|final)$/.test(s.ph)) return svAlive(s.ph).has(e.id); if(s.ph==="prep") return (s.debut||[]).includes(e.id); return false; }catch(x){ return false; } };
function debutRow(){ const s=session(); if(!s||isWealth(s.email)||isAdminAcct()||s.uni||s.admin||(ACCOUNTS[s.email]||{}).role==="admin"||s.home||(ACCOUNTS[s.email]||{}).member) return ""; const d=myDebut(), T=typeof dbtMine==="function"&&dbtMine(), st=T&&!(d&&/^(wait|pre)$/.test(d.status))?(T.mems[myEmail()].st==="inv"?"收到組團邀請 💌":"組團準備中"):svDbLock()?"選秀參賽中":d&&d.status==="wait"?"審核中":d&&d.status==="pre"?`預告中・D-${dLeft(d.day)}`:d&&d.status==="no"?"未通過":points()<LV_TBL[1][1][0]?"到 R1 才能申請":"";
  return `<div class="section-h">出道</div><section class="card"><button class="list-btn" data-a="debutAsk">${I.star}申請出道<span class="r">${st}</span></button></section>`; }
function debutAdmHtml(){ return (typeof dbtAdmHtml==="function"?dbtAdmHtml():"")+debutAdmHtml0(); }
function debutAdmHtml0(){ const L=getDebut().filter(x=>x.status!=="gone").sort((a,b)=>b.ts-a.ts), W=L.filter(x=>x.status==="wait"), H=L.filter(x=>x.status!=="wait");
  const row=x=>{ const st=x.status==="ok"?["ok","已出道"]:x.status==="pre"?["pre",`預告中・${mdTxt(x.day)} 出道`]:x.status==="no"?["no","未通過"]:["wait",`審核中・想在 ${mdTxt(x.day)} 出道`], pr=x.pr||{};
    return `<div class="db2"><div class="db2-h"><span class="db-av" style="background:${grad(x.g||0)}">${esc((x.name||"?")[0])}</span><div class="db2-t"><b>${esc(x.name)}</b><small>${x.kind==="group"?`團體・${esc(x.me||"")}（${esc(acctUser(x.email))}）${(x.mems||[]).map(m=>`、${esc(m.name)}（${esc(acctUser(m.email))}）`).join("")}`:`SOLO・${esc(acctUser(x.email))}`}</small></div><span class="db2-st ${st[0]}">${st[1]}</span></div>
      <div class="db2-i">${x.song?`<p><b>《${esc(x.song)}》</b>${x.rtype?`<em>${esc(x.rtype)}</em>`:""}</p>`:""}${pr.album?`<p>${esc(pr.album)}</p>`:""}<p class="db2-m">${x.co?esc(x.co)+"・":""}${ago(x.ts)} 申請${x.edited&&x.edBy?`・${esc(x.edBy)} ${ago(x.edited)}改過`:""}</p></div>
      ${dbMedia(x)}
      <div class="db2-a">${x.status==="wait"?`<button class="btn btn-sm btn-soft" data-a="dbAdmEdit" data-v="${x.id}">修改</button><button class="btn btn-sm btn-soft" data-a="dbNo" data-v="${x.id}">不核准</button><button class="btn btn-sm btn-main" data-a="dbOk" data-v="${x.id}">核准</button>`:`${x.status==="pre"?`<button class="btn btn-sm btn-soft" data-a="dbPreEdit" data-v="${x.id}">修改</button>`:x.status==="ok"?`<button class="btn btn-sm btn-soft" data-a="dbAdmEdit" data-v="${x.id}">修改歌名・作品</button><button class="btn btn-sm btn-soft db2-del" data-a="dbRecDel" data-v="${x.id}">刪除紀錄</button>`:""}${x.status==="pre"||x.status==="no"?`<button class="btn btn-sm btn-soft db2-del" data-a="dbWipe" data-v="${x.id}">刪除</button>`:""}`}</div></div>`; };
  return `<main class="page">${W.length?`<section class="card">${W.map(row).join("")}</section>`:`<div class="t-empty"><span class="t-empty-ico">${I.star}</span><p>目前沒有申請</p></div>`}${H.length?`<div class="section-h">紀錄</div><section class="card">${H.slice(0,30).map(row).join("")}</section>`:""}</main>`; }
const debutWait=()=>getDebut().filter(x=>x.status==="wait").length;
/* 申請出道的表單：藝名＋Teaser 照片＋MV（兩個都必填，選了就先上傳） */
const DB_MAXM=9;
/* 12/25 她：讓團體自己填官方 SNS 帳號名（不一定是 團名_official） */
const dbSnsClean=x=>String(x||"").trim().toLowerCase().replace(/^@+/,"").replace(/[^a-z0-9._]/g,"").slice(0,30);
const dbKeep=()=>{ const f=ui.dbF; if(!f) return; if(typeof promoKeep==="function") promoKeep(f); const v=id=>{ const e=document.getElementById(id); return e?e.value:null; }; const n=v("dbName"), gn=v("dbGName"), dd=v("dbDate"), ct=v("cbTitle"), bd=v("dbBd"), sg=v("dbSong"); if(sg!=null) f.song=sg; if(ct!=null) f.title=ct; if(bd!=null) f.bd=bd; if(n!=null) f.name=n; if(gn!=null) f.gname=gn; { const sh=v("dbSnsH"); if(sh!=null) f.snsH=dbSnsClean(sh); } if(dd!=null) f.date=dd; { const gr=v("dbGreet"), mp=v("dbPos"), mi=v("dbIntro"); if(gr!=null) f.greet=gr; if(mp!=null) f.pos=mp; if(mi!=null) f.intro=mi; }
  (f.mems||[]).forEach((m,i)=>{ const a=v("dbMn"+i), b=v("dbMa"+i), c=v("dbMb"+i); if(a!=null) m.name=a; if(b!=null) m.acc=b; if(c!=null) m.bd=c; const p=v("dbMp"+i), q=v("dbMi"+i); if(p!=null) m.pos=p; if(q!=null) m.intro=q; }); };
/* 12/23 申請表分小區塊：每一步裡面再分成一張一張的卡（標題清楚、必填／選填分明） */
const dbG=(t,sub,opt)=>`</div><div class="dbg"><h5>${t}${opt?`<em>選填</em>`:""}</h5>${sub?`<p class="dbg-d">${sub}</p>`:""}`;
/* 12/24 她：照片格子要看人數。真實 K-pop：團體每個版本＝每人個人照＋團體照（常見 2～3 個版本）；SOLO 每版好幾張 */
const dbPpl=f=>f&&f.kind==="group"?Math.max(2,1+(f.mems||[]).length):1;
const dbTxN=f=>{ const n=dbPpl(f); return n>1?Math.min(14,n+2):4; };   /* Teaser：SOLO 4 張；團體＝每人 1 張＋團體 2 張 */
const dbCvN=f=>{ const n=dbPpl(f); return n>1?Math.min(13,n+1):4; };   /* 每個概念照版本：SOLO 4 張；團體＝每人 1 張＋團體 1 張 */
function debutForm(){ const f=ui.dbF||(ui.dbF={kind:"solo",name:"",gname:"",co:"",mems:[{name:"",acc:""}],teaser:"",tPrev:"",mv:null,mPrev:"",busy:""}); if(!f.co&&!f.adm&&!f.editId){ try{ f.co=svCoOf((session()||{}).email)||""; }catch(e){} }   /* 12/24 她：公司照管理員建帳號時設定的，申請的人不能自己選 */ f.tx=f.tx||[]; f.txP=f.txP||[]; f.mems=f.mems||[{name:"",acc:""}]; const grp=f.kind==="group";
  const tp=f.tPrev||f.teaser, t=tp?`<img src="${esc(tp)}" alt="">`:`<b>＋</b>`, vid=(v,pv)=>v?(pv?`<img src="${esc(pv)}" alt=""><i>▶</i>`:`<i>▶</i>`):`<b>＋</b>`, m=vid(f.mv,f.mPrev), mt=vid(f.mvt,f.mtPrev);
  const tx=Array.from({length:dbTxN(f)-1},(_,k)=>k+1).map(i=>{ const u=f.txP[i-1]||f.tx[i-1]; return `<button class="db-slot t sm" data-a="dbTeaser" data-i="${i}" aria-label="Teaser 照片 ${i+1}">${u?`<img src="${esc(u)}" alt="">`:`<b>＋</b>`}</button>`; }).join("");
  const kind=f.tm||f.sv||!(f.editId||f.adm||grp)?"":dbG("出道型態")+`<div class="chips db-kind"><button class="chip ${grp?"":"on"}" data-a="dbKind" data-v="solo">SOLO 出道</button><button class="chip ${grp?"on":""}" data-a="dbKind" data-v="group">團體出道</button></div>`;
  const PI=(a,b,p,q)=>`<div class="db-pi"><input id="${a}" class="a-nick-in" maxlength="20" placeholder="Position（例：主唱、主舞）" value="${esc(p||"")}"><input id="${b}" class="a-nick-in" maxlength="60" placeholder="一句話介紹（選填）" value="${esc(q||"")}"></div>`;   /* 11/25 團體出道才有：Logo、問候語、成員 Position＋介紹 */
  const who=grp?dbG("團體")+`<span class="fs-f-lab">團名</span><input id="dbGName" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(f.gname||"")}">
    <span class="fs-f-lab">團體 Logo（正方形）</span><button class="db-slot sm db-logo" data-a="dbLogo" aria-label="團體 Logo">${f.logoP||f.logo?`<img src="${esc(f.logoP||f.logo)}" alt="">`:`<b>＋</b>`}</button>
    <span class="fs-f-lab">團體問候語</span><input id="dbGreet" class="a-nick-in" maxlength="60" placeholder="例：Two, three! 大家好，我們是 ○○！" value="${esc(f.greet||"")}">
    <span class="fs-f-lab">官方 SNS 帳號 <em>選填・英文小寫、數字、. _・沒填就用團名</em></span><input id="dbSnsH" class="a-nick-in" maxlength="30" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="例：novix_official、novix.twt" value="${esc(f.snsH||"")}">
    ${(()=>{ /* 12/27 她：成員打開也要在「你自己」看到自己。只換畫面上的位置，每一格的編號（dbName／dbMn0…）和資料都不動——小卡是照編號記是誰的 */
      const mi=f.sv&&f.svMi>=0&&f.mems[f.svMi]?f.svMi:-1, x0=mi>=0?f.mems[mi]:null, bdI=(id,v)=>`<input id="${id}" class="a-nick-in db-mbd" type="date" max="${ymdIn(Date.now())}" value="${esc(v||"")}" aria-label="生日">`;
      const ME=x0?`<span class="fs-f-lab">藝名</span><input id="dbMn${mi}" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(x0.name||"")}"><input id="dbMa${mi}" type="hidden" value="${esc(x0.acc||"")}"><span class="fs-f-lab">生日</span><input id="dbMb${mi}" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(x0.bd||"")}">${PI("dbMp"+mi,"dbMi"+mi,x0.pos,x0.intro)}`
        :`<span class="fs-f-lab">藝名</span><input id="dbName" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(f.name)}"><span class="fs-f-lab">生日</span><input id="dbBd" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(f.bd||"")}">${PI("dbPos","dbIntro",f.pos,f.intro)}`;
      const LD=x0?`<div class="db-mem tm"><input id="dbName" class="a-nick-in" maxlength="16" placeholder="藝名" value="${esc(f.name)}"><span class="db-macc">${esc(f.svLd||"")}</span><i></i>${bdI("dbBd",f.bd)}${PI("dbPos","dbIntro",f.pos,f.intro)}</div>`:"";
      const row=(x,i)=>i===mi?"":`<div class="db-mem ${f.tm?"tm":""}"><input id="dbMn${i}" class="a-nick-in" maxlength="16" placeholder="藝名" value="${esc(x.name||"")}">${f.tm?`<input id="dbMa${i}" type="hidden" value="${esc(x.acc||"")}"><span class="db-macc">@${esc(acctUser(x.acc||""))}</span>`:`<input id="dbMa${i}" class="a-nick-in" maxlength="40" placeholder="帳號" autocapitalize="off" autocomplete="off" value="${esc(x.acc||"")}">`}${f.tm||f.sv?"<i></i>":f.mems.length>1?`<button class="db-mx" data-a="dbMemDel" data-i="${i}" aria-label="移除這位成員">✕</button>`:"<i></i>"}${bdI("dbMb"+i,x.bd)}${PI("dbMp"+i,"dbMi"+i,x.pos,x.intro)}</div>`;
      return dbG(f.tm?`團長・@${esc(acctUser((dbtAll()[f.tm]||{}).by||""))}`:f.editId&&!f.sent?"申請人":f.svWho?esc(f.svWho):"你自己")+ME+dbG("其他成員",f.tm?"團員在團隊頁邀請；這裡填藝名・生日・Position":"藝名・HAECHU 帳號・生日・Position")+`<div class="db-mems">${LD}${f.mems.map(row).join("")}</div>`; })()}${!f.tm&&!f.sv&&f.mems.length<DB_MAXM?`<button class="t-pill db-madd" data-a="dbMemAdd">＋ 加一位成員</button>`:""}`
    :dbG("你自己")+`<span class="fs-f-lab">藝名</span><input id="dbName" class="a-nick-in" maxlength="16" placeholder="輸入文字" value="${esc(f.name)}"><span class="fs-f-lab">生日</span><input id="dbBd" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(f.bd||"")}">`;
  const pr=prOf(f), X=k=>esc(pr[k]||"");
  const whoPre=f.pre?`<p class="dbx-d">已經核准，${grp?"團名、成員":"藝名"}不能改；其他都可以改。</p><span class="fs-f-lab">${grp?"團名":"藝名"}</span><p class="dbx-ro">${esc(grp?f.gname:f.name)}</p>
    <span class="fs-f-lab">${grp?`${esc(f.name)} 的生日`:"生日"}</span><input id="dbBd" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(f.bd||"")}">
    ${grp?f.mems.map((x,i)=>`<span class="fs-f-lab">${esc(x.name)} 的生日</span><input id="dbMb${i}" class="a-nick-in" type="date" max="${ymdIn(Date.now())}" value="${esc(x.bd||"")}">`).join(""):""}`:"";
  const dOrig=f.pre?(getDebut().find(y=>y.id===f.editId)||{}).day||0:0, dMin=f.pre&&dOrig?Math.min(Date.now()+PRE_MIN,dOrig):Date.now()+PRE_MIN; if(!f.date) f.date=ymdIn(dMin);   /* 跟申請一樣最快 7 天後（粉絲要有時間訂應援餐車）；已經在 7 天內的只能往後延 */
  dbPage(f.pre?"修改出道資料":f.editId?"修改出道申請":"出道申請","debutOk",f,[
    ["基本資料","",`${f.pre?whoPre:kind+who}${f.sv?"":f.adm?dbG("公司")+coChips(f.co||"","dbCo"):dbG("公司")+`<p class="dbg-d db-co">${f.co?`${esc(f.co)}<small>（帳號建立時設定）</small>`:"還沒有經紀公司<small>（星探會來挖掘）</small>"}</p>`}
      ${dbG(`粉絲名・${grp?"團名":"藝名"}由來`,"",1)}<span class="fs-f-lab">粉絲名</span><input id="prX_fan" class="a-nick-in" maxlength="16" placeholder="例：MY、CARAT" value="${X("fan")}">
      <span class="fs-f-lab">${grp?"團名":"藝名"}的由來</span><textarea id="prX_intro" class="a-nick-in dbx-ta" rows="3" placeholder="輸入文字">${X("intro")}</textarea>`],
    ["作品","出道專輯和主打歌。核准後記得到 ME → 專輯・小卡 放公放卡（必放）",dbWorkF(f,"dbSong","出道曲（主打歌）")],
    ["宣傳排程","核准後會照日期自動發；出道前 7 天開始",dbPromoF(f,`<span class="fs-f-lab">出道日</span><input id="dbDate" class="a-nick-in" type="date" min="${ymdIn(dMin)}" value="${esc(f.date||ymdIn(dMin))}">`)],
    ["結尾妖精","打歌時每週每個節目會揭曉一位",dbFairyF(f)],
    ["官方應援棒","手燈設計圖，選填",dbStkF(f)],
    ["一位感言","",dbSpkF(f)],
    ["出道當天","",dbDayF(f,"出道")]]); }
/* ---------- 出道／回歸申請：獨立一頁（照真實 K-POP 宣傳會有的東西分區） ---------- */
/* 12/27 她：限定團沒有地方放手燈設計圖。申請時先放圖，出道後在「我的 SHOP → 官方應援棒」做成 3D，不影響送出和核准 */
/* 手燈設計圖要有什麼（12/27 她：要給她們小字提示）；申請表和藝人端官方應援棒共用 */
const stkHint=()=>`<ul class="db-stkl">${[["必放","正面，整支從燈頭到握把"],["建議放","側面、背面，跟正面一樣大，由左到右排"],["可以加","頂面、圖案特寫、零件拆解圖"],["可以寫","燈光色碼（#8843FB）、全長幾公分"],["材質","例：燈頭透明、握把霧面"],["發光","單色、漸層、閃爍、呼吸"],["背景","白色，每個角度留空，不要碰在一起"],["先討論","燈頭形狀、Logo 位置、代表色"]].map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul>`;
function dbStkF(f){ const pr=prOf(f), u=pr.stkP||pr.stk; return `${dbG("手燈設計圖","一團一支，全部畫在同一張圖上")}<button class="db-stk" data-a="prImg" data-k="stk" aria-label="上傳手燈設計圖">${u?`<img src="${esc(u)}" alt="手燈設計圖">`:`<b>＋</b><small>上傳設計圖</small>`}</button>${u?`<p class="dbx-d">點圖可以換一張</p>`:""}
    ${stkHint()}<p class="dbx-d">出道後，隊長到「我的 SHOP → 官方應援棒」就能用這張做成 3D。</p>`; }
function dbSpkF(f){ const v=esc((prOf(f)||{}).spk||""); return `<span class="fs-f-lab">拿到一位時想對粉絲說的話 <em>選填</em></span><textarea id="prX_spk" class="a-nick-in dbx-ta" rows="4" maxlength="120" placeholder="例：謝謝一直陪在我們身邊的你們，這個一位是大家一起拿到的💜">${v}</textarea><p class="dbx-d">這首歌拿到一位時，會在一位發表的「得獎感言」出現。之後回歸可以再寫新的。</p>`; }
/* 12/14 申請表第一頁：主打歌、發行型態放最上面；小卡、公放卡先一行「已上傳幾張」，點開才看正反面 */
function dbFoldH(f,k){ const pr=prOf(f), L=dbPcList(f); let n=0, all=0;
  if(k==="pc"){ L.forEach(([m])=>{ for(let j=0;j<PC_MAX;j++){ const kk=j?m+"#"+(j+1):m; if((pr.pcP||{})[kk]||(pr.pc||{})[kk]) n++; } }); }
  else { L.forEach(([m])=>SHOWS.forEach(sh=>{ all++; const kk=m+"|"+sh.id; if((pr.mcfP||{})[kk]||(pr.mcf||{})[kk]) n++; })); }
  const on=ui.dbFold&&ui.dbFold[k]; return `<button class="dbx-fold ${on?"on":""}" data-a="dbFold" data-v="${k}"><span><b>${k==="pc"?"小卡":"公放卡"}</b><em>${k==="pc"?"選填":"正面必放"}</em></span><small>${k==="pc"?`已上傳 ${n} 張`:`已上傳 ${n}／${all} 張`}</small><i>${on?"收起":"展開"}</i></button>`; }
function dbWorkF(f,songId,songLab){ const pr=prOf(f), X=k=>esc(pr[k]||""), sv=songId==="cbTitle"?(f.title||""):(f.song||""), rc=relCfg(f.rtype);
  return `${dbG("主打歌")}<span class="fs-f-lab">${songLab}</span><input id="${songId}" class="a-nick-in" maxlength="30" placeholder="輸入文字" value="${esc(sv)}">
    <span class="fs-f-lab">第二首主打（雙主打）<em>選填</em></span><input id="prX_t2" class="a-nick-in" maxlength="30" placeholder="例：BOOMBAYAH＋WHISTLE 這種" value="${X("t2")}"><p class="dbx-d">兩首主打會一起打歌、互相比分數；之後回歸才會一起下檔。</p>
    ${dbG("發行")}<span class="fs-f-lab">發行型態</span>${relChips(f.rtype||"",songId==="cbTitle"?"cbrRel":"dbRel")}${rc.tip?`<p class="dbx-d">${rc.tip}</p>`:""}${promoTrk(f)}
    ${rc.alb?`<span class="fs-f-lab">專輯名稱 <em>選填</em></span><input id="prX_album" class="a-nick-in" maxlength="40" placeholder="例：The 1st Mini Album『Sequence 01』" value="${X("album")}">`:""}
    <span class="fs-f-lab">專輯版本・封面 <em>選填</em></span>${(()=>{ const AV=pr.av&&pr.av.length?pr.av:[{n:""}]; return AV.map((x,i)=>`<div class="db-alv"><div class="db-up4 one">${i===0?prImgSlot(pr.covP||pr.cov,'data-k="cov"',""):prImgSlot(x.covP||x.cov,`data-k="avc" data-i="${i}"`,"")}</div><div class="db-avr"><input id="prAv${i}" class="a-nick-in" maxlength="24" placeholder="${i===0?"版本名稱，例：Photobook Ver.（只有一個版本可以不填）":"版本名稱，例：Digipack Ver."}" value="${esc(x.n||"")}">${i?`<button class="t-pill" data-a="prAvDel" data-i="${i}">刪除</button>`:""}</div></div>`).join(""); })()}<button class="t-pill" data-a="prAvAdd">＋ 加一個版本</button><p class="dbx-d">一個版本一張封面，SHOP 會分開賣。第一個版本的封面也會用在打歌排行和官方貼文。</p>
    ${dbG("小卡・公放卡")}${dbFoldH(f,"pc")}${ui.dbFold&&ui.dbFold.pc?`${dbPcList(f).map(([k,lab])=>{ const kk=j=>j?k+"#"+(j+1):k, U=(o,j)=>((pr[o+"P"]||{})[kk(j)])||((pr[o]||{})[kk(j)]), J=[...Array(PC_MAX).keys()];
      return `<p class="db-pcn">${esc(lab)}</p><div class="db-up4 db-pcs">${J.map(j=>prImgSlot(U("pc",j),`data-k="pc" data-m="${esc(kk(j))}"`,`正面 ${j+1}`)).join("")}${J.map(j=>prImgSlot(U("pcbs",j)||(!U("pc",j)?"":pr.pcbP||pr.pcb),`data-k="pcbs" data-m="${esc(kk(j))}"`,`卡背 ${j+1}`)).join("")}</div>`; }).join("")}<p class="dbx-d">每位成員最多 ${PC_MAX} 張，每張的正面、卡背分開放。放越多張，粉絲拆專輯越不會一直抽到同一張。核准後會自動做成專輯、放進隨機小卡；之後還可以在「專輯・小卡」加更多張。</p>`:""}
    ${dbFoldH(f,"mc")}${ui.dbFold&&ui.dbFold.mc?`${dbPcList(f).map(([k,lab])=>`${dbPcList(f).length>1?`<p class="db-pcn">${esc(lab)}</p>`:""}<div class="db-mcg">${SHOWS.map(sh=>{ const kk=k+"|"+sh.id, U=o=>((pr[o+"P"]||{})[kk])||((pr[o]||{})[kk]); return `<div class="db-mcs"><small>${esc(sh.name)}</small><div>${prImgSlot(U("mcf"),`data-k="mcf" data-m="${esc(kk)}"`,"正面")}${prImgSlot(U("mcb"),`data-k="mcb" data-m="${esc(kk)}"`,"卡背")}</div></div>`; }).join("")}</div>`).join("")}<p class="dbx-d">打歌節目投票送粉絲的卡（5.5 × 8.5 公分），五個打歌節目各一款，每位成員都要放。卡背可以不放，沒放就用預設卡背。</p>`:""}
    ${dbG("歌曲・專輯資訊","",1)}${rc.alb?`<span class="fs-f-lab">專輯介紹</span><textarea id="prX_desc" class="a-nick-in dbx-ta" rows="4" placeholder="這張專輯想說的故事、概念">${X("desc")}</textarea>`:""}
    <span class="fs-f-lab">主打歌製作人員</span><textarea id="prX_credit" class="a-nick-in dbx-ta" rows="3" placeholder="作詞：&#10;作曲：&#10;編曲：">${X("credit")}</textarea>
    <span class="fs-f-lab">主打歌歌詞</span><textarea id="prX_lyr" class="a-nick-in dbx-ta" rows="4" placeholder="發行當天跟 MV 一起公開">${X("lyr")}</textarea>`; }
/* 12/2 排程裡改的名稱也顯示在上傳格子上（同一則＝同一個 key） */
const dbNmL=(f,key,def)=>`<small data-nml="${key}" data-def="${esc(def)}">${esc(String((prOf(f).nm||{})[key]||"").trim()||def)}</small>`;
function dbPromoF(f,dateF){ const tp=f.tPrev||f.teaser, vid=(v,pv)=>v?(pv?`<img src="${esc(pv)}" alt=""><i>▶</i>`:`<i>▶</i>`):`<b>＋</b>`;
  let tn=tp?1:0; const tx=Array.from({length:dbTxN(f)-1},(_,k)=>k+1).map(i=>{ const u=(f.txP||[])[i-1]||(f.tx||[])[i-1], has=!!(f.tx||[])[i-1]; if(has) tn++; return `<button class="db-slot t sm" data-a="dbTeaser" data-i="${i}" aria-label="Teaser 照片 ${i+1}">${u?`<img src="${esc(u)}" alt="">`:`<b>＋</b>`}${has?dbNmL(f,"teaser"+tn,"Teaser Image"):""}</button>`; }).join("");
  return `${dbG("日期")}${dateF}<span class="fs-f-lab">每天發布時間</span>${prTimeF(f)}
    <span class="fs-f-lab">排程表 <em>沒放會自動做一張</em></span>${prSchedF(f)}
    ${dbG("照片")}<span class="fs-f-lab">Teaser 照片${dbPpl(f)>1?` <em>每人 1 張＋團體 2 張</em>`:""}</span><div class="db-up4${dbTxN(f)>4?" many":""}"><button class="db-slot t" data-a="dbTeaser" data-i="0" aria-label="Teaser 照片">${tp?`<img src="${esc(tp)}" alt="">`:`<b>＋</b>`}${tp?dbNmL(f,"teaser1","Teaser Image"):"<small>主圖</small>"}</button>${tx}</div>
    <span class="fs-f-lab">概念照 <em>${relCfg(f.rtype).cv>1?`至少 ${relCfg(f.rtype).cv} 個版本`:"可以有好幾個版本"}${dbPpl(f)>1?"・每版每人 1 張＋團體 1 張":""}</em></span>${prCvF(f)}
    ${dbG("影片")}<span class="fs-f-lab">${relCfg(f.rtype).hl?"Highlight Medley／預告影片":"預告影片 <em>選填</em>"}</span>${prVidF(f)}
    <span class="fs-f-lab">MV</span><div class="db-up"><button class="db-slot v" data-a="dbMvt" aria-label="MV Teaser">${vid(f.mvt,f.mtPrev)}${dbNmL(f,"mvt1","MV Teaser")}</button><button class="db-slot v" data-a="dbMv" aria-label="MV">${vid(f.mv,f.mPrev)}<small>MV</small></button></div><div class="db-up"><button class="db-slot v" data-a="dbMv2" aria-label="第二首主打 MV">${vid(prOf(f).mv2,prOf(f).mv2P)}<small>${String(prOf(f).t2||"").trim()?`《${esc(prOf(f).t2)}》MV`:"第二首主打 MV（雙主打才要）"}</small></button><span class="db-slot ghost" aria-hidden="true"></span></div>`; }
/* 申請表的小卡：成員幾位就幾格（回歸用真的成員，出道用表單上填的名字） */
function dbPcList(f){ if(f.cb) return groupArtists(f.gid).slice().sort().map(m=>[m,stageNm(m)]); return [["me",(f.name||"").trim()||(f.kind==="group"?"你":"藝名")],...(f.kind==="group"?(f.mems||[]).map((m,i)=>["m"+i,(m.name||"").trim()||`成員 ${i+1}`]):[])]; }
/* 結尾妖精：成員幾位就幾格，每位先放好自己的片段 */
function dbFairyF(f){ const fy=prOf(f).fy||{}; let L;
  if(f.cb){ L=groupArtists(f.gid).slice().sort().map(m=>[m,stageNm(m)]); }
  else L=[["me",(f.name||"").trim()||(f.kind==="group"?"你":"藝名")],...(f.kind==="group"?(f.mems||[]).map((m,i)=>[ "m"+i,(m.name||"").trim()||`成員 ${i+1}`]):[])];
  return `<div class="fy-g">${L.map(([k,lab])=>fairyThumb(fy[k],lab,`data-a="dbFy" data-k="${esc(k)}"`,false)).join("")}</div><p class="dbx-d">每位成員放一段自己的結尾妖精（影片，最多 ${FAIRY_MAX_SEC} 秒）。⚠️ 只能放人設（皮相）的片段。</p>`; }
function dbDayF(f,w){ const pr=prOf(f); return `<div class="dbx-day"><b>${w}當天會自動發生</b><ul><li>到了「每天發布時間」，MV 和專輯照一起公開</li><li>主打歌開始打歌（進打歌舞台）</li>${pr.sc?`<li>${esc(pr.sc)} 公司官方帳號發「${w} Showcase 今天 ${esc(pr.sc)} 開始」公告</li>`:""}</ul></div>
    <span class="fs-f-lab">Showcase 開始時間 <em>選填</em></span><input id="prX_sc" class="a-nick-in" type="time" value="${esc(pr.sc||"")}"><p class="dbx-d">Showcase＝${w}後的第一個舞台（例如在群裡直播、表演）。有辦就填幾點開始，當天到了那個時間會自動發公告提醒大家來看；沒有辦就留空。</p>`; }
/* 跟真實的出道／回歸宣傳比，還缺什麼 */
function dbCheck(f){ const pr=prOf(f), cv=(pr.cv||[]).filter(v=>(v.ph||[]).some(Boolean)||(v.phP||[]).some(Boolean)).length, db=!f.cb;
  const rc=relCfg(f.rtype);
  return [["Teaser 照片",!!(f.teaser||(f.tx||[]).some(Boolean))],[`概念照（至少 ${rc.cv} 個版本）`,cv>=rc.cv],...(rc.trk?[["曲目表",!!String(pr.trk||"").trim()]]:[]),...(rc.hl?[["Highlight Medley／概念影片",!!pr.vid]]:[]),["MV Teaser",!!f.mvt],["MV",!!f.mv],...(rc.alb?[["專輯名稱",!!String(pr.album||"").trim()],["專輯介紹",!!String(pr.desc||"").trim()]]:[]),["製作人員",!!String(pr.credit||"").trim()],["結尾妖精",Object.values(pr.fy||{}).some(v=>v&&v.m)],...(db?[["粉絲名",!!String(pr.fan||"").trim()]]:[])]; }
/* 排程每一則放的是什麼：照片縮圖／影片（▶）／排程表、曲目表 */
function dbPlanTh(f,x){ const pr=prOf(f), v=x.vid, im=(x.imgs||[])[0]||(x.k==="sched"?(pr.schedP||pr.sched):x.k==="mvt"?f.mtPrev:(x.k==="medley"||x.k==="film")?pr.vidP:"")||(v&&v.thumb)||"";
  const vd=!!(v&&v.mid&&x.k!=="rel"), tag=vd?"影片":x.k==="trk"&&!im?"曲目":x.k==="sched"&&!im?"自動":"照片";
  return `<i class="dbx-th">${im?`<img src="${esc(im)}" alt="">`:""}${vd?"<u>▶</u>":""}<em>${tag}</em></i>`; }
function dbPlanPv(f){ const day=ymdTs(f.date); if(!day) return ""; const sv={k:f.cb?"cb":"db",id:"pv",name:f.cb?((groupOf(f.gid)||{}).name||""):(f.kind==="group"?f.gname:f.name)||"",title:f.cb?f.title:f.song,day,appr:f.editId||f.pre?Math.min(Date.now(),day-PRE_MIN):Date.now(),teaser:f.teaser||f.tPrev||"",teasers:(f.tx||[]).filter(Boolean),mvt:f.mvt,pr:{...prOf(f),vid:prOf(f).vid},rtype:f.rtype||""};
  ui.dbPlanF=f; let L=[]; try{ L=promoPlan(sv); }catch(e){ return ""; } const loc=t=>{ const d=new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}T${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
  /* 12/23 時間表改成：照日期分組、一行一則（小圖＋名稱＋時間），要改就點那一行，從下面跳出來改 */
  ui.dbpL=L; const W="日一二三四五六", L2=L.slice().sort((a,b)=>(a.k==="sched"?-1:b.k==="sched"?1:a.ts-b.ts)); let lastD="";
  return `<p class="dbg-d">核准後會照這個時間自動發。想改名稱或時間，點那一行就好。</p><div class="dbp">${L2.map(x=>{ const key=x.k+x.no, ed=x.k!=="rel"&&x.k!=="sc"&&x.k!=="sched", own=!!x.own&&ed, d=new Date(x.ts), dk=x.k==="sched"?"核准後馬上":`${d.getMonth()+1}/${d.getDate()}（${W[d.getDay()]}）`;
    const hd=dk!==lastD?`<div class="dbp-day">${dk}</div>`:""; lastD=dk;
    return `${hd}<button type="button" class="dbp-r ${own?"own":""}" ${ed||x.k==="sched"?`data-dbp="${key}"`:"disabled"}>${dbPlanTh(f,x)}<span><b>${esc(x.nm||prLab({...x,nm:""}))}</b><small>${x.k==="sched"?"核准後馬上發":hm(x.ts)}${own?"・自訂時間":""}</small></span>${ed||x.k==="sched"?`<em>改</em>`:""}</button>`; }).join("")}</div>`; }
/* 點一行：從下面跳出來改名稱、時間 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-dbp],[data-dbpx],[data-dbpok],[data-dbprs]"); if(!t) return; const f=ui.dbPlanF; if(!f) return; const pr=prOf(f), sh=document.getElementById("dbpSh");
  const redo=()=>{ if(sh) sh.remove(); const box=document.getElementById("dbpBox"); if(box) box.innerHTML=`<h5>自動發文時間表</h5>${dbPlanPv(f)}`; };
  if(t.dataset.dbpx!=null){ if(sh) sh.remove(); return; }
  if(t.dataset.dbpok){ const k=t.dataset.dbpok, nm=String((document.getElementById("dbpNm")||{}).value||"").trim(), atv=(document.getElementById("dbpAt")||{}).value; pr.nm={...(pr.nm||{})}; if(nm) pr.nm[k]=nm; else delete pr.nm[k];
    if(atv!=null&&document.getElementById("dbpAt")){ const ts=atv?new Date(atv).getTime():0, cur=(ui.dbpCur||{})[k]; pr.at={...(pr.at||{})}; if(ts&&ts!==cur) pr.at[k]=ts; }
    document.querySelectorAll(`[data-nml="${k}"]`).forEach(el=>{ el.textContent=nm||el.dataset.def||""; }); redo(); return; }
  if(t.dataset.dbprs){ pr.at={...(pr.at||{})}; delete pr.at[t.dataset.dbprs]; redo(); return; }
  const k=t.dataset.dbp, L=ui.dbpL||[];
  const x=L.find(y=>y.k+y.no===k); if(!x) return; ui.dbpCur={[k]:x.ts}; const loc=t0=>{ const d=new Date(t0); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}T${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }, own=!!x.own, sched=x.k==="sched";
  const host=document.querySelector(".dbx"); if(!host) return; const old=document.getElementById("dbpSh"); if(old) old.remove();
  host.insertAdjacentHTML("beforeend",`<div class="dbp-sh" id="dbpSh"><div class="dbp-bg" data-dbpx></div><div class="dbp-c"><div class="dbp-hd">${dbPlanTh(f,x)}<b>${esc(x.nm||prLab({...x,nm:""}))}</b></div>
    <label class="dbp-f"><span>名稱</span><input id="dbpNm" maxlength="40" value="${esc(x.nm||"")}" placeholder="${esc(prLab({...x,nm:""}))}"></label>
    ${sched?`<p class="dbg-d">排程表核准後馬上發，時間不能改。</p>`:`<label class="dbp-f"><span>發文時間${own?"<em>自訂</em>":"<em>自動</em>"}</span><input id="dbpAt" type="datetime-local" value="${loc(x.ts)}"></label>${own?`<button type="button" class="dbp-rs" data-dbprs="${k}">時間改回自動</button>`:""}`}
    <div class="dbp-bt"><button type="button" data-dbpx>取消</button><button type="button" class="main" data-dbpok="${k}">好了</button></div></div></div>`); });
document.addEventListener("change",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("dbx-at")) return; const f=ui.dbPlanF; if(!f) return; const pr=prOf(f), v=t.value?new Date(t.value).getTime():0; pr.at={...(pr.at||{})}; if(v) pr.at[t.dataset.at]=v; else delete pr.at[t.dataset.at]; const box=t.closest(".dbx-pv"); if(box){ const h=dbPlanPv(f); box.innerHTML=`<b>自動發文時間表</b>${h}`; } });
document.addEventListener("change",e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains("dbx-nm")) return; const f=ui.dbPlanF; if(!f) return; const pr=prOf(f), v=String(t.value||"").trim(); pr.nm={...(pr.nm||{})}; if(v) pr.nm[t.dataset.nm]=v; else delete pr.nm[t.dataset.nm]; document.querySelectorAll(`[data-nml="${t.dataset.nm}"]`).forEach(el=>{ el.textContent=v||el.dataset.def||""; }); });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="dbAtX"]'); if(!t) return; const f=ui.dbPlanF; if(!f) return; const pr=prOf(f); pr.at={...(pr.at||{})}; delete pr.at[t.dataset.v]; const box=t.closest(".dbx-pv"); if(box) box.innerHTML=`<b>自動發文時間表</b>${dbPlanPv(f)}`; });
/* 11/17 申請表改成一頁一步：上面是步驟列（點了可以跳），一次只看一區；完整度收成一行，點開才看細項；最後一步才是送出 */
/* 12/23 申請表首頁（總覽）：上面一個進度圈＋還缺什麼，下面一行一個區塊（像 iPhone 設定），點進去填 */
const DB_SEC={"藝人":["🎤","要回歸的藝人"],"基本資料":["👥","名字、公司、成員、粉絲名"],"作品":["🎵","主打歌、專輯、小卡、公放卡"],"宣傳排程":["📅","日期、Teaser、概念照、MV"],"結尾妖精":["🧚","每人一段結尾妖精"],"官方應援棒":["🪄","手燈設計圖"],"一位感言":["🏆","拿到一位時想說的話"],"出道當天":["🎉","當天自動發生的事、Showcase"],"回歸當天":["🎉","當天自動發生的事、Showcase"]};
function dbSecSt(f,h){ const pr=prOf(f), grp=f.kind==="group", ck=dbCheck(f), C=l=>(ck.find(x=>x[0].indexOf(l)===0)||[0,true])[1];
  let req=[], opt=[];
  if(h==="藝人") req=[["藝人",!!f.gid]];
  if(h==="基本資料"){ if(!f.pre){ req=[[grp?"團名":"藝名",!!String(grp?f.gname:f.name||"").trim()],...(grp?[["你的藝名",!!String(f.name||"").trim()],["其他成員",(f.mems||[]).every(m=>String(m.name||"").trim())]]:[])]; }  opt=[["粉絲名",!!String(pr.fan||"").trim()]]; }
  if(h==="作品"){ req=[["主打歌",!!String(f.cb?f.title:f.song||"").trim()],["發行型態",!!f.rtype]]; opt=ck.filter(x=>/^(曲目表|專輯名稱|專輯介紹|製作人員)/.test(x[0])); }
  if(h==="宣傳排程"){ req=[["出道日",!!f.date],["Teaser 照片",!!(f.teaser||(f.tx||[]).some(Boolean))],["MV Teaser",!!f.mvt],["MV",!!f.mv]]; if(f.cb) req[0][0]="回歸日"; opt=ck.filter(x=>/^(概念照|Highlight)/.test(x[0])); }
  if(h==="結尾妖精") opt=[["結尾妖精",C("結尾妖精")]];
  if(h==="官方應援棒"&&(pr.stk||pr.stkP)) opt=[["官方應援棒",true]];
  if(h==="一位感言") opt=[["一位感言",!!String(pr.spk||"").trim()]];
  const mr=req.filter(x=>!x[1]), mo=opt.filter(x=>!x[1]);
  return {req,opt,mr,mo,done:!mr.length&&!mo.length,onlyOpt:!req.length}; }
function dbHome(title,okAct,f,secs){ const S=secs.map(([h])=>dbSecSt(f,h)), all=S.flatMap(x=>[...x.req,...x.opt]), ok=all.filter(x=>x[1]).length, mr=S.flatMap(x=>x.mr), miss=S.flatMap(x=>[...x.mr,...x.mo]), pc=all.length?ok/all.length:1, nm=f.cb?((groupOf(f.gid)||{}).name||""):(f.kind==="group"?f.gname:f.name)||"";
  setLayer(`<div class="dbx dbh${f.svRo?" ro":""}" role="dialog" aria-label="${esc(title)}"><header class="dbx-h"><button class="dbx-x" data-a="tCloseLayer">取消</button><b>${esc(title)}</b>${f.svRo?`<span class="dbx-ok"></span>`:f.tm?`<button class="dbx-ok" data-a="dbtSave" ${f.busy?"disabled":""}>儲存</button>`:`<button class="dbx-ok" data-a="${f.sv&&!f.sent?"svDbSave":okAct}" ${f.busy?"disabled":""}>${f.sv?"儲存":f.editId||f.adm?"儲存":"送出"}</button>`}</header>
    <div class="dbx-b">${f.busy?`<p class="db-busy">${f.busy}</p>`:""}<h1 class="dbh-t">${esc(nm?`${nm} ${title}`:title)}</h1><p class="dbh-s">點一個區塊進去填，順序不限；填好的會打勾</p>
    <div class="dbh-hero"><span class="dbh-ring" style="background:conic-gradient(#fff 0 ${Math.round(pc*360)}deg,rgba(255,255,255,.28) 0)"><b>${ok}/${all.length}</b></span><div><b>${miss.length?`還差 ${miss.length} 項`:"全部填好了 🎉"}</b>${miss.length?`<small>${miss.slice(0,6).map(x=>esc(x[0])).join("、")}${miss.length>6?"…":""}</small>`:`<small>${f.sent?"改完記得按儲存":"可以送出了"}</small>`}${mr.length?`<em>其中 ${mr.length} 項必填</em>`:""}</div></span></div>
    <div class="dbh-list">${secs.map(([h],i)=>{ const st=S[i], ic=DB_SEC[h]||["📝",""], tag=st.mr.length?`<span class="no">必填缺 ${st.mr.length}</span>`:!st.req.length&&!st.opt.length?`<span class="op">選填</span>`:st.done?`<span class="ok">✓ 完成</span>`:st.onlyOpt?`<span class="op">選填</span>`:`<span class="half">缺 ${st.mo.length} 項</span>`;
      const by=f.tm&&(f._secBy||{})[h];
      return `<button class="dbh-r" data-a="dbStep" data-v="${i}"><i>${ic[0]}</i><span><b>${esc(h)}</b><small>${ic[1]}</small>${by?`<small class="dbt-by">${esc(by.n)} 最後修改・${mdTxt(by.at)}</small>`:""}</span>${tag}<em>›</em></button>`; }).join("")}</div>
    ${f.tm&&!f.svRo?`<div class="dbx-nav"><button class="btn btn-soft" data-a="dbtSave">儲存</button>${f.tmLead?`<button class="btn btn-main" data-a="${okAct}" ${f.busy?"disabled":""}>正式送出</button>`:""}</div>`:f.sv&&!f.sent&&!f.svRo?`<div class="dbx-nav"><button class="btn btn-soft" data-a="svDbDraft">存草稿</button><button class="btn btn-main" data-a="${okAct}" ${f.busy?"disabled":""}>正式送出</button></div>`:f.svRo?"":`<button class="btn btn-main dbh-go" data-a="${okAct}" ${f.busy?"disabled":""}>${f.editId||f.adm?"儲存":"送出申請"}</button>`}
    </div></div>`,"dbx"); }
function dbPage(title,okAct,f,secs){ f._secs=secs.map(x=>x[0]); const old=layer.querySelector(".dbx-b"), sk=title+"|"+(f.editId||""); if(ui.dbStepK!==sk){ ui.dbStepK=sk; ui.dbStep=-1; ui.dbCkOpen=false; }
  if(ui.dbStep==null||ui.dbStep<0) return dbHome(title,okAct,f,secs);
  const st=Math.max(0,Math.min(secs.length-1,ui.dbStep||0)), same=old&&old.dataset.st===String(st), y=same?old.scrollTop:0, ck=dbCheck(f), miss=ck.filter(x=>!x[1]).length, last=st===secs.length-1, [h,d,body]=secs[st];
  setLayer(`<div class="dbx${f.svRo?" ro":""}" role="dialog" aria-label="${esc(title)}"><header class="dbx-h"><button class="dbx-x" data-a="tCloseLayer">取消</button><b>${esc(title)}</b>${f.svRo?`<span class="dbx-ok"></span>`:f.tm?`<button class="dbx-ok" data-a="dbtSave" ${f.busy?"disabled":""}>儲存</button>`:f.sv&&!f.sent?`<button class="dbx-ok" data-a="svDbSave" ${f.busy?"disabled":""}>儲存</button>`:`<button class="dbx-ok" data-a="${okAct}" ${f.busy?"disabled":""}>${f.editId||f.adm?"儲存":"送出"}</button>`}</header>
    <button class="dbh-back" data-a="dbStep" data-v="-1">‹ 回總覽</button>
    <div class="dbx-b" data-st="${st}">${f.busy?`<p class="db-busy">${f.busy}</p>`:""}
      <section class="dbx-s dbx-s2"><h4><small>STEP ${st+1}／${secs.length}</small>${h}</h4>${d?`<p class="dbx-d">${d}</p>`:""}<div class="dbg">${body}</div>${h==="宣傳排程"?`<div class="dbg" id="dbpBox"><h5>自動發文時間表</h5>${dbPlanPv(f)||`<p class="dbg-d">選好日期就會出現</p>`}</div>`:""}</section>
<div class="dbx-nav">${st>0?`<button class="btn btn-soft" data-a="dbStep" data-v="${st-1}">上一步</button>`:`<button class="btn btn-soft" data-a="dbStep" data-v="-1">回總覽</button>`}${last&&f.svRo?"<span></span>":last&&f.tm?`<button class="btn btn-soft" data-a="dbtSave">儲存</button>${f.tmLead?`<button class="btn btn-main" data-a="${okAct}" ${f.busy?"disabled":""}>正式送出</button>`:""}`:last&&f.sv&&!f.sent?(f.svRo?"<span></span>":`<button class="btn btn-soft" data-a="svDbDraft">存草稿</button><button class="btn btn-soft" data-a="svDbSave">儲存</button><button class="btn btn-main" data-a="${okAct}" ${f.busy?"disabled":""}>正式送出</button>`):last?`<button class="btn btn-main" data-a="${okAct}" ${f.busy?"disabled":""}>${f.editId||f.adm?"儲存":"送出"}</button>`:`<button class="btn btn-main" data-a="dbStep" data-v="${st+1}">下一步</button>`}</div>
</div></div>`,"dbx");
  const b=layer.querySelector(".dbx-b"); if(b&&y) b.scrollTop=y;
  { const nv=layer.querySelector(".dbx-steps"), on=nv&&nv.querySelector(".on"); if(on) nv.scrollLeft=Math.max(0,on.offsetLeft-(nv.clientWidth-on.offsetWidth)/2); } }

const dbReform=()=>{ if(!ui.dbF||!layer.querySelector(".dbx")) return; dbKeep(); if(ui.dbF.cb) cbrForm(); else debutForm(); };
const dbMedia=x=>x.teaser||x.mv?`<span class="db-media">${x.teaser?`<button class="db-th" data-a="dbTsr" data-v="${x.id}" aria-label="Teaser 照片"><img src="${esc(x.teaser)}" alt=""></button>`:""}${(x.teasers||[]).map(u=>`<span class="db-th"><img src="${esc(u)}" alt=""></span>`).join("")}${x.mvt?`<button class="db-th v" data-a="dbMvPlay" data-v="${esc(x.mvt.mid)}" aria-label="播放 MV Teaser">${x.mvt.thumb?`<img data-mid="${esc(x.mvt.thumb)}" alt="">`:""}<i>▶</i></button>`:""}${x.mv?`<button class="db-th v" data-a="dbMvPlay" data-v="${esc(x.mv.mid)}" aria-label="播放 MV">${x.mv.thumb?`<img data-mid="${esc(x.mv.thumb)}" alt="">`:""}<i>▶</i></button>`:""}</span>`:"";
function selfGroup(){ const s=session(); if(!s) return null; const a=ACCOUNTS[s.email], mid=isUni()?uniMe():(a&&a.member||s.home||null); return mid&&MEMBERS[mid]?(typeof artGid==="function"?artGid(mid):MEMBERS[mid].group):null; }
const isSelfGid=gid=>!!gid&&gid===selfGroup();
const selfBuyMsg=()=>{ const g=groupOf(selfGroup()); return g&&g.solo?"不能購買自己的商品":"不能購買自己團的商品"; };
const cardPool=()=>Object.keys(MEMBERS).filter(id=>!MEMBERS[id].official&&followed().includes(MEMBERS[id].group)&&!isSelfGid(MEMBERS[id].group));
const getCards=()=>S.get(K.cards,{});
const cardMeta=()=>S.get(K.cardMeta,{});
const cardNo=no=>"No."+String(no).padStart(4,"0");
function rollTier(){ const r=Math.random(); return r<TIERS[3].rate?3:r<TIERS[3].rate+TIERS[2].rate?2:1; }
const GC_COST=n=>n===1?500:4000, GC_PITY=50;   // 單抽 500、十連 4,000（八折）；50 抽保底 ★★★
function drawCards(n){
  const free=n===1&&ui.gcFree; ui.gcFree=0; const pool=cardPool(), cost=free?0:GC_COST(n); if(!pool.length) return {err:"先追蹤藝人才有卡池喔"}; if(points()<cost) return {err:"積分不夠，先補充積分吧"};
  S.set(K.points,points()-cost); if(!free) recordSale("gacha",{pts:cost,label:n===1?"PHOTOCARD 單抽":"PHOTOCARD 十連"});
  let pity=+S.get(K.gcPity,0)||0; const got=[]; for(let i=0;i<n;i++){ pity++; let tr=rollTier(); if(pity>=GC_PITY) tr=3; if(tr===3) pity=0; got.push(pool[Math.random()*pool.length|0]+":"+tr); } S.set(K.gcPity,pity);
  if(n===10&&!got.some(c=>+c.split(":")[1]>=2)){ const i=Math.random()*10|0; got[i]=got[i].split(":")[0]+":2"; }   // 十連保底
  const own=getCards(), meta=cardMeta(), fresh=[];
  got.forEach((c,i)=>{ if(!own[c]){ fresh.push(i); meta[c]={ts:Date.now(),no:1+(Math.random()*9999|0)}; } own[c]=(own[c]||0)+1; });
  S.set(K.cards,own); S.set(K.cardMeta,meta); setTimeout(serialSync,300);
  const log=S.get(K.gachaLog,[]); log.unshift({ts:Date.now(),cards:got}); S.set(K.gachaLog,log.slice(0,50));
  logSelf("core",null,`你抽了 ${n} 張 PHOTOCARD${got.some(c=>c.endsWith(":3"))?"，抽到流光卡 ✨":""}`);
  return {got,fresh};
}
