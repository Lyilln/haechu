/* ===== 12/19 PHOTOCARD COLLECTION 卡包（RANDOM PACK） =====
   她：現實裡小卡是公司做好、發公告、在官方商店賣卡包，買了自己撕，裡面是什麼都不知道。
   ・每個月 1 號：那團的官方 SNS（＋公司帳號）12:00 發公告（公告圖照實體公司的 RANDOM TRADING CARD 公告做），20:00 在那團的 SHOP 開賣，月底停賣
   ・1 包 500 積分、隨機 3 張：這一期 COLLECTION ＋回歸中的 CHAPTER＋這一季的 SEASON（12/21 加）；每張一般 80%、SPECIAL 17%、HIDDEN 3%；同一包不重複
   ・單抽券活動（1/31）結束後才開始：Vol.3（2027 年 2 月號）是第一期；HUSSEY 帳號先看得到（預覽，買是真的買）
   ・撕卡包是 3D：鋁箔卡包，四個邊都能撕，卡自己拉出來、自己翻 */
const PK_P=500, PK_N=3, PK_V0=3;
/* 12/19 她：藝人忘了放或沒放 → 那團這一期放滿 3 張（有圖的）才發公告、開賣。
   第一次有人看到「滿 3 張」就記下那個時間（存在共用資料 daisuki_pk_rdy，只補不蓋）；公告＝那天 12:00（已經過 12:00 就隔天 12:00），但不會早於 1 號 12:00；開賣＝公告當天 20:00 */
const PK_MIN=3, PKR="daisuki_pk_rdy", PKR_ING={};
const pkNote0=v=>+new Date(2026,10+v,1,12);
function pkRdy(gid,v){ const k=gid+"_"+v, R=(S.get(PKR,{})||{})[k]; if(R) return R; if(v<PK_V0||v!==clVolNow()||PKR_ING[k]) return 0; if(new Set(pkPool(gid,v)).size<PK_MIN) return 0;
  PKR_ING[k]=1; const now=Date.now(); try{ mkEdit(PKR,o=>{ o={...(o||{})}; if(o[k]) return false; o[k]=now; return {v:o,out:1}; }); }catch(e){} return now; }
function pkNote(gid,v){ const r=pkRdy(gid,v); if(!r) return 0; const d=new Date(r), noon=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),12); return Math.max(pkNote0(v),r<=noon?noon:noon+864e5); }
const pkStart=(gid,v)=>{ const n=pkNote(gid,v); return n?n+8*36e5:0; };
function pkPool(gid,v){ const L=[]; try{ const n=v||clVolNow(), ca=clAlb(gid), it=ca&&ca.ex.find(e=>e.vol===n); if(it) it.pool.forEach(p=>{ if(pcImg(ca,p,"f")) L.push(`it|${ca.id}|${it.id}|${p.id}`); });
  const ha=n===clVolNow()&&chAlb(gid); if(ha) ha.ex.filter(e=>e.open).forEach(e=>e.pool.forEach(p=>{ if(pcImg(ha,p,"f")) L.push(`it|${ha.id}|${e.id}|${p.id}`); }));
  /* 12/21 她：SEASON（現在這一季的季節限定）也放進卡包 */
  if(n===clVolNow()){ const k=ssNow(), sa=k==="2026wi"?xmAlb(gid):ssAlb(gid), se=sa&&sa.ex.find(e=>k==="2026wi"||e.ss===k); if(se) se.pool.forEach(p=>{ if(pcImg(sa,p,"f")) L.push(`it|${sa.id}|${se.id}|${p.id}`); }); } }catch(e){} return L; }
/* 12/31 她同意：Vol.1、Vol.2 沒有卡包可以買 → 關掉時還沒有人抽到的 HIDDEN，在 Vol.3（2 月號，第一次開賣）的卡包返場一次；之後照舊，月底關就是關
   2/1 零點過後，第一支資料載好的手機對照抽卡紀錄（daisuki_rwpc_log）把名單定下來，存在共用的 daisuki_pk_back，只寫一次；不算進「放滿 3 張」 */
const PKB="daisuki_pk_back", PKB_V=3;
function pkBackSet(){ try{ const now=Date.now(); if(clVolNow()!==PKB_V||PKB_V_ING||S.get(PKB,null)||sbxOn()) return; if(HB_ON&&(!HB.pulled||HB.ver[RWLOG]==null||HB.ver[COLL]==null)) return; const G=S.get(RWLOG,[]); if(!Array.isArray(G)||!G.length) return; const got=new Set(G.filter(x=>x&&x.c).map(x=>x.c)), ids=[];
  Object.keys(S.get(COLL,{})||{}).forEach(gid=>clList(gid).forEach(x=>{ if(x&&x.rar==="hd"&&x.vol<PKB_V){ const c=`it|cl_${gid}|v${x.vol}|${x.id}`; if(!got.has(c)) ids.push(c); } }));
  PKB_V_ING=1; Promise.resolve(mkEdit(PKB,o=>o&&o.ids?false:{v:{ids,ts:now},out:1})).catch(()=>{ PKB_V_ING=0; }); }catch(e){} }
let PKB_V_ING=0; setInterval(pkBackSet,15e3); setTimeout(pkBackSet,6e3);
const pkBack=(gid,v)=>{ if((v||clVolNow())!==PKB_V) return []; const B=S.get(PKB,null); return ((B&&B.ids)||[]).filter(c=>{ if(!c.startsWith(`it|cl_${gid}|`)) return false; const o=parseIt(c); return !!(o&&pcImg(o.a,o.p,"f")); }); };
/* 這團現在有沒有在賣：{v,pre} */
function pkSale(gid){ const g=groupOf(gid); if(!g) return null; const v=clVolNow(), now=Date.now(); if(now>=clVolEnd(v)) return null;
  const st=v>=PK_V0?pkStart(gid,v):0, real=!!st&&now>=st; let pre=false; if(!real){ try{ pre=admSee(); }catch(e){} } if(!real&&!pre) return null; if(new Set(pkPool(gid)).size<PK_MIN) return null; return {v,pre:!real}; }   /* 12/21 卡池不到 3 款就鎖住（試拆也一樣），一包不會出現同款 */
const pkSer=c=>/^it\|(xm_|ss_)/.test(c||"")?"SEASON":/^it\|ch_/.test(c||"")?"CHAPTER":"COLLECTION";
const pkRar=c=>{ const o=parseIt(c); return o&&o.p.rar==="hd"?"hd":o&&o.p.rar==="sp"?"sp":"n"; };
function pkDraw(gid){ const P=[...new Set(pkPool(gid))], out=[]; if(P.length<PK_MIN) return out; const T={n:[],sp:[],hd:[]}; P.forEach(c=>T[pkRar(c)].push(c)); pkBack(gid).forEach(c=>{ if(!T.hd.includes(c)) T.hd.push(c); });
  for(let i=0;i<PK_N;i++){ const left=k=>T[k].filter(c=>!out.includes(c)), R=[["n",80],["sp",17],["hd",3]].filter(([k])=>left(k).length); if(!R.length) break;
    let q=Math.random()*R.reduce((a,b)=>a+b[1],0); for(const [k,w] of R){ if((q-=w)<0){ const L=left(k); out.push(L[Math.random()*L.length|0]); break; } } }
  return out; }
const PK_MON=["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
const pkYear=v=>new Date(2026,10+v,1).getFullYear();
const pkD=t=>{ const d=new Date(t); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; };
const pkCol=gid=>{ const g=groupOf(gid)||{}, C=GRADS[(g.g||0)%GRADS.length]||["#8b5cf6","#ec4899"]; return C; };

/* ---------- 卡包的樣子（2D：SHOP、公告圖） ---------- */
/* 1/1 再重做（她：示意圖好醜）：底圖是 3D 卡包真的拍下來的鋁箔（co/pk/foil.webp），上面染團色、印團名和大大的期數；3D 那包用同一個版面（pkFace）。不放藝人照片 */
const PK_ARC='"HcArchivo","Arial Black",sans-serif', PK_BOD='"HcBodoni","Didot","Bodoni 72",serif';
function pkFace(x,w,h,nm,v,C,mode){ const N=String(nm||"").toUpperCase(), cj=/[^\x20-\x7e]/.test(N), em=mode==="bump", ink=em?"#ececec":"#17131f"; x.save();
  if(!em){ const g=x.createLinearGradient(0,0,w,h); g.addColorStop(0,C[0]); g.addColorStop(.45,C[0]); g.addColorStop(1,C[1]); x.fillStyle=g; x.fillRect(0,0,w,h); }
  const fit=(t,f,wd,max,wt)=>{ x.font=`${wt} ${max}px ${f}`; const z=Math.min(max,max*wd/(x.measureText(t).width||1)); x.font=`${wt} ${z}px ${f}`; return z; };
  x.textBaseline="alphabetic"; x.textAlign="center"; x.fillStyle="#fff"; x.globalAlpha=em?.5:.36; { const f=fit(String(v),PK_BOD,w*.86,w*1.25,400); x.fillText(String(v),w/2,h*.615+f*.27); } x.globalAlpha=1;
  x.fillStyle=ink; { const f=fit(N,cj?`-apple-system,"PingFang TC","Apple SD Gothic Neo",${SANS}`:PK_ARC,w*.84,w*.3,cj?900:400); x.fillText(N,w/2,h*.2+f*.42); }
  if(!em){ x.font=`700 ${w*.043}px ${SANS}`; x.textAlign="left"; x.fillText("PHOTOCARD COLLECTION",w*.08,h*.9); x.textAlign="right"; x.fillText(`${PK_N} CARDS`,w*.92,h*.9); } x.restore(); }
const PKA={}, PKA_B="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; let PKA_F=null;
const pkFonts=()=>{ try{ return Promise.race([Promise.all(["HcArchivo","HcBodoni"].map(f=>document.fonts.load(`40px "${f}"`))),new Promise(r=>setTimeout(r,4000))]).catch(()=>{}); }catch(e){ return Promise.resolve(); } };
function pkArtGo(k,nm,v,C){ if(PKA[k]!=null) return; PKA[k]=""; PKA_F=PKA_F||new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>{ PKA_F=null; no(); }; i.src="co/pk/foil.webp"; });
  Promise.all([PKA_F,pkFonts()]).then(([im])=>{ const w=480, h=Math.round(w*im.naturalHeight/im.naturalWidth), mk=()=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return [c,c.getContext("2d")]; }, [c,x]=mk(), [t,q]=mk();
    x.drawImage(im,0,0,w,h); pkFace(q,w,h,nm,v,C); q.fillStyle="#c6c9d4"; q.fillRect(0,0,w,h*.057); q.fillRect(0,h*.943,w,h); x.globalCompositeOperation="multiply"; x.drawImage(t,0,0); x.globalCompositeOperation="overlay"; x.globalAlpha=.55; x.drawImage(im,0,0,w,h); x.globalAlpha=1; x.globalCompositeOperation="destination-in"; x.drawImage(im,0,0,w,h);
    c.toBlob(b=>{ if(!b){ delete PKA[k]; return; } PKA[k]=URL.createObjectURL(b); document.querySelectorAll("img[data-pka]").forEach(e=>{ if(e.dataset.pka===k) e.src=PKA[k]; }); }); }).catch(()=>{ delete PKA[k]; }); }
function pkPackArt(gid,v,sm){ const g=groupOf(gid)||{}, C=pkCol(gid), nm=String(g.name||""), k=[gid,v,nm,C[0]].join("|"); setTimeout(()=>pkArtGo(k,nm,v,C),0);
  return `<span class="pk-pack${sm?" sm":""}"><img data-pka="${esc(k)}" src="${PKA[k]||PKA_B}" alt=""></span>`; }
/* 公告圖：照實體公司 RANDOM TRADING CARD 公告的排法（商品名、預覽、開賣／價錢／內容一行一行、注意事項、公司名） */
function pkPoster(gid,v){ const g=groupOf(gid)||{}, co=coOfGid(gid), bk=pkBack(gid,v), P=[...pkPool(gid,v),...bk].map(c=>({c,r:pkRar(c)})), show=P.filter(x=>x.r!=="hd").slice(0,3), hd=P.some(x=>x.r==="hd"), n=P.length;
  const im=c=>{ const o=parseIt(c); return o?pcImg(o.a,o.p,"f"):""; };
  const cards=[...show.map(x=>`<i class="pkn-c"${im(x.c)?` style="background-image:url('${esc(im(x.c))}')"`:""}></i>`),...(hd||!show.length?[`<i class="pkn-c hd"><b>HIDDEN</b></i>`]:[])].slice(0,4);
  return `<div class="pkn" style="--p1:${pkCol(gid)[0]}"><div class="pkn-top"><span>NOTICE</span><span>${esc(coInfo(co).n||APP_NAME)}</span></div>
    <div class="pkn-h"><small>${esc(g.name||"")}</small><b>PHOTOCARD COLLECTION</b><em>Vol.${v}　${PK_MON[(new Date(2026,10+v,1)).getMonth()]} ${pkYear(v)}　RANDOM PACK</em></div>
    <div class="pkn-art">${pkPackArt(gid,v,1)}<span class="pkn-cs n${cards.length}">${cards.join("")}</span></div>
    <dl class="pkn-t"><div><dt>開賣</dt><dd>${pkStart(gid,v)?pkD(pkStart(gid,v))+" 20:00":"準備中"}</dd></div><div><dt>價錢</dt><dd>1 包 ${fmt(PK_P)} 積分</dd></div><div><dt>內容</dt><dd>1 包隨機 ${PK_N} 張${n?`（共 ${n} 款）`:""}</dd></div><div><dt>販售到</dt><dd>${pkD(clVolEnd(v)-1)}</dd></div></dl>
    <p class="pkn-f">＊隨機出貨，不能挑成員、款式　＊HIDDEN 卡面不公開　${bk.length?`＊Vol.1、Vol.2 還沒有人抽到的 HIDDEN 返場 ${bk.length} 款，只有這一期　`:""}＊在 ${esc(g.name||"")} 的 SHOP 購買</p></div>`; }

/* ---------- SHOP ---------- */
/* 1/2 她：藝人自己的頁面只放這位藝人的卡包，跟其他商品一樣大、排在商品後面 */
function pkCards(gid){ const s=pkSale(gid); if(!s||isSelfGid(gid)&&!s.pre) return ""; return `<div class="wsp-pc pk-pc"><button data-a="pkBuy" data-v="${gid}"><span class="wsp-th">${pkPackArt(gid,s.v,1)}</span><span class="wsp-nm">PHOTOCARD COLLECTION Vol.${s.v}</span><span class="wsp-pr">${s.pre?"<b>試拆</b>":`<b>${fmt(PK_P)}</b> 積分`}</span></button><button class="pk-nl" data-a="pkNote" data-v="${gid}">${s.pre?"預覽中・":`${clVolMonth(s.v)}/${new Date(clVolEnd(s.v)-1).getDate()} 停賣・`}看公告</button></div>`; }
function pkShopHtml(gids){ let G=[...(gids||[])]; try{ const me=selfGroup(); if(me&&admSee()&&!G.includes(me)) G.unshift(me); }catch(e){}   /* 12/19 她：預覽時先看自己的卡包 */
  const L=G.map(gid=>({gid,s:pkSale(gid)})).filter(x=>x.s&&(!isSelfGid(x.gid)||x.s.pre)); if(!L.length) return "";
  return `<section class="pk-shop"><h2>PHOTOCARD COLLECTION</h2>${L.map(({gid,s})=>{ const g=groupOf(gid);
    return `<div class="pk-it">${pkPackArt(gid,s.v,1)}<span class="pk-b"><b>${esc(g.name)}</b><small>PHOTOCARD COLLECTION Vol.${s.v}<br>隨機 ${PK_N} 張　${clVolMonth(s.v)}/${new Date(clVolEnd(s.v)-1).getDate()} 停賣${s.pre?"<br>預覽，只有管理員看得到":""}</small><button class="pk-by" data-a="pkBuy" data-v="${gid}">${s.pre?"試拆（不扣點）":`${fmt(PK_P)} 積分`}</button><button class="pk-nb" data-a="pkNote" data-v="${gid}">看公告</button></span></div>`; }).join("")}</section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="pkBuy"],[data-a="pkNote"],[data-a="pkSee"],[data-a="pkDone"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault(); const a=t.dataset.a;
  if(a==="pkNote"){ const gid=t.dataset.v, s=pkSale(gid); if(!s) return; const o=document.createElement("div"); o.className="pk-nv"; o.innerHTML=`<div class="pk-nvi"><button class="pk-nvx" data-x aria-label="關閉">${I.x||"×"}</button><div class="pk-nvp">${pkPoster(gid,s.v)}</div></div>`;
    /* 12/19 她：背景會被滑動、關閉鍵醜又看不到 → 開著時背景鎖住；右上角一顆白色圓形叉叉，點旁邊暗的地方也會關 */
    const html=document.documentElement, ov=html.style.overflow; html.style.overflow="hidden"; o.addEventListener("touchmove",ev=>{ if(ev.cancelable) ev.preventDefault(); },{passive:false});
    o.addEventListener("click",ev=>{ if(ev.target===o||ev.target.closest("[data-x]")||ev.target.classList.contains("pk-nvi")){ html.style.overflow=ov; o.classList.add("out"); setTimeout(()=>o.remove(),180); } }); document.body.appendChild(o); return; }
  if(a==="pkSee"){ const c=t.dataset.v, ids=serIds(c), P=new Set(PKO.prev[c]||[]), sid=ids.filter(x=>!P.has(x)).pop()||ids[ids.length-1]; if(sid) ui.cvSid=sid; openItemView(c); return; }
  if(a==="pkDone"){ pkClose(); return; }
  const gid=t.dataset.v, s=pkSale(gid); if(!s){ toast("這期卡包已經停賣了"); return; }
  if(s.pre){ const C=pkDraw(gid); if(!C.length){ toast("還沒有卡可以抽"); return; } pkOpen(gid,s.v,C,{},true); return; }   /* 12/21 修改清單：預覽改成真的「試拆」：不扣點、不入庫 */ if(isSelfGid(gid)&&!s.pre){ toast(selfBuyMsg()); return; } if(points()<PK_P){ toast("積分不夠"); return; }
  const g=groupOf(gid); ask(`用 ${fmt(PK_P)} 積分買 ${g.name} PHOTOCARD COLLECTION Vol.${s.v} 卡包？\n一包隨機 ${PK_N} 張，買了馬上拆。`,()=>{ if(points()<PK_P){ toast("積分不夠"); return; } const C=pkDraw(gid); if(!C.length){ toast("卡包賣完了"); return; }
    const prev={}; C.forEach(c=>prev[c]=serIds(c)); S.set(K.points,points()-PK_P); giveItem(C); try{ recordSale("pack",{gid,pts:PK_P,label:`${g.name} PHOTOCARD COLLECTION Vol.${s.v} 卡包`}); }catch(e){} try{ C.forEach(c=>rwPcLog(c,"卡包")); }catch(e){}
    pkOpen(gid,s.v,C,prev); },{title:"買卡包",ok:"買"}); },true);

/* ---------- 撕卡包（3D） ---------- */
const PKO={prev:{}};
/* 拆卡包時，手機最上面那條跟著變深色，不會一條白的 */
function pkBar(on){ try{ const m=document.querySelector('meta[name="theme-color"]'); document.documentElement.classList.toggle("pk-on",!!on); if(!m) return; if(on){ if(ui.pkTc==null) ui.pkTc=m.content; m.content="#131215"; } else if(ui.pkTc!=null){ m.content=ui.pkTc; ui.pkTc=null; } }catch(e){} }
function pkClose(){ pkBar(0); const o=document.getElementById("pkO"); if(o) o.remove(); try{ PKO.stop&&PKO.stop(); }catch(e){} PKO.stop=null; try{ const y=window.scrollY; render(); window.scrollTo(0,y); }catch(e){} }
function pkSum(gid,C){ const box=document.getElementById("pkO"); if(!box) return; const s=box.querySelector(".pk-sum"); if(!s) return;
  s.innerHTML=`<b>${PKO.trial?"試拆結果（不扣點、不會放進卡冊）":"這包抽到"}</b><div class="pk-sg">${C.map((c,i)=>{ const o=parseIt(c), r=pkRar(c), m=o&&MEMBERS[o.p.mid]; return `<button class="pk-sc" ${PKO.trial?"":`data-a="pkSee"`} data-v="${c}" style="--d:${i*.08}s">${itemFace(c)}<em class="r-${r}">${r==="hd"?"HIDDEN":r==="sp"?"SPECIAL":(o&&o.p.ty&&CL_TY[o.p.ty])||pkSer(c)}</em><small>${esc(m?m.name:"")}</small></button>`; }).join("")}</div><button class="pk-done" data-a="pkDone">${PKO.trial?"關閉":"收進卡冊"}</button>`;
  s.classList.add("on"); }
function pkOpen(gid,v,C,prev,trial){ PKO.prev=prev||{}; PKO.trial=!!trial; const old=document.getElementById("pkO"); if(old) old.remove();
  const o=document.createElement("div"); o.id="pkO"; o.className="pk-o"; o.style.setProperty("--p1",pkCol(gid)[0]); o.innerHTML=`<i class="pk-gl" aria-hidden="true"></i><canvas class="pk-cv"></canvas><button class="pk-x" data-a="pkDone" aria-label="關閉">${I.x||"×"}</button><p class="pk-hint">按住邊邊撕開，哪一邊都可以</p><div class="pk-lab"></div><div class="pk-sum"></div>`;
  document.body.appendChild(o); pkBar(1); o.addEventListener("touchmove",ev=>{ if(ev.cancelable) ev.preventDefault(); },{passive:false}); const hint=o.querySelector(".pk-hint");
  if(!(typeof C3!=="undefined"&&C3.gl())){ hint.textContent=""; pkSum(gid,C); return; }
  loadThree().then(T=>pkScene(T,o,gid,v,C)).catch(()=>{ hint.textContent=""; pkSum(gid,C); }); }

/* 撕的聲音：白噪音過帶通濾波，音量跟著手指速度 */
function pkAudio(){ try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; const ac=new A(), len=ac.sampleRate*2, b=ac.createBuffer(1,len,ac.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<len;i++){ d[i]=(Math.random()*2-1)*(Math.random()<.08?1:.35); }   /* 一粒一粒的雜訊，聽起來比較像紙／鋁箔 */
    const src=ac.createBufferSource(); src.buffer=b; src.loop=true; const bp=ac.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=2600; bp.Q.value=.7; const hp=ac.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=900; const g=ac.createGain(); g.gain.value=0;
    src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(ac.destination); src.start();
    return { ac, set(v){ try{ g.gain.setTargetAtTime(Math.min(.55,v),ac.currentTime,.02); bp.frequency.setTargetAtTime(1800+v*2600,ac.currentTime,.03); }catch(e){} },
      pop(){ try{ const t=ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.7,t); g.gain.exponentialRampToValueAtTime(.001,t+.35); }catch(e){} },
      tick(f=900,k=.25){ try{ const os=ac.createOscillator(), gg=ac.createGain(); os.frequency.value=f; os.type="triangle"; gg.gain.setValueAtTime(k,ac.currentTime); gg.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.25); os.connect(gg); gg.connect(ac.destination); os.start(); os.stop(ac.currentTime+.3); }catch(e){} },
      crk(v){ try{ const t=ac.currentTime, n=ac.createBufferSource(); n.buffer=b; const f=ac.createBiquadFilter(); f.type="highpass"; f.frequency.value=3200+Math.random()*2500; const gg=ac.createGain(); gg.gain.setValueAtTime(Math.min(.22,v),t); gg.gain.exponentialRampToValueAtTime(.001,t+.05+Math.random()*.06); n.connect(f); f.connect(gg); gg.connect(ac.destination); n.start(t,Math.random()*1.5,.12); }catch(e){} },   /* 12/21 包裝袋翻動時一下一下的沙沙聲 */
      stop(){ try{ src.stop(); ac.close(); }catch(e){} } }; }catch(e){ return null; } }

/* 1/1 重做（她：不要放藝人照片，要的是外包裝、手感、撕掉的動畫）
   ・哪一邊都能撕：在上半部橫著撕上緣、下半部橫著撕下緣、左右兩邊直著撕側邊，從手指開始的那一頭裂開
   ・撕下來的那條會跟著手指往外、往前捲；裂開的地方袋口會張開，看得到裡面銀色的鋁箔
   ・撕到一半放手會停在那裡，再撕就接著裂；撕開後自己把卡拉出來，翻面也是跟著手指轉 */
function pkScene(T,box,gid,v,C){ const cv=box.querySelector("canvas"), hint=box.querySelector(".pk-hint"), lab=box.querySelector(".pk-lab"), g=groupOf(gid)||{}, COL=pkCol(gid), NM=String(g.name||"");
  const R=X3.renderer(true); R.domElement.className="pk-cv"; cv.replaceWith(R.domElement); const el=R.domElement;
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(30,1,.1,200); scene.environment=X3.env(R);
  scene.add(new T.HemisphereLight(0xffffff,0x2a2632,.5)); const key=new T.DirectionalLight(0xffffff,.95); key.position.set(4,8,10); scene.add(key); const rim=new T.DirectionalLight(new T.Color(COL[1]),.7); rim.position.set(-8,-2,-6); scene.add(rim);
  const W=6.6, H=10.4, LX=2.84, LY=4.2;   /* 包裝寬高；LX、LY＝左右、上下會裂開的那條線（卡在這範圍裡面） */
  const seal=(x,w,y,h)=>{ const q=x.createLinearGradient(0,0,w,0); [[0,"#b3b7c1"],[.2,"#f3f4f7"],[.36,"#c3c7d0"],[.56,"#fff"],[.74,"#bfc3cd"],[1,"#e2e5ea"]].forEach(([a,c])=>q.addColorStop(a,c)); x.fillStyle=q; x.fillRect(0,y,w,h); };
  const ink="#17161c", drawF=(x,w,h)=>{ pkFace(x,w,h,NM,v,COL);
    x.save(); x.globalAlpha=.07; x.fillStyle="#fff"; x.font=`700 17px ${SANS}`; x.textAlign="left"; x.rotate(-.42); for(let y=-200;y<h+700;y+=46) for(let X=-900+(y/46%2)*70;X<w+200;X+=250) x.fillText(`${NM}  PHOTOCARD`,X,y); x.restore();   /* 防偽細字 */
    seal(x,w,0,92); seal(x,w,h-92,92); };
  const front=X3.ctex(1024,1614,drawF);
  const back=X3.ctex(1024,1614,(x,w,h)=>{ const q=x.createLinearGradient(0,0,w,h); q.addColorStop(0,"#d3d6dd"); q.addColorStop(.4,"#f3f4f6"); q.addColorStop(1,"#c9ccd5"); x.fillStyle=q; x.fillRect(0,0,w,h);
    C3.txt(x,`${NM} PHOTOCARD COLLECTION Vol.${v}`,w/2,h*.3,`700 40px ${SANS}`,ink,w*.85); C3.txt(x,`內含隨機小卡 ${PK_N} 張・隨機出貨，不能挑選`,w/2,h*.345,`500 32px ${SANS}`,"#44444e",w*.85); C3.txt(x,coInfo(coOfGid(gid)).n||APP_NAME,w/2,h*.64,`600 30px ${SANS}`,"#44444e",w*.8);
    x.fillStyle="#fff"; x.fillRect(w/2-200,h*.72,400,150); x.fillStyle="#111"; let bx=w/2-180; for(let i=0;i<46;i++){ const bw=2+((i*7919)%5); x.fillRect(bx,h*.72+18,bw,100); bx+=bw+3; if(bx>w/2+180) break; } C3.txt(x,`8 8${String(1000+gid.length*37).slice(0,4)} ${String(v).padStart(2,"0")}2027 1`,w/2,h*.72+136,`500 20px ${SANS}`,"#111",380);
    const fs=x.createLinearGradient(w/2-46,0,w/2+46,0); fs.addColorStop(0,"rgba(0,0,0,0)"); fs.addColorStop(.5,"rgba(60,60,80,.2)"); fs.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=fs; x.fillRect(w/2-46,0,92,h); seal(x,w,0,92); seal(x,w,h-92,92); });
  /* 凹凸：細皺褶、從四個角拉出來的摺痕、封口的直條、團名壓印 */
  const drawB=(x,w,h)=>{ x.fillStyle="#808080"; x.fillRect(0,0,w,h); const gy=()=>Math.random()<.5?255:0;
    for(let i=0;i<700;i++){ const X=Math.random()*w, Y=Math.random()*h, L=10+Math.random()*80, a=Math.random()*Math.PI, c=gy(); x.strokeStyle=`rgba(${c},${c},${c},.07)`; x.lineWidth=.6+Math.random()*2; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+Math.cos(a)*L,Y+Math.sin(a)*L); x.stroke(); }
    [[0,0],[w,0],[0,h],[w,h]].forEach(([cx,cy])=>{ for(let i=0;i<20;i++){ const a=Math.atan2(h/2-cy,w/2-cx)+(Math.random()-.5)*1.4, L=80+Math.random()*300, c=i%2?255:0; x.strokeStyle=`rgba(${c},${c},${c},.16)`; x.lineWidth=1.5+Math.random()*4; x.beginPath(); x.moveTo(cx+Math.cos(a)*30,cy+Math.sin(a)*80); x.quadraticCurveTo(cx+Math.cos(a+.2)*L*.5,cy+Math.sin(a+.2)*L*.6,cx+Math.cos(a)*L,cy+Math.sin(a)*L*1.3); x.stroke(); } });
    x.globalAlpha=1; pkFace(x,w,h,NM,v,COL,"bump"); for(const y of [0,h-92]){ x.fillStyle="#808080"; x.fillRect(0,y,w,92); for(let i=0;i<w;i+=16){ x.fillStyle=i/16%2?"#e4e4e4":"#2c2c2c"; x.fillRect(i,y,8,92); } } }, bump=X3.ctex(1024,1614,drawB);
  bump.encoding=T.LinearEncoding;
  try{ pkFonts().then(()=>{ if(!alive) return; const c=front.image; drawF(c.getContext("2d"),c.width,c.height); front.needsUpdate=true; const b=bump.image; drawB(b.getContext("2d"),b.width,b.height); bump.needsUpdate=true; }).catch(()=>{}); }catch(e){}
  const holo={value:0};
  const mat=(t,side)=>{ const m=new T.MeshStandardMaterial({map:t,side,metalness:.5,roughness:.24,bumpMap:bump,bumpScale:.06,envMapIntensity:.95});
    m.onBeforeCompile=sh=>{ sh.uniforms.uHolo=holo; sh.fragmentShader="uniform float uHolo;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      { vec3 vd=normalize(vViewPosition); float fr=pow(1.0-abs(dot(normal,vd)),1.2); float ph=fr*2.6+uHolo+dot(normal.xy,vec2(1.9,1.3));
        #ifdef USE_MAP
        ph+=vUv.x*1.1+vUv.y*.8; float band=.5+.5*sin((vUv.x*1.4+vUv.y)*9.0+uHolo*5.0);
        #else
        float band=.5;
        #endif
        vec3 rb=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+ph)); diffuseColor.rgb*=mix(vec3(1.),rb*1.25+.25,.2+.12*band); totalEmissiveRadiance+=rb*(.02+.2*fr); }`); };
    return m; };
  const inner=side=>new T.MeshStandardMaterial({color:0xc9ccd4,metalness:.75,roughness:.36,side,envMapIntensity:.9});
  const mF=mat(front,T.FrontSide), mB=mat(back,T.BackSide), iF=inner(T.BackSide), iB=inner(T.FrontSide);
  /* 枕頭形：每個點的厚度只看它在整包的位置，所以裂開前後形狀接得上 */
  const zAt=(X,Y,sgn)=>{ const u=Math.min(1,Math.max(0,(X+W/2)/W)), cr=.58, sealed=Math.abs(Y)>H/2-cr; if(sealed) return sgn*(.02+.018*Math.abs(Math.sin(X*31))); const ex=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.5), ey=Math.min(1,(H/2-cr-Math.abs(Y))/1.5);
    let z=.6*ex*Math.pow(ey,.75)*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(Y+H/2-cr)/(H-2*cr))))),.3)+.02*Math.sin(X*6+Y*2.6)*ex+.02; if(sgn<0&&Math.abs(X)<.28) z+=.07*(1-Math.abs(X)/.28); return z*sgn; };
  const jag=s=>.045*Math.sin(s*33)+.035*Math.sin(s*14.3+1)+.025*Math.sin(s*71+2);
  /* 一片：在 (s 沿著裂線, d 往外) 座標裡切格子。e＝哪一邊（null＝整包還沒裂） */
  const E={top:{o:[0,1],L:W,ln:LY,far:H/2},bottom:{o:[0,-1],L:W,ln:LY,far:H/2},right:{o:[1,0],L:H,ln:LX,far:W/2},left:{o:[-1,0],L:H,ln:LX,far:W/2}};
  const patch=(e,part,sgn)=>{ const K=e?E[e]:E.top, vert=!!(e&&K.o[0]), ns=e?(vert?120:96):64, nd=!e?84:part==="strip"?5:(vert?48:72), d0=part==="strip"?K.ln:-K.far, d1=!e?K.far:part==="strip"?K.far:K.ln, G=new T.PlaneGeometry(1,1,ns,nd), P=G.attributes.position, U=G.attributes.uv, Q=[]; let k=0; const flip=e&&(K.o[0]>0||K.o[1]<0);
    for(let j=0;j<=nd;j++) for(let i=0;i<=ns;i++,k++){ const s0=(i/ns-.5)*K.L, dd=d1-(d1-d0)*j/nd, line=e&&((part==="strip"&&j===nd)||(part==="body"&&j===0)), d=line?dd+jag(s0):dd; let X=vert?K.o[0]*d:s0, Y=vert?s0:(e?K.o[1]*d:d);
      if(Math.abs(Math.abs(Y)-H/2)<1e-3) Y=Math.sign(Y)*(H/2-.1*Math.abs((((X+W/2)/.24)%1)*2-1)); const z=zAt(X,Y,sgn); P.setXYZ(k,X,Y,z); U.setXY(k,sgn>0?(X+W/2)/W:1-(X+W/2)/W,(Y+H/2)/H); Q.push([s0,d,z]); }
    if(flip){ const I=G.index; for(let i=0;i<I.count;i+=3){ const a=I.getX(i); I.setX(i,I.getX(i+1)); I.setX(i+1,a); } } G.computeVertexNormals(); G.boundingSphere=new T.Sphere(new T.Vector3(),40); return {G,Q,K,vert,sgn,ns,nd}; };
  const film=(p)=>{ const gr=new T.Group(); gr.add(new T.Mesh(p.G,p.sgn>0?mF:mB),new T.Mesh(p.G,p.sgn>0?iF:iB)); return gr; };
  const pack=new T.Group(); scene.add(pack); let whole=[patch(null,"body",1),patch(null,"body",-1)], wg=new T.Group(); whole.forEach(p=>wg.add(film(p))); pack.add(wg);
  let ed=null, dir=1, body=[], strip=[], sg=null, bg=null;
  const split=(e)=>{ ed=e; pack.remove(wg); body=[patch(e,"body",1),patch(e,"body",-1)]; strip=[patch(e,"strip",1),patch(e,"strip",-1)]; bg=new T.Group(); sg=new T.Group(); body.forEach(p=>bg.add(film(p))); strip.forEach(p=>sg.add(film(p))); pack.add(bg,sg); };
  /* 變形：f＝裂到哪裡（0～L），lift＝手指把那條往外拉多少，gape＝袋口張多開 */
  const bend=(f,lift,gape)=>{ const L=E[ed].L, fr=-L/2+f, th=(.35+1.35*Math.min(1,f/2.6))*(1+lift*.35), a=2.1, go=.5+lift*.25, gz=.82;
    strip.forEach(p=>{ const P=p.G.attributes.position; p.Q.forEach(([s,d,z],i)=>{ const q=s*dir, t=Math.max(0,fr-q), b=Math.min(t,a), ph=th*b/a, Ic=t?a/th*Math.sin(ph)+Math.max(0,t-a)*Math.cos(th):0, Is=t?a/th*(1-Math.cos(ph))+Math.max(0,t-a)*Math.sin(th):0, dl=d-p.K.ln, ps=ph*.75, sN=(t?fr-Ic:q)*dir, dN=p.K.ln+dl*Math.cos(ps*.6)+Is*go, zN=z+dl*Math.sin(ps*.6)+Is*gz; if(p.vert) P.setXYZ(i,p.K.o[0]*dN,sN,zN); else P.setXYZ(i,sN,p.K.o[1]*dN,zN); }); P.needsUpdate=true; p.G.computeVertexNormals(); });
    body.forEach(p=>{ const P=p.G.attributes.position; p.Q.forEach(([s,d,z],i)=>{ const w0=p.K.ln-d; if(w0>3.2) return; const q=s*dir, op=Math.max(0,Math.min(1,(fr-q)/1.7)), w=1-w0/3.2, ends=Math.pow(Math.max(0,1-Math.pow(Math.abs(s)/(p.K.L/2),4)),.6), k=op*w*w*(3-2*w)*ends; P.setZ(i,z+p.sgn*k*(.24+gape*.55)); }); P.needsUpdate=true; p.G.computeVertexNormals(); }); };
  /* 下面的影子 */
  const shT=X3.ctex(256,256,(x,w,h)=>{ const r=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); r.addColorStop(0,"rgba(0,0,0,.6)"); r.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=r; x.fillRect(0,0,w,h); });
  const shadow=new T.Mesh(new T.PlaneGeometry(W*1.35,2),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false})); shadow.rotation.x=-Math.PI/2.4; shadow.position.set(0,-H/2-1.2,-1); scene.add(shadow);
  let gyro=null; const onOri=e=>{ if(e.gamma==null) return; gyro={x:Math.max(-.45,Math.min(.45,e.gamma/60)),y:Math.max(-.3,Math.min(.3,((e.beta||45)-45)/90))}; };
  const askGyro=()=>{ try{ if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission){ if(!PKO.gyroAsked){ PKO.gyroAsked=1; DeviceOrientationEvent.requestPermission().then(r=>{ if(r==="granted") addEventListener("deviceorientation",onOri); }).catch(()=>{}); } } else addEventListener("deviceorientation",onOri); }catch(e){} };
  askGyro();
  /* 小卡 */
  const CW=5.5*.98, CH=8.5*.98, shp=C3.shape(CW,CH,.32), sgeo=()=>{ const G=new T.ShapeGeometry(shp,8), P=G.attributes.position, UV=G.attributes.uv; for(let i=0;i<P.count;i++) UV.setXY(i,(P.getX(i)+CW/2)/CW,(P.getY(i)+CH/2)/CH); return G; };
  const eg=new T.ExtrudeGeometry(shp,{depth:.034,bevelEnabled:false,curveSegments:8}); eg.center(); const edge=new T.Mesh(eg,new T.MeshStandardMaterial({color:0xf1eee8,roughness:.6,envMapIntensity:.3})), glT=X3.glowTex();
  const cards=C.map((c,i)=>{ const o=parseIt(c), gr=new T.Group(), r=pkRar(c); const fm=new T.MeshStandardMaterial({color:0x222222,roughness:r==="n"?.42:.25,metalness:r==="n"?0:.2,envMapIntensity:r==="n"?.28:.55}), bm=new T.MeshStandardMaterial({color:0x333333,roughness:.5,envMapIntensity:.25});
    const f=new T.Mesh(sgeo(),fm); f.position.z=-.02; f.rotation.y=Math.PI; const b=new T.Mesh(sgeo(),bm); b.position.z=.02; gr.add(edge.clone(),f,b);
    const fb=(x,w,h)=>C3.grad(x,w,h,COL[0],COL[1]);
    C3.pic(o?pcImg(o.a,o.p,"f"):"",640,990,fb).then(t=>{ fm.map=t; fm.color.set(0xffffff); fm.needsUpdate=true; });
    const bu=o?(pcImg(o.a,o.p,"b")||PCI[`ib|${o.a.id}|${o.it.id}`]):""; C3.pic(bu,640,990,(x,w,h)=>{ fb(x,w,h); C3.txt(x,NM.toUpperCase(),w/2,h/2,`800 70px ${SANS}`,"rgba(255,255,255,.9)",w*.8); C3.txt(x,"PHOTOCARD",w/2,h/2+70,`500 30px ${SERIF}`,"rgba(255,255,255,.7)",w*.8); }).then(t=>{ bm.map=t; bm.color.set(0xffffff); bm.needsUpdate=true; });
    gr.position.set((i-1)*.04,0,.05-i*.05); gr.rotation.z=(i-1)*.008; pack.add(gr); return {g:gr,c,r,ph:"in",vel:new T.Vector3(),av:new T.Vector3(),a:0,va:0,to:0}; });
  const glE=box.querySelector(".pk-gl"); let glO=0, glL=0, glR="";
  const spark=[], sMat=new T.SpriteMaterial({map:glT,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  const burst=(pos,col,n)=>{ for(let i=0;i<n;i++){ const s=new T.Sprite(sMat.clone()); s.material.color=new T.Color(col); const k=.2+Math.random()*.5; s.scale.set(k,k,k); s.position.copy(pos); const a=Math.random()*Math.PI*2, sp=4+Math.random()*9; scene.add(s); spark.push({s,v:new T.Vector3(Math.cos(a)*sp,Math.sin(a)*sp+3,(Math.random()-.5)*6),life:1}); } };
  /* 撕開時掉下來的鋁箔碎屑 */
  const bitG=new T.PlaneGeometry(.09,.06), bitM=new T.MeshStandardMaterial({color:0xe6e8ee,metalness:.8,roughness:.25,side:T.DoubleSide}), bits=[];
  const chip=p=>{ if(bits.length>40) return; const m=new T.Mesh(bitG,bitM); m.position.copy(p); m.scale.setScalar(.6+Math.random()); scene.add(m); bits.push({m,v:new T.Vector3((Math.random()-.5)*4,1+Math.random()*3,2+Math.random()*2),r:new T.Vector3(Math.random()*12,Math.random()*12,Math.random()*12)}); };
  const fit=()=>{ const w=box.clientWidth, h=box.clientHeight; R.setSize(w,h,false); el.style.width=w+"px"; el.style.height=h+"px"; cam.aspect=w/h; const need=Math.max(H*1.5,W*1.55/cam.aspect); cam.position.set(0,0,need/2/Math.tan(cam.fov*Math.PI/360)); cam.updateProjectionMatrix(); };
  fit(); window.addEventListener("resize",fit);
  const au=pkAudio(), ppu=()=>box.clientHeight/(2*cam.position.z*Math.tan(cam.fov*Math.PI/360));
  let st="tear", f=0, fT=0, lift=0, liftT=0, gape=0, pull=0, pullT=0, pv=0, drag=null, idx=0, alive=true, raf=0, last=performance.now(), t0=last, sPh=null, packFall=null, tick=0, dirty=false, lastRot=0, autoT=0;
  const tl={x:0,y:0,z:0,vx:0,vy:0,vz:0,tx:0,ty:0,tz:0}, OUT=()=>new T.Vector3(ed?E[ed].o[0]:0,ed?E[ed].o[1]:1,0);
  const say=(t)=>{ hint.textContent=t; hint.style.opacity=t?1:0; };
  const down=e=>{ if(drag) return; askGyro(); try{ au&&au.ac.resume(); }catch(er){} const r=el.getBoundingClientRect(), zm=r.width/box.clientWidth||1, u=1/ppu()/zm; drag={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:performance.now(),mv:0,u,wx:(e.clientX-r.left-r.width/2)*u,wy:-(e.clientY-r.top-r.height/2)*u,vx:0,vy:0,a0:0}; const k=cards[idx]; if(k&&st==="flip") drag.a0=k.a; };
  const move=e=>{ if(!drag||e.pointerId!==drag.id) return; const now=performance.now(), dx=(e.clientX-drag.lx)*drag.u, dy=-(e.clientY-drag.ly)*drag.u, dt=Math.max(1,now-drag.t)/1000, X=(e.clientX-drag.x)*drag.u, Y=-(e.clientY-drag.y)*drag.u; drag.mv+=Math.abs(e.clientX-drag.lx)+Math.abs(e.clientY-drag.ly); drag.vx=drag.vx*.6+dx/dt*.4; drag.vy=drag.vy*.6+dy/dt*.4;
    if(st==="tear"){ if(!ed&&Math.hypot(X,Y)>.42){ const hz=Math.abs(X)>=Math.abs(Y), en=hz?(drag.wy>=0?"top":"bottom"):(drag.wx>=0?"right":"left"); split(en); dir=(hz?X:Y)>0?1:-1; au&&au.tick(210,.3); try{ hap(14); }catch(er){} say(""); }
      if(ed){ const o=E[ed].o, vert=!!o[0], al=(vert?dy:dx)*dir, ou=(vert?X*o[0]:Y*o[1]); liftT=Math.max(-.2,Math.min(1,ou/2.4)); if(al>0) fT=Math.min(E[ed].L,fT+al*1.3); tl.tz=-(vert?-X*.02:(ed==="top"?1:-1)*X*.012); tl.tx=Math.max(-.32,Math.min(.32,X*.045)); tl.ty=Math.max(-.22,Math.min(.22,-Y*.035)); } }
    else if(st==="pull"){ const o=E[ed].o, al=dx*o[0]+dy*o[1]; pullT=Math.max(0,Math.min(1.15,pullT+al/(o[0]?5.6:8.2))); if(o[0]?0:1) tl.tx=Math.max(-.2,Math.min(.2,X*.03)); au&&au.set(Math.min(.22,Math.abs(al)/dt*.012)); }
    else if(st==="flip"){ const k=cards[idx]; if(k){ if(k.ph==="stack"){ k.hold=1; k.to=Math.max(-Math.PI,Math.min(Math.PI,X/CW*2.2)); } else if(k.ph==="shown"){ k.hold=1; k.ox=X; k.oy=Y; } } }
    drag.lx=e.clientX; drag.ly=e.clientY; drag.t=now; if(e.cancelable) e.preventDefault(); };
  const up=e=>{ if(!drag||e&&e.pointerId!=null&&e.pointerId!==drag.id) return; const d=drag, tap=d.mv<10; drag=null; au&&au.set(0); tl.tz=0; tl.ty=0;
    if(st==="tear"){ liftT*=.4; if(ed&&fT/E[ed].L>.74) fT=E[ed].L; else if(tap&&!ed) say("按住包裝，往旁邊撕"); else if(ed) say("繼續撕"); }
    else if(st==="pull"){ const o=E[ed].o, sp=d.vx*o[0]+d.vy*o[1]; if(tap||pullT>.2||sp>6) autoT=1; else pullT=0; }
    else if(st==="flip"){ const k=cards[idx]; if(!k) return; if(k.ph==="stack"){ const go=tap||Math.abs(k.a)>.95||Math.abs(d.vx)>13; const sg0=tap?1:Math.sign(k.a||d.vx||1); k.hold=0; if(go){ k.ph="flip"; k.to=Math.PI*sg0; au&&au.tick(k.r==="hd"?1320:k.r==="sp"?1100:760,.16); } else k.to=0; }
      else if(k.ph==="shown"){ k.hold=0; if(tap||Math.hypot(d.vx,d.vy)>9||Math.hypot(k.ox||0,k.oy||0)>2.2) fly(k,tap?13:d.vx,tap?6:d.vy); else { k.ox=k.oy=0; } } } };
  const fly=(k,vx,vy)=>{ const m=Math.max(11,Math.hypot(vx,vy)), n=Math.hypot(vx,vy)||1; k.ph="fly"; k.vel.set(vx/n*Math.min(30,m),vy/n*Math.min(30,m),3); k.av.set(-vy*.06,1.2*Math.sign(vx||1),-vx*.16); lab.classList.remove("on"); au&&au.crk&&au.crk(.16); idx++; if(idx>=cards.length){ st="end"; say(""); setTimeout(()=>{ if(alive) pkSum(gid,C); },480); } else say("翻開下一張"); };
  const done=()=>{ st="pull"; t0=performance.now(); au&&au.pop(); try{ hap(24); }catch(e){} const o=OUT(), al=ed==="top"||ed==="bottom"?new T.Vector3(dir,0,0):new T.Vector3(0,dir,0); strip.forEach(p=>p.G.computeVertexNormals()); pack.updateMatrixWorld(true); scene.attach(sg); sPh={v:al.multiplyScalar(7).addScaledVector(o,6).add(new T.Vector3(0,2,10)),av:new T.Vector3(.4,0,-dir*3.4)}; say(ed==="top"?"往上拉，把卡抽出來":ed==="bottom"?"往下拉，把卡抽出來":"往旁邊拉，把卡抽出來"); };
  el.addEventListener("pointerdown",down); window.addEventListener("pointermove",move,{passive:false}); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up); el.style.touchAction="none";
  /* 1/1 她：下一張會從這張中間插出來 → 轉多少就往前讓多少，最後面那個邊角也不會碰到下一張 */
  const clr=g=>{ const r=g.rotation, sx=Math.sin(r.x), cx=Math.cos(r.x), sy=Math.sin(r.y), sz=Math.sin(r.z), cz=Math.cos(r.z); return CW/2*Math.abs(sx*sz-cx*cz*sy)+CH/2*Math.abs(sx*cz+cx*sy*sz); };
  const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3), tmp=new T.Vector3();
  const loop=now=>{ if(!alive) return; raf=requestAnimationFrame(loop); const dt=Math.min(.033,(now-last)/1000); last=now;
    if(!drag&&st!=="end"){ tl.tx=gyro?gyro.x*.8:Math.sin(now/1700)*(ed?.05:.16); tl.ty=gyro?gyro.y*.8:Math.sin(now/1300)*(ed?.04:.09); }
    for(const a of ["x","y","z"]){ tl["v"+a]+=((tl["t"+a]-tl[a])*70-tl["v"+a]*11)*dt; tl[a]+=tl["v"+a]*dt; }
    holo.value=tl.x*1.6+tl.y*1.1+now/10000; key.position.x=4+tl.x*16; key.position.y=8-tl.y*12;
    /* 裂縫追著手指走，慢一點點，像鋁箔有阻力 */
    if(st==="tear"&&ed){ const f0=f; f+=(fT-f)*Math.min(1,dt*16); lift+=(liftT-lift)*Math.min(1,dt*12); const df=f-f0; if(Math.abs(df)>.0008||Math.abs(liftT-lift)>.004||dirty){ bend(f,lift,0); dirty=Math.abs(df)>.0008; } au&&au.set(Math.min(.5,df/dt*.045)); tick+=df; if(tick>.34){ tick=0; try{ hap(5); }catch(e){} au&&au.crk&&au.crk(.12+Math.random()*.1); const L=E[ed].L, q=(-L/2+f)*dir, o=E[ed].o; tmp.set(o[0]?o[0]*LX:q,o[0]?q:o[1]*LY,.3); chip(pack.localToWorld(tmp)); }
      tl.vz+=(Math.random()-.5)*df*9; if(f>E[ed].L-.06){ f=E[ed].L; bend(f,lift,0); au&&au.set(0); done(); } }
    if(st==="tear"){ const rv=Math.abs(tl.vx)+Math.abs(tl.vy); if(rv>.35&&now-lastRot>45+Math.random()*60){ lastRot=now; au&&au.crk&&au.crk(Math.min(.2,rv*.12)); } }
    if(st==="pull"){ if(autoT) pullT=1.15; const p0=pull; pull+=(Math.min(1.12,pullT)-pull)*Math.min(1,dt*(autoT?7:18)); const g1=Math.min(1,(now-t0)/420+pull*.4); if(Math.abs(g1-gape)>.004){ gape=g1; bend(E[ed].L,lift,gape*(1-.35*Math.min(1,pull))); } const o=OUT(), D=ed==="top"||ed==="bottom"?9:6.1; cards.forEach((k,i)=>{ const s=Math.max(0,Math.min(1,pull*1.08-i*.03)); k.g.position.set((i-1)*.04+o.x*s*D,o.y*s*D,.05-i*.05+s*.12); k.g.rotation.z=(i-1)*.008+(i-1)*-.02*s; }); if(Math.floor(pull*7)>Math.floor(p0*7)) try{ hap(4); }catch(e){}
      if(pull>1&&(autoT||!drag)||pull>1.1){ st="drop"; t0=now; drag=null; au&&au.set(0); say(""); packFall={d:o.clone().multiplyScalar(-1),v:14,t:0}; pack.updateMatrixWorld(true); cards.forEach(k=>{ scene.attach(k.g); k.from=k.g.position.clone(); k.fq=k.g.quaternion.clone(); }); } }
    if(!packFall){ const o=OUT(), s=st==="pull"?pull:0; tmp.set(-o.x*s*2.4,-o.y*s*3.6,0); pack.position.lerp(tmp,Math.min(1,dt*9)); if(st==="tear"&&!ed) pack.position.y+=Math.sin(now/900)*.012; pack.rotation.set(tl.y,tl.x,tl.z); }
    /* 1/1 她：從下面拆，空袋子往上丟又掉回來，穿過小卡 → 空袋子一律往「卡出來的反方向」一路飛出畫面，同時往後退，不會再回頭 */
    else if(pack.parent){ packFall.v+=60*dt; pack.position.addScaledVector(packFall.d,packFall.v*dt); pack.position.z-=14*dt; pack.rotation.x+=.35*dt; pack.rotation.z+=.55*dt*dir; if(pack.position.length()>34) scene.remove(pack); }
    if(shadow.parent){ shadow.position.x=pack.position.x; shadow.material.opacity=packFall?Math.max(0,shadow.material.opacity-dt*3):.9; if(packFall&&shadow.material.opacity<=0) scene.remove(shadow); }
    if(sPh){ sPh.v.y-=20*dt; sPh.v.multiplyScalar(1-dt*1.1); sPh.v.x+=Math.sin(now/90)*6*dt; sg.position.addScaledVector(sPh.v,dt); sg.rotation.x+=sPh.av.x*dt; sg.rotation.y+=sPh.av.y*dt; sg.rotation.z+=sPh.av.z*dt; if(sg.position.y<-30){ scene.remove(sg); sPh=null; } }
    if(st==="drop"){ packFall.t+=dt*1000; const t=ease(packFall.t/760); cards.forEach((k,i)=>{ tmp.set(i*.06,-i*.06+.25,-i*.12); k.g.position.lerpVectors(k.from,tmp,t); k.g.quaternion.slerpQuaternions(k.fq,new T.Quaternion(),t); }); if(packFall.t>800){ st="flip"; cards.forEach(k=>{ k.ph="stack"; k.home=k.g.position.clone(); k.g.rotation.set(0,0,0); }); say("往旁邊翻開"); } }
    /* 1/2 她：特別卡後面的光會跟著小卡跑、還有髒髒的黑點（一張 64px 的小圖放大貼在卡片後面）→ 光改成固定在畫面後面的一層，卡片怎麼動它都不動 */
    { const k=cards[idx], w=!k||k.r==="n"||st!=="flip"?0:k.ph==="stack"?Math.min(1,Math.abs(k.a)/1.4)*.6:k.ph==="flip"?1:k.ph==="shown"?.62:0; glO+=(w-glO)*Math.min(1,dt*5); if(k&&w&&glR!==k.r){ glR=k.r; glE.className="pk-gl "+k.r; } if(Math.abs(glO-glL)>.004){ glL=glO; glE.style.opacity=glO.toFixed(3); } }
    cards.forEach((k,i)=>{ if(k.ph==="stack"||k.ph==="flip"||k.ph==="shown"){ const cur=i===idx, sl=k.ph==="flip"&&k.r!=="n"?(k.r==="hd"?16:26):90; const A=((k.to||0)-k.a)*(k.hold?320:sl)-k.va*(k.hold?30:k.ph==="flip"&&k.r!=="n"?7:15); k.va+=A*dt; k.a+=k.va*dt; if(k.ph==="shown") k.to=Math.PI*Math.sign(k.a);
        const op=Math.sin(Math.min(Math.PI,Math.abs(k.a))); k.px=(k.px||0)+(((k.ox||0)-(k.px||0))*Math.min(1,dt*(k.hold?30:10))); k.py=(k.py||0)+(((k.oy||0)-(k.py||0))*Math.min(1,dt*(k.hold?30:10)));
        k.g.rotation.y=k.a+(k.ph==="shown"&&!k.hold?Math.sin(now/1100)*.08+tl.x*.5:0); k.g.rotation.x=k.ph==="shown"?Math.sin(now/1500)*.05+tl.y*.4:0; k.g.rotation.z=-(k.px||0)*.035; if(k.home) k.g.position.set(k.home.x*(cur?0:1)+(k.px||0),k.home.y+op*.35+(k.py||0),k.home.z+(cur?clr(k.g)+(k.ph==="stack"?0:.25):0));
        if(k.ph==="flip"&&Math.abs(k.a)>1.72&&!k.fx){ k.fx=1; try{ hap(k.r==="n"?8:22); }catch(e){} if(k.r!=="n"){ burst(k.g.position.clone().add(new T.Vector3(0,0,1)),k.r==="hd"?"#ffd27a":"#c9a7ff",k.r==="hd"?80:42); au&&au.tick(k.r==="hd"?1760:1480,.12); } const o=parseIt(k.c), m=o&&MEMBERS[o.p.mid]; lab.innerHTML=`<em class="r-${k.r}">${k.r==="hd"?"HIDDEN CARD":k.r==="sp"?"SPECIAL EDITION":(o&&o.p.ty&&CL_TY[o.p.ty])||pkSer(k.c)}</em><b>${esc(m?m.name:"")}</b>`; lab.classList.add("on"); }
        if(k.ph==="flip"&&Math.abs(Math.abs(k.a)-Math.PI)<.06&&Math.abs(k.va)<.8){ k.ph="shown"; say(idx<cards.length-1?"滑開，看下一張":"滑開，看全部"); } }
      if(k.ph==="fly"){ k.vel.y-=22*dt; k.g.position.addScaledVector(k.vel,dt); k.g.rotation.x+=k.av.x*dt; k.g.rotation.y+=k.av.y*dt; k.g.rotation.z+=k.av.z*dt; k.g.position.z=Math.max(k.g.position.z,clr(k.g)+.3); if(k.g.position.y<-40){ scene.remove(k.g); k.ph="gone"; } } });
    for(let i=bits.length-1;i>=0;i--){ const b=bits[i]; b.v.y-=18*dt; b.v.multiplyScalar(1-dt*1.4); b.m.position.addScaledVector(b.v,dt); b.m.rotation.x+=b.r.x*dt; b.m.rotation.y+=b.r.y*dt; if(b.m.position.y<-14){ scene.remove(b.m); bits.splice(i,1); } }
    for(let i=spark.length-1;i>=0;i--){ const q=spark[i]; q.v.y-=9*dt; q.v.multiplyScalar(.985); q.s.position.addScaledVector(q.v,dt); q.life-=dt*.9; q.s.material.opacity=Math.max(0,q.life); if(q.life<=0){ scene.remove(q.s); spark.splice(i,1); } }
    R.render(scene,cam); };
  raf=requestAnimationFrame(loop);
  PKO.stop=()=>{ try{ removeEventListener("deviceorientation",onOri); }catch(e){} alive=false; cancelAnimationFrame(raf); window.removeEventListener("resize",fit); window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",up); au&&au.stop(); try{ R.dispose(); R.forceContextLoss&&R.forceContextLoss(); }catch(e){} };
  PKO.dbg={get st(){ return st+"/"+(ed||"")+"/"+f.toFixed(1)+"/"+pull.toFixed(2)+"/"+idx+(cards[idx]?cards[idx].ph:""); }};
}

/* ---------- 官方公告（官方 SNS） ---------- */
function pkNotes(){ const now=Date.now(), L=[], v1=clVolNow(); for(let v=PK_V0;v<=v1;v++){ if(now<pkNote0(v)) continue; GROUPS.forEach(g=>{ if(!g||g.npc) return; const ts=pkNote(g.id,v); if(ts&&ts<=now) L.push({gid:g.id,v,ts}); }); } return L; }
/* 新聞：公告那天，跟官方 SNS 同一時間（新聞會再晚 10 分鐘） */
function pkNews(){ const L=[]; try{ pkNotes().forEach(({gid,v,ts})=>{ const g=groupOf(gid); if(!g) return; const id=`au_pk_${gid}_${v}`, co=coInfo(coOfGid(gid)).n||"", bk=pkBack(gid,v), P=[...pkPool(gid,v),...bk], sp=P.filter(c=>pkRar(c)==="sp").length, hd=P.some(c=>pkRar(c)==="hd"), M=PK_MON[new Date(2026,10+v,1).getMonth()], mo=clVolMonth(v);
    const first=P.find(c=>pkRar(c)!=="hd"), o=first&&parseIt(first), img=o?pcImg(o.a,o.p,"f"):"", st=pkStart(gid,v);
    const title=nwV("pk",{t:ts,g:g.name,mo,v,P:P.length},id,"t",[`${g.name}，${mo} 月號 PHOTOCARD COLLECTION 卡包今晚開賣…隨機 ${PK_N} 張`,`【周邊】${g.name} PHOTOCARD COLLECTION Vol.${v} 公開…${hd?"這期也有 HIDDEN 卡":"一包隨機 "+PK_N+" 張"}`,`${g.name} ${mo} 月號小卡卡包今晚 8 點開賣`]);
    const body=`【${NW_BY}】${co?co+"今天":"今天"}透過 ${g.name} 的官方 SNS 公開了 PHOTOCARD COLLECTION Vol.${v}（${M} ${pkYear(v)}）卡包的販售消息。\n\n卡包將在 ${pkD(st)} 晚上 8 點在 ${g.name} 的 SHOP 開賣，一包 ${fmt(PK_P)} 積分，隨機放入 ${PK_N} 張小卡，販售到 ${pkD(clVolEnd(v)-1)}。這一期目前共有 ${P.length} 款${sp?`，其中 ${sp} 款是比較難抽到的 SPECIAL EDITION`:""}${hd?"，另外還藏了卡面不公開的 HIDDEN CARD":""}。${bk.length?`Vol.1、Vol.2 沒有任何人抽到過的 HIDDEN 也會返場 ${bk.length} 款，只在這一期的卡包裡。`:""}\n\n隨機出貨，不能挑選成員和款式。`;
    L.push({id,tag:"md",ts,gids:[gid],...(img?{img}:{}),title,body}); }); }catch(e){} return L; }
/* 12/21 退積分：試拆改好以前（12/19～12/21 早上），預覽期的卡包（Vol.1、Vol.2，正式從 Vol.3 才開賣）有真的扣 600 積分
   ・每一筆用購買紀錄的 id 做一張「退回」積分（pkrf_<紀錄 id>），同一筆只會退一次（只補不蓋），拿到的卡不收回
   ・到 2027/1/31 為止 */
function pkRefund(){ try{ if(Date.now()>new Date(2027,0,31,23,59).getTime()) return; if(typeof HB_ON!=="undefined"&&HB_ON&&(!HB.tok||HB.ver[K.ptGrants]==null)) return;
    const bad=(S.get(K.sales,[])||[]).filter(x=>x&&x.type==="pack"&&x.buyer&&x.buyer!=="me"&&x.pts>0&&/Vol\.(\d+) 卡包$/.test(x.label||"")&&+RegExp.$1<PK_V0);
    if(!bad.length) return; const have=ptIds(S.get(K.ptGrants,[])); const todo=bad.filter(x=>!have.has("pkrf_"+x.id)); if(!todo.length) return;
    mkEdit(K.ptGrants,v=>{ const G=[...(Array.isArray(v)?v:[])], h=ptIds(G); let n=0; todo.forEach(x=>{ const id="pkrf_"+x.id; if(h.has(id)) return; G.push({id,to:x.buyer,n:x.pts,why:"卡包預覽期誤扣，退回",by:"auto",ts:Date.now()}); n++; }); return n?{v:ptGrKeep(G)}:false; }).catch(()=>{}); }catch(e){} }
setTimeout(pkRefund,7000); setInterval(pkRefund,60000);
/* 1/3 盆栽改成 HUSSEY 專屬：別團的盆栽，買的人全額退積分，再把盆栽收回（她說的）
   ・每一筆購買紀錄做一張 potrf_<紀錄 id>，同一筆只退一次；粉絲自己的手機看到積分真的退了，才收盆栽。找不到購買紀錄的不收
   ・到 2027/3/31 為止 */
const POTRF_END=+new Date(2027,2,31,23,59), potBad=()=>(S.get(K.sales,[])||[]).filter(x=>x&&x.type==="merch"&&x.buyer&&x.buyer!=="me"&&x.pts>0&&/盆栽燈座/.test(x.label||"")&&groupOf(x.gid)&&!potG(x.gid));
function potRefund(){ try{ if(Date.now()>POTRF_END||sbxOn()||HB_ON&&(!HB.tok||!HB.pulled||HB.ver[K.ptGrants]==null)) return; const bad=potBad(); if(!bad.length) return; const have=ptIds(S.get(K.ptGrants,[])), todo=bad.filter(x=>!have.has("potrf_"+x.id));
    if(todo.length) mkEdit(K.ptGrants,v=>{ const G=[...(Array.isArray(v)?v:[])], h=ptIds(G); let n=0; todo.forEach(x=>{ const id="potrf_"+x.id; if(h.has(id)) return; G.push({id,to:x.buyer,n:x.pts,why:`${groupOf(x.gid).name} 的盆栽燈座停賣了，積分退給你，盆栽收回`,by:"auto",ts:Date.now()}); n++; }); return n?{v:ptGrKeep(G)}:false; }).catch(()=>{});
    const s=session(), me=myEmail(); if(!s||s.role!=="fan"||!me) return; const o={...(S.get(K.owned,{})||{})}; let ch=0;
    Object.keys(o).forEach(g=>{ if(!o[g]||!o[g].pot||!groupOf(g)||potG(g)) return; const my=bad.filter(x=>x.gid===g&&x.buyer===me); if(!my.length||!my.every(x=>have.has("potrf_"+x.id))) return; const w={...o[g]}; delete w.pot; delete w.potc; delete w.potu; o[g]=w; ch=1; }); if(ch){ S.set(K.owned,o); if(!layer.innerHTML) render(); } }catch(e){} }
setTimeout(potRefund,8000); setInterval(potRefund,45000);
const pkRfd=x=>x&&(x.type==="pack"||x.type==="merch")&&(S.get(K.ptGrants,[])||[]).some(g=>g&&(g.id==="pkrf_"+x.id||g.id==="potrf_"+x.id));
