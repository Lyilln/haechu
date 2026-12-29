/* =========================================================
   生日咖啡廳（12/01 改版）：照片場景＋程式特效
   ・店外：照手機時間換清晨／白天／傍晚／晚上；照所在地天氣下雨、打雷、起霧
   ・遮陽棚、晚上的霓虹招牌換成壽星的代表色
   ・店內三區：海報牆（海報掛在圖釘上會晃、應援時花瓣落在地板）／吧台（黑板菜單、杯子放吧台左右滑）／留言卡
   ・舊手機（iPhone 7）：不跑粒子跟物理，只留圖片和換色
   ========================================================= */
const CFX_IMG=k=>"co/cafe/"+k+".webp", CFX_AW=k=>"co/cafe/"+k+"_aw.png";
var cfxLow=(()=>{ try{ return /OS 1[0-5]_\d/.test(navigator.userAgent)||matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
function cfxFonts(){ if(document.getElementById("cfxFont")) return; const l=document.createElement("link"); l.id="cfxFont"; l.rel="stylesheet";
  l.href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Noto+Serif+TC:wght@300;500&family=LXGW+WenKai+TC&family=Caveat:wght@500&display=swap"; document.head.appendChild(l); }
/* 壽星代表色：成員自己在百科選的顏色，沒選用團的代表色 */
function cfxCol(mid){ const m=MEMBERS[mid]||{}; let c=""; try{ c=(wkMCols("m:"+mid)||[])[0]||""; }catch(e){} return c||gTheme(m.group)||"#E58FA8"; }
/* ---- 時段 ---- */
function cfxPhase(d){ d=d||new Date(); const h=d.getHours()+d.getMinutes()/60; return h>=5&&h<7?"dawn":h>=7&&h<16.5?"day":h>=16.5&&h<18.5?"dusk":"night"; }
/* ---- 天氣：第一次進咖啡廳問位置；抓不到就只照時間 ---- */
const CFX_WXK="cf_wx";
function cfxWx(){ try{ const w=JSON.parse(localStorage.getItem(CFX_WXK)||"null"); return w&&w.k?w:null; }catch(e){ return null; } }
function cfxWxKind(code){ code=+code; return code>=95?"storm":(code>=51&&code<=67)||(code>=80&&code<=82)?"rain":code===45||code===48?"fog":code>=2?"cloud":"clear"; }
let cfxWxBusy=0;
function cfxWxFetch(){ if(cfxWxBusy||!navigator.geolocation) return; let o=null; try{ o=JSON.parse(localStorage.getItem(CFX_WXK)||"null"); }catch(e){}
  if(o&&(o.deny||Date.now()-o.ts<30*6e4)) return; cfxWxBusy=1;
  /* 12/8 位置只問第一次：之後都用記下來的位置抓天氣，不再跳「允許取用位置」 */
  let LL=null; try{ LL=JSON.parse(localStorage.getItem("cfx_ll")||"null"); }catch(e){}
  const go=async(la,lo)=>{ try{
      const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code&timezone=auto`).then(x=>x.json());
      let city=o&&o.ll===la+","+lo?o.c:""; if(!city){ try{ const g=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=zh`).then(x=>x.json()); city=String(g.city||g.locality||g.principalSubdivision||"").replace(/市$/,"").slice(0,8); }catch(e){} }
      const cur=r&&r.current; if(!cur) throw 0; localStorage.setItem(CFX_WXK,JSON.stringify({k:cfxWxKind(cur.weather_code),t:Math.round(cur.temperature_2m),c:city,ll:la+","+lo,ts:Date.now()}));
      cfxWxBusy=0; if(document.querySelector(".cfx-ext")) render(); }catch(e){ cfxWxBusy=0; } };
  if(LL) return go(LL[0],LL[1]);
  navigator.geolocation.getCurrentPosition(p=>{ const la=p.coords.latitude.toFixed(2), lo=p.coords.longitude.toFixed(2); try{ localStorage.setItem("cfx_ll",JSON.stringify([la,lo])); }catch(e){} go(la,lo); },
    ()=>{ cfxWxBusy=0; try{ localStorage.setItem(CFX_WXK,JSON.stringify({deny:1,ts:Date.now()})); }catch(e){} },{timeout:9000,maximumAge:36e5}); }
const CFX_WXI={clear:"☀︎",cloud:"☁︎",rain:"☂︎",storm:"ϟ",fog:"≋"};

/* ---- 店外 ---- */
function cfxExt(c,w,enter,idx,total,upN){ const m=MEMBERS[c.mid], name=m.name, open=w.open, ph=cfxPhase(), wx=cfxWx(), k=wx?wx.k:"clear";
  const base=ph==="day"&&k!=="clear"?"rain":ph, wet=k==="rain"||k==="storm", col=cfxCol(c.mid), lab=name+" café";
  const fs=Math.min(9.6,54/Math.max(5,lab.length*.5)).toFixed(2), d=new Date(), hm=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  const ic=wx?CFX_WXI[k]:ph==="night"?"☾":ph==="day"?"☀︎":"☁︎", clk=`${ic} ${hm}${wx?` · ${wx.c?esc(wx.c)+" ":""}${wx.t}°`:""}`;
  const sub=w.prep?`籌備中・${ymd(+w.day-CF_DAYS*864e5).slice(5)} 開店・大家一起來佈置`:open?`${w.diff===0?"今天生日":w.diff>0?`生日倒數 ${w.diff} 天`:`生日過後第 ${-w.diff} 天`}・營業到 ${ymd(+w.day+CF_DAYS*864e5).slice(5)}・${fmt(Object.keys(c.visits).length)} 位來過`:`${ymd(+w.day-CF_DAYS*864e5).slice(5)} 開店`;
  return `<section class="cfx cfx-ext dk-keep-cf ph-${ph} wx-${k}${wet?" wet":""}" data-mid="${c.mid}" style="--aw:${col}">
    <div class="cfx-stage" data-door="1"><div class="cfx-bg" style="background-image:url(${CFX_IMG(base)}),url(${CFX_TINY[base]||""})"><i class="cfx-aw" style="-webkit-mask-image:url(${CFX_AW(base)});mask-image:url(${CFX_AW(base)})"></i><i class="cfx-aw m" style="-webkit-mask-image:url(${CFX_AW(base)});mask-image:url(${CFX_AW(base)})"></i></div>
      <i class="cfx-dim"></i><i class="cfx-lamp l"></i><i class="cfx-lamp r"></i><i class="cfx-wing"></i>
      <b class="cfx-sign" style="font-size:calc(var(--u) * ${fs})">${esc(lab)}</b>${CF2()?cfBnHtml(c):""}<i class="cfx-shine"></i></div>
    <canvas class="cfx-fx"></canvas><i class="cfx-fog"></i><i class="cfx-bolt"></i><i class="cfx-flash"></i>
    <button class="cfx-back" data-a="back" aria-label="返回">${I.back}</button>
    <div class="cfx-top"><span><small>BIRTHDAY CAFÉ</small><b>${total>1?`${total} 家正在營業`:open?"營業中":"準備中"}</b></span><span class="cfx-tr"><em class="cfx-clk">${clk}</em>${upN?`<button class="cfx-up" data-a="cfUpList">即將開店 ${upN} ›</button>`:""}</span></div>
    ${total>1?`<div class="cfx-dots">${Array.from({length:total},(_,i)=>`<i class="${i===idx?"on":""}"></i>`).join("")}</div>`:""}
    <div class="cfx-card"><div><b>${esc(lab)}</b><small>${sub}</small></div>${enter&&(open||(w.prep&&cfFan()))?`<button class="cfx-go" data-a="cfIn" data-v="${c.mid}">${open?"推門進去":"進去佈置"}</button>`:`<span class="cfx-go off">${open?"營業中":w.prep?"籌備中":"還沒開店"}</span>`}</div>${CF2()&&(open||w.prep)?cfBnBar(c):""}</section>`; }

/* ---- 店內 ---- */
/* 吊燈：從照片裡切出來（原本的燈已經從背景圖拿掉），掛在天花板上會晃；by＝燈泡在圖裡的高度（%） */
const CFX_LP={wall:[[1.49,7.66,28.53,92.0],[22.77,7.66,22.13,89.7],[65.21,7.66,16.45,86.2],[91.06,7.66,26.67,91.5]],bar:[[2.77,14.47,19.98,86.2],[43.62,14.47,18.42,85.1],[82.55,14.47,19.92,86.2]]};
const cfxLamps=k=>`<div class="cfx-lps${k==="bar"?" cfx-pan":""}">${CFX_LP[k].map(([x,w,h,by],i)=>`<i class="cfx-lp" style="left:${x}%;width:${w}%;height:${h}%;background-image:url(co/cafe/${k}_l${i}.webp)"><i class="g" style="top:${by}%"></i></i>`).join("")}</div>`;
const CFX_PSL=[[15.8,29.9,27.4,1.27,-3],[50.2,27.1,31.1,.79,2.5],[52.7,45.6,27.4,1.14,-2],[18.7,53.5,25.7,.77,3]];
function cfxIn(c,w,mine,fan){ const mid=c.mid, m=MEMBERS[mid], A=c.art||{}, on=w.open, dk=on||!!w.prep, z=(ui.cfZone==="pz"||ui.cfZone==="cake")&&!CF2()?"wall":(ui.cfZone||"wall"), em=cfMe(), tot=Object.values(c.pts).reduce((s,n)=>s+n,0);
  const dts=`${ymd(+w.day-CF_DAYS*864e5).slice(5).replace("-",".")} – ${ymd(+w.day+CF_DAYS*864e5).slice(5).replace("-",".")}`;
  const pick=`<span class="cfx-stamp">${esc(m.name)}'S<br>PICK</span>`;
  const star=k=>mine&&on?`<button class="cfx-star ${cfFav(c,k)?"on":""}" data-a="cfFav" data-v="${mid}" data-k="${k}" aria-label="藝人最愛">★</button>`:"";
  let scene="", card="", fab="", over="";
  if(z==="wall"){ const P=CF2()?c.posters.slice().reverse():c.posters.slice(-4).reverse();
    /* 12/15 她選 B：海報牆變成可以左右滑的長牆，全部貼上去、有點交疊（兩排，一欄一欄往右排） */
    /* 12/27 壽星來過留下的東西是整面牆的主角：自拍放大釘在最前面、簽名簽在相紙下面，粉絲的海報接在後面（以前縮在左上角，被分頁列蓋住） */
    const star1=CF2()&&!!(A.selfie||A.sig), S1=star1?`<div class="cfx-pst cfx-hero1${A.selfie?"":" ns"}" data-r="-2"><i class="cfx-pin"></i>${A.selfie?`<button class="cfx-ph" data-a="cfPh" data-v="${A.selfie}" style="padding-top:112%">${cfImg(A.selfie)}</button>`:""}<span class="nm">${A.sig?cfImg(A.sig):`<b>${esc(m.name)}</b>`}</span><small>${A.sig?`${esc(m.name)} 來過了`:"來過了"}</small></div>`:"";
    const slot=(p,i)=>{ if(!CF2()) return CFX_PSL[i]; const h=strHash(p.id||String(i)), col=i>>1, row=i&1, j=k=>((h>>k)&15)/15-.5;
      return [12+(star1?51:0)+col*27+j(0)*2, (row?49:27.5)+j(4)*4, 23+j(8)*2, [1.22,.8,1.1,.78][h&3], j(12)*6]; };   /* 12/15 欄距拉開到 27%：旁邊那張只會蓋到一點點白框，不會蓋到愛心 */
    scene=`<div class="cfx-bg" style="background-image:url(${CFX_IMG("wall")}),url(${CFX_TINY["wall"]||""})"></div>${cfxLamps("wall")}
      ${A.sig&&!CF2()?`<span class="cfx-sig">${cfImg(A.sig)}</span>`:""}${A.selfie&&!CF2()?`<button class="cfx-pol" data-a="cfPh" data-v="${A.selfie}">${cfImg(A.selfie)}<i>${esc(m.name)}</i></button>`:""}
      ${CF2()?`<div class="cfx-pws${star1?" st":""}">${S1}`:""}${P.map((p,i)=>{ const [x,y,wd,ar,r]=slot(p,i); return `<div class="cfx-pst" data-i="${i}" data-r="${r}" style="left:${x}%;top:${y}%;width:${wd}%${CF2()?`;z-index:${200-i}`:""}"><i class="cfx-pin"></i><button class="cfx-ph" data-a="cfPh" data-v="${p.img}" style="padding-top:${ar*100}%">${cfImg(p.img)}</button><em>${esc(p.name||"")}</em>${CF2()?`<button class="cf2-lk ${((c.likes||{})[p.id]||[]).includes(em)?"on":""}" data-a="cfLike" data-v="${mid}" data-k="${p.id}">♥ ${cfLikes(c,p.id)}</button>`:""}${cfFav(c,"p:"+p.id)?pick:""}${star("p:"+p.id)}</div>`; }).join("")}${A.voice?`<button class="cfx-radio vp-w${star1?" st":""}" data-a="cfVoice" data-v="${A.voice}" data-vid="${A.voice}"><span class="t-wave">${[46,78,100,62,88].map(h=>`<i style="height:${h}%"></i>`).join("")}</span>聽 ${esc(m.name)} 的語音</button>`:""}${CF2()?"</div>":""}
      ${c.posters.length?"":`<p class="cfx-empty${star1?" st":""}">牆上還空空的，貼第一張海報吧</p>`}`;
    over=c.posters.length>(CF2()?8:4)?`<button class="cfx-more" data-a="cfAllP" data-v="${mid}">看全部 ${c.posters.length} 張 ›</button>`:"";
    if(mine) fab=`<div class="cfx-arts"><button data-a="cfSign" data-v="${mid}">${si("pen","ib")} ${A.sig?"重簽":"簽名"}</button><label>${si("mic","ib")} ${A.voice?"換語音":"語音"}<input type="file" accept="audio/*" id="cfVoiceIn" data-v="${mid}"></label><label>${si("cam","ib")} ${A.selfie?"換自拍":"自拍"}<input type="file" accept="image/*" id="cfSelfie" data-v="${mid}"></label></div>`;
    else fab=fan&&dk?`<label class="cfx-fab">＋ 貼海報<input type="file" accept="image/*" id="cfPoster" data-v="${mid}"></label>`:"";
    card=CF2()?`${cfGoalHtml(c)}${fan&&dk?`<button class="cfx-go" data-a="cfCheer" data-v="${mid}">應援</button>`:""}`:`<div><b>🎂 生日應援 ${fmt(tot)} 積分</b><small>${mine&&!on?"開店期間才能到店":`大家一起送給 ${esc(m.name)} 的`}</small></div>${fan&&on?`<button class="cfx-go" data-a="cfCheer" data-v="${mid}">應援</button>`:""}`; }
  else if(z==="bar"){ const M=c.menu.slice().reverse(), C=c.cups.slice().reverse();
    scene=`<div class="cfx-bg cfx-pan" style="background-image:url(${CFX_IMG("bar")}),url(${CFX_TINY["bar"]||""})"></div>${cfxLamps("bar")}
      <button class="cfx-menu cfx-pan" data-a="cfBoard"><small>TODAY'S MENU${(()=>{ const k=cfdKing(c); return k?` · ♛ ${esc(k.name||"")}`:""; })()}</small>${(()=>{ const tp=cfdTop(c); return M.slice(0,3).map(x=>`<p><span>${esc(x.name)}</span>${cfFav(c,"m:"+x.id)?`<b class="cfd-rb">本人推薦</b>`:tp===x.id?`<b class="cfd-rb t">人氣 No.1</b>`:""}<i>by ${esc(x.by_n||"")}</i></p>`).join(""); })()||`<p class="e">— 還沒有特調 —</p>`}${M.length>3?`<em>還有 ${M.length-3} 杯 · 點黑板看全部 ›</em>`:M.length?"":`<em>點黑板加第一杯 ›</em>`}</button>
      ${(()=>{ const B=cfdBarCups(c,mid,star); return `<div class="cfx-cups">${B.html}</div>${B.n>4?`<span class="cfx-cnt">‹ 左右滑吧台 · 共 ${B.n} 杯 ›</span>`:B.n?"":`<p class="cfx-empty b">${B.dk?"吧台上的都喝掉了・按「點一杯」再來一杯":"還沒有人點飲料・按「點一杯」當第一個"}</p>`}${B.dk?`<button class="cfx-ep" data-a="cfdEmp" data-v="${mid}">${(()=>{ let s=0; try{ s=+localStorage.getItem("hc_cfdEp_"+c.id)||0; }catch(e){} return (c.orders||[]).filter(o=>o.by===cfMe()&&o.sip).length>s?`${esc((MEMBERS[mid]||{}).name||"壽星")} 喝了你的飲料`:`喝過的 ${B.dk} 杯`; })()}</button>`:""}`; })()}`;
    card=fan&&dk?`<div><b>點一杯</b><small>${(()=>{ const n=Math.min(CFD_N,cfdMine(c,cfMe()).length); if(n>=CFD_N&&!(c.bdGot||{})[cfMe()]&&cfdBdOpen(mid,w)) return `集滿了，點進來領生日限定小卡`; return cfdToday(c,cfMe())?`今天點過了・集點 ${n}/${CFD_N}`:`選特調＋杯套・集點 ${n}/${CFD_N}`; })()}</small></div><div class="cfd-btns"><button class="cfx-go sub" data-a="cfdRack" data-v="${mid}">杯套架</button><button class="cfx-go" data-a="cfdOpen" data-v="${mid}">點一杯</button></div>`:`<div><b>吧台</b><small>${(c.orders||[]).length} 杯飲料・${C.length} 款杯套・${M.length} 杯特調${mine&&on?"・杯套架裡按 ★ 選你最愛的":""}</small></div><button class="cfx-go sub" data-a="cfdRack" data-v="${mid}">杯套架</button>`; }
  else if(z==="cake"){ scene=`<div class="cfx-bg blur" style="background-image:url(${CFX_IMG("bar")}),url(${CFX_TINY["bar"]||""})"></div>`; over=`<div class="cf2-pz cf2-ckz">${cfCakeHtml(c,w,fan)}</div>`; card=cfGoalHtml(c); }   /* 12/15 蛋糕自己一個分頁 */
  else if(z==="pz"){ const P2=cfPzHtml(c,w,fan); scene=P2.scene; over=P2.over; card=P2.card; }
  else { const N=c.cards.slice().reverse();
    scene=`<div class="cfx-bg blur" style="background-image:url(${CFX_IMG("wall")}),url(${CFX_TINY["wall"]||""})"></div>`; over=`<div class="cfx-notes">${N.map(x=>`<div class="cfx-note" style="--r:${(strHash(x.id)%5)-2}deg"><p>${fan&&x.by===em?esc(x.text):trT("cf:"+x.id,x.text,"","span")}</p><small>— ${esc(x.name||"")}</small>${cfFav(c,"n:"+x.id)?`<span class="cfx-npk">♥ ${esc(m.name)}</span>`:""}${star("n:"+x.id)}
        ${x.reply?`<div class="cfx-rep"><b>${esc(m.name)}</b> ${fan?trT("cfr:"+x.id,x.reply,"","span"):esc(x.reply)}</div>`:mine&&on?`<button class="cfx-rb" data-a="cfReply" data-v="${mid}" data-k="${x.id}">回覆</button>`:""}</div>`).join("")||`<p class="cfx-empty n">還沒有留言卡</p>`}</div>`;
    card=fan&&on?`<div><b>寫一張生日卡片</b><small>${N.length} 張・${esc(m.name)} 可能會回你</small></div><button class="cfx-go" data-a="cfCard" data-v="${mid}">寫卡片</button>`:`<div><b>留言卡</b><small>${N.length} 張${mine&&on?"・按「回覆」回粉絲":fan&&!on?`・${(()=>{ const b=String(getBdays()[mid]||(MEMBERS[mid]||{}).bday||"").split("-"); return b.length>1?`${+b[0]}/${+b[1]} 開幕當天`:"開幕當天"; })()}開放寫卡片`:""}</small></div>`; }   /* 12/17 籌備期寫不了卡片，要說清楚什麼時候能寫（以前只寫 0 張，粉絲以為壞了） */
  return `<section class="cfx cfx-inr dk-keep-cf z-${z}${z==="bar"&&ui.cfBd===mid?" bdon":""}" data-mid="${mid}" data-z="${z}"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="cfxChalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.4 -0.5" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg><div class="cfx-stage">${scene}</div>${over}<canvas class="cfx-fx"></canvas>
    <button class="cfx-back" data-a="cfOut" data-v="${mid}" aria-label="回到門口">${I.back}</button>
    <div class="cfx-ihd"><small>INSIDE · ${dts}</small><b>${esc(m.name)} café</b>${A.at?`<em>✨ ${esc(m.name)} 來過了</em>`:""}${isHussey()?`<button class="cf2-pv" data-a="cfBdPv" data-v="${mid}">${cfPv()===mid?"關掉生日預覽":"預覽生日當天"}</button>`:""}</div>
    <nav class="cfx-seg">${[["wall","海報牆"],["bar","吧台"],...(CF2()?[["cake","蛋糕"],["pz","立牌牆"]]:[]),["seat","留言卡"]].map(([k,l])=>`<button class="${k===z?"on":""}" data-a="cfTab" data-v="${k}">${l}</button>`).join("")}</nav>
    ${CF2()&&/^<label class="cfx-fab"/.test(fab)?"":fab}<div class="cfx-card${CF2()?" has-t":""}">${CF2()&&/^<label class="cfx-fab"/.test(fab)?fab:""}${card}</div>   <!-- 12/15 集資卡變高了，「貼海報」改成貼在卡片上方，不會跟卡片疊在一起 -->
    ${z==="bar"?`<div class="cfx-board" data-a="cfBoardX"><div class="bd"><small>TODAY'S MENU · ${c.menu.length} 杯</small>${(()=>{ const k=cfdKing(c), m=k&&(c.menu||[]).find(x=>x.id===k.m); return k?`<p class="kgb">♛ ${cfdKingDay(mid,w)?"人氣王":"目前人氣第一"}：${esc(k.name||"")} 的 ${esc(m?m.name:k.mn||"")} ♥${cfdLk(k)}</p>`:""; })()}<div class="bl">${c.menu.slice().reverse().map(x=>`<p><span>${esc(x.name)}</span><i>by ${esc(x.by_n||"")}</i>${cfFav(c,"m:"+x.id)?`<b class="cfd-rb">本人推薦</b>`:cfdTop(c)===x.id?`<b class="cfd-rb t">人氣 No.1</b>`:""}${(cfdCount(c)[x.id]||0)?`<em class="cfd-n">${cfdCount(c)[x.id]} 杯</em>`:""}${star("m:"+x.id)}</p>`).join("")||`<p class="e">— 還沒有特調 —</p>`}</div>${fan&&dk?`<button class="add" data-a="cfMenu" data-v="${mid}">＋ 加一杯生日特調</button>`:""}</div></div>`:""}</section>`; }

function viewCafe(mid,emb){ const L=CF2()?cfMids().map(m=>({m,w:cfWindow(m)})).filter(x=>x.w&&(x.w.open||(x.w.prep&&cfFan()))):cfOpenNow(); cfxFonts(); setTimeout(cfxBoot,0); if(L.length||mid) setTimeout(cfxWxFetch,600); const full=emb?"cf-emb":"cf-full";
  if(!mid){ const up=cfMids().map(m=>({m,w:cfWindow(m)})).filter(x=>x.w&&!x.w.open).sort((a,b)=>a.w.diff-b.w.diff).slice(0,6); ui.cfUpL=up;
    if(L.length) return `<main class="page cf-list"><div class="${full}"><div class="cfx-rail" id="cfxRail">${L.map(({m,w},i)=>cfxExt(cfGet(m,w.y),w,1,i,L.length,up.length)).join("")}</div></div></main>`;
    return `${emb?"":focHead("生日咖啡廳")}<main class="page cf-list"><div class="ux-empty"><span>☕</span><b>現在沒有營業中的生日咖啡廳</b></div>
      ${up.length?`<div class="section-h">即將開店</div><section class="card cf-up">${cfxUpRows(up)}</section>`:""}</main>`; }
  const w=cfWindow(mid); if(!w){ const own=(session()||{}).member===mid;   /* 12/14 藝人自己可以填生日；不是本人就寫清楚要找誰 */
    return `${focHead("生日咖啡廳")}<main class="page"><div class="ux-empty"><span>☕</span><b>${own?"還沒設定你的生日":"這位藝人還沒設定生日"}</b><small>${own?"填好後，生日前後咖啡廳會自動開店，粉絲可以去應援":"藝人可以在這裡自己填，或請管理員到「藝人與團」設定"}</small></div>${own?`<section class="card cf-bd"><span class="fld-lab">生日（月-日）</span><label class="field"><input id="cfBdIn" maxlength="5" inputmode="numeric" placeholder="例：3-31" aria-label="生日，月-日"></label><button class="btn btn-main btn-block" data-a="cfBdSave" data-v="${mid}">儲存生日</button></section>`:""}</main>`; }
  const c=cfGet(mid,w.y), em=cfMe(), fan=cfFan(), mine=!fan&&(session()||{}).member===mid;
  if(fan&&w.open&&em&&!c.visits[em]){ c.visits[em]=Date.now(); cfPut(c); }
  if(fan&&w.open) cfFreebie(c);
  if(fan&&w.open&&w.diff===0&&!c.demo&&typeof lkGive==="function") lkGive(mid,w.y);   /* 12/18 生日當天到店：送壽星的 LUCKY CARD（每人每年一張） */
  if(!(ui.cfIn===mid)||(w.prep&&!fan)) return `<main class="page cf"><div class="${full}">${cfxExt(c,w,1,0,1,0)}</div></main>`;
  return `<main class="page cf cf-inside"><div class="${full}">${cfxIn(c,w,mine,fan)}</div></main>`; }
const cfxUpRows=up=>up.map(({m,w})=>`<div class="cf-upr">${vsAv(m,36)}<span class="cf-upt"><b>${esc(MEMBERS[m].name)}</b><small>${w.day.getMonth()+1} 月 ${w.day.getDate()} 日生日</small></span><em>${Math.max(0,w.diff-CF_DAYS)} 天後</em></div>`).join("");

/* ---- 跟簽售一樣的深色玻璃面板 ---- */
function cfxSheet(title,body){ setLayer(`<div class="scrim cfx-scrim" data-a="cfxClose"><div class="sheet dk-keep-pop cfx-sh" role="dialog" aria-label="${esc(title)}"><h3>${title}</h3>${body}</div></div>`,"cfxsh"); }
function cfxGive(mid,n){ const c=cfCur(mid), em=cfMe(); if(!c||!em) return; if(points()<n){ toast("積分不夠，先補充積分吧"); return; }
  S.set(K.points,points()-n); c.pts[em]=(c.pts[em]||0)+n; cfPut(c); ui.cfPetal=Date.now(); if(!c.demo) recordSale("cafe",{mid,pts:n,label:`生日咖啡廳・${MEMBERS[mid].name}`});
  const gv=tvGive("cf_"+c.id,`${MEMBERS[mid].name} 生日咖啡廳`); layer.innerHTML=""; ui.cfSeen=ui.cfSeen||{}; render(); toast(gv?`生日應援送出了 🎂 拿到 ${WHISPER_NAME} 7 天體驗券`:"生日應援送出了 🎂"); }

/* ---- 動畫引擎：畫面上有咖啡廳才跑 ---- */
const CFX={run:0,last:0,st:null};
function cfxBoot(){ const el=document.querySelector(".cfx"); if(!el) return; document.querySelectorAll(".cfx").forEach(cfxSize); if(!CFX.run){ CFX.run=1; CFX.last=performance.now(); requestAnimationFrame(cfxFrame); } }
function cfxSize(s){ const st=s.querySelector(".cfx-stage"); if(st){ s.style.setProperty("--H",s.offsetHeight+"px"); s.style.setProperty("--u",(st.offsetWidth/100).toFixed(3)+"px"); const H=s.offsetHeight, Hs=st.offsetHeight; s.style.setProperty("--fl",Math.max(8,H-((H-Hs)/2+Hs*.918)).toFixed(0)+"px"); } const cv=s.querySelector(".cfx-fx"); if(cv){ cv.width=s.offsetWidth; cv.height=s.offsetHeight; } }
window.addEventListener("resize",()=>document.querySelectorAll(".cfx").forEach(cfxSize));
function cfxInit(s){ s.dataset.on="1"; const z=s.dataset.z, mid=s.dataset.mid, st=s.querySelector(".cfx-stage"), W=st.offsetWidth, Hs=st.offsetHeight, R=st.getBoundingClientRect(), SR=s.getBoundingClientRect();
  const o={L:[],s,st,cv:s.querySelector(".cfx-fx"),t0:performance.now(),ox:R.left-SR.left,oy:R.top-SR.top,W,Hs,P:[],pets:[],cups:[],drops:[],spl:[],drips:[],gust:0,pan:0,panT:0,panV:0,panA:0,bolt:0};
  o.cx=o.cv&&o.cv.getContext("2d"); ui.cfSeen=ui.cfSeen||{}; const key=mid+"|"+(z||"ext"), first=!ui.cfSeen[key]; ui.cfSeen[key]=1;
  if(s.classList.contains("cfx-ext")){ o.ext=1; const wet=s.classList.contains("wet");
    if(wet&&!cfxLow){ for(let i=0;i<(s.classList.contains("wx-storm")?170:120);i++) o.drops.push({x:Math.random()*s.offsetWidth*1.1,y:Math.random()*s.offsetHeight,v:(s.classList.contains("wx-storm")?1100:720)+Math.random()*500,l:10+Math.random()*16}); }
    o.leaf=!cfxLow&&s.classList.contains("ph-day")&&s.classList.contains("wx-clear"); if(o.leaf) o.spots=Array.from({length:40},()=>({x:Math.random(),y:Math.random()*.7+.25,r:.015+Math.random()*.05,p:Math.random()*6})); }
  s.querySelectorAll(".cfx-lp").forEach((d,i)=>o.L.push({d,g:d.querySelector(".g"),a:(Math.random()-.5)*.02,v:0,len:parseFloat(d.style.height)||20,ph:Math.random()*6}));
  s.querySelectorAll(".cfx-pst").forEach((d,i)=>o.P.push({d,r:+d.dataset.r||0,a:first?(Math.random()<.5?-1:1)*.35:(Math.random()-.5)*.08,v:first?(Math.random()-.5)*2:0,drop:first&&!cfxLow?-(260+i*40):0,dv:0,delay:first?i*.32:0,cx:d.offsetLeft+d.offsetWidth/2,pk:!!d.querySelector(".cfx-stamp")}));
  if(first) s.querySelectorAll(".cfx-stamp").forEach(x=>{ x.classList.add("pre"); setTimeout(()=>x.classList.remove("pre"),1700); });
  s.querySelectorAll(".cfx-cup").forEach((d,i)=>{ const f=first&&i<6;   /* 12/27 只有一進來看得到的前 6 杯會掉下來；後面的直接放好，滑過去才不會是空的 */ o.cups.push({d,i,y:f&&!cfxLow?-(260+i*20):0,v:0,rot:f?(Math.random()-.5)*14:0,rv:0,sq:0,sqv:0,delay:f?.25+i*.2:0,landed:!f||cfxLow}); });
  const mn=s.querySelector(".cfx-menu"); if(mn&&first&&!cfxLow){ mn.classList.add("write"); }
  if(z==="bar"){ const cups=s.querySelector(".cfx-cups"); if(cups){ const n=o.cups.length, span=Math.max(0,(16.6+(n-1)*17.4+12.9)-100+6); o.panMin=-span*W/100; let sx=0,sp=0,dn=0;
      s.addEventListener("touchstart",e=>{ if(e.target.closest(".cfx-board,.cfx-card,.cfx-seg,.cfx-menu")||s.classList.contains("bdon")) return; dn=1; sx=e.touches[0].clientX; sp=o.panT; },{passive:true});
      s.addEventListener("touchmove",e=>{ if(!dn) return; let v=sp+(e.touches[0].clientX-sx); if(v>0) v*=.35; if(v<o.panMin) v=o.panMin+(v-o.panMin)*.35; o.panT=v; },{passive:true});
      s.addEventListener("touchend",()=>{ dn=0; o.panT=Math.max(o.panMin,Math.min(0,o.panT)); },{passive:true}); } }
  if(z==="wall"){ const pw=s.querySelector(".cfx-pws"); if(pw){ const n=pw.querySelectorAll(".cfx-pst:not(.cfx-hero1)").length, cols=Math.ceil(n/2), span=Math.max(0,(12+(pw.classList.contains("st")?51:0)+(cols-1)*27+26)-100+10); o.panMin=-span*W/100; o.pwOn=span>0; let sx=0,sp=0,dn=0;
      if(o.pwOn){ s.addEventListener("touchstart",e=>{ if(e.target.closest(".cfx-board,.cfx-card,.cfx-seg,.cfx-fab")) return; dn=1; sx=e.touches[0].clientX; sp=o.panT; },{passive:true});
        s.addEventListener("touchmove",e=>{ if(!dn) return; let v=sp+(e.touches[0].clientX-sx); if(v>0) v*=.35; if(v<o.panMin) v=o.panMin+(v-o.panMin)*.35; o.panT=v; },{passive:true});
        s.addEventListener("touchend",()=>{ dn=0; o.panT=Math.max(o.panMin,Math.min(0,o.panT)); },{passive:true});
        let mx=0, md=0, mp=0; s.addEventListener("mousedown",e=>{ md=1; mx=e.clientX; mp=o.panT; }); addEventListener("mouseup",()=>{ if(md){ md=0; o.panT=Math.max(o.panMin,Math.min(0,o.panT)); } }); s.addEventListener("mousemove",e=>{ if(md) o.panT=mp+(e.clientX-mx); }); } } }
  if(ui.cfPetal&&Date.now()-ui.cfPetal<4000&&z==="wall"){ ui.cfPetal=0; cfxPetals(o); }
  s._o=o; return o; }
function cfxPetals(o){ if(cfxLow) return; o.gust=1.4; const s=o.s, cols=["#FFD3DF","#FFB8CB","#FFE4EC","#F7A8BE"];
  for(let i=0;i<60;i++) setTimeout(()=>{ if(!o.s.isConnected) return; const z=Math.random(); o.pets.push({x:.2+Math.random()*.6,y:.72,vx:(Math.random()-.5)*.55,vy:-(.85+Math.random()*.55),th:Math.random()*6,w:2.2+Math.random()*2.4,ry:Math.random()*360,vry:(Math.random()-.5)*500,r:Math.random()*360,b:0,lay:0,fl:.928+z*.058,sc:.65+z*.6,z,c:cols[i%4]}); },i*22); }
function cfxFrame(now){ const els=document.querySelectorAll(".cfx"); if(!els.length){ CFX.run=0; return; } const dt=Math.min(.033,(now-CFX.last)/1000); CFX.last=now;
  if(!document.body.dataset.ov) els.forEach(s=>{ const o=s._o||(s.offsetWidth?cfxInit(s):null); if(!o) return; cfxStep(o,dt,(now-o.t0)/1000); }); requestAnimationFrame(cfxFrame); }   /* 12/16 有全螢幕的 3D 杯子蓋在上面時，後面的咖啡廳先停（省給 3D 用） */
function cfxStep(o,dt,t){ const s=o.s, cx=o.cx, Wc=s.offsetWidth, Hc=s.offsetHeight; o.W=o.st.offsetWidth; o.Hs=o.st.offsetHeight; o.ox=(Wc-o.W)/2; o.oy=(Hc-o.Hs)/2; const k=o.W/482;
  if(cx&&(o.cv.width!==Wc||o.cv.height!==Hc)){ o.cv.width=Wc; o.cv.height=Hc; } if(cx) cx.clearRect(0,0,Wc,Hc);
  o.gust*=Math.pow(.25,dt); const sh=CFX.ax||0; CFX.ax*=Math.pow(.02,dt);
  /* 吊燈：單擺（線越長擺越慢）；搖手機時被甩動，平常有一點點空調的風 */
  o.L.forEach((l,i)=>{ const w2=9.8/(l.len*.05); l.v+=(-w2*Math.sin(l.a)-.9*l.v-sh*.55+Math.sin(t*.6+l.ph)*.004+o.gust*.08*Math.sin(t*3+i))*dt; l.a+=l.v*dt; l.a=Math.max(-.5,Math.min(.5,l.a));
    l.d.style.transform=`rotate(${(l.a*57.3).toFixed(2)}deg)`; if(l.g) l.g.style.opacity=(.88+Math.min(.12,Math.abs(l.v)*.3)+Math.sin(t*9+i)*.02).toFixed(2); });
  /* 海報：釘在圖釘上的單擺；掉下來在空中小晃，釘上去會震到旁邊的海報；紙會跟著晃動彎一點，影子跟著角度動 */
  o.P.forEach((p,i)=>{ if(t<p.delay){ p.d.style.opacity=0; return; } p.d.style.opacity=1;
    if(p.drop<0){ p.dv+=2200*dt; p.dv*=Math.pow(.55,dt); p.drop=Math.min(0,p.drop+p.dv*dt); p.v+=Math.sin(t*5+i)*3*dt;
      if(p.drop===0){ const imp=Math.min(1.6,p.dv/900); p.v+=(i%2?1:-1)*2.4*imp; p.sq=1; o.P.forEach(q=>{ if(q!==p&&q.drop===0){ const dd=Math.abs(q.cx-p.cx); q.v+=(q.cx>p.cx?1:-1)*imp*1.6*Math.max(0,1-dd/(o.W*.66)); } }); } }
    const wind=o.gust*(Math.sin(t*7+i*1.3)*.6+1)*(i%2?.8:1.1); p.v+=(-30*Math.sin(p.a)-1.6*p.v+wind*9-sh*(1.6+i*.25))*dt; p.a+=p.v*dt; p.sq=(p.sq||0)*Math.pow(.02,dt);
    const ang=p.r+p.a*57, flex=Math.max(-6,Math.min(6,-p.v*2.2)), lift=p.drop<0?Math.min(1,-p.drop/120):0, sx=Math.sin(ang/57)*14*k;
    p.d.style.transform=`translateY(${(p.drop*k).toFixed(1)}px) rotate(${ang.toFixed(2)}deg) skewX(${flex.toFixed(2)}deg) scaleY(${(1-p.sq*.06*Math.sin(t*40)).toFixed(3)})`;
    p.d.style.boxShadow=`0 1px 1px rgba(0,0,0,.15),${(-sx).toFixed(1)}px ${((18+lift*26)*k).toFixed(1)}px ${((26+lift*30)*k).toFixed(0)}px ${(-14*k).toFixed(0)}px rgba(40,18,5,${(.75-lift*.4).toFixed(2)})`; });
  /* 吧台：手指拖著滑（彈簧＋慣性，滑到底像橡皮筋）；杯子落下會壓扁再彈回，滑動時因為慣性歪一下 */
  if(o.pwOn){ const pa=(o.panT-o.pan)*38-o.panV*7.5; o.panV+=pa*dt; o.pan+=o.panV*dt; const pw=s.querySelector(".cfx-pws"); if(pw) pw.style.transform=`translateX(${o.pan.toFixed(1)}px)`; }
  if(o.cups.length){ const pa=(o.panT-o.pan)*38-o.panV*7.5; o.panV+=pa*dt; o.panA=pa; o.pan+=o.panV*dt;
    const cw=s.querySelector(".cfx-cups"); if(cw) cw.style.transform=`translateX(${o.pan.toFixed(1)}px)`; /* 12/27 杯子越多背景被拖越遠，30 杯就滑出圖外露黑底 → 背景最多只移一小段（黑板的字不會被切掉），不管幾杯；邊緣再接一張左右相反的同一面牆 */
    const bm=Math.max(0,-o.ox)*.5+o.W*.035, bk=Math.min(.06,bm/Math.max(1,-(o.panMin||0))), bx=Math.max(-bm,Math.min(bm,o.pan*bk)); s.querySelectorAll(".cfx-pan").forEach(e=>e.style.transform=`translateX(${bx.toFixed(1)}px)`);
    o.cups.forEach(c=>{ if(t<c.delay){ c.d.style.opacity=0; return; } c.d.style.opacity=1;
      if(!c.landed){ c.v+=2600*dt; c.y+=c.v*dt; if(c.y>=0){ c.y=0; c.sqv-=c.v*.012; if(c.v>300){ c.v*=-.28; c.rv+=(Math.random()-.5)*60; } else { c.v=0; c.landed=true; } } }
      c.sqv+=(-c.sq*260-c.sqv*14)*dt; c.sq+=c.sqv*dt; c.rv+=(-c.rot*90-c.rv*7+o.panA*.045)*dt; c.rot+=c.rv*dt; const q=Math.max(-.18,Math.min(.18,c.sq));
      const cv=c.d.querySelector(".cv"); if(cv) cv.style.transform=`translateY(${(c.y*k).toFixed(1)}px) rotate(${c.rot.toFixed(2)}deg) scale(${(1-q*.6).toFixed(3)},${(1+q).toFixed(3)})`;
      /* 12/17 液體物理：液面跟著重力保持水平（扣掉杯子自己歪的角度），搖手機、滑吧台、杯子落地都會晃，用彈簧晃回來 */
      const cc=c.cc||(c.cc=c.d.querySelector("canvas.cfx-drkc")); const O=cc&&cc._O; if(O&&O.t!=="coffee"){ const tg=Math.max(-.45,Math.min(.45,-CFX.ga-c.rot/57.3));
        c.slv=(c.slv||0)+(-((c.sl||0)-tg)*70-(c.slv||0)*3.2)*dt+(o.panA*.0045+sh*1.8+c.sqv*.05*(c.i%2?1:-1))*dt; c.sl=(c.sl||0)+c.slv*dt;
        const X=(16.6+c.i*17.4)*o.W/100+o.pan; if(X>-o.W*.2&&X<o.W*1.1&&Math.abs(c.sl-(O.tilt||0))>.012&&(c.fr=(c.fr||0)+1)%2===0){ O.tilt=c.sl; cfdDraw(cc,O); } } }); }
  if(!cx) return;
  /* 花瓣：像落葉一樣翻轉、左右滑著飄；近大遠小；落地滑一下就平躺在圖裡的木頭地板上 */
  if(o.pets.length){ const sw=o.W, sh=o.Hs;
    o.pets.forEach(p=>{ if(!p.b){ p.th+=p.w*dt; const tl=Math.sin(p.th), drag=.6+1.8*Math.abs(Math.cos(p.th)); p.vy+=(.5-p.vy*drag*(p.vy>0?1:.25))*dt; p.vx+=(tl*.11*(p.vy>0?1:0)-p.vx*.9)*dt+o.gust*.03*dt; p.x+=p.vx*dt; p.y+=p.vy*dt*.85; p.ry+=p.vry*dt; if(p.y>p.fl){ p.y=p.fl; p.b=1; p.vx*=.5; } }
      else { p.vx*=Math.pow(.04,dt); p.x+=p.vx*dt; p.lay=Math.min(1,p.lay+dt*5); }
      const X=o.ox+p.x*sw, Y=o.oy+p.y*sh, sc=p.sc*(p.b?1:.8+.2*p.z)*k*1.25, flat=p.b?Math.max(.22,1-p.lay*.75):Math.abs(Math.cos(p.th*1.3));
      cx.save(); cx.translate(X,Y); cx.rotate((p.r+(p.b?0:Math.sin(p.th)*25))*Math.PI/180); cx.scale(sc,sc*Math.max(.12,flat)); cx.fillStyle=p.c; cx.globalAlpha=p.z>.85?.75:.95; cx.beginPath(); cx.moveTo(-6.5,0); cx.quadraticCurveTo(-3,-6,6.5,-1); cx.quadraticCurveTo(3,5,-6.5,0); cx.fill(); cx.restore(); }); }
  /* 店外：樹影（晴天白天） */
  if(o.leaf){ cx.save(); cx.fillStyle="rgba(90,70,40,.26)"; cx.fillRect(0,0,Wc,Hc); cx.globalCompositeOperation="destination-out";
    o.spots.forEach(p=>{ const x=p.x*Wc+Math.sin(t*.7+p.p)*7, y=p.y*Hc+Math.cos(t*.5+p.p)*4, r=p.r*Wc; const g=cx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(1,"rgba(0,0,0,0)"); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r,0,7); cx.fill(); }); cx.restore(); }
  /* 雨：雨絲、地上水花、遮陽棚邊緣滴水；雷雨偶爾閃電 */
  if(o.drops.length){ const gy=o.oy+o.Hs*.75; cx.strokeStyle="rgba(220,230,255,.33)"; cx.lineWidth=1; cx.beginPath();
    o.drops.forEach(d=>{ d.y+=d.v*dt; d.x-=d.v*dt*.12; if(d.y>gy+Math.random()*Hc*.2){ if(Math.random()<.5) o.spl.push({x:d.x,y:d.y,r:1,a:.5}); d.y=-20; d.x=Math.random()*Wc*1.1; } cx.moveTo(d.x,d.y); cx.lineTo(d.x+d.l*.12,d.y-d.l); }); cx.stroke();
    /* 遮陽棚滴水：水珠在每個波浪邊的尖端慢慢長大、拉出水柱後斷開，往下掉越來越快（拉長成一條），落地濺出水花跟小水珠 */
    if(!o.tips){ o.tips=[]; for(let i=0;i<13;i++) o.tips.push({x:.035+i*.0745+(Math.random()-.5)*.01,y:.347+Math.sin(i*1.7)*.003,g:Math.random(),rate:.35+Math.random()*.6}); o.bits=[]; }
    const kk=o.W/482, G=o.Hs*1.9;
    o.tips.forEach(p=>{ p.g+=dt*p.rate*(s.classList.contains("wx-storm")?1.8:1); const X=o.ox+p.x*o.W, Y=o.oy+p.y*o.Hs, r=1.7*kk+.6;
      if(p.g>=1){ p.g=0; p.rate=.35+Math.random()*.6; o.drips.push({x:X,y:Y+r*2.2,v:o.Hs*.05,gy:o.oy+o.Hs*(.74+Math.random()*.05),r}); }
      const sw=Math.max(0,p.g), neck=Math.max(0,(sw-.75)/.25), cy=Y+r*(.4+sw*1.6+neck*1.2), rr=r*(.35+sw*.75);
      if(sw>.08){ cx.fillStyle="rgba(225,235,255,.55)"; cx.beginPath(); cx.moveTo(X-rr*.55,Y); cx.quadraticCurveTo(X-rr*(1-neck*.5),cy-rr*.4,X-rr,cy); cx.arc(X,cy,rr,Math.PI,0,true); cx.quadraticCurveTo(X+rr*(1-neck*.5),cy-rr*.4,X+rr*.55,Y); cx.closePath(); cx.fill();
        cx.fillStyle="rgba(255,255,255,.85)"; cx.beginPath(); cx.arc(X-rr*.35,cy-rr*.25,rr*.28,0,7); cx.fill(); } });
    for(let i=o.drips.length-1;i>=0;i--){ const d=o.drips[i]; d.v+=G*dt; const y0=d.y; d.y+=d.v*dt; d.x+=Math.sin(d.y*.05)*.05;
      const len=Math.min(d.r*14,Math.max(d.r*2.2,d.v*.028)), w=d.r*(d.v<o.Hs*.4?1.1:.8);
      const gr=cx.createLinearGradient(d.x,d.y-len,d.x,d.y); gr.addColorStop(0,"rgba(220,232,255,0)"); gr.addColorStop(.75,"rgba(225,235,255,.45)"); gr.addColorStop(1,"rgba(255,255,255,.95)");
      cx.fillStyle=gr; cx.beginPath(); cx.moveTo(d.x-w*.35,d.y-len); cx.lineTo(d.x+w*.35,d.y-len); cx.lineTo(d.x+w,d.y-w); cx.arc(d.x,d.y-w,w,0,Math.PI); cx.closePath(); cx.fill();
      if(d.y>=d.gy){ o.spl.push({x:d.x,y:d.gy,r:1,a:.7}); for(let j=0;j<4+Math.floor(Math.random()*3);j++){ const an=-Math.PI/2+(Math.random()-.5)*2.2, sp=(.15+Math.random()*.25)*o.Hs*.35; o.bits.push({x:d.x,y:d.gy,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,gy:d.gy,r:.5+Math.random()*.9,a:.9}); } o.drips.splice(i,1); } }
    for(let i=o.bits.length-1;i>=0;i--){ const b=o.bits[i]; b.vy+=G*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.a-=dt*1.6; if(b.y>b.gy+2||b.a<=0){ o.bits.splice(i,1); continue; } cx.fillStyle=`rgba(240,245,255,${b.a.toFixed(2)})`; cx.beginPath(); cx.arc(b.x,b.y,b.r*kk+.3,0,7); cx.fill(); }
    for(let i=o.spl.length-1;i>=0;i--){ const p=o.spl[i]; p.r+=dt*26; p.a-=dt*1.4; if(p.a<=0){ o.spl.splice(i,1); continue; } cx.strokeStyle=`rgba(255,236,210,${p.a.toFixed(2)})`; cx.beginPath(); cx.ellipse(p.x,p.y,p.r,p.r*.28,0,0,7); cx.stroke(); if(p.r>5){ cx.strokeStyle=`rgba(255,236,210,${(p.a*.5).toFixed(2)})`; cx.beginPath(); cx.ellipse(p.x,p.y,p.r*.55,p.r*.16,0,0,7); cx.stroke(); } }
    if(s.classList.contains("wx-storm")){ o.bolt-=dt; if(o.bolt<=0&&Math.random()<dt*.3){ o.bolt=3; const b=s.querySelector(".cfx-bolt"); if(b){ b.style.transition="none"; b.style.opacity=1; setTimeout(()=>{ b.style.transition="opacity .12s"; b.style.opacity=.1; },80); setTimeout(()=>{ b.style.opacity=.85; },200); setTimeout(()=>{ b.style.transition="opacity .9s"; b.style.opacity=0; },280); } } } }
  /* 晚上霓虹偶爾閃一下 */
  if(o.ext&&s.classList.contains("ph-night")){ const g=s.querySelector(".cfx-sign"); if(g) g.style.opacity=Math.random()<.012?.55:1; } }

/* ---- 搖手機：海報跟吊燈會被甩動（iPhone 要先允許「動作與方向」，第一次碰咖啡廳畫面時問） ---- */
CFX.ax=0; CFX.ga=0;
window.addEventListener("devicemotion",e=>{ const g=e.accelerationIncludingGravity; if(g&&g.x!=null&&g.y!=null){ const sg=g.y>0?-1:1, ang=Math.atan2(g.x*sg,-g.y*sg); if(Math.abs(g.z||0)<9) CFX.ga+=(ang-CFX.ga)*.25; }   /* 12/17 手機往哪邊歪（iPhone/Android 正負相反，用 y 判斷）；平放時不算 */
  const a0=e.acceleration; if(a0&&a0.x!=null) CFX.lx=(CFX.lx||0)*.6+a0.x*.4; if(!CFX.run) return; const a=e.acceleration; if(!a||a.x==null) return; const x=a.x, y=a.y||0; if(Math.abs(x)>.35||Math.abs(y)>.6) CFX.ax=Math.max(-14,Math.min(14,CFX.ax*.5+x*1.1)); });
document.addEventListener("touchend",e=>{ if(CFX.dmAsk||!e.target.closest||!e.target.closest(".cfx")) return; CFX.dmAsk=1; try{ if(localStorage.getItem("cfx_dm")) return; localStorage.setItem("cfx_dm","1"); }catch(_){}   /* 12/8 晃動只問第一次 */
  try{ if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==="function") DeviceMotionEvent.requestPermission().catch(()=>{}); }catch(_){} },{passive:true});
/* ---- 新的按鈕 ---- */
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a;
  if(a==="cfTab"){ ui.cfZone=t.dataset.v; ui.cfBd=null; const y=window.scrollY; render(); window.scrollTo(0,y); }
  else if(a==="cfBoard"){ const s=t.closest(".cfx"); if(s){ s.classList.add("bdon"); ui.cfBd=s.dataset.mid; } }
  else if(a==="cfBoardX"){ if(e.target.closest(".bd")&&!e.target.classList.contains("cfx-board")) return; const s=t.closest(".cfx"); if(s) s.classList.remove("bdon"); ui.cfBd=null; }
  else if(a==="cfPh"){ if(t.dataset.v) openPhoto(t.dataset.v); }
  else if(a==="cfAllP"){ const c=cfCur(t.dataset.v); if(!c) return; setLayer(`<div class="ph-view cfx-allp dk-keep-cf" role="dialog" aria-label="全部海報"><button class="ph-x" data-a="tCloseLayer" aria-label="關閉">${XI}</button><b>海報牆・${c.posters.length} 張</b><div class="g">${c.posters.slice().reverse().map(p=>`<button data-a="cfPh" data-v="${p.img}">${cfImg(p.img)}<small>${esc(p.name||"")}</small></button>`).join("")}</div></div>`,"cfallp"); hydrateMedia(layer); }
  else if(a==="cfCheer"){ const mid=t.dataset.v, c=cfCur(mid), em=cfMe(); if(!c) return;
    cfxSheet("生日應援",`<p class="cfx-sh-s">送積分給 ${esc(MEMBERS[mid].name)} 當生日禮物<br>你有 <b>${fmt(points())}</b> 積分</p><div class="cfx-amt">${CF_GIFT.map(n=>`<button data-a="cfAmt" data-v="${mid}" data-n="${n}"><span>☕</span>${fmt(n)}</button>`).join("")}</div>${c.pts[em]?"":`<p class="cfx-sh-h"><span>第一次在這家店應援</span><span>送你一張 ${WHISPER_NAME} 7 天體驗券</span></p>`}`); }
  else if(a==="cfAmt"){ const mid=t.dataset.v, n=+t.dataset.n;
    cfxSheet("確認一下",`<p class="cfx-sh-q">送 <b>${fmt(n)}</b> 積分<br>當 ${esc(MEMBERS[mid].name)} 的生日應援？</p><div class="cfx-sh-btns"><button class="ok" data-a="cfGiveOk" data-v="${mid}" data-n="${n}">送出</button><button data-a="cfxClose">取消</button></div>`); }
  else if(a==="cfGiveOk"){ cfxGive(t.dataset.v,+t.dataset.n); }
  else if(a==="cfxClose"){ if(e.target===t||t.tagName==="BUTTON") layer.innerHTML=""; }
  else if(a==="cfUpList"){ cfxSheet("即將開店",`<div class="cfx-upl">${cfxUpRows(ui.cfUpL||[])}</div>`); }
});
/* 店外列表左右滑：圓點跟著亮 */
document.addEventListener("scroll",e=>{ const r=e.target; if(!r||r.id!=="cfxRail") return; const i=Math.round(r.scrollLeft/Math.max(1,r.clientWidth)); r.querySelectorAll(".cfx-dots").forEach(d=>d.querySelectorAll("i").forEach((x,k)=>x.classList.toggle("on",k===i))); },true);
