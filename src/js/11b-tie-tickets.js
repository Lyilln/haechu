/* ===== ME →「我的 TIE 券」（1/1 她：UI、UX 優化，按鈕導向）=====
   ・體驗券：同天數疊成一張，可以一次用好幾張、用之前看得到會加到哪天
   ・每張券：點人＝進她的聊天室；「續訂」＝直接到選人數付款那頁（不再先看一次介紹頁）；續訂完回到這一頁
   ・快到期、剛到期的排最上面；付了錢還沒選人的也會提醒；追蹤了還沒訂閱的列在最下面 */
const mtkYmd=t=>{ const d=new Date(t); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; };
const MTK_CHAT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.200c-4.700 0-8.500 3.100-8.500 7 0 2.200 1.200 4.100 3.100 5.400l-.5 3.200 3.500-1.800c.8.200 1.600.3 2.400.3 4.700 0 8.500-3.100 8.500-7.100s-3.800-7-8.500-7z"/></svg>';
const mtkKinds=()=>{ const M={}; tvLive().forEach(v=>{ const d=+v.days||TV_DAYS; (M[d]=M[d]||[]).push(v); }); return Object.keys(M).map(Number).sort((a,b)=>b-a).map(d=>({d,L:M[d].sort((a,b)=>(a.ts||0)-(b.ts||0))})); };
function mtkHtml(f){ const W=esc(WHISPER_NAME), K0=mtkKinds(), nT=K0.reduce((n,x)=>n+x.L.length,0), un={}; try{ fanRooms().forEach(r=>{ un[r.id]=r.unread||0; }); }catch(e){}
  const sb=subs(), P=passGroups(Object.keys(sb).filter(id=>MEMBERS[id])).map(G=>{ const st=passStatus(G.ids[0])||{cls:"off"}; return {...G,cls:st.cls,ex:Math.min(...G.ids.map(id=>sb[id].expires))}; }), rk={grace:0,on:1,off:2};
  P.sort((a,b)=>rk[a.cls]-rk[b.cls]||(a.cls==="off"?b.ex-a.ex:a.ex-b.ex));
  const pend=S.get(TIE_PEND,{})||{}, PD=Object.keys(pend).filter(g=>groupOf(g)&&(pend[g]||{}).n);
  const row=(id,cls)=>{ const r=sb[id], n=daysLeft(r.expires), h=Math.max(1,Math.ceil((r.expires+GRACE-Date.now())/36e5));
    return `<button class="mtk-m" data-a="openChat" data-m="${id}" aria-label="${esc(artName(id,"tie"))} 的聊天室"><span class="mtk-av" style="background:${grad(MEMBERS[id].g)}">${mAvIn(id)}</span><span class="mtk-t"><b>${esc(artName(id,"tie"))}</b><small>${cls==="on"?`到 ${mtkYmd(r.expires)}`:cls==="grace"?`${h} 小時內續訂不會斷`:`${mtkYmd(r.expires)} 到期`}<i>💜 ${subDays(id)} 天</i></small></span><span class="mtk-c">${MTK_CHAT}${un[id]?`<em>${un[id]>99?"99+":un[id]}</em>`:""}</span></button>`; };
  const card=G=>{ const g=groupOf(G.gid), A=groupArtists(G.gid), solo=A.length<=1, D=G.ids.map(id=>daysLeft(sb[id].expires)), mn=Math.min(...D), same=mn===Math.max(...D), hero=tieHero(G.gid), soon=G.cls==="on"&&mn<=7, can=!isSelfGid(G.gid)&&tieArts(G.gid).length;
    return `<section class="mtk ${G.cls}${soon?" soon":""}"><div class="mtk-in"><button class="mtk-ph" ${solo?`data-a="openChat" data-m="${G.ids[0]}" aria-label="聊天室"`:`data-a="gOpen" data-v="${esc(G.gid)}" aria-label="${esc(g?g.name:"")} 社群"`} style="background:${hero?`url('${esc(hero)}') center 22%/cover`:grad(g?g.g:0)}">${hero?"":`<span>${esc(ini(g?g.name:"?"))}</span>`}<em>${W}</em></button>
      <div class="mtk-b"><div class="mtk-h"><small>${solo&&g&&artName(G.ids[0],"tie")===g.name?"":`${esc(g?g.name:"")}・`}${G.ids.length} 人券</small><p>${G.cls==="on"?`${same?"":"<i>最快</i>"}<b>${mn}</b><i>天</i>`:`<b class="x">${G.cls==="grace"?"剛到期":"已到期"}</b>`}</p></div>${G.ids.map(id=>row(id,G.cls)).join("")}
      ${can?`<button class="mtk-go ${G.cls==="on"&&!soon?"":"hot"}" data-a="mtkRe" data-v="${esc(G.gid)}">${G.cls==="off"?"重新購買":"續訂"}</button>`:`<p class="mtk-of">現在沒有開放購買</p>`}</div></div></section>`; };
  const has=new Set(P.map(G=>G.gid)), N=f.filter(g=>groupOf(g)&&!has.has(g)&&!PD.includes(g)&&!isSelfGid(g)&&tieArts(g).length), on=P.filter(G=>G.cls!=="off"), off=P.filter(G=>G.cls==="off");
  return `<div class="mtkp">${nT?`<h3 class="mtk-hd">體驗券<small>${nT} 張・選一位藝人用</small></h3><div class="mtk-vs">${K0.map(x=>`<button class="mtk-v" data-a="mtkUse" data-v="${x.d}" aria-label="${x.d} 天體驗券，${x.L.length} 張"><span class="mtk-v1"><i>${W}</i><b>${x.d}</b><i>天</i></span><span class="mtk-v2"><em>${x.L.length} 張</em><u>使用</u></span></button>`).join("")}</div>`:""}
    ${PD.map(g=>{ const p=pend[g], rn=tpkRenew(g), d=new Date(p.ts||Date.now()); return `<button class="mtk-pd" data-a="mtkPick" data-v="${esc(g)}"><span><b>${esc(groupOf(g).name)} ${rn?"續訂":"新買"}的 ${rn?tpkK(g):p.n} 人券還沒用</b><small>${d.getMonth()+1}/${d.getDate()} 買的，${rn?`選好成員就加 ${p.days||30} 天`:"選好成員就開始"}</small></span><u>選成員</u></button>`; }).join("")}
    ${on.length?`<h3 class="mtk-hd">使用中</h3><div class="mtk-l">${on.map(card).join("")}</div>`:!off.length?`<div class="mbc-no"><b>還沒有 ${W} 券</b><p>有了券，藝人傳的訊息會直接到你的聊天室，你也可以回。</p>${N.length?"":`<button class="btn btn-main" data-a="goSubs">去 SHOP 看看</button>`}</div>`:""}
    ${off.length?`<h3 class="mtk-hd">已到期</h3><div class="mtk-l">${off.map(card).join("")}</div>`:""}
    ${N.length?`<div class="mbc-h">還沒訂閱的</div>${N.map(gid=>{ const g=groupOf(gid); return `<div class="mbc-b r"><i style="background:${grad(g.g)}">${gPhoto(gid)?`<img src="${esc(gPhoto(gid))}" alt="">`:esc(ini(g.name))}</i><span><b>${esc(g.name)}</b></span><button data-a="mtkNew" data-v="${esc(gid)}">購買</button></div>`; }).join("")}`:""}</div>`; }

/* 續訂：直接到選人數、付款那頁；返回＝關掉，回到這一頁 */
function mtkRenew(gid){ const A=tieArts(gid); if(!groupOf(gid)||isSelfGid(gid)||!A.length||(A.length>1&&(tiePend(gid)||{}).n)){ tieStore(gid); return; } ui.mtkFrom=gid; ui.tst={gid,direct:1}; tieBuyPage(gid); }

/* 用體驗券：選天數、選人、選幾張，下面直接看得到會變成幾天 */
function mtkSheet(d){ const K0=mtkKinds(); if(!K0.length){ layer.innerHTML=""; render(); return; } const U=ui.mtkU||(ui.mtkU={}); if(d) Object.assign(U,{d:+d,n:1}); if(!K0.some(x=>x.d===U.d)) U.d=K0[0].d; const k=K0.find(x=>x.d===U.d); U.n=Math.max(1,Math.min(U.n||1,k.L.length));
  const sb=subs(), ids=[...new Set([...followed().flatMap(g=>grpMembers(g)),...Object.keys(sb)])].filter(m=>MEMBERS[m]&&!MEMBERS[m].official&&groupOf(MEMBERS[m].group)&&!isSelfGid(MEMBERS[m].group)&&(isActive(m)||!tieOff(m)));
  if(!ids.length){ toast("先追蹤藝人，才能選要用在誰的聊天室"); return; }
  const rk=m=>!sb[m]?2:isActive(m)?1:0; ids.sort((a,b)=>rk(a)-rk(b)||((sb[a]||{}).expires||0)-((sb[b]||{}).expires||0)); if(!ids.includes(U.m)) U.m="";
  const add=U.d*U.n, m=U.m, act=m&&isActive(m), nm=m?esc(artName(m,"tie")):"", fr=m&&tieFree(m), y=(layer.querySelector(".mtk-sl")||{}).scrollTop||0, was=!!layer.querySelector(".mtk-s");
  setLayer(`<div class="scrim${was?" mtk-st":""}" data-a="tCloseLayer"><div class="sheet mtk-s" role="dialog" aria-label="使用體驗券"><div class="grab"></div><h3>用在誰的聊天室？</h3>
    ${K0.length>1?`<div class="mtk-sk" role="tablist">${K0.map(x=>`<button role="tab" aria-selected="${x.d===U.d}" class="${x.d===U.d?"on":""}" data-a="mtkD" data-v="${x.d}">${x.d} 天<small>${x.L.length} 張</small></button>`).join("")}</div>`:""}
    <div class="mtk-sl">${ids.map(id=>{ const r=sb[id], a=isActive(id); return `<button class="${id===m?"on":""}" aria-pressed="${id===m}" data-a="mtkM" data-v="${id}"><span class="mtk-av" style="background:${grad(MEMBERS[id].g)}">${mAvIn(id)}</span><span class="mtk-t"><b>${esc(artName(id,"tie"))}</b><small>${esc(groupOf(MEMBERS[id].group).name)}・${a?(Date.now()>r.expires?"剛到期":`剩 ${daysLeft(r.expires)} 天`):r?"已到期":"還沒訂閱"}</small></span><i class="mtk-ck"></i></button>`; }).join("")}</div>
    <div class="mtk-sf">${k.L.length>1?`<div class="mtk-q"><span>用幾張</span><button data-a="mtkN" data-v="-1" aria-label="少一張" ${U.n<=1?"disabled":""}>−</button><b>${U.n}</b><button data-a="mtkN" data-v="1" aria-label="多一張" ${U.n>=k.L.length?"disabled":""}>＋</button></div>`:""}
      <button class="btn btn-main btn-block" data-a="mtkOk" ${m?"":"disabled"}>${!m?"選一位藝人":fr?`用在 ${nm}`:act?`${nm}・加 ${add} 天，到 ${mtkYmd(Math.max(sb[m].expires,Date.now())+add*DAY)}`:`開通 ${nm}・${add} 天`}</button></div></div></div>`,"mtkuse");
  const l=layer.querySelector(".mtk-sl"); if(l) l.scrollTop=y; }
function mtkUseOk(){ const U=ui.mtkU||{}, m=U.m, k=mtkKinds().find(x=>x.d===U.d); if(!m||!k||!MEMBERS[m]) return; const use=k.L.slice(0,U.n||1).map(v=>v.id), was=isActive(m); ui.mtkU=null;
  use.forEach(id=>{ const L=tvAll(), v=L.find(x=>x.id===id); if(!v||v.used) return; v.used=Date.now(); v.mid=m; S.set(K.tieVch,L); buyTie(m,+v.days||TV_DAYS,0); });
  layer.innerHTML=""; render(); const all=U.d*use.length;
  if(was){ toast(`${artName(m,"tie")} 加了 ${all} 天`); return; }
  toast(`已開通 ${artName(m,"tie")}・${all} 天`); ui.srch=null; ui.tieEmoji=false; ui.scrollChat=true; navTo("#/fan/chat?m="+m); if(!S.get(K.tieNotice,false)||!tieAgreed(m)) setTimeout(()=>openTieAgree(m,true),250); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a, v=t.dataset.v;
  if(!/^mtk[A-Z]/.test(a)) return; e.stopImmediatePropagation(); if(t.disabled) return; const U=ui.mtkU||{};
  if(a==="mtkRe") mtkRenew(v); else if(a==="mtkPick"){ tieStore(v); ui.mtkFrom=v; } else if(a==="mtkNew") tieStore(v); else if(a==="mtkUse"){ ui.mtkU=null; mtkSheet(v); }
  else if(a==="mtkD") mtkSheet(v); else if(a==="mtkM"){ U.m=v; mtkSheet(); } else if(a==="mtkN"){ U.n=(U.n||1)+(+v); mtkSheet(); } else if(a==="mtkOk") mtkUseOk(); },true);

/* 1/1 修：待選的券以前全站共用，可能被別人選走。每個帳號檢查一次自己的購買紀錄：
   付了錢、但沒有足夠的成員到期日 ≥ 購買時間＋天數（一定是沒用到）→ 券放回「還沒用」，不扣任何人的東西。
   做過的記號存在帳號裡；2/1 之後不再跑 */
const TPF="daisuki_tie_pfix", TPF_END=Date.UTC(2027,0,31,16);
function tpfOwed(){ const me=myEmail(), sb=subs(), out=[];
  (S.get(K.sales,[])||[]).forEach(x=>{ if(!x||x.type!=="tie"||x.buyer!==me||!(x.pts>0)) return; const r=/（(續訂 )?(?:(\d+) Tickets?|Ticket)・(\d+) 天）$/.exec(x.label||""); if(!r) return;
    const gid=x.gid, n=+r[2]||1, days=+r[3], A=groupOf(gid)?groupArtists(gid):[]; if(A.length<n||isSelfGid(gid)) return;
    const ok=A.filter(m=>sb[m]&&sb[m].expires>=x.ts+days*DAY*(tieAdminMid(m)?.5:1)-60e3).length; if(ok<n) out.push({id:x.id,gid,n,days,ts:x.ts,...(r[1]?{renew:1}:{})}); });
  return out.sort((a,b)=>a.ts-b.ts); }
function tpfTick(){ try{ const s=session(); if(!s||s.role!=="fan"||!myEmail()||(s.admin&&!s.uni)||sbxOn()||Date.now()>TPF_END) return; if(HB_ON&&(!HB.tok||!HB.pulled||HB.ver[K.sales]==null)) return;
  let F=S.get(TPF,null); const P=S.get(TIE_PEND,{})||{}; if(F&&F.done&&!(F.q||[]).length) return;
  if(!F||!F.done){ const have=Object.keys(P).map(g=>(P[g]||{}).ts||0); F={done:Date.now(),q:tpfOwed().filter(o=>!have.some(t=>Math.abs(t-o.ts)<5000))}; F.ids=F.q.map(o=>o.id); S.set(TPF,F); if(!F.q.length) return; }
  const put=[], rest=[]; F.q.forEach(o=>{ if((P[o.gid]||{}).n) rest.push(o); else { P[o.gid]={n:o.n,ts:o.ts,days:o.days,...(o.renew?{renew:1}:{})}; put.push(o); } });   /* 同一團有兩張：先放一張，用掉再放下一張 */
  if(!put.length) return; S.set(TIE_PEND,P); S.set(TPF,{...F,q:rest});
  put.forEach(o=>logSelf("whisper",groupArtists(o.gid)[0],`你買的 ${groupOf(o.gid).name} ${o.n} 人券（${o.days} 天）還沒選成員，到「我的 TIE 券」選好就開始`));
  toast("你有買了還沒選成員的 TIE 券，到「我的 TIE 券」選"); if(!layer.innerHTML) render(); }catch(e){} }
setInterval(tpfTick,6e3);

/* 1/1 她要求收回：TW-IN 那張 365 天的券是別人買的，被錯放到別的帳號用掉。
   條件全部成立才收：TW-IN、1/1 當天啟用、剛好 365 天、沒付過錢（免費的券最多 30 天，所以一定是錯放的那張）、自己也沒有買過這團的 365 天券。
   只扣掉這 365 天；本來就有的天數留著。做過的記號跟著帳號走，2/1 之後不再跑 */
const TRV="daisuki_tie_rvk", TRV_A=Date.UTC(2026,11,31,16), TRV_B=Date.UTC(2027,0,1,16);
function trvTick(){ try{ const s=session(); if(!s||s.role!=="fan"||!myEmail()||(s.admin&&!s.uni)||sbxOn()||Date.now()>TPF_END) return; if(HB_ON&&(!HB.tok||!HB.pulled||HB.ver[K.sales]==null)) return; if(S.get(TRV,null)) return;
  const g=GROUPS.find(x=>String(x.name||"").replace(/[^a-z0-9]/gi,"").toLowerCase().indexOf("twin")===0); if(!g) return; const me=myEmail(), A=groupArtists(g.id), Y=365*DAY, inD=t=>t>=TRV_A&&t<TRV_B, now=Date.now();
  if((S.get(K.sales,[])||[]).some(x=>x&&x.type==="tie"&&x.buyer===me&&x.gid===g.id&&x.pts>0&&/365 天/.test(x.label||""))){ S.set(TRV,{done:now,n:0}); return; }
  const all={...subs()}, N=S.get(K.notifs,[])||[], hit=[];
  A.forEach(m=>{ const r=all[m]; if(!r) return; const nt=N.find(x=>x&&x.kind==="whisper"&&x.member===m&&inD(x.ts)&&/體驗券已啟用.*（365 天）$/.test(x.text||"")), Y1=r.half&&tieAdminMid(m)?Y/2-8*DAY:Y, fresh=inD(r.since)&&r.expires-r.since>=Y1-60e3; if(!nt&&!fresh) return;
    const ex=r.expires-Y1; hit.push(m); const all1=fresh&&ex<=r.since+(r.half?9*DAY:60e3); if(all1&&(r.periods||[]).length<2) delete all[m]; else if(all1) all[m]={...r,expires:Math.min(ex,now-GRACE-1e3),periods:r.periods.map((p,i,a)=>i===a.length-1?{...p,end:now}:p)}; else all[m]={...r,expires:ex}; });
  if(!hit.length&&now<TRV_B+DAY) return;   /* 還沒看到：可能資料還沒同步完，明天過後才算檢查完 */
  if(hit.length) S.set(K.tieSubs,all); S.set(TRV,{done:now,n:hit.length,mids:hit}); if(!hit.length) return;
  logSelf("whisper",hit[0],`${g.name} 的 365 天 TIE 券收回了：這張是別人買的，系統錯放到你這裡。你沒有被扣積分`); toast(`${g.name} 的 TIE 券收回了，那張是系統錯放的`);
  if(route().sub==="chat"&&hit.includes(route().m)) location.replace("#/fan/whisper"); else if(!layer.innerHTML) render(); }catch(e){} }
setInterval(trvTick,7e3);

/* 1/1 修：上面那個砍半（tieFreeCap）砍到 12/25 之後付錢買的天數 → 補回「購買時間＋天數」。
   只補看得出來的：單人藝人（一定是她），被砍過的記號在、到期日比付錢買的還早。只會變長，不會變短 */
const TFX="daisuki_tie_halfix";
function tfxTick(){ try{ const s=session(); if(!s||s.role!=="fan"||!myEmail()||(s.admin&&!s.uni)||sbxOn()||Date.now()>TPF_END) return; if(HB_ON&&(!HB.tok||!HB.pulled||HB.ver[K.sales]==null)) return; if(S.get(TFX,null)) return;
  const all={...subs()}, me=myEmail(), fx={}; (S.get(K.sales,[])||[]).forEach(x=>{ if(!x||x.type!=="tie"||x.buyer!==me||!(x.pts>0)||!(x.ts>=TIE_FREE_END)) return; const d=/(\d+) 天）$/.exec(x.label||""), A=groupOf(x.gid)?groupArtists(x.gid):[], m=A[0]; if(!d||A.length!==1||!tieAdminMid(m)) return;
    const r=all[m], e=x.ts+d[1]*DAY; if(r&&r.half&&r.expires<e-60e3){ fx[m]=Math.max(fx[m]||0,e); } });
  const M=Object.keys(fx); M.forEach(m=>{ all[m]={...all[m],expires:fx[m]}; }); if(M.length) S.set(K.tieSubs,all); S.set(TFX,{done:Date.now(),m:fx});
  M.forEach(m=>logSelf("whisper",m,`你買的 ${artName(m,"tie")} TIE 天數少算了，已經補回來`)); }catch(e){} }
setInterval(tfxTick,8e3);

