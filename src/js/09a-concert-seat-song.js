/* HAECHU｜演唱會：場館大小、座位、歌曲和應援
   ・場館：照出道多久（跟 SNS 開通同一個時間算）＋這週熱度，自動決定大小；後台可以改
   ・座位：趴欄、內場、外場、二樓、山頂，視角都不同；先選先贏，選了可以換
   ・歌曲：藝人上傳自己團的，後台可以幫任何一團上傳 */
const CC_VN={1:["展演廳","2,000 人"],2:["體育館","11,000 人"],3:["巨蛋","15,000 人"],4:["體育場","65,000 人"]};
const CC_Z={rail:["趴欄","就在延伸舞台前面","BARRICADE",3],floor:["內場","跟大家站在一起，前面會有人頭和手燈","FLOOR",6],stand:["外場","一樓看台，舞台和觀眾都看得到","1F",0],up:["二樓","往下看，整片燈海都在眼前","2F",0],top:["山頂","最高最遠的一排","3F",0]};
const ccZones=sz=>+sz===1?["rail","floor","up"]:["rail","floor","stand","up","top"];
const ccXSong=id=>{ const t=getTracks()[id]; return t&&t.x&&groupOf(t.x.gid)?{id,gid:t.x.gid,title:t.x.title,extra:1}:undefined; };
const ccOld=k=>{ const t=+String(k).replace(/\D/g,"").slice(0,13); return t>1.5e12&&t<Date.now()-45*864e5; };

/* ---------- 出道多久、熱度 ---------- */
function ccDebutTs(gid){ try{ const x=getDebut().filter(y=>y.gid===gid&&y.day&&y.status!=="no").sort((a,b)=>a.day-b.day)[0]; if(x) return dbRelAt(x)||x.day; }catch(e){} const g=idTs(gid,/^g/); if(g) return g; const m=getMShow(), L=[...m.songs,...(m.ended||[])].filter(s=>s.gid===gid&&s.rel).map(s=>s.rel); return L.length?Math.min(...L):0; }
/* App 的時間流速：她訂的 SNS 開通時間 ÷ 現實。YG 1.5 個月＝BLACKPINK 出道 22 個月開 IG、JYP 5 個月＝TWICE 出道 79 個月開 IG → 都是 15 倍左右
   現實的場館（出道幾個月）：體育館 27（aespa 蠶室室內）、巨蛋 27～52（BLACKPINK、aespa 的 KSPO DOME，取中間 39）、體育場 107（BLACKPINK 高陽） */
const CC_FLOW=15, CC_REAL=[27,39,107], ccDays=i=>Math.round(CC_REAL[i]/CC_FLOW*30.4);
/* 這週的量：投票、專輯、MV 播放、愛心、追蹤；播放、愛心、追蹤只有總數，所以每週留一次底 */
function ccHeatSnap(){ try{ if(!isAdminAcct()||(HB_ON&&!HB.pulled)||sbxOn()) return; const H=S.get(K.ccHeat,{})||{}, wk=curWeek(), m=getMShow(); let ch=false; GROUPS.filter(g=>!g.npc&&!isNpcG(g.id)).forEach(g=>{ const o=H[g.id]=H[g.id]||{}, ss=[...m.songs,...(m.ended||[])].filter(s=>s.gid===g.id), n={v:ss.reduce((a,s)=>a+songViews(s),0),l:ss.reduce((a,s)=>a+songMvLikes(s),0),f:gFans(g.id)}, c=o[wk]; if(!c||n.v>c.v+20||n.l>c.l+5||n.f>c.f){ o[wk]={v:Math.max(n.v,(c||{}).v||0),l:Math.max(n.l,(c||{}).l||0),f:Math.max(n.f,(c||{}).f||0)}; ch=true; } const ks=Object.keys(o).sort(); while(ks.length>12) delete o[ks.shift()]; }); if(ch) S.set(K.ccHeat,H); }catch(e){} }
setTimeout(ccHeatSnap,20e3); setInterval(()=>{ if(!document.hidden) ccHeatSnap(); },6*3600e3);
function ccHeat(gid){ const wk0=curWeek(), H=(S.get(K.ccHeat,{})||{})[gid]||{}, V=S.get(MSV2,{})||{}, m=getMShow(), sid=new Set([...m.songs,...(m.ended||[])].filter(s=>s.gid===gid).map(s=>s.id)), sales=S.get(K.sales,[])||[];
  const of=wk=>{ const a=wkDate(wk).getTime(), b=a+7*864e5, p=H[shiftWeek(wk,-1)], c=H[wk]; let v=0; Object.values(V[wk]||{}).forEach(o=>{ for(const k in o) if(sid.has(k)) v+=o[k]; }); const al=sales.filter(x=>x.type==="merch"&&x.gid===gid&&x.ts>=a&&x.ts<b&&/專輯/.test(x.label)).length, d=k=>p&&c?Math.max(0,(c[k]||0)-(p[k]||0)):0; return v*2+al*5+d("v")*.2+d("l")+d("f")*5; };
  const now=of(wk0), old=[1,2,3,4].map(i=>of(shiftWeek(wk0,-i))).filter(x=>x>0); if(old.length<2) return {now,x:null}; return {now,x:now/(old.reduce((a,b)=>a+b,0)/old.length)}; }
/* 出道不到 55 天＝展演廳，55 天體育館，79 天巨蛋，217 天體育場（現實的時間除以流速）。這週熱度是平常 2 倍以上，往上一級 */
function ccSizeNow(gid){ try{ const g=groupOf(gid); if(!g) return 1; if(g.npc||isNpcG(gid)) return 3; const t0=ccDebutTs(gid), d=t0?(Date.now()-t0)/864e5:60; let z=d<ccDays(0)?1:d<ccDays(1)?2:d<ccDays(2)?3:4; const h=ccHeat(gid); if(h.x!=null&&h.x>=2) z++; return Math.max(1,Math.min(4,z)); }catch(e){ return 2; } }
const ccSize=c=>c&&c.size>=1&&c.size<=4?+c.size:c&&(c.tour||c.stop)?Math.max(3,ccSizeNow(c.gid)):ccSizeNow((c||{}).gid);
function ccVenue(c){ const z=ccSize(c); if(c.stop){ try{ const t=tourOf(c.tour), st=t&&t.stops.find(x=>x.id===c.stop); if(st) return laVenue(st.city); }catch(e){} } return CC_VN[z][0]; }

/* ---------- 座位：趴欄 3 位、內場 6 位，先選先贏；同時按到的，晚的那個往後排 ---------- */
function ccSeats(c){ const o=((S.get(K.ccSeat,{})||{})[c.id])||{}, Z=ccZones(ccSize(c)), left={}, out={}; Z.forEach(z=>{ left[z]=CC_Z[z][3]||1e9; }); Object.entries(o).filter(x=>x[1]&&x[1].z).sort((a,b)=>a[1].t-b[1].t).forEach(([u,x])=>{ let i=Math.max(0,Z.indexOf(x.z)); while(i<Z.length-1&&left[Z[i]]<=0) i++; left[Z[i]]--; out[u]=Z[i]; }); return {of:out,left}; }
const ccMySeat=c=>c?(c.demo?ui.ccDemoSeat||"":ccSeats(c).of[myEmail()||"me"]||""):"";
function ccSeatSet(c,z){ if(c.demo){ ui.ccDemoSeat=z; return; } const A=S.get(K.ccSeat,{})||{}; Object.keys(A).forEach(k=>{ if(ccOld(k)) delete A[k]; }); (A[c.id]=A[c.id]||{})[myEmail()||"me"]={z,t:Date.now()}; S.set(K.ccSeat,A); }
function ccSeatTxt(c,z){ const h=strHash(c.id+"|"+(myEmail()||"")), n=CC_Z[z]; return z==="rail"?`BARRICADE · NO. ${pad(1+h%30)}`:`${n[2]}${z==="floor"?" "+"ABC"[h%3]:""} · ROW ${pad(z==="top"?14+h%8:1+h%12)} · SEAT ${pad(1+(h>>3)%30)}`; }
/* 選座位：直接站在場館裡挑，換一區鏡頭就換到那個位置 */
function ccPick(c,after){ const g=groupOf(c.gid), glow=gTheme(c.gid)||GRADS[g.g%GRADS.length][0], sz=ccSize(c), Z=ccZones(sz), cur=ccMySeat(c)||(ccSeats(c).left.floor>0?"floor":"stand"); ui.ccPk={c,after,z:Z.includes(cur)?cur:"up"};
  layer.innerHTML=`<div class="cc3 ccpk" role="dialog" aria-label="選座位" data-glow="${glow}"><div class="cc-3d"></div><i class="cc-shade"></i><header class="cc3-top"><button class="cc3-x" data-a="ccPkX" aria-label="離開"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><div><b>${esc(ccVenue(c))}</b><small id="ccPkV">${CC_VN[sz][1]}</small></div></header><div class="ccpk-b" id="ccPkB"></div></div>`; ccPkPaint(); ccPkView(); }
function ccPkPaint(){ const p=ui.ccPk, b=document.getElementById("ccPkB"); if(!p||!b) return; const sz=ccSize(p.c), Z=ccZones(sz), s=ccSeats(p.c), mine=ccMySeat(p.c), cap=CC_Z[p.z][3], left=Math.max(0,s.left[p.z]), full=cap&&!p.c.demo&&left<=0&&mine!==p.z;
  { const h=layer.querySelector(".ccpk .cc3-top b"), v=document.getElementById("ccPkV"); if(h) h.textContent=ccVenue(p.c); if(v) v.textContent=CC_VN[sz][1]; }
  b.innerHTML=`${p.c.demo?`<nav class="ccpk-s">${[1,2,3,4].map(i=>`<button class="${i===sz?"on":""}" data-a="ccPkS" data-v="${i}">${CC_VN[i][0]}</button>`).join("")}</nav>`:""}<h2>${CC_Z[p.z][0]}</h2><p>${CC_Z[p.z][1]}${cap?`<br>只有 ${cap} 位，${p.c.demo?"先選先贏":mine===p.z?"你已經選到了":full?"已經滿了":`還剩 ${left} 位`}`:""}</p><nav class="ccpk-z">${Z.map(z=>`<button class="${z===p.z?"on":""}" data-a="ccPkZ" data-v="${z}">${CC_Z[z][0]}</button>`).join("")}</nav><button class="ccpk-go" data-a="ccPkOk" ${full?"disabled":""}>${full?"這區滿了":"坐這裡"}</button>`; }
function ccPkView(){ const p=ui.ccPk, box=layer.querySelector(".ccpk"); if(!p||!box) return; const host=box.querySelector(".cc-3d"), k=p.k=Math.random(); if(!C3.gl()) return; loadThree().then(()=>lazy("stage3d")).then(()=>{ if(!box.isConnected||p.k!==k) return; try{ const o=p.st, s=p.st=STG.mount(host,{view:"seat",size:ccSize(p.c),seat:p.z,snap:0}); s.st.col=ccVivid(box.dataset.glow); s.st.col2=ccMix(box.dataset.glow); s.st.en=.7; s.shots(ccShots(p.c.gid,"")); s.onlevel=()=>ccPkView(); if(o) setTimeout(()=>o.destroy(),420); }catch(e){ console.warn("stage3d",e); } }).catch(()=>{}); }
function ccPkEnd(){ const p=ui.ccPk; ui.ccPk=null; if(p&&p.st) p.st.destroy(); layer.innerHTML=""; }

/* ---------- 開一場：歌單、哪些歌要應援 ---------- */
function acOpenCard(mid){ const gid=MEMBERS[mid].group, T=getTracks(), L=ccSongs(gid).filter(s=>T[s.id]&&!T[s.id].nu), songs=L.length?L:[{id:"demo",title:"示範曲"}], set=ui.acSet||[], off=ui.acOff||{}, z=ccSizeNow(gid), all=set.length&&!set.some(x=>off[x]);
  return `<div class="cc3-op"><input id="acTitle" class="cc3-in" placeholder="演唱會名稱" value="${esc(ui.acTitle||"")}">
    ${songs.map(s=>{ const k=set.indexOf(s.id); return `<div class="cc3-sr ${k>=0?"on":""}"><button data-a="acSong" data-v="${s.id}"><em>${k>=0?k+1:""}</em><span>${esc(s.title)}</span></button>${k>=0?`<button class="chb ${off[s.id]?"":"on"}" data-a="acCh" data-v="${s.id}">${off[s.id]?"只聽":"應援"}</button>`:""}</div>`; }).join("")}
    ${set.length>1?`<button class="cc3-all" data-a="acCh" data-v="*">${all?"全部改成只聽":"整場都要應援"}</button>`:""}
    <p class="cc3-vn">場館　<b>${CC_VN[z][0]}</b>　${CC_VN[z][1]}</p>
    <button class="btn btn-main btn-block" data-a="acLater">10 分鐘後開演</button><button class="cc3-tx2" data-a="acNow">現在開演</button></div>`; }
/* ---------- 歌曲和應援（藝人、後台共用） ---------- */
const ccSongs=gid=>{ const m=getMShow(), T=getTracks(); return [...m.songs,...(m.ended||[])].filter(s=>s.gid===gid).concat(Object.keys(T).map(ccXSong).filter(s=>s&&s.gid===gid)); };
const ccSongOk=gid=>isAdminAcct()||(()=>{ const s=session()||{}; return s.role==="artist"&&MEMBERS[s.member]&&MEMBERS[s.member].group===gid; })();
function ccSongsHtml(gid){ if(!ccSongOk(gid)) return ""; const T=getTracks(), L=ccSongs(gid);
  return `<div class="cc3-sg">${L.map(s=>{ const t=T[s.id]&&!T[s.id].nu?T[s.id]:null, n=t&&(t.chant||[]).length; return `<div class="cc3-si"><div><b>${esc(s.title)}</b><small>${!t?"還沒有音樂":!t.bpm?`${fmtDur(t.dur)}　還沒對拍子`:`${fmtDur(t.dur)}　${n?`應援 ${n} 句`:"還沒錄應援，會自動喊團名和名字"}`}</small></div><nav>${!t?`<label>上傳音樂<input type="file" class="cm-file" accept="audio/*,video/*,.mp3,.m4a,.wav,.aac,.mp4,.mov" data-sid="${s.id}"></label>${s.extra?`<button data-a="ccSgM" data-v="${s.id}" aria-label="更多">⋯</button>`:""}`:`${t.bpm?"":`<button data-a="cmTap" data-v="${s.id}">對拍子</button>`}<button data-a="cmChant" data-v="${s.id}">${n?"重錄應援":"錄應援"}</button>${t.bpm?`<button data-a="cmTry" data-v="${s.id}">試玩</button>`:""}<button data-a="ccSgM" data-v="${s.id}" aria-label="更多">⋯</button>`}</nav></div>`; }).join("")}
    <button class="cc3-add" data-a="ccSgA" data-v="${gid}">加一首歌</button></div>`; }
/* 排字（主辦方）：每首歌開場、散場前各可以排一次 */
function ccWords(id){ const c=getConcerts().find(x=>x.id===id); if(!c) return; const g=groupOf(c.gid)||{}, W=c.words||{}, row=(k,l,v)=>`<label><span>${l}</span><input data-k="${k}" maxlength="12" placeholder="不排" value="${esc(v||"")}"></label>`;
  layer.innerHTML=`<div class="t-modal-w btsh" data-a="tCloseLayer"><div class="t-modal at-m ccwd" role="dialog" aria-label="排字" data-a="noop"><header class="at-h"><button data-a="tCloseLayer">取消</button><b>排字</b><button class="ok" data-a="ccWdOk" data-id="${esc(id)}">完成</button></header><div class="ccwd-l">${(c.setlist||[]).map((s,i)=>row(i,`《${esc(trackName(s.sid))}》開場`,W[i])).join("")}${row("end","散場前",W.end!=null?W.end:g.name)}</div></div></div>`; }
function concertMusicHtml(){ const gid=ui.cmGid&&groupOf(ui.cmGid)?ui.cmGid:GROUPS[0].id; return `<section class="card studio"><div class="foc-cfg-h"><h3>歌曲和應援</h3></div><div class="chips wrap">${GROUPS.filter(x=>!x.npc).map(x=>`<button class="chip ${x.id===gid?"on":""}" data-a="cmGroup" data-v="${x.id}">${esc(x.name)}</button>`).join("")}</div>${ccSongsHtml(gid)}<div class="ls-btns"><button class="btn btn-soft" data-a="cmTry" data-v="demo">試玩示範曲</button><button class="btn btn-soft" data-a="sndTest" data-v="">聲音測試</button></div></section>`; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a, v=t.dataset.v, p=ui.ccPk;
  if(a==="ccSeat"){ const c=getConcerts().find(x=>x.id===t.dataset.id); if(c&&(!c.stop||myTix()[c.stop])) ccPick(c,null); }
  else if(a==="ccPkZ"&&p){ if(p.z===v) return; p.z=v; ccPkPaint(); ccPkView(); }
  else if(a==="ccPkS"&&p){ p.c.size=+v; if(ui.lsDemo) ui.lsDemo.size=+v; if(!ccZones(v).includes(p.z)) p.z="up"; ccPkPaint(); ccPkView(); }
  else if(a==="ccPkX"&&p){ const d=p.c.demo; ccPkEnd(); if(d) ui.lsDemo=null; render(); }
  else if(a==="ccPkOk"&&p){ const z=p.z, c=p.c, f=p.after; if(!c.demo&&CC_Z[z][3]&&ccSeats(c).left[z]<=0&&ccMySeat(c)!==z){ toast("這區剛剛滿了"); ccPkPaint(); return; } if(ccMySeat(c)!==z||c.demo) ccSeatSet(c,z); ccPkEnd(); if(f) f(); else { render(); toast("座位選好了"); } }
  else if(a==="ccWd"&&isAdminAcct()) ccWords(t.dataset.id);
  else if(a==="ccWdOk"&&isAdminAcct()){ const L=S.get(K.concerts,[]), c=L.find(x=>x.id===t.dataset.id); if(!c) return; const W={}; layer.querySelectorAll(".ccwd input").forEach(i=>{ const x=i.value.trim().slice(0,12); if(x||i.dataset.k==="end") W[i.dataset.k]=x; }); c.words=W; saveConcerts(L); layer.innerHTML=""; lsRerender(); toast("排字排好了"); }
  else if(a==="ccSz"&&isAdminAcct()){ const L=S.get(K.concerts,[]), c=L.find(x=>x.id===t.dataset.id); if(!c) return; c.size=ccSize(c)%4+1; saveConcerts(L); lsRerender(); }
  else if(a==="ccSgA"&&ccSongOk(v)) askText("加一首歌","",{ph:"歌名",max:40,ok:"加入"}).then(n=>{ n=(n||"").trim(); if(!n) return; if(!isAdminAcct()&&banBlock(n)) return; const id="x"+Date.now(); const T=getTracks(); T[id]={x:{gid:v,title:n},name:n,dur:0,bpm:null,offset:0,chant:[],nu:1}; S.set(K.tracks,T); lsRerender(); });
  else if(a==="ccSgM"){ const T=getTracks(), s=songOf(v), x=T[v]; if(!s||!x||!ccSongOk(s.gid)) return; tieModal(esc(s.title),x.bpm?`一分鐘 ${x.bpm} 拍`:"",`<button class="t-mbtn" data-a="cmTap" data-v="${v}">重新對拍子</button><button class="t-mbtn" data-a="secOpen" data-v="${v}">燈光段落</button><label class="t-mbtn" style="display:grid;place-items:center">換一個音樂檔<input type="file" class="cm-file" hidden accept="audio/*,video/*,.mp3,.m4a,.wav,.aac,.mp4,.mov" data-sid="${v}"></label>${x.x?`<button class="t-mbtn danger" data-a="ccSgD" data-v="${v}">刪掉這首</button>`:""}<button class="t-mbtn" data-a="tCloseLayer">取消</button>`); }
  else if(a==="ccSgD"){ const T=getTracks(), x=T[v]; if(!x||!x.x||!ccSongOk(x.x.gid)) return; layer.innerHTML=""; ask(`刪掉《${esc(x.x.title)}》？音樂和應援會一起刪。`,()=>{ const T2=getTracks(); delete T2[v]; S.set(K.tracks,T2); ui.acSet=(ui.acSet||[]).filter(y=>y!==v); lsRerender(); },{title:"刪掉這首歌",ok:"刪掉"}); } });
