/* 12/15 生日咖啡廳・門口條幅（重做）
   - 掛在遮陽棚下緣，7 個扣環整排掛著，布會跟著微風輕輕晃（簡單的布料物理：格點＋重力＋風＋扣環固定）
   - 照片照條幅比例 4.4:1 裁切，不拉伸；皺褶只用光影做，照片本身不扭曲
   - 上傳前先調位置（拖曳、縮放）→ 可以先「在門口預覽」→ 按「掛上去」才真的掛
   - 掛的人之後可以再回來調整位置
   條幅資料：c.banner={id,img,by,name,ts,fx,fy,z}（fx/fy＝照片要對準的中心 0~1，z＝放大倍率 ≥1） */
const CFBN={AR:4.4, X0:.119, X1:.881, Y:.338, PINS:7};
const cfBnP=b=>({fx:b&&b.fx!=null?+b.fx:.5, fy:b&&b.fy!=null?+b.fy:.4, z:Math.max(1,+(b&&b.z)||1)});
function cfBnCrop(iw,ih,p){ const AR=CFBN.AR; let cw=Math.min(iw,ih*AR), ch=cw/AR; cw/=p.z; ch/=p.z;
  const sx=Math.max(0,Math.min(iw-cw,p.fx*iw-cw/2)), sy=Math.max(0,Math.min(ih-ch,p.fy*ih-ch/2)); return {sx,sy,sw:cw,sh:ch}; }

/* 門口那條布 */
function cfBnRun(cv,img,p){ const st=cv.parentElement; if(!st) return;
  const dpr=Math.min(2,window.devicePixelRatio||1); let SW=0, SH=0, pts=[], cons=[], ties=[], NX=19, NY=5, rx=0, ry=0, X0=0, X1=0, Y0=0, BH=0, t=0, last=0;
  const cr=cfBnCrop(img.naturalWidth,img.naturalHeight,p), c=cv.getContext("2d"), id=(i,j)=>j*NX+i;
  const setup=()=>{ SW=st.offsetWidth; SH=st.offsetHeight; if(!SW||!SH) return false; cv.width=Math.round(SW*dpr); cv.height=Math.round(SH*dpr);
    X0=CFBN.X0*SW; X1=CFBN.X1*SW; Y0=CFBN.Y*SH; BH=(X1-X0)/CFBN.AR; rx=(X1-X0)*1.012/(NX-1); ry=BH/(NY-1); pts=[]; cons=[];
    const step=(NX-1)/(CFBN.PINS-1);
    for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const x=X0+i*(X1-X0)/(NX-1), y=Y0+j*ry; pts.push({x,y,px:x,py:y,pin:j===0&&i%step===0}); }
    for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ if(i<NX-1) cons.push([id(i,j),id(i+1,j),rx]); if(j<NY-1) cons.push([id(i,j),id(i,j+1),ry]);
      if(i<NX-1&&j<NY-1){ const d=Math.hypot(rx,ry); cons.push([id(i,j),id(i+1,j+1),d]); cons.push([id(i+1,j),id(i,j+1),d]); } }
    ties=[[id(0,NY-1),X0+2,Y0+BH+SH*.004],[id(NX-1,NY-1),X1-2,Y0+BH+SH*.004]];
    for(let k=0;k<120;k++) sim(); return true; };
  const sim=()=>{ t+=1/30; const wind=(Math.sin(t*1.3)*.035+Math.sin(t*3.7+1)*.015)*SW/390, g=.18*2*SW/390;
    for(const q of pts){ if(q.pin) continue; const vx=(q.x-q.px)*.97, vy=(q.y-q.py)*.97; q.px=q.x; q.py=q.y; q.x+=vx+wind*(.5+.5*Math.sin(q.y*.08+t*2)); q.y+=vy+g; }
    for(let k=0;k<10;k++){ for(const [a,b,r] of cons){ const A=pts[a], B=pts[b], dx=B.x-A.x, dy=B.y-A.y, d=Math.hypot(dx,dy)||1, f=(d-r)/d*.5, ox=dx*f, oy=dy*f; if(!A.pin){ A.x+=ox; A.y+=oy; } if(!B.pin){ B.x-=ox; B.y-=oy; } }
      const L=SH*.01; for(const [i,x,y] of ties){ const q=pts[i], dx=x-q.x, dy=y-q.y, d=Math.hypot(dx,dy); if(d>L){ q.x+=dx*(1-L/d)*.5; q.y+=dy*(1-L/d)*.5; } } } };
  const X=(o,cx,cy,k)=>[cx+(o[0]-cx)*k,cy+(o[1]-cy)*k];
  const tri=(s0,s1,s2,d0,d1,d2)=>{ const gx=(d0[0]+d1[0]+d2[0])/3, gy=(d0[1]+d1[1]+d2[1])/3, a0=X(d0,gx,gy,1.08), a1=X(d1,gx,gy,1.08), a2=X(d2,gx,gy,1.08);
    c.save(); c.beginPath(); c.moveTo(a0[0],a0[1]); c.lineTo(a1[0],a1[1]); c.lineTo(a2[0],a2[1]); c.closePath(); c.clip();
    const [u0,v0]=s0,[u1,v1]=s1,[u2,v2]=s2,[x0,y0]=d0,[x1,y1]=d1,[x2,y2]=d2, D=u0*(v1-v2)-u1*(v0-v2)+u2*(v0-v1); if(!D){ c.restore(); return; }
    c.transform((x0*(v1-v2)-x1*(v0-v2)+x2*(v0-v1))/D,(y0*(v1-v2)-y1*(v0-v2)+y2*(v0-v1))/D,(u0*(x1-x2)-u1*(x0-x2)+u2*(x0-x1))/D,(u0*(y1-y2)-u1*(y0-y2)+u2*(y0-y1))/D,
      (u0*(v1*x2-v2*x1)-u1*(v0*x2-v2*x0)+u2*(v0*x1-v1*x0))/D,(u0*(v1*y2-v2*y1)-u1*(v0*y2-v2*y0)+u2*(v0*y1-v1*y0))/D);
    c.drawImage(img,0,0); c.restore(); };
  const draw=()=>{ c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,SW,SH); const P=q=>[q.x,q.y], lw=Math.max(.8,SW/390);
    /* 牆上的影子 */
    /* 12/17 她：影子很假（一條硬硬的黑邊）→ 用 shadowBlur 做柔和的影子：上面扣在牆上幾乎沒影子，越往下布離牆越遠，影子越往下、越散、越淡；
       形狀畫在畫面外，只讓影子落進來（布本身不會被蓋黑） */
    /* 12/18 修：iPhone 的 Safari 算 shadowBlur 跟電腦不一樣，第一次打開時條幅四周會出現一大圈黑框 → 不用 shadowBlur，
       改成把影子形狀畫在很小的畫布上再放大貼回來（放大時自然變模糊），每支手機看起來都一樣 */
    { const shape=(x,dy0,dy1)=>{ x.beginPath(); for(let i=0;i<NX;i++){ const q=pts[id(i,0)]; x[i?"lineTo":"moveTo"](q.x,q.y+dy0); } for(let j=1;j<NY;j++){ const q=pts[id(NX-1,j)], k=j/(NY-1); x.lineTo(q.x+k*1.5*lw,q.y+dy0+(dy1-dy0)*k); } for(let i=NX-2;i>=0;i--){ const q=pts[id(i,NY-1)]; x.lineTo(q.x,q.y+dy1); } for(let j=NY-2;j>0;j--){ const q=pts[id(0,j)], k=j/(NY-1); x.lineTo(q.x-k*1.5*lw,q.y+dy0+(dy1-dy0)*k); } x.closePath(); };
      const soft=(key,k,col,dy0,dy1)=>{ const S=cv[key]||(cv[key]=document.createElement("canvas")), w=Math.max(1,Math.ceil(SW*k)), h=Math.max(1,Math.ceil(SH*k)); if(S.width!==w||S.height!==h){ S.width=w; S.height=h; }
        const x=S.getContext("2d"); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,w,h); x.setTransform(k,0,0,k,0,0); x.fillStyle=col; shape(x,dy0,dy1); x.fill();
        c.save(); c.imageSmoothingEnabled=true; c.drawImage(S,0,0,w/k,h/k); c.restore(); };
      soft("_sh1",1/14,"rgba(25,12,0,.26)",3*lw,13*lw);   /* 大範圍的柔影：越往下越散 */
      soft("_sh2",1/4,"rgba(20,10,0,.24)",1*lw,5*lw); }   /* 靠近布邊的接觸影 */
    /* 下面兩角綁在牆上的繩子 */
    c.strokeStyle="rgba(240,230,210,.85)"; c.lineWidth=lw; c.beginPath(); ties.forEach(([i,x,y],k)=>{ const q=pts[i]; c.moveTo(q.x,q.y); c.lineTo(x+(k?5:-5)*lw,y+5*lw); }); c.stroke();
    /* 布＋照片 */
    for(let j=0;j<NY-1;j++) for(let i=0;i<NX-1;i++){ const A=pts[id(i,j)], B=pts[id(i+1,j)], C=pts[id(i,j+1)], D2=pts[id(i+1,j+1)];
      const u0=cr.sx+i/(NX-1)*cr.sw, u1=cr.sx+(i+1)/(NX-1)*cr.sw, v0=cr.sy+j/(NY-1)*cr.sh, v1=cr.sy+(j+1)/(NY-1)*cr.sh;
      tri([u0,v0],[u1,v0],[u0,v1],P(A),P(B),P(C)); tri([u1,v0],[u1,v1],[u0,v1],P(B),P(D2),P(C)); }
    /* 皺褶的光影（整條一個漸層，不會有格線） */
    const L=pts[id(0,0)].x, R=pts[id(NX-1,0)].x, gr=c.createLinearGradient(L,0,R,0);
    for(let i=0;i<NX;i++){ let sl=0, cm=0; for(let j=0;j<NY;j++){ const q=pts[id(Math.min(NX-1,i+1),j)], o=pts[id(Math.max(0,i-1),j)], n=(i>0&&i<NX-1)?2:1; cm+=1-(q.x-o.x)/(rx*n); sl+=(q.y-o.y)/(rx*n); } sl/=NY; cm/=NY;
      const rp=Math.sin(i*.55-t*1.8)*.12+Math.sin(i*1.3+t*1.1)*.05, sh=Math.max(-.25,Math.min(.4,sl*.9+cm*2.4+rp));
      gr.addColorStop(Math.min(1,Math.max(0,(pts[id(i,2)].x-L)/(R-L||1))), sh>0?`rgba(30,15,0,${sh.toFixed(3)})`:`rgba(255,250,240,${(-sh*.4).toFixed(3)})`); }
    c.save(); c.beginPath(); for(let i=0;i<NX;i++){ const q=pts[id(i,0)]; c[i?"lineTo":"moveTo"](q.x,q.y); } for(let j=1;j<NY;j++){ const q=pts[id(NX-1,j)]; c.lineTo(q.x,q.y); } for(let i=NX-2;i>=0;i--){ const q=pts[id(i,NY-1)]; c.lineTo(q.x,q.y); } for(let j=NY-2;j>0;j--){ const q=pts[id(0,j)]; c.lineTo(q.x,q.y); } c.closePath();
    c.fillStyle=gr; c.fill(); const gv=c.createLinearGradient(0,Y0,0,Y0+BH); gv.addColorStop(0,"rgba(0,0,0,.18)"); gv.addColorStop(.12,"rgba(0,0,0,0)"); gv.addColorStop(.85,"rgba(0,0,0,0)"); gv.addColorStop(1,"rgba(0,0,0,.12)"); c.fillStyle=gv; c.fill(); c.restore();
    /* 扣環 */
    /* 12/17 她：扣環很假（灰色圓點）→ 真的金屬雞眼：外圈有立體亮面、中間是穿過去的洞；上排用 S 掛勾掛在遮雨棚邊 */
    { const R1=2.9*lw, R2=1.35*lw; const eye=(q,hook)=>{ const x=q.x, y=q.y+R1*1.2;
        if(hook){ c.save(); c.lineCap="round"; c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=1.3*lw; c.beginPath(); c.moveTo(x+.6*lw,y-R2*.2+.8*lw); c.quadraticCurveTo(x+2.4*lw,y-3.6*lw,x+.6*lw,Y0-4.2*lw+.8*lw); c.stroke();
          const gh=c.createLinearGradient(x-2*lw,0,x+2*lw,0); gh.addColorStop(0,"#6f6a63"); gh.addColorStop(.45,"#e9e5dc"); gh.addColorStop(1,"#7b756c"); c.strokeStyle=gh; c.lineWidth=1.05*lw; c.beginPath(); c.moveTo(x,y-R2*.2); c.quadraticCurveTo(x+1.8*lw,y-3.8*lw,x,Y0-4.2*lw); c.stroke(); c.restore(); }
        c.save(); c.fillStyle="rgba(0,0,0,.22)"; c.beginPath(); c.arc(x+.25*lw,y+.7*lw,R1+.35*lw,0,Math.PI*2); c.fill();   /* 扣環的小影子（不用 shadowBlur） */
        const g=c.createLinearGradient(x-R1,y-R1,x+R1,y+R1); g.addColorStop(0,"#f4efe4"); g.addColorStop(.35,"#b9b1a2"); g.addColorStop(.6,"#8c8577"); g.addColorStop(1,"#d9d3c6");
        c.fillStyle=g; c.beginPath(); c.arc(x,y,R1,0,Math.PI*2); c.arc(x,y,R2,0,Math.PI*2,true); c.fill(); c.restore();
        const gi=c.createRadialGradient(x+R2*.3,y+R2*.3,0,x,y,R2); gi.addColorStop(0,"rgba(40,25,10,.55)"); gi.addColorStop(1,"rgba(10,5,0,.85)"); c.fillStyle=gi; c.beginPath(); c.arc(x,y,R2,0,Math.PI*2); c.fill();   /* 洞裡看到的暗處 */
        c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=.5*lw; c.beginPath(); c.arc(x,y,R1-.5*lw,Math.PI*1.05,Math.PI*1.65); c.stroke();
        c.strokeStyle="rgba(0,0,0,.35)"; c.beginPath(); c.arc(x,y,R2+.25*lw,Math.PI*1.1,Math.PI*1.7); c.stroke(); };
      pts.filter(q=>q.pin).forEach(q=>eye(q,true)); [pts[id(0,NY-1)],pts[id(NX-1,NY-1)]].forEach((q,k)=>eye({x:q.x+(k?-1:1)*R1*1.2,y:q.y-R1*2.4},false)); }
    const dk=cv.closest(".ph-night")?.4:cv.closest(".ph-dusk,.ph-dawn")?.15:0; if(dk){ c.save(); c.globalCompositeOperation="source-atop"; c.fillStyle=`rgba(20,12,30,${dk})`; c.fillRect(0,0,SW,SH); c.restore(); } };
  const loop=ts=>{ if(!cv.isConnected) return; requestAnimationFrame(loop); if(document.hidden||ts-last<33) return; last=ts;
    if(st.offsetWidth!==SW||st.offsetHeight!==SH){ if(!setup()) return; } sim(); draw(); };
  if(setup()) draw(); requestAnimationFrame(loop); }
function cfBnBoot(){ document.querySelectorAll("canvas.cf2-cloth:not([data-on])").forEach(async cv=>{ cv.dataset.on="1";
  try{ const src=cv.dataset.src||await mediaSrc(cv.dataset.img); if(!src) return; const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
    const [fx,fy,z]=(cv.dataset.p||"").split(",").map(Number); cfBnRun(cv,img,cfBnP({fx,fy,z})); }catch(e){} }); }
setInterval(()=>{ if(document.querySelector("canvas.cf2-cloth:not([data-on])")) cfBnBoot(); },500);

/* 門口那條的 HTML（外觀頁呼叫）：預覽中就用草稿 */
function cfBnHtml(c){ const pv=ui.cfBnPv&&ui.cfBnPv.mid===c.mid?ui.cfBnPv:null;
  if(pv) return `<canvas class="cf2-cloth" data-src="${pv.src}" data-p="${pv.p.fx},${pv.p.fy},${pv.p.z}"></canvas>`;
  if(!c.banner) return ""; const p=cfBnP(c.banner); return `<canvas class="cf2-cloth" data-img="${c.banner.img}" data-p="${p.fx},${p.fy},${p.z}" data-keep="bn:${c.banner.img}:${p.fx},${p.fy},${p.z}"></canvas><button class="cf2-bnhit" data-a="cfBnHit" data-v="${c.banner.img}" aria-label="看門口條幅"></button>`; }
function cfBnBar(c){ const pv=ui.cfBnPv&&ui.cfBnPv.mid===c.mid;
  if(pv) return `<div class="cf2-bnpv"><small>這是掛上去的樣子</small><div><button data-a="cfBnBack">回去調整</button><button class="p" data-a="cfBnOk">${ui.cfBnPv.edit?"儲存":"掛上去"}</button></div></div>`;
  if(!cfFan()) return ""; if(!c.banner) return `<label class="cf2-banup">＋ 掛門口條幅（只能一張）<input type="file" accept="image/*" id="cfBanner" data-v="${c.mid}"></label>`;
  if(c.banner.by&&c.banner.by===cfMe()) return `<button class="cf2-banup" data-a="cfBnEdit" data-v="${c.mid}">調整門口條幅</button>`; return ""; }

/* 調整畫面 */
function cfBnSheet(o){ const old=document.getElementById("cfBnSh"); if(old) old.remove();
  const w=document.createElement("div"); w.id="cfBnSh"; w.className="cf2-bns";
  w.innerHTML=`<i class="cf2-bns-dim" data-x="1"></i><div class="cf2-bns-p" role="dialog" aria-label="掛門口條幅"><b>${o.edit?"調整門口條幅":"掛門口條幅"}</b><small>拖曳照片移動位置，雙指或下面滑桿放大縮小</small>
    <div class="cf2-bns-fr"><canvas></canvas><i></i></div><div class="cf2-bns-h"><span>條幅比例 4.4 : 1</span><span>臉放在中間那格最好看</span></div>
    <div class="cf2-bns-z"><span>縮放</span><input type="range" min="1" max="4" step=".01" value="${o.p.z}">${o.edit?"":`<label>換一張<input type="file" accept="image/*"></label>`}</div>
    <div class="cf2-bns-b"><button data-x="1">取消</button><button data-pv="1">在門口預覽</button><button class="p" data-ok="1">${o.edit?"儲存":"掛上去"}</button></div></div>`;
  document.body.appendChild(w);
  const fr=w.querySelector(".cf2-bns-fr"), cv=fr.querySelector("canvas"), c=cv.getContext("2d"), rg=w.querySelector('input[type="range"]');
  let img=null; const p=o.p;
  const paint=()=>{ if(!img) return; const W=fr.clientWidth, H=Math.round(W/CFBN.AR), d=Math.min(2,window.devicePixelRatio||1); cv.width=W*d; cv.height=H*d; cv.style.height=H+"px";
    const k=cfBnCrop(img.naturalWidth,img.naturalHeight,p); c.drawImage(img,k.sx,k.sy,k.sw,k.sh,0,0,W*d,H*d);
    /* 實際用到的中心點寫回去，拖到邊邊時不會越拖越遠 */
    p.fx=(k.sx+k.sw/2)/img.naturalWidth; p.fy=(k.sy+k.sh/2)/img.naturalHeight; };
  const load=src=>new Promise(res=>{ const i=new Image(); i.onload=()=>{ img=i; o.src=src; paint(); res(); }; i.onerror=()=>{ toast("這張照片讀不出來"); res(); }; i.src=src; });
  load(o.src);
  /* 拖曳＋雙指縮放 */
  const P=new Map(); let g0=null;
  const begin=()=>{ const v=[...P.values()]; g0=v.length>=2?{d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y),z:p.z}:v.length?{x:v[0].x,y:v[0].y,fx:p.fx,fy:p.fy}:null; };
  fr.addEventListener("pointerdown",e=>{ fr.setPointerCapture(e.pointerId); P.set(e.pointerId,{x:e.clientX,y:e.clientY}); begin(); });
  fr.addEventListener("pointermove",e=>{ if(!P.has(e.pointerId)||!g0||!img) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); const v=[...P.values()];
    if(v.length>=2&&g0.d){ p.z=Math.max(1,Math.min(4,g0.z*Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)/g0.d)); rg.value=p.z; }
    else if(v.length===1&&g0.x!=null){ const k=cfBnCrop(img.naturalWidth,img.naturalHeight,p), s=k.sw/fr.clientWidth; p.fx=g0.fx-(v[0].x-g0.x)*s/img.naturalWidth; p.fy=g0.fy-(v[0].y-g0.y)*s/img.naturalHeight; }
    paint(); });
  const up=e=>{ P.delete(e.pointerId); begin(); }; fr.addEventListener("pointerup",up); fr.addEventListener("pointercancel",up);
  rg.addEventListener("input",()=>{ p.z=+rg.value; paint(); });
  const fi=w.querySelector('.cf2-bns-z input[type="file"]'); if(fi) fi.addEventListener("change",()=>{ const f=fi.files&&fi.files[0]; fi.value=""; if(!f) return; o.file=f; p.fx=.5; p.fy=.4; p.z=1; rg.value=1; load(URL.createObjectURL(f)); });
  w.addEventListener("click",async e=>{ const t=e.target;
    if(t.closest("[data-x]")){ w.remove(); ui.cfBnPv=null; return; }
    if(t.closest("[data-pv]")){ w.remove(); ui.cfBnPv={...o,p:{...p}}; render(); return; }
    if(t.closest("[data-ok]")){ w.remove(); await cfBnSave({...o,p:{...p}}); } }); }

async function cfBnSave(o){ try{ const c0=cfCur(o.mid); if(!c0){ toast("這間咖啡廳現在不能佈置"); return; }
    if(o.edit){ const c2=cfCur(o.mid); if(!c2.banner||c2.banner.by!==cfMe()){ toast("只有掛的人可以調整"); return; } Object.assign(c2.banner,{fx:+o.p.fx.toFixed(4),fy:+o.p.fy.toFixed(4),z:+o.p.z.toFixed(3)}); cfPut(c2); ui.cfBnPv=null; render(); toast("條幅位置調整好了"); return; }
    /* 已經有人掛了就掛不了（按鈕本來就會消失；這裡是兩個人同時按的情況）：不上傳、不偷偷改貼到海報牆 */
    if(c0.banner){ ui.cfBnPv=null; render(); toast("門口條幅剛剛已經有人掛了"); return; }
    const r=await cfUp(o.file,"cf2"), c2=cfCur(o.mid); if(c2.banner){ ui.cfBnPv=null; render(); toast("門口條幅剛剛已經有人掛了"); return; }
    const it={id:"x"+Date.now().toString(36),img:r.id,by:cfMe(),name:ME.name,ts:Date.now(),...(o.o?{o:o.o}:{}),fx:+o.p.fx.toFixed(4),fy:+o.p.fy.toFixed(4),z:+o.p.z.toFixed(3)};
    ui.cfBnPv=null; c2.banner=it; toast("門口條幅掛好了");
    cfPut(c2); render(); }catch(e){ console.warn("cfBnSave",e); toast("這個檔案讀不出來"); } }

document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="cfBnEdit"],[data-a="cfBnBack"],[data-a="cfBnOk"]'); if(!t) return; e.stopImmediatePropagation(); e.preventDefault();
  const a=t.dataset.a;
  if(a==="cfBnEdit"){ const c=cfCur(t.dataset.v); if(!c||!c.banner) return; mediaSrc(c.banner.img).then(src=>{ if(src) cfBnSheet({mid:c.mid,edit:true,src,p:cfBnP(c.banner)}); else toast("條幅照片還在載入，等一下再試"); }); return; }
  const pv=ui.cfBnPv; if(!pv) return;
  if(a==="cfBnBack"){ ui.cfBnPv=null; render(); cfBnSheet(pv); return; }
  if(a==="cfBnOk") cfBnSave(pv); },true);
