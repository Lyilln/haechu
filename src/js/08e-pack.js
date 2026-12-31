/* ===== 12/19 PHOTOCARD COLLECTION 卡包（RANDOM PACK） =====
   她：現實裡小卡是公司做好、發公告、在官方商店賣卡包，買了自己撕，裡面是什麼都不知道。
   ・每個月 1 號：那團的官方 SNS（＋公司帳號）12:00 發公告（公告圖照實體公司的 RANDOM TRADING CARD 公告做），20:00 在那團的 SHOP 開賣，月底停賣
   ・1 包 600 積分、隨機 3 張：這一期 COLLECTION ＋回歸中的 CHAPTER＋這一季的 SEASON（12/21 加）；每張一般 80%、SPECIAL 17%、HIDDEN 3%；同一包不重複
   ・單抽券活動（1/31）結束後才開始：Vol.3（2027 年 2 月號）是第一期；HUSSEY 帳號先看得到（預覽，買是真的買）
   ・撕卡包是 3D：鋁箔卡包（枕頭形＋上下壓紋）、手指往旁邊劃撕開（撕的聲音、撕下來那條照重力飛走）、卡滑出來、點一下翻一張 */
const PK_P=600, PK_N=3, PK_V0=3;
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
  const st=v>=PK_V0?pkStart(gid,v):0, real=!!st&&now>=st; let pre=false; if(!real){ try{ pre=isHussey(); }catch(e){} } if(!real&&!pre) return null; if(new Set(pkPool(gid)).size<PK_MIN) return null; return {v,pre:!real}; }   /* 12/21 卡池不到 3 款就鎖住（試拆也一樣），一包不會出現同款 */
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
/* 1/1 重做：正面是那一團的照片，上面銀色封口、下面一塊團色印團名（以前只有斜紋和字，看不出是誰的） */
const pkPh=gid=>{ try{ return gPhoto(gid)||(ccShots(gid,"")[0]||{}).u||""; }catch(e){ return ""; } };
function pkPackArt(gid,v,sm){ const g=groupOf(gid)||{}, C=pkCol(gid), u=pkPh(gid), n=[...String(g.name||"")].reduce((k,c)=>k+(/[\x20-\x7e]/.test(c)?.74:1),0)||1;
  return `<span class="pk-pack${sm?" sm":""}" style="--p1:${C[0]};--p2:${C[1]}">${u?`<img src="${esc(u)}" alt="">`:`<i class="pk-np"></i>`}<i class="pk-cr t"></i><span class="pk-lb"><b style="font-size:${Math.min(1.45,8.2/n).toFixed(2)}em">${esc(g.name||"")}</b><small>PHOTOCARD COLLECTION</small><em>Vol.${v}</em></span><i class="pk-cr b"></i><i class="pk-foil"></i></span>`; }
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
function pkShopHtml(gids){ let G=[...(gids||[])]; try{ const me=selfGroup(); if(me&&isHussey()&&!G.includes(me)) G.unshift(me); }catch(e){}   /* 12/19 她：預覽時先看自己的卡包 */
  const L=G.map(gid=>({gid,s:pkSale(gid)})).filter(x=>x.s&&(!isSelfGid(x.gid)||x.s.pre)); if(!L.length) return "";
  return `<section class="pk-shop"><h2>PHOTOCARD COLLECTION</h2>${L.map(({gid,s})=>{ const g=groupOf(gid);
    return `<div class="pk-it">${pkPackArt(gid,s.v,1)}<span class="pk-b"><b>${esc(g.name)}</b><small>PHOTOCARD COLLECTION Vol.${s.v}<br>隨機 ${PK_N} 張　${clVolMonth(s.v)}/${new Date(clVolEnd(s.v)-1).getDate()} 停賣${s.pre?"<br>預覽，只有你看得到":""}</small><button class="pk-by" data-a="pkBuy" data-v="${gid}">${s.pre?"試拆（不扣點）":`${fmt(PK_P)} 積分`}</button><button class="pk-nb" data-a="pkNote" data-v="${gid}">看公告</button></span></div>`; }).join("")}</section>`; }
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
function pkClose(){ const o=document.getElementById("pkO"); if(o) o.remove(); try{ PKO.stop&&PKO.stop(); }catch(e){} PKO.stop=null; try{ const y=window.scrollY; render(); window.scrollTo(0,y); }catch(e){} }
function pkSum(gid,C){ const box=document.getElementById("pkO"); if(!box) return; const s=box.querySelector(".pk-sum"); if(!s) return;
  s.innerHTML=`<b>${PKO.trial?"試拆結果（不扣點、不會放進卡冊）":"這包抽到"}</b><div class="pk-sg">${C.map((c,i)=>{ const o=parseIt(c), r=pkRar(c), m=o&&MEMBERS[o.p.mid]; return `<button class="pk-sc" ${PKO.trial?"":`data-a="pkSee"`} data-v="${c}" style="--d:${i*.08}s">${itemFace(c)}<em class="r-${r}">${r==="hd"?"HIDDEN":r==="sp"?"SPECIAL":(o&&o.p.ty&&CL_TY[o.p.ty])||pkSer(c)}</em><small>${esc(m?m.name:"")}</small></button>`; }).join("")}</div><button class="pk-done" data-a="pkDone">${PKO.trial?"關閉":"收進卡冊"}</button>`;
  s.classList.add("on"); }
function pkOpen(gid,v,C,prev,trial){ PKO.prev=prev||{}; PKO.trial=!!trial; const old=document.getElementById("pkO"); if(old) old.remove();
  const o=document.createElement("div"); o.id="pkO"; o.className="pk-o"; o.style.setProperty("--p1",pkCol(gid)[0]); o.innerHTML=`<canvas class="pk-cv"></canvas><button class="pk-x" data-a="pkDone" aria-label="關閉">${I.x||"×"}</button><p class="pk-hint">手指往旁邊劃，撕開卡包</p><div class="pk-lab"></div><div class="pk-sum"></div>`;
  document.body.appendChild(o); o.addEventListener("touchmove",ev=>{ if(ev.cancelable) ev.preventDefault(); },{passive:false}); const hint=o.querySelector(".pk-hint");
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

function pkScene(T,box,gid,v,C){ const cv=box.querySelector("canvas"), hint=box.querySelector(".pk-hint"), lab=box.querySelector(".pk-lab"), g=groupOf(gid)||{}, COL=pkCol(gid);
  const R=X3.renderer(true); R.domElement.className="pk-cv"; cv.replaceWith(R.domElement); const el=R.domElement;
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,200); cam.position.set(0,0,30); scene.environment=X3.env(R);
  scene.add(new T.HemisphereLight(0xffffff,0x332244,.55)); const key=new T.DirectionalLight(0xffffff,1.1); key.position.set(4,8,10); scene.add(key); const rim=new T.DirectionalLight(new T.Color(COL[1]),.8); rim.position.set(-8,-2,-6); scene.add(rim);
  const W=6.4, H=10, TOP=H/2-1.15;   /* 卡包寬高；TOP＝撕開的那條線 */
  /* 鋁箔印刷 */
  const NM=String(g.name||""), drawF=(x,w,h,im)=>{ const cj=/[^\x20-\x7e]/.test(NM), sil=(y,H0)=>{ const q=x.createLinearGradient(0,0,w,0); [[0,"#b9bcc4"],[.18,"#f4f5f7"],[.34,"#c6c9d0"],[.55,"#ffffff"],[.72,"#c2c5cd"],[.88,"#eef0f3"],[1,"#b4b7c0"]].forEach(([a,c])=>q.addColorStop(a,c)); x.fillStyle=q; x.fillRect(0,y,w,H0); };
    const ty=h*(1.15/H), by=h*.735; if(im){ const H0=by-ty+4, s=Math.max(w/im.width,H0/im.height), iw=im.width*s, ih=im.height*s; x.save(); x.beginPath(); x.rect(0,ty-2,w,H0); x.clip(); x.drawImage(im,(w-iw)/2,ty+(H0-ih)*.25,iw,ih); x.restore(); }
    else { const q=x.createLinearGradient(0,ty,w,by); q.addColorStop(0,COL[0]); q.addColorStop(1,COL[1]); x.fillStyle=q; x.fillRect(0,ty-2,w,by-ty+4); C3.txt(x,NM,w/2,(ty+by)/2,`800 200px ${SANS}`,"rgba(255,255,255,.28)",w*.92); }
    sil(0,ty); x.strokeStyle="rgba(20,20,26,.5)"; x.lineWidth=3; x.setLineDash([12,12]); x.beginPath(); x.moveTo(0,ty); x.lineTo(w,ty); x.stroke(); x.setLineDash([]); C3.txt(x,"TEAR  ›",w-46,ty-34,`600 24px ${SANS}`,"#2a2a32",200,"right");
    x.fillStyle=COL[0]; x.fillRect(0,by,w,h-by); x.fillStyle="rgba(12,10,18,.32)"; x.fillRect(0,by,w,h-by);
    C3.txt(x,NM,56,by+112,`${cj?800:400} ${cj?128:150}px ${cj?SANS:'"HcArchivo","Arial Black",sans-serif'}`,"#fff",w-112,"left");
    C3.txt(x,"PHOTOCARD COLLECTION",58,by+212,`700 38px ${SANS}`,"#fff",w*.62,"left"); C3.txt(x,`Vol.${v}   ${PK_MON[new Date(2026,10+v,1).getMonth()]} ${pkYear(v)}`,58,by+264,`500 32px ${SANS}`,"rgba(255,255,255,.8)",w*.6,"left");
    C3.txt(x,String(PK_N),w-56,by+206,`400 104px "HcArchivo","Arial Black",sans-serif`,"#fff",120,"right"); C3.txt(x,"CARDS",w-56,by+264,`700 30px ${SANS}`,"#fff",100,"right"); sil(h-88,88); };
  const front=X3.ctex(1024,1600,(x,w,h)=>drawF(x,w,h,null));
  { const u=pkPh(gid), go=im=>{ try{ if(!alive) return; const c=front.image, x=c.getContext("2d"); x.clearRect(0,0,c.width,c.height); x.save(); x.scale(c.width/1024,c.height/1600); drawF(x,1024,1600,im); x.restore(); front.needsUpdate=true; }catch(e){} }, ft=()=>{ try{ return document.fonts.load('40px "HcArchivo"').catch(()=>{}); }catch(e){ return Promise.resolve(); } };
    if(u){ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>ft().then(()=>go(im)); im.onerror=()=>ft().then(()=>go(null)); im.src=u; } else ft().then(()=>go(null)); }
  const back=X3.ctex(1024,1600,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,"#d9dbe0"); gr.addColorStop(.12,"#f5f6f8"); gr.addColorStop(1,"#cfd2d8"); x.fillStyle=gr; x.fillRect(0,0,w,h);
    C3.txt(x,`${String(g.name||"").toUpperCase()} PHOTOCARD COLLECTION Vol.${v}`,w/2,h*.3,`700 40px ${SANS}`,"#16161c",w*.85); C3.txt(x,`內含隨機小卡 ${PK_N} 張・隨機出貨，不能挑選`,w/2,h*.36,`500 32px ${SANS}`,"#44444e",w*.85);
    x.fillStyle="#fff"; x.fillRect(w/2-200,h*.72,400,150); x.fillStyle="#111"; let bx=w/2-180; for(let i=0;i<46;i++){ const bw=2+((i*7919)%5); x.fillRect(bx,h*.72+18,bw,100); bx+=bw+3; if(bx>w/2+180) break; }
    C3.txt(x,`8 8${String(1000+gid.length*37).slice(0,4)} ${String(v).padStart(2,"0")}2027 1`,w/2,h*.72+136,`500 20px ${SANS}`,"#111",380);
    const fs=x.createLinearGradient(w/2-46,0,w/2+46,0); fs.addColorStop(0,"rgba(0,0,0,0)"); fs.addColorStop(.5,"rgba(255,255,255,.18)"); fs.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=fs; x.fillRect(w/2-46,0,92,h);   /* 12/21 背面中間的封口 */
    x.fillStyle="rgba(255,255,255,.08)"; for(let yy=0;yy<h;yy+=10) x.fillRect(w/2-30,yy,60,3); });
  /* 皺紋（凹凸貼圖） */
  /* 12/21 凹凸：細碎皺褶＋從四個角往內的摺痕（封口拉扯出來的）＋壓印字（PHOTOCARD、團名會凸起來，轉動時看得到） */
  const bump=X3.ctex(1024,1600,(x,w,h)=>{ x.fillStyle="#808080"; x.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){ const X=Math.random()*w, Y=Math.random()*h, L=8+Math.random()*60, a=Math.random()*Math.PI; x.strokeStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},.06)`; x.lineWidth=.6+Math.random()*1.6; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+Math.cos(a)*L,Y+Math.sin(a)*L); x.stroke(); }
    [[0,0],[w,0],[0,h],[w,h]].forEach(([cx,cy])=>{ for(let i=0;i<16;i++){ const a=Math.atan2(h/2-cy,w/2-cx)+(Math.random()-.5)*1.3, L=60+Math.random()*240; x.strokeStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},.13)`; x.lineWidth=1.2+Math.random()*2.4; x.beginPath(); x.moveTo(cx+Math.cos(a)*30,cy+Math.sin(a)*90); x.quadraticCurveTo(cx+Math.cos(a+.2)*L*.5,cy+Math.sin(a+.2)*L*.6,cx+Math.cos(a)*L,cy+Math.sin(a)*L*1.4); x.stroke(); } });
    x.globalAlpha=.5; C3.txt(x,NM,56,h*.735+112,`400 150px "HcArchivo","Arial Black",sans-serif`,"#e6e6e6",w-112,"left"); x.globalAlpha=1; });
  front.encoding=back.encoding=T.sRGBEncoding;
  const holo={value:0};
  const mat=(t)=>{ const m=new T.MeshStandardMaterial({map:t,metalness:.38,roughness:.27,bumpMap:bump,bumpScale:.05,envMapIntensity:.72});
    /* 12/21 鐳射膜：照角度跟位置疊一層彩虹（three r128 沒有 iridescence，自己加在 shader 裡） */
    m.onBeforeCompile=sh=>{ sh.uniforms.uHolo=holo; sh.fragmentShader="uniform float uHolo;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      { vec3 vd=normalize(vViewPosition); float fr=pow(1.0-abs(dot(normal,vd)),1.35); float ph=fr*2.2+uHolo+dot(normal.xy,vec2(1.7,1.1));
        #ifdef USE_MAP
        ph+=vUv.x*1.6+vUv.y*.9;
        #endif
        vec3 rb=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+ph)); totalEmissiveRadiance+=rb*(.03+.24*fr); }`); };
    return m; };
  /* 枕頭形＋上下壓紋；y 範圍 [y0,y1]（整包的座標） */
  const pillow=(y0,y1,sgn)=>{ const sx=96, sy=Math.max(4,Math.round((y1-y0)/H*48)), G=new T.PlaneGeometry(W,y1-y0,sx,sy); G.translate(0,(y0+y1)/2,0); const P=G.attributes.position, UV=G.attributes.uv;
    for(let i=0;i<P.count;i++){ const X=P.getX(i), Y=P.getY(i), u=(X+W/2)/W, vv=(Y+H/2)/H; UV.setXY(i,sgn>0?u:1-u,vv);
      const cr=.55, inT=Y>H/2-cr, inB=Y<-H/2+cr, ey=Math.min(1,Math.max(0,(H/2-cr-Math.abs(Y))/1.4)), ex=Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,u)))),.55);
      let z=.55*ex*Math.pow(ey,.8)*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(Y+H/2-cr)/(H-2*cr))))),.35); if(inT||inB) z=.03*Math.abs(Math.sin(X*42))+.015;   /* 12/21 封口的直條壓紋（熱封機壓出來的） */
      z+=.018*Math.sin(X*7+Y*3)*ex;   /* 一點點不平 */
      if(sgn<0&&Math.abs(X)<.28&&!inT&&!inB) z+=.07*(1-Math.abs(X)/.28)+.012*Math.abs(Math.sin(Y*40));   /* 背面中間那條直的封口 */
      const tooth=k=>{ const ph=((X+W/2)/.22)%1; return .1*Math.abs(ph*2-1); };   /* 上下邊緣剪成鋸齒（像真的卡包） */
      if(Math.abs(Y-H/2)<1e-4) P.setY(i,H/2-tooth()); if(Math.abs(Y+H/2)<1e-4) P.setY(i,-H/2+tooth());
      P.setZ(i,z*sgn); }
    G.computeVertexNormals(); return G; };
  const pack=new T.Group(); scene.add(pack); const mF=mat(front), mB=mat(back);
  /* 12/21 下面的影子（跟著卡包高度變淡變大） */
  const shT=X3.ctex(256,256,(x,w,h)=>{ const r=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); r.addColorStop(0,"rgba(0,0,0,.55)"); r.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=r; x.fillRect(0,0,w,h); });
  const shadow=new T.Mesh(new T.PlaneGeometry(W*1.3,2.2),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false})); shadow.rotation.x=-Math.PI/2.4; shadow.position.set(0,-H/2-1.3,-1); scene.add(shadow);
  let gyro=null; const onOri=e=>{ if(e.gamma==null) return; gyro={x:Math.max(-.45,Math.min(.45,e.gamma/60)),y:Math.max(-.3,Math.min(.3,((e.beta||45)-45)/90))}; };
  const askGyro=()=>{ try{ if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission&&!PKO.gyroAsked){ PKO.gyroAsked=1; DeviceOrientationEvent.requestPermission().then(r=>{ if(r==="granted") addEventListener("deviceorientation",onOri); }).catch(()=>{}); } else addEventListener("deviceorientation",onOri); }catch(e){} };
  askGyro(); let lastRot=0;
  const body=new T.Mesh(pillow(-H/2,TOP,1),mF), bodyB=new T.Mesh(pillow(-H/2,TOP,-1),mB); bodyB.rotation.y=0; mB.side=T.BackSide; pack.add(body,bodyB);
  const strip=new T.Group(), sG=pillow(TOP,H/2,1), sGB=pillow(TOP,H/2,-1), sF=new T.Mesh(sG,mF), sB=new T.Mesh(sGB,mB); strip.add(sF,sB); pack.add(strip);
  const s0=sG.attributes.position.array.slice(), s0B=sGB.attributes.position.array.slice();
  /* 撕開的那條邊鋸齒 */ [sG,sGB].forEach((G,k)=>{ const P=G.attributes.position; for(let i=0;i<P.count;i++) if(Math.abs(P.getY(i)-TOP)<1e-4){ const j=Math.sin(P.getX(i)*31)*.06; P.setY(i,TOP+Math.abs(j)); } P.needsUpdate=true; (k?s0B:s0).set(P.array); });
  /* 小卡：正面＋背面兩片圓角平面，邊是白色 */
  const CW=5.5*.98, CH=8.5*.98, shp=C3.shape(CW,CH,.32), sgeo=()=>{ const G=new T.ShapeGeometry(shp,8), P=G.attributes.position, UV=G.attributes.uv; for(let i=0;i<P.count;i++) UV.setXY(i,(P.getX(i)+CW/2)/CW,(P.getY(i)+CH/2)/CH); return G; };
  const eg=new T.ExtrudeGeometry(shp,{depth:.034,bevelEnabled:false,curveSegments:8}); eg.center(); const edge=new T.Mesh(eg,new T.MeshStandardMaterial({color:0xf1eee8,roughness:.6,envMapIntensity:.3}));
  const cards=C.map((c,i)=>{ const o=parseIt(c), gr=new T.Group(), r=pkRar(c); const fm=new T.MeshStandardMaterial({color:0x222222,roughness:r==="n"?.42:.25,metalness:r==="n"?0:.25,envMapIntensity:r==="n"?.28:.6}), bm=new T.MeshStandardMaterial({color:0x333333,roughness:.5,envMapIntensity:.25});
    const f=new T.Mesh(sgeo(),fm); f.position.z=-.02; f.rotation.y=Math.PI; const b=new T.Mesh(sgeo(),bm); b.position.z=.02; gr.add(edge.clone(),f,b);
    const fb=(x,w,h)=>C3.grad(x,w,h,COL[0],COL[1]);
    C3.pic(o?pcImg(o.a,o.p,"f"):"",640,990,fb).then(t=>{ fm.map=t; fm.color.set(0xffffff); fm.needsUpdate=true; });
    const bu=o?(pcImg(o.a,o.p,"b")||PCI[`ib|${o.a.id}|${o.it.id}`]):""; C3.pic(bu,640,990,(x,w,h)=>{ fb(x,w,h); C3.txt(x,String(g.name||"").toUpperCase(),w/2,h/2,`800 70px ${SANS}`,"rgba(255,255,255,.9)",w*.8); C3.txt(x,"PHOTOCARD",w/2,h/2+70,`500 30px ${SERIF}`,"rgba(255,255,255,.7)",w*.8); }).then(t=>{ bm.map=t; bm.color.set(0xffffff); bm.needsUpdate=true; });
    gr.position.set((i-1)*.12,-.45-i*.1,-.1+i*.03); pack.add(gr); return {g:gr,c,r,ph:"in",vel:new T.Vector3(),av:new T.Vector3(),flip:0,ft:0}; });
  /* 閃光粒子（SPECIAL／HIDDEN 翻開時） */
  const spark=[], sMat=new T.SpriteMaterial({map:X3.glowTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  const burst=(pos,col,n)=>{ for(let i=0;i<n;i++){ const s=new T.Sprite(sMat.clone()); s.material.color=new T.Color(col); const k=.25+Math.random()*.5; s.scale.set(k,k,k); s.position.copy(pos); const a=Math.random()*Math.PI*2, sp=4+Math.random()*9; scene.add(s); spark.push({s,v:new T.Vector3(Math.cos(a)*sp,Math.sin(a)*sp+3,(Math.random()-.5)*6),life:1}); } };
  /* 尺寸 */
  const fit=()=>{ const w=box.clientWidth, h=box.clientHeight; R.setSize(w,h,false); el.style.width=w+"px"; el.style.height=h+"px"; cam.aspect=w/h; const need=Math.max(H*1.25,W*1.6/cam.aspect); cam.position.z=need/2/Math.tan(cam.fov*Math.PI/360); cam.updateProjectionMatrix(); };
  fit(); window.addEventListener("resize",fit);
  const au=pkAudio();
  /* 狀態 */
  let st="tear", tear=0, dir=0, drag=null, tilt={x:0,y:0,vx:0,vy:0,tx:0,ty:0}, sPh=null, packFall=null, t0=performance.now(), last=t0, idx=0, alive=true, raf=0;
  const pxPerUnit=()=>box.clientHeight/(2*cam.position.z*Math.tan(cam.fov*Math.PI/360));
  const setStrip=()=>{ /* 撕到哪裡：tear 0～1；從 dir 那一邊開始往上捲 */ const P=sG.attributes.position, PB=sGB.attributes.position, tx=-W/2+tear*(W+1.5);
    [[P,s0],[PB,s0B]].forEach(([A,O])=>{ for(let i=0;i<A.count;i++){ const X=O[i*3], Y=O[i*3+1], Z=O[i*3+2], xx=dir<0?-X:X, k=Math.max(0,Math.min(1,(tx-xx)/1.6)), a=k*1.15, dy=Y-TOP;
      A.setXYZ(i,X,TOP+dy*Math.cos(a)+k*.12,Z+dy*Math.sin(a)+k*k*.5); } A.needsUpdate=true; });
    sG.computeVertexNormals(); sGB.computeVertexNormals(); };
  const down=e=>{ askGyro(); const p=e.touches?e.touches[0]:e; drag={x:p.clientX,y:p.clientY,lx:p.clientX,ly:p.clientY,t:performance.now(),sp:0,mv:0}; try{ au&&au.ac.resume(); }catch(er){} };
  const move=e=>{ if(!drag) return; const p=e.touches?e.touches[0]:e, now=performance.now(), dx=p.clientX-drag.lx, dt=Math.max(1,now-drag.t); drag.mv+=Math.abs(dx)+Math.abs(p.clientY-drag.ly);
    if(st==="tear"){ if(!dir&&Math.abs(p.clientX-drag.x)>8) dir=p.clientX>drag.x?1:-1; if(dir){ const adv=dir*dx/(W*pxPerUnit()); if(adv>0){ tear=Math.min(1,tear+adv*1.05); drag.sp=Math.min(1,Math.abs(dx)/dt*.6); au&&au.set(drag.sp); hint.style.opacity=0; } setStrip(); if(tear>=1) rip(dx/dt); } }
    else { tilt.tx=Math.max(-.5,Math.min(.5,tilt.tx+dx*.004)); }
    drag.lx=p.clientX; drag.ly=p.clientY; drag.t=now; if(e.cancelable) e.preventDefault(); };
  const up=()=>{ if(!drag) return; const tap=drag.mv<10; drag=null; au&&au.set(0); if(tap) onTap(); };
  const rip=(vx)=>{ if(st!=="tear") return; st="rise"; au&&au.pop(); hint.style.opacity=0;
    const wp=new T.Vector3(); strip.getWorldPosition(wp); pack.remove(strip); scene.add(strip); strip.position.copy(wp); strip.rotation.copy(pack.rotation);
    sPh={v:new T.Vector3(dir*(9+Math.abs(vx||0)*8),7,4),av:new T.Vector3(-2+Math.random(),dir*3,dir*-5)}; t0=performance.now(); };
  const onTap=()=>{ if(st==="tear"){ hint.textContent="往旁邊劃，像撕包裝一樣"; return; } if(st!=="flip") return; const k=cards[idx]; if(!k) return;
    if(k.ph==="stack"){ k.ph="flip"; k.ft=performance.now(); au&&au.tick(k.r==="hd"?1320:k.r==="sp"?1100:760,.18); return; }
    if(k.ph==="shown"){ k.ph="fly"; k.vel.set(13+Math.random()*4,4+Math.random()*3,2); k.av.set(.5,1.5,-4); lab.classList.remove("on"); idx++; if(idx>=cards.length){ st="end"; setTimeout(()=>{ if(alive){ pkSum(gid,C); hint.textContent=""; } },500); } else hint.textContent="點一下翻開"; } };
  el.addEventListener("pointerdown",down); window.addEventListener("pointermove",move,{passive:false}); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up);
  el.style.touchAction="none";
  /* 彈簧 */
  const spring=(o,k,d,dt)=>{ o.vx+=((o.tx-o.x)*k-o.vx*d)*dt; o.x+=o.vx*dt; o.vy+=((o.ty-o.y)*k-o.vy*d)*dt; o.y+=o.vy*dt; };
  const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
  const loop=now=>{ if(!alive) return; raf=requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000); last=now; const el2=(now-t0)/1000;
    if(st==="tear"){ tilt.ty=gyro?gyro.y:Math.sin(now/1300)*.1; tilt.tx=drag?tilt.tx:gyro?gyro.x:Math.sin(now/1700)*.16; pack.position.y=Math.sin(now/900)*.12; }
    spring(tilt,40,9,dt); pack.rotation.y=tilt.x; pack.rotation.x=tilt.y;
    holo.value=tilt.x*1.8+tilt.y*1.2+now/9000; key.position.x=4+tilt.x*14; key.position.y=8-tilt.y*10;   /* 鐳射跟反光跟著角度流動 */
    { const rv=Math.abs(tilt.vx)+Math.abs(tilt.vy); if(st==="tear"&&rv>.35&&now-lastRot>45+Math.random()*60){ lastRot=now; au&&au.crk&&au.crk(Math.min(.2,rv*.12)); } }   /* 翻動時沙沙響 */
    if(shadow.parent){ const hgt=pack.position.y+H/2; shadow.position.x=pack.position.x; shadow.material.opacity=Math.max(0,Math.min(1,1-(pack.position.y+.2)*.4))*(st==="tear"||st==="rise"?1:Math.max(0,1-(now-t0)/600)); shadow.scale.set(1+pack.position.y*.04,1,1); if(st!=="tear"&&st!=="rise"&&shadow.material.opacity<=0) scene.remove(shadow); }
    if(sPh){ sPh.v.y-=30*dt; strip.position.addScaledVector(sPh.v,dt); strip.rotation.x+=sPh.av.x*dt; strip.rotation.y+=sPh.av.y*dt; strip.rotation.z+=sPh.av.z*dt; if(strip.position.y<-40){ scene.remove(strip); sPh=null; } }
    if(st==="rise"){ /* 卡從開口滑出來 */ cards.forEach((k,i)=>{ const t=ease((el2-.15-i*.12)/.9); k.g.position.y=-.45-i*.1+t*(7.2+i*.25); k.g.position.x=(i-1)*.12+t*(i-1)*.5; k.g.rotation.z=t*(i-1)*-.08; });
      if(el2>1.5){ st="drop"; t0=now; packFall={v:new T.Vector3(0,-2,0)}; cards.forEach(k=>{ const wp=new T.Vector3(), q=new T.Quaternion(); k.g.getWorldPosition(wp); k.g.getWorldQuaternion(q); pack.remove(k.g); scene.add(k.g); k.g.position.copy(wp); k.g.quaternion.copy(q); k.from=wp.clone(); k.fq=q.clone(); }); } }
    if(packFall){ packFall.v.y-=32*dt; pack.position.addScaledVector(packFall.v,dt); pack.rotation.x+=1.2*dt; tilt.tx=0; if(pack.position.y<-40){ scene.remove(pack); packFall=null; } }
    if(st==="drop"){ /* 卡收成一疊放中間，背面朝前 */ const t=ease(el2/.8); cards.forEach((k,i)=>{ const j=i, to=new T.Vector3(j*.05,-j*.05+.3,-j*.12);   /* 12/19 修：第一張要翻的那張放最上面（以前放最下面，點了是下面的卡翻出來，上面那張卡背一直換） */ k.g.position.lerpVectors(k.from,to,t); k.g.quaternion.slerpQuaternions(k.fq,new T.Quaternion(),t); });
      if(el2>.85){ st="flip"; cards.forEach(k=>k.ph="stack"); hint.textContent="點一下翻開"; hint.style.opacity=1; } }
    cards.forEach((k,i)=>{ if(k.ph==="flip"){ const t=(now-k.ft)/1000, p=Math.min(1,t/.55), sp=p<1?(1-Math.cos(p*Math.PI))/2:1; k.g.rotation.y=sp*Math.PI+Math.sin(Math.min(1,t/.9)*Math.PI*3)*.06*(1-Math.min(1,t/.9)); k.g.position.z=Math.sin(p*Math.PI)*2.2+(i===idx?.4:0); k.g.position.y=.3+Math.sin(p*Math.PI)*.6;
        if(t>.32&&!k.fx){ k.fx=1; if(k.r!=="n"){ burst(k.g.position.clone().add(new T.Vector3(0,0,1)),k.r==="hd"?"#ffd27a":"#c9a7ff",k.r==="hd"?80:42); au&&au.tick(k.r==="hd"?1760:1480,.12); } const o=parseIt(k.c), m=o&&MEMBERS[o.p.mid]; lab.innerHTML=`<em class="r-${k.r}">${k.r==="hd"?"HIDDEN CARD":k.r==="sp"?"SPECIAL EDITION":(o&&o.p.ty&&CL_TY[o.p.ty])||pkSer(k.c)}</em><b>${esc(m?m.name:"")}</b>`; lab.classList.add("on"); }
        if(t>.9){ k.ph="shown"; hint.textContent=idx<cards.length-1?"點一下看下一張":"點一下看全部"; } }
      if(k.ph==="shown"){ k.g.rotation.y=Math.PI+Math.sin(now/1100)*.08+tilt.x*.6; k.g.rotation.x=Math.sin(now/1500)*.05; }
      if(k.ph==="fly"){ k.vel.y-=26*dt; k.g.position.addScaledVector(k.vel,dt); k.g.rotation.x+=k.av.x*dt; k.g.rotation.y+=k.av.y*dt; k.g.rotation.z+=k.av.z*dt; if(k.g.position.y<-40){ scene.remove(k.g); k.ph="gone"; } } });
    for(let i=spark.length-1;i>=0;i--){ const q=spark[i]; q.v.y-=9*dt; q.v.multiplyScalar(.985); q.s.position.addScaledVector(q.v,dt); q.life-=dt*.9; q.s.material.opacity=Math.max(0,q.life); if(q.life<=0){ scene.remove(q.s); spark.splice(i,1); } }
    R.render(scene,cam); };
  raf=requestAnimationFrame(loop);
  PKO.stop=()=>{ try{ removeEventListener("deviceorientation",onOri); }catch(e){} alive=false; cancelAnimationFrame(raf); window.removeEventListener("resize",fit); window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",up); au&&au.stop(); try{ R.dispose(); R.forceContextLoss&&R.forceContextLoss(); }catch(e){} };
  PKO.dbg={get st(){ return st; }, rip:()=>{ dir=1; tear=1; setStrip(); rip(1); }, tap:onTap};
}

/* ---------- 官方公告（官方 SNS） ---------- */
function pkNotes(){ const now=Date.now(), L=[], v1=clVolNow(); for(let v=PK_V0;v<=v1;v++){ if(now<pkNote0(v)) continue; GROUPS.forEach(g=>{ if(!g||g.npc) return; const ts=pkNote(g.id,v); if(ts&&ts<=now) L.push({gid:g.id,v,ts}); }); } return L; }
/* 新聞：公告那天，跟官方 SNS 同一時間（新聞會再晚 10 分鐘） */
function pkNews(){ const L=[]; try{ pkNotes().forEach(({gid,v,ts})=>{ const g=groupOf(gid); if(!g) return; const id=`au_pk_${gid}_${v}`, co=coInfo(coOfGid(gid)).n||"", bk=pkBack(gid,v), P=[...pkPool(gid,v),...bk], sp=P.filter(c=>pkRar(c)==="sp").length, hd=P.some(c=>pkRar(c)==="hd"), M=PK_MON[new Date(2026,10+v,1).getMonth()], mo=clVolMonth(v);
    const first=P.find(c=>pkRar(c)!=="hd"), o=first&&parseIt(first), img=o?pcImg(o.a,o.p,"f"):"", st=pkStart(gid,v);
    const title=nwP(id,"t",[`${g.name}，${mo} 月號 PHOTOCARD COLLECTION 卡包今晚開賣…隨機 ${PK_N} 張`,`【周邊】${g.name} PHOTOCARD COLLECTION Vol.${v} 公開…${hd?"這期也有 HIDDEN 卡":"一包隨機 "+PK_N+" 張"}`,`${g.name} ${mo} 月號小卡卡包今晚 8 點開賣`]);
    const body=`【${NW_BY}】${co?co+"今天":"今天"}透過 ${g.name} 的官方 SNS 公開了 PHOTOCARD COLLECTION Vol.${v}（${M} ${pkYear(v)}）卡包的販售消息。\n\n卡包將在 ${pkD(st)} 晚上 8 點在 ${g.name} 的 SHOP 開賣，一包 ${fmt(PK_P)} 積分，隨機放入 ${PK_N} 張小卡，販售到 ${pkD(clVolEnd(v)-1)}。這一期目前共有 ${P.length} 款${sp?`，其中 ${sp} 款是比較難抽到的 SPECIAL EDITION`:""}${hd?"，另外還藏了卡面不公開的 HIDDEN CARD":""}。${bk.length?`Vol.1、Vol.2 沒有任何人抽到過的 HIDDEN 也會返場 ${bk.length} 款，只在這一期的卡包裡。`:""}\n\n隨機出貨，不能挑選成員和款式。`;
    L.push({id,tag:"md",ts,gids:[gid],...(img?{img}:{}),title,body}); }); }catch(e){} return L; }
/* 12/21 退積分：試拆改好以前（12/19～12/21 早上），預覽期的卡包（Vol.1、Vol.2，正式從 Vol.3 才開賣）有真的扣 600 積分
   ・每一筆用購買紀錄的 id 做一張「退回」積分（pkrf_<紀錄 id>），同一筆只會退一次（只補不蓋），拿到的卡不收回
   ・到 2027/1/31 為止 */
function pkRefund(){ try{ if(Date.now()>new Date(2027,0,31,23,59).getTime()) return; if(typeof HB_ON!=="undefined"&&HB_ON&&(!HB.tok||HB.ver[K.ptGrants]==null)) return;
    const bad=(S.get(K.sales,[])||[]).filter(x=>x&&x.type==="pack"&&x.buyer&&x.buyer!=="me"&&x.pts>0&&/Vol\.(\d+) 卡包$/.test(x.label||"")&&+RegExp.$1<PK_V0);
    if(!bad.length) return; const have=new Set((S.get(K.ptGrants,[])||[]).map(g=>g&&g.id)); const todo=bad.filter(x=>!have.has("pkrf_"+x.id)); if(!todo.length) return;
    mkEdit(K.ptGrants,v=>{ const G=[...(Array.isArray(v)?v:[])], h=new Set(G.map(g=>g&&g.id)); let n=0; todo.forEach(x=>{ const id="pkrf_"+x.id; if(h.has(id)) return; G.push({id,to:x.buyer,n:x.pts,why:"卡包預覽期誤扣，退回",by:"auto",ts:Date.now()}); n++; }); return n?{v:G.slice(-2000)}:false; }).catch(()=>{}); }catch(e){} }
setTimeout(pkRefund,7000); setInterval(pkRefund,60000);
const pkRfd=x=>x&&x.type==="pack"&&(S.get(K.ptGrants,[])||[]).some(g=>g&&g.id==="pkrf_"+x.id);
