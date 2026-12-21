/* ===== 12/19 キリン（副群）：統計藝人在 TIE 傳了多少訊息，拿去宣傳 =====
   ・只算藝人自己傳的（文字、照片、語音、貼圖都算一則）；粉絲傳的、自動歡迎訊息、教學示範不算；虛擬歌手、官方帳號不算
   ・最近兩週／最近一個月；則數、平均每天幾則、幾天有出現
   ・只有後台看得到（她：粉絲那邊不要）；「做成宣傳圖」產生一張排行榜圖可以存下來 */
function tieStat(days){ const now=Date.now(), d0=new Date(now); d0.setHours(0,0,0,0); d0.setDate(d0.getDate()-(days-1)); const from=+d0, R={};   /* 12/21 照日曆天算：最近 14 天就是今天往前共 14 個日期 */
  (tieAllGet()||[]).forEach(w=>{ if(!w||w.from!=="artist"||w.welcome||!(w.ts>=from&&w.ts<=now)) return; const mid=w.member, m=MEMBERS[mid]; if(!m||m.npc||/_o$/.test(mid)||/^tdm_/.test(String(w.id||""))) return; const g=groupOf(m.group); if(g&&g.npc) return;
    const r=R[mid]||(R[mid]={mid,n:0,d:new Set()}); r.n++; r.d.add(new Date(w.ts).toDateString()); });
  return Object.values(R).map(r=>({mid:r.mid,n:r.n,days:r.d.size,avg:r.n/days})).sort((a,b)=>b.n-a.n||b.days-a.days); }
const tsAvg=x=>x>=10?Math.round(x):Math.round(x*10)/10;
function viewTieStat(){ const D=ui.tsD||14, L=tieStat(D), nm=mid=>MEMBERS[mid]?MEMBERS[mid].name:"", gn=mid=>{ const m=MEMBERS[mid], g=m&&groupOf(m.group); return g&&!g.solo?g.name:""; };
  return `<main class="page tms">
    <div class="tms-seg">${[[14,"最近兩週"],[30,"最近一個月"]].map(([d,l])=>`<button class="${D===d?"on":""}" data-a="tsD" data-v="${d}">${l}</button>`).join("")}</div>
    <p class="tms-tip">只算藝人自己傳的訊息（文字、照片、語音、貼圖都算一則），粉絲傳的和自動歡迎訊息不算。</p>
    ${L.length?`<section class="card tms-l">${L.map((x,i)=>`<div class="tms-r"><span class="tms-k">${i+1}</span><span class="tms-av" style="background:${grad((MEMBERS[x.mid]||{}).g)}">${mAvIn(x.mid,"tie")}</span><span class="tms-n"><span class="tms-nm">${esc(nm(x.mid))}${gn(x.mid)?`<span class="tms-gp"> ${esc(gn(x.mid))}</span>`:""}</span><span class="tms-sb">平均每天 ${tsAvg(x.avg)} 則・${D} 天裡有 ${x.days} 天出現</span></span><span class="tms-c">${fmt(x.n)}<span class="tms-u"> 則</span></span></div>`).join("")}</section>
      <button class="btn btn-main tms-go" data-a="tsImg">做成宣傳圖</button>`:`<section class="card tms-empty">這段時間還沒有藝人在 TIE 傳訊息</section>`}
  </main>`; }
/* 宣傳圖：1080×1350（IG 直式），排行前 5 名 */
async function tieStatImg(){ const D=ui.tsD||14, L=tieStat(D).slice(0,5); if(!L.length) return; toast("宣傳圖做好會跳出來，等一下");
  const W=1080,H=1350, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,"#F6EEF7"); g.addColorStop(1,"#E9E2F8"); x.fillStyle=g; x.fillRect(0,0,W,H);
  x.fillStyle="rgba(139,92,246,.08)"; for(let i=0;i<9;i++){ x.beginPath(); x.arc(120+i*130,140+((i*97)%5)*30,60+((i*53)%4)*18,0,Math.PI*2); x.fill(); }
  const F=(w,s)=>`${w} ${s}px "Quicksand","PingFang TC","Noto Sans TC",sans-serif`, T=(t,X,Y,f,col,al)=>{ x.font=f; x.fillStyle=col; x.textAlign=al||"left"; x.textBaseline="middle"; x.fillText(t,X,Y); };
  const d1=new Date(Date.now()-(D-1)*864e5), d2=new Date(), md=d=>`${d.getMonth()+1}.${d.getDate()}`;
  T("HAECHU  TIE",90,120,F(700,34),"#8B5CF6"); T("最常出現的藝人",90,200,F(800,76),"#2A1F3D"); T(`${md(d1)} – ${md(d2)}・${D===14?"最近兩週":"最近一個月"}`,90,275,F(600,34),"#6B5F7E");
  const load=u=>new Promise(r=>{ if(!u) return r(null); const im=new Image(); im.crossOrigin="anonymous"; im.onload=()=>r(im); im.onerror=()=>r(null); im.src=u; setTimeout(()=>r(null),6000); });
  const avail=H-340-150, rh=Math.min(200,Math.floor(avail/Math.max(1,L.length))), top=340+Math.max(0,(avail-L.length*rh)/2);   /* 12/21 五個人時不能壓到最下面那行字 */
  for(let i=0;i<L.length;i++){ const it=L[i], m=MEMBERS[it.mid]||{}, y=top+i*rh, gg=groupOf(m.group);
    x.fillStyle="rgba(255,255,255,.78)"; X3rr(x,70,y,W-140,rh-26,36); x.fill();
    T(String(i+1),130,y+(rh-26)/2,F(800,i===0?80:64),i===0?"#8B5CF6":"#B9A8D9","center");
    const cx=260, cy=y+(rh-26)/2, rr=58, im=await load(tieProf(it.mid).avatar||artProf(it.mid).avatar||"");
    x.save(); x.beginPath(); x.arc(cx,cy,rr,0,Math.PI*2); x.clip(); if(im){ const s=Math.max(rr*2/im.width,rr*2/im.height); x.drawImage(im,cx-im.width*s/2,cy-im.height*s/2,im.width*s,im.height*s); } else { x.fillStyle="#C9B8F0"; x.fillRect(cx-rr,cy-rr,rr*2,rr*2); T(String(m.name||"?").slice(0,1),cx,cy,F(800,54),"#fff","center"); } x.restore();
    T(String(m.name||""),350,cy-30,F(800,50),"#2A1F3D"); T(`${gg&&!gg.solo?gg.name+"・":""}每天 ${tsAvg(it.avg)} 則・${it.days} 天出現`,350,cy+34,F(600,30),"#7A6E8C");
    T("則",W-110,cy+8,F(700,32),"#8B5CF6","right"); T(`${fmt(it.n)}`,W-150,cy,F(800,70),"#8B5CF6","right"); }
  T("每天都在 TIE 等你",W/2,H-70,F(700,32),"#8B5CF6","center");
  let url=""; try{ url=c.toDataURL("image/png"); }catch(e){ toast("頭貼圖片載不進來，改用名字縮寫再做一次"); return; }
  const o=document.createElement("div"); o.className="pk-nv"; o.innerHTML=`<div class="pk-nvi"><button class="pk-nvx" data-x aria-label="關閉">${I.x||"×"}</button><img class="tms-img" src="${url}" alt="TIE 宣傳圖"><p class="tms-sv">長按圖片可以存到相簿</p></div>`;
  const html=document.documentElement, ov=html.style.overflow; html.style.overflow="hidden";
  o.addEventListener("click",ev=>{ if(ev.target===o||ev.target.closest("[data-x]")||ev.target.classList.contains("pk-nvi")){ html.style.overflow=ov; o.remove(); } }); document.body.appendChild(o); }
function X3rr(x,X,Y,w,h,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="tsD"],[data-a="tsImg"]'); if(!t) return; e.stopImmediatePropagation();
  if(t.dataset.a==="tsD"){ ui.tsD=+t.dataset.v; const y=window.scrollY; render(); window.scrollTo(0,y); return; } tieStatImg(); },true);
