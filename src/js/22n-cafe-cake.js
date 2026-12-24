/* ===== 12/15 生日咖啡廳・生日蛋糕（她：取代拍照背景；3D＋物理做到極限）=====
   ・3D 兩層鮮奶油蛋糕：白瓷蛋糕架、奶油（壽星代表色調淡）、一圈一圈擠花珍珠邊、上層淋面往下滴
   ・粉絲放裝飾：選一種 → 點蛋糕上想放的位置 → 裝飾從上面掉下來，有重力、會彈、會翻、會撞到別的裝飾，最後停穩
   ・可以左右拖動轉蛋糕（有慣性）；蠟燭的火會晃
   ・資料：c.cake=[{id,k,x,z,yw,by,name,ts,d}]（x,z＝蛋糕上的位置；一人一天放一個） */
const CK_TYPES=[["candle","蠟燭"],["berry","草莓"],["macaron","馬卡龍"],["cherry","櫻桃"],["flower","奶油花"],["star","星星餅乾"],["heart","愛心巧克力"],["pearl","糖珠"],["sprink","彩色糖粒"],["tag","名牌"]];
const CK_R1=1, CK_H1=.62, CK_R2=.66, CK_H2=.5, CK_PLATE=1.28, CK_PY=.22;   /* 下層半徑／高、上層半徑／高、蛋糕架半徑、架子高度 */
/* 蛋糕表面高度（裝飾掉下來會停在哪） */
function ckSurf(x,z){ const r=Math.hypot(x,z); if(r<CK_R2*.97) return CK_PY+CK_H1+CK_H2+.02; if(r<CK_R1*.97) return CK_PY+CK_H1+.02; if(r<CK_PLATE) return CK_PY+.02; return 0; }
const ckDay=()=>{ const d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };

/* ---------- 裝飾的 3D 模型 ---------- */
function ckMake(k,name){ const G=new THREE.Group(), M=X3; let rb=.07, lift=0;
  const lathe=(pts,seg=24)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg);
  if(k==="candle"){ const tex=M.ctex(64,256,(x,w,h)=>{ x.fillStyle="#FFF6F0"; x.fillRect(0,0,w,h); x.strokeStyle=["#F4A6C0","#9EC9F4","#B7E3B0","#FFD27A"][Math.random()*4|0]; x.lineWidth=16; for(let y=-w;y<h+w;y+=46){ x.beginPath(); x.moveTo(0,y); x.lineTo(w,y+w*.9); x.stroke(); } });
    const c=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.26,16),new THREE.MeshPhysicalMaterial({map:tex,roughness:.45,clearcoat:.4})); c.position.y=.13; G.add(c);
    const wick=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.03,6),M.matte("#2b2117")); wick.position.y=.275; G.add(wick);
    const fl=new THREE.Mesh(new THREE.SphereGeometry(.022,16,12),new THREE.MeshBasicMaterial({color:0xFFD27A,transparent:true,opacity:.95})); fl.scale.set(.75,1.7,.75); fl.position.y=.315; G.add(fl);
    const core=new THREE.Mesh(new THREE.SphereGeometry(.011,12,10),new THREE.MeshBasicMaterial({color:0xFFFFFF})); core.scale.set(.8,1.6,.8); core.position.y=.3; G.add(core);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:0xFFB347,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending})); gl.scale.set(.28,.32,1); gl.position.y=.31; G.add(gl);
    G.userData.flame=[fl,core,gl]; rb=.05; }
  else if(k==="berry"){ const b=new THREE.Mesh(lathe([[0,0],[.045,.012],[.07,.05],[.072,.085],[.055,.115],[.02,.13],[0,.132]],28),new THREE.MeshPhysicalMaterial({color:M.C("#D7263D"),roughness:.32,clearcoat:.9,clearcoatRoughness:.15}));
    const seeds=new THREE.InstancedMesh(new THREE.SphereGeometry(.0045,6,4),new THREE.MeshStandardMaterial({color:M.C("#F6D365"),roughness:.5}),40), d=new THREE.Object3D();
    for(let i=0;i<40;i++){ const t=.12+Math.random()*.78, y=t*.125, r=[0,.045,.07,.072,.055,.02].reduce((a,_,j,arr)=>a,0); const prof=y<.05?.045+(.07-.045)*(y-.012)/.038:y<.085?.07+(.002)*(y-.05)/.035:.072-(.052)*(y-.085)/.047, a=Math.random()*Math.PI*2; d.position.set(Math.cos(a)*prof*.99,y,Math.sin(a)*prof*.99); d.updateMatrix(); seeds.setMatrixAt(i,d.matrix); }
    const lf=new THREE.Mesh(new THREE.ConeGeometry(.06,.03,7,1,true),new THREE.MeshStandardMaterial({color:M.C("#3E8E41"),roughness:.6,side:THREE.DoubleSide})); lf.position.y=.135; lf.rotation.x=Math.PI;
    G.add(b,seeds,lf); G.rotation.x=0; rb=.075; }
  else if(k==="macaron"){ const col=["#F7B6C8","#BFE3D0","#C9B8F0","#FFE0A3","#A9D6F5"][Math.random()*5|0], sh=new THREE.MeshPhysicalMaterial({color:M.C(col),roughness:.55,clearcoat:.15});
    const shell=lathe([[0,0],[.06,.002],[.072,.012],[.07,.028],[.05,.04],[0,.044]],28), a=new THREE.Mesh(shell,sh), b2=new THREE.Mesh(shell,sh); a.position.y=.05; b2.rotation.x=Math.PI; b2.position.y=.04;
    const fill=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.018,28),M.matte("#FFF7EC",.6)); fill.position.y=.045; G.add(a,b2,fill); rb=.075; lift=-.035; }
  else if(k==="cherry"){ const b=new THREE.Mesh(new THREE.SphereGeometry(.045,24,18),new THREE.MeshPhysicalMaterial({color:M.C("#9B0E26"),roughness:.15,clearcoat:1,clearcoatRoughness:.05})); b.scale.y=.92; b.position.y=.042;
    const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.08,0),new THREE.Vector3(.01,.14,0),new THREE.Vector3(.04,.2,.01)]), st=new THREE.Mesh(new THREE.TubeGeometry(cv,12,.0045,6),M.matte("#4E6B2A")); G.add(b,st); rb=.05; }
  else if(k==="flower"){ const col=["#F7C6D9","#FFFFFF","#FFE7A3","#D9C8F5"][Math.random()*4|0], mt=new THREE.MeshPhysicalMaterial({color:M.C(col),roughness:.6,clearcoat:.1,side:THREE.DoubleSide});
    for(let r=0;r<3;r++){ const n=5+r*2, R=.02+r*.022; for(let i=0;i<n;i++){ const p=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8,0,Math.PI*2,0,Math.PI/2),mt), a=i/n*Math.PI*2+r*.4; p.scale.set(.8,.55,1.2); p.position.set(Math.cos(a)*R,.035-r*.01,Math.sin(a)*R); p.rotation.set(-.4-r*.3,-a+Math.PI/2,0,"YXZ"); G.add(p); } }
    const cen=new THREE.Mesh(new THREE.SphereGeometry(.016,12,10),M.matte("#F6C453",.5)); cen.position.y=.045; G.add(cen); rb=.08; }
  else if(k==="star"||k==="heart"){ const s=new THREE.Shape(); if(k==="star"){ for(let i=0;i<10;i++){ const a=i/10*Math.PI*2-Math.PI/2, r=i%2?.036:.08; i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r); } s.closePath(); }
    else { s.moveTo(0,-.06); s.bezierCurveTo(-.09,.0,-.06,.07,0,.035); s.bezierCurveTo(.06,.07,.09,0,0,-.06); }
    const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:3,curveSegments:16}); g.center();
    const m=new THREE.Mesh(g,k==="star"?new THREE.MeshPhysicalMaterial({color:M.C("#E9B872"),roughness:.65,clearcoat:.2}):new THREE.MeshPhysicalMaterial({color:M.C("#5A2E1F"),roughness:.28,clearcoat:.8}));
    m.rotation.x=-Math.PI/2+.25; m.position.y=.03; G.add(m); rb=.08; }
  else if(k==="pearl"){ const mt=new THREE.MeshStandardMaterial({color:M.C("#EDEDF2"),metalness:1,roughness:.12}); for(let i=0;i<5;i++){ const p=new THREE.Mesh(new THREE.SphereGeometry(.014,14,10),mt); p.position.set((Math.random()-.5)*.08,.014,(Math.random()-.5)*.08); G.add(p); } rb=.06; G.userData.loose=1; }
  else if(k==="sprink"){ const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0055,.0055,.026,6),new THREE.MeshStandardMaterial({roughness:.4}),36), d=new THREE.Object3D(), cols=["#FF7FA8","#7FD3FF","#FFE066","#9BE58A","#C79BFF","#FFFFFF"].map(c=>M.C(c));
    for(let i=0;i<36;i++){ d.position.set((Math.random()-.5)*.16,.006,(Math.random()-.5)*.16); d.rotation.set(Math.PI/2,0,Math.random()*Math.PI); d.updateMatrix(); im.setMatrixAt(i,d.matrix); im.setColorAt(i,cols[i%6]); } G.add(im); G.userData.sprink=im; rb=.09; }
  else if(k==="tag"){ const tex=M.ctex(256,128,(x,w,h)=>{ x.fillStyle="#3B2117"; x.fillRect(0,0,w,h); x.strokeStyle="rgba(255,226,186,.55)"; x.lineWidth=5; x.strokeRect(8,8,w-16,h-16); x.fillStyle="#FFE9C9"; x.textAlign="center"; x.textBaseline="middle"; x.font=`italic 700 46px ${SERIF}`; x.fillText(String(name||"").slice(0,12),w/2,h/2+2); });
    const pl=new THREE.Mesh(M.rbox(.2,.1,.012,.01,2),[0,1,2,3,4,5].map(i=>i===4?new THREE.MeshPhysicalMaterial({map:tex,roughness:.3,clearcoat:.8}):new THREE.MeshPhysicalMaterial({color:M.C("#3B2117"),roughness:.3,clearcoat:.8})));
    pl.rotation.x=-.35; pl.position.y=.055; G.add(pl); const st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.08,6),M.gold()); st.position.y=.01; G.add(st); rb=.1; }
  G.scale.setScalar(1.55); rb*=1.55; lift*=1.55; G.userData.rb=rb; G.userData.lift=lift; G.traverse(o=>{ if(o.isMesh){ o.castShadow=false; } }); return G; }

/* ---------- 蛋糕本體 ---------- */
function ckBuild(col){ const M=X3, root=new THREE.Group(), base=new THREE.Color(col), hsl={}; base.getHSL(hsl); const cream=new THREE.Color("#FFF3E6").lerp(new THREE.Color().setHSL(hsl.h,Math.min(.8,Math.max(.4,hsl.s)),.8),.42).convertSRGBToLinear(), deep=new THREE.Color().setHSL(hsl.h,Math.min(.85,Math.max(.45,hsl.s+.1)),.58).convertSRGBToLinear();   /* 奶油＝代表色調淡、淋面＝代表色 */
  const lathe=(pts,seg=72)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg);
  /* 白瓷蛋糕架 */
  const porc=new THREE.MeshPhysicalMaterial({color:M.C("#FBFAF7"),roughness:.18,clearcoat:1,clearcoatRoughness:.06});
  root.add(new THREE.Mesh(lathe([[0,0],[.42,0],[.46,.015],[.44,.03],[.16,.07],[.1,.16],[.12,.2],[CK_PLATE-.04,CK_PY-.012],[CK_PLATE,CK_PY],[CK_PLATE-.02,CK_PY+.012],[0,CK_PY+.012]]),porc));
  /* 奶油（霧面、有一點點亮） */
  /* 抹刀紋：橫向一圈一圈淡淡的刮痕（凹凸貼圖） */
  const bump=M.ctex(512,256,(x,w,h)=>{ x.fillStyle="#808080"; x.fillRect(0,0,w,h); for(let i=0;i<70;i++){ const y=Math.random()*h, g=110+Math.random()*60|0; x.strokeStyle=`rgb(${g},${g},${g})`; x.lineWidth=1+Math.random()*3; x.beginPath(); x.moveTo(0,y); for(let X=0;X<=w;X+=16) x.lineTo(X,y+Math.sin(X*.02+i)*2); x.stroke(); } }); bump.wrapS=bump.wrapT=THREE.RepeatWrapping; bump.encoding=THREE.LinearEncoding;
  const crm=new THREE.MeshPhysicalMaterial({color:cream,roughness:.58,clearcoat:.12,clearcoatRoughness:.5,envMapIntensity:.55,bumpMap:bump,bumpScale:.004});
  const tier=(R,y0,H)=>{ const r=.06; return new THREE.Mesh(lathe([[0,y0],[R-.004,y0],[R,y0+.01],[R,y0+H-r],[R-r*.29,y0+H-r*.29],[R-r,y0+H],[0,y0+H]]),crm); };
  root.add(tier(CK_R1,CK_PY,CK_H1), tier(CK_R2,CK_PY+CK_H1,CK_H2));
  /* 擠花珍珠邊（一顆一顆擠出來的小奶油球） */
  const bead=(R,y,n,s,mt)=>{ const im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),mt,n), d=new THREE.Object3D(); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; d.position.set(Math.cos(a)*R,y,Math.sin(a)*R); d.rotation.set(0,-a,0); d.scale.set(s*.9,s*1.05,s*1.25); d.updateMatrix(); im.setMatrixAt(i,d.matrix); } return im; };
  const pip=new THREE.MeshPhysicalMaterial({color:new THREE.Color("#FFFDF9").lerp(cream,.25),roughness:.55,clearcoat:.2,envMapIntensity:.6});
  root.add(bead(CK_R1+.005,CK_PY+.03,64,.035,pip), bead(CK_R2+.004,CK_PY+CK_H1+.028,46,.03,pip), bead(CK_R1-.045,CK_PY+CK_H1-.005,60,.026,pip));
  /* 上層的淋面：頂上一層亮亮的，往下滴（每一滴長短不一） */
  const glz=new THREE.MeshPhysicalMaterial({color:deep,roughness:.16,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.9}), yT=CK_PY+CK_H1+CK_H2;
  root.add(new THREE.Mesh(lathe([[0,yT+.014],[CK_R2-.07,yT+.014],[CK_R2-.015,yT+.006],[CK_R2+.012,yT-.02],[CK_R2+.016,yT-.05],[CK_R2+.006,yT-.065]]),glz));
  const nD=34, cyl=new THREE.InstancedMesh(new THREE.CylinderGeometry(1.2,.85,1,12),glz,nD), tip=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,10),glz,nD), d=new THREE.Object3D();
  for(let i=0;i<nD;i++){ const a=i/nD*Math.PI*2+Math.random()*.08, L=.05+Math.pow(Math.random(),1.6)*.26, w=.02+Math.random()*.012, R=CK_R2+.004;   /* 滴：貼著側面、上粗下細、尾巴圓圓一滴 */
    d.position.set(Math.cos(a)*R,yT-.05-L/2,Math.sin(a)*R); d.rotation.set(0,-a,0); d.scale.set(w*.55,L,w); d.updateMatrix(); cyl.setMatrixAt(i,d.matrix);
    d.position.set(Math.cos(a)*(R+.003),yT-.05-L,Math.sin(a)*(R+.003)); d.scale.set(w*.75,w*1.25,w*1.15); d.updateMatrix(); tip.setMatrixAt(i,d.matrix); }
  root.add(cyl,tip);
  /* 下層側面：一圈細細的奶油抹痕（刮刀紋），用法線貼圖做 */
  return root; }

/* ---------- 物理：裝飾掉下來 ---------- */
function ckStep(b,dt,B){ const g=-9.8*.55; b.v.y+=g*dt; b.p.addScaledVector(b.v,dt); b.q.multiply(new THREE.Quaternion().setFromAxisAngle(b.w.clone().normalize(),b.w.length()*dt||0));
  const h=ckSurf(b.p.x,b.p.z)+b.rb*.25; let ground=false;
  if(b.p.y<h){ /* 撞到蛋糕表面：反彈＋摩擦＋往下翻 */ b.p.y=h; if(b.v.y<0){ b.v.y=-b.v.y*b.rest; if(Math.abs(b.v.y)<.12) b.v.y=0; } b.v.x*=.82; b.v.z*=.82; b.w.multiplyScalar(.75); ground=true; }
  /* 從層的邊緣掉下去：往外推一點 */
  const r=Math.hypot(b.p.x,b.p.z); if(!ground&&b.p.y<CK_PY+CK_H1+CK_H2&&r>CK_R2*.97&&r<CK_R2*1.04&&b.p.y>CK_PY+CK_H1){ b.v.x+=b.p.x/r*.6*dt*10; b.v.z+=b.p.z/r*.6*dt*10; }
  /* 撞到別的裝飾：推開、疊上去 */
  B.forEach(o=>{ if(o===b) return; const dx=b.p.x-o.p.x, dy=b.p.y-o.p.y, dz=b.p.z-o.p.z, dd=Math.hypot(dx,dy,dz), m=(b.rb+o.rb)*.62; if(dd<m&&dd>1e-5){ const k=(m-dd)/dd; b.p.x+=dx*k*.6; b.p.z+=dz*k*.6; if(dy>0){ b.p.y+=dy*k*.6; if(b.v.y<0) b.v.y*=-.3; } b.v.x+=dx*k*6; b.v.z+=dz*k*6; } });
  /* 停下來時慢慢站正（蠟燭要直的） */
  if(ground){ const up=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,b.yw,0)); b.q.slerp(up,Math.min(1,dt*(b.k==="sprink"||b.k==="pearl"?2:7))); }
  b.rest=Math.max(.05,b.rest*.985); const still=ground&&Math.abs(b.v.y)<.02&&Math.hypot(b.v.x,b.v.z)<.03; b.calm=still?(b.calm||0)+dt:0; return b.calm>.5; }

/* ---------- 場景 ---------- */
function cfCake(host,c,{onPick}={}){ if(!host||!C3.gl()) return null; let api={stop(){}}, alive=true;
  loadThree().then(()=>{ if(!alive||!host.isConnected) return; const W=host.clientWidth||340, H=host.clientHeight||300, R=X3.renderer(true); R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)); R.setSize(W,H); R.setClearColor(0,0); R.toneMappingExposure=1.05; R.domElement.className="ck-cv"; host.appendChild(R.domElement);
    const sc=new THREE.Scene(); sc.environment=X3.env(R); sc.add(new THREE.AmbientLight(0xfff3e6,.18)); const key=new THREE.DirectionalLight(0xfff0dc,1.35); key.position.set(3,5,2.5); sc.add(key); const fill=new THREE.DirectionalLight(0xffe6f0,.22); fill.position.set(-4,1.5,2); sc.add(fill); const rimL=new THREE.DirectionalLight(0xffffff,.45); rimL.position.set(-2,3,-4); sc.add(rimL);
    const cam=new THREE.PerspectiveCamera(30,W/H,.05,50), col=cfxCol(c.mid), world=new THREE.Group(); sc.add(world); world.add(ckBuild(col));
    /* 桌面上的柔影 */
    const shTex=X3.ctex(128,128,(x,w,h)=>{ const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); g.addColorStop(0,"rgba(0,0,0,.55)"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,0,w,h); });
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=.001; world.add(sh);
    const blob=()=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false,opacity:.55})); m.rotation.x=-Math.PI/2; return m; };
    let rot=-.5, vr=0, drag=null, tilt=.42; const B=[], flames=[], picks=[];
    const place=(it,anim)=>{ const g=ckMake(it.k,it.name), rb=g.userData.rb, s=blob(); s.scale.set(rb*2.4,rb*2.4,1); world.add(g,s); const yw=it.yw||0;
      const b={id:it.id,k:it.k,g,s,rb,p:new THREE.Vector3(it.x,anim?2.6:ckSurf(it.x,it.z)+rb*.25,it.z),v:new THREE.Vector3((Math.random()-.5)*.3,0,(Math.random()-.5)*.3),w:anim?new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9):new THREE.Vector3(),q:anim?new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*3,Math.random()*3,Math.random()*3)):new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yw,0)),yw,rest:anim?.42:0,live:!!anim,lift:g.userData.lift};
      B.push(b); if(g.userData.flame) flames.push(g.userData.flame); return b; };
    (c.cake||[]).slice(-120).forEach(it=>place(it,false));
    const sync=b=>{ b.g.position.set(b.p.x,b.p.y-b.rb*.25+(b.lift||0),b.p.z); b.g.quaternion.copy(b.q); const h=ckSurf(b.p.x,b.p.z); b.s.position.set(b.p.x,h+.002,b.p.z); const dh=Math.max(0,b.p.y-h); b.s.material.opacity=.5/(1+dh*6); b.s.scale.setScalar(b.rb*2.4*(1+dh*.8)); };
    B.forEach(sync);
    const ray=new THREE.Raycaster(), v2=new THREE.Vector2(), hitTop=(cx,cy)=>{ const r=R.domElement.getBoundingClientRect(); v2.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1); ray.setFromCamera(v2,cam);
      for(const [y,rad] of [[CK_PY+CK_H1+CK_H2+.012,CK_R2*.92],[CK_PY+CK_H1,CK_R1*.94]]){ const t=(y-ray.ray.origin.y)/ray.ray.direction.y; if(t<=0) continue; const p=ray.ray.origin.clone().addScaledVector(ray.ray.direction,t), lp=world.worldToLocal(p.clone()); const rr=Math.hypot(lp.x,lp.z); if(rr<rad&&(y>CK_PY+CK_H1+.01||rr>CK_R2*1.02)) return lp; }
        /* 12/25 她：蛋糕超難裝飾（點到側面、邊邊就沒反應）→ 沒點準就放到最近的可放位置 */
        for(const [y,lo,hi,lim] of [[CK_PY+CK_H1+CK_H2+.012,0,CK_R2*.88,CK_R2*1.3],[CK_PY+CK_H1,CK_R2*1.08,CK_R1*.9,CK_R1*1.3]]){ const t=(y-ray.ray.origin.y)/ray.ray.direction.y; if(t<=0) continue; const lp=world.worldToLocal(ray.ray.origin.clone().addScaledVector(ray.ray.direction,t)); const rr=Math.hypot(lp.x,lp.z)||1e-6; if(rr>lim) continue; const k=Math.min(hi,Math.max(lo,rr))/rr; lp.x*=k; lp.z*=k; lp.y=y; return lp; }
        return null; };
    const cv=R.domElement; cv.style.touchAction="pan-y";
    cv.addEventListener("pointerdown",e=>{ drag={x:e.clientX,y:e.clientY,r:rot,t:performance.now(),mv:0}; vr=0; });
    cv.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x; drag.mv=Math.max(drag.mv,Math.abs(dx)+Math.abs(e.clientY-drag.y)); if(drag.mv>6){ const nr=drag.r+dx/W*3.2; vr=nr-rot; rot=nr; } });
    const up=e=>{ if(!drag) return; const tap=drag.mv<12; drag=null; if(tap&&onPick){ const p=hitTop(e.clientX,e.clientY); if(p) onPick(p.x,p.z); else if(ui.ckK) toast("點蛋糕上面就好"); } }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",()=>{ drag=null; });
    let raf=0, last=performance.now(), t=0;
    const frame=now=>{ if(!alive||!host.isConnected){ dispose(); return; } raf=requestAnimationFrame(frame); if(document.hidden){ last=now; return; }
      const busy=drag||Math.abs(vr)>.0004||B.some(b=>b.live); if(!busy&&now-last<31) return;   /* 12/16 省電：沒人在動時一秒畫 30 張就好 */
      const dt=Math.min(.033,(now-last)/1000); last=now; t+=dt;
      if(!drag){ rot+=vr; vr*=.93; if(Math.abs(vr)<.0004) rot+=dt*.06; }
      world.rotation.y=rot; const d=Math.max(5.4,1.55/(.268*cam.aspect)); cam.position.set(0,.7+d*Math.sin(tilt),d*Math.cos(tilt)); cam.lookAt(0,.62,0);
      B.forEach(b=>{ if(!b.live) return; for(let s=0;s<3;s++){ if(ckStep(b,dt/3,B)){ b.live=false; b.v.set(0,0,0); b.w.set(0,0,0); if(b.done) b.done(b); break; } } sync(b); });
      flames.forEach((f,i)=>{ const k=1+Math.sin(t*14+i*2.3)*.08+Math.sin(t*23+i)*.05; f[0].scale.set(.75*(2-k),1.7*k,.75*(2-k)); f[0].position.x=Math.sin(t*9+i)*.003; f[2].material.opacity=.6+Math.sin(t*17+i)*.12; });
      R.render(sc,cam); };
    raf=requestAnimationFrame(frame);
    const dispose=()=>{ cancelAnimationFrame(raf); try{ sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); const m=o.material; (Array.isArray(m)?m:m?[m]:[]).forEach(x=>{ x.map&&x.map.dispose(); x.dispose(); }); }); sc.environment&&sc.environment.dispose(); R.dispose(); R.forceContextLoss&&R.forceContextLoss(); }catch(e){} };
    api={ stop(){ alive=false; dispose(); }, sync(L){ const have=new Set(B.map(b=>b.id)); (L||[]).slice(-120).forEach(it=>{ if(!have.has(it.id)) place(it,true); }); },   /* 別人新放的裝飾：直接掉下來 */
      drop(it,done){ const b=place(it,true); b.done=done; vr=0; const want=-Math.atan2(it.z,it.x)+Math.PI/2; /* 轉到放的那一面 */ rot+=0; return b; },
      resize(){ const w=host.clientWidth, h=host.clientHeight; if(!w||!h) return; R.setSize(w,h); cam.aspect=w/h; cam.updateProjectionMatrix(); } };
    host._ck=api; }).catch(()=>{});
  return { stop(){ alive=false; if(host._ck) host._ck.stop(); }, get api(){ return host._ck; } }; }

/* ---------- 「蛋糕」分頁 ---------- */
function cfCakeHtml(c,w,fan){ const mid=c.mid, dk=(w.open||w.prep)&&!(w.diff<=0&&!w.demo), n=(c.cake||[]).length, me=cfMe(), done=(c.cake||[]).some(x=>x.by===me&&x.d===ckDay());
  return `<div class="ck-box" data-mid="${mid}"><div class="ck-st" id="ckSt" data-keep="ck:${mid}"></div>
    <div class="ck-cap"><b>生日蛋糕</b><small>${n?`${n} 個裝飾・`:""}${fan&&dk?(done?"今天放過了，明天可以再放一個":"選一種，再點蛋糕上想放的位置"):(w.diff<=0&&w.open&&!w.demo?"生日快樂！蛋糕已經完成，大家一起裝飾的":"大家一起裝飾的蛋糕")}</small></div>
    ${fan&&dk&&!done?`<div class="ck-pk">${CK_TYPES.map(([k,t])=>`<button data-a="ckPick" data-v="${mid}" data-k="${k}" class="${ui.ckK===k?"on":""}">${t}</button>`).join("")}</div>`:""}</div>`; }
function cfCakeBoot(){ const box=document.querySelector(".ck-box"), st=box&&box.querySelector("#ckSt"); if(!st||st._on) return; st._on=1; const mid=box.dataset.mid, c=cfCur(mid)||((ui.cfDemoC&&ui.cfDemoC.mid===mid)?ui.cfDemoC:null); if(!c) return;
  cfCake(st,c,{onPick:(x,z)=>{ if(!ui.ckK){ toast("先在下面選一種裝飾"); return; } cfCakeAdd(mid,ui.ckK,x,z); }}); }
setInterval(()=>{ const s=document.querySelector(".ck-box #ckSt"); if(s&&!s._on) cfCakeBoot(); else if(s&&s._ck&&s._ck.sync){ const b=s.closest(".ck-box"), c=b&&cfCur(b.dataset.mid); if(c) s._ck.sync(c.cake); } },1500);
function cfCakeAdd(mid,k,x,z){ const c=cfCur(mid); if(!c){ toast("這間咖啡廳現在不能佈置"); return; } try{ const w=cfWindow(mid); if(w&&!w.demo&&w.diff<=0){ toast("生日當天蛋糕已經完成，不能再放了"); return; } }catch(e){} const me=cfMe(); if(!me) return; c.cake=c.cake||[]; if(c.cake.some(i=>i.by===me&&i.d===ckDay())){ toast("今天已經放過一個了，明天再來"); return; }
  const it={id:"k"+Date.now().toString(36),k,x:+x.toFixed(3),z:+z.toFixed(3),yw:+(Math.random()*Math.PI*2).toFixed(2),by:me,name:ME.name,ts:Date.now(),d:ckDay()};
  const st=document.querySelector(".ck-box #ckSt"), api=st&&st._ck;
  const save=b=>{ const c2=cfCur(mid); if(!c2) return; if(b){ it.x=+b.p.x.toFixed(3); it.z=+b.p.z.toFixed(3); } c2.cake=(c2.cake||[]).concat([it]).slice(-150); cfPut(c2); ui.ckK=null; const cap=document.querySelector(".ck-box .ck-cap small"); if(cap) cap.textContent=`${c2.cake.length} 個裝飾・今天放過了，明天可以再放一個`; const pk=document.querySelector(".ck-box .ck-pk"); if(pk) pk.remove(); toast("放上去了"); };
  if(api&&api.drop) api.drop(it,save); else save(null); }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="ckPick"]'); if(!b) return; e.stopImmediatePropagation(); ui.ckK=ui.ckK===b.dataset.k?null:b.dataset.k; b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.k===ui.ckK)); if(ui.ckK) toast("點蛋糕上想放的位置"); },true);
