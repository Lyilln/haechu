/* HAECHU｜雜誌封膜（1/1 重做）
   真的收縮膜：透明、繃得很緊、有熱縮的皺褶和柔光燈的反光；從上緣的缺口用手指往下撕，
   裂口是毛的，兩邊的膜會往外捲、翻到背面，捲起來的地方在封面上有影子；撕到底兩片滑下去
   只用一個小的 WebGL 畫布，不用載 three.js；不支援就直接打開 */
const BF_VS=`attribute vec2 p; uniform vec4 uBox; uniform float uSide,uT,uExit,uSh,uPx,uLen; varying vec2 vF; varying float vA,vS,vZ; varying vec3 vN;
float h1(float x){ return fract(sin(x*127.1)*43758.5453); } float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float cut(float y){ return .80-.16*y+.030*sin(y*5.3+1.)+(n1(y*13.)-.5)*.05; }
void main(){ vec2 q=p*vec2(1.,uLen); float c=cut(q.y), d=(q.x-c)*uSide;                 /* d：離裂口多遠 */
  float o=clamp((uT-q.y)/.62,0.,1.); o=o*o*(3.-2.*o); float wid=uSide<0.?c:1.-c, L=o*(uSide<0.?.30:wid*.92)+uExit*(wid+.25), r=mix(.05,.085,o)+uExit*.03, s=L-d, a=0., z=0., nd=d;
  if(s>0.&&d>=-.02){ a=s/r; if(a<3.1416){ nd=L-r*sin(a); z=r*(1.-cos(a)); } else { a=3.1416; nd=L+(s-3.1416*r); z=2.*r+.02*sin(q.y*9.)*o; } }
  vec2 w=vec2(c+nd*uSide,q.y); float loose=o+uExit; z+=loose*(.012*sin(q.y*17.+q.x*9.)+.010*sin(q.x*23.-q.y*6.)); w.y+=loose*.015*sin(q.x*11.+uSide);
  float e=uExit; w.x+=uSide*e*e*.55; w.y+=e*e*(uSide<0.?.75:1.05); z+=e*.18;
  if(uSh>.5){ w+=vec2(.05*uSide+.02,.07)*min(z*3.,1.2); }
  vec2 v=(w-uBox.xy)/uBox.zw; v=(v-.5)*(1.+(uSh>.5?0.:z*.5))+.5; gl_Position=vec4(v.x*2.-1.,1.-v.y*2.,uSh>.5?.9:-z*.8,1.); vF=q; vA=a; vS=d; vZ=z; vN=vec3(sin(a)*uSide*-1.,0.,cos(a)); }`;
const BF_FS=`precision highp float; uniform float uSide,uT,uSh,uExit,uLen,uTm; uniform vec2 uTilt; varying vec2 vF; varying float vA,vS,vZ; varying vec3 vN;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
/* 皺褶：繃緊時是四個角放射出去的細稜線；鬆掉後整片變成碎摺 */
float rg(float x){ return pow(1.-abs(x*2.-1.),5.); }
float hgt(vec2 p,float lo){ float h=0.; vec2 c[4]; c[0]=vec2(-.02,-.02); c[1]=vec2(1.02,-.02); c[2]=vec2(-.02,uLen+.02); c[3]=vec2(1.02,uLen+.02);
  for(int i=0;i<4;i++){ vec2 v=p-c[i]; float r=length(v), a=atan(v.y,v.x), k=exp(-r*3.4); h+=rg(n2(vec2(a*9.+float(i)*7.,r*1.3)))*k*.030; }
  h+=rg(n2(vec2((p.x+p.y*.55)*5.,(p.y-p.x*.5)*1.1)))*.006; float e=min(min(p.x,1.-p.x),min(p.y,uLen-p.y)); h+=exp(-e*26.)*.016;
  h+=lo*(rg(n2(p*vec2(8.,5.)+3.))*.030+rg(n2(p*vec2(17.,12.)))*.016); return h; }
/* 攝影棚：一長一短兩盞柔光箱，加一圈天花板的微光 */
float box(float x,float a,float b,float s){ return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x)); }
float env(vec3 r){ float d=r.x*.8+r.y*.55; float k=box(d,.26,.44,.035)*box(r.y,-.5,.75,.12)*1.; k+=box(d,-.60,-.53,.02)*.55; k+=pow(max(0.,r.y),6.)*.25; return k; }
void main(){ if(vS<0.) discard; vec2 p=vF; if(p.x<0.||p.x>1.||p.y<0.||p.y>uLen) discard;
  if(uSh>.5){ float k=smoothstep(.01,.13,vZ)*.26; gl_FragColor=vec4(0.,0.,0.,k*(1.-uExit*.8)); return; }
  float o=clamp((uT-p.y)/.62,0.,1.), lo=clamp(o*1.2+uExit,0.,1.), e=.0035; float h=hgt(p,lo), hx=hgt(p+vec2(e,0.),lo)-h, hy=hgt(p+vec2(0.,e),lo)-h;
  vec3 n=normalize(vec3(-hx/e*1.15,hy/e*1.15,1.)); float ca=cos(vA), sa=sin(vA)*-uSide; n=normalize(vec3(n.x*ca+n.z*sa,n.y,n.z*ca-n.x*sa)); bool bk=n.z<0.; if(bk) n.z=-n.z;
  vec3 v=vec3((p.x-.5)*.35,-(p.y-uLen*.5)*.35,1.); v=normalize(v+vec3(uTilt.x,uTilt.y,0.)); vec3 r=reflect(-v,n); float f=.05+.95*pow(1.-clamp(dot(n,v),0.,1.),4.);
  float s=env(r)*(.30+.9*f+(bk?.22:0.)); vec3 R2=reflect(-v,normalize(n+vec3(.06,.02,0.))); s+=env(R2)*.12;
  float stress=0.; if(uT>0.&&p.y<uT+.03){ float w=.006+.010*n2(vec2(p.y*60.,1.)); stress=(1.-smoothstep(0.,w,vS))*.85+(1.-smoothstep(0.,.05,vS))*.16; }
  float tip=exp(-length((vec2(vS,p.y-uT))*vec2(14.,9.)))*step(.001,uT)*(1.-uExit)*.55*(.5+.5*n2(p*90.));
  float rim=box(min(min(p.x,1.-p.x),min(p.y,uLen-p.y)),-.01,.004,.002)*.35; float haze=.035+lo*.035+(bk?.05:0.)+f*.10;
  float a=clamp(haze+s*.95+stress+tip+rim,0.,.97); vec3 c=mix(vec3(.93,.95,.98),vec3(1.),clamp(s+stress,0.,1.)); gl_FragColor=vec4(c*a,a); }`;
function bzFilm(wrap,o){ const L=1.32, M=[.34,.16,.34,.5], cv=document.createElement("canvas"); cv.className="bzf"; cv.style.cssText=`left:${-M[0]*100}%;top:${-M[1]/L*100}%;width:${(1+M[0]+M[2])*100}%;height:${(L+M[1]+M[3])/L*100}%`; const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:true}); if(!gl) return null;
  const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)){ console.warn("film",gl.getShaderInfoLog(x)); return null; } return x; }, a=sh(gl.VERTEX_SHADER,BF_VS.replace("attribute vec2 p;","precision highp float; attribute vec2 p;")), b=sh(gl.FRAGMENT_SHADER,BF_FS); if(!a||!b) return null; const pg=gl.createProgram(); gl.attachShader(pg,a); gl.attachShader(pg,b); gl.linkProgram(pg); if(!gl.getProgramParameter(pg,gl.LINK_STATUS)) return null; gl.useProgram(pg);
  const NX=110, NY=70, P=[], I=[]; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++) P.push(i/NX,j/NY); for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const k=j*(NX+1)+i; I.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1); }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW); const ap=gl.getAttribLocation(pg,"p"); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
  const u={}; ["uBox","uSide","uT","uExit","uSh","uLen","uTilt"].forEach(k=>{ u[k]=gl.getUniformLocation(pg,k); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); wrap.appendChild(cv);
  const S={T:0,E:0,tx:0,ty:0,key:"",cv,draw(){ const w=cv.clientWidth, h=cv.clientHeight; if(!w) return; const d=Math.min(2,window.devicePixelRatio||1), W=Math.round(w*d), H=Math.round(h*d), k=[S.T.toFixed(4),S.E.toFixed(4),S.tx.toFixed(3),S.ty.toFixed(3),W].join(); if(k===S.key) return; S.key=k; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.uBox,-M[0],-M[1],1+M[0]+M[2],L+M[1]+M[3]); gl.uniform1f(u.uLen,L); gl.uniform1f(u.uT,S.T); gl.uniform1f(u.uExit,S.E); gl.uniform2f(u.uTilt,S.tx,S.ty);
      if(S.T>0) [-1,1].forEach(s=>{ gl.uniform1f(u.uSide,s); gl.uniform1f(u.uSh,1); gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0); }); gl.uniform1f(u.uSh,0); [-1,1].forEach(s=>{ gl.uniform1f(u.uSide,s); gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0); }); },
    end(){ try{ const x=gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); }catch(e){} wrap.remove(); } };
  S.draw(); return S; }
/* 塑膠膜的聲音：撕得越快越大聲、越尖 */
function bzFilmSnd(){ const ac=typeof sfxOn==="function"&&!sfxOn()?null:audioCtx(); if(!ac) return {crk(){}}; try{ ac.resume&&ac.resume(); }catch(e){} const n=ac.sampleRate*.5|0, b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(Math.random()<.06?1:.28); let t=0; return {crk(v){ const now=ac.currentTime; if(now-t<.035) return; t=now; try{ const s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(), l=.05+Math.random()*.06; s.buffer=b; s.playbackRate.value=.8+Math.random()*.7; f.type="highpass"; f.frequency.value=2200+v*2600; g.gain.setValueAtTime(Math.min(.3,.05+v*.25),now); g.gain.exponentialRampToValueAtTime(.001,now+l); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(now,Math.random()*.35,l+.02); }catch(e){} }}; }
/* 撕：手指往下拉，裂口跟著走（有一點阻力）；撕過七成就自己裂到底。不想拖，點一下也會撕 */
function bzFilmTear(F,st,mag,done){ const S=bzFilmSnd(), tip=document.createElement("div"); tip.className="bzf-tip"; tip.innerHTML=`<i></i><span>往下撕開</span>`; mag.appendChild(tip); let g=0, v=0, drag=null, auto=0, over=0, last=performance.now(), LT=0;
  const H=()=>mag.getBoundingClientRect().height/1.32, dn=e=>{ if(over) return; drag={y:e.clientY,g0:g,m:0,t:performance.now()}; tip.classList.add("off"); try{ st.setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); }, mv=e=>{ if(!drag||auto) return; const dy=(e.clientY-drag.y)/H(); drag.m=Math.max(drag.m,Math.abs(dy)); g=Math.max(g,Math.min(1.4,drag.g0+Math.max(0,dy)*1.08)); if(g>.95) auto=1; }, up=()=>{ if(drag&&drag.m<.02&&performance.now()-drag.t<350) auto=1; drag=null; };
  st.addEventListener("pointerdown",dn); st.addEventListener("pointermove",mv); st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up); st.style.touchAction="none";
  const f=now=>{ if(!mag.isConnected){ return; } const dt=Math.min(.05,(now-last)/1000); last=now; if(auto) g=Math.min(2.1,g+dt*(1.1+g*.9)); v+=((g-F.T)*130-v*17)*dt; F.T=Math.max(F.T,F.T+v*dt); const sp=(F.T-LT)/Math.max(dt,.001); if(F.T-LT>.004){ S.crk(Math.min(1,sp*.6)); if(Math.random()<.3) try{ navigator.vibrate&&navigator.vibrate(4); }catch(e){} } LT=F.T;
    if(F.T>1.5&&!over){ over=1; } if(over){ F.E=Math.min(1.25,F.E+dt*(.5+F.E*2.6)); if(Math.random()<.25) S.crk(.35); if(F.E>=1.25){ ["pointerdown","pointermove","pointerup","pointercancel"].forEach((k,i)=>st.removeEventListener(k,[dn,mv,up,up][i])); st.style.touchAction=""; tip.remove(); F.end(); done(); return; } } requestAnimationFrame(f); }; requestAnimationFrame(f); }
