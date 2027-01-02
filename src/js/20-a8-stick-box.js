/* ---------- 應援棒包裝盒、手燈卡（1/2 她：現在買手燈都會附手燈卡；SOLO 放本人、團體隨機一位；要做包裝盒拆盒，裡面有塑膠固定手燈和小卡） ----------
   手燈卡：每位成員一款，藝人自己放；卡的編號 it|sk_<gid>|sk1|<成員>_sk1，卡面 ph|sk_<gid>|<成員>_sk1|f/b
   一支買的應援棒只附一張：owned[gid].sc＝拿到的那張（記在自己的帳號裡，換手機也不會再拿一次）；ub＝拆過盒
   以前買的人也可以拆；卡還沒放的先拆，之後在 ME 補領。Membership 附贈的沒有盒子 */
const grpN=gid=>new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m])).size;
function skAlb(gid){ const g=groupOf(gid); if(!g) return null; const ms=[...new Set((grpMembers(gid)||[]).filter(m=>MEMBERS[m]))];
  return {id:"sk_"+gid,gid,title:"LIGHT STICK CARD",ord:"應援棒附贈",sys:1,ts:0,vers:[],ex:[{id:"sk1",rule:"sk",name:"LIGHT STICK CARD",w:5.5,h:8.5,pool:ms.map(m=>({id:m+"_sk1",mid:m}))}]}; }
const sbPool=gid=>{ const a=skAlb(gid); return a?a.ex[0].pool.filter(p=>PCI[`ph|${a.id}|${p.id}|f`]).map(p=>`it|${a.id}|sk1|${p.id}`):[]; };
const sbPick=gid=>{ const L=sbPool(gid); return L.length?L[Math.random()*L.length|0]:""; };
const sbOwn=gid=>(S.get(K.owned,{})||{})[gid]||{};
function sbSetHtml(gid){ const a=skAlb(gid); if(!a) return ""; return `<div class="sb-set" id="sbSet"><b>手燈卡</b><small>${a.ex[0].pool.length>1?"附在包裝盒裡，粉絲隨機拿到一位成員":"附在包裝盒裡，買的人都有一張"}。沒放的話，盒子裡就沒有卡。</small><div class="km-g">${a.ex[0].pool.map(p=>cmTile(a.id,"sk1",p,"")).join("")}</div><button class="lsx-rf sb-try" data-a="sbTry" data-v="${gid}">試拆包裝盒<small>粉絲拆的時候長這樣</small></button></div>`; }
/* 在「官方應援棒」那頁放卡：只更新那一塊，不跳去小卡管理 */
function sbRe(){ const e=document.getElementById("sbSet"); if(!e||!document.getElementById("cmEd")) return false; e.outerHTML=sbSetHtml(lsGidNow()); if(ui.cmEd) cmEdOpen(ui.cmEd); return true; }
const sbCardArt=gid=>{ const L=sbPool(gid), o=grpN(gid)===1&&L[0]?parseIt(L[0]):null, u=o?pcImg(o.a,o.p,"f"):""; return u?`<i class="sb-ca" style="background-image:url('${esc(u)}')"></i>`:`<i class="sb-ca q">?</i>`; };
function sbMeBtn(gid){ const w=sbOwn(gid); if(!w.stick) return ""; return `<button class="sb-me" data-a="sbGo" data-v="${esc(gid)}">${!w.ub?"拆包裝盒":!w.sc&&sbPool(gid).length?"領手燈卡":"再拆一次包裝盒"}</button>`; }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="sbTry"],[data-a="sbGo"]'); if(!t) return; e.stopImmediatePropagation(); sbOpen(t.dataset.v,t.dataset.a==="sbTry"); },true);

function sbOpen(gid,trial){ const g=groupOf(gid); if(!g||document.getElementById("sbO")) return; const w=sbOwn(gid); let cid="", fresh=false;
  if(trial) cid=sbPick(gid); else { if(!w.stick) return; cid=w.sc||""; if(!cid){ cid=sbPick(gid); if(cid){ fresh=true; giveItem([cid]); try{ rwPcLog(cid,"應援棒"); }catch(e){} } }
    const o={...(S.get(K.owned,{})||{})}; o[gid]={...(o[gid]||{}),ub:w.ub||Date.now(),...(cid?{sc:cid}:{})}; S.set(K.owned,o); }
  const ds=stickOf(gid), c0=/^#[0-9a-f]{6}$/i.test((ds||{}).glow||"")?ds.glow:"#C7AEFF", o=document.createElement("div"); o.id="sbO"; o.className="sb-o"; o.style.setProperty("--b1",mixHex(c0,"#5b5470",.74)); o.style.setProperty("--b2",mixHex(c0,"#16121e",.93)); o.setAttribute("role","dialog"); o.setAttribute("aria-label",`拆 ${g.name} 應援棒`);
  o.innerHTML=`<div class="ls-box"></div><button class="sb-x" data-x aria-label="關閉">${XSVG}</button><div class="sb-n"><b></b><small></small></div><p class="sb-h"></p><div class="sb-f"></div>`; document.body.appendChild(o); pkBar(1);
  let ls=null; const close=()=>{ pkBar(0); o.remove(); try{ ls&&ls.destroy(); }catch(e){} if(layer.querySelector(".mpv")) mpStick(gid); };
  o.addEventListener("touchmove",e=>{ if(e.cancelable) e.preventDefault(); },{passive:false}); o.querySelector("[data-x]").onclick=close;
  if(!ds||!C3.gl()){ close(); if(cid&&!trial) openItemView(cid); return; }
  const rig=sbRig({o,gid,g,ds,c0,cid,trial,fresh,close}); ls=LS3D.mount(o.querySelector(".ls-box"),ds,{interactive:false,auto:false,rig:rig.pose}); rig.bind(ls); }

/* 量應援棒每一個高度有多寬、多厚：塑膠盒的凹槽照著它的形狀壓 */
function sbMeasure(M){ const N=96, inv=new THREE.Matrix4().copy(M.g.matrixWorld).invert(), P=[], v=new THREE.Vector3(), m=new THREE.Matrix4(); let y0=1e9, y1=-1e9, zf=0;
  M.g.updateMatrixWorld(true); inv.copy(M.g.matrixWorld).invert(); M.g.traverse(q=>{ const A=q.isMesh&&q.geometry&&q.geometry.attributes.position; if(!A||q.visible===false) return; m.multiplyMatrices(inv,q.matrixWorld); const st=Math.max(1,Math.floor(A.count/24000)); for(let i=0;i<A.count;i+=st){ v.fromBufferAttribute(A,i).applyMatrix4(m); P.push(v.x,v.y,v.z); if(v.y<y0) y0=v.y; if(v.y>y1) y1=v.y; } });
  const k=2.6/Math.max(.01,y1-y0), cy=(y0+y1)/2, W=new Float32Array(N); for(let i=0;i<P.length;i+=3){ const j=Math.min(N-1,Math.max(0,Math.floor((P[i+1]-y0)/(y1-y0)*N))), x=Math.abs(P[i])*k; if(x>W[j]) W[j]=x; zf=Math.max(zf,Math.abs(P[i+2])*k); }
  for(let j=1;j<N-1;j++) if(!W[j]) W[j]=(W[j-1]+W[j+1])/2; return {k,cy,W,N,zf,w:Math.max(...W)}; }

/* 去背照四周的空白裁掉 */
function sbTrim(im){ try{ const c=toCanvas(im), w=c.width, h=c.height, D=c.getContext("2d").getImageData(0,0,w,h).data; let a=w,b=h,e=0,f=0; for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(D[(y*w+x)*4+3]>40){ if(x<a) a=x; if(x>e) e=x; if(y<b) b=y; if(y>f) f=y; } if(e<=a||f<=b) return im; const q=document.createElement("canvas"); q.width=e-a+1; q.height=f-b+1; q.getContext("2d").drawImage(c,-a,-b); return q; }catch(x){ return im; } }

function sbRig({o,gid,g,ds,c0,cid,trial,close}){ const say=t=>{ const h=o.querySelector(".sb-h"); h.textContent=t; h.style.opacity=t?1:0; }, foot=L=>{ const f=o.querySelector(".sb-f"); f.innerHTML=L.map(([k,l])=>`<button data-k="${k}">${l}</button>`).join(""); f.classList.toggle("on",!!L.length); };
  const ss=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); }, low=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
  let a=null, B=null, ph=-1, t=0, tt=0, vt=0, last=0, yaw=0, vy=0, tl=0, tlT=0, litT=0, flip=0, flT=0, dr=null, au=null; const box=o.querySelector(".ls-box");
  const HINT=["往上拉，打開盒子","往上拉，拿掉塑膠蓋","往上拉，拿出應援棒",""];
  const next=()=>{ ph++; t=tt=vt=0; try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} if(au) au.tick([0,300,420,560,760][ph]||500,.16);
    if(ph===3){ say(""); a.set("night",true); a.set("lit",0); litT=performance.now()+650; } else if(ph<3) say(HINT[ph]);
    if(ph===4){ foot([]); say("點一下翻開"); } };
  const fin=()=>{ const q=parseIt(cid), m=q&&MEMBERS[q.p.mid], n=o.querySelector(".sb-n"); n.querySelector("b").textContent=m?m.name:g.name; n.querySelector("small").textContent=trial?"試拆，不會收進卡冊":"LIGHT STICK CARD"; n.classList.add("on"); say(""); foot([["x",trial?"關閉":"收進卡冊"]]); };
  o.querySelector(".sb-f").addEventListener("click",e=>{ const k=e.target.dataset.k; if(k==="card") next(); else if(k==="x") close(); });
  /* ---- 盒子、塑膠、小卡 ---- */
  const build=(M)=>{ const T=THREE, q=sbMeasure(M), BW=Math.max(2.16,q.w*2+.36), BH=3.14, BD=Math.max(.74,q.zf*2+.1), rg=new T.Group(), bx=new T.Group(), lid=new T.Group(), film=new T.Group(), C=h=>X3.C(h);
    const pale=mixHex(c0,"#ffffff",.34), deep=mixHex(c0,"#ffffff",.12), ink=mixHex(c0,"#241a33",.8), paper=(c,r=.62)=>new T.MeshStandardMaterial({color:C(c),roughness:r,metalness:0,envMapIntensity:.3});
    const wall=(G,w,h,d,x,y,z,mt)=>{ const m=new T.Mesh(new T.BoxGeometry(w,h,d),mt); m.position.set(x,y,z); G.add(m); return m; }, th=.035, mIn=paper(deep), mOut=paper(pale);
    wall(bx,BW,BH,th,0,0,-BD/2,mIn); [[-1],[1]].forEach(([s])=>{ wall(bx,th,BH,BD,s*(BW-th)/2,0,0,mOut); wall(bx,BW,th,BD,0,s*(BH-th)/2,0,mOut); });
    /* 塑膠內盒：凹槽照應援棒的輪廓壓，旁邊一格放小卡 */
    const nx=116, ny=168, iw=BW-th*2-.01, ih=BH-th*2-.01, top=-.03, cw=.56, ch=cw*8.5/5.5; const low0=(()=>{ let m=0; for(let j=0;j<q.N;j++) if(-1.3+2.6*j/q.N<-.45) m=Math.max(m,q.W[j]); return m; })(), cx=Math.min(iw/2-cw/2-.09,Math.max(low0+.13+cw/2,.66)), cyy=-ih/2+ch/2+.14;
    const G=new T.PlaneGeometry(iw,ih,nx,ny), P=G.attributes.position, col=new Float32Array(P.count*3), deepZ=Math.min(.34,BD/2-.07); const rr=(x,y,w,h,r)=>{ const X=Math.abs(x)-w/2+r, Y=Math.abs(y)-h/2+r; return Math.hypot(Math.max(X,0),Math.max(Y,0))+Math.min(Math.max(X,Y),0)-r; };
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i); let d=9; for(let j=0;j<q.N;j++){ const yy=-1.3+2.6*(j+.5)/q.N, e=Math.hypot(Math.max(0,Math.abs(x)-q.W[j]),y-yy); if(e<d) d=e; }
      const rc=1-ss(.05,.12,d), cd=(1-ss(-.005,.035,rr(x-cx,y-cyy,cw+.05,ch+.05,.05))), nt=1-ss(.085,.13,Math.hypot(x-cx,(y-cyy-ch/2-.03)*1.3)), fg=Math.max(1-ss(.13,.2,Math.hypot(Math.abs(x)-.27,(y+.12)*.7)),0), ed=ss(-.07,-.02,rr(x,y,iw,ih,.03)), dz=Math.max(rc*deepZ,cd*.05,nt*.13,fg*.2);
      P.setZ(i,top-dz+ed*.05); const k=1-.46*Math.max(rc*(.45+.55*ss(0,.06,d)),fg*.7,nt*.5)-.2*cd-.12*Math.max(0,1-Math.abs(d-.15)/.05); col[i*3]=k; col[i*3+1]=k*.99; col[i*3+2]=k; }
    G.setAttribute("color",new T.BufferAttribute(col,3)); G.computeVertexNormals(); const tray=new T.Mesh(G,new T.MeshPhysicalMaterial({color:C("#dedbe8"),vertexColors:true,roughness:.2,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.86,envMapIntensity:.8})); bx.add(tray);
    /* 塑膠蓋 */
    const fs=C3.shape(iw-.03,ih-.03,.06), fm=new T.Mesh(new T.ShapeGeometry(fs,8),new T.MeshPhysicalMaterial({color:C("#ffffff"),roughness:.05,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.13,envMapIntensity:1.5,depthWrite:false,side:T.DoubleSide}));
    const gl=new T.Mesh(C3.plane(iw-.03,ih-.03,.06),new T.MeshBasicMaterial({map:X3.ctex(256,372,(x,w,h)=>{ x.clearRect(0,0,w,h); x.save(); x.translate(w*.5,h*.5); x.rotate(-.42); [[-150,50,.5],[-84,16,.36],[90,78,.4]].forEach(([X,W,A])=>{ const s=x.createLinearGradient(X,0,X+W,0); s.addColorStop(0,"rgba(255,255,255,0)"); s.addColorStop(.5,`rgba(255,255,255,${A})`); s.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=s; x.fillRect(X,-400,W,800); }); x.restore(); x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=3; x.strokeRect(4,4,w-8,h-8); }),transparent:true,depthWrite:false,side:T.DoubleSide})); gl.position.z=.004;
    const tab=new T.Mesh(new T.CircleGeometry(.17,28,0,Math.PI),new T.MeshPhysicalMaterial({color:C("#ffffff"),roughness:.1,clearcoat:1,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false})); tab.position.set(0,ih/2-.03,.006); film.add(fm,gl,tab);
    /* 外盒蓋：團名、應援棒的輪廓燙銀 */
    const LW=BW+.05, LH=BH+.05, draw=(x,w,h,im,st)=>{ const s=x.createLinearGradient(0,0,w,h); s.addColorStop(0,mixHex(c0,"#ffffff",.4)); s.addColorStop(1,mixHex(c0,"#ffffff",.1)); x.fillStyle=s; x.fillRect(0,0,w,h);
      const sc=h*.62/2.6, X0=w/2, Y0=h*.4, path=()=>{ x.beginPath(); for(let j=0;j<q.N;j++){ const y=Y0+1.3*sc-2.6*sc*(j+.5)/q.N; x[j?"lineTo":"moveTo"](X0+q.W[j]*sc,y); } for(let j=q.N-1;j>=0;j--) x.lineTo(X0-q.W[j]*sc,Y0+1.3*sc-2.6*sc*(j+.5)/q.N); x.closePath(); }; x.lineJoin="round";
      if(st){ const H=h*.66, k=H/st.height, W=st.width*k; x.save(); x.shadowColor="rgba(40,24,60,.28)"; x.shadowBlur=w*.04; x.shadowOffsetY=w*.02; x.drawImage(st,X0-W/2,Y0-H/2,W,H); x.restore(); } else { path(); x.fillStyle="rgba(255,255,255,.42)"; x.fill(); x.lineWidth=w*.006; x.strokeStyle="rgba(255,255,255,.95)"; x.stroke(); }
      x.textAlign="center"; x.textBaseline="middle"; x.fillStyle=ink; if(im){ const k=Math.min(w*.62/im.width,h*.1/im.height); x.drawImage(im,(w-im.width*k)/2,h*.82-im.height*k/2,im.width*k,im.height*k); } else { const nm=String(g.name), cj=/[^\x20-\x7e]/.test(nm); let z=w*.13; const f=()=>x.font=`${cj?800:400} ${z}px ${cj?SANS:PK_BOD}`; f(); z=Math.min(z,z*w*.72/(x.measureText(nm).width||1)); f(); x.fillText(nm,w/2,h*.82); }
      x.font=`600 ${w*.029}px ${SANS}`; const s2="OFFICIAL LIGHT STICK".split("").join("\u200a\u200a"); x.globalAlpha=.8; x.fillText(s2,w/2,h*.895); x.globalAlpha=1; };
    const lt=X3.ctex(720,1040,(x,w,h)=>draw(x,w,h)); lt.anisotropy=8; const IM={}, re=()=>{ if(!o.isConnected) return; draw(lt.image.getContext("2d"),720,1040,IM.l,IM.s); lt.needsUpdate=true; }, ld=(k,u)=>{ if(!u) return; const im=new Image(); if(/^https?:/.test(u)) im.crossOrigin="anonymous"; im.onload=()=>{ if(im.width<20) return; IM[k]=k==="s"?sbTrim(im):im; re(); }; im.src=u; }; try{ pkFonts().then(re); ld("l",g.logo); ld("s",ds.cut); }catch(e){}
    const face=new T.Mesh(C3.plane(LW,LH,.02),new T.MeshStandardMaterial({map:lt,color:0xe2e2e2,roughness:.5,envMapIntensity:.22})); face.position.z=BD/2+.05; lid.add(face); wall(lid,LW-.004,LH-.004,.03,0,0,BD/2+.033,mOut); const lo=paper(mixHex(c0,"#ffffff",.2)); [-1,1].forEach(s=>{ wall(lid,.02,LH,BD*.96,s*(LW/2-.01),0,.05,lo); wall(lid,LW,.02,BD*.96,0,s*(LH/2-.01),.05,lo); });
    /* 小卡：有塑膠膜反光，翻面才看得到是誰 */
    let card=null; if(cid){ const it=parseIt(cid); card=new T.Group(); const fb=(x,w,h)=>C3.grad(x,w,h,pale,deep), mk=(u,f,b)=>{ const mt=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}); C3.pic(u,640,990,f).then(z=>{ mt.map=z; mt.needsUpdate=true; }); const m=new T.Mesh(C3.plane(cw,ch,.036),mt); if(b) m.rotation.y=Math.PI; m.position.z=b?-.006:.006; return m; };
      card.add(mk(it?pcImg(it.a,it.p,"f"):"",fb,true),mk(it?pcImg(it.a,it.p,"b"):"",(x,w,h)=>{ fb(x,w,h); x.strokeStyle="rgba(255,255,255,.9)"; x.lineWidth=5; x.strokeRect(34,34,w-68,h-68); C3.txt(x,g.name,w/2,h*.47,`800 78px ${SANS}`,ink,w*.74); C3.txt(x,"LIGHT STICK CARD",w/2,h*.55,`600 32px ${SANS}`,ink,w*.74); })); const e=new T.Mesh(new T.ExtrudeGeometry(C3.shape(cw,ch,.036),{depth:.009,bevelEnabled:false,curveSegments:8}),new T.MeshBasicMaterial({color:0xf1eef4,toneMapped:false})); e.position.z=-.0045; card.add(e); }
    rg.add(bx,lid,film); if(card) rg.add(card); [bx,lid,film,card].forEach(x=>{ if(x) x.matrixAutoUpdate=false; }); return {q,BW,BH,BD,rg,bx,lid,film,card,cx,cyy,top}; };
  const M4=(x,y,z,rx,ry,rz,s)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(s||1,s||1,s||1));
  const mixM=(A,C,k)=>{ const p=[0,1].map(()=>[new THREE.Vector3(),new THREE.Quaternion(),new THREE.Vector3()]); A.decompose(...p[0]); C.decompose(...p[1]); return new THREE.Matrix4().compose(p[0][0].lerp(p[1][0],k),p[0][1].slerp(p[1][1],k),p[0][2].lerp(p[1][2],k)); };
  const pose=(api,M,now)=>{ if(!B){ B=build(M); api.rig(B.rg); B.rg.visible=true; api.set("gk",0); api.set("lit",1); next(); }
    const dt=Math.min(.1,(now-(last||now))/1000); last=now; if(!dr){ const go=tt>=1; vt+=((go?1:0)-t)*(go?34:60)*dt; vt*=Math.exp(-(go?9:12)*dt); t+=vt*dt; if(low&&go) t=1; if(go&&t>.985&&ph<3) next(); tlT*=.94; if(ph>=3){ yaw+=vy; vy*=.95; if(ph===3&&Math.abs(vy)<.002) yaw+=.006; } } else t+=(tt-t)*Math.min(1,dt*22);
    tl+=(tlT-tl)*.16; t=Math.max(0,Math.min(1.02,t)); const P=p=>ph>p?1:ph===p?Math.min(1,t):0, l=P(0), f=P(1), s=P(2), c=ph>=4?Math.min(1,(tlC+=dt)/(low?.01:.9)):0;
    const asp=api.cv.clientWidth/Math.max(1,api.cv.clientHeight), vw=4.1*asp, k=Math.min(.96,vw*.86/(B.BW+.05)), dn=ss(.35,1,s), bm=M4(0,.12-3.9*dn,-.6*dn,-.16-.25*dn,tl*.5,0,k), L=(...z)=>bm.clone().multiply(M4(...z));
    B.bx.matrix.copy(bm); B.bx.visible=dn<.99; B.lid.matrix.copy(L(0,5*ss(.22,1,l),.9*ss(0,.45,l),-.5*ss(0,.5,l),0,0)); B.lid.visible=l<.99; B.film.matrix.copy(L(0,4.6*ss(.2,1,f),B.BD/2-.03+.7*ss(0,.4,f),-.75*ss(0,.5,f),0,.05*ss(0,.5,f))); B.film.visible=l>.02&&f<.99;
    /* 應援棒 */
    const q=B.q, big=Math.min(.94,vw*.8/Math.max(.9,q.w*2)), nrm=new THREE.Matrix4().makeScale(q.k,q.k,q.k).multiply(new THREE.Matrix4().makeTranslation(0,-q.cy,0)), rest=L(0,.01,.02), up=L(0,.25,1.1*ss(0,.5,s),-.1), hold=M4(0,.14,.3,.08,0,0,big), bk=M4(-vw*.24,.62,-2.2,.06,0,.14,big*1.05); let m=mixM(mixM(rest,up,ss(0,.45,s)),hold,ss(.4,1,s)); if(c) m=mixM(m,bk,ss(0,1,c)); m.multiply(new THREE.Matrix4().makeRotationY(ss(.4,1,s)*yaw*(1-.7*c))).multiply(nrm);
    /* 小卡 */
    if(B.card){ flip+=(flT-flip)*Math.min(1,dt*9); const inb=L(B.cx,B.cyy,B.top-.035), ct=M4(.1,-.05,1.6,0,(ph>=4?tl*.6:0)+flip*Math.PI,0,Math.min(1.9,vw*.86)).multiply(new THREE.Matrix4()); B.card.matrix.copy(c?mixM(M4(0,-3.4,.5,-.6,.5,0,.9),ct,ss(0,1,c)):inb); if(c>=1) B.card.matrix.copy(ct); B.card.visible=ph<3?dn<.99:c>0; }
    /* 燈：拿出來之後房間變暗，再一片一片亮 */
    if(ph>=3&&litT){ const z=(now-litT)/3400; if(z>=0){ api.set("gk",1); api.set("lit",low?1:Math.min(1,z)); if(z>=1){ litT=0; if(cid&&ph===3){ foot([["card","看手燈卡"]]); } else if(ph===3) foot([["x",trial?"關閉":"收好"]]); } } else { api.set("gk",1); api.set("lit",0); } }
    B.rg.traverse(x=>{ if(x.matrixAutoUpdate) x.updateMatrix(); }); B.rg.updateMatrixWorld(true); return m; };
  let tlC=0;
  const bind=ls=>{ a=ls; o.addEventListener("pointerdown",e=>{ if(e.target.closest("button")||dr) return; if(!au) au=pkAudio(); try{ au&&au.ac.resume(); }catch(x){} dr={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mv:0,t0:t,vy:0,at:performance.now()}; });
    const mv=e=>{ if(!dr||e.pointerId!==dr.id) return; const dx=e.clientX-dr.lx, dy=e.clientY-dr.ly, H=box.clientHeight; dr.mv+=Math.abs(dx)+Math.abs(dy); dr.vy=dr.vy*.6-dy*.4; dr.lx=e.clientX; dr.ly=e.clientY; if(ph<3){ tt=Math.max(0,Math.min(.97,dr.t0+(dr.y-e.clientY)/(H*.52))); tlT=Math.max(-.7,Math.min(.7,(e.clientX-dr.x)/180)); } else { yaw+=dx*.012; vy=dx*.012; tlT=Math.max(-.8,Math.min(.8,(e.clientX-dr.x)/150)); } }; 
    const up=e=>{ if(!dr||e.pointerId!==dr.id) return; const d=dr, tap=d.mv<9; dr=null; if(ph<3&&ph>=0){ tt=tap||tt>.3||d.vy>7?1:0; vt=Math.max(0,d.vy*.12); } else if(ph===4&&tlC>.9&&(tap||Math.abs(d.lx-d.x)>70)&&!flT){ flT=1; tlT=0; if(au) au.tick(980,.18); setTimeout(()=>{ if(o.isConnected) fin(); },low?50:520); } };
    o.addEventListener("pointermove",mv); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up); };
  return {pose,bind}; }
