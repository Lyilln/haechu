/* HAECHU｜演唱會 3D 場館（開演唱會時才載入）
   ・整個場館是即時算的：LED 大螢幕、會掃的電腦燈、反光舞台、觀眾和手燈、看台燈海、彩帶、火花、應援跑道
   ・後製：HDR → 光暈（逐級縮小再放大）→ 電影色調；畫質分三級，手機跟不上會自己降
   ・粉絲視角 seat／cheer／close，藝人視角 stage（從台上看出去）
   ・需要 WebGL2；不支援就由 09b 退回原本的燈海 */
(()=>{
const T=THREE, V3=(x,y,z)=>new T.Vector3(x,y,z), cl=(x,a,b)=>Math.max(a,Math.min(b,x)), ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
const rnd=s=>()=>((s=(s*16807)%2147483647)-1)/2147483646;
const lin=h=>new T.Color(h).convertSRGBToLinear();
const PAL=["#C7AEFF","#F9A8D4","#93C5FD","#FDE68A","#86EFAC","#FFFFFF","#F472B6"];
const NOISE=`float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }`;
/* 手燈的亮度、顏色：波浪、閃爍、呼吸、彩虹、亮白燈、排字、大家一起喊時從舞台往外推的那一圈光 */
const LIT=`uniform float uT,uFx,uDim,uWhite,uMask,uEn,uBeat,uBoost; uniform vec3 uCol,uCol2; uniform vec3 uPal[7]; uniform vec4 uRip[3];
vec4 lit(vec3 p,float ph,float two,float mk){ float a, w=atan(p.x,p.z+12.);
  if(uFx<.5) a=.62+.24*sin(uT*1.9+ph)+.2*uBeat; else if(uFx<1.5) a=.14+1.15*uBeat; else if(uFx<2.5) a=.16+1.05*pow(.5+.5*sin(uT*2.6-w*3.2),3.); else a=.72+.25*sin(uT*2.+ph);
  a*=.55+.6*uEn; vec3 c=mix(uCol,uCol2,two);
  if(uFx>2.5){ float k=mod(floor(w*3.+uT*.9),7.); for(int i=0;i<7;i++) if(abs(float(i)-k)<.5) c=uPal[i]; }
  if(uWhite>.5){ c=vec3(1.,.97,.93); a=max(a,.9); }
  float d=length(p.xz-vec2(0.,-18.));
  for(int i=0;i<3;i++){ float r=uRip[i].x, s=uRip[i].y; if(s>0.){ float q=exp(-pow((d-r)/4.5,2.))*s; a+=q*1.7; c=mix(c,vec3(1.),q*.35); } }
  a=a*uDim+uBoost*.25;
  if(uMask>.5){ if(mk>.5){ a=1.5; c=vec3(1.,.98,.95); } else a*=.07; }
  return vec4(c,a); }`;
const Q={3:{dpr:2,ms:4,tier:7600,row:1.35,col:1.2,beam:26,refl:640,bloom:6,haze:1,laser:1},2:{dpr:1.5,ms:0,tier:4600,row:1.6,col:1.45,beam:18,refl:360,bloom:5,haze:1,laser:1},1:{dpr:1.1,ms:0,tier:2400,row:2,col:1.8,beam:12,refl:0,bloom:4,haze:0,laser:0}};
function guess(){ const u=navigator.userAgent, m=/OS (\d+)_/.exec(u); if(m&&+m[1]<=15) return 1; let s=null; try{ s=+localStorage.getItem("hc_stq"); }catch(e){} if(s>=1&&s<=3) return s; return 3; }
const VIEW={seat:[[0,6.5,13],[0,9.4,-38]],cheer:[[0,8.6,12],[0,5.7,-38]],close:[[0,8.0,-7],[0,10.6,-43]],stage:[[0,5.0,-12.4],[0,9.0,30]]};

function mount(host,o){
  o=o||{}; const stage=o.view==="stage", R=rnd(o.seed||7);
  let q=o.q||guess(), S=Q[q], dead=false, raf=0, W=0, H=0;
  const cv=document.createElement("canvas"); cv.className="stg-cv"; cv.setAttribute("aria-hidden","true");
  const re=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:"high-performance"}); if(!re.capabilities.isWebGL2){ re.dispose(); throw new Error("webgl2"); }
  re.outputEncoding=T.LinearEncoding; re.toneMapping=T.NoToneMapping; re.autoClear=true; host.appendChild(cv);
  const sc=new T.Scene(); sc.background=new T.Color(0x010103); const cam=new T.PerspectiveCamera(58,1,.1,260);
  const D=[], keep=x=>{ D.push(x); return x; };
  const st={col:"#ff4f8f",col2:"#a06cff",fx:"breath",dim:1,white:0,text:"",beat:0,bar:0,en:.55,boost:0,view:o.view||"seat",led:1,title:"",sub:"",chorus:0,phrase:"",phT:0};
  const U={uT:{value:0},uFx:{value:0},uDim:{value:1},uWhite:{value:0},uMask:{value:0},uEn:{value:.5},uBeat:{value:0},uBoost:{value:0},uCol:{value:lin(st.col)},uCol2:{value:lin(st.col2)},uPal:{value:PAL.map(lin)},uRip:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))},uPx:{value:1},uCho:{value:0},uKey:{value:new T.Color(1,1,1)},uBm:{value:1}};
  const mat=(vs,fs,un,x)=>keep(new T.ShaderMaterial(Object.assign({vertexShader:vs,fragmentShader:fs,uniforms:Object.assign({},U,un||{})},x||{})));
  const ADD={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation};
  const ctex=(w,h,f,srgb)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=keep(new T.CanvasTexture(c)); t.anisotropy=4; return t; };

  /* ---------- LED 大螢幕：兩張照片慢慢推近、交叉淡入；應援的字直接打在螢幕上 ---------- */
  const blank=ctex(4,4,(x)=>{ x.fillStyle="#0b0912"; x.fillRect(0,0,4,4); }), TXW=1024, TXH=1204, tc=document.createElement("canvas"); tc.width=TXW; tc.height=TXH; const tx=keep(new T.CanvasTexture(tc));
  const L={uA:{value:blank},uB:{value:blank},uAa:{value:1},uBa:{value:1},uFa:{value:new T.Vector2(.5,.32)},uFb:{value:new T.Vector2(.5,.32)},uMix:{value:0},uZa:{value:1},uZb:{value:1},uTx:{value:tx},uTa:{value:0},uLed:{value:1}};
  const LVS=`varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const LFS=`uniform sampler2D uA,uB,uTx; uniform float uAa,uBa,uMix,uZa,uZb,uTa,uLed,uAsp,uSide,uT,uDim,uBeat; uniform vec2 uFa,uFb; uniform vec3 uCol; varying vec2 vU;
    vec3 ph(sampler2D t,float ia,float z,vec2 f){ vec2 s=ia>uAsp?vec2(uAsp/ia,1.):vec2(1.,ia/uAsp); s/=z; vec2 lo=s*.5, c=clamp(vec2(f.x,1.-f.y),lo,1.-lo); vec3 k=texture2D(t,c+(vU-.5)*s).rgb; return pow(k,vec3(2.2)); }
    void main(){ vec3 c=mix(ph(uA,uAa,uZa*(1.+uSide*.55),uFa),ph(uB,uBa,uZb*(1.+uSide*.55),uFb),uMix);
      float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.12); c=c*c*.35+c*.72;
      vec2 g=vU*vec2(uAsp,1.)*300.; float px=smoothstep(.0,.35,abs(fract(g.x)-.5))*smoothstep(.0,.35,abs(fract(g.y)-.5)), fw=fwidth(g.x); c*=mix(.86+.14*px*2.,1.,clamp(fw*1.6,0.,1.));
      vec4 t=texture2D(uTx,vU); if(uSide<.5){ c=mix(c,c*.32,uTa*smoothstep(.62,.12,vU.y)); c=mix(c,t.rgb*1.9,t.a*uTa); }
      vec2 e=min(vU,1.-vU)*vec2(uAsp,1.); c*=smoothstep(0.,.012,min(e.x,e.y));
      gl_FragColor=vec4(c*uLed*(.9+.06*uBeat),1.); }`;
  const led=[], mkLed=(w,h,x,y,z,ry,side)=>{ const m=new T.Mesh(keep(new T.PlaneGeometry(w,h)),mat(LVS,LFS,Object.assign({uAsp:{value:w/h},uSide:{value:side}},L),{extensions:{derivatives:true}})); m.position.set(x,y,z); m.rotation.y=ry; sc.add(m); m.layers.enable(1); led.push(m);
    const f=new T.Mesh(keep(new T.BoxGeometry(w+.7,h+.7,.6)),dark); f.position.set(x-Math.sin(ry)*.36,y,z-Math.cos(ry)*.36); f.rotation.y=ry; sc.add(f); return m; };
  const dark=keep(new T.MeshBasicMaterial({color:0x040406}));
  const strip=(w,h,d,x,y,z,k,ry)=>{ const m=new T.Mesh(keep(new T.BoxGeometry(w,h,d)),mat(`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,`uniform vec3 uCol,uCol2; uniform float uT,uBeat,uDim,uK; varying vec3 vP; void main(){ float q=.5+.5*sin((vP.x+vP.y+vP.z)*.5-uT*2.4); gl_FragColor=vec4(mix(uCol,uCol2,q*.5)*uK*(.55+.6*q*.5+.6*uBeat)*(.35+.65*uDim),1.); }`,{uK:{value:k}})); m.position.set(x,y,z); m.rotation.y=ry||0; m.layers.enable(1); sc.add(m); return m; };
  if(!stage){
    mkLed(17,20,0,15.2,-44,0,0); mkLed(8,14,-14.4,12.2,-41.4,.36,1); mkLed(8,14,14.4,12.2,-41.4,-.36,1);
    [[-8.8,20.6],[8.8,20.6]].forEach(([x,h])=>strip(.16,h,.16,x,15.2,-43.7,1.6)); strip(17.8,.16,.16,0,25.5,-43.7,1.6); strip(17.8,.16,.16,0,4.9,-43.7,1.6);
  }
  /* ---------- 舞台：會反光的亮面地板 ---------- */
  const rt=S.refl?keep(new T.WebGLRenderTarget(S.refl,S.refl,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})):null, uRe={uR:{value:rt?rt.texture:blank},uRV:{value:new T.Matrix4()},uHas:{value:rt?1:0}};
  const FVS=`varying vec3 vW; varying vec3 vN2; uniform mat4 uRV; varying vec4 vR; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN2=normalize(mat3(modelMatrix)*normal); vR=uRV*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FFS=`${NOISE} uniform sampler2D uR; uniform float uHas,uT,uBeat,uDim,uCho; uniform vec3 uCol,uCol2,uKey; varying vec3 vW; varying vec3 vN2; varying vec4 vR;
    void main(){ vec3 v=normalize(cameraPosition-vW); vec3 c=vec3(.006,.005,.01);
      if(vN2.y>.5){ float fr=.05+.8*pow(1.-clamp(v.y,0.,1.),3.), sc=.5+.5*(vn(vW.xz*vec2(5.,1.2))-.5)*(1.-smoothstep(8.,46.,length(cameraPosition-vW))); vec2 p=vR.xy/max(vR.w,.001);
        vec3 r=vec3(0.); if(uHas>.5){ float b=.002+.0035*sc, tw=0.; for(int i=0;i<16;i++){ float f=float(i)+.5, a=f*2.399, q=sqrt(f/16.); vec2 o2=vec2(cos(a),sin(a)*3.2)*b*q*2.4; r+=min(texture2D(uR,p+o2).rgb,vec3(4.)); } r/=16.; r=mix(r,r*(uCol*.9+uCol2*.5+.25),.45); }
        c+=r*fr*(.62+.38*sc);
        vec2 g=abs(fract(vW.xz/2.3)-.5); float gl=smoothstep(.492,.5,max(g.x,g.y)); c+=mix(uCol,uCol2,.5+.5*sin(vW.z*.35+uT))*gl*.32*(.4+uBeat)*uDim;
        float s1=exp(-dot(vW.xz-vec2(sin(uT*.21)*.5,-10.),vW.xz-vec2(0.,-10.))*.11); c+=mix(uKey,uCol,.35)*s1*.3*uDim*(.85+.15*sc); c+=mix(uCol,uCol2,.5+.5*sin(uT*.6))*.03*uDim*(.6+.4*uBeat); }
      else { float k=smoothstep(0.,1.6,vW.y); c+=mix(uCol2,uCol,k)*.05*uDim*(.5+.5*k); }
      gl_FragColor=vec4(c,1.); }`;
  const fmat=mat(FVS,FFS,uRe), solid=(g,x,y,z)=>{ const m=new T.Mesh(keep(g),fmat); m.position.set(x,y,z); sc.add(m); return m; };
  solid(new T.BoxGeometry(36,1.6,13),0,.8,-38.6); solid(new T.BoxGeometry(4.6,1.6,22.4),0,.8,-21.2); solid(new T.CylinderGeometry(4.6,4.6,1.62,72),0,.805,-10);
  strip(36,.09,.09,0,1.56,-32.06,2.4); [-1,1].forEach(s=>strip(.09,.09,17.6,s*2.32,1.56,-23.3,2.4));
  { const t=new T.Mesh(keep(new T.TorusGeometry(4.62,.05,8,120)),strip(.01,.01,.01,0,-9,0,2.4).material); t.rotation.x=Math.PI/2; t.position.set(0,1.58,-10); t.layers.enable(1); sc.add(t); }
  { const g=new T.Mesh(keep(new T.PlaneGeometry(260,260)),dark); g.rotation.x=-Math.PI/2; sc.add(g); }
  /* ---------- 桁架 ---------- */
  { const P=[], bar=(a,b,r)=>P.push([a,b,r]), truss=(z,y,w)=>{ const n=Math.round(w/1.5); [[0,0],[0,.9],[.9,0],[.9,.9]].forEach(([dy,dz])=>bar(V3(-w/2,y+dy,z+dz),V3(w/2,y+dy,z+dz),.055)); for(let i=0;i<n;i++){ const x0=-w/2+i*w/n, x1=x0+w/n, f=i%2; bar(V3(x0,y+(f?.9:0),z+.9),V3(x1,y+(f?0:.9),z+.9),.03); bar(V3(x0,y,z+(f?.9:0)),V3(x1,y,z+(f?0:.9)),.03); } };
    if(!stage){ truss(-34,27.6,40); truss(-25,29.4,44); truss(-14,31.4,48); [-19.6,19.6].forEach(x=>{ for(let y=0;y<27;y+=1.5){ bar(V3(x,y,-34),V3(x,y+1.5,-34),.06); bar(V3(x+.9,y,-34),V3(x+.9,y+1.5,-34),.06); bar(V3(x,y,-34),V3(x+.9,y+1.5,-34),.03); } }); } else { truss(26,20,52); truss(12,22,46); }
    const g=keep(new T.CylinderGeometry(1,1,1,5,1)), m=new T.InstancedMesh(g,mat(`varying float vK; varying vec3 vN2; void main(){ vec4 w=instanceMatrix*vec4(position,1.); vN2=normalize(mat3(instanceMatrix)*normal); vK=w.y; gl_Position=projectionMatrix*viewMatrix*w; }`,`uniform vec3 uCol,uCol2; uniform float uDim; varying vec3 vN2; varying float vK; void main(){ gl_FragColor=vec4(vec3(.012)+uCol*(.05+.11*max(0.,-vN2.y))*uDim+uCol2*.05*max(0.,vN2.z)*uDim,1.); }`),P.length), M=new T.Matrix4(), qn=new T.Quaternion();
    P.forEach(([a,b,r],i)=>{ const d=b.clone().sub(a), l=d.length(); qn.setFromUnitVectors(V3(0,1,0),d.clone().normalize()); M.compose(a.clone().add(b).multiplyScalar(.5),qn,V3(r,l,r)); m.setMatrixAt(i,M); }); m.frustumCulled=false; sc.add(m); }

  /* ---------- 電腦燈：每盞自己掃，光束有霧、有遠近 ---------- */
  const inst=(g,at,n)=>{ const b=new T.InstancedBufferGeometry(); b.index=g.index; for(const k in g.attributes) b.setAttribute(k,g.attributes[k]); for(const k in at) b.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(at[k][1]),at[k][0])); b.instanceCount=n; return keep(b); };
  const AIM=`uniform float uT,uCho; attribute vec4 aP; attribute vec4 aA; vec3 aim(){ float s=aA.w, sp=mix(.32,1.05,uCho), a=aA.x+sin(uT*sp+aA.z)*aA.y, b=aP.w+sin(uT*sp*.77+aA.z*1.7)*.16; vec3 d=vec3(sin(a)*sin(b),-cos(b),cos(a)*sin(b)*s); return normalize(d); }`;
  { const n=S.beam, aP=[], aA=[], aC=[]; for(let i=0;i<n;i++){ const u=(i+.5)/n*2-1, k=i%3;
      if(stage){ aP.push(u*24,k===0?20:22,k===0?26:12,.85+R()*.25); aA.push(u*-.9,.35,i*1.1,-1); }
      else if(k<2){ aP.push(u*(18+k*3),k?29.2:27.4,k?-24.5:-33.5,.5+(1-Math.abs(u))*.62+R()*.1); aA.push(u*(Math.abs(u)<.4?.5:-.35),.38,i*.9+(u<0?0:1.4),1); }
      else { aP.push((u<0?-1:1)*(9.6+Math.abs(u)*9),1.9,-34,2.5+R()*.14); aA.push(u*1.25+(u<0?-.35:.35),.3,i*.8,1); }
      aC.push(i%2,k===2?.62:1); }
    const g=new T.CylinderGeometry(.5,.5,1,S===Q[1]?14:26,1,true); g.translate(0,-.5,0);
    const bm=new T.Mesh(inst(g,{aP:[4,aP],aA:[4,aA],aC:[2,aC]},n),mat(`${AIM} attribute vec2 aC; varying float vL; varying vec3 vN2,vW; varying vec2 vC; void main(){ vec3 d=aim(), x=normalize(cross(d,vec3(.01,.02,1.))), z=cross(x,d); float l=-position.y, r=mix(.13,2.15,l); vec3 n=normalize(x*position.x+z*position.z); vec3 w=aP.xyz+d*l*42.+n*r; vL=l; vN2=n; vW=w; vC=aC; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      `${NOISE} uniform vec3 uCol,uCol2; uniform float uT,uDim,uBeat,uCho,uWhite,uBm; varying float vL; varying vec3 vN2,vW; varying vec2 vC; void main(){ vec3 v=normalize(cameraPosition-vW); float e=pow(clamp(abs(dot(normalize(vN2),v)),0.,1.),2.6), f=pow(clamp(1.-vL,0.,1.),1.7)*.9+.1*(1.-vL); float hz=.45+.9*fbm(vW.xy*.16+vec2(uT*.12,uT*.05)+vW.z*.07); vec3 c=mix(uCol,uCol2,vC.x); c=mix(c,vec3(1.),.22+.5*exp(-vL*16.)); if(uWhite>.5) c=vec3(1.,.96,.9); gl_FragColor=vec4(c*e*f*hz*vC.y*uBm*uDim*(.26+.14*uBeat+.2*uCho),1.); }`,null,Object.assign({side:T.DoubleSide},ADD))); bm.frustumCulled=false; bm.layers.enable(1); sc.add(bm);
    /* 燈頭：很亮的一點，加一圈柔光 */
    const g2=new T.PlaneGeometry(1,1), hd=new T.Mesh(inst(g2,{aP:[4,aP],aA:[4,aA],aC:[2,aC]},n),mat(`${AIM} attribute vec2 aC; varying vec2 vU,vC; varying float vF; void main(){ vU=uv*2.-1.; vC=aC; vec3 d=aim(); vec4 mv=viewMatrix*vec4(aP.xyz,1.); vF=pow(max(0.,dot(d,normalize(cameraPosition-aP.xyz))),6.); mv.xy+=position.xy*(2.4+5.*vF); gl_Position=projectionMatrix*mv; }`,`uniform vec3 uCol,uCol2; uniform float uDim,uBeat; varying vec2 vU,vC; varying float vF; void main(){ float d=length(vU); if(d>1.) discard; vec3 c=mix(uCol,uCol2,vC.x); float g=pow(1.-d,3.)*(.35+1.6*vF), k=smoothstep(.13,.05,d)*(5.+14.*vF), s=pow(max(0.,1.-abs(vU.y)*26.),2.)*pow(1.-abs(vU.x),3.)*vF*1.6; gl_FragColor=vec4((c*(g+s)+mix(c,vec3(1.),.75)*k)*uDim*(.75+.35*uBeat)*vC.y,1.); }`,null,ADD)); hd.frustumCulled=false; hd.layers.enable(1); sc.add(hd); }
  /* ---------- 面光排燈（副歌會跟著拍子亮） ---------- */
  if(!stage){ const aP=[]; [-1,1].forEach(s=>{ for(let r=0;r<5;r++) for(let c=0;c<2;c++) aP.push(s*(10+c*.85),9+r*2.6,-43,r+c); }); for(let i=0;i<14;i++) aP.push(-14.3+i*2.2,2.15,-33.2,i);
    const m=new T.Mesh(inst(new T.PlaneGeometry(1,1),{aP:[4,aP]},aP.length/4),mat(`attribute vec4 aP; varying vec2 vU; varying float vI; void main(){ vU=uv*2.-1.; vI=aP.w; vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=position.xy*1.7; gl_Position=projectionMatrix*mv; }`,`uniform float uT,uBeat,uCho,uDim; uniform vec3 uCol; varying vec2 vU; varying float vI; void main(){ float d=length(vU); if(d>1.) discard; float on=(.16+uCho*(.35+1.5*uBeat))*(.6+.4*sin(vI*1.9+uT*3.)); gl_FragColor=vec4((vec3(1.,.72,.42)*smoothstep(.26,.18,d)*2.6+vec3(1.,.6,.35)*pow(1.-d,3.)*.35)*on*uDim,1.); }`,null,ADD)); m.frustumCulled=false; m.layers.enable(1); sc.add(m); }
  /* ---------- 雷射（副歌） ---------- */
  if(S.laser&&!stage){ const n=20, aP=[]; for(let i=0;i<n;i++) aP.push(i<n/2?-3:3,26.2,-43.5,(i%(n/2))/(n/2-1)); const g=new T.PlaneGeometry(1,1); g.translate(.5,0,0);
    const m=new T.Mesh(inst(g,{aP:[4,aP]},n),mat(`attribute vec4 aP; uniform float uT; varying vec2 vU; void main(){ vU=uv; float s=sign(aP.x), a=.08+aP.w*1.15+sin(uT*.9)*.18; vec3 d=normalize(vec3(s*sin(a),.2+.16*sin(uT*.7+aP.w*2.),cos(a))), p=aP.xyz+d*position.x*70.; vec3 sd=normalize(cross(d,cameraPosition-p)); p+=sd*position.y*.09; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,`uniform float uCho,uDim,uT; uniform vec3 uCol2; varying vec2 vU; void main(){ float e=1.-abs(vU.y*2.-1.); gl_FragColor=vec4(mix(uCol2,vec3(1.),.2)*e*(1.-vU.x)*1.1*uCho*uDim,1.); }`,null,Object.assign({side:T.DoubleSide},ADD))); m.frustumCulled=false; m.layers.enable(1); sc.add(m); }
  /* ---------- 霧 ---------- */
  if(S.haze){ const aP=[]; for(let i=0;i<16;i++) aP.push((R()-.5)*54,3+R()*15,stage?6+R()*40:-40+R()*34,18+R()*20); const m=new T.Mesh(inst(new T.PlaneGeometry(1,1),{aP:[4,aP]},16),mat(`attribute vec4 aP; varying vec2 vU; varying float vI; void main(){ vU=uv*2.-1.; vI=aP.x; vec4 mv=viewMatrix*vec4(aP.xyz,1.); mv.xy+=position.xy*aP.w; gl_Position=projectionMatrix*mv; }`,`${NOISE} uniform vec3 uCol,uCol2; uniform float uT,uDim,uBeat; varying vec2 vU; varying float vI; void main(){ float d=length(vU); if(d>1.) discard; float n=fbm(vU*2.2+vI+uT*.05); gl_FragColor=vec4(mix(uCol,uCol2,.5+.5*sin(vI))*pow(1.-d,1.6)*n*n*.075*uDim*(.8+.3*uBeat),1.); }`,null,ADD)); m.frustumCulled=false; sc.add(m); }

  /* ---------- 觀眾：背影剪影（不同髮型）＋舉起來的手＋手燈 ---------- */
  const CW=160, CHH=208, atlas=ctex(CW*6,CHH,(x)=>{ for(let k=0;k<6;k++){ x.save(); x.beginPath(); x.rect(k*CW,0,CW,CHH); x.clip(); x.translate(k*CW+80,4); const hair=()=>{ x.beginPath();
        if(k===0){ x.moveTo(-27,46); x.bezierCurveTo(-30,8,30,8,27,46); x.bezierCurveTo(31,80,36,104,33,128); x.quadraticCurveTo(16,137,0,133); x.quadraticCurveTo(-17,138,-34,127); x.bezierCurveTo(-37,100,-31,78,-27,46); }
        else if(k===1){ x.ellipse(0,52,25,30,0,0,7); x.moveTo(13,17); x.ellipse(3,15,12,11,.2,0,7); }
        else if(k===2){ x.moveTo(-28,50); x.bezierCurveTo(-31,8,31,8,28,50); x.bezierCurveTo(33,66,33,80,27,90); x.quadraticCurveTo(0,99,-27,90); x.bezierCurveTo(-34,78,-33,64,-28,50); }
        else if(k===3){ x.ellipse(0,52,25,30,0,0,7); x.moveTo(8,20); x.bezierCurveTo(40,6,52,48,36,104); x.bezierCurveTo(33,76,30,50,8,34); }
        else if(k===4){ x.moveTo(-25,52); x.bezierCurveTo(-30,12,28,8,26,50); x.bezierCurveTo(27,64,22,78,14,83); x.lineTo(-14,83); x.bezierCurveTo(-22,78,-26,66,-25,52); }
        else { x.ellipse(0,54,26,30,0,0,7); x.moveTo(-22,34); x.bezierCurveTo(-24,14,24,14,22,34); x.lineTo(33,40); x.quadraticCurveTo(30,46,20,43); x.lineTo(-22,43); } x.closePath(); };
      const body=()=>{ x.beginPath(); x.moveTo(-11,76); x.lineTo(-12,94); x.bezierCurveTo(-30,102,-56,103,-63,132); x.bezierCurveTo(-68,156,-70,180,-72,208); x.lineTo(72,208); x.bezierCurveTo(70,180,68,156,63,132); x.bezierCurveTo(56,103,30,102,12,94); x.lineTo(11,76); x.closePath(); };
      x.fillStyle="#000"; body(); x.fill(); hair(); x.fill(); x.globalCompositeOperation="source-atop"; const G=(y0,y1,a)=>{ const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(1,"rgba(255,255,255,0)"); return g; };
      for(const [lw,a] of [[22,.09],[13,.12],[6,.2],[2.4,.34]]){ x.lineWidth=lw; x.strokeStyle=G(4,78,a); hair(); x.stroke(); x.strokeStyle=G(92,140,a*.6); body(); x.stroke(); }
      x.strokeStyle="rgba(255,255,255,.028)"; x.lineWidth=1; for(let i=-24;i<25;i+=4){ x.beginPath(); x.moveTo(i*.5,14); x.quadraticCurveTo(i*1.2,50,i*1.2,k===0?126:84); x.stroke(); } x.restore(); } });
  atlas.generateMipmaps=true; atlas.minFilter=T.LinearMipmapLinearFilter;
  const PP=[], z0=stage?-3.6:-29.5, z1=stage?38:8.6; for(let z=z0;z<z1;z+=S.row) for(let x=-29;x<29;x+=S.col){ const X=x+(R()-.5)*.5, Z=z+(R()-.5)*.45; if(Math.abs(X)<3&&Z<-8) continue; if(Math.hypot(X,Z+10)<5.7) continue; PP.push([X,Z,R(),R(),R()]); }
  PP.sort((a,b)=>stage?b[1]-a[1]:a[1]-b[1]); const N=PP.length, face=stage?-1:1;
  const BOB=`float bob(float ph){ return abs(sin(uT*2.1+ph))*.05*(1.+uEn)+uBeat*.09*uEn*step(.35,fract(ph*7.)); }`;
  { const aP=[], aK=[]; PP.forEach(p=>{ aP.push(p[0],1.12+(p[2]-.5)*.26,p[1],p[3]*6.283); aK.push(Math.floor(p[4]*6),R()<.5?1:-1); });
    const m=new T.Mesh(inst(new T.PlaneGeometry(1.5,1.95),{aP:[4,aP],aK:[2,aK]},N),mat(`uniform float uT,uEn,uBeat; attribute vec4 aP; attribute vec2 aK; varying vec2 vU; varying float vD; ${BOB} void main(){ vU=vec2((aK.x+(aK.y>0.?uv.x:1.-uv.x))/6.,uv.y); vec3 p=vec3(position.x+sin(uT*1.4+aP.w)*.04*(uv.y),position.y+bob(aP.w),0.)+aP.xyz; vec4 mv=viewMatrix*vec4(p,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
      `uniform sampler2D uAt; uniform vec3 uCol,uCol2; uniform float uDim,uBeat,uSt; varying vec2 vU; varying float vD; void main(){ vec4 t=texture2D(uAt,vU); if(t.a<.42) discard; float r=t.r/max(t.a,.01); vec3 c=vec3(.0025,.002,.004)+mix(uCol,uCol2,.25)*r*(uSt>.5?.3:.62)*(.3+.7*uDim)*(.8+.3*uBeat); c+=uCol*.011*smoothstep(8.,45.,vD)*uDim; gl_FragColor=vec4(c,1.); }`,{uAt:{value:atlas},uSt:{value:stage?1:0}},{side:T.DoubleSide})); m.frustumCulled=false; sc.add(m); }
  /* 手＋手燈：以肩膀為軸一起擺，手燈頭是發光的球 */
  const stk=[]; PP.forEach(p=>{ if(R()<(stage?.86:.8)&&!( !stage&&p[1]>5.6)) stk.push(p); }); const NS=stk.length;
  { const aP=[], aK=[]; stk.forEach(p=>{ const s=R()<.72?1:-1; aP.push(p[0]+s*.4,1.36+(p[2]-.5)*.26,p[1]-.06*face,p[3]*6.283); aK.push(s,.82+R()*.42,R()<.36?1:0,0); });
    const SW=`uniform float uT0; attribute vec4 aP; attribute vec4 aK; ${BOB} float ang(){ return (sin(uT*mix(2.1,3.1,uEn)+aP.x*.16+aP.w*.35)*.24*(1.+uBoost*1.4)*(uMask>.5?.15:1.))+aK.x*.06; }`;
    const g=new T.PlaneGeometry(1,1); g.translate(0,.5,0);
    const arm=new T.Mesh(inst(g,{aP:[4,aP],aK:[4,aK]},NS),mat(`${LIT} ${SW} varying vec2 vU; varying vec3 vC; void main(){ vU=uv; float a=ang(), L=aK.y*.98; vec2 q=vec2(position.x*mix(.26,.17,uv.y),position.y*L); q=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a)); vec4 k=lit(aP.xyz,aP.w,aK.z,0.); vC=k.rgb*k.a; vec4 mv=viewMatrix*vec4(aP.xyz+vec3(q.x,q.y+bob(aP.w),0.),1.); gl_Position=projectionMatrix*mv; }`,
      `varying vec2 vU; varying vec3 vC; void main(){ float x=abs(vU.x*2.-1.), w=mix(.95,.72,vU.y)+.28*smoothstep(.76,.84,vU.y)*smoothstep(1.,.9,vU.y); if(x>w) discard; float rim=smoothstep(.45,1.,x/w); gl_FragColor=vec4(vec3(.003)+vC*(rim*.05*clamp(vU.y,0.,1.)+pow(clamp(vU.y,0.,1.),5.)*.34),1.); }`,null,{side:T.DoubleSide})); arm.frustumCulled=false; sc.add(arm);
    const HEAD=`float a=ang(), L=aK.y*.98; vec3 hp=aP.xyz+vec3(sin(a)*(L+uOff),cos(a)*(L+uOff)+bob(aP.w),0.);`;
    const g3=new T.PlaneGeometry(1,1), bat=new T.Mesh(inst(g3,{aP:[4,aP],aK:[4,aK]},NS),mat(`uniform float uOff; ${LIT} ${SW} varying vec2 vU; varying vec3 vC; void main(){ ${HEAD} vU=uv; vec4 k=lit(aP.xyz,aP.w,aK.z,0.); vC=k.rgb*k.a; vec2 q=vec2(position.x*.07,position.y*.42); q=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a)); gl_Position=projectionMatrix*viewMatrix*vec4(hp+vec3(q,.01),1.); }`,`varying vec2 vU; varying vec3 vC; void main(){ float x=vU.x*2.-1.; float s=.25+.75*sqrt(max(0.,1.-x*x)); gl_FragColor=vec4((vec3(.05)+vC*.35*pow(clamp(vU.y,0.,1.),1.5))*s,1.); }`,{uOff:{value:.16}},{side:T.DoubleSide})); bat.frustumCulled=false; sc.add(bat);
    aMask=new T.InstancedBufferAttribute(new Float32Array(NS),1); const og=inst(new T.PlaneGeometry(1,1),{aP:[4,aP],aK:[4,aK]},NS); og.setAttribute("aM",aMask); stk._p=aP; stk._k=aK;
    const orb=new T.Mesh(og,mat(`uniform float uOff; attribute float aM; ${LIT} ${SW} varying vec2 vU; varying vec4 vC; void main(){ ${HEAD} vU=(uv*2.-1.)*7.; vC=lit(aP.xyz,aP.w,aK.z,aM); vec4 mv=viewMatrix*vec4(hp,1.); mv.xy+=position.xy*.155*7.*2.*.5; mv.z+=.05; gl_Position=projectionMatrix*mv; }`,
      `varying vec2 vU; varying vec4 vC; void main(){ float d=length(vU); if(d>7.) discard; vec3 c=vec3(0.); if(d<1.){ float z=sqrt(1.-d*d); vec3 n=vec3(vU,z); float hl=pow(max(0.,dot(n,normalize(vec3(-.45,.6,.65)))),24.); c=mix(vC.rgb,vec3(1.),.28*z*z)*(1.1+1.1*z)*vC.a+hl*.5; c*=smoothstep(1.,.9,d); } c+=vC.rgb*vC.a*(exp(-d*1.1)*.5+.02*pow(max(0.,1.-d/7.),2.)); gl_FragColor=vec4(c,1.); }`,{uOff:{value:.43}},ADD)); orb.frustumCulled=false; sc.add(orb); }
  var aMask;
  /* ---------- 看台：幾千支手燈一層一層往上 ---------- */
  const tp=[], ta=[]; { const want=S.tier; let k=0; const all=[]; for(let r=0;r<38;r++){ const rad=(stage?45:47)+r*1.3, y=5+r*.92+(r>13?3.6:0)+(r>26?3.2:0); for(let a=0;a<360;a+=.55){ const th=a*Math.PI/180, x=Math.sin(th)*rad*1.03, z=-14+Math.cos(th)*rad; if(!stage&&(z>10||(z<-43&&Math.abs(x)<24))) continue; if(stage&&z<-6) continue; all.push([x+(R()-.5)*.5,y+(R()-.5)*.3,z]); } }
    const p=Math.min(1,want/all.length); all.forEach(v=>{ if(R()<p){ tp.push(v[0],v[1],v[2]); ta.push(R()*6.283,R()<.36?1:0); k++; } }); }
  const NT=tp.length/3, tG=keep(new T.BufferGeometry()), tM=new T.BufferAttribute(new Float32Array(NT),1); tG.setAttribute("position",new T.Float32BufferAttribute(tp,3)); tG.setAttribute("aA",new T.Float32BufferAttribute(ta,2)); tG.setAttribute("aM",tM);
  { const m=new T.Points(tG,mat(`attribute vec2 aA; attribute float aM; uniform float uPx; ${LIT} varying vec4 vC; void main(){ vec3 p=position; float s=sin(uT*2.2+aA.x*.4+p.x*.12); if(uMask<.5){ p.x+=s*.22*(1.+uBoost); p.y+=abs(s)*.1+uBeat*.12*uEn; } vC=lit(position,aA.x,aA.y,aM); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uPx*1.9/(-mv.z),3.,60.); }`,`varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4((mix(vC.rgb,vec3(1.),.3)*smoothstep(.3,.12,d)*1.7+vC.rgb*exp(-d*4.5)*.62)*vC.a,1.); }`,null,ADD)); m.frustumCulled=false; sc.add(m); }
  /* 看台結構：看得到一排一排的欄杆和走道燈 */
  { const g=new T.Group(); [[stage?44:46,4.4],[stage?63:65,20.6],[stage?80:82,34.6]].forEach(([r,y])=>{ const m=new T.Mesh(keep(new T.CylinderGeometry(r*1.02,r*1.02,1.1,120,1,true,stage?-Math.PI*.55:Math.PI*.18,stage?Math.PI*1.1:Math.PI*1.64)),mat(`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,`uniform vec3 uCol,uCol2; uniform float uT,uBeat,uDim; varying vec3 vP; void main(){ float a=atan(vP.x,vP.z), e=smoothstep(.42,.5,vP.y)+.0; gl_FragColor=vec4(vec3(.004)+mix(uCol,uCol2,.5+.5*sin(a*9.-uT*1.6))*(e*.5+.025)*uDim*(.5+.5*uBeat),1.); }`,null,{side:T.DoubleSide})); m.position.set(0,y,-14); g.add(m); }); sc.add(g); }

  /* ---------- 彩帶、火花 ---------- */
  const cf={uC0:{value:-99},uCN:{value:0}}, NC=q===1?260:720; { const aP=[], aA=[], c=[]; for(let i=0;i<NC;i++){ const s=i%2?1:-1; aP.push(s*(9+R()*9),2,-31+R()*4,R()*6.283); aA.push(-s*(1.5+R()*9)+(R()-.5)*8,15+R()*15,4+R()*26,.6+R()); c.push(Math.floor(R()*4)); }
    const m=new T.Mesh(inst(new T.PlaneGeometry(.26,.13),{aP:[4,aP],aA:[4,aA],aK:[1,c]},NC),mat(`uniform float uT,uC0; attribute vec4 aP,aA; attribute float aK; varying float vK,vS,vO; void main(){ float t=max(0.,uT-uC0), dr=(1.-exp(-t*1.25))/1.25; vec3 p=aP.xyz+aA.xyz*dr; p.y-=1.55*max(0.,t-.55)*aA.w*1.2; p.x+=sin(t*1.8+aP.w)*.7*min(1.,t); p.z+=cos(t*1.4+aP.w)*.6*min(1.,t); float a=t*4.5*aA.w+aP.w, b=t*3.1+aP.w*2.; vec3 q=position; q=vec3(q.x*cos(b)-q.y*sin(b),q.x*sin(b)+q.y*cos(b),0.); q=vec3(q.x,q.y*cos(a),q.y*sin(a)); vS=.35+.65*abs(cos(a)); vK=aK; vO=step(.02,t)*step(.05,p.y)*step(t,16.); gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.); }`,
      `uniform vec3 uCol,uCol2,uKey; varying float vK,vS,vO; void main(){ if(vO<.5) discard; vec3 c=vK<.5?vec3(1.):vK<1.5?uCol:vK<2.5?uCol2:vec3(1.,.72,.38); gl_FragColor=vec4(mix(c,vec3(1.),.15)*vS*.85,1.); }`,cf,{side:T.DoubleSide})); m.frustumCulled=false; if(stage) m.rotation.y=0; sc.add(m); }
  const sp={uS0:{value:-99},uSL:{value:0}}; { const n=q===1?380:1100, aP=[], aA=[]; const J=stage?[-6,-3.6,3.6,6]:[-15,-10.5,-6,6,10.5,15]; for(let i=0;i<n;i++){ aP.push(J[i%J.length],1.7,stage?-6.2:-32.4,R()); const a=R()*6.283, r=Math.sqrt(R())*1.5; aA.push(Math.cos(a)*r,10+R()*6,Math.sin(a)*r,.8+R()*.5); } const g=keep(new T.BufferGeometry()); g.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(n*3),3)); g.setAttribute("aP",new T.Float32BufferAttribute(aP,4)); g.setAttribute("aA",new T.Float32BufferAttribute(aA,4));
    const m=new T.Points(g,mat(`uniform float uT,uS0,uSL,uPx; attribute vec4 aP,aA; varying float vA; void main(){ float t0=uT-uS0, l=aA.w, t=mod(t0+aP.w*l,l), born=t0-t; vec3 p=aP.xyz+aA.xyz*t; p.y-=6.5*t*t; vA=(1.-t/l)*step(0.,born)*step(born,uSL); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=vA<=0.?0.:uPx*.55/(-mv.z)*(.5+vA); }`,`varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.||vA<=0.) discard; gl_FragColor=vec4(mix(vec3(1.,.5,.18),vec3(1.,.93,.78),vA)*pow(1.-d,2.)*vA*7.,1.); }`,sp,ADD)); m.frustumCulled=false; m.layers.enable(1); sc.add(m); }

  /* ---------- 應援跑道：從主舞台一路延伸到你面前，音符就是大家要喊的那句 ---------- */
  const DK={z0:-33,z1:6.2,w:4.6,y:2.05,hit:-1.6}, deck=new T.Group(); deck.visible=false; sc.add(deck); const dU={uA2:{value:0},uHit:{value:0}};
  const laneX=l=>l===3?0:(l-1)*DK.w/3, noteZ=dt=>DK.hit-dt*11.5;
  if(!stage){ const g=keep(new T.PlaneGeometry(DK.w,DK.z1-DK.z0)); g.rotateX(-Math.PI/2);
    const m=new T.Mesh(g,mat(`varying vec2 vU; varying float vZ; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vZ=w.z; gl_Position=projectionMatrix*viewMatrix*w; }`,`uniform vec3 uCol,uCol2; uniform float uA2,uBeat,uHit,uT; varying vec2 vU; varying float vZ; void main(){ float x=vU.x*3., w=fwidth(x)*1.1+.006, e=min(fract(x),1.-fract(x)); float ln=smoothstep(w*1.6,w*.4,e); float nr=smoothstep(-33.,2.,vZ); float ht=exp(-pow((vZ+1.6)*1.1,2.)); float bar=smoothstep(.06,.0,abs(vZ+1.6)-.02); vec3 g=mix(uCol2,uCol,vU.x); vec3 c=g*ln*(.4+.6*nr)*.9+g*ht*(.05+.35*uHit)+vec3(1.)*bar*(1.4+1.6*uHit)+g*.02*uBeat; float a=(.62+.2*nr)*smoothstep(-33.,-28.,vZ); gl_FragColor=vec4(c*uA2,a*uA2); }`,dU,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,extensions:{derivatives:true}})); m.material.depthTest=false; m.position.set(0,DK.y,(DK.z0+DK.z1)/2); m.renderOrder=20; deck.add(m); }
  const notes=new Map(), tCache=new Map();
  const words=(t)=>{ if(tCache.has(t)) return tCache.get(t); const c=document.createElement("canvas"); c.width=512; c.height=192; const x=c.getContext("2d"), F='"Pretendard","PingFang TC","Apple SD Gothic Neo","Noto Sans TC","Noto Sans KR",sans-serif'; let fs=104; x.font=`800 ${fs}px ${F}`; const w=x.measureText(t).width; if(w>470) fs=Math.max(44,fs*470/w); x.font=`800 ${fs}px ${F}`; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#fff"; x.fillText(t,256,102,500); const tt=new T.CanvasTexture(c); tt.anisotropy=8; tCache.set(t,tt); return tt; };
  const nG=keep(new T.PlaneGeometry(1,1)); nG.rotateX(-Math.PI/2);
  function noteMesh(n){ const wide=n.type==="s", w=(wide?DK.w:DK.w/3)*.93, d=wide?.5:1.55, len=n.d?n.d*11.5:0, g=new T.Group();
    const m=mat(`varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,`uniform sampler2D uW; uniform vec3 uC; uniform float uA2,uFl,uAs; varying vec2 vU; void main(){ vec2 p=(vU-.5)*vec2(uAs,1.); vec2 h=vec2(uAs,1.)*.5-.1; float d=length(max(abs(p)-h,0.))-.1; float w=fwidth(d); float a=smoothstep(w,-w,d); float ed=smoothstep(.09,.0,abs(d+.05)); float t=texture2D(uW,vU).a; vec3 c=uC*(.9+.5*vU.y)+vec3(1.)*ed*.45; c=mix(c,vec3(.02,.0,.05),t); c+=uFl*vec3(1.5); gl_FragColor=vec4(c*a*uA2,a*uA2); }`,Object.assign({uW:{value:wide?words("揮"):words(n.text)},uC:{value:(wide?lin(st.col2):n.lane===1?lin("#FFFFFF"):lin(n.lane?st.col:st.col2)).lerp(new T.Color(1,1,1),n.lane===1&&!wide?0:.2)},uFl:{value:0},uAs:{value:w/d}},{uA2:dU.uA2}),{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,extensions:{derivatives:true}}); m.depthTest=false; if(wide) m.uniforms.uW.value=blank0;
    const b=new T.Mesh(nG,m); b.scale.set(w,1,d); b.renderOrder=23; g.add(b);
    if(len){ const t=new T.Mesh(nG,mat(`varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,`uniform vec3 uC; uniform float uA2,uFl; varying vec2 vU; void main(){ float x=abs(vU.x*2.-1.), a=smoothstep(1.,.9,x)*(.3+.25*smoothstep(.8,.95,x)+uFl*.5); gl_FragColor=vec4(uC*a*uA2,a*.6*uA2); }`,{uC:m.uniforms.uC,uA2:dU.uA2,uFl:m.uniforms.uFl},{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})); t.material.depthTest=false; t.scale.set(w*.86,1,len); t.position.z=-len/2; t.renderOrder=22; g.add(t); }
    g.position.set(laneX(wide?3:n.lane),DK.y+.03,0); deck.add(g); return {g,m,n}; }
  const blank0=ctex(4,4,()=>{});

  /* ---------- 後製 ---------- */
  const quad=new T.Mesh(keep(new T.PlaneGeometry(2,2)),null), qs=new T.Scene(), qc=new T.OrthographicCamera(-1,1,1,-1,0,1); quad.frustumCulled=false; qs.add(quad);
  const QV=`varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`, qm=(fs,un,x)=>keep(new T.ShaderMaterial(Object.assign({vertexShader:QV,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false},x||{})));
  const dn=qm(`uniform sampler2D t; uniform vec2 p; uniform float f; varying vec2 vU; vec3 s(vec2 o){ vec3 c=min(texture2D(t,vU+o*p).rgb,vec3(24.)); if(f>.5){ float l=max(c.r,max(c.g,c.b)); c*=max(0.,l-.62)/max(l,.001); c/=1.+l*.12; } return c; } void main(){ vec3 c=s(vec2(0.))*.125+(s(vec2(-1.,1.))+s(vec2(1.,1.))+s(vec2(-1.,-1.))+s(vec2(1.,-1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625+(s(vec2(-2.,2.))+s(vec2(2.,2.))+s(vec2(-2.,-2.))+s(vec2(2.,-2.)))*.03125; gl_FragColor=vec4(c,1.); }`,{t:{value:null},p:{value:new T.Vector2()},f:{value:0}});
  const up=qm(`uniform sampler2D t; uniform vec2 p; uniform float k; varying vec2 vU; void main(){ vec3 c=texture2D(t,vU).rgb*4.; c+=(texture2D(t,vU+vec2(p.x,0.)).rgb+texture2D(t,vU-vec2(p.x,0.)).rgb+texture2D(t,vU+vec2(0.,p.y)).rgb+texture2D(t,vU-vec2(0.,p.y)).rgb)*2.; c+=texture2D(t,vU+p).rgb+texture2D(t,vU-p).rgb+texture2D(t,vU+vec2(p.x,-p.y)).rgb+texture2D(t,vU+vec2(-p.x,p.y)).rgb; gl_FragColor=vec4(c/16.*k,1.); }`,{t:{value:null},p:{value:new T.Vector2()},k:{value:1}},{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor});
  const fin=qm(`uniform sampler2D t,b; uniform float uT,k; uniform vec2 p; varying vec2 vU; vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vU-.5; float r=dot(d,d); vec3 c=vec3(texture2D(t,vU+d*r*.006).r,texture2D(t,vU).g,texture2D(t,vU-d*r*.006).b); c+=texture2D(b,vU).rgb*k; c*=1.-r*.62; c=aces(c*1.02); c=pow(c,vec3(1./2.2)); c+=(h(vU*p+fract(uT)*37.)-.5)*.018; gl_FragColor=vec4(c,1.); }`,{t:{value:null},b:{value:null},uT:U.uT,k:{value:.2},p:{value:new T.Vector2()}});
  let main=null, ch=[];
  function size(){ const w=host.clientWidth, h=host.clientHeight; if(!w||!h||(w===W&&h===H)) return; W=w; H=h; const pr=Math.min(S.dpr,window.devicePixelRatio||1); re.setPixelRatio(pr); re.setSize(w,h,false); cam.aspect=w/h; cam.fov=w<h?58:44; cam.updateProjectionMatrix(); const bw=Math.round(w*pr), bh=Math.round(h*pr); U.uPx.value=bh*.9;
    if(main) main.dispose(); ch.forEach(x=>x.dispose()); const opt={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true}; main=S.ms?new T.WebGLMultisampleRenderTarget(bw,bh,opt):new T.WebGLRenderTarget(bw,bh,opt); if(S.ms) main.samples=S.ms; ch=[]; let cw=bw, chh=bh; for(let i=0;i<S.bloom;i++){ cw=Math.max(2,cw>>1); chh=Math.max(2,chh>>1); ch.push(new T.WebGLRenderTarget(cw,chh,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false})); } fin.uniforms.p.value.set(bw,bh); maskKey=null; }
  const pass=(m,to)=>{ quad.material=m; re.setRenderTarget(to); re.render(qs,qc); };
  function post(){ const A=re.autoClear; let src=main; for(let i=0;i<ch.length;i++){ dn.uniforms.t.value=src.texture; dn.uniforms.p.value.set(1/src.width,1/src.height); dn.uniforms.f.value=i?0:1; pass(dn,ch[i]); src=ch[i]; } re.autoClear=false; for(let i=ch.length-1;i>0;i--){ up.uniforms.t.value=ch[i].texture; up.uniforms.p.value.set(1/ch[i].width,1/ch[i].height); up.uniforms.k.value=.92; pass(up,ch[i-1]); } re.autoClear=A; fin.uniforms.t.value=main.texture; fin.uniforms.b.value=ch[0].texture; pass(fin,null); }
  const rc=new T.PerspectiveCamera(), BI=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1), PY=1.6;
  rc.layers.set(1);
  function reflect(){ if(!rt) return; rc.fov=cam.fov; rc.aspect=cam.aspect; rc.near=.1; rc.far=200; rc.updateProjectionMatrix(); rc.position.set(cam.position.x,2*PY-cam.position.y,cam.position.z); const l=look.clone(); l.y=2*PY-l.y; rc.up.set(0,1,0); rc.lookAt(l); rc.updateMatrixWorld(); rc.matrixWorldInverse.copy(rc.matrixWorld).invert(); uRe.uRV.value.copy(BI).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse); re.setRenderTarget(rt); re.render(sc,rc); }

  /* ---------- 大螢幕的照片 ---------- */
  let shots=[], si=-1, sT=-99, busy=false; const loadT=u=>new Promise(r=>{ const i=new Image(); if(/^https?:/.test(u)&&u.indexOf(location.origin)!==0) i.crossOrigin="anonymous"; i.onload=()=>{ try{ const m=1280, k=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement("canvas"); c.width=Math.max(1,Math.round(i.naturalWidth*k)); c.height=Math.max(1,Math.round(i.naturalHeight*k)); c.getContext("2d").drawImage(i,0,0,c.width,c.height); const t=new T.CanvasTexture(c); t.minFilter=T.LinearFilter; t.generateMipmaps=false; r({t,a:c.width/c.height}); }catch(e){ r(null); } }; i.onerror=()=>r(null); i.src=u; });
  async function nextShot(){ if(busy||!shots.length) return; busy=true; const n=(si+1)%shots.length, s=shots[n], L0=shots, x=await loadT(s.u); busy=false; if(dead||shots!==L0) { if(x) x.t.dispose(); return; } si=n; if(!x){ shots=shots.filter(y=>y!==s); si=-1; return; } const old=L.uA.value; L.uA.value=L.uB.value; L.uAa.value=L.uBa.value; L.uFa.value.copy(L.uFb.value); L.uZa.value=L.uZb.value; L.uB.value=x.t; L.uBa.value=x.a; L.uFb.value.set(s.x==null?.5:s.x,s.y==null?.3:s.y); L.uZb.value=1; L.uMix.value=0; if(old!==blank&&old!==L.uA.value) old.dispose(); sT=time; }
  /* 大螢幕上的字：開場標題、應援詞、全場排字 */
  let txKey=null, txShow=0; function drawTx(){ const k=[st.text||st.phrase,st.title,st.sub].join("|"); if(k===txKey) return; txKey=k; const x=tc.getContext("2d"); x.clearRect(0,0,TXW,TXH); const big=st.text||st.phrase, F='"Pretendard","PingFang TC","Apple SD Gothic Neo","Noto Sans TC","Noto Sans KR",sans-serif'; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#fff"; const fit=(t,y,fs,max,wt)=>{ x.font=`${wt} ${fs}px ${F}`; const w=x.measureText(t).width; if(w>max){ fs*=max/w; x.font=`${wt} ${fs}px ${F}`; } x.fillText(t,TXW/2,y); return fs; };
    if(big){ x.shadowColor=st.col; x.shadowBlur=50; fit(big,TXH*.82,230,TXW*.9,800); x.shadowBlur=0; } else if(st.title){ const f=fit(st.title,TXH*.83,190,TXW*.88,800); if(st.sub) fit(st.sub,TXH*.83+f*.5+44,46,TXW*.8,500); } tx.needsUpdate=true; }
  /* 藝人視角：排字用觀眾席的手燈排出來 */
  let maskKey=null, dots=null; function mask(){ if(!stage) return; const k=(st.text||"")+"|"+W+"x"+H; if(k===maskKey) return; maskKey=k; U.uMask.value=st.text?1:0; if(dots){ sc.remove(dots); dots.geometry.dispose(); dots=null; } if(!st.text) return;
    const TM=(MW,MH)=>{ const c=document.createElement("canvas"); c.width=MW; c.height=MH; const x=c.getContext("2d"), F='"PingFang TC","Noto Sans TC",sans-serif'; let fs=MH*.86; x.font=`900 ${fs}px ${F}`; const w=x.measureText(st.text).width; if(w>MW*.94) fs*=MW*.94/w; x.font=`900 ${fs}px ${F}`; x.fillStyle="#fff"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(st.text,MW/2,MH*.53); return x.getImageData(0,0,MW,MH).data; };
    const x0=-.92,x1=.92,y1=.56,y0=-.12, bw=(x1-x0)*W/2, bh=(y1-y0)*H/2, s2=Math.max(3.2,bw/104), CW2=Math.round(bw/s2), CH2=Math.round(bh/s2), m=TM(CW2,CH2), v=V3(0,0,0), hit=(x,y)=>{ const mx=Math.floor((x-x0)/(x1-x0)*CW2), my=Math.floor((y1-y)/(y1-y0)*CH2); return mx>=0&&mx<CW2&&my>=0&&my<CH2&&m[(my*CW2+mx)*4+3]>110?1:0; };
    for(let i=0;i<NT;i++){ v.set(tp[i*3],tp[i*3+1],tp[i*3+2]).project(cam); tM.array[i]=hit(v.x,v.y); } tM.needsUpdate=true; for(let i=0;i<NS;i++){ v.set(stk._p[i*4],stk._p[i*4+1]+1.2,stk._p[i*4+2]).project(cam); aMask.array[i]=hit(v.x,v.y); } aMask.needsUpdate=true;
    const dp=[]; for(let yy=0;yy<CH2;yy++) for(let xx=0;xx<CW2;xx++) if(m[(yy*CW2+xx)*4+3]>110) dp.push(x0+(xx+.5)/CW2*(x1-x0)+(R()-.5)*.3/CW2,y1-(yy+.5)/CH2*(y1-y0),0); const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(dp,3)); dots=new T.Points(g,mat(`uniform float uSz,uT; varying float vA; void main(){ vA=.85+.15*sin(uT*4.+position.x*40.+position.y*31.); gl_Position=vec4(position.xy,0.,1.); gl_PointSize=uSz; }`,`uniform vec3 uCol; varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; gl_FragColor=vec4((mix(uCol,vec3(1.),.8)*smoothstep(.6,.2,d)*1.5+uCol*exp(-d*3.)*.5)*vA,1.); }`,{uSz:{value:s2*1.15*Math.min(S.dpr,window.devicePixelRatio||1)}},Object.assign({},ADD,{depthTest:false}))); dots.frustumCulled=false; sc.add(dots); }

  /* ---------- 每一格 ---------- */
  const pos=V3(...VIEW[st.view][0]), look=V3(...VIEW[st.view][1]), tP=V3(0,0,0), tL=V3(0,0,0), cc=new T.Color(); let time=0, last=0, slow=0, fr=0, dkA=0, cho=0, rip=0; const t0=performance.now();
  function step(now){ const dt=Math.min(.1,(now-last)/1000||.016); last=now; time=(now-t0)/1000; if(o.tick) o.tick(api,time,dt); size(); if(!W) return;
    const k=1-Math.exp(-dt*3), k2=1-Math.exp(-dt*6);
    U.uT.value=time; U.uFx.value={breath:0,flash:1,wave:2,rainbow:3}[st.fx]||0; U.uDim.value+=(st.dim-U.uDim.value)*k; U.uWhite.value=st.white?1:0; U.uEn.value+=(st.en-U.uEn.value)*k; U.uBeat.value=st.beat; st.boost*=Math.exp(-dt*2); U.uBoost.value=st.boost; U.uCol.value.lerp(cc.set(st.col).convertSRGBToLinear(),k); U.uCol2.value.lerp(cc.set(st.col2).convertSRGBToLinear(),k); cho+=((st.chorus?1:0)-cho)*k; U.uCho.value=cho; U.uBm.value+=((st.view==='close'?.35:1)-U.uBm.value)*k;
    U.uRip.value.forEach(r=>{ if(r.y>0){ r.x+=dt*46; r.y=Math.max(0,r.y-dt*.62); } });
    const vw=VIEW[stage?"stage":st.view]||VIEW.seat, sw=stage?.5:1; tP.set(vw[0][0]+Math.sin(time*.17)*.35*sw,vw[0][1]+Math.sin(time*.23)*.12*sw+st.beat*.02,vw[0][2]); tL.set(vw[1][0]+Math.sin(time*.13)*.5*sw,vw[1][1],vw[1][2]); const kc=1-Math.exp(-dt*(o.snap?99:1.5)); pos.lerp(tP,kc); look.lerp(tL,kc); cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    if(!stage){ if(shots.length&&(time-sT>(st.hold||9)||si<0)) nextShot(); L.uMix.value=ease((time-sT)/1.4); L.uZb.value=1+Math.min(.14,(time-sT)*.011); L.uZa.value+=dt*.011; L.uLed.value+=((st.led*(.35+.65*U.uDim.value))-L.uLed.value)*k2; if(st.phrase&&time-st.phT>1.5) st.phrase=""; const want=st.text||st.phrase||st.title?1:0; if(want) drawTx(); L.uTa.value+=(want-L.uTa.value)*(want?1-Math.exp(-dt*14):k2); } else mask();
    dkA+=((st.view==="cheer"?1:0)-dkA)*k2; dU.uA2.value=dkA; dU.uHit.value*=Math.exp(-dt*7); deck.visible=dkA>.02;
    if(deck.visible&&st.song){ const t=st.song.t, vis=new Set(); (st.song.notes||[]).forEach(n=>{ const a=n.t-t; if(a>2.95||a<-(n.d||0)-.5) return; vis.add(n); let m=notes.get(n); if(!m){ m=noteMesh(n); notes.set(n,m); } const held=n.r&&n.d&&a<0&&a>-n.d; m.g.position.z=held?noteZ(0):noteZ(a); if(held&&m.g.children[1]){ const l=(n.d+a)*11.5; m.g.children[1].scale.z=Math.max(.01,l); m.g.children[1].position.z=-l/2; } const fl=n.r?Math.max(0,1-(performance.now()-n.rt)/260):0; m.m.uniforms.uFl.value=held?.08:fl; m.g.visible=!(n.r&&!held&&fl<=0); if(!n.r&&a<-.2) m.g.visible=a>-.42; }); notes.forEach((m,n)=>{ if(!vis.has(n)){ deck.remove(m.g); m.g.children.forEach(c=>{ c.material.dispose(); const i=D.indexOf(c.material); if(i>=0) D.splice(i,1); }); notes.delete(n); } }); }
    reflect(); re.setRenderTarget(main); re.render(sc,cam); post();
    /* 跟不上就自己降一級（只降不升，記在這支手機） */
    if(!o.q&&time>4){ fr++; if(dt>.041) slow++; if(fr>=90){ if(slow>55&&q>1){ api.level(q-1); } fr=0; slow=0; } } }
  function loop(now){ if(dead) return; if(!cv.isConnected){ api.destroy(); return; } raf=requestAnimationFrame(loop); if(document.hidden) return; step(now); }
  const api={cv,st,get q(){ return q; },
    shots(a){ const L1=a.map(x=>typeof x==="string"?{u:x}:x).filter(x=>x&&x.u), key=JSON.stringify(L1); if(key===api._sk) return; api._sk=key; shots=L1; si=-1; sT=-99; },
    say(t){ st.phrase=t; st.phT=time; }, hit(n){ n.rt=performance.now(); dU.uHit.value=1; st.boost=Math.min(1.4,st.boost+.25); }, ripple(s){ const r=U.uRip.value[rip++%3]; r.x=0; r.y=cl(s,.15,1.4); }, confetti(){ cf.uC0.value=time; }, sparks(s){ sp.uS0.value=time; sp.uSL.value=s||2.4; },
    level(n){ try{ localStorage.setItem("hc_stq",n); }catch(e){} if(api.onlevel) setTimeout(()=>api.onlevel(n),0); }, frame(ms){ step(ms||performance.now()); },
    project(z,x){ const v=V3(x||0,DK.y,z==null?DK.hit:z).project(cam); return {x:(v.x*.5+.5)*W,y:(.5-v.y*.5)*H}; },
    destroy(){ if(dead) return; dead=true; cancelAnimationFrame(raf); try{ D.forEach(x=>x.dispose&&x.dispose()); tCache.forEach(t=>t.dispose()); if(main) main.dispose(); ch.forEach(x=>x.dispose()); [L.uA.value,L.uB.value].forEach(t=>t&&t.dispose&&t.dispose()); re.dispose(); if(re.forceContextLoss) re.forceContextLoss(); }catch(e){} cv.remove(); } };
  size(); if(!o.manual) raf=requestAnimationFrame(loop);
  return api;
}
window.STG={mount};
})();
