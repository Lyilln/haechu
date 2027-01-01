/* HAECHU｜演唱會台上的藝人（3D 人物）
   ・人物：VRoid 官方範例角色（CC0，可自由修改使用）；兩套演出服、四種髮型，髮色和服裝色可換
   ・動作：自己編的，照歌的拍子跳；手腳用反向關節算，腳會踩在地上
   ・一個人約 1.2 萬個三角形，九個人 iPhone 也跑得動 */
(()=>{
const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z), cl=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const B={hips:0,spine:1,chest:2,up:3,neck:4,head:5,lS:6,lA:7,lF:8,lH:9,rS:10,rA:11,rF:12,rH:13,lT:14,lK:15,lN:16,rT:17,rK:18,rN:19};
/* ---------- 動作：每一拍一個姿勢。手的位置從胸口量（x 往外、y 往上、z 往前，單位是手臂長），腳的位置從中心量（公尺） ----------
   r 右手 l 左手 [外,上,前]　f 右腳 g 左腳 [x,z,抬]　h 重心 [x,y,z]　w 轉身　t 上身 [轉,側,前傾]　d 頭 [轉,低頭] */
const P0={r:[.42,-.82,.12],l:[.42,-.82,.12],f:[.13,0,0],g:[.13,0,0],h:[0,0,0],w:0,t:[0,0,0],d:[0,0]};
const mirror=p=>({r:p.l,l:p.r,f:p.g,g:p.f,h:[-(p.h||[0,0,0])[0],(p.h||[0,0,0])[1],(p.h||[0,0,0])[2]],w:-(p.w||0),t:[-(p.t||[0,0,0])[0],-(p.t||[0,0,0])[1],(p.t||[0,0,0])[2]],d:[-(p.d||[0,0])[0],(p.d||[0,0])[1]]});
const F=p=>Object.assign({},P0,p), M=p=>mirror(F(p));
/* 主歌：肩膀點、畫圈、側踏 */
const A1=[F({r:[.25,-.05,.62],l:[.5,-.72,.1],h:[.09,-.05,0],t:[-.35,.08,.05],f:[.26,.06,0],d:[.25,0]}),F({r:[.62,.35,.45],l:[.5,-.7,.1],h:[.1,-.03,0],t:[.25,-.06,0],f:[.28,.04,0],d:[-.3,-.08]}),
  M({r:[.25,-.05,.62],l:[.5,-.72,.1],h:[.09,-.05,0],t:[-.35,.08,.05],f:[.26,.06,0],d:[.25,0]}),M({r:[.62,.35,.45],l:[.5,-.7,.1],h:[.1,-.03,0],t:[.25,-.06,0],f:[.28,.04,0],d:[-.3,-.08]}),
  F({r:[.12,.28,.5],l:[.12,.28,.5],h:[0,-.11,0],t:[0,0,.16],f:[.24,0,0],g:[.24,0,0],d:[0,.18]}),F({r:[.86,.3,.2],l:[.86,.3,.2],h:[0,.02,0],t:[0,0,-.1],f:[.24,0,0],g:[.24,0,0],d:[0,-.16]}),
  F({r:[.3,-.42,.42],l:[.55,.5,.2],h:[-.1,-.05,0],t:[.3,-.12,.04],g:[.3,.05,0],d:[-.35,0]}),F({r:[.3,-.42,.42],l:[.3,-.42,.42],h:[0,-.02,0],f:[.18,0,0],g:[.18,0,0]})];
/* 主歌二：走位、摸頭髮、指前面 */
const A2=[F({r:[.1,.62,.28],l:[.42,-.45,.32],h:[.08,-.04,0],t:[-.2,.1,0],f:[.22,.14,0],g:[.14,-.08,0],d:[.3,.06]}),F({r:[.5,.72,.16],l:[.42,-.45,.32],h:[.1,-.02,0],t:[-.1,.16,0],f:[.22,.14,0],g:[.14,-.08,0],d:[.2,-.1]}),
  F({r:[.18,.06,.96],l:[.46,-.5,.25],h:[0,-.08,.06],t:[-.3,0,.12],f:[.18,.24,0],g:[.18,-.1,0],d:[0,.05]}),F({r:[.5,-.3,.5],l:[.46,-.5,.25],h:[0,-.03,0],t:[.15,0,0],f:[.18,.08,0],g:[.18,0,0]}),
  M({r:[.1,.62,.28],l:[.42,-.45,.32],h:[.08,-.04,0],t:[-.2,.1,0],f:[.22,.14,0],g:[.14,-.08,0],d:[.3,.06]}),M({r:[.5,.72,.16],l:[.42,-.45,.32],h:[.1,-.02,0],t:[-.1,.16,0],f:[.22,.14,0],g:[.14,-.08,0],d:[.2,-.1]}),
  M({r:[.18,.06,.96],l:[.46,-.5,.25],h:[0,-.08,.06],t:[-.3,0,.12],f:[.18,.24,0],g:[.18,-.1,0],d:[0,.05]}),F({r:[.12,-.1,.45],l:[.12,-.1,.45],h:[0,-.07,0],t:[0,0,.1],f:[.2,0,0],g:[.2,0,0],d:[0,.14]})];
/* 副歌：點子舞，手高、步伐大、轉一圈 */
const C1=[F({r:[.34,.98,.1],l:[.5,-.5,.2],h:[.12,-.06,0],t:[0,.16,0],f:[.34,0,0],g:[.2,0,0],d:[.25,-.22]}),F({r:[.2,.3,.55],l:[.5,-.5,.2],h:[.04,-.12,0],t:[-.3,0,.12],f:[.3,0,0],g:[.2,0,0],d:[0,.1]}),
  M({r:[.34,.98,.1],l:[.5,-.5,.2],h:[.12,-.06,0],t:[0,.16,0],f:[.34,0,0],g:[.2,0,0],d:[.25,-.22]}),M({r:[.2,.3,.55],l:[.5,-.5,.2],h:[.04,-.12,0],t:[-.3,0,.12],f:[.3,0,0],g:[.2,0,0],d:[0,.1]}),
  F({r:[.06,.1,.5],l:[.06,.1,.5],h:[0,-.15,0],t:[0,0,.2],f:[.28,0,0],g:[.28,0,0],d:[0,.25]}),F({r:[.56,.84,.1],l:[.56,.84,.1],h:[0,.03,0],t:[0,0,-.12],f:[.28,0,0],g:[.28,0,0],d:[0,-.28]}),
  F({r:[.72,.1,.4],l:[.24,-.2,.5],h:[0,-.05,0],w:3.14,t:[.3,0,0],f:[.12,.04,0],g:[.12,0,0]}),F({r:[.5,-.3,.45],l:[.5,-.3,.45],h:[0,-.1,0],w:6.283,t:[0,0,.08],f:[.24,0,0],g:[.24,0,0]})];
const C2=[F({r:[.74,.42,.35],l:[.1,.02,.5],h:[.1,-.08,0],t:[.3,.1,0],f:[.36,0,0],g:[.18,0,0],d:[-.4,0]}),F({r:[.1,.02,.5],l:[.1,.02,.5],h:[0,-.04,0],f:[.24,0,0],g:[.24,0,0]}),
  M({r:[.74,.42,.35],l:[.1,.02,.5],h:[.1,-.08,0],t:[.3,.1,0],f:[.36,0,0],g:[.18,0,0],d:[-.4,0]}),F({r:[.1,.02,.5],l:[.1,.02,.5],h:[0,-.04,0],f:[.24,0,0],g:[.24,0,0]}),
  F({r:[.3,.8,.35],l:[.3,.55,.45],h:[.1,-.03,0],t:[-.15,.14,0],f:[.3,0,0],g:[.2,0,0],d:[.2,-.15]}),F({r:[.3,.55,.45],l:[.3,.8,.35],h:[-.1,-.03,0],t:[.15,-.14,0],f:[.2,0,0],g:[.3,0,0],d:[-.2,-.15]}),
  F({r:[.3,.8,.35],l:[.3,.55,.45],h:[.1,-.03,0],t:[-.15,.14,0],f:[.3,0,0],g:[.2,0,0],d:[.2,-.15]}),F({r:[.42,-.34,.34],l:[.34,.98,.1],h:[-.06,-.12,0],t:[.2,-.12,.05],f:[.22,0,0],g:[.34,0,0],d:[-.2,-.25]})];
const DANCE=[[A1,A2],[C1,C2]];
const L3=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
function lerpP(a,b,k){ return {r:L3(a.r,b.r,k),l:L3(a.l,b.l,k),f:L3(a.f,b.f,k),g:L3(a.g,b.g,k),h:L3(a.h,b.h,k),w:mix(a.w,b.w,k),t:L3(a.t,b.t,k),d:L3(a.d,b.d,k)}; }
/* 第幾拍的舞：到位很快、停一下、再走，才有力道；換腳時會抬腳 */
function dance(beat,cho){ const at=b=>{ const ph=Math.floor(b/8), S=DANCE[cho?1:0]; return S[ph&1][((b%8)+8)%8]; }, b=Math.floor(beat), f=beat-b, a=at(b-1), c=at(b), k=f<.55?1-Math.pow(1-f/.55,3):1, sp=(c.w===6.283&&a.w===3.14)||(c.w===3.14), A=a.w===6.283?Object.assign({},a,{w:0}):a, p=lerpP(A,c,k); if(sp) p.w=mix(A.w,c.w,Math.min(1,f*1.05));
  const st=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])>.05?Math.sin(Math.min(1,f/.5)*Math.PI)*.09:0; p.f=[p.f[0],p.f[1],st(a.f,c.f)]; p.g=[p.g[0],p.g[1],st(a.g,c.g)]; p.h=[p.h[0],p.h[1]-.035*Math.pow(Math.cos(f*Math.PI),2)+.01,p.h[2]]; return p; }
function idle(t,wave){ const s=Math.sin(t*1.5), p=F({r:[.4,-.78,.16],l:[.4,-.78,.16],h:[s*.035,-.015+Math.abs(Math.cos(t*1.5))*.01,0],t:[s*.08,-s*.03,0],f:[.12,.03,0],g:[.14,-.02,0],d:[Math.sin(t*.53)*.45,-.05]}); if(wave>0){ p.r=L3(p.r,[.5+Math.sin(t*7)*.16,.86,.16],wave); p.t[1]+=wave*.06; } return p; }
function walk(ph,sp){ const s=Math.sin(ph), c=Math.cos(ph), st=.3*Math.min(1.25,.5+sp*.35); return F({r:[.34,-.74,.12-s*.34],l:[.34,-.74,.12+s*.34],f:[.08,s*st,Math.max(0,c)*.1],g:[.08,-s*st,Math.max(0,-c)*.1],h:[c*.018,-.03+Math.abs(c)*.028,0],t:[s*.14,0,.05],d:[0,0]}); }

/* ---------- 載入 ---------- */
let DB=null; const TX={};
function load(base){ return DB||(DB=Promise.all([fetch(base+"av.bin").then(r=>{ if(!r.ok) throw new Error("av"); return r.arrayBuffer(); }),...["a","b","h"].map(k=>new Promise((ok,no)=>{ const i=new Image(); i.crossOrigin="anonymous"; i.onload=()=>{ TX[k]=i; ok(); }; i.onerror=no; i.src=base+k+".webp"; }))]).then(([b])=>{ const n=new DataView(b).getUint32(0,true), h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))), o=4+n, G={}; h.m.forEach(m=>{ const a=o+m.at; G[m.k]=Object.assign({p:new Uint16Array(b,a+m.of.p,m.v*3),u:new Uint16Array(b,a+m.of.u,m.v*2),i:new Uint16Array(b,a+m.of.i,m.t),j:new Uint8Array(b,a+m.of.j,m.v*4),w:new Uint8Array(b,a+m.of.w,m.v*4),n:new Int8Array(b,a+m.of.n,m.v*3)},m); }); return {G,par:h.par}; }).catch(e=>{ DB=null; throw e; })); }

const VS=`uniform mat4 uB[20]; uniform vec3 uLo,uHi,uOfs; uniform float uHair,uT,uSw; attribute vec4 aJ,aW; varying vec2 vU; varying vec3 vN2,vW; varying float vY;
void main(){ vec3 p=mix(uLo,uHi,position)+uOfs; vec3 q=p; vec4 w=aW; vec4 j=floor(aJ+.5);
  mat4 m=uB[int(j.x)]*w.x+uB[int(j.y)]*w.y+uB[int(j.z)]*w.z+uB[int(j.w)]*w.w;
  if(uHair>.5){ float k=smoothstep(1.50,1.28,p.y); q.x+=sin(uT*3.1+p.y*5.)*.03*k*(.4+uSw); q.z+=cos(uT*2.3+p.y*4.)*.02*k*(.4+uSw); float c=smoothstep(1.46,1.22,p.y)*.7*step(0.,-p.z+.25); m=uB[5]*(1.-c)+uB[3]*c; }
  vec4 W=modelMatrix*(m*vec4(q,1.)); vN2=normalize(mat3(modelMatrix)*(mat3(m)*normal)); vW=W.xyz; vU=uv; vY=p.y; gl_Position=projectionMatrix*viewMatrix*W; }`;
const FS=`uniform sampler2D uTex; uniform float uHair,uOut,uDim,uBeat,uT,uWhite,uFade; uniform vec3 uCol,uCol2,uHC,uC1; varying vec2 vU; varying vec3 vN2,vW; varying float vY;
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
void main(){ vec4 t=texture2D(uTex,vU); if(t.a<.45) discard; vec3 a; float gl=0.; vec3 n=normalize(vN2), v=normalize(cameraPosition-vW); if(dot(n,v)<-.15) n=-n;
  if(uHair>.5){ float l=pow(t.r,1.5); a=uHC*(.34+1.1*l); }
  else { bool cl=(vU.x>.5&&vU.y<.5)||(vU.x>.5&&vU.y>.75)||(vU.x>.875&&vU.y>.625); if(cl){ float l=t.r*t.r; vec3 w=mix(vec3(.93,.92,.96),uC1,t.g); a=mix(w*l,vec3(1.,.72,.3)*(.4+.7*t.r),t.b); gl=(t.g*.55+t.b+.12); } else a=pow(t.rgb,vec3(2.1)); }
  vec3 K=normalize(vec3(.18,.62,.76)), L2=normalize(vec3(-.7,.5,-.6)), L3=normalize(vec3(.75,.45,-.6)); float k=clamp(dot(n,K)*.6+.4,0.,1.), kk=mix(.38,1.,smoothstep(.30,.62,k));
  float fr=pow(1.-clamp(dot(n,v),0.,1.),2.6); vec3 rim=(uCol*max(0.,dot(n,L2))+uCol2*max(0.,dot(n,L3)))*(.35+fr*1.6);
  vec3 c=a*(vec3(1.,.96,.93)*kk*.78+mix(uCol,uCol2,.5+.5*n.x)*.14)+rim*(.22+.3*a)*(.75+.5*uBeat);
  if(uHair>.5){ float s=pow(max(0.,dot(n,normalize(K+v))),22.); c+=mix(uHC,vec3(1.),.5)*s*.45; }
  if(gl>0.){ vec2 g=floor(vU*820.); float h=h1(g), sp=step(.94,h)*pow(max(0.,sin(uT*2.6+h*91.+dot(v,vec3(13.,9.,17.)))),12.); c+=vec3(1.,.95,.9)*sp*gl*1.9; }
  c*=mix(.18,1.,uDim)*mix(1.,1.12,uWhite); gl_FragColor=vec4(c*uFade,1.); }`;

/* ---------- 一個人 ---------- */
const q0=new T.Quaternion(), e0=new T.Euler(0,0,0,"YXZ"), v1=V(), v2=V(), v3=V(), m1=new T.Matrix4(), m2=new T.Matrix4(), m3=new T.Matrix4();
const qe=(x,y,z)=>new T.Quaternion().setFromEuler(e0.set(x,y,z,"YXZ"));
/* 兩段骨頭指到目標：把「靜止時的方向＋彎的那一面」轉到「現在的方向＋彎的那一面」 */
const basis=(d,u,out)=>{ const x=v1.copy(d).normalize(), z=v2.copy(x).cross(u).normalize(), y=v3.copy(z).cross(x); return out.makeBasis(x,y,z); };
function aim(rd,ru,d,u){ basis(rd,ru,m1); basis(d,u,m2); return new T.Quaternion().setFromRotationMatrix(m3.copy(m2).multiply(m1.transpose())); }
function ik(S,Tg,a,b,hint){ const d=Tg.clone().sub(S); let L=d.length(); const mx=(a+b)*.995, mn=Math.abs(a-b)*1.05+.02; if(L>mx){ d.multiplyScalar(mx/L); L=mx; } if(L<mn){ d.multiplyScalar(mn/Math.max(L,1e-4)); L=mn; } const ca=cl((a*a+L*L-b*b)/(2*a*L),-1,1), sa=Math.sqrt(1-ca*ca), x=d.clone().divideScalar(L), h=hint.clone().addScaledVector(x,-hint.dot(x)).normalize(), E=S.clone().addScaledVector(x,a*ca).addScaledVector(h,a*sa); return {E,H:S.clone().addScaledVector(x,L),h}; }
function Person(db,o,U,keep){ const body=db.G[o.fit?"b":"a"], hair=db.G["h"+(o.hair||0)], b=body.b.map(x=>V(...x)), par=db.par, g=new T.Group(), un={uB:{value:b.map(()=>new T.Matrix4())},uDim:U.uDim,uBeat:U.uBeat,uT:U.uT,uWhite:U.uWhite,uCol:U.uCol,uCol2:U.uCol2,uC1:o.uC1,uSw:{value:0},uFade:{value:1}};
  const tx=Person.tx, geo=m=>{ if(m._g&&m._k===keep) return m._g; const q=new T.BufferGeometry(); q.setAttribute("position",new T.BufferAttribute(m.p,3,true)); q.setAttribute("normal",new T.BufferAttribute(m.n,3,true)); q.setAttribute("uv",new T.BufferAttribute(m.u,2,true)); q.setAttribute("aJ",new T.BufferAttribute(m.j,4)); q.setAttribute("aW",new T.BufferAttribute(m.w,4,true)); q.setIndex(new T.BufferAttribute(m.i,1)); m._k=keep; return m._g=keep(q); };
  const hc=new T.Color(o.hc||"#2b2024").convertSRGBToLinear(), A=db.G.a.hd, H=body.hd, of=V((H[0][0]+H[1][0]-A[0][0]-A[1][0])/2,(H[0][1]+H[1][1]-A[0][1]-A[1][1])/2,(H[0][2]+H[1][2]-A[0][2]-A[1][2])/2);
  const mesh=(m,t,hr)=>{ const x=new T.Mesh(geo(m),keep(new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:Object.assign({},un,{uTex:{value:t},uHair:{value:hr},uOut:{value:0},uHC:{value:hc},uLo:{value:V(...m.lo)},uHi:{value:V(...m.hi)},uOfs:{value:hr?of:V(0,0,0)}})}))); x.frustumCulled=false; g.add(x); return x; };
  const bm=mesh(body,tx(o.fit?"b":"a"),0), hm=mesh(hair,tx("h"),1); const sc=o.sc||1.06; g.scale.setScalar(sc);
  const R=b.map(()=>new T.Quaternion()), W=b.map(x=>x.clone()), LA=b[B.rA].distanceTo(b[B.rF]), LB=b[B.rF].distanceTo(b[B.rH]), LT=b[B.rT].distanceTo(b[B.rK]), LK=b[B.rK].distanceTo(b[B.rN]), AL=LA+LB, fz=Math.sign(0-.0001+(body.toe||-1)); let cur=null;
  const fw=-1;   /* 這批角色靜止時面向 -z；下面算完再轉 180 度，讓 rotation.y=0 時面向 +z（觀眾） */
  const set=(i,q)=>{ const p=par[i]; R[i].copy(q); W[i].copy(b[i]).sub(b[p]).applyQuaternion(R[p]).add(W[p]); };
  function pose(p){ const hp=V(-p.h[0],p.h[1],fw*p.h[2]); R[0].copy(qe(0,p.w*.0,0)); W[0].copy(b[0]).add(hp); const tq=(k)=>qe(-p.t[2]*k*-fw*-1,p.t[0]*k,p.t[1]*k*-1);
    R[0].copy(qe(0,p.t[0]*-.25,p.h[0]*.9)); set(1,R[0].clone().slerp(tq(1),.4)); set(2,R[0].clone().slerp(tq(1),.8)); set(3,tq(1)); set(4,tq(.7)); set(5,qe(p.d[1]*-1,p.d[0]+p.t[0]*.35,p.t[1]*-.4));
    const C=W[3].clone(), Q=R[3];
    [[1,p.r,B.rS,B.rA,B.rF,B.rH],[-1,p.l,B.lS,B.lA,B.lF,B.lH]].forEach(([s,h,iS,iA,iF,iH])=>{ const up=cl((h[1]-.1)*.5,0,.45); set(iS,Q.clone().multiply(qe(0,0,s*up))); const S0=W[iS].clone().add(b[iA].clone().sub(b[iS]).applyQuaternion(R[iS])); const tg=V(s*(.06+h[0]*AL),h[1]*AL+.05,fw*(h[2]*AL+.02)).applyQuaternion(Q).add(C);
      const hint=V(s*.75,-.55-.2*h[1],-fw*.45).applyQuaternion(Q), k=ik(S0,tg,LA,LB,hint), rd=b[iF].clone().sub(b[iA]), d1=k.E.clone().sub(S0), d2=k.H.clone().sub(k.E), ru=V(0,0,-fw); R[iA].copy(aim(rd,ru,d1,k.h)); W[iA].copy(S0); R[iF].copy(aim(b[iH].clone().sub(b[iF]),ru,d2,k.h)); W[iF].copy(k.E); R[iH].copy(R[iF]); W[iH].copy(k.H); });
    [[1,p.f,B.rT,B.rK,B.rN],[-1,p.g,B.lT,B.lK,B.lN]].forEach(([s,f,iT,iK,iN])=>{ set(iT,R[0]); const S0=W[iT].clone(), tg=V(s*f[0],b[iN].y+f[2],b[iN].z+fw*f[1]); const k=ik(S0,tg,LT,LK,V(s*.18,0,fw)), ru=V(0,0,fw); R[iT].copy(aim(b[iK].clone().sub(b[iT]),ru,k.E.clone().sub(S0),k.h)); R[iK].copy(aim(b[iN].clone().sub(b[iK]),ru,k.H.clone().sub(k.E),k.h)); W[iK].copy(k.E); W[iN].copy(k.H); R[iN].copy(qe(f[2]*2.4*-fw*-1,0,0)); });
    for(let i=0;i<20;i++){ const M=un.uB.value[i]; M.makeRotationFromQuaternion(R[i]); const t=v1.copy(b[i]).applyQuaternion(R[i]).negate().add(W[i]); M.elements[12]=t.x; M.elements[13]=t.y; M.elements[14]=t.z; } }
  const me={g,un,o,x:0,z:0,yaw:0,sp:0,ph:0,head:()=>g.localToWorld(W[5].clone().add(V(0,.1,0))),
    place(x,y,z,yaw){ g.position.set(x,y,z); g.rotation.y=yaw+Math.PI; me.x=x; me.z=z; me.yaw=yaw; },
    act(p,dt){ cur=cur?lerpP(Object.assign({},cur,{w:0}),Object.assign({},p,{w:0}),1-Math.exp(-dt*22)):p; pose(cur); g.rotation.y=me.yaw+Math.PI+(p.w||0); },
    vis(v){ g.visible=v; }, hide(v){ hm.visible=bm.visible=!v; }};
  me.act(idle(0,0),1); return me; }
Person.tx=null;
window.STAV={load,dance,idle,walk,B,make(db,o,U,keep){ if(!Person.tx||Person.k!==keep){ const C={}; Person.k=keep; Person.tx=k=>{ if(C[k]) return C[k]; const t=keep(new T.Texture(TX[k])); t.flipY=false; t.premultiplyAlpha=false; t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.anisotropy=4; t.needsUpdate=true; return C[k]=t; }; } return Person(db,o,U,keep); }};
})();
