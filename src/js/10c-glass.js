/* ===== 導覽列的液態玻璃（1/2 她：要最接近真的液態玻璃）=====
   平常：就是一般的導覽列（10b-nav.js、81-nav.css）。按住、拖曳、換頁的那一下，才在上面蓋一片畫布，
   用 WebGL 畫「水滴」：經過的圖示變色、在邊緣彎曲、有彩光，會隨速度拉長，停下來收回成淡灰色膠囊，再把畫布收掉。
   ・只給沒套主題的人；SNS 那條、套主題的人、減少動態、手機不支援 → 用原本的光圈（AN.lens）
   ・支援的手機在另一條線（Worker）畫，頁面在忙也不會卡；不支援就在主線畫
   ・iPhone 不讓網頁折彎後面的照片，所以彎的是圖示和字 */
function glsCore(cv,post){
  const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"high-performance"}); if(!gl) return null;
  const VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS=`precision highp float;
uniform sampler2D N,T;uniform vec2 R,C,H;uniform float D,M,V,K,G;uniform vec4 P;uniform vec3 B;
float sd(vec2 p,vec2 h){float r=min(h.x,h.y);vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec4 tn(sampler2D s,vec2 p){return texture2D(s,p/R);}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D, q=p-C; float d=sd(q,H), aa=clamp(.5-d*D,0.,1.);
  vec2 n=normalize(vec2(sd(q+vec2(.6,0.),H)-sd(q-vec2(.6,0.),H),sd(q+vec2(0.,.6),H)-sd(q-vec2(0.,.6),H))+1e-5);
  vec4 o=vec4(0.);
  float sh=exp(-max(sd(q-vec2(0.,4.),H),0.)/7.)*.16*M*(1.-aa); o=vec4(vec3(.08,.05,.16)*sh,sh);
  if(aa<1.) o=over(tn(N,p)*(1.-aa),o);
  if(aa>0.){
    float e=mix(.01,17.,M), t=clamp(-d/e,0.,1.), b=1.-sqrt(max(0.,1.-(1.-t)*(1.-t))), z=1.+.13*M;
    vec2 s0=C+q/z, of=n*b*(21.+V*9.)*M; float ca=(.10+.10*V)*M; vec2 f=q/H*1.1*M*(.35+b);
    vec4 r=tn(T,s0+of*(1.-ca*2.2)-f), g=tn(T,s0+of), l=tn(T,s0+of*(1.+ca*2.2)+f);
    float A=max(r.a,max(g.a,l.a)); vec3 c=vec3(r.r+B.r*(A-r.a),g.g+B.g*(A-g.a),l.b+B.b*(A-l.a));
    vec4 gla=mix(vec4(P.rgb*P.a,P.a),vec4(vec3(.20*G),.20*G),M);
    float rim=1.-smoothstep(0.,1.1,abs(d+.7)), band=(1.-smoothstep(0.,7.5,-d))*M, li=dot(n,normalize(vec2(-.45,-1.)));
    float top=pow(max(li,0.),2.5), bot=pow(max(-li,0.),3.);
    float wv=.5+.5*sin(q.x*.13+q.y*.21+C.x*.05);
    vec3 rb=hue(fract(atan(n.y,n.x)/6.283*2.+C.x*.006+d*.055)); float ra=band*(.16+.42*V)*(.25+.75*abs(n.x))*(.45+.55*wv);
    gla=over(vec4(rb*ra,ra),gla);
    float dk=(1.-smoothstep(0.,4.5,abs(d+4.2)))*M*(.10*K)*(.3+.7*abs(n.y)); gla=over(vec4(vec3(.05,.03,.12)*dk,dk),gla);
    vec4 x=over(vec4(c,A),gla);
    float sp=clamp((rim*(.35+.65*top+.5*bot)+(1.-smoothstep(0.,5.,-d))*(top*.55+bot*.38))*M*G,0.,1.); x=over(vec4(vec3(sp),sp),x);
    float ln=(1.-smoothstep(0.,.8,abs(d+.3)))*.26*M*K; x=over(vec4(vec3(.1,.07,.2)*ln,ln),x);
    o=over(x*aa,o*(1.-aa)+vec4(0.));
  }
  gl_FragColor=o;
}`;
  const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)||"sh"); return x; };
  const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U={}; ["N","T","R","C","H","D","M","V","K","G","P","B"].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,"a"); gl.linkProgram(pr); gl.useProgram(pr); Object.keys(U).forEach(k=>U[k]=gl.getUniformLocation(pr,k)); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const TX=[0,1].map(i=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t); [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b)); return t; });
  gl.uniform1i(U.N,0); gl.uniform1i(U.T,1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const raf=typeof requestAnimationFrame==="function"?f=>requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);
  let g=null,x=0,v=0,m=0,mv=0,tx=0,hold=false,drag=false,run=false,last=0,first=false,sm=0;
  const draw=()=>{ const sp=Math.min(1,Math.abs(sm)/1500), st=sp*.2, hw=g.w/2*(1+.34*m)*(1+st), hh=g.h/2-g.pad+(g.pad+3.5)*m-st*6*m;
    gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.R,g.W,g.H); gl.uniform2f(U.C,g.mx+x,g.my+g.h/2); gl.uniform2f(U.H,hw,hh); gl.uniform1f(U.D,g.dpr); gl.uniform1f(U.M,Math.max(0,Math.min(1.08,m))); gl.uniform1f(U.V,sp*Math.min(1,m)); gl.uniform1f(U.K,g.dark?.5:1); gl.uniform1f(U.G,g.dark?.5:1); gl.uniform4fv(U.P,g.pill); gl.uniform3fv(U.B,g.back);
    gl.drawArrays(gl.TRIANGLES,0,3); };
  const step=(dt)=>{ const k=drag?950:330, c=drag?52:29; v+=((tx-x)*k-v*c)*dt; x+=v*dt; const far=Math.abs(tx-x)>g.w*.16, mt=hold||far?1:0; mv+=((mt-m)*(mt?620:260)-mv*(mt?44:27))*dt; m+=mv*dt; sm+=(v-sm)*Math.min(1,dt*22); };
  const tick=now=>{ if(!run) return; let dt=Math.min(.034,Math.max(.001,(now-last)/1000)); last=now; for(let i=0;i<4;i++) step(dt/4); draw();
    if(!first){ first=true; post({on:1}); }
    if(!hold&&Math.abs(tx-x)<.25&&Math.abs(v)<4&&Math.abs(m)<.012&&Math.abs(mv)<.15){ run=false; x=tx; v=m=mv=sm=0; draw(); post({off:1}); return; } raf(tick); };
  return {set(c){ g=c; if(cv.width!==c.pw||cv.height!==c.ph){ cv.width=c.pw; cv.height=c.ph; } [c.n,c.t].forEach((b,i)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,TX[i]); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,c.pw,c.ph,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(b)); }); },
    go(a){ if(!g) return; if(!run){ x=a.from; v=m=mv=sm=0; } tx=a.to; hold=!!a.hold; drag=!!a.drag; if(!run){ run=true; first=false; last=(typeof performance!=="undefined"?performance.now():0); raf(t=>{ last=t-16; tick(t); }); } },
    stop(){ run=false; hold=false; gl.clear(gl.COLOR_BUFFER_BIT); },
    shot(a){ x=a.x; sm=a.v||0; m=a.m; draw(); } };
}
const GLS=(()=>{ const MX=26, MY=22; let cv=null, eng=null, wk=null, bad=0, sig="", cfg=null, on=false, nav0=null, wt=0, cur=0, busy=0, wd=0;
  const IMG=new Map(), root0=document.documentElement;
  const okNav=n=>n&&!n.classList.contains("sn-nav2")&&!root0.hasAttribute("data-th")&&!thCur();
  const end=()=>{ on=false; busy=0; clearTimeout(wt); wt=setTimeout(prep,120); clearTimeout(wd); root0.classList.remove("gls-on"); const c=cv; requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(c&&!busy) c.style.visibility="hidden"; })); };
  const got=m=>{ if(m.fail){ kill(); return; } if(m.on&&busy){ on=true; cv.style.visibility="visible"; root0.classList.add("gls-on"); } else if(m.off&&!m.seq||m.off&&m.seq===busy) end(); };
  function kill(){ try{ if(wk) wk.terminate(); }catch(e){} wk=null; eng=null; if(cv) cv.remove(); cv=null; sig=""; end(); }
  function mk(){ if(cv||bad>1) return !!cv; cv=document.createElement("canvas"); cv.id="gls"; cv.setAttribute("aria-hidden","true"); document.body.appendChild(cv);
    if(!bad&&cv.transferControlToOffscreen&&window.Worker) try{ const src="let E=null;"+glsCore.toString()+";onmessage=e=>{const d=e.data;try{if(d.cv){E=glsCore(d.cv,m=>postMessage(m));if(!E)postMessage({fail:1});}else if(E)E[d.f](d.a);}catch(x){postMessage({fail:String(x)});}}";
      const u=URL.createObjectURL(new Blob([src],{type:"text/javascript"})); wk=new Worker(u); wk.onmessage=e=>{ if(e.data.fail){ bad=1; kill(); return; } got(e.data); }; wk.onerror=()=>{ bad=1; kill(); }; const o=cv.transferControlToOffscreen(); wk.postMessage({cv:o},[o]); return true; }catch(e){ bad=1; try{ wk&&wk.terminate(); }catch(x){} wk=null; cv.remove(); cv=document.createElement("canvas"); cv.id="gls"; document.body.appendChild(cv); }
    try{ eng=glsCore(cv,got); }catch(e){ eng=null; } if(!eng){ bad=2; cv.remove(); cv=null; return false; }
    cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); bad=Math.max(bad,1); kill(); }); return true; }
  const call=(f,a,tr)=>{ if(wk) wk.postMessage({f,a},tr||[]); else if(eng) eng[f](a); };
  const svgImg=(el,col)=>{ const k=col+el.outerHTML; let I=IMG.get(k); if(!I){ I=new Image(); I.src="data:image/svg+xml,"+encodeURIComponent(el.outerHTML.replace(/<svg[^>]*>/,m=>m.replace(/class="[^"]*"/,'xmlns="http://www.w3.org/2000/svg" width="128" height="128"')).replace(/currentColor/g,col)); IMG.set(k,I); if(IMG.size>90) IMG.delete(IMG.keys().next().value); } return I; };
  /* 先把整排圖示畫成兩張圖（沒選到的、選到的），按下去才能馬上動 */
  function prep(){ const nav=document.querySelector("#root > .nav"), W0=nav&&nav.querySelector(".nav-in"); if(!okNav(nav)||!W0||busy||bad>1||document.hidden) return; const z=ZM(), r=W0.getBoundingClientRect(); if(r.width<100||r.height<30) return;
    const B=[...W0.querySelectorAll(".nav-btn")], dark=root0.dataset.theme==="dark", cs=getComputedStyle(W0), cN=cs.getPropertyValue("--nvc").trim()||"#17131f", cT=cs.getPropertyValue("--nvo").trim()||"#7A2FF5", bd=cs.getPropertyValue("--nvr").trim()||"#F0284A", dpr=Math.min(3,window.devicePixelRatio||2);
    const s=[dark,Math.round(r.width),Math.round(r.height),dpr,cN,cT,B.map(b=>b.dataset.v+b.textContent+(b.querySelector(".nvw")||{}).className).join()].join("|"); if(s===sig&&cv){ place(W0); return; }
    const need=B.map(b=>{ const ic=b.querySelector(".ui-ic"); return ic?[svgImg(ic.querySelector(".o"),cN),svgImg(ic.querySelector(".f"),cT)]:null; }); if(need.some(x=>!x)) return;
    if(need.some(x=>x.some(i=>!i.complete||!i.naturalWidth))){ clearTimeout(wt); wt=setTimeout(prep,90); return; }
    if(!mk()) return; const u=dpr/1, w=r.width+MX*2*z, h=r.height+MY*2*z, pw=Math.round(w*u), ph=Math.round(h*u), F=getComputedStyle(B[0]), fs=parseFloat(F.fontSize);
    const k0=(()=>{ const q=B[0].querySelector(".ui-ic").getBoundingClientRect(), o=B[0].querySelector(".ui-ic").offsetWidth; return o?q.width/o:z; })();
    const ox=r.left-MX*z, oy=r.top-MY*z;
    const one=j=>{ const c=document.createElement("canvas"); c.width=pw; c.height=ph; const g=c.getContext("2d"); g.scale(u,u);
      B.forEach((b,i)=>{ const q=b.querySelector(".ui-ic").getBoundingClientRect(), bx=b.querySelector(".nvb"); g.drawImage(need[i][j],q.left-ox,q.top-oy,q.width,q.height);
        if(bx){ const y=bx.getBoundingClientRect(), rr=(a,b2,c2,d2)=>{ const R=Math.min(c2,d2)/2; g.beginPath(); g.moveTo(a+R,b2); g.arcTo(a+c2,b2,a+c2,b2+d2,R); g.arcTo(a+c2,b2+d2,a,b2+d2,R); g.arcTo(a,b2+d2,a,b2,R); g.arcTo(a,b2,a+c2,b2,R); g.closePath(); g.fill(); }, m=2*k0;
          g.globalCompositeOperation="destination-out"; g.fillStyle="#000"; rr(y.left-ox-m,y.top-oy-m,y.width+m*2,y.height+m*2); g.globalCompositeOperation="source-over"; g.fillStyle=bd; rr(y.left-ox,y.top-oy,y.width,y.height);
          if(bx.textContent){ const f=getComputedStyle(bx); g.fillStyle="#fff"; g.font=`${f.fontWeight} ${parseFloat(f.fontSize)*k0}px ${f.fontFamily}`; g.textAlign="center"; g.textBaseline="alphabetic"; const M=g.measureText("8"); g.fillText(bx.textContent,y.left-ox+y.width/2,y.top-oy+y.height/2+(M.actualBoundingBoxAscent||parseFloat(f.fontSize)*.7)/2); } }
        const tn=[...b.childNodes].find(x=>x.nodeType===3&&x.textContent.trim()); if(tn){ const S=tn.textContent; g.fillStyle=j?cT:cN; g.font=`${F.fontWeight} ${fs*k0}px ${F.fontFamily}`; g.textAlign="left"; g.textBaseline="alphabetic"; const M=g.measureText("Hg"), A=M.fontBoundingBoxAscent||fs*k0*.95, D=M.fontBoundingBoxDescent||fs*k0*.25, ra=document.createRange();
          for(let n=0;n<S.length;n++){ if(!S[n].trim()) continue; ra.setStart(tn,n); ra.setEnd(tn,n+1); const y=ra.getBoundingClientRect(); g.fillText(S[n],y.left-ox,y.top-oy+(y.height-A-D)/2+A); } } });
      return g.getImageData(0,0,pw,ph).data.buffer; };
    try{ const n=one(0), t=one(1), pad=5*z, hex=(H,a)=>{ const x=H.match(/\w\w/g).map(v=>parseInt(v,16)/255); return a==null?x.slice(0,3):[x[0],x[1],x[2],a]; };
      cfg={W:w,H:h,pw,ph,dpr:u,mx:MX*z+pad,my:MY*z,w:(r.width-pad*2)/B.length,h:r.height,pad,dark,n,t,pill:dark?[1,1,1,.13]:[.24,.2,.36,.12],back:dark?[.16,.14,.2]:[.96,.95,.98],N:B.length,z};
      call("set",cfg,wk?[n,t]:null); sig=s; place(W0); }catch(e){ bad=2; kill(); } }
  function place(W0){ if(!cv||!cfg) return; const r=W0.getBoundingClientRect(), z=ZM(); cv.style.width=cfg.W/z+"px"; cv.style.height=cfg.H/z+"px"; cv.style.left=(r.left/z-MX)+"px"; cv.style.top=(r.top/z-MY)+"px"; const q=cv.getBoundingClientRect(), dx=r.left-MX*z-q.left, dy=r.top-MY*z-q.top; if(Math.abs(dx)>.4||Math.abs(dy)>.4){ cv.style.left=(r.left/z-MX+dx/z)+"px"; cv.style.top=(r.top/z-MY+dy/z)+"px"; } }
  const mid=i=>cfg.w*(i+.5);
  /* 頁面換掉、導覽列不見 → 馬上收起來 */
  function guard(){ if(!busy) return; if(!nav0||!nav0.isConnected||!okNav(nav0)||getComputedStyle(nav0).display==="none"||!nav0.offsetHeight){ call("stop"); cv&&(cv.style.visibility="hidden"); end(); return; } requestAnimationFrame(guard); }
  function go(nav,a){ const W0=nav.querySelector(".nav-in"); if(!busy){ place(W0); busy=1; nav0=nav; requestAnimationFrame(guard); } nav0=nav; clearTimeout(wd); if(!a.hold) wd=setTimeout(()=>{ call("stop"); end(); },2600); call("go",a); }
  const ready=nav=>!!(cv&&cfg&&sig&&okNav(nav)&&AN.ok()&&nav.querySelectorAll(".nav-btn").length===cfg.N&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches));
  return {warm(t){ clearTimeout(wt); wt=setTimeout(prep,t||160); }, ready,
    to(nav,f,i){ if(!ready(nav)) return false; go(nav,{from:mid(f),to:mid(i)}); return true; },
    press(nav,i){ if(!ready(nav)) return false; go(nav,{from:mid(i),to:mid(i),hold:1}); return true; },
    drag(nav,clientX,i){ if(!ready(nav)) return -1; const r=nav.querySelector(".nav-in").getBoundingClientRect(), px=clientX-r.left-cfg.pad, lo=cfg.w/2, hi=cfg.w*(cfg.N-.5), x=px<lo?lo-Math.min(8,(lo-px)*.18):px>hi?hi+Math.min(8,(px-hi)*.18):px; go(nav,{from:mid(i),to:x,hold:1,drag:1}); return Math.max(0,Math.min(cfg.N-1,Math.floor(px/cfg.w))); },
    get busy(){ return busy; }, get st(){ return {bad,worker:!!wk,eng:!!eng,sig:!!sig,cfg,on}; }, shot(a){ cv.style.visibility="visible"; root0.classList.add("gls-on"); call("shot",a); }, mid };
})();
addEventListener("resize",()=>GLS.warm(300)); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) GLS.warm(200); });
try{ document.fonts&&document.fonts.ready.then(()=>GLS.warm(50)); }catch(e){}
new MutationObserver(()=>GLS.warm(60)).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","data-th"]});
