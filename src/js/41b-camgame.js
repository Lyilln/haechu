/* =========================================================
   12/9 打歌舞台・追鏡頭：舞台上好幾台攝影機，正在拍的那台亮紅燈（ON AIR），點它＝抓住鏡頭
   ・抓對亮綠燈、抓錯亮紅燈；上面的提詞器會先提示下一台
   ・每首歌、每個節目、每週，每位成員玩一輪（20 秒）；分數＝鏡頭表現（0～100）
   ・鏡頭表現加到那個節目的票數：全部成員鏡頭表現的平均 ÷ 10（最多 +10 票），沒玩的成員算 0
   ========================================================= */
const CAMG="daisuki_camg", CAM_N=5, CAM_SEC=20;
const camAll=()=>S.get(CAMG,{})||{};
const camScores=(sid,show,wk)=>((((camAll()[wk||curWeek()]||{})[show])||{})[sid])||{};
function camBonus(sid,show,wk){ if(CAM_OFF) return 0; try{ const so=songOf(sid); if(!so||so.demo) return 0; const mems=Object.keys(MEMBERS).filter(m=>MEMBERS[m].group===so.gid); if(!mems.length) return 0; const C=camScores(sid,show,wk); return Math.round(mems.reduce((a,m)=>a+(+C[m]||0),0)/mems.length/10); }catch(e){ return 0; } }
const camMine=(sid,show,mid,wk)=>{ const v=camScores(sid,show,wk)[mid]; return v==null?null:+v; };
/* 打歌戰況那一列右邊的小按鈕 */
const CAM_OFF=1;   /* 12/9 先收起來：入口、票數加成都關掉，代碼留著 */
const camOn=mid=>{ if(CAM_OFF) return false; try{ return String((MEMBERS[mid]||{}).name||"").toUpperCase()==="HUSSEY"; }catch(e){ return false; } };   /* 12/9 先只開給 HUSSEY 帳號試 */
function camBtn(sid,show,mid){ if(!sid||!mid||!camOn(mid)) return ""; const v=camMine(sid,show,mid); return v!=null?`<button class="cam-go" data-a="camGo" data-v="${show}" data-s="${sid}" data-m="${mid}" data-t="1">鏡頭 ${v}・再玩</button>`:`<button class="cam-go" data-a="camGo" data-v="${show}" data-s="${sid}" data-m="${mid}">追鏡頭</button>`; }
/* 12/9 照她給的示範影片重做：3D 舞台，從台上看出去（觀眾席應援棒、桁架燈、攝影機和搖臂），左右滑看四周；
   正在拍的那台攝影機紅燈亮＋外圈亮，點外圈＝接住鏡頭；上面提詞器先提示下一台；SCORE /100、COMBO、暫停演出 */
const CAM_RIGS=[["CAM 01",-1.05,-.35,-.6],["CAM 02",1.15,-.35,-.9],["JIB 01",-.4,.7,-3,1],["CAM 03",4.3,0,2.3],["CAM 04",-4.5,0,2.5]];
const CAM_TP=["笑一個","副歌要來了","最後一句，看鏡頭","手指鏡頭","眨眼一下","轉身之後找鏡頭"];
const CAM_DUR=30;
function camOpen(show,sid,mid,test){ mid=mid||(ACCOUNTS[myEmail()]||{}).member||""; if(!mid){ toast("要用藝人帳號才能上台"); return; } if(!test&&camMine(sid,show,mid)!=null){ toast("這個節目這週已經上過台了"); return; }
  const so=songOf(sid)||(()=>{ try{ return grpSong((MEMBERS[mid]||{}).group); }catch(e){ return null; } })(), title=so?so.title:"ON STAGE", sh=(SHOWS.find(x=>x.id===show)||{}).name||"";
  const el=document.createElement("div"); el.className="cam3";
  el.innerHTML=`<div class="cam3-gl"></div><div class="cam3-rings"></div>
    <header class="cam3-h"><small>${esc(sh.toUpperCase())} / ON STAGE</small><b>${esc(title)}</b><button class="cam3-pause">暫停演出</button></header>
    <div class="cam3-hud"><span><small>SCORE</small><b class="cam3-sc">0</b><em>/ 100</em></span><span><small>COMBO</small><b class="cam3-cb">跟隨鏡頭</b></span></div>
    <div class="cam3-cue"></div><div class="cam3-st"></div>
    <div class="cam3-tp"><small>PROMPTER</small><b>準備好了嗎？</b><i><u></u></i></div>
    <div class="cam3-intro"><b>追鏡頭</b><p>你站在打歌舞台上。<br>哪台攝影機亮紅燈，就是正在拍你，點它接住鏡頭。<br>左右滑可以看四周，提詞器會先告訴你下一台。</p><button class="cam3-go">開始演出</button><button class="cam3-x">先不要</button></div>`;
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("on"));
  const $=q=>el.querySelector(q), tp=$(".cam3-tp b"), tpBar=$(".cam3-tp u"), cue=$(".cam3-cue"), st=$(".cam3-st"), ringBox=$(".cam3-rings");
  let R=null, scene, cam, raf=0, alive=true, yaw=0, yawT=0, gt=0, last=0, running=false, paused=false, ended=false;
  let live=-1, nextI=-1, liveAt=0, liveWin=1.7, nextAt=0, hit=0, miss=0, wrong=0, combo=0, best=0, score=0, N=0, per=0, rigs=[], crowd=null, beams=[];
  const close=()=>{ alive=false; cancelAnimationFrame(raf); try{ R&&R.dispose(); }catch(e){} el.classList.remove("on"); setTimeout(()=>el.remove(),300); };
  $(".cam3-x").onclick=close;
  const say=(t,k)=>{ st.textContent=t; st.className="cam3-st "+(k||""); };
  /* ---- 3D ---- */
  const build=()=>{ const T=THREE; R=X3.renderer(false); R.setPixelRatio(Math.min(devicePixelRatio||1,1.6)); R.setClearColor(0x07050b,1); $(".cam3-gl").appendChild(R.domElement);
    v=new T.Vector3(); dO=new T.Object3D(); scene=new T.Scene(); scene.fog=new T.Fog(0x07050b,9,26); cam=new T.PerspectiveCamera(58,1,.1,80); cam.position.set(0,1.65,6.2);
    scene.add(new T.HemisphereLight(0x8c7cff,0x120a18,.55)); const key=new T.DirectionalLight(0xffffff,.5); key.position.set(0,6,4); scene.add(key);
    const M=(c,r=.7,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
    const box=(w,h,d,mat,x,y,z)=>{ const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat); o.position.set(x,y,z); scene.add(o); return o; };
    box(16,.2,4,M(0x14101c,.35,.2),0,-.1,5);   // 舞台
    box(16,.04,.06,new T.MeshBasicMaterial({color:0xb79cff}),0,.01,3.02);   // 舞台邊燈條
    box(30,.1,10,M(0x0c0a10,.9),0,-1.25,-1);   // 觀眾席地板
    // 舞台前的監聽喇叭
    [-1.6,1.6].forEach(x=>{ const w=box(.8,.32,.55,M(0x1b1a20,.6,.3),x,.16,3.5); w.rotation.x=-.5; const g=box(.6,.22,.02,M(0x0a0a0c,.9),x,.22,3.24); g.rotation.x=-.5; });
    // 護欄
    for(let x=-9;x<=9;x+=.5) box(.04,.9,.04,M(0x8a8794,.4,.8),x,-.8,-1.3); box(18,.05,.05,M(0x8a8794,.4,.8),0,-.35,-1.3); box(18,.05,.05,M(0x8a8794,.4,.8),0,-.8,-1.3);
    // 觀眾席應援棒（InstancedMesh，會晃）
    { const n=520, g=new T.BoxGeometry(.05,.28,.05), m=new T.MeshBasicMaterial({color:0xffffff}); crowd=new T.InstancedMesh(g,m,n); crowd.userData.p=[];
      const cols=[0xffffff,0xffffff,0xf3d1ff,0xff8fc7,0xb79cff], d=new T.Object3D(), c=new T.Color();
      for(let i=0;i<n;i++){ const z=-1.8-Math.random()*13, x=(Math.random()-.5)*(14+(-z)*1.1), y=-.2+(-z)*.12+Math.random()*.25; crowd.userData.p.push([x,y,z,Math.random()*6.28]); d.position.set(x,y,z); d.updateMatrix(); crowd.setMatrixAt(i,d.matrix); crowd.setColorAt(i,c.setHex(cols[i%cols.length])); }
      scene.add(crowd);
      const sp=new T.Sprite(new T.SpriteMaterial({map:X3.glowTex(),color:0xb79cff,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false})); sp.position.set(0,.6,-7); sp.scale.set(26,4,1); scene.add(sp); }
    // 桁架＋燈
    { const tm=M(0x2a2830,.5,.7); [-1.5,2.5].forEach(z=>{ box(20,.08,.08,tm,0,5.2,z); box(20,.08,.08,tm,0,4.8,z); for(let x=-10;x<=10;x+=.8){ const b=box(.04,.5,.04,tm,x,5,z); b.rotation.z=.6; } });
      for(let x=-7;x<=7;x+=2.33){ const l=box(.22,.28,.22,M(0x111,.5,.5),x,4.6,-1.5); const lens=new T.Mesh(new T.CircleGeometry(.08,16),new T.MeshBasicMaterial({color:x%2?0xff8fc7:0xb79cff})); lens.position.set(x,4.45,-1.39); scene.add(lens);
        const cone=new T.Mesh(new T.ConeGeometry(1.4,6,24,1,true),new T.MeshBasicMaterial({color:0xc9b8ff,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})); cone.position.set(x,1.6,-3.2); cone.rotation.x=-.5; scene.add(cone); beams.push(cone); } }
    /* 12/9 精修：廣播攝影機（機身、多段鏡頭、遮光罩、觀景窗、提把、電池）、底座推車＋油壓雲台＋搖桿、戴耳機的攝影師（手握搖桿）、桁架搖臂＋配重＋遙控雲台 */
    let envT=null; try{ envT=X3.env(R); }catch(e){}
    const body=new T.MeshStandardMaterial({color:0x26252c,roughness:.42,metalness:.35}), dark=new T.MeshStandardMaterial({color:0x0e0e11,roughness:.5,metalness:.3}),
      metal=new T.MeshStandardMaterial({color:0x8d8a96,roughness:.28,metalness:.9}), rub=new T.MeshStandardMaterial({color:0x111013,roughness:.9}), cloth=new T.MeshStandardMaterial({color:0x17151b,roughness:.95}),
      skin=new T.MeshStandardMaterial({color:0x2a2228,roughness:.8}), glass=new T.MeshStandardMaterial({color:0x1a2340,roughness:.05,metalness:1}), red=new T.MeshStandardMaterial({color:0xb3122a,roughness:.4}); if(envT) [metal,glass,body].forEach(m=>{ m.envMap=envT; m.envMapIntensity=m===body?.15:.45; });
    const P=(geo,mat,x,y,z,rx=0,ry=0,rz=0,par)=>{ const o=new T.Mesh(geo,mat); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); (par||scene).add(o); return o; };
    const tube=(par,mat,a,b2,r)=>{ const A=new T.Vector3(...a), B=new T.Vector3(...b2), L=A.distanceTo(B), o=new T.Mesh(new T.CylinderGeometry(r,r,L,8),mat); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()); par.add(o); return o; };
    /* 攝影機本體（鏡頭朝 -z），回傳 {grp, tally} */
    const camBody=par=>{ const c=new T.Group(); par.add(c);
      P(X3.rbox(.3,.3,.56,.05),body,0,0,0,0,0,0,c); P(X3.rbox(.26,.24,.04,.02),dark,0,0,.29,0,0,0,c);   // 機身＋背板
      P(X3.rbox(.2,.18,.14,.03),dark,0,-.01,.36,0,0,0,c);   // 電池
      P(X3.rbox(.012,.16,.36,.005),metal,.152,.02,-.02,0,0,0,c);   // 側邊飾條
      [[.15,.13,.12,-.34],[.13,.12,.14,-.47],[.125,.125,.03,-.56],[.12,.11,.12,-.63]].forEach(([r1,r2,h,z],i)=>P(new T.CylinderGeometry(r2,r1,h,28),i===2?metal:dark,0,0,z,Math.PI/2,0,0,c));   // 多段鏡頭＋對焦環
      for(let i=0;i<10;i++) P(new T.BoxGeometry(.012,.02,.1),rub,Math.cos(i/10*6.28)*.135,Math.sin(i/10*6.28)*.135,-.47,0,0,i/10*6.28,c);   // 鏡頭上的防滑紋
      const hood=new T.Group(); hood.position.z=-.74; c.add(hood); [[0,.105,.3,.012],[0,-.105,.3,.012]].forEach(([x,y,w,h])=>P(new T.BoxGeometry(w,h,.12),dark,x,y,0,0,0,0,hood)); [[.145,0],[-.145,0]].forEach(([x,y])=>P(new T.BoxGeometry(.012,.22,.12),dark,x,y,0,0,0,0,hood));   // 方形遮光罩
      P(new T.CircleGeometry(.105,28),glass,0,0,-.695,0,Math.PI,0,c);   // 鏡片
      P(X3.rbox(.12,.1,.2,.02),body,-.12,.21,-.1,0,0,0,c); P(new T.CylinderGeometry(.04,.045,.1,16),rub,-.12,.21,.04,Math.PI/2,0,0,c);   // 觀景窗＋眼罩
      P(new T.TorusGeometry(.09,.015,8,24,Math.PI),metal,.05,.15,-.05,0,Math.PI/2,0,c);   // 提把
      P(new T.CylinderGeometry(.008,.008,.18,6),metal,.12,.24,.12,0,0,.15,c);   // 天線
      const tally=P(new T.SphereGeometry(.035,12,10),new T.MeshBasicMaterial({color:0x3a2a30}),0,.17,-.2,0,0,0,c); P(new T.BoxGeometry(.08,.05,.05),dark,0,.165,-.2,0,0,0,c).visible=false;
      return {c,tally}; };
    /* 攝影師（站在攝影機後面，手伸到搖桿） */
    const operator=(par,x,z)=>{ const g=new T.Group(); g.position.set(x,0,z); par.add(g);
      const tor=new T.LatheGeometry([[0,0],[.17,0],[.2,.15],[.21,.38],[.2,.5],[.15,.58],[0,.6]].map(([r,y])=>new T.Vector2(r,y)),18); P(tor,cloth,0,.82,0,0,0,0,g);
      [-.09,.09].forEach(px=>{ P(new T.CylinderGeometry(.075,.06,.82,10),cloth,px,.41,0,0,0,0,g); P(X3.rbox(.1,.07,.2,.03),rub,px,.035,-.04,0,0,0,g); });   // 腿＋鞋
      P(new T.CylinderGeometry(.05,.06,.08,10),skin,0,1.45,0,0,0,0,g); P(new T.SphereGeometry(.11,18,14),skin,0,1.58,-.01,0,0,0,g); P(new T.SphereGeometry(.115,18,10,0,6.28,0,1.5),cloth,0,1.6,.01,-.2,0,0,g);   // 頭＋帽子
      P(new T.TorusGeometry(.12,.012,6,20,Math.PI),dark,0,1.6,0,0,Math.PI/2,0,g); [-1,1].forEach(k=>P(new T.CylinderGeometry(.045,.045,.03,14),dark,k*.115,1.57,0,0,0,Math.PI/2,g));   // 耳機
      [-1,1].forEach(k=>{ tube(g,cloth,[k*.2,1.35,0],[k*.24,1.12,-.18],.045); tube(g,cloth,[k*.24,1.12,-.18],[k*.18,1.18,-.42],.04); P(new T.SphereGeometry(.04,10,8),skin,k*.18,1.18,-.44,0,0,0,g); });   // 手臂伸到搖桿
      return g; };
    /* 底座推車＋油壓雲台＋搖桿 */
    const pedestal=(par,h)=>{ const g=new T.Group(); par.add(g);
      for(let i=0;i<3;i++){ const a=i/3*6.28+.5, ex=Math.cos(a)*.42, ez=Math.sin(a)*.42; tube(g,metal,[0,.12,0],[ex,.1,ez],.03); P(new T.CylinderGeometry(.045,.045,.04,14),rub,ex,.05,ez,0,0,Math.PI/2,g); P(new T.BoxGeometry(.05,.07,.05),dark,ex,.1,ez,0,0,0,g); }   // 三腳＋輪子
      P(new T.CylinderGeometry(.09,.11,.2,16),dark,0,.18,0,0,0,0,g); P(new T.CylinderGeometry(.05,.05,h-.35,14),metal,0,.28+(h-.35)/2,0,0,0,0,g); P(new T.CylinderGeometry(.065,.065,.18,14),dark,0,h-.2,0,0,0,0,g);   // 柱子
      P(new T.TorusGeometry(.22,.018,6,28),metal,0,h-.35,0,Math.PI/2,0,0,g);   // 方向盤圈
      P(X3.rbox(.18,.12,.18,.03),dark,0,h-.06,0,0,0,0,g);   // 油壓雲台
      [-1,1].forEach(k=>{ tube(g,metal,[k*.09,h,.06],[k*.18,h+.02,.44],.014); P(new T.CylinderGeometry(.022,.022,.09,10),rub,k*.18,h+.02,.46,Math.PI/2.4,0,0,g); });   // 兩支搖桿
      return g; };
    CAM_RIGS.forEach(([nm,x,y,z,jib],i)=>{ const g=new T.Group(); g.position.set(x,y,z); scene.add(g); let head;
      if(jib){ /* 搖臂：地上三腳底座、斜上去的桁架臂、後面配重、前端遙控雲台吊著攝影機 */
        const piv=new T.Vector3(x+2.6,-1.2+1.6,z-1.6), tip=new T.Vector3(x,y+1.55+.35,z);
        const bs=new T.Group(); bs.position.set(piv.x,-1.2,piv.z); scene.add(bs); for(let k=0;k<3;k++){ const a=k/3*6.28; tube(bs,metal,[0,1.5,0],[Math.cos(a)*.7,0,Math.sin(a)*.7],.035); } P(new T.CylinderGeometry(.08,.08,.3,12),dark,0,1.55,0,0,0,0,bs);
        const dir=tip.clone().sub(piv).normalize(), back=piv.clone().sub(dir.clone().multiplyScalar(1.6)), up=new T.Vector3(0,1,0), side=new T.Vector3().crossVectors(dir,up).normalize().multiplyScalar(.09);
        const A=back.clone(), B=tip.clone().sub(dir.clone().multiplyScalar(.25)); const rails=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([sx,sy])=>[A.clone().add(side.clone().multiplyScalar(sx)).add(up.clone().multiplyScalar(sy*.09)),B.clone().add(side.clone().multiplyScalar(sx*.6)).add(up.clone().multiplyScalar(sy*.055))]);
        rails.forEach(([a2,b3])=>tube(scene,metal,a2.toArray(),b3.toArray(),.016));
        for(let k=0;k<14;k++){ const t0=k/14, t1=(k+1)/14, L=(r,t)=>r[0].clone().lerp(r[1],t); tube(scene,metal,L(rails[k%2?0:1],t0).toArray(),L(rails[k%2?1:0],t1).toArray(),.008); tube(scene,metal,L(rails[k%2?2:3],t0).toArray(),L(rails[k%2?3:2],t1).toArray(),.008); }
        for(let k=0;k<4;k++) P(new T.CylinderGeometry(.16,.16,.05,20),dark,A.x-dir.x*.05*k,A.y-.2-k*.055,A.z-dir.z*.05*k,0,0,0);   // 配重片
        const yoke=new T.Group(); yoke.position.set(tip.x,tip.y,tip.z); scene.add(yoke); P(new T.CylinderGeometry(.04,.04,.16,10),dark,0,-.02,0,0,0,0,yoke); P(new T.TorusGeometry(.22,.025,6,20,Math.PI),dark,0,-.24,0,Math.PI,0,0,yoke);
        head=new T.Group(); head.position.set(x,y+1.55,z); scene.add(head); }
      else { pedestal(g,1.42); operator(g,0,.62); head=new T.Group(); head.position.set(0,1.58,0); g.add(head); }
      const {c,tally}=camBody(head); if(jib){ head.lookAt(cam.position); c.rotation.y=Math.PI; } else { g.lookAt(cam.position.x,y+1.55,cam.position.z); g.rotateY(Math.PI); }
      const tg=new T.Sprite(new T.SpriteMaterial({map:X3.glowTex(),color:0xff2d3d,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})); tg.position.copy(tally.position); tg.scale.set(.6,.6,1); c.add(tg);
      const ring=document.createElement("button"); ring.className="cam3-r"; ring.innerHTML=`<i></i><small>${nm}</small>`; ring.onclick=()=>tap(i); ringBox.appendChild(ring);
      rigs.push({g,tally,tg,ring,nm,pos:new T.Vector3(x,y+1.58,z)}); });
    // 舞台地板改成亮面（反射燈光），應援棒加發光的頭
    try{ scene.children.forEach(o=>{ if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===16&&o.geometry.parameters.depth===4){ o.material=new T.MeshStandardMaterial({color:0x100c16,roughness:.18,metalness:.6}); } }); }catch(e){}
    if(crowd){ const n=crowd.count, hg=new T.SphereGeometry(.05,8,6), hm=new T.MeshBasicMaterial({color:0xffffff}); const hd=new T.InstancedMesh(hg,hm,n), cc=new T.Color(); crowd.material=new T.MeshBasicMaterial({color:0x2a2830}); crowd.userData.hd=hd; const cols=[0xffffff,0xffe6f4,0xff8fc7,0xb79cff,0xffffff];
      for(let k=0;k<n;k++) hd.setColorAt(k,cc.setHex(cols[k%cols.length])); scene.add(hd); }
    const fit=()=>{ const w=el.clientWidth, h=el.clientHeight; R.setSize(w,h); cam.aspect=w/h; cam.updateProjectionMatrix(); }; fit(); addEventListener("resize",fit);
    // 左右滑看四周
    let dx0=null, y0=0; const gl=$(".cam3-gl");
    gl.addEventListener("touchstart",e=>{ dx0=e.touches[0].clientX; y0=yawT; },{passive:true}); gl.addEventListener("touchmove",e=>{ if(dx0==null) return; yawT=Math.max(-.9,Math.min(.9,y0+(e.touches[0].clientX-dx0)*.004)); },{passive:true}); gl.addEventListener("touchend",()=>{ dx0=null; },{passive:true});
    gl.addEventListener("pointerdown",e=>{ if(e.pointerType==="touch") return; dx0=e.clientX; y0=yawT; }); addEventListener("pointermove",e=>{ if(e.pointerType==="touch"||dx0==null) return; yawT=Math.max(-.9,Math.min(.9,y0+(e.clientX-dx0)*.004)); }); addEventListener("pointerup",()=>{ dx0=null; });
    last=performance.now(); loop(); };
  let v=null, dO=null;
  const loop=()=>{ if(!alive) return; raf=requestAnimationFrame(loop); const now=performance.now(), dt=Math.min(.05,(now-last)/1000); last=now; if(running&&!paused&&!ended) gt+=dt;
    yaw+=(yawT-yaw)*.12; cam.rotation.set(-.08,yaw,0,"YXZ");
    if(crowd){ const d=dO, t=now/1000; crowd.userData.p.forEach(([x,y,z,ph],i)=>{ d.position.set(x,y+Math.sin(t*3+ph)*.05,z); d.rotation.z=Math.sin(t*2.6+ph)*.35; d.updateMatrix(); crowd.setMatrixAt(i,d.matrix); const hd=crowd.userData.hd; if(hd){ d.translateY(.16); d.updateMatrix(); hd.setMatrixAt(i,d.matrix); } }); crowd.instanceMatrix.needsUpdate=true; if(crowd.userData.hd) crowd.userData.hd.instanceMatrix.needsUpdate=true; }
    beams.forEach((b,i)=>{ b.rotation.z=Math.sin(now/1300+i)*.25; });
    const W=el.clientWidth, H=el.clientHeight;
    rigs.forEach((r,i)=>{ v.copy(r.pos); v.project(cam); let x=(v.x+1)/2*W, y=(1-v.y)/2*H; const off=v.z>1||x<24||x>W-24; if(v.z>1) x=v.x>0?24:W-24; x=Math.max(30,Math.min(W-30,x)); y=Math.max(150,Math.min(H-120,y));
      r.ring.style.transform=`translate3d(${x}px,${y}px,0)`; r.ring.classList.toggle("off",off); r.ring.classList.toggle("l",off&&x<W/2); r.ring.classList.toggle("rt",off&&x>=W/2);
      const on=i===live&&!r.got; r.tally.material.color.setHex(on?0xff2d3d:r.ok?0x2ee87a:0x3a2a30); r.tg.material.opacity=on?.9+.1*Math.sin(now/90):r.ok?.7:0; r.tg.material.color.setHex(r.ok&&!on?0x2ee87a:0xff2d3d); r.ring.classList.toggle("live",on); });
    if(running&&!ended){ if(gt>=CAM_DUR) return finish(); const left=Math.ceil(CAM_DUR-gt); $(".cam3-sc").textContent=score;
      if(live>=0) tpBar.style.width=Math.max(0,100-(gt-liveAt)/liveWin*100)+"%";
      if(gt>=nextAt) switchCam(); } R.render(scene,cam); };
  const switchCam=()=>{ if(live>=0){ const r=rigs[live]; if(!r.got){ miss++; combo=0; say("這次沒接到・看下一台就好","ng"); $(".cam3-cb").textContent="跟隨鏡頭"; } r.ok=false; }
    live=nextI>=0?nextI:Math.floor(Math.random()*rigs.length); rigs[live].got=false; N++; liveAt=gt; liveWin=Math.max(1.15,1.9-N*.03); nextAt=gt+liveWin;
    do{ nextI=Math.floor(Math.random()*rigs.length); }while(nextI===live);
    cue.textContent=`${rigs[live].nm} 亮了・看向它`; tp.textContent=Math.random()<.35?CAM_TP[Math.floor(Math.random()*CAM_TP.length)]:`下一台：看向 ${rigs[nextI].nm}`; };
  const tap=i=>{ if(!running||paused||ended) return; const r=rigs[i]; if(i===live&&!r.got){ r.got=true; r.ok=true; hit++; combo++; best=Math.max(best,combo); score=Math.min(100,score+per+(combo>=3?1:0)); say("接住鏡頭・GOOD","ok"); $(".cam3-cb").textContent=combo>1?`${combo} 連擊`:"跟隨鏡頭"; r.ring.classList.remove("pop"); void r.ring.offsetWidth; r.ring.classList.add("pop"); try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} }
    else { wrong++; combo=0; score=Math.max(0,score-2); say("不是這一台","ng"); r.ring.classList.remove("bad"); void r.ring.offsetWidth; r.ring.classList.add("bad"); $(".cam3-cb").textContent="跟隨鏡頭"; } };
  const finish=()=>{ if(ended) return; ended=true; live=-1; const pct=Math.max(0,Math.min(100,score)); tp.textContent="收工！"; cue.textContent="";
    if(!test) mkEdit(CAMG,v=>{ const o={...(v||{})}, wk=curWeek(); Object.keys(o).sort().slice(0,-2).forEach(k=>{ if(k!==wk) delete o[k]; }); o[wk]={...(o[wk]||{})}; o[wk][show]={...(o[wk][show]||{})}; o[wk][show][sid]={...(o[wk][show][sid]||{})}; if(o[wk][show][sid][mid]==null) o[wk][show][sid][mid]=pct; return {v:o}; }).then(()=>{ try{ render(); }catch(e){} }).catch(()=>toast("分數沒存到，網路好了再看看"));
    const r=document.createElement("div"); r.className="cam3-end"; r.innerHTML=`<small>鏡頭表現</small><b>${pct}</b><p>接住 ${hit} 次・最高 ${best} 連擊・漏掉 ${miss} 次</p><p class="cam3-tip">${test?"試玩不存分數":"成員們的鏡頭表現，會變成這個節目的票數。"}</p><button class="cam3-ok">完成</button>`; el.appendChild(r); r.querySelector(".cam3-ok").onclick=close; };
  $(".cam3-pause").onclick=()=>{ if(!running||ended) return close(); paused=!paused; $(".cam3-pause").textContent=paused?"繼續演出":"暫停演出"; el.classList.toggle("paused",paused); };
  $(".cam3-go").onclick=()=>{ $(".cam3-intro").remove(); per=Math.ceil(100/Math.round(CAM_DUR/1.45)); let k=3; tp.textContent=k; const cd=setInterval(()=>{ k--; if(k>0){ tp.textContent=k; return; } clearInterval(cd); tp.textContent="ON AIR"; running=true; nextAt=.3; },700); };
  loadThree().then(()=>{ if(alive) build(); }).catch(er=>{ console.error("cam3",er); toast("這支手機跑不動 3D 舞台"); close(); });
}
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="camGo"]'); if(!t) return; e.stopPropagation(); camOpen(t.dataset.v,t.dataset.s,t.dataset.m,!!t.dataset.t); },true);
