/* =========================================================
   12/15 生日咖啡廳 2.0：粉絲一起佈置＋生日應援廣告（她 12/15 定；先只開給 HUSSEY 帳號試，沒問題再開給大家）
   ・生日前 7 天「籌備」：可以佈置、集資，還沒營業（藝人不能偷看）→ 生日前後 3 天營業：打卡、拿特典
   ・門口大條幅、拍照區背景：只能放一個，先放先贏；晚一步的自動貼到海報牆
   ・海報牆、杯套、立牌、菜單：可以放很多（免費）
   ・特典：來店打卡隨機拿一張粉絲自製小卡（卡冊「應援小卡」、FAN MADE）；捐積分送 TIE 7 天體驗券（原本就有）
   ・生日應援廣告：目標＝近 60 天在這團花過積分的人數 × 500（最少 500、最多 5,000）
     生日當天：40% 地圖看板全換壽星／70% 開場拍立得＋LOVE 生日橫幅／100% 整個 App 換壽星代表色
   ・照片：海報牆最多人按讚的那張，沒有就用公式照
   ========================================================= */
const CF2=()=>true;   /* 12/15 她試過了，開給大家（「預覽生日當天」還是只有 HUSSEY 有） */
const CF_PREP=7;
function cfPayers(gid){ const t=Date.now()-60*864e5, P=new Set(); (S.get(K.sales,[])||[]).forEach(s=>{ if(s&&s.gid===gid&&s.ts>t&&s.pts>0&&s.buyer&&s.buyer!=="me") P.add(s.buyer); }); return P.size; }
function cfGoal(c){ if(c.goal) return c.goal; const g=Math.max(500,Math.min(5000,cfPayers((MEMBERS[c.mid]||{}).group)*500)); if(!c.demo){ c.goal=g; try{ cfPut(c); }catch(e){} } return g; }   /* 開始籌備時算一次就固定 */
const cfTot=c=>Object.values(c.pts||{}).reduce((s,n)=>s+(+n||0),0);
const cfRatio=c=>cfTot(c)/cfGoal(c);
function cfGoalHtml(c){ const g=cfGoal(c), t=cfTot(c), r=Math.min(1,t/g);
  return `<div class="cf2-goal"><b>生日應援廣告 ${fmt(t)} / ${fmt(g)}</b><div class="cf2-bar"><i style="width:${(r*100).toFixed(1)}%"></i><em style="left:40%"></em><em style="left:70%"></em></div>
  </div><ol class="cf2-tiers">${[[.4,"地圖看板換成壽星"],[.7,"開場畫面＋LOVE 橫幅"],[1,"整個 App 換成壽星的顏色"]].map(([v,t])=>`<li class="${r>=v?"ok":""}"><b>達 ${v*100}%</b><span>${t}</span></li>`).join("")}</ol>`; }   /* 12/15 她的要求：三個門檻拆開、一行一個，放在框的底下 */
/* 海報按讚：最多讚的那張當生日照片 */
const cfLikes=(c,id)=>((c.likes||{})[id]||[]).length;
function cfTopPoster(c){ const P=(c.posters||[]).slice(); if(!P.length) return null; P.sort((a,b)=>cfLikes(c,b.id)-cfLikes(c,a.id)||b.ts-a.ts); return P[0]; }
/* 應援小卡（粉絲自製特典）：虛擬專輯 fc_<咖啡廳 id> */
function fcAlb(cid){ const c=cfAll()[cid]; if(!c||!c.mid||!MEMBERS[c.mid]) return null; const m=MEMBERS[c.mid];
  return {id:"fc_"+cid,gid:m.group,title:`${m.name} 生日咖啡廳 ${c.y}`,ord:"應援小卡・FAN MADE",sys:1,fm:1,ts:0,vers:[],ex:[{id:"fc",rule:"fc",name:"應援小卡",w:5.5,h:8.5,pool:(c.fc||[]).map(x=>({id:x.id,mid:c.mid}))}]}; }
function cfFreebie(c){ try{ if(!CF2()||c.demo) return; const em=cfMe(), F=(c.fc||[]).filter(x=>PCI[`ph|fc_${c.id}|${x.id}|f`]); if(!em||!F.length) return; c.fcGot=c.fcGot||{}; if(c.fcGot[em]) return;
  if(document.getElementById("cfFb")||(ui.cfFbSkip||{})[c.mid]) return; setTimeout(()=>cfFbGame(c.mid,F.length),500); }catch(e){} }
/* 12/18 她：卡背由做卡的人自己設 → 攤開的每張卡就是一張真的卡（看得到它的卡背），翻哪張拿哪張 */
const cfFcBk=(c,x)=>PCI[`ph|fc_${c.id}|${x.id}|b`]||"";
const cfFcBkHtml=(c,x)=>{ const u=x&&cfFcBk(c,x); return u?`<img src="${u}" alt="">`:`<em>FAN<br>MADE</em>`; };
/* 12/15 她：來店特典要「洗牌、自己翻一張」——卡背在畫面上洗一洗，攤開後點一張翻開，翻到哪張就拿哪張 */
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfFbOpen"]'); if(!t) return; e.stopImmediatePropagation(); const c=cfCur(t.dataset.v); if(!c) return; if((c.fcGot||{})[cfMe()]){ toast("你已經拿過了"); return; } if(ui.cfFbSkip) delete ui.cfFbSkip[c.mid]; const F=(c.fc||[]).filter(x=>PCI[`ph|fc_${c.id}|${x.id}|f`]); if(F.length) cfFbGame(c.mid,F.length); },true);
function cfFbGame(mid,nF){ if(document.getElementById("cfFb")) return; const n=Math.min(5,Math.max(3,nF)), w=document.createElement("div"), c0=cfCur(mid), F0=((c0&&c0.fc)||[]).filter(x=>PCI[`ph|fc_${c0.id}|${x.id}|f`]), sh=F0.slice().sort(()=>Math.random()-.5), CAND=Array.from({length:n},(_,i)=>sh[i%Math.max(1,sh.length)]).sort(()=>Math.random()-.5); w.id="cfFb"; w.className="cf2-fb";
  w.innerHTML=`<i class="cf2-fb-dim"></i><div class="cf2-fb-p"><small>BIRTHDAY CAFÉ</small><b>來店特典・應援小卡</b><p class="cf2-fb-t">洗牌中…</p>
    <div class="cf2-fb-st">${Array.from({length:n},(_,i)=>`<button class="cf2-fb-c" data-i="${i}" disabled aria-label="第 ${i+1} 張"><span class="in"><i class="bk${c0&&CAND[i]&&cfFcBk(c0,CAND[i])?" im":""}">${c0?cfFcBkHtml(c0,CAND[i]):"<em>FAN<br>MADE</em>"}</i><i class="fr"></i></span></button>`).join("")}</div>
    <button class="cf2-fb-x" data-x="1">先不要，等一下再來拿</button></div>`;
  document.body.appendChild(w); const C=[...w.querySelectorAll(".cf2-fb-c")], t=w.querySelector(".cf2-fb-t"), st=w.querySelector(".cf2-fb-st");
  const spread=()=>{ const W=st.clientWidth, cw=C[0].offsetWidth, gap=Math.min(cw*.82,(W-cw)/(n-1||1)); C.forEach((el,i)=>{ const k=i-(n-1)/2; el.style.transform=`translateX(${(k*gap).toFixed(1)}px) translateY(${(Math.abs(k)*6).toFixed(1)}px) rotate(${(k*5).toFixed(1)}deg)`; el.style.zIndex=10+i; }); };
  const stack=()=>C.forEach((el,i)=>{ el.style.transform=`translate(${((Math.random()-.5)*8).toFixed(1)}px,${(-i*1.5).toFixed(1)}px) rotate(${((Math.random()-.5)*6).toFixed(1)}deg)`; });
  /* 洗牌：先疊成一疊，再一張一張從下面抽出來往上插，最後攤開 */
  let k=0; stack(); setTimeout(function sh(){ if(!w.isConnected) return; if(k<7){ const el=C[k%n]; el.style.transform=`translate(${(k%2?1:-1)*70}px,-30px) rotate(${(k%2?1:-1)*14}deg)`; el.style.zIndex=50+k; setTimeout(()=>{ el.style.transform=`translate(0,${(-k*1.2).toFixed(1)}px) rotate(${((Math.random()-.5)*5).toFixed(1)}deg)`; },170); k++; setTimeout(sh,300); return; }
      spread(); t.textContent="選一張翻開"; C.forEach(el=>el.disabled=false); },500);
  w.addEventListener("click",async e=>{ if(e.target.closest("[data-x]")){ (ui.cfFbSkip=ui.cfFbSkip||{})[mid]=1; w.remove(); return; } const b=e.target.closest(".cf2-fb-c"); if(!b||b.disabled) return; C.forEach(el=>el.disabled=true);
    const c=cfCur(mid), em=cfMe(); if(!c||!em){ w.remove(); return; } c.fcGot=c.fcGot||{}; if(c.fcGot[em]){ toast("你已經拿過這間的特典了"); w.remove(); return; }
    const F=(c.fc||[]).filter(x=>PCI[`ph|fc_${c.id}|${x.id}|f`]); if(!F.length){ w.remove(); return; } const pick=CAND[+b.dataset.i], x=pick&&F.find(f=>f.id===pick.id)||F[Math.random()*F.length|0]; c.fcGot[em]=x.id; cfPut(c); giveItem([`it|fc_${c.id}|fc|${x.id}`]);
    b.querySelector(".fr").innerHTML=`<img src="${PCI[`ph|fc_${c.id}|${x.id}|f`]}" alt="">`; C.forEach(el=>{ if(el!==b) el.classList.add("off"); });
    b.style.zIndex=99; b.style.transform="translate(0,26px) scale(1.32)"; setTimeout(()=>b.classList.add("flip"),380);
    setTimeout(()=>{ t.innerHTML=`拿到 <b>${esc(x.name||"粉絲")}</b> 做的應援小卡・收進卡冊了`; const xb=w.querySelector(".cf2-fb-x"); xb.textContent="好"; },1100); }); }
/* 生日當天的效果（HUSSEY 可以按「預覽生日當天」先看） */
const cfPv=()=>{ try{ return isHussey()?localStorage.getItem("hc_cfbd_pv")||"":""; }catch(e){ return ""; } };
function cfBdNow(){ if(!CF2()) return []; const pv=cfPv(), L=[];
  cfMids().forEach(m=>{ const w=cfWindow(m); if(m===pv){ const c=w?cfGet(m,w.y):{mid:m,posters:[],pts:{},art:{}}; L.push({m,c,r:1,pv:1}); return; } if(!w||!w.open||w.diff!==0) return; const c=cfGet(m,w.y), r=cfRatio(c); if(r>=.4) L.push({m,c,r}); });
  return L; }
function cfBdPic(b){ const p=cfTopPoster(b.c); if(p) return {mm:p.img}; const u=(S.get(K.mPhoto,{})||{})[b.m]; return u?{url:u}:{}; }
const cfBdName=m=>String(artName(m,"feed")||MEMBERS[m].name||"").toUpperCase();
const cfDate=()=>{ const d=new Date(); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; };
function cfBdAds(){ return cfBdNow().map(b=>{ const p=cfBdPic(b); return {img:p.url||"",mm:p.mm||"",t:`HAPPY ${cfBdName(b.m)} DAY`,s:cfDate()}; }); }
function cfBdBanner(){ try{ const B=cfBdNow().filter(b=>b.r>=.7); if(!B.length) return ""; const b=B[0], col=cfxCol(b.m), p=cfBdPic(b);
  setTimeout(()=>fcxAll(document),400); return `<div class="cf2-lb" style="--bc:${col}">${p.mm?`<img data-mid="${p.mm}" alt="" class="fcx" style="object-position:${fcxPos(p.mm)}">`:p.url?`<img src="${esc(p.url)}" alt="" class="fcx" style="object-position:${fcxPos("",p.url)}">`:""}<span><em>Happy</em><b>${esc(cfBdName(b.m))}</b><em>Day</em><small>${cfDate()}・粉絲們送的生日應援廣告</small></span></div>`; }catch(e){ return ""; } }
function cfBdSplash(force){ try{ const B=cfBdNow().filter(b=>b.r>=.7); if(!B.length) return; const b=B[0], k="hc_bdsp|"+b.m+"|"+cfDate();
  if(!force){ try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,"1"); }catch(e){} }
  if(!document.getElementById("cfGVfont")){ const l=document.createElement("link"); l.id="cfGVfont"; l.rel="stylesheet"; l.href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@900&display=swap"; document.head.appendChild(l); }
  const col=cfxCol(b.m), p=cfBdPic(b), d=document.createElement("div"); d.id="cfBdSp"; d.className="cf2-sp"; d.style.setProperty("--bc",col);
  d.innerHTML=`${Array.from({length:26},(_,i)=>`<i class="cf2-cf" style="left:${(i*37)%100}%;animation-delay:${(i%9)*.35}s;animation-duration:${3+(i%5)*.6}s;background:${["#fff","#FAC775","#B5D4F4","#FFD3DF"][i%4]}"></i>`).join("")}
    <img class="cf2-logo" src="co/haechu-logo.png" alt=""><div class="cf2-hang"><i class="cf2-str"></i><div class="cf2-pol" style="background:#fff"><div class="cf2-ph">${p.mm?`<img data-mid="${p.mm}" alt="" class="fcx" style="object-position:${fcxPos(p.mm)}">`:p.url?`<img src="${esc(p.url)}" alt="" class="fcx" style="object-position:${fcxPos("",p.url)}">`:""}</div><em style="color:#72243E">with love</em></div></div>
    <div class="cf2-tx"><em>Happy</em><b>${esc(cfBdName(b.m))}</b><em>Day</em><small>${cfDate()}</small></div>`;
  document.body.appendChild(d); try{ hydrateMedia(d); }catch(e){} setTimeout(()=>fcxAll(d),300); cfMeta(col);
  const off=()=>{ if(d._off) return; d._off=1; d.classList.add("out"); setTimeout(()=>{ d.remove(); cfMeta(""); },500); }; d.addEventListener("click",off); setTimeout(off,5200); }catch(e){} }
/* iPhone Safari 會拿畫面最上面的顏色去塗狀態列，開場畫面收掉後還留著紫色 → 開場時指定、收掉後改回頁面底色 */
function cfMeta(col){ try{ let m=document.querySelector('meta[name="theme-color"]'); if(!m){ m=document.createElement("meta"); m.name="theme-color"; document.head.appendChild(m); }
  m.content=col||getComputedStyle(document.body).backgroundColor||"#000"; if(!col) setTimeout(()=>{ try{ m.content=getComputedStyle(document.body).backgroundColor; }catch(_){} },300); }catch(e){} }
/* 12/15 開場拍立得要放在「打開 App 的那個開場畫面」裡：把今天的壽星資料（照片縮小存成圖）先存在手機，下次打開時開場畫面直接換成生日版 */
async function cfBdCfg(){ try{ const B=cfBdNow().filter(b=>b.r>=.7), d=new Date(), td=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); if(!B.length){ localStorage.removeItem("hc_bdsp"); return; }
  const b=B[0], old=JSON.parse(localStorage.getItem("hc_bdsp")||"null"), p=cfBdPic(b), key=b.m+"|"+(p.mm||p.url||"");
  if(old&&old.d===td&&old.k===key&&old.u) return; let src=p.url||""; if(p.mm){ try{ src=await mediaSrc(p.mm)||""; }catch(_){} }
  let u=src, pos="50% 30%"; if(src){ try{ const im=await new Promise((res,rej)=>{ const i=new Image(); i.crossOrigin="anonymous"; i.onload=()=>res(i); i.onerror=rej; i.src=src; });
      const W=480, H=Math.round(W*1.12), cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d"), s=Math.max(W/im.naturalWidth,H/im.naturalHeight), dw=im.naturalWidth*s, dh=im.naturalHeight*s;
      let fx=.5, fy=.3; try{ const t=new Image(); if(p.mm) t.dataset.mid=p.mm; t.src=src; await fcxOne(t); const m=(t.style.objectPosition||"").match(/([\d.]+)% ([\d.]+)%/); if(m){ fx=+m[1]/100; fy=+m[2]/100; } }catch(_){}
      x.drawImage(im,(W-dw)*fx,(H-dh)*fy,dw,dh); u=cv.toDataURL("image/jpeg",.82); pos="50% 50%"; }catch(_){ } }
  localStorage.setItem("hc_bdsp",JSON.stringify({d:td,k:key,c:cfxCol(b.m),n:cfBdName(b.m),ds:cfDate(),u,p:pos})); }catch(e){} }
setTimeout(()=>{ cfBdCfg(); if(!window.__hcBd) cfBdSplash(); },2500); setInterval(cfBdCfg,5*60e3);
/* 100%：整個 App 的主色換成壽星代表色（當天） */
let cfThOn="";
function cfBdTheme(){ try{ const b=cfBdNow().find(x=>x.r>=1), st=document.documentElement.style; if(b){ const c=cfxCol(b.m); if(cfThOn!==c){ cfThOn=c; st.setProperty("--violet",c); st.setProperty("--violet-ink",c); st.setProperty("--violet-soft",c+"22"); } } else if(cfThOn){ cfThOn=""; ["--violet","--violet-ink","--violet-soft"].forEach(k=>st.removeProperty(k)); } }catch(e){} }
setInterval(cfBdTheme,4000); setTimeout(cfBdTheme,1800);
/* ---- 店裡新增的「拍照區」：拍照背景（一個）、立牌（很多）、應援小卡 ---- */
function cfPzHtml(c,w,fan){ const mid=c.mid, dk=w.open||w.prep, S2=c.stands||[], F=c.fc||[];   /* 12/15 拍照背景換成生日蛋糕；之前放的拍照背景不刪，排在立牌第一個 */
  const scene=`<div class="cfx-bg blur" style="background-image:url(${CFX_IMG("wall")}),url(${CFX_TINY["wall"]||""})"></div>`;
  const over=`<div class="cf2-pz">
    <div class="cf2-st">${(c.pz?[c.pz]:[]).concat(S2).map(x=>`<button class="cf2-sd ac" data-a="cfPh" data-v="${x.img}" aria-label="${esc(x.name||"")} 放的立牌"><span class="cf2-acp">${cfImg(x.img)}<i class="cf2-acg"></i></span><span class="cf2-acb"><em>${esc(x.name||"")}</em></span></button>`).join("")}${fan&&dk?`<label class="cf2-sd add">＋ 立牌<input type="file" accept="image/*" id="cfStand" data-v="${mid}"></label>`:""}</div>
    <div class="cf2-fc"><b>來店特典・應援小卡 ${F.length} 款</b><small>${w.open?"營業期間來店打卡：洗牌後自己翻一張，翻到哪張拿哪張（收進卡冊「應援小卡」）":`已經有 ${F.length} 款・開幕後才看得到卡背，來店打卡翻一張`}</small>${(()=>{ if(!fan||!w.open||c.demo) return ""; const em=cfMe(), gid=(c.fcGot||{})[em], OK=F.filter(x=>PCI[`ph|fc_${c.id}|${x.id}|f`]);   /* 12/23 有人說用另一個帳號進來沒出現翻卡：直接寫出自己拿了沒，沒拿的有按鈕可以再叫出翻卡 */
        if(gid){ const x=F.find(f=>f.id===gid); return `<p class="cf2-fcme">✓ 你已經拿到${x?` ${esc(x.name||"粉絲")} 做的`:""}應援小卡（一個帳號一張）</p>`; }
        return OK.length?`<button class="cf2-fcgo" data-a="cfFbOpen" data-v="${mid}">翻一張應援小卡</button>`:(F.length?`<p class="cf2-fcme">應援小卡的卡面還在載入，等一下再回來</p>`:""); })()}
      <div class="cf2-fcl">${F.filter(x=>w.open||(x.by&&x.by===cfMe())).map(x=>{ const own=x.by&&x.by===cfMe(), u=own?PCI[`ph|fc_${c.id}|${x.id}|f`]:"", bk=cfFcBk(c,x);
        return own?`<button class="cf2-fci own" data-a="cfFcMine" data-v="${mid}" data-k="${x.id}" aria-label="你做的應援小卡，換卡背">${u?`<img src="${u}" alt="">`:""}<em>你做的・${bk?"換卡背":"設卡背"}</em></button>`:`<span class="cf2-fci bk${bk?" im":""}">${bk?`<img src="${bk}" alt="">`:`<i>FAN<br>MADE</i>`}</span>`; }).join("")}${fan&&dk?`<label class="cf2-fci add">＋ 做一張<input type="file" accept="image/*" id="cfFc" data-v="${mid}"></label>`:""}</div></div></div>`;
  /* 12/15 她：這麼早就公布卡面？→ 別人做的只看得到卡背（拿到才知道是哪張），自己做的自己看得到 */
  return {scene,over,card:cfGoalHtml(c)}; }
document.addEventListener("change",async e=>{ const id=e.target.id; if(!["cfBanner","cfPz","cfStand","cfFc"].includes(id)) return; const f=e.target._pf||(e.target.files&&e.target.files[0]), mid=e.target.dataset.v, org=e.target.dataset.o||""; e.target._pf=null; e.target.value=""; if(!f||!mid) return;
  if(id==="cfBanner"){ cfBnSheet({mid,file:f,src:URL.createObjectURL(f),p:{fx:.5,fy:.4,z:1},o:org}); return; }   /* 12/15 條幅先調位置、可預覽，再掛 */
  try{ const c=cfCur(mid); if(!c) return; const me={by:cfMe(),name:ME.name,ts:Date.now(),...(org?{o:org}:{})};
    if(id==="cfFc"){ let blob=f; try{ const cr=await cropImg(f,{ratio:5.5/8.5}); if(cr) blob=cr; else return; }catch(_){} const pid="f"+Date.now().toString(36); await PIMG.put(`ph|fc_${c.id}|${pid}|f`,await shrinkImg(blob,1000)); const c2=cfCur(mid); (c2.fc=c2.fc||[]).push({id:pid,...me}); c2.fc=c2.fc.slice(-60); cfPut(c2); render(); cfFcBackSheet(mid,pid,1); return; }
    const r=await cfUp(f,"cf2"), c2=cfCur(mid), it={id:"x"+Date.now().toString(36),img:r.id,...me};
    if(id==="cfStand"){ (c2.stands=c2.stands||[]).push(it); c2.stands=c2.stands.slice(-30); toast("立牌放好了"); }
    else { const k=id==="cfBanner"?"banner":"pz"; if(c2[k]){ c2.posters.push(it); toast(`${k==="banner"?"門口條幅":"立牌"}已經有人放了，你的貼到海報牆上了`); } else { c2[k]=it; toast(k==="banner"?"門口條幅掛好了":"拍照背景放好了"); } }
    cfPut(c2); render(); }catch(err){ toast("這個檔案讀不出來"); } });
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfLike"],[data-a="cfBdPv"]'); if(!t) return; e.stopImmediatePropagation();
  if(t.dataset.a==="cfLike"){ const c=cfCur(t.dataset.v), em=cfMe(); if(!c||!em) return; c.likes=c.likes||{}; const L=c.likes[t.dataset.k]=c.likes[t.dataset.k]||[], i=L.indexOf(em); if(i>=0) L.splice(i,1); else L.push(em); cfPut(c); const y=window.scrollY; render(); window.scrollTo(0,y); }
  else { const mid=t.dataset.v, on=cfPv()===mid; try{ if(on) localStorage.removeItem("hc_cfbd_pv"); else localStorage.setItem("hc_cfbd_pv",mid); }catch(_){} cfBdTheme(); render(); cfBdCfg(); if(!on){ cfBdSplash(true); toast("預覽中：地圖看板、開場畫面、LOVE 橫幅、App 主色都換成壽星了（只有你看得到）"); } else toast("預覽關掉了"); } },true);

/* 12/15 照片自動找臉：用 smartcrop（找膚色、亮部、細節）算出照片的重點位置，裁切時對準它（看板、開場拍立得、LOVE 橫幅）
   ・照片要讀得到像素才算得出來；讀不到就往上偏一點（人像的臉通常在上半部） */
const FCX={L:null,c:null};
function fcxLib(){ if(window.smartcrop) return Promise.resolve(); if(FCX.L) return FCX.L; FCX.L=new Promise(res=>{ const s=document.createElement("script"); s.src="vendor/smartcrop-2.0.5.js"; s.onload=res; s.onerror=res; document.head.appendChild(s); }); return FCX.L; }
function fcxCache(){ if(!FCX.c){ try{ FCX.c=JSON.parse(localStorage.getItem("hc_fcx")||"{}"); }catch(e){ FCX.c={}; } } return FCX.c; }
/* 12/15 修：看板照片一直上下跳 → 記錄改用照片編號（data-mid）當 key（blob 網址每次都不一樣，記了等於沒記，每次重算）；
   已經算過的直接在畫面產生時就寫進去（fcxPos），不要先放預設位置再跳過去 */
const fcxKey=(mid,src)=>mid?"m:"+mid:String(strHash(String(src||"").replace(/[?#].*$/,"")));
const fcxPos=(mid,src)=>fcxCache()[fcxKey(mid,src)]||"50% 30%";
async function fcxOne(img){ const src=img.currentSrc||img.src; if(!src||img.dataset.fcx===src) return; img.dataset.fcx=src;
  const C=fcxCache(), k=fcxKey(img.dataset.mid,img.dataset.mid?"":src); if(C[k]){ if(img.style.objectPosition!==C[k]) img.style.objectPosition=C[k]; return; } if(!img.style.objectPosition) img.style.objectPosition="50% 30%";
  try{ await fcxLib(); if(!window.smartcrop) return; let el=img;
    if(!/^(blob:|data:)/.test(src)){ const b=await fetch(src,{mode:"cors"}).then(r=>r.ok?r.blob():null).catch(()=>null); if(!b) return; const u=URL.createObjectURL(b); el=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=u; }); }
    else if(!img.complete||!img.naturalWidth) await new Promise(r=>{ img.onload=r; setTimeout(r,3000); });
    const W=el.naturalWidth, H=el.naturalHeight; if(!W||!H) return; const side=Math.min(W,H);
    const r=await smartcrop.crop(el,{width:side,height:side,minScale:.6}); const t=r&&r.topCrop; if(!t) return;
    const cx=(t.x+t.width/2)/W*100, cy=(t.y+t.height/2)/H*100, v=`${cx.toFixed(1)}% ${Math.max(0,cy-6).toFixed(1)}%`;
    C[k]=v; const ks=Object.keys(C); if(ks.length>300) delete C[ks[0]]; try{ localStorage.setItem("hc_fcx",JSON.stringify(C)); }catch(_){} img.style.objectPosition=v; }catch(e){} }
function fcxAll(root){ try{ (root||document).querySelectorAll("img.fcx").forEach(i=>{ if(i.src) fcxOne(i); else setTimeout(()=>{ if(i.src) fcxOne(i); },800); }); }catch(e){} }

/* 12/15 100% 達標：生日當天官方 SNS 發感謝文＋一篇新聞（全站只發一次：誰的手機先跑到就由誰發，用 mkEdit 搶記號） */
const CF_FX="daisuki_cf_fx";
function cfBd100(){ try{ if(HB_ON&&!(HB.pulled&&HB.tok)) return;   /* 12/25 她：同一篇生日感謝文發了兩次 → 手機還沒跟雲端同步好就不准發（不然看不到「已經發過」的記號） */ cfMids().forEach(m=>{ const w=cfWindow(m); if(!w||!w.open||w.diff!==0) return; const c=cfGet(m,w.y); if(c.demo||cfRatio(c)<1) return; if(((S.get(CF_FX,{})||{})[c.id])) return;
    mkEdit(CF_FX,v=>{ const o={...(v||{})}; if(o[c.id]) return false; o[c.id]=Date.now(); return {v:o,out:1}; }).then(r=>{ if(!r) return;
      const mm=MEMBERS[m], g=groupOf(mm.group)||{}, nm=artName(m,"feed")||mm.name, tot=cfTot(c), n=Object.keys(c.pts||{}).length, top=cfTopPoster(c);
      try{ const d=snDB(), uid=snSubTo(m); if(uid){ if(!(d.posts||[]).some(p=>p.id==="spbd_"+c.id||(p.uid===uid&&/^spbd/.test(String(p.id))&&Date.now()-(p.ts||0)<3*864e5))) d.posts.push({id:"spbd_"+c.id,uid,media:top?[{mid:top.img,w:1080,h:1350}]:[],cap:`🎂 HAPPY ${String(nm).toUpperCase()} DAY\n\n${nm} 的生日應援廣告今天在全城點亮了。\n謝謝 ${n} 位粉絲一起送上的 ${fmt(tot)} 積分應援 💜\n\n#${nm} #HAPPY${String(nm).toUpperCase().replace(/\s+/g,"")}DAY`,ts:Date.now()}); snSave(d); } }catch(e){}
      try{ const title=`粉絲集資 ${fmt(tot)} 積分！${nm} 生日應援廣告點亮全城`, body=`${new Date().getMonth()+1} 月 ${new Date().getDate()} 日是${g.name&&g.name!==nm?` ${g.name} 成員`:""} ${nm} 的生日。粉絲們從生日前一週就開始在生日咖啡廳籌備，一起佈置海報牆、做杯套、放立牌，還自己設計了來店特典的應援小卡。\n\n這次生日應援廣告由 ${n} 位粉絲一起集資，總共 ${fmt(tot)} 積分，順利達成全部目標。生日當天，城市裡的大樓 LED、路邊看板、地鐵站和公車站燈箱全部換上了 ${nm} 的照片，打開 App 的那一刻，迎接大家的也是掛在半空中的那張拍立得。\n\n生日咖啡廳會營業到生日後第三天，還沒去打卡的粉絲，可以去拿一張應援小卡，也在留言卡上寫下想對 ${nm} 說的話。`;
        const nw={id:"nwbd_"+c.id,title,body,img:"",gids:[mm.group],ts:Date.now()}; if(getNewsM().some(x=>x.id===nw.id||(x.title===title&&Date.now()-(x.ts||0)<3*864e5))) return; S.set(K.news,[nw,...getNewsM()].slice(0,200)); try{ feedPush({kind:"news",group:mm.group,text:title.slice(0,80),newsId:nw.id,direct:true},"all"); }catch(_){} }catch(e){} }).catch(()=>{}); }); }catch(e){} }
setInterval(cfBd100,90e3); setTimeout(cfBd100,20e3);

/* 12/18 應援小卡的卡背：做卡的人自己設（之後點自己的卡可以換）；沒設就是預設的 FAN MADE */
function cfFcBackSheet(mid,pid,fresh){ const c=cfCur(mid); if(!c) return; const x=(c.fc||[]).find(f=>f.id===pid); if(!x) return; document.getElementById("cfFcB")&&document.getElementById("cfFcB").remove();
  const f=PCI[`ph|fc_${c.id}|${pid}|f`]||"", d=document.createElement("div"); d.id="cfFcB"; d.className="cf2-bns";
  d.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="應援小卡卡背"><b>${fresh?"小卡放好了・設定卡背":"你做的應援小卡"}</b><small>卡背是洗牌時大家看到的那一面，開幕後才會公開</small>
    <div class="cf2-fcb"><figure><span>${f?`<img src="${f}" alt="">`:""}</span><figcaption>正面</figcaption></figure><figure><span class="bk${cfFcBk(c,x)?" im":""}">${cfFcBkHtml(c,x)}</span><figcaption>卡背</figcaption></figure></div>
    <div class="cf2-bns-b"><button data-x="1">${cfFcBk(c,x)?"好":"用預設卡背"}</button><label class="p">${cfFcBk(c,x)?"換一張卡背":"選照片當卡背"}<input type="file" accept="image/*" id="cfFcBk" data-v="${mid}" data-k="${pid}"></label></div></div>`;
  document.body.appendChild(d); d.addEventListener("click",e=>{ if(e.target.closest("[data-x]")){ d.remove(); if(fresh) toast("應援小卡放好了：來店打卡的人會隨機拿到"); } }); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfFcMine"]'); if(!t) return; e.stopImmediatePropagation(); cfFcBackSheet(t.dataset.v,t.dataset.k); },true);
document.addEventListener("change",async e=>{ if(e.target.id!=="cfFcBk") return; const f=e.target.files&&e.target.files[0], mid=e.target.dataset.v, pid=e.target.dataset.k; e.target.value=""; if(!f) return;
  try{ const cr=await cropImg(f,{ratio:5.5/8.5}); if(!cr) return; const c=cfCur(mid); if(!c) return; const x=(c.fc||[]).find(q=>q.id===pid); if(!x||x.by!==cfMe()) return;
    await PIMG.put(`ph|fc_${c.id}|${pid}|b`,await shrinkImg(cr,1000)); const c2=cfCur(mid), x2=(c2.fc||[]).find(q=>q.id===pid); if(x2){ x2.bk=Date.now(); cfPut(c2); }
    const dd=document.getElementById("cfFcB"); dd&&dd.remove(); render(); toast("卡背換好了・開幕後大家洗牌時會看到"); }catch(err){ toast("這個檔案讀不出來"); } });
