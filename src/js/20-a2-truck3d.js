/* =========================================================
   應援餐車 3D
   ========================================================= */
const TRUCK_PAL=[{n:"珍珠白",body:"#F2EEE8",trim:"#D9BC8C",deep:"#2C2733",soft:"#FBF8F3"},{n:"玫瑰霧",body:"#E7C2C6",trim:"#D2A77E",deep:"#4A2E36",soft:"#F8ECEC"},{n:"香檳",body:"#E6D5B5",trim:"#B48E5C",deep:"#3B3022",soft:"#F7F0E2"},
  {n:"午夜藍",body:"#1F2742",trim:"#D9BC8C",deep:"#141A2E",soft:"#E9ECF5"},{n:"鼠尾草",body:"#B7C4B1",trim:"#C6A271",deep:"#2E3A2C",soft:"#EEF2EB"},{n:"薰衣草",body:"#CBBFE3",trim:"#C9A57A",deep:"#352C4A",soft:"#F1EDF8"}];
/* 裁切框＝餐車上那一格的比例：窗口這側 360×260、另一側大橫幅 340×380、杯套 102×112 */
const TK_IMG_R={banner:360/260,banner2:340/380,sleeve:102/112};
const TRUCK_DECO0=()=>({pal:0,slogan:"",from:"",menu:["","",""],banner:null,banner2:null,sleeve:null,balloons:true,lights:true,flowers:true,ribbon:true,stand:true});
const TRUCK3D=(()=>{
  let inst=null;   /* 同一時間只有一台在畫（換頁時把畫布搬到新的位置，不重新載入） */
  function photo(x,img,X,Y,W,H,P,r){ X3.rr(x,X,Y,W,H,r); x.fillStyle=P.soft; x.fill(); x.save(); X3.rr(x,X,Y,W,H,r); x.clip();
    if(img){ const s=Math.max(W/img.width,H/img.height), w=img.width*s, h=img.height*s; x.drawImage(img,X+(W-w)/2,Y+(H-h)/2,w,h); }
    else { const g=x.createLinearGradient(X,Y,X+W,Y+H); g.addColorStop(0,P.soft); g.addColorStop(1,P.body); x.fillStyle=g; x.fillRect(X,Y,W,H); x.fillStyle=P.trim; x.globalAlpha=.45; x.beginPath(); x.arc(X+W/2,Y+H*.42,W*.17,0,7); x.fill(); x.beginPath(); x.ellipse(X+W/2,Y+H*1.04,W*.38,H*.34,0,0,7); x.fill(); x.globalAlpha=1; }
    x.restore(); }
  const loadImg=src=>new Promise(res=>{ if(!src){ res(null); return; } const i=newImg(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; });
  async function build(I){ const d=I.deco, P=TRUCK_PAL[d.pal]||TRUCK_PAL[0], my=++I.ver;
    const [ban,ban2,slv]=await Promise.all([loadImg(d.banner),loadImg(d.banner2||d.banner),loadImg(d.sleeve)]);   /* 兩側各自一張（舊的餐車只有一張就兩邊共用） */ if(my!==I.ver||I.dead) return;
    try{ await Promise.race([document.fonts.load(`700 40px "Playfair Display"`),new Promise(r=>setTimeout(r,1200))]); }catch(e){}
    if(I.truck){ I.scene.remove(I.truck,I.props); [I.truck,I.props].forEach(G=>G&&G.traverse(o=>{ if(o.geometry) o.geometry.dispose(); [].concat(o.material||[]).forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); }); })); }
    const g=new THREE.Group(), A=I.anim={balloons:[],glows:[],steam:[]};
    const add=(geo,m,x,y,z,o={})=>{ const me=new THREE.Mesh(geo,m); me.position.set(x,y,z); if(o.rx) me.rotation.x=o.rx; if(o.ry) me.rotation.y=o.ry; if(o.rz) me.rotation.z=o.rz; if(o.s) me.scale.set(...o.s); me.castShadow=o.shadow!==false; me.receiveShadow=true; (o.to||g).add(me); return me; };
    const plane=(w,h,tex,x,y,z,ry=0,o={})=>{ const m=new THREE.MeshPhysicalMaterial({map:tex,roughness:o.rough??.45,clearcoat:o.coat??.3,clearcoatRoughness:.1,transparent:!!o.alpha,alphaTest:o.alpha?.5:0,side:o.ds?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:.5});
      const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); me.position.set(x,y,z); me.rotation.y=ry; if(o.rx!=null){ me.rotation.order="YXZ"; me.rotation.x=o.rx; } me.castShadow=!!o.cast; me.receiveShadow=true; g.add(me); return me; };
    const body=X3.paint(P.body), gold=X3.gold(P.trim), chrome=X3.chrome(), glass=X3.glass(), ink=P.deep, ink2=X3.matte("#3A2E2A",.6);
    const name=d.name||"HAECHU", title=d.title||name, slogan=(d.slogan||"").trim()||"一起加油！", from=(d.from||"").trim()||"粉絲", menu=(d.menu||[]).map(s=>(s||"").trim());
    const M=[menu[0]||`${name} 拿鐵`,menu[1]||"香草可頌",menu[2]||"草莓氣泡飲"];
    /* 12/9 二版：經典復古餐車（圓鼻子、整片車頂一樣高、雙色烤漆、車身直條凹凸紋、門縫） */
    const lowC=new THREE.Color(P.body).lerp(new THREE.Color(P.deep),.3).getStyle(), low=X3.paint("#"+new THREE.Color(lowC).getHexString());
    const cut=y=>[new THREE.Plane(new THREE.Vector3(0,1,0),-y)], cutB=y=>[new THREE.Plane(new THREE.Vector3(0,-1,0),y)];
    { const sh=new THREE.Shape(), th=Math.asin(.15/.48), arch=x=>sh.absarc(x,.4,.48,Math.PI-th,th,true);
      sh.moveTo(-1.88,.55); arch(-1.35); sh.lineTo(1.55-.456,.55); arch(1.55); sh.lineTo(2.06,.55); sh.quadraticCurveTo(2.2,.55,2.2,.7); sh.lineTo(2.2,1.06); sh.quadraticCurveTo(2.22,1.3,2.12,1.4);
      sh.lineTo(2.03,2.1); sh.quadraticCurveTo(2,2.42,1.68,2.42); sh.lineTo(-1.72,2.42); sh.quadraticCurveTo(-2,2.42,-2,2.14); sh.lineTo(-2,.67); sh.quadraticCurveTo(-2,.55,-1.88,.55);
      { const o=new THREE.Path(); o.moveTo(-1.55,1.17); o.lineTo(-1.55,2.03); o.lineTo(-.01,2.03); o.lineTo(-.01,1.17); o.lineTo(-1.55,1.17); sh.holes.push(o); }   /* 1/2 出餐窗口真的挖開（另一側被大橫幅蓋住） */
      const geo=new THREE.ExtrudeGeometry(sh,{depth:1.74,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:8,curveSegments:28}); geo.translate(0,0,-.87); geo.computeVertexNormals();
      body.clippingPlanes=cut(1.04); low.clippingPlanes=cutB(1.04); body.clipShadows=low.clipShadows=true; add(geo,body,0,0,0); add(geo,low,0,0,0); }
    // 腰線（香檳金）
    add(X3.rbox(4.4,.05,1.95,.025),gold,.1,1.04,0);
    // 車身下半直條凹凸紋（輪拱中間＋車尾）、車頂縱向凹凸紋
    [.955,-.955].forEach(z=>{ for(let x=-.78;x<=1.0;x+=.11) add(X3.rbox(.055,.36,.03,.014),low,x,.8,z,{shadow:false}); for(let x=-1.95;x<=-1.86;x+=.09) add(X3.rbox(.05,.3,.03,.012),low,x,.82,z,{shadow:false}); });
    [-.62,-.31,.31,.62].forEach(z=>add(X3.rbox(3.3,.035,.05,.017),body,-.1,2.505,z,{shadow:false}));
    // 門縫（駕駛座門）、門把、上車踏板
    const seam=X3.matte(P.deep,.6); [.953,-.953].forEach(z=>{ add(X3.rbox(.014,1.3,.012,.006),seam,1.16,1.5,z*1.003,{shadow:false}); add(X3.rbox(.014,.5,.012,.006),seam,1.16,.84,z*1.003,{shadow:false}); });
    // 前後保險桿（鍍鉻）＋直條水箱罩
    add(X3.rbox(.2,.2,1.98,.09),chrome,2.3,.66,0); add(X3.rbox(.2,.2,1.98,.09),chrome,-2.1,.66,0);
    add(X3.rbox(.04,.34,.5,.03),chrome,2.285,1.0,0,{shadow:false}); for(let i=0;i<7;i++) add(X3.rbox(.03,.3,.02,.008),X3.matte(P.deep,.5),2.3,1.0,-.18+i*.06,{shadow:false});
    // 兩片式擋風玻璃、駕駛座側窗、後照鏡
    { const gm=X3.glass("#2A3142",.75), len=Math.hypot(.09,.7), rz=Math.atan2(.09,.7);
      [.4,-.4].forEach(z=>add(X3.rbox(.03,len*.9,.74,.05),gm,2.15,1.76,z,{rz,shadow:false})); add(X3.rbox(.04,len*.92,.04,.015),chrome,2.155,1.76,0,{rz,shadow:false});
      const wsh=new THREE.Shape(); wsh.moveTo(1.3,1.48); wsh.lineTo(2.08,1.48); wsh.lineTo(2.0,2.12); wsh.quadraticCurveTo(1.97,2.24,1.86,2.24); wsh.lineTo(1.3,2.24); wsh.lineTo(1.3,1.48);
      [1,-1].forEach(k=>{ const m=new THREE.Mesh(new THREE.ShapeGeometry(wsh),gm); m.position.z=k*.962; if(k<0){ m.rotation.y=Math.PI; m.scale.x=-1; } g.add(m);
        add(X3.rbox(.2,.045,.05,.02),chrome,1.42,1.32,k*.975,{shadow:false});
        add(new THREE.CylinderGeometry(.015,.015,.24,10),chrome,2.04,1.6,k*1.06,{rz:Math.PI/2,shadow:false}); add(X3.rbox(.06,.2,.14,.03),X3.paint(P.body),1.98,1.68,k*1.17); add(new THREE.PlaneGeometry(.12,.17),chrome,2.015,1.68,k*1.17,{ry:Math.PI/2,shadow:false}); }); }
    // 車燈：圓形大燈在鼻子兩側（鍍鉻燈圈＋發光燈罩＋光暈）；車尾紅燈
    A.lamps=[]; const glow=(c,x,y,z,sz)=>{ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:X3.C(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6})); sp.position.set(x,y,z); sp.scale.set(sz,sz,1); g.add(sp); A.lamps.push({sp,sz}); return sp; };
    [.66,-.66].forEach(z=>{ add(new THREE.TorusGeometry(.14,.03,12,40),chrome,2.27,1.0,z,{ry:Math.PI/2,shadow:false}); add(new THREE.SphereGeometry(.13,28,18),X3.emit("#FFF4D6",1.6),2.26,1.0,z,{s:[.35,1,1],shadow:false}); glow("#FFE9B8",2.36,1.0,z,.36);
      add(X3.rbox(.05,.08,.2,.02),X3.emit("#FFB347",1.2),2.27,.8,z*1.2,{shadow:false}); });
    [.74,-.74].forEach(z=>{ add(X3.rbox(.05,.26,.14,.03),X3.emit("#E0303F",1.3),-2.09,1.12,z,{shadow:false}); glow("#FF4050",-2.16,1.12,z,.3); });
    // 車牌（前後，寫團名）
    { const pl=X3.ctex(320,110,(x,w,h)=>{ x.fillStyle="#F6F2EA"; X3.rr(x,0,0,w,h,14); x.fill(); x.strokeStyle=ink; x.lineWidth=5; X3.rr(x,6,6,w-12,h-12,10); x.stroke(); x.fillStyle=ink; x.textAlign="center"; x.textBaseline="middle"; let f=58; x.font=`700 ${f}px ${SERIF}`; const s=name.toUpperCase().slice(0,10); while(f>24&&x.measureText(s).width>w-36){ f-=4; x.font=`700 ${f}px ${SERIF}`; } x.fillText(s,w/2,h/2+3); });
      plane(.5,.17,pl,2.41,.66,0,Math.PI/2,{coat:.6}); plane(.5,.17,pl,-2.21,.66,0,-Math.PI/2,{coat:.6}); }
    // 車頂冷氣、排氣管、上車踏板
    add(X3.rbox(.8,.16,.66,.06),X3.paint("#E8E6E2",{rough:.4}),-1.1,2.6,0); for(let i=0;i<5;i++) add(X3.rbox(.66,.012,.02,.005),X3.matte("#9C9AA0",.5),-1.1,2.68,-.24+i*.12,{shadow:false});
    add(new THREE.CylinderGeometry(.045,.05,.36,16),chrome,-2.08,.42,-.55,{rz:Math.PI/2});
    add(X3.rbox(.5,.04,.2,.02),X3.matte("#2A2730",.6),1.62,.5,1.02);
    // 輪子：輪胎有圓角和胎紋、鍍鉻輪框六支輻條、金色中心蓋＋螺帽；輪拱飾邊
    { const tread=X3.ctex(512,64,(x,w,h)=>{ x.fillStyle="#2A272E"; x.fillRect(0,0,w,h); x.fillStyle="#141217"; for(let i=0;i<64;i++){ x.fillRect(i*8,0,3,h); } x.fillStyle="#1B191F"; x.fillRect(0,h*.45,w,h*.1); }); tread.wrapS=THREE.RepeatWrapping; tread.encoding=THREE.LinearEncoding;
      const prof=[[.25,-.15],[.33,-.158],[.38,-.145],[.4,-.105],[.402,0],[.4,.105],[.38,.145],[.33,.158],[.25,.15]].map(([r,y])=>new THREE.Vector2(r,y)), tireG=new THREE.LatheGeometry(prof,56);
      const tireM=new THREE.MeshStandardMaterial({color:X3.C("#26232A"),roughness:.88,metalness:0,bumpMap:tread,bumpScale:.025,envMapIntensity:.4});
      const rimG=new THREE.LatheGeometry([[0,.12],[.17,.12],[.235,.1],[.255,.06],[.25,.02],[.24,-.02]].map(([r,y])=>new THREE.Vector2(r,y)),48);
      [-1.35,1.55].forEach(x=>[1,-1].forEach(k=>{ const wg=new THREE.Group(); wg.position.set(x,.4,k*.86); g.add(wg); if(k<0) wg.rotation.y=Math.PI;
        const tm=new THREE.Mesh(tireG,tireM); tm.rotation.x=Math.PI/2; tm.castShadow=true; wg.add(tm);
        const rm=new THREE.Mesh(rimG,chrome); rm.rotation.x=Math.PI/2; rm.position.z=.04; wg.add(rm);
        for(let i=0;i<6;i++){ const sp=new THREE.Mesh(X3.rbox(.045,.2,.03,.012),chrome); sp.position.z=.17; sp.rotation.z=i/6*Math.PI*2; sp.translateY(.1); wg.add(sp); }
        const cap=new THREE.Mesh(new THREE.SphereGeometry(.07,24,16),gold); cap.scale.z=.45; cap.position.z=.19; wg.add(cap);
        for(let i=0;i<5;i++){ const n=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.03,8),gold); n.rotation.x=Math.PI/2; const a=i/5*Math.PI*2; n.position.set(Math.cos(a)*.105,Math.sin(a)*.105,.18); wg.add(n); }
        add(new THREE.TorusGeometry(.5,.04,10,48,Math.PI-.62),low,x,.4,k*.99,{rz:.31,shadow:false}); })); }
    // 出餐窗口（+z）：1/2 三版：挖開的窗口，看得到裡面的吧台、咖啡機、層架、吊燈
    { const fx=-.78, fy=1.6; [[1.6,.07,0,.44],[1.6,.07,0,-.44]].forEach(([w,h,x,y])=>add(X3.rbox(w,h,.07,.025),gold,fx+x,fy+y,.95)); [-.765,.765].forEach(x=>add(X3.rbox(.07,.94,.07,.025),gold,fx+x,fy,.95));
      const bm=o=>new THREE.MeshBasicMaterial({side:THREE.BackSide,...o}), wood=(a,b)=>X3.ctex(256,128,(x,w,h)=>{ const q=x.createLinearGradient(0,0,0,h); q.addColorStop(0,a); q.addColorStop(1,b); x.fillStyle=q; x.fillRect(0,0,w,h); x.fillStyle="rgba(60,30,10,.16)"; for(let i=0;i<8;i++) x.fillRect(i*32,0,1.5,h); });
      const back=X3.ctex(1024,512,(x,w,h)=>{ const q=x.createRadialGradient(w/2,h*.2,40,w/2,h*.4,w*.62); q.addColorStop(0,"#FFE7C2"); q.addColorStop(.55,"#D9AE7C"); q.addColorStop(1,"#8A5F3E"); x.fillStyle=q; x.fillRect(0,0,w,h); x.fillStyle="rgba(80,45,20,.18)"; for(let i=0;i<20;i++) x.fillRect(i*52,0,2,h);
        const shelf=y=>{ x.fillStyle="#6B4428"; x.fillRect(40,y,w-80,12); x.fillStyle="rgba(0,0,0,.2)"; x.fillRect(40,y+12,w-80,8); }, bot=(X,y,c,W,H)=>{ x.fillStyle=c; X3.rr(x,X,y-H,W,H,8); x.fill(); x.fillRect(X+W*.32,y-H-22,W*.36,24); x.fillStyle="rgba(255,255,255,.55)"; X3.rr(x,X+4,y-H*.66,W-8,H*.34,3); x.fill(); x.fillStyle="rgba(255,255,255,.3)"; x.fillRect(X+4,y-H+6,4,H-12); }, cup=(X,y)=>{ x.fillStyle="#FFFDF8"; x.beginPath(); x.moveTo(X,y-44); x.lineTo(X+38,y-44); x.lineTo(X+32,y); x.lineTo(X+6,y); x.fill(); x.fillStyle=P.trim; x.fillRect(X+3,y-32,32,14); x.fillStyle=ink; x.fillRect(X-2,y-50,42,8); };
        shelf(190); shelf(345); ["#B4533F","#D69A3C","#7C9A62","#8C6AA8","#C9778A"].forEach((c,i)=>bot(70+i*58,190,c,40,92)); [0,1,2,3,4,5].forEach(i=>cup(420+i*50,190)); [0,1,2].forEach(i=>cup(432+i*50,136));
        x.fillStyle="#2A221F"; X3.rr(x,770,66,190,118,10); x.fill(); x.strokeStyle=P.trim; x.lineWidth=5; X3.rr(x,770,66,190,118,10); x.stroke(); x.fillStyle="#FFF3DE"; x.textAlign="center"; x.font=`italic 700 40px ${SERIF}`; x.fillText("Thank",865,118); x.fillText("you",865,160);
        [0,1,2,3].forEach(i=>{ x.fillStyle=i%2?"#E9D8BE":"#F8EFDF"; X3.rr(x,80+i*74,278,62,67,8); x.fill(); x.fillStyle="#6B4428"; x.fillRect(80+i*74,272,62,12); x.fillStyle=["#5A3823","#C98F4E","#E8C9A0","#8B5A3A"][i]; x.beginPath(); x.arc(111+i*74,318,15,0,7); x.fill(); }); ["#C75D52","#E0A84A","#7FA08A"].forEach((c,i)=>bot(430+i*56,345,c,38,76));
        x.fillStyle="#F4EEE4"; X3.rr(x,700,296,70,49,8); x.fill(); x.fillStyle="#5C8457"; for(let i=0;i<9;i++){ x.beginPath(); x.ellipse(735+Math.cos(i*.7-2.9)*40,284+Math.sin(i*.7-2.9)*30,26,10,i*.7-2.9,0,7); x.fill(); } [0,1,2].forEach(i=>cup(820+i*48,345)); });
      const side=wood("#F0CD9C","#9A6B45"), top=wood("#FFE9C8","#F3CE9A"), bot=wood("#7A5033","#5B3A25"), box=new THREE.Mesh(new THREE.BoxGeometry(1.4,.72,1.5),[bm({map:side}),bm({map:side}),bm({map:top}),bm({map:bot}),bm({visible:false}),bm({visible:false})]); box.position.set(fx,fy,.2); g.add(box);
      const bw=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.72),new THREE.MeshBasicMaterial({map:back})); bw.position.set(fx,fy,-.5); g.add(bw); A.room=[box,bw];
      // 咖啡機
      { const y=1.25, cx=-1.1, cz=.42; add(X3.rbox(.46,.1,.3,.03),chrome,cx,y+.07,cz,{shadow:false}); add(X3.rbox(.46,.16,.24,.04),X3.paint(P.body),cx,y+.27,cz-.03,{shadow:false}); add(X3.rbox(.4,.02,.2,.008),gold,cx,y+.365,cz-.03,{shadow:false}); [-.11,.11].forEach(k=>{ add(new THREE.CylinderGeometry(.035,.03,.06,20),chrome,cx+k,y+.18,cz+.08,{shadow:false}); add(X3.rbox(.022,.022,.13,.008),X3.matte("#3B2418",.6),cx+k,y+.17,cz+.16,{shadow:false}); add(new THREE.CylinderGeometry(.03,.024,.05,20),X3.paint("#FFFFFF"),cx+k,y+.145,cz+.06,{shadow:false}); }); [-.14,0,.14].forEach(k=>add(new THREE.SphereGeometry(.012,10,8),X3.emit(k?"#FFD48A":"#8CFFB0",1.6),cx+k,y+.27,cz+.095,{shadow:false})); }
      // 磨豆機、疊起來的杯子、蛋糕罩
      add(new THREE.CylinderGeometry(.055,.07,.2,24),X3.matte("#2B2429",.45),-.7,1.35,.36,{shadow:false}); add(new THREE.CylinderGeometry(.075,.045,.1,24),X3.glass("#6B4A36",.7),-.7,1.5,.36,{shadow:false});
      [0,1,2,3].forEach(i=>add(new THREE.CylinderGeometry(.04,.032,.07,20),X3.paint("#FFFCF6"),-.5,1.29+i*.035,.42,{shadow:false}));
      add(new THREE.CylinderGeometry(.14,.14,.02,32),gold,-.25,1.27,.45,{shadow:false}); add(new THREE.CylinderGeometry(.1,.1,.08,32),X3.paint("#F7D9D5",{rough:.6}),-.25,1.32,.45,{shadow:false}); for(let i=0;i<6;i++) add(new THREE.SphereGeometry(.018,10,8),X3.paint("#C4384A"),-.25+Math.cos(i*1.047)*.07,1.375,.45+Math.sin(i*1.047)*.07,{shadow:false}); add(new THREE.SphereGeometry(.135,28,16,0,7,0,1.57),X3.glass("#FFFFFF",.16),-.25,1.28,.45,{shadow:false});
      // 吊燈
      [-1.2,-.78,-.36].forEach((x,i)=>{ add(new THREE.CylinderGeometry(.004,.004,.08,6),ink2,x,1.92,.5,{shadow:false}); add(new THREE.ConeGeometry(.07,.07,24,1,true),gold,x,1.86,.5,{shadow:false}); add(new THREE.SphereGeometry(.03,14,10),X3.emit("#FFE2A6",2.4),x,1.835,.5,{shadow:false}); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:X3.C("#FFD08A"),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5})); sp.position.set(x,1.82,.52); sp.scale.set(.3,.3,1); g.add(sp); });
      const pl=new THREE.PointLight(0xFFD29A,.7,2.6,2); pl.position.set(fx,1.75,1.05); g.add(pl); A.inL=pl; }
    add(X3.rbox(1.78,.06,.42,.03),X3.paint("#EFE6DA",{rough:.2}),-.78,1.15,1.13);
    // 杯子（杯套照片）
    const sleeveT=X3.ctex(256,128,(x,w,h)=>{ x.fillStyle=P.soft; x.fillRect(0,0,w,h); photo(x,slv,w*.3,8,w*.4,h-16,P,10); x.fillStyle=P.trim; x.fillRect(0,0,w,6); x.fillRect(0,h-6,w,6); });
    [-1.3,-1.02,-.74].forEach(cx=>{ add(new THREE.CylinderGeometry(.075,.058,.24,32),X3.paint("#FBFAF7",{rough:.25}),cx,1.31,1.13);
      const sl=add(new THREE.CylinderGeometry(.078,.072,.1,32,1,true),new THREE.MeshPhysicalMaterial({map:sleeveT,roughness:.5,clearcoat:.2}),cx,1.3,1.13); sl.rotation.y=Math.PI/2;
      add(new THREE.CylinderGeometry(.082,.082,.025,32),X3.paint(ink,{rough:.3}),cx,1.44,1.13);
      for(let k=0;k<2;k++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:0xffffff,transparent:true,opacity:0,depthWrite:false})); sp.position.set(cx,1.52,1.13); sp.scale.set(.18,.18,1); g.add(sp); A.steam.push({sp,cx,ph:Math.random()*3+k*1.5}); } });
    // 遮陽棚（布紋條紋）
    { const t=X3.ctex(640,200,(x,w,h)=>{ const n=9, sw=w/n; for(let i=0;i<n;i++){ x.fillStyle=i%2?P.soft:P.body; x.fillRect(i*sw,0,sw,150); x.beginPath(); x.arc(i*sw+sw/2,148,sw/2,0,Math.PI); x.fill(); } x.fillStyle=P.trim; x.fillRect(0,0,w,8); });
      plane(1.94,.64,t,-.78,2.15,1.22,0,{alpha:1,ds:1,rx:-Math.PI/2+.5,cast:1,rough:.85,coat:0}); add(new THREE.CylinderGeometry(.018,.018,1.96,12),gold,-.78,2.42,.96,{rz:Math.PI/2}); }
    // 燈串（暖白燈泡）
    /* 燈串：一條電線垂下來，每顆燈泡各自用短線吊著，會各自擺動 */
    if(d.lights){ A.swing=A.swing||[]; const wm=X3.paint("#3A2E2A"), pts=[];
      for(let i=0;i<10;i++){ const u=i/9, x=-1.7+u*1.84, y=1.98-Math.sin(u*Math.PI)*.1; pts.push(new THREE.Vector3(x,y,1.5));
        const pg=new THREE.Group(); pg.position.set(x,y,1.5); g.add(pg);
        add(new THREE.CylinderGeometry(.005,.005,.09,6),wm,0,-.045,0,{shadow:false,to:pg});
        add(new THREE.SphereGeometry(.042,16,12),X3.emit("#FFE3A8",2.2),0,-.12,0,{shadow:false,to:pg});
        const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:X3.C("#FFD58A"),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); sp.position.set(0,-.12,0); sp.scale.set(.18,.18,1); pg.add(sp); A.glows.push({sp,ph:i*.9});
        A.swing.push({g:pg,k:2.2+(i%3)*.25,a:0,v:0,b:0,vb:0,ph:i*.7,bulb:1}); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.006,6),wm)); }
    // 側面直式橫幅（+z）：照片＋標語＋From.
    { const t=X3.ctex(440,500,(x,w,h)=>{ x.fillStyle=P.soft; X3.rr(x,0,0,w,h,26); x.fill(); x.strokeStyle=P.trim; x.lineWidth=6; X3.rr(x,14,14,w-28,h-28,20); x.stroke(); photo(x,ban,40,40,w-80,260,P,14);
        x.fillStyle=ink; x.textAlign="center"; x.font=`600 40px ${SANS}`; x.fillText(slogan.slice(0,10),w/2,358); if(slogan.length>10) x.fillText(slogan.slice(10,20),w/2,406);
        x.fillStyle=P.trim; x.font=`italic 600 28px ${SERIF}`; x.fillText(`From. ${from}`.slice(0,22),w/2,458); });
      plane(.86,.98,t,.62,1.5,.962); }
    // 另一側大橫幅（-z）
    { const t=X3.ctex(1200,480,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,w,0); gr.addColorStop(0,P.soft); gr.addColorStop(1,"#FFFFFF"); x.fillStyle=gr; X3.rr(x,0,0,w,h,34); x.fill(); x.strokeStyle=P.trim; x.lineWidth=7; X3.rr(x,18,18,w-36,h-36,26); x.stroke();
        photo(x,ban2,50,50,340,h-100,P,18); x.textAlign="left"; x.fillStyle=ink; x.font=`700 104px ${SERIF}`; let nm=name; while(x.measureText(nm).width>w-500&&nm.length>1) nm=nm.slice(0,-1); x.fillText(nm,440,186);
        x.fillStyle=P.trim; x.fillRect(444,214,120,4); x.fillStyle=ink; x.font=`600 56px ${SANS}`; x.fillText(slogan.slice(0,13),442,300); x.fillStyle=P.trim; x.font=`italic 600 38px ${SERIF}`; x.fillText(`From. ${from}`.slice(0,26),444,386); });
      plane(2.72,1.09,t,-.42,1.5,-.962,Math.PI); }
    // 車尾菜單（黑板＋金字）
    { const t=X3.ctex(560,460,(x,w,h)=>{ x.fillStyle="#211D24"; X3.rr(x,0,0,w,h,26); x.fill(); x.strokeStyle=P.trim; x.lineWidth=5; X3.rr(x,16,16,w-32,h-32,18); x.stroke();
        x.fillStyle=P.trim; x.textAlign="center"; x.font=`italic 700 64px ${SERIF}`; x.fillText("Menu",w/2,100); x.fillRect(w/2-50,122,100,3);
        x.textAlign="left"; x.fillStyle="#F4EDE2"; M.forEach((s,i)=>{ let f=38; x.font=`500 ${f}px ${SANS}`; while(f>20&&x.measureText(s).width>w-150){ f-=2; x.font=`500 ${f}px ${SANS}`; } while(s.length>1&&x.measureText(s).width>w-150) s=s.slice(0,-1);   /* 字多就自動縮小，塞得下黑板 */ x.fillText(s,60,206+i*80); x.font=`500 38px ${SANS}`; x.fillStyle=P.trim; x.beginPath(); x.arc(w-66,194+i*80,7,0,7); x.fill(); x.fillStyle="#F4EDE2"; }); });
      plane(1.38,1.12,t,-2.09,1.62,0,-Math.PI/2,{coat:.7}); }
    // 車頂招牌（金框＋襯線字）
    [-1.05,.25].forEach(x=>add(new THREE.CylinderGeometry(.03,.03,.34,16),gold,x,2.58,0));
    add(X3.rbox(2.02,.5,.14,.07),gold,-.4,2.94,0);
    { const t=X3.ctex(1000,220,(x,w,h)=>{ x.fillStyle=ink; X3.rr(x,0,0,w,h,60); x.fill(); x.fillStyle=P.trim; x.textAlign="center"; x.textBaseline="middle"; let s=`${title} Café`; x.font=`italic 700 104px ${SERIF}`; while(x.measureText(s).width>w-80){ const f=parseInt(x.font.match(/(\d+)px/)[1])-6; x.font=`italic 700 ${f}px ${SERIF}`; } x.fillText(s,w/2,h/2+6); });
      const s1=plane(1.9,.42,t,-.4,2.94,.073,0,{coat:.8}), s2=plane(1.9,.42,t,-.4,2.94,-.073,Math.PI,{coat:.8}); A.neon=[s1,s2].map(m=>{ m.material.emissive=X3.C("#FFFFFF"); m.material.emissiveMap=t; m.material.emissiveIntensity=.55; m.material.needsUpdate=true; return m.material; });   /* 12/9 招牌字會發光（霓虹） */
      [.2,-.2].forEach(z=>{ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:X3.C(P.trim),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.35})); sp.position.set(-.4,2.94,z); sp.scale.set(2.8,.95,1); g.add(sp); A.neonGl=(A.neonGl||[]).concat(sp); }); }
    // 氣球（珍珠金屬感）
    if(d.balloons){ const ax=-1.65, ay=2.42; [[P.body,-1.75,3.55,.25],[P.trim,-2.05,3.25,-.2],["#F7F3EC",-1.5,3.15,-.45]].forEach(([c,x,y,z],i)=>{ const bg=new THREE.Group(); bg.position.set(ax,ay,0); g.add(bg); x-=ax; y-=ay;
        add(new THREE.SphereGeometry(.27,40,28),new THREE.MeshPhysicalMaterial({color:X3.C(c),metalness:.55,roughness:.18,clearcoat:1,clearcoatRoughness:.05}),x,y,z,{s:[1,1.15,1],to:bg});
        add(new THREE.ConeGeometry(.045,.07,12),X3.paint(c),x,y-.33,z,{to:bg,rx:Math.PI});
        const pts=[new THREE.Vector3(x,y-.36,z),new THREE.Vector3(x/2-.05,(y-.36)/2,z/2),new THREE.Vector3(0,0,0)];
        bg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.006,6),X3.gold(P.trim,.4)));
        A.balloons.push({g:bg,ph:i*1.7,a:0,v:0,b:0,vb:0,k:1.6+i*.35}); }); }
    // 花（白玫瑰＋霧粉）
    if(d.flowers){ const fl=(x,y,z,c)=>{ for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; add(new THREE.SphereGeometry(.065,16,12),X3.paint(c,{rough:.5}),x,y+Math.sin(a)*.075,z+Math.cos(a)*.075,{s:[.55,1,1]}); } add(new THREE.SphereGeometry(.05,16,12),X3.paint(P.trim,{rough:.4}),x+.02,y,z); };
      fl(2.29,.66,.55,"#FBF6F0"); fl(2.29,.66,-.55,P.body); fl(2.29,.7,.06,"#F3D9DC"); }
    // 緞帶（緞面）
    if(d.ribbon){ const m=new THREE.MeshPhysicalMaterial({color:X3.C(P.trim),roughness:.3,metalness:.3,clearcoat:.6}); [1,-1].forEach(s=>{ const r=add(new THREE.ConeGeometry(.13,.26,4),m,.62+s*.13,.7,1.03,{rz:s*Math.PI/2,s:[1,1,.35]}); });
      add(new THREE.SphereGeometry(.055,16,12),m,.62,.7,1.04); }
    /* 1/2 車子旁邊：直立海報（放窗口那張照片）、甜點桌；車開到了才擺出來 */
    const pr=new THREE.Group(), pa=(geo,m,x,y,z,o={})=>add(geo,m,x,y,z,{...o,to:pr});
    if(d.stand!==false){ const bx=2.98, bz=1.0, t=X3.ctex(480,1120,(x,w,h)=>{ const gr=x.createLinearGradient(0,0,0,h); gr.addColorStop(0,"#FFFFFF"); gr.addColorStop(1,P.soft); x.fillStyle=gr; x.fillRect(0,0,w,h); photo(x,ban||ban2,26,26,w-52,640,P,16);
        x.textAlign="center"; x.fillStyle=ink; let f=92; x.font=`700 ${f}px ${SERIF}`; while(f>30&&x.measureText(name).width>w-60){ f-=6; x.font=`700 ${f}px ${SERIF}`; } x.fillText(name,w/2,772); x.fillStyle=P.trim; x.fillRect(w/2-50,800,100,4); x.fillStyle=ink; f=44; x.font=`600 ${f}px ${SANS}`; const a=slogan.slice(0,10), b=slogan.slice(10,20); x.fillText(a,w/2,872); if(b) x.fillText(b,w/2,928);
        x.fillStyle=P.trim; x.font=`italic 600 34px ${SERIF}`; x.fillText(`From. ${from}`.slice(0,20),w/2,1010); x.fillStyle=P.body; x.fillRect(0,h-34,w,34); x.fillStyle=P.trim; x.fillRect(0,h-38,w,4); });
      const st=new THREE.Group(); st.position.set(bx,0,bz); st.rotation.y=.42; pr.add(st); const m=new THREE.MeshPhysicalMaterial({map:t,roughness:.5,clearcoat:.3,side:THREE.DoubleSide,envMapIntensity:.5}); const pm=add(new THREE.PlaneGeometry(.78,1.82),m,0,1.06,.03,{to:st}); pm.rotation.x=-.05;
      [1,-1].forEach(k=>add(new THREE.CylinderGeometry(.012,.012,1.98,10),chrome,0,1.02,-.01,{to:st,rz:k*.4,rx:-.05})); add(new THREE.CylinderGeometry(.06,.06,.05,20),X3.matte("#2A2730",.5),0,1.04,-.03,{to:st,rx:Math.PI/2}); [-.34,.34].forEach(k=>add(X3.rbox(.05,.03,.52,.012),X3.matte("#2A2730",.5),k,.02,-.02,{to:st})); }
    { const tx=-1.72, tz=1.95; pa(new THREE.CylinderGeometry(.42,.42,.035,48),X3.paint("#F3E7D6",{rough:.35}),tx,.66,tz); pa(new THREE.TorusGeometry(.42,.014,10,56),gold,tx,.66,tz,{rx:Math.PI/2}); pa(new THREE.CylinderGeometry(.025,.025,.62,14),gold,tx,.34,tz); pa(new THREE.CylinderGeometry(.22,.24,.03,36),gold,tx,.02,tz);
      // 兩層點心架＋馬卡龍
      pa(new THREE.CylinderGeometry(.006,.006,.34,8),gold,tx-.1,.85,tz-.05); [[.2,.7],[.14,.86]].forEach(([r,y],k)=>{ pa(new THREE.CylinderGeometry(r,r*.94,.014,36),X3.paint("#FFFDF9"),tx-.1,y,tz-.05); const n=k?5:8; for(let i=0;i<n;i++){ const a=i/n*6.283, c=["#F3B8C4","#BFD8C2","#F4DFA8","#CDBBE6"][(i+k)%4], X=tx-.1+Math.cos(a)*r*.68, Z=tz-.05+Math.sin(a)*r*.68; [0,.026].forEach(q=>pa(new THREE.SphereGeometry(.036,16,10),X3.matte(c,.6),X,y+.02+q,Z,{s:[1,.42,1],shadow:false})); pa(new THREE.CylinderGeometry(.031,.031,.012,16),X3.matte("#FFF6EA",.7),X,y+.033,Z,{shadow:false}); } });
      // 兩杯飲料（杯套照片）
      [[.17,.12],[.27,-.06]].forEach(([dx,dz])=>{ pa(new THREE.CylinderGeometry(.06,.046,.2,28),X3.paint("#FBFAF7",{rough:.25}),tx+dx,.78,tz+dz); const sl=pa(new THREE.CylinderGeometry(.0615,.0545,.09,28,1,true),new THREE.MeshPhysicalMaterial({map:sleeveT,roughness:.5,clearcoat:.2}),tx+dx,.775,tz+dz); sl.rotation.y=Math.PI/2; pa(new THREE.CylinderGeometry(.065,.065,.02,28),X3.paint(ink,{rough:.3}),tx+dx,.888,tz+dz); });
      if(d.flowers){ pa(new THREE.CylinderGeometry(.045,.035,.13,20),X3.glass("#DCEFF2",.45),tx+.02,.745,tz-.24); [[0,0,0],[.07,-.02,.03],[-.07,-.01,.02],[.02,.05,-.05]].forEach(([a,b,c],i)=>{ for(let k=0;k<5;k++) pa(new THREE.SphereGeometry(.034,12,8),X3.matte(i%2?"#F7C9D0":"#FFF7F0",.7),tx+.02+a+Math.cos(k*1.257)*.03,.88+b,tz-.24+c+Math.sin(k*1.257)*.03,{s:[1,.7,1],shadow:false}); }); } }
    g.position.set(-.1,0,0); I.truck=new THREE.Group(); I.truck.add(g); I.scene.add(I.truck); I.truck.rotation.y=I.yaw; I.truck.position.x=I.drive?-9:0; if(I.drive) I.dt0=performance.now();
    pr.position.set(-.1,0,0); I.props=new THREE.Group(); I.props.add(pr); I.props.rotation.y=I.yaw; I.pin=I.drive?0:I.pin==null?1:I.pin; I.props.scale.setScalar(Math.max(.001,I.pin)); I.scene.add(I.props); light(I); }
  /* 白天／晚上：晚上把環境光壓低，燈串、招牌、車燈、窗口自己亮 */
  function light(I){ const n=!!I.night, L=I.lt; L.hemi.intensity=n?.1:.38; L.key.intensity=n?.22:1.15; L.key.color.set(n?0x9FB4FF:0xFFF4E8); L.rim.intensity=n?.5:.45; L.rim.color.set(n?0x8E7BFF:0xE8EEFF); I.R.toneMappingExposure=n?1.12:.96;
    [I.truck,I.props,I.floor].forEach(G=>G&&G.traverse(o=>{ const m=o.material; if(!m||Array.isArray(m)) return; if(m.envMapIntensity!=null&&m.isMeshStandardMaterial){ if(m.userData.e0==null) m.userData.e0=m.envMapIntensity; m.envMapIntensity=m.userData.e0*(n?.2:1); } }));
    const nn=new Set(I.anim.neon||[]); [I.truck,I.props].forEach(G=>G&&G.traverse(o=>{ const m=o.material; if(!m||Array.isArray(m)||!m.map||!m.isMeshPhysicalMaterial||nn.has(m)) return; if(!m.emissiveMap){ m.emissive=X3.C("#FFFFFF"); m.emissiveMap=m.map; m.needsUpdate=true; } m.emissiveIntensity=n?.5:0; }));   /* 晚上照片、海報、菜單也看得清楚 */
    const A=I.anim; if(A.inL) A.inL.intensity=n?1.9:.7; (A.neon||[]).forEach(m=>m.emissiveIntensity=n?1.25:.55); (A.neonGl||[]).forEach(s=>s.material.opacity=n?.6:.3); (A.lamps||[]).forEach(l=>{ l.sp.material.opacity=n?.95:.5; l.sp.scale.set(l.sz*(n?2.1:1),l.sz*(n?2.1:1),1); }); }
  function night(b){ if(!inst) return; inst.night=!!b; if(inst.truck) light(inst); }
  function look(y,dist){ if(inst){ inst.hold=y!=null; inst.ty=y; inst.td=dist||(inst.hold?14.2:null); } }
  async function mount(el,deco,o={}){
    if(inst&&!inst.dead){ el.appendChild(inst.R.domElement); inst.el=el; if(o.night!=null&&inst.night!==!!o.night) night(o.night); if(o.drive) { inst.drive=true; inst.pin=0; inst.dt0=performance.now(); } set(deco); resume(); return inst; }
    let T; try{ T=await loadThree(); }catch(e){ el.innerHTML=`<p class="trk-fail">3D 載入失敗，請重新整理</p>`; return null; }
    if(!el.isConnected) return null;
    const R=X3.renderer(); R.shadowMap.enabled=true; R.localClippingEnabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
    const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,1,.1,100); scene.environment=X3.env(R);
    const hemi=new THREE.HemisphereLight(0xFFF8F0,0x3A3238,.35); scene.add(hemi);
    const key=new THREE.DirectionalLight(0xFFF4E8,1.15); key.position.set(4,8,6); key.castShadow=true; key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:25}); key.shadow.radius=5; key.shadow.bias=-.0005; scene.add(key);
    const rim=new THREE.DirectionalLight(0xE8EEFF,.45); rim.position.set(-6,4,-5); scene.add(rim);
    // 地面：一塊石板廣場，邊緣慢慢淡掉
    const ft=X3.ctex(1024,1024,(x,w,h)=>{ x.fillStyle="#D9D1C7"; x.fillRect(0,0,w,h); const q=64; for(let r=0;r<16;r++) for(let c=-1;c<17;c++){ const v=((r*7+c*13)%9+9)%9; x.fillStyle=`hsl(${30+v},${14+v%3*2}%,${79+v*1.1}%)`; X3.rr(x,c*q+(r%2)*q/2+2,r*q+2,q-4,q-4,5); x.fill(); } x.globalCompositeOperation="destination-in"; const gr=x.createRadialGradient(w/2,h/2,w*.26,w/2,h/2,w*.5); gr.addColorStop(0,"#000"); gr.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=gr; x.fillRect(0,0,w,h); });
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(10.5,10.5),new THREE.MeshStandardMaterial({map:ft,transparent:true,color:0xCFC8C0,roughness:.8,metalness:0,envMapIntensity:.4,depthWrite:false})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; floor.renderOrder=-2; scene.add(floor);
    const cst=X3.ctex(256,256,(x,w,h)=>{ const gr=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,"rgba(0,0,0,.55)"); gr.addColorStop(.55,"rgba(0,0,0,.22)"); gr.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=gr; x.fillRect(0,0,w,h); });
    const contact=new THREE.Mesh(new THREE.PlaneGeometry(5.6,3.3),new THREE.MeshBasicMaterial({map:cst,transparent:true,depthWrite:false})); contact.rotation.x=-Math.PI/2; contact.position.y=.005; contact.renderOrder=-1; scene.add(contact);
    inst={R,scene,cam,el,contact,floor,lt:{hemi,key,rim},night:!!o.night,deco:{...TRUCK_DECO0(),...deco},ver:0,yaw:-.55,pitch:.3,dist:14.2,vy:0,idle:0,dead:false,paused:false,drive:!!o.drive,dt0:performance.now(),anim:{balloons:[],glows:[],steam:[]}};
    el.appendChild(R.domElement); R.domElement.className="trk-cv";
    // 拖曳旋轉、兩指縮放；放開後慢慢自己轉
    const cv=R.domElement, ptr=new Map(); let pinch0=0, dist0=12.6;
    cv.addEventListener("pointerdown",e=>{ try{ cv.setPointerCapture(e.pointerId); }catch(_){} ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(ptr.size===2){ const [a,b]=[...ptr.values()]; pinch0=Math.hypot(a.x-b.x,a.y-b.y); dist0=inst.dist; } inst.idle=0; inst.ty=null; });
    cv.addEventListener("pointermove",e=>{ const p=ptr.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
      if(ptr.size===1){ inst.yaw+=dx*.011; inst.vy=dx*.011; inst.pitch=Math.max(.05,Math.min(.62,inst.pitch+dy*.006)); }
      else if(ptr.size===2){ const [a,b]=[...ptr.values()], dd=Math.hypot(a.x-b.x,a.y-b.y); if(pinch0) inst.dist=Math.max(8,Math.min(18,dist0*pinch0/dd)); } inst.idle=0; });
    const up=e=>{ ptr.delete(e.pointerId); if(ptr.size<2) pinch0=0; }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
    cv.addEventListener("wheel",e=>{ e.preventDefault(); inst.dist=Math.max(8,Math.min(18,inst.dist*(1+e.deltaY*.001))); },{passive:false});
    inst.ptr=ptr; await build(inst); loop(); return inst; }
  function set(deco){ if(!inst) return; const nd={...TRUCK_DECO0(),...deco}; if(JSON.stringify(nd)===JSON.stringify(inst.deco)&&inst.truck) return; inst.deco=nd; build(inst); }
  function resume(){ if(inst&&inst.paused){ inst.paused=false; loop(); } }
  function loop(){ const I=inst; if(!I||I.dead) return; let last=performance.now();
    const f=now=>{ if(I.dead||I!==inst) return; const cv=I.R.domElement; if(!cv.isConnected){ I.paused=true; return; }
      const dt=Math.min(.05,(now-last)/1000); last=now; const t=now/1000;
      const w=cv.clientWidth||I.el.clientWidth, h=cv.clientHeight||I.el.clientHeight; if(w&&h&&(I._w!==w||I._h!==h)){ I._w=w; I._h=h; I.R.setSize(w,h,false); I.cam.aspect=w/h; I.cam.fov=w/h<.8?36:28; I.cam.updateProjectionMatrix(); }
      if(I.ptr.size>1) I.td=null; if(I.td){ I.dist+=(I.td-I.dist)*Math.min(1,dt*4); if(Math.abs(I.td-I.dist)<.02) I.td=null; }
      if(!I.ptr.size){ I.idle+=dt; if(I.ty!=null){ let q=(I.ty-I.yaw)%(Math.PI*2); if(q>Math.PI) q-=Math.PI*2; if(q<-Math.PI) q+=Math.PI*2; I.yaw+=q*Math.min(1,dt*4.5); I.vy=0; if(Math.abs(q)<.01) I.ty=null; } else { I.yaw+=I.vy; I.vy*=.93; if(I.idle>2.5&&!I.hold) I.yaw+=dt*.22; } }
      const wv=dt>0?(I.yaw-(I._py??I.yaw))/dt:0; I._py=I.yaw; I._av=(I._av||0)*.8+wv*.2; const acc=dt>0?(I._av-(I._pav||0))/dt:0; I._pav=I._av;
      let ax=0; if(I.truck){ const px=I.truck.position.x, vx=dt>0?(px-(I._px??px))/dt:0; ax=dt>0?(vx-(I._vx||0))/dt:0; I._px=px; I._vx=vx; }
      const spring=(s,ta,tb)=>{ s.v+=((ta-s.a)*s.k*s.k*9-s.v*2.2)*dt; s.a+=s.v*dt; s.vb+=((tb-s.b)*s.k*s.k*9-s.vb*2.2)*dt; s.b+=s.vb*dt; };
      if(I.contact&&I.truck){ I.contact.rotation.z=I.yaw; I.contact.position.x=I.truck.position.x; }
      if(I.floor) I.floor.rotation.z=I.yaw; if(I.props){ I.props.rotation.y=I.yaw; if(!I.drive&&I.pin<1){ I.pin=Math.min(1,I.pin+dt*2.2); const e=1-Math.pow(1-I.pin,3); I.props.scale.setScalar(Math.max(.001,e)); } else if(I.drive) I.props.scale.setScalar(.001); }
      if(I.truck){ I.truck.rotation.y=I.yaw;
        if(I.drive){ const u=Math.min(1,(now-I.dt0)/2200), e=1-Math.pow(1-u,3); I.truck.position.x=-9*(1-e); I.truck.position.y=u<1?Math.abs(Math.sin(u*20))*.03*(1-u):0; if(u>=1) I.drive=false; } }
      const ty=1.45; I.cam.position.set(0,ty+Math.sin(I.pitch)*I.dist,Math.cos(I.pitch)*I.dist); I.cam.lookAt(0,ty-.05,0);
      I.anim.balloons.forEach(b=>{ if(b.a==null){ b.g.position.y=Math.sin(t*1.3+b.ph)*.05; return; } const ta=Math.max(-.7,Math.min(.7,-I._av*.16-acc*.012)), tb=Math.max(-.5,Math.min(.5,-ax*.03));
        spring(b,ta,tb); b.g.rotation.x=b.a+Math.sin(t*.9+b.ph)*.03; b.g.rotation.z=b.b+Math.sin(t*1.1+b.ph)*.03; });
      (I.anim.swing||[]).forEach(s=>{ /* 往外甩（轉越快甩越開）＋轉向時往後拖＋開車時前後晃 */
        const ta=Math.max(-1,Math.min(.35,-I._av*I._av*.35-Math.abs(acc)*.01)), tb=Math.max(-.8,Math.min(.8,acc*.02+I._av*.25+ax*.05));
        spring(s,ta,tb); s.g.rotation.x=s.a+Math.sin(t*1.7+(s.ph||0))*.04; s.g.rotation.z=s.b+Math.sin(t*1.3+(s.ph||0))*.03; });
      I.anim.glows.forEach(gl=>{ const k=.75+.25*Math.sin(t*3+gl.ph); gl.sp.material.opacity=k*.75; gl.sp.scale.setScalar(.15+.06*k); });
      I.anim.steam.forEach(s=>{ const u=((t*.45+s.ph)%1.6)/1.6; s.sp.position.y=1.48+u*.42; s.sp.position.x=s.cx+Math.sin(u*6+s.ph)*.03; s.sp.material.opacity=Math.sin(u*Math.PI)*.3; s.sp.scale.setScalar(.12+u*.18); });
      I.R.render(I.scene,I.cam); requestAnimationFrame(f); };
    requestAnimationFrame(f); }
  function drive(){ if(inst){ inst.drive=true; inst.pin=0; inst.dt0=performance.now(); } }
  return {mount,set,drive,night,look,get inst(){ return inst; }};
})();
