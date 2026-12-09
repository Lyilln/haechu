/* =========================================================
   12/9 打歌舞台・追鏡頭：舞台上好幾台攝影機，正在拍的那台亮紅燈（ON AIR），點它＝抓住鏡頭
   ・抓對亮綠燈、抓錯亮紅燈；上面的提詞器會先提示下一台
   ・每首歌、每個節目、每週，每位成員玩一輪（20 秒）；分數＝鏡頭表現（0～100）
   ・鏡頭表現加到那個節目的票數：全部成員鏡頭表現的平均 ÷ 10（最多 +10 票），沒玩的成員算 0
   ========================================================= */
const CAMG="daisuki_camg", CAM_N=5, CAM_SEC=20;
const camAll=()=>S.get(CAMG,{})||{};
const camScores=(sid,show,wk)=>((((camAll()[wk||curWeek()]||{})[show])||{})[sid])||{};
function camBonus(sid,show,wk){ try{ const so=songOf(sid); if(!so||so.demo) return 0; const mems=Object.keys(MEMBERS).filter(m=>MEMBERS[m].group===so.gid); if(!mems.length) return 0; const C=camScores(sid,show,wk); return Math.round(mems.reduce((a,m)=>a+(+C[m]||0),0)/mems.length/10); }catch(e){ return 0; } }
const camMine=(sid,show,mid,wk)=>{ const v=camScores(sid,show,wk)[mid]; return v==null?null:+v; };
/* 打歌戰況那一列右邊的小按鈕 */
const camOn=mid=>{ try{ return String((MEMBERS[mid]||{}).name||"").toUpperCase()==="HUSSEY"; }catch(e){ return false; } };   /* 12/9 先只開給 HUSSEY 帳號試 */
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
    // 攝影機（腳架＋機身＋鏡頭＋紅燈＋攝影師）、搖臂
    const body=M(0x1d1c22,.45,.5), metal=M(0x55535d,.35,.8);
    CAM_RIGS.forEach(([nm,x,y,z,jib],i)=>{ const g=new T.Group(); g.position.set(x,y,z); scene.add(g);
      if(jib){ const a=new T.Vector3(x+1.55*0,y+1.75,z), b2=new T.Vector3(x+5.5,4.9,z-1.2), mid2=a.clone().add(b2).multiplyScalar(.5), len=a.distanceTo(b2); const arm=new T.Mesh(new T.BoxGeometry(.1,.1,len),metal); arm.position.copy(mid2); arm.lookAt(b2); scene.add(arm); const arm2=arm.clone(); arm2.position.y+=.18; scene.add(arm2); }
      else if(y<0){ const rs=new T.Mesh(new T.BoxGeometry(1.1,.85,1.1),M(0x16141c,.8)); rs.position.set(x,y-.45,z); scene.add(rs); }
      else { [0,2.1,4.2].forEach(a=>{ const leg=new T.Mesh(new T.CylinderGeometry(.02,.025,1.55,6),metal); leg.position.set(Math.cos(a)*.22,.72,Math.sin(a)*.22); leg.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25); g.add(leg); });
        const op=new T.Mesh(new T.CylinderGeometry(.2,.22,1.3,10),M(0x111014,.9)); op.position.set(.15,.85,.55); g.add(op); const hd=new T.Mesh(new T.SphereGeometry(.15,12,10),M(0x111014,.9)); hd.position.set(.15,1.6,.55); g.add(hd); }
      const b=new T.Mesh(new T.BoxGeometry(.32,.32,.55),body); b.position.y=1.55; g.add(b);
      const ln=new T.Mesh(new T.CylinderGeometry(.13,.15,.3,20),M(0x0b0b0d,.3,.6)); ln.rotation.x=Math.PI/2; ln.position.set(0,1.55,-.4); g.add(ln);
      const gl=new T.Mesh(new T.CircleGeometry(.1,20),new T.MeshStandardMaterial({color:0x223,roughness:.1,metalness:.9})); gl.position.set(0,1.55,-.56); gl.rotation.y=Math.PI; g.add(gl);
      const tally=new T.Mesh(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:0x3a2a30})); tally.position.set(0,1.76,-.2); g.add(tally);
      const tg=new T.Sprite(new T.SpriteMaterial({map:X3.glowTex(),color:0xff2d3d,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})); tg.position.copy(tally.position); tg.scale.set(.7,.7,1); g.add(tg);
      g.lookAt(cam.position.x,y+1.55,cam.position.z); g.rotateY(Math.PI);
      const ring=document.createElement("button"); ring.className="cam3-r"; ring.innerHTML=`<i></i><small>${nm}</small>`; ring.onclick=()=>tap(i); ringBox.appendChild(ring);
      rigs.push({g,tally,tg,ring,nm,pos:new T.Vector3(x,y+1.55,z)}); });
    const fit=()=>{ const w=el.clientWidth, h=el.clientHeight; R.setSize(w,h); cam.aspect=w/h; cam.updateProjectionMatrix(); }; fit(); addEventListener("resize",fit);
    // 左右滑看四周
    let dx0=null, y0=0; const gl=$(".cam3-gl");
    gl.addEventListener("touchstart",e=>{ dx0=e.touches[0].clientX; y0=yawT; },{passive:true}); gl.addEventListener("touchmove",e=>{ if(dx0==null) return; yawT=Math.max(-.9,Math.min(.9,y0+(e.touches[0].clientX-dx0)*.004)); },{passive:true}); gl.addEventListener("touchend",()=>{ dx0=null; },{passive:true});
    gl.addEventListener("pointerdown",e=>{ if(e.pointerType==="touch") return; dx0=e.clientX; y0=yawT; }); addEventListener("pointermove",e=>{ if(e.pointerType==="touch"||dx0==null) return; yawT=Math.max(-.9,Math.min(.9,y0+(e.clientX-dx0)*.004)); }); addEventListener("pointerup",()=>{ dx0=null; });
    last=performance.now(); loop(); };
  let v=null, dO=null;
  const loop=()=>{ if(!alive) return; raf=requestAnimationFrame(loop); const now=performance.now(), dt=Math.min(.05,(now-last)/1000); last=now; if(running&&!paused&&!ended) gt+=dt;
    yaw+=(yawT-yaw)*.12; cam.rotation.set(-.08,yaw,0,"YXZ");
    if(crowd){ const d=dO, t=now/1000; crowd.userData.p.forEach(([x,y,z,ph],i)=>{ d.position.set(x,y+Math.sin(t*3+ph)*.05,z); d.rotation.z=Math.sin(t*2.6+ph)*.35; d.updateMatrix(); crowd.setMatrixAt(i,d.matrix); }); crowd.instanceMatrix.needsUpdate=true; }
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
