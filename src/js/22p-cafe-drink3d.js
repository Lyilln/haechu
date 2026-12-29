/* 12/16 她：每個細節做到極限 → 點開的那杯、店員做飲料，改成真的 3D（three.js）＋自己寫的物理
   - 透明塑膠杯（杯口捲邊、杯底、冰飲料的水珠會慢慢往下滑）、紙杯＋杯蓋（咖啡）
   - 飲料：液面會跟著杯子晃（彈簧），奶蓋有厚度、會往下滲；珍珠彼此碰撞、堆疊，杯子轉時被杯底帶著慢慢轉；冰塊和果肉浮在上面
   - 杯套：照片包在圓柱上（正面 150°），內側是牛皮紙；吸管、封膜（印壽星應援色）、貼紙、壽星簽名
   - 做飲料：雪克杯倒出一條水柱、珍珠掉進去、封膜機壓下去（閃光＋喀一聲）、吸管刺穿、杯套推上來；音效用 WebAudio 現場合成，可以關
   iPhone 7（iOS 15）或「減少動態」：不跑 3D，用原本的平面版 */
const CFD3_OK=()=>{ try{ return C3.gl()&&!cfxLow; }catch(e){ return false; } };
const CFD3={Y0:0,Y1:2,RB:.46,RT:.62}; CFD3.r=y=>CFD3.RB+(CFD3.RT-CFD3.RB)*(y-CFD3.Y0)/(CFD3.Y1-CFD3.Y0);
/* ---------- 音效 ---------- */
const CFDS={ on(){ try{ return localStorage.getItem("hc_cfdSnd")!=="0"; }catch(e){ return true; } }, set(v){ try{ localStorage.setItem("hc_cfdSnd",v?"1":"0"); }catch(e){} },
  ctx(){ if(!this.on()) return null; try{ this.a=this.a||new (window.AudioContext||window.webkitAudioContext)(); if(this.a.state==="suspended") this.a.resume(); return this.a; }catch(e){ return null; } },
  noise(dur,f1,f2,vol){ const a=this.ctx(); if(!a) return; const n=a.sampleRate*dur, b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; const s=a.createBufferSource(); s.buffer=b;
    const f=a.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.2; f.frequency.setValueAtTime(f1,a.currentTime); f.frequency.linearRampToValueAtTime(f2,a.currentTime+dur); const g=a.createGain(); g.gain.setValueAtTime(0,a.currentTime); g.gain.linearRampToValueAtTime(vol,a.currentTime+.05); g.gain.linearRampToValueAtTime(0,a.currentTime+dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(); },
  ping(fq,vol,dur){ const a=this.ctx(); if(!a) return; const o=a.createOscillator(), g=a.createGain(); o.type="sine"; o.frequency.value=fq; g.gain.setValueAtTime(vol,a.currentTime); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+dur); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime+dur); },
  pour(d){ this.noise(d,600,1400,.12); }, plop(){ this.ping(180+Math.random()*90,.08,.12); }, clink(){ this.ping(2400+Math.random()*900,.05,.25); },
  press(){ this.noise(.06,3000,2000,.25); setTimeout(()=>this.noise(.5,4000,2500,.06),60); }, pop(){ this.ping(520,.12,.08); this.noise(.05,2500,1500,.1); }, slide(){ this.noise(.35,300,900,.08); } };

/* ---------- 材質圖 ---------- */
function cfd3SleeveTex(img,col){ return X3.ctex(1024,256,(x,W,H)=>{ x.fillStyle="#F6F1E9"; x.fillRect(0,0,W,H); const m=Math.round(H*.09);   /* 12/17 印刷紙套：上下留白邊、照片印在中間、下緣一條應援色 */
  if(img&&img.naturalWidth){ const A=Math.PI*.82, rw=W*A/(Math.PI*2), ph=H-m*2, asp=(A*.585/.56)*H/ph, IW=img.naturalWidth, IH=img.naturalHeight; let sw=IW, sh=IW/asp; if(sh>IH){ sh=IH; sw=IH*asp; } x.drawImage(img,(IW-sw)/2,(IH-sh)*.4,sw,sh,W/2-rw/2,m,rw,ph);
    const g=x.createLinearGradient(W/2-rw/2,0,W/2-rw/2+20,0); g.addColorStop(0,"#F6F1E9"); g.addColorStop(1,"rgba(246,241,233,0)"); x.fillStyle=g; x.fillRect(W/2-rw/2,m,20,ph); const g2=x.createLinearGradient(W/2+rw/2,0,W/2+rw/2-20,0); g2.addColorStop(0,"#F6F1E9"); g2.addColorStop(1,"rgba(246,241,233,0)"); x.fillStyle=g2; x.fillRect(W/2+rw/2-20,m,20,ph); }
  x.fillStyle=col||"#E58FA8"; x.globalAlpha=.75; x.fillRect(0,H-m*.55,W,Math.max(2,m*.12)); x.globalAlpha=1;
  for(let i=0;i<1400;i++){ x.fillStyle=`rgba(${Math.random()<.5?"255,255,255":"70,45,20"},${(Math.random()*.05).toFixed(3)})`; x.fillRect(Math.random()*W,Math.random()*H,1.5,1.5); }   /* 紙紋 */
  x.fillStyle="rgba(0,0,0,.18)"; x.fillRect(0,0,W,3); x.fillRect(0,H-4,W,4); }); }
function cfd3SealTex(col){ return X3.ctex(512,512,(x,W,H)=>{ x.fillStyle="rgba(255,255,255,.9)"; x.fillRect(0,0,W,H); x.fillStyle=col; x.globalAlpha=.55;
  for(let i=0;i<40;i++){ const a=i*2.4, r=60+((i*53)%180); const X=W/2+Math.cos(a)*r, Y=H/2+Math.sin(a)*r; x.beginPath(); x.moveTo(X,Y+8); x.bezierCurveTo(X-14,Y-4,X-6,Y-14,X,Y-5); x.bezierCurveTo(X+6,Y-14,X+14,Y-4,X,Y+8); x.fill(); }
  x.globalAlpha=1; x.fillStyle=col; x.font="700 34px "+SERIF; x.textAlign="center"; x.textBaseline="middle"; const t="HAPPY BIRTHDAY · HAPPY BIRTHDAY · "; for(let i=0;i<t.length;i++){ const a=-Math.PI/2+i/t.length*Math.PI*2; x.save(); x.translate(W/2+Math.cos(a)*218,H/2+Math.sin(a)*218); x.rotate(a+Math.PI/2); x.font="600 22px "+SANS; x.fillText(t[i],0,0); x.restore(); }
  x.strokeStyle=col; x.lineWidth=3; x.beginPath(); x.arc(W/2,H/2,240,0,Math.PI*2); x.stroke(); }); }
function cfd3Label(txt){ return X3.ctex(512,128,(x,W,H)=>{ x.fillStyle="#FFFDF7"; X3.rr(x,4,4,W-8,H-8,18); x.fill(); x.strokeStyle="rgba(0,0,0,.12)"; x.lineWidth=3; x.stroke(); let t=String(txt||""), t2=t.replace(/^\S+\s+/,""); if(t2) t=t2; let fs=62; x.font=`700 ${fs}px ${SANS}`; while(x.measureText(t).width>W-50&&fs>24){ fs-=2; x.font=`700 ${fs}px ${SANS}`; } x.fillStyle="#3a2617"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(t,W/2,H/2+2); }); }
function cfd3CreamTex(){ return X3.ctex(256,256,(x,W,H)=>{ const g=x.createLinearGradient(0,H,0,0); g.addColorStop(0,"rgba(255,250,240,0)"); g.addColorStop(.35,"rgba(255,250,240,.75)"); g.addColorStop(1,"rgba(255,251,244,1)"); x.fillStyle=g; x.fillRect(0,0,W,H);
  for(let i=0;i<26;i++){ const X=Math.random()*W, L=H*(.25+Math.random()*.45), w=4+Math.random()*10; const gg=x.createLinearGradient(0,H*.45,0,H*.45+L); gg.addColorStop(0,"rgba(255,250,240,.8)"); gg.addColorStop(1,"rgba(255,250,240,0)"); x.fillStyle=gg; x.fillRect(X,H*.45-L*.8,w,L); } }); }   /* 奶蓋往下滲的一條一條 */

/* ---------- 液體（側面＋液面，液面可以傾斜） ---------- */
function cfd3Liquid(mat,capMat,n){ const pos=new Float32Array((n+1)*6), uv=new Float32Array((n+1)*4), idx=[];
  for(let i=0;i<=n;i++){ uv[i*4]=i/n; uv[i*4+1]=0; uv[i*4+2]=i/n; uv[i*4+3]=1; if(i<n){ const a=i*2, b=i*2+1, c=(i+1)*2, d=(i+1)*2+1; idx.push(a,c,b,b,c,d); } }
  const side=new THREE.BufferGeometry(); side.setAttribute("position",new THREE.BufferAttribute(pos,3)); side.setAttribute("uv",new THREE.BufferAttribute(uv,2)); side.setIndex(idx);
  const cp=new Float32Array((n+2)*3), ci=[]; for(let i=0;i<n;i++) ci.push(0,i+1,i+2); const cap=new THREE.BufferGeometry(); cap.setAttribute("position",new THREE.BufferAttribute(cp,3)); cap.setIndex(ci);
  const ms=new THREE.Mesh(side,mat), mc=new THREE.Mesh(cap,capMat||mat), g=new THREE.Group(); g.add(ms,mc);
  g.userData.set=(y0,y1,tx,tz,inset)=>{ const R1=CFD3.r(y1); let top=y0; for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, s=Math.sin(a), c=Math.cos(a), r0=CFD3.r(y0)-inset, yt=Math.max(y0,y1+(tx*s+tz*c)*R1), r1=CFD3.r(yt)-inset;
      pos[i*6]=s*r0; pos[i*6+1]=y0; pos[i*6+2]=c*r0; pos[i*6+3]=s*r1; pos[i*6+4]=yt; pos[i*6+5]=c*r1; cp[(i+1)*3]=s*r1; cp[(i+1)*3+1]=yt; cp[(i+1)*3+2]=c*r1; }
    cp[0]=0; cp[1]=Math.max(y0,y1); cp[2]=0; side.attributes.position.needsUpdate=true; cap.attributes.position.needsUpdate=true; side.computeVertexNormals(); cap.computeVertexNormals(); side.computeBoundingSphere(); cap.computeBoundingSphere(); };
  return g; }

/* ---------- 一杯 3D ---------- */
function cfd3(host,O,{make=false,onDone,onStep,onReady}={}){ if(!host||!CFD3_OK()) return null; if(O.t!=="coffee") return cfd3R(host,O.r?O:cfd3Old(O),{make,onDone,onStep,onReady});   /* 12/29 自己調的特調照配方做（22r） */
  let alive=true, api={stop(){ alive=false; },finish(){}};
  loadThree().then(()=>{ if(!alive||!host.isConnected) return; const W=host.clientWidth||280, H=host.clientHeight||460, R=X3.renderer(true); R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)); R.setSize(W,H); R.setClearColor(0,0); R.toneMappingExposure=1; CFD3.ov=(CFD3.ov||0)+1; document.body.dataset.ov="1";
    host.appendChild(R.domElement); R.domElement.style.cssText="width:100%;height:100%;display:block;touch-action:none";
    const sc=new THREE.Scene(); sc.environment=X3.env(R); sc.add(new THREE.AmbientLight(0xfff1e0,.25)); const key=new THREE.DirectionalLight(0xfff0dc,1.2); key.position.set(3,6,4); sc.add(key); const rim=new THREE.DirectionalLight(0xffffff,.6); rim.position.set(-3,3,-4); sc.add(rim);
    const cam=new THREE.PerspectiveCamera(28,W/H,.05,60), full=make&&!cfd3Full(R,cam,host,W,H), col=O.col||"#E58FA8", C=X3.C, T=O.t, clear=T!=="coffee", disp=[];
    const world=new THREE.Group(), cup=new THREE.Group(); sc.add(world); world.add(cup); cup.scale.set(.9,1,.9);   /* 12/17 真實照片感：杯身瘦一點 */
    const lathe=(pts,seg=72)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);
    /* 桌面的影子＋水漬圈 */
    const shT=X3.ctex(256,256,(x,w,h)=>{ const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); g.addColorStop(0,"rgba(0,0,0,.6)"); g.addColorStop(.55,"rgba(0,0,0,.25)"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,w,h); if(clear){ x.strokeStyle="rgba(255,255,255,.05)"; x.lineWidth=3; x.beginPath(); x.ellipse(w/2+4,h/2+3,w*.36,h*.36,0,0,Math.PI*2); x.stroke(); } });
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=.002; world.add(sh);
    /* 杯子 */
    let cupMat, lid=null;
    if(clear){ cupMat=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.04,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.16,envMapIntensity:1.6,depthWrite:false,side:THREE.DoubleSide});
      const shell=new THREE.Mesh(lathe([[0,.005],[.42,.005],[.455,.03],[.46,.06],[.62,1.985],[.636,2.0],[.628,2.03],[.607,2.01],[.598,1.985],[.44,.075],[.2,.07],[.1,.04],[0,.045]]),cupMat); shell.renderOrder=5; cup.add(shell);
      const ridge=new THREE.Mesh(new THREE.TorusGeometry(.628,.018,10,96),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,clearcoat:1,transparent:true,opacity:.45,depthWrite:false})); ridge.rotation.x=Math.PI/2; ridge.position.y=2.012; ridge.renderOrder=6; cup.add(ridge); }
    else { const paper=new THREE.MeshStandardMaterial({color:C("#F7F3EE"),roughness:.62}); cup.add(new THREE.Mesh(lathe([[0,0],[.45,0],[.46,.03],[.62,1.97],[.635,2.0],[.6,2.0],[.44,.06],[0,.06]]),paper));
      lid=new THREE.Group(); const lm=new THREE.MeshPhysicalMaterial({color:C("#F4F0EA"),roughness:.35,clearcoat:.4}); lid.add(new THREE.Mesh(lathe([[.655,-.02],[.66,.06],[.64,.1],[.6,.12],[.56,.2],[.48,.23],[0,.235]]),lm));
      const hole=new THREE.Mesh(new THREE.CircleGeometry(.07,24),new THREE.MeshBasicMaterial({color:0x3a2a1e})); hole.rotation.x=-Math.PI/2; hole.scale.set(1.7,1,1); hole.position.set(0,.237,.34); lid.add(hole); lid.position.y=2; cup.add(lid); }
    /* 飲料 */
    const liqC=C(cfdMix(O.liq||"#C9A083",T==="fruit"?"#FFF4EC":"#EFE2D0",T==="fruit"?.1:.2)), liqMat=new THREE.MeshStandardMaterial({color:liqC,roughness:.2,transparent:true,opacity:T==="fruit"?.72:T==="pearl"?.8:.9,depthWrite:true,side:THREE.DoubleSide,envMapIntensity:.7});
    const liq=cfd3Liquid(liqMat,null,64); liq.renderOrder=2; cup.add(liq); let cream=null, creamCap=null;
    if(T==="cream"){ const ct=cfd3CreamTex(); const cm=new THREE.MeshStandardMaterial({color:C("#FFF9EF"),roughness:.55,map:ct,transparent:true,side:THREE.DoubleSide}); creamCap=new THREE.MeshStandardMaterial({color:C("#FFF8EC"),roughness:.6}); cream=cfd3Liquid(cm,creamCap,64); cream.renderOrder=3; cup.add(cream); }
    /* 珍珠、冰塊、果肉 */
    const PR=.072, P=[], F=[]; let pearlMesh=null;
    if(T==="pearl"){ pearlMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(PR,14,10),new THREE.MeshStandardMaterial({color:C("#2b170e"),roughness:.1,envMapIntensity:1.4}),30); pearlMesh.count=0; pearlMesh.renderOrder=1; cup.add(pearlMesh); }
    const mkFloat=(k,i)=>{ let m; if(k==="ice"){ m=new THREE.Mesh(X3.rbox(.2,.2,.2,.04),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,transparent:true,opacity:.38,envMapIntensity:1.8,depthWrite:false})); }
      else { const fc=C(O.liq||"#E3485F"); m=new THREE.Group(); const sl=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.035,28),new THREE.MeshPhysicalMaterial({color:fc,roughness:.35,clearcoat:.6,transparent:true,opacity:.92})); const core=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.037,24),new THREE.MeshStandardMaterial({color:fc.clone().lerp(new THREE.Color(1,1,1),.45),roughness:.5})); m.add(sl,core); }
      m.renderOrder=k==="ice"?4:1; cup.add(m); return {k,m,p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*3,Math.random()*3,Math.random()*3)),w:new THREE.Vector3((Math.random()-.5)*2,(Math.random()-.5)*2,(Math.random()-.5)*2),s:k==="ice"?.11:.1,on:0}; };
    if(T==="fruit") for(let i=0;i<9;i++) F.push(mkFloat(O.ice||i%3===0?"ice":"fr",i));
    if(T==="pearl"||T==="cream") for(let i=0;i<(T==="cream"?4:0);i++) F.push(mkFloat("ice",i));
    /* 冰飲料的水珠：貼在杯子外面，有幾顆會慢慢往下滑 */
    let drops=null; const D=[];
    if(clear){ drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0,transparent:true,opacity:.5,envMapIntensity:2.4,depthWrite:false}),90); drops.renderOrder=7; cup.add(drops);
      for(let i=0;i<90;i++) D.push({a:Math.random()*Math.PI*2,y:.12+Math.random()*1.7,s:.008+Math.pow(Math.random(),3)*.03,v:0,run:Math.random()<.12}); }
    /* 杯套 */
    const yS0=.72, yS1=1.28; let sleeve=null, sTex=null;
    const sGeo=new THREE.CylinderGeometry(CFD3.r(yS1)+.014,CFD3.r(yS0)+.014,yS1-yS0,128,1,true,Math.PI,Math.PI*2);
    const mkSleeve=img=>{ if(sleeve){ cup.remove(sleeve); } sTex=cfd3SleeveTex(img,col); sTex.anisotropy=4; sleeve=new THREE.Group(); const out=new THREE.Mesh(sGeo,new THREE.MeshStandardMaterial({map:sTex,roughness:.78,transparent:true})); const inn=new THREE.Mesh(sGeo,new THREE.MeshStandardMaterial({color:C("#B48A5E"),roughness:.9,side:THREE.BackSide,transparent:true}));
      const e1=new THREE.Mesh(new THREE.TorusGeometry(CFD3.r(yS1)+.014,.006,6,128),new THREE.MeshStandardMaterial({color:C("#D9BF98"),roughness:.8})); e1.rotation.x=Math.PI/2; e1.position.y=yS1-(yS1+yS0)/2; const e2=e1.clone(); e2.geometry=new THREE.TorusGeometry(CFD3.r(yS0)+.014,.006,6,128); e2.position.y=yS0-(yS1+yS0)/2;
      sleeve.add(out,inn,e1,e2); sleeve.position.y=(yS0+yS1)/2; sleeve.renderOrder=8; out.renderOrder=8; cup.add(sleeve); };
    mkSleeve(O.img||null); if(O.sigI) setTimeout(()=>setSig(O.sigI),0);
    /* 貼紙、簽名 */
    const curved=(y0,y1,th,ctr,map,dr=.006)=>{ const g=new THREE.CylinderGeometry(CFD3.r(y1)+dr,CFD3.r(y0)+dr,y1-y0,32,1,true,ctr-th/2,th); const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,transparent:true,roughness:.6,depthWrite:false})); m.position.y=(y0+y1)/2; m.renderOrder=9; cup.add(m); return m; };
    if(O.label) curved(1.42,1.6,.85,Math.PI*2+.55,cfd3Label(O.label));
    let sigM=null; const setSig=img=>{ if(sigM||!img||!img.naturalWidth) return; const t=new THREE.Texture(img); t.encoding=THREE.sRGBEncoding; t.needsUpdate=true; const asp=img.naturalWidth/img.naturalHeight, th=.9, hh=Math.min(.38,th*CFD3.r(.45)/asp); sigM=curved(.42-hh/2,.42+hh/2,th,Math.PI*2-.35,t,.004); };
    /* 封膜、吸管 */
    let seal=null, straw=null;
    if(clear){ seal=new THREE.Mesh(new THREE.CircleGeometry(.632,72),new THREE.MeshPhysicalMaterial({map:cfd3SealTex(col),roughness:.25,clearcoat:.8,transparent:true,opacity:.95})); seal.rotation.x=-Math.PI/2; seal.position.y=2.033; seal.renderOrder=10; cup.add(seal);
      straw=new THREE.Group(); const sc2=C(col); const so=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,3.1,20,1,true),new THREE.MeshStandardMaterial({color:sc2,roughness:.15,transparent:true,opacity:.88,side:THREE.DoubleSide})); const si=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,3.1,24,1,true),new THREE.MeshStandardMaterial({color:sc2.clone().multiplyScalar(.45),side:THREE.BackSide}));
      const tip=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,8,28),new THREE.MeshStandardMaterial({color:sc2.clone().lerp(new THREE.Color(1,1,1),.3)})); tip.rotation.x=Math.PI/2; tip.position.y=1.55; straw.add(so,si,tip); straw.rotation.z=-.13; straw.rotation.x=.06; straw.position.set(.2,1.68,.12); straw.renderOrder=11; cup.add(straw); }
    /* 做飲料用的道具：雪克杯＋水柱、封膜機 */
    let shaker=null, stream=null, sealer=null, flash=null, steam=[];
    if(make){ shaker=new THREE.Group(); const metal=new THREE.MeshStandardMaterial({color:0xd8d8dc,metalness:1,roughness:.18}); shaker.add(new THREE.Mesh(lathe([[0,0],[.34,0],[.4,.9],[.42,.95],[.38,.95],[.32,.05],[0,.05]],48),metal)); shaker.position.set(1.05,3.25,0); shaker.rotation.z=2.2; shaker.visible=false; world.add(shaker);
      stream=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,1,16,1,true),new THREE.MeshPhysicalMaterial({color:liqC,roughness:.15,clearcoat:.8,transparent:true,opacity:.95})); stream.visible=false; world.add(stream);
      if(clear){ sealer=new THREE.Group(); const body=new THREE.Mesh(X3.rbox(1.9,.5,1.5,.08),new THREE.MeshStandardMaterial({color:C("#3b332d"),metalness:.4,roughness:.45})); body.position.y=.45; const plate=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.08,64),new THREE.MeshStandardMaterial({color:0xb9b9bd,metalness:1,roughness:.22})); plate.position.y=.16;
        const rod=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,16),metal); rod.position.y=.32; sealer.add(body,plate,rod); sealer.position.y=4.2; world.add(sealer);
        flash=new THREE.PointLight(0xffd8a0,0,4); flash.position.set(0,2.15,0); world.add(flash); }
      if(!clear){ const st=X3.glowTex(); for(let i=0;i<10;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,color:0xffffff,transparent:true,opacity:0,depthWrite:false})); s.userData.ph=Math.random(); world.add(s); steam.push(s); } } }
    /* ---------- 狀態 ---------- */
    const S={lvl:make?0:(O.lvl||1),cream:make?0:1,seal:make?0:1,straw:make?0:1,band:make?0:1,lidK:make?0:1}; let tx=0,tz=0,vtx=0,vtz=0;
    const yL=()=>.075+(1.86-.075)*S.lvl, creamH=.17;
    const addPearl=(fromTop)=>{ if(!pearlMesh||P.length>=30) return; const a=Math.random()*Math.PI*2, q=Math.sqrt(Math.random())*(CFD3.r(.3)-.04-PR); P.push({p:new THREE.Vector3(Math.sin(a)*q*(fromTop?.4:1),fromTop?2.6+Math.random()*.4:.075+PR+Math.random()*.4,Math.cos(a)*q*(fromTop?.4:1)),v:new THREE.Vector3((Math.random()-.5)*.3,fromTop?-1:0,(Math.random()-.5)*.3),hit:0}); pearlMesh.count=P.length; };
    if(!make&&pearlMesh) for(let i=0;i<26;i++) addPearl(false);
    if(!make) F.forEach(f=>{ const a=Math.random()*Math.PI*2, q=Math.random()*(CFD3.r(1.6)-.2); f.p.set(Math.sin(a)*q,yL()-.1-Math.random()*.6,Math.cos(a)*q); f.on=1; });
    if(make) F.forEach(f=>{ f.m.visible=false; });
    let tipT=0, tip=0; const setLv=f=>{ f=Math.max(0,Math.min(1,f)); S.lvl=Math.max(.012,f); S.cream=Math.min(1,f*1.5); const n=Math.ceil(26*Math.min(1,f*1.12)); if(pearlMesh&&P.length>n){ P.length=n; pearlMesh.count=n; } F.forEach((b,i)=>{ if(b.k==="fr"&&i/F.length>f*1.12){ b.on=0; b.m.visible=false; } }); }; if(!make&&O.lf!=null) setLv(O.lf);   /* 12/29 喝：f＝還剩多少 */
    /* 杯子的旋轉：手指左右拖＝轉杯子；上下拖＝換角度 */
    let rot=-.4, w=0, tilt=.32, drag=null, lastW=0;
    const cv=R.domElement; cv.addEventListener("pointerdown",e=>{ drag={x:e.clientX,y:e.clientY,r:rot,t:tilt,px:e.clientX,pt:performance.now()}; w=0; try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
    cv.addEventListener("pointermove",e=>{ if(!drag) return; const now=performance.now(), nr=drag.r+(e.clientX-drag.x)/W*4; w=(nr-rot)/Math.max(.008,(now-drag.pt)/1000); drag.pt=now; rot=nr; tilt=Math.max(-.05,Math.min(1.05,drag.t+(e.clientY-drag.y)/H*1.6)); });
    const up=()=>{ drag=null; }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
    /* ---------- 物理 ---------- */
    const tmp=new THREE.Vector3(), tmp2=new THREE.Vector3(), M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), V1=new THREE.Vector3(1,1,1), UPV=new THREE.Vector3(0,1,0), SCV=new THREE.Vector3();
    const stepPearls=(dt,omega)=>{ const yl=yL(), n=P.length; for(let i=0;i<n;i++){ const b=P[i], p=b.p, v=b.v, inL=p.y<yl;
        v.y-=(inL?3.2:18)*dt; const dk=Math.exp(-(inL?2.6:.15)*dt); v.multiplyScalar(dk); p.addScaledVector(v,dt);
        if(inL&&!b.inl){ b.inl=1; v.y*=.35; if(make) CFDS.plop(); }
        const fl=.075+PR; if(p.y<fl){ p.y=fl; if(v.y<-.4&&make&&!b.hit){ b.hit=1; } v.y=-v.y*.25; if(Math.abs(v.y)<.05) v.y=0; const tvx=-omega*p.z, tvz=omega*p.x; v.x+=(tvx-v.x)*Math.min(1,dt*3.5); v.z+=(tvz-v.z)*Math.min(1,dt*3.5); }   /* 杯底的摩擦把珍珠帶著轉 */
        const d=Math.hypot(p.x,p.z), mr=CFD3.r(p.y)-.035-PR; if(d>mr){ const nx=p.x/d, nz=p.z/d; p.x=nx*mr; p.z=nz*mr; const vn=v.x*nx+v.z*nz; if(vn>0){ v.x-=vn*nx*1.3; v.z-=vn*nz*1.3; } const tvx=-omega*p.z, tvz=omega*p.x; v.x+=(tvx-v.x)*Math.min(1,dt*1.5); v.z+=(tvz-v.z)*Math.min(1,dt*1.5); } }
      for(let it=0;it<2;it++) for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){ const a=P[i].p, b=P[j].p; tmp.subVectors(b,a); const d2=tmp.lengthSq(), m=PR*2; if(d2>=m*m||d2<1e-9) continue; const d=Math.sqrt(d2), ov=(m-d)/2; tmp.multiplyScalar(1/d); a.addScaledVector(tmp,-ov); b.addScaledVector(tmp,ov);
        const rv=tmp.dot(tmp2.copy(P[j].v).sub(P[i].v)); if(rv<0){ const im=-(1.3)*rv/2; P[i].v.addScaledVector(tmp,-im); P[j].v.addScaledVector(tmp,im); } }
      for(let i=0;i<n;i++){ M4.compose(P[i].p,Q.identity(),V1); pearlMesh.setMatrixAt(i,M4); } pearlMesh.instanceMatrix.needsUpdate=true; };
    const stepFloat=(dt,omega)=>{ const yl=yL(); F.forEach((f,i)=>{ if(!f.on) return; const p=f.p, v=f.v, sub=yl-p.y; if(S.lvl>.05&&sub>-f.s*.3){ v.y+=Math.min(6,sub*28)*dt-v.y*2.2*dt; v.x*=Math.exp(-1.5*dt); v.z*=Math.exp(-1.5*dt); } else v.y-=18*dt;
      p.addScaledVector(v,dt); const fl=.075+f.s; if(p.y<fl){ p.y=fl; v.y=-v.y*.3; if(make&&f.k==="ice"&&!f.cl){ f.cl=1; CFDS.clink(); } }
      const d=Math.hypot(p.x,p.z), mr=CFD3.r(p.y)-.04-f.s; if(d>mr){ p.x*=mr/d; p.z*=mr/d; } const tvx=-omega*p.z*.35, tvz=omega*p.x*.35; v.x+=(tvx-v.x)*dt*.8; v.z+=(tvz-v.z)*dt*.8;
      F.forEach((g,j)=>{ if(j<=i||!g.on) return; tmp.subVectors(g.p,p); const d2=tmp.length(), m=f.s+g.s; if(d2<m&&d2>1e-6){ tmp.multiplyScalar((m-d2)/2/d2); p.sub(tmp); g.p.add(tmp); } });
      const sp=Math.min(1,v.length()*2+.15); Q.setFromAxisAngle(tmp.copy(f.w).normalize(),f.w.length()*dt*sp*.5); f.q.premultiply(Q); f.m.position.copy(p); f.m.quaternion.copy(f.q); }); };
    const stepDrops=dt=>{ if(!drops) return; const yl=yL(), shown=S.lvl>.2; D.forEach((d,i)=>{ if(d.run&&shown){ d.v=Math.min(.25,d.v+dt*.06*(d.s*40)); d.y-=d.v*dt; if(d.y<.08){ d.y=1.3+Math.random()*.5; d.v=0; } }
      const vis=shown&&d.y<yl+.05&&!(d.y>yS0-.02&&d.y<yS1+.02&&S.band>.9), r=CFD3.r(d.y)+.002, s=vis?d.s:0; tmp.set(Math.sin(d.a)*r,d.y,Math.cos(d.a)*r); Q.setFromAxisAngle(UPV,d.a); SCV.set(s,s*(1.25+d.v*4),s*.45); M4.compose(tmp,Q,SCV); drops.setMatrixAt(i,M4); }); drops.instanceMatrix.needsUpdate=true; };
    /* ---------- 做飲料的時間軸 ---------- */
    const TL=T==="coffee"?[["倒咖啡",0,1.8],["蓋上杯蓋",1.8,2.5],["套上杯套",2.5,3.3]]:T==="pearl"?[["加珍珠",0,1.2],["倒奶茶",1.1,2.6],["封膜",2.7,3.5],["插吸管",3.5,4.1],["套上杯套",4.1,4.9]]:T==="cream"?[["加冰塊",0,.7],["倒茶",.5,1.9],["加奶蓋",1.9,2.9],["封膜",3,3.8],["插吸管",3.8,4.4],["套上杯套",4.4,5.2]]:[["加果肉跟冰塊",0,1.1],["倒果茶",.9,2.3],["封膜",2.4,3.2],["插吸管",3.2,3.8],["套上杯套",3.8,4.6]];
    const END=TL[TL.length-1][2]+.6, ph=(k,t)=>{ const s=TL.find(x=>x[0]===k); return s?Math.max(0,Math.min(1,(t-s[1])/(s[2]-s[1]))):1; }, ease=v=>1-Math.pow(1-v,3), outBack=v=>{ const c=1.9; return 1+(c+1)*Math.pow(v-1,3)+c*Math.pow(v-1,2); };
    let tm=0, fin=!make, lastStep="", snd={};
    const finish=()=>{ if(fin) return; fin=true; S.lvl=1; S.cream=1; S.seal=1; S.straw=1; S.band=1; S.lidK=1; if(shaker) shaker.visible=false; if(stream) stream.visible=false; if(sealer) sealer.position.y=4.2; F.forEach(f=>{ if(!f.on){ f.on=1; f.m.visible=true; f.p.set((Math.random()-.5)*.5,1.5,(Math.random()-.5)*.5); } }); while(pearlMesh&&P.length<26) addPearl(false); onDone&&onDone(); };
    api.finish=finish;
    const runMake=(t,dt)=>{ const cur=TL.find(x=>t>=x[1]&&t<x[2]); if(cur&&cur[0]!==lastStep){ lastStep=cur[0]; onStep&&onStep(cur[0]); }
      const pourK=T==="coffee"?"倒咖啡":T==="pearl"?"倒奶茶":T==="cream"?"倒茶":"倒果茶", pk=ph(pourK,t), pouring=pk>0&&pk<1;
      S.lvl=ease(pk); if(pouring&&!snd.p){ snd.p=1; CFDS.pour(TL.find(x=>x[0]===pourK)[2]-TL.find(x=>x[0]===pourK)[1]); }
      shaker.visible=pk>0&&pk<1.0001&&t<TL.find(x=>x[0]===pourK)[2]+.2; if(shaker.visible){ cfd3Pour(shaker,stream,Math.sin(Math.min(1,pk*1.6)*Math.PI/2),t,2.03,.12,yL()); }
      stream.visible=pouring; if(pouring){  vtz+=(Math.random()-.5)*.02; }
      if(T==="pearl"&&!O.np){ const k=ph("加珍珠",t); while(P.length<Math.floor(k*26)) addPearl(true); }
      if(T==="cream"){ S.cream=ease(ph("加奶蓋",t)); const kk=ph("加冰塊",t); F.forEach((f,i)=>{ if(!f.on&&kk>i/F.length){ f.on=1; f.m.visible=true; f.p.set((Math.random()-.5)*.4,2.7,(Math.random()-.5)*.4); f.v.set(0,-1,0); } }); }
      if(T==="fruit"){ const kk=ph("加果肉跟冰塊",t); F.forEach((f,i)=>{ if(!f.on&&kk>i/F.length){ f.on=1; f.m.visible=true; f.p.set((Math.random()-.5)*.5,2.8,(Math.random()-.5)*.5); f.v.set(0,-1.2,0); } }); }
      if(clear){ const sp=ph("封膜",t); sealer.position.y=4.2-(4.2-2.04)*(sp<.5?ease(sp*2):1-ease((sp-.5)*2)); if(sp>=.5&&!snd.s){ snd.s=1; CFDS.press(); } S.seal=sp>=.5?1:0; flash.intensity=sp>.45&&sp<.75?Math.sin((sp-.45)/.3*Math.PI)*3:0;
        const kk=ph("插吸管",t); S.straw=outBack(kk); if(kk>.55&&!snd.st){ snd.st=1; CFDS.pop(); } }
      else { S.lidK=outBack(ph("蓋上杯蓋",t)); steam.forEach((s,i)=>{ const q=(t*.35+s.userData.ph)%1; s.position.set(Math.sin(i*2+t)*.18,2.1+q*1.3,Math.cos(i*3)*.1); s.scale.setScalar(.3+q*.6); s.material.opacity=(1-S.lidK*.7)*.22*Math.sin(q*Math.PI); }); }
      const bk=ph("套上杯套",t); S.band=bk<=0?0:outBack(bk); if(bk>0&&!snd.b){ snd.b=1; CFDS.slide(); }
      if(t>END) finish(); };
    /* ---------- 每一格 ---------- */
    let raf=0, last=performance.now(), om=0, sigReq=0;
    const frame=now=>{ if(!alive||!host.isConnected){ dispose(); return; } raf=requestAnimationFrame(frame); if(document.hidden){ last=now; return; }
      const calm=!make&&!drag&&Math.abs(w)<.03&&Math.abs(vtx)+Math.abs(vtz)<.01&&Math.abs(tx-(make?0:Math.max(-.18,Math.min(.18,Math.tan(CFX.ga||0)))))<.01&&Math.abs(CFX.lx||0)<.3&&!P.some(b=>b.v.lengthSq()>.0004); if(calm&&now-last<31) return;   /* 沒在動時一秒畫 30 張就好 */
      const rdt=Math.min(.12,(now-last)/1000), dt=Math.min(.033,rdt); last=now; if(make&&!fin){ tm+=rdt; runMake(tm,dt); }   /* 時間軸照真的時間走（手機慢也不會拖長） */
      if(!drag){ rot+=w*dt; w*=Math.exp(-2.2*dt); if(!make&&Math.abs(w)<.02) rot+=dt*.12; }
      const omega=drag?w:(w+(Math.abs(w)<.02&&!make?.12:0)); const aw=(omega-lastW)/Math.max(dt,.001); lastW=omega;
      /* 液面：杯子突然轉／停，液面往旁邊斜，用彈簧晃回來 */
      const tgx=make?0:Math.max(-.18,Math.min(.18,Math.tan(Math.max(-.6,Math.min(.6,CFX.ga||0)))));   /* 12/17 手機斜拿：液面保持水平；搖手機：液體被甩 */
      vtx+=(-(tx-tgx)*38-vtx*2.6)*dt+Math.max(-3,Math.min(3,aw))*.012-Math.max(-8,Math.min(8,CFX.lx||0))*.9*dt; vtz+=(-tz*38-vtz*2.6)*dt; tx+=vtx*dt; tz+=vtz*dt; tx=Math.max(-.18,Math.min(.18,tx)); tz=Math.max(-.18,Math.min(.18,tz));
      tip+=(tipT-tip)*Math.min(1,dt*5); world.rotation.x=tip*.42; cup.rotation.y=rot; const ca=Math.cos(-rot), sa=Math.sin(-rot), ltx=tx*ca-tz*sa, ltz=tx*sa+tz*ca;
      const y1=yL(), lv=S.lvl>.002; liq.visible=lv; if(lv) liq.userData.set(.075,T==="cream"&&S.cream>0?y1-creamH*S.cream*.15:y1,ltx*S.lvl,ltz*S.lvl,.032);
      if(cream){ cream.visible=S.cream>.01&&lv; if(cream.visible) cream.userData.set(Math.max(.075,y1-creamH*S.cream),y1+.002,ltx,ltz,.03); }
      const om2=omega-0; for(let s=0;s<3;s++){ if(P.length) stepPearls(dt/3,om2); if(F.length) stepFloat(dt/3,om2); }
      stepDrops(dt);
      if(sleeve){ sleeve.position.y=(yS0+yS1)/2-(1-Math.min(1.05,S.band))*.95; sleeve.visible=S.band>.001; sleeve.scale.set(1,1+Math.max(0,S.band-1)*.6,1); sleeve.children.forEach(m=>{ if(m.material) m.material.opacity=Math.min(1,S.band*2); }); }
      if(seal) seal.visible=S.seal>0; if(straw){ straw.visible=S.straw>0; straw.position.y=1.68+(1-S.straw)*2.6; }
      if(lid){ lid.position.y=2+(1-Math.min(1,S.lidK))*1.6; lid.visible=S.lidK>0; lid.scale.y=1+Math.max(0,S.lidK-1)*.6; }
      /* 鏡頭：整杯（含吸管）都在畫面裡 */
      const hTot=clear?3.1:2.4, fv=cam.fov*Math.PI/360, d=Math.max((hTot*.62)/Math.tan(fv),(1.05)/(Math.tan(fv)*cam.aspect))*(make?.9:.74); const cy=clear?1.42:1.15;
      cam.position.set(0,cy+Math.sin(tilt)*d,Math.cos(tilt)*d); cam.lookAt(0,cy-.05+(make?.25:0),0);
      R.render(sc,cam); if(!api._r){ api._r=1; onReady&&onReady(); } };
    const dispose=()=>{ if(!alive&&api._dz) return; api._dz=1; alive=false; cancelAnimationFrame(raf); CFD3.ov=Math.max(0,(CFD3.ov||1)-1); if(!CFD3.ov) delete document.body.dataset.ov; try{ sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); } }); R.dispose(); R.forceContextLoss&&R.forceContextLoss(); }catch(e){} if(R.domElement.parentNode) R.domElement.remove(); };
    api.stop=dispose; api.kick=k=>{ vtx+=k*2.2; vtz+=k*.8; }; api.setLv=setLv; api.drink=on=>{ tipT=on&&!clear?1:0; if(on) vtx+=.05; }; api.setImg=img=>{ if(img) mkSleeve(img); }; api.setSig=setSig; api.rot=()=>rot;
    raf=requestAnimationFrame(frame); host._c3=api; }).catch(()=>{});
  return api; }
