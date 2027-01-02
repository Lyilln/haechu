/* =========================================================
   管理員＝三端：最上面「粉絲｜藝人｜管理」三段切換（方案 B）
   ・粉絲：跟一般粉絲一模一樣（紫）
   ・藝人：就是原本的藝人端，用自己的藝人身分（粉紅）
   ・管理：深色，五個分頁：總覽、藝人、內容、活動、營運（11/11 重排：每個功能只放一個地方）
   ========================================================= */
const UNI_SEC={fan:"#/fan",artist:"#/artist",admin:"#/admin"};
function uniSwitch(){ const r=route().role, i=["fan","artist","admin"].indexOf(r), T=uniTodo(), n=T.rep+T.th;
  return `<div class="uni-sw s-${r}"><div class="uni-sw-in" style="--i:${Math.max(0,i)}"><i class="uni-sw-ind"></i>${[["fan","粉絲"],["artist","藝人"],["admin","管理"]].map(([k,l])=>`<button class="${k===r?"on":""}" data-a="uniSec" data-v="${k}">${l}${k==="admin"&&n?`<b>${n}</b>`:""}</button>`).join("")}</div></div>`; }
const UNI_AIC={
  home:UNI_SV(`<rect x="4.5" y="4" width="15" height="16.5" rx="3"/><path d="m8.4 9.6 1.6 1.6 3-3M8.4 15.4h7"/>`,`<path d="M7.5 4h9a3 3 0 0 1 3 3v10.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path d="m8.4 9.6 1.6 1.6 3-3M8.4 15.4h7" fill="none" stroke="#fff"/>`),
  content:UNI_SV(`<path d="M6.5 3.8h7.6l4.4 4.4v10.6a2.2 2.2 0 0 1-2.2 2.2H6.5a2.2 2.2 0 0 1-2.2-2.2V6a2.2 2.2 0 0 1 2.2-2.2z"/><path d="M13.8 4v4.4h4.4M8 13h8M8 16.6h5"/>`,`<path d="M6.5 3.8h7.6l4.4 4.4v10.6a2.2 2.2 0 0 1-2.2 2.2H6.5a2.2 2.2 0 0 1-2.2-2.2V6a2.2 2.2 0 0 1 2.2-2.2z"/><path d="M8 13h8M8 16.6h5" stroke="#fff"/>`),
  foc:UNI_SV(`<rect x="3.8" y="5.4" width="16.4" height="14.6" rx="3"/><path d="M3.8 9.8h16.4M8.4 3.6v3.6M15.6 3.6v3.6"/><path d="m12 12.4.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2z"/>`,`<path fill-rule="evenodd" d="M6.8 5.4h10.4a3 3 0 0 1 3 3v8.6a3 3 0 0 1-3 3H6.8a3 3 0 0 1-3-3V8.4a3 3 0 0 1 3-3z"/><path d="M8.4 3.6v3.6M15.6 3.6v3.6" fill="none"/><path d="m12 11.2 1 2 2.200.3-1.600 1.500.4 2.200-2-1-2 1 .4-2.200-1.600-1.500 2.200-.3z" fill="#fff" stroke="none"/>`),
  shop:UNI_IC.shop,
  people:UNI_SV(`<circle cx="9" cy="8.6" r="3.2"/><path d="M3.4 19.4c.6-3.4 2.8-5 5.6-5s5 1.6 5.6 5"/><circle cx="16.6" cy="9.4" r="2.5"/><path d="M15.8 14.6c2.4 0 4.2 1.4 4.8 4.4"/>`,`<circle cx="9" cy="8.6" r="3.2"/><path d="M3.4 19.4c.6-3.4 2.8-5 5.6-5s5 1.6 5.6 5z"/><circle cx="16.6" cy="9.4" r="2.5"/><path d="M15.8 14.6c2.4 0 4.2 1.4 4.8 4.4h-4.2z"/>`)};
UNI_AIC.ops=UNI_SV(`<rect x="3.6" y="7.2" width="16.8" height="12.6" rx="2.6"/><path d="M9 7.2V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5.6v1.6M3.6 12.4h16.8M12 11.2v2.4"/>`,`<path d="M6.2 7.2h11.6a2.6 2.6 0 0 1 2.6 2.6v7.4a2.6 2.6 0 0 1-2.6 2.6H6.2a2.6 2.6 0 0 1-2.6-2.6V9.8a2.6 2.6 0 0 1 2.6-2.6z"/><path d="M9 7.2V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 5.6v1.6" fill="none"/>`);
const UNI_ATAB=t=>({reports:"content",posts:"content",announce:"content",content:"content",foc:"foc",people:"artist",artist:"artist",roster:"artist",debut:"artist",cbreq:"artist",stkai:"artist",ops:"ops",shopadm:"ops",albums:"ops",revenue:"ops",ptadd:"ops",accounts:"ops",banned:"ops",translate:"ops",cloud:"ops",try:"ops",demo:"ops"})[t]||(t?"ops":"home");
function uniAdminNav(){ const r=route(), a=r.sub==="themes"||r.sub==="thedit"?"ops":r.sub==="sns"?"artist":UNI_ATAB(r.tab), T=uniTodo();
  return navBar([["home","總覽",UNI_AIC.home],["artist","藝人",UNI_AIC.people],["content","內容",UNI_AIC.content],["foc","活動",UNI_AIC.foc],["ops","營運",UNI_AIC.ops]],a,{home:T.rep+T.th,content:T.rep,artist:debutWait()+cbrWait()+aiSTodo()}); }
const UNI_ATABGO={home:"#/admin",artist:"#/admin?tab=artist",content:"#/admin?tab=reports",foc:"#/admin?tab=foc",ops:"#/admin?tab=ops"};
const uniMainHead=title=>`<header class="top uni-top"><div class="top-row"><span class="sh-sp"></span><div class="top-title">${title}</div><span class="sh-sp"></span></div></header>`;
const uniContentSeg=i=>`<div class="seg2 mod-seg three" style="--i:${i}"><i class="seg2-ind"></i>${[["檢舉","reports"],["全部貼文","posts"],["公告","announce"]].map(([l,t],k)=>`<button class="${k===i?"on":""}" data-a="uniSeg" data-v="#/admin?tab=${t}">${l}</button>`).join("")}</div>`;
/* 12/14 總覽：未來 14 天要準備的事（以前只數 Party，生日咖啡廳、演唱會、簽售都漏掉） */
function uniUpcoming(){ const now=Date.now(), end=now+14*864e5, L=[], add=(ts,ic,t,h,pic)=>{ if(ts>=now-36e5&&ts<=end) L.push({ts,ic,t,h,pic:pic||""}); };
  try{ getEvents().forEach(e=>add(e.ts,"Party",`${esc(e.title||"Party")}${MEMBERS[e.member]?"・"+esc(artName(e.member,"feed")):""}`,"#/admin?tab=foc",mPhoto(e.member))); }catch(e){}
  try{ getConcerts().filter(c=>!c.ended).forEach(c=>add(c.startTs,"演唱會",`${esc((groupOf(c.gid)||{}).name||"")} ${esc(c.title||"")}`,"#/admin?tab=foc",gPhoto(c.gid))); }catch(e){}
  try{ fsAll().filter(ev=>ev&&!ev.demo&&ev.id!=="fsshow").forEach(ev=>{ if(ev.status==="open") add(ev.closeTs,"簽售截止",`${esc(fsName(ev))}・${esc(ev.title)}・抽籤`,"#/admin?tab=foc&p=fansign",gPhoto(ev.group)); if(ev.status!=="done") add(ev.startTs,"簽售開場",`${esc(fsName(ev))}・${esc(ev.title)}`,"#/admin?tab=foc&p=fansign",gPhoto(ev.group)); }); }catch(e){}
  try{ const B=getBdays(), t0=new Date(); t0.setHours(0,0,0,0); Object.keys(B).forEach(m=>{ if(!MEMBERS[m]||MEMBERS[m].official) return; const [mm,dd]=String(B[m]).split("-").map(Number); if(!mm||!dd) return; [t0.getFullYear(),t0.getFullYear()+1].forEach(y=>{ const d=new Date(y,mm-1,dd).getTime(); add(d,"生日",`${esc(artName(m,"feed"))} 的生日`,"#/admin?tab=foc",mPhoto(m)); }); }); }catch(e){}
  try{ getPlans().forEach(p=>add(p.ts,"直播預告",`${MEMBERS[p.member]?esc(artName(p.member,"feed")):""}・${esc(p.title||"")}`,"",mPhoto(p.member))); }catch(e){}
  try{ getCbr().filter(x=>x.status==="ok"&&x.day).forEach(x=>add(x.day,"回歸",`${esc((groupOf(x.gid)||{}).name||"")}《${esc(x.title||"")}》`,"#/admin?tab=cbreq",gPhoto(x.gid))); }catch(e){}
  return L.sort((a,b)=>a.ts-b.ts); }
/* ---------- 斷掉訂閱的 TIE（照 Lysn） ---------- */
const tieLeft=()=>S.get(K.tieLeft,{});
function roomHidden(id){ const L=tieLeft()[id]; if(!L) return false; return tiePeriod(id)<=L; }
function openLeaveRoom(member){ iosAlert("","離開後聊天室將從聊天目錄中刪除。<br>您要離開聊天室嗎？",`<button data-a="tCloseLayer">取消</button><button class="danger" data-a="tLeaveOk" data-m="${member}">離開</button>`); }

/* ===== 整個 App 不能縮放：雙指縮放、點兩下放大、點輸入框自動放大都關掉 ===== */
(function noZoom(){
  document.querySelectorAll('meta[name="viewport"]').forEach(m=>{ m.content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"; });
  const zOk=()=>{ try{ return !session()&&!!document.querySelector("#login,#reg"); }catch(e){ return false; } };   /* 12/21 登入頁可以雙指放大（小字看不清楚時自己放大），其他頁照舊 */
  ["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>{ if(!zOk()) e.preventDefault(); },{passive:false}));
  document.addEventListener("touchmove",e=>{ if(e.touches&&e.touches.length>1&&!zOk()) e.preventDefault(); },{passive:false});
  document.addEventListener("touchstart",e=>{ if(e.touches&&e.touches.length>1&&!zOk()) e.preventDefault(); },{passive:false});
})();
seedStores(); seedStores2(); seedMascots(); setTimeout(()=>PIMG.loadAll(),0);
(function addFanTr(){ const T={"露娜要多穿一點！":"루나 옷 좀 더 껴입어!","是什麼驚喜！！好想知道":"무슨 서프라이즈야!! 너무 궁금해","我猜是新髮色？":"새 머리색 아닐까?","今天也好喜歡你 💜":"오늘도 너무 좋아 💜","辛苦了！要好好休息喔":"수고했어! 푹 쉬어야 해","哇這個好可愛":"와 이거 너무 귀여워","一直在等你發文！":"계속 글 올라오길 기다렸어!","好期待下次見面":"다음에 만날 날이 너무 기대돼","看到這則心情都變好了":"이거 보고 기분이 좋아졌어","記得多喝水～":"물 많이 마시는 거 잊지 마~","我也想去！！":"나도 가고 싶어!!"};
  const ws=S.get(K.whispers,[]); let a=false; ws.forEach(w=>{ if(w.from==="other"&&!w.tr&&T[w.text]){ w.tr=T[w.text]; a=true; } }); if(a) S.set(K.whispers,ws);
  const cs=S.get(K.comments,[]); let b=false; cs.forEach(c=>{ if(c.author!=="me"&&!c.tr&&T[c.text]){ c.tr=T[c.text]; b=true; } }); if(b) S.set(K.comments,cs); })();
(function addKo2(){ const list=S.get(K.whispers,[]); let ch=false; list.forEach(w=>{ if(KO[w.id]&&!w.ko){ w.ko=KO[w.id]; ch=true; } }); if(ch) S.set(K.whispers,list); })();
/* 打開 App：記得登入狀態就直接進去 */
(function resume(){ const sv=sessLoad(); if(!sv) return;
  if(HB_ON){ hbResume(); return; }
  if(ACCOUNTS[sv.email]) { const h=location.hash; loginAs(sv.email); if(h&&/^#\/(fan|artist|admin)/.test(h)&&h!==location.hash) navReplace(h); navRestore(); } })();
render();

/* ---- fix pass: SVG ✕, broken images ---- */
const XSVG='<svg class="xg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
(function(){ const fix=r=>{ (r.querySelectorAll?r.querySelectorAll("button"):[]).forEach(b=>{ if(b.children.length===0&&b.textContent.trim()==="✕") b.innerHTML=XSVG; }); };
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1){ if(n.tagName==="BUTTON"&&!n.children.length&&n.textContent.trim()==="✕") n.innerHTML=XSVG; else fix(n); } }))).observe(document.documentElement,{childList:true,subtree:true});
  fix(document);
  document.addEventListener("error",e=>{ const t=e.target; if(t&&t.tagName==="IMG"){ t.style.visibility="hidden"; if(t.parentElement) t.parentElement.classList.add("img-fail"); } },true); })();

/* ===== 應援板（DIY）與飯撒 ===== */
const BD_KEY="daisuki_boards_v1";
const BD_ACTS=[["heart","比心","對你比心了"],["look","看我","看向你了"],["wink","眨眼","對你眨眼了"],["kiss","飛吻","送你一個飛吻"],["wave","揮手","對你揮手了"],["like","比讚","對你比讚了"]];
const BD_BG=[["#FDE2F3","#7A1F5C"],["#E4DBFF","#3C2A8F"],["#FFF3B8","#7A5B00"],["#D5F5E3","#0F6B3E"],["#1E1B3A","#FFFFFF"],["#FF8FB8","#FFFFFF"]];

const BD_ST=["","💜","⭐","🎀","🌙","🔥","✨"];
const BD_SIM=["今天是我生日","第一次來演唱會","想被你看到","加油！！","愛你很久了","我從台灣來的"];
const bdAll=()=>S.get(BD_KEY,[]), bdSave=l=>S.set(BD_KEY,l);
const bdFind=id=>getConcerts().find(c=>c.id===id)||(ui.lsDemo&&(ui.lsDemo.id||"demo-cc")===id?ui.lsDemo:null);
function bdConcert(){ const n=Date.now(), cur=curConcert(); if(cur&&cur.run){ const r=bdFind(cur.run); return ccRunLive(r)?r:null; } if(cur&&cur.startTs<=n&&cur.endTs>n){ if(!cur.id) cur.id="demo-cc"; return cur; }
  const f=scopeF(); return getConcerts().find(c=>!c.ended&&c.endTs>n&&c.startTs-n<=600000&&f.includes(c.gid))||null; }
function bdHoldOk(c){ const n=Date.now(); if(c.startTs>n||c.endTs<=n) return false; if(c.run) return true; const tl=ccTimeline(c); return !tl||tl.ia; }
function bdSim(c){ return; const L=bdAll(), have=L.filter(x=>x.cid===c.id&&x.sim).length; if(have>=14||(have>=6&&Math.random()>.4)) return;
  const ms=grpMembers(c.gid).filter(x=>!MEMBERS[x].official); if(!ms.length) return; const r=a=>a[Math.floor(Math.random()*a.length)], custom=Math.random()<.35;
  L.push({id:"bs"+Date.now()+Math.floor(Math.random()*999),cid:c.id,tg:Math.random()<.2?"all":r(ms),act:custom?null:r(BD_ACTS)[0],text:custom?r(BD_SIM):"",bg:Math.floor(Math.random()*BD_BG.length),m:r(["p","s","l"]),st:r(BD_ST),up:true,sim:true,ts:Date.now()}); bdSave(L); }
function bdWallHtml(c,mid){ const L=bdAll().filter(x=>x.cid===c.id&&x.up&&!x.ans&&(x.tg===mid||x.tg==="all")).sort((a,b)=>b.ts-a.ts).slice(0,12);
  return L.length?`<div class="bd-wall">${L.map(x=>`<button class="bd-t ${ui.bdSel===x.id?"on":""}" data-a="bdPick" data-v="${x.id}">${bdHtml(x,c.gid,true)}</button>`).join("")}</div>`:`<small class="lsp-n">還沒有人舉牌</small>`; }
function bdRepHtml(c,mid){ const x=bdAll().find(y=>y.id===ui.bdSel&&y.up&&!y.ans); if(!x) return ""; const a=BD_ACTS.find(y=>y[0]===x.act);
  return a?`<button class="btn btn-main btn-block" data-a="bdReply">${esc(artName(mid,"feed")+a[2])}</button>`:`<label class="field"><input id="bdRepText" maxlength="30" placeholder="打字回應這塊板子"></label><button class="btn btn-main btn-block" data-a="bdReply">送出回應</button>`; }

setInterval(()=>{ const w=document.getElementById("bdWall"); if(!w) return; const s=session(); if(!s||s.role!=="artist") return; const c=curConcert(); if(!c) return; if(!c.id) c.id="demo-cc"; const tl=ccTimeline(c); if(tl&&!tl.ia) return; bdSim(c); w.innerHTML=bdWallHtml(c,s.member); },4000);
setInterval(()=>{ const s=session(); if(!s||s.role!=="fan") return; const L=bdAll(), x=L.find(y=>y.by&&y.by===myEmail()&&y.ans&&!y.seen); if(!x) return; x.seen=true; bdSave(L);
  const c=bdFind(x.cid), by=MEMBERS[x.ans.by], nm=by?artName(x.ans.by,"feed"):"", msg=x.act?nm+x.ans.text:`${nm}：${x.ans.text}`; fanEarn("bdans",30,{once:"bda_"+x.id+(x.gid?"_"+x.cid:""),why:"應援板被藝人回應",quiet:1});
  const d=document.createElement("div"); d.className="bd-ans"; d.innerHTML=`${bdHtml(x,c?c.gid:x.gid||"",true)}<b>${esc(msg)}</b><small>被藝人回應了，+30 積分</small>`; document.body.appendChild(d); try{ confetti(innerWidth/2,innerHeight/3); }catch(e){} setTimeout(()=>d.remove(),5000); },1500);
