/* HAECHU｜真 3D 卡冊（12/31 她：卡冊必須優化，不滿很久了）
   ・書櫃、打開、翻頁、拿卡都在同一個 3D 場景：封面繞著書背打開，內頁會彎，袋子和燙金照光線反光
   ・資料、封面設定、貼紙全部沿用 08b、08c 的，這裡只管畫和手勢；手機不支援 WebGL 就用原本的
   ・沒有動的時候不重畫，省電 */
(()=>{
const T=THREE, PW=2, PH=2.88, PAD=.15, CW=2.14, CH=3.06, SP=.3, NX=26, NY=7, HOLE=[-1.14,-.42,.42,1.14];
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k, ez=k=>k<0?0:k>1?1:k*k*(3-2*k), ezO=k=>1-Math.pow(1-cl(k,0,1),3);
const old=(()=>{ const m=/OS (\d+)_/.exec(navigator.userAgent); return !!(m&&+m[1]<=15); })(), PX=old?380:560;
const hex=h=>{ const n=parseInt(String(h).replace("#","").slice(0,6),16)||0; return [n>>16&255,n>>8&255,n&255]; }, rgb=a=>`rgb(${a.map(x=>Math.round(cl(x,0,255))).join(",")})`, blend=(a,b,k)=>{ const A=hex(a),B=hex(b); return rgb(A.map((x,i)=>mix(x,B[i],k))); };
const toHex=c=>{ if(c[0]==="#") return c; const m=c.match(/\d+/g)||[0,0,0]; return "#"+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,"0")).join(""); };

/* ---------- 材質：一支著色器畫全部（紙、塑膠袋、燙金、金屬、皮革） ---------- */
const VS=`varying vec2 vUv; varying vec3 vN,vP,vT,vO; void main(){ vUv=uv; vO=position; vN=normalMatrix*normal; vT=normalMatrix*vec3(1.,0.,0.); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`;
const FS=`precision highp float; varying vec2 vUv; varying vec3 vN,vP,vT,vO; uniform sampler2D map,mask,nmap; uniform vec3 col; uniform float hasMap,hasMask,nk,nrep,gloss,met,flipU,op,shA,shX,dim,flat_;
float env(vec3 r){ float a=smoothstep(.80,.92,dot(r,vec3(-.45,.655,.606))), b=smoothstep(.93,.975,dot(r,vec3(.80,.22,.555)))*.65, g=.26+.34*(r.y*.5+.5)+.12*smoothstep(-.2,.9,r.x*r.y); return g+a+b; }
void main(){ vec2 u=vec2(mix(vUv.x,1.-vUv.x,flipU),vUv.y); vec4 t=hasMap>.5?texture2D(map,u):vec4(col,1.); if(t.a<.02) discard; vec3 m=hasMask>.5?texture2D(mask,u).rgb:vec3(0.);
  vec3 n=normalize(vN); if(dot(n,vP)>0.) n=-n; if(nk>0.){ vec3 q=texture2D(nmap,u*vec2(nrep,nrep*1.43)).xyz*2.-1.; vec3 tx=normalize(vT-n*dot(vT,n)), b=cross(n,tx); n=normalize(n+(tx*q.x+b*q.y)*nk*(1.-m.g*.6)); }
  vec3 v=normalize(-vP), r=reflect(-v,n); float d=.70+.37*max(dot(n,vec3(-.348,.448,.823)),0.), e=env(r), f=pow(1.-max(dot(n,v),0.),3.);
  vec3 c=t.rgb*mix(d,1.,flat_), hl=vec3(max(e-.5,0.));
  c+=hl*gloss*(.35+f); c+=hl*m.r*(.38+f*.7); c+=m.r*.035*smoothstep(.0,1.,sin((u.x*1.3+u.y)*9.)*.5+.5);
  float w=max(met,m.g); if(w>.01){ float q=vO.x*.9+vO.y*.55+r.x*3.2+r.y*1.4; e+=.17*sin(q*2.1+.6)+.13*sin(q*4.7)+.06*sin(q*11.); c=mix(c,mix(t.rgb*(.42+.78*e),vec3(1.,.985,.95),smoothstep(.78,1.25,e)*.75),w); }
  if(m.b>.02){ float h=(u.x*1.7+u.y*2.3)+dot(n,v)*3.+r.x*1.6; vec3 p=.5+.5*cos(6.283*(h+vec3(0.,.33,.67))); float l=dot(c,vec3(.3,.59,.11)); c+=(p-.42)*m.b*(.05+.13*smoothstep(.1,.8,l))+hl*m.b*.3; }
  if(shA>0.){ float k=vO.x-shX; c*=1.-shA*(k<0.?exp(k*5.):exp(-k*2.2)); }
  gl_FragColor=vec4(c*dim,t.a*op); }`;
const blankT=(()=>{ const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1,T.RGBAFormat); t.needsUpdate=true; return t; })();
const M=(o={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:o.tr!==false,side:o.side||T.FrontSide,depthWrite:true,uniforms:{map:{value:o.map||blankT},mask:{value:o.mask||blankT},nmap:{value:o.nmap||blankT},col:{value:new T.Color(o.col||"#ffffff")},hasMap:{value:o.map?1:0},hasMask:{value:o.mask?1:0},nk:{value:o.nk||0},nrep:{value:o.nrep||4},gloss:{value:o.gloss||0},met:{value:o.met||0},flipU:{value:0},op:{value:1},shA:{value:0},shX:{value:0},dim:{value:1},flat_:{value:o.flat||0}}});
const setTex=(m,x)=>{ const u=m.uniforms; if(!x){ u.hasMap.value=u.hasMask.value=0; return; } u.map.value=x.t; u.hasMap.value=1; u.mask.value=x.m||blankT; u.hasMask.value=x.m?1:0; };

/* 封面的觸感：皮革的皺、布的織紋、PP 的細磨砂 */
const NM={}; function normTex(k){ if(NM[k]) return NM[k]; const N=256, h=new Float32Array(N*N); let s=9; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  if(k==="lea"){ const G=22, P=[]; for(let j=0;j<G;j++) for(let i=0;i<G;i++) P.push([(i+R())/G*N,(j+R())/G*N]); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const gi=Math.floor(x/N*G), gj=Math.floor(y/N*G); let a=1e9,b=1e9; for(let q=-1;q<2;q++) for(let p=-1;p<2;p++){ const o=P[((gj+q+G)%G)*G+(gi+p+G)%G]; let dx=Math.abs(o[0]-x), dy=Math.abs(o[1]-y); dx=Math.min(dx,N-dx); dy=Math.min(dy,N-dy); const d=dx*dx+dy*dy; if(d<a){ b=a; a=d; } else if(d<b) b=d; } h[y*N+x]=Math.min(1,(Math.sqrt(b)-Math.sqrt(a))/4.5)*3.2+R()*.25; } }
  else if(k==="lin") for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=(x>>2)+(y>>2)&1, a=Math.sin((x%4+.5)/4*Math.PI), b=Math.sin((y%4+.5)/4*Math.PI); h[y*N+x]=(c?a*1.6:b*1.6)+R()*.5; }
  else for(let i=0;i<N*N;i++) h[i]=R()*(k==="glo"?.02:.35);
  const c=document.createElement("canvas"); c.width=c.height=N; const x=c.getContext("2d"), d=x.createImageData(N,N); for(let y=0;y<N;y++) for(let q=0;q<N;q++){ const g=(a,b)=>h[((b+N)%N)*N+(a+N)%N], nx=(g(q-1,y)-g(q+1,y))*.5, ny=(g(q,y+1)-g(q,y-1))*.5, l=1/Math.hypot(nx,ny,1), i=(y*N+q)*4; d.data[i]=128+nx*l*127; d.data[i+1]=128+ny*l*127; d.data[i+2]=128+l*127; d.data[i+3]=255; } x.putImageData(d,0,0);
  const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; return NM[k]=t; }

/* ---------- 圖片 ---------- */
const IMG=new Map(); function img(u,cb){ let o=IMG.get(u); if(!o){ o={i:new Image(),ok:0,w:[]}; if(/^https?:/.test(u)&&u.indexOf(location.origin)) o.i.crossOrigin="anonymous"; o.i.onload=()=>{ o.ok=1; o.w.splice(0).forEach(f=>f()); }; o.i.onerror=()=>{ o.ok=-1; o.w.splice(0).forEach(f=>f()); }; o.i.src=u; IMG.set(u,o); if(IMG.size>160) IMG.delete(IMG.keys().next().value); } if(o.ok===1) return o.i; if(!o.ok&&cb&&!o.w.includes(cb)) o.w.push(cb); return null; }
const svgU=s=>{ const v=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s)||[0,100,100], k=360/v[1]; return {u:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.replace("<svg",`<svg ${/xmlns=/.test(s)?"":'xmlns="http://www.w3.org/2000/svg" '}width="${Math.round(v[1]*k)}" height="${Math.round(v[2]*k)}"`)),a:v[2]/v[1]}; };
const rr=(x,a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
const cover=(x,i,a,b,w,h)=>{ const k=Math.max(w/i.naturalWidth,h/i.naturalHeight), q=w/k, z=h/k; x.drawImage(i,(i.naturalWidth-q)/2,(i.naturalHeight-z)/2,q,z,a,b,w,h); };
const FN='"PingFang TC","Noto Sans TC","Helvetica Neue",sans-serif';

/* ---------- 內頁 ---------- */
const COLW=.578, ROWH=.905, X0=.23, Y0=(PH-ROWH*3)/2, CDW=.535, CDH=CDW*85/55;
const slotRect=(i,bk)=>{ const c=i%3, r=Math.floor(i/3), x=bk?PW-X0-COLW*(c+1):X0+COLW*c; return [x,Y0+ROWH*r]; };   /* bk：從背面看，左右相反 */
function drawCard(x,cid,c,back,a,b,w,h,cb){ const o=parseIt(cid), r=w*.045; if(!o) return; const g=groupOf(o.a.gid)||{name:"",g:0}, m=MEMBERS[o.p.mid], C=GRADS[((m?m.g:g.g)||0)%GRADS.length], u=back?pcImg(o.a,o.p,"b")||PCI[`ib|${o.a.id}|${o.it.id}`]:pcImg(o.a,o.p,"f"), im=u&&img(u,cb);
  x.save(); x.shadowColor="rgba(40,30,60,.28)"; x.shadowBlur=w*.03; x.shadowOffsetY=w*.012; rr(x,a,b,w,h,r); x.fillStyle="#f3f1f6"; x.fill(); x.restore(); x.save(); rr(x,a,b,w,h,r); x.clip();
  if(im) cover(x,im,a,b,w,h); else if(!u||IMG.get(u)&&IMG.get(u).ok<0){ const q=x.createLinearGradient(a,b,a+w,b+h); q.addColorStop(0,back?"#ece9f2":C[0]); q.addColorStop(1,back?"#dcd7e6":C[1]); x.fillStyle=q; x.fillRect(a,b,w,h); x.fillStyle=back?"#8f88a0":"#fff"; x.textAlign="center"; x.font=`700 ${w*.13}px ${FN}`; x.fillText(back?g.name:m?m.name:g.name,a+w/2,b+h*.53,w*.86); }
  if(o.a.fm&&!back){ x.font=`700 ${w*.06}px ${FN}`; x.fillStyle="rgba(255,255,255,.9)"; x.textAlign="right"; x.fillText("FAN MADE",a+w*.94,b+h*.965); }
  if(c&&!back) try{ const k=condOf(c), D=k.d||[], q=(k.lv||k.sl)&&D.length&&c.id?condOvQ(k,c.id):null; if(q&&q.u){ const i=img(q.u,cb); if(i) x.drawImage(i,a,b,w,h); } }catch(e){}
  x.restore(); if(c&&!back) try{ const k=condOf(c); if(k.sl&&!k.out){ rr(x,a-w*.014,b-w*.014,w*1.028,h+w*.028,r*1.2); x.lineWidth=w*.012; x.strokeStyle="rgba(255,255,255,.85)"; x.stroke(); x.lineWidth=w*.005; x.strokeStyle="rgba(120,110,150,.35)"; x.stroke(); } }catch(e){} }
const holoOf=(cid)=>{ const o=parseIt(cid); if(!o) return 0; const f=typeof fxOf==="function"?fxOf(o.p):""; return f==="holo"?1:f==="pearl"?.6:0; };
function drawDeco(x,k,s,cb){ bdcGet(k).slice().sort((a,b)=>(a.z||0)-(b.z||0)).forEach(d=>{ const w=bdcW(d.t)*(d.s||1)/100*PW*s; x.save(); x.translate(d.x/100*PW*s,(d.y/100*PH+PAD)*s); x.rotate((d.r||0)*Math.PI/180); x.shadowColor="rgba(30,20,50,.3)"; x.shadowBlur=s*.02; x.shadowOffsetY=s*.008; const t=String(d.t);
    if(t.indexOf("pc:")===0){ const h=w*92/61; x.fillStyle="#fff"; rr(x,-w/2,-h/2,w,h,w*.05); x.fill(); drawCard(x,t.slice(3),null,false,-w*.46,-h*.47,w*.92,h*.94,cb); }
    else if(t.indexOf("ph:")===0){ const u=bdcPhGet()[t.slice(3)], i=u&&img(u,cb); if(i){ const iw=w*.88, ih=iw*i.naturalHeight/i.naturalWidth, h=ih+w*.24; x.fillStyle="#fdfcf9"; x.fillRect(-w/2,-h/2,w,h); x.shadowColor="transparent"; x.drawImage(i,-iw/2,-h/2+w*.06,iw,ih); } }
    else { const q=typeof BDC_IM!=="undefined"&&BDC_IM[t]||svgU(bdcSvg(t)), i=img(q.u,cb); if(i) x.drawImage(i,-w/2,-w*q.a/2,w,w*q.a); } x.restore(); }); }
function drawPage(e){ const {b,pg,sd,c,m}=e, s=PX, x=c.getContext("2d"), y=m.getContext("2d"), q=.25, bk=sd==="b", cb=()=>{ if(e.dead||e.tm) return; e.tm=setTimeout(()=>{ e.tm=0; if(!e.dead){ drawPage(e); need=2; } },40); };
  x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); y.setTransform(1,0,0,1,0,0); y.fillStyle="#000"; y.fillRect(0,0,m.width,m.height); const W=PW*s, H=PH*s, P=PAD*s, tint=e.tint; const ox=bk?P:0; x.translate(ox,0); y.scale(q,q); y.translate(ox,0);
  /* 紙 */
  x.save(); x.beginPath(); { const r=s*.05, L=bk?r:s*.02, R=bk?s*.02:r; x.moveTo(L,P); x.arcTo(W,P,W,P+H,R); x.arcTo(W,P+H,0,P+H,R); x.arcTo(0,P+H,0,P,L); x.arcTo(0,P,W,P,L); x.closePath(); } const pg0=x.createLinearGradient(bk?W:0,0,bk?0:W,0); pg0.addColorStop(0,blend(tint,"#d9d5e2",.72)); pg0.addColorStop(.09,blend(tint,"#ffffff",.86)); pg0.addColorStop(1,blend(tint,"#ffffff",.82)); x.fillStyle=pg0; x.fill(); x.clip();
  x.fillStyle="rgba(255,255,255,.4)"; x.fillRect(bk?W-X0*s*.86:0,P,X0*s*.86,H);
  HOLE.forEach(h=>{ const hx=(bk?W-.115*s:.115*s), hy=P+(PH/2-h)*s; x.beginPath(); x.arc(hx,hy,s*.042,0,7); x.fillStyle="rgba(60,48,84,.2)"; x.fill(); x.beginPath(); x.arc(hx,hy+s*.006,s*.036,0,7); x.fillStyle="rgba(60,48,84,.3)"; x.fill(); }); x.restore();
  for(let i=0;i<9;i++){ const z=pg.sl[i], [px,py]=slotRect(i,bk), X=px*s, Y=P+py*s, w=COLW*s, h=ROWH*s, pd=s*.007;
    /* 袋子：熱壓線、上緣開口 */
    x.save(); rr(x,X+pd,Y+pd,w-pd*2,h-pd*2,s*.018); x.fillStyle=z&&!z.e?"rgba(255,255,255,.32)":"rgba(255,255,255,.5)"; x.fill(); x.lineWidth=s*.0055; x.strokeStyle=blend(tint,"#8a82a0",.7).replace("rgb","rgba").replace(")",",.34)"); x.stroke(); x.lineWidth=s*.003; x.strokeStyle="rgba(255,255,255,.95)"; rr(x,X+pd*1.8,Y+pd*1.8,w-pd*3.6,h-pd*3.6,s*.015); x.stroke(); x.restore();
    y.fillStyle="#f00"; y.fillRect(X+pd,Y+pd,w-pd*2,h-pd*2);
    const cx=X+(w-CDW*s)/2, cy=Y+(h-CDH*s)*.62, cw=CDW*s, ch=CDH*s;
    if(z&&!z.e&&e.gone!==i){ drawCard(x,z.cid,z.c,bk,cx,cy,cw,ch,cb); const ho=!bk&&holoOf(z.cid); if(ho){ y.globalCompositeOperation="lighter"; y.fillStyle=`rgb(0,0,${Math.round(ho*255)})`; y.fillRect(cx,cy,cw,ch); y.globalCompositeOperation="source-over"; }
      if(z.mg&&!bk){ const t="×"+z.mg; x.font=`700 ${s*.062}px ${FN}`; const tw=x.measureText(t).width+s*.05; rr(x,cx+cw-tw-s*.018,cy+ch-s*.108,tw,s*.09,s*.045); x.fillStyle="rgba(24,18,36,.78)"; x.fill(); x.fillStyle="#fff"; x.textAlign="center"; x.fillText(t,cx+cw-tw/2-s*.018,cy+ch-s*.042); } }
    else if(z&&z.e&&!bk){ x.fillStyle=blend(tint,"#6d6585",.72); x.textAlign="center"; x.font=`600 ${s*.072}px ${FN}`; x.fillText(z.nm,X+w/2,Y+h/2+s*.02,w*.84); }
    /* 開口那一條光 */
    x.fillStyle="rgba(255,255,255,.75)"; x.fillRect(X+pd*2,Y+s*.03,w-pd*4,s*.0035); x.fillStyle="rgba(60,48,84,.12)"; x.fillRect(X+pd*2,Y+s*.0345,w-pd*4,s*.004); }
  if(!e.nod) drawDeco(x,bdcKey(b,pg,sd),s,cb);
  e.t.needsUpdate=true; e.mt.needsUpdate=true; need=2; }
const PC=new Map(); const pkey=(b,n,sd)=>`${b.gid}|${n}|${sd}`;
const cvs=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; };
function pageTex(b,P,n,sd){ if(n<0||n>=P.length) return null; const k=pkey(b,n,sd); let e=PC.get(k); if(e){ PC.delete(k); PC.set(k,e); return e; } const w=Math.round((PW+PAD)*PX), h=Math.round((PH+PAD*2)*PX);
  if(PC.size>=(old?6:8)){ const [k0,o]=PC.entries().next().value; PC.delete(k0); e=o; e.dead=1; clearTimeout(e.tm); e=Object.assign({},e,{dead:0,tm:0}); } else { const c=cvs(w,h), m=cvs(w>>2,h>>2), t=new T.CanvasTexture(c), mt=new T.CanvasTexture(m); t.anisotropy=mt.anisotropy=4; e={c,m,t,mt}; }
  e.x={t:e.t,m:e.mt}; Object.assign(e,{b,pg:P[n],sd,gone:-1,nod:0,tint:cfg(b).tint}); PC.set(k,e); drawPage(e); return e; }
const pagesDirty=()=>{ PC.forEach(e=>{ e.dead=1; clearTimeout(e.tm); e.t.dispose(); e.mt.dispose(); }); PC.clear(); };

/* ---------- 封面 ---------- */
function cfg(b){ const K=bndCol(b), cf=bndCfg(b.gid), C=GRADS[(b.g.g||0)%GRADS.length], pp=cf.mat==="pp"||cf.mat==="glo", col=toHex(cf.col||(pp?blend(C[0],"#efeaf4",.42):K.lea)), F=BND_FOIL[cf.foil]||BND_FOIL.g; return {cf,col,sp:toHex(cf.sp||col),F,tint:toHex(blend(col,"#ffffff",bndLum(col)<.35?.55:.15)),lt:bndLum(col)>.6}; }
const CC2=new Map();
function coverTex(b,force){ const k=b.gid, sig=JSON.stringify([bndCfg(k),b.have,b.tot,(bndUpGet(k)||"").length]); let e=CC2.get(k); if(e&&e.sig===sig&&!force) return e; const s=old?300:420; if(!e){ const c=cvs(Math.round(CW*s),Math.round(CH*s)), m=cvs(c.width>>1,c.height>>1); e={c,m,t:new T.CanvasTexture(c),mt:new T.CanvasTexture(m)}; e.t.anisotropy=4; CC2.set(k,e); if(CC2.size>9){ const [k0,o]=CC2.entries().next().value; CC2.delete(k0); o.t.dispose(); o.mt.dispose(); o.dead=1; } } e.sig=sig; e.x={t:e.t,m:e.mt}; e.b=b; drawCover(e,s); return e; }
function drawCover(e,s){ const b=e.b, {cf,col,F,lt}=cfg(b), x=e.c.getContext("2d"), y=e.m.getContext("2d"), W=CW*s, H=CH*s, cb=()=>{ if(!e.dead&&!e.tm) e.tm=setTimeout(()=>{ e.tm=0; drawCover(e,s); },40); };
  const up=cf.st==="up"?bndUpGet(b.gid):"", pic=cf.st==="pic"?((cf.pic&&getCards()[cf.pic]&&(o=>o?pcImg(o.a,o.p,"f"):"")(parseIt(cf.pic)))||bndCoverImg(b)):"", u=up||pic, im=u&&img(u,cb);
  x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.shadowColor="transparent"; x.fillStyle=col; x.fillRect(0,0,W,H); y.setTransform(.5,0,0,.5,0,0); y.fillStyle="#000"; y.fillRect(0,0,W,H);
  const pp=cf.mat==="pp"; if(im){ cover(x,im,0,0,W,H); if(pp){ x.fillStyle=blend(col,"#ffffff",.6).replace("rgb","rgba").replace(")",",.2)"); x.fillRect(0,0,W,H); } } else if(pp){ /* 半透明 PP：隱約看得到裡面的紙 */ const g=x.createLinearGradient(0,0,W*.7,H); g.addColorStop(0,blend(col,"#ffffff",.34)); g.addColorStop(.5,blend(col,"#ffffff",.06)); g.addColorStop(1,blend(col,"#1a1030",.1)); x.fillStyle=g; x.fillRect(0,0,W,H); inner(x,b,W,H,cb); }
  /* 書背壓線 */
  x.fillStyle="rgba(0,0,0,.13)"; x.fillRect(W*.085,0,s*.012,H); x.fillStyle="rgba(255,255,255,.2)"; x.fillRect(W*.085+s*.012,0,s*.007,H);
  if(cf.sti&&!im&&(cf.mat==="lea"||cf.mat==="lin")){ x.setLineDash([s*.034,s*.022]); x.lineWidth=s*.009; x.strokeStyle=F[1]; x.globalAlpha=.75; rr(x,W*.13,H*.035,W*.83,H*.93,s*.05); x.stroke(); x.setLineDash([]); x.globalAlpha=1; }
  const foil=(f,p)=>{ f(x); y.save(); y.globalCompositeOperation="source-over"; f(y,p); y.restore(); };
  if(cf.nm){ const nm=String(cf.txt||b.g.name), tc=cf.tc==="w"?"#ffffff":cf.tc==="k"?"#1b1517":"", fo=!tc, fam=BND_FONT[cf.font]||BND_FONT.serif, cx=W*.55; let fs=W*.125; x.font=`600 ${fs}px ${fam}`; const w0=x.measureText(nm).width*1.12; if(w0>W*.74) fs*=W*.74/w0; const yy=H*({t:.2,m:.46,b:.8}[cf.tpos]||.46)+(im&&cf.tpos==="m"?H*.02:0);
    const wr=(q,color)=>{ q.font=`600 ${fs}px ${fam}`; q.textAlign="center"; q.fillStyle=color; try{ q.letterSpacing=fs*.08+"px"; }catch(_){} q.fillText(nm,cx,yy,W*.8); try{ q.letterSpacing="0px"; }catch(_){} };
    if(im){ x.save(); x.shadowColor="rgba(0,0,0,.45)"; x.shadowBlur=s*.05; wr(x,tc||F[0]); x.restore(); } else { x.save(); if(pp){ x.shadowColor="rgba(255,255,255,.95)"; x.shadowBlur=s*.09; wr(x,"rgba(255,255,255,.9)"); wr(x,"rgba(255,255,255,.9)"); x.shadowColor="transparent"; } x.globalAlpha=.35; x.translate(0,s*.006); wr(x,lt?"#ffffff":"#000000"); x.restore(); wr(x,tc||F[1]); }
    if(fo) wr(y,"#0f0"); if(!im&&!pp){ x.fillStyle=lt?blend(col,"#1c1230",.62):"rgba(255,255,255,.72)"; x.textAlign="center"; x.font=`600 ${W*.052}px ${FN}`; x.fillText(b.have>=b.tot?"全部收齊":`${b.have}／${b.tot}`,cx,H*.93); } }
  (cf.stk||[]).forEach(k=>{ const w=k.s/100*W, c=k.c==="f"?F[1]:BND_SC[k.c]||F[1], sv=`<svg viewBox="0 0 24 24" style="fill:${c};color:${c}">${BND_STK[k.k]||""}</svg>`, i=img(svgU(sv).u,cb); if(!i) return; const at=q=>{ q.save(); q.translate(k.x/100*W,k.y/100*H); q.rotate((k.r||0)*Math.PI/180); }; at(x); x.shadowColor="rgba(0,0,0,.3)"; x.shadowBlur=s*.02; x.shadowOffsetY=s*.008; x.drawImage(i,-w/2,-w/2,w,w); x.restore(); if(k.c==="f"){ const g=img(svgU(sv.split(c).join("#00ff00")).u,cb); if(g){ at(y); y.drawImage(g,-w/2,-w/2,w,w); y.restore(); } } });
  e.t.needsUpdate=e.mt.needsUpdate=true; need=2; }

/* 半透明封面底下隱約透出第一頁的小卡：縮得很小再放大，就是霧面的樣子（iPhone 的 canvas 沒有模糊濾鏡） */
function inner(x,b,W,H,cb){ const P=bndPages(b)[0]; x.save(); x.fillStyle="rgba(255,255,255,.3)"; rr(x,W*.12,H*.032,W*.845,H*.936,W*.02); x.fill(); if(P){ const c=cvs(30,43), y=c.getContext("2d"); let n=0; y.imageSmoothingQuality="high"; P.sl.forEach((z,i)=>{ if(!z||z.e) return; const o=parseIt(z.cid), u=o&&pcImg(o.a,o.p,"f"), im=u&&img(u,cb); if(!im) return; n++; cover(y,im,1+i%3*9.7,1+Math.floor(i/3)*14,8.8,13); }); if(n){ x.globalAlpha=.34; x.imageSmoothingEnabled=true; x.imageSmoothingQuality="high"; x.drawImage(c,W*.17,H*.05,W*.76,H*.9); } } x.restore(); }

/* ---------- 書 ---------- */
const plateShape=(w,h,r)=>{ const s=new T.Shape(); s.moveTo(0,-h/2); s.lineTo(w-r,-h/2); s.quadraticCurveTo(w,-h/2,w,-h/2+r); s.lineTo(w,h/2-r); s.quadraticCurveTo(w,h/2,w-r,h/2); s.lineTo(0,h/2); s.closePath(); return s; };
let G=null; function geos(){ if(G) return G; const sh=plateShape(CW,CH,.09), body=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:10}), face=new T.ShapeGeometry(sh,10); { const p=face.attributes.position, u=face.attributes.uv; for(let i=0;i<p.count;i++) u.setXY(i,p.getX(i)/CW,p.getY(i)/CH+.5); }
  const ring=new T.TorusGeometry(.115,.017,10,36,Math.PI*2); return G={body,face,ring,box:new T.BoxGeometry(1,1,1),plane:new T.PlaneGeometry(1,1)}; }
const edgeTex=(()=>{ let t; return ()=>{ if(t) return t; const c=cvs(64,8), x=c.getContext("2d"); for(let i=0;i<64;i++){ x.fillStyle=i%4<1?"#cfc9da":i%4<2?"#e6e1ee":"#f8f6fb"; x.fillRect(i,0,1,8); } t=new T.CanvasTexture(c); return t; }; })();
function mkBook(b){ const g=geos(), q=new T.Group(), inn=new T.Group(), C=cfg(b), mat=C.cf.mat, nk={lea:.55,lin:.5,pp:.09,glo:0}[mat]||0, gl={lea:.22,lin:.04,pp:.55,glo:1}[mat], o={g:q,inn,b,T:.26,k:0};
  const cm=()=>M({col:C.col,nmap:normTex(mat),nk,nrep:5,gloss:gl,tr:false}); o.mats=[]; const add=(ge,m,p)=>{ const x=new T.Mesh(ge,m); (p||inn).add(x); o.mats.push(m); return x; };
  o.back=add(g.body,cm()); o.spine=add(g.box,M({col:C.sp,nmap:normTex(mat),nk,nrep:3,gloss:gl,tr:false})); o.front=new T.Group(); inn.add(o.front); add(g.body,cm(),o.front); const ct=coverTex(b); o.fm=M({map:ct.x.t,mask:ct.x.m,nmap:normTex(mat),nk,nrep:5,gloss:gl}); const fc=add(g.face,o.fm,o.front); fc.position.z=.0275; o.face=fc;
  o.stk=add(g.box,M({map:edgeTex(),tr:false})); const mm=M({col:C.F[1],met:1,tr:false}); o.rings=HOLE.map(h=>{ const r=add(g.ring,mm); r.rotation.x=Math.PI/2; r.position.set(0,h,.09); return r; });
  if(C.cf.cn) [1,-1].forEach(y=>{ const s=new T.Shape(); s.moveTo(CW+.012,y*(CH/2+.012)); s.lineTo(CW-.2,y*(CH/2+.012)); s.lineTo(CW+.012,y*(CH/2-.2)); s.closePath(); const x=add(new T.ExtrudeGeometry(s,{depth:.042,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),M({col:C.F[1],met:1,tr:false,side:T.DoubleSide}),o.front); x.position.z=-.008; x.userData.own=1; });
  if(C.cf.band){ o.band=add(g.box,M({col:mat==="pp"||mat==="glo"?toHex(blend(C.col,"#1c1230",.55)):"#17131c",gloss:.15,tr:false}),o.front); o.band.scale.set(.05,CH+.03,.012); o.band.position.set(CW*.89,0,.034); }
  o.sh=new T.Mesh(g.plane,shMat()); inn.add(o.sh); q.add(inn); inn.position.x=-CW/2; pose(o,0,1); return o; }
let _sm; const shMat=()=>{ if(!_sm){ const c=cvs(128,160), x=c.getContext("2d"); x.filter="none"; for(let i=0;i<26;i++){ x.fillStyle="rgba(40,22,80,.016)"; rr(x,2+i*1.15,2+i*1.15,124-i*2.3,156-i*2.3,Math.max(4,26-i*.8)); x.fill(); } _sm=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}); } return _sm; };
/* k=0 闔上、1 攤平。書背先倒、封面再翻過去 */
function pose(o,k,first){ o.k=k; const A=Math.PI/2*(1+ez(k)), th=o.T, bx=-.05+SP*Math.cos(A)*(th/SP+(1-th/SP)*ez(k)), bz=SP*Math.sin(A)*(th/SP), an=Math.PI*ez(k); o.back.position.set(-.05,0,0); o.front.position.set(bx,0,bz); o.front.rotation.y=-an; o.spine.position.set((bx-.05)/2-.008*(1-k),0,bz/2+.012); o.spine.scale.set(Math.max(.022,Math.hypot(bx+.05,bz)),CH+.012,.026); o.spine.rotation.y=-Math.atan2(bz,bx+.05); o.stk.visible=k<.02; const d=th-.05; o.stk.scale.set(PW-.02,PH-.02,d); o.stk.position.set(PW/2,0,.03+d/2); o.rings.forEach(r=>{ r.visible=k>.3; r.position.z=.09; }); if(o.band) o.band.visible=k<.6; { const L=Math.max(0,-Math.cos(an))*(CW+.3), w=CW+L; o.sh.scale.set(w*1.13+.18,CH*1.17,1); o.sh.position.set(CW/2-.05-L/2,-.11,-.1); } }
const freeBook=o=>{ if(!o) return; o.g.parent&&o.g.parent.remove(o.g); o.g.traverse(m=>{ if(m.isMesh&&m.userData.own) m.geometry.dispose(); }); o.mats.forEach(m=>m.dispose()); };

/* ---------- 會彎的紙 ---------- */
function pageGeo(){ const n=(NX+1)*(NY+1), g=new T.BufferGeometry(), p=new Float32Array(n*3), N=new Float32Array(n*3), u=new Float32Array(n*2), ix=[]; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const q=j*(NX+1)+i; u[q*2]=i/NX; u[q*2+1]=j/NY; if(i<NX&&j<NY) ix.push(q,q+1,q+NX+1,q+1,q+NX+2,q+NX+1); } g.setAttribute("position",new T.BufferAttribute(p,3)); g.setAttribute("normal",new T.BufferAttribute(N,3)); g.setAttribute("uv",new T.BufferAttribute(u,2)); g.setIndex(ix); g.boundingSphere=new T.Sphere(new T.Vector3(),9); return g; }
/* p=0 在右、1 在左；ld>0 外側先動（手拉著），<0 外側拖在後面（空氣阻力）；gy 手抓的高度 */
function bend(g,p,ld,gy,z0){ const P=g.attributes.position.array, N=g.attributes.normal.array, W=PW+PAD, win=4*p*(1-p); let ex=0; for(let j=0;j<=NY;j++){ const y=-PH/2-PAD+j/NY*(PH+PAD*2), tw=(y/PH-gy)*(ld>0?1:-1)*.22*win; let x=0,z=0; for(let i=0;i<=NX;i++){ const s=i/NX, a=Math.PI*cl(p+(ld*(s-.42)*1.1+(gy>0?tw:-tw)*s*Math.sign(gy||1))*win,0,1), q=(j*(NX+1)+i)*3; if(i){ x+=Math.cos(a)*W/NX; z+=Math.sin(a)*W/NX; } P[q]=x; P[q+1]=y; P[q+2]=z0+z; N[q]=-Math.sin(a); N[q+1]=0; N[q+2]=Math.cos(a); } if(j===NY>>1) ex=x; } g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true; return ex; }

/* ---------- 場景 ---------- */
let re,sc,cam,cv,host,raf=0,need=2,dead=true,B=[],books=new Map(),x=0,mode="shelf",cur=null,pgs=null,F=null,anim=[],W=1,H=1,VW=1,VH=1,view={x:0,y:0,s:1,rx:0,ry:0},spread=false,grab=null,lost=0,pull=null,zoom=1,panX=0,panY=0,pv=PW/2;
const D=10, FOV=30;
function tw(ms,f,done){ const o={t:performance.now(),ms,f,done}; anim.push(o); need=2; return o; }
function size(){ if(!cv||!cv.parentNode) return; const h=cv.parentNode; W=h.clientWidth||393; H=h.clientHeight||700; re.setPixelRatio(Math.min(old?1.5:2.5,devicePixelRatio||1)); re.setSize(W,H,false); cam.aspect=W/H; cam.updateProjectionMatrix(); VH=2*D*Math.tan(FOV*Math.PI/360); VW=VH*W/H; need=2; }
function boot(){ cv=document.createElement("canvas"); cv.className="bk-cv"; re=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); re.setClearColor(0,0); sc=new T.Scene(); cam=new T.PerspectiveCamera(FOV,1,.5,40); cam.position.z=D; dead=false; cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); destroy(); setTimeout(()=>{ const h=document.getElementById("bkHost"); if(h) mount(h); },300); }); bind(); raf=requestAnimationFrame(loop); }
function destroy(){ if(dead) return; dead=true; cancelAnimationFrame(raf); books.forEach(freeBook); books.clear(); pagesDirty(); CC2.forEach(e=>{ e.dead=1; e.t.dispose(); e.mt.dispose(); }); CC2.clear(); for(const k in NM){ NM[k].dispose(); delete NM[k]; } pgs=null; F=null; cur=null; pull=null; anim=[]; mode="shelf"; document.body.classList.remove("bk-open"); const g=re; re=null; try{ g.dispose(); g.forceContextLoss&&g.forceContextLoss(); }catch(e){} if(cv) cv.remove(); cv=null; }
function loop(){ if(dead) return; raf=requestAnimationFrame(loop); if(document.hidden) return; if(!cv.isConnected){ if(++lost>90) destroy(); return; } lost=0; const n=performance.now(); if(anim.length){ need=2; anim=anim.filter(a=>{ const k=Math.min(1,(n-a.t)/a.ms); a.f(k); if(k>=1&&a.done) (a.end=1); return k<1; }).concat([]); } step.q&&step.q.splice(0).forEach(f=>f()); if(F) flipTick(n); if(need<=0) return; need--; re.render(sc,cam); }
const step={q:[]};
const run=(ms,f)=>new Promise(r=>tw(ms,k=>{ f(k); if(k>=1) step.q.push(r); }));

/* 書櫃 */
const shTop=()=>H<700?172:180, shBot=()=>H<700?176:196, shS=()=>Math.min(.66*VW/CW,(H-shTop()-shBot())/H*VH/(CH*1.03)), shStep=()=>shS()*CW*1.16, shY=()=>(shBot()-shTop())/2/H*VH, edS=()=>Math.min(1,(H*.5-104)/H*VH/(CH*shS())), edY=()=>mode==="edit"?VH*(.5-(62+(H*.5-62)/2)/H):shY();
function shelfPose(){ const s=shS(), st=shStep(); B.forEach((b,i)=>{ const c=i-x/1, a=Math.abs(c); let o=books.get(b.gid); if(a>2.2){ if(o&&o!==cur) o.g.visible=false; return; } if(!o){ o=mkBook(b); sc.add(o.g); books.set(b.gid,o); } if(o===cur&&mode!=="shelf"&&mode!=="edit") return; o.g.visible=!(mode==="edit"&&a>.5); const k=Math.min(1,a), z=s*(1-.2*k)*(mode==="edit"?edS():1); o.g.scale.set(z,z,z); o.g.position.set(c*st*(1-.05*a),edY(),-k*.5); o.g.rotation.set(0,(mode==="edit"?0:.3)-cl(c,-1.4,1.4)*.5,0); }); need=2; }
function goShelf(i){ const x0=x, x1=cl(i,0,B.length-1); ui.bdI=x1; meta(); tw(420,k=>{ x=mix(x0,x1,ezO(k)); shelfPose(); }); }
function meta(){ const b=B[ui.bdI|0], m=document.getElementById("bdMeta"); if(b&&m) m.innerHTML=`<b>${esc(b.g.name)}</b><small>${b.have>=b.tot?`全部 ${b.tot} 張都收齊了`:`收集 ${b.have}／${b.tot}`}</small>`; }

/* 打開後的鏡頭：單頁把右頁放到最大，攤開兩頁都看得到 */
function vTo(){ const top=mode==="stick"?112:64, bot=mode==="stick"?212:92, ah=(H-top-bot)/H*VH, y=((bot-top)/2)/H*VH; if(spread){ const s=Math.min(VW/(PW*2+.75),ah/CH); return {x:.2*s,y,s,rx:0,ry:0}; } const s=Math.min(VW/(PW+.2),ah/(PH+.12)); return {x:-(PW/2)*s,y,s,rx:0,ry:0}; }
function setView(v){ view=v; if(!cur) return; const s=v.s*zoom; cur.g.scale.set(s,s,s); cur.g.position.set((v.x+pv*v.s)*zoom+panX,v.y+panY,0); cur.g.rotation.set(v.rx,v.ry,0); cur.inn.position.x=-pv; need=2; }
const viewGo=(ms=460)=>{ const a=Object.assign({},view), b=vTo(), z0=zoom, px=panX, py=panY, q0=pv, q1=spread?-.2:PW/2; return run(ms,k=>{ const e=ez(k); zoom=mix(z0,1,e); pv=mix(q0,q1,e); panX=mix(px,0,e); panY=mix(py,0,e); setView({x:mix(a.x,b.x,e),y:mix(a.y,b.y,e),s:mix(a.s,b.s,e),rx:mix(a.rx,b.rx,e),ry:mix(a.ry,b.ry,e)}); }).then(()=>place()); };
const pages=()=>cur?bndPages(cur.b):[];
function mkPages(){ const mk=()=>({f:M({side:T.FrontSide}),b:M({side:T.BackSide})}), S=()=>{ const g=pageGeo(), m=mk(), q=new T.Group(); m.b.uniforms.flipU.value=1; q.add(new T.Mesh(g,m.f),new T.Mesh(g,m.b)); cur.inn.add(q); return {g,m,q}; }; pgs={R:S(),L:S(),F:S()}; const e=()=>{ const m=new T.Mesh(geos().box,M({map:edgeTex(),tr:false})); cur.inn.add(m); return m; }; pgs.sr=e(); pgs.sl=e(); pgs.F.q.visible=false; bend(pgs.R.g,0,0,0,.075); bend(pgs.L.g,1,0,0,.075); [pgs.L,pgs.R,pgs.F].forEach((p,i)=>p.q.children.forEach(m=>{ m.renderOrder=3+i; })); }
function freePages(){ if(!pgs) return; [pgs.R,pgs.L,pgs.F].forEach(p=>{ p.g.dispose(); p.m.f.dispose(); p.m.b.dispose(); p.q.parent&&p.q.parent.remove(p.q); }); [pgs.sr,pgs.sl].forEach(m=>{ m.material.dispose(); m.parent&&m.parent.remove(m); }); pgs=null; }
function lay(){ const P=pages(), i=ui.bdP=cl(ui.bdP|0,0,P.length-1), b=cur.b, tx=(n,sd)=>{ const e=pageTex(b,P,n,sd); return e&&e.x; }; setTex(pgs.R.m.f,tx(i,"f")); pgs.R.q.visible=true; pgs.L.q.visible=i>0; if(i>0) setTex(pgs.L.m.b,tx(i-1,"b")); pgs.F.q.visible=false; const r=cl((P.length-i)*.012,.012,.055), l=cl(i*.012,0,.055); pgs.sr.scale.set(PW-.05,PH-.03,r); pgs.sr.position.set(PW/2+.006,-.004,.066-r/2); pgs.sl.visible=i>0; pgs.sl.scale.set(PW-.05,PH-.03,Math.max(.001,l)); pgs.sl.position.set(-PW/2-.006,-.004,.066-l/2); [pgs.R.m.f,pgs.L.m.b].forEach(m=>{ m.uniforms.shA.value=0; }); bndPmSet(b.gid,i); chrome(); need=2; if(mode==="stick") place(); setTimeout(()=>{ if(!cur||!pgs||F) return; pageTex(b,P,i+1,"f"); pageTex(b,P,i,"b"); },120); }
function chrome(){ const P=pages(), i=ui.bdP|0, t=document.getElementById("bkT"), n=document.getElementById("bkN"); if(t&&P[i]) t.textContent=P[i].a.title; if(n) n.textContent=`${i+1}／${P.length}`; }

async function open(i){ if(mode!=="shelf"||anim.length>2) return; const b=B[i]; if(!b) return; cur=books.get(b.gid); if(!cur) return; mode="busy"; ui.bdI=i; ui.bdG=b.gid; ui.bdP=+bndPmGet()[b.gid]||0; ui.bdMode="turn"; spread=false; zoom=1; panX=panY=0; document.body.classList.add("bk-open"); sfxOn()&&sfx("whoosh");
  mkPages(); lay(); [pgs.R,pgs.L].forEach(p=>p.q.visible=false); pgs.sr.visible=pgs.sl.visible=false; const g=cur.g, s0=g.scale.x, p0=g.position.clone(), r0=g.rotation.y; cur.inn.position.x=-CW/2; const oth=[...books.values()].filter(o=>o!==cur&&o.g.visible); spread=true; const v1=vTo(); spread=false; const i0=ui.bdP;
  await run(880,k=>{ const e=ez(k); oth.forEach(o=>{ const d=Math.sign(o.g.position.x)||1; o.g.position.x+=d*.1*(k<.6?1:0); if(k>.55) o.g.visible=false; }); const s=mix(s0,v1.s,e); g.scale.set(s,s,s); g.position.set(mix(p0.x,v1.x,e),mix(p0.y,v1.y,e),mix(p0.z,0,e)); g.rotation.y=mix(r0,0,ez(k*1.4)); cur.inn.position.x=mix(-CW/2,0,e); const q=ez((k-.12)/.88); pose(cur,q); pgs.R.q.visible=pgs.sr.visible=q>.03; pgs.L.q.visible=pgs.sl.visible=q>.93&&i0>0; });
  view=v1; pv=-.2; mode="open"; lay(); await viewGo(480); if(cur&&!ui.bkHint&&pages().length>1&&i0<pages().length-1){ ui.bkHint=1; peek(); } }
/* 第一次打開：右下角自己掀一下，讓人知道可以翻 */
function peek(){ if(F||mode!=="open") return; F=startF(1,-.4); const f=F; f.auto=1; tw(900,k=>{ if(F!==f) return; f.p=.13*Math.sin(Math.PI*k); f.ld=.9; if(k>=1){ F=null; lay(); } }); }
async function close(){ if(mode!=="open"&&mode!=="stick"&&mode!=="orbit") return; if(mode==="stick") modeSet("turn"); mode="busy"; F=null; if(pages().length) lay(); const i0=ui.bdP|0; spread=true; await viewGo(360); const g=cur.g; cur.inn.position.x=0; g.position.x=view.x; const s0=g.scale.x, p0=g.position.clone(), s1=shS(); document.body.classList.remove("bk-open"); sfxOn()&&sfx("flip");
  await run(780,k=>{ const e=ez(k), q=1-ez(k/.88); pose(cur,q); pgs.R.q.visible=pgs.sr.visible=q>.03; pgs.L.q.visible=pgs.sl.visible=q>.93&&i0>0; const s=mix(s0,s1,e); g.scale.set(s,s,s); g.position.set(mix(p0.x,0,e),mix(p0.y,shY(),e),0); g.rotation.y=mix(0,.3,ez((k-.4)/.6)); cur.inn.position.x=mix(0,-CW/2,e); });
  pose(cur,0); freePages(); pagesDirty(); cur=null; ui.bdG=null; ui.bdMode="turn"; spread=false; mode="shelf"; x=ui.bdI|0; books.forEach(o=>{ o.g.visible=true; }); shelfPose(); meta(); }

/* ---------- 翻頁 ---------- */
function startF(dir,gy){ const P=pages(), i=ui.bdP|0, n=dir>0?i:i-1, b=cur.b, tx=(k,sd)=>{ const e=pageTex(b,P,k,sd); return e&&e.x; }; if(n<0||n>=P.length||dir>0&&i>=P.length-1) return null; setTex(pgs.F.m.f,tx(n,"f")); setTex(pgs.F.m.b,tx(n,"b")); if(dir>0) setTex(pgs.R.m.f,tx(i+1,"f")); else { if(i>1) setTex(pgs.L.m.b,tx(i-2,"b")); pgs.L.q.visible=i>1; } pgs.F.q.visible=true; return {dir,p:dir>0?0:1,v:0,ld:0,gy,to:null,t:performance.now()}; }
function flipTick(n){ const f=F, dt=Math.min(.033,(n-f.t)/1000); f.t=n; if(f.to!=null){ const a=(f.to-f.p)*95-f.v*15.5; f.v+=a*dt; f.p+=f.v*dt; f.ld=mix(f.ld,cl(-(f.dir>0?1:1)*Math.sign(f.to-.5)*Math.abs(f.v)*.32,-.75,.75)*(f.to?1:-1)*Math.sign(f.to-.5),1-Math.exp(-dt*9)); if(Math.abs(f.to-f.p)<.004&&Math.abs(f.v)<.06){ const go=f.to!==(f.dir>0?0:1); F=null; if(go){ ui.bdP=(ui.bdP|0)+f.dir; } const r=f.done; lay(); r&&r(); return; } }
  const p=cl(f.p,0,1), ex=bend(pgs.F.g,p,f.ld,f.gy,.083), a=Math.sin(Math.PI*p); const sr=pgs.R.m.f.uniforms, sl=pgs.L.m.b.uniforms; sr.shX.value=Math.max(0,ex); sl.shX.value=Math.min(0,ex); sr.shA.value=.42*Math.pow(1-p,.6)*Math.min(1,p*7); sl.shA.value=.4*Math.pow(p,.6)*Math.min(1,(1-p)*7); pgs.F.m.f.uniforms.dim.value=1-.1*a; pgs.F.m.b.uniforms.dim.value=1-.13*a; need=2; }
/* 目錄跳頁：連翻最多三張，不會等很久 */
async function goPage(n){ if(mode!=="open"||F) return; const P=pages(); n=cl(n,0,P.length-1); const i=ui.bdP|0; if(n===i) return; const d=n>i?1:-1, c=Math.min(3,Math.abs(n-i)); if(Math.abs(n-i)>c){ ui.bdP=n-d*c; lay(); } for(let k=0;k<c;k++) await new Promise(r=>{ F=startF(d,-.2); if(!F){ r(); return; } F.to=d>0?1:0; F.v=d*3.2; F.done=r; sfxOn()&&k===0&&sfx("flip"); }); }

/* ---------- 點 → 頁面上的位置 ---------- */
const V=new T.Vector3(), RY=new T.Ray(), PL=new T.Plane(), MI=new T.Matrix4();
function hit(e,obj,z){ const r=cv.getBoundingClientRect(); V.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1,.5).unproject(cam); obj.updateWorldMatrix(true,false); MI.copy(obj.matrixWorld).invert(); const o=cam.position.clone().applyMatrix4(MI), d=V.clone().applyMatrix4(MI).sub(o).normalize(); if(Math.abs(d.z)<1e-5) return null; const t=(z-o.z)/d.z; return [o.x+d.x*t,o.y+d.y*t]; }
function scr(px,py,z){ V.set(px,py,z); cur.inn.updateWorldMatrix(true,false); V.applyMatrix4(cur.inn.matrixWorld).project(cam); return [(V.x+1)/2*W,(1-V.y)/2*H]; }

/* 拿卡：從袋子往上抽出來 → 大圖；關掉再插回去 */
function take(i){ const P=pages(), n=ui.bdP|0, z=P[n]&&P[n].sl[i]; if(!z||z.e||pull) return; const e=pageTex(cur.b,P,n,"f"), [px,py]=slotRect(i), cx=px+COLW/2, cy=PH/2-py-(ROWH-CDH)*.62-CDH/2, S=old?360:560, c=cvs(Math.round(CDW*S*1.06),Math.round(CDH*S*1.04)), y=c.getContext("2d"), t=new T.CanvasTexture(c), dr=()=>{ y.clearRect(0,0,c.width,c.height); drawCard(y,z.cid,z.c,false,CDW*S*.03,CDH*S*.02,CDW*S,CDH*S,dr); t.needsUpdate=true; need=2; }; dr();
  const m=M({map:t,gloss:.25}), q=new T.Mesh(geos().plane,m); q.scale.set(CDW*1.06,CDH*1.04,1); q.renderOrder=9; cur.inn.add(q); pull=q; e.gone=i; drawPage(e); sfxOn()&&sfx("flip"); hap(6); const at=k=>{ const u=ez(k/.5), f=ez((k-.42)/.58), tx=PW/2; q.position.set(mix(cx,tx,f),mix(cy+CDH*.62*u,.1,f),.1+.5*u+f*.6); q.rotation.set(-.16*Math.sin(Math.PI*u)*(1-f),0,0); const g=mix(1,2.2,f); q.scale.set(CDW*1.06*g,CDH*1.04*g,1); };
  const fin=()=>{ cur&&cur.inn.remove(q); m.dispose(); t.dispose(); pull=null; e.gone=-1; if(!e.dead) drawPage(e); };
  run(430,at).then(()=>{ if(!cur){ return; } ui.cvSid=z.c?z.c.id:""; openCardView(z.cid); m.uniforms.op.value=0; need=2; const w=setInterval(()=>{ if(layer.querySelector(".ph-view")) return; clearInterval(w); if(dead||!cur){ pull=null; return; } m.uniforms.op.value=1; dr(); run(400,k=>at(1-k)).then(fin); sfxOn()&&sfx("flip"); },120); }); }

/* ---------- 手勢 ---------- */
function bind(){ const PT=new Map(); let two=null;
  cv.addEventListener("pointerdown",e=>{ if(mode==="busy") return; PT.set(e.pointerId,[e.clientX,e.clientY]); try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    if(PT.size===2&&mode==="open"){ if(F&&grab){ F.to=F.dir>0?0:1; } grab=null; const [a,b]=[...PT.values()]; two={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:zoom,px:panX,py:panY}; return; } if(PT.size>1) return;
    grab={x:e.clientX,y:e.clientY,t:performance.now(),lx:e.clientX,lt:performance.now(),v:0,x0:x,m:0,o:[view.rx,view.ry],pan:[panX,panY]};
    if(mode==="shelf") anim=[]; if(mode==="edit"){ const o=books.get((B[ui.bdI|0]||{}).gid), h=o&&hit(e,o.front,.03); if(h){ const u=h[0]/CW*100, v=(.5-h[1]/CH)*100, L=bndCfg(o.b.gid).stk; for(let i=L.length-1;i>=0;i--) if(Math.abs(L[i].x-u)<L[i].s*.6&&Math.abs(L[i].y-v)<L[i].s*.45){ grab.sk={i,u:u-L[i].x,v:v-L[i].y,o}; break; } } } });
  cv.addEventListener("pointermove",e=>{ if(!PT.has(e.pointerId)) return; PT.set(e.pointerId,[e.clientX,e.clientY]);
    if(two&&PT.size===2){ const [a,b]=[...PT.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); zoom=cl(two.z*d/two.d,1,3); panX=two.px+((a[0]+b[0])/2-two.x)/W*VW; panY=two.py-((a[1]+b[1])/2-two.y)/H*VH; const lx=(zoom-1)*VW*.5, ly=(zoom-1)*VH*.4; panX=cl(panX,-lx-view.x*(zoom-1),lx-view.x*(zoom-1)); panY=cl(panY,-ly,ly); setView(view); return; }
    const g=grab; if(!g) return; const q=cv.getBoundingClientRect(), dx=(e.clientX-g.x)/q.width*W, dy=(e.clientY-g.y)/q.height*H, n=performance.now(); if(Math.abs(dx)+Math.abs(dy)>7) g.m=1; g.v=mix(g.v,(e.clientX-g.lx)/Math.max(1,n-g.lt),.5); g.lx=e.clientX; g.lt=n; if(!g.m) return;
    if(mode==="shelf"){ x=g.x0-dx/W*VW/shStep(); if(x<0) x*=.35; if(x>B.length-1) x=B.length-1+(x-B.length+1)*.35; shelfPose(); }
    else if(mode==="edit"&&g.sk){ const h=hit(e,g.sk.o.front,.03); if(!h) return; const M0=bndCvGet(), gid=g.sk.o.b.gid, cf=bndCfg(gid), s=cf.stk[g.sk.i]; if(!s) return; s.x=+cl(h[0]/CW*100-g.sk.u,0,100).toFixed(1); s.y=+cl((.5-h[1]/CH)*100-g.sk.v,0,100).toFixed(1); g.cf=[gid,cf]; const t=coverTex(g.sk.o.b); t.b=g.sk.o.b; const G0=bndCfg; bndCfg=()=>cf; try{ drawCover(t,old?300:420); }finally{ bndCfg=G0; } }
    else if(mode==="orbit"){ view.ry=cl(g.o[1]+dx*.006,-1.1,1.1); view.rx=cl(g.o[0]+dy*.006,-.9,.9); setView(view); }
    else if(mode==="open"){ if(zoom>1.05){ const lx=(zoom-1)*VW*.5, ly=(zoom-1)*VH*.4; panX=cl(g.pan[0]+dx/W*VW,-lx-view.x*(zoom-1),lx-view.x*(zoom-1)); panY=cl(g.pan[1]-dy/H*VH,-ly,ly); setView(view); return; }
      if(!g.f){ if(F||Math.abs(dx)<9||Math.abs(dy)>Math.abs(dx)*1.4) return; const h=hit(e,cur.inn,.08); F=startF(dx<0?1:-1,h?cl(h[1]/PH,-.5,.5):0); g.f=F||"no"; if(F) hap(4); }
      if(g.f&&g.f===F){ const k=cl(Math.abs(dx)/(W*.92),0,1)*(Math.sign(dx)===-F.dir?1:0); const to=F.dir>0?k:1-k; F.v=0; F.p=mix(F.p,to,.55); F.p=to; F.ld=mix(F.ld,F.dir>0?1.05:-1.05,.25); need=2; } } });
  const up=e=>{ if(!PT.has(e.pointerId)) return; PT.delete(e.pointerId); if(two){ if(PT.size<2){ two=null; if(zoom<1.08) viewGo(240); } grab=null; return; } const g=grab; grab=null; if(!g) return;
    if(mode==="shelf"){ if(!g.m){ const q=cv.getBoundingClientRect(), dx=((e.clientX-q.left)/q.width-.5)*VW, k=Math.round(x+dx/shStep()); if(k===Math.round(x)) open(Math.round(x)); else goShelf(k); return; } let k=Math.round(x); if(Math.abs(g.v)>.35) k=Math.round(g.x0)-Math.sign(g.v); goShelf(k); }
    else if(mode==="edit"&&g.sk){ if(g.cf){ const M0=bndCvGet(); M0[g.cf[0]]=g.cf[1]; S.set(BD_CV(),M0); } ui.bcsSel=g.sk.i; ui.bcsT="sk"; bndCvRe(); }
    else if(mode==="open"){ if(g.f&&g.f===F){ const k=F.dir>0?F.p:1-F.p, fast=Math.abs(g.v)>.4&&Math.sign(g.v)===-F.dir, go=k>.42||fast; F.to=go?(F.dir>0?1:0):(F.dir>0?0:1); F.v=go?F.dir*cl(Math.abs(g.v)*2.2,1.2,5):0; if(go&&sfxOn()) sfx("flip"); return; }
      if(!g.m&&!F&&performance.now()-g.t<450){ if(ui.bkTap&&performance.now()-ui.bkTap<300&&zoom>1.05){ viewGo(260); return; } ui.bkTap=performance.now(); const h=hit(e,cur.inn,.08); if(!h) return; const c=Math.floor((h[0]-X0)/COLW), r=Math.floor((PH/2-h[1]-Y0)/ROWH); if(c>=0&&c<3&&r>=0&&r<3) take(r*3+c); } } };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up); }

/* ---------- 貼貼：疊一層原本的編輯層在右頁上 ---------- */
function place(){ const st=document.getElementById("bndStage"); if(!st||!cur||mode!=="stick") return; const a=scr(0,PH/2,.08), b=scr(PW,-PH/2,.08); Object.assign(st.style,{left:a[0]+"px",top:a[1]+"px",width:b[0]-a[0]+"px",height:b[1]-a[1]+"px"}); const P=pages(), k=bdcKey(cur.b,P[ui.bdP|0],"f"); if(st.dataset.k!==k){ st.dataset.k=k; st.innerHTML=`<div data-k="cur"><div class="bnd-f">${bdcLayer(k)}</div></div>`; bdcBind(st); } }
const decoOn=on=>{ const e=PC.get(pkey(cur.b,ui.bdP|0,"f")); if(e){ e.nod=on?1:0; drawPage(e); } };
function modeSet(m){ if(!cur||mode==="busy") return; const was=mode; if(was==="stick"&&m!=="stick"){ const st=document.getElementById("bndStage"); if(st){ st.innerHTML=""; delete st.dataset.k; } ui.bdcSel=null; ui.bdcSelK=null; decoOn(false); }
  ui.bdMode=m; mode=m==="turn"?"open":m; spread=m==="stick"?false:spread; const bd=document.getElementById("bd"); if(bd){ bd.classList.toggle("bdc-stick",m==="stick"); bd.classList.toggle("bk-orb",m==="orbit"); } bdcBar(); if(m==="stick"){ decoOn(true); const d=document.getElementById("bkTray"); if(d) d.innerHTML=bdcTray(); } viewGo(360); }

function mount(h){ const nb=ui.bdB||[]; if(dead) boot(); host=h; if(cv.parentNode!==h){ h.appendChild(cv); size(); } const same=B.length===nb.length&&B.every((b,i)=>b.gid===nb[i].gid&&b.have===nb[i].have&&JSON.stringify(b.secs.map(s=>s.slots.map(z=>z.e?0:[z.cid,z.c&&z.c.id,z.mg])))===JSON.stringify(nb[i].secs.map(s=>s.slots.map(z=>z.e?0:[z.cid,z.c&&z.c.id,z.mg])))); B=nb;
  if(!same||ui.bkTh!==document.documentElement.dataset.theme){ ui.bkTh=document.documentElement.dataset.theme; books.forEach((o,k)=>{ const b=B.find(z=>z.gid===k); if(!b){ if(o!==cur){ freeBook(o); books.delete(k); } } else { o.b=b; } }); }
  if(cur&&(mode==="open"||mode==="orbit"||mode==="stick")){ if(!B.some(b=>b.gid===cur.b.gid)){ freePages(); cur=null; mode="shelf"; document.body.classList.remove("bk-open"); } else { document.body.classList.add("bk-open"); if(!same&&!pull){ pagesDirty(); lay(); } chrome(); if(mode==="stick") modeSet("stick"); setView(view); } }
  if(!cur){ ui.bdG=null; ui.bdMode="turn"; if(mode==="edit"&&!document.querySelector(".bcs")) mode="shelf"; B.forEach(b=>{ const o=books.get(b.gid); if(o) reCover(o); }); x=cl(ui.bdI|0,0,Math.max(0,B.length-1)); shelfPose(); } meta(); need=3; }
function reCover(o){ const t=coverTex(o.b); if(o.sig&&o.sig!==t.sig||!o.sig&&0){ rebuild(o); return; } o.sig=t.sig; }
function rebuild(o){ const v=o.g.visible, k=o.b.gid; freeBook(o); const n=mkBook(o.b); n.sig=coverTex(o.b).sig; n.g.visible=v; sc.add(n.g); books.set(k,n); shelfPose(); }
window.BK3={col:b=>{ const K=bndCol(b), m=bndCfg(b.gid).mat, C=GRADS[(b.g.g||0)%GRADS.length]; return m==="pp"||m==="glo"?blend(C[0],"#efeaf4",.42):K.lea; },mount,open,close,go:goPage,mode:modeSet,on:()=>!dead&&!!document.getElementById("bkHost"),spread(){ if(mode!=="open"&&mode!=="orbit") return spread; spread=!spread; viewGo(480); return spread; },edit(on){ if(cur) return; mode=on?"edit":"shelf"; const y=0; shelfPose(); },cover(b){ const o=books.get(b.gid); if(o){ o.b=b; rebuild(o); } },dirty(){ if(cur&&pgs){ pagesDirty(); lay(); if(mode==="stick") decoOn(true); } },st:()=>({mode,x,p:ui.bdP,F:F&&F.p,spread,zoom,n:pages().length}),rect:(i)=>{ const [a,b]=slotRect(i); return scr(a+COLW/2,PH/2-b-ROWH/2,.08); },size};
addEventListener("resize",()=>{ if(dead||!cv.isConnected) return; size(); if(cur) viewGo(1); else shelfPose(); });
})();
