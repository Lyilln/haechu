/* HAECHU｜3D、外掛工具、應援餐車、應援棒 3D */
/* =========================================================
   3D（three.js，要用的時候才載入）
   ・應援餐車：高級亮面（車漆、香檳金、鍍鉻），粉絲裝飾＋自己買或分攤，送到前保密，藝人出道／回歸開箱
   ・演唱會應援棒：重做成高級款（珍珠白握把、香檳金環、玻璃燈頭、裡面發光）
   ========================================================= */
let _threeP=null;
/* 12/14 叉叉被 3D 畫面蓋住時：點在叉叉的位置就當作按叉叉，不要拿出／套上卡套 */
const onX=e=>{ const x=document.querySelector(".ph-view .ph-x"); if(!x) return false; const r=x.getBoundingClientRect(), p=10; if(e.clientX>=r.left-p&&e.clientX<=r.right+p&&e.clientY>=r.top-p&&e.clientY<=r.bottom+p){ if(!e.target.closest(".ph-x")){ e.preventDefault(); e.stopPropagation(); x.click(); } return true; } return false; };
function loadThree(){ try{ MSO.load(); }catch(e){} if(window.THREE) return Promise.resolve(window.THREE); if(_threeP) return _threeP;
  const add=(src,next)=>{ const s=document.createElement("script"); s.src=src; s.async=true; s.onload=()=>window.THREE?res(window.THREE):rej(new Error("three")); s.onerror=()=>{ s.remove(); if(next) add(next); else { _threeP=null; rej(new Error("three")); } }; document.head.appendChild(s); };
  let res,rej; _threeP=new Promise((a,b)=>{ res=a; rej=b; }); add("vendor/three-r128.min.js","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js");
  return _threeP; }

/* ---------- 共用：攝影棚燈光、材質、小工具 ---------- */
const X3={
  C:h=>new THREE.Color(h).convertSRGBToLinear(),
  /* 攝影棚環境：暗灰的房間＋幾片很亮的柔光箱，亮面材質才會有漂亮的反光 */
  env(R){ const s=new THREE.Scene(), room=new THREE.Mesh(new THREE.BoxGeometry(12,12,12),new THREE.MeshBasicMaterial({color:new THREE.Color(.16,.15,.17),side:THREE.BackSide})); s.add(room);
    [[0,5.9,0,7,.1,4,5.5],[5.9,1.6,1,.1,3,7,3.2],[-5.9,1.2,-1,.1,2.4,6,2.2],[0,1.4,5.9,5,2.6,.1,2.6],[1,-1,-5.9,6,1.2,.1,1.2]].forEach(([x,y,z,w,h,d,i])=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i*.97,i*.94)})); m.position.set(x,y,z); s.add(m); });
    const pm=new THREE.PMREMGenerator(R), t=pm.fromScene(s,.035).texture; pm.dispose(); return t; },
  /* 圓角方塊 */
  rbox(w,h,d,r,seg=6){ r=Math.min(r,w/2-.001,h/2-.001,d/2-.001); const iw=w-2*r, ih=h-2*r, cr=Math.min(r*.6,iw/2,ih/2), s=new THREE.Shape(), x=-iw/2, y=-ih/2;
    s.moveTo(x+cr,y); s.lineTo(x+iw-cr,y); s.quadraticCurveTo(x+iw,y,x+iw,y+cr); s.lineTo(x+iw,y+ih-cr); s.quadraticCurveTo(x+iw,y+ih,x+iw-cr,y+ih); s.lineTo(x+cr,y+ih); s.quadraticCurveTo(x,y+ih,x,y+ih-cr); s.lineTo(x,y+cr); s.quadraticCurveTo(x,y,x+cr,y);
    const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:seg,curveSegments:10}); g.center(); g.computeVertexNormals(); return g; },
  ctex(w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); draw(x,w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; },
  rr(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); },
  glowTex(){ if(X3._g) return X3._g; const N=128, D=new Uint8Array(N*N*4); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const r=Math.min(1,Math.hypot(x+.5-N/2,y+.5-N/2)/(N/2)), i=(y*N+x)*4; D[i]=D[i+1]=D[i+2]=255; D[i+3]=Math.round(255*(r<.3?1-r/.3*.5:.5*(1-(r-.3)/.7))); } const q=new THREE.DataTexture(D,N,N,THREE.RGBAFormat); q.magFilter=q.minFilter=THREE.LinearFilter; q.needsUpdate=true; return X3._g=q; },   /* 1/2 用算的：iPhone 讀畫布會摻紅紅綠綠的雜點 */
  /* 材質：車漆（亮面＋透明漆）、香檳金、鍍鉻、玻璃、珍珠、布料 */
  paint:(hex,o={})=>new THREE.MeshPhysicalMaterial({color:X3.C(hex),metalness:o.metal??.15,roughness:o.rough??.32,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1}),
  gold:(hex="#D8B98A",rough=.22)=>new THREE.MeshStandardMaterial({color:X3.C(hex),metalness:1,roughness:rough,envMapIntensity:1.15}),
  chrome:()=>new THREE.MeshStandardMaterial({color:X3.C("#E9ECF1"),metalness:1,roughness:.08,envMapIntensity:1.3}),
  glass:(hex="#1E2230",op=.82)=>new THREE.MeshPhysicalMaterial({color:X3.C(hex),metalness:0,roughness:.02,clearcoat:1,clearcoatRoughness:0,transparent:true,opacity:op,envMapIntensity:1.4}),
  matte:(hex,rough=.75)=>new THREE.MeshStandardMaterial({color:X3.C(hex),metalness:0,roughness:rough,envMapIntensity:.6}),
  emit:(hex,k=1.4)=>new THREE.MeshStandardMaterial({color:X3.C(hex),emissive:X3.C(hex),emissiveIntensity:k,roughness:.35}),
  renderer(alpha=true){ const R=new THREE.WebGLRenderer({antialias:true,alpha}); R.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); R.outputEncoding=THREE.sRGBEncoding;
    R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1.05; R.physicallyCorrectLights=false; return R; }
};
const SERIF='"Playfair Display","Noto Serif TC","Songti TC",serif', SANS='"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';

/* =========================================================
   小卡／專輯 真 3D（three.js ＋ webgl-noise）
   ・小卡、明信片、拍立得…：照公分比例做成有厚度的亮面卡，正面背面都是真的，手指往哪拖就往哪轉
   ・珠光卡：用 webgl-noise 的 simplex noise 做雷射光澤，轉的角度不同顏色就流過去，還有細碎閃粉
   ・專輯：照長寬高做成立體盒，有封面、封底、書背、外面一層收縮膜；點一下撕膜、封面翻開、裡面發光
   ・three.js 還沒載好、或手機不支援 WebGL：照原本的 CSS 立體，不會壞
   ========================================================= */

/* =========================================================
   外掛工具（都放在 vendor/，要用的時候才載入，不拖慢 App 打開）
   ・mediabunny：影片在手機上先壓小再傳、抓封面更準、從影片取出聲音
   ・Konva：簽售簽名板（筆跡平滑、可以復原、貼紙可以拖拉縮放旋轉）
   ・planck.js：拆專輯、抽卡噴出來的彩紙有真的物理（會飄、會翻、會落地疊起來）
   ・meshoptimizer：設計圖做出來的應援棒 3D 模型太密時減面，手機轉起來比較順
   載不到或手機不支援：全部照原本的做法，不會壞
   ========================================================= */
const VND={ p:{}, mod(path){ return VND.p[path]||(VND.p[path]=import(new URL(path,location.href).href).catch(e=>{ delete VND.p[path]; throw e; })); },
  script(src,glob){ return VND.p[src]||(VND.p[src]=new Promise((res,rej)=>{ if(window[glob]) return res(window[glob]); const s=document.createElement("script"); s.src=src; s.async=true; s.onload=()=>window[glob]?res(window[glob]):rej(new Error(glob)); s.onerror=()=>{ delete VND.p[src]; s.remove(); rej(new Error(glob)); }; document.head.appendChild(s); })); } };

/* ---------- mediabunny：影片 ---------- */
const MB={
  lib:()=>VND.mod("vendor/mediabunny/src/index.js"),
  ok:()=>typeof VideoEncoder!=="undefined"&&typeof VideoDecoder!=="undefined",
  /* 壓小：最長邊 maxSide、H.264＋AAC 的 MP4；壓完沒有比較小就用原檔 */
  async shrink(file,{maxSide=1280,bitrate,onProgress}={}){ if(!file||!MB.ok()) return null;
    try{ const M=await MB.lib(), input=new M.Input({source:new M.BlobSource(file),formats:M.ALL_FORMATS}), vt=await input.getPrimaryVideoTrack(); if(!vt) return null;
      const w=await vt.getDisplayWidth(), h=await vt.getDisplayHeight(), big=Math.max(w,h), k=big>maxSide?maxSide/big:1, ev=n=>Math.max(2,Math.round(n/2)*2);
      const output=new M.Output({format:new M.Mp4OutputFormat({fastStart:"in-memory"}),target:new M.BufferTarget()});
      const conv=await M.Conversion.init({input,output,showWarnings:false,video:{width:ev(w*k),height:ev(h*k),fit:"contain",codec:"avc",bitrate:bitrate||M.QUALITY_MEDIUM,forceTranscode:true},audio:{codec:"aac",bitrate:128e3}});
      if(!conv.isValid) return null; if(onProgress) conv.onProgress=p=>onProgress(p);
      await conv.execute(); const buf=output.target.buffer; if(!buf) return null; const out=new File([buf],(file.name||"video").replace(/\.[^.]+$/,"")+".mp4",{type:"video/mp4"});
      return out.size<file.size?out:null; }catch(e){ console.warn("MB.shrink",e); return null; } },
  /* 封面：用解碼器直接拿那一格（iPhone 用 <video> 常常拿不到畫面） */
  async thumb(file,maxSide=720){ if(!file||!MB.ok()) return null;
    try{ const M=await MB.lib(), input=new M.Input({source:new M.BlobSource(file),formats:M.ALL_FORMATS}), vt=await input.getPrimaryVideoTrack(); if(!vt||!(await vt.canDecode())) return null;
      const w=await vt.getDisplayWidth(), h=await vt.getDisplayHeight(), dur=await input.computeDuration(), k=Math.min(1,maxSide/Math.max(w,h));
      const sink=new M.CanvasSink(vt,{width:Math.round(w*k),height:Math.round(h*k),fit:"contain"}), at=await sink.getCanvas(Math.min(1,(dur||1)/3)); if(!at) return null;
      const cv=at.canvas, blob=cv.convertToBlob?await cv.convertToBlob({type:"image/jpeg",quality:.8}):await new Promise(r=>cv.toBlob(r,"image/jpeg",.8));
      return blob?{blob,w,h,dur}:null; }catch(e){ console.warn("MB.thumb",e); return null; } },
  /* 從影片取出聲音（AAC 的 M4A，小很多）：iPhone 的 .MOV 讀不出聲音時用 */
  async audio(file){ if(!file) return null;
    try{ const M=await MB.lib(), mk=async au=>{ const input=new M.Input({source:new M.BlobSource(file),formats:M.ALL_FORMATS}); if(!await input.getPrimaryAudioTrack()) return null;
        const output=new M.Output({format:new M.Mp4OutputFormat({fastStart:"in-memory"}),target:new M.BufferTarget()}), conv=await M.Conversion.init({input,output,showWarnings:false,video:{discard:true},audio:au}); return conv.isValid?{input,output,conv}:null; };
      /* 影片裡的聲音本來就是 AAC（iPhone 都是）：直接搬出來不重新壓；不是的話才轉成 AAC */
      const x=await mk({})||(typeof AudioEncoder!=="undefined"?await mk({codec:"aac",bitrate:128e3}):null); if(!x) return null; const {input,output,conv}=x;
      await conv.execute(); const buf=output.target.buffer; if(!buf) return null; return {blob:new Blob([buf],{type:"audio/mp4"}),dur:await input.computeDuration()}; }catch(e){ console.warn("MB.audio",e); return null; } },
  /* 上傳前的小視窗：顯示壓縮進度 */
  async prep(f,{maxSide=1280,limitMB=40}={}){ if(!f||!MB.ok()) return f;
    const need=f.size>8*1024*1024; if(!need) return f;
    tieModal("影片處理中…",`正在手機上把影片壓小，傳得比較快、大家也比較好播。<br><b id="mbPct">0%</b>`,`<span class="up-spin"></span>`);
    const out=await MB.shrink(f,{maxSide,onProgress:p=>{ const e=document.getElementById("mbPct"); if(e) e.textContent=Math.round(p*100)+"%"; }});
    if(layer.querySelector("#mbPct")) layer.innerHTML="";
    return out||f; },
};

/* ---------- Konva：簽名板 ---------- */
const KP={
  lib:()=>VND.mod("vendor/konva/index.js").then(m=>m.default||m.Konva),
  STK:["💜","✨","🌸","⭐","🎀","♥"],
  async mount(box,cv){ let Konva; try{ Konva=await KP.lib(); }catch(e){ return null; } if(!box||!box.isConnected) return null;
    const S=Math.round(box.clientWidth)||300, k=S/600, host=document.createElement("div"); host.className="kp-host"; box.appendChild(host);
    const st=new Konva.Stage({container:host,width:S,height:S}); st.scale({x:k,y:k});
    const ink=new Konva.Layer(), deco=new Konva.Layer(); st.add(ink); st.add(deco);
    const tr=new Konva.Transformer({keepRatio:true,enabledAnchors:["top-left","top-right","bottom-left","bottom-right"],anchorSize:16,anchorCornerRadius:8,borderStroke:"#8843FB",anchorStroke:"#8843FB",anchorFill:"#fff",rotateAnchorOffset:34,padding:6}); deco.add(tr);
    cv.style.display="none"; ui.fsInk=false;
    const hist=[]; let line=null, sel=null, bar=null;
    const pos=()=>{ const p=st.getPointerPosition()||{x:0,y:0}; return [p.x/k,p.y/k]; };
    const select=n=>{ sel=n; tr.nodes(n?[n]:[]); if(n) n.moveToTop(), tr.moveToTop(); if(bar){ const d=bar.querySelector(".kp-del"); if(d) d.hidden=!n; } };
    const onStk=t=>t&&(t.hasName("stk")||(t.getParent&&t.getParent()===tr));
    st.on("pointerdown",e=>{ if(onStk(e.target)){ if(e.target.hasName("stk")) select(e.target); return; } select(null);
      const [x,y]=pos(); line=new Konva.Line({points:[x,y,x+.1,y+.1],stroke:ui.fsPen||"#111827",strokeWidth:11,lineCap:"round",lineJoin:"round",tension:.45,shadowColor:ui.fsPen==="#FFFFFF"?"rgba(0,0,0,.35)":"transparent",shadowBlur:ui.fsPen==="#FFFFFF"?3:0}); ink.add(line); hist.push(line); ui.fsInk=true; });
    st.on("pointermove",()=>{ if(!line) return; const [x,y]=pos(), p=line.points(), lx=p[p.length-2], ly=p[p.length-1]; if(Math.hypot(x-lx,y-ly)<2.5) return; line.points(p.concat([x,y])); });
    st.on("pointerup pointercancel pointerleave",()=>{ line=null; });
    const addStk=ch=>{ const t=new Konva.Text({text:ch,fontSize:120,fontFamily:"Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif",fill:ui.fsPen&&ui.fsPen!=="#FFFFFF"?ui.fsPen:"#EC4899",x:300,y:300,draggable:true,name:"stk"});
      t.offsetX(t.width()/2); t.offsetY(t.height()/2); t.rotation((Math.random()-.5)*24); deco.add(t); hist.push(t); select(t); ui.fsInk=true;
      t.on("dragstart transformstart",()=>select(t)); };
    /* 工具列：復原、貼紙、刪掉選到的貼紙 */
    bar=document.createElement("div"); bar.className="kp-bar";
    bar.innerHTML=`<button type="button" class="kp-undo" aria-label="復原上一筆">↶ 復原</button><span class="kp-stks">${KP.STK.map(s=>`<button type="button" class="kp-stk" data-s="${s}" aria-label="加貼紙">${s}</button>`).join("")}</span><button type="button" class="kp-del" hidden>刪掉貼紙</button>`;
    box.insertAdjacentElement("afterend",bar);
    bar.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return;
      if(b.classList.contains("kp-undo")){ const n=hist.pop(); if(n){ if(n===sel) select(null); n.destroy(); } ui.fsInk=hist.length>0; }
      else if(b.classList.contains("kp-stk")) addStk(b.dataset.s);
      else if(b.classList.contains("kp-del")&&sel){ const i=hist.indexOf(sel); if(i>=0) hist.splice(i,1); sel.destroy(); select(null); ui.fsInk=hist.length>0; } });
    return { alive:()=>host.isConnected, has:()=>hist.length>0,
      clear(){ hist.splice(0).forEach(n=>n.destroy()); select(null); ui.fsInk=false; },
      exportTo(c){ select(null); const out=st.toCanvas({pixelRatio:600/S}), x=c.getContext("2d"); x.clearRect(0,0,c.width,c.height); x.drawImage(out,0,0,c.width,c.height); } }; },
};

/* ---------- planck.js：彩紙物理 ---------- */
const PH={ S:40, w:null, list:[], W:0, H:0,
  load:()=>VND.script("vendor/planck-1.6.0.js","planck"),
  reset(W,H){ PH.w=null; PH.list=[]; PH.W=W; PH.H=H; PH.load().catch(()=>{}); },
  world(){ if(PH.w) return PH.w; const pl=window.planck; if(!pl) return null; const S=PH.S, W=PH.W/S, H=PH.H/S, w=new pl.World({gravity:pl.Vec2(0,16)}), g=w.createBody();
    g.createFixture(pl.Edge(pl.Vec2(-2,H),pl.Vec2(W+2,H)),{friction:.9}); g.createFixture(pl.Edge(pl.Vec2(0,-40),pl.Vec2(0,H)),{friction:.3}); g.createFixture(pl.Edge(pl.Vec2(W,-40),pl.Vec2(W,H)),{friction:.3});
    return PH.w=w; },
  /* 一次噴出一把紙片：長方形、愛心色、會翻面 */
  burst(x,y,cols,n=30){ const w=PH.world(); if(!w){ if(!window.planck&&!PH.q){ PH.q=1; PH.load().then(()=>{ PH.q=0; PH.burst(x,y,cols,n); }).catch(()=>{ PH.q=0; }); } return; } const pl=window.planck, S=PH.S, now=performance.now();
    for(let i=0;i<n;i++){ const a=-Math.PI/2+(Math.random()-.5)*2.4, v=6+Math.random()*9, hw=(.12+Math.random()*.1), hh=hw*(.45+Math.random()*.25);
      const b=w.createBody({type:"dynamic",position:pl.Vec2(x/S+(Math.random()-.5)*.4,y/S),angle:Math.random()*6.28,linearDamping:1.8,angularDamping:.6});
      b.createFixture(pl.Box(hw,hh),{density:.15,friction:.8,restitution:.2}); b.setLinearVelocity(pl.Vec2(Math.cos(a)*v,Math.sin(a)*v)); b.setAngularVelocity((Math.random()-.5)*18);
      PH.list.push({b,c:cols[Math.random()*cols.length|0],hw,hh,t:now,life:5200+Math.random()*2600,sp:Math.random()*6.28,fs:4+Math.random()*6}); }
    while(PH.list.length>180){ const o=PH.list.shift(); w.destroyBody(o.b); } },
  draw(ctx,dt){ const w=PH.w; if(!w||!PH.list.length) return; const pl=window.planck, S=PH.S, now=performance.now();
    for(const o of PH.list){ const v=o.b.getLinearVelocity(); if(v.y>0){ const t=now/1000; o.b.applyForceToCenter(pl.Vec2(Math.sin(t*2.2+o.sp)*.05-v.x*.012,-v.y*.022),true); } }   /* 紙片落下時被空氣托住、左右飄 */
    w.step(Math.min(dt,1/30),6,2);
    for(let i=PH.list.length-1;i>=0;i--){ const o=PH.list[i], age=now-o.t; if(age>o.life){ w.destroyBody(o.b); PH.list.splice(i,1); continue; }
      const p=o.b.getPosition(), a=o.b.getAngle(), fl=Math.cos(now/1000*o.fs+o.sp), al=Math.min(1,(o.life-age)/700);
      ctx.save(); ctx.globalAlpha=al; ctx.translate(p.x*S,p.y*S); ctx.rotate(a); ctx.scale(1,Math.max(.12,Math.abs(fl)));
      ctx.fillStyle=o.c; ctx.fillRect(-o.hw*S,-o.hh*S,o.hw*2*S,o.hh*2*S); if(fl<0){ ctx.fillStyle="rgba(0,0,0,.22)"; ctx.fillRect(-o.hw*S,-o.hh*S,o.hw*2*S,o.hh*2*S); } ctx.restore(); }
    ctx.globalAlpha=1; } };

/* ---------- meshoptimizer：模型減面 ---------- */
const MSO={ M:null, p:null,
  load(){ return MSO.p||(MSO.p=VND.mod("vendor/meshopt_simplifier-1.3.js").then(m=>m.MeshoptSimplifier.ready.then(()=>MSO.M=m.MeshoptSimplifier)).catch(()=>null)); },
  /* 面太多（超過 8000 個三角形）就減到一半左右，邊緣鎖住不動，外型看不出差別 */
  slim(geo){ const M=MSO.M, idx=geo&&geo.index; if(!M||!idx||idx.count<24000) return 0;
    try{ const I=idx.array instanceof Uint32Array?idx.array:new Uint32Array(idx.array), P0=geo.attributes.position.array, P=P0 instanceof Float32Array?P0:new Float32Array(P0);
      const [out]=M.simplify(I,P,3,Math.floor(I.length*.5/3)*3,.003,["LockBorder"]); if(!out||out.length<I.length*.25||out.length>=I.length) return 0;
      geo.setIndex(new THREE.BufferAttribute(out,1)); return I.length-out.length; }catch(e){ return 0; } } };
/* webgl-noise（Ashima Arts / Stefan Gustavson，MIT）：3D simplex noise */
const C3_NOISE=`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
const C3={
  ok:null,
  gl(){ if(C3.ok!=null) return C3.ok; try{ const c=document.createElement("canvas"); C3.ok=!!(window.WebGLRenderingContext&&(c.getContext("webgl")||c.getContext("experimental-webgl"))); }catch(e){ C3.ok=false; } return C3.ok; },
  /* 圖片裁成卡片比例（跟原本的 object-fit:cover 一樣）；沒有圖就畫原本的漸層＋字 */
  pic(url,W,H,fallback){ return new Promise(res=>{ const done=img=>res(X3.ctex(W,H,(x)=>{ if(img){ const s=Math.max(W/img.width,H/img.height), w=img.width*s, h=img.height*s; x.drawImage(img,(W-w)/2,(H-h)/2,w,h); } else fallback(x,W,H); }));
    if(!url) return done(null); const im=new Image(); if(/^https?:/.test(url)&&!url.startsWith(location.origin)) im.crossOrigin="anonymous"; im.onload=()=>done(im); im.onerror=()=>done(null); im.src=url; }); },
  grad(x,W,H,c1,c2){ const g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,c1); g.addColorStop(1,c2); x.fillStyle=g; x.fillRect(0,0,W,H); },
  txt(x,s,X,Y,font,col,max,al="center"){ x.font=font; x.fillStyle=col; x.textAlign=al; x.textBaseline="middle"; x.fillText(String(s||""),X,Y,max); },
  dims(W0,H0,max=1024){ const k=max/Math.max(W0,H0); return [Math.round(W0*k),Math.round(H0*k)]; },
  shape(w,h,r){ const s=new THREE.Shape(), x=-w/2, y=-h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h); s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s; },
  plane(w,h,r){ const g=new THREE.ShapeGeometry(C3.shape(w,h,r),10), p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5); uv.needsUpdate=true; return g; },
  /* 珠光：雷射彩虹＋流動的 noise＋細碎閃粉，跟著卡片角度變色 */
  holo(k=1){ return new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{uT:{value:0},uK:{value:k}},
    vertexShader:`varying vec2 vUv; varying vec3 vWN; varying vec3 vVD;
      void main(){ vUv=uv; vec4 wp=modelMatrix*vec4(position,1.0); vWN=normalize(mat3(modelMatrix)*normal); vVD=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader:`uniform float uT; uniform float uK; varying vec2 vUv; varying vec3 vWN; varying vec3 vVD;
      ${C3_NOISE}
      void main(){
        float n=snoise(vec3(vUv*vec2(1.6,2.4),uT*0.08));
        vec3 r=reflect(-vVD,vWN);
        float ph=vUv.x*0.9+vUv.y*0.7+r.x*1.7+r.y*1.3+n*0.5;
        vec3 rb=0.5+0.5*cos(6.2832*(vec3(0.0,0.33,0.67)+ph));
        float band=pow(0.5+0.5*sin((vUv.x-vUv.y)*8.0+r.x*7.0+r.y*3.0+n*3.0),3.0);
        float fres=pow(1.0-max(dot(vWN,vVD),0.0),2.0);
        float sp=snoise(vec3(vUv*vec2(70.0,108.0),floor(uT*5.0)*0.37+r.x*3.0+r.y*2.0));
        sp=smoothstep(0.80,1.0,sp)*1.4;
        float edge=smoothstep(0.43,0.5,max(abs(vUv.x-0.5),abs(vUv.y-0.5)));
        vec3 col=rb*(0.0+0.34*band*band+0.18*fres+0.55*edge)+vec3(sp)*(0.2+0.6*band);
        gl_FragColor=vec4(col*uK,1.0);
      }` }); },
  /* 共用舞台：透明背景、攝影棚反光、柔光 */
  stage(host,W,H){ const R=X3.renderer(true); R.setSize(W,H); R.setClearColor(0x000000,0); R.toneMappingExposure=1.08;
    const cv=R.domElement; cv.className="c3-cv"; cv.style.width=W+"px"; cv.style.height=H+"px";
    const sc=new THREE.Scene(); sc.environment=X3.env(R);
    sc.add(new THREE.AmbientLight(0xffffff,.55)); const key=new THREE.DirectionalLight(0xffffff,.9); key.position.set(2,4,6); sc.add(key); const rim=new THREE.DirectionalLight(0xC7AEFF,.5); rim.position.set(-4,-1,-3); sc.add(rim);
    const cam=new THREE.PerspectiveCamera(26,W/H,.1,200); return {R,cv,sc,cam,W,H,disp:[sc.environment]}; },
  fit(st,w,h,pad=1.3){ const f=st.cam.fov*Math.PI/360, dH=(h/2)/Math.tan(f), dW=(w/2)/(Math.tan(f)*st.cam.aspect); st.cam.position.set(0,0,Math.max(dH,dW)*pad); st.cam.lookAt(0,0,0); },
  /* 跟原本 spin3d 一樣的手感：拖到哪轉到哪、放開有慣性、一陣子沒碰會慢慢自己轉 */
  spin(st,obj,host,{onTap,auto=false,rx=-6,ry=-18,tick}={}){ let vx=0,vy=0,drag=null,raf=0,alive=true,idle=performance.now(),tw=null; const t0=performance.now(), D=Math.PI/180;
    const apply=()=>{ obj.rotation.x=-rx*D; obj.rotation.y=ry*D; };
    const dispose=()=>{ alive=false; cancelAnimationFrame(raf); try{ st.sc.traverse(o=>{ if(o.geometry) o.geometry.dispose(); const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; ms.forEach(m=>{ ["map","alphaMap","emissiveMap"].forEach(k=>m[k]&&m[k]!==X3._g&&m[k].dispose()); m.dispose(); }); }); st.disp.forEach(t=>t&&t.dispose&&t.dispose()); st.R.dispose(); if(st.R.forceContextLoss) st.R.forceContextLoss(); }catch(e){} };
    let need=40, lastR=0; const loop=now=>{ if(!alive) return; if(!st.cv.isConnected){ dispose(); return; } let mv=0;
      if(tw){ mv=1; const k=Math.min(1,(now-tw.t0)/tw.d), e=1-Math.pow(1-k,3); rx=tw.fx+(tw.tx-tw.fx)*e; ry=tw.fy+(tw.ty-tw.fy)*e; if(k>=1) tw=null; }
      else if(!drag){ if(Math.abs(vx)+Math.abs(vy)>.03){ vx*=.95; vy*=.95; rx+=vx; ry+=vy; idle=now; mv=1; } else if(auto&&now-idle>1800){ ry+=.25; mv=1; } }
      apply(); const tk=tick?tick((now-t0)/1000):0;
      /* 12/16 省電：卡沒在動就不要每一格都重畫（以前靜止時也 60 張/秒在畫，手機會燙）；靜止時每 1/4 秒補畫一次，接住晚到的圖片 */
      if(mv||tk||need>0||drag||st.dirty||now-lastR>250){ if(need>0) need--; st.dirty=0; lastR=now; st.R.render(st.sc,st.cam); } raf=requestAnimationFrame(loop); };
    host.style.touchAction="none";
    const down=e=>{ need=20; if(!alive||e.target.closest("button")||onX(e)) return; drag={x:e.clientX,y:e.clientY,mv:0,t0:performance.now()}; vx=vy=0; tw=null; try{ host.setPointerCapture(e.pointerId); }catch(_){} };
    const move=e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.mv+=Math.abs(dx)+Math.abs(dy); drag.x=e.clientX; drag.y=e.clientY; ry+=dx*.55; rx-=dy*.45; vy=dx*.55; vx=-dy*.45; idle=performance.now(); };
    const up=()=>{ need=20; if(!drag) return; const tap=drag.mv<16||(performance.now()-(drag.t0||0)<260&&drag.mv<36);   /* 12/14 手機手指點一下會抖，以前超過 8px 就不算點 */ drag=null; idle=performance.now(); if(tap){ vx=vy=0; if(onTap) onTap(); } };
    host.addEventListener("pointerdown",down); host.addEventListener("pointermove",move); host.addEventListener("pointerup",up); host.addEventListener("pointercancel",up);
    apply(); raf=requestAnimationFrame(loop);
    const to=(x,y,d=600)=>{ vx=vy=0; tw={fx:rx,fy:ry,tx:x,ty:y,t0:performance.now(),d}; idle=performance.now(); };
    return { gl:true, flip(){ to(rx,Math.round((ry+180)/180)*180); }, face(){ const n=Math.round(ry/360)*360; rx=-6; ry=n-18; apply(); need=10; }, kick(){ need=20; }, get:()=>({rx,ry}), to, stop(){ if(alive) dispose(); }, get alive(){ return alive; } }; },
  /* 把 CSS 版換成 3D：先照原本的 CSS 顯示，three.js 載好再換掉 */
  swap(host,make){ if(!host||!C3.gl()) return Promise.resolve(null); return loadThree().then(()=>{ if(!host.isConnected) return null; try{ return make(); }catch(e){ console.warn("C3",e); return null; } }).catch(()=>null); },
  /* ---------- 小卡、明信片、拍立得… ---------- */
  async item(host,cid,maxPx){ const o=parseIt(cid); if(!o) return null; const {a,it,p}=o, g=groupOf(a.gid)||{name:"",g:0}, m=MEMBERS[p.mid], C=GRADS[(m?m.g:g.g)%GRADS.length], C2=GRADS[g.g%GRADS.length];
    const w=it.w, h=it.h, r=Math.min(w,h)*.06, th=.06;
    const [TW,TH]=C3.dims(w,h,1024);
    const [ft,bt]=await Promise.all([
      C3.pic(pcImg(a,p,"f"),TW,TH,(x,W,H)=>{ C3.grad(x,W,H,C[0],C[1]); const R0=Math.min(W,H)*.2; x.fillStyle="rgba(255,255,255,.28)"; x.beginPath(); x.arc(W/2,H*.42,R0,0,7); x.fill();
        C3.txt(x,m?ini(m.name):ini(g.name),W/2,H*.42,`700 ${R0*1.05}px ${SANS}`,"#fff"); C3.txt(x,m?m.name:g.name,W/2,H*.68,`700 ${Math.min(W,H)*.09}px ${SANS}`,"#fff",W*.86); C3.txt(x,it.name,W/2,H*.76,`500 ${Math.min(W,H)*.055}px ${SANS}`,"rgba(255,255,255,.85)",W*.86); }),
      C3.pic(pcImg(a,p,"b")||PCI[`ib|${a.id}|${it.id}`],TW,TH,(x,W,H)=>{ C3.grad(x,W,H,C2[0],C2[1]); C3.txt(x,g.name,W/2,H*.46,`700 ${Math.min(W,H)*.1}px ${SERIF}`,"#fff",W*.86); C3.txt(x,a.title,W/2,H*.56,`500 ${Math.min(W,H)*.055}px ${SANS}`,"rgba(255,255,255,.85)",W*.86); }) ]);
    if(!host.isConnected){ ft.dispose(); bt.dispose(); return null; }
    const cd=ui.c3Cd; ui.c3Cd=null; let nm=null; if(cd&&cd.c&&typeof condPaint==="function"){ try{ const cvs=ft.image, x=cvs.getContext("2d"); condPaint(x,cvs.width,cvs.height,cd.c,cd.seed); ft.needsUpdate=true; const nc=condNmap(cd.c,cd.seed,w/h); if(nc){ nm=new THREE.CanvasTexture(nc); } }catch(e){} }
    const z=(typeof ZM==="function"?ZM():1)||1, VW=Math.round(Math.min(innerWidth/z*.94,420)), VH=Math.round(Math.min(innerHeight/z*.56,(maxPx||250)*1.75));
    const EX=1.5, st=C3.stage(host,VW,Math.round(VH*EX)), obj=new THREE.Group(), cardG=new THREE.Group(), slvG=new THREE.Group(); st.cv.style.margin=`${-Math.round(VH*(EX-1)/2)}px 0`; st.cv.style.position="relative"; st.cv.style.zIndex="2";   /* 12/9 畫布上下各多留空間（版面不變），卡從卡套抽出來不會被切到 */ st.sc.add(obj); obj.add(cardG,slvG); st.disp.push(ft,bt);
    /* 12/15 色差：以前卡面當「被燈照的顏色」，經過燈光、紫色邊光、電影色調一轉，跟上傳的圖顏色不一樣 →
       卡面改成「自己發光」：顏色就是原圖（不吃燈光、不調色），光澤只剩表面那層亮面反光 */
    const card=(tex,back)=>{ const mt=new THREE.MeshPhysicalMaterial({color:0x000000,emissive:0xffffff,emissiveMap:tex,toneMapped:false,roughness:.42,metalness:0,clearcoat:.7,clearcoatRoughness:.12,envMapIntensity:.32}); if(nm&&!back){ mt.normalMap=nm; mt.normalScale=new THREE.Vector2(1,1); mt.clearcoatNormalMap=nm; mt.clearcoatNormalScale=new THREE.Vector2(1,1); st.disp.push(nm); } const mesh=new THREE.Mesh(C3.plane(w,h,r),mt); mesh.position.z=back?-th/2-.001:th/2+.001; if(back) mesh.rotation.y=Math.PI; return mesh; };
    const fMesh=card(ft,false); cardG.add(fMesh,card(bt,true));
    const edge=new THREE.Mesh(new THREE.ExtrudeGeometry(C3.shape(w,h,r),{depth:th,bevelEnabled:false,curveSegments:10}),[new THREE.MeshBasicMaterial({visible:false}),new THREE.MeshStandardMaterial({color:p.sp?0xF2ECFF:0xF4F1F6,roughness:.45,metalness:p.sp?.5:0,envMapIntensity:1})]);   /* 只畫側邊（厚度），正反面交給照片那兩片，才不會互相閃 */ edge.position.z=-th/2; cardG.add(edge);
    let holo=null; if(p.sp){ holo=C3.holo(.42); [false,true].forEach(b=>{ const hm=new THREE.Mesh(C3.plane(w,h,r),holo); hm.position.z=b?-th/2-.003:th/2+.003; if(b) hm.rotation.y=Math.PI; cardG.add(hm); }); }
    /* 11/18 卡套：軟卡套＝透明 PP 袋（上面開口、左右下熱封邊、比卡大一點點）；硬殼卡套＝硬 PVC 殼（四周厚邊、上面開口、正面有半圓拇指缺口） */
    const sl=ui.c3Sl|0, pin=!!ui.c3In&&sl, out0=!!ui.c3Out||pin; ui.c3Sl=0; ui.c3Out=0; ui.c3In=0;   /* pin：剛套上卡套 → 開場就播「放進去」 */ let fw=w, fh=h;
    const mkSl=sl=>{ const clr=(op,rg)=>new THREE.MeshPhysicalMaterial({color:0xF6F9FF,transparent:true,opacity:op,roughness:rg,metalness:0,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.4,side:THREE.DoubleSide,depthWrite:false});
      const add=(geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.renderOrder=5; slvG.add(m); return m; };
      { const sw=w+.3, sh=h+.4, sy=-.08, gap=th/2+.025, film=clr(.14,.06), seam=clr(.42,.25);   /* 11/18 照真的：小卡 55×85mm 用 58×89mm 的貼身卡套（上面開口）；硬殼卡套裡面也一定先套一層 */
        [1,-1].forEach(k=>add(new THREE.PlaneGeometry(sw,sh),film,0,sy,k*gap));
        add(new THREE.BoxGeometry(.05,sh,gap*2),seam,-sw/2,sy,0); add(new THREE.BoxGeometry(.05,sh,gap*2),seam,sw/2,sy,0); add(new THREE.BoxGeometry(sw,.07,gap*2),seam,0,sy-sh/2,0);
        fw=sw; fh=sh; }
      if(sl===2){ const tw=w+.9, tg=h+1.15, td=.34, ty=-.14, pl=.045, nr=.6, top=tg/2, face=clr(.2,.03), rail=clr(.5,.12);
        const fr=new THREE.Shape(); fr.moveTo(-tw/2,-tg/2); fr.lineTo(tw/2,-tg/2); fr.lineTo(tw/2,top); fr.lineTo(nr,top); fr.absarc(0,top,nr,0,Math.PI,true); fr.lineTo(-tw/2,top); fr.lineTo(-tw/2,-tg/2);
        const bk=new THREE.Shape(); bk.moveTo(-tw/2,-tg/2); bk.lineTo(tw/2,-tg/2); bk.lineTo(tw/2,top); bk.lineTo(-tw/2,top); bk.lineTo(-tw/2,-tg/2);
        add(new THREE.ExtrudeGeometry(fr,{depth:pl,bevelEnabled:false,curveSegments:16}),face,0,ty,td/2-pl); add(new THREE.ExtrudeGeometry(bk,{depth:pl,bevelEnabled:false}),face,0,ty,-td/2);
        const rw=.32; add(new THREE.BoxGeometry(rw,tg,td),rail,-tw/2+rw/2,ty,0); add(new THREE.BoxGeometry(rw,tg,td),rail,tw/2-rw/2,ty,0); add(new THREE.BoxGeometry(tw,rw,td),rail,0,ty-tg/2+rw/2,0);
        fw=tw; fh=tg; } };
    if(sl) mkSl(sl);
    C3.fit(st,w,h,1.32*EX);   /* 11/18 不管有沒有套卡套都照卡的大小取景：卡一樣大，卡套在外面多一圈 */
    let slMat=[]; const slCol=()=>{ slMat=[]; slvG.traverse(m=>{ if(m.material) slMat.push([m.material,m.material.opacity]); }); }; slCol(); const slA=a=>{ slMat.forEach(([mt,op])=>{ mt.opacity=op*a; }); slvG.visible=a>.01; }; if(out0) slA(0);
    host.querySelectorAll(".s3-obj").forEach(e=>e.style.display="none"); host.appendChild(st.cv); host.classList.add("c3-on");
    /* 11/18 從卡套拿出來／放回去：卡從上面開口滑出來，卡套淡掉；放回去反過來 */
    let an=null, hk=-1; const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, up=h*.92;
    const api=C3.spin(st,obj,host,{rx:-6,ry:-18,onTap:()=>layer.querySelector(".ph-view.cv")&&ui.cvTap&&ui.cvTap(),tick:t=>{ let need=!!an||!!(api&&api.mot&&api.mot.on); if(holo){ holo.uniforms.uT.value=t; const q=Math.floor(t*24); if(q!==hk){ hk=q; need=true; } }   /* 閃卡的光：一秒 24 張就夠 */
      if(an){ const k=Math.min(1,(performance.now()-an.t0)/an.d), e=ease(k);
        if(an.out){ if(k<.6){ cardG.position.y=up*ease(k/.6); } else { const q=ease((k-.6)/.4); cardG.position.y=up*(1-q); slA(1-q); slvG.position.y=-q*h*.5; } }
        else { if(k<.35){ const q=ease(k/.35); slvG.position.y=-(1-q)*h*.5; slA(q); cardG.position.y=up*q; } else cardG.position.y=up*(1-ease((k-.35)/.65)); }
        if(k>=1){ cardG.position.y=0; slvG.position.y=0; slA(an.out?0:1); const cb=an.cb; an=null; if(cb) cb(); } }
      { const f=Math.max(0,cardG.position.y)/up, sc=1/(1+.62*f); obj.scale.set(sc,sc,sc); obj.position.y=-cardG.position.y*.5*sc; } return need;   /* 12/9 修：卡滑出卡套時整個縮小、往下移，不會超出畫面被切掉 */ }});
    if(api&&sl) api.slide=(out,cb)=>{ an={out,t0:performance.now(),d:950,cb};   /* 轉到哪個角度都直接套／拿，不先轉回正面 */ };
    /* 12/7 套卡套：不重開大圖（重開會閃一下），直接在這張 3D 上把卡套做出來、播放進去 */
    if(api) api.put=(kind,cb)=>{ while(slvG.children.length){ const m=slvG.children[0]; slvG.remove(m); try{ m.geometry.dispose(); m.material.dispose(); }catch(e){} } mkSl(kind); slCol(); slA(0); slvG.position.y=-h*.5; an={out:false,t0:performance.now(),d:950,cb}; api.slide=(out,cb2)=>{ an={out,t0:performance.now(),d:950,cb:cb2}; }; };
    if(api&&pin) setTimeout(()=>api.slide&&api.slide(false),350);
    /* 12/15 動態小卡：按住時把卡面換成影片（照藝人裁好的位置），放開換回原圖 */
    if(api) api.mot={ vt:null,
      play(v,cr){ try{ const isC=v&&v.tagName==="CANVAS", mw=isC?v.width:v.videoWidth, mh=isC?v.height:v.videoHeight; if(!mw||!mh) return false; const R=w/h, cw0=Math.min(1,R*mh/mw), z=Math.max(1,(cr&&cr.z)||1), cw=cw0/z, ch=cw*mw/(R*mh);
          const cx=Math.max(cw/2,Math.min(1-cw/2,cr&&cr.cx!=null?cr.cx:.5)), cy=Math.max(ch/2,Math.min(1-ch/2,cr&&cr.cy!=null?cr.cy:.5));
          if(!this.vt||this.vtSrc!==v){ try{ this.vt&&this.vt.dispose(); }catch(e){} this.vtSrc=v; this.vt=isC?new THREE.CanvasTexture(v):new THREE.VideoTexture(v); this.vt.encoding=THREE.sRGBEncoding; this.vt.minFilter=THREE.LinearFilter; this.vt.magFilter=THREE.LinearFilter; }
          this.vt.repeat.set(cw,ch); this.vt.offset.set(cx-cw/2,1-(cy+ch/2)); fMesh.material.emissiveMap=this.vt; fMesh.material.needsUpdate=true; this.on=1; st.dirty=1; return true; }catch(e){ return false; } },   /* 12/17 她：轉到背面按住不能自己跳回正面 → 不再轉卡；影片就在正面播，轉過去才看得到 */
      front(){ try{ const n=new THREE.Vector3(0,0,1).applyQuaternion(fMesh.getWorldQuaternion(new THREE.Quaternion())), p=fMesh.getWorldPosition(new THREE.Vector3()); return n.dot(st.cam.position.clone().sub(p))>0; }catch(e){ return true; } },
      frame(){ if(this.vt){ this.vt.needsUpdate=true; } st.dirty=1; },   /* GIF：畫布換一格就叫一次 */
      stop(){ this.on=0; st.dirty=1; try{ fMesh.material.emissiveMap=ft; fMesh.material.needsUpdate=true; }catch(e){} },
      off(){ this.stop(); try{ this.vt&&this.vt.dispose(); }catch(e){} this.vt=null; this.vtSrc=null; } };
    return api; },
  /* 卡冊、拆專輯看單張：換掉原本的 CSS 版（ui.s3） */
  upItem(host,cid,maxPx,after){ const old=ui.s3; C3.swap(host,()=>C3.item(host,cid,maxPx)).then(api=>{ if(!api) return; if(ui.s3!==old||!host.isConnected){ api.stop(); return; } if(old) old.stop(); ui.s3=api; if(after) after(api); }); },
  /* ---------- 專輯 ---------- */
  async album(host,a,v,{onTap}={}){ const g=groupOf(a.gid)||{name:"",g:0}, C=GRADS[g.g%GRADS.length], sp=v.spine||C[0];
    const PF=v.shape==="platform", w=v.w, h=v.h, t=Math.max(PF?.6:.35,v.t), cvT=PF?.05:Math.min(.14,t*.12);
    const [TW,TH]=C3.dims(w,h,1024), trk=[a.title,"Intro","Midnight Call","Every Moment","Outro"];
    const [cov,bk]=await Promise.all([
      C3.pic(PCI[`vc|${a.id}|${v.id}`],TW,TH,(x,W,H)=>{ C3.grad(x,W,H,C[0],C[1]); const U=Math.min(W,H); C3.txt(x,a.ord,W*.08,H*.08,`600 ${U*.045}px ${SANS}`,"rgba(255,255,255,.85)",W*.8,"left");
        C3.txt(x,g.name,W/2,H*.44,`800 ${U*.13}px ${SERIF}`,"#fff",W*.86); C3.txt(x,a.title,W/2,H*.55,`italic 500 ${U*.07}px ${SERIF}`,"rgba(255,255,255,.92)",W*.86);
        if(vNm(a,v)){ x.strokeStyle="rgba(255,255,255,.7)"; x.lineWidth=U*.004; const vw=Math.min(W*.5,x.measureText(v.name).width+U*.12); X3.rr(x,W/2-vw/2,H*.83,vw,U*.07,U*.035); x.stroke(); C3.txt(x,v.name,W/2,H*.83+U*.035,`600 ${U*.038}px ${SANS}`,"#fff",vw); } }),
      C3.pic(PCI[`vb|${a.id}|${v.id}`],TW,TH,(x,W,H)=>{ C3.grad(x,W,H,C[1],C[0]); const U=Math.min(W,H); C3.txt(x,g.name,W*.1,H*.12,`800 ${U*.075}px ${SERIF}`,"#fff",W*.8,"left"); C3.txt(x,`${a.ord}${vNm(a,v)?"・"+v.name:""}`,W*.1,H*.19,`500 ${U*.04}px ${SANS}`,"rgba(255,255,255,.85)",W*.8,"left");
        trk.forEach((s,i)=>C3.txt(x,`${String(i+1).padStart(2,"0")}  ${i===0?"[TITLE] ":""}${s}`,W*.1,H*(.32+i*.075),`500 ${U*.042}px ${SANS}`,"rgba(255,255,255,.92)",W*.8,"left"));
        x.fillStyle="#fff"; x.fillRect(W*.62,H*.82,W*.28,H*.1); x.fillStyle="#111"; for(let i=0,X=W*.635;X<W*.88;i++){ const bw=U*(.003+((i*7)%5)*.0018); x.fillRect(X,H*.835,bw,H*.07); X+=bw+U*.004; } }) ]);
    if(!host.isConnected){ cov.dispose(); bk.dispose(); return null; }
    const spT=X3.ctex(128,Math.round(128*h/t),(x,W,H)=>{ x.fillStyle=sp; x.fillRect(0,0,W,H); x.save(); x.translate(W/2,H/2); x.rotate(-Math.PI/2); C3.txt(x,`${g.name}・${a.title}${vNm(a,v)?"・"+v.name:""}`,0,0,`700 ${W*.42}px ${SANS}`,"#fff",H*.9); x.restore(); });
    const pc0=PF?(()=>{ for(const it of v.inc||[]) for(const q of it.pool||[]){ const u=PCI[`ph|${a.id}|${q.id}|f`]; if(u) return u; } return ""; })():"";
    const inT=PF?await C3.pic(pc0,TW,TH,(x,W,H)=>{ C3.grad(x,W,H,C[0],C[1]); C3.txt(x,g.name,W/2,H/2,`800 ${Math.min(W,H)*.12}px ${SERIF}`,"#fff",W*.8); }):X3.ctex(512,Math.round(512*h/w),(x,W,H)=>{ const gr=x.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.7); gr.addColorStop(0,"#FFFFFF"); gr.addColorStop(.5,C[0]); gr.addColorStop(1,C[1]); x.fillStyle=gr; x.fillRect(0,0,W,H); });
    const z=(typeof ZM==="function"?ZM():1)||1, VW=Math.round(innerWidth/z), VH=Math.round(Math.min(innerHeight/z*.62,640));
    const st=C3.stage(host,VW,VH), obj=new THREE.Group(); st.sc.add(obj); st.disp.push(cov,bk,spT,inT);
    const paper=new THREE.MeshStandardMaterial({color:X3.C("#F3EEE6"),roughness:.85,envMapIntensity:.5}), gloss=(map)=>new THREE.MeshPhysicalMaterial({map,roughness:.3,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.85}), plain=new THREE.MeshPhysicalMaterial({color:X3.C(sp),roughness:.35,clearcoat:.6,envMapIntensity:.7});
    /* 內頁（盒身）：+x 右側紙邊、-x 書背、上下紙邊、+z 裡面那頁、-z 封底 */
    const edge=PF?new THREE.MeshStandardMaterial({color:X3.C(sp),roughness:.7}):paper, body=new THREE.Mesh(new THREE.BoxGeometry(w,h,t-cvT),[edge,PF?edge:gloss(spT),edge,edge,(PF?Object.assign(new THREE.MeshBasicMaterial({map:inT}),{emissiveIntensity:0}):new THREE.MeshStandardMaterial({map:inT,roughness:.6,emissive:new THREE.Color(0xffffff),emissiveMap:inT,emissiveIntensity:0})),gloss(bk)]);
    body.position.z=-cvT/2; obj.add(body);
    /* 封面：以書背那邊當軸，翻開 */
    const hinge=new THREE.Group(); hinge.position.set(-w/2,0,(t-cvT)/2); obj.add(hinge);
    const cover=new THREE.Mesh(new THREE.BoxGeometry(w,h,cvT),[plain,plain,plain,plain,gloss(cov),new THREE.MeshStandardMaterial({color:X3.C(PF?sp:"#FBF8F4"),roughness:.7})]); cover.position.set(w/2,0,cvT/2); hinge.add(cover);
    /* 收縮膜 */
    const wrap=new THREE.Mesh(new THREE.BoxGeometry(w+.08,h+.08,t+.08),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.14,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.4,depthWrite:false})); obj.add(wrap);
    /* 打開時裡面的光 */
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:X3.glowTex(),color:X3.C(C[0]),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})); glow.scale.set(w*2.4,h*2.4,1); glow.position.z=t/2+.2; obj.add(glow);
    const pl=new THREE.PointLight(X3.C(C[0]),0,Math.max(w,h)*3); pl.position.set(0,0,t/2+2); obj.add(pl);
    C3.fit(st,Math.hypot(w,t)*1.05,h,1.75); const camZ=st.cam.position.z;
    host.querySelectorAll(".ab-box").forEach(e=>e.style.display="none"); host.appendChild(st.cv); host.classList.add("c3-on");
    let opening=null;
    const api=C3.spin(st,obj,host,{auto:true,rx:-12,ry:-28,onTap,tick:()=>{ if(!opening) return; const k=Math.max(0,Math.min(1,(performance.now()-opening)/1050)), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
      const wk=Math.min(1,k*3); wrap.material.opacity=.14*(1-wk); wrap.scale.setScalar(1+wk*.08);
      const ck=Math.max(0,Math.min(1,(k-.15)/.85)), ce=1-Math.pow(1-ck,3); hinge.rotation.y=-ce*Math.PI*.9;
      glow.material.opacity=ce*(PF?0:.55); glow.scale.set(w*(2+ce*.6),h*(2+ce*.6),1); pl.intensity=ce*(PF?.8:1.1); body.material[4].emissiveIntensity=ce*(PF?.08:.18); obj.position.x=ce*w*.42; st.cam.position.z=camZ*(1+ce*.5); }});
    api.open=()=>{ const {ry}=api.get(); api.to(8,Math.round(ry/360)*360-10,500); opening=performance.now()+120; };
    return api; },
  upAlbum(host,a,v,st0,onTap){ C3.swap(host,()=>C3.album(host,a,v,{onTap})).then(api=>{ if(!api) return; const st=ui.ab; if(st!==st0||st.open||!host.isConnected){ api.stop(); return; } if(st.spin) st.spin.stop(); st.spin=api; st.gl=api; }); },
};
