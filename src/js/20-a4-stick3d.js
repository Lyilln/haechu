/* =========================================================
   演唱會應援棒 3D（高級款）：珍珠白握把、香檳金環、玻璃燈頭、裡面的光跟著燈色
   ・所有應援棒共用一個畫筆（手機同時開太多 3D 會當掉），每一支畫在自己的小畫布上
   ・保留原本的用法：LS3D.mount(el, ds, {controls, wave, pulse, auto, swing, bright, onSwing})
   ========================================================= */
const STICK3D=(()=>{
  let R=null, cam=null, scene=null, env=null, RW=0, RH=0; const live=new Set(), models=new Map(), rigs=new Set();
  const hex2rgb=h=>{ h=(h||"#C7AEFF").replace("#",""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
  const mix=(a,b,k)=>{ const A=hex2rgb(a), B=hex2rgb(b); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,"0")).join(""); };
  function init(){ if(R) return; R=X3.renderer(); R.toneMappingExposure=1.1; scene=new THREE.Scene(); env=X3.env(R); scene.environment=env;
    cam=new THREE.PerspectiveCamera(35.5,1,.1,50); cam.position.set(0,0,6.4); cam.lookAt(0,0,0);
    const key=new THREE.DirectionalLight(0xFFF6EE,1.1); key.position.set(3,5,6); scene.add(key); const rim=new THREE.DirectionalLight(0xE6ECFF,.6); rim.position.set(-4,2,-4); scene.add(rim); scene.add(new THREE.HemisphereLight(0xFFFFFF,0x403848,.35)); }
  /* 一支應援棒的模型（同一個設計只做一次）。高約 3.1，燈頭中心在 y=.95 */
  function model(key,c){ if(models.has(key)) return models.get(key);
    const g=new THREE.Group(), pearl=new THREE.MeshPhysicalMaterial({color:X3.C(c.handle),roughness:.28,metalness:.05,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1}), gold=X3.gold(c.metal,.2);
    const lathe=(pts,m,seg=64)=>{ const me=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg),m); g.add(me); return me; };
    // 握把：底部圓潤、往上慢慢變細
    lathe([[0,-1.62],[.12,-1.61],[.17,-1.57],[.19,-1.5],[.19,-1.2],[.175,-.6],[.16,-.05],[.155,.2],[0,.2]],pearl);
    // 底座金蓋、握把上的金環
    lathe([[0,-1.66],[.14,-1.66],[.18,-1.63],[.195,-1.58],[.19,-1.55],[0,-1.55]],gold);
    [-1.18,-1.04].forEach(y=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.19,.014,12,64),gold); t.rotation.x=Math.PI/2; t.position.y=y; g.add(t); });
    // 按鈕（跟著燈色亮）
    const btn=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,16),X3.emit(c.glow,1.2)); btn.position.set(0,-.55,.165); g.add(btn);
    // 燈頭底座：香檳金
    lathe([[0,.14],[.17,.14],[.24,.2],[.27,.3],[.26,.38],[.22,.44],[0,.44]],gold);
    // 玻璃燈頭＋裡面的光
    const core=new THREE.Mesh(new THREE.SphereGeometry(.42,48,32),new THREE.MeshStandardMaterial({color:X3.C(c.glow),emissive:X3.C(c.glow),emissiveIntensity:1.2,roughness:.6})); core.position.y=.95; g.add(core);
    const em=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:emblem(c),transparent:true,depthWrite:false})); em.position.set(0,.95,.43); g.add(em);
    const em2=em.clone(); em2.rotation.y=Math.PI; em2.position.z=-.43; g.add(em2);
    const shell=new THREE.Mesh(new THREE.SphereGeometry(.6,64,48),new THREE.MeshPhysicalMaterial({color:X3.C("#FFFFFF"),roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.22,envMapIntensity:1.6,depthWrite:false})); shell.position.y=.95; g.add(shell);
    // 燈頭的金色環＋頂端小皇冠
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.605,.02,16,96),gold); ring.position.y=.95; ring.rotation.x=Math.PI/2; g.add(ring);
    const ring2=new THREE.Mesh(new THREE.TorusGeometry(.6,.012,12,96),gold); ring2.position.y=.95; g.add(ring2);
    lathe([[0,1.53],[.05,1.53],[.075,1.57],[.06,1.62],[0,1.66]],gold,32);
    const out={g,core,btn,headY:.95,c}; models.set(key,out); g.visible=false; scene.add(g); return out; }
  /* 舞台麥克風：真的 3D（鍍鉻網罩＋裡面的黑色海綿、燈色光圈、霧黑握把） */
  function modelMic(c){ const key="mic"; if(models.has(key)) return models.get(key); const g=new THREE.Group();
    const lathe=(pts,m,seg=96)=>{ const me=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg),m); g.add(me); return me; };
    const chrome=new THREE.MeshStandardMaterial({color:X3.C("#F1F2F6"),metalness:1,roughness:.12,envMapIntensity:1.5});
    const satin=new THREE.MeshStandardMaterial({color:X3.C("#D9DAE0"),metalness:1,roughness:.32,envMapIntensity:1.3});
    const body=new THREE.MeshPhysicalMaterial({color:X3.C("#17151C"),metalness:.55,roughness:.38,clearcoat:.8,clearcoatRoughness:.18,envMapIntensity:1.1});
    /* 握把：上粗下細，底下鍍鉻尾蓋 */
    lathe([[0,-1.62],[.115,-1.62],[.135,-1.6],[.14,-1.55],[.15,-1.2],[.175,-.5],[.2,.08],[.205,.18],[0,.18]],body);
    lathe([[0,-1.7],[.09,-1.7],[.12,-1.68],[.138,-1.64],[.142,-1.58],[0,-1.58]],chrome);
    [-1.5,-1.44].forEach(y=>{ const t=new THREE.Mesh(new THREE.TorusGeometry(.143+(y+1.5)*.04,.006,10,64),satin); t.rotation.x=Math.PI/2; t.position.y=y; g.add(t); });
    /* 側邊開關＋小燈 */
    const sw=new THREE.Mesh(X3.rbox(.09,.22,.06,.025),new THREE.MeshStandardMaterial({color:X3.C("#0B0A0E"),metalness:.3,roughness:.5})); sw.position.set(0,-.42,.19); sw.rotation.x=-.04; g.add(sw);
    const btn=new THREE.Mesh(new THREE.SphereGeometry(.018,16,12),X3.emit(c.glow,1.6)); btn.position.set(0,-.36,.225); g.add(btn);
    /* 光圈（跟著燈色亮）＋鍍鉻領口 */
    const core=new THREE.Mesh(new THREE.TorusGeometry(.214,.03,16,96),new THREE.MeshStandardMaterial({color:X3.C(c.glow),emissive:X3.C(c.glow),emissiveIntensity:1.8,roughness:.3})); core.rotation.x=Math.PI/2; core.position.y=.2; g.add(core);
    /* 鍍鉻頸圈：短短一截，接著網罩（真的手持麥克風沒有喇叭口） */
    lathe([[0,.215],[.212,.215],[.218,.24],[.222,.3],[.232,.34],[.236,.35],[0,.35]],chrome);
    /* 網罩：一顆略扁的鍍鉻網球，底部收進頸圈；裡面黑海綿，沒有中間那圈接縫 */
    const HR=.4, HY=.35+HR*.82;
    const holes=X3.ctex(512,256,(x,w,h)=>{ x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.fillStyle="#000"; const s=8; for(let yy=0;yy<h;yy+=s) for(let xx=-s;xx<w;xx+=s){ x.beginPath(); x.arc(xx+s/2+((yy/s)%2?s/2:0),yy+s/2,s*.36,0,Math.PI*2); x.fill(); } });
    holes.encoding=THREE.LinearEncoding; holes.wrapS=holes.wrapT=THREE.RepeatWrapping; holes.generateMipmaps=false; holes.minFilter=THREE.LinearFilter;
    const foam=new THREE.Mesh(new THREE.SphereGeometry(HR*.95,48,32),new THREE.MeshStandardMaterial({color:X3.C("#1A1820"),roughness:1,metalness:0})); foam.position.y=HY; g.add(foam);
    const grill=new THREE.Mesh(new THREE.SphereGeometry(HR,96,64,0,Math.PI*2,0,Math.PI-Math.asin(.236/HR)),new THREE.MeshStandardMaterial({color:X3.C("#EEF0F4"),metalness:1,roughness:.22,envMapIntensity:1.6,alphaMap:holes,alphaTest:.5,side:THREE.DoubleSide})); grill.position.y=HY; g.add(grill);
    grill.scale.set(1,.96,1); foam.scale.set(1,.96,1);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(.236,.012,12,96),chrome); lip.rotation.x=Math.PI/2; lip.position.y=.35; g.add(lip);   /* 網罩跟頸圈接起來的那一圈 */
    const out={g,core,btn,headY:HY,c,mic:true}; models.set(key,out); g.visible=false; scene.add(g); return out; }
  /* 照設計圖做的模型：用辨識出來的輪廓（圓的做旋轉體、愛心星星做成鼓起來的立體板），表面貼設計圖本身，燈頭會發光 */
  const dsKey=ds=>ds._k||(ds._k="ds"+Math.random().toString(36).slice(2,9));
  const building=new Set();
  function modelHull(ds,key){ Promise.all([lsImg(ds.cut),lsImg(ds.side),lsImg(ds.back),lsImg(ds.top)]).then(([f,s,b,tp])=>{ try{ if(!f||!s) throw 0; const m=lsHullMesh(toCanvas(f),toCanvas(s),b?toCanvas(b):null,ds.split||.45,tp?toCanvas(tp):null);
        const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(m.P,3)); geo.setAttribute("normal",new THREE.BufferAttribute(m.N,3)); geo.setAttribute("color",new THREE.BufferAttribute(m.C,3)); geo.setAttribute("g",new THREE.BufferAttribute(m.G,1)); geo.setIndex(new THREE.BufferAttribute(m.I,1)); MSO.slim(geo);
        const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.26,metalness:0,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.95});
        const out={g:new THREE.Group(),headY:m.headY,uni:null,mat};
        mat.onBeforeCompile=sh=>{ sh.uniforms.glowC={value:new THREE.Color(1,1,1)}; sh.uniforms.glowK={value:1}; out.uni=sh.uniforms;
          sh.vertexShader="attribute float g;\nvarying float vG;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=g;");
          sh.fragmentShader="uniform vec3 glowC;\nuniform float glowK;\nvarying float vG;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowC*vG*glowK*(0.25+0.75*diffuseColor.rgb);"); };
        out.g.add(new THREE.Mesh(geo,mat)); out.g.visible=false; scene.add(out.g); models.set(key,out); }catch(e){ models.set(key,null); } building.delete(key); }); }
  /* 第二代：拆零件（旋轉體／鼓起來／環／燈頭裡的立體圖案）＋材質（玻璃、金屬、珍珠、塑膠、發光）；掛繩會晃 */
  function modelParts(ds,key){ Promise.all([lsImg(ds.front||ds.cut),lsImg(ds.side),lsImg(ds.back),lsImg(ds.top),lsImg(ds.depth),lsImg(ds.embImg),lsImg(ds.topImg)]).then(([f,s,b,tp,dp,eb,tq])=>{ try{ if(!f) throw 0;
        const hc=im=>{ const c=toCanvas(im); if(!ds.hole) return c; const x=c.getContext('2d'), I=x.getImageData(0,0,c.width,Math.max(1,Math.round(c.height*(ds.split||.45)))), q=I.data; for(let i=3;i<q.length;i+=4) if(q[i]===254||q[i]===253) q[i]=0; x.putImageData(I,0,0); return c; };
        const m=lsPartsMesh(hc(f),s?toCanvas(s):null,b?hc(b):null,tp?toCanvas(tp):null,dp?toCanvas(dp):null,ds.split||.45,ds.pm,eb?toCanvas(eb):null,ds.dims,ds.lbl,tq?toCanvas(tq):null,ds.v3,ds.hs);
        if(ds.v3&&m.puff&&!ds.depth&&!ds._dr&&ui.lsDraft&&ui.lsDraft.ds===ds){ Object.defineProperty(ds,"_dr",{value:1,enumerable:false,configurable:true}); lsDepthRun(toCanvas(f)); }   /* 1/2 只有不是圓的（愛心、星星）才需要算深度，其他人不用下載 */
        Object.defineProperty(ds,"_parts",{value:m.info,enumerable:false,configurable:true,writable:true});
        const pl=document.getElementById("lsParts"); if(pl&&ui.lsDraft&&ui.lsDraft.ds===ds) pl.innerHTML=lsPartsUI(ds);
        const uni={glowC:{value:new THREE.Color(1,1,1)},glowK:{value:1}}, out={g:new THREE.Group(),headY:m.headY,uni,mat:null,pt:{}};
        const T=c=>{ const t=new THREE.CanvasTexture(lsDelit(c,ds.v3)); t.anisotropy=8; return t; }, J=m.proj, tF=T(m.front), tB=m.back?T(m.back):tF, tS=m.side?T(m.side):tF;
        const PU={tF:{value:tF},tB:{value:tB},tS:{value:tS},pF:{value:new THREE.Vector2(...J.f)},pB:{value:new THREE.Vector2(...J.b)},pS:{value:new THREE.Vector2(...(J.s||[.5,0]))},hasS:{value:J.s?1:0}}; if(ds.v3&&!J.s){ PU.pF.value.y*=.94; PU.pB.value.y*=.94; }   /* 沒有側面圖：邊邊往裡面一點取色，不要沾到描線 */
        const PU2={...PU,hasS:{value:-1},pF:{value:new THREE.Vector2(...J.f)},pB:{value:new THREE.Vector2(...J.b)}}; if(ds.v3) uni.v3=1;
        const hook=(mat,useT,gls,ns)=>{ mat.onBeforeCompile=sh=>{ sh.uniforms.glowC=uni.glowC; sh.uniforms.glowK=uni.glowK; Object.assign(sh.uniforms,ns?PU2:PU);
          sh.vertexShader="attribute float g;\nvarying float vG;\nvarying vec3 vOP;\nvarying vec3 vON;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=g;\nvOP=position;\nvON=normal;");
          sh.fragmentShader="uniform vec3 glowC;\nuniform float glowK;\nvarying float vG;\nvarying vec3 vOP;\nvarying vec3 vON;\nuniform sampler2D tF;\nuniform sampler2D tB;\nuniform sampler2D tS;\nuniform vec2 pF;\nuniform vec2 pB;\nuniform vec2 pS;\nuniform float hasS;\n"
            +sh.fragmentShader.replace("#include <color_fragment>",useT?`#include <color_fragment>
  { vec3 n=normalize(vON); float v=(vOP.y+1.3)/2.6; float wf=pow(max(0.,n.z),2.), wb=pow(max(0.,-n.z),2.), ws=n.x*n.x*max(hasS,0.)+.0001;
    vec4 cf=texture2D(tF,vec2(pF.x+pF.y*vOP.x,v)), cb=texture2D(tB,vec2(pB.x+pB.y*vOP.x,v)), cs=texture2D(tS,vec2(pS.x+pS.y*vOP.z,v));
    wf*=cf.a; wb*=cb.a; ws*=cs.a; float t=wf+wb+ws;
    if(t>.02){ vec3 c=(cf.rgb*wf+cb.rgb*wb+cs.rgb*ws)/t; c=pow(c,vec3(2.2)); diffuseColor.rgb=hasS<-.5?mix(diffuseColor.rgb,c,smoothstep(.3,.62,abs(n.z))):c; } }`:"#include <color_fragment>")
            .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowC*vG*glowK*(0.25+0.75*diffuseColor.rgb);"+(gls?"\n{ float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4); totalEmissiveRadiance+=mix(vec3(1.),glowC,.45)*fr*.85; diffuseColor.a=mix(diffuseColor.a,.9,fr*fr); }":"")); }; return mat; };
        const MAT={plastic:ns=>hook(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.34,metalness:0,clearcoat:.6,clearcoatRoughness:.15,envMapIntensity:ds.v3?.62:.9}),1,0,ns),
          pearl:ns=>hook(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.22,metalness:.12,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:ds.v3?.85:1.15}),1,0,ns),
          metal:ns=>hook(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.2,metalness:.92,envMapIntensity:1.35}),1,0,ns),
          glow:ns=>hook(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.3,metalness:0,clearcoat:1,envMapIntensity:.8}),1,0,ns),
          glass:()=>hook(new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.16,envMapIntensity:1.8,depthWrite:false}),0,1),
          vc:()=>hook(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,metalness:.1,clearcoat:1,envMapIntensity:1,side:THREE.DoubleSide}),0)};
        const geoOf=p=>{ if(ds.v3&&p.key==="emb"&&p.G&&!p._g){ p._g=1; p.G=p.G.map(v=>v*2.2); } const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(p.P,3)); geo.setAttribute("color",new THREE.BufferAttribute(p.C,3)); geo.setAttribute("g",new THREE.BufferAttribute(p.G,1)); geo.setIndex(new THREE.BufferAttribute(p.I,1)); geo.computeVertexNormals(); return geo; };
        m.meshes.forEach(p=>{ if(p.crystal||p.ext){ /* 燈頭裡的水晶圖案：自己一組，可以在球裡慢慢轉 */
            let geo; if(p.crystal) geo=geoOf(p); else { const sh=new THREE.Shape(p.shape.map(([x,y])=>new THREE.Vector2(x,y))); geo=new THREE.ExtrudeGeometry(sh,{depth:p.depth,bevelEnabled:true,bevelThickness:p.bev,bevelSize:p.bev,bevelSegments:3,curveSegments:8}); geo.translate(0,0,-p.depth/2); const n=geo.attributes.position.count; geo.setAttribute("g",new THREE.BufferAttribute(new Float32Array(n).fill(p.g*(ds.v3&&p.key==="emb"?2.2:1)),1)); }
            const metal=p.key==="top"&&p.mat==="metal", mt=metal?hook(new THREE.MeshPhysicalMaterial({vertexColors:false,color:new THREE.Color(...(p.color||[.8,.78,.88]).map(v=>Math.min(1,v*.5+.45))),flatShading:!!p.crystal,roughness:.18,metalness:.92,envMapIntensity:1.5,side:THREE.DoubleSide}),0):hook(new THREE.MeshPhysicalMaterial({vertexColors:!!p.crystal,color:p.ext?new THREE.Color(...p.color):0xffffff,flatShading:!!p.crystal,roughness:.08,metalness:.04,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:.94,envMapIntensity:1.15,side:THREE.DoubleSide}),0);
            const sg=new THREE.Group(); sg.position.set(p.pos[0],p.pos[1],0); sg.add(new THREE.Mesh(geo,mt)); if(p.key==="top"){ sg.rotation.x=-Math.PI/2; sg.position.y=p.pos[1]; } /* 頂部：照爆炸圖，一顆有厚度的切面星星平躺在球頂 */ sg.renderOrder=2; out.g.add(sg); out.pt[p.key]=sg;
            if(p.key==="emb"){ out.spin=sg; out.spinOn=!(ds.pm&&ds.pm.spin==="off"); }
            if(p.post){ const pc=new THREE.Mesh(new THREE.CylinderGeometry(.014,.02,p.post[1],12),new THREE.MeshPhysicalMaterial({color:0xE8E6EA,metalness:.92,roughness:.2,envMapIntensity:1.4})); pc.position.y=p.post[0]+p.post[1]/2; out.g.add(pc); }
            return; }
          const geo=geoOf(p), me=new THREE.Mesh(geo,(p.key==="emb"||p.key==="thin"?MAT.vc:MAT[p.mat]||MAT.plastic)(p.noS)); if(p.mat==="glass"){ me.renderOrder=3; }
          out.g.add(me); out.pt[p.key]=me; });
        /* 1/2 她：要 3D 升級。照真的應援燈：透明壓克力有厚度、裡面一根發光的芯、底下一圈 LED，旁邊有光暈 */
        if(ds.v3){ const core=(geo,y,k)=>{ const c=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{glowC:uni.glowC,glowK:uni.glowK,k:{value:k}},vertexShader:"varying vec3 vN;varying vec3 vV;void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
              fragmentShader:"uniform vec3 glowC;uniform float glowK;uniform float k;varying vec3 vN;varying vec3 vV;void main(){ float f=pow(max(dot(vN,vV),0.),1.6); vec3 c=mix(glowC*1.15,vec3(1.),f*.82*k); gl_FragColor=vec4(pow(c,vec3(.4545)),1.); }"})); c.position.y=y; c.renderOrder=1; out.g.add(c); return c; };
          const shell=(geo,y)=>{ const s2=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{glowC:uni.glowC},transparent:true,depthWrite:false,side:THREE.BackSide,vertexShader:"varying vec3 vN;varying vec3 vV;void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
              fragmentShader:"uniform vec3 glowC;varying vec3 vN;varying vec3 vV;void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2); gl_FragColor=vec4(pow(mix(vec3(1.),glowC,.55),vec3(.4545)),f*.55); }"})); s2.position.y=y; s2.renderOrder=2; out.g.add(s2); };
          const bloom=(y,r,sy)=>{ const b=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false})); b.position.y=y; b.scale.set(r,r*(sy||1),1); b.renderOrder=9; out.g.add(b); (out.bl=out.bl||[]).push(b); };
          if(m.tube){ const T=m.tube, L=T.y0-T.y1, rr=T.R*.2, cy=new THREE.CylinderGeometry(rr,rr,L*.84,24,1); core(cy,T.y1+L*.43,1); core(new THREE.SphereGeometry(rr,24,16),T.y1+L*.85,1); core(new THREE.CylinderGeometry(T.R*.72,T.R*.72,.02,40),T.y1+.018,.4);
            shell(new THREE.CylinderGeometry(T.R*.84,T.R*.84,L*.9,48,1,true),T.y1+L*.46); bloom(T.y1+L*.5,T.R*7,L*1.5/(T.R*7)); }
          if(m.bulbW&&m.ball){ const B=m.bulbW; shell(new THREE.SphereGeometry(B.R*.9,48,32),B.y); const r0=B.R*.42; core(new THREE.CylinderGeometry(r0,r0*1.06,.022,40),B.y-Math.sqrt(Math.max(0,B.R*B.R*.94-r0*r0)),.35); bloom(B.y,B.R*3.4); }
          m.meshes.forEach(p=>{ if(p.orb){ core(new THREE.SphereGeometry(p.orb.r,40,28),p.orb.y,.5); bloom(p.orb.y,p.orb.r*5); } }); }
        /* 玻璃燈頭裡淡淡的燈光色光暈（看得出玻璃球） */
        if(m.bulbW){ const hz=new THREE.Mesh(new THREE.SphereGeometry(m.bulbW.R*.93,48,32),new THREE.ShaderMaterial({uniforms:{glowC:uni.glowC,glowK:uni.glowK},transparent:true,depthWrite:false,
            vertexShader:"varying vec3 vN;varying vec3 vV;void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
            fragmentShader:"uniform vec3 glowC;uniform float glowK;varying vec3 vN;varying vec3 vV;void main(){ float f=pow(max(dot(vN,vV),0.),1.4); gl_FragColor=vec4(glowC,f*.3*clamp(glowK,0.,1.4)); }"}));
          hz.position.y=m.bulbW.y; hz.renderOrder=1; out.g.add(hz); }
        /* 掛繩：真的繩圈，分上下兩節，會被甩、會垂下來 */
        if(m.strap){ const S2=m.strap, rr=Math.max(.012,S2.w*.16), a=S2.w*.42, Lh=S2.L/2, rm=new THREE.MeshStandardMaterial({color:new THREE.Color(...S2.color),roughness:.75,metalness:.05});
          const tube=pts=>{ const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),24,rr,10,false),rm); t.scale.z=.28; return t; };   // 扁帶
          const l1=new THREE.Group(); l1.position.y=S2.pivot; l1.add(tube([[-a*.6,0,0],[-a*.85,-Lh*.5,0],[-a,-Lh,0]])); l1.add(tube([[a*.6,0,0],[a*.85,-Lh*.5,0],[a,-Lh,0]]));
          const l2=new THREE.Group(); l2.position.y=-Lh; l2.add(tube([[-a,0,0],[-a*.9,-Lh*.55,0],[0,-Lh,0],[a*.9,-Lh*.55,0],[a,0,0]]));
          const bead=new THREE.Mesh(new THREE.SphereGeometry(rr*2.6,16,12),new THREE.MeshPhysicalMaterial({color:new THREE.Color(...S2.color),roughness:.2,clearcoat:1})); bead.position.y=-Lh*1.02; l2.add(bead);
          if(S2.ringC){ const rg=new THREE.Mesh(new THREE.TorusGeometry(a*.75,rr*1.3,10,32),new THREE.MeshPhysicalMaterial({color:0xE8E6EA,metalness:.95,roughness:.18,envMapIntensity:1.4})); rg.rotation.y=Math.PI/2; l1.add(rg); }
          l1.add(l2); out.g.add(l1); out.sw=[{pv:l1,a:0,va:0,b:0,vb:0,k:.09,d:.07},{pv:l2,a:0,va:0,b:0,vb:0,k:.06,d:.05}]; }
        if(m.ring){ const r=m.ring, mt=new THREE.MeshPhysicalMaterial({color:new THREE.Color(...r.color),roughness:r.mat==="metal"?.2:.24,metalness:r.mat==="metal"?.9:.15,clearcoat:1,envMapIntensity:1.2,emissive:new THREE.Color(...r.color),emissiveIntensity:r.mat==="glow"?.6:0,transparent:r.mat==="glass",opacity:r.mat==="glass"?.35:1});
          const rg=new THREE.Group(), me=new THREE.Mesh(new THREE.TorusGeometry(r.R,r.tube,16,140),mt); me.rotation.x=Math.PI/2-r.tilt; rg.add(me); rg.position.set(r.x,r.y,0); rg.rotation.z=r.roll; out.g.add(rg); out.pt.ring=rg; }
        out.g.visible=false; scene.add(out.g); models.set(key,out); }catch(e){ console.warn("ls parts",e); models.set(key,null); } building.delete(key); }); }
  /* 1/2 直接放做好的 3D 模型檔（20-a6-stick-glb.js 先縮小、存起來） */
  function modelGlb(ds,key){ lsGlbGet(ds.glb).then(buf=>{ try{ if(!buf) throw 0; const K=lsGlbUnpack(buf), uni={glowC:{value:new THREE.Color(1,1,1)},glowK:{value:1},spl:{value:0},lit:{value:2},lt:{value:1},gm:{value:.1},cx:{value:0},v3:1}, out={g:new THREE.Group(),headY:.8,uni,mat:null}, rt=new THREE.Group(), q=ds.rot||[0,0,0]; rt.rotation.set(q[0]*Math.PI/2,q[1]*Math.PI/2,q[2]*Math.PI/2);
        const SG={}; K.meshes.forEach(p=>{ const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(p.P,3)); if(p.N) geo.setAttribute("normal",new THREE.BufferAttribute(p.N,3)); if(p.U) geo.setAttribute("uv",new THREE.BufferAttribute(p.U,2)); if(p.C) geo.setAttribute("color",new THREE.BufferAttribute(p.C,3)); if(p.m.gu){ const a=new Float32Array(p.U.length/2); for(let i=0;i<a.length;i++) a[i]=p.U[i*2]; geo.setAttribute("gA",new THREE.BufferAttribute(a,1)); } if(p.m.sf){ const a=new Float32Array(p.U.length/2); for(let i=0;i<a.length;i++) a[i]=p.U[i*2+1]; geo.setAttribute("gB",new THREE.BufferAttribute(a,1)); } geo.setIndex(new THREE.BufferAttribute(p.I,1)); if(!p.N) geo.computeVertexNormals();
          const m=p.m, tx=i=>{ if(i==null) return null; const t=new THREE.Texture(); t.encoding=THREE.sRGBEncoding; t.flipY=false; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; const im=new Image(); im.onload=()=>{ t.image=im; t.needsUpdate=true; }; im.src=URL.createObjectURL(K.tex[i]); return t; };
          const clear=m.o<.98||m.cut, mt=new THREE.MeshPhysicalMaterial({color:new THREE.Color(...m.c),map:tx(m.t),vertexColors:!!p.C,metalness:m.me,roughness:Math.max(.06,m.ro),clearcoat:m.me>.5||m.ro>.8?0:.5,clearcoatRoughness:.12,transparent:clear,opacity:m.o,depthWrite:!clear,side:m.ds?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:.9,emissive:new THREE.Color(...(m.e||[0,0,0]))});
          if(ds.tint&&m.ro>.85) mt.color=X3.C(ds.tint);   /* 盆栽燈座：盆身換色 */
          mt.customProgramCacheKey=()=>"glb"+(m.gu?1:0)+(m.gls?1:0)+(m.sf?1:0);   /* 不同寫法要分開，不然會共用到第一個 */
          mt.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{glowC:uni.glowC,glowK:uni.glowK,spl:uni.spl,lit:uni.lit,lt:uni.lt,gm:uni.gm,cx:uni.cx,rtm:{value:rt.matrix}}); sh.vertexShader="uniform mat4 rtm;\nvarying float vY;\nvarying float vX;\n"+(m.gu?"attribute float gA;\nvarying float vGA;\n":"")+(m.sf?"attribute float gB;\nvarying float vGB;\n":"")+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvY=(rtm*vec4(position,1.)).y; vX=(rtm*vec4(position,1.)).x;"+(m.gu?"vGA=gA;":"")+(m.sf?"vGB=gB;":""));
            sh.fragmentShader="uniform vec3 glowC;\nuniform float glowK;\nuniform float spl;\nuniform float lit;\nuniform float lt;\nuniform float gm;\nuniform float cx;\nvarying float vY;\nvarying float vX;\n"+(m.gu?"varying float vGA;\n":"")+(m.sf?"varying float vGB;\n":"")+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n"+"float hr=max(.001,lt-spl)*.5; float pi=clamp(length(vec2(vX-cx,vY-spl-hr))/hr,0.,1.15)*.62;"+(m.sf?"pi=floor(vGB/4.+.001)/21.; float gb=mod(vGB+.004,4.);":"")+"float LM=smoothstep(pi,pi+"+(m.sf?".13":".5")+",lit), FL=LM*(1.-LM)*1.1;\nfloat hA="+(m.sf?"smoothstep(.12,.4,max("+(m.gu?"vGA":"0.")+",gb))":m.gu?"smoothstep(.02,.2,vGA)":"smoothstep(spl-.03,spl+.03,vY)")+";\nvec3 nt=mix(vec3(.10,.095,.15),glowC*.14,.45); vec3 dk=mix(mix(nt*1.5,vec3(1.),smoothstep(.1,1.2,lit)),mix(nt,vec3(1.),LM)+glowC*FL*.35,hA);\ntotalEmissiveRadiance += glowC*LM*(1.+FL*.8)*"+(m.gu?"vGA":"smoothstep(spl-.03,spl+.03,vY)")+"*glowK*.34*(.12+.88*diffuseColor.rgb);"+(m.sf?"\n{ float fw=1.-abs(dot(normalize(normal),normalize(vViewPosition))); totalEmissiveRadiance+=mix(vec3(1.),glowC,gm)*diffuseColor.rgb*gb*LM*glowK*(.13+.16*pow(fw,2.2)); }":"")+(m.gls?"\n{ float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); diffuseColor.a=mix(diffuseColor.a,.8,fr); totalEmissiveRadiance+=mix(vec3(1.),glowC,.35)*fr*.28*(.06+.94*LM); diffuseColor.a=min(1.,diffuseColor.a+LM*.05); totalEmissiveRadiance+=glowC*LM*.1; }":"")).replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );","gl_FragColor = vec4( outgoingLight*dk, diffuseColor.a );"); };
          const me=new THREE.Mesh(geo,mt); if(clear) me.renderOrder=3;
          /* 會晃的零件（球裡的櫻桃）：以掛著的點為軸心，可以一層掛一層 */
          if(m.sw){ const w=m.sw; let q=SG[w.id]; if(!q){ const pa=w.par&&SG[w.par]; q=SG[w.id]=new THREE.Group(); q.userData.p=w.p; q.position.set(...w.p.map((x,i)=>x-(pa?pa.userData.p[i]:0))); (pa||rt).add(q); (out.sw=out.sw||[]).push({pv:q,a:0,va:0,b:0,vb:0,k:w.k,d:w.d,lim:w.lim,kk:w.kk||0}); } me.position.set(...w.p.map(x=>-x)); q.add(me); } else rt.add(me); });
        rt.updateMatrix(); rt.updateMatrixWorld(true); const bx=new THREE.Box3().setFromObject(rt), sz=bx.getSize(new THREE.Vector3()), ct=bx.getCenter(new THREE.Vector3()), k=2.6/Math.max(.001,sz.y,sz.x*.9), wrap=new THREE.Group(); rt.position.sub(ct); wrap.scale.setScalar(k); out.dk=k; out.hh=sz.y*k/2; wrap.add(rt); out.g.add(wrap);
        out.fit=()=>{ const h=sz.y/2; uni.spl.value=ct.y+h-sz.y*(ds.split||.45); uni.lt.value=ct.y+h; uni.cx.value=ct.x; out.headY=(h-sz.y*(ds.split||.45)*.5)*k; (out.bl||[]).forEach(b=>b.position.y=out.headY); }; rt.updateMatrix(); { const M0=new THREE.Matrix4().makeRotationFromEuler(rt.rotation); rt.userData.M0=M0; rt.traverse(me=>{ if(!me.material) return; const f=me.material.onBeforeCompile; me.material.onBeforeCompile=s=>{ f(s); s.uniforms.rtm={value:M0}; }; }); }
        out.fit();   /* 光暈交給後面的 .ls-halo，不疊在模型上：花瓣的立體才不會被洗白 */
        out.g.visible=false; scene.add(out.g); models.set(key,out); }catch(e){ console.warn("glb",e); models.set(key,null); } building.delete(key); }).catch(()=>{ models.set(key,null); building.delete(key); }).then(()=>{ if(models.get(key)===null) setTimeout(()=>models.delete(key),8000); }); }   /* 沒載到：等一下再試，不會一直空白 */
  function modelDs(ds){ const key=dsKey(ds); if(models.has(key)) return models.get(key); if(building.has(key)) return null; building.add(key);
    if(ds.glb){ modelGlb(ds,key); return null; }
    if(ds.v2&&ds.cut&&typeof lsPartsMesh==="function"){ modelParts(ds,key); return null; }
    if(ds.side){ modelHull(ds,key); return null; }
    const go=mask=>{ try{ const m=LS3D.buildMesh(ds,mask); if(!m||!m.I||!m.I.length) throw 0;
        const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(m.P,3)); geo.setAttribute("normal",new THREE.BufferAttribute(m.NM,3)); geo.setAttribute("uv",new THREE.BufferAttribute(m.U,2)); geo.setAttribute("g",new THREE.BufferAttribute(m.G,1)); geo.setIndex(new THREE.BufferAttribute(m.I,1)); MSO.slim(geo);
        const tex=new THREE.TextureLoader().load(ds.tex); tex.flipY=false; tex.encoding=THREE.sRGBEncoding; tex.anisotropy=8;
        const mat=new THREE.MeshPhysicalMaterial({map:tex,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.95,side:THREE.DoubleSide});
        const out={g:new THREE.Group(),headY:m.headY,k:1,uni:null,mat};
        mat.onBeforeCompile=sh=>{ sh.uniforms.glowC={value:new THREE.Color(1,1,1)}; sh.uniforms.glowK={value:1}; out.uni=sh.uniforms;
          sh.vertexShader="attribute float g;\nvarying float vG;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=g;");
          sh.fragmentShader="uniform vec3 glowC;\nuniform float glowK;\nvarying float vG;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowC*vG*glowK*(0.25+0.75*diffuseColor.rgb);"); };
        out.g.add(new THREE.Mesh(geo,mat)); out.g.visible=false; scene.add(out.g); models.set(key,out); }catch(e){ models.set(key,null); } building.delete(key); };
    if(ds.mode==="plate"&&ds.cut){ const im=newImg(); im.onload=()=>{ try{ const c=document.createElement("canvas"); c.width=ds.bw; c.height=ds.bh; const x=c.getContext("2d"); x.drawImage(im,0,0,ds.bw,ds.bh); const d=x.getImageData(0,0,ds.bw,ds.bh).data, a=new Uint8Array(ds.bw*ds.bh); for(let i=0;i<a.length;i++) a[i]=d[i*4+3]; go({w:ds.bw,h:ds.bh,a}); }catch(e){ go(null); } }; im.onerror=()=>go(null); im.src=ds.cut; }
    else go(null);
    return null; }
  /* 燈頭裡的圖樣：團名第一個字（襯線字＋光暈） */
  function emblem(c){ return X3.ctex(256,256,(x,w,h)=>{ x.clearRect(0,0,w,h); x.textAlign="center"; x.textBaseline="middle"; x.shadowColor="rgba(255,255,255,.9)"; x.shadowBlur=18; x.fillStyle="rgba(255,255,255,.95)";
      x.font=`italic 700 150px ${SERIF}`; x.fillText(c.letter||"✦",w/2,h/2+8); }); }
  /* 管理員上傳的設計圖：取燈頭、握把的顏色 */
  function colorsOf(ds){ const glow=ds.glow||"#C7AEFF"; const c={glow,handle:"#F4F1F6",metal:"#DCC29A",letter:ds._letter||"✦"};
    if(ds._c1) { c.handle=mix("#FBF8FC",ds._c2||ds._c1,.12); }
    return c; }
  function sampleColors(ds,cb){ if(ds._c1||!ds.cut){ cb(); return; } const im=newImg(); im.onload=()=>{ try{ const cv=document.createElement("canvas"); cv.width=24; cv.height=48; const x=cv.getContext("2d"); x.drawImage(im,0,0,24,48); const d=x.getImageData(0,0,24,48).data; const avg=(y0,y1)=>{ let r=0,g=0,b=0,n=0; for(let y=y0;y<y1;y++) for(let i=0;i<24;i++){ const k=(y*24+i)*4; if(d[k+3]<40) continue; r+=d[k]; g+=d[k+1]; b+=d[k+2]; n++; } return n?"#"+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,"0")).join(""):null; };
      ds._c1=avg(0,20)||ds.glow; ds._c2=avg(28,48)||ds._c1; }catch(e){} cb(); }; im.onerror=()=>cb(); im.src=ds.cut; }
  function mount(el,ds,o={}){
    el.classList.add("ls3d"); el.innerHTML=`<span class="ls-halo"></span><canvas></canvas>${o.controls?`<span class="ls-ctl">${el.closest(".ls-stage")?`<button type="button" data-m="night" class="${o.night?"on":""}">${o.night?"開燈":"關燈看"}</button>`:""}<button type="button" data-m="reset">轉回正面</button></span>`:""}`;
    const cv=el.querySelector("canvas"), halo=el.querySelector(".ls-halo"), ctx=cv.getContext("2d");
    const st={yaw:o.yaw??-.5,pitch:.12,sc:1,px:0,py:0,vy:0,auto:o.auto!==false,wave:!!o.wave,pulse:o.pulse||0,glow:o.glow||ds.glow||"#C7AEFF",dead:false,night:!!o.night,mode:"rot",t0:performance.now(),touch:0,swing:!!o.swing,roll:0,rv:0,sw:0,sv:0,pl:0,out:0,em:o.bright?1:0,lit:o.lit==null?1:o.lit}; if(o.shot) st.pitch=o.pitch==null?.04:o.pitch;
    st.sc=(o.zoom||1)*(o.shot&&Math.abs(o.pitch||0)>1.4?1.9:1); if(st.swing){ st.yaw=o.mic?-.2:-.32; st.pitch=.08; st.sc=o.mic?1.12:.84; }
    const api={el,cv,ctx,halo,st,ds,o,m:null,set(k,v){ if(k==="rv"){ st.rv+=v; return; } st[k]=v; if(k==="glow") applyGlow(); }, plug(v){ st.out=v?0:1; st.low=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches); if(o.onPlug) o.onPlug(!!v); el.dispatchEvent(new CustomEvent("lsplug",{bubbles:true,detail:!!v})); },update(nd){ api.ds=nd; ready(); }, rig(g){ api.rg=g; rigs.add(g); scene.add(g); },destroy(){ st.dead=true; live.delete(api); if(api.rg){ rigs.delete(api.rg); scene.remove(api.rg); api.rg.traverse(m=>{ if(m.geometry) m.geometry.dispose(); (Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{ if(x){ if(x.map) x.map.dispose(); x.dispose(); } }); }); api.rg=null; } }};
    function applyGlow(){ if(o.mic||el.closest(".concert-ls")||!/^#[0-9a-f]{6}$/i.test(st.glow||"")){ api.soft=0; halo.style.background=`radial-gradient(circle,${st.glow}cc 0%,${st.glow}55 35%,transparent 68%)`; return; }
      /* 1/2 中間亮、往外慢慢散掉；黃色變暗會像土黃，外圈往橘色偏一點才像燈光 */
      api.soft=1; const v=[1,3,5].map(i=>parseInt(st.glow.slice(i,i+2),16)), c=v.slice(), mx=Math.max(...v), mn=Math.min(...v); if(v[0]===mx&&v[2]===mn&&mx-mn>70&&v[1]-mn>(mx-mn)*.5) c[1]=Math.round(c[1]-(mx-mn)*.17);   /* 3D 程式這時可能還沒載完，不能用 THREE */
      const q=v.map(x=>Math.round(x+(255-x)*.55)), f=(k,a)=>`rgba(${k.join()},${a})`;
      halo.style.background=`radial-gradient(closest-side,${f(q,.5)},${f(q,.26)} 16%,${f(q,.08)} 34%,${f(q,0)} 50%),radial-gradient(closest-side,${f(c,.46)},${f(c,.34)} 18%,${f(c,.2)} 36%,${f(c,.1)} 54%,${f(c,.035)} 74%,${f(c,0)} 100%)`; }
    applyGlow(); if(st.night&&el.closest(".ls-stage")) el.closest(".ls-stage").classList.add("night");
    function ready(){ const d=api.ds; if(o.mic){ api.m={mic:1,c:{glow:st.glow}}; return; } if(d&&(d.glb||d.rows&&d.tex)){ api.m={ds:d}; return; } sampleColors(d,()=>{ if(st.dead) return; const c=colorsOf(d); api.m={key:[c.glow,c.handle,c.letter].join("|"),c}; }); }
    loadThree().then(()=>{ if(st.dead) return; init(); ready(); live.add(api); kick(); }).catch(()=>{ if(ds.cut) el.innerHTML=`<img class="ls-fb" src="${ds.cut}" alt="應援棒">`; });
    // 手勢：一指旋轉（或移動）、雙擊重設；揮動模式跟著手指甩
    const pts=new Map(); let lastTap=0; const reset=()=>{ st.yaw=-.5; st.pitch=.12; st.sc=o.zoom||1; st.px=0; st.py=0; st.vy=0; };
    if(o.interactive!==false){ cv.style.touchAction="none";
      cv.addEventListener("pointerdown",e=>{ try{ cv.setPointerCapture(e.pointerId); }catch(_){} pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); st.touch=performance.now(); const now=Date.now(); if(pts.size===1&&now-lastTap<300) reset(); lastTap=now; });
      cv.addEventListener("pointermove",e=>{ if(!pts.has(e.pointerId)) return; const p=pts.get(e.pointerId), dx=e.clientX-p.x, dy=e.clientY-p.y; const q=pts.size===2?[...pts].filter(([k])=>k!==e.pointerId).map(x=>x[1])[0]:null, d0=q?Math.hypot(p.x-q.x,p.y-q.y):0; p.x=e.clientX; p.y=e.clientY; st.touch=performance.now(); const H=cv.clientHeight||300;
        if(q&&!st.swing){ const d1=Math.hypot(p.x-q.x,p.y-q.y); if(d0>8) st.sc=Math.max(.7,Math.min(3,st.sc*d1/d0)); st.px+=dx/H*2.1; st.py-=dy/H*2.1; return; }   /* 兩指：放大、移動 */
        if(o.pot&&pts.size===1&&!st.out&&!st.pl){ st.lift=(st.lift||0)*.9-dy; if(st.lift>46&&st.lift>Math.abs(dx)*3){ st.lift=0; api.plug(false); } }   /* 往上一拉就拔出來 */
        if(pts.size===1&&st.swing){ st.rv=dx*.006; st.roll=Math.max(-.6,Math.min(.6,st.roll+st.rv)); st.sv=dy*.005; st.sw=Math.max(-.6,Math.min(.6,st.sw+st.sv)); if(o.onSwing) o.onSwing(Math.abs(dx)+Math.abs(dy)); return; }
        if(pts.size===1){ if(st.mode==="move"||e.shiftKey){ st.px+=dx/H*4.2; st.py-=dy/H*4.2; } else { st.yaw+=dx*.012; st.vy=dx*.012; st.pitch=Math.max(-1.5,Math.min(1.5,st.pitch+dy*.008)); } } });
      const up=e=>{ pts.delete(e.pointerId); }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
      el.querySelectorAll(".ls-ctl button").forEach(b=>b.addEventListener("click",ev=>{ ev.stopPropagation(); const m=b.dataset.m; if(m==="reset"){ reset(); st.yaw=0; st.touch=performance.now()+2500; return; } st.night=!st.night; b.textContent=st.night?"開燈":"關燈看"; b.classList.toggle("on",st.night); const sg=el.closest(".ls-stage"); if(sg) sg.classList.toggle("night",st.night); })); }
    api.pts=pts; return api; }
  /* 12/31 金色應援棒（新年紅包大獎）：畫的時候把棒身換成金屬金，畫完換回來；燈頭（g 高的地方、玻璃、發光的核心）照舊是那一團的燈光色 */
  let goldM=null, goldU=null;
  function goldOn(M,col,pw){ if(!goldM){ goldU={glowC:{value:new THREE.Color(1,1,1)},glowK:{value:1}}; goldM=new THREE.MeshStandardMaterial({color:X3.C("#D9A441"),metalness:1,roughness:.2,envMapIntensity:1.7,side:THREE.DoubleSide});
      goldM.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,goldU); sh.vertexShader="attribute float g;\nvarying float vG;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvG=g;");
        sh.fragmentShader="uniform vec3 glowC;\nuniform float glowK;\nvarying float vG;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nfloat gG=smoothstep(.2,.75,vG); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.),glowC,.55),gG);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gG;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glowC*gG*glowK*.7;"); }; }
    goldU.glowC.value.copy(col); goldU.glowK.value=.35+.75*pw; const L=[], keep=M.core?[M.core,M.btn]:[]; M.g.traverse(m=>{ const mt=m.material; if(!m.isMesh||!mt||mt.transparent||!(mt.isMeshStandardMaterial||mt.isMeshPhysicalMaterial)||keep.includes(m)) return; L.push([m,mt]); m.material=goldM; }); return L; }
  /* 1/2 盆栽：應援棒插在盆裡（pl=0）⇄ 拿在手上（pl=1）。拔：先往上抽出來，盆子再縮小讓到下面；插：倒過來，插到底盆口亮一下 */
  const POT_S=1.14, POT_TOP=.98, ss=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); }, mul=(...A)=>A.reduce((m,x)=>m.multiply(x),new THREE.Matrix4());
  const potOf=k=>modelDs(potDsOf(k));
  function potPose(a,M,now,pw,wave,swp){ const P=potOf(a.o.pot); if(!P||!P.dk) return null; const st=a.st, T=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z), S=k=>new THREE.Matrix4().makeScale(k,k,k), X=r=>new THREE.Matrix4().makeRotationX(r), Y=r=>new THREE.Matrix4().makeRotationY(r), Z=r=>new THREE.Matrix4().makeRotationZ(r);
    const dt=Math.min(.05,(now-(st.pn||now))/1000); st.pn=now; const was=st.pl, spd=st.low?9:1/1.1; st.pl=st.out?Math.min(1,st.pl+dt*spd):Math.max(0,st.pl-dt*spd); if(was>0&&st.pl===0){ st.hit=now; st.rv=st.sv=0; }
    if(st.swing!==!!st.out){ st.swing=!!st.out; if(st.out){ st.vy=0; } } if(!st.out){ st.roll*=.86; st.sw*=.86; }
    if(st.out&&!a.pts.size||st.pl>0&&st.pl<1){ const y=st.yaw-Math.round(st.yaw/(Math.PI*2))*Math.PI*2; st.yaw=y+((st.out?-.12:-.25)-y)*.07; st.pitch+=((st.out?.06:.2)-st.pitch)*.07; }
    /* 握把幾乎整支插進去，只露一小截，看起來才像一盆花 */
    const ph=(P.hh*2)/P.dk*POT_S, hh=M.hh||1.25, sp=(a.m.ds&&+a.m.ds.split)||.45, inn=Math.min(1.04,(1-sp)*hh*2*.78), p=st.pl, go=ss(0,1,p), shr=ss(.55,1,p), by=-hh+inn-POT_TOP*POT_S, c=(hh+by)/2, hit=st.hit?Math.max(0,1-(now-st.hit)/700):0, dip=hit?-Math.sin(hit*Math.PI*2)*hit*.035:0, b=T(st.px,st.py,0), rot=mul(X(st.pitch),Y(st.yaw)), k0=1.16*st.sc, k=k0+(.98*st.sc-k0)*go;
    const g=P.g; g.visible=true; g.matrixAutoUpdate=false; /* 兩個要繞同一個中心轉，不然往下看的時候手燈會跟盆子分開 */ const po=(by-c)*(1-go); g.matrix.copy(mul(b,T(0,-1.72*go,0),S(k0*(1-.42*shr)),rot,T(0,po+ph/2,0),S(POT_S/P.dk))); g.updateMatrixWorld(true);
    if(a.o.tag&&!a.rg) a.rig(sbTag(a.o.tag,a.o.pot)); if(a.rg){ a.rg.matrix.copy(mul(b,T(0,-1.72*go,0),S(k0*(1-.42*shr)*POT_S),rot,T(-.4,.965+po/POT_S,.25),Y(-.35),X(-.12),Z(.07))); a.rg.updateMatrixWorld(true); }   /* 小插牌 */
    const w=wave*shr, m=mul(b,T(0,.5*go,0),S(k),rot,T(0,-c*k0/k*(1-go)+dip,0),T(0,-hh*.7,0),Z(w),X(swp*shr),T(0,hh*.7,0));
    P.uni.glowC.value.copy(X3.C(st.glow)); P.uni.glowK.value=(.35+.75*pw)*(st.night?2.6:.42)*(.4+.6*(1-ss(.2,.9,p))+hit*1.2); P.uni.lit.value=st.lit>=1?2:st.lit*1.35; P.uni.gm.value=.1; if(P.fit) P.fit(); return m; }
  let running=false; const V=()=>new THREE.Vector3();
  function kick(){ if(running) return; running=true; requestAnimationFrame(frame); }
  /* 1/2 她：燈亮起來很醜（一條橫線刷上去、花瓣死灰、亮了也不像在發光）→ 柔和漸亮＋從燈頭自己的形狀散出來的光暈。
     舊 iPhone 的 canvas 沒有 blur 濾鏡，所以用「縮小再放大」做柔光 */
  const BC=[0,1,2,3,4].map(()=>{ const c=document.createElement("canvas"); return [c,c.getContext("2d")]; });
  function soft(i,r){ const [c,x]=BC[i], [d,y]=BC[4]; if(d.width!==c.width||d.height!==c.height){ d.width=c.width; d.height=c.height; } y.globalCompositeOperation="copy"; y.globalAlpha=1; y.drawImage(c,0,0); x.clearRect(0,0,c.width,c.height); x.globalCompositeOperation="lighter"; x.globalAlpha=1/12; for(let n=0;n<12;n++){ const q=n*2.4, R=r*Math.sqrt((n+.5)/12)*2; x.drawImage(d,Math.cos(q)*R,Math.sin(q)*R); } x.globalAlpha=1; x.globalCompositeOperation="source-over"; }
  function bloom(a,M,w,h,pw){ const st=a.st, o=a.o; if(o.shot||!(st.night||o.lit!=null)) return; const k=Math.pow(Math.max(0,Math.min(1,st.lit)),1.3)*(st.gk??1)*(.6+.4*pw); if(k<.02) return;
    const p=new THREE.Vector3(0,M.headY,0).applyMatrix4(M.g.matrixWorld).project(cam), q=new THREE.Vector3(0,M.headY+.5,0).applyMatrix4(M.g.matrixWorld), S=new THREE.Vector3().setFromMatrixScale(M.g.matrixWorld).x, X=(p.x*.5+.5)*w, Y=(1-(p.y*.5+.5))*h, rr=h*.33*S*(a.o.rig?1.05:1), z=i=>[Math.max(4,w>>(2+i)),Math.max(4,h>>(2+i))];
    BC.slice(0,4).forEach(([c,x],i)=>{ const [W,H]=z(i); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } x.globalCompositeOperation="source-over"; x.globalAlpha=1; x.clearRect(0,0,W,H); x.imageSmoothingEnabled=true; });
    const [c0,x0]=BC[0], [W0,H0]=z(0), f=W0/w; x0.drawImage(a.cv,0,0,W0,H0); x0.globalCompositeOperation="destination-in"; const g=x0.createRadialGradient(X*f,Y*f,0,X*f,Y*f,Math.max(2,rr*f)); g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(.62,"rgba(0,0,0,.9)"); g.addColorStop(1,"rgba(0,0,0,0)"); x0.fillStyle=g; x0.fillRect(0,0,W0,H0); x0.globalCompositeOperation="source-atop"; x0.globalAlpha=.72; x0.fillStyle=st.glow; x0.fillRect(0,0,W0,H0); x0.globalAlpha=1;
    for(let i=1;i<4;i++) BC[i][1].drawImage(BC[i-1][0],0,0,...z(i)); soft(3,Math.max(1,rr*f/8*.16)); soft(3,Math.max(1,rr*f/8*.3)); soft(2,Math.max(1,rr*f/4*.07));
    /* 遠的淡光＋近的亮光疊在一起，再放大一階，邊緣才不會一格一格 */ { const x=BC[1][1], [W,H]=z(1); x.clearRect(0,0,W,H); x.globalCompositeOperation="lighter"; x.globalAlpha=.62; x.drawImage(BC[3][0],0,0,W,H); x.globalAlpha=.5; x.drawImage(BC[2][0],0,0,W,H); x.globalAlpha=1; x.globalCompositeOperation="source-over"; }
    const x=a.ctx; x.save(); x.globalCompositeOperation="destination-over"; x.globalAlpha=Math.min(1,k*.95); x.drawImage(BC[1][0],0,0,w,h); x.globalCompositeOperation="lighter"; x.globalAlpha=k*.1; x.drawImage(BC[1][0],0,0,w,h); x.restore(); }
/* 某一支出錯時，其他的照樣動，不會整個畫面卡住 */
  function frame(now){ try{ frame0(now); }catch(e){ requestAnimationFrame(frame); } }
  function frame0(now){
    if(!live.size){ running=false; return; }
    const dpr=Math.min(2,window.devicePixelRatio||1); let needW=0, needH=0; const vis=[];
    live.forEach(a=>{ if(a.st.dead) return; if(!a.cv.isConnected){ a.destroy(); return; } const w=Math.round(a.cv.clientWidth*dpr), h=Math.round(a.cv.clientHeight*dpr); if(!w||!h||!a.m) return; const r=a.cv.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) return; vis.push([a,w,h]); needW=Math.max(needW,w); needH=Math.max(needH,h); });
    if(vis.length){ if(needW>RW||needH>RH){ RW=Math.max(RW,needW); RH=Math.max(RH,needH); R.setPixelRatio(1); R.setSize(RW,RH,false); }
      vis.forEach(([a,w,h])=>{ const st=a.st, o=a.o, t=(now-st.t0)/1000, idle=now-st.touch>1500; if(a.cv.width!==w||a.cv.height!==h){ a.cv.width=w; a.cv.height=h; }
        if(st.swing){ if(!a.pts.size){ st.rv+=-st.roll*.07; st.rv*=.9; st.roll+=st.rv; st.sv+=-st.sw*.07; st.sv*=.88; st.sw+=st.sv; } }
        else if(!a.pts.size){ st.yaw+=st.vy; st.vy*=.93; if(st.auto&&idle) st.yaw+=.008; }
        let pw=1; if(st.pulse===1) pw=.55+.45*Math.sin(t*5); else if(st.pulse===2) pw=(Math.sin(t*12)>0?1:.25); else if(st.pulse===3) pw=.6+.4*Math.sin(t*2.2);
        const wave=st.swing?-(st.roll+(idle?Math.sin(t*1.9)*.1:0)):st.wave?Math.sin(t*4.2)*.32:0, swp=st.swing?st.sw:0;
        const M=a.m.mic?modelMic(a.m.c):a.m.ds?modelDs(a.m.ds):model(a.m.key,{...a.m.c,glow:a.m.c.glow}); if(!M) return; models.forEach(x=>{ if(x) x.g.visible=false; }); M.g.visible=true;
        const col=X3.C(st.glow);
        if(M.core){ M.core.material.color.copy(col); M.core.material.emissive.copy(col); M.core.material.emissiveIntensity=(.22+.5*pw)*(st.em?1.35:1); M.btn.material.emissive.copy(col); M.btn.material.color.copy(col); }
        else if(M.uni){ M.uni.glowC.value.copy(col); M.uni.glowK.value=(.35+.75*pw)*(st.em?1.35:1)*(st.night?2.6:M.uni.v3?.42:1); }
        if(M.core&&st.night) M.core.material.emissiveIntensity*=2.2; if(st.gk!=null){ if(M.uni) M.uni.glowK.value*=st.gk; if(M.core) M.core.material.emissiveIntensity*=st.gk; } { const Lt=Math.max(0,Math.min(1,st.lit)); if(st.night&&Lt<1&&!(M.uni&&M.uni.lit)) R.toneMappingExposure*=.42+.58*Lt; if(M.uni&&M.uni.lit){ M.uni.lit.value=Lt>=1?2:Lt*1.35; M.uni.gm.value=st.glow===(a.ds&&a.ds.glow)?.5:.9; } else if(Lt<1){ if(M.uni) M.uni.glowK.value*=Lt; if(M.core) M.core.material.emissiveIntensity*=Lt; } } R.toneMappingExposure=(st.night?.5:1.1)*(st.ex||1);
        if(M.fit) M.fit();
        if(M.bl) M.bl.forEach(b=>{ b.material.color.copy(col); b.material.opacity=(st.night?.95:.16)*(.45+.55*pw)*Math.min(1,st.lit); });
        if(M.pt){ const fl=st.flash&&now-st.flash.t<1100?st.flash.k:null; for(const k in M.pt) M.pt[k].visible=k!==fl||Math.floor((now-st.flash.t)/180)%2===1; }   /* 點零件清單：那一塊閃一下，才知道在講哪裡 */
        // 跟原本一樣的轉法：位置→縮放→以握把底為支點擺動→上下翻→左右轉
        const g=M.g; g.position.set(0,0,0); g.rotation.set(0,0,0); g.scale.set(1,1,1); g.updateMatrix();
        const m4=new THREE.Matrix4().makeTranslation(st.px,st.py,0).multiply(new THREE.Matrix4().makeScale(st.sc*(M.core?.88:1.05),st.sc*(M.core?.88:1.05),st.sc*(M.core?.88:1.05))).multiply(new THREE.Matrix4().makeTranslation(0,-.8,0)).multiply(new THREE.Matrix4().makeRotationZ(wave)).multiply(new THREE.Matrix4().makeRotationX(swp)).multiply(new THREE.Matrix4().makeTranslation(0,.8,0)).multiply(new THREE.Matrix4().makeRotationX(st.pitch)).multiply(new THREE.Matrix4().makeRotationY(st.yaw));
        rigs.forEach(r=>{ r.visible=r===a.rg; }); const pm=o.rig?o.rig(a,M,now,scene):o.pot?potPose(a,M,now,pw,wave,swp):null; if(pm) m4.copy(pm);
        g.matrixAutoUpdate=false; g.matrix.copy(m4); g.updateMatrixWorld(true);
        if(M.spin&&M.spinOn) M.spin.rotation.y+=.007;   // 燈頭裡的圖案慢慢轉
        if(M.sw) M.sw.forEach(w=>{ const pm=w.pv.parent.matrixWorld, lg=new THREE.Vector3(0,-1,0).transformDirection(new THREE.Matrix4().copy(pm).invert()), ta=Math.atan2(lg.x,-lg.y), tb=Math.atan2(-lg.z,-lg.y);   // 掛繩：重力永遠往下，被甩動會晃回來
          w.va+=(ta-w.a)*w.k-w.va*w.d; w.vb+=(tb-w.b)*w.k-w.vb*w.d+(st.vy||0)*.05; if(w.kk){ const dy=st.yaw-(w.ly==null?st.yaw:w.ly); w.ly=st.yaw; w.va+=Math.max(-.12,Math.min(.12,dy))*w.kk+Math.sin(t*1.9)*.0006; } const lm=w.lim||1.6; w.a+=w.va; w.b+=w.vb; if(Math.abs(w.a)>lm){ w.a=Math.sign(w.a)*lm; w.va*=-.35; } if(Math.abs(w.b)>lm){ w.b=Math.sign(w.b)*lm; w.vb*=-.35; } w.pv.rotation.set(w.b,0,w.a); w.pv.updateMatrixWorld(true); });
        cam.aspect=w/h; cam.updateProjectionMatrix();
        R.setViewport(0,RH-h,w,h); R.setScissor(0,RH-h,w,h); R.setScissorTest(true); R.setClearColor(0x000000,0); R.clear(); const gs=o.gold?goldOn(M,col,pw):null; R.render(scene,cam); if(gs) gs.forEach(([m,mt])=>{ m.material=mt; });
        a.ctx.clearRect(0,0,w,h); a.ctx.drawImage(R.domElement,0,0,w,h,0,0,w,h); a.painted=1; try{ bloom(a,M,w,h,pw); }catch(e){}
        // 光暈跟著燈頭
        const p=V().set(0,M.headY,0).applyMatrix4(g.matrixWorld).project(cam), cw=a.cv.clientWidth, ch=a.cv.clientHeight, nt=st.night?1.25:1, sx=(p.x*.5+.5)*cw, sy=(1-(p.y*.5+.5))*ch, size=ch*(st.em?.8:.62)*st.sc*nt*(a.soft?1.45:1);
        a.halo.style.width=a.halo.style.height=size+"px"; a.halo.style.transform=`translate(${sx-size/2}px,${sy-size/2}px)`; a.halo.style.opacity=((.35+.55*pw)*Math.pow(Math.max(0,Math.min(1,st.lit)),2.4)*(st.gk??1)).toFixed(2); if(o.shot){ a.t1=a.t1||now; if(now-a.t1>1600) a.destroy(); }   /* 拍照用：畫好就停，不一直算 */
        if(st.onPos){ const ds=a.m.ds, q=V().set(0,ds&&ds.split?1.17-ds.split*2.4:M.headY-.6,0).applyMatrix4(g.matrixWorld).project(cam); st.onPos((q.x*.5+.5)*cw+ch*st.sc*.06,(1-(q.y*.5+.5))*ch,ch*st.sc); } }); }
    requestAnimationFrame(frame); }
  return {mount};
})();
/* 預設款：團名第一個字放進燈頭；換成新的高級 3D */
LS3D.mount=(el,ds,o)=>{ try{ return STICK3D.mount(el,ds,o); }catch(e){ return {set(){},update(){},destroy(){}}; } };

/* =========================================================
   應援棒「三視圖」立體重建：不管造型多複雜都能做
   ・管理員上傳一張三視圖（正面、側面、背面排在一起）或分開上傳
   ・自動把每個視圖切出來 → 正面的輪廓 × 側面的輪廓，一格一格雕出立體的形狀（visual hull）
   ・表面顏色：朝前的地方用正面圖、朝後用背面圖、側邊用側面圖；燈頭的地方會發光
   ========================================================= */
/* 一張圖裡找出每一個視圖（由左到右），各自去背、裁好 */
function lsSplitSheet(img,thr=22){
  let W=img.naturalWidth||img.width, H=img.naturalHeight||img.height; const k=Math.min(1,1100/Math.max(W,H)); W=Math.max(8,Math.round(W*k)); H=Math.max(8,Math.round(H*k));
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const x=cv.getContext("2d",{willReadFrequently:true}); x.drawImage(img,0,0,W,H); const d=x.getImageData(0,0,W,H).data, n=W*H;
  const border=[]; for(let i=0;i<W;i++) border.push(i,(H-1)*W+i); for(let j=1;j<H-1;j++) border.push(j*W,j*W+W-1);
  const alphaMode=border.filter(i=>d[i*4+3]<24).length>border.length*.5, med=c=>{ const a=border.map(i=>d[i*4+c]).sort((p,q)=>p-q); return a[a.length>>1]; }, bg=[med(0),med(1),med(2)], t2=thr*thr;
  const isBg=new Uint8Array(n), st=[]; const bgLike=i=>{ if(d[i*4+3]<24) return true; if(alphaMode) return false; const r=d[i*4]-bg[0],g=d[i*4+1]-bg[1],b=d[i*4+2]-bg[2]; return r*r+g*g+b*b<t2; };
  border.forEach(i=>{ if(!isBg[i]&&bgLike(i)){ isBg[i]=1; st.push(i); } });
  while(st.length){ const i=st.pop(), px=i%W, py=(i/W)|0; for(const j of [px>0?i-1:-1,px<W-1?i+1:-1,py>0?i-W:-1,py<H-1?i+W:-1]) if(j>=0&&!isBg[j]&&bgLike(j)){ isBg[j]=1; st.push(j); } }
  const lab=new Int32Array(n), comps=[]; let cur=0;
  for(let s=0;s<n;s++){ if(isBg[s]||lab[s]) continue; cur++; let a=0,x0=W,x1=0,y0=H,y1=0; lab[s]=cur; st.push(s);
    while(st.length){ const i=st.pop(), px=i%W, py=(i/W)|0; a++; if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py;
      for(const j of [px>0?i-1:-1,px<W-1?i+1:-1,py>0?i-W:-1,py<H-1?i+W:-1]) if(j>=0&&!isBg[j]&&!lab[j]){ lab[j]=cur; st.push(j); } }
    comps.push({id:cur,a,x0,x1,y0,y1}); }
  if(!comps.length) return [];
  const big=Math.max(...comps.map(c=>c.a));
  /* 同一個視圖裡分開的零件（燈頭和握把中間有縫）：x 範圍重疊的就併成同一個視圖 */
  let parts=comps.filter(c=>c.a>=big*.04).sort((a,b)=>a.x0-b.x0), views=[];
  parts.forEach(c=>{ const v=views.find(v=>Math.min(v.x1,c.x1)-Math.max(v.x0,c.x0)>Math.min(v.x1-v.x0,c.x1-c.x0)*.3); if(v){ v.ids.push(c.id); v.a+=c.a; v.x0=Math.min(v.x0,c.x0); v.x1=Math.max(v.x1,c.x1); v.y0=Math.min(v.y0,c.y0); v.y1=Math.max(v.y1,c.y1); } else views.push({ids:[c.id],a:c.a,x0:c.x0,x1:c.x1,y0:c.y0,y1:c.y1}); });
  /* 1/2 飄在旁邊的小東西（月亮旁的星星、吊飾）：在同一支的範圍裡就留著 */
  comps.forEach(c=>{ if(c.a>=big*.04||c.a<big*.0025) return; const mx=(c.x0+c.x1)/2, my=(c.y0+c.y1)/2, v=views.find(v=>mx>v.x0&&mx<v.x1&&my>v.y0&&my<v.y1); if(v) v.ids.push(c.id); });
  /* 被包在裡面、跟底色一樣的地方（空心環的洞，或白色的臉）：記成 254，要不要挖空由上傳的人選 */
  const hol=new Uint8Array(n), tint=!alphaMode&&Math.max(...bg)-Math.min(...bg)>50, FX=new Map();
  /* 1/2 有顏色的底（白色手燈用）：縫隙裡的底色一定是洞，直接挖掉；邊緣沾到的底色換回旁邊的顏色 */
  if(tint){ const near=i=>{ const r=d[i*4]-bg[0],g=d[i*4+1]-bg[1],b=d[i*4+2]-bg[2]; return r*r+g*g+b*b<1600; }, sn=new Uint8Array(n); for(let s=0;s<n;s++){ if(isBg[s]||sn[s]||!bgLike(s)) continue; const A=[s]; sn[s]=1; for(let h=0;h<A.length;h++){ const i=A[h], px=i%W; for(const j of [px>0?i-1:-1,px<W-1?i+1:-1,i-W,i+W]) if(j>=0&&j<n&&!isBg[j]&&!sn[j]&&near(j)){ sn[j]=1; A.push(j); } } if(A.length>5) A.forEach(i=>isBg[i]=1); }
    const L=new Uint8Array(n); let Q=[]; for(let i=0;i<n;i++) if(isBg[i]) Q.push(i); for(let l=1;l<=3;l++){ const N=[]; Q.forEach(i=>{ const px=i%W; for(const j of [px>0?i-1:-1,px<W-1?i+1:-1,i-W,i+W]) if(j>=0&&j<n&&!isBg[j]&&!L[j]){ L[j]=l; N.push(j); } }); Q=N; }
    for(let i=0;i<n;i++){ if(!L[i]||L[i]>2) continue; const px=i%W, py=(i/W)|0, f=[0,0,0]; let w=0; for(let y=-4;y<=4;y++) for(let q=-4;q<=4;q++){ const u=px+q, v=py+y; if(u<0||v<0||u>=W||v>=H) continue; const j=v*W+u; if(isBg[j]||L[j]&&L[j]<3) continue; const k=1/(1+q*q+y*y); for(let c=0;c<3;c++) f[c]+=d[j*4+c]*k; w+=k; } if(!w) continue;
      let a=0, m=0; for(let c=0;c<3;c++){ f[c]/=w; a+=(d[i*4+c]-bg[c])*(f[c]-bg[c]); m+=(f[c]-bg[c])**2; } a=m?a/m:1; if(a<.93) FX.set(i,[f[0],f[1],f[2],a<.15?0:Math.min(250,Math.round(a*255))]); } }
  else if(!alphaMode){ const sn=new Uint8Array(n); for(let s=0;s<n;s++){ if(isBg[s]||sn[s]||!bgLike(s)) continue; const A=[s]; sn[s]=1; for(let h=0;h<A.length;h++){ const i=A[h], px=i%W, py=(i/W)|0; for(const j of [px>0?i-1:-1,px<W-1?i+1:-1,py>0?i-W:-1,py<H-1?i+W:-1]) if(j>=0&&!isBg[j]&&!sn[j]&&bgLike(j)){ sn[j]=1; A.push(j); } } if(A.length>big*.012) A.forEach(i=>hol[i]=1); } }
  const vbig=Math.max(...views.map(v=>v.a)); views=views.filter(v=>v.a>=vbig*.12).sort((a,b)=>a.x0-b.x0).slice(0,4);
  return views.map(v=>{ const bw=v.x1-v.x0+1, bh=v.y1-v.y0+1, c=document.createElement("canvas"); c.width=bw; c.height=bh; c._r={x:v.x0/k,y:v.y0/k,w:bw/k,h:bh/k}; const cx=c.getContext("2d"), o=cx.createImageData(bw,bh), ids=new Set(v.ids);
    for(let yy=0;yy<bh;yy++) for(let xx=0;xx<bw;xx++){ const i=(v.y0+yy)*W+v.x0+xx, q=i*4, p=(yy*bw+xx)*4; o.data[p]=d[q]; o.data[p+1]=d[q+1]; o.data[p+2]=d[q+2]; o.data[p+3]=ids.has(lab[i])&&!isBg[i]?hol[i]?254:255:0; const e=o.data[p+3]&&FX.get(i); if(e){ o.data[p]=e[0]; o.data[p+1]=e[1]; o.data[p+2]=e[2]; o.data[p+3]=e[3]; } }
    cx.putImageData(o,0,0); return c; }); }
/* 輪廓 × 輪廓 → 立體（Surface Nets：表面圓滑、不會一格一格） */
function lsHullMesh(front,side,back,split,top){
  const NY=120, rd=c=>{ const w=Math.max(4,Math.round(c.width*NY/c.height)), t=document.createElement("canvas"); t.width=w; t.height=NY; const x=t.getContext("2d",{willReadFrequently:true}); x.drawImage(c,0,0,w,NY); return {w,h:NY,d:x.getImageData(0,0,w,NY).data}; };
  const F=rd(front), Sd=rd(side), B=back?rd(back):null, P=2, NX=F.w+P*2, NZ=Sd.w+P*2, NYp=NY+P*2, idx=(x,y,z)=>(z*NYp+y)*NX+x;
  let v=new Float32Array(NX*NYp*NZ);
  /* 有頂面圖：再從上往下雕一次（圓的燈頭會更圓） */
  let Tp=null; if(top){ const tw=F.w, th=Sd.w, t=document.createElement("canvas"); t.width=tw; t.height=th; const x=t.getContext("2d",{willReadFrequently:true}); x.drawImage(top,0,0,tw,th); Tp=x.getImageData(0,0,tw,th).data; }
  for(let z=P;z<NZ-P;z++) for(let y=P;y<NYp-P;y++){ const sa=Sd.d[((y-P)*Sd.w+(z-P))*4+3]; if(sa<128) continue; for(let x=P;x<NX-P;x++){ if(F.d[((y-P)*F.w+(x-P))*4+3]>=128&&(!Tp||Tp[((z-P)*F.w+(x-P))*4+3]>=128)) v[idx(x,y,z)]=1; } }
  /* 輕輕模糊兩次：邊角變圓潤 */
  const blur=(a)=>{ const o=new Float32Array(a.length); for(let z=0;z<NZ;z++) for(let y=0;y<NYp;y++) for(let x=0;x<NX;x++){ let s=0,c=0; for(let dz=-1;dz<=1;dz++){ const zz=z+dz; if(zz<0||zz>=NZ) continue; for(let dy=-1;dy<=1;dy++){ const yy=y+dy; if(yy<0||yy>=NYp) continue; for(let dx=-1;dx<=1;dx++){ const xx=x+dx; if(xx<0||xx>=NX) continue; s+=a[idx(xx,yy,zz)]; c++; } } } o[idx(x,y,z)]=s/c; } return o; };
  v=blur(blur(v));
  const T=.5, vid=new Int32Array(NX*NYp*NZ).fill(-1), pos=[], nor=[], col=[], gg=[], ind=[], sc=2.4/NY, cx=NX/2, cz=NZ/2;
  const samp=(V,u,w)=>{ const xx=Math.max(0,Math.min(V.w-1,Math.round(u))), yy=Math.max(0,Math.min(V.h-1,Math.round(w))), q=(yy*V.w+xx)*4; return V.d[q+3]>40?[V.d[q],V.d[q+1],V.d[q+2]]:null; };
  const at=(x,y,z)=>v[idx(Math.max(0,Math.min(NX-1,x)),Math.max(0,Math.min(NYp-1,y)),Math.max(0,Math.min(NZ-1,z)))];
  for(let z=0;z<NZ-1;z++) for(let y=0;y<NYp-1;y++) for(let x=0;x<NX-1;x++){ let m=0, sx=0,sy=0,sz=0,ne=0; const c=[];
      for(let k=0;k<8;k++){ const val=v[idx(x+(k&1),y+((k>>1)&1),z+((k>>2)&1))]; c.push(val); if(val>T) m|=1<<k; }
      if(m===0||m===255) continue;
      [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>{ if((c[a]>T)!==(c[b]>T)){ const t=(T-c[a])/(c[b]-c[a]); sx+=(a&1)+(((b&1)-(a&1))*t); sy+=((a>>1)&1)+((((b>>1)&1)-((a>>1)&1))*t); sz+=((a>>2)&1)+((((b>>2)&1)-((a>>2)&1))*t); ne++; } });
      const px=x+sx/ne, py=y+sy/ne, pz=z+sz/ne; vid[idx(x,y,z)]=pos.length/3;
      pos.push((px-cx)*sc,1.2-(py-P)*sc,(pz-cz)*sc);
      let gx=at(Math.round(px)+1,Math.round(py),Math.round(pz))-at(Math.round(px)-1,Math.round(py),Math.round(pz)), gy=at(Math.round(px),Math.round(py)+1,Math.round(pz))-at(Math.round(px),Math.round(py)-1,Math.round(pz)), gz=at(Math.round(px),Math.round(py),Math.round(pz)+1)-at(Math.round(px),Math.round(py),Math.round(pz)-1);
      let nx=-gx, ny=gy, nz=-gz; const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l; nor.push(nx,ny,nz);
      /* 顏色：照表面朝的方向混合三張圖 */
      const fy=py-P, cf=samp(F,px-P,fy), cs=samp(Sd,pz-P,fy), cb=B?samp(B,(B.w-1)-(px-P)*B.w/F.w,fy):null;
      const wf=Math.max(0,nz), wb=Math.max(0,-nz), ws=Math.abs(nx)+Math.abs(ny)*.3; let r=0,g=0,bb=0,wt=0;
      const addc=(cc,w)=>{ if(cc&&w>0){ r+=cc[0]*w; g+=cc[1]*w; bb+=cc[2]*w; wt+=w; } }; addc(cf,wf+.05); addc(cb||cf,wb+.05); addc(cs,ws);
      col.push(wt?r/wt/255:.9,wt?g/wt/255:.9,wt?bb/wt/255:.9);
      const yn=fy/NY; gg.push(Math.max(0,Math.min(1,(split-yn)/.04+.5))); }
  /* 每一條穿過表面的邊，接成一個四邊形 */
  const quad=(a,b,c,d,flip)=>{ if(a<0||b<0||c<0||d<0) return; if(flip) ind.push(a,c,b,a,d,c); else ind.push(a,b,c,a,c,d); };
  for(let z=1;z<NZ-1;z++) for(let y=1;y<NYp-1;y++) for(let x=1;x<NX-1;x++){ const s0=v[idx(x,y,z)]>T;
      if(s0!==(v[idx(x+1,y,z)]>T)) quad(vid[idx(x,y-1,z-1)],vid[idx(x,y,z-1)],vid[idx(x,y,z)],vid[idx(x,y-1,z)],!s0);
      if(s0!==(v[idx(x,y+1,z)]>T)) quad(vid[idx(x-1,y,z-1)],vid[idx(x,y,z-1)],vid[idx(x,y,z)],vid[idx(x-1,y,z)],s0);
      if(s0!==(v[idx(x,y,z+1)]>T)) quad(vid[idx(x-1,y-1,z)],vid[idx(x,y-1,z)],vid[idx(x,y,z)],vid[idx(x-1,y,z)],!s0); }
  /* 三角形方向統一朝外（跟表面法線同一邊） */
  for(let i=0;i<ind.length;i+=3){ const a=ind[i]*3,b=ind[i+1]*3,c=ind[i+2]*3, ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2], vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
    const fx=uy*vz-uz*vy, fy=uz*vx-ux*vz, fz=ux*vy-uy*vx, nx=nor[a]+nor[b]+nor[c], ny=nor[a+1]+nor[b+1]+nor[c+1], nz=nor[a+2]+nor[b+2]+nor[c+2];
    if(fx*nx+fy*ny+fz*nz<0){ const t=ind[i+1]; ind[i+1]=ind[i+2]; ind[i+2]=t; } }
  return {P:new Float32Array(pos),N:new Float32Array(nor),C:new Float32Array(col),G:new Float32Array(gg),I:pos.length/3>65000?new Uint32Array(ind):new Uint16Array(ind),headY:1.2-split*.5*2.4}; }
/* 縮小到最高 480px 的去背 PNG（存起來不會太大） */
function lsViewURL(c){ const k=Math.min(1,1024/c.height), w=Math.max(4,Math.round(c.width*k)), h=Math.max(4,Math.round(c.height*k)), t=document.createElement("canvas"); t.width=w; t.height=h; t.getContext("2d").drawImage(c,0,0,w,h); return t.toDataURL("image/png"); }
const lsImg=src=>new Promise(res=>{ if(!src){ res(null); return; } const i=newImg(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; });
const toCanvas=im=>{ const c=document.createElement("canvas"); c.width=im.naturalWidth||im.width; c.height=im.naturalHeight||im.height; c.getContext("2d").drawImage(im,0,0); return c; };
/* ===== 三視圖框選：上傳後先自動猜位置，管理員可以自己拖、調大小、開關 =====
   設計稿上有文字、細節圖、尺寸圖也沒關係，只拿框起來的地方 */
const LS_FR=[["front","正面","#8843FB"],["side","側面","#0A84FF"],["back","背面","#FF375F"],["top","頂面","#30D158"],["emb","圖案特寫","#FF9F0A"],["exp","零件圖","#BF5AF2"]];
function lsFrameOpen(im,only){ const W=im.naturalWidth, H=im.naturalHeight; let A={};
  try{ A=typeof lsSheetDetect==="function"?lsSheetDetect(im):{}; }catch(e){}
  if(!A.front){ let V=[]; try{ V=lsSplitSheet(im).filter(c=>c._r&&c._r.w*c._r.h<W*H*.3); }catch(e){} LS_FR.forEach(([k],i)=>{ const r=V[i]&&V[i]._r; if(r) A[k]={x:Math.max(0,r.x-6),y:Math.max(0,r.y-6),w:Math.min(W,r.w+12),h:Math.min(H,r.h+12)}; }); }
  const def=i=>({x:W*(.04+i*.24),y:H*.05,w:W*.2,h:H*.5}), box={};
  if(only){ const r=A[only]||A.front; LS_FR.forEach(([k],i)=>{ box[k]={...(k===only?(r||{x:W*.1,y:H*.05,w:W*.8,h:H*.9}):def(i)),on:k===only}; }); }
  else LS_FR.forEach(([k],i)=>{ box[k]={...(A[k]||def(i%4)),on:i===0||!!A[k]}; });
  const on=LS_FR.filter(([k])=>box[k].on).map(([k])=>box[k]), ux=Math.max(...on.map(b=>b.x+b.w))-Math.min(...on.map(b=>b.x)), uy=Math.max(...on.map(b=>b.y+b.h))-Math.min(...on.map(b=>b.y)), ww=Math.min(430,innerWidth||390);
  let z=1; [1.5,2].forEach(v=>{ if(W/ux>=v*1.04&&ww*v*uy/W<(innerHeight||800)*.5) z=v; });   /* 一打開就放大到剛好看得到全部的框 */
  ui.lsFr={im,W,H,box,cur:only||"front",z,only,glows:A.glows,jump:1}; lsFrameDraw(); }
function lsFrameDraw(){ const f=ui.lsFr; if(!f) return; const pc=(v,t)=>(v/t*100).toFixed(3)+"%", ow=document.querySelector(".lsf-wrap"), sl=ow?[ow.scrollLeft/Math.max(1,ow.scrollWidth),ow.scrollTop/Math.max(1,ow.scrollHeight)]:null;
  const cn=LS_FR.find(x=>x[0]===f.cur)[1];
  setLayer(`<div class="lsf"><header class="lsf-h"><button data-a="lsFrX">取消</button><b>${f.only?`框出${cn}`:"每個角度框一個"}</b><button class="ok" data-a="lsFrOk">做成 3D</button></header>
    ${f.only?"":`<nav class="lsf-seg">${LS_FR.map(([k,l,c])=>`<button class="${f.cur===k?"cur":""} ${f.box[k].on?"on":""}" style="--c:${c}" data-a="lsFrPick" data-v="${k}"><i></i>${l}</button>`).join("")}</nav>`}
    <div class="lsf-wrap"><div class="lsf-img" id="lsfImg" style="width:${f.z*100}%"><img src="${f.im.src}" alt="">${LS_FR.filter(([k])=>f.box[k].on).map(([k,l,c])=>{ const b=f.box[k]; return `<div class="lsf-b ${f.cur===k?"cur":""}" data-k="${k}" style="--c:${c};left:${pc(b.x,f.W)};top:${pc(b.y,f.H)};width:${pc(b.w,f.W)};height:${pc(b.h,f.H)}"><em>${l}</em>${["tl","tr","bl","br"].map(h=>`<i class="lsf-hd ${h}" data-h="${h}"></i>`).join("")}</div>`; }).join("")}</div></div>
    <div class="lsf-f2"><div class="lsf-t"><span>${{front:"框住整支，從頭到尾",side:"從旁邊看的樣子，框住整支",back:"從後面看的樣子，框住整支",top:"從上面往下看的樣子",emb:"燈頭裡面的圖案，放大的那張",exp:"零件拆開來畫的那一區"}[f.cur]}</span><span class="lsf-z"><button data-a="lsFrZ" data-v="-1" aria-label="縮小">－</button><b>${f.z*100}%</b><button data-a="lsFrZ" data-v="1" aria-label="放大">＋</button></span></div>
      <div class="lsf-pv" id="lsfPv"></div>${f.cur!=="front"&&!f.only&&f.box[f.cur].on?`<button class="lsf-off" data-a="lsFrOn">不用${cn}</button>`:""}</div></div>`,"lsframe");
  const w=document.querySelector(".lsf-wrap"); if(w){ if(sl&&!f.jump){ w.scrollLeft=sl[0]*w.scrollWidth; w.scrollTop=sl[1]*w.scrollHeight; } else { f.jump=0; const b=f.box[f.cur]; w.scrollLeft=(b.x+b.w/2)/f.W*w.scrollWidth-w.clientWidth/2; w.scrollTop=(b.y+b.h/2)/f.H*w.scrollHeight-w.clientHeight/2; } }
  lsFramePv(); }
/* 下面直接看「抓到的樣子」：框歪了、沒抓到，當場就知道 */
function lsFramePv(k0){ const f=ui.lsFr, h=document.getElementById("lsfPv"); if(!f||!h) return; f.pv=f.pv||{}; const L=LS_FR.filter(([k])=>f.box[k].on); if(k0) delete f.pv[k0];
  const draw=()=>{ h.innerHTML=L.map(([k,l,c])=>{ const u=f.pv[k]; return `<button class="${f.cur===k?"cur":""} ${u===0?"bad":""}" style="--c:${c}" data-a="lsFrPick" data-v="${k}"><span>${u?`<img src="${u}" alt="">`:u===0?"沒抓到":"…"}</span><small>${l}</small></button>`; }).join(""); }; draw();
  const q=L.map(x=>x[0]).filter(k=>f.pv[k]==null); (function nx(){ const k=q.shift(); if(!k||ui.lsFr!==f) return; setTimeout(()=>{ if(ui.lsFr!==f) return; let c=null; try{ if(k==="exp"){ const b=f.box.exp; c=document.createElement("canvas"); const s=200/Math.max(b.w,b.h); c.width=Math.max(4,b.w*s); c.height=Math.max(4,b.h*s); c.getContext("2d").drawImage(f.im,b.x,b.y,b.w,b.h,0,0,c.width,c.height); } else c=lsFrameCut(f,k,260); }catch(e){} f.pv[k]=c?c.toDataURL():0; if(document.getElementById("lsfPv")===h) draw(); nx(); },20); })(); }
/* 拖框、拉四個角調大小 */
document.addEventListener("pointerdown",e=>{ const b=e.target.closest&&e.target.closest(".lsf-b"); if(!b||!ui.lsFr) return; e.preventDefault(); const f=ui.lsFr, k=b.dataset.k, bx=f.box[k], host=document.getElementById("lsfImg"); if(!host) return;
  const rc=host.getBoundingClientRect(), sx=f.W/rc.width, sy=f.H/rc.height, hd=e.target.dataset.h||"", o={px:e.clientX,py:e.clientY,...bx}, sw=f.cur!==k; f.cur=k; document.querySelectorAll(".lsf-b").forEach(x=>x.classList.toggle("cur",x===b));
  const mv=ev=>{ const dx=(ev.clientX-o.px)*sx, dy=(ev.clientY-o.py)*sy, m=20; let x0=o.x, y0=o.y, x1=o.x+o.w, y1=o.y+o.h;
    if(!hd){ x0=Math.max(0,Math.min(f.W-o.w,o.x+dx)); y0=Math.max(0,Math.min(f.H-o.h,o.y+dy)); x1=x0+o.w; y1=y0+o.h; }
    else { if(hd[1]==="l") x0=Math.max(0,Math.min(x1-m,o.x+dx)); else x1=Math.min(f.W,Math.max(x0+m,o.x+o.w+dx)); if(hd[0]==="t") y0=Math.max(0,Math.min(y1-m,o.y+dy)); else y1=Math.min(f.H,Math.max(y0+m,o.y+o.h+dy)); }
    bx.x=x0; bx.y=y0; bx.w=x1-x0; bx.h=y1-y0; b.style.left=(bx.x/f.W*100)+"%"; b.style.top=(bx.y/f.H*100)+"%"; b.style.width=(bx.w/f.W*100)+"%"; b.style.height=(bx.h/f.H*100)+"%"; };
  const up=()=>{ window.removeEventListener("pointermove",mv); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",up); if(ui.lsFr!==f) return; if(f.pv) delete f.pv[k]; if(sw) lsFrameDraw(); else lsFramePv(k); };
  window.addEventListener("pointermove",mv); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up); });
/* 框起來的地方 → 去背 → 只留最大的那一塊 */
function lsFrameCut(f,k,mx){ const b=f.box[k]; if(!b||!b.on) return null; const s=Math.min(1,(mx||1400)/Math.max(b.w,b.h)), c=document.createElement("canvas"); c.width=Math.max(8,Math.round(b.w*s)); c.height=Math.max(8,Math.round(b.h*s));
  c.getContext("2d").drawImage(f.im,b.x,b.y,b.w,b.h,0,0,c.width,c.height); let V=[]; try{ V=lsSplitSheet(c); }catch(e){} if(!V.length) return null;
  return V.sort((p,q)=>q.width*q.height-p.width*p.height)[0]; }
document.addEventListener("click",e=>{ const t=e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(!/^lsFr/.test(a)) return; const f=ui.lsFr;
  if(a==="lsFrX"){ ui.lsFr=null; layer.innerHTML=""; return; } if(!f) return;
  if(a==="lsFrPick"){ f.cur=t.dataset.v; f.box[f.cur].on=true; f.jump=1; lsFrameDraw(); return; }
  if(a==="lsFrZ"){ const Z=[1,1.5,2,3], i=Math.max(0,Math.min(Z.length-1,Z.indexOf(f.z)+(+t.dataset.v))); f.z=Z[i]; lsFrameDraw(); return; }
  if(a==="lsFrOn"){ const b=f.box[f.cur]; b.on=!b.on; if(!b.on) f.cur="front"; lsFrameDraw(); return; }
  if(a==="lsFrOk"&&f.only){ const c=lsFrameCut(f,f.only), d=ui.lsDraft; if(!c){ toast("框裡找不到應援棒，把框調到應援棒上"); return; } ui.lsFr=null; layer.innerHTML=""; lsPutView(f.only,c); return; }
  if(a==="lsFrOk"){ const fr=lsFrameCut(f,"front"); if(!fr){ toast("正面框裡找不到應援棒，把框調到應援棒上"); return; }
    ui.lsFr=null; layer.innerHTML=""; if(!lsLoad(fr)) return; const d=ui.lsDraft; if(!d) return; d.fr=f; d.ds.v3=1; d.ds.split=lsSplitGuess(fr)||d.ds.split; d.ds.hol=lsHasHole(fr,d.ds.split); const sd=lsFrameCut(f,"side"), bk=lsFrameCut(f,"back"), tp=lsFrameCut(f,"top");
    const eb0=lsFrameCut(f,"emb"), eb=eb0&&eb0.height/eb0.width<1.8&&eb0.height/eb0.width>.55?eb0:null, xb=f.box.exp, X=xb&&xb.on?(()=>{ try{ const c=document.createElement("canvas"); c.width=Math.round(xb.w); c.height=Math.round(xb.h); c.getContext("2d").drawImage(f.im,xb.x,xb.y,xb.w,xb.h,0,0,c.width,c.height); return lsExpUse(c); }catch(e){ return {}; } })():{};
    d.ds.lbl=X.strapC?{strapC:X.strapC}:null; d.ds.expN=X.n||0; d.ds.side=sd?lsViewURL(sd):null; d.ds.back=bk?lsViewURL(bk):null; d.ds.top=tp?lsViewURL(tp):null; d.ds.embImg=eb?lsViewURL(eb):X.emb?lsViewURL(X.emb):null; d.ds.topImg=X.top?lsViewURL(X.top):null; d.ds.glows=f.glows||null; d.ds.dims=null; d.ds.v2=1; d.ds.front=d.ds.turned||d.ds.flipped?d.ds.cut:lsViewURL(fr); d.ds.pm=null; ui.lsTab=0; ui.lsPk=""; d.ds.depth=null; d.ds._k=null; lsRerender(); lsOcrRun(f.im);
    toast(sd?"做好了，轉轉看":"先用正面做好了，加上側面會更像"); } });
