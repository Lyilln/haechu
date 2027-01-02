/* =========================================================
   12/8 活動獎品（降臨曆、聖誕樹、找聖誕老人、跨年、新年共用）
   rwGive(type,{why}) 發獎；ME →「獎品」看、用
   ・cp85 8.5 折券、albTk 專輯兌換券（一張免費）→ 都進 SHOP 的折價券（K.coupons）
   ・gacha 小卡單抽券、ms7 Membership 7 天、tv7 / tv30 TIE 體驗券
   ・xcard 限定小卡（有序號）、vinyl 金色黑膠（演唱會黑膠牆）
   ・frame 頭像框、nameFx 名字金色特效（30 天）
   ・sign 簽名照、fsPri 簽售優先籤：先發券，藝人／簽售那邊之後接
   ========================================================= */
const RW_T={cp85:["8.5 折券","專輯・Membership・周邊可用"],albTk:["專輯兌換券","SHOP 換一張專輯"],gacha:["小卡單抽券","免費抽一次"],ms7:["Membership 7 天","選一團加入"],tv7:["TIE 7 天體驗券","選一位藝人"],tv30:["TIE 一個月","選一位藝人"],
  xcard:["限定小卡","有序號"],vinyl:["金色黑膠","演唱會黑膠牆"],frame:["限定頭像框","換上就看得到"],nameFx:["名字金色特效","30 天"],sign:["簽名照兌換券","指定成員簽名"],fsPri:["簽售優先籤","下一場直接中籤"],
  tv1:["TIE 1 天體驗券","選一位藝人"],tv3:["TIE 3 天體驗券","選一位藝人"],cp90:["9 折券","專輯・Membership・周邊可用"],gstk:["金色應援棒","演唱會手上那支變金色"],ccrl:["趴欄保留券","一場演唱會坐趴欄"],fsLot:["簽售多一次抽籤","免費多一次機會"],   /* 12/31 新年紅包 */
  frame3:["聖誕頭像框 3 天","換上就看得到"],fx3:["名字金色特效 3 天","換上就開始算"]};   /* 12/8 戳戳樂用的小獎品 */
const rwAll=()=>((S.get(K.xmas,{})||{}).rw||[]).filter(x=>x&&x.id);
const rwSave=L=>{ const o=S.get(K.xmas,{})||{}; o.rw=L; S.set(K.xmas,o); };
function rwGive(type,{why="",mid=""}={}){ const id="rw"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  if(/^tv(1|3|7|30)$/.test(type)){ const L=tvAll(); L.push({id:"tv_"+id,from:why,days:type==="tv7"?TV_DAYS:+type.slice(2),ts:Date.now(),exp:Date.now()+TV_LIFE}); S.set(K.tieVch,L); return id; }
  if(type==="cp85"||type==="cp90"||type==="albTk"){ const C=S.get(K.coupons,[])||[]; C.push(type!=="albTk"?{id:"cp_"+id,n:type==="cp90"?"9 折券":"8.5 折券",pay:type==="cp90"?.9:.85,from:why,ts:Date.now()}:{id:"cp_"+id,n:"專輯兌換券",pay:0,one:1,from:why,ts:Date.now()}); S.set(K.coupons,C); return id; }
  const L=rwAll(), r={id,type:type==="frame3"?"frame":type==="fx3"?"nameFx":type,why,ts:Date.now(),...(type==="frame3"||type==="fx3"?{dur:3}:{})}; if(type==="xcard"){ r.mid=mid||xmCardMid(); r.no=1+(strHash(id)%999); } L.push(r); rwSave(L); return id; }
/* 12/9 小卡單抽券的卡池：所有團（12/17 起不限追蹤；1/1 起自己團也抽得到）的專輯小卡、公放卡、聖誕限定，只抽有放照片的 */
/* 12/14 公放卡太難抽：先抽類別再抽卡；12/15 改成：會動的卡 27%、聖誕限定 35%（只到 12/26）、專輯小卡＋公放卡 38%；特典／簽售卡不放（見 rwPcDraw） */
function rwPcPool(){ const f=new Set(GROUPS.map(g=>g.id)), P={al:[],mc:[],xm:[],ex:[]};   /* 12/17 她：不限追蹤，所有團的卡都抽得到；1/1 她：券是送的，藝人也抽得到自己和隊友（卡包、市場還是不行） */
  if(xmCardOn()) [...f].forEach(gid=>{ const xa=xmAlb(gid); if(xa) xa.ex[0].pool.forEach(p=>{ if(p.xmas&&Date.now()>=XM_XMAS_END) return; if(pcImg(xa,p,"f")) P.xm.push(`it|${xa.id}|xm26|${p.id}`); }); });   /* 12/15 聖誕限定小卡 */
  getAlbums().filter(a=>f.has(a.gid)).forEach(a=>{ (a.vers||[]).flatMap(v=>v.inc||[]).forEach(it=>{ if(it.k&&it.k!=="pc"&&it.k!=="polaroid") return; (it.pool||[]).forEach(p=>{ if(pcImg(a,p,"f")) P.al.push(`it|${a.id}|${it.id}|${p.id}`); }); });
    (a.ex||[]).forEach(it=>{ if(it.k&&it.k!=="pc"&&it.k!=="polaroid") return; (it.pool||[]).forEach(p=>{ if(pcImg(a,p,"f")) if(it.rule==="mc") P.mc.push(`it|${a.id}|${it.id}|${p.id}`);   /* 12/15 特典、簽售卡不放進抽卡券 */ }); }); });
  /* 12/17 修：公放卡（每個打歌節目一款）放在「公放卡」虛擬專輯 mc_<團> 裡，不在 getAlbums() → 以前一張都進不了卡池，大家只抽得到專輯卡 */
  [...f].forEach(gid=>{ try{ const ma=mcAlb(gid); if(!ma) return; ma.ex.forEach(it=>{ (it.pool||[]).forEach(p=>{ if(pcImg(ma,p,"f")) P.mc.push(`it|${ma.id}|${it.id}|${p.id}`); }); }); }catch(e){} });
  /* 12/18 PHOTOCARD COLLECTION：只抽這一期（月底關） */
  P.cl=[]; try{ const n=clVolNow(); [...f].forEach(gid=>{ const ca=clAlb(gid), it=ca&&ca.ex.find(e=>e.vol===n); if(it) it.pool.forEach(p=>{ if(pcImg(ca,p,"f")) P.cl.push(`it|${ca.id}|${it.id}|${p.id}`); });
    const ha=chAlb(gid); if(ha) ha.ex.filter(e=>e.open).forEach(e=>e.pool.forEach(p=>{ if(pcImg(ha,p,"f")) P.cl.push(`it|${ha.id}|${e.id}|${p.id}`); }));   /* 回歸中的 CHAPTER 跟 COLLECTION 一起抽 */
    const k=ssNow(), sa=ssAlb(gid), si=sa&&sa.ex.find(e=>e.ss===k); if(si&&k!=="2026wi") si.pool.forEach(p=>{ if(pcImg(sa,p,"f")) P.xm.push(`it|${sa.id}|${si.id}|${p.id}`); }); }); }catch(e){}   /* 這一季的 SEASON 卡 */
  Object.keys(P).forEach(k=>P[k]=[...new Set(P[k])]); return P; }
function rwPcDraw(){ const P=rwPcPool();
  /* 12/15 她定的機率（抽到的機率）：會動的卡 27%、聖誕限定 35%、剩下 38% 給專輯小卡和公放卡（照 45:40 分）；特典、簽售卡不放進抽卡券
     某一類沒有卡，就把它的機率照比例分給其他類 */
  let mo=new Set(); try{ mo=new Set([].concat(P.al,P.mc,P.xm,P.cl||[]).filter(c=>{ const [,aid,,pid]=c.split("|"); return !!motOf(aid,pid); })); }catch(e){}
  const C={mo:[...mo], xm:P.xm.filter(c=>!mo.has(c)), al:P.al.filter(c=>!mo.has(c)), mc:P.mc.filter(c=>!mo.has(c)), cl:(P.cl||[]).filter(c=>!mo.has(c))};
  /* 12/15 修：以前某一類沒卡時，它的機率照比例分給「所有」類，連會動的也變多（聖誕卡只有會動的那張時，會動的變 41%）→
     會動的固定 27%、聖誕限定固定 35%；空出來的機率只分給專輯小卡和公放卡 */
  /* 12/17 她：不要太好抽也不要太難抽；聖誕期間 → 專輯小卡 30%、公放卡 20%、聖誕限定 35%、會動的卡 15%（最稀有）；12/27 聖誕卡下架後聖誕那 35% 照比例分給其他類；哪一類沒有卡，就照比例分給其他類 */
  /* 12/17 她：運氣本來就是個謎 → 每個帳號有看不見的手氣：每天不一樣（今日運勢），加上很久沒抽到會動的卡會偷偷變好；只動「會動的卡」和「聖誕限定」，所有人平均起來還是設定的機率 */
  /* 12/18 她：COLLECTION 30%、專輯小卡 25%、公放卡 15%、冬季限定（SEASON）15%、會動的卡 15%；抽中 COLLECTION 再分一般 80%、SPECIAL 17%、HIDDEN 3% */
  const lk=rwLuck(), W=[["cl",RW_SET.cl],["al",RW_SET.al],["mc",RW_SET.mc],["xm",RW_SET.xm*Math.sqrt(lk.day)],["mo",RW_SET.mo*lk.day*lk.pity]].filter(([k])=>C[k].length); if(!W.length) return "";
  const pick=k=>{ const L=C[k]; if(k!=="cl") return L[Math.random()*L.length|0]; const T={n:[],sp:[],hd:[]}; L.forEach(c=>{ const o=parseIt(c); T[o&&o.p.rar==="hd"?"hd":o&&o.p.rar==="sp"?"sp":"n"].push(c); });
    const R=[["n",80],["sp",17],["hd",3]].filter(([t])=>T[t].length); let q=Math.random()*R.reduce((a,b)=>a+b[1],0); for(const [t,w] of R){ if((q-=w)<0) return T[t][Math.random()*T[t].length|0]; } return L[Math.random()*L.length|0]; };
  let r=Math.random()*W.reduce((a,b)=>a+b[1],0); for(const [k,w] of W){ if((r-=w)<0) return pick(k); } return pick(W[0][0]); }
/* 12/9 頭像框、名字特效要讓別人也看得到：換上時寫進大家共用的表 */
const RWFX="daisuki_rwfx";
const rwNmC=(o,base)=>{ try{ const by=o&&(o.by||o.email||o.fan); const on=by&&rwFxOf(by).fx; return on||base?` class="${[base||"",on?"rw-gold":""].join(" ").trim()}"`:""; }catch(e){ return base?` class="${base}"`:""; } };   /* 12/9 名字金色特效：別人也看得到 */
const rwFxOf=e=>{ try{ const o=(S.get(RWFX,{})||{})[String(e||"").toLowerCase()]||{}, n=Date.now(); return {fr:!!o.fr&&(o.fr===1||o.fr>n),fs:o.fs||1,fx:!!o.fx&&o.fx>n}; }catch(e){ return {}; } };
function rwFxSync(){ try{ const me=String(myEmail()||"").toLowerCase(); if(!me) return; const A=rwAll(), f=A.find(x=>x.type==="frame"&&rwLeft(x)), g=A.find(x=>x.type==="nameFx"&&rwLeft(x)), end=x=>x.dur||x.type==="nameFx"?x.on+(x.dur||30)*864e5:1, v={fr:f?end(f):0,fs:f?rwFs(f):0,fx:g?end(g):0};
  const cur=(S.get(RWFX,{})||{})[me]||{}; if((cur.fr||0)===v.fr&&(cur.fs||0)===v.fs&&(cur.fx||0)===v.fx) return; mkEdit(RWFX,o=>({v:{...(o||{}),[me]:v}})).catch(()=>{}); }catch(e){} }
setTimeout(rwFxSync,8e3);
/* 12/9 還券：之前用小卡單抽券只跳到卡冊、沒抽到卡（沒有 got），券退回來 */
/* 12/15 停用：這個一次性修正的「做過了」記號只存在這支手機，換手機／清快取／更新後會再跑一次，把已經用掉的東西又改回去。修正早就跑完了，不再執行 */ false&&setTimeout(()=>{ try{ if(localStorage.getItem(acK("hc_rwgc1209"))) return; const L=rwAll(); let n=0; L.forEach(x=>{ if(x.type==="gacha"&&x.used&&!x.got){ x.used=0; n++; } }); if(n){ rwSave(L); toast(`小卡單抽券退回 ${n} 張，到 ME 的「獎品」再抽一次`); } localStorage.setItem(acK("hc_rwgc1209"),"1"); }catch(e){} },6e3);
const rwLeft=x=>x.on&&(!x.dur&&x.type==="frame"||x.on+(x.dur||30)*864e5>Date.now());
const rwOwnFrame=()=>rwAll().find(x=>x.type==="frame"&&rwLeft(x));
/* 12/14 頭像框有 6 款（花圈、雪花、拐杖糖、金星、冬青、粉紅緞帶），每張頭像框獎品抽到哪款就是哪款 */
const rwFs=x=>x&&(x.sty||1+strHash(String(x.id))%6)||1;
const rwFsCls=()=>{ const f=rwOwnFrame(); return f?" rw-fr fs"+rwFs(f):""; };
const rwNameFx=()=>rwAll().some(x=>x.type==="nameFx"&&rwLeft(x));
const rwGold=()=>rwAll().some(x=>x.type==="gstk"&&!x.off);
const rwVinyls=()=>rwAll().filter(x=>x.type==="vinyl");
/* 12/19 她：我的獎品整頁 UI 優化
   ・小卡單抽券合成最上面一張大卡：剩幾張、抽一張、連抽 5 張；用過的券不再一行一行列，改成「最近抽到的」卡面縮圖
   ・其他獎品：能用的在上面（右邊直接寫怎麼用），用過／到期的收在最下面「用過的」 */
const rwIco={cp:MP_I.tk,alb:MP_I.disc,xcard:MP_I.card,ms7:MP_I.ms,frame:MP_I.star,nameFx:MP_I.nm,vinyl:MP_I.disc,fsPri:MP_I.pen,fsLot:MP_I.pen,gstk:MP_I.stk,ccrl:MP_I.seat,sign:MP_I.pen,tie:MP_I.tie,lnyc:MP_I.card};
function rwRows(){ const L=rwAll().slice().reverse(), C=(S.get(K.coupons,[])||[]).filter(c=>!c.used&&/^cp_(rw|lt)/.test(c.id)), T=tvLive().filter(v=>/^tv_rw|^tv_xm|^tv_lot/.test(v.id));
  const G=L.filter(x=>x.type==="gacha"), left=G.filter(x=>!x.used), got=G.filter(x=>x.used&&x.got).sort((a,b)=>b.used-a.used), P=left.length?(()=>{ try{ return rwPcPool(); }catch(e){ return null; } })():null, nP=P?Object.values(P).reduce((n,q)=>n+q.length,0):0;
  const thumb=c=>{ let o=null; try{ o=parseIt(c); }catch(e){} if(!o||!groupOf(o.a.gid)) return "";   /* 1/2 修（獎品按了打不開）：抽到的卡，藝人後來被刪掉 → 縮圖畫不出來就先不列，卡和紀錄都不動 */ const k=rwPcCat(c); return `<button class="rw-th" data-a="rwSee" data-v="${esc(c)}" aria-label="${esc(RW_NM[k]||"")}">${itemFace(c)}<i class="rw-k k-${k}"></i></button>`; };
  const hero=(left.length||got.length)?`<section class="rw-hero">
      <div class="rw-hh"><span class="rw-hi" aria-hidden="true"><i></i><i></i></span><div class="rw-ht"><b>小卡單抽券</b><small>${left.length?(nP?"COLLECTION・專輯・公放・季節":"卡池還沒有卡，券先幫你留著"):"抽完了，活動拿到會放這裡"}</small></div><div class="rw-hn"><b>${left.length}</b><small>張可以抽</small></div></div>
      ${left.length?`<div class="rw-hb"><button class="p" data-a="rwDraw" data-v="1" ${nP?"":"disabled"}>抽一張</button>${left.length>=2?`<button data-a="rwDraw" data-v="${Math.min(5,left.length)}" ${nP?"":"disabled"}>連抽 ${Math.min(5,left.length)} 張</button>`:""}</div>`:""}
      ${got.length?`<div class="rw-gh"><span>${ui.rwAllGot?"抽到的卡":"最近抽到的"}</span><button data-a="rwAllGot">${ui.rwAllGot?"收起來":`已經抽了 ${got.length} 張 ›`}</button></div>
      <div class="rw-ths${ui.rwAllGot?" all":""}" data-noswipe="1">${(ui.rwAllGot?got:got.slice(0,10)).map(x=>thumb(x.got)).join("")}</div>`:""}</section>`:"";
  const row=(ic,t,s,btn,dim)=>`<div class="rw-it${dim?" dim":""}"><span class="rw-ic2${/rw-pv/.test(ic)?" fr":""}">${ic}</span><span class="rw-tx"><b>${t}</b><small>${s}</small></span>${btn||""}</div>`;
  const act=[], done=[], keep=[];
  { const M={}; C.forEach(c=>{ const k=c.n+"|"+(c.pay||""); (M[k]=M[k]||{c,n:0}).n++; }); Object.values(M).forEach(({c,n})=>act.push(row(c.pay?rwIco.cp:rwIco.alb,esc(c.n)+(n>1?` × ${n}`:""),c.pay?"買專輯、會員、周邊時選":"買專輯時換一張",`<button class="rw-tag" data-a="goSubs">去 SHOP</button>`))); }
  L.forEach(x=>{ try{ const [n]=RW_T[x.type]||[x.type,""];
    if(x.type==="gacha") return;
    if(x.type==="lnyc"){ keep.push(`<button class="rw-it" data-a="lnyCard" data-v="${x.id}"><span class="rw-ic2" style="background-image:url('${x.img}');background-size:cover"></span><span class="rw-tx"><b>${esc(artName(x.mid,"feed"))} 年糕湯特別小卡</b><small>親筆簽名・${esc(x.why)}</small></span><span class="rw-tag">看卡</span></button>`); return; }
    if(x.type==="xcard"){ keep.push(row(rwIco.xcard,`${esc(artName(x.mid,"feed"))} 限定小卡`,`No.${String(x.no).padStart(3,"0")}・${esc(x.why)}`)); return; }
    if(x.type==="ms7"){ (x.used?done:act).push(row(rwIco.ms7,n,x.used?`已用在 ${esc((groupOf(x.gid)||{}).name||"")}`:esc(x.why),x.used?"":`<button class="rw-tag on" data-a="rwUse" data-v="${x.id}">使用</button>`,x.used)); return; }
    if(x.type==="frame"||x.type==="nameFx"){ const nm=(x.dur?(x.type==="frame"?`聖誕頭像框 ${x.dur} 天`:`名字金色特效 ${x.dur} 天`):n)+(x.type==="frame"?`・${["花圈","雪花","拐杖糖","金色星星","冬青","粉紅緞帶"][rwFs(x)-1]}`:""), end=x.on&&(x.dur||x.type==="nameFx")?x.on+(x.dur||30)*864e5:0, exp=x.on&&!rwLeft(x);
      (exp?done:x.on?keep:act).push(row(x.type==="frame"?`<span class="rw-pv rw-fr fs${rwFs(x)}">${esc(String(ME.name||"")[0]||"")}</span>`:rwIco.nameFx,nm,x.on?(rwLeft(x)?(end?`使用中・到 ${ymd(end).slice(5)}`:"使用中"):"已到期"):esc(x.why),x.on?(exp?"":`<span class="rw-tag">使用中</span>`):`<button class="rw-tag on" data-a="rwUse" data-v="${x.id}">換上</button>`,exp)); return; }
    if(x.type==="vinyl"){ keep.push(row(rwIco.vinyl,n,"已放進演唱會黑膠牆")); return; }
    if(x.type==="gstk"){ keep.push(row(rwIco.gstk,n,x.off?"收起來了，演唱會拿原本的顏色":"演唱會手上那支是金色",`<button class="rw-tag${x.off?" on":""}" data-a="rwGoldT" data-v="${x.id}">${x.off?"拿出來":"收起來"}</button>`)); return; }
    if(x.type==="ccrl"){ (x.used?done:act).push(row(rwIco.ccrl,n,x.used?`已用在「${esc(x.cn||"演唱會")}」`:"選一場演唱會，趴欄留一個位子給你",x.used?"":`<button class="rw-tag on" data-a="rwUse" data-v="${x.id}">使用</button>`,x.used)); return; }
    if(x.type==="fsPri"||x.type==="fsLot"){ (x.used?done:act).push(row(rwIco.fsPri,n,x.used?`已用在「${esc((fsGet(x.eid)||{}).title||"簽售會")}」`:esc(x.why),x.used?"":`<button class="rw-tag on" data-a="rwUse" data-v="${x.id}">使用</button>`,x.used)); return; }
    if(x.type==="sign"){ (x.used?done:act).push(row(rwIco.sign,n,x.used?`已請 ${esc(artName(x.mid,"feed"))} 簽・簽好會放進專輯櫃`:esc(x.why),x.used?"":`<button class="rw-tag on" data-a="rwUse" data-v="${x.id}">兌換</button>`,x.used)); return; }
    act.push(row(rwIco.tie,n,esc(x.why||""))); }catch(e){} });
  mtkKinds().forEach(x=>act.push(row(rwIco.tie,`${WHISPER_NAME} ${x.d} 天體驗券${x.L.length>1?` × ${x.L.length}`:""}`,"選一位藝人用",`<button class="rw-tag on" data-a="mtkUse" data-v="${x.d}">使用</button>`)));   /* 1/1 修：以前「去使用」按了沒反應 */
  try{ trChRows().forEach(x=>keep.push(x)); }catch(e){}
  const empty=!hero&&!act.length&&!done.length&&!keep.length;
  return `<div class="rw-pg">${hero}
    ${act.length?`<div class="rw-sh">可以用的</div><section class="rw-list">${act.join("")}</section>`:""}
    ${keep.length?`<div class="rw-sh">使用中・收藏</div><section class="rw-list">${keep.join("")}</section>`:""}
    ${done.length?`<details class="rw-done"><summary>用過的・${done.length} 個</summary><section class="rw-list">${done.join("")}</section></details>`:""}
    ${empty?`<p class="me-none">活動拿到的獎品會放在這裡</p>`:""}</div>`; }
/* 抽一張／連抽：連抽一次發好，跳出一排翻開的卡 */
function rwDraw(n){ const L=rwAll(), T=L.filter(x=>x.type==="gacha"&&!x.used).slice(0,n), out=[];
  for(const x of T){ const c=rwPcDraw(); if(!c) break; const prev=serIds(c); giveItem([c]); rwPcLog(c,"券"); x.used=Date.now(); x.got=c; out.push({c,prev}); }
  if(!out.length){ toast("目前還沒有小卡可以抽"); return; } rwSave(L); render();
  if(out.length===1){ setTimeout(()=>{ openNewCard(out[0].c,out[0].prev); try{ confetti(innerWidth/2,innerHeight*.4); }catch(e){} },120); return; }
  try{ serialSync(); }catch(e){}
  const d=document.createElement("div"); d.className="rw-multi"; d.setAttribute("role","dialog"); d.setAttribute("aria-label",`抽到 ${out.length} 張`);
  d.innerHTML=`<div class="rw-mi"><b>抽到 ${out.length} 張</b><small>點卡看大張</small><div class="rw-mg">${out.map(({c},i)=>{ const k=rwPcCat(c), o=parseIt(c); return `<button class="rw-mc" style="--d:${i*.12}s" data-a="rwSee" data-v="${esc(c)}">${itemFace(c)}<em class="k-${k}">${esc(RW_NM[k]||"")}</em><small>${esc(o&&o.p.mid&&MEMBERS[o.p.mid]?artName(o.p.mid,"feed"):"")}</small></button>`; }).join("")}</div><button class="rw-mx" data-x="1">收進卡冊</button></div>`;
  d.addEventListener("click",e=>{ if(e.target===d||e.target.closest("[data-x]")) d.remove(); }); document.body.appendChild(d); try{ confetti(innerWidth/2,innerHeight*.35); }catch(e){} }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="rwDraw"],[data-a="rwSee"],[data-a="rwAllGot"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault();
  if(t.dataset.a==="rwDraw"){ rwDraw(+t.dataset.v||1); return; }
  if(t.dataset.a==="rwAllGot"){ ui.rwAllGot=!ui.rwAllGot; const y=window.scrollY; render(); window.scrollTo(0,y); return; }
  const m=document.querySelector(".rw-multi"); if(m) m.remove(); ui.cvSid=""; openItemView(t.dataset.v); },true);
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="rwUse"]'); if(!t) return; e.stopPropagation(); const L=rwAll(), x=L.find(y=>y.id===t.dataset.v); if(!x||x.used) return;
  if(x.type==="sign"){ sgrPick(x.id); return; }
  if(x.type==="fsPri"||x.type==="fsLot"){ fpPick(x.id); return; }
  if(x.type==="ccrl"){ ccRlPick(x.id); return; }
  if(x.type==="gacha"){ const c=rwPcDraw(); if(!c){ toast("目前還沒有小卡可以抽"); return; } const prev=serIds(c); giveItem([c]); rwPcLog(c,"券"); x.used=Date.now(); x.got=c; rwSave(L); render(); setTimeout(()=>{ openNewCard(c,prev); try{ confetti(innerWidth/2,innerHeight*.4); }catch(e){} },120); return; }   /* 12/9 直接抽一張真的小卡（專輯小卡＋打歌公放卡），抽到馬上打開看 */
  if(x.type==="frame"){ L.forEach(y=>{ if(y.type==="frame"&&y!==x&&!y.dur) y.on=0; }); x.on=Date.now(); rwSave(L); rwFxSync(); toast("頭像框換上了"); render(); return; }
  if(x.type==="nameFx"){ x.on=Date.now(); rwSave(L); rwFxSync(); toast(`名字金色特效開始，${x.dur||30} 天`); render(); return; }
  if(x.type==="ms7"){ const f=followed().filter(g=>groupOf(g)&&!isSelfGid(g)); if(!f.length){ toast("先追蹤藝人"); return; }
    layer.innerHTML=`<div class="sheet-bg" data-a="closeLayer"><div class="sheet" role="dialog"><h3 style="margin:0 0 10px">Membership 7 天要給哪一團？</h3>${f.map(g=>`<button class="list-btn" data-a="rwMs" data-v="${x.id}" data-g="${g}">${esc(groupOf(g).name)}</button>`).join("")}</div></div>`; return; } },true);
document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="rwMs"]'); if(!t) return; e.stopPropagation(); const L=rwAll(), x=L.find(y=>y.id===t.dataset.v), gid=t.dataset.g; if(!x||x.used) return;
  const all=getMS(), r=all[gid], now=Date.now(); all[gid]={since:r&&r.expires>now?r.since:now,expires:Math.max(r&&r.expires||0,now)+7*864e5}; S.set(K.membership,all); x.used=now; x.gid=gid; rwSave(L); layer.innerHTML=""; toast(`${groupOf(gid).name} Membership +7 天`); render(); },true);
/* 12/14 幫 ChatGPT BOT（帳號 mochicotton）開一個只有 HUSSEY 和它自己看得到的 SOLO 藝人「0030」，讓它能試玩藝人端。
   只在 HUSSEY 的管理員手機上做一次；團上 tst 有帳號名單，其他人的手機整團不會出現 */
/* 12/25 她：0030（mochicotton）改回一般粉絲帳號 → 不再自動開測試藝人、管理員 */
/* 12/14 BOT 帳號 mochicotton 也開管理員（幫忙抓後台的問題）；藝人身分「0030」保留。只在 HUSSEY 的管理員手機上做 */
/* 12/25 一次性：把 mochicotton 改回一般粉絲（拿掉測試藝人「0030」、拿掉管理員）。
   只在 HUSSEY 的管理員手機、同步完成後跑；做過的記號存在會同步的 roster（tstOff），12/31 以後不再跑 */
function tstBotOff(){ try{ const s=session(); if(!s||s.email!=="husay"||!isAdminAcct()) return; if(HB_ON&&!HB.pulled) return; if(Date.now()>Date.UTC(2026,11,31,16)) return;
  const r0=S.get(K.roster,{})||{}; if(r0.tstOff) return; const em=acctKey("mochicotton"), a=em&&ACCOUNTS[em]; if(!a) return;
  const gids=(r0.groups||[]).filter(g=>g&&g.tst&&g.tst.includes(em)).map(g=>g.id);
  const dropM=id=>{ const m=(r0.members||{})[id]; return !!m&&gids.includes(m.group); };
  saveRoster(x=>{ x.groups=(x.groups||[]).filter(g=>!(g&&gids.includes(g.id))); x.members=x.members||{}; Object.keys(x.members).forEach(id=>{ const m=x.members[id]; if(m&&gids.includes(m.group)) delete x.members[id]; });
    if(x.accounts&&x.accounts[em]){ const n={...x.accounts[em],role:"fan"}; delete n.member; delete n._hid; x.accounts[em]=n; } x.tstOff=Date.now(); });
  for(let i=GROUPS.length-1;i>=0;i--) if(gids.includes(GROUPS[i].id)) GROUPS.splice(i,1); Object.keys(MEMBERS).forEach(id=>{ if(MEMBERS[id]&&gids.includes(MEMBERS[id].group)) delete MEMBERS[id]; });
  const n={...a,role:"fan"}; delete n.member; delete n._hid; ACCOUNTS[em]=n; if(HB_ON) hbSetProfile(em,{role:"fan",member:null});
  toast("0030（mochicotton）已改回一般粉絲帳號"); try{ render(); }catch(e){} }catch(e){} }
setTimeout(tstBotOff,9000); setTimeout(tstBotOff,25000);

/* ---------- 12/17 機率測試：管理員一次發券給所有帳號＋每抽一次記一筆，管理員在「營運 → 小卡抽卡紀錄」看每個帳號的運氣 ----------
   發券：共用的 daisuki_rw_drop = [{id,type,n,why,ts,end}]；每個帳號打開 App 時自己領，領過的記在自己帳號的聖誕資料 drops 裡（會同步、換手機也不會重領），end 以後就不再發
   紀錄：共用的 daisuki_rwpc_log（最新在前，最多 2 萬筆）；只有管理員看得到 */
const RWDROP="daisuki_rw_drop", RWLOG="daisuki_rwpc_log", RW_SET={cl:30,al:25,mc:15,xm:15,mo:15}, RW_NM={cl:"COLLECTION",al:"專輯小卡",mc:"公放卡",xm:"季節限定",mo:"會動的卡"};
function rwPcCat(c){ const [,aid,iid,pid]=String(c).split("|"); try{ if(motOf(aid,pid)) return "mo"; }catch(e){} if(/^xm_/.test(aid)) return "xm"; if(/^c[lh]_/.test(aid)) return "cl"; if(/^ss_/.test(aid)) return "xm"; if(/^mc_/.test(aid)) return "mc";
  try{ const a=albumOf(aid), it=a&&(a.ex||[]).find(e=>e.id===iid); if(it&&it.rule==="mc") return "mc"; }catch(e){} return "al"; }
function rwPcLog(c,src){ try{ const em=String(myEmail()||"").toLowerCase(); if(!c||!em) return; const r={e:em,n:ME.name||"",c,k:rwPcCat(c),s:src||"",ts:Date.now()};
  mkEdit(RWLOG,v=>{ const L=Array.isArray(v)?v.slice():[]; L.unshift(r); return {v:L.slice(0,20000)}; }); }catch(e){} }
function rwDropRun(){ try{ const s=session(); if(!s||!s.email||(typeof isDemoAcct==="function"&&isDemoAcct())) return; if(HB_ON&&(!HB.tok||!HB.pulled||!HB.ver)) return;   /* 12/31 全新帳號雲端還沒有這一份（ver 是空的）：整份同步完就能領，不用重開 App */   /* 自己的資料還沒從雲端載好就先不領，免得蓋掉 */
  const D=S.get(RWDROP,[])||[], now=Date.now(); if(!Array.isArray(D)||!D.length) return; const o=S.get(K.xmas,{})||{}; o.drops=o.drops||{}; const me=String(s.email).toLowerCase(), todo=D.filter(d=>d&&d.id&&!o.drops[d.id]&&now>=d.ts&&now<d.end&&(!Array.isArray(d.to)||d.to.includes(me))); if(!todo.length) return;   /* 12/18 自訂發券：d.to 有名單就只發給名單上的人 */
  todo.forEach(d=>{ o.drops[d.id]=now; }); S.set(K.xmas,o); let n=0; todo.forEach(d=>{ for(let i=0;i<(d.n||1);i++){ rwGive(d.type||"gacha",{why:d.why||"管理員送的"}); n++; } });
  if(n){ const why=todo.map(d=>d.why&&!/^機率測試/.test(d.why)?d.why:"").filter(Boolean)[0]; toast(`管理員送你 ${n} 張小卡單抽券${why&&why!=="管理員送的"?`（${why}）`:""}，到 ME → 我的獎品去抽`); try{ render(); }catch(e){} } }catch(e){} }
/* 1/2 她：發券要出現在通知裡（以前只有打開 App 那一下的小字，錯過就不知道）
   ・發的時候放進通知動態 → 開了手機通知的人也會跳；編號固定 rwd_＋那一批的編號，同一批只會有一則
   ・領券時再檢查一次，沒有那一則就補；1/2 起發的才補，補過的記在自己帳號的 dn 裡（會同步） */
const rwdTxt=d=>`管理員送你 ${d.n||1} 張小卡單抽券${d.why&&d.why!=="管理員送的"&&!/^機率測試/.test(d.why)?`（${d.why}）`:""}，到 ME → 我的獎品去抽`;
function rwdFeed(d){ try{ const id="rwd_"+d.id, F=S.get(K.feed,[])||[], text=rwdTxt(d); if(F.some(x=>x.id===id)) return; F.unshift({id,kind:"core",self:true,direct:true,rwd:1,text,pt:"HAECHU",pb:text,aud:Array.isArray(d.to)?"us:"+d.to.join(","):"all",ts:Date.now()}); S.set(K.feed,F.slice(0,300)); }catch(e){} }
function rwdNotif(){ try{ const s=session(); if(!s||!s.email||(typeof isDemoAcct==="function"&&isDemoAcct())) return; if(HB_ON&&(!HB.tok||!HB.pulled||!HB.ver)) return;
  const o=S.get(K.xmas,{})||{}, dr=o.drops||{}, dn=o.dn||{}, now=Date.now(), L=(S.get(RWDROP,[])||[]).filter(d=>d&&d.id&&d.ts>=Date.UTC(2027,0,1,16)&&now<d.end&&dr[d.id]&&!dn[d.id]); if(!L.length) return;
  const N=S.get(K.notifs,[])||[], seen=S.get(K.feedSeen,null), add=L.filter(d=>!N.some(n=>n.id==="rwd_"+d.id)).map(d=>({id:"rwd_"+d.id,kind:"core",self:true,direct:true,rwd:1,text:rwdTxt(d),ts:Math.max(d.ts,+dr[d.id]||0)}));
  L.forEach(d=>{ dn[d.id]=1; }); o.dn=dn; S.set(K.xmas,o); if(!add.length) return; if(Array.isArray(seen)) S.set(K.feedSeen,[...add.map(n=>n.id).filter(i=>!seen.includes(i)),...seen].slice(0,500));
  S.set(K.notifs,[...add,...N].slice(0,100)); S.set(K.unread,"1"); try{ render(); }catch(e){} }catch(e){} }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="rwdGo"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault(); layer.innerHTML=""; ui.meSec="gift"; go("fan",null,"me"); render(); window.scrollTo(0,0); },true);
const rwDropTick=()=>{ rwDropRun(); rwdNotif(); }; setInterval(rwDropTick,8000); setTimeout(rwDropTick,3500);
function viewRwPc(){ const L=(S.get(RWLOG,[])||[]).filter(x=>x&&x.e), D=(S.get(RWDROP,[])||[]).filter(Boolean), now=Date.now(), act=D.filter(d=>now<d.end);
  const acc=e=>String(e||"").replace(/@.*$/,""), nm=e=>realName(e)||realName(acc(e))||acc(e), tot={cl:0,al:0,mc:0,xm:0,mo:0}; L.forEach(x=>{ tot[x.k]=(tot[x.k]||0)+1; });
  const P={}; L.forEach(x=>{ const p=P[x.e]||(P[x.e]={e:x.e,n:x.n,c:0,cl:0,al:0,mc:0,xm:0,mo:0,last:0}); p.c++; p[x.k]=(p[x.k]||0)+1; p.last=Math.max(p.last,x.ts); if(x.n) p.n=x.n; });
  const rows=Object.values(P).sort((a,b)=>(b.mo/b.c)-(a.mo/a.c)||(b.xm/b.c)-(a.xm/a.c)||b.c-a.c), N=L.length, K4=["mo","cl","xm","al","mc"], md=d=>`${d.getMonth()+1}/${d.getDate()}`;
  /* 12/17 她：表格做漂亮一點 → 上面四格對照（實際長條＋設定的刻度），下面每人一張卡（名次、四色比例條、四種張數） */
  const tile=k=>{ const v=N?(tot[k]||0)/N*100:0; return `<div class="rp-tl k-${k}"><small>${RW_NM[k]}</small><b>${N?v.toFixed(1):"—"}<i>%</i></b><div class="rp-bar"><span style="width:${Math.min(100,v*2)}%"></span><em style="left:${RW_SET[k]*2}%" aria-hidden="true"></em></div><p>設定 ${RW_SET[k]}%・${tot[k]||0} 張</p></div>`; };
  const card=(p,i)=>{ const full=nm(p.e), sub=p.n&&p.n!==full?p.n:"", rk=i<3&&p.mo?`<span class="rp-rk r${i+1}">${i+1}</span>`:`<span class="rp-rk">${i+1}</span>`;
    return `<div class="rp-u">${rk}<div class="rp-ui"><div class="rp-uh"><b>${esc(full)}</b>${sub?`<small>${esc(sub)}</small>`:""}<span class="rp-c">${p.c} 抽</span></div>
      <div class="rp-st">${K4.map(k=>p[k]?`<span class="k-${k}" style="width:${p[k]/p.c*100}%"></span>`:"").join("")}</div>
      <div class="rp-ch">${K4.map(k=>`<span class="k-${k}${p[k]?"":" z"}"><i></i>${RW_NM[k]} ${p[k]||0}</span>`).join("")}</div></div></div>`; };
  return `<main class="page rwpc">
    <section class="rp-hero"><div><small>發券給全部帳號</small><b>${act.length?`每人 ${act[act.length-1].n} 張・發放中`:"還沒發"}</b><p>${act.length?`${md(new Date(act[act.length-1].ts))} 開始，到 ${md(new Date(act[act.length-1].end-1))} 為止。每個帳號打開 App 自己領，只領一次。`:"每個帳號打開 App 時自己領，只領一次，換手機也不會重領。"}</p></div>
      <button class="rp-go" data-a="rwDropGo">全部帳號各發 15 張</button></section>
    <div class="rp-h"><b>全部的人加起來</b><span>${N} 抽・${rows.length} 人</span></div>
    <div class="rp-tls">${K4.map(tile).join("")}</div>
    <p class="rp-note">長條：實際抽出比例。細線：基礎權重。缺卡類別（還沒有卡面的那一種）的機率會重新分配給其他種。</p>
    <div class="rp-h"><b>每個帳號的運氣</b><span>會動的卡比例高的排前面</span></div>
    <div class="rp-us">${rows.map(card).join("")||`<p class="rp-empty">還沒有人抽</p>`}</div></main>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="rwDropGo"]'); if(!b) return; e.stopImmediatePropagation(); e.preventDefault();
  ask("全部帳號各發 15 張小卡單抽券？\n每個帳號打開 App 時自己領，每人只會領一次。發出去不會收回，抽到的卡也不會收回。",()=>{
    const d={id:"d"+Date.now().toString(36),type:"gacha",n:15,why:"機率測試・管理員送的",ts:Date.now(),end:+new Date(2027,0,31)};
    Promise.resolve(mkEdit(RWDROP,v=>{ const L=Array.isArray(v)?v.slice():[]; L.push(d); return {v:L}; })).then(()=>{ rwdFeed(d); toast("發出去了，大家打開 App 就會領到"); render(); }); },{title:"發小卡單抽券",ok:"發"}); },true);

/* 手氣（12/17）：day＝今天的手氣 0.6～1.65 倍（每個帳號每天用帳號＋日期算，不存、不給看）；pity＝連續幾抽沒會動的卡，每抽 +8%，最多 2 倍，抽到就歸零 */
function rwLuck(){ const em=String(myEmail()||"").toLowerCase(), d=new Date(), day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`, u=(strHash("luck|"+em+"|"+day)%10000)/10000, dl=Math.exp((u-.5)*1);
  let miss=0; try{ const G=rwAll().filter(x=>x.type==="gacha"&&x.used&&x.got).sort((a,b)=>b.used-a.used); for(const x of G){ if(rwPcCat(x.got)==="mo") break; miss++; } }catch(e){}
  return {day:dl,pity:Math.min(2,1+miss*.08),u}; }
/* 抽之前的模糊暗示：大致準，但每天有一點機會講錯（所以猜不透） */
