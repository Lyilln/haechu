/* =========================================================
   12/7 現場簽售（PHOTO TIME）：開簽售時選「現場」
   ・報名、抽籤、接力、時間到換人、簽名專輯 全部跟視訊簽售一樣
   ・輪到的時候畫面是 3D 會場：鏡頭從台上看觀眾席，輪到的粉絲變紫色、頭上冒泡泡說想看什麼造型
   ・粉絲：從造型間挑一個「想看」送出；藝人：選造型 → 接受拍照，選對 → 粉絲拿到一張照片（跟簽名專輯一起）
   ・3D 用 vendor/three-r128（loadThree），只有進現場簽售才載入；舊 iPhone 關陰影、降解析度
   ========================================================= */
const FSL_P=[["dog","🐶","小狗髮箍"],["bow","🎀","粉色蝴蝶結"],["cat","🐱","貓耳髮箍"],["glass","👓","銀框眼鏡"],["beret","👒","貝雷帽"],["uni","👔","學生制服"],["jacket","🧥","皮外套"],["chef","🧑‍🍳","廚師服"]];
const fslOf=k=>FSL_P.find(x=>x[0]===k)||null;
const FSL_SAY=[p=>`姐姐～戴一下${p}！`,p=>`想拍${p}！可以嗎？`,p=>`${p}拜託啦，鏡頭準備好了！`,p=>`可以換一下${p}嗎？`];
const fslKey=(fk,mid)=>fk+"|"+mid;
/* 粉絲想看的造型：粉絲自己送的；示範／虛擬粉絲自動給一個 */
function fslReq(ev,fk,mid,i){ const x=[...fsPairMsgs(ev,fk,mid)].reverse().find(y=>y.kind==="prq"); if(x) return {p:x.p,t:x.text};
  if(/^demo:/.test(fk)){ const p=FSL_P[strHash(ev.id+fk+mid)%FSL_P.length]; return {p:p[0],t:FSL_SAY[strHash(fk+i)%FSL_SAY.length](p[2])}; } return null; }
const fslShots=(ev,mid)=>Object.entries(ev.lph||{}).filter(([k,v])=>v&&v.ok&&k.endsWith("|"+mid)).length;
function fslPhoto(ev,mid,p,big){ const ph=PCI["fsl|"+mid+"|"+p]||fsArtPh(mid), o=fslOf(p)||["","",""], m=MEMBERS[mid];
  return `<div class="fsl-ph${big?" big":""}"><span ${ph?`style="background-image:url('${esc(ph)}')"`:`style="background:${grad((m||{}).g||0)}"`}></span>${PCI["fsl|"+mid+"|"+p]?"":`<i>${o[1]}</i>`}<small>${esc(artName(mid,"feed"))}・${esc(o[2])}</small></div>`; }
/* 粉絲那邊：這場拿到的照片（結束畫面用） */
function fslMine(ev){ const L=Object.entries(ev.lph||{}).filter(([k,v])=>v&&v.ok&&k.startsWith(FS_ME+"|")); return L.length?`<div class="fsl-mine">${L.map(([k,v])=>fslPhoto(ev,k.split("|")[1],v.p)).join("")}</div>`:""; }

function fslBubHtml(ev,s,mid,i,desk){ const key=fslKey(s.fk,mid), ph=(ev.lph||{})[key], r=fslReq(ev,s.fk,mid,i), nm=desk?s.name||"粉絲":"你";
  if(ph) return `<div class="h"><span>${esc(desk?nm:artName(mid,"feed"))}</span></div><p>${ph.ok?(desk?"謝謝！我會好好珍藏的！":`換好${esc((fslOf(ph.p)||["","",""])[2])}了！拍吧～`):(desk?"欸…不是這個啦……":"咦？好像換錯了……")}</p>`;
  if(!r) return desk?`<div class="h"><span>${esc(nm)}</span></div><p>還在想要看什麼造型……</p>`:"";
  const left=fsLeft(ev), tot=fsSec(ev);
  return `<div class="h"><span>${esc(nm)}</span>${desk?left+"s":""}</div><p>${esc(r.t||"")}</p><small>${desk?"選好造型，再接受拍照":"等藝人換造型"}</small><i class="bar" style="width:${Math.round(left/tot*100)}%"></i>`; }

function fslPanHtml(ev,s,mid,i,desk){ const key=fslKey(s.fk,mid), ph=(ev.lph||{})[key], r=fslReq(ev,s.fk,mid,i), pk=ui.fslPk;
  const sign=ev.signed[fsSignKey(ev,s)], n=sign&&sign.sigs?Object.keys(sign.sigs).length:0, need=ev.type==="solo"?1:(ev.members||[]).length;
  const alb=`<button class="fsx-albt fsl-alb" ${desk?`data-a="fsPad" data-v="${ev.id}"`:""} aria-label="簽名專輯"><span class="fsx-albw" id="fsAlbT">${fsAlbum(ev,sign,{sm:true,fan:!desk,to:fsToOf(s)})}</span><small id="fsAlbN">${n}/${need} 簽名</small></button>`;
  if(ph) return `<div class="fsl-res">${ph.ok?fslPhoto(ev,mid,ph.p):`<b class="fsl-x">沒拍到</b>`}<div><b>${ph.ok?(desk?"拍好了，照片給粉絲了":"拍到照片了！"):(desk?"選錯造型了":"藝人換錯造型了")}</b><small>${ph.ok?(desk?"可以繼續聊天、簽名":"結束後跟簽名專輯一起收進 ME"):"簽名專輯還是拿得到"}</small></div></div><div class="fsl-ft">${alb}${desk?`<button class="fsl-go" data-a="fsPad" data-v="${ev.id}">簽名</button>`:""}</div>`;
  if(desk) return `<div class="fsl-h"><span>STYLING ROOM / 選擇造型</span>${r?"粉絲在等你":"等粉絲說想看什麼"}</div>
    <div class="fsl-g">${FSL_P.map(([k,e,t],j)=>`<button class="${pk===k?"pk":""}" data-a="fslPk" data-k="${k}"><em>${j+1}</em><i>${e}</i><small>${t}</small></button>`).join("")}</div>
    <div class="fsl-ft">${alb}<button class="fsl-go" data-a="fslShot" data-v="${ev.id}" ${pk&&r?"":"disabled"}>接受拍照</button></div>`;
  if(r) return `<div class="fsl-res"><span class="fsl-big">${(fslOf(r.p)||["","✨"])[1]}</span><div><b>你想看：${esc((fslOf(r.p)||["","",""])[2])}</b><small>等 ${esc(artName(mid,"feed"))} 換造型拍照</small></div></div><div class="fsl-ft">${alb}</div>`;
  return `<div class="fsl-h"><span>想看什麼造型？</span>點一個送出</div>
    <div class="fsl-g">${FSL_P.map(([k,e,t],j)=>`<button data-a="fslAsk" data-v="${ev.id}" data-k="${k}"><em>${j+1}</em><i>${e}</i><small>${t}</small></button>`).join("")}</div><div class="fsl-ft">${alb}</div>`; }

function fslView(ev,{desk,i,s,mid}){ const N=(ev.slots||[]).length, L=fsSubMsgs(ev,s.fk,mid), last=L[L.length-1], g=groupOf(ev.group);
  setTimeout(()=>fsl3Mount(ev,i,desk,mid),0);
  return `<div class="fs-room ${desk?"desk":""} fsx fsl dk-keep-fsx" data-fs="${ev.id}" data-fk="${esc(s.fk)}" data-mid="${mid}" data-i="${i}" data-sub="${last?last.ts+":"+(last.zh?1:0):""}">
    <div class="fsl-3d" id="fsl3d"></div><i class="fsl-fl"></i>
    <header class="fsl-top"><button class="fsx-back" data-a="fsLeave" aria-label="離開">${I.back}</button><div class="fsl-tt"><b>${esc(g?g.name:"")}</b><small>FAN SIGN · PHOTO TIME</small></div><span class="sp"></span><div class="fsl-pill">${String(i+1).padStart(2,"0")} / ${String(N).padStart(2,"0")}・${fslShots(ev,mid)} 張<span class="fsl-tm" id="fsTimer" hidden></span></div></header>
    <div class="fsl-hud"><span><i></i>${desk?`${s.special?"⭐ 特別粉絲・":""}${esc(s.name||"")}`:`正在跟 ${esc(artName(mid,"feed"))} 簽售`}</span><button data-a="fslReset">視角歸位</button></div>
    ${desk&&ev.toSign?`<div class="fsl-to">To. ${esc(fsToOf(s))}</div>`:""}
    <div class="fsl-bub" id="fslBub">${fslBubHtml(ev,s,mid,i,desk)}</div>
    <div class="fsl-bot"><div class="fsx-sub fsl-sub" id="fsSub">${last?`<div class="fsx-ln">${fsSubHtml(ev,last,s.name||"")}</div>`:""}</div>
    <form class="fsx-in fsl-in" id="fsForm"><label class="fsx-inb"><textarea rows="1" id="fsIn" autocomplete="off" placeholder="${desk?"跟粉絲說句話":"跟藝人說句話"}" aria-label="輸入訊息"></textarea></label><button type="submit" id="fsSend" class="fsx-send" aria-label="送出">${TI.send}</button></form>
    <div class="fsl-pan" id="fslPan">${fslPanHtml(ev,s,mid,i,desk)}</div></div></div>`; }

/* 還沒輪到：坐在自己位子上，台上是現在在簽的成員；不讀秒 */
function fslWait(ev,{i,n}){ const g=groupOf(ev.group), mid=(fsPipe(ev)?ev.members[0]:fsTalking(ev))||ev.members[0];
  setTimeout(()=>fsl3Mount(ev,i,false,mid),0);
  return `<div class="fs-room fsx fsl dk-keep-fsx" data-fs="${ev.id}">
    <div class="fsl-3d" id="fsl3d"></div>
    <header class="fsl-top"><button class="fsx-back" data-a="fsLeave" aria-label="返回">${I.back}</button><div class="fsl-tt"><b>${esc(g?g.name:"")}</b><small>FAN SIGN · PHOTO TIME</small></div><span class="sp"></span><div class="fsl-pill">你的座位・第 ${i+1} 號</div></header>
    <div class="fsl-hud"><span><i></i>已入座・${n>0?`前面還有 ${n} 位`:"下一位就是你"}</span><button data-a="fslReset">視角歸位</button></div>
    <div class="fsl-bot"><div class="fsl-pan"><div class="fsl-res"><div><b>坐好了，等輪到你</b><small>輪到你時可以選想看的造型，請${esc(artName(mid,"feed"))}換給你拍${ev.toSign?`・To 簽：${esc(fsToOf(ev.slots[i]))}`:""}</small></div></div></div></div></div>`; }

/* 泡泡、造型間：有變才重畫；示範：粉絲送出後藝人自己拍 */
setInterval(()=>{ const room=document.querySelector(".fsl[data-fk]"); if(!room) return; const ev=fsGet(room.dataset.fs); if(!ev||ev.status!=="live") return;
  const fk=room.dataset.fk, mid=room.dataset.mid, i=+room.dataset.i, desk=room.classList.contains("desk"), s=(ev.slots||[])[i]; if(!s) return;
  const b=document.getElementById("fslBub"); if(b){ const h=fslBubHtml(ev,s,mid,i,desk); if(b.dataset.h!==h){ b.dataset.h=h; b.innerHTML=h; b.classList.toggle("off",!h); } }
  const ph=(ev.lph||{})[fslKey(fk,mid)], r=fslReq(ev,fk,mid,i), sig=[r?r.p:"",ph?ph.p+ph.ok:"",ui.fslPk||"",(ev.signed[fsSignKey(ev,s)]||{}).ts||0].join(":"), p=document.getElementById("fslPan");
  if(p&&p.dataset.sig!==sig){ const was=p.dataset.sig; p.dataset.sig=sig; if(was!=null) p.innerHTML=fslPanHtml(ev,s,mid,i,desk); if(ph&&was!=null&&!was.split(":")[1]) fslFlash(ph.ok); }
  if(F3) F3.shot(ph||{});
  if(ev.demo&&!desk&&r&&!ph){ const x=[...fsPairMsgs(ev,fk,mid)].reverse().find(y=>y.kind==="prq"); if(x&&Date.now()-x.ts>2500){ const e2=fsGet(ev.id); (e2.lph=e2.lph||{})[fslKey(fk,mid)]={p:r.p,ok:true,ts:Date.now()}; fsSave(e2); } }
},400);
function fslFlash(ok){ const f=document.querySelector(".fsl-fl"); if(!f) return; f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); if(ok){ try{ confetti(innerWidth/2,innerHeight*.35); }catch(e){} } }

document.addEventListener("click",e=>{ const t=e.target.closest('[data-a="fslPk"],[data-a="fslShot"],[data-a="fslAsk"],[data-a="fslReset"]'); if(!t) return; e.stopPropagation();
  const a=t.dataset.a, room=document.querySelector(".fsl[data-fk]"); if(!room) return;
  if(a==="fslReset"){ if(F3) F3.yaw=0; return; }
  const ev=fsGet(room.dataset.fs); if(!ev||ev.status!=="live") return; const fk=room.dataset.fk, mid=room.dataset.mid, i=+room.dataset.i, key=fslKey(fk,mid);
  if(a==="fslPk"){ ui.fslPk=t.dataset.k; return; }
  if(a==="fslAsk"){ const p=fslOf(t.dataset.k); if(!p||fslReq(ev,fk,mid,i)) return; fsSay(ev.id,FS_ME,"fan",FSL_SAY[strHash(ev.id+mid)%FSL_SAY.length](p[2]),mid,{kind:"prq",p:p[0]}); return; }
  if(a==="fslShot"){ const r=fslReq(ev,fk,mid,i); if(!r||!ui.fslPk||(ev.lph||{})[key]) return; const e2=fsGet(ev.id); (e2.lph=e2.lph||{})[key]={p:ui.fslPk,ok:ui.fslPk===r.p,ts:Date.now()}; ui.fslPk=null; fsSave(e2); }
},true);

/* ---------- 3D 會場 ---------- */
let F3=null;
function fsl3Mount(ev,i,desk,mid){ const h=document.getElementById("fsl3d"); if(!h) return;
  loadThree().then(()=>{ if(!h.isConnected) return; if(!F3) F3=fsl3Build(); F3.ev=ev.id; F3.mode(!desk,mid); F3.shot(((ev.lph||{})[fslKey((ev.slots[i]||{}).fk,mid)]||{})); if(F3.bn!==ev.group){ F3.bn=ev.group; const g=groupOf(ev.group); F3.board(g?g.name:""); } F3.focus(fsl3Seat(ev,i)); if(F3.R.domElement.parentNode!==h){ h.appendChild(F3.R.domElement); F3.size(); F3.yaw=0; } F3.run(); }).catch(()=>{ h.classList.add("no3d"); }); }
function fsl3Seat(ev,i){ if(!F3) return 0; const n=F3.fans.length, P=j=>F3.fans[j].gp.position, o=F3.fans.map((_,j)=>j).sort((a,b)=>(P(b).z-P(a).z)||(strHash(ev.id+":"+a)-strHash(ev.id+":"+b)));   /* 中籤的粉絲坐前排 */ return o[i%n]; }
function fsl3Build(){ const T=THREE, lo=/OS 1[0-5]_/.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=2;
  const R=new T.WebGLRenderer({antialias:!lo}); R.setPixelRatio(Math.min(devicePixelRatio||1,lo?1.5:2)); R.shadowMap.enabled=!lo; R.domElement.className="fsl-cv";
  const sc=new T.Scene(); sc.background=new T.Color(0xeee8f2); sc.fog=new T.Fog(0xeee8f2,22,40);
  const cam=new T.PerspectiveCamera(58,1,.1,100);
  sc.add(new T.HemisphereLight(0xffffff,0xd9d0e2,.95)); const dl=new T.DirectionalLight(0xffffff,.55); dl.position.set(2,14,8); dl.castShadow=!lo; dl.shadow.mapSize.set(1024,1024); Object.assign(dl.shadow.camera,{left:-14,right:14,top:14,bottom:-14}); sc.add(dl);
  const M=(c,ro=.8,me=0)=>new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me});
  const fl=new T.Mesh(new T.PlaneGeometry(60,60),M(0xebe5ef)); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; sc.add(fl);
  const ai=new T.Mesh(new T.PlaneGeometry(1.5,26),M(0xe8bfd2)); ai.rotation.x=-Math.PI/2; ai.position.set(0,.01,-1); ai.receiveShadow=true; sc.add(ai);
  const wall=new T.Mesh(new T.PlaneGeometry(50,16),M(0xf3eff6)); wall.position.set(0,8,-13); sc.add(wall);
  const bc=document.createElement("canvas"); bc.width=1400; bc.height=640; const bd=new T.Mesh(new T.PlaneGeometry(8.4,3.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(bc)})); bd.position.set(0,4.3,-12.9); sc.add(bd);
  const board=name=>{ const g=bc.getContext("2d"); g.fillStyle="#f7f4f9"; g.fillRect(0,0,1400,640); g.strokeStyle="#d6cadf"; g.lineWidth=6; g.strokeRect(6,6,1388,628); g.fillStyle="#9b8aa9"; g.textAlign="center";
    const nm=String(name||"").toUpperCase().split("").join(" "); let fs=150; g.font=`300 ${fs}px Georgia,serif`; while(g.measureText(nm).width>1250&&fs>40){ fs-=10; g.font=`300 ${fs}px Georgia,serif`; } g.fillText(nm,700,300);
    g.font="400 58px Georgia,serif"; g.fillText("FAN SIGN  /  PHOTO TIME",700,420); bd.material.map.needsUpdate=true; };
  const dark=M(0x2e2a33,.5,.3);
  [6.2,5.8].forEach(y=>{ const b=new T.Mesh(new T.BoxGeometry(26,.09,.09),dark); b.position.set(0,y,-1); sc.add(b); });
  for(let x=-13;x<13;x+=.55){ const d=new T.Mesh(new T.BoxGeometry(.04,.45,.04),dark); d.position.set(x,6,-1); d.rotation.z=.9; sc.add(d); }
  [-7.5,-4.5,-1.5,1.5,4.5,7.5].forEach(x=>{ const st=new T.Mesh(new T.CylinderGeometry(.03,.03,.5),dark); st.position.set(x,5.55,-1); sc.add(st); const l=new T.Mesh(new T.CylinderGeometry(.12,.17,.34,16),dark); l.position.set(x,5.15,-1); l.rotation.x=.35; sc.add(l); });
  [-9.5,9.5].forEach(x=>{ const s1=new T.Mesh(new T.BoxGeometry(.9,1.4,.8),M(0x2b2830,.6)); s1.position.set(x,2.3,-4); sc.add(s1); const p=new T.Mesh(new T.CylinderGeometry(.04,.04,1.6),dark); p.position.set(x,.8,-4); sc.add(p);
    for(let k=0;k<2;k++){ const c=new T.Mesh(new T.CylinderGeometry(.22,.22,.05,16),M(0x555058,.4)); c.rotation.x=Math.PI/2; c.position.set(x,2.65-k*.6,-3.58); sc.add(c); } });
  const skin=M(0xa4567a,.85), seatM=M(0xb7b2bd,.5,.2), frame=M(0x6f6b75,.4,.6), camM=M(0x1e1c22,.45,.2), lensM=M(0x3a3940,.2,.5), gl=M(0x9c9aa5,.1,.6), hi=new T.MeshStandardMaterial({color:0x8843FB,emissive:0x7a3cff,emissiveIntensity:.55,roughness:.6});
  const G={seat:new T.BoxGeometry(.8,.1,.75),back:new T.BoxGeometry(.8,.85,.08),leg:new T.CylinderGeometry(.025,.025,.62,6),body:new T.CylinderGeometry(.27,.27,.42,14),cap:new T.SphereGeometry(.27,14,10),head:new T.SphereGeometry(.23,16,12),hair:new T.SphereGeometry(.245,16,12,0,Math.PI*2,0,1.5),thigh:new T.BoxGeometry(.3,.62,.3),arm:new T.CylinderGeometry(.07,.07,.42,8),cam:new T.BoxGeometry(.42,.3,.22),lens:new T.CylinderGeometry(.1,.11,.2,14),gls:new T.CircleGeometry(.075,14)};
  const fans=[];
  const fan=(x,z)=>{ const gp=new T.Group(), skinParts=[], S=(geo,m,px,py,pz,sk)=>{ const k=new T.Mesh(geo,m); k.position.set(px,py,pz); k.castShadow=!lo; gp.add(k); if(sk) skinParts.push(k); return k; };
    S(G.seat,seatM,0,.62,0); S(G.back,seatM,0,1.1,-.38); [[-.36,.33],[.36,.33],[-.36,-.33],[.36,-.33]].forEach(([a,b])=>S(G.leg,frame,a,.31,b));
    S(G.body,skin,0,1.18,-.05,1); S(G.cap,skin,0,1.39,-.05,1); S(G.cap,skin,0,.97,-.05,1); S(G.head,skin,0,1.82,0,1); S(G.hair,skin,0,1.86,-.03,1); S(G.thigh,skin,0,.72,.3,1);
    [-1,1].forEach(sd=>{ const a=S(G.arm,skin,sd*.27,1.42,.2,1); a.rotation.x=-1.1; a.rotation.z=sd*.35; });
    S(G.cam,camM,0,1.78,.36); S(G.lens,lensM,0,1.76,.55).rotation.x=Math.PI/2; S(G.gls,gl,0,1.76,.651);
    gp.position.set(x,0,z); sc.add(gp); fans.push({gp,skinParts}); };
  [-11,-9.4,-7.8,-6.2,-4.6,-3,-1.4].forEach((z,r)=>{ for(const sd of [-1,1]) for(let i=0;i<5;i++) fan(sd*(1.25+i*1.05)+(r%2?.5:0),z); });   /* 前後排錯開，才看得到台上 */
  /* 舞台（粉絲往前看到的）：台子、簽名桌、藝人立牌、後面背板 */
  const stage=new T.Group(); sc.add(stage);
  const pf=new T.Mesh(new T.BoxGeometry(12,1,3.4),M(0xf6f2f8,.6)); pf.position.set(0,.5,4.6); pf.receiveShadow=true; stage.add(pf);
  const tb=new T.Mesh(new T.BoxGeometry(4.2,.75,.9),M(0xffffff,.5)); tb.position.set(0,1.38,3.7); tb.castShadow=!lo; stage.add(tb);
  const cl=new T.Mesh(new T.BoxGeometry(4.3,.7,.02),M(0xe8bfd2,.8)); cl.position.set(0,1.3,3.24); stage.add(cl);
  const bk=new T.Group(); sc.add(bk); const wall2=new T.Mesh(new T.PlaneGeometry(30,12),M(0xf3eff6)); wall2.rotation.y=Math.PI; wall2.position.set(0,6,7.2); bk.add(wall2);
  /* 大螢幕：放藝人的特寫照片（真的簽售會台上的人遠，後面大螢幕放攝影機特寫） */
  const scrF=new T.Mesh(new T.BoxGeometry(6.3,3.75,.2),M(0x1d1a22,.4,.3)); scrF.position.set(0,4.55,7.05); bk.add(scrF);
  const scrM=new T.MeshBasicMaterial({color:0xffffff}), scr=new T.Mesh(new T.PlaneGeometry(6,3.4),scrM); scr.rotation.y=Math.PI; scr.position.set(0,4.55,6.94); bk.add(scr);
  const tag=new T.Mesh(new T.PlaneGeometry(4.2,.55),new T.MeshBasicMaterial({transparent:true})); tag.rotation.y=Math.PI; tag.position.set(0,2.42,6.95); bk.add(tag);
  /* 台上的藝人：跟粉絲同一個風格的小人，衣服是代表色，會呼吸、揮手，換好造型頭上真的戴著 */
  const idol=new T.Group(); idol.position.set(0,1,4.25); idol.rotation.y=Math.PI; stage.add(idol);
  const outM=M(0x8843FB,.7), skinI=M(0xf2d3c4,.8), hairM=M(0x2a2024,.7);
  const I3=(geo,m,x,y,z,par)=>{ const k=new T.Mesh(geo,m); k.position.set(x,y,z); k.castShadow=!lo; (par||idol).add(k); return k; };
  I3(new T.CylinderGeometry(.2,.42,1,16),outM,0,.5,0); const torso=I3(new T.CylinderGeometry(.2,.22,.5,16),outM,0,1.2,0);
  I3(new T.CylinderGeometry(.06,.06,.12,8),skinI,0,1.5,0);
  const headG=new T.Group(); headG.position.set(0,1.78,0); idol.add(headG);
  I3(new T.SphereGeometry(.27,24,18),skinI,0,0,0,headG);
  I3(new T.SphereGeometry(.29,24,18,0,Math.PI*2,0,1.35),hairM,0,.04,-.02,headG);
  const back=I3(new T.CylinderGeometry(.27,.3,.75,20,1,true,Math.PI*.5,Math.PI),hairM,0,-.26,-.04,headG); back.material=hairM.clone(); back.material.side=T.DoubleSide;
  const fcv=document.createElement("canvas"); fcv.width=fcv.height=256; { const g=fcv.getContext("2d"); g.fillStyle="#2a1d22"; [[88,128],[168,128]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,15,20,0,0,7); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.arc(x+5,y-7,5,0,7); g.fill(); g.fillStyle="#2a1d22"; });
    g.fillStyle="rgba(255,120,150,.45)"; [[66,168],[190,168]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,20,10,0,0,7); g.fill(); }); g.strokeStyle="#b04a5f"; g.lineWidth=6; g.lineCap="round"; g.beginPath(); g.arc(128,172,16,.2,Math.PI-.2); g.stroke(); }
  const face=new T.Mesh(new T.PlaneGeometry(.36,.36),new T.MeshBasicMaterial({map:new T.CanvasTexture(fcv),transparent:true})); face.position.set(0,-.02,.268); headG.add(face);
  const armL=new T.Group(), armR=new T.Group(); armL.position.set(-.24,1.4,0); armR.position.set(.24,1.4,0); idol.add(armL,armR);
  [armL,armR].forEach(a=>{ I3(new T.CylinderGeometry(.055,.05,.5,8),outM,0,-.25,0,a); I3(new T.SphereGeometry(.055,8,6),skinI,0,-.52,0,a); }); armL.rotation.z=-.15; armR.rotation.z=.15;
  const pcv=document.createElement("canvas"); pcv.width=pcv.height=256; const prop=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(pcv),transparent:true})); prop.scale.set(.42,.42,1); prop.position.set(0,.36,.05); prop.visible=false; headG.add(prop);
  const artTex=mid=>{ const m=MEMBERS[mid]||{}, url=fsArtPh(mid), c=document.createElement("canvas"); c.width=960; c.height=544; const g=c.getContext("2d");
    try{ const col=wkCols(m.group,gTheme(m.group))[0]; outM.color.set(col); }catch(e){}
    const tc=document.createElement("canvas"); tc.width=840; tc.height=110; const tg=tc.getContext("2d"); tg.fillStyle="#9b8aa9"; tg.textAlign="center"; tg.font="300 64px Georgia,serif"; tg.fillText(String(artName(mid,"feed")||m.name||"").toUpperCase().split("").join(" "),420,78); if(tag.material.map) tag.material.map.dispose(); tag.material.map=new T.CanvasTexture(tc); tag.material.needsUpdate=true;
    const draw=img=>{ g.fillStyle="#2a2233"; g.fillRect(0,0,960,544);
      if(img){ const r=Math.max(960/img.width,544/img.height), w=img.width*r, h=img.height*r; g.drawImage(img,(960-w)/2,Math.min(0,(544-h)*.25),w,h); }
      else { const gr=g.createLinearGradient(0,0,960,544); gr.addColorStop(0,"#c9b6e4"); gr.addColorStop(1,"#f3c6d8"); g.fillStyle=gr; g.fillRect(0,0,960,544); g.fillStyle="#fff"; g.textAlign="center"; g.font="700 72px -apple-system,sans-serif"; g.fillText(String(artName(mid,"feed")||""),480,300); }
      g.fillStyle="rgba(255,60,80,.9)"; g.beginPath(); g.arc(44,44,11,0,7); g.fill(); g.fillStyle="#fff"; g.font="700 26px -apple-system,sans-serif"; g.textAlign="left"; g.fillText("LIVE",64,53);
      if(scrM.map) scrM.map.dispose(); scrM.map=new T.CanvasTexture(c); scrM.needsUpdate=true; };
    draw(null); if(url){ const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>{ try{ draw(im); }catch(e){} }; im.src=url; } };
  const ring=new T.Mesh(new T.TorusGeometry(.6,.08,8,32),new T.MeshBasicMaterial({color:0x8843FB})); ring.rotation.x=Math.PI/2; sc.add(ring);
  const F={R,sc,cam,fans,yaw:0,seat:-1,tx:0,raf:0,ev:"",fp:false,am:"",
    mode(fp,mid){ F.fp=fp; F.fans.forEach((f,k)=>f.gp.visible=!(fp&&k===F.seat)); idol.visible=bk.visible=fp; ring.visible=!fp; if(mid&&F.am!==mid){ F.am=mid; artTex(mid); } },
    shot(ph){ const k=ph&&ph.ok?ph.p:""; if(F.pk===k) return; F.pk=k; prop.visible=!!k; if(k){ const g=pcv.getContext("2d"); g.clearRect(0,0,256,256); g.font="190px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText((fslOf(k)||["",""])[1],128,140); prop.material.map.needsUpdate=true; } },
    size(){ const c=R.domElement.parentNode; if(!c) return; const w=c.clientWidth||innerWidth, h=c.clientHeight||innerHeight; R.setSize(w,h); cam.aspect=w/h; cam.setViewOffset(w,h,0,h*.1,w,h); cam.updateProjectionMatrix(); },
    focus(k){ if(F.seat===k) return; if(F.seat>=0){ F.fans[F.seat].skinParts.forEach(m=>m.material=skin); F.fans[F.seat].gp.visible=true; } F.seat=k; if(F.fp&&F.fans[k]) F.fans[k].gp.visible=false; const f=F.fans[k]; if(!f) return; f.skinParts.forEach(m=>m.material=hi); ring.position.set(f.gp.position.x,.03,f.gp.position.z); },
    run(){ if(F.raf) return; const tick=()=>{ F.raf=0; const cv=R.domElement; if(!cv.isConnected) return;
      const f=F.fans[F.seat], fx=f?f.gp.position.x:0; F.tx+=(fx*.55-F.tx)*.06;
      if(F.fp&&f){ const p=f.gp.position; const y0=Math.atan2(-p.x,4.4-p.z)+F.yaw; cam.position.set(p.x,2.05,p.z+.1); cam.lookAt(p.x+Math.sin(y0)*10,2.3,p.z+.1+Math.cos(y0)*10); }   /* 粉絲：坐在自己位子上往台上看，拖曳可以轉頭看四周 */
      else { const p=f?f.gp.position:{x:0,z:-4}, y0=Math.atan2(p.x,p.z-4.25)+F.yaw; cam.position.set(0,2.85,4.3); cam.lookAt(Math.sin(y0)*10,1.15,4.3+Math.cos(y0)*10); }   /* 12/7 藝人：站在台上自己的位置往台下看（不是從觀眾席後面看） */
      if(F.fp){ const t=performance.now()/1000; torso.scale.y=1+Math.sin(t*2)*.02; headG.position.y=1.78+Math.sin(t*2)*.01; armR.rotation.z=F.pk?2.6+Math.sin(t*6)*.25:.15+Math.sin(t*1.3)*.05; armL.rotation.z=-.15-Math.sin(t*1.3)*.05; idol.rotation.y=Math.PI+Math.sin(t*.5)*.12; }
      R.render(sc,cam);
      const b=document.getElementById("fslBub"); if(b&&f){ const v=F.fp?new T.Vector3(0,3.4,4.25):f.gp.position.clone(); if(!F.fp) v.y=2.3; v.project(cam); b.style.visibility=v.z<1?"":"hidden"; const w=cv.clientWidth, h=cv.clientHeight, px=(v.x+1)/2*w, py=(1-v.y)/2*h, bw=b.offsetWidth||230, l=Math.max(10,Math.min(w-bw-10,px-bw*.4));
        b.style.left=l+"px"; b.style.top=Math.max(110,py-(b.offsetHeight||80)-14)+"px"; b.style.setProperty("--ax",Math.max(14,Math.min(bw-24,px-l-6))+"px"); }
      F.raf=requestAnimationFrame(tick); }; F.raf=requestAnimationFrame(tick); } };
  /* 手指拖動轉視角 */
  let dx=null; const cv=R.domElement; cv.style.touchAction="none";
  cv.addEventListener("pointerdown",e=>{ dx=e.clientX; }); cv.addEventListener("pointermove",e=>{ if(dx==null) return; F.yaw=F.fp?F.yaw-(e.clientX-dx)*.006:Math.max(-1,Math.min(1,F.yaw+(e.clientX-dx)*.005)); dx=e.clientX; });
  ["pointerup","pointercancel","pointerleave"].forEach(k=>cv.addEventListener(k,()=>{ dx=null; }));
  addEventListener("resize",()=>F.size());
  F.board=board; return F; }
