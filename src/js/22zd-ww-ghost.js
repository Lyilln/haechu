/* 12/28 她：短局出局的人變成舞會上的小鬼（小姐／先生，圖是她生的），每天可以鬧一次。
   翻過來＝他的下一句話上下顛倒；偷字＝他的下一句話少幾個字；嚇一跳＝撲到他的畫面上。
   公開只寫「有鬼…」，不說是哪一隻，不然死掉的人可以用鬧誰來偷偷報身分。
   小姐或先生：先看後台帳號的性別，誰都可以自己換（記在 WW_GS，不動後台那份）。 */
const WW_GS="daisuki_ww_gs", GH_IM=k=>`co/vs/ww/gh/${k}.webp?v=1`;
const GH={flip:["翻過來","他的下一句話會上下顛倒"],eat:["偷字","他的下一句話會少幾個字"],boo:["嚇一跳","直接撲到他的畫面上"]};
/* 她：想當小姐還是先生都可以自己選，後台的性別只是預設；選的只記在 WW_GS，不寫進後台 */
const ghSex=u=>ghBotSex(u)||(S.get(WW_GS,{})||{})[String(u||"").toLowerCase()]||(typeof acSex==="function"&&acSex(u))||"";
function ghBotSex(u){ const m=/^bot:(\d+)/.exec(u||""); return m?(+m[1]%2?"f":"m"):""; }
const ghPre=()=>{ if(!ghPre.d){ ghPre.d=1; ["f_i","m_i","f_b","m_b","f_f","m_f"].forEach(k=>{ const i=new Image(); i.src=GH_IM(k); }); } };

/* ---------- 會動的小鬼（WebGL，一張圖切成格子，讓身體 QQ 的、尾巴會飄、會眨眼） ---------- */
function ghMake(cv,sex){ const gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:true}); if(!gl) return null; const N=26, V=[], I=[]; for(let j=0;j<=N;j++) for(let i=0;i<=N;i++) V.push(i/N,j/N); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=j*(N+1)+i; I.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1); }
  const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); return x; }, P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec2 a; varying vec2 u; uniform float t,fly,r,asp,poke; uniform vec2 pos,lag,sq,siz; void main(){ u=a; vec2 p=vec2(a.x*2.-1.,1.-a.y*2.);
    float tl=mix(smoothstep(-.18,-.85,p.y),smoothstep(-.05,.75,p.x),fly), hr=smoothstep(.15,.95,p.y)*(1.-fly*.5), rm=smoothstep(.3,.5,abs(p.x))*smoothstep(.35,-.05,abs(p.y+.02))*(1.-fly);
    vec2 d=vec2(0.); d.x+=(1.-fly)*tl*tl*sin(t*3.1-p.y*3.4)*.10; d.y+=fly*tl*tl*sin(t*6.5-p.x*4.6)*.13; d.x+=hr*sin(t*1.7+p.y*2.6)*.018; d.y+=hr*sin(t*2.3+p.x*4.)*.010; d.y+=rm*sin(t*4.2+p.x*1.5)*.045;
    float w=.10+.9*tl+.28*hr; d-=lag*w; d+=poke*.09*vec2(sin(p.y*6.-t*24.),sin(p.x*6.-t*21.));
    p=(p+d)*sq; float c=cos(r),s=sin(r); p=mat2(c,s,-s,c)*(p*vec2(siz.x,siz.y)); gl_Position=vec4(p.x/asp+pos.x,p.y+pos.y,0.,1.); }`));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float; varying vec2 u; uniform sampler2D m; uniform float bl,al,tw; uniform vec2 e1,e2; vec2 bk(vec2 q,vec2 e){ vec2 d=q-e; float k=smoothstep(.058,.044,length(d*vec2(1.,.95))); return vec2(q.x,e.y+mix(d.y,clamp(d.y/max(.12,1.-bl),-.045,.043),k)); }
    void main(){ vec2 q=u; if(bl>.01&&e1.x>0.){ q=bk(q,e1); q=bk(q,e2); } vec4 c=texture2D(m,q); float low=smoothstep(.52,.95,u.y); float a=c.a*al*(1.-low*.12+.03*tw); gl_FragColor=vec4(c.rgb*a,a); }`));
  gl.linkProgram(P); if(!gl.getProgramParameter(P,gl.LINK_STATUS)) return null; gl.useProgram(P); const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P,0,"a"); gl.linkProgram(P); gl.useProgram(P); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); const ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
  const L={}, U=n=>L[n]||(L[n]=gl.getUniformLocation(P,n)), T={}; ["i","b","f"].forEach(k=>{ const im=new Image(); im.onload=()=>{ const x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im); [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR)); T[k]={x,ar:im.width/im.height}; }; im.src=GH_IM(sex+"_"+k); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); const E={f:[[.4355,.3985],[.5853,.3745]],m:[[.4362,.3724],[.5861,.3517]]}[sex];
  const G={x:0,y:0,tx:0,ty:0,vx:0,vy:0,s:1,ts:1,lx:0,ly:0,wx:0,wy:0,q:0,vq:0,poke:0,al:1,tal:1,pose:"i",r:0,k:11,t:Math.random()*9,bl:0,nb:1.6,ph:1};
  function step(h){ G.t+=h; G.vx+=((G.tx-G.x)*G.k-G.vx*5.2)*h; G.vy+=((G.ty-G.y)*G.k-G.vy*5.2)*h; G.x+=G.vx*h; G.y+=G.vy*h; G.wx+=((G.vx*.30-G.lx)*120-G.wx*9)*h; G.wy+=((G.vy*.24-G.ly)*120-G.wy*9)*h; G.lx+=G.wx*h; G.ly+=G.wy*h; G.vq+=(-G.q*190-G.vq*8.5)*h; G.q+=G.vq*h; G.poke*=1-3.4*h; G.s+=(G.ts-G.s)*9*h; G.al+=(G.tal-G.al)*7*h; G.r+=((G.pose==="f"?0:-G.vx*.13)-G.r)*8*h; G.nb-=h; if(G.nb<0){ G.bl=1; if(G.nb<-.13){ G.bl=0; G.nb=Math.random()<.2?.18:1.6+Math.random()*3; } } }
  function draw(){ const w=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,devicePixelRatio||1), W=Math.round(w*d), Z=Math.round(H*d); if(!W||!Z) return; if(cv.width!==W||cv.height!==Z){ cv.width=W; cv.height=Z; } gl.viewport(0,0,W,Z); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); const x=T[G.pose]||T.i; if(!x) return; gl.bindTexture(gl.TEXTURE_2D,x.x); const f=G.pose==="f"?1:0, br=Math.sin(G.t*2.1)*.012, Y=G.s*(f?.80:1), u=(n,...v)=>gl["uniform"+v.length+"f"](U(n),...v);
    u("t",G.t); u("fly",f); u("r",G.r); u("asp",W/Z); u("poke",G.poke); u("pos",G.x,G.y+Math.sin(G.t*1.5)*.022); u("lag",Math.max(-.5,Math.min(.5,G.lx)),Math.max(-.5,Math.min(.5,G.ly))); u("sq",1-G.q*.7-br,1+G.q+br); u("siz",Y*x.ar,Y); u("bl",G.pose==="i"?G.bl*.93:0); u("al",G.al); u("tw",Math.sin(G.t*2)); const e=G.pose==="i"?E:[[-1,-1],[-1,-1]]; u("e1",...e[0]); u("e2",...e[1]); gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0); }
  let on=1,last=0; (function loop(ts){ if(!on) return; if(!cv.isConnected&&last){ stop(); return; } const d=Math.min(.05,((ts||0)-(last||ts||0))/1000); last=ts||0; for(let z=d;z>0;z-=1/90) step(Math.min(z,1/90)); draw(); requestAnimationFrame(loop); })();
  function stop(){ if(!on) return; on=0; const e=gl.getExtension("WEBGL_lose_context"); if(e) e.loseContext(); }
  return {G,step,draw,stop,to(x,y){ G.tx=x; G.ty=y; },at(x,y){ G.x=G.tx=x; G.y=G.ty=y; G.vx=G.vy=0; },pose(p){ if(G.pose!==p){ G.pose=p; G.vq+=p==="b"?5.2:2.6; } },jelly(v){ G.vq+=v||4; G.poke=1; }}; }

/* ---------- 規則 ---------- */
const ghCan=(r,me)=>!!(r&&r.qk&&r.st==="on"&&r.seats.some(s=>s.u===me)&&!r.alive[me]&&!(r.lwq||{})[me]);
const ghDay=(r,me)=>ghCan(r,me)&&r.ph==="day"&&!r.lw&&!r.gs&&(r.gu||{})[me]!==r.day;
function ghDo(r,me,k,t,now,sx){ if(!ghDay(r,me)||!GH[k]) return "現在不能鬧"; if(!t||!r.alive[t]) return "先選一個人"; if(k!=="boo"&&(r.gq||[]).some(q=>q.d===r.day&&q.u===t&&!q.x)) return "已經有鬼在他旁邊了，換一個人"; if(k!=="boo"&&qiMute(r,t)) return "他今天不能說話，換一個人";
  (r.gu=r.gu||{})[me]=r.day; const s=sx||ghSex(me)||"f"; if(k==="boo"){ r.bo=(r.bo||[]).filter(b=>b.d===r.day).concat({id:now,u:t,d:r.day,ts:now,s}); wwLog(r,`有鬼嚇了 ${wwNm(r,t)} 一跳`); } else r.gq=(r.gq||[]).filter(q=>q.d===r.day).concat({u:t,k,d:r.day,s}); return ""; }
/* 被鬧的人說話了：這一則就中招（從 wwSay、按鈕、電腦的話進來） */
function ghHit(r){ if(!r.qk||r.st!=="on") return; const m=r.ch[r.ch.length-1]; if(!m||m.c!=="pub"||m.fk||m.lw) return; fbHit(r,m); if(!(r.gq||[]).length) return; const q=r.gq.find(x=>x.u===m.u&&x.d===r.day&&!x.x); if(!q) return; q.x=1; m.gf=q.k; m.gs=q.s;
  if(q.k==="eat"){ const C=[...m.t], n=Math.max(1,Math.round(C.length*.34)), L=C.map((c,i)=>i).filter(i=>/\S/.test(C[i])).sort(()=>Math.random()-.5).slice(0,n); L.forEach(i=>{ C[i]="　"; }); m.t=C.join(""); } }
/* 電腦的鬼：一天最多一隻出來鬧 */
function ghBot(r,now){ const B=r.bt; if(B.ig===r.day||now-r.at<2e4) return false; B.ig=r.day; const D=wwU(r).filter(u=>qgBotU(u)&&!r.alive[u]); if(!D.length||Math.random()<.3) return false; const t=wwRnd1(wwAl(r)); return !ghDo(r,wwRnd1(D),wwRnd1(["flip","eat","boo"]),t,now); }

/* ---------- 畫面 ---------- */
const ghHead=(r,u)=>{ const s=ghSex(u)||"f"; return `<img class="gh-h" src="${GH_IM(s+"_i")}" alt="鬼">`; };
/* 出局那一頁：自己變成鬼 */
function ghOutHtml(r,me,why){ const s=ghSex(me); return s?`<div class="wwg-ann gh-an" id="wwAnn"><canvas class="gc-${s} gh-cv" id="ghMe" data-s="${s}"></canvas><h2>你變成鬼了</h2><p>${why}<br>留下來的話，每天可以鬧一個人</p><div class="wwg-two"><button class="wwg-btn" data-a="wwWatch">留下來鬧</button><button class="wwg-rib lg" data-a="wwQuit">${wwRib("離開，玩新的一局","lg")}</button></div><button class="gh-sw" data-a="ghSx" data-v="${s==="f"?"m":"f"}">換成${s==="f"?"先生":"小姐"}</button></div>`
  :`<div class="wwg-ann gh-an" id="wwAnn"><h2>你變成鬼了</h2><p>${why}<br>你想當哪一種鬼？</p><div class="gh-two"><button data-a="ghSx" data-v="f"><img src="${GH_IM("f_i")}" alt="">小姐</button><button data-a="ghSx" data-v="m"><img src="${GH_IM("m_i")}" alt="">先生</button></div></div>`; }
function ghMount(){ const c=document.getElementById("ghMe"); if(!c||c._g) return; const g=c._g=ghMake(c,c.dataset.s)||{none:1}; if(g.none) return; g.at(0,-.9); g.G.al=0; g.G.s=.75; g.to(0,0); c.addEventListener("pointerdown",e=>{ const b=c.getBoundingClientRect(); g.jelly(5); g.pose("b"); g.to(((e.clientX-b.left)/b.width-.5)*.5,.08); clearTimeout(c._t); c._t=setTimeout(()=>{ g.pose("i"); g.to(0,0); },650); }); }
const ghBar=(r,me)=>!ghCan(r,me)?"":ghDay(r,me)?`<button class="qi-b gh-b" data-a="ghOpen"><img src="${GH_IM((ghSex(me)||"f")+"_i")}" alt=""><span>去鬧一個人</span></button>`:`<span class="wwg-lb">${(r.gu||{})[me]===r.day?"今天鬧過了，明天再來":"白天才能出來鬧"}</span>`;
function ghSheet(){ const r=wwGet(wwRid()), me=wwMe(); if(!ghDay(r,me)) return; const D=ui.ghD=ui.ghD&&ui.ghD.id===r.id?ui.ghD:{id:r.id,k:"flip"}, o=document.getElementById("wwSheet"), el=o&&o._gh?o:document.createElement("div"), s=ghSex(me)||"f"; el._gh=1; el.id="wwSheet"; el.className="ww-sh";
  el.innerHTML=`<div class="ww-shc ww-ml qi-s gh-s"><img src="${GH_IM(s+"_"+(D.k==="boo"?"b":D.k==="eat"?"f":"i"))}" alt=""><h3>去鬧一個人</h3><div class="gh-k">${Object.keys(GH).map(k=>`<button class="${D.k===k?"on":""}" data-a="ghSel" data-k="k" data-v="${k}">${GH[k][0]}</button>`).join("")}</div><p>${GH[D.k][1]}</p><div class="qi-l">${wwAl(r).map(u=>`<button class="${D.t===u?"on":""}" data-a="ghSel" data-k="t" data-v="${esc(u)}"><i>${wwSeatN(r,u)}</i>${esc(wwNm(r,u))}</button>`).join("")}</div><button class="wwg-btn" data-a="ghGo">出發</button><p class="n">一天一次，沒有人知道是哪一隻鬼</p></div>`; if(!el.parentNode){ if(o) o.remove(); document.body.appendChild(el); } }
/* 全螢幕的小鬼：fly＝抱著字溜過去、flip＝飄到那則訊息旁邊翻它、boo＝撲過來 */
function ghFly(kind,sex,el){ if(document.getElementById("ghFx")||document.hidden) return false; const c=document.createElement("canvas"); c.id="ghFx"; c.className="gh-fx"; document.body.appendChild(c); const g=ghMake(c,sex); if(!g){ c.remove(); return false; } const W=innerWidth,H=innerHeight,X=x=>(x/W-.5)*2,Y=y=>(.5-y/H)*2, at=(ms,f)=>setTimeout(()=>{ if(c.isConnected) f(); },ms), b=el&&el.getBoundingClientRect(), by=b?Y(b.top+b.height/2):0, bx=b?X(b.left+b.width/2):0; g.G.al=0;
  if(kind==="boo"){ g.at(0,-1.3); g.G.s=g.G.ts=.24; g.to(0,-.1); at(650,()=>{ g.pose("b"); g.G.k=26; g.G.ts=Math.min(.78,W/H*1.35); g.to(0,.02); try{ navigator.vibrate&&navigator.vibrate(60); }catch(e){} }); at(1000,()=>g.jelly(5)); at(1500,()=>g.jelly(3)); at(2100,()=>{ g.pose("i"); g.G.k=8; g.G.ts=.3; g.to(.2,1.7); }); at(2900,()=>{ g.G.tal=0; }); at(3300,()=>{ g.stop(); c.remove(); }); }
  else if(kind==="eat"){ g.G.s=g.G.ts=.21; g.G.pose="f"; g.at(1.7,by+.12); g.G.k=5; g.to(bx+.1,by+.10); at(1150,()=>{ g.jelly(4); }); at(1500,()=>{ g.G.k=7; g.to(-2.1,by+.45); }); at(3100,()=>{ g.stop(); c.remove(); }); }
  else { g.G.s=g.G.ts=.2; g.at(bx+.5,by+.9); g.to(Math.min(.62,bx+.42),by+.13); at(850,()=>{ g.pose("b"); g.jelly(4); }); at(1500,()=>{ g.pose("i"); g.G.k=8; g.to(bx+.7,by+1.5); g.G.tal=.0; }); at(2500,()=>{ g.stop(); c.remove(); }); } return true; }
/* 畫面更新後看看有沒有鬼要出來（每件事每支手機一次） */
function ghCheck(r){ if(!r.qk||wwRid()!==r.id||r.st!=="on") return; ghMount(); if(document.getElementById("fbPop")||fbCheck(r)) return; if(!(r.ch||[]).some(x=>x.gf==="ng")&&(!wwAl(r).length||Object.values(r.alive).every(x=>x))) return; ghPre(); if(document.getElementById("wwRv")||document.getElementById("qiPop")||document.getElementById("wwDw")||r.ph!=="day") return; const me=wwMe(), n=Date.now(), b=(r.bo||[]).find(x=>x.u===me&&x.d===r.day&&n-x.ts<9e4);
  if(b&&!document.getElementById("ghFx")&&qiOnce(`${r.id}:b${b.id}`)){ ghFly("boo",b.s); return; }
  const m=(r.ch||[]).filter(x=>x.gf&&n-x.ts<12e3).pop(); if(m&&!document.getElementById("ghFx")&&qiOnce(`${r.id}:g${m.ts}`)){ const L=document.querySelectorAll("#wwCm .gf p"); ghFly(m.gf,m.gs||"f",L[L.length-1]); } }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a^='gh']"); if(!t||!wwRS()||!/^gh(Open|Sel|Go|Sx)$/.test(t.dataset.a)) return; const a=t.dataset.a, id=wwRid(), me=wwMe();
  if(a==="ghSx"){ const v=t.dataset.v; mkEdit(WW_GS,x=>{ const c=Object.assign({},x||{}); c[String(me).toLowerCase()]=v; return {v:c}; }).then(()=>wwRr()).catch(()=>toast("沒存到，再試一次")); }
  else if(a==="ghOpen"){ ui.ghD=null; ghSheet(); }
  else if(a==="ghSel"){ ui.ghD[t.dataset.k]=t.dataset.v; ghSheet(); }
  else if(a==="ghGo"){ if(t._b) return; const D=ui.ghD||{}, r0=wwGet(id), er=r0?ghDo(JSON.parse(JSON.stringify(r0)),me,D.k,D.t,Date.now()):"等一下再試"; if(er){ toast(er); return; } t._b=1; wwEdit(id,r=>!r||ghDo(r,me,D.k,D.t,Date.now())?false:r).then(ok=>{ t._b=0; if(!ok){ toast("沒送出，再試一次"); return; } const w=document.getElementById("wwSheet"); if(w) w.remove(); toast(D.k==="boo"?`去嚇 ${wwNm(r0,D.t)} 了`:`躲在 ${wwNm(r0,D.t)} 旁邊，等他說話`); }); } });
