/* =========================================================
   PRODUCE DAY（選秀）11/17 改版：照 PRODUCE 系列的流程，一季一季辦
   ・招募 1 週：社群成員報名（藝名、生日、公司、皮相、照片、自我介紹），不用 R1
     真人不到 10 位就自動延長 1 週（只有管理員看得到原因）；虛擬練習生補到 24 位
   ・第一輪 2 週 → 第一次排名發表（剩 15）→ 第二輪 2 週 → 第二次排名發表（12/15 改：真人只淘汰 1 位〔最後一名〕，虛擬練習生全部淘汰）
   ・決賽 1 週：每天只能投 1 位 → 出道發表（7 位；真人不夠就照人數調整，不給粉絲看）
   ・出道準備 3 或 4 週：出道組自己填團體出道申請（選出道曲、MV…），管理員核准後照一般流程出道，限定團體活動一年半
   ・投票：每天 3 票，可以分給 3 位或全投同一位，選好一次送出；虛擬練習生每天自動長一點票，排行比較熱鬧
   ・管理員打開 App 時，時間到了就自動公布（大家看到的結果才會一樣）
   ========================================================= */
const SVS="daisuki_sv_season", SVE="daisuki_sv_entries", SVV="daisuki_sv_v2";
/* 12/25 她：帳號要能設男女，免得男生報名女團選秀。性別存在 daisuki_acc_sex（會同步），管理員在帳號管理設定 */
const ACSX="daisuki_acc_sex", acSex=k=>((S.get(ACSX,{})||{})[String(k||"").toLowerCase()]||"");
const SV_PH={recruit:"招募中",r1:"第一輪",r2:"第二輪",final:"決賽",prep:"出道準備中",done:"已出道"};
const SV_DUR={recruit:7,r1:14,r2:7,final:7};   /* 12/9 第二輪只剩 Position 評價（概念評價拿掉），一週 */   /* 12/8 PR 週拿掉：第二輪完直接決賽 */
const SV_KEEP={r1:15,r2:10}, SV_MIN=10, SV_N=24, SV_LTD=548;   /* 一年半 ≒ 548 天 */
/* 12/15 第二輪：淘汰 1 位真人（第二輪最後一名），其餘淘汰的都是虛擬練習生 → 晉級人數＝這一輪還在比的真人數 − 1
   已經發表過就照當時留下的人數 */
function svK2(s){ s=s||svSeason(); if(!s) return SV_KEEP.r2; const K0=s.keep||{}; if(K0.r2&&K0.r2.length&&s.ph!=="r2"&&s.ph!=="r1"&&s.ph!=="recruit") return K0.r2.length;
  try{ const all=svAll(), D=(s.drop||{}).r2||[], O=s.out||[], A=(K0.r1||[]).filter(id=>{ const t=all.find(x=>x.id===id); return t&&t.real&&!D.includes(id)&&!O.includes(id); }); const nD=(K0.r1||[]).filter(id=>D.includes(id)&&(all.find(x=>x.id===id)||{}).real).length; return A.length?Math.max(1,nD?A.length:A.length-1):SV_KEEP.r2; }catch(e){   /* 管理員有按「排到最後」的真人，就由她當那 1 位，不再多淘汰別人 */ return SV_KEEP.r2; } }
/* 虛擬練習生（女團第一季用；之後男團再加一份） */
const SV_NPC_G=[["n1","夏恩","Lumière Ent."],["n2","采律","Bloom Note"],["n3","雅琳","Starlit"],["n4","知秀","Velvet Moon"],["n5","若晴","Prism Works"],["n6","敏書","Aurora Lab"],["n7","詩妍","Cloud Nine"],["n8","晨熙","Blue Wave"],["n9","苡安","Neon Peak"],["n10","采昀","Zenith Arts"],["n11","佳恩","Moonlit Ent."],["n12","語彤","Star Horizon"],["n13","芮希","Petal & Co."],["n14","海音","Lumière Ent."],["n15","星語","Bloom Note"],["n16","沐晴","Velvet Moon"],["n17","以寧","Prism Works"],["n18","瑞恩","Aurora Lab"],["n19","知恩","Starlit"],["n20","芷寧","Cloud Nine"],["n21","安娜","Neon Peak"],["n22","娜妍","Zenith Arts"],["n23","采媛","Blue Wave"],["n24","瑟琪","Moonlit Ent."]];
const SV_NPC_B=[["m1","星宇","Star Horizon"],["m2","光賢","Neon Peak"],["m3","夏澄","Zenith Arts"],["m4","承恩","Blue Wave"],["m5","子安","Moonlit Ent."],["m6","時溫","Aurora Lab"],["m7","若川","Prism Works"],["m8","一然","Cloud Nine"],["m9","宇辰","Lumière Ent."],["m10","泰民","Bloom Note"],["m11","昊宇","Velvet Moon"],["m12","知勳","Starlit"],["m13","俊熙","Prism Works"],["m14","在允","Aurora Lab"],["m15","以恆","Cloud Nine"],["m16","承澤","Neon Peak"],["m17","道允","Zenith Arts"],["m18","海潤","Blue Wave"],["m19","瑞俊","Moonlit Ent."],["m20","晨宇","Star Horizon"],["m21","時延","Lumière Ent."],["m22","昇珉","Bloom Note"],["m23","圭賢","Velvet Moon"],["m24","嘉允","Starlit"]];
const svNpcL=g=>(g==="g"?SV_NPC_G:SV_NPC_B).map(([id,n,c])=>[id,npcN(n),c]);   /* 虛擬練習生撞到真人名字就換備用名字 */
/* 示範（只有 HUSSEY 的粉絲身分看得到）：假的一季，五個階段可以切換看；投票、報名都只在這次打開有效，不存 */
/* 11/24 測試帳號：Bini（比泥，KIRIN 的小帳）也能開示範測 bug */
const svTester=x=>{ try{ const em=String(x.email||"").toLowerCase(), a=ACCOUNTS[em]||{}, nm=String(a.name||x.name||""); if(nm==="比泥"||/^bini$/i.test(nm)) return true; const r=S.get(SVS,null); return !!r&&(S.get(SVE,[])||[]).some(e=>e&&e.sid===r.id&&String(e.email||"").toLowerCase()===em&&/^bini$/i.test(String(e.name||"").trim())); }catch(e){ return false; } };
const svDemoOk=()=>{ try{ const x=session(); return !!x&&x.role==="fan"&&(admSee()||(sbxOn()&&!svTester(x))); }catch(e){ return false; } };   /* 11/24 Bini 測完了：不再開示範／預演 */   /* 11/18：正式站的帳號 email 不是 husay，改用 isHussey() 認 */
const SV_DEMO_N=["Yuna","Chaewon","Sieun","Hana","Ririka","Mina","Seoyeon","Nako","Jiwoo","Aria","Haeun","Rin"];
function svDemoSeason(){ const ph=ui.svDemo, now=Date.now(), E=SV_DEMO_N.map((n,i)=>"dm"+i), all=[...E,...svNpcL("g").slice(0,SV_N-E.length).map(x=>x[0])];
  return {id:"demo",demo:1,no:ui.svDemoNo||1,g:"g",ph,t0:now-2*864e5,end:now+(ph==="prep"?20:ph==="final"?5:ph==="recruit"?4:11)*864e5,npcN:SV_N-E.length,prepW:3,keep:{r1:all.filter((x,i)=>i%8!==7).slice(0,15),r2:E.slice(0,10)},debut:E.slice(0,7),rk:{r1:all,r2:E.slice(0,10),final:E.slice(0,10)},ann:{}}; }
const svReal0=()=>S.get(SVS,null);
const svReal=()=>{ const x=S.get(SVS,null); return x&&x.ph!=="x"?x:null; };   /* 取消的季留一個 ph:"x" 的記號，同步回來才不會又冒出來 */
/* 公司：管理員建帳號時設定（daisuki_acc_co），本人不能自己選；沒設定＝個人練習生 */
const SV_CO="daisuki_acc_co", svCoOf=em=>((S.get(SV_CO,{})||{})[String(em||"").toLowerCase()])||"";
const svIsArtist=em=>{ const a=ACCOUNTS[String(em||"").toLowerCase()]||{}; return a.role==="artist"||!!a.member; };
/* 1/1 她：出道組不能再報後面的季，要看帳號真正的狀態，不是只看現在是不是藝人（出道準備期間、限定團結束後，帳號都是粉絲）
   回傳 {k:原因,t:給他看的話,hard:可以直接取消報名}；沒事回傳 null */
const svWonSet=()=>{ const W=new Set(), add=e=>{ e=normAcct(acctUser(String(e||""))); if(e) W.add(e); }; try{ const s=svReal0(), E=S.get(SVE,[])||[]; if(s){ (s.won||[]).forEach(add); (s.debut||[]).forEach(id=>{ const e=E.find(x=>x&&x.id===id); if(e) add(e.email); }); } }catch(e){}
  try{ (getDebut()||[]).forEach(x=>{ if(!x||!x.sv||x.status==="gone"||x.status==="no") return; dbEms(x).forEach(add); Object.keys(x.ltdMap||{}).forEach(add); }); }catch(e){} return W; };
function svNoGo(em,W){ em=String(em||"").toLowerCase(); if(!em) return null; if((W||svWonSet()).has(normAcct(acctUser(em)))) return {k:"won",t:"你已經從 PRODUCE DAY 出道了，不能再報名",a:"出道組",hard:1}; if(svIsArtist(em)) return {k:"art",t:"藝人的帳號不能報名選秀",a:"已經是藝人",hard:1};
  try{ if((getDebut()||[]).some(x=>x&&(x.status==="wait"||x.status==="ok"&&!x.ltdOff&&(x.day||0)>Date.now())&&dbEms(x).some(e=>normAcct(acctUser(e))===normAcct(acctUser(em))))) return {k:"db",t:"你有一份出道申請正在進行，不能同時報名選秀",a:"出道申請中"}; }catch(e){} try{ if(suspendOf(em)) return {k:"sus",t:"帳號停權中，不能報名",a:"停權中"}; }catch(e){}
  try{ if(isWealth(em)) return {k:"wl",t:"財富榜的帳號不參加選秀",a:"財富榜"}; }catch(e){} if(HB_ON&&HB.tok&&ACCOUNTS[myEmail()]&&Object.keys(ACCOUNTS).length>5&&!ACCOUNTS[em]) return {k:"gone",t:"",a:"帳號已刪除"}; return null; }
/* 已經報進下一季的出道組、藝人：管理員的手機自動取消（只做記號 out，資料還在），並通知本人 */
function svBarClean(){ try{ const s=svReal(); if(!s||s.demo||svRehOn()||!svAdmOk()||ui.svBarB) return; if(HB_ON&&(!HB.pulled||!HB.tok)) return; if((s.debut||[]).length){ const H=new Set(s.won||[]), N=[...svWonSet()]; if(N.some(e=>!H.has(e))){ S.set(SVS,{...s,won:[...new Set([...H,...N])]}); return; } }   /* 出道組名單記在這一季裡，之後每一季都帶著 */ const sid=svPreOn(s)?svNextSid(s):s.ph==="recruit"?s.id:""; if(!sid) return; const W=svWonSet(), bad=(S.get(SVE,[])||[]).filter(e=>e&&e.sid===sid&&!e.out).map(e=>[e,svNoGo(e.email,W)]).filter(x=>x[1]&&x[1].hard); if(!bad.length) return; ui.svBarB=1; const ids=new Map(bad.map(([e,b])=>[e.id,b]));
  mkEdit(SVE,v=>({v:(Array.isArray(v)?v:[]).map(x=>x&&ids.has(x.id)&&!x.out?{...x,out:Date.now(),bar:ids.get(x.id).k}:x)})).then(()=>{ bad.forEach(([e,b])=>{ try{ feedPush({kind:"system",text:b.k==="won"?"你是 PRODUCE DAY 的出道組，不能再報名後面的季，這次的報名取消了":"你已經是藝人了，選秀的報名取消了",ptitle:"選秀報名",path:"#/fan/core?p=survival"},"us:"+String(e.email).toLowerCase()); }catch(x){} }); }).catch(()=>{}).finally(()=>{ ui.svBarB=0; }); }catch(e){} }
const SV_SK=["Vocal","Dance","Rap","Visual"];
const svRehOn=()=>{ try{ return sbxOn()&&localStorage.getItem("hc_sv_reh")==="1"; }catch(e){ return false; } };
const svSeason=()=>ui.svDemo&&!ui.svRealCtx&&svDemoOk()?svDemoSeason():svReal();
/* 12/23 每季出道人數：第 1 季 7 位，第 2 季起 4 位（季資料有 deb 就照 deb） */
const svDeb=x=>{ const s=x||svSeason(); return (s&&+s.deb)||(s&&s.no>=2?4:7); };
const svAdmOk=()=>isAdminAcct()||svRehOn();   /* 預演（試玩）中，這支手機自己跑開播、等級、發表、淘汰（只存在這支手機） */
/* 預演的時光機：把這一季所有時間往前推，等於「現在」往後跳；真的程式照常跑 */
function svRehShift(ms){ const sh=o=>{ if(Array.isArray(o)) return o.map(sh); if(o&&typeof o==="object"){ const r={}; for(const k in o) r[k]=sh(o[k]); return r; } return typeof o==="number"&&o>1.6e12&&o<2.2e12?o-ms:o; };
  const s=svReal(); if(!s) return; S.set(SVS,sh(s)); S.set(SVST,(S.get(SVST,[])||[]).map(x=>x&&x.sid===s.id?{...x,ts:x.ts?x.ts-ms:x.ts}:x)); }
function svRehNext(){ const s=svReal(); if(!s) return null; const now=Date.now(), L=[]; if(s.end&&s.end>now) L.push([s.end,{recruit:"開播",r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表",prep:"出道準備結束"}[s.ph]||"下一階段"]);
  const t0=(s.t0s||{})[s.ph]||s.t0; svMsList(s.ph).forEach(m=>{ const t=t0+m.d[1]*864e5; if(t>now&&m.d[1]>0) L.push([t,`「${m.t}」截止`]); const a=t0+m.d[0]*864e5; if(a>now&&m.d[0]>0) L.push([a,`「${m.t}」開始`]); });
  L.sort((a,b)=>a[0]-b[0]); return L[0]||null; }
function svRehGo(){ const n=svRehNext(); if(!n) return; svRehShift(n[0]-Date.now()+6e4); for(let i=0;i<8;i++){ try{ svTick(); }catch(e){} } ui.svSh=null; ui.svShIn=0; layer.innerHTML=""; render(); window.scrollTo(0,0); toast("時間跳到："+n[1]); }
/* 11/24 搶先預演（測試帳號用）：拿「真的這一季」的資料（真的練習生、真的上傳）假裝已經開播，跑一次真的流程抓 bug。只在這支手機、什麼都不會存 */
function svRehSeason(){ const r=svReal(); if(!r||r.ph!=="recruit") return r; const C=ui.svRehC; if(C&&C.k===JSON.stringify([r.id,r.end,(S.get(SVST,[])||[]).length])&&Date.now()-C.t<15e3) return C.s;
  const t0=r.airAt?Math.min(Date.now()-60e3,svDay18(r.airAt)):Date.now()-60e3, c={...r,ph:"r1",reh:1,t0,t0s:{...(r.t0s||{}),r1:t0},end:t0+SV_DUR.r1*864e5,ends:{...(r.ends||{}),r1:t0+SV_DUR.r1*864e5},grPub:{lv:t0},out:[]};
  ui.svRehC={k:JSON.stringify([r.id,r.end,(S.get(SVST,[])||[]).length]),t:Date.now(),s:c}; try{ c.grade=svGrCalc(c,"lv").G; }catch(e){} return c; }
/* 11/24 後台自動跑的東西（開播、棄賽、等級、新聞、發表）一律用真的這一季算，不管管理員當下是不是開著示範 */
const svRealDo=fn=>{ const o=ui.svRealCtx; ui.svRealCtx=1; const g=ui.svGrD; ui.svGrD=null; try{ return fn(); } finally{ ui.svRealCtx=o; ui.svGrD=g; } };
const svOpen=()=>sbxOn()||svDemoOk()||!!S.get(K.svOpen,false)||admSee();
const svTheme=()=>{ const s=svSeason(); return s&&s.g?(s.g==="g"?"g":"b"):S.get("daisuki_sv_theme","g")==="b"?"b":"g"; };
const svDemoSp=i=>Object.fromEntries(["r1","r2","final"].map(st=>{ const P=SV_SP_P[st], L=k=>P[k].length; return [st,P[0][(i*3+1)%L(0)]+P[1][(i*5+4)%L(1)]+P[2][(i*7+2)%L(2)]]; }));
const svEntries=()=>{ const s=svSeason(); if(s&&s.demo){ const D=SV_DEMO_N.map((n,i)=>({id:"dm"+i,name:n,co:i%3?svNpcCo(i):"",email:"demo"+i,seat:[1,4,2,9,7,12,15,3,20,11,6,24][i],ps:"示範用的練習生。個性開朗，熟了之後很吵。",sk:[SV_SK[i%3]],msg:SV_INT.focus[(i*5+2)%SV_INT.focus.length],sp:svDemoSp(i)}));   /* 11/24 示範練習生的後採訪、感言每個人不一樣 */ return s.ph==="recruit"?D.slice(0,6):D; } const L=s?(S.get(SVE,[])||[]).filter(e=>e.sid===s.id&&!e.out):[]; if(!s||s.ph!=="recruit"||!L.length) return L; const W=svWonSet(); return L.filter(e=>{ const b=svNoGo(e.email,W); return !b; }); };
const svMyEntry=()=>{ const me=myEmail(); return svEntries().find(e=>e.email===me)||null; };
/* 12/21 她：下一季在這季結束那天（出道組發表）就開放報名；出道準備結束時自動開下一季（招募），以後都這樣
   ・報名先記在下一季的編號（這一季的 id＋"_n"），開季時直接用這個編號，報名的人就自動在名單裡 */
const svPreOn=s=>!!s&&!s.demo&&(s.ph==="prep"||s.ph==="done");
const svNextSid=s=>s.id+"_n";
const svMyPre=()=>{ const s=svReal(), me=myEmail(); if(!svPreOn(s)) return null; return (S.get(SVE,[])||[]).find(e=>e&&e.sid===svNextSid(s)&&e.email===me&&!e.out)||null; };
/* 12/23 後台：下一季已經報名的人 */
function svPreAdm(s){ const W=svWonSet(), A0=(S.get(SVE,[])||[]).filter(e=>e&&e.sid===svNextSid(s)), BL=A0.filter(e=>e.bar||!e.out&&svNoGo(e.email,W)), L=A0.filter(e=>!e.out&&!svNoGo(e.email,W)).sort((a,b)=>(a.ts||0)-(b.ts||0)), md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
  return `<div class="sva-h">第 ${(s.no||1)+1} 季報名・${L.length} 位</div><section class="card studio sva-card sva-list sva-pre">${L.length?L.map((e,i)=>`<div class="sva-r"><span class="sva-n">${i+1}</span><div class="sva-nm"><b>${esc(e.name||"")}</b><small>@${esc(acctUser(e.email))}・${esc(svCoOf(e.email)||e.co||"個人練習生")}${e.ts?`・${md(e.ts)} 報名`:""}・${(()=>{ const x=acSex(e.email), bad=x&&((s.g==="b")?x!=="m":x!=="f"); return x?(bad?`<b style="color:#E0408A">${x==="m"?"男":"女"}・性別不符</b>`:(x==="m"?"男":"女")):`<span style="color:#E0408A">性別未設定</span>`; })()}</small></div></div>`).join(""):`<p class="ae-tip">還沒有人報名。</p>`}${BL.length?`<p class="ae-tip"><b>不能報名，沒有算進去</b><br>${BL.map(e=>`${esc(e.name||"")}（@${esc(acctUser(e.email))}）：${esc((svNoGo(e.email,W)||{}).a||"出道組")}`).join("<br>")}</p>`:""}</section>`; }
function svNextHtml(s){ if(!s||s.demo) return ""; const md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
  if(s.ph==="final") return `<div class="sv-next"><b>第 ${(s.no||1)+1} 季練習生招募</b><span>${s.end?md(s.end):"出道組發表那天"} 開放報名（出道組發表那天）</span></div>`;
  if(!svPreOn(s)) return ""; const W=svWonSet(), bar=svNoGo(myEmail(),W), me=bar?null:svMyPre(), n=(S.get(SVE,[])||[]).filter(e=>e&&e.sid===svNextSid(s)&&!e.out&&!svNoGo(e.email,W)).length, op=s.ph==="prep"&&s.end?md(s.end):"";
  return `<div class="sv-next on"><b>第 ${(s.no||1)+1} 季練習生招募中</b><span>${op?`${op} 開始招募週，招募 ${SV_DUR.recruit} 天後開播`:`招募 ${SV_DUR.recruit} 天後開播`}・滿 ${SV_MIN} 人才開播・已經有 ${n} 位報名</span>${me?`<em>你已經報名了（${esc(me.name)}）</em>`:""}${bar?(bar.k==="won"||bar.k==="db"?`<em>${esc(bar.t)}</em>`:""):`<button class="sv2-cta" data-a="svApply">${me?"修改報名資料":"我要報名"}</button>`}${me?`<button class="sv-next-q" data-a="svQuit">取消報名</button>`:""}</div>`; }
/* 全部參賽者：真人＋虛擬（虛擬從第一輪開始出現，補到 24 位） */
const SVNP="daisuki_sv_npcph";   /* 虛擬練習生的照片（管理員一次上傳一批） */
const SV_BIG=["HYBE","SM","JYP","YG"];
const svNpcCo=i=>{ const C=(typeof SK_COS!=="undefined"?SK_COS:[]), B=C.filter(c=>SV_BIG.includes(c)), Sm=C.filter(c=>!SV_BIG.includes(c)); if(B.length&&(i===4||i===13)) return B[(i===4?0:1)%B.length]; return Sm.length?Sm[i%Sm.length]:"個人練習生"; };
function svAll(){ const s=svSeason(); if(!s) return []; const R=svEntries().map(e=>({...e,real:1,co:s.demo?e.co:svCoOf(e.email)}));
  if(s.ph==="recruit") return R; const P=(s.g==="g"?svNpcL("g"):svNpcL("b")).slice(0,Math.max(0,(s.npcN!=null?s.npcN:SV_N-R.length))).map(([id,name],i)=>({id,real:0,name,co:svNpcCo(i),photo:((S.get(SVNP,{})||{})[id])||""}));
  return [...R,...P]; }
const svVoting=()=>{ const s=svSeason(); return !!s&&["r1","r2","final"].includes(s.ph); };
const svFinal=()=>{ const s=svSeason(); return !!s&&s.ph==="final"; };
const svCap=()=>svFinal()?1:3;
const svDayK=()=>{ const s=svSeason(); return (s?s.id+"|"+s.ph+"|":"")+new Date().toDateString(); };
const svUsed=()=>{ if((svSeason()||{}).demo) return ui.svDU||0; const r=S.get(acK("daisuki_sv_day"),{})||{}; return r.k===svDayK()?r.n||0:0; };
const svLeft=()=>Math.max(0,svCap()-svUsed());
const svToday=()=>svUsed();   /* 舊名字：別的地方還在用 */
const svTileSub=()=>{ const s=svSeason(); if(!s) return "還沒開始"; if(svVoting()){ const tr=svTrainee(s); if(tr) return svHid(s)?"排名保密中":`我現在第 ${svRank().indexOf(tr.id)+1} 位`; return svLeft()?`今天還有 ${svLeft()} 票`:"今天投完了"; } if(svPreOn(s)) return "下一季報名中"; return SV_PH[s.ph]||""; };
/* 每位參賽者在「這一輪」的分數：真人＝粉絲的票＋管理員加分；虛擬＝每天自動長一點（跟著真人的平均走，比較自然） */
const SV_SP_P={"r1": [["國民製作人，謝謝你們。", "我以為我會在這裡結束……", "叫到我名字的時候，腦袋一片空白。", "老實說今天好怕。", "真的嗎？是我嗎？", "我一直在等，等到手都冰了。", "剛剛一直不敢抬頭。", "我沒想到會被叫到。", "先深呼吸一下……好。", "說好不哭的。", "我的腿還在抖。", "怎麼辦，準備好的話都忘了。", "這個名次，比我想的高好多。", "剛剛旁邊的朋友一直握著我的手。", "我是不是在做夢？", "第一次站在這麼高的地方。", "啊……我先擦一下眼淚。", "等級評價那天，我真的以為完蛋了。", "我差一點就放棄了。", "謝謝，真的謝謝。", "我一直覺得自己會在後面。", "聽到名字的那一秒，我整個人跳起來。"], ["每天練到凌晨，就是為了今天。", "我知道我還有很多不夠的地方。", "聽說有人每天幫我投票，真的好感動。", "一起練習的大家，謝謝。", "媽，你有在看嗎？", "公司的老師們，我沒有讓你們丟臉吧？", "主題曲那幾天，我每天都在哭。", "我會把每一票都記著。", "室友每天都幫我加油。", "我們公司只有我一個人來，所以更想撐下去。", "在 F 班的時候，我真的很想回家。", "我想讓大家看到，我不只這樣。", "今天早上，我還在練那段副歌。", "爸爸應該也在看吧。", "之前一直被說不夠自信。", "我還是會緊張，但我不想逃。", "我的粉絲雖然不多，但我都知道你們在。", "導師說的話，我每天都記在本子上。", "朋友一直問我還好嗎，現在我可以說，我很好。", "排名不是全部，但我還是好開心。", "來這裡之前，我練了三年。", "每一則留言，我都有偷偷看。"], ["下一輪見！", "下一個舞台會更好。", "我會更努力的！", "請再相信我一次。", "謝謝大家！", "請繼續看著我。", "我不會讓你們失望。", "我會練到最好為止。", "請期待我的 Position 舞台！", "我會再往上爬。", "這只是開始。", "我愛你們！", "我們第二輪見。", "請一定要再投給我。", "下次，我想站更前面。", "我會變得更好。", "請記住我的名字。", "謝謝，我會加油的。", "我還想走更遠。", "陪我走下去吧。", "我會用舞台回答。", "請多多照顧！"]], "r2": [["剛剛真的以為是別人。", "說好不哭的……對不起。", "這兩週好累。", "Position 評價的時候，差點放棄。", "好多朋友走了。", "我還在這裡，真的嗎？", "名次往上跳了好多。", "我剛剛一直在發抖。", "我以為這次會掉下去。", "一直聽到別人的名字，我好怕。", "先恭喜留下來的大家。", "這次真的好險。", "我不知道該說什麼。", "看到這個名次，我愣住了。", "我一直盯著螢幕看。", "心臟快跳出來了。"], ["朋友跟我說，你可以的。", "我現在敢說了，我想出道。", "我要謝謝的人太多了。", "家人每天都在看。", "每次排名，都更想出道。", "走掉的朋友，我會連她們的份一起。", "概念評價那首歌，我真的很喜歡。", "當隊長很辛苦，但很值得。", "這次的組員，謝謝你們。", "一直有人說我不行，我想證明給他們看。", "被導師罵的那天，我哭了一整晚。", "這次站 Vocal，我終於有一點自信了。", "我知道我進步很慢，但我沒有停。", "收到的每一則留言我都有看。", "宿舍的燈，我每天都最後一個關。", "我以前很怕站中間。"], ["決賽見！", "請把我送上出道組！", "剩下的路，我會更拼。", "一定不會讓你們後悔。", "陪我走完吧。", "謝謝！", "我想出道。", "最後一段路，拜託了。", "決賽的舞台，我會拿出全部。", "請再投我一次。", "我會撐到最後。", "我們決賽見。", "不會白費你們的票。", "請看到最後。", "我會帶著大家的心意上台。", "謝謝，我愛你們。"]], "final": [["國民製作人……我出道了。", "真的出道了嗎？", "腿一直在抖。", "第一天到今天，好像在做夢。", "這個名字，我等了好多年。", "謝謝每一票。", "我到現在還不敢相信。", "剛剛閉著眼睛在祈禱。", "我先跟大家鞠個躬。", "終於……終於。", "說不出話來了。", "我一直以為我會在下面看。"], ["媽，我做到了。", "第一次排名的時候，我還在後面。", "一起走到最後的大家，你們都很棒。", "練習生的日子結束了。", "以後也請一直看著我們。", "我會記得今天。", "沒出道的朋友們，我們以後一定會在舞台上見。", "在 F 班的那個我，要是看到今天就好了。", "練習了五年，好像都值得了。", "公司的大家，謝謝你們等我。", "我會好好照顧成員們。", "每一個投票給我的人，謝謝。"], ["我會用舞台回報你們。", "謝謝，我愛你們！", "往後請多多指教！", "我們一起走花路吧！", "國民製作人，謝謝你們選了我。", "我們會讓大家驕傲的。", "出道舞台見！", "我們會一直在一起的。", "不會讓你們後悔選了我。", "以後也請多多支持我們。", "謝謝，真的謝謝。", "我們要走得很遠很遠。"]]};
const SV_SP={r1:[],r2:[],final:[]};
const svSpeech=(t,st)=>{ const x=((t&&t.sp)||{})[st]; if(x) return x; const P=SV_SP_P[st]||SV_SP_P.r1; if(!t||t.real) return ""; const Z=ui.svSpU, k=t.id+st; return svPk(Z,st+"a",P[0],k+"a")+svPk(Z,st+"b",P[1],k+"b")+svPk(Z,st+"c",P[2],k+"c"); };   /* 11/24 三段拼，同一次發表裡每段都不重複 */
/* 11/24 同一集（同一次發表）裡不重複：先照雜湊挑，用過就往下一句 */
const svPk=(Z,nm,P,key)=>{ if(!Z) return P[svHash(key)%P.length]; Z.u=Z.u||{}; Z.m=Z.m||{}; const mk=nm+"|"+key; if(Z.m[mk]!=null) return P[Z.m[mk]]; const U=Z.u[nm]=Z.u[nm]||[]; if(U.length>=P.length) U.length=0; let i=svHash(key)%P.length; for(let k=0;k<P.length&&U.includes(i);k++) i=(i+1)%P.length; U.push(i); Z.m[mk]=i; return P[i]; };
const svHash=s=>{ let h=0; for(const c of String(s)) h=(h*31+c.charCodeAt(0))|0; return Math.abs(h); };
/* 12/8 發表時的分數拆解（粉絲票／舞台加分／SNS 加分），發表動畫用 */
var svBrk={};
function svScores(ph){ const s=svSeason(); if(!s) return {}; svBrk={}; ph=ph||s.ph; const V=s.demo?Object.fromEntries(SV_DEMO_N.map((n,i)=>["dm"+i,(12-i)*9+((ui.svDV||{})["dm"+i]||0)])):((S.get(SVV,{})||{})[s.id]||{})[ph]||{}, B=((s.bonus||{})[ph])||{}, all=svAll(), out={};
  const live=svAlive(ph), reals=all.filter(t=>t.real&&live.has(t.id)), avg=reals.length?reals.reduce((a,t)=>a+(V[t.id]||0)+(B[t.id]||0),0)/reals.length:0, BN=svFull||s.demo?svBenefit(ph,avg):{};
  const t0=(s.t0s||{})[ph]||s.t0||Date.now(), days=Math.max(1,Math.ceil((Math.min(Date.now(),(s.ends||{})[ph]||Date.now())-t0)/864e5));
  const VP={}, BP={};
  all.forEach(t=>{ if(!live.has(t.id)||!t.real) return; out[t.id]=(V[t.id]||0)+(B[t.id]||0)+(BN[t.id]||0)+(VP[t.id]||0)+(BP[t.id]||0); svBrk[t.id]=[(V[t.id]||0)+(VP[t.id]||0),(B[t.id]||0)+(BN[t.id]||0)+(BP[t.id]||0)]; });
  /* 12/4 虛擬練習生穿插在真人中間：照真人現在的票數分佈，每位虛擬固定落在某個百分位（以前是真人平均的 1.25～1.8 倍，全部排在真人前面，真人會被擠到淘汰區） */
  const RS=Object.values(out).sort((a,b)=>a-b), at=q=>{ if(!RS.length) return 0; const x=q*(RS.length-1), i=Math.floor(x), f=x-i; return RS[i]+((RS[i+1]!=null?RS[i+1]:RS[i])-RS[i])*f; };
  all.forEach(t=>{ if(!live.has(t.id)||t.real) return; const q=(svHash(ph+t.id)%1000)/1000; out[t.id]=Math.round(RS.length?at(q):days*(2+svHash(t.id+ph)%6))+(B[t.id]||0); });   /* 11/30 每天自己長的票最多到真人平均（跟大賞一樣：不會被配得比真人高） */
  const O2=svFull&&typeof svSnsBonus==="function"?svSnsBonus(s,ph,out):out;
  /* 12/4 第一輪只淘汰虛擬：虛擬的票壓在最少票的真人以下（同票時真人排前面，見 svRank）；12/15 第二輪也一樣，虛擬全部排在真人後面 */
  if(ph==="r1"||ph==="r2"){ const DR=(s.drop||{})[ph]||[], rl=all.filter(t=>t.real&&O2[t.id]!=null&&!DR.includes(t.id)).map(t=>O2[t.id]); if(rl.length){ const mn=Math.min(...rl); all.forEach(t=>{ if(!t.real&&O2[t.id]!=null) O2[t.id]=Math.min(O2[t.id],mn); }); } }
  if(svFull||s.demo){ const P={}; Object.keys(O2).forEach(id=>{ const b=svBrk[id]||[O2[id],0]; P[id]=[b[0],b[1],Math.max(0,O2[id]-b[0]-b[1])]; }); svBrk=P; }
  return O2; }
const svBrkSave=(s,ph)=>{ s.rkb={...(s.rkb||{}),[ph]:svBrk}; };
/* 這一輪還在比的人 */
function svAlive(ph){ const s=svSeason(); if(!s) return new Set(); ph=ph||s.ph; const K0=s.keep||{};
  const OUT=new Set(s.out||[]); if(OUT.size){ const r=svAlive0(s,ph,K0); return new Set([...r].filter(id=>!OUT.has(id))); } return svAlive0(s,ph,K0); }
/* 11/24 期限內沒交舞台＝棄賽（s.out），之後不算在比賽的人裡 */
function svAlive0(s,ph,K0){
  if(ph==="r1"||ph==="recruit") return new Set(svAll().map(t=>t.id)); if(ph==="r2") return new Set(K0.r1||[]); if(ph==="final") return new Set(K0.r2||[]); return new Set(K0.r2||[]); }
const svRank=ph=>{ const sc=svScores(ph); const sd=(svSeason()||{}).id||""; const rl=id=>{ const t=svById(id); return t&&t.real?1:0; }, D=((svSeason()||{}).drop||{})[ph||(svSeason()||{}).ph]||[], dr=id=>D.includes(id)?1:0; return Object.keys(sc).sort((a,b)=>dr(a)-dr(b)||sc[b]-sc[a]||rl(b)-rl(a)||svHash(sd+a)-svHash(sd+b)); };
const svById=id=>svAll().find(t=>t.id===id);
/* 星探用：正在參加選秀的人（報名中、還沒被淘汰、出道準備中的出道組）不能被私訊 */
function svInShow(em){ const s=svReal(); if(!s||s.ph==="done") return false; em=String(em||"").toLowerCase(); const e=(S.get(SVE,[])||[]).find(x=>x.sid===s.id&&!x.out&&String(x.email||"").toLowerCase()===em); if(!e) return false;
  const K=s.keep||{}; if(s.ph==="recruit"||s.ph==="r1") return true; if(s.ph==="r2") return (K.r1||[]).includes(e.id); if(s.ph==="final") return (K.r2||[]).includes(e.id); return (s.debut||[]).includes(e.id); }
const svPh=t=>t&&t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i class="sv2-sil"></i>`;
const svLeftTxt=ms=>{ ms=Math.max(0,ms); const d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/36e5); return d?`${d} 天 ${h} 時`:`${h} 時 ${Math.floor(ms%36e5/6e4)} 分`; };

/* 11/24 節目時間一律晚上六點：開季對齊到 18:00，之後每段照整天算，所以全部都是六點 */
const svDay18=t=>{ const d=new Date(t); d.setHours(18,0,0,0); return d.getTime(); };   /* 同一天的 18:00 */
const svAt18=t=>{ const d=new Date(t); d.setHours(18,0,0,0); return d.getTime()<t-36e5?d.getTime()+864e5:d.getTime(); };
/* ---------- 時間到了 → 公布（只在管理員的手機上算，大家看到的才會一樣） ---------- */
/* 11/30 雲端的資料還沒讀到之前，選秀一律不准自己動（舊手機拿很久以前存的那一份，會以為還沒開播 → 直接重新開播、把時間改成現在、再蓋回雲端） */
const svCloudOk=()=>{ try{ if(typeof HB_ON==="undefined"||!HB_ON) return true; if(typeof sbxOn==="function"&&sbxOn()) return true; return !!HB.pulled&&HB.ver[SVS]!=null; }catch(e){ return false; } };
function svTick(){ if(!svCloudOk()) return; return svRealDo(svTick0); }
function svTick0(){ svBarClean(); try{ svLtdTick(); }catch(e){} try{ svH11Fix(); }catch(e){} try{ svLikeClean(); }catch(e){} try{ const s0=svReal(), n0=(S.get("daisuki_sv_doneN",0)||0)+1; if(s0&&s0.ph!=="done"&&s0.no!==n0&&svAdmOk()) S.set(SVS,{...s0,no:n0}); }catch(e){} try{ svGrTick(); }catch(e){} try{ const s=svReal(), t2=s&&s.ph==="r2"&&svPhT0(s); if(s&&svAdmOk()&&s.ph==="r2"&&t2&&s.end>t2+7.2*864e5){ const e=t2+SV_DUR.r2*864e5; S.set(SVS,{...s,end:e,ends:{...(s.ends||{}),r2:e}}); } }catch(e){}
  try{ const s=svReal(), r1=s&&(s.t0s||{}).r1; if(s&&svAdmOk()&&!s.prepTo&&r1&&r1<new Date(2026,11,1).getTime()&&/^(r2|final)$/.test(s.ph)) S.set(SVS,{...s,prepTo:new Date(2027,0,26,18,0,0,0).getTime()}); }catch(e){}   /* 12/9 第一季：第二輪縮短後，出道資料截止照原本講好的 1/26，不跟著提前 */   /* 12/9 第二輪縮成一週：已經開始的這一季也跟著改 */
  try{ const s=svReal(); if(s&&svAdmOk()&&!svRehOn()&&((s.ph==="prep"&&s.end&&Date.now()>=s.end)||s.ph==="done")){ const now=svAt18(Date.now()), no=Math.max(S.get("daisuki_sv_doneN",0)||0,s.no||1);   /* 12/21 出道準備結束：這季收起來，自動開下一季招募（同一種：女團→女團）；天數照現在的節目表 SV_DUR */
      S.set("daisuki_sv_doneN",no); S.set(SVS,{id:svNextSid(s),no:no+1,g:s.g,rg:1,ph:"recruit",t0:now,t0s:{recruit:now},end:now+SV_DUR.recruit*864e5,prepW:3,prev:s.id,won:[...svWonSet()]}); try{ feedPush&&feedPush({kind:"core",self:true,text:`選秀第 ${no+1} 季開始招募`}); }catch(e){} return; } }catch(e){}
  try{ const s=svReal(); if(!s||!svAdmOk()||!s.end||Date.now()<s.end) return; svAdvance(false); }catch(e){} }
/* 等級：任務交件期限一到，管理員的手機自動公布（等級評價→主題曲重新評價） */
function svOutTick(){ return;   /* 12/2 照時間表：只有排名發表會淘汰人，沒交舞台不算棄賽（只是排名比較低）→ 這個判斷整個停掉 */ const s=svReal(); if(!s||!svAdmOk()||!svVoting()||s.ph==="r1") return;   /* 12/2 第一輪沒交舞台不算棄賽，只是排名比較低 */ const d=(Date.now()-svPhT0(s))/864e5, chk=s.outChk||{};
  for(const m of svMsList(s.ph)){ const key=s.ph+m.k; if(m.k==="lv"||d<m.d[1]||chk[key]) continue;   /* 11/24 等級評價沒交不算棄賽（照樣上節目，導師給低等級） */ const has=new Set(svStages(m.k==="lv"?"r1":s.ph,m.k).map(x=>x.tid)), out=[...svAlive()].filter(id=>{ const t=svById(id)||{}; return t.real&&!has.has(id); });
    S.set(SVS,{...s,out:[...new Set([...(s.out||[]),...out])],outChk:{...chk,[key]:Date.now()}}); return; } }
/* 11/24 進行中的這一季也對齊到晚上六點（每個時間點改成同一天的 18:00，只做一次） */
function svAt18Fix(){ const s=svReal(); if(!s||svRehOn()||s.at18||s.reair1||!isAdminAcct()) return; const f=t=>{ if(!t) return t; const d=new Date(t); d.setHours(18,0,0,0); return d.getTime(); }, mp=o=>o?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==="number"?f(v):v])):o;
  S.set(SVS,{...s,t0:f(s.t0),end:f(s.end),t0s:mp(s.t0s),ends:mp(s.ends),at18:1}); }
/* 11/24 修正：開播那一刻把「等級評價沒交」的真人誤判成棄賽 → 全部救回來，撤掉「宣布退出」的新聞和通知（只做一次） */
function svOutUndo(){ const s=svReal(); if(!s||svRehOn()||s.outUndo||!isAdminAcct()) return; const chk={...(s.outChk||{})}, bad=!!chk.r1lv; delete chk.r1lv;
  const only=bad&&!Object.keys(chk).length, out=only?[]:(s.out||[]), nd={...(s.newsDone||{})}; if(only) Object.keys(nd).filter(k=>/^out/.test(k)).forEach(k=>delete nd[k]);
  if(only){ try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd&&/宣布退出/.test(n.title||"")).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){} }
  S.set(SVS,{...s,out,outChk:chk,newsDone:nd,outUndo:1}); if(only&&(s.grPub||{}).lv&&!(s.grPub||{}).th){ const s2=svReal(); const g=svGrPub(s2,"lv"); S.set(SVS,{...g,grPub:{...(s2.grPub||{}),lv:(s2.grPub||{}).lv}}); } }   /* 等級也重算，被漏掉的人補上等級 */
/* 11/24 第二次修正：上一次誤判是因為管理員開著示範，系統拿示範的舞台去比 → 真人交過的都沒被看到。
   棄賽全部撤回、等級用真的舞台重算、用示範名字發出去的節目新聞撤掉重發（只做一次） */
function svOutUndo2(){ const s=svReal(); if(!s||svRehOn()||s.outUndo2||!isAdminAcct()) return; const DN=new RegExp(SV_DEMO_N.join("|")), nd={...(s.newsDone||{})};
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd&&(/宣布退出/.test(n.title||"")||DN.test((n.title||"")+(n.body||"")))).map(n=>n.id));
    if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); Object.keys(nd).filter(k=>k!=="air").forEach(k=>delete nd[k]); } }catch(e){}
  const chk={...(s.outChk||{})}; delete chk.r1lv; S.set(SVS,{...s,out:s.ph==="r1"?[]:(s.out||[]),outChk:chk,newsDone:nd,outUndo:1,outUndo2:1});
  const P=(svReal().grPub)||{}; if(P.lv&&!P.th){ const s2=svReal(), g=svGrPub(s2,"lv"); S.set(SVS,{...g,grPub:{...P}}); } }
/* 12/2 救回：第一輪主題曲期限一到，沒交舞台的真人被判成棄賽（第一輪不該這樣）→ 全部救回、撤掉「宣布退出」新聞和動態（只做一次） */
function svOutUndo3(){ const s=svReal(); if(!s||svRehOn()||s.outUndo3||!isAdminAcct()||s.ph!=="r1") return; const nd={...(s.newsDone||{})}; Object.keys(nd).filter(k=>/^out/.test(k)).forEach(k=>delete nd[k]);
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd&&/宣布退出/.test(n.title||"")).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
  S.set(SVS,{...s,out:[],newsDone:nd,outUndo3:1});
  try{ const s3=svReal(), P={...(s3.grPub||{})}; if(P.th&&s3.grade0){ const g=svGrPub({...s3,grade:s3.grade0},"th"); S.set(SVS,{...g,grPub:P,grCen:s3.grCen}); } }catch(e){} }   /* 主題曲等級照所有人重算（被漏掉的人補上），已公布的 C 位不變 */
/* 11/24 18:00 那一集當作播出失誤：退回「招募結束、等開播」，18:30 重新開播；自動發的新聞、通知、等級、棄賽全部收回（只做一次） */
function svReAir(){ const s=svReal(); if(!s||svRehOn()||s.reair1||!isAdminAcct()||s.ph!=="r1") return; const t1=(s.t0s||{}).r1||s.t0, at=new Date(t1); at.setHours(18,30,0,0); if(Date.now()-t1>6*36e5) return;
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
  const t0s={...(s.t0s||{})}; delete t0s.r1; const ends={...(s.ends||{})}; delete ends.r1;
  S.set(SVS,{...s,ph:"recruit",t0:t0s.recruit||s.t0,t0s,ends,end:at.getTime(),grade:null,grade0:null,grPub:{},grCen:null,out:[],outChk:{},newsDone:{},reair1:1,airN:(s.airN||0)+1,outUndo:1,outUndo2:1}); }
/* 11/24 補：重播時間被「對齊六點」改回 18:00 → 改回 18:30；已經在 18:00 開了的，18:30 前退回等開播（只做一次） */
function svReAir2(){ const s=svReal(); if(!s||svRehOn()||!s.reair1||s.reair2||!isAdminAcct()) return; const at=new Date(s.ph==="recruit"?s.end:((s.t0s||{}).r1||s.t0)); at.setHours(18,30,0,0); const A=at.getTime();
  if(s.ph==="recruit"){ S.set(SVS,{...s,end:A,at18:1,reair2:1}); return; }
  if(s.ph==="r1"&&((s.t0s||{}).r1||s.t0)<A){ if(Date.now()<A){ try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
      const t0s={...(s.t0s||{})}; delete t0s.r1; const ends={...(s.ends||{})}; delete ends.r1; S.set(SVS,{...s,ph:"recruit",t0:t0s.recruit||s.t0,t0s,ends,end:A,grade:null,grade0:null,grPub:{},grCen:null,out:[],outChk:{},newsDone:{},at18:1,reair2:1}); }
    else S.set(SVS,{...s,t0:A,t0s:{...(s.t0s||{}),r1:A},at18:1,reair2:1}); return; }
  S.set(SVS,{...s,reair2:1}); }
/* 11/24 再延一次：20:00 才開播（影片修好再播），18:30 那集收回（只做一次） */
function svReAir3(){ const s=svReal(); if(!s||svRehOn()||!isAdminAcct()) return; const at=new Date(2026,10,24,20,0,0,0), A=at.getTime(); if(Date.now()>=A) return;   /* 11/24 20:00 前不管誰動過（舊版的手機也一樣），都拉回「20:00 開播」 */
  if(s.ph==="recruit"){ if(s.end!==A||s.airAt!==A) S.set(SVS,{...s,end:A,airAt:A,at18:1,reair1:1,reair2:1,reair3:1}); return; } if(s.ph!=="r1") return;
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
  const t0s={...(s.t0s||{})}; delete t0s.r1; const ends={...(s.ends||{})}; delete ends.r1;
  S.set(SVS,{...s,ph:"recruit",t0:t0s.recruit||s.t0,t0s,ends,end:A,grade:null,grade0:null,grPub:{},grCen:null,out:[],outChk:{},newsDone:{},at18:1,reair1:1,reair2:1,reair3:1,airAt:A,airN:(s.airN||0)+1}); }
/* 11/24 20:00 正式開播後，節目新聞照新的時間重發一次（18:30 那批被刪掉了，記號還在所以沒重發） */
function svNews8(){ const s=svReal(); if(!s||s.news8||!svAdmOk()||svRehOn()||s.ph!=="r1"||!s.airAt||Date.now()<s.airAt) return; S.set(SVS,{...s,newsDone:{},news8:1}); }
/* 11/30 救回：某支手機用很久以前存的舊資料，在 11/30 19:16 把第一輪「重新開播」（時間變成現在、等級被清掉、發了首播新聞）
   → 時間改回 11/24 原本的時間表、等級照原本的舞台重算（公布時間不變，不會再跳一次）、撤掉那則首播新聞和通知（只做一次） */
function svFix1130(){ const s=svReal(); if(!s||s.fix1130||svRehOn()||!isAdminAcct()) return; const bad=new Date(2026,10,30,0,0,0,0).getTime(), r1=(s.t0s||{}).r1||s.t0;
  const old=(s.airAt&&s.airAt<bad)||((s.t0s||{}).recruit&&s.t0s.recruit<bad);   /* 只救 11/24 開播的這一季，之後新開的季不會被動到 */
  if(s.ph!=="r1"||!r1||r1<bad||!old){ S.set(SVS,{...s,fix1130:1}); return; }
  const air=s.airAt&&s.airAt<bad?s.airAt:new Date(2026,10,24,20,0,0,0).getTime(), T=svDay18(air), E=T+SV_DUR.r1*864e5;
  let x={...s,t0:T,t0s:{...(s.t0s||{}),r1:T},end:E,ends:{...(s.ends||{}),r1:E},airAt:air,ann:s.ann,fix1130:1};
  const P={...(s.grPub||{})}; if(P.lv&&!x.grade){ try{ x=svGrPub(x,"lv"); if(P.th) x=svGrPub(x,"th"); }catch(e){} x={...x,grPub:P}; }
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd&&(n.ts||0)>=bad&&/首播|登場|騷動/.test(n.title||"")).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
  x.newsDone={...(x.newsDone||{}),air:x.newsDone&&x.newsDone.air||1,big:x.newsDone&&x.newsDone.big||1}; x.news8=1;
  S.set(SVS,x); }
/* 11/30 救回 2：那支舊手機重新開播時，用它自己的舊名單算虛擬練習生人數（以為沒有真人）→ 雲端合併後變成 35 人。
   改回「真人＋虛擬＝24」，等級照正確人數重算（公布時間不變，不會再跳一次）（只做一次） */
function svFix1130b(){ const s=svReal(); if(!s||s.fix1130b||svRehOn()||!isAdminAcct()) return; const reals=svEntries().length, want=Math.max(0,SV_N-reals);
  if(s.ph==="recruit"||s.demo||s.npcN==null||s.npcN===want){ S.set(SVS,{...s,fix1130b:1}); return; }
  let x={...s,npcN:want,fix1130b:1}; const P={...(s.grPub||{})}; if(P.lv){ try{ x=svGrPub(x,"lv"); if(P.th) x=svGrPub(x,"th"); }catch(e){} x={...x,grPub:P}; }
  S.set(SVS,x); }
/* 12/2 舊的一次性修正（11/24 重播、11/30 救回…）都已經跑完，不再每次呼叫：
   它們靠記號擋住，萬一記號被舊資料蓋掉就會再跑一次（重發全部新聞、把時間改掉），所以整批拿掉，只留這次的救回 */
/* 12/2 主題曲 C 位新聞被手動刪掉 → 補回去（不再推播通知，只做一次） */
function svCenNewsFix(){ const s=svReal(); if(!s||svRehOn()||s.cenFix||!isAdminAcct()||!s.grCen) return; const NW=S.get(K.news,[])||[];
  if(!NW.some(n=>n&&n.pd&&/C 位/.test(n.title||""))&&(s.newsDone||{}).cen){ const N=id=>(svAll().find(t=>t.id===id)||{}).name||"", he=t=>s.g==="b"?t.replace(/她/g,"他"):t, c=N(s.grCen);
    S.set(K.news,[{id:"nwcen"+Date.now(),title:`主題曲 C 位是 ${c}！由練習生們投票選出`,body:he(`《PRODUCE DAY》主題曲的 C 位終於揭曉！由 A 班練習生之間投票選出的結果，${c} 獲得最多練習生的支持，將站在主題曲舞台的正中央。\n\nC 位一向被視為選秀節目裡最有份量的位置，不只代表實力受到肯定，也代表能得到最多的鏡頭。${c} 在得知結果後難掩激動，向其他練習生鞠躬道謝，表示「會用舞台來回報大家的信任」。\n\n不過，也有網友認為競爭非常激烈，幾位 A 班練習生的票數相當接近。站上 C 位之後，${c} 能否在接下來的排名中持續領先，國民製作人的選擇將是關鍵。`),img:"",gids:[],ts:(s.newsDone||{}).cen||Date.now(),pd:1},...NW].slice(0,200)); }
  S.set(SVS,{...svReal(),cenFix:1}); }
/* 12/2 主題曲公布前投的組別現場票（不小心點到）全部清掉：管理員手機清雲端一次，每支手機清自己的投票紀錄 */
function svTmRst(){ const s=svReal(); if(!s||svRehOn()||!isAdminAcct()||(s.tmRst||{}).r1gb) return; const P=`tm|${s.id}|r1|gb|`, t=Date.now();
  mkEdit(SVLV,v=>{ const L={...(v||{})}; Object.keys(L).filter(k=>k.startsWith(P)).forEach(k=>delete L[k]); return {v:L}; }).then(()=>{ const r=svReal(); if(r) S.set(SVS,{...r,tmRst:{...(r.tmRst||{}),r1gb:t}}); }).catch(()=>{}); }
function svTmRstMe(){ const s=svReal(); if(!s||!s.tmRst) return; const K=acK("daisuki_sv_lv"), M=S.get(K,{})||{}; let ch=0;
  Object.entries(s.tmRst).forEach(([pk,ts])=>{ const k=s.id+pk.replace(/^r\d/,""); if(String(M[k]||"").startsWith("tm|")&&!(+M[k+"@"]>ts)){ delete M[k]; delete M[k+"@"]; ch=1; } }); if(ch) S.set(K,M); }
function svGrTick(){ try{ svOutUndo3(); }catch(e){} try{ svTmRst(); }catch(e){} try{ svCenNewsFix(); }catch(e){} try{ svNewsTick(); }catch(e){} const s=svReal(); if(!s||s.ph!=="r1"||!svAdmOk()) return; const d=(Date.now()-((s.t0s||{}).r1||s.t0||Date.now()))/864e5;
  for(const k of SV_GRK){ const m=svMsList("r1").find(x=>x.k===k); if(m&&d>=m.d[1]&&!(s.grPub||{})[k]&&(k==="lv"||(s.grPub||{}).lv)){ S.set(SVS,svGrPub(s,k)); return; } } }
/* 限定團體到期（出道日＋一年半）：團員的帳號變回一般粉絲帳號，團留著當紀錄 */
function svLtdTick(){ if(!isAdminAcct()) return; const L=getDebut(), now=Date.now(); let ch=0; const notes=[];
  const L2=L.map(x=>{ if(!x||!x.ltd||x.ltdOff||x.status!=="ok") return x; const st=x.day||x.appr||x.ts||now; if(now<st+x.ltd*864e5) return x;
    const mid=e=>(ACCOUNTS[e]||{}).member||"";
    /* 12/19 延長活動：到原本結束那天，沒續約的成員回原公司（退團），團繼續活動到新的日期 */
    if(x.ltdTo&&x.ltdTo>now){ const keep=new Set(x.ltdKeep||[]); dbEms(x).forEach(e=>{ if(keep.has(e)) return; const m=mid(e); try{ if(m&&MEMBERS[m]&&typeof hrRemoveMember==="function") hrRemoveMember(m,now); else unbindArtist(e); }catch(er){} });
      ch=1; const y={...x,ltd:Math.ceil((x.ltdTo-st)/864e5)}; delete y.ltdKeep; delete y.ltdTo; return y; }
    const M={}; dbEms(x).forEach(e=>{ const m=mid(e); if(m) M[e]=m; try{ unbindArtist(e); }catch(er){} }); ch=1;
    /* 12/19 到期：照現實發一篇活動結束的聲明＋新聞（發在團的官方 SNS） */
    try{ const g=groupOf(x.gid); if(g&&typeof hrDraft==="function"){ const d=hrDraft({kind:"ltdEnd",gid:x.gid,eff:st+x.ltd*864e5,mids:[]}); notes.push({id:"hl"+x.gid+"_"+(st+x.ltd*864e5).toString(36),co:"",sv:1,gid:x.gid,kind:"ltdEnd",title:d.title,body:d.body,ts:now,newsTitle:d.newsTitle,newsBody:d.newsBody,gname:g.name}); } }catch(er){}
    return {...x,ltdOff:now,ltdMap:{...(x.ltdMap||{}),...M}}; });
  if(ch){ S.set(K.debut,L2); if(notes.length){ const N=S.get(CO_NOTE,[])||[], have=new Set(N.map(n=>n&&n.id)); S.set(CO_NOTE,[...N,...notes.filter(n=>!have.has(n.id))]); } feedPush&&feedPush({kind:"core",self:true,text:"限定團體活動期間結束，團員帳號已變回一般粉絲帳號"}); } }
/* 11/25 投票期間排名只算粉絲 PICK 的票（中間排名）；舞台加分、SNS 加分等發表時才一起算進去 */
var svFull=0;
function svAdvance(force){ svFull=1; try{ return svRealDo(()=>svAdvance0(force)); } finally{ svFull=0; } }
function svAdvance0(force){ if(!svReal()) return; const s={...svReal()}; const now=Date.now(), nx=(ph,d)=>{ const now=s.ph==="recruit"&&s.airAt&&s.end===s.airAt?svDay18(s.airAt):s.end&&s.end<=Date.now()?s.end:Date.now();   /* 12/2 管理員晚幾天才打開 App，下一輪也照原本的時間表開始（不會整季往後延） */   /* 11/24 今天這集延到 20:00 播，但這一輪的時間表照 18:00 算 */ s.ph=ph; s.t0=now; s.t0s={...(s.t0s||{}),[ph]:now}; s.end=d?now+d*864e5:0; s.ends={...(s.ends||{}),[ph]:s.end}; };
  const reals=svEntries();
  if(s.ph==="recruit"){ if(reals.length<SV_MIN&&!force){ s.end=now+7*864e5; s.ext=(s.ext||0)+1; S.set(SVS,s); return "ext"; }   /* 真人不夠：延長招募（粉絲只會看到倒數變長） */
    { const ok=new Set(reals.map(e=>e.id)), L=S.get(SVE,[])||[]; if(L.some(e=>e&&e.sid===s.id&&!e.out&&!ok.has(e.id))) S.set(SVE,L.map(e=>e&&e.sid===s.id&&!e.out&&!ok.has(e.id)?{...e,out:now}:e)); } s.npcN=Math.max(0,SV_N-reals.length); nx("r1",SV_DUR.r1); S.set(SVS,s); return "r1"; }
  if(s.ph==="r1"){ const rk=svRank("r1"), all=svAll(), isR=id=>(all.find(t=>t.id===id)||{}).real; let keep=rk.slice(0,SV_KEEP.r1);
    const needR=Math.min(all.filter(t=>t.real&&!((s.drop||{}).r1||[]).includes(t.id)).length,SV_KEEP.r2); let kr=keep.filter(isR).length;   /* 決賽要湊得到真人：不夠就把留下來的虛擬換成落榜的真人 */
    if(kr<needR){ const DR=(s.drop||{}).r1||[], outR=rk.filter(id=>isR(id)&&!keep.includes(id)&&!DR.includes(id)); for(let i=keep.length-1;i>=0&&kr<needR&&outR.length;i--) if(!isR(keep[i])){ keep[i]=outR.shift(); kr++; } }
    const V1=svScores("r1"); keep.sort((a,b)=>(V1[b]||0)-(V1[a]||0));   /* 11/24 換進來的真人照票數排回去，名次跟票數才對得上 */
    s.rkv={...(s.rkv||{}),r1:V1}; svBrkSave(s,"r1"); s.keep={...(s.keep||{}),r1:keep}; s.rk={...(s.rk||{}),r1:rk}; s.ann={...(s.ann||{}),r1:now}; nx("r2",SV_DUR.r2); S.set(SVS,s); return "r2"; }
  if(s.ph==="r2"){ const rk=svRank("r2"), all=svAll(), D2=(s.drop||{}).r2||[], keep=rk.filter(id=>(all.find(t=>t.id===id)||{}).real&&!D2.includes(id)).slice(0,svK2(s));   /* 虛擬練習生在這裡全部淘汰；12/15 真人只淘汰最後一名 */
    s.rkv={...(s.rkv||{}),r2:svScores("r2")}; svBrkSave(s,"r2"); s.keep={...(s.keep||{}),r2:keep}; s.rk={...(s.rk||{}),r2:rk}; s.ann={...(s.ann||{}),r2:now}; nx("final",SV_DUR.final); S.set(SVS,s); return "final"; }   /* 12/8 拿掉 PR 週：第二次發表完直接進決賽 */
  if(s.ph==="pr"){ nx("final",SV_DUR.final); S.set(SVS,s); return "final"; }   /* 舊資料保險：萬一有季停在已經拿掉的 PR 週，直接進決賽 */
  if(s.ph==="final"){ const rk=svRank("final"), n=rk.length>=svDeb()+2?svDeb():Math.max(1,Math.min(svDeb(),Math.round(rk.length*.7)));   /* 真人不夠就照人數調整；12/15 第二輪只淘汰 1 位真人後，決賽最少會有 9 位（招募要 10 位真人才開播）→ 9 位以上照樣選 7 位出道 */
    s.rkv={...(s.rkv||{}),final:svScores("final")}; svBrkSave(s,"final"); s.debut=rk.slice(0,n); s.rk={...(s.rk||{}),final:rk}; s.ann={...(s.ann||{}),final:now}; nx("prep",(s.prepW||3)*7); if(s.prepTo&&s.prepTo>s.t0){ s.end=s.prepTo; s.ends={...(s.ends||{}),prep:s.prepTo}; } S.set(SVS,s); return "prep"; } }

/* ---------- 粉絲：排名發表（每一次發表，第一次打開 App 時跳出來）
   照 PRODUCE 的發表：從後面的名次一位一位叫上台 → 1位候補 → 3位、2位、1位（C位，永遠在三角形最上面）→ 最後一席候補 → 最後一席 ---------- */
function svRevealCheck(){ try{ if(!session()||!myEmail()||/auth|login/.test(String(location.hash))) return;   /* 12/8 修：登出後沒有帳號，「看過了」的紀錄讀不到，排名發表會在登入畫面跳出來 */ const s=svReal(); if(!s||!s.ann||!svOpen()) return; const seen=S.get(acK("daisuki_sv_seen"),{})||{}; const st=["final","r2","r1"].find(k=>s.ann[k]&&!seen[s.id+k]); if(!st||layer.innerHTML) return;
  seen[s.id+st]=Date.now(); S.set(acK("daisuki_sv_seen"),seen); svRevIntro(st); }catch(e){} }
const svMine=()=>{ const s=svSeason(); return s&&s.demo?(ui.svDV||{}):(S.get(acK("daisuki_sv_my"),{})||{}); };
/* 三角形：1、2、3…一排比一排多；最後一排太少就併到上一排（7 位＝1・2・4） */
function svRows0(n){ const R=[]; let k=1; while(n>0){ const c=Math.min(k,n); R.push(c); n-=c; k++; } if(R.length>1&&R[R.length-1]<R[R.length-2]&&R[R.length-1]+R[R.length-2]<=6){ const l=R.pop(); R[R.length-1]+=l; } return R; }
/* 12/15 修：金字塔每一排都要比上一排多（以前 9 位排成 1、2、3、3，最後兩排一樣寬，不像三角形）
   → 先排 1、2、3…，多出來的人從最下面一排往上補，排完一定是上窄下寬：9 位＝1、3、5；7 位＝1、2、4；11 位＝1、2、3、5 */
function svRows(n){ if(n<=0) return []; if(n>15) return svRows0(n);   /* 開場 24 個座位維持原本排法 */ const R=[]; let k=1, s=0; while(s+k<=n){ R.push(k); s+=k; k++; } let left=n-s; if(R.length<2){ if(left) R.push(left); return R; }
  while(left>0){ for(let i=R.length-1;i>=1&&left>0;i--){ const cap=i===R.length-1?Infinity:R[i+1]-1; if(R[i]<cap){ R[i]++; left--; } } } return R; }
const svPyr=(ids,tile)=>{ let i=0; return svRows(ids.length).map(c=>`<div class="sv2-r n${c}">${ids.slice(i,i+c).map((id,j)=>tile(id,i+j)).join("")}${(i+=c,"")}</div>`).join(""); };
/* 等級評價 A～F（PRODUCE 的分班）：管理員在後台標；虛擬練習生自動給一個，管理員也可以改 */
const SV_GR=["A","B","C","D","F"];
const svGrade=t=>{ const s=svSeason(); if(!s||!t||s.ph==="recruit") return ""; if(s.demo) return svGrDemo(s)[t.id]||""; return (s.grade||{})[t.id]||""; };   /* 11/18：公布後才有，自動算，管理員不能改 */
const svGrB=(t,c)=>{ const g=svGrade(t); return g?`<i class="sv3-gr ${c||""} g${g}">${g}</i>`:""; };
const svTile=(t,b,sub,me,tag)=>`<${tag||"button"} class="sv2-t ${me?"me":""}" ${tag?"":`data-a="uniGo" data-v="#/fan/core?p=survival&id=${t.id}"`}><span class="sv3-av"><span class="sv2-p">${svPh(t)}</span>${svGrB(t)}</span><b>${b}</b><span>${esc(t.name)}</span>${sub!=null?`<small>${sub}</small>`:""}</${tag||"button"}>`;
const svHero=(rib,chip,body,foot)=>`<section class="sv2-pyr"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${rib}</span></div>${chip?`<span class="sv2-date">${chip}</span>`:""}<div class="sv2-rows"><i class="sv2-crown">👑</i>${body}</div><div class="sv2-foot">${foot}</div></section>`;
const svBar=L=>`<div class="sv2-bar">${L.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>`;
/* 11/24 發表前先全屏開場（像節目一樣鋪陳），再進排名發表 */
const SV_RVI={r1:[["第一次排名發表","今晚，第一次排名發表。"],["","15 位能留下來，剩下的練習生，今天就要離開。"],["","國民製作人投出的票，全部都在這裡。"],["","那麼，現在開始發表。"]],
  r2:[["第二次排名發表","今晚，第二次排名發表。"],["","這一輪，排名一直都是保密的。"],["","能進決賽的，只有 {K2} 位。"],["","現在開始發表。"]],
  final:[["出道組發表","《PRODUCE DAY》最終回。"],["","從第一天的金字塔，走到今天。"],["","練習生們，準備好了嗎？"],["","出道組，只有 7 個位置。"],["","國民製作人選出的出道組——現在開始發表。"]]};
function svRevIntro(st){ const s=svSeason(); if(!s) return; const L=(SV_RVI[st]||[["",""]]).map(x=>x.map(y=>String(y).replace("{K2}",((s.keep||{}).r2||[]).length||svK2(s)))); let i=0; clearTimeout(ui.svRvT);
  const draw=()=>{ if(i>=L.length){ svReveal(st); return; } const [ttl,line]=L[i]; setLayer(`<div class="aws svsh svrvi aw-c-${svTheme()==="g"?"svg":"svb"}" data-a="svRvN"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${esc(SV_RVI[st]?SV_RVI[st][0][0]:"")}</span><em class="live">● LIVE</em></div><div class="aws-in">${i===0?`<div class="aws-open"><small>PRODUCE DAY</small><h1><i>${st==="final"?"FINAL":"RANKING"}</i>${esc(ttl)}</h1></div>`:""}<div class="aws-say"><div><small>${esc(svHostN(s))}</small><p>${esc(line)}</p></div></div></div><p class="aws-tap">點一下繼續</p></div>`,"svx"); };
  ui.svRvN=()=>{ i++; draw(); }; draw(); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest('[data-a="svRvN"]'); if(!t) return; e.stopImmediatePropagation(); ui.svRvN&&ui.svRvN(); },true);
/* 12/8 分數揭曉：候補三人先看粉絲票，再一項一項加上舞台加分、SNS 加分，名次可能在眼前被翻過去 */
function svRaceHtml(o,v,prev,mx,pl,fin){ const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, pr=prev?Object.keys(prev).sort((a,b)=>prev[b]-prev[a]):null;
  return `<div class="svrc"><div class="svrc-h">${esc(pl)}</div>${o.map((id,i)=>{ const up=pr&&pr.indexOf(id)>i, from=prev?prev[id]:0; return `<div class="svrc-r ${i===0?"lead":""} ${up?"up":""} ${fin&&i===0?"win":""}"><span class="svrc-p">${svPh(T(id))}</span><b>${esc(T(id).name)}</b><div class="svrc-b"><i style="width:${(from/mx*100).toFixed(1)}%" data-w="${(v[id]/mx*100).toFixed(1)}"></i></div><em data-f="${from}" data-t="${v[id]}">${fmt(from)}</em>${up?`<small>▲</small>`:i===0?`<small>${fin?"1位":"領先"}</small>`:"<small></small>"}</div>`; }).join("")}</div>`; }
function svRaceRun(){ requestAnimationFrame(()=>{ document.querySelectorAll(".svrc-b i[data-w]").forEach(b=>{ b.style.width=b.dataset.w+"%"; }); const N=[...document.querySelectorAll(".svrc em[data-t]")], t0=Date.now(), D=1400;
  const tick=()=>{ const k=Math.min(1,(Date.now()-t0)/D), e=1-Math.pow(1-k,3); N.forEach(n=>{ const f=+n.dataset.f, t=+n.dataset.t; n.textContent=fmt(Math.round(f+(t-f)*e)); }); if(k<1&&N[0]&&N[0].isConnected) requestAnimationFrame(tick); }; tick(); try{ navigator.vibrate&&navigator.vibrate(15); }catch(e){} }); }
/* 11/24 發表當下的票數（存起來，之後怎麼看都一樣；舊的沒存就用現在的） */
const svRkV=(s,st)=>((s.rkv||{})[st])||svScores(st)||{};
function svReveal(st){ const s=svSeason(); if(!s) return; ui.svSpU={}; const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, rk=(s.rk||{})[st]||[], V0=svRkV(s,st), K=(st==="final"?(s.debut||[]):((s.keep||{})[st]||[])).slice().sort((a,b)=>(V0[b]||0)-(V0[a]||0)), n=K.length, my=svMine(), tok=ui.svxT=Date.now();
  const title=st==="final"?"出道組發表":st==="r1"?"第一次排名發表":"第二次排名發表";
  const seat=(id,i)=>`<div class="sv2-t svx-e" data-r="${i}"><span class="sv2-p"><i class="sv2-sil"></i></span><b>${i+1}位</b><span>？</span></div>`;
  setLayer(`<div class="svx sv2 ${svTheme()} ${n>10?"many":""}" role="dialog" aria-label="${title}"><section class="sv2-pyr"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${title}</span></div><span class="sv2-date">${st==="final"?`出道 ${n} 位`:`晉級 ${n} 位`}</span>
    <div class="svx-call"><small>${st==="final"?"出道的是…":"晉級的是…"}</small><b>　</b></div><div class="sv2-rows"><i class="sv2-crown">👑</i>${svPyr(K,seat)}</div><div class="sv2-foot">《1位～${n}位》</div></section>
    <div class="svx-a"><button class="s" data-a="svxSkip">跳過</button></div></div>`,"svx");
  const L=()=>layer.querySelector(".svx"), call=(sm,b,html)=>{ const c=L()&&L().querySelector(".svx-call"); if(!c) return; c.classList.remove("pop"); void c.offsetWidth; c.innerHTML=`<small>${sm}</small>${html||`<b>${b}</b>`}`; c.classList.add("pop"); };
  const fill=i=>{ const el=L()&&L().querySelector(`[data-r="${i}"]`); if(!el||!el.classList.contains("svx-e")) return; const t=T(K[i]); el.className=`sv2-t svx-in ${my[t.id]?"me":""}`; el.innerHTML=`<span class="sv2-p">${svPh(t)}</span><b>${i+1}位</b><span>${esc(t.name)}</span>`; try{ navigator.vibrate&&navigator.vibrate(i?18:[30,40,60]); }catch(e){} };
  const cands=(ids,win,sm)=>call(sm,"",`<div class="svx-cands">${ids.map(id=>svTile(T(id),"",esc(T(id).co||"個人練習生"),0,"div").replace('class="sv2-t ',`data-c="${id}" class="sv2-t `)).join("")}</div>`);
  const pick=win=>{ const c=L(); if(!c) return; c.querySelectorAll("[data-c]").forEach(x=>x.classList.add(x.dataset.c===win?"win":"lose")); };
  const Q=[], step=(f,ms)=>Q.push([f,ms]), say=i=>{ step(()=>{ const t=T(K[i]), sp=svSpeech(t,st); call(i===0?(st==="final"?"C位・1位":"1位"):`${i+1}位`,"",`<b>${esc(t.name)}</b>`); svFc(t,i,st,sp); },i===0?5200:(svSpeech(T(K[i]),st)?4600:3400)); step(()=>{ svFcOut(); setTimeout(()=>fill(i),460); },900); };
  step(()=>call(title,st==="final"?"出道組是…":"現在開始發表"),1500);
  if(n>=5){ for(let i=n-2;i>=3;i--) say(i);
    const cam=(ids,lab,lines)=>{ ids.forEach((id,j)=>step(()=>svCam(T(id),lab,lines[j]||"",st),j?2300:3400)); step(()=>svFcOut(),600); };
    const BK=(s.rkb||{})[st]||(s.demo?(()=>{ const o={}; rk.forEach((id,i)=>{ const tot=1200-i*22; o[id]=[Math.round(tot*.7+i*30),Math.max(0,Math.round(tot*.2-i*22)),0]; o[id][2]=Math.max(0,tot-o[id][0]-o[id][1]); }); return o; })():null), race=(ids,lab)=>{ if(!BK||!ids.every(id=>BK[id])) return; const P=[["粉絲投票",b=>b[0]],["＋ 舞台加分",b=>b[0]+b[1]],["＋ SNS 加分",b=>b[0]+b[1]+b[2]]], mx=Math.max(1,...ids.map(id=>BK[id].reduce((a,c)=>a+c,0)));
      let prev=null; P.forEach(([pl,f],j)=>step(()=>{ const v=Object.fromEntries(ids.map(id=>[id,f(BK[id])])), o=ids.slice().sort((a,b)=>v[b]-v[a]); call(lab,"",svRaceHtml(o,v,prev,mx,pl,j===2)); prev=v; svRaceRun(); },j===2?4200:3200)); };
    const top3=K.slice(0,3).sort((a,b)=>svHash(a)-svHash(b));
    cam(top3,st==="final"?"C位候補":"1位候補",[st==="final"?"出道組 C 位的候補，是這三位練習生。":"第 1 位的候補，是這三位練習生。","她是第二位候補。","最後一位候補。"]); race(top3,st==="final"?"C位候補・分數揭曉":"1位候補・分數揭曉"); say(2); say(1); say(0);
    const lc=[K[n-1],...rk.filter(id=>!K.includes(id)).slice(0,2)].sort((a,b)=>svHash(a)-svHash(b));
    cam(lc,"最後一席候補",[st==="final"?"最後一個出道位，是這三位其中一位。":"最後一個晉級名額，是這三位其中一位。","第二位候補。","第三位候補。"]); race(lc,"最後一席・分數揭曉"); say(n-1);
  } else for(let i=n-1;i>=0;i--) say(i);
  const done=()=>{ const c=L(); if(!c) return; svFcOut(); for(let i=0;i<n;i++) fill(i); const out=Object.keys(my).filter(id=>rk.includes(id)&&!K.includes(id)).map(id=>T(id).name);
    call(title,"",`<b>${st==="final"?`恭喜 ${n} 位出道`:`${n} 位晉級`}</b>${out.length?`<span class="svx-out">${out.map(esc).join("、")} 這次沒有晉級</span>`:""}`);
    c.querySelector(".svx-a").innerHTML=`<button class="s" data-a="svRevealGo">看完整排名</button>${st==="final"?`<button class="m" data-a="svNextEp" data-v="final">結束 ›</button>`:`<button class="m" data-a="svNextX">結束</button>`}`;
    try{ confetti(innerWidth/2,innerHeight*.3,{n:90,cols:svTheme()==="g"?["#FF4F9A","#FFFFFF","#FFD6E8","#FF9CC6"]:["#2E7BEF","#FFFFFF","#CFE2FF","#8DBBFF"]}); const cf=document.getElementById("confetti"); if(cf) cf.style.zIndex="310"; }catch(e){} };
  ui.svxDone=done; let k=0; const go=()=>{ if(ui.svxT!==tok||!L()) return; if(k>=Q.length){ done(); return; } const [f,ms]=Q[k++]; f(); setTimeout(go,ms); }; setTimeout(go,500); }

/* 11/24 排名發表完 → 片尾：下週預告（剪幾段這輪的舞台畫面＋預告字幕，自動輪播）；決賽發表完 → 節目結束 */
const SV_TZ={"r2": ["「這次的位置，我不會讓。」", "「Vocal 1 位，我要拿。」", "導師：「再來一次。」", "（練習室，突然安靜下來）", "「我是隊長，我來扛。」", "「說真的，我很不甘心。」", "「……對不起，是我拖累大家。」", "又一次，有人要離開", "「這個部分，給我唱吧。」", "同組成員：「我們能贏嗎？」", "「我不想再在後面了。」", "（凌晨的練習室，只剩她一個）"], "final": ["「最後一次了。」", "「一分鐘，夠嗎？」", "「我想出道。真的很想。」", "導師：「這是你們的最後一個舞台。」", "（後台，有人哭了）", "「我們，一起出道吧。」", "出道組，只剩最後幾個位置", "「我不想留下遺憾。」", "（決賽前一晚，練習室的燈沒關）", "「謝謝你，陪我走到這裡。」"]};
const svCovSeek=v=>{ try{ if(v.dataset.sk) return; v.dataset.sk=1; const d=v.duration; if(d&&isFinite(d)) v.currentTime=Math.min(Math.max(.8,d*.4),d-.2); }catch(e){} };   /* 封面取 4 成的地方，避開開頭黑畫面和還沒站好 */
const svCov=(x,t,cls="")=>x&&x.mk==="sb"?sbCov(x,t):x&&x.mk==="po"&&(x.kind==="pos"||x.v&&poOn(svSeason()))?poCov(x,t):x&&x.url?(x.kind==="v"&&svPu(x.url)?`<img class="${cls}" style="${svFp(x)}" src="${esc(svPu(x.url))}" alt="">`:x.kind==="v"?`<video class="${cls}" style="${svFp(x)}" src="${esc(x.url)}#t=1.5" muted playsinline webkit-playsinline preload="metadata" onloadedmetadata="svCovSeek(this)"></video>`:`<img class="${cls}" style="${svFp(x)}" src="${esc(x.url)}" alt="">`):svPh(t||{});
function svNextEp(st){ const s=svSeason(); if(!s) return; clearInterval(ui.svNxI); const all=svAll(), T=id=>all.find(x=>x.id===id)||{};
  const K=st==="final"?(s.debut||[]):((s.keep||{})[st]||[]), nx=st==="r1"?"r2":st==="r2"?"final":"", St=svStages(st).filter(x=>x.url);
  const wrap=b=>`<div class="aws svsh svnx aw-c-${svTheme()==="g"?"svg":"svb"}"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${st==="final"?"最終回":"下週預告"}</span></div><div class="aws-in">${b}</div></div>`;
  if(!nx){ setLayer(wrap(`<div class="aws-open"><small>PRODUCE DAY</small><h1><i>THANK YOU</i>FOR WATCHING</h1></div><div class="svsh-mont">${K.map(id=>{ const t=T(id); return `<span><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></span>`; }).join("")}</div><p class="svnx-t">${s.gname?`${esc(s.gname)}，`:""}出道組 ${K.length} 位。國民製作人，謝謝你們一路陪到最後。</p><button class="aws-btn" data-a="svNextX">結束</button>`),"svx"); return; }
  const Z={}, P=SV_TZ[nx], ids=K.slice().sort((a,b)=>svHash(s.id+st+a)-svHash(s.id+st+b)).slice(0,5);
  const clips=ids.map((id,i)=>{ const t=T(id), x=St.find(y=>y.tid===id); return `<div class="svnx-c ${i?"":"on"}"><div class="aws-v svsub">${x&&x.kind==="v"?`<video style="${svFp(x)}" src="${esc(x.url)}#t=2" muted playsinline webkit-playsinline autoplay loop preload="auto" onloadedmetadata="svCovSeek(this)"></video>`:x?`<img class="svsh-img" style="${svFp(x)}" src="${esc(x.url)}" alt="">`:`<div class="svsh-nov">${svPh(t)}</div>`}<div class="svsh-tv"><p class="svsh-cut">${esc(svPk(Z,"tz",P,s.id+id+"tz"))}</p></div></div></div>`; }).join("");
  const ms=nx==="final"?"出道評價":svMsList(nx).map(m=>m.t).join(" → ");
  setLayer(wrap(`<div class="aws-cat"><small>NEXT WEEK</small><b>${nx==="final"?"決賽":"第二輪"}</b><span class="svsh-tag">${esc(ms)}</span></div><div class="svnx-r">${clips}</div><p class="svnx-t">${nx==="final"?"剩下的人，只有一部分能出道。":`${K.length} 位練習生，繼續往下走。`}下週晚上六點見。</p><div class="svx-a"><button class="s" data-a="svRevealGo">看完整排名</button><button class="m" data-a="svNextX">好</button></div>`),"svx");
  let k=0; ui.svNxI=setInterval(()=>{ const L=[...document.querySelectorAll(".svnx-c")]; if(!L.length){ clearInterval(ui.svNxI); return; } L[k%L.length].classList.remove("on"); k++; const c=L[k%L.length]; c.classList.add("on"); c.querySelectorAll(".svsh-tv p").forEach(p=>{ p.style.animation="none"; void p.offsetWidth; p.style.animation=""; }); },2200); }

/* ---------- 節目流程（照 PRODUCE）：主持人宣布任務 → 練習生交舞台 → 粉絲看舞台、投現場票 → 每個任務現場票前三名拿加分票
   導師給等級、寫評語；主持人、導師的名字在後台設定 ---------- */
const SV_MS={
  r1:[{k:"lv",t:"等級評價",d:[0,0],how:"報名選好座位後，在導師面前表演：唱、跳、才藝都可以，30 秒～1 分鐘的影片（或照片＋介紹）。節目開播當天，導師直接公布 A～F 等級。",host:"練習生們好！選好座位，就輪到你們在導師面前表演了。節目開播那天，導師會當場給 A 到 F 的等級。"},
      {k:"th",t:"主題曲",d:[0,8],how:"照等級分班練主題曲，交一段主題曲練習影片。表現最好的人有機會站 C 位。",host:"等級出來了！接下來大家照班級練主題曲，主題曲 C 位就從你們之中選出來。"},
      {k:"gb",t:"組別對決",d:[8,14],team:1,fc:1,how:"App 自動把大家分成 A、B 兩組，兩組翻唱同一首歌對決。每個人交自己的舞台，現場票合起來算整組。",host:"第一輪的最後一關是「組別對決」！兩組唱同一首歌，現場票高的那組拿加分票。"}],
  r2:[{k:"po",t:"Position 評價",d:[0,7],pos:1,how:"每個人交自己的個人舞台，從 Vocal／Dance／Rap 選一個位置（每個位置有人數上限，滿了就選別的）。同一個位置的人互相比，現場票最高的那一位拿這個位置的第 1 名加分票。",host:"第二輪開始！這次是「Position 評價」，Vocal、Dance、Rap，選一個最能讓你發光的位置。同一個位置的人互相較量，各位置第 1 名的人拿加分票。"}],
  final:[{k:"de",t:"出道評價",d:[0,7],song:1,how:"決賽曲由管理員公布。每個人用這首歌交自己的個人舞台，拚盡全力展現自己。現場票投給個人。",host:"終於到決賽了。這是最後一個舞台「出道評價」，國民製作人，請選出你們的出道組。"}]};
const SV_BEN=[50,30,20], SVST="daisuki_sv_stage", SVLV="daisuki_sv_live";
const svMsList0=ph=>{ const L=SV_MS[ph]||[]; if(ph!=="r1") return L; let s=null; try{ s=svSeason(); }catch(e){} return s&&svRgOn(s)?L.map(m=>m.k==="lv"?{...m,how:"報名選好座位後，在導師面前玩一次音遊：跟著歌的節奏點掉下來的音符。只有一次機會。節目開播當天，導師照分數公布 A～F 等級。",host:"練習生們好！選好座位，就輪到你們在導師面前表演了。這一季用音遊，只有一次機會。節目開播那天，導師照分數給 A 到 F 的等級。"}:m):L; };
/* 12/21 第 2 季起：第二輪多一個「學姐合作舞台」（Position 評價 4 天＋合作舞台 3 天）。學姐＝上一季所有練習生（淘汰的也可以），每位學姐最多帶 2 位學妹；現場票前三名照樣拿加分票 */
const svSbOn=s=>!!s&&(s.demo||svRgOn(s));
const SV_SB={k:"sb",t:"學姐合作舞台",d:[4,7],sb:1,how:"找一位第 1 季的學姐一起完成一個舞台（影片或照片＋說明）。交的時候選合作的學姐；每位學姐最多帶 2 位學妹，先交先選。現場票投給這個合作舞台，前三名的學妹拿加分票。",host:"第二輪的特別任務來了！這次請到上一季的學姐們，跟學妹一起站上同一個舞台。"};
const svMsList=ph=>{ const L=svMsList0(ph); if(ph!=="r2") return L; let s=null; try{ s=svSeason(); }catch(e){} return s&&svSbOn(s)?[...L.map(m=>m.k==="po"?{...m,d:[0,4]}:m),SV_SB]:L; };
function svSbList(s){ if(!s) return []; if(s.demo) return ["Haeun","Yuri","Sora","Mina","Jiwoo"].map((n,i)=>({id:"sbd"+i,name:n})); const P=s.prev; if(!P) return [];
  return (S.get(SVE,[])||[]).filter(e=>e&&e.sid===P&&e.name).map(e=>({id:e.id,name:e.name})); }
const svSbCnt=(s,ph,sid,me)=>svStages(ph,"sb").filter(x=>x.sb===sid&&x.tid!==me).length;
const svMsNow=s=>{ const L=svMsList(s.ph); if(!L.length) return null; if(s.demo&&ui.svMk) return L.find(m=>m.k===ui.svMk)||L[0]; const d=(Date.now()-((s.t0s||{})[s.ph]||s.t0||Date.now()))/864e5; return L.find(m=>d<m.d[1])||L[L.length-1]; };
const svHostN=s=>(s&&s.host)||"國民製作人代表";
const svMentors=s=>(s&&s.mentors&&s.mentors.length?s.mentors:[{n:"Vocal 導師",r:"Vocal"},{n:"Dance 導師",r:"Dance"},{n:"Rap 導師",r:"Rap"}]);
/* 12/2 分組任務由 App 自動分兩組：真人、虛擬各自輪流分 A／B（固定，不會每天變） */
function svTeam(s,ph,mk,id){ const m=svMsList(ph).find(x=>x.k===mk); if(!m||!m.team||!s) return ""; const all=svAll(), Q=new Set((S.get(SVE,[])||[]).filter(e=>e&&e.sid===s.id&&e.out).map(e=>e.id)), live=[...new Set([...svAlive(ph),...(ph==="r1"?Q:[])])], isR=x=>Q.has(x)||(all.find(t=>t.id===x)||{}).real;   /* 12/2 修：有人退出不會讓其他人換組 */
  const ord=L=>L.slice().sort((a,b)=>svHash(s.id+ph+mk+a)-svHash(s.id+ph+mk+b)), R0=ord(live.filter(isR)), V0=ord(live.filter(x=>!isR(x)));
  const i=R0.indexOf(id), j=V0.indexOf(id); return i>=0?["A 組","B 組"][i%2]:j>=0?["A 組","B 組"][(j+R0.length)%2]:""; }
const svTeamMates=(s,ph,mk,id)=>{ const t=svTeam(s,ph,mk,id); return t?svAll().filter(x=>x.real&&x.id!==id&&svAlive(ph).has(x.id)&&svTeam(s,ph,mk,x.id)===t):[]; };
/* 12/2 隊伍直拍（概念評價起）：每輪一首主題曲（管理員上傳），隊員各自交卡點直拍；粉絲只看到兩隊對決，點進一隊看每位隊員的直拍，現場票投整隊 */
const svFcAv=t=>t&&t.photo?`<img src="${esc(t.photo)}" alt="">`:`<em class="svfc-ini">${esc(((t&&t.name)||"?")[0])}</em>`;
const svTmId=(s,ph,mk,tm)=>`tm|${s.id}|${ph}|${mk}|${tm}`;
/* 12/2 組名自動取（每一季每一個任務固定一對，管理員可以改） */
const SV_TMP=[["SUNRISE","MOONLIGHT"],["BLAZE","WAVE"],["NOVA","ECLIPSE"],["SPARK","STORM"],["BLOOM","FROST"],["ORBIT","COMET"],["VELVET","NEON"],["DAWN","DUSK"]];
const svTmAuto=(s,ph,mk,tm)=>{ const P=SV_TMP[strHash(String(s&&s.id||"")+ph+mk)%SV_TMP.length]; return tm==="B 組"?P[1]:P[0]; };
const svTmLab=x=>x.sbn?`與學姐 ${x.sbn}`:x.team&&/^[AB] 組$/.test(x.team)?svTmName(svSeason()||{},x.ph,x.mk,x.team):(x.team||x.pos||"");
const svTmName=(s,ph,mk,tm)=>(((s.tn||{})[ph+mk]||{})[tm])||svTmAuto(s,ph,mk,tm);
const svFcW=mk=>mk==="co"?{u:"隊",v:"直拍"}:{u:"組",v:"舞台"};
const svSong=(s,ph,mk)=>(s.song||{})[ph+mk]||null;
/* 後台要設定的是哪一個對決任務：現在進行中的，沒有的話就是這一輪接下來的，再沒有就是第二輪的概念評價 */
/* 12/8 管理員可以先設好之後的對決任務（例如決賽曲），不用等到那一輪 */
function svFcList(s){ const P=["r1","r2","final"], i=Math.max(0,P.indexOf(s.ph)); return P.slice(i).flatMap(ph=>svMsList(ph).filter(m=>m.fc||m.song).map(m=>({ph,m}))); }
function svFcAdm(s){ if(ui.svFcK){ const x=svFcList(s).find(y=>y.ph+y.m.k===ui.svFcK); if(x) return x; } const now=svMsNow(s); if(now&&(now.fc||now.song)) return {ph:s.ph,m:now}; const d=(Date.now()-svPhT0(s))/864e5, nx=svMsList(s.ph).find(m=>(m.fc||m.song)&&m.d[0]>=d); if(nx) return {ph:s.ph,m:nx}; const L=svFcList(s); return L[0]||null; }   /* 12/10 概念評價拿掉了：改成找下一個要設定主題曲的任務（決賽），沒有就不顯示 */
function svTmScore(s,ph,mk){ const T={"A 組":0,"B 組":0}, LV=S.get(SVLV,{})||{}; Object.keys(T).forEach(k=>T[k]=(LV[svTmId(s,ph,mk,k)]||0)+((ui.svDL||{})[svTmId(s,ph,mk,k)]||0)); svStages(ph,mk).forEach(x=>{ if(x.team in T) T[x.team]+=svLive(x); }); return T; }
function svFcVs(s,ph,m,tr){ const T=svTmScore(s,ph,m.k), tot=T["A 組"]+T["B 組"], all=svAll(), alive=svAlive(ph), sg=svSong(s,ph,m.k), my=svMyLv()[s.id+m.k];
  const side=(tm,c)=>{ const mem=all.filter(t=>alive.has(t.id)&&svTeam(s,ph,m.k,t.id)===tm); return `<button class="svfc-t ${c}" data-a="uniGo" data-v="#/fan/core?p=survival&v=tm&t=${encodeURIComponent(tm)}"><small>${c==="a"?"A":"B"} ${svFcW(m.k).u}</small><h4>${esc(svTmName(s,ph,m.k,tm))}</h4><div class="svfc-st">${mem.slice(0,5).map(t=>`<i>${svFcAv(t)}</i>`).join("")}</div><small>${mem.length} 位</small><span class="svfc-pl">▶ 看${svFcW(m.k).v}</span></button>`; };
  const pa=tot?Math.round(T["A 組"]/tot*100):50;
  return `<section class="svfc"><div class="svfc-h"><small>${esc(m.t)}</small>${sg?`<b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉</b>`:""}</div><div class="svfc-r">${side("A 組","a")}<span class="svfc-x">VS</span>${side("B 組","b")}</div>
    <div class="svfc-bar"><i style="width:${pa}%">${pa}%</i><i style="width:${100-pa}%">${100-pa}%</i></div>${tr?"":`<p class="svfc-tip">${my?"這個任務的現場票投了 ✓":`點進一${svFcW(m.k).u}看${svFcW(m.k).v}，現場票投給整${svFcW(m.k).u}`}</p>`}</section>`; }
function svTmHtml(s){ const tm=new URLSearchParams(location.hash.split("?")[1]||"").get("t")||"A 組", m=svMsNow(s); if(!m||!m.fc) return `<p class="sv2-note">現在沒有隊伍對決</p>`;
  const ph=s.ph, all=svAll(), alive=svAlive(ph), mem=all.filter(t=>alive.has(t.id)&&svTeam(s,ph,m.k,t.id)===tm), St=svStages(ph,m.k), T=svTmScore(s,ph,m.k), ot=tm==="A 組"?"B 組":"A 組", tot=T[tm]+T[ot], tr=svTrainee(s), my=svMyLv()[s.id+m.k], sg=svSong(s,ph,m.k);
  return `<section class="svfc-p"><span class="svfc-lab">${esc(m.t)}・${tm==="A 組"?"A":"B"} ${svFcW(m.k).u}</span><h3>${esc(svTmName(s,ph,m.k,tm))}</h3><p>${sg?`${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉・`:""}${mem.length} 位練習生的${svFcW(m.k).v}</p><span class="svfc-vs">VS ${esc(svTmName(s,ph,m.k,ot))}　<b>${tot?Math.round(T[tm]/tot*100):50}%</b> : ${tot?Math.round(T[ot]/tot*100):50}%</span>
    <div class="svfc-g">${mem.map(t=>{ const x=St.find(y=>y.tid===t.id); return x?`<button data-a="svStage" data-v="${x.id}">${x.url?svCov(x,t):svFcAv(t)}<small>${svFcW(m.k).v}</small><b>${esc(t.name||"")}</b>${x.url&&x.kind==="v"?"<i>▶</i>":""}</button>`:`<div class="no">${svFcAv(t)}<b>${esc(t.name||"")}</b><em>還沒交</em></div>`; }).join("")}</div>
    ${tr?`<p class="sv2-note">練習生不能投現場票</p>`:my?`<p class="sv2-note">這個任務的現場票投了 ✓</p>`:`<button class="sv2-cta" data-a="svTmVote" data-v="${esc(tm)}">投 ${esc(svTmName(s,ph,m.k,tm))}</button>`}</section>`; }
function svStages(ph,mk){ const s=svSeason(); if(!s) return []; if(s.demo){ if(!mk) return svMsList(ph).reduce((o,m)=>o.concat(svStages(ph,m.k)),[]); const E=svEntries(); const D=(ui.svDemoSt||{})[mk]; return E.slice(0,8).map((e,i)=>({id:"ds"+mk+i,sid:"demo",ph,mk,tid:e.id,email:e.email,cap:"示範舞台",team:["A 組","B 組"][i%2],pos:SV_SK[i%3],live:40-i*4,...(i===0&&D?D:{})})).filter(x=>(svAlive(ph)).has(x.tid)&&!(ui.svDemoT&&x.tid===E[0].id&&!D&&mk===(svMsNow(s)||{}).k)); }   /* 示範練習生（第一位）這個任務一開始還沒交，可以自己試交 */
  const real=(S.get(SVST,[])||[]).filter(x=>x.sid===s.id&&x.ph===ph&&(!mk||x.mk===mk)&&!x.del).map(x=>{ const tm=svTeam(s,ph,x.mk,x.tid); return tm?{...x,team:tm}:x; });
  return real.concat(svVStages(s,ph,mk)); }
/* 11/24 虛擬練習生也有舞台（放公式照），任務開始就有；不搶現場票前三名的加分 */
function svLvOpen(s,mk){ return {ok:true,n:0,N:0};   /* 11/24 「真人過半才開放」取消，改回原本隨時可以投 */
  if(!s||s.demo) return {ok:true,n:0,N:0}; const A=svAlive(s.ph), R=svAll().filter(t=>t.real&&A.has(t.id)), sub=new Set(svStages(s.ph,mk).filter(x=>!x.v).map(x=>x.tid)), n=R.filter(t=>sub.has(t.id)).length; return {ok:n*2>R.length,n,N:R.length}; }
/* 12/8 Position 評價：真人先選；截止或真人全部交完後，虛擬練習生才照剩下的空位補進去（先補人少的位置） */
function svVPos(s,ph,m,P0,alive,V){ const all=svAll(), R=(S.get(SVST,[])||[]).filter(x=>x.sid===s.id&&x.ph===ph&&x.mk===m.k&&!x.del), realLive=[...alive].filter(id=>(all.find(t=>t.id===id)||{}).real);
  const done=Date.now()>=P0+m.d[1]*864e5||realLive.every(id=>R.some(x=>x.tid===id)); if(!done) return {};
  const cap=Math.max(1,Math.ceil(alive.size/3)), n={Vocal:0,Dance:0,Rap:0}; R.forEach(x=>{ if(n[x.pos]!=null) n[x.pos]++; }); const out={};
  V.slice().sort((a,b)=>svHash(s.id+ph+m.k+a.id)-svHash(s.id+ph+m.k+b.id)).forEach(t=>{ const k=["Vocal","Dance","Rap"].filter(k=>n[k]<cap).sort((a,b)=>n[a]-n[b])[0]||["Vocal","Dance","Rap"].sort((a,b)=>n[a]-n[b])[0]; n[k]++; out[t.id]=k; }); return out; }
function svVStages(s,ph,mk){ try{ if(!s||s.demo||s.ph==="recruit"||ph==="recruit") return []; const P0=(s.t0s||{})[ph]; if(!P0) return []; const now=Date.now(), key=[s.id,ph,mk||"",Math.floor(now/6e4)].join("|"); if(svVStages.c&&svVStages.c.k===key) return svVStages.c.v;
  const alive=svAlive(ph), V=svAll().filter(t=>!t.real&&alive.has(t.id)), out=[];
  svMsList(ph).filter(m=>(!mk||m.k===mk)&&m.k!=="lv"&&P0+m.d[0]*864e5<=now).forEach(m=>{ const VP=m.pos?svVPos(s,ph,m,P0,alive,V):{}; V.forEach(t=>{ const h=svHash(s.id+ph+m.k+t.id); out.push({id:"vs_"+ph+m.k+"_"+t.id,sid:s.id,ph,mk:m.k,tid:t.id,v:1,url:t.photo||"",kind:"i",ts:P0+m.d[0]*864e5+(h%600)*6e4,team:m.team?svTeam(s,ph,m.k,t.id):"",pos:m.pos?(VP[t.id]||""):"",...(m.sb?(()=>{ const SB=svSbList(s); return {sbn:SB.length?SB[h%SB.length].name:"第 1 季學姐"}; })():{})}); }); });
  svVStages.c={k:key,v:out}; return out; }catch(e){ return []; } }
const svLive=x=>(x.live||0)+(((S.get(SVLV,{})||{})[x.id])||0)+((ui.svDL||{})[x.id]||0);
const svMyLv=()=>{ const s=svSeason(); try{ if(s&&!s.demo) svTmRstMe(); }catch(e){} return s&&s.demo?(ui.svDLm||{}):(S.get(acK("daisuki_sv_lv"),{})||{}); };
/* 現場票前三名的加分票（這一輪每個任務各算一次） */
/* 11/25 舞台加分：現場票前三名拿「真人平均票數」的 30%／20%／10%（票少加少、票多加多）；等這個任務的現場票截止才加進排名 */
const SV_BENR=[.45,.3,.15];   /* 12/8 加分加大：差距小的名次在發表時才可能被翻過去 */
function svBenefit(ph,avg){ const out={}, s=svSeason(), t0=s&&((s.t0s||{})[ph]||s.t0)||0, amt=i=>s&&s.demo?SV_BEN[i]:Math.max(1,Math.round((avg||0)*SV_BENR[i])); svMsList(ph).forEach(m=>{ if(s&&!s.demo&&Date.now()<t0+m.d[1]*864e5) return; const L=svStages(ph,m.k).filter(x=>!x.v);
  if(m.team){ const T={}; L.forEach(x=>{ const k=String(x.team||"").trim().toLowerCase()||x.id; (T[k]=T[k]||{v:0,m:[]}).v+=svLive(x); T[k].m.push(x.tid); }); if(m.fc&&s&&!s.demo){ const LV=S.get(SVLV,{})||{}; ["A 組","B 組"].forEach(tm=>{ const k=tm.toLowerCase(); if(T[k]) T[k].v+=LV[svTmId(s,ph,m.k,tm)]||0; }); } const R=Object.values(T).filter(t=>t.v>0).sort((a,b)=>b.v-a.v);   /* 分組任務：整組一起加；只有兩組時只有贏的那組加 */
    R.slice(0,R.length<=2?1:3).forEach((t,i)=>{ if(i&&t.v===R[i-1].v) return; t.m.forEach(id=>{ out[id]=(out[id]||0)+amt(i); }); }); return; }
  if(m.pos){ ["Vocal","Dance","Rap"].forEach(k=>{ const top=L.filter(x=>x.pos===k).sort((a,b)=>svLive(b)-svLive(a))[0]; if(top&&svLive(top)>0) out[top.tid]=(out[top.tid]||0)+amt(0); }); return; }   /* 12/8 照真的 PRODUCE：Position 評價是 Vocal／Dance／Rap 各自的第 1 名拿加分 */
  L.slice().sort((a,b)=>svLive(b)-svLive(a)).slice(0,3).forEach((x,i)=>{ if(svLive(x)>0) out[x.tid]=(out[x.tid]||0)+amt(i); }); }); return out; }
const SV_MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const svHost=(s,txt)=>`<section class="sv3-host"><span class="sv3-hav">${SV_MIC}</span><div><small>${esc(svHostN(s))}</small><p>${txt}</p></div></section>`;
function svHostTxt(s){ if(s.ph==="recruit") return "國民製作人們好！新一季的練習生正在報名中，招募結束後，就請大家幫喜歡的練習生投下寶貴的一票。";
  if(s.ph==="prep") return "恭喜出道組！謝謝國民製作人一路陪伴，出道那天，我們舞台上見！";
  if(s.ph==="done") return "謝謝國民製作人一路陪伴，限定團體活動中，請繼續支持她們！".replace(/她/g,s.g==="b"?"他":"她"); const m=svMsNow(s); return m?m.host+"舞台上傳後，國民製作人記得來看、投現場票！":""; }
/* 舞台：粉絲看、投現場票（每個任務一人一票） */
function svStageHtml(s){ const dN=(Date.now()-svPhT0(s))/864e5, L=svMsList(s.ph).filter(x=>s.demo||x.d[0]<=dN); if(!L.length) return "";   /* 12/9 還沒開始的任務不列出來（練習生會以為要一次交兩個） */ const now=svMsNow(s), mk=ui.svMk&&L.some(m=>m.k===ui.svMk)?ui.svMk:now.k, m=L.find(x=>x.k===mk), all=svAll(), lv=svMyLv()[s.id+mk], St=svStages(s.ph,mk).slice().sort((a,b)=>svLive(b)-svLive(a)||svHash(a.id)-svHash(b.id));
  const tr=svTrainee(s), mine=tr&&mk===now.k?svStages(s.ph,mk).find(x=>x.tid===tr.id):null;
  const myCard=tr&&mk===now.k?`<section class="sv5-mys">${mine?`<button class="sv5-myt" data-a="svStage" data-v="${mine.id}">${mine.url?(mine.kind==="v"?`<video src="${esc(mine.url)}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${esc(mine.url)}" alt="">`):svPh(tr)}</button><div><small>我的舞台</small><b>「${esc(m.t)}」已經交了 ✓</b><button class="gh" data-a="svUp">換掉重交</button></div>`:`<div><small>我的舞台</small><b>還沒交「${esc(m.t)}」</b><p>${esc(m.how)}</p><button data-a="svUp">交舞台</button></div>`}</section>`:"";
  return myCard+`<div class="sv3-mt">${L.map(x=>`<button class="${x.k===mk?"on":""}" data-a="svMk" data-v="${x.k}">${x.t}${x.k===now.k?"<i>進行中</i>":""}</button>`).join("")}</div>
    <p class="sv4-stx">${tr?`這是大家交的「${esc(m.t)}」舞台。練習生不能投現場票。`:`練習生交的「${esc(m.t)}」舞台。點進去看，這個任務你可以投 <b>1 張現場票</b>${lv?"（已經投了）":""}。前三名拿加分票。`}</p>
    ${m.fc?svFcVs(s,s.ph,m,tr):St.length?`<div class="sv3-sg">${St.map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv3-st ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv3-sp">${svCov(x,t)}${x.url&&x.kind==="v"?`<i class="sv3-play"></i>`:""}${i<3&&svLive(x)?`<em>${i+1}</em>`:""}</span><b>${esc(t.name||"")}</b><small>${esc(svTmLab(x))}${x.team||x.pos?"・":""}♥ ${fmt(svLive(x))}</small></button>`; }).join("")}</div>`:`<p class="sv2-note">${esc(m.t)}的舞台還沒上傳</p>`}`; }
/* 練習生：我的任務 */
/* 參賽者本人：示範裡切到「練習生畫面」才算 */
const svTrainee=s=>{ if(!s.demo&&ui.svRehFan&&svRehOn()) return null; const me=s.demo?(ui.svDemoT?svEntries()[0]:null):svMyEntry(); return me&&svVoting()&&svAlive().has(me.id)?me:null; };
function svStageView(id){ const s=svSeason(), x=svStages(s.ph).find(y=>y.id===id)||["r1","r2","final"].map(p=>svStages(p).find(y=>y.id===id)).find(Boolean); if(!x) return; const t=svById(x.tid)||{}, m=svMsList(s.ph).find(y=>y.k===x.mk)||{}, lv=svMyLv()[s.id+x.mk];
  tieModal(`${esc(t.name||"")}・${esc(m.t||"")}`,`${x.url?`<div class="sv3-fr">${x.kind==="v"?`<video class="sv3-vid" style="${svFp(x)}" src="${esc(x.url)}" controls playsinline></video>`:`<img class="sv3-vid" style="${svFp(x)}" src="${esc(x.url)}" alt="">`}</div>`:x.mk==="po"&&(x.kind==="pos"||x.v&&poOn(s))?`<div class="sv3-vid sv5-nov sbv">${poCov(x,t)}</div>`:x.mk==="sb"?`<div class="sv3-vid sv5-nov sbv">${sbCov(x,t)}<button class="sv2-cta" data-a="sbRp" data-v="${esc(x.id)}">看兩人舞步回放</button></div>`:x.kind==="rg"?`<div class="sv3-vid sv5-nov">音遊・等級評價<br><b style="font-size:26px">${String(x.score||0).replace(/\B(?=(\d{3})+$)/g,",")}</b><br><small>PERFECT ${(x.cnt||{}).PERFECT||0}・最高連擊 ${x.mc||0}</small></div>`:`<div class="sv3-vid sv5-nov">${s.demo?"示範舞台沒有影片<br><small>真的練習生交的影片、照片會在這裡播放</small>":"這個舞台沒有影片"}</div>`}${x.team||x.pos?`<p class="sv3-tag">${esc(svTmLab(x))}</p>`:""}${x.cap?`<p class="fy-info">${esc(x.cap)}</p>`:""}
    ${(x.cm||[]).map(c=>`<div class="sv3-cm"><b>${esc(c.n)}</b><span>${esc(c.t)}</span></div>`).join("")}<p class="sv3-lv">♥ 現場票 ${fmt(svLive(x))}</p>`,
    `${isAdminAcct()&&!s.demo?`<button class="t-mbtn" data-a="svCm" data-v="${x.id}">導師評語</button>`:""}<button class="t-mbtn" data-a="tCloseLayer">關閉</button>${svVoting()&&!svTrainee(s)&&x.ph===s.ph&&x.mk===((svMsNow(s)||{}).k)&&!svLvOpen(s,x.mk).ok?`<p class="fy-info">超過一半的練習生交了舞台，才開放現場票（現在 ${svLvOpen(s,x.mk).n}／${svLvOpen(s,x.mk).N}）</p>`:""}${svVoting()&&!svTrainee(s)&&!m.fc&&x.ph===s.ph&&x.mk===((svMsNow(s)||{}).k)&&svLvOpen(s,x.mk).ok?`<button class="t-mbtn main" data-a="svLv" data-v="${x.id}" ${lv?"disabled":""}>${lv===x.id?"已投這個舞台":lv?"這個任務投過了":"投現場票"}</button>`:""}`,"sv3-tm"); }
/* 11/24 招募期交的是「等級評價」舞台（算在第一輪） */
const svUpMs=s=>s.ph==="recruit"?{ph:"r1",m:SV_MS.r1[0]}:{ph:s.ph,m:svMsNow(s)};
/* 11/24 舞台上傳：影片原檔直接傳（超過 45MB 分段傳，沒有上限），有進度 %；登入過期會自動換 token 再傳 */
/* 傳完確認雲端真的有這個檔（大小對得上），不對就當失敗重傳 */
/* 11/24 舞台畫面一律 3:4：照片上傳時就裁成 3:4；影片不重新轉檔，記下練習生挑的取景（位置＋放大），播的時候照這個裁 */
/* 11/24 舞台影片播不出來（直接串流失敗）→ 自動改成整支下載到手機再播（SNS 一直都是這樣播的） */
const SV_VB={};
const svVCodec=async(u,n)=>{ try{ u=String(u).split("#")[0]; const rd=async(a,b)=>{ const r=await fetch(u,{headers:{Range:`bytes=${a}-${b}`}}); return new Uint8Array(await r.arrayBuffer()); };
  const find=(t,w)=>{ const c=[...w].map(x=>x.charCodeAt(0)); for(let i=0;i+3<t.length;i++) if(t[i]===c[0]&&t[i+1]===c[1]&&t[i+2]===c[2]&&t[i+3]===c[3]) return i; return -1; };
  let t=await rd(0,262143), where="開頭"; if(find(t,"stsd")<0&&n>262144){ t=await rd(Math.max(0,n-8388608),n-1); where="結尾"; }
  if(find(t,"stsd")<0) return "找不到影片資訊（檔案可能壞了）"; let sub=null, K=null, o=0;
  while(!K){ const q=find(t.subarray(o),"stsd"); if(q<0) break; sub=t.subarray(o+q); K=["avc1","avc3","hvc1","hev1","av01","vp09","mp4v","dvh1","dvhe","apcn","apch","ap4h"].map(k=>[k,find(sub.subarray(0,120),k)]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1])[0]||null; o+=q+4; }
  if(!K){ const ty=["mp4a","Opus","ac-3","ec-3","text","tx3g"].filter(k=>find(t,k)>=0); return "找不到影片軌（"+(ty.join("、")||"沒有影像")+"）"; }
  const p=K[1], w=(sub[p+28]<<8)|sub[p+29], h=(sub[p+30]<<8)|sub[p+31]; let ex="";
  if(/^avc/.test(K[0])){ const q=find(sub,"avcC"); if(q>=0){ const pf=sub[q+5], lv=sub[q+7]; ex="・"+({66:"Baseline",77:"Main",100:"High",110:"High 10（10 位元，iPhone 播不了）",122:"4:2:2（iPhone 播不了）",244:"4:4:4（iPhone 播不了）"}[pf]||"profile "+pf)+"・Level "+(lv/10)+(lv>52?"（等級太高，iPhone 播不了）":""); } }
  return K[0]+"・"+w+"×"+h+ex+"・資訊在"+where; }catch(e){ return "讀不到"; } };
/* 有些剪輯 App 會把影片標成 iPhone 不支援的「等級」（例如 6.0）：先看開頭，標錯的話整支下載後把標籤改成 5.1 再播 */
/* 11/25 影片「標籤」自動修：剪輯 App 常把影片標成 iPhone 不收的樣子（H.264 等級太高、HEVC 標成 hev1），先讀開頭／結尾看一下，需要的話整支下載、改好標籤再播；能修的都修，修不了的照原本的方式播 */
const svVFind=(t,w,a,b)=>{ const c=[w.charCodeAt(0),w.charCodeAt(1),w.charCodeAt(2),w.charCodeAt(3)]; for(let i=a||0,n=Math.min(t.length-4,b==null?t.length:b);i<n;i++) if(t[i]===c[0]&&t[i+1]===c[1]&&t[i+2]===c[2]&&t[i+3]===c[3]) return i; return -1; };
const svVBad=t=>{ for(let i=0;(i=svVFind(t,"avcC",i))>=0;i+=4) if(t[i+4]===1&&t[i+7]>52) return true; for(let i=0;(i=svVFind(t,"stsd",i))>=0;i+=4){ if(svVFind(t,"hev1",i,i+40)>=0) return true; } return false; };
const svVPatch=t=>{ for(let i=0;(i=svVFind(t,"avcC",i))>=0;i+=4){ if(t[i+4]!==1||t[i+7]<=52) continue; t[i+7]=51; if((t[i+9]&31)>=1&&(t[i+12]&31)===7&&t[i+13]===t[i+5]) t[i+15]=51; } for(let i=0;(i=svVFind(t,"stsd",i))>=0;i+=4){ const h=svVFind(t,"hev1",i,i+40); if(h>=0){ t[h+2]=118; t[h+3]=99; } } return t; };   /* hev1→hvc1 */
const svVLv=async u=>{ try{ const g=async(a,b)=>new Uint8Array(await (await fetch(u,{headers:{Range:`bytes=${a}-${b}`}})).arrayBuffer()); const h=await g(0,524287); if(svVFind(h,"stsd")>=0) return svVBad(h); const n=+((await fetch(u,{method:"HEAD"})).headers.get("Content-Length"))||0; return n>524288?svVBad(await g(Math.max(0,n-8388608),n-1)):false; }catch(e){ return false; } };
const svVFull=u=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(a=>a?URL.createObjectURL(new Blob([svVPatch(new Uint8Array(a))],{type:/\.mov$/i.test(u)?"video/quicktime":"video/mp4"})):null).catch(()=>null);
const svVBlob=(u,force)=>{ u=String(u||"").split("#")[0]; if(!u) return Promise.resolve(null); const k=force?u+"|f":u; if(!SV_VB[k]) SV_VB[k]=force?svVFull(u):svVLv(u).then(bad=>bad?svVFull(u):fetch(u,{method:"HEAD"}).then(h=>(+h.headers.get("Content-Length")||0)>8*1048576?u:null).catch(()=>null).then(d=>d||svVFull(u))); SV_VB[k].then(r=>{ if(r&&r!==u) vurlUse("v",k,r); },()=>{}); return SV_VB[k]; };
document.addEventListener("error",async e=>{ const v=e.target; if(!(v instanceof HTMLVideoElement)) return; const src=v.currentSrc||v.getAttribute("src")||""; if(!/\/media\/svs_|^blob:/.test(src)) return; if(v.dataset.svb){ return; } if(!/\/media\/svs_/.test(src)) return; v.dataset.svb="1";
  const u=src.split("#")[0], frag=src.includes("#")?"#"+src.split("#")[1]:"";
  try{ let ob=await svVBlob(u); if(ob===u) ob=await svVBlob(u,1); if(ob&&ob!==u&&v.isConnected){ v.dataset.su=u; v.src=ob+frag; v.load(); } else if(v.isConnected){ const w=v.parentElement; if(w&&!w.querySelector(".svv-err")){ const p=document.createElement("p"); p.className="svv-err"; p.textContent="影片讀不到，請練習生重新上傳"; w.appendChild(p); } } }catch(er){} },true);
/* 12/5 選秀的舞台影片（節目上集回顧、投票、交舞台預覽）：iPhone 拍的 HEVC／高 level 影片在 iPhone 上常常不報錯、只是播不出來，
   所以不等 error：影片一出現在畫面上就先檢查開頭，有問題就換成修好的版本（跟 SNS 用同一套） */
const SV_LVC={};
function svVScan(){ document.querySelectorAll('video[src*="/media/svs_"]:not([data-svk])').forEach(async v=>{ v.dataset.svk="1"; const src=v.getAttribute("src")||"", u=src.split("#")[0], frag=src.includes("#")?"#"+src.split("#")[1]:"";
  try{ const bad=await (SV_LVC[u]=SV_LVC[u]||svVLv(u)); if(!bad||!v.isConnected||v.dataset.svb) return; v.dataset.svb="1"; const ob=await svVBlob(u,1); if(ob&&ob!==u&&v.isConnected){ const t=v.currentTime||0, pl=!v.paused; v.dataset.su=u; v.src=ob+frag; v.load(); if(t) try{ v.currentTime=t; }catch(e){} if(pl||v.autoplay) v.play().catch(()=>{}); } }catch(e){} }); }
const svFp=y=>{ const p=y&&y.fp; return p?`object-fit:cover;object-position:${p.x}% ${p.y}%;transform:scale(${p.z||1});transform-origin:${p.x}% ${p.y}%;`:""; };
/* 12/5 伺服器已經說收到（2xx）就算成功；只有確定檔案大小不對（傳一半）才算失敗。以前查不到（網路慢、還沒同步）也算失敗，會整支重傳三次、最後說上傳失敗 */
async function svMediaOk(u,n){ for(let i=0;i<4;i++){ try{ const r=await fetch(u,{method:"HEAD",cache:"no-store"}); if(r.ok){ const L=+(r.headers.get("Content-Length")||0); if(!L||!n||Math.abs(L-n)<16) return true; return false; } }catch(e){} await new Promise(r=>setTimeout(r,1500)); } return true; }
/* 11/25 影片封面：從影片截一張圖當封面（上傳時、播放時都會截），格子和貼文先秀封面，不用等影片載入 */
const SVPU="hc_vpu";
const svPuL=()=>{ try{ return JSON.parse(localStorage.getItem(SVPU)||"{}")||{}; }catch(e){ return {}; } };
const svPu=u=>{ u=String(u||"").split("#")[0]; if(!u) return ""; const st=(S.get(SVST,[])||[]).find(x=>x.url===u&&x.pu); return st?st.pu:(svPuL()[u]||""); };
function svPuGrab(v){ try{ const w=v.videoWidth, h=v.videoHeight; if(!w||!h) return null; const W=360, H=Math.round(h*W/w), c=document.createElement("canvas"); c.width=W; c.height=H; c.getContext("2d").drawImage(v,0,0,W,H); c.toDataURL("image/jpeg",.1); return c; }catch(e){ return null; } }
function svPuSave(u,c,up){ try{ const L=svPuL(); L[u]=c.toDataURL("image/jpeg",.7); const ks=Object.keys(L); while(ks.length>40) delete L[ks.shift()]; localStorage.setItem(SVPU,JSON.stringify(L)); }catch(e){}
  if(!HB_ON||!(up||isAdminAcct())||(S.get(SVST,[])||[]).some(x=>x.url===u&&x.pu)) return; c.toBlob(async b=>{ try{ const pu=b&&await hbImgUrl("svpu_"+Date.now().toString(36)+".jpg",b); if(!pu) return; if(ui.svU&&ui.svU.url===u) ui.svU.pu=pu; mkEdit(SVST,v=>({v:(Array.isArray(v)?v:[]).map(x=>x.url===u&&!x.pu?{...x,pu}:x)})).catch(()=>{}); }catch(e){} },"image/jpeg",.75); }
function svPuFromBlob(u,b){ try{ const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto"; v.src=URL.createObjectURL(b); v.onloadedmetadata=()=>{ try{ v.currentTime=Math.min(Math.max(.8,v.duration*.4),v.duration-.2); }catch(e){} }; v.onseeked=()=>{ const c=svPuGrab(v); if(c) svPuSave(u,c,1); URL.revokeObjectURL(v.src); }; v.load(); }catch(e){} }
document.addEventListener("timeupdate",e=>{ const v=e.target; if(!v||v.tagName!=="VIDEO"||v.dataset.pug||v.currentTime<1||!/^blob:/.test(v.currentSrc||v.src)) return; const u=String(v.dataset.vurl||v.dataset.su||String(v.dataset.vmid||"").replace(/^U\|/,"")).split("#")[0]; if(!/\/media\/svs_/.test(u)) return; v.dataset.pug=1; if(svPuL()[u]&&!isAdminAcct()) return; const c=svPuGrab(v); if(c) svPuSave(u,c); },true);
/* 12/5 看檔案內容判斷是影片還是照片（不靠檔名、不靠手機給的類型；安卓／LINE 常常兩個都沒有） */
async function svSniff(f){ try{ const b=new Uint8Array(await f.slice(0,16).arrayBuffer()), t=String.fromCharCode(...b.slice(4,12));
  if(b[0]===0xFF&&b[1]===0xD8) return "i"; if(b[0]===0x89&&b[1]===0x50) return "i"; if(b[0]===0x47&&b[1]===0x49) return "i"; if(t.startsWith("WEBP")||String.fromCharCode(...b.slice(8,12))==="WEBP") return "i";
  if(b[0]===0x1A&&b[1]===0x45&&b[2]===0xDF&&b[3]===0xA3) return "v";
  if(t.startsWith("ftyp")){ const br=t.slice(4); return /^(heic|heix|hevc|heim|heis|mif1|msf1|avif)/.test(br)?"i":"v"; }
  if(String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,11))==="AVI") return "v"; }catch(e){} return ""; }
async function svSniffWebm(f){ try{ const b=new Uint8Array(await f.slice(0,4).arrayBuffer()); return b[0]===0x1A&&b[1]===0x45; }catch(e){ return false; } }
async function svMediaUp(id,blob,on){ svMediaUp.err=""; if(!HB_ON) return URL.createObjectURL(blob);
  const ct=blob.type||(/\.mov$/.test(id)?"video/quicktime":/\.mp4$/.test(id)?"video/mp4":/\.webm$/.test(id)?"video/webm":"image/jpeg"), pub=MEDIA_URL+"/media/"+encodeURIComponent(id);
  if(MEDIA_URL&&blob.size>45*1024*1024){ hbUploadBig.on=p=>on&&on(p); try{ const ok=await hbUploadBig(id,blob.type?blob:new Blob([blob],{type:ct})); if(!ok){ svMediaUp.err=hbUploadBig.err||"分段上傳失敗"; return null; } if(!(await svMediaOk(pub,blob.size))){ svMediaUp.err="傳完了但伺服器查不到檔案"; return null; } if(on) on(100); return pub; } finally{ hbUploadBig.on=null; } }
  /* 12/5 LINE 內建瀏覽器（安卓）：XHR 上傳有時候整個卡住、進度一直 0%。
     ① 照片（小檔）直接用 fetch 傳，不靠進度；② 影片用 XHR，但 40 秒都沒有進度就中斷重來；③ 第二次起改用 fetch 傳 */
  const fput=()=>{ const ac=typeof AbortController==="function"?new AbortController():null, tm=setTimeout(()=>{ try{ ac&&ac.abort(); }catch(e){} },Math.max(120e3,blob.size/100)); return fetch(pub,{method:"PUT",headers:{Authorization:"Bearer "+HB.tok,"Content-Type":ct},body:blob,...(ac?{signal:ac.signal}:{})}).then(r=>r.status).catch(()=>0).finally(()=>clearTimeout(tm)); };
  if(MEDIA_URL){ for(let i=0;i<3;i++){ let st=(blob.size<6*1048576||i>0)?(on&&on(i>0?1:0),await fput()):await new Promise(res=>{ try{ const x=new XMLHttpRequest(); let lp=Date.now(), pc=0, dog=setInterval(()=>{ if(pc<99&&Date.now()-lp>40e3){ clearInterval(dog); try{ x.abort(); }catch(e){} res(0); } },5e3); const fin=v=>{ clearInterval(dog); res(v); };
        x.open("PUT",pub); x.setRequestHeader("Authorization","Bearer "+HB.tok); x.setRequestHeader("Content-Type",ct);
        x.upload.onprogress=e=>{ lp=Date.now(); if(e.lengthComputable){ pc=Math.round(e.loaded/e.total*100); on&&on(Math.min(99,pc)); } }; x.onload=()=>fin(x.status); x.onerror=()=>fin(0); x.ontimeout=()=>fin(0); x.onabort=()=>fin(0); x.timeout=10*60e3; x.send(blob); }catch(e){ res(0); } });
      svMediaUp.err=st?`伺服器回 ${st}`:"網路斷了／逾時";
      if(st>=200&&st<300||st===409){ if(await svMediaOk(pub,blob.size)){ on&&on(100); return pub; } svMediaUp.err="傳完了但伺服器查不到檔案"; st=0; } if(st===401){ try{ await hbRefresh(); }catch(e){} } else await new Promise(r=>setTimeout(r,1500*(i+1))); } }
  if(MEDIA_URL&&/\.(mp4|mov|webm)$/.test(id)) return null;   /* 12/9 修：影片三次都傳不上去就直接說失敗（以前會再丟給沒有時間限制的備用上傳，卡在「上傳中」一直轉） */
  return await hbImgUrl(id,blob); }
/* 12/8 Position 評價的名額：每個位置最多「這輪練習生人數 ÷ 3」（無條件進位）；只算真人交的舞台，不算自己 */
function svPosInfo(s,ph,mk,myId){ const live=[...svAlive(ph)], cap=Math.max(1,Math.ceil(live.length/3)), n={Vocal:0,Dance:0,Rap:0};
  svStages(ph,mk).filter(x=>!x.v&&x.pos&&x.tid!==myId).forEach(x=>{ if(n[x.pos]!=null) n[x.pos]++; }); return {cap,n,all:live.length}; }
function svUpForm(){ if(ui.svU&&ui.svU.kind==="v"&&!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; const s=svSeason(), {ph:uph,m}=svUpMs(s), me=s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(), my=svStages(uph,m.k).find(x=>x.tid===me.id)||{}, f=ui.svU||(ui.svU={url:my.url||"",kind:my.kind||"",fp:my.fp||(my.kind==="v"?{x:50,y:50,z:1}:null),cap:my.cap||"",team:my.team||"",pos:my.pos||"",iv:my.iv||"",sb:my.sb||""});
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>交舞台・${esc(m.t)}</b><span class="sh-sp"></span></header><div class="tiei-body">
    <p class="sv3-how">${esc(m.how)}</p>
    <button class="sv3-upm ${f.url&&!f.busy&&f.kind==="v"?"hid":""}" data-a="svUpPick">${f.busy?`<b>${f.busy}</b><span class="sv3-upx" data-a="svUpCancel">取消上傳</span>`:f.url?(f.kind==="v"?"":`<img src="${esc(f.pv||f.url)}" alt="">`):`<b>＋ 影片或照片（3:4）</b>`}</button>${f.url&&!f.busy&&f.kind==="v"?`<div class="svfr" id="svFr"><video style="${svFp(f)}" src="${esc(f.pv||f.url)}#t=0.5" muted playsinline webkit-playsinline loop autoplay preload="auto"></video><i class="svfr-g"></i></div><p class="svfr-h">用手指拖曳挑要的畫面（3:4），下面可以放大</p><input type="range" id="svFz" class="svfr-z" min="1" max="2.5" step="0.05" value="${(f.fp&&f.fp.z)||1}"><button class="sv5-sub" data-a="svUpPick">換一支影片</button>`:""}
    ${m.team?(()=>{ const tm=svTeam(s,uph,m.k,me.id), mt=svAll().filter(x=>x.id!==me.id&&svAlive(uph).has(x.id)&&svTeam(s,uph,m.k,x.id)===tm), u=m.fc?svFcW(m.k).u:"組"; return `<label class="svf-l">你的${u}</label><p class="svf-team"><b>${esc(tm?(m.fc?svTmName(s,uph,m.k,tm):tm):"—")}${m.fc&&tm?" "+u:""}</b>${mt.length?`同${u}有：${mt.map(x=>esc(x.name)).join("、")}`:""}</p>`; })():""}
    ${m.pos?(()=>{ const P=svPosInfo(s,uph,m.k,me.id); return `<label class="svf-l">位置</label><div class="chips wrap co-chips svf-pos">${["Vocal","Dance","Rap"].map(k=>{ const full=P.n[k]>=P.cap&&f.pos!==k; return `<button class="chip ${f.pos===k?"on":""} ${full?"full":""}" data-a="svUpPos" data-v="${k}" ${full?"disabled":""}>${k}<small>${full?"已滿":`${P.n[k]+(f.pos===k?1:0)}／${P.cap}`}</small></button>`; }).join("")}</div><p class="svf-pt">每個位置最多 <b>${P.cap}</b> 人（這輪 ${P.all} 位練習生平均分成三組）。先交先選，滿了就只能選別的位置。交出去之後還能改位置，但要那個位置還有空。</p>`; })():""}
    ${m.sb?(()=>{ const SB=svSbList(s); return `<label class="svf-l">合作的學姐</label>${SB.length?`<div class="chips wrap co-chips svf-pos">${SB.map(x=>{ const n=svSbCnt(s,uph,x.id,me.id), full=n>=2&&f.sb!==x.id; return `<button class="chip ${f.sb===x.id?"on":""} ${full?"full":""}" data-a="svUpSb" data-v="${esc(x.id)}" ${full?"disabled":""}>${esc(x.name)}<small>${full?"已滿":`${n+(f.sb===x.id?1:0)}／2`}</small></button>`; }).join("")}</div><p class="svf-pt">先在社群跟學姐約好，再在這裡選她。每位學姐最多帶 2 位學妹，先交先選。</p>`:`<p class="svf-pt">上一季沒有練習生資料，請找管理員。</p>`}`; })():""}
    <label class="svf-l">舞台說明</label><textarea id="svUc" class="svf-in" rows="3" maxlength="200" placeholder="唱了什麼歌、想讓大家看到什麼">${esc(f.cap||"")}</textarea><label class="svf-l">後採訪 <em>選填・節目裡會放這段，像在後台受訪</em></label><textarea id="svUi" class="svf-in" rows="2" maxlength="80" placeholder="例：上台前手一直在抖">${esc(f.iv||"")}</textarea>
    <button class="sv2-cta" data-a="svUpOk">${my.id?"換掉舞台":"送出舞台"}</button>${my.id?`<button class="sv5-sub" data-a="svUpDel">刪除這個舞台（誤上傳的話）</button>`:""}</div></div>`); }
const svUKeep=()=>{ const f=ui.svU; if(!f) return; const g=id=>(document.getElementById(id)||{}).value; if(g("svUt")!=null) f.team=g("svUt").trim(); if(g("svUc")!=null) f.cap=g("svUc").trim(); if(g("svUi")!=null) f.iv=g("svUi").trim(); };

/* ---------- 出道準備（只有出道組看得到的工作區）
   ・每個人改自己的資料（藝名、生日、照片、介紹）
   ・匿名投票（隊長選舉、出道曲、隊內定位…只看得到票數，不知道誰投誰）
   ・被推舉為隊長的人可以改團體的全部內容（出道申請那一頁）
   ・存草稿＝只存在這支手機；儲存＝團員都看得到；正式送出＝交給管理員審核 ---------- */
const SVP="daisuki_sv_prep", SVPV="daisuki_sv_pv";
function svPrep(){ const s=svSeason(); if(!s) return {}; if(s.demo) return ui.svDP||(ui.svDP={leader:"",mem:{},polls:[]}); return ((S.get(SVP,{})||{})[s.id])||{leader:"",mem:{},polls:[]}; }
/* 12/24 事故：原本是「拿這支手機的整份資料蓋回去」，手機還沒同步到最新就會把別人剛改的（隊長、定位、出道申請）蓋掉。
   改成：畫面先照本機改（馬上看得到），真正存檔時去伺服器拿最新那份、只套用這一次的改動再存（mkEdit），不會再蓋掉別人的東西 */
function svPrepSet(fn){ const s=svSeason(); if(!s) return; if(s.demo){ fn(svPrep()); return; } const sid=s.id, D0={leader:"",mem:{},polls:[]}, J=x=>JSON.stringify(x===undefined?null:x);
  /* 12/24 第二版：fn 只跑一次（之前跑兩次，第二次視窗已經關了，讀到空白→生日、定位被清掉）。
     先在本機算出「改了哪些」，存檔時只把這些改動套到伺服器最新那份上 */
  const A0=S.get(SVP,{})||{}, old=JSON.parse(JSON.stringify(A0[sid]||D0)), P=JSON.parse(JSON.stringify(old)); fn(P);
  const patch=[]; new Set([...Object.keys(old),...Object.keys(P)]).forEach(k=>{ if(J(old[k])===J(P[k])) return;
    if(k==="mem"){ const o=old.mem||{}, n=P.mem||{}; Object.keys(n).forEach(id=>{ if(J(o[id])!==J(n[id])) patch.push(Q=>{ Q.mem=Q.mem||{}; Q.mem[id]={...(Q.mem[id]||{}),...n[id]}; }); }); }
    else if(k==="polls"){ const o={}; (old.polls||[]).forEach(p=>o[p.id]=J(p)); (P.polls||[]).forEach(p=>{ if(o[p.id]===J(p)) return; const c=JSON.parse(J(p)); patch.push(Q=>{ Q.polls=Q.polls||[]; const x=Q.polls.findIndex(y=>y.id===c.id); if(x>=0) Q.polls[x]=c; else Q.polls.push(c); }); }); }
    else if(k==="draft"&&P.draft){ const n=JSON.parse(J(P.draft)), o=JSON.parse(J(old.draft))||{}; patch.push(Q=>{ Q.draft=svDbClean(svDbMg(Q.draft,n,o)); }); }
    else { const v=P[k]===undefined?undefined:JSON.parse(J(P[k])); patch.push(Q=>{ if(v===undefined) delete Q[k]; else Q[k]=v; }); } });
  if(!patch.length) return;
  try{ hbWriteLocal(SVP,{...A0,[sid]:P}); }catch(e){}
  mkEdit(SVP,v=>{ const A={...(v||{})}, Q=JSON.parse(JSON.stringify(A[sid]||D0)); patch.forEach(f=>f(Q)); A[sid]=Q; return {v:A}; }).catch(()=>{ toast("沒存到，網路好一點再試一次"); }); }
const svPv=id=>{ const s=svSeason(); return s&&s.demo?((ui.svDPV||{})[id]||{}):(((S.get(SVPV,{})||{})[id])||{}); };
/* 12/23 誰投了哪個（只有管理員看）：存在大家共用的地方。之前投的票只記在自己手機帳號裡，成員打開 App 時自動補上（只補不蓋） */
const SVPVW="daisuki_sv_pvw";
function svPvWho(pid,mid,n){ mkEdit(SVPVW,v=>{ const A={...(v||{})}; A[pid]={...(A[pid]||{})}; if(A[pid][mid]===String(n)) return false; A[pid][mid]=String(n); return {v:A}; }).catch(()=>{}); }
function svPvBackfill(s){ try{ if(!s||s.demo||ui.svPvBf===s.id) return; const me=svMe(s); if(!me||!(s.debut||[]).includes(me.id)) return; ui.svPvBf=s.id; const M=svPvMine(), W=S.get(SVPVW,{})||{}, P=svPrep(), need=(P.polls||[]).filter(p=>M[p.id]&&!((W[p.id]||{})[me.id]));
  if(need.length) mkEdit(SVPVW,v=>{ const A={...(v||{})}; let ch=false; need.forEach(p=>{ A[p.id]={...(A[p.id]||{})}; if(!A[p.id][me.id]){ A[p.id][me.id]=String(M[p.id]); ch=true; } }); return ch?{v:A}:false; }).catch(()=>{}); }catch(e){} }
const svPvMine=()=>{ const s=svSeason(); return s&&s.demo?(ui.svDPVm||{}):(S.get(acK("daisuki_sv_pvd"),{})||{}); };
const svMe=s=>s.demo?svEntries()[0]:svMyEntry();
const svIsLeader=s=>{ const me=svMe(s), P=svPrep(); return !!me&&P.leader===me.id; };
/* 12/25 她：第 1 名出道的人一定是 C 位（官 C），定位裡永遠帶著「C位」，拿不掉 */
const svIsC=id=>{ try{ const s=svSeason(); return !!s&&(s.debut||[])[0]===id; }catch(e){ return false; } };
const svWithC=(id,pos)=>{ pos=String(pos||"").trim(); if(!svIsC(id)) return pos; if(/(^|[\s\/／、,，・·])(C\s*位|center|센터)/i.test(pos)||/^C\s*位/i.test(pos)) return pos; return pos?`C位 / ${pos}`:"C位"; };
/* 12/27 Yone 遇到的：申請表最上面那格是「填表的人」（隊長），不是打開來看的人。以前用打開的人去判斷 C 位 → 官 C 打開時，隊長那格就多出「C位」。
   填表的人＝出道組裡不在「其他成員」名單的那一位；找不到就用隊長 */
const svDbOwn=(s,f,P,me)=>{ const A=((f||{}).mems||[]).map(m=>normAcct(m.acc)).filter(Boolean), D=s.debut||[], L=D.filter(id=>{ const e=(svById(id)||{}).email; return e&&!A.includes(normAcct(acctUser(e)))&&!A.includes(normAcct(e)); }); return L.length===1?L[0]:L.includes(P.leader)||(!L.length&&P.leader)?P.leader:me; };
const svDbOwnSet=(s,f,P,me)=>{ const id=svDbOwn(s,f,P,me), x=svById(id)||{}; const mx=me&&svById(me); f.svEm=x.email||""; f.svLd=id===P.leader?"隊長":""; f.svMi=me&&me!==id&&mx?(f.mems||[]).findIndex(m=>[normAcct(acctUser(mx.email)),normAcct(mx.email)].includes(normAcct(m.acc))):-1;
  f.svWho=me&&(id===me||f.svMi>=0)?"":`${id===P.leader?"隊長・":""}${f.name||x.name||""}`; return id; };
const svMemOf=(id,T)=>{ const o={...T(id),...((svPrep().mem||{})[id]||{})}; o.pos=svWithC(id,o.pos); return o; };
function svPrepHtml(s){ svPvBackfill(s); setTimeout(()=>svPvAuto(s),0); const me=svMe(s), D=s.debut||[]; if(!me||!D.includes(me.id)) return ""; const P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, ld=P.leader, lead=ld===me.id;
  const f=P.draft||{}, ck=P.draft?dbCheck(f):[], done=ck.filter(x=>x[1]).length;
  const polls=(P.polls||[]).filter(p=>!p.closed).slice().reverse().map(p=>{ const V=svPv(p.id), tot=Object.values(V).reduce((a,b)=>a+b,0), selfI=p.lead?(p.ids||D).indexOf(me.id):-1, mine0=svPvMine()[p.id], redo=!p.closed&&selfI>=0&&mine0===String(selfI+1), mine=redo?"":mine0, show=mine||p.closed, mx=Math.max(0,...p.opts.map((o,i)=>V[i]||0));   /* 12/22 隊長選舉不能投自己；之前投到自己的人可以重投（只有她自己這一票會改） */
    return `<div class="sv3-pl"><b>${esc(p.q)}${p.lead?"<i>隊長選舉</i>":""}${p.closed?"<i>已結束</i>":""}</b>${p.opts.map((o,i)=>{ const n=V[i]||0, pc=tot?Math.round(n/tot*100):0; return show?`<div class="sv3-po ${p.closed?svPvWinCls(p,n,mx,i):""} ${mine===String(i+1)?"me":""}"><span style="width:${pc}%"></span><em>${esc(o)}</em><small>${n} 票</small></div>`:i===selfI?`<div class="sv3-po self"><em>${esc(o)}</em><small>你自己</small></div>`:`<button class="sv3-po" data-a="svPvo" data-v="${p.id}|${i}${redo?`|${selfI}`:""}"><em>${esc(o)}</em></button>`; }).join("")}${redo?`<p class="sv3-redo">你剛剛投到自己了，隊長選舉不能投自己，請重新選一位</p>`:""}
      <small class="sv3-pf">匿名・${tot} 人投了${p.closed?svPvHow(p):(()=>{ const h=svPvHalf(s,p); return h.tot*2>h.N&&h.tie?"・平手，等下一票":`・${h.need} 人投了就決定`; })()}${!p.closed&&(p.by===me.id||lead)?`<button data-a="svPvEnd" data-v="${p.id}">結束投票</button>`:""}</small></div>`; }).join("");
  return `<section class="sv3-prep">
    <div class="sv3-pc"><b>出道申請${P.draft?` <i class="sv7-n">${done}／${ck.length}</i>`:""}</b>${P.draft?`<p>${P.savedBy?`${esc(P.savedBy)} ${new Date(P.savedAt).toLocaleString()} 儲存`:""}${svSentRec(s)?"・已正式送出":""}</p><div class="sv3-ck">${ck.map(([l,ok])=>`<span class="${ok?"ok":""}">${ok?"✓":"○"} ${l}</span>`).join("")}${(k=>`<span class="${k?"ok":""}">${k?"✓":"○"} 手燈設計圖（選填）</span>`)((P.draft.pr||{}).stk)}</div>`:`<p>出道曲、MV、宣傳排程、結尾妖精、一位感言…都在團體出道申請頁裡填。</p>`}
      <button class="sv2-cta sm" data-a="svDebutApply">${lead?(svSentRec(s)?"修改出道申請":P.draft?"繼續填出道申請":"打開出道申請"):"看出道申請"}</button>${lead?"":`<p class="sv3-pf">只有隊長可以改內容</p>`}</div>
    <div class="sv3-pc"><b>匿名投票</b>${svPvDone(P)?`<div class="sv3-pvd">已決定　${svPvDone(P)}</div>`:""}<div class="ls-btns"><button class="btn btn-soft btn-sm" data-a="svPvNew" data-v="lead">隊長選舉</button><button class="btn btn-soft btn-sm" data-a="svPvNew">開新投票</button></div>${polls||`<p>出道曲、隊內定位、團名…大家意見不一樣就開投票，不會知道誰投誰。</p>`}</div></section>`; }
/* 12/22 管理員看出道組的工作區（只能看）：成員、出道申請填了什麼、投票結果 */
/* 聊天室輸入框跟著字變高（可以換行） */
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.id==="svChIn"){ t.style.height="auto"; t.style.height=Math.min(t.scrollHeight,160)+"px"; } },true);
/* 聊天室：自己往上捲去看舊訊息時，重畫不要把你拉回最下面 */
document.addEventListener("scroll",e=>{ const l=e.target; if(l&&l.id==="svChL") ui.svChUp=l.scrollHeight-l.scrollTop-l.clientHeight>40; },true);
/* 重新畫面時記得哪一塊是打開的 */
document.addEventListener("toggle",e=>{ const d=e.target; if(d&&d.classList&&d.classList.contains("sv-admd")) (ui.svAdmO=ui.svAdmO||{})[d.dataset.k]=d.open; },true);
function svPrepAdmHtml(s){ setTimeout(()=>svPvAuto(s),0); const P=svPrep(), D=s.debut||[], all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, f=P.draft||{}, ck=P.draft?dbCheck(f):[], pr=P.draft?prOf(f):{}, ld=P.leader;
  const row=(l,v)=>v?`<div class="sva-kv"><small>${l}</small><p>${esc(String(v)).replace(/\n/g,"<br>")}</p></div>`:"";
  /* 12/23 管理員看得到誰投了什麼（成員那邊還是匿名）：讀每位成員自己帳號裡記的那一票 */
  const W=S.get(SVPVW,{})||{}, VM=D.map(id=>({id,name:svMemOf(id,T).name,m:Object.keys(W).reduce((o,pid)=>{ if((W[pid]||{})[id]) o[pid]=W[pid][id]; return o; },{})}));
  const polls=(P.polls||[]).filter(p=>!p.closed).slice().reverse().map(p=>{ const V=svPv(p.id), tot=Object.values(V).reduce((a,b)=>a+b,0), mx=Math.max(0,...p.opts.map((o,i)=>V[i]||0)), who=i=>VM.filter(x=>x.m[p.id]===String(i+1)).map(x=>esc(x.name)), none=VM.filter(x=>!x.m[p.id]).map(x=>esc(x.name));
    return `<div class="sv3-pl"><b>${esc(p.q)}${p.lead?"<i>隊長選舉</i>":""}${p.closed?"<i>已結束</i>":""}</b>${p.opts.map((o,i)=>{ const n=V[i]||0, pc=tot?Math.round(n/tot*100):0, w=who(i); return `<div class="sv3-po ${svPvWinCls(p,n,mx,i)}"><span style="width:${pc}%"></span><em>${esc(o)}</em><small>${n} 票</small></div>${w.length?`<p class="sv3-vw">${w.join("、")}</p>`:""}`; }).join("")}<small class="sv3-pf">${(()=>{ const named=D.length-none.length; return `${tot} 人投了${named<tot?`・有 ${tot-named} 人的名字要等她打開 App 才會出現`:none.length?`・還沒投：${none.join("、")}`:"・大家都投了"}${p.closed?svPvHow(p):(()=>{ const h=svPvHalf(s,p); return h.tot*2>h.N&&h.tie?"・平手，等下一票或發起人結束":`・${h.need} 人投了就決定`; })()}`; })()}</small>${!p.closed&&tot&&svPvHalf(s,p).tie?`<div class="sv3-pick"><span>平手卡住了？主持人決定：</span>${p.opts.map((o,i)=>(V[i]||0)===mx?`<button data-a="svPvPick" data-v="${p.id}|${i}">${esc(o)}</button>`:"").join("")}<button class="dr" data-a="svPvPick" data-v="${p.id}|draw">抽籤</button></div>`:""}</div>`; }).join("");
  return `<section class="sv3-prep">
    <div class="sv3-pc"><b>成員</b><small class="sv3-pf" style="display:block;margin:-4px 0 8px">點成員可以設為隊長、改定位</small><div class="sv3-mm">${D.map(id=>{ const x=svMemOf(id,T); return `<button class="sv3-m sv3-mb" data-a="svAdmMem" data-v="${id}"><span class="sv2-p">${svPh(x)}</span><b>${esc(x.name)}${id===ld?"<i>隊長</i>":""}</b><small>${esc(x.pos||"定位未定")}</small></button>`; }).join("")}</div></div>
    <div class="sv3-pc"><b>團體出道申請</b>${P.draft?`<p>${ck.filter(x=>x[1]).length}／${ck.length} 項完成${P.savedBy?`・${esc(P.savedBy)} ${new Date(P.savedAt).toLocaleString()} 儲存`:""}${svSentRec(s)?"・已正式送出":""}</p><div class="sv3-ck">${ck.map(([l,ok])=>`<span class="${ok?"ok":""}">${ok?"✓":"○"} ${l}</span>`).join("")}</div><button class="sv2-cta sm" data-a="svDbView">看申請內容</button>
      ${f.teaser?`<img class="sva-tz" src="${esc(f.teaser)}" alt="">`:""}${row("團名",f.gname)}${row("專輯名稱",pr.album)}${row("曲目表",pr.trk)}${row("專輯介紹",pr.desc)}${row("製作人員",pr.credit)}${row("粉絲名",pr.fan)}`:`<p>隊長還沒打開出道申請。</p>`}</div>
    <div class="sv3-pc"><b>匿名投票</b>${svPvDone(P)?`<div class="sv3-pvd">已決定　${svPvDone(P)}</div>`:""}${(()=>{ try{ const u=snUser("o:pdg"); return u?`<div class="sv3-pvd">團體 SNS 帳號　<b>@${esc(u.u)}</b>${(P.draft||{}).gname?`・申請表團名：${esc(P.draft.gname)}`:""}</div>`:""; }catch(e){ return ""; } })()}${polls||svPvDone(P)&&`<p>現在沒有進行中的投票。</p>`||`<p>還沒有人開投票。</p>`}</div></section>`; }
/* 結束投票；隊長選舉票最多（不同票）的人當隊長 */
function svPvClose(id){ const s=svSeason(), V=svPv(id); svPrepSet(P=>{ const p=(P.polls||[]).find(x=>x.id===id); if(!p) return; p.closed=Date.now(); if(p.win==null){ const n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); if(mx&&n.filter(x=>x===mx).length===1) p.win=n.indexOf(mx); } if(P.draft&&!p.lead) svPvFill(P.draft,{polls:[p]}); if(p.lead){ const n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(...n); if(mx&&n.filter(x=>x===mx).length===1) P.leader=(p.ids||s.debut||[])[n.indexOf(mx)]||P.leader; } }); }
/* 12/24 她：已結束的投票不要留著；結果自動帶進出道申請（只補空白的欄位，隊長已經填的不蓋） */
const svPvRes=p=>{ if(!p.closed) return null; if(p.win!=null) return p.opts[p.win]; const V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); return mx&&n.filter(x=>x===mx).length===1?p.opts[n.indexOf(mx)]:null; };
const SV_PVF=[[/團名/,"gname"],[/粉絲名/,"pr.fan"],[/問候語|口號/,"greet"],[/專輯名/,"pr.album"],[/主打|出道曲|歌名/,"song"]];
function svPvFill(f,P){ (P.polls||[]).forEach(p=>{ if(p.lead) return; const r=svPvRes(p), m=r&&SV_PVF.find(x=>x[0].test(p.q)); if(!m) return; if(m[1].startsWith("pr.")){ const k=m[1].slice(3); f.pr=f.pr||{time:"18:00",cv:[],vk:"",trk:""}; if(!f.pr[k]) f.pr[k]=r; } else if(!f[m[1]]) f[m[1]]=r; }); return f; }
const svPvDone=P=>(P.polls||[]).filter(p=>p.closed&&!p.lead).map(p=>{ const r=svPvRes(p); return r?`<span>${esc(p.q)}：<b>${esc(r)}</b></span>`:""; }).join("");
/* 12/24 她：平手卡住 → 主持人（管理員）可以直接選一個、或抽籤。p.win＝最後決定的選項 */
const svPvWinCls=(p,n,mx,i)=>p.win!=null?(i===p.win?"win":""):(n===mx&&n?"win":"");
const svPvHow=p=>p.win==null?"":p.how==="draw"?`・平手，抽籤決定：${esc(p.opts[p.win]||"")}`:`・平手，主持人決定：${esc(p.opts[p.win]||"")}`;
function svPvPick(id,i,how){ const s=svSeason(); svPrepSet(P=>{ const p=(P.polls||[]).find(x=>x.id===id); if(!p||p.closed) return; p.closed=Date.now(); p.win=i; p.how=how; if(P.draft&&!p.lead) svPvFill(P.draft,{polls:[p]}); if(p.lead) P.leader=(p.ids||s.debut||[])[i]||P.leader; }); }
/* 12/24 她：一直沒上線的成員不能讓大家乾等 → 投票人數過半（7 人投到 4 票）而且第一名只有一個，就自動結束、照第一名決定；平手就等下一票或發起人按「結束投票」 */
function svPvHalf(s,p){ const N=(p.ids||s.debut||[]).length||(s.debut||[]).length, V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), tot=n.reduce((a,b)=>a+b,0), mx=Math.max(0,...n); return {N,tot,need:Math.floor(N/2)+1,tie:n.filter(x=>x===mx).length>1,ok:N>0&&tot*2>N&&mx>0&&n.filter(x=>x===mx).length===1}; }
function svPvAuto(s){ try{ if(!s||s.demo) return; if(typeof HB!=="undefined"&&HB_ON&&!HB.pulled) return;   /* 還沒跟伺服器同步完不要動任何東西 */ { const need=(svPrep().polls||[]).filter(p=>p.closed&&p.win==null&&!(ui.svPvWb||{})[p.id]).map(p=>{ const V=svPv(p.id), n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n); return mx&&n.filter(x=>x===mx).length===1?[p.id,n.indexOf(mx)]:null; }).filter(Boolean);
      if(need.length){ need.forEach(([id])=>ui.svPvWb={...(ui.svPvWb||{}),[id]:1}); svPrepSet(P=>need.forEach(([id,i])=>{ const p=(P.polls||[]).find(x=>x.id===id); if(p&&p.win==null) p.win=i; })); } }   /* 12/25 已結束的投票把結果記在投票上（只補沒有的），帳號名、申請表都直接讀這個 */ (svPrep().polls||[]).forEach(p=>{ if(p.closed||(ui.svPvAc||{})[p.id]) return; if(svPvHalf(s,p).ok){ ui.svPvAc={...(ui.svPvAc||{}),[p.id]:1}; svPvClose(p.id); setTimeout(()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); },60); } }); }catch(e){} }
/* 存出道申請：去掉上傳中的暫存網址 */
/* 12/29 事故（Yone）：以前只清最外層，小卡、公放卡、概念照的預覽圖（blob:，只有那次打開 App 有效）也被存進去，
   重開後預覽圖失效、蓋住真正的照片，看起來像照片不見了。現在每一層都清；讀出來時也清一次，已經存進去的不用重傳 */
const svDbClean=f=>{ const o=JSON.parse(JSON.stringify(f||{})); ["busy","editId","sent","svEm","svWho","svMi","svLd","svRo","_o"].forEach(k=>delete o[k]); const w=v=>{ if(Array.isArray(v)) return v.map(w); if(v&&typeof v==="object"){ Object.keys(v).forEach(k=>{ v[k]=w(v[k]); }); return v; } return typeof v==="string"&&v.startsWith("blob:")?"":v; }; return w(o); };
/* 兩個人同時開著申請表：只寫入「我改過的那幾格」，別人剛存的照片不會被蓋掉（base＝最新的、mine＝我的、old＝我打開時的） */
/* 1/1 成員名單一格一格合併：兩個人同時改自己的介紹，兩份都留著 */
function svDbMg(base,mine,old){ const O=x=>x&&typeof x==="object"&&!Array.isArray(x), J=x=>JSON.stringify(x===undefined?null:x), out={...(O(base)?base:{})}; new Set([...Object.keys(mine||{}),...Object.keys(old||{})]).forEach(k=>{ const m=(mine||{})[k], o=(old||{})[k]; if(J(m)===J(o)) return; if([m,o,out[k]].every(v=>Array.isArray(v)&&v.length&&v.length===m.length&&v.every(O))){ out[k]=out[k].map((b,i)=>svDbMg(b,m[i],o[i])); return; } if(O(m)&&(O(o)||O(out[k]))) out[k]=svDbMg(out[k],m,O(o)?o:{}); else if(m===undefined) delete out[k]; else out[k]=m; }); return out; }

/* 名次卡：叫到名字時跳出來（像節目的名次圖）。每一季換一種設計（三角／稜鏡／X），有跟上一次發表比的名次變化 */
function svFc(t,i,st,sp){ const s=svSeason(), L=layer.querySelector(".svx"); if(!s||!L) return; const d=svTheme()==="b"?1:0,   /* 11/18：女團從頭到尾粉紅；男團藍；不用 X 的設計 */ prev=st==="r2"?(s.rk||{}).r1:st==="final"?(s.rk||{}).r2:null, pi=prev?prev.indexOf(t.id):-1, ch=prev?(pi<0?`<em class="up">NEW</em>`:pi>i?`<em class="up">▲ ${pi-i}</em>`:pi<i?`<em class="dn">▼ ${i-pi}</em>`:`<em>－</em>`):"";
  const age=t.bd?Math.floor((Date.now()-new Date(t.bd).getTime())/315576e5):0, v=svRkV(s,st)[t.id], ttl={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"}[st], old=L.querySelector(".svx-fc"); if(old) old.remove();
  const crown='<svg viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 14h20M3 12 1.5 3l6 4.5L12 1l4.5 6.5 6-4.5L21 12z"/></svg>';
  L.insertAdjacentHTML("beforeend",`<div class="svx-fc d${d}" data-i="${i}"><div class="fc-in"><i class="fc-gl"></i><div class="fc-ph">${t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</div><i class="fc-sh"></i>
    <div class="fc-tag"><b>PRODUCE DAY</b><span>${ttl}</span></div>
    <div class="fc-tri"><i class="t1"></i><i class="t2"></i><i class="t3"></i><div class="fc-rk"><span class="fc-cr">${crown}</span><b>${i+1}</b><small>位</small></div></div>
    <div class="fc-bar"><div><small>${esc(t.co||"個人練習生")}${ch?` ${ch}`:""}</small><b>${esc(t.name)}${age?`<span>（${age}）</span>`:""}</b></div>${v!=null?`<div class="fc-vv"><b data-t="${v}">0</b><small>票</small></div>`:""}</div></div>${sp?`<p class="fc-sp">「${esc(sp)}」</p>`:""}</div>`);
  /* 12/8 票數從 0 跳上去 */ const nb=L.querySelector(".svx-fc .fc-vv b[data-t]"); if(nb){ const to=+nb.dataset.t, t0=Date.now()+650; const tk=()=>{ if(!nb.isConnected) return; const k=Math.max(0,Math.min(1,(Date.now()-t0)/1100)), e=1-Math.pow(1-k,3); nb.textContent=fmt(Math.round(to*e)); if(k<1) requestAnimationFrame(tk); }; requestAnimationFrame(tk); } }
/* 候補：主持人說話，鏡頭帶到每一位（跟發表卡同一個樣子，名次換成候補） */
function svCam(t,lab,line,st){ const s=svSeason(), L=layer.querySelector(".svx"); if(!s||!L) return; const d=svTheme()==="b"?1:0, ttl={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"}[st], old=L.querySelector(".svx-fc"); if(old) old.remove();
  L.insertAdjacentHTML("beforeend",`<div class="svx-fc d${d} cam"><div class="fc-in"><div class="fc-ph">${t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</div><i class="fc-sh"></i>
    <div class="fc-tag"><b>PRODUCE DAY</b><span>${ttl}</span></div><div class="fc-rec"><i></i>LIVE</div>
    <div class="fc-tri"><i class="t1"></i><i class="t2"></i><div class="fc-rk"><b class="q">?</b><small>${esc(lab)}</small></div></div>
    <div class="fc-bar"><div><small>${esc(t.co||"個人練習生")}</small><b>${esc(t.name)}</b></div></div></div>
    ${line?`<p class="fc-host"><span>${SV_MIC}</span><b>${esc(svHostN(s))}</b>${esc(line)}</p>`:""}</div>`); }
/* 12/8 卡片收掉時飛進金字塔的那一格（不是直接淡掉） */
const svFcOut=()=>{ const c=layer.querySelector(".svx-fc"); if(!c) return; const card=c.querySelector(".fc-in"), slot=c.dataset.i!=null&&layer.querySelector(`.svx [data-r="${c.dataset.i}"]`);
  if(card&&slot){ const a=card.getBoundingClientRect(), b=slot.getBoundingClientRect(), k=Math.max(.12,b.width/a.width); card.style.animation="none"; card.style.transition="transform .5s cubic-bezier(.5,0,.2,1),opacity .5s ease-in"; card.style.transformOrigin="center";
    requestAnimationFrame(()=>{ card.style.transform=`translate(${(b.left+b.width/2)-(a.left+a.width/2)}px,${(b.top+b.height/2)-(a.top+a.height/2)}px) scale(${k})`; card.style.opacity=".2"; }); c.classList.add("fly"); setTimeout(()=>c.remove(),500); return; }
  c.classList.add("out"); setTimeout(()=>c.remove(),420); };

/* ---------- 頁面 ---------- */
/* 11/24 節目播出條：取代 App 標題列（返回、ⓘ 照舊），左上 ON AIR、節目名、現在是第幾天、下一次發表倒數 */
function svAutoSh(s){
  try{ const shk=(svRehOn()?"reh":"")+s.id+(s.airN||"")+s.ph+((svMsNow(s)||{}).k||""); if(ui.svShK!==shk){ ui.svShK=shk; ui.svShIn=0; }   /* 換輪、換任務（示範切換也是）就重新開播 */
    const seenK=acK("daisuki_sv_shseen"), seen=S.get(seenK,{})||{}; let lsn={}; try{ lsn=JSON.parse(localStorage.getItem("hc_sv_shseen")||"{}")||{}; }catch(e){} if(!s.demo&&(seen[shk]||lsn[shk]||!svCloudOk())) ui.svShIn=1;   /* 12/2 雲端還沒讀到（不知道看過沒）就不自動播，這支手機也記一份 */   /* 11/24 一集每個人只會自動播一次（示範才可以一直重看） */
    if(!ui.svShIn){ ui.svShIn=1; if(!s.demo){ seen[shk]=Date.now(); S.set(seenK,seen); try{ lsn[shk]=Date.now(); localStorage.setItem("hc_sv_shseen",JSON.stringify(lsn)); }catch(e){} } setTimeout(()=>{ if(!session()||!/survival/.test(String(location.hash))) return; if(!ui.svSh&&!layer.innerHTML){ svSh(); } const mn=document.querySelector("main.svpend"); if(mn) mn.classList.remove("svpend"); },0); } }catch(e){}   /* 11/24 粉絲一進選秀＝節目開播，直接全螢幕播（按返回才回到頁面）；練習生照舊每個任務播一次 */
}
function svOnAir(s,hd){ if(route().role==="artist") return hd; const m=svMsNow(s), ph=s.reair1&&s.ph==="recruit"&&!s.demo?"即將開播":SV_PH[s.ph]||"", nx=SV_ANN[s.ph];
  return `<header class="top core-top svair ${svTheme()}"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="svair-t"><b>PRODUCE DAY</b><span>${esc(m?m.t:ph)}</span></div><button class="icon-btn" data-a="pgInfo" data-v="survival" aria-label="玩法說明"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></div>
    <div class="svair-tk"><em>${svVoting()?"ON AIR":"NOW"}</em><span>${esc(ph)}${svVoting()?`・第 ${svDayN(s)} 天`:""}</span>${nx&&svVoting()?`<span>${esc(nx)} ${svCd(s)}</span>`:""}</div></header>`; }
function viewSurvival(id){ const s=svSeason(), th=svTheme(), hd=(route().role==="artist"?focHead:coreHead)(id?"練習生":"選秀",id?"":"survival");
  const pre=(svRehOn()&&!s.demo?(()=>{ const n=svRehNext(); return `<div class="sv-closed svreh">預演中（真的這一季・只在這支手機）<br>${n?`<button class="sv2-cta" data-a="svRehGo">⏩ 時間跳到：${esc(n[1])}</button>`:""}${svMyEntry()?`<button class="sv5-sub" data-a="svRehFan">${ui.svRehFan?"切回參賽練習生":"切換成觀眾（粉絲）來看"}</button>`:""}<button class="sv5-sub" data-a="svReh">結束預演・一鍵清空</button></div>`; })():"")+(svOpen()?"":`<p class="sv-closed">目前沒有開放，這是管理員預覽</p>`);
  if(!s) return hd+`<main class="page sv2 ${th}">${pre}${svHero("下一季準備中","",svPyr([0,1,2,3,4,5],(x,i)=>`<div class="sv2-t svx-e"><span class="sv2-p"><i class="sv2-sil"></i></span><b>${i+1}位</b><span>？</span></div>`),"《COMING SOON》")}${svDemoOk()?`<button class="sv2-cta" data-a="svDemo" data-v="recruit">看示範</button>`:""}</main>`;
  if(id) return hd+svProfile(id);
  const dm=s.demo?`<div class="sv3-dm">${[["recruit","招募"],["r1","第一輪"],["a:r1","第一次發表"],["r2","第二輪"],["a:r2","第二次發表"],["final","決賽"],["a:final","出道發表"],["prep","出道準備"],["","結束示範"]].map(([k,l])=>`<button class="${k===s.ph?"on":""} ${k[0]==="a"?"an":""}" data-a="svDemo" data-v="${k}">${l}</button>`).join("")}<span class="sv3-dmv">看誰的畫面：</span><button class="${ui.svDemoT?"":"on"}" data-a="svDemoT" data-v="">投票的粉絲</button><button class="${ui.svDemoT?"on":""}" data-a="svDemoT" data-v="1">參賽的練習生</button></div>`:"";
  const sv5v=(String(location.hash).match(/[?&]v=(\w+)/)||[])[1], tabbed=svVoting()&&(!sv5v||["st","rk","pick"].includes(sv5v)), sub=!tabbed&&sv5v&&svSubHtml(s,sv5v); if(tabbed&&!id) svAutoSh(s);   /* 11/24 不管停在哪個分頁，新的一集都會跳出來 */
  return svOnAir(s,hd)+`<main class="page sv2 svtv ${th} ${tabbed?"sv6":""} ${!id&&tabbed&&!ui.svShIn?"svpend":""}">${s.demo?"":pre+svNextHtml(s)+sbSeniorHtml(s)}${tabbed?svTabsHtml(s,sv5v||"wk"):sub?sub:s.ph==="recruit"?svRecruitHtml(s):svVoting()?svVoteHtml(s):svAfterHtml(s)}${dm}</main>${svVoting()?svBasketHtml():""}`; }
const svCd=s=>svLeftTxt((s.end||0)-Date.now());
const svBase=()=>{ const d=new Date(); d.setMinutes(0,0,0); return `${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:00 基準`; };
const svSeats=()=>{ const M={}; [...svEntries()].sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(e=>{ if(e.seat&&!M[e.seat]) M[e.seat]=e; }); return M; };
const svSeatHtml=(M,me,pick)=>`<div class="sv3-seats">${svPyr(Array.from({length:SV_N},(x,i)=>i+1),(n)=>{ const e=M[n], mine=me&&e&&e.email===me, sel=pick===n, ch=n===1&&e&&!mine&&pick!==undefined, chOn=ch&&!!(ui.svF&&ui.svF.ch1);
  if(ch) return `<button class="sv2-t tk ch1 ${chOn?"me":""}" data-a="svCh1"><span class="sv2-p"><i class="sv2-sil"></i></span><b>1</b><span>${chOn?"挑戰中":"挑戰"}</span></button>`;   /* 11/18 照 PRODUCE：1 號位有人坐了也可以上去挑戰 */
  return `<${pick!==undefined?"button":"div"} class="sv2-t ${e&&!mine?"tk":e?"":"svx-e"} ${sel||mine&&pick===undefined?"me":""}" ${pick!==undefined&&(!e||mine)?`data-a="svSeat" data-v="${n}"`:pick!==undefined?"disabled":""}><span class="sv2-p">${mine&&!sel&&pick!==undefined?`<i class="sv2-sil"></i>`:mine?svPh(e):`<i class="sv2-sil"></i>`}</span><b>${n}</b><span>${sel||mine&&pick===undefined?"我":e?"有人":"空位"}</span></${pick!==undefined?"button":"div"}>`; })}</div>`;
/* 任務的日期：這一輪開始那天＋第幾天 */
const svPhT0=s=>((s.t0s||{})[s.ph])||s.t0||Date.now();
const svMd=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
const svMsWhen=(s,m)=>{ const t0=svPhT0(s); return `${svMd(t0+m.d[0]*864e5)}～${svMd(t0+m.d[1]*864e5)} 18:00`; };   /* 12/2 修：任務到第 d[1] 天晚上六點，之前少算一天 */
const svMsSt=(s,m)=>{ const now=Date.now(), t0=svPhT0(s); return now<t0+m.d[0]*864e5?"還沒開始":now>=t0+m.d[1]*864e5?"已結束":"進行中"; };
function svBasketHtml(){ const B=ui.svB||{}, n=Object.values(B).reduce((a,b)=>a+b,0), all=svAll(); if(!n) return "";
  return `<div class="sv3-bk ${svTheme()}"><div class="sv3-bkl">${Object.entries(B).filter(([,c])=>c).map(([id,c])=>`<button data-a="svUnpick" data-v="${id}">${esc((all.find(t=>t.id===id)||{}).name||"")}${c>1?` ×${c}`:""}<i>✕</i></button>`).join("")}</div><button class="sv3-go" data-a="svSend">送出 ${n} 票</button></div>`; }
/* ===== 11/18 開場座位＋1 號位對決（照 PRODUCE 第一集）=====
   ・報名時 1 號位被坐了，可以「挑戰」（另外選一個備用座位）
   ・開播（第一輪）前 2 天：國民製作人投票（一人一票）決定誰坐 1 號位；平手由原本坐的人留下；沒人挑戰就直接是原本坐的人
   ・坐上 1 號位的人有「1 分鐘 PR」：第一輪頁面最上面放他的照片和自我介紹
   ・開場座位：開播後公開誰坐哪裡（輸的挑戰者坐備用座位；原本坐 1 號位的人輸了就換到贏家的備用座位）；虛擬練習生坐剩下的位子 */
const SVC1="daisuki_sv_c1v";
const svC1End=s=>((s.t0s||{}).r1||s.t0||0)+2*864e5;
function svC1(s){ const E=svEntries(), M=svSeats(), hold=M[1]||null, npc=svAll().filter(t=>!t.real&&svHash(s.id+"|c1|"+t.id)%100<7).slice(0,2), chs=[...E.filter(e=>e.ch1&&(!hold||e.id!==hold.id)),...npc], cand=[...(hold?[hold]:[]),...chs];   /* 虛擬練習生：每位大約 7% 機率搶 1 號位（最多 2 位） */
  const V0=s.demo?(ui.svC1V||{}):((S.get(SVC1,{})||{})[s.id]||{}), cnt=id=>(V0[id]||0)+(npc.some(t=>t.id===id)?svHash(s.id+"|c1v|"+id)%4:0), V=V0, done=s.demo?!!ui.svC1Done:Date.now()>=svC1End(s);
  let win=hold; if(chs.length&&done){ win=cand.slice().sort((a,b)=>cnt(b.id)-cnt(a.id)||(a===hold?-1:b===hold?1:0))[0]; }
  return {hold,chs,cand,win,done:!chs.length||done,cnt}; }
function svC1Vote(id){ const s=svSeason(); if(!s||s.ph!=="r1") return; if(svTrainee(s)){ toast("參賽的練習生不能投票"); return; } const c=svC1(s); if(c.done){ toast("1 號位對決已經結束了"); return; }
  if(s.demo){ ui.svC1V={...(ui.svC1V||{}),[id]:((ui.svC1V||{})[id]||0)+1}; ui.svC1Done=1; render(); toast("示範：投完直接看結果"); return; }
  const mine=S.get(acK("daisuki_sv_c1"),{})||{}; if(mine[s.id]){ toast("你已經投過了"); return; } mine[s.id]=id; S.set(acK("daisuki_sv_c1"),mine);
  mkEdit(SVC1,v=>{ const A={...(v||{})}; A[s.id]={...(A[s.id]||{})}; A[s.id][id]=(A[s.id][id]||0)+1; return {v:A}; }).then(()=>{ render(); toast("投好了"); }).catch(()=>{ delete mine[s.id]; S.set(acK("daisuki_sv_c1"),mine); toast("沒有投出去，再試一次"); }); }
/* 開場座位：誰坐哪裡 */
function svOpenSeats(s){ const E=svEntries(), c=svC1(s), out={}; E.forEach(e=>{ if(e.seat) out[e.seat]=e; }); let lost=null;
  if(c.win&&c.hold&&c.win.id!==c.hold.id){ const back=c.win.seat; out[1]=c.win; if(back&&out[back]&&out[back].id===c.win.id) out[back]=c.hold; else lost=c.hold; }
  else if(c.win&&!c.hold) out[1]=c.win;
  const npc=svAll().filter(t=>!t.real&&!Object.values(out).some(x=>x&&x.id===t.id)); let k=0; if(lost) for(let n=2;n<=SV_N;n++) if(!out[n]){ out[n]=lost; break; } for(let n=1;n<=SV_N;n++) if(!out[n]&&npc[k]) out[n]=npc[k++];
  return out; }
function svC1Html(s){ if(s.ph!=="r1") return ""; const c=svC1(s); if(!c.cand.length) return ""; const my=s.demo?null:((S.get(acK("daisuki_sv_c1"),{})||{})[s.id]);
  const tile=(t,lab,sub)=>`<div class="sv2-t ${my===t.id?"me":""}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name)}</b><span>${lab}</span>${sub||""}</div>`;
  let h="";
  if(!c.done){ const me=svTrainee(s), role=!me?"fan":c.hold&&me.id===c.hold.id?"hold":c.chs.some(t=>t.id===me.id)?"ch":"watch";
    const sec=`<section class="sv4-c1"><div class="sv4-h"><b>1 號位對決</b><small>${s.demo?"示範":"倒數 "+svLeftTxt(svC1End(s)-Date.now())}・${role==="fan"?"一人一票":"觀戰中"}</small></div><div class="sv4-c1l">${c.cand.map(t=>`<div class="sv4-c1i">${tile(t,t===c.hold?"原本坐 1 號位":"挑戰者",`<small>${fmt(c.cnt(t.id))} 票</small>`)}${my||role!=="fan"?"":`<button class="sv2-cta sm" data-a="svC1" data-v="${t.id}">投他</button>`}</div>`).join("")}</div></section>`;
    if(role==="fan") h=svHost(s,"有人想搶 1 號位！國民製作人，請選出誰坐上 1 號位，坐上的人有 1 分鐘 PR 時間。")+sec;
    else if(role==="hold") h=svHost(s,"你的 1 號位正在被挑戰！誰坐上 1 號位，交給國民製作人決定。")+sec;
    else if(role==="ch") h=svHost(s,"你正在挑戰 1 號位！誰坐上 1 號位，交給國民製作人決定。")+sec;
    else h=`<details class="sv4-seat sv4-c1w"><summary>1 號位對決進行中・觀戰</summary>${svHost(s,"1 號位的主人，交給國民製作人決定！")}${sec}</details>`; }
  else if(c.win) h=`<section class="sv4-pr"><div class="sv4-h"><b>1 分鐘 PR</b><small>${c.chs.length?"1 號位對決的贏家":"坐上 1 號位"}</small></div><div class="sv4-prb"><span class="sv4-prp">${svPh(c.win)}</span><div><b>${esc(c.win.name)}</b><small>${esc(c.win.co||svCoOf(c.win.email)||"個人練習生")}</small><p>${esc(c.win.msg||"")}</p><p class="sub">${esc(c.win.ps||"")}</p></div></div></section>`+svHost(s,`坐上 1 號位的 ${esc(c.win.name)}，給你 1 分鐘的 PR 時間！`);
  const O=svOpenSeats(s);
  h+=`<details class="sv4-seat"><summary>開場座位：誰坐在哪裡</summary>${svPyr(Array.from({length:SV_N},(x,i)=>i+1),n=>{ const t=O[n]; return `<div class="sv2-t ${t?"":"svx-e"}"><span class="sv2-p">${t?svPh(t):`<i class="sv2-sil"></i>`}</span><b>${n}</b><span>${t?esc(t.name):"空位"}</span></div>`; })}</details>`;
  return h; }
/* 出道組（還沒正式送出出道申請）才看得到出道準備；其他人看到節目結束 */
const svDbRec=s=>s.demo?null:getDebut().find(x=>x.sv===s.id&&x.status!=="gone");
/* 11/25 選秀收掉（done）後，出道組還沒送出出道申請：入口留著；這時候（或出道準備期限過了）每個成員都能改，不用等隊長 */
/* 1/1 她：選秀的出道申請送出後、管理員核准前還能改，但只有隊長能改，其他人只能看（只有選秀；自己申請、組團的送出後不能改） */
const svSentRec=s=>{ const r=s&&!s.demo&&svDbRec(s); return r&&r.status==="wait"?r:null; };
const svPrepAll=s=>!!s&&!s.demo&&!(svSentRec(s)&&svPrep().leader)&&(s.ph==="done"||(s.ph==="prep"&&s.end&&Date.now()>=s.end));
function svIsPrepMember(s){ if(!s||(s.ph!=="prep"&&s.ph!=="done")) return false; const me=svMe(s); if(!me||!(s.debut||[]).includes(me.id)) return false; if(s.demo) return !!ui.svDemoT; const db=svDbRec(s); return !db||db.status==="no"||db.status==="wait"; }
/* 11/23 藝人的選秀在藝人端 FOC（同一個帳號切到粉絲端就不再出現，免得被當成兩個人）；管理員兩邊都看得到 */
const svArtAcct=()=>{ try{ const se=session()||{}, a=ACCOUNTS[se.email]||{}, m=a.member||se.member; return !!(m&&MEMBERS[m]&&!MEMBERS[m].official)&&!isAdminAcct(); }catch(e){ return false; } };
function svFestShow(art){ try{ if(!art&&route().role!=="artist"&&svArtAcct()) return false; if(svDemoOk()) return true; const s=svReal(); if(!s) return svOpen(); if(["recruit","r1","r2","final"].includes(s.ph)) return true; if(svPreOn(s)) return true;   /* 12/22 出道準備期間下一季已經在收報名：選秀入口要一直留著，不然大家找不到報名 */ return svIsPrepMember(s); }catch(e){ return false; } }
/* 出道組聊天室（只有出道組看得到；管理員用主持人的身分回答） */
const SVCH="daisuki_sv_chat";
const svChat=s=>s.demo?(ui.svDCh||[]):(((S.get(SVCH,{})||{})[s.id])||[]);
function svChatSend(s,txt,host,all){ txt=String(txt||"").replace(/\r/g,"").replace(/\n{3,}/g,"\n\n").trim(); if(!txt) return; const me=svMe(s), m={id:uid("sc"),by:host?"host":(me&&me.id)||"",n:host?svHostN(s):(me&&me.name)||"",t:txt.slice(0,1000),ts:Date.now(),...(all?{all:1}:{}),...(host?{he:myEmail(),hn:realName(myEmail())||realName(String(myEmail()).replace(/@.*$/,""))||""}:{})};   /* 本名也一起存進訊息（hn）：成員的手機查不到本名，存在訊息裡她們才看得到 */   /* 12/26 她：管理員都能用主持人身分回 → 記下是哪個管理員發的（he），管理員畫面在主持人名字旁標本名 */
  /* 12/22 聊天室每一則都通知出道組其他人；被 @ 的人、@All（隊長和主持人才能用）另外寫「提到你」。一種通知只寫一則（us:好幾個人），不會把大家的通知洗掉 */
  if(!s.demo){ try{ const E=S.get(SVE,[])||[], mem=svChMem(s), canAll=host||svPrep().leader===(me&&me.id), isAll=canAll&&(all||/@all\b/i.test(txt)); if(isAll) m.all=1;
    const tag=mem.filter(x=>x.id!==m.by&&txt.includes("@"+x.name)).map(x=>x.id), em=id=>{ const e=E.find(x=>x.id===id); return e&&e.email; }, sn=txt.replace(/\s+/g," ").slice(0,60);
    const rest=(s.debut||[]).filter(id=>id!==m.by), hit=isAll?rest:tag, other=rest.filter(id=>!hit.includes(id));
    const send=(L,text)=>{ L=[...new Set(L.filter(Boolean))]; if(L.length) feedPush({kind:"system",text,ptitle:"出道組聊天室",path:"#/fan/core?p=survival"},"us:"+L.join(",")); };
    const adm=host?[]:Object.keys(ACCOUNTS).filter(k=>(ACCOUNTS[k]||{}).role==="admin").map(k=>String(k).toLowerCase());   /* 12/22 管理員也收（手機推播） */
    send(hit.map(em),isAll?`📢 ${m.n} @All：${sn}`:`📣 ${m.n} 在出道組聊天室提到你：${sn}`); send([...other.map(em),...adm],`💬 出道組聊天室・${m.n}：${sn}`); }catch(e){} }
  if(s.demo){ ui.svDCh=[...(ui.svDCh||[]),m]; return Promise.resolve(); }
  ui.svChP=[...(ui.svChP||[]),m];   /* 12/22 先顯示「傳送中」，存好再換成正式的（之前要等下次重整才看得到自己傳的） */
  return mkEdit(SVCH,v=>{ const A={...(v||{})}; A[s.id]=[...(A[s.id]||[]),m].slice(-300); return {v:A}; }).then(r=>{ ui.svChP=(ui.svChP||[]).filter(x=>x.id!==m.id); if(r===false) toast("沒傳出去，再按一次傳送"); },()=>{ ui.svChP=(ui.svChP||[]).filter(x=>x.id!==m.id); toast("沒傳出去，網路不穩，再按一次傳送"); }); }
/* 可以 @ 的人：出道組成員（用她們現在的名字） */
function svChMem(s){ const all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}; return (s.debut||[]).map(id=>({id,name:svMemOf(id,T).name})).filter(x=>x.name&&x.name!=="?"); }
function svChTxt(s,t){ let h=esc(t); const N=svChMem(s).map(x=>esc(x.name)).sort((a,b)=>b.length-a.length); N.forEach(n=>{ h=h.split("@"+n).join(`<em class="sv4-at">@${n}</em>`); }); return h.replace(/@All\b/gi,'<em class="sv4-at">@All</em>'); }
/* 12/26 主持人訊息有記發的人（he）、但當時沒存到本名（hn）→ 管理員手機打開聊天室時補上（只補 hn，不動其他內容；補過就有 hn，不會重跑） */
function svChHnFix(s){ try{ if(!isAdminAcct()||s.demo||(HB_ON&&(!HB.pulled||HB.ver[SVCH]==null))) return; const rn=e=>realName(e)||realName(String(e).replace(/@.*$/,""));
  const need=svChat(s).filter(m=>m.by==="host"&&m.he&&!m.hn&&rn(m.he)); if(!need.length||ui.svHnBusy) return; ui.svHnBusy=1;
  mkEdit(SVCH,v=>{ const A={...(v||{})}, L=(A[s.id]||[]).map(m=>m.by==="host"&&m.he&&!m.hn&&rn(m.he)?{...m,hn:rn(m.he)}:m); A[s.id]=L; return {v:A}; }).then(()=>{ ui.svHnBusy=0; },()=>{ ui.svHnBusy=0; }); }catch(e){} }
function svChatHtml(s,host){ if(host) setTimeout(()=>svChHnFix(s),0); const L0=svChat(s), me=svMe(s), all=svAll(), L=[...L0,...(ui.svChP||[]).filter(p=>!L0.some(x=>x.id===p.id)).map(p=>({...p,pend:1}))];
  /* 12/22 打開或有新訊息時捲到最下面（最新的）；重畫時保留原本捲到的位置 */
  { const k=s.id+":"+L.length, old=document.getElementById("svChL"), keep=old&&ui.svChK===k&&ui.svChUp?old.scrollTop:null; ui.svChK=k; if(keep==null) ui.svChUp=0; setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=keep!=null?keep:l.scrollHeight; },0); }
  return `<section class="sv4-ch big ${host?"bg2":""}"><div class="sv4-h"><b>${host?"出道組聊天室":"我們的聊天室"}</b><small>${host?`用主持人身分回答・長按可複製、收回`:"只有出道組看得到・長按可複製"}</small></div>
    <div class="sv4-chl" id="svChL">${L.length?L.map(m=>{ const mine=host?m.by==="host"&&(!m.he||m.he===myEmail()):me&&m.by===me.id, t=all.find(x=>x.id===m.by), rn=m.by!=="host"?"":m.hn||(host&&m.he?(realName(m.he)||realName(String(m.he).replace(/@.*$/,""))||String(m.he).replace(/@.*$/,"")):"");   /* 12/26 她：出道組成員也要看到是哪位管理員 */ return `<div class="sv4-cm ${mine?"me":""} ${m.by==="host"?"hst":""}">${mine?"":`<span class="sv4-cav">${m.by==="host"?SV_MIC:t?svPh(t):""}</span>`}<div>${mine?(rn?`<small class="sv4-rn">${esc(m.n)}・${esc(rn)}</small>`:""):`<small>${esc(m.n)}${rn?`・${esc(rn)}`:""}</small>`}${m.del?`<p class="sv4-del">${mine?"你":esc(m.n)}收回了一則訊息${m.delBy==="host"&&m.by!=="host"?"（主持人收回）":""}</p>`:`<p ${!m.pend&&!m.del?`data-svlp="svChDel" data-v="${m.id}" ${mine||host?'data-own="1"':""}`:""}>${m.all&&!/@all\b/i.test(m.t)?`<em class="sv4-at">@All</em> `:""}${svChTxt(s,m.t)}</p>`}${m.pend?`<small class="sv4-pd">傳送中…</small>`:""}</div></div>`; }).join(""):`<p class="sv4-chn">還沒有人說話。出道曲、MV、定位…都可以在這裡討論。</p>`}</div>
    <div class="sv4-ats">${host||svPrep().leader===(me&&me.id)?`<button data-a="svChAt" data-v="All" class="all">@All</button>`:""}${svChMem(s).filter(x=>!me||host||x.id!==me.id).map(x=>`<button data-a="svChAt" data-v="${esc(x.name)}">@${esc(x.name)}</button>`).join("")}</div><div class="sv4-chi"><textarea id="svChIn" rows="1" maxlength="1000" placeholder="${host?"以主持人身分回覆…":"說點什麼…"}"></textarea><button data-a="svChSend" data-v="${host?"host":""}">傳送</button></div></section>`; }
/* ===== 11/18 版面簡化：每個階段＝狀態一行＋「現在要做的事」一大塊＋主持人一句＋金字塔＋兩個入口；細節點進去（ui.svV）才看 ===== */
const SV_ANN={r1:"第一次排名發表",r2:"第二次排名發表",final:"出道組發表"};
const svDayN=s=>Math.max(1,Math.floor((Date.now()-svPhT0(s))/864e5)+1);
const svDaysL=s=>Math.max(0,Math.ceil(((s.end||0)-Date.now())/864e5));
const svSt5=(l,r)=>`<div class="sv5-st"><span>${l}</span><span>${r}</span></div>`;
/* 11/23 節目表：一眼看到整季走到哪（像電視節目表，不講規則）＋這一輪的任務 */
function svTl(s){ const P=[["recruit","招募"],["r1","第一輪"],["r2","第二輪"],["final","決賽"],["prep","出道"]], cur=P.findIndex(x=>x[0]===s.ph), M=svVoting()?svMsList(s.ph):[], now=M.length?svMsNow(s):null;
  return `<div class="sv5-tl">${P.map(([k,t],i)=>`<span class="${i<cur?"done":i===cur?"on":""}">${t}</span>`).join("<i></i>")}</div>`
    +(M.length?`<div class="sv5-ms">${M.map(m=>`<span class="${m.k===now.k?"on":svMsSt(s,m)==="已結束"?"end":""}"><b>${esc(m.t)}</b><small>${svMsWhen(s,m)}</small></span>`).join("")}</div>`:""); }
const svCard5=(sm,h,p,btn,extra)=>`<section class="sv5-todo"><small>${sm}</small><h3>${h}</h3>${p?`<p>${p}</p>`:""}${btn||""}${extra||""}</section>`;
const svHero5=(sm,big,sub,btn)=>`<section class="sv5-hero"><small>${sm}</small><b>${big}</b><small>${sub}</small>${btn||""}</section>`;
const svTrio=L=>`<div class="sv5-me">${L.map(([b,s])=>`<div><b>${b}</b><small>${s}</small></div>`).join("")}</div>`;
const svPyr5=(h,ids,tile)=>`<section class="sv5-pyr"><h4>${h}</h4>${svPyr(ids,tile)}</section>`;
const svEnt5=L=>`<div class="sv5-ent">${L.map(([v,b,sm])=>`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=${v}"><b>${b}</b><small>${sm}</small></button>`).join("")}</div>`;
const svHow5=()=>`<button class="sv5-how" data-a="uniGo" data-v="#/fan/core?p=survival&v=how">怎麼玩？</button>`;
const svBack5=t=>`<div class="sv5-bk"><b>${t}</b></div>`;   /* 上面的返回鍵就能回去，不另外放「回選秀」 */
const svRecMe=s=>s.demo?(ui.svDemoT?svEntries()[0]:null):svMyEntry();

function svRecruitHtml(s){ const E=svEntries(), me=svRecMe(s), art=!s.demo&&((session()||{}).role!=="fan"||svIsArtist(myEmail()));
  if(s.reair1&&!s.demo){ const at=new Date(s.end), hm=`${at.getHours()%12||12}:${String(at.getMinutes()).padStart(2,"0")}`, card=`<section class="sv6-ep"><small>PRODUCE DAY・第一輪</small><h2>今晚 ${hm} 首播</h2><p>${E.length} 位練習生，報名已截止。${me?`開播前表演和報名資料都還能修改（還有 ${svCd(s)}）。`:"開播後直接在這裡看節目。"}</p></section>`; const rh="";   /* 11/24 預演測完了，按鈕拿掉（正在預演的話上面還是有「結束」可以清空） */ if(!me) return card+rh; return card+svRecMeCard(s,me)+rh; }
  return svSt5("練習生招募中",`截止 <b>還有 ${svCd(s)}</b>`)
    +(me?svRecMeCard(s,me)
      :svHero5("已經報名",`${E.length} 位`,"誰報名了，開播才公開",art||svNoGo(myEmail())?"":`<button data-a="svApply">我也要報名（當練習生）</button>`))
    +svHost(s,svHostTxt(s))
    +`<section class="sv5-pyr"><h4>座位・1 號在最頂端</h4>${svSeatHtml(svSeats(),me&&me.email)}</section>`+svHow5(); }
function svRecMeCard(s,me){ if(svRgOn(s)) return svRgCard(s,me);   /* 12/21 新一季：等級評價改音遊 */
  return (()=>{ const lv=s.demo?(ui.svDemoSt||{}).lv:svStages("r1","lv").find(x=>x.tid===me.id), chk=`<div class="sv5-chk"><span class="ok">① 報名・選座位 ✓</span><span class="${lv?"ok":""}">② 導師面前表演${lv?" ✓":""}</span><span>③ 開播公布等級</span></div>`;
      return lv?svCard5("你已經報名了",`坐在 ${me.seat||"?"} 號位・表演交了`,"開播當天導師直接公布 A～F 等級。截止前表演和資料都可以換。",`<button data-a="svUp">換表演</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`)
        :svCard5("下一步",`在導師面前表演`,`你坐在 ${me.seat||"?"} 號位。現在交一段 30 秒～1 分鐘的表演（唱、跳、才藝都可以），導師看完會給你 A～F 等級。<b>招募截止前要交，沒交的人等級會很低。</b>`,`<button data-a="svUp">交表演</button>`,chk+`<button class="sv5-sub" data-a="svApply">修改報名資料</button>`); })(); }

function svC1Bn(s){ if(s.ph!=="r1") return ""; const c=svC1(s); if(!c.cand.length) return "";
  if(!c.done) return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=c1"><i>🔥</i><div><b>1 號位對決進行中</b><small>有人想搶 1 號位，國民製作人投票決定${s.demo?"":"・倒數 "+svLeftTxt(svC1End(s)-Date.now())}</small></div><em>›</em></button>`;
  if(c.win&&(s.demo||Date.now()<svC1End(s)+3*864e5)) return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=c1"><span class="sv5-bp">${svPh(c.win)}</span><div><b>1 分鐘 PR・${esc(c.win.name)}</b><small>坐上 1 號位的練習生・還有開場座位</small></div><em>›</em></button>`;
  return ""; }

function svTodoTr(s,me){ const m=svMsNow(s); if(!m) return ""; const my=svStages(s.ph,m.k).find(x=>x.tid===me.id), sp=!s.demo&&(me.sp||{})[s.ph], ann=SV_ANN[s.ph], dl=svMd(svPhT0(s)+m.d[1]*864e5)+" 18:00";
  const pe=m.k==="th"&&s.ph==="r1", need=pe?1:0, pr=!pe||!!svPeerMine(s,"cv",me);   /* 11/24 互評拿掉，改成主題曲週投 C 位 */
  const st=[["交舞台",my],...(pe?[["投 C 位",pr]]:[]),["寫感言",sp]];
  const chk=`<div class="sv5-chk">${st.map(([l,ok],i)=>`<span class="${ok?"ok":""}">${"①②③"[i]} ${l}${ok?" ✓":""}</span>`).join("")}</div>`,
    cm=my&&(my.cm||[]).length?`<div class="sv4-cmt"><b>導師評語</b>${my.cm.map(c=>`<p><span>${esc(c.n)}</span>${esc(c.t)}</p>`).join("")}</div>`:"";
  const tmL=m.team?(()=>{ const tm=svTeam(s,s.ph,m.k,me.id), mt=svAll().filter(x=>x.id!==me.id&&svAlive(s.ph).has(x.id)&&svTeam(s,s.ph,m.k,x.id)===tm); return tm?`<br>你是 <b>${esc(svTmName(s,s.ph,m.k,tm))}</b> ${svFcW(m.k).u}${mt.length?`，同${svFcW(m.k).u}有：${mt.map(x=>esc(x.name)).join("、")}`:""}。`:""; })():"";
  const sg=(m.fc||m.song)?svSong(s,s.ph,m.k):null, fcL=m.song?`<div class="svfc-song">${sg?`<i class="svfc-mi">♪</i><div><b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"決賽曲")}〉</b><small>決賽曲・用這首歌交你的個人舞台</small></div>`:`<div><b>決賽曲還沒公布</b><small>公布後會寫在這裡</small></div>`}</div>`:m.fc?`${`<div class="svfc-song">${sg?`${sg.url?`<a href="${esc(sg.url)}" target="_blank" rel="noopener">▶</a>`:`<i class="svfc-mi">♪</i>`}<div><b>${sg.art?`${esc(sg.art)} `:""}〈${esc(sg.name||"主題曲")}〉</b><small>${m.k==="co"?"這輪的主題曲・直拍跟這首歌卡點":"兩組都唱這首歌"}</small></div>`:`<div><b>主題曲還沒公布</b><small>公布後會寫在這裡</small></div>`}</div>`}<div class="svfc-mm">${svTeamMates(s,s.ph,m.k,me.id).map(t=>`<span class="${svStages(s.ph,m.k).some(x=>x.tid===t.id&&!x.v)?"ok":""}">${esc(t.name)}</span>`).join("")}</div>`:"";
  if(!my) return svCard5("你現在要做的事",m.k==="co"?`交「${esc(m.t)}」直拍`:`交「${esc(m.t)}」舞台`,`${esc(m.how)}${tmL}<br><b>${dl} 前交。</b>`,(m.fc||m.song)&&!sg?`<button disabled>${m.song?"決賽曲":"主題曲"}公布後才能交</button>`:`<button data-a="svUp">${m.k==="co"?"上傳我的直拍":"交舞台"}</button>`,fcL+chk+cm);
  if(!pr) return svCard5("你現在要做的事","投主題曲 C 位","A 班的練習生裡，你覺得誰最適合站主題曲 C 位？匿名，一人一票，不能投自己。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=peer">去投票</button>`,chk+cm);
  if(!sp) return svCard5("你現在要做的事",`寫${ann}的感言`,`${ann}時，主持人叫到你的名字會出現這段話。「${esc(m.t)}」舞台已經交了 ✓`,`<button data-a="svSpeak">寫感言</button>`,chk+cm);
  return svCard5("你現在要做的事","都準備好了！",`等${ann}。舞台可以換掉重交，感言也可以改${pe?"，互評也能改":""}。`,`<div class="sv5-2b"><button class="gh" data-a="svUp">換舞台</button>${pe?`<button class="gh" data-a="uniGo" data-v="#/fan/core?p=survival&v=peer">改互評</button>`:""}<button class="gh" data-a="svSpeak">改感言</button></div>`,chk+cm); }
function svVoteHtml(s){ const rk=svRank(), all=svAll(), my=svMine(), T=id=>all.find(x=>x.id===id)||{id}, tr=svTrainee(s), cut=s.ph==="r1"?SV_KEEP.r1:s.ph==="r2"?svK2(s):svDeb(), fin=s.ph==="final", m=svMsNow(s), lv=m&&svMyLv()[s.id+m.k];
  const head=svSt5(`${SV_PH[s.ph]}・第 ${svDayN(s)} 天`,`${svX2(s)?"<b>最後衝刺・今天每票算兩票</b>｜":""}${SV_ANN[s.ph]} <b>還有 ${svCd(s)}</b>`);
  const hid=svHid(s), top=rk.slice(0,fin?svDeb():6), pyr=hid?svHidPyr(s,my,tr):svPyr5(fin?"出道組在誰手上？":"現在的排名",top,(id,i)=>svTile(T(id),`${i+1}位`,null,!tr&&my[id]||tr&&tr.id===id));
  if(tr) return head+svTrio([[hid?"保密":`${rk.indexOf(tr.id)+1} 位`,"我現在的排名"],[svGrade(tr)||"－","我的等級"],[`${svDaysL(s)} 天`,SV_ANN[s.ph]]])
    +svTodoTr(s,tr)+svGrBn(s)+svC1Bn(s)+svHost(s,svHostTxt(s))+pyr
    +svEnt5([["rk","全部排名",hid?"排名保密中":fin?`前 ${svDeb()} 位出道`:`晉級線 TOP ${cut}`],["st","大家的舞台","看看其他人交了什麼"]])+svHow5();
  const L=svLeft(), done=!L;
  return head
    +(done?svHero5("今天的票","投完了","明天再來 PICK",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=rk">看排名</button>`)
      :svHero5(fin?"決賽每天只有":"今天還能 PICK",`${L} 票`,fin?`選出 ${svDeb()} 位出道組`:s.ph==="r2"?`剩 ${rk.length} 位，${svK2(s)} 位晉級`:"可以分給不同人，也可以全投同一位",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=pick">去 PICK</button>`))
    +svGrBn(s)+svC1Bn(s)+svHost(s,svHostTxt(s))+pyr
    +svEnt5([["rk","全部排名",hid?"排名保密中":`${rk.length} 位練習生`],["st",fin?"看決賽舞台":"看舞台",lv?"這個任務的現場票投了":"投現場票（還有 1 張）"]])+svHow5(); }

/* ===== 11/23 投票期的頁面：像追一集節目，上面四個分頁（本週／舞台／排名／練習生），PICK 固定在最下面 ===== */
const SV_TABS=[["wk","本週"],["rk","排名"]];   /* 11/24 舞台、練習生分頁拿掉：舞台在節目裡看，PICK 從「今天要做的事」進去 */
function svTabsHtml(s,v){ const tr=svTrainee(s);
  const nav=`<nav class="sv6-tabs">${SV_TABS.map(([k,n])=>`<button class="${k===v?"on":""}" data-a="uniGo" data-v="#/fan/core?p=survival${k==="wk"?"":"&v="+k}">${n}</button>`).join("")}</nav>`;
  const rk=svRank(), all=svAll(), my=svMine(), T=id=>all.find(x=>x.id===id)||{id}, fin=s.ph==="final", hid=svHid(s);
  const body=v==="st"?svStageHtml(s):v==="rk"?(hid?svHidPyr(s,my,tr):svPyr5(fin?"出道組在誰手上？":"現在的排名",rk.slice(0,fin?svDeb():6),(id,i)=>svTile(T(id),`${i+1}位`,null,!tr&&my[id]||tr&&tr.id===id)))+svRkList(s,false):v==="pick"?svRkList(s,!tr):svWeekHtml(s);
  return nav+`<div class="sv6-body">${body}</div>`; }
/* 11/24 補救：上傳影片時打的後採訪被清掉 → 今晚 23:59 前，練習生可以補寫「等級評價」那支的舞台說明和後採訪（只改文字、不改交的時間）。補完由管理員按「重新計算等級評價」 */
const SV_IVFIX_END=new Date(2026,10,24,23,59,59).getTime();
const svIvFixSt=(s,tr)=>s&&!s.demo&&s.ph==="r1"&&Date.now()<SV_IVFIX_END&&tr?svStages("r1","lv").find(x=>x.tid===tr.id):null;
function svIvFixBn(s,tr){ const st=svIvFixSt(s,tr); if(!st) return ""; return `<button class="sv5-bn" data-a="svIvFix"><i>🎤</i><div><b>補寫等級評價的後採訪</b><small>${st.iv?"已經寫了，可以再改":"今晚 23:59 前可以補寫"}・只改文字，不影響交的時間</small></div><em>›</em></button>`; }
function svIvFixForm(){ const s=svSeason(), tr=svTrainee(s), st=svIvFixSt(s,tr); if(!st){ toast("現在不能補寫了"); return; }
  tieModal("補寫後採訪",`<label class="svf-l">舞台說明</label><textarea id="svFxC" class="svf-in" rows="3" maxlength="200">${esc(st.cap||"")}</textarea><label class="svf-l">後採訪</label><textarea id="svFxI" class="svf-in" rows="2" maxlength="80" placeholder="例：上台前手一直在抖">${esc(st.iv||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svIvFixOk">儲存</button>`,"sv3-tm"); }
function svWeekHtml(s){ const m=svMsNow(s), tr=svTrainee(s), rk=svRank(), all=svAll(), hid=svHid(s), t0=svPhT0(s), end=m?t0+m.d[1]*864e5:0;
  const ep=m?`<section class="sv6-ep"><small>${SV_PH[s.ph]}・第 ${svDayN(s)} 天</small><h2>${esc(m.t)}</h2>${m.fc&&!tr?"":`<p>${esc(m.how)}</p>`}<div class="sv6-chips"><span class="on">${tr?"交舞台":"現場票"}到 ${svMd(end)} 18:00</span><span>${SV_ANN[s.ph]} 還有 ${svCd(s)}</span></div></section>`:"";
  const me=tr?svTrio([[hid?"保密":`${rk.indexOf(tr.id)+1} 位`,"我現在的排名"],[svGrade(tr)||"－","我的等級"],[`${svDaysL(s)} 天`,SV_ANN[s.ph]]])+svTodoTr(s,tr):"";
  /* 12/2 換任務後，之前交的舞台（例如主題曲）一樣看得到：上面切換這一輪的每個任務 */
  const dN=(Date.now()-svPhT0(s))/864e5, ML=svMsList(s.ph).filter(x=>x.d[0]<=dN&&(x.k!=="lv"||svStages(s.ph,"lv").some(y=>!y.v))), mk0=m&&ui.svMk&&ML.some(x=>x.k===ui.svMk)?ML.find(x=>x.k===ui.svMk):m;
  const St=mk0?svStages(s.ph,mk0.k).slice().sort((a,b)=>svLive(b)-svLive(a)||svHash(a.id)-svHash(b.id)):[], lv=mk0&&svMyLv()[s.id+mk0.k];
  const tabs=ML.length>1?`<div class="sv3-mt">${ML.map(x=>`<button class="${x.k===mk0.k?"on":""}" data-a="svMk" data-v="${x.k}">${x.t}${x.k===m.k?"<i>進行中</i>":""}</button>`).join("")}</div>`:"";
  const stg=m?`<section class="sv6-sec"><div class="sv6-sh"><b>${mk0.k===m.k?"這週的舞台":esc(mk0.t)+"的舞台"}</b><button data-a="uniGo" data-v="#/fan/core?p=survival&v=st">${St.filter(x=>!x.v).length?`${St.filter(x=>!x.v).length} 位已交 ›`:"看舞台 ›"}</button></div>${tabs}${mk0.fc?svFcVs(s,s.ph,mk0,tr):St.length?`<div class="sv3-sg sv6-sg">${St.slice(0,6).map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv3-st ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv3-sp">${svCov(x,t)}${x.url&&x.kind==="v"?`<i class="sv3-play"></i>`:""}${i<3&&svLive(x)?`<em>${i+1}</em>`:""}</span><b>${esc(t.name||"")}</b><small>${esc(svTmLab(x))}${x.team||x.pos?"・":""}♥ ${fmt(svLive(x))}</small></button>`; }).join("")}</div>${tr||mk0.k!==m.k||mk0.fc?"":`<p class="sv6-tip">${lv?"這個任務的現場票投了 ✓":m&&!svLvOpen(s,m.k).ok?`超過一半的練習生交了舞台才開放現場票（現在 ${svLvOpen(s,m.k).n}／${svLvOpen(s,m.k).N}）`:"點舞台進去，這個任務可以投 1 張現場票"}</p>`}`:`<p class="sv6-none">練習生還在準備，交了就會出現在這裡</p>`}</section>`:"";
  const fsg=mk0&&mk0.song?svSong(s,s.ph,mk0.k):null, songSec=mk0&&mk0.song?`<div class="svfc-song sv6-song"><i class="svfc-mi">♪</i><div><b>${fsg?`${fsg.art?`${esc(fsg.art)} `:""}〈${esc(fsg.name||"決賽曲")}〉`:"決賽曲還沒公布"}</b><small>決賽曲・每位練習生用這首歌交個人舞台</small></div></div>`:"";
  /* 12/8 Position 評價：照交舞台時選的位置分成 Vocal／Dance／Rap 三組 */
  const posSec=mk0&&mk0.pos?(()=>{ const real=St.filter(x=>!x.v||x.url), G=["Vocal","Dance","Rap"].map(k=>[k,real.filter(x=>x.pos===k)]), none=St.filter(x=>!x.v&&!x.pos).length;
    return `<section class="sv6-sec"><div class="sv6-sh"><b>位置組</b><span class="sv6-pn">${real.some(x=>x.pos)?`${real.filter(x=>x.pos).length} 位選好位置`:"還沒有人選位置"}</span></div><div class="sv6-pos">${G.map(([k,L])=>`<div class="sv6-pc"><div class="sv6-ph"><b>${k}</b><small>${L.length} 位</small></div>${L.length?L.map((x,i)=>{ const t=all.find(y=>y.id===x.tid)||{}; return `<button class="sv6-pm ${lv===x.id?"me":""}" data-a="svStage" data-v="${x.id}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name||"")}</b>${i===0&&svLive(x)&&!x.v?`<i>1 位・加分</i>`:""}</button>`; }).join(""):`<p class="sv6-pe">還沒有人</p>`}</div>`).join("")}</div><p class="sv6-tip">每組照現場票排，Vocal、Dance、Rap 各自的第 1 名拿加分票（排名發表時加進去）。${none?`還有 ${none} 位沒選位置。`:""}</p></section>`; })():"";
  const play=`<button class="sv6-play" data-a="svSh"><span>▶</span><div><b>看本週節目</b><small>主持人帶你看這週的任務和每一位的舞台</small></div><i>›</i></button>`;
  if(!tr&&m&&m.fc&&mk0.k===m.k) return ep+stg+svTodoFan(s)+svHost(s,svHostTxt(s))+svHow5();   /* 12/2 對決週：兩組對決放在大卡正下面 */
  return ep+(tr?svIvFixBn(s,tr)+play+me+svGrBn(s)+svC1Bn(s):svTodoFan(s))+songSec+stg+posSec+svHost(s,svHostTxt(s))+svHow5(); }
/* 11/24 粉絲「今天要做的事」：一次只叫你做一件，做完自動換下一件（看節目 → 看舞台投現場票 → PICK） */
const svShK=s=>{ const m=svMsNow(s); return (svRehOn()?"reh":"")+s.id+(s.airN||"")+s.ph+(m?m.k:""); };
const svFanNext=s=>{ const m=svMsNow(s); if(!s.demo&&S.get(acK("daisuki_sv_shw"),"")!==svShK(s)) return "sh"; if(m&&!svMyLv()[s.id+m.k]&&svStages(s.ph,m.k).some(x=>!x.v)) return "st";   /* 12/2 修：真人還沒人交就不叫粉絲去看舞台 */ return svLeft()?"pick":"done"; };
function svTodoFan(s){ const m=svMsNow(s), L=svLeft(), lv=m&&svMyLv()[s.id+m.k], sh=s.demo||S.get(acK("daisuki_sv_shw"),"")===svShK(s), nx=svFanNext(s), fin=s.ph==="final", rk=svRank();
  const st=[["看本週節目",sh],...(m?[["看舞台投票",!!lv]]:[]),[fin?"PICK 出道組":"PICK",!L]];
  const chk=`<div class="sv5-chk">${st.map(([l,ok],i)=>`<span class="${ok?"ok":""}">${"①②③"[i]} ${l}${ok?" ✓":""}</span>`).join("")}</div>`;
  const pk=fin?`選出 ${svDeb()} 位出道組`:s.ph==="r2"?`剩 ${rk.length} 位，${svK2(s)} 位晉級`:`${rk.length} 位練習生，${SV_KEEP.r1} 位晉級`;
  if(nx==="sh") return svCard5("今天要做的事","先看本週節目","主持人帶你看這週的任務和每一位練習生的舞台，看完就知道想投誰。",`<button data-a="svSh">▶ 看本週節目</button>`,chk);
  if(nx==="st") return svCard5("今天要做的事",`看「${esc(m.t)}」舞台`,"一位一位看，把你的現場票投給最喜歡的舞台（這個任務只有一張）。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=st">看舞台</button>`,chk);
  if(nx==="pick") return svCard5("今天要做的事",`還能 PICK ${L} 票`,(m&&!svStages(s.ph,m.k).some(x=>!x.v)?`「${esc(m.t)}」剛開始，練習生正在交舞台。`:"")+pk+"，每天都能再 PICK。",`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=pick">去 PICK</button>`,chk);
  return svCard5("今天都完成了","明天再來 PICK",`${SV_ANN[s.ph]||"下一次發表"}還有 ${svCd(s)}。`,`<button data-a="uniGo" data-v="#/fan/core?p=survival&v=rk">看排名</button>`,chk); }   /* PICK 放在頁面裡（不再浮在下面擋舞台）；練習生看不到 */
function svPickBar(s,v){ if(svTrainee(s)||v==="pick") return ""; const L=svLeft(), fin=s.ph==="final", rk=svRank();
  return `<div class="sv6-pk ${svTheme()}"><div><b>${L?`今天還能 PICK ${L} 票`:"今天投完了"}</b><small>${L?(fin?`選出 ${svDeb()} 位出道組`:s.ph==="r2"?`剩 ${rk.length} 位，${svK2(s)} 位晉級`:`${rk.length} 位練習生，${SV_KEEP.r1} 位晉級`):"明天再來"}</small></div><button data-a="uniGo" data-v="#/fan/core?p=survival&v=${L?"pick":"rk"}">${L?"去 PICK":"看排名"}</button></div>`; }

/* ===== 11/18 等級評價：自動算，管理員不能改（粉絲現場票 60%＋練習生互評 40%）；第二輪排名保密 ===== */
const SVPR="daisuki_sv_peer", SV_GRK=["lv","th"];   /* lv＝等級評價、th＝主題曲（重新評價） */
const SV_GRQ=[.1,.2,.25,.25];                        /* A 10%、B 20%、C 25%、D 25%、其他 F */
const svPeerAll=(s,mk)=>s.demo?((ui.svPrD||{})[mk]||{}):(((S.get(SVPR,{})||{})[s.id+"|"+mk])||{});
const svPeerMine=(s,mk,me)=>svPeerAll(s,mk)[me.id];
const SV_PEERG=false;
function svGrCalc(s,mk){ const ids=[...svAlive("r1")], St=svStages("r1",mk), P=svPeerAll(s,mk), mx=Math.max(0,...St.map(svLive));
  const sc={}; ids.forEach(id=>{ const st=St.find(x=>x.tid===id), t=svById(id)||{}, real=t.real||s.demo&&st;
    const taste=(svHash(s.id+mk+"mt"+id)%1000)/1000;   /* 導師口味 */
    if(mk==="lv"&&t.real&&!s.demo&&svRgOn(s)){ const r=st&&st.kind==="rg"?st:null; sc[id]=r?.02+.98*Math.min(1,(r.score||0)/1e6)+taste*1e-4:taste*.01; return; }   /* 12/21 音遊：等級完全照分數 */
    if(mk==="lv"){ if(!t.real||s.demo&&!st){ sc[id]=.1+taste*.75; return; }   /* 11/24 虛擬練習生平均壓到中間，認真交的真人才有機會拿 A */
      /* 11/24 真人＝積極度＋導師口味：影片 > 照片、越早交越高、有寫說明／後採加分 */
      const t1=svPhT0(s), t0=t1-SV_DUR.recruit*864e5, fr=st&&st.ts?(st.ts>t1?.5:Math.min(1,Math.max(0,(st.ts-t0)/Math.max(1,t1-t0)))):1;   /* 11/24 原定開播之後（延播期間）才換的表演算中間，不算遲交 */
      sc[id]=st?(st.kind==="v"?.45:.25)+(1-fr)*.2+(st.cap?.08:0)+(st.iv?.07:0)+taste*.2:taste*.1; return; }   /* 11/24 看得出來的努力占大部分，導師口味只占兩成，不會莫名其妙 */
    /* 11/24 現場票換成 0～1：真人照真人之間的票數比（有交就有底分 .3；大家都 0 票就算中間 .5）；虛擬練習生平均也落在 .5，不會因為真人票少就被虛擬的壓過去 */
    const lvN=st?(mx>0?.3+.7*svLive(st)/mx:.5):real?0:.15+.7*(svHash(mk+"lv"+id)%100)/100;
    const R=Object.entries(P).filter(([r])=>r!==id).map(([,v])=>v[id]).filter(Boolean), avg=R.length?R.reduce((a,b)=>a+b,0)/R.length:real?(st?3:1):2.5+(svHash(mk+"pr"+id)%200)/100;
    sc[id]=.6*lvN+.4*(SV_PEERG?(avg-1)/4:taste); });   /* 11/24 重新評價不再用練習生互評：現場票 6 成＋導師 4 成 */
  if(mk!=="lv"&&s.grade&&Object.keys(s.grade).length){ /* 11/24 重新評價照 PD：從第一次的等級最多上下一級。現場票前段的升一級、後段的降一級，沒交舞台的降一級；大家都沒票就不動 */
    const G0=s.grade, G={}, sub=ids.filter(id=>St.some(x=>x.tid===id)), lvv=id=>{ const st=St.find(x=>x.tid===id); return st?svLive(st):0; }, tot=sub.reduce((a,id)=>a+lvv(id),0);
    const rk=sub.slice().sort((a,b)=>lvv(b)-lvv(a)||sc[b]-sc[a]), q=Math.max(1,Math.round(rk.length/4));
    const q30=Math.max(1,Math.round(rk.length*.3)), mid=rk.slice(q30,rk.length-q30).filter(id=>(svById(id)||{}).real), ef=id=>{ const x=St.find(y=>y.tid===id)||{}, m0=svMsList("r1").find(m=>m.k===mk)||{d:[0,8]}, T0=svPhT0(s)+m0.d[0]*864e5, T1=svPhT0(s)+m0.d[1]*864e5, fr=x.ts?Math.min(1,Math.max(0,(x.ts-T0)/Math.max(1,T1-T0))):1; return (x.kind==="v"?.45:.25)+(1-fr)*.2+(x.cap?.08:0)+(x.iv?.07:0); },
      pick=mid.length?mid.slice().sort((a,b)=>ef(b)-ef(a)||svHash(s.id+mk+"pick"+a)-svHash(s.id+mk+"pick"+b))[0]:null;   /* 導師推薦：中間那群裡「這次最用心」的一位（影片>照片、越早交、有說明、有後採訪） */
    ids.forEach(id=>{ const g0=G0[id]||"C", i0=SV_GR.indexOf(g0), t=svById(id)||{}; let d=0;
      if(t.real&&!s.demo){ if(!sub.includes(id)) d=1; else if(tot>0){ const r=rk.indexOf(id), q3=Math.max(1,Math.round(rk.length*.3)); if(r<q3&&lvv(id)>0) d=-1; else if(r>=rk.length-q3&&lvv(id)<lvv(rk[rk.length-q3-1]||rk[0])) d=1; if(d===0&&id===pick) d=-1; } }   /* 11/24 照現場票：前三成升一級、後三成降一級、中間不變、沒交降一級；中間的人裡有一位「導師特別推薦」升一級（意外感） */
      else { const r=svHash(s.id+mk+"mv"+id)%100; d=r<22?-1:r>80?1:0; }
      G[id]=SV_GR[Math.max(0,Math.min(4,i0+d))]; });
    return {G,ord:Object.keys(G).sort((a,b)=>SV_GR.indexOf(G[a])-SV_GR.indexOf(G[b])),sc}; }
  const ord=ids.slice().sort((a,b)=>sc[b]-sc[a]||svHash(a)-svHash(b)), n=ord.length, cnt=SV_GRQ.map((q,i)=>i?Math.round(n*q):Math.max(1,Math.round(n*q))), G={};
  let k=0; ord.forEach((id,i)=>{ while(k<4&&i>=cnt.slice(0,k+1).reduce((a,b)=>a+b,0)) k++; G[id]=SV_GR[k]; });
  return {G,ord,sc}; }
/* 11/24 主題曲 C 位照 PD 第二季：A 班的人裡，由練習生投出來（虛擬練習生照導師口味投） */
function svCenVote(s,G){ const A=Object.keys(G).filter(id=>G[id]==="A"); if(!A.length) return null; const P=svPeerAll(s,"cv"), cnt={};
  [...svAlive("r1")].forEach(v=>{ const mine=P[v], pick=mine?Object.keys(mine)[0]:(svById(v)||{}).real?null:A.filter(x=>x!==v)[svHash(s.id+"cv"+v)%Math.max(1,A.filter(x=>x!==v).length)]; if(pick&&A.includes(pick)) cnt[pick]=(cnt[pick]||0)+1; });
  return A.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)||svHash(a)-svHash(b))[0]; }
function svGrPub(s,k){ const {G,ord}=svGrCalc(s,k); const cen=k==="th"?svCenVote(s,s.grade||G):s.grCen;   /* 主題曲那週投完才知道 C 位 */
  return {...s,grade0:k==="th"?{...(s.grade||{})}:s.grade0||null,grade:G,grPub:{...(s.grPub||{}),[k]:Date.now()},grCen:cen}; }
/* 等級：只有公布後才看得到（示範：直接用算出來的） */
const svGrDemo=s=>{ if(s.ph==="r1"&&(svMsNow(s)||{}).k==="lv") return {};   /* 11/23 示範也照真的：等級評價任務還在進行，等級就還沒公布 */ if(!ui.svGrD) ui.svGrD=svGrCalc(s,"lv").G; return ui.svGrD; };
const SV_GRCM={A: ["這才叫準備好了。其他人看清楚，這就是標準。", "A 不是終點，主題曲沒有今天這個水準，我照樣把你拉下來。", "高音很穩，表情也沒有放掉。挑不出什麼毛病，繼續保持。", "你一上台我就知道你練過。但別得意，A 班的競爭更兇。", "說實話我本來想給 B，最後那段副歌救了你。"], B: ["實力有，可是我看不到你。你跟其他人哪裡不一樣？", "差一點就是 A。差的那一點，叫自信。", "唱得不錯，跳的時候整個人就散掉了，練。", "你很穩，但穩到我差點睡著。舞台要有記憶點。", "技術上沒問題，就是太乖了。給我一點野心。"], C: ["前三十秒很好，後面整個垮掉，體力是基本功。", "你自己覺得今天的舞台幾分？我覺得你可以更好，所以給 C。", "音準飄了至少三次，你自己有聽到嗎？", "表情管理呢？跳到一半笑場，這在正式舞台是事故。", "不上不下，是最危險的位置。你要往哪邊走自己選。"], D: ["這是準備了多久的舞台？老實說看不出來。", "選曲完全沒有考慮自己的音域，這是判斷力的問題。", "動作都記得，可是沒有一個做到位。", "太緊張了。緊張可以理解，但出道之後每天都是這種壓力。", "我看到努力了，可是努力在這裡是最基本的。"], F: ["你為什麼站在這裡？這個問題你今天回去好好想。", "這個程度不能叫舞台，叫練習室的第一天。", "基本功要從頭來。不想從頭來的話，現在就可以放棄。", "我不是要打擊你，是現在不講，之後節目會講得更難聽。", "F 班不是終點，但如果下次還是這樣，就是了。"]};
const svGrCm=(s,t,k)=>{ const st=svStages("r1",k||"lv").find(x=>x.tid===t.id), c=st&&(st.cm||[])[0]; if(c) return {n:c.n,t:c.t};
  const M=svMentors(s), g=svGrade(t), g0=(s.grade0||{})[t.id], up=g0&&g0!==g?(SV_GR.indexOf(g)<SV_GR.indexOf(g0)?"這幾天進步很多！":"這幾天狀態掉了，要調整回來。"):"";
  const sk=String(((t.sk||[])[0])||""), mm=M.find(x=>sk&&String(x.r||"").toLowerCase()===sk.toLowerCase())||M[svHash("m"+t.id)%M.length]; if(up) return {n:mm.n,t:up}; return {n:mm.n,t:svGrLine(s,t,g,mm)}; };
/* 11/24 導師評語：看導師專長（Vocal／Dance／Rap）挑「指出問題」＋「判決」兩段拼，同一班不會有兩個人拿到一樣的話；A 班中立不兇 */
const SV_CMO={Vocal:["高音一上去就破了。","氣息撐不住，每一句尾音都在掉。","音準飄了至少三次，你自己有聽到嗎？","咬字含糊，我聽不出你在唱什麼。","你一直在用喉嚨硬擠。","副歌那段完全沒有力氣。","低音還可以，一到高音就在閃躲。","你在唱，可是沒有在表達。","呼吸的位置全部錯了。","情緒是假的，我感受不到。"],
  Dance:["動作全部慢半拍。","腳步是亂的，重心一直在晃。","手的線條根本沒有延伸出去。","你在做動作，不是在跳舞。","表情管理整個放掉了。","力量只撐到前八拍，後面就沒了。","走位錯了兩次，你自己知道嗎？","動作很大，可是一點都不乾淨。","跟音樂完全沒有對上。","定點沒停住，整段看起來很散。"],
  Rap:["Flow 一直在搶拍。","咬字太黏，沒有一句聽得清楚。","氣勢有，內容是空的。","你在念稿，不是在 Rap。","節奏感是有的，可是太保守了。","詞是自己寫的嗎？我聽不出你的故事。","聲音太小，舞台上沒有存在感。","中間直接忘詞，後面全亂了。","呼吸換得太明顯，每一句都斷掉。","態度有了，實力還沒跟上。"]};
const SV_CMV={B:["有底子，但還不夠。","離 A 差一步，自己想想差在哪。","這次先給 B。","你可以更好，我知道。","B，主題曲要給我看到更多。"],
  C:["給 C，是因為還看得到一點可能性。","不上不下，是最危險的位置。","C。下次要讓我看到改變。","這個程度只能給 C。","C，自己回去看一次影片。"],
  D:["D。回去從基本功開始。","我看不到準備的痕跡，D。","D，你需要的是時間。","說實話，D 都是客氣了。","D。這樣是出不了道的。"],
  F:["F。你今天回去好好想，為什麼站在這裡。","這不是舞台，F。","我沒辦法給你更高的分數，F。","F 班不是終點，但再這樣就是了。","F。不想從頭來，現在就可以放棄。"]};
const SV_CMA=["準備得很充分。","高音很穩，表情也沒有放掉。","整體完成度很高。","台風很穩，看得出練習量。","選曲很適合自己。","動作乾淨，節奏也抓得很準。","聲音的質感很好。","自己的特色很清楚。"],
  SV_CMAV=["A。主題曲也保持這個水準。","給 A，繼續保持。","A。","這次是 A，別鬆懈。","A，期待主題曲。"];
function svGrLine(s,t,g,mm){ const G=s.demo?svGrDemo(s):s.grade||{}, same=Object.keys(G).filter(id=>G[id]===g).sort((a,b)=>svHash(a+"cm")-svHash(b+"cm")), i=Math.max(0,same.indexOf(t.id)), h=svHash(s.id+g);
  const O=g==="A"?SV_CMA:(SV_CMO[(mm.r||mm.n||"").includes("Dance")?"Dance":(mm.r||mm.n||"").includes("Rap")?"Rap":"Vocal"]), V=g==="A"?SV_CMAV:(SV_CMV[g]||SV_CMV.C);
  return O[(i+h)%O.length]+V[(Math.floor(i/O.length)+i+(h>>>4))%V.length]; }
const svGrSeenK=s=>"sv_grSeen_"+(s.demo?"demo":s.id)+"_"+(s.grade0?"th":"lv");
function svGrBn(s){ if(s.ph==="recruit"||!Object.keys(s.demo?svGrDemo(s):s.grade||{}).length) return ""; const seen=localStorage.getItem(svGrSeenK(s)), re=!!s.grade0;
  if(seen&&!s.demo) return ""; return `<button class="sv5-bn" data-a="uniGo" data-v="#/fan/core?p=survival&v=gr"><i>🎖</i><div><b>${re?"主題曲重新評價公布了":"等級評價公布了"}</b><small>導師給的 A～F 等級和評語</small></div><em>›</em></button>`; }
function svGrHtml(s){ try{ localStorage.setItem(svGrSeenK(s),"1"); }catch(e){} const G=s.demo?svGrDemo(s):s.grade||{}, all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, tr=svTrainee(s), re=!!s.grade0, my=svMine();
  const mine=tr&&G[tr.id]?(()=>{ const c=svGrCm(s,tr,re?"th":"lv"), g0=(s.grade0||{})[tr.id]; return `<section class="sv5-grme"><small>${re?"重新評價":"等級評價"}・你的等級</small><div>${g0&&g0!==G[tr.id]?`<i class="sv3-gr big g${g0}">${g0}</i><em>→</em>`:""}<i class="sv3-gr big g${G[tr.id]}">${G[tr.id]}</i></div><p><b>${esc(c.n)}</b>「${esc(c.t)}」</p></section>`; })():"";
  const cen=s.demo?svCenVote(s,G):s.grCen;
  return svHost(s,re?"主題曲重新評價的結果出來了！有人往上，也有人往下。":"等級評價的結果出來了！A 班的練習生，主題曲的歌詞最多。")+mine
    +(cen?`<section class="sv5-cen">${svTile(T(cen),"主題曲 C 位",null,!tr&&my[cen],"div")}<p>A 班的練習生裡，大家投出來的主題曲 C 位。</p></section>`:"")
    +SV_GR.map(g=>{ const L=Object.keys(G).filter(id=>G[id]===g&&svAlive().has(id)); if(!L.length) return ""; return `<div class="sv5-grh"><i class="sv3-gr g${g}">${g}</i><b>${g} 班</b><small>${L.length} 位</small></div><div class="sv5-grg">${L.map(id=>{ const t=T(id), g0=(s.grade0||{})[id], c=svGrCm(s,t,re?"th":"lv"); return `<button class="sv5-gri ${!tr&&my[id]||tr&&tr.id===id?"me":""}" data-a="uniGo" data-v="#/fan/core?p=survival&id=${id}"><span class="sv2-p">${svPh(t)}</span><b>${esc(t.name)}${g0&&g0!==g?`<em>${g0}→${g}</em>`:""}</b><small>${esc(c.n)}：${esc(c.t)}</small></button>`; }).join("")}</div>`; }).join(""); }

/* 練習生互評：匿名幫別人的舞台打 1～5 顆星，不能評自己 */
const svPeerNeed=(s,mk,me)=>Math.min(5,svStages(s.ph,mk).filter(x=>x.tid!==me.id).length);
function svPeerHtml(s){ const me=svTrainee(s), m=svMsNow(s); if(!me||!m||m.k!=="th") return `<p class="sv2-note">現在沒有要投票的任務</p>`;
  const G=s.demo?svGrDemo(s):s.grade||{}, A=Object.keys(G).filter(id=>G[id]==="A"&&id!==me.id), all=svAll(), done=svPeerMine(s,"cv",me), cur=ui.svCv||(done?Object.keys(done)[0]:"");
  return `<p class="sv5-tip">A 班的練習生裡，誰最適合站<b>主題曲 C 位</b>？匿名，一人一票，不能投自己。${done?"已經投了，還可以改。":""}</p><div class="sv5-prl">${A.map(id=>{ const t=all.find(y=>y.id===id)||{}; return `<button class="sv5-pr sv5-cv ${cur===id?"on":""}" data-a="svCvPick" data-v="${id}"><span class="sv2-p">${svPh(t)}</span><div><b>${esc(t.name||"")}</b><small>${esc(svCoName(t))}</small></div><em>${cur===id?"✓":""}</em></button>`; }).join("")||`<p class="sv2-note">A 班還沒有人</p>`}</div><button class="sv2-cta" data-a="svCvOk" ${cur?"":"disabled"}>${done?"更新":"投票"}</button>`; }

/* 第二輪：排名保密，只公開晉級線下一位（第 11 名） */
const svHid=s=>!!s&&(s.ph==="r2"||s.ph==="final"||(s.ph==="r1"&&svDaysL(s)<=3)||svX2(s));   /* 12/8 第一輪最後 3 天也保密，發表才有懸念 */   /* 照 PD101 第二季：第二輪起排名保密，只公開出道邊緣那一位；決賽前最後一週也全部保密，留到發表現場 */
const svHidN=()=>{ const s=svSeason(); return s&&s.ph==="final"?svDeb():svK2(s)+1; };
/* 12/11 照 PD101：保密期間「只公開」的那一位一公布就固定，不會跟著票數一直換。管理員打開時記下來（每一輪一次），大家都看記下來的那位 */
function svH11Fix(){ try{ const s=svReal(); if(!s||s.demo||svRehOn()||!isAdminAcct()||!svHid(s)||!["r1","r2","final"].includes(s.ph)) return; const H=s.h11||{}; if(H[s.ph]) return; const pin=({r2:"루나"})[s.ph], pt=pin&&svAll().find(t=>String(t.name||"").trim()===pin&&svAlive().has(t.id));   /* 12/11 第二輪已經公開過的是 루나：固定成她 */ const id=pt?pt.id:svRank()[svHidN()-1]; if(!id) return; S.set(SVS,{...s,h11:{...H,[s.ph]:id}}); }catch(e){} }
const svH11Id=s=>{ const H=(s&&s.h11)||{}; if(H[s.ph]) return H[s.ph]; const pin=({r2:"루나"})[s.ph], pt=pin&&svAll().find(t=>String(t.name||"").trim()===pin); return pt?pt.id:svRank()[svHidN()-1]; };
function svHidPyr(s,my,tr){ const all=svAll(), x=all.find(t=>t.id===svH11Id(s));
  const q=(id,i)=>`<div class="sv2-t"><span class="sv3-av"><span class="sv2-p"><i class="sv2-sil"></i></span></span><b>？</b><span>？</span></div>`;
  return `<section class="sv5-pyr"><h4>排名保密中・${s.ph==="final"?"出道發表":"第二次排名發表"}才揭曉</h4>${svPyr(Array.from({length:s.ph==="final"?svDeb():svK2(s)},(v,i)=>i),q)}${x?`<div class="sv5-h11"><small>只公開</small>${svTile(x,`${svHidN()}位`,null,!tr&&my[x.id]||tr&&tr.id===x.id)}<small>${s.ph==="final"?`出道是前 ${svDeb()} 位`:`晉級是前 ${svK2(s)} 位`}</small></div>`:""}</section>`; }

/* 點進去的頁面 */
function svRkList(s,pick){ const sc=svScores(), rk=svRank(), all=svAll(), B=ui.svB||{}, tr=svTrainee(s), cut=s.ph==="r1"?SV_KEEP.r1:s.ph==="r2"?svK2(s):svDeb(), T=id=>all.find(x=>x.id===id)||{id};
  const hid=svHid(s), h11=svH11Id(s), row=(id,i)=>{ const x=T(id), c=B[id]||0; if(hid) i=id===h11?svHidN()-1:-1; return `<div class="sv2-row ${tr&&tr.id===id?"me":""}" data-a="uniGo" data-v="#/fan/core?p=survival&id=${id}"><span class="sv2-rk">${i<0?"？":i+1+"位"}</span><span class="sv2-av">${svPh(x)}</span><div class="sv2-nm"><b>${esc(x.name)}${svGrB(x,"ln")}</b><small>${esc(x.co||"個人練習生")}${i<0?"":`・${fmt(sc[id]||0)} 票`}</small></div>${tr||!pick?"":`<button class="sv2-pk ${c?"on":svLeft()<=0?"off":""}" data-a="svPick" data-v="${id}">${c?`已選 ${c}`:"PICK"}</button>`}</div>`; };
  return (pick&&!tr?`<p class="sv5-tip">今天還能投 <b>${svLeft()}</b> 票。按 PICK 選人，選好按下面的「送出」才算。</p>`:"")
    +(hid?`<p class="sv5-tip">${s.ph==="final"?"決賽排名保密":"第二輪排名保密"}，照名字排。只公開第 ${svHidN()} 名，${s.ph==="final"?"出道發表":"第二次排名發表"}才揭曉。</p><div class="sv3-rl">${rk.slice().sort((a,b)=>String(T(a).name).localeCompare(String(T(b).name))).map(row).join("")}</div>`:"")
    +(hid?"":`<div class="sv3-rl">${rk.slice(0,cut).map(row).join("")}</div>`
    +(rk.length>cut?`<div class="sv2-sh out"><b>${s.ph==="final"?"出道組以外":"淘汰邊緣"}</b><i>${cut+1} 位以下</i></div><div class="sv3-rl">${rk.slice(cut).map((id,i)=>row(id,i+cut)).join("")}</div>`:"")); }

/* 11/24 「怎麼玩」照每一輪、每個任務換內容（練習生／國民製作人各一版；規則只用暗示，不寫後台算法） */
function svHowInfo(s,tr){ const ph=s.ph, m=svMsNow(s), k=m&&m.k, P=t=>`<p>${t}</p>`, B=(b,t)=>P(`<b>${b}</b>：${t}`), keep=ph==="r1"?SV_KEEP.r1:svK2(s), out=[];
  if(tr){
    if(ph==="recruit"&&svRgOn(svSeason())) out.push(P("歡迎來到《PRODUCE DAY》！先選好座位，接著在導師面前玩一次音遊。"),B("等級評價（音遊）","跟著歌的節奏，音符掉到線上時點那一軌，長的音符要按住。開播當天，導師照分數公布 A～F 的等級。"),B("只有一次","按開始後就算用掉了，中途離開也照離開前的分數算。報名資料截止前都可以改。"));
    else if(ph==="recruit") out.push(P("歡迎來到《PRODUCE DAY》！先選好座位，接著在導師面前表演。"),B("等級評價","開播當天，導師會給你 A～F 的等級。導師看的不只是表演，也看你準備得多用心。"),B("換表演","截止前表演和報名資料都可以換。"));
    else if(ph==="r1"&&(k==="th"||k==="lv")) out.push(P("等級出來了！這週照班級練主題曲。"),B("交舞台","期限內交出主題曲練習（影片或照片＋說明），期限內都能換。沒交的人，就等於離開這個舞台。"),B("主題曲 C 位","A 班的練習生裡，大家一起投出誰最適合站 C 位。"),B("主題曲重新評價","只要這次特別用心，還是有機會被導師拉上去。"),B("後採訪","交舞台時寫下想說的話，節目裡會播出來。"));
    else if(ph==="r1") out.push(P("第一輪的最後一關：組別對決。"),B("交舞台","App 已經幫大家分好 A、B 兩組，交舞台時會自動帶入。兩組唱同一首歌，國民製作人的現場票決定哪一組贏。"),B("第一次排名發表",`這一輪結束時發表，前 ${SV_KEEP.r1} 位才能繼續。先把被叫到名字時要說的感言寫好。`));
    else if(ph==="r2"&&k==="po") out.push(P("第二輪開始！這週是 Position 評價。"),B("選位置","交舞台時，從 Vocal、Dance、Rap 選一個最能讓你發光的位置。每個位置有人數上限，滿了就選別的。"),B("跟誰比","同一個位置的人互相比。Vocal 的現場票第 1 名、Dance 的第 1 名、Rap 的第 1 名，各拿一份加分票。其他人沒有加分，但 PICK 票照樣算。"),B("排名保密","從這一輪開始，排名不再全部公開。結果，留到發表那天。"),B("第二次排名發表",`這一週結束時發表，前 ${svK2(s)} 位才能進決賽。感言先寫好。`));
    else if(ph==="r2"&&0) out.push(P("這週是概念評價，每一組都要表演一首全新的歌。"),B("交舞台","App 已經分好 A、B 兩組，交舞台時會自動帶入，讓國民製作人看到不一樣的你。"),B("第二次排名發表",`這一輪結束時發表，前 ${svK2(s)} 位才能進決賽。感言先寫好。`));
    else if(ph==="final") out.push(P("最後的舞台：出道評價。"),B("交舞台","App 把剩下的人分成 A、B 兩組，各表演一首決賽曲，組別自動帶入。"),B("出道組發表",`前 ${svDeb()} 位出道。被叫到名字時要說的話，先寫好。`));
    else out.push(P("恭喜出道組誕生！接下來準備出道：一起決定團名、隊長和出道曲。"));
    if(ph!=="recruit"&&ph!=="prep") out.push(B("SNS","節目播出期間，個人帳號暫停使用，想發文就用節目的官方帳號。"),P("比賽期間不能 PICK、也不能投現場票，專心準備就好！"));
    return out.join(""); }
  if(ph==="recruit") out.push(P("《PRODUCE DAY》練習生招募中！開播後，你就是決定出道組的國民製作人。"),B("開播","每集晚上六點首播。準時守著首播，就能看到 LIVE。"));
  else if(ph==="r1"&&(k==="th"||k==="lv")) out.push(P("第一集播完了！等級出來了，這週是主題曲。"),B("PICK",`每天可以 PICK ${svCap()} 票，選好按「送出」才算。`),B("現場票","看完主題曲舞台，投一張現場票給最喜歡的。你的現場票，也會影響她們的重新評價。"));
  else if(ph==="r1") out.push(P("這週是組別對決：兩組唱同一首歌。"),B("PICK",`每天可以 PICK ${svCap()} 票。`),B("現場票","投給最喜歡的舞台，現場票高的那組會拿到加分。"),B("第一次排名發表",`這一輪結束時發表，前 ${SV_KEEP.r1} 位晉級。`));
  else if(ph==="r2") out.push(P(k==="po"?"第二輪開始！這週是 Position 評價：Vocal、Dance、Rap。":"這週是概念評價：每組一首全新的歌。"),B("PICK",`每天可以 PICK ${svCap()} 票。`),B("現場票",k==="po"?"投一張給最喜歡的舞台。Vocal、Dance、Rap 分開比，各自現場票第 1 名的人拿加分票。":"每個任務投一張給最喜歡的舞台，前三名會拿到加分票。"),B("排名保密",`從這一輪開始，排名不再全部公開，只公開第 ${svK2(s)+1} 名。誰會留下來，發表那天才知道。`));
  else if(ph==="final") out.push(P("終於到決賽了。"),B("PICK",`每天 ${svCap()} 票，請慎重。`),B("出道組發表",`前 ${svDeb()} 位出道。最後一個位置，就交給國民製作人了。`));
  else out.push(P("出道組誕生了！謝謝國民製作人一路陪到最後。"));
  if(ph!=="recruit"&&ph!=="prep") out.push(B("看節目","每集晚上六點首播，準時守著就能看到 LIVE。"),B("官方 SNS","produceday.official 會放上每一位的舞台，多去看看、按個讚，也會變成她們的票。"));
  return out.join(""); }
function svHowHtml(s){ const li=L=>`<ol class="sv5-rule">${L.map(x=>`<li>${x}</li>`).join("")}</ol>`, tr=svVoting()&&svTrainee(s);
  if(s.ph==="recruit") return li(["想當練習生的人按「報名」：填名字、生日、照片，選一個座位。1 號在最頂端，先選先贏；1 號有人坐了也可以挑戰（要另外選一個備用座位）。",
    "招募結束就開播，誰報名了要等開播才公開。",
    `開播後分三輪：第一輪留 ${SV_KEEP.r1} 位、第二次排名發表後進入決賽、決賽選出 ${svDeb()} 位出道組。`,
    "國民製作人每天可以 PICK（第一、二輪每天 3 票，決賽每天 1 票）。",
    `出道組會以限定團體活動一年半。`]);
  const M=svMsList(s.ph);
  return `<div class="pg-info sv5-howi">${svHowInfo(s,tr)}</div>`
    +`<div class="sv5-sh">這一輪的任務</div><div class="sv4-ml">${M.map(x=>`<span class="${svMsSt(s,x)==="進行中"?"on":svMsSt(s,x)==="已結束"?"end":""}"><b>${esc(x.t)}</b><small>${svMsWhen(s,x)}・${svMsSt(s,x)}</small></span>`).join("")}</div>`; }
function svSubHtml(s,v){ const t={pick:"PICK 練習生",rk:"全部排名",st:"任務舞台",tm:"兩隊對決",how:"怎麼玩？",gr:s.grade0?"主題曲重新評價":"等級評價",peer:"投主題曲 C 位",c1:s.ph==="r1"&&svC1(s).done?"1 分鐘 PR":"1 號位對決"}[v];
  if(!t) return ""; if(v==="c1"&&s.ph!=="r1") return ""; if(["pick","rk","st","c1","gr","peer","tm"].includes(v)&&!svVoting()) return "";
  return svBack5(t)+(v==="gr"?svGrHtml(s):v==="peer"?svPeerHtml(s):v==="pick"||v==="rk"?svRkList(s,v==="pick"):v==="st"?svStageHtml(s):v==="tm"?svTmHtml(s):v==="c1"?svC1Html(s):svHowHtml(s)); }

/* 節目結束（粉絲、落選的人） */
function svEndHtml(s){ const all=svAll(), D=s.debut||[], T=id=>all.find(x=>x.id===id)||{id,name:"?"};
  return `<div class="sv5-end"><small>${s.g==="b"?"男團":"女團"}第 ${s.no||1} 季</small><h2>節目結束</h2></div>`
    +svPyr5(`出道組 ${D.length} 位`,D,(id,i)=>svTile(T(id),i?`${i+1}位`:"C位",null,0,"div"))
    +svHost(s,"謝謝國民製作人一路陪伴！這一季的節目到這裡結束了，出道那天，我們舞台上見！"); }
/* 出道組：一次只說一件事 */
/* 12/25 她：出道組被邀請上綜藝 → 出道準備頁最上面直接有入口（他們還是粉絲帳號、沒有 FOC，不放這裡會找不到） */
function svVsInvite(){ try{ if(typeof vsSvId!=="function") return ""; const m=vsSvId(myEmail()), L=vsAll().map(vsCheck).filter(e=>e&&e.st==="on"&&e.mids.includes(m)); if(!L.length) return "";
  const e=L.find(x=>vsNeed(x,m))||L[0], need=vsNeed(e,m), more=L.length>1?`（還有 ${L.length-1} 集）`:"";
  return svCard5("綜藝邀請",`${esc(VSHOW[e.show].name)}・${need?"輪到你":"錄影中"}${more}`,need?"你被邀請上綜藝了！輪到你了，點進去開始錄影。":"你被邀請上綜藝了！現在輪到別人，輪到你會通知你。",`<button data-a="uniGo" data-v="#/fan/core?p=show&id=${e.id}">${need?"進入錄影":"去看看"}</button>`); }catch(er){ return ""; } }
function svPrepTodo(s){ const sr=svSentRec(s), le=svIsLeader(s)||svPrepAll(s); if(sr) return svCard5("已經送出","等管理員核准",`${le?"核准之前還可以改，改完按儲存，管理員會看到最新的。":"核准之前，隊長還可以改內容。"}${sr.edited&&sr.edBy?`<br>${esc(sr.edBy)} ${ago(sr.edited)}改過`:""}`,`<button data-a="svDebutApply">${le?"修改出道申請":"看出道申請"}</button>`);
  const me=svMe(s), P=svPrep(), ld=P.leader, lead=ld===me.id, f=P.draft||{}, ck=P.draft?dbCheck(f):[], miss=ck.find(x=>!x[1]), openLead=(P.polls||[]).some(p=>p.lead&&!p.closed);
  if(!ld) return svCard5("你們現在要做的事","選隊長",openLead?"隊長選舉投票中。大家都投完，由開投票的人按「結束投票」，票最多的人當隊長。":"開一個「隊長選舉」匿名投票，票最多的人當隊長。隊長負責填出道申請。",openLead?"":`<button data-a="svPvNew" data-v="lead">開隊長選舉</button>`);
  if(!P.draft) return svCard5("你們現在要做的事","打開出道申請",lead?"你是隊長！打開出道申請開始填：出道曲、MV、宣傳排程…都在裡面。":"等隊長打開出道申請。有想法就在下面聊天室說，或開匿名投票。",`<button data-a="svDebutApply">${lead?"打開出道申請":"看出道申請"}</button>`);
  if(miss) return svCard5("你們現在要做的事",`填「${esc(miss[0])}」`,lead?"填好按儲存，大家都看得到進度。意見不一樣就先開匿名投票。":"請隊長填。想先討論就在聊天室說，或開匿名投票。",`<div class="sv5-2b"><button data-a="svDebutApply">${lead?"去填":"看出道申請"}</button><button class="gh" data-a="svPvNew">開投票</button></div>`);
  return svCard5("你們現在要做的事","正式送出出道申請",lead?"全部都填好了！確認沒問題就按「正式送出」，送出後到核准前，你還可以改。":"全部都填好了，等隊長按「正式送出」。",`<button data-a="svDebutApply">${lead?"去送出":"看出道申請"}</button>`); }
function svAfterHtml(s){ const D=s.debut||[], me=svMyEntry(), win=s.demo||me&&D.includes(me.id), db=s.demo?null:getDebut().find(x=>x.sv===s.id&&x.status!=="gone");
  const adm=!svIsPrepMember(s)&&!s.demo&&s.ph==="prep"&&isAdminAcct();   /* 12/22 管理員也要看得到出道組的討論（用主持人身分回） */
  if(!svIsPrepMember(s)&&!adm) return svEndHtml(s);   /* 粉絲、落選的人、已經送出出道申請的出道組：節目結束了 */
  const P=svPrep(), all=svAll(), ck=P.draft?dbCheck(P.draft):[], ld=P.leader&&svMemOf(P.leader,id=>all.find(x=>x.id===id)||{id,name:"?"});
  if(adm) return svSt5("管理員・出道組的準備",`出道 <b>還有 ${svDaysL(s)} 天</b>`)
    +`<div class="sv-adms"><span>隊長 <b>${ld?esc(ld.name):"未定"}</b></span><span>出道申請 <b>${ck.length?`${ck.filter(x=>x[1]).length}／${ck.length}`:"未開始"}</b></span></div>`
    +svChatHtml(s,true)
    +`<details class="sv-admd" data-k="ws"${(ui.svAdmO||{}).ws?" open":""}><summary>出道組工作區（成員・申請內容・投票）</summary>${svPrepAdmHtml(s)}</details>`
    +`<details class="sv-admd" data-k="end"${(ui.svAdmO||{}).end?" open":""}><summary>粉絲看到的「節目結束」畫面</summary>${svEndHtml(s)}</details>`;
  /* 12/22 版面整理：倒數一行＋三步驟＋現在要做的事＋成員一排＋大聊天室＋申請進度／投票 */
  const stp=svSentRec(s)?3:!P.leader?0:!P.draft||ck.some(x=>!x[1])?1:2, nOk=ck.filter(x=>x[1]).length;
  return svSt5("出道準備・只有出道組看得到",`出道 <b>還有 ${svCd(s)}</b>`)
    +`<ol class="sv7-stp">${[["選隊長",ld?esc(ld.name):""],["填出道申請",ck.length?`${nOk}／${ck.length}`:""],["正式送出",svSentRec(s)?"等核准":""]].map(([t,v],i)=>`<li class="${i<stp?"s-ok":i===stp?"s-cur":""}"><i>${i<stp?"✓":i+1}</i><b>${t}</b>${v?`<small>${v}</small>`:""}</li>`).join("")}</ol>`
    +(db&&db.status==="no"?`<p class="sv2-note">出道申請沒有通過，可以修改後重新送出</p>`:"")
    +(win?svVsInvite():"")+svPrepTodo(s)+(win?svMemRow(s):"")+svChatHtml(s)+(win?svPrepHtml(s):""); }
/* 出道組成員：一排頭像，隊長有皇冠，自己的可以編輯（隊長可以編輯大家） */
function svMemRow(s){ const me=svMe(s), D=s.debut||[], P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id,name:"?"}, lead=me&&P.leader===me.id;
  return `<section class="sv7-mr"><div class="sv7-mh"><b>出道組 ${D.length} 位</b><small>點自己可以改定位</small></div><div class="sv7-ml">${D.map(id=>{ const x=svMemOf(id,T), mine=me&&id===me.id, ed=mine||lead; return `<${ed?`button data-a="svMemEd" data-v="${id}"`:"div"} class="sv7-m ${mine?"me":""}"><span class="sv2-p">${svPh(x)}${id===P.leader?`<em>隊長</em>`:""}</span><b>${esc(x.name)}</b><small>${esc(x.pos||"定位未定")}</small>${ed?`<u>編輯</u>`:""}</${ed?"button":"div"}>`; }).join("")}</div></section>`; }
function svProfile(id){ const s=svSeason(), x=svById(id); if(!x) return `<main class="page"><p class="me-none">找不到這位練習生</p></main>`;
  const sc=svScores(), rk=svRank(), r=rk.indexOf(id)+1, my=svMine()[id]||0, alive=svAlive().has(id), c=(ui.svB||{})[id]||0;
  return `<main class="page sv2 ${svTheme()}"><section class="sv2-prof"><div class="sv2-pp">${svPh(x)}</div>${r&&svVoting()&&!svHid(s)?`<span class="sv2-no">${pad(r)}</span>`:""}<div class="sv2-pn">${svGrade(x)?`<i class="sv3-gr big g${svGrade(x)}">${svGrade(x)}</i>`:""}<small>${esc(x.co||"個人練習生")}</small><b>${esc(x.name)}</b></div></section>
    ${svVoting()?svBar([[alive?(svHid(s)?"？":fmt(sc[id]||0)):"—","這一輪票數"],[alive&&r?(svHid(s)?"保密":r+"位"):"淘汰","目前順位"],[my,"我的 PICK"]]):""}
    ${x.seat?`<p class="sv2-note">選秀第一天坐在 ${x.seat} 號位</p>`:""}
    ${x.ps||x.intro?`<div class="sv2-sh"><b>個性</b></div><p class="sv3-intro">${esc(x.ps||x.intro)}</p>`:""}${(x.sk||[]).length?`<div class="sv2-sh"><b>擅長</b></div><div class="sv3-sk">${x.sk.map(k=>`<span>${esc(k)}</span>`).join("")}</div>`:""}
    ${x.msg?`<div class="sv2-sh"><b>想對國民製作人說的話</b></div><p class="sv3-intro">${esc(x.msg)}</p>`:""}
    ${[["r1","第一次排名發表"],["r2","第二次排名發表"],["final","出道感言"]].filter(([k])=>(s.ann||{})[k]&&((s.keep||{})[k]||[]).concat(k==="final"?s.debut||[]:[]).includes(id)&&svSpeech(x,k)).map(([k,l])=>`<div class="sv2-sh"><b>${l}</b></div><p class="sv3-intro">「${esc(svSpeech(x,k))}」</p>`).join("")}
    ${svVoting()&&alive?`${svTrainee(svSeason())?"":`<button class="sv2-cta" data-a="svPick" data-v="${id}" ${svLeft()-Object.values(ui.svB||{}).reduce((a,b)=>a+b,0)>0?"":"disabled"}>${c?`已選 ${c} 票・再 PICK 一次`:`PICK ${esc(x.name)}`}</button>`}`:""}</main>${svVoting()?svBasketHtml():""}`; }

/* ---------- 報名表（名字、生日、公司、照片、自我介紹） ---------- */
/* 報名頁：點座位、挑戰、擅長只換那一塊，不整頁重畫 */
const svfSeatHtml=f=>`${f.ch1?`<p class="svf-ch1">你要挑戰 1 號位！開播後前 2 天由國民製作人投票，決定誰坐 1 號位，坐上的人有 1 分鐘 PR 時間。請再選一個<b>備用座位</b>，沒搶到就坐那裡。</p>`:""}${svSeatHtml(svSeats(),myEmail(),f.seat)}`;
const svfSeatUp=()=>{ const el=document.getElementById("svfSeat"); if(el) el.innerHTML=svfSeatHtml(ui.svF); else svApplyForm(); };
function svApplyForm(){ const e=(svPreOn(svReal())?svMyPre():svMyEntry())||{}, f=ui.svF||(ui.svF={name:e.name||"",bd:e.bd||"",photo:e.photo||"",seat:e.seat||0,ch1:e.ch1||0,ps:e.ps||e.intro||"",sk:[...(e.sk||[])],msg:e.msg||""}), s=svSeason()||{}, co=s.demo?"":svCoOf(myEmail());
  setLayer(`<div class="tiei svf sv2 ${svTheme()}"><header class="tiei-top"><button class="icon-btn" data-a="tCloseLayer" aria-label="關閉">${I.back}</button><b>${e.id?"修改報名資料":"練習生報名"}</b><span class="sh-sp"></span></header><div class="tiei-body">
    <section class="sv2-pyr svf-hd"><div class="sv2-rib"><span>PRODUCE DAY</span><span>${s.g==="b"?"男團":"女團"}第 ${s.no||1} 季・練習生報名</span></div>
      <div class="sv2-rows"><div class="sv2-r"><button class="sv2-t svf-ph ${f.photo?"me":""}" data-a="svPhoto" aria-label="大頭照"><span class="sv2-p">${f.photo?`<img src="${esc(f.photo)}" alt="">`:`<i class="sv2-sil"></i>`}</span><b>${f.photo?"換照片":"＋ 大頭照"}</b><span>${esc(f.name)||"？"}</span></button></div></div><div class="sv2-foot">《PICK ME》</div></section>
    <label class="svf-l">名字</label><input id="svName" class="svf-in" maxlength="16" placeholder="選上就用這個名字出道" value="${esc(f.name)}">
    <label class="svf-l">生日 <em>2013 年（含）以前出生才能報名</em></label><input id="svBd" class="svf-in" type="date" max="2013-12-31" value="${esc(f.bd)}">
    <label class="svf-l">公司</label><p class="svf-co">${esc(co||"個人練習生")}</p>
    <label class="svf-l">選座位 <em>1 號在最頂端，先選先贏</em></label><div id="svfSeat">${svfSeatHtml(f)}</div>
    <label class="svf-l">個性</label><textarea id="svPs" class="svf-in" rows="3" maxlength="200" placeholder="例：慢熟，熟了之後很吵">${esc(f.ps)}</textarea>
    <label class="svf-l">擅長 <em>可以選很多個</em></label><div class="chips wrap co-chips">${SV_SK.map(k=>`<button class="chip ${f.sk.includes(k)?"on":""}" data-a="svSk" data-v="${k}">${k}</button>`).join("")}</div>
    <label class="svf-l">想對國民製作人說的話</label><textarea id="svMsg" class="svf-in" rows="3" maxlength="200" placeholder="輸入文字">${esc(f.msg)}</textarea>
    <button class="sv2-cta" data-a="svApplyOk">${e.id?"儲存":"送出報名"}</button>${e.id?`<button class="svf-quit" data-a="svQuit">取消報名</button>`:""}</div></div>`); }
const svKeep=()=>{ const f=ui.svF; if(!f) return; const v=id=>(document.getElementById(id)||{}).value; [["name","svName"],["bd","svBd"],["ps","svPs"],["msg","svMsg"]].forEach(([k,id])=>{ const x=v(id); if(x!=null) f[k]=x.trim(); }); };
/* 感言：每一輪發表前寫好，被叫到名字時顯示 */
function svSpeakForm(){ const s=svSeason(), me=svMyEntry(); if(!s||!me) return; const l=s.ph==="final"?"出道感言":s.ph==="r1"?"第一次排名發表的感言":"第二次排名發表的感言";
  tieModal(l,`<p class="fy-info">發表時叫到你的名字，就會出現這段話${s.ph==="final"?"（沒出道的話不會公開）":""}。</p><textarea id="svSp" class="a-nick-in dbx-ta" rows="4" maxlength="120" placeholder="輸入文字">${esc((me.sp||{})[s.ph]||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svSpeakOk">儲存</button>`); }

/* ---------- 管理員（FOC → 選秀） ---------- */
function svGrAdm(s){ const P=s.grPub||{}, nx=SV_GRK.find(k=>!P[k]); const prev=nx?svGrCalc(s,nx).G:null, cnt=prev?SV_GR.map(g=>`${g} ${Object.values(prev).filter(x=>x===g).length}`).join("・"):"";
  return `<div class="sv5-adm"><b>等級評價（自動算，不能手動改）</b><p class="ae-tip">等級評價：導師看報名時交的表演（有交的人分數高），開播當天公布。主題曲重新評價：粉絲現場票 6 成＋練習生互評 4 成。照名次給 A 10%・B 20%・C 25%・D 25%・F 20%。任務期限到了會自動公布；導師評語在「舞台」點開寫，沒寫就用預設的。</p>
    ${SV_GRK.map(k=>`<p class="ae-tip">${k==="lv"?"等級評價":"主題曲重新評價"}：${P[k]?`已公布（${new Date(P[k]).toLocaleString()}）`:"還沒公布"}</p>`).join("")}
    ${nx&&(nx==="lv"||P.lv)?`<p class="ae-tip">現在算的話：${cnt}</p><button class="btn btn-soft" data-a="svGrPubNow" data-v="${nx}">現在就公布${nx==="lv"?"等級評價":"重新評價"}</button>`:""}</div>`; }
/* 12/21 後台選秀頁重排：上面一張狀態卡（第幾季、現在哪一輪、什麼時候自動公布、一顆主要按鈕），下面分四頁：進行中／排名／練習生／設定 */
function svAdminHtml(){ const s=svSeason(), E=svEntries(), open=!!S.get(K.svOpen,false), tab=["now","rank","ppl","set"].includes(ui.svAt)?ui.svAt:"now";
  const npcN=g=>Object.keys(S.get(SVNP,{})||{}).filter(k=>k[0]===(g==="b"?"m":"n")).length;
  const row=(t,sub,btn)=>`<div class="sva-row"><div><b>${t}</b>${sub?`<small>${sub}</small>`:""}</div>${btn}</div>`;
  const uni=row("選秀宇宙",open?"粉絲看得到選秀":"粉絲看不到選秀",`<button class="sva-sw ${open?"on":""}" data-a="svToggle" aria-label="開放選秀宇宙"><i></i></button>`)+row("用粉絲的畫面看","切到粉絲端看選秀長怎樣",`<button class="sva-b" data-a="svPreview">預覽</button>`)+row("選秀示範","用假資料看每一輪的畫面，只在你的手機",`<button class="sva-b" data-a="svDemoGo">打開</button>`);
  if(!s||s.ph==="done") return `<section class="sva-hero ${svTheme()}"><small>SURVIVAL PROJECT</small><h2>${s?"上一季已經出道":"還沒有進行中的選秀"}</h2><p>開一季新的：先招募 1 週，真人不到 ${SV_MIN} 位會自動延長。</p><div class="sva-2"><button class="sva-go" data-a="svNew" data-v="g">開新一季（女團）</button><button class="sva-go gh" data-a="svNew" data-v="b">開新一季（男團）</button></div></section>
    <div class="sva-h">下一季</div>${svRgAdm(s)}<section class="card studio sva-card">${row("虛擬練習生照片（女）",`${npcN("g")}／${SV_N}`,`<button class="sva-b" data-a="svNpcPh" data-v="g">上傳</button>`)}${row("虛擬練習生照片（男）",`${npcN("b")}／${SV_N}`,`<button class="sva-b" data-a="svNpcPh" data-v="b">上傳</button>`)}</section>
    <div class="sva-h">選秀宇宙</div><section class="card studio sva-card">${uni}</section>`;
  const PH=["recruit","r1","r2","final","prep"], pi=PH.indexOf(s.ph), md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
  const hero=`<section class="sva-hero ${svTheme()}"><div class="sva-ht"><small>${s.g==="g"?"女團":"男團"}・第 ${s.no||1} 季</small><span class="sva-pill ${open?"on":""}">${open?"粉絲看得到":"粉絲看不到"}</span></div>
    <h2>${SV_PH[s.ph]}</h2><p>${s.ph==="prep"?(s.prepTo?`出道準備到 ${md(s.prepTo)}`:`出道準備 ${s.prepW||3} 週`):s.end?`${md(s.end)} ${s.ph==="recruit"?"結束招募":"自動公布"}・還有 ${svCd(s)}`:""}${s.ext?`・招募已延長 ${s.ext} 次（真人 ${E.length}／至少 ${SV_MIN}）`:""}</p>
    <ol class="sva-st">${PH.map((p,k)=>`<li class="${k<pi?"ok":k===pi?"on":""}"><i></i><span>${{recruit:"招募",r1:"第一輪",r2:"第二輪",final:"決賽",prep:"出道準備"}[p]}</span></li>`).join("")}</ol>
    ${s.ph!=="prep"?`<button class="sva-go" data-a="svNext">現在就${s.ph==="recruit"?"結束招募":"公布"}</button>`:`<button class="sva-go" data-a="svDone">出道完成，結束這一季</button>`}</section>`;
  const tabs=`<div class="sva-tabs">${[["now","進行中"],["rank","排名"],["ppl",`練習生 ${E.length}`],["set","設定"]].map(([k,l])=>`<button class="${tab===k?"on":""}" data-a="svAt" data-v="${k}">${l}</button>`).join("")}</div>`;
  let body="";
  if(tab==="now"){ const ms=svMsList(s.ph);
    body=(ms.length?`<section class="card studio sva-card"><b class="sva-ct">這一輪的任務</b><div class="sva-ms">${ms.map(m=>{ const st=svMsSt(s,m); return `<div class="${st==="進行中"?"on":""}"><b>${esc(m.t)}</b><small>第 ${m.d[0]+1}～${m.d[1]} 天・${esc(st)}</small></div>`; }).join("")}</div><p class="ae-tip">現場票前三名在任務截止後，加「真人平均票數」的 30%／20%／10%；舞台點開可以寫導師評語。</p></section>`:"")
      +(()=>{ const A=svFcAdm(s); if(!A) return ""; const sg=svSong(s,A.ph,A.m.k), FL=svFcList(s); return `<section class="card studio sva-card"><b class="sva-ct">${A.m.song?"決賽曲":"主題曲"}・${esc(A.m.t)}</b>${FL.length>1?`<div class="chips wrap co-chips">${FL.map(x=>`<button class="chip ${x.ph+x.m.k===A.ph+A.m.k?"on":""}" data-a="svFcPick" data-v="${x.ph+x.m.k}">${SV_PH[x.ph]}・${esc(x.m.t)}${svSong(s,x.ph,x.m.k)?" ✓":""}</button>`).join("")}</div>`:""}<p class="ae-tip">${A.m.song?"每個人用這首歌交個人舞台。":"練習生照這首歌分組對決。"}</p><div class="svfc-ab"><label><span class="fs-f-lab">歌手</span><input id="svFcArt" class="a-nick-in" maxlength="40" placeholder="輸入歌手" value="${esc(sg&&sg.art||"")}"></label><label><span class="fs-f-lab">歌名</span><input id="svFcSong" class="a-nick-in" maxlength="40" placeholder="輸入歌名" value="${esc(sg&&sg.name||"")}"></label></div>${A.m.fc?`<div class="svfc-ab"><label><span class="fs-f-lab">A ${svFcW(A.m.k).u}名字</span><input id="svFcA" class="a-nick-in" maxlength="20" placeholder="${esc(svTmAuto(s,A.ph,A.m.k,"A 組"))}" value="${esc(((s.tn||{})[A.ph+A.m.k]||{})["A 組"]||"")}"></label><label><span class="fs-f-lab">B ${svFcW(A.m.k).u}名字</span><input id="svFcB" class="a-nick-in" maxlength="20" placeholder="${esc(svTmAuto(s,A.ph,A.m.k,"B 組"))}" value="${esc(((s.tn||{})[A.ph+A.m.k]||{})["B 組"]||"")}"></label></div>`:""}<button class="sva-save" data-a="svFcSave">儲存</button></section>`; })()
      +(s.ph==="r1"?`<section class="card studio sva-card">${svGrAdm(s)}${!s.demo&&!((s.grPub||{}).th)?`<p class="ae-tip">練習生補寫後採訪之後，可以用最新的資料重新分班。</p><button class="sva-save" data-a="svGrRe">重新計算等級評價</button>`:""}</section>`:"")
      +(svPreOn(s)?svPreAdm(s):"")
      +(s.ph==="recruit"&&svRgOn(s)?svRgAdm(s):"");
    if(!body) body=`<section class="card studio sva-card"><p class="ae-tip">這一輪沒有要設定的東西。</p></section>`; }
  if(tab==="rank"){ if(!svVoting()) body=`<section class="card studio sva-card"><p class="ae-tip">投票期間（第一輪、第二輪、決賽）才有排名。</p></section>`;
    else { const rk=svRank(), sc=svScores(), all=svAll(); body=`<section class="card studio sva-card sva-list">${rk.map((id,i)=>{ const x=all.find(t=>t.id===id)||{}; return `<div class="sva-r"><span class="sva-n ${i<3?"top":""}">${i+1}</span><div class="sva-nm"><b>${esc(x.name)}${x.real?"":"<em>虛擬</em>"}</b><small>${fmt(sc[id]||0)} 票</small></div><i class="sv3-gr g${svGrade(x)}">${svGrade(x)||"－"}</i><button class="sva-b sm" data-a="svBonus" data-v="${id}">加分</button></div>`; }).join("")}</section>`; } }
  if(tab==="ppl"){ const dr=s.ph==="r1"||s.ph==="r2";
    body=E.length?`<section class="card studio sva-card sva-list">${E.map(e=>`<div class="sva-r"><div class="sva-nm"><b>${esc(e.name)}</b><small>${esc(acctUser(e.email))}・${esc(e.co||"個人練習生")}</small></div>${dr?`<button class="sva-b sm" data-a="svDrop" data-v="${e.id}">${((s.drop||{})[s.ph]||[]).includes(e.id)?"取消排最後":"排到最後"}</button>`:""}<button class="sva-b sm dg" data-a="svKick" data-v="${e.id}">移除</button></div>`).join("")}</section>${dr?`<p class="ae-tip sva-note">「排到最後」：這一輪她會排在所有人後面（只有管理員看得到），發表時就會被淘汰；可以隨時取消。</p>`:""}`:`<section class="card studio sva-card"><p class="ae-tip">還沒有人報名。</p></section>`; }
  if(tab==="ppl"&&svPreOn(s)) body+=svPreAdm(s);
  if(tab==="set") body=`<section class="card studio sva-card">${uni}</section>
    <div class="sva-h">這一季</div><section class="card studio sva-card">${row("主持人・導師","名字和照片",`<button class="sva-b" data-a="svCast">設定</button>`)}${row("虛擬練習生照片",`${npcN(s.g)}／${SV_N}`,`<button class="sva-b" data-a="svNpcPh" data-v="${s.g==="b"?"b":"g"}">上傳</button>`)}${row("出道準備",s.prepTo?`到 ${md(s.prepTo)}`:`${s.prepW||3} 週`,`<button class="sva-b" data-a="svPrepW">改</button>`)}</section>
    <div class="sva-h">${svRgOn(s)&&(s.ph==="recruit"||s.ph==="r1")?"這一季":"下一季"}的等級評價</div>${svRgAdm(s)}
    <div class="sva-h">危險</div><section class="card studio sva-card">${row("取消這一季","整季作廢，練習生的資料不會刪",`<button class="sva-b dg" data-a="svEnd">取消</button>`)}</section>`;
  return hero+tabs+body; }

/* ---------- 動作 ---------- */
/* 票送到雲端之後：記今天用了幾票、我投過誰，跳結果 */
/* 12/8 發表前最後 24 小時：排名保密、投的票算兩票 */
const svX2=s=>!!s&&!s.demo&&/^(r1|r2|final)$/.test(s.ph)&&s.end&&s.end-Date.now()<=864e5&&s.end>Date.now();
function svSent(s,B,n){ S.set(acK("daisuki_sv_day"),{k:svDayK(),n:svUsed()+n}); const my=S.get(acK("daisuki_sv_my"),{})||{}; Object.entries(B).forEach(([id,c])=>{ my[id]=(my[id]||0)+c; }); S.set(acK("daisuki_sv_my"),my);
  const all=svAll(), rk=svRank(), y=window.scrollY; render(); window.scrollTo(0,y);
  xvResult({tone:svTheme()==="g"?"p":"b",small:"PRODUCE DAY",title:"PICK 完成",big:`${n} 票`,chips:[...Object.keys(B).map(id=>svHid(s)?`${(all.find(x=>x.id===id)||{}).name} +${B[id]*(svX2(s)?2:1)} 票`:`${(all.find(x=>x.id===id)||{}).name} 現在 ${rk.indexOf(id)+1}位`),svLeft()?`今天還能投 ${svLeft()} 票`:"今天投完了，明天再來"],back:"好"}); }
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-a]"); if(!t) return; const a=t.dataset.a; if(a==="svRehFan"){ e.stopImmediatePropagation(); ui.svRehFan=!ui.svRehFan; ui.svSh=null; ui.svShIn=0; layer.innerHTML=""; render(); window.scrollTo(0,0); toast(ui.svRehFan?"現在是觀眾（粉絲）的畫面":"現在是參賽練習生的畫面"); return; }
  if(a==="svRehGo"){ e.stopImmediatePropagation(); if(svRehOn()) svRehGo(); return; }
  if(a==="svReh"){ e.stopImmediatePropagation(); if(svRehOn()){ ask("結束預演？剛剛在預演裡做的事（投票、交舞台、改資料）全部清掉，回到真的資料。",()=>sbxOff(),{ok:"結束並清空",danger:false}); return; }
    ask("開始預演？\n用真的這一季（真的練習生、真的上傳）假裝已經開播，投票、交舞台、改資料都能真的做，但只在這支手機，不會影響其他人。結束時一鍵清空。",()=>{ try{ if(!sbxOn()&&!sbxStart()){ toast(SBX_NO); return; } localStorage.setItem("hc_sv_reh","1"); const r=svReal(); if(r&&r.ph==="recruit"&&r.end&&r.end>Date.now()) svRehShift(r.end-Date.now()+6e4); for(let i=0;i<6;i++){ try{ svTick(); }catch(e2){} } }catch(er){} ui.svRehC=null; ui.svSh=null; ui.svShIn=0; layer.innerHTML=""; try{ sbxPill(); }catch(er){} render(); window.scrollTo(0,0); toast("預演開始"); },{ok:"開始預演",danger:false}); return; }
  if(!/^sv(Pick|Unpick|Send|Apply|ApplyOk|Photo|Co|Quit|New|Next|Done|PrepW|End|Bonus|BonusOk|Kick|RevealGo|NextEp|NextX|IvFix|IvFixOk|GrRe|DemoGo|CvPick|CvOk|DebutApply|Demo|xSkip|Seat|Sk|Speak|SpeakOk|Gr|GrOk|Mk|Stage|Lv|Up|UpPick|UpCancel|UpPos|UpOk|UpDel|Cm|CmOk|Cast|CastOk|DbDraft|DbSave|MemEd|MemOk|PvNew|PvOk|Pvo|PvEnd|PvPick|DbView|AdmMem|SetLd|AdmPos|Tab|More|DemoT|NpcPh|Ch1|C1|ChSend|ChAt|ChDel|GrPubNow|GrPubOk|PrS|PrOk|TmVote|Song|TmN|FcSave|FcPick|Drop|At|UpSb)$/.test(a)) return; e.stopImmediatePropagation();
  const rr=()=>{ const y=window.scrollY; render(); window.scrollTo(0,y); }, s=svSeason();
  switch(a){
    case "svPick": { if(!svVoting()) return; if(meBlocked()) return; if(svTrainee(s)){ toast("參賽的練習生不能投票"); return; } const B=ui.svB=ui.svB||{}, n=Object.values(B).reduce((x,y)=>x+y,0); if(n>=svLeft()){ toast(svLeft()?`今天最多再投 ${svLeft()} 票`:"今天的票投完了，明天再來"); return; } if(!svAlive().has(t.dataset.v)) return; B[t.dataset.v]=(B[t.dataset.v]||0)+1; rr(); return; }
    case "svUnpick": { const B=ui.svB||{}; if(B[t.dataset.v]) B[t.dataset.v]--; if(!B[t.dataset.v]) delete B[t.dataset.v]; rr(); return; }
    case "svSend": { const B=ui.svB||{}, n=Object.values(B).reduce((x,y)=>x+y,0); if(!n||!s||!svVoting()) return; if(n>svLeft()){ ui.svB={}; rr(); toast("票數不對，請重新選"); return; }
      if(s.demo){ ui.svDV=ui.svDV||{}; Object.entries(B).forEach(([id,c])=>{ ui.svDV[id]=(ui.svDV[id]||0)+c; }); ui.svDU=(ui.svDU||0)+n; const all=svAll(), rk=svRank(); ui.svB={}; rr(); xvResult({tone:"p",small:"示範・不會存",title:"PICK 完成",big:`${n} 票`,chips:[...Object.keys(B).map(id=>svHid(s)?`${(all.find(x=>x.id===id)||{}).name} +${B[id]*(svX2(s)?2:1)} 票`:`${(all.find(x=>x.id===id)||{}).name} 現在 ${rk.indexOf(id)+1}位`),svLeft()?`今天還能投 ${svLeft()} 票`:"今天投完了，明天再來"],back:"好"}); return; }
      /* 11/23 票數修正：以前是「拿手機裡的那份票數＋自己的票，整份蓋回雲端」，手機那份還沒更新（或兩個人同時投）時，別人的票會被蓋掉；改成在雲端那份上加（有版本號，同時投也不會互蓋） */
      const ph0=s.ph, sid0=s.id, B0={...B}; ui.svB={}; t.disabled=true;
      mkEdit(SVV,v=>{ const o={...(v||{})}; o[sid0]={...(o[sid0]||{})}; o[sid0][ph0]={...(o[sid0][ph0]||{})}; const x2=svX2(s)?2:1; Object.entries(B0).forEach(([id,c])=>{ o[sid0][ph0][id]=(o[sid0][ph0][id]||0)+c*x2; }); return {v:o}; }).then(()=>svSent(s,B0,n)).catch(()=>{ ui.svB=B0; t.disabled=false; rr(); toast("票沒有送出去，再按一次"); }); return; }
    case "svDemo": { const v=t.dataset.v||""; if(v[0]==="a"){ const st=v.slice(2); ui.svDemoNo=(ui.svDemoNo||0)%3+1; ui.svDemo={r1:"r2",r2:"final",final:"prep"}[st]; ui.svB={}; rr(); svRevIntro(st); return; } ui.svDemo=v||null; ui.svB={}; ui.svDU=0; ui.svDV={}; rr(); window.scrollTo(0,0); return; }
    case "svNextEp": { svNextEp(t.dataset.v); return; }
    case "svNextX": { clearInterval(ui.svNxI); layer.innerHTML=""; return; }
    case "svAt": { ui.svAt=t.dataset.v; const y=window.scrollY; render(); window.scrollTo(0,y); return; }
    case "svDemoGo": { ui.svDemo="recruit"; ui.svB={}; ui.svDU=0; ui.svDV={}; navTo("#/fan/core?p=survival"); window.scrollTo(0,0); return; }
    case "svIvFix": { svIvFixForm(); return; }
    case "svIvFixOk": { const tr=svTrainee(s), st=svIvFixSt(s,tr); if(!st) return; const cap=((document.getElementById("svFxC")||{}).value||"").trim(), iv=((document.getElementById("svFxI")||{}).value||"").trim();
      mkEdit(SVST,v=>({v:(Array.isArray(v)?v:[]).map(x=>x.id===st.id?{...x,cap,iv,fix:Date.now()}:x)})).then(()=>{ layer.innerHTML=""; rr(); toast("存好了"); }).catch(()=>toast("沒有存到，再按一次")); return; }
    case "svGrRe": { if(!isAdminAcct()||!s||s.demo) return; ask("用最新的舞台說明和後採訪，重新計算第一次的等級評價？\n（主題曲重新評價還沒公布前才能用）",()=>{ const r=svReal(); if(!r||(r.grPub||{}).th){ toast("主題曲重新評價已經公布，不能重算"); return; } const g=svRealDo(()=>svGrPub(r,"lv")); S.set(SVS,{...g,grPub:{...(r.grPub||{})}}); render(); toast("等級評價重算好了"); },{ok:"重新計算",danger:false}); return; }
    case "svxSkip": { ui.svxT=0; ui.svxDone&&ui.svxDone(); return; }
    case "svApply": { if(s&&s.demo){ ui.svF=null; svApplyForm(); return; } { const PRE0=svPreOn(s), g0=s?s.g:"g", sx=acSex(myEmail()); if(sx&&((g0==="g"&&sx!=="f")||(g0==="b"&&sx!=="m"))){ toast(g0==="g"?"這一季是女團選秀，只有女生可以報名":"這一季是男團選秀，只有男生可以報名"); return; } } if((session()||{}).role!=="fan"){ toast("藝人的帳號不能報名選秀"); return; } { const b=svNoGo(myEmail()); if(b){ toast(b.t||"這個帳號不能報名"); return; } } ui.svF=null; svApplyForm(); return; }
    case "svPhoto": { svKeep(); const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.onchange=async()=>{ const f0=inp.files&&inp.files[0]; if(!f0) return; const c=await cropImg(f0,{ratio:4/5,max:1080}); if(!c) return;
        try{ const b=await shrinkImg(c,1080); ui.svF.photo=URL.createObjectURL(b); svApplyForm(); if((svSeason()||{}).demo) return; const url=(HB_ON&&await hbImgUrl("sv_"+Date.now().toString(36)+".jpg",b))||await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.readAsDataURL(b); }); ui.svF.photo=url; svApplyForm(); }catch(er){ toast("這張圖讀不出來"); } }; pickClick(inp); return; }
    case "svChDel": { const id=t.dataset.v, host=!svIsPrepMember(s)&&isAdminAcct(), me0=svMe(s), m=svChat(s).find(x=>x.id===id); if(!m||m.del) return; if(!host&&!(me0&&m.by===me0.id)) return;   /* 12/22 收回：自己的訊息；主持人（管理員）可以收回任何一則 */
      ask(m.by===(host?"host":me0&&me0.id)?"要收回這則訊息嗎？大家都會看到「收回了一則訊息」。":`要收回 ${m.n} 的這則訊息嗎？`,()=>{ const by=host?"host":me0.id;
        if(s.demo){ ui.svDCh=(ui.svDCh||[]).map(x=>x.id===id?{...x,t:"",del:1,delBy:by}:x); rr(); return; }
        mkEdit(SVCH,v=>{ const A={...(v||{})}, L=A[s.id]||[]; if(!L.some(x=>x.id===id)) return false; A[s.id]=L.map(x=>x.id===id?{...x,t:"",del:1,delBy:by}:x); return {v:A}; }).then(r=>{ if(r===false) toast("找不到這則訊息"); else toast("收回了"); rr(); },()=>toast("沒收回成功，網路不穩，再試一次")); });
      return; }
    case "svChAt": { const inp=document.getElementById("svChIn"); if(!inp) return; const tag="@"+t.dataset.v+" ", v=inp.value, p=inp.selectionStart!=null?inp.selectionStart:v.length, pre=v.slice(0,p), sp=pre&&!/\s$/.test(pre)?" ":""; inp.value=pre+sp+tag+v.slice(p); const q=(pre+sp+tag).length; inp.focus(); try{ inp.setSelectionRange(q,q); }catch(e){} inp.dispatchEvent(new Event("input",{bubbles:true})); return; }
    case "svChSend": { const inp=document.getElementById("svChIn"), v=inp&&inp.value; if(!v||!v.trim()) return; const pr=svChatSend(s,v,t.dataset.v==="host"); rr(); if(pr&&pr.then) pr.then(()=>{ rr(); setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=l.scrollHeight; },60); }); setTimeout(()=>{ const l=document.getElementById("svChL"); if(l) l.scrollTop=l.scrollHeight; },60); return; }
    case "svCh1": { svKeep(); ui.svF.ch1=ui.svF.ch1?0:1; if(ui.svF.seat===1) ui.svF.seat=0; svfSeatUp(); if(ui.svF.ch1) toast("再選一個備用座位，沒搶到就坐那裡"); return; }
    case "svC1": { svC1Vote(t.dataset.v); return; }
    case "svSeat": { svKeep(); ui.svF.seat=+t.dataset.v; svfSeatUp(); return; }
    case "svSk": { svKeep(); const L=ui.svF.sk, k=t.dataset.v, i=L.indexOf(k); if(i>=0) L.splice(i,1); else L.push(k); t.classList.toggle("on",i<0); return; }
    case "svSpeak": { if(s&&s.demo){ toast("示範：練習生會在這裡寫感言"); return; } svSpeakForm(); return; }
    case "svSpeakOk": { const me=svMyEntry(), v=((document.getElementById("svSp")||{}).value||"").trim(); if(!me||!s) return; mkEdit(SVE,o=>({v:(Array.isArray(o)?o:[]).map(x=>x.id===me.id?{...x,sp:{...(x.sp||{}),[s.ph]:v}}:x)})).then(()=>{ layer.innerHTML=""; rr(); toast("感言已儲存"); }).catch(()=>toast("沒有存到，再試一次")); return; }
    case "svApplyOk": { svKeep(); const f=ui.svF; if(s&&s.demo){ ui.svF=null; layer.innerHTML=""; toast("示範：這樣就報名完成了（不會真的存）"); return; } { const b=svNoGo(myEmail()); if(b){ ui.svF=null; layer.innerHTML=""; rr(); toast(b.t||"這個帳號不能報名"); return; } } const PRE=svPreOn(s), SID=s?(PRE?svNextSid(s):s.id):""; if(!s||(!PRE&&(s.ph!=="recruit"||(s.reair1&&!svRecMe(s))))){ toast("報名已經截止了"); return; } if(!f.name){ toast("請輸入名字"); return; } if(nameBlock&&nameBlock(f.name)) return; if(!f.bd){ toast("請選生日"); return; } if(f.bd>="2014-01-01"){ toast("報名資格：2013 年（含）以前出生"); return; } if(!f.photo||f.photo.startsWith("blob:")){ toast(f.photo?"照片還在上傳，等一下":"請放一張大頭照"); return; } if(!f.seat){ toast(f.ch1?"挑戰 1 號位也要再選一個備用座位":"請選一個座位"); return; } if(svSeats()[f.seat]&&svSeats()[f.seat].email!==myEmail()){ toast("這個座位剛剛被選走了，換一個"); return; } if(f.ps.length<5){ toast("個性再多寫一點"); return; } if(!f.sk.length){ toast("請選擅長的"); return; } if(f.msg.length<5){ toast("想對國民製作人說的話再多寫一點"); return; }
      if((PRE?(S.get(SVE,[])||[]).filter(x=>x&&x.sid===SID&&!x.out):svEntries()).some(x=>x.email!==myEmail()&&x.name.toLowerCase()===f.name.toLowerCase())||GROUPS.some(g=>g.name.toLowerCase()===f.name.toLowerCase())){ toast("這個名字已經有人用了"); return; }
      const me=myEmail(), row={name:f.name,bd:f.bd,photo:f.photo,seat:f.seat,ch1:f.ch1?1:0,ps:f.ps,sk:f.sk,msg:f.msg}, nid=uid("sve"), had=(S.get(SVE,[])||[]).some(x=>x.sid===SID&&x.email===me&&!x.out);
      mkEdit(SVE,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x.sid===SID&&x.email===me&&!x.out); if(i>=0) L[i]={...L[i],...row,edited:Date.now()}; else L.push({id:nid,sid:SID,email:me,ts:Date.now(),...row}); return {v:L}; }).then(()=>{ ui.svF=null; layer.innerHTML=""; rr(); toast(had?"已儲存":PRE?"報名完成，下一季招募結束後開播":"報名完成，招募結束後開始投票"); }).catch(()=>toast("沒有送出去，再按一次")); return; }
    case "svQuit": { const QS=svPreOn(s)?svNextSid(s):(s||{}).id; ask("確定要取消報名嗎？",()=>{ mkEdit(SVE,o=>({v:(Array.isArray(o)?o:[]).map(x=>x.sid===QS&&x.email===myEmail()?{...x,out:Date.now()}:x)})).then(()=>{ layer.innerHTML=""; rr(); toast("已取消報名"); }).catch(()=>toast("沒有送出去，再試一次")); }); return; }
    case "svNew": { if(!isAdminAcct()) return; const now=svAt18(Date.now()), no=(S.get("daisuki_sv_doneN",0)||0)+1; S.set(SVS,{id:"sv"+now.toString(36),no,g:t.dataset.v,rg:1,ph:"recruit",t0:now,t0s:{recruit:now},end:now+SV_DUR.recruit*864e5,prepW:3,won:[...svWonSet()]}); S.set("daisuki_sv_theme",t.dataset.v); rr(); toast("新一季開始招募了"); return; }
    case "svNext": { ask(s&&s.ph==="recruit"?"現在就結束招募、開始第一輪嗎？（真人不到 "+SV_MIN+" 位也會開始）":"現在就公布這一輪的結果嗎？",()=>{ svAdvance(true); rr(); toast("已公布"); }); return; }
    case "svPrepW": { S.set(SVS,{...s,prepTo:0,prepW:(s.prepW||3)===3?4:3,...(s.ph==="prep"?{end:(s.t0||Date.now())+((s.prepW||3)===3?4:3)*7*864e5}:{})}); rr(); return; }
    case "svDone": { if(!s.demo&&(s.debut||[]).length&&!svDbRec(s)) toast("出道組還沒送出出道申請：選秀收起來後，出道組每個人都還能繼續填、送出"); S.set("daisuki_sv_doneN",Math.max(S.get("daisuki_sv_doneN",0)||0,s.no||1)); S.set(SVS,{...s,ph:"done",end:0}); rr(); return; }
    case "svEnd": { ask("確定要取消這一季嗎？報名、票數都會清掉。",()=>{ S.set(SVS,{id:(s||{}).id||"",ph:"x",ts:Date.now(),won:(s||{}).ph==="prep"||(s||{}).ph==="done"?[...svWonSet()]:(s||{}).won||[]}); rr(); toast("已取消"); }); return; }
    case "svBonus": { const x=svById(t.dataset.v); tieModal(`幫 ${esc(x?x.name:"")} 加分`,`<p class="fy-info">任務表現好的，在這一輪加分票（可以打負數扣掉）</p><input id="svBn" class="a-nick-in" type="number" inputmode="numeric" placeholder="例：100">`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svBonusOk" data-v="${t.dataset.v}">加上去</button>`); return; }
    case "svGr": { if(!isAdminAcct()) return; const x=svById(t.dataset.v), g=svGrade(x); tieModal(`${esc(x?x.name:"")} 的等級`,`<p class="fy-info">導師看完等級評價的舞台後標上；主題曲重新評價時也可以改。</p>`,`<div class="sv3-grp">${SV_GR.map(k=>`<button class="sv3-gr big g${k} ${k===g?"on":""}" data-a="svGrOk" data-v="${t.dataset.v}|${k}">${k}</button>`).join("")}<button class="t-mbtn" data-a="svGrOk" data-v="${t.dataset.v}|">清除</button></div>`); return; }
    case "svGrPubNow": { if(!isAdminAcct()||!s) return; tieModal("現在就公布？",`<p class="fy-info">公布後大家都會看到等級，不能改。</p>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svGrPubOk" data-v="${t.dataset.v}">公布</button>`); return; }
    case "svGrPubOk": { if(!isAdminAcct()||!s) return; S.set(SVS,svGrPub(s,t.dataset.v)); layer.innerHTML=""; rr(); toast("已公布"); return; }
    case "svPrS": { const [id,k]=t.dataset.v.split("|"); ui.svPr=ui.svPr||{}; ui.svPr[id]=+k; t.parentNode.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("on",i<+k)); const me=svTrainee(s), m=svMsNow(s), need=me&&m?svPeerNeed(s,m.k,me):0, n=Object.keys(ui.svPr).length, ok=document.querySelector('[data-a="svPrOk"]'); if(ok){ ok.disabled=!(n>=need&&need); ok.textContent=ok.textContent.replace(/已評 \d+ 位/,`已評 ${n} 位`); } return; }
    case "svCvPick": { ui.svCv=t.dataset.v; render(); return; }
    case "svCvOk": { const me=svTrainee(s); if(!me||!ui.svCv) return; if(s.demo){ ui.svPrD=ui.svPrD||{}; ui.svPrD.cv={...(ui.svPrD.cv||{}),[me.id]:{[ui.svCv]:1}}; }
      else mkEdit(SVPR,v=>{ const k=s.id+"|cv", o={...(v||{})}; o[k]={...(o[k]||{}),[me.id]:{[ui.svCv]:1}}; return {v:o}; }); ui.svCv=""; toast("投好了"); navTo("#/fan/core?p=survival"); return; }
    case "svPrOk": { const me=svTrainee(s), m=s&&svMsNow(s); if(!me||!m) return; const D={...(ui.svPr||{})}; delete D[me.id];
      if(s.demo){ ui.svPrD=ui.svPrD||{}; ui.svPrD[m.k]={...(ui.svPrD[m.k]||{}),[me.id]:D}; ui.svGrD=null; ui.svPr=null; toast("示範：互評交出去了"); history.back(); return; }
      const key=s.id+"|"+m.k; t.disabled=true;
      kvCas(SVPR,v=>{ const o={...(v||{})}; o[key]={...(o[key]||{}),[me.id]:D}; return {v:o}; }).then(()=>{ toast("互評交出去了"); ui.svPr=null; history.back(); }).catch(()=>{ t.disabled=false; toast("沒有送出，請再試一次"); }); return; }
    case "svGrOk": { const [id,k]=t.dataset.v.split("|"), G={...(s.grade||{})}; if(k) G[id]=k; else delete G[id]; S.set(SVS,{...s,grade:G}); layer.innerHTML=""; rr(); toast(k?`已標 ${k} 等級`:"已清除"); return; }
    case "svTab": { ui.svTab=t.dataset.v; rr(); return; }
    case "svMore": { ui.svMore=1; rr(); return; }
    case "svDemoT": { ui.svDemoT=t.dataset.v?1:0; ui.svTab="rk"; rr(); return; }
    case "svNpcPh": { if(!isAdminAcct()) return; const g=t.dataset.v, L=g==="g"?svNpcL("g"):svNpcL("b"), inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true;
      inp.onchange=async()=>{ const F=[...(inp.files||[])].slice(0,L.length); if(!F.length) return; const M={...(S.get(SVNP,{})||{})}; let k=0; toast(`上傳中…（${F.length} 張）`);
        for(let i=0;i<L.length&&k<F.length;i++){ const id=L[i][0]; if(M[id]&&!ui.svNpcAll) continue; try{ const b=await shrinkImg(F[k++],900), url=HB_ON&&!(s&&s.demo)?await hbImgUrl("svnpc_"+id+"_"+Date.now().toString(36)+".jpg",b):URL.createObjectURL(b); if(url) M[id]=url; }catch(er){} }
        S.set(SVNP,M); rr(); toast(`已放好 ${k} 張`); }; pickClick(inp); return; }
    case "svMk": { ui.svMk=t.dataset.v; rr(); return; }
    case "svStage": { svStageView(t.dataset.v); return; }
    case "svTmVote": { if(!s||!svVoting()||meBlocked()) return; if(svTrainee(s)){ toast("參賽的練習生不能投現場票"); return; } const m=svMsNow(s); if(!m||!m.fc) return; if(!s.demo&&!svSong(s,s.ph,m.k)){ toast("主題曲公布後才能投"); return; } const k=s.id+m.k, id=svTmId(s,s.ph,m.k,t.dataset.v);
      if(s.demo){ ui.svDLm={...(ui.svDLm||{}),[k]:id}; ui.svDL={...(ui.svDL||{}),[id]:((ui.svDL||{})[id]||0)+1}; rr(); toast("投了！"); return; }
      const M=S.get(acK("daisuki_sv_lv"),{})||{}; if(M[k]){ toast("這個任務已經投過現場票了"); return; } M[k]=id; M[k+"@"]=Date.now(); S.set(acK("daisuki_sv_lv"),M); mkEdit(SVLV,v=>{ const L={...(v||{})}; L[id]=(L[id]||0)+1; return {v:L}; }).catch(()=>{}); rr(); toast("投了！"); return; }
    case "svSong": { if(!isAdminAcct()||!s) return; const A=svFcAdm(s); if(!A) return; const key=A.ph+A.m.k, cur=svSong(s,A.ph,A.m.k); askText(`「${A.m.t}」的主題曲歌名`,cur&&cur.name||"").then(v=>{ const nm=(v||"").trim(); if(!nm) return; S.set(SVS,{...svReal(),song:{...(svReal().song||{}),[key]:{name:nm}}}); rr(); toast("主題曲設好了"); }); return; }
    case "svFcPick": { ui.svFcK=t.dataset.v; rr(); return; }
    case "svFcSave": { if(!isAdminAcct()||!s) return; const A=svFcAdm(s); if(!A) return; const key=A.ph+A.m.k, v=id=>String((document.getElementById(id)||{}).value||"").trim(), nm=v("svFcSong"), a=v("svFcA"), b=v("svFcB"), R=svReal(), song={...(R.song||{})}, tn={...(R.tn||{})};
      if(nm) song[key]={name:nm,...(v("svFcArt")?{art:v("svFcArt")}:{})}; else delete song[key]; if(A.m.fc&&(a||b)) tn[key]={...(a?{"A 組":a}:{}),...(b?{"B 組":b}:{})}; else delete tn[key]; S.set(SVS,{...R,song,tn}); rr(); toast("存好了"); return; }
    case "svTmN": { if(!isAdminAcct()||!s) return; const A=svFcAdm(s); if(!A) return; const key=A.ph+A.m.k, cur=(s.tn||{})[key]||{}, d0=k=>svTmName(s,A.ph,A.m.k,k), go=async()=>{ const a=((await askText("A 的名字",cur["A 組"]||d0("A 組"),{max:20}))||"").trim(), b=((await askText("B 的名字",cur["B 組"]||d0("B 組"),{max:20}))||"").trim(); if(!a&&!b) return; S.set(SVS,{...svReal(),tn:{...(svReal().tn||{}),[key]:{"A 組":a||d0("A 組"),"B 組":b||d0("B 組")}}}); rr(); }; go(); return; }
    case "svLv": { if(!s||!svVoting()||meBlocked()) return; if(svTrainee(s)){ toast("參賽的練習生不能投現場票"); return; } const x=svStages(s.ph).find(y=>y.id===t.dataset.v); if(!x||(svMsList(s.ph).find(y=>y.k===x.mk)||{}).fc) return; const lo=svLvOpen(s,x.mk); if(!lo.ok){ toast(`超過一半的練習生交了舞台才開放現場票（現在 ${lo.n}／${lo.N}）`); return; } const k=s.id+x.mk;
      if(s.demo){ ui.svDLm={...(ui.svDLm||{}),[k]:x.id}; ui.svDL={...(ui.svDL||{}),[x.id]:((ui.svDL||{})[x.id]||0)+1}; }
      else { const M=S.get(acK("daisuki_sv_lv"),{})||{}; if(M[k]){ toast("這個任務已經投過現場票了"); return; } M[k]=x.id; S.set(acK("daisuki_sv_lv"),M); mkEdit(SVLV,v=>{ const L={...(v||{})}; L[x.id]=(L[x.id]||0)+1; return {v:L}; }).catch(()=>{}); }
      if(ui.svSh){ svShDraw(); rr(); } else { layer.innerHTML=""; rr(); } toast("現場票投好了"); return; }
    case "svUp": { if(s&&poOn(s)&&(svUpMs(s)||{}).m&&svUpMs(s).m.k==="po"){ ui.poPk=null; poSheet(); return; } if(s&&svSbOn(s)&&(svUpMs(s)||{}).m&&svUpMs(s).m.sb){ ui.sbPk=null; ui.sbMsg=null; sbPickSheet(); return; } if(s&&svRgOn(s)&&(svUpMs(s)||{}).m&&svUpMs(s).m.k==="lv"){ toast("這一季的等級評價是音遊，不用交影片"); return; } if(s&&!s.demo){ const {ph:uph,m:um}=svUpMs(s)||{}; if(um&&(um.fc||um.song)&&!svSong(s,uph,um.k)){ toast(um.song?"決賽曲公布後才能交":"主題曲公布後才能交"); return; } } ui.svU=null; svUpForm(); return; }   /* 11/23 示範也打得開（交了只存在這支手機，不會送出） */
    case "svUpSb": { if(t.disabled) return; svUKeep(); ui.svU.sb=t.dataset.v; svUpForm(); return; }
    case "svUpPos": { if(t.disabled) return; svUKeep(); ui.svU.pos=t.dataset.v; const P=svPosInfo(s,svUpMs(s).ph,svUpMs(s).m.k,(s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry()||{}).id); document.querySelectorAll(".svf-pos .chip").forEach(b=>{ const k=b.dataset.v, on=k===ui.svU.pos; b.classList.toggle("on",on); const sm=b.querySelector("small"); if(sm&&!b.disabled) sm.textContent=`${P.n[k]+(on?1:0)}／${P.cap}`; }); return; }   /* 12/8 選位置不重畫整頁（以前會閃一下） */
    case "svUpPick": { svUKeep(); const f=ui.svU; if(f.busy) return; const inp=document.createElement("input"); inp.type="file"; inp.accept="video/*,image/*"; inp.onchange=async()=>{ const fl=inp.files&&inp.files[0]; if(!fl) return; const fx=(String(fl.name||"").match(/\.([a-z0-9]+)$/i)||[])[1]||"", sn=await svSniff(fl), v=sn?sn==="v":/^video/.test(fl.type)||(!/^image/.test(fl.type)&&/^(mp4|mov|m4v|webm|3gp|3g2|mkv|avi)$/i.test(fx));   /* 12/5 安卓／網頁版選的影片有時沒有檔案類型，要看副檔名，不然會被當成照片 */
        try{ f.busy="準備上傳…"; svUpForm(); svUKeep(); const c0=v?null:await cropImg(fl,{ratio:3/4,max:1600}); if(!v&&!c0){ svUKeep(); f.busy=""; svUpForm(); return; } const b=v?fl:await shrinkImg(c0,1600), ext=v?(/quicktime/i.test(fl.type)||/^mov$/i.test(fx)?".mov":/webm/i.test(fl.type)||/^webm$/i.test(fx)||(sn==="v"&&!/^video/.test(fl.type)&&!fx&&(await svSniffWebm(fl)))?".webm":".mp4"):".jpg";
          const tok=f.upTok=Date.now();
          const url=await svMediaUp("svs_"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+ext,b,p=>{ f.busy=p>=99?"傳完了，正在確認…（請不要關掉）":p<=1?"上傳中…（請不要關掉）":`上傳中… ${p}%`; const el=document.querySelector(".sv3-upm b"); if(el) el.textContent=f.busy; });
          if(f.upTok!==tok) return;   /* 中途按了取消 */
          svUKeep(); f.busy=""; if(!url){ const mb=(b.size/1048576).toFixed(0); ask(`檔案 ${mb}MB・${svMediaUp.err||"原因不明"}。可以再試一次；還是不行的話，把這個畫面截圖給管理員。`,()=>{},{title:"影片沒有傳上去",ok:"知道了",danger:false}); svUpForm(); return; } f.url=url; f.kind=v?"v":"i"; f.pu=""; if(v) svPuFromBlob(url,b); f.fp=v?{x:50,y:50,z:1}:null; try{ f.pv=URL.createObjectURL(b); }catch(e){} svUpForm(); toast("上傳完成 ✓"); }catch(er){ svUKeep(); f.busy=""; toast("這個檔案讀不出來"); svUpForm(); } }; pickClick(inp); return; }
    case "svUpCancel": { svUKeep(); const f=ui.svU; if(f){ f.busy=""; f.upTok=0; } svUpForm(); toast("取消了，可以重新選檔案"); return; }   /* 12/9 卡住時可以自己取消重來 */
    case "svUpDel": { const me=s&&s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(), {ph:uph,m}=svUpMs(s); if(!me||!m) return; ask("刪除這個舞台？刪除後就等於還沒交，期限內可以重新上傳。",()=>{
        if(s.demo){ const D={...(ui.svDemoSt||{})}; delete D[m.k]; ui.svDemoSt=D; ui.svU=null; layer.innerHTML=""; rr(); toast("示範：舞台刪掉了"); return; }
        mkEdit(SVST,v=>({v:(Array.isArray(v)?v:[]).map(x=>x.sid===s.id&&x.ph===uph&&x.mk===m.k&&x.tid===me.id&&!x.del?{...x,del:Date.now()}:x)})).then(()=>{ ui.svU=null; layer.innerHTML=""; rr(); toast("舞台刪掉了"); }).catch(()=>toast("沒有刪到，再按一次")); },{ok:"刪除",danger:true}); return; }
    case "svUpOk": { svUKeep(); const f=ui.svU, me=s&&s.demo?(svTrainee(s)||svRecMe(s)):svMyEntry(), {ph:uph,m}=svUpMs(s); if(!f||!me||!m) return; if(f.busy){ toast("還在上傳，等一下"); return; } if(!f.url){ toast("請放影片或照片"); return; } if(m.pos&&!f.pos){ toast("請選位置"); return; } if(m.sb&&!f.sb){ toast("請選合作的學姐"); return; } if(m.sb&&!s.demo&&svSbCnt(s,uph,f.sb,me.id)>=2){ toast("這位學姐已經帶 2 位學妹了，換一位"); return; } if(m.pos){ const P=svPosInfo(s,uph,m.k,me.id); if(P.n[f.pos]>=P.cap){ toast(`${f.pos} 已經滿了，換一個位置`); return; } }
      if(s.demo){ ui.svDemoSt={...(ui.svDemoSt||{}),[m.k]:{url:f.url,kind:f.kind,fp:f.fp||null,cap:f.cap,team:f.team,pos:f.pos,...(m.sb?{sb:f.sb,sbn:((svSbList(s).find(x=>x.id===f.sb)||{}).name||"")}:{})}}; ui.svU=null; layer.innerHTML=""; rr(); toast("示範：舞台交出去了（只在你的手機）"); return; }
      const row={url:f.url,kind:f.kind,...(f.kind==="v"&&(f.pu||svPu(f.url))&&/^https/.test(f.pu||svPu(f.url))?{pu:f.pu||svPu(f.url)}:{}),fp:f.kind==="v"?(f.fp||null):null,cap:f.cap,team:m.team?svTeam(s,uph,m.k,me.id):f.team,pos:f.pos,iv:f.iv||"",...(m.sb?{sb:f.sb,sbn:((svSbList(s).find(x=>x.id===f.sb)||{}).name||"")}:{}),ts:Date.now()}, nid=uid("svs");
      mkEdit(SVST,v=>{ const L=[...(Array.isArray(v)?v:[])], i=L.findIndex(x=>x.sid===s.id&&x.ph===uph&&x.mk===m.k&&x.tid===me.id&&!x.del); if(i>=0) L[i]={...L[i],...row,ts:L[i].ts||row.ts,ets:row.ts};   /* 換表演不改「第一次交的時間」 */ else L.push({id:nid,sid:s.id,ph:uph,mk:m.k,tid:me.id,email:me.email,...row}); return {v:L}; }).then(()=>{ ui.svU=null; layer.innerHTML=""; rr(); toast("舞台交出去了"); }).catch(()=>toast("沒有送出去，再按一次")); return; }
    case "svCm": { const M=svMentors(s); tieModal("導師評語",`<select id="svCmM" class="a-nick-in">${M.map((m,i)=>`<option value="${i}">${esc(m.n)}（${esc(m.r)}）</option>`).join("")}</select><textarea id="svCmT" class="a-nick-in dbx-ta" rows="4" maxlength="200" placeholder="輸入文字" style="margin-top:8px"></textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svCmOk" data-v="${t.dataset.v}">加上去</button>`); return; }
    case "svCmOk": { const M=svMentors(s), m=M[+(document.getElementById("svCmM")||{}).value||0], tx=((document.getElementById("svCmT")||{}).value||"").trim(); if(!tx) return; S.set(SVST,(S.get(SVST,[])||[]).map(x=>x.id===t.dataset.v?{...x,cm:[...(x.cm||[]),{n:m.n,t:tx}]}:x)); layer.innerHTML=""; svStageView(t.dataset.v); toast("評語加上去了"); return; }
    case "svCast": { tieModal("主持人・導師",`<span class="fs-f-lab">主持人（國民製作人代表）</span><input id="svHn" class="a-nick-in" maxlength="20" value="${esc(svHostN(s))}"><span class="fs-f-lab" style="margin-top:10px">導師（一行一位：名字／Vocal、Dance 或 Rap）</span><textarea id="svMn" class="a-nick-in dbx-ta" rows="6">${esc(svMentors(s).map(m=>m.n+"／"+m.r).join("\n"))}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svCastOk">儲存</button>`); return; }
    case "svCastOk": { const hn=((document.getElementById("svHn")||{}).value||"").trim(), mn=((document.getElementById("svMn")||{}).value||"").split("\n").map(l=>l.split(/[／\/]/)).filter(x=>x[0]&&x[0].trim()).map(x=>({n:x[0].trim(),r:(x[1]||"").trim()||"導師"})); S.set(SVS,{...s,host:hn,mentors:mn}); layer.innerHTML=""; rr(); toast("已儲存"); return; }
    case "svBonusOk": { const n=Math.round(+((document.getElementById("svBn")||{}).value||0)); if(!n||!s) return; const B={...(s.bonus||{})}; B[s.ph]={...(B[s.ph]||{})}; B[s.ph][t.dataset.v]=(B[s.ph][t.dataset.v]||0)+n; S.set(SVS,{...s,bonus:B}); layer.innerHTML=""; rr(); toast("已加分"); return; }
    case "svDrop": { const R0=svReal(); if(!R0||!isAdminAcct()) return; const ph=R0.ph, L=((R0.drop||{})[ph]||[]).slice(), id=t.dataset.v, i=L.indexOf(id); if(i>=0) L.splice(i,1); else L.push(id); S.set(SVS,{...R0,drop:{...(R0.drop||{}),[ph]:L}}); rr(); toast(i>=0?"已取消":"已設定：這一輪排到最後"); return; }
    case "svKick": { ask("要把這位從選秀移除嗎？",()=>{ S.set(SVE,(S.get(SVE,[])||[]).map(x=>x.id===t.dataset.v?{...x,out:Date.now()}:x)); rr(); }); return; }
    case "svRevealGo": { layer.innerHTML=""; navTo("#/fan/core?p=survival"); return; }
    case "svDebutApply": { const me=svMe(s); if(!s||!me||!(s.debut||[]).includes(me.id)) return; const P=svPrep(), all=svAll(), T=id=>all.find(x=>x.id===id)||{id}, lead=svIsLeader(s)||svPrepAll(s), loc=s.demo?null:S.get(acK("daisuki_sv_dbdraft"),null);
      if(!lead&&!P.draft){ toast("隊長還沒開始填，選出隊長後由隊長填"); return; }
      const others=(s.debut||[]).filter(id=>id!==me.id).map(id=>svMemOf(id,T)), base={kind:"group",name:svMemOf(me.id,T).name,gname:"",bd:svMemOf(me.id,T).bd,co:svCoOf(me.email),mems:others.map(x=>({name:x.name,acc:acctUser(x.email||""),bd:x.bd})),teaser:"",tPrev:"",mv:null,mPrev:"",busy:"",sv:s.id,ltd:SV_LTD};
      const src=lead&&!svSentRec(s)&&loc&&loc.sid===s.id&&(loc.at||0)>(P.savedAt||0)?loc.f:P.draft; ui.dbF={...base,...(src?svDbClean(src):{}),sv:s.id,ltd:SV_LTD,svRo:!lead,busy:"",...(svSentRec(s)?{editId:svSentRec(s).id,sent:1}:{})}; ui.dbF._o=svDbClean(P.draft||{}); if(lead) svPvFill(ui.dbF,P); const own=src?svDbOwnSet(s,ui.dbF,P,me.id):me.id; try{ (ui.dbF.mems||[]).forEach(m=>{ const id=(s.debut||[]).find(i=>{ const x=svById(i)||{}; return (x.email&&acctUser(x.email)===m.acc)||(!m.acc&&svMemOf(i,T).name===m.name); }); if(id) m.pos=m.pos?svWithC(id,m.pos):svMemOf(id,T).pos; }); ui.dbF.pos=ui.dbF.pos?svWithC(own,ui.dbF.pos):svMemOf(own,T).pos; }catch(e){} debutForm(); return; }   /* 12/25 定位照工作區帶進來；第 1 名一定有 C位 */
    case "svAdmMem": { if(!isAdminAcct()||!s) return; const id=t.dataset.v, x=svMemOf(id,i=>svById(i)||{}), ld=svPrep().leader===id; iosSheet([...(ld?[]:[["設為隊長","svSetLd",`data-v="${id}"`]]),["改定位","svAdmPos",`data-v="${id}"`]]); return; }
    case "svSetLd": { if(!isAdminAcct()||!s) return; const id=t.dataset.v, x=svMemOf(id,i=>svById(i)||{}); layer.innerHTML=""; ask(`讓 ${esc(x.name)} 當隊長？\n隊長可以填出道申請、@All。`,()=>{ svPrepSet(P=>{ P.leader=id; (P.polls||[]).forEach(p=>{ if(p.lead&&!p.closed){ p.closed=Date.now(); p.how="host"; const k=(p.ids||s.debut||[]).indexOf(id); if(k>=0) p.win=k; } }); }); rr(); toast(`${x.name} 是隊長了`); },{ok:"設為隊長"}); return; }
    case "svAdmPos": { if(!isAdminAcct()||!s) return; const id=t.dataset.v, x=svMemOf(id,i=>svById(i)||{}); layer.innerHTML=""; askText(`${x.name} 的定位`,x.pos||"",{max:30}).then(v=>{ if(v==null) return; const pos=String(v).trim(); svPrepSet(P=>{ P.mem=P.mem||{}; P.mem[id]={...(P.mem[id]||{}),pos}; }); rr(); toast("定位改好了"); }); return; }
    case "svDbView": { if(!isAdminAcct()||!s) return; const P=svPrep(); if(!P.draft){ toast("隊長還沒存過出道申請"); return; } ui.dbF={kind:"group",...svDbClean(P.draft),sv:s.id,ltd:SV_LTD,svRo:true,busy:""}; svPvFill(ui.dbF,P); { const own=svDbOwnSet(s,ui.dbF,P,""); if(own&&ui.dbF.pos) ui.dbF.pos=svWithC(own,ui.dbF.pos); (ui.dbF.mems||[]).forEach(m=>{ const id=(s.debut||[]).find(i=>{ const e=(svById(i)||{}).email; return e&&normAcct(acctUser(e))===normAcct(m.acc); }); if(id) m.pos=svWithC(id,m.pos); }); } debutForm(); return; }   /* 管理員看到的定位跟成員一樣（第 1 名帶 C位） */   /* 12/24 管理員只看不改 */
    case "svDbDraft": { dbKeep(); S.set(acK("daisuki_sv_dbdraft"),{sid:s.id,at:Date.now(),f:svDbClean(ui.dbF)}); toast("草稿存在這支手機了"); return; }
    case "svDbSave": { dbKeep(); if(!svIsLeader(s)&&!svPrepAll(s)) return; const f=svDbClean(ui.dbF), o=ui.dbF._o||{}; svPrepSet(P=>{ P.draft=svDbClean(svDbMg(P.draft,f,o)); ui.dbF._o=f; P.savedAt=Date.now(); P.savedBy=svMemOf(svMe(s).id,id=>svById(id)||{}).name; }); try{ S.set(acK("daisuki_sv_dbdraft"),null); }catch(e){} toast("已儲存，團員都看得到"); return; }
    case "svMemEd": { const id=t.dataset.v, x=svMemOf(id,i=>svById(i)||{}), lead=svIsLeader(s); ui.svME={id,photo:x.photo||""}; tieModal(`編輯 ${esc(x.name)}`,`<span class="fs-f-lab">藝名</span><input id="svMeN" class="a-nick-in" maxlength="16" value="${esc(x.name||"")}"><span class="fs-f-lab">生日</span><input id="svMeB" class="a-nick-in" type="date" value="${esc(x.bd||"")}">${lead?`<span class="fs-f-lab">隊內定位 <em>隊長決定</em></span><input id="svMeP" class="a-nick-in" maxlength="30" placeholder="例：主唱、領舞、門面" value="${esc(x.pos||"")}">`:""}<span class="fs-f-lab">想對粉絲說的話</span><textarea id="svMeI" class="a-nick-in dbx-ta" rows="3" maxlength="200">${esc(x.say||"")}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svMemOk">儲存</button>`,"sv3-tm"); return; }
    case "svMemOk": { const e=ui.svME, g=k=>((document.getElementById(k)||{}).value||"").trim(), n=g("svMeN"); if(!e) return; if(!n){ toast("請輸入藝名"); return; } const nv={name:n,bd:g("svMeB"),say:g("svMeI"),...(document.getElementById("svMeP")?{pos:g("svMeP")}:{})}; svPrepSet(P=>{ P.mem=P.mem||{}; P.mem[e.id]={...(P.mem[e.id]||{}),...nv}; }); layer.innerHTML=""; rr(); toast("已儲存"); return; }
    case "svPvNew": { const lead=t.dataset.v==="lead", T=id=>svMemOf(id,i=>svById(i)||{}); tieModal(lead?"隊長選舉":"開新投票",`<span class="fs-f-lab">要投什麼</span><input id="svPq" class="a-nick-in" maxlength="40" value="${lead?"誰當隊長？":""}" placeholder="例：出道曲選哪一首？"><span class="fs-f-lab">選項（一行一個，2～8 個）</span><textarea id="svPo" class="a-nick-in dbx-ta" rows="5">${lead?(s.debut||[]).map(id=>T(id).name).join("\n"):""}</textarea>`,`<button class="t-mbtn" data-a="tCloseLayer">取消</button><button class="t-mbtn main" data-a="svPvOk" data-v="${lead?"lead":""}">開始投票</button>`,"sv3-tm"); return; }
    case "svPvOk": { const q=((document.getElementById("svPq")||{}).value||"").trim(), o=((document.getElementById("svPo")||{}).value||"").split("\n").map(x=>x.trim()).filter(Boolean).slice(0,8); if(!q||o.length<2){ toast("要有題目和至少 2 個選項"); return; } const lead=t.dataset.v==="lead", id=uid("svp");
      svPrepSet(P=>{ P.polls=[...(P.polls||[]),{id,q,opts:o,by:svMe(s).id,ts:Date.now(),...(lead?{lead:1,ids:[...(s.debut||[])]}:{})}]; });
      if(s.demo){ const V={}; for(let i=0;i<(s.debut||[]).length-1;i++){ const k=svHash(id+i)%o.length; V[k]=(V[k]||0)+1; } ui.svDPV={...(ui.svDPV||{}),[id]:V}; } layer.innerHTML=""; rr(); return; }
    case "svPvo": { const [id,i,old]=t.dataset.v.split("|"), me0=svMe(s), pl=(svPrep().polls||[]).find(x=>x.id===id); if(pl&&pl.lead&&me0&&(pl.ids||s.debut||[])[+i]===me0.id){ toast("隊長選舉不能投自己"); return; }
      if(old!=null&&old!==""&&pl&&!pl.closed&&svPvMine()[id]===String(+old+1)&&(pl.ids||s.debut||[])[+old]===(me0&&me0.id)){   /* 之前投到自己：把自己那一票移到新的人 */
        if(s.demo){ ui.svDPVm={...(ui.svDPVm||{}),[id]:String(+i+1)}; const V={...((ui.svDPV||{})[id]||{})}; V[old]=Math.max(0,(V[old]||0)-1); V[i]=(V[i]||0)+1; ui.svDPV={...(ui.svDPV||{}),[id]:V}; rr(); return; }
        const M=S.get(acK("daisuki_sv_pvd"),{})||{}; M[id]=String(+i+1); S.set(acK("daisuki_sv_pvd"),M); if(me0) svPvWho(id,me0.id,+i+1); mkEdit(SVPV,v=>{ const A={...(v||{})}; A[id]={...(A[id]||{})}; A[id][old]=Math.max(0,(A[id][old]||0)-1); A[id][i]=(A[id][i]||0)+1; return {v:A}; }).then(()=>rr(),()=>{}); rr(); toast("改好了"); return; }
      if(svPvMine()[id]) return; if(s.demo){ ui.svDPVm={...(ui.svDPVm||{}),[id]:String(+i+1)}; const V={...((ui.svDPV||{})[id]||{})}; V[i]=(V[i]||0)+1; ui.svDPV={...(ui.svDPV||{}),[id]:V}; }
      else { const M=S.get(acK("daisuki_sv_pvd"),{})||{}; M[id]=String(+i+1); S.set(acK("daisuki_sv_pvd"),M); if(me0) svPvWho(id,me0.id,+i+1); mkEdit(SVPV,v=>{ const A={...(v||{})}; A[id]={...(A[id]||{})}; A[id][i]=(A[id][i]||0)+1; return {v:A}; }).catch(()=>{}); }
      const p=(svPrep().polls||[]).find(x=>x.id===id), tot=Object.values(svPv(id)).reduce((a,b)=>a+b,0); if(p&&p.lead&&tot>=(s.debut||[]).length) svPvClose(id); else setTimeout(()=>{ svPvAuto(s); rr(); },400); rr(); toast("投好了（匿名）"); return; }
    case "svPvPick": { const [id,v]=t.dataset.v.split("|"), p=(svPrep().polls||[]).find(x=>x.id===id); if(!p||p.closed) return; const V=svPv(id), n=p.opts.map((o,i)=>V[i]||0), mx=Math.max(0,...n), tied=n.map((x,i)=>x===mx?i:-1).filter(i=>i>=0);
      const draw=v==="draw", i=draw?tied[Math.random()*tied.length|0]:+v;
      ask(draw?`從平手的 ${tied.map(k=>`「${esc(p.opts[k])}」`).join("、")} 抽一個，抽完就結束投票，大家會看到「抽籤決定」。`:`直接決定「${esc(p.opts[i])}」？投票會結束，大家會看到「主持人決定」。`,()=>{ svPvPick(id,i,draw?"draw":"host"); if(draw) toast(`抽到：${p.opts[i]}`); rr(); },{ok:draw?"抽籤":"決定",title:esc(p.q)}); return; }
    case "svPvEnd": { ask("要結束這個投票嗎？",()=>{ svPvClose(t.dataset.v); rr(); }); return; }
  } },true);
/* ===== 11/24 選秀「本週節目」：像年末大賞的典禮一樣，全螢幕一段一段點下去（觀眾、練習生都有主持人帶）
   開場（主持人）→ 這週的任務 →（第一輪）1 分鐘 PR → 每一位的舞台一位一位看 → 結尾（觀眾：去 PICK／練習生：你要做的事）
   每天第一次進選秀自動播一次，之後在本週頁按「看本週節目」重看 ===== */
/* 上一個任務（這一輪的前一個；這一輪第一個就找上一輪最後一個） */
function svPrevMs(s){ const L=svMsList(s.ph), m=svMsNow(s), i=m?L.findIndex(x=>x.k===m.k):-1; if(i>0) return {ph:s.ph,m:L[i-1]}; const P={r2:"r1",final:"r2"}[s.ph]; if(!P) return null; const L2=svMsList(P); return L2.length?{ph:P,m:L2[L2.length-1]}:null; }
function svShSteps(s){ const m=svMsNow(s), tr=null, st=[{t:"open"}]; if(m) st.push({t:"ms"});
  try{ const c=s.ph==="r1"&&m&&(m.k==="th"||m.k==="lv")?svC1(s):null; if(c&&c.win) st.push({t:"pr"}); }catch(e){}   /* 12/2 修：1 號位的 1 分鐘 PR 只在第一集 */
  /* 11/24 等級評價那集：先一位一位看表演（虛擬練習生放照片）→ 導師講評、給等級。一樣套剪輯：整段播／惡剪／合集咻一下／沒鏡頭。可以跳過 */
  /* 11/24 決賽：先回顧一路走來，再一位一位介紹出道組候補，最後才是決賽舞台 */
  if(s.ph==="final"){ const fin=[...svAlive("final")]; if(fin.length){ st.push({t:"rc",k:"meet"}); if(s.grCen||s.demo) st.push({t:"rc",k:"cen"}); st.push({t:"rc",k:"r1"},{t:"rc",k:"r2"});
      fin.sort((a,b)=>svHash(s.id+"cd"+a)-svHash(s.id+"cd"+b)).forEach((id,i)=>st.push({t:"cand",id,i:i+1,n:fin.length}));
      const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); } }
  if(!tr&&s.ph==="r1"&&(!m||m.k==="th"||m.k==="lv")){ const G=s.demo?svGrDemo(s):s.grade||{}, ids=Object.keys(G);   /* 等級評價只在第一集播 */
    if(ids.length){ /* 11/24 照 PD 第一集：先一間公司一間公司入場（公司本身就是看點），之後也照公司順序上台評價 */
      const coOf=id=>svCoName(svById(id)||{}), cos=[...new Set(ids.map(coOf))].sort((a,b)=>(a==="個人練習生")-(b==="個人練習生")||svHash(s.id+a)-svHash(s.id+b));
      cos.forEach(co=>st.push({t:"co",co,ids:ids.filter(id=>coOf(id)===co)}));
      ids.sort((a,b)=>cos.indexOf(coOf(a))-cos.indexOf(coOf(b))||svHash(s.id+"ev"+a)-svHash(s.id+"ev"+b)); st.push({t:"evo"}); const pi=st.findIndex(z=>z.t==="pr"); if(pi>=0) st.push(st.splice(pi,1)[0]); const t1=svPhT0(s), t0=t1-SV_DUR.recruit*864e5, LV=svStages("r1","lv"), mont=[];
      ids.forEach((id,i)=>{ const t=svById(id)||{}, y=LV.find(z=>z.tid===id), fr=t.real&&!s.demo?(y&&y.ts?(y.ts>t1?.5:(y.ts-t0)/Math.max(1,t1-t0)):1):-1, r=(Math.imul(svHash(id+"ev"+s.id),2654435761)>>>16)%100;
        const ed=t.real&&!s.demo&&!y?"evil":t.real&&!s.demo?(fr>.75?"evil":fr<.4?"focus":r<70?"focus":"evil"):fr>.75?(r<70?"evil":"none"):fr>=0&&fr<.4?(r<75?"focus":"mont"):i<2?"focus":r<38?"focus":r<55?"evil":r<85?"mont":"none";   /* 11/24 真人有交就一定有鏡頭（整段／惡剪／合集），不會完全沒鏡頭 */
        if(!st.some(z=>z.t==="nx"&&z.co===coOf(id))){ if(mont.length) st.push({t:"evm",ids:mont.splice(0)}); st.push({t:"nx",co:coOf(id)}); } if(ed==="mont") mont.push(id); else if(ed!=="none") st.push({t:"ev",id,ed,lt:fr>.75,p:0},{t:"ev",id,ed,lt:fr>.75,p:1}); });
      if(mont.length) st.push({t:"evm",ids:mont.splice(0)});   /* 11/24 合集放在那間公司的評價最後，不會插在別人的表演和講評中間 */
      st.push({t:"gr"}); const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); } }   /* 等級評價播完才公布這週的主題曲任務 */
  /* 11/24 節目剪輯：不是每個人都有一樣的鏡頭。有人整段播（focus）、有人被惡剪（evil）、有人只在合集閃過（mont）、有人完全沒鏡頭。照季＋任務固定，大家看到的一樣 */
  /* 11/24 每一集播的是「上一個任務」大家交的舞台（剪輯過），最後才公布這週的新任務；第一集播的是等級評價 */
  const pv=svPrevMs(s), pm=pv&&pv.m;
  if(pm&&pm.k!=="lv"){ const L=svStages(pv.ph,pm.k).slice().sort((a,b)=>svHash(s.id+a.id)-svHash(s.id+b.id)), mont=[];
    const P0=((s.t0s||{})[pv.ph]||svPhT0(s)), t0=P0+pm.d[0]*864e5, t1=P0+pm.d[1]*864e5; const m=pm;
    L.forEach((x,i)=>{ const r=(Math.imul(svHash(x.tid+"ed"+s.id+m.k),2654435761)>>>16)%100, t=svById(x.tid)||{}, fr=t.real&&x.ts?(x.ts-t0)/Math.max(1,t1-t0):-1;
      let ed=fr>.75?(r<70?"evil":"none"):fr>=0&&fr<.4?(r<75?"focus":"mont"):i<2?"focus":r<38?"focus":r<58?"evil":r<82?"mont":"none"; if(t.real&&!s.demo&&(ed==="none"||ed==="mont")) ed=fr>.75?"evil":"focus";   /* 11/24 真人有交一定整段播＋後採訪，不會只在合集閃過 */
      if(s.ph==="final"&&ed==="evil") ed="focus"; if(ed==="mont") mont.push(x.id); else if(ed!=="none") st.push({t:"stg",id:x.id,ed,lt:fr>.75&&ed==="evil",ph:pv.ph}); });   /* 決賽前後不惡剪 */
    if(mont.length){ const fi=st.findIndex(z=>z.t==="stg"), nS=st.filter(z=>z.t==="stg").length; st.splice(fi<0?st.length:fi+Math.ceil(nS/2),0,{t:"mont",ids:mont.slice(0,6),ph:pv.ph}); }   /* 合集放在舞台們的中間，不會插進候補介紹 */
    const mi=st.findIndex(z=>z.t==="ms"); if(mi>=0) st.push(st.splice(mi,1)[0]); }
  st.push({t:"end"}); return st; }
/* 這一集的首播：任務開始那天晚上六點。首播一小時內在看＝LIVE，其他時間都是重播 */
const svShLive=s=>{ if(s.demo) return true; const m=svMsNow(s); let air=svPhT0(s)+((m&&m.d[0])||0)*864e5; if(s.airAt&&s.ph==="r1"&&Math.abs(s.airAt-air)<6*36e5) air=s.airAt; return Date.now()>=air&&Date.now()<air+36e5; };
const svShOpenTx=(s,m)=>s.ph==="r1"&&m&&m.k!=="lv"&&svDayN(s)<=7?"國民製作人們，《PRODUCE DAY》開始了！練習生們，一個一個進場了。":`國民製作人們，晚上好！${m?`這週的任務是「${esc(m.t)}」。`:""}`;
const SV_MSTV={th:"等級出來了，接下來是主題曲。照班級練習，C 位是誰呢？",gb:"這週是組別對決。同一首歌，兩組對決，贏的那組每個人都加分。",po:"這週是 Position 評價。Vocal、Rap、Dance，挑自己最強的。",co:"這週是概念評價。新歌、新概念。",de:"最後的舞台。出道組，今天決定。"};
/* 11/24 入場和上台前的竊竊私語：看公司有不有名，練習生、導師的反應不一樣 */
const svCoTier=co=>/^(HYBE|SM|JYP|YG)/i.test(co)?"big":co==="個人練習生"?"solo":/BLUE HOUR/i.test(co)?"mid":"small";
const SV_WH={big:["（全場一陣騷動）「是 {co} 欸……」","「大公司來了……」","「她們一定很強吧。」","（後排有人站起來看）","「完了，是 {co}。」","「我就知道 {co} 會來。」","（有人偷偷拿手機查名字）","「她們的衣服好整齊……」","「感覺練很久了。」","「好緊張，跟她們比……」"],
  mid:["「{co}……有聽過。」","「是那個團的公司吧？」","（有人點點頭）","「{co} 的練習生不好惹喔。」","「聽說她們很會跳。」","「中間那個好漂亮……」","「{co} 這次派了幾個？」"],
  small:["「{co}？那是哪裡？」","（全場安靜了一下）","「第一次聽到……」","「好像是新公司。」","「沒關係，小公司也有很強的。」","（有人小聲問旁邊的人）","「她們看起來好緊張。」","「名字好可愛。」","「我搜不到欸……」","（前排有人回頭看）"],
  solo:["「個人練習生……好勇敢。」","「一個人來的欸。」","（大家互看了一眼）","「沒有公司也能來喔？」","「她坐哪裡啊？」","「一個人一定很辛苦。」"]};
const SV_WHM={big:["導師：「期待一下。」","導師們互看了一眼"],mid:["導師：「好，開始吧。」"],small:["導師在名單上找了一下名字","導師：「沒聽過的公司，更要好好看。」"],solo:["導師：「一個人準備很辛苦吧。」"]};
/* 11/24 一位用「她」，兩位以上用「她們」；男團換成「他」 */
const svHe=(s,t,n)=>{ t=String(t||""); if(n===1) t=t.replace(/她們/g,"她"); if(s&&s.g==="b") t=t.replace(/她/g,"他"); return t; };
function svWh(s,co,n,k){ const cnt=svAll().filter(t=>svCoName(t)===co).length, tr=svCoTier(co), L=SV_WH[tr].filter(x=>cnt>1||!/中間那個|派了幾個/.test(x)), M=SV_WHM[tr], h=svHash(s.id+co+(k||"")), out=[];
  const same=[...new Set(svAll().map(t=>svCoName(t)))].filter(c=>svCoTier(c)===tr).sort(), j=Math.max(0,same.indexOf(co)), base=(j*n*2+(k?n:0)+svHash(s.id+tr))%L.length;   /* 同一種公司輪著用，不會每間都講一樣的話 */
  for(let i=0;i<n;i++) out.push(L[(base+i)%L.length].replace("{co}",co)); if(k) out.push(M[h%M.length]);
  return `<div class="svsh-wh">${out.map(t=>`<p>${esc(svHe(s,t,cnt))}</p>`).join("")}</div>`; }
const svCoName=t=>t.co||svCoOf(t.email)||"個人練習生";
const svShMed=(y,t)=>y&&y.url?(y.kind==="v"?`<video style="${svFp(y)}" src="${esc(y.url)}" playsinline webkit-playsinline controls autoplay preload="metadata"></video>`:`<img class="svsh-img" style="${svFp(y)}" src="${esc(y.url)}" alt="">`):`<div class="svsh-nov">${svPh(t||{})}</div>`;
const SV_INT={"focus": ["老實說，我想拿 A。", "叫到我名字的時候，嚇了一跳。", "我們公司很小，所以更想被看到。", "手一直在抖……有看出來嗎？", "高音那邊有點破掉，好可惜。", "練了兩個月，就為了今天。", "媽媽應該在看吧？", "我覺得……應該有 B 吧？", "上台前一直在想動作，腦袋都白了。", "導師一直沒表情，好可怕。", "副歌那邊，我覺得還不錯。", "我很想在這裡被記住。", "鏡頭好多，我不知道要看哪裡。", "最後那個 ending，我練了好久。", "其實腳有點受傷，但我不想說。", "我想站上主題曲的 C 位。", "評語聽起來很痛，但都是對的。", "下台的時候，我才發現自己在發抖。", "我一直覺得我唱得比跳得好。", "今天的舞台，我給自己六十分。", "我不想後悔，所以全部都拿出來了。", "前面的人太強了，我有點慌。"], "evil": ["我覺得還好啊，就正常發揮。", "導師說的我不太同意。", "其他人？沒在看。", "嗯……還好吧。", "反正等級又不代表什麼。", "練習？有啊，有練。", "我本來就不太緊張。", "那個音？有破嗎？", "其他組怎樣我不知道。", "我覺得我準備得夠了。", "可能是音響的問題吧。", "嗯，下一個問題。"]};
const SV_EDLV={"focus": ["（上台前，深呼吸三次）", "導師們停下了筆", "副歌一出來，後排的練習生坐直了", "（表演結束，現場拍手）", "導師們互看了一眼", "（她的手在抖）", "高音一出來，有人摀住了嘴", "（候場時，一直在默念歌詞）", "導師點了點頭", "（結束動作，停了三秒才放下手）", "（觀眾席，有人開始跟著打拍子）", "（她看了導師一眼，又低下頭）", "Dance 導師往前坐了一點", "（表演完，她先鞠了一個很深的躬）"], "evil": ["（特寫：翻白眼）", "（別人表演時，滑頭髮）", "（被叫到名字，嘆氣）", "（看著台上，嘴角一歪）", "（導師講評時，面無表情）", "（候場時，一直照鏡子）", "音樂一下，表情就沒了", "（現場安靜）", "（別人鼓掌的時候，她沒有）", "（導師說話時，她在看指甲）", "（走上台，沒有打招呼）", "（特寫：撇嘴）"], "late": ["（候場時，在滑手機）", "（別人在暖身，她坐著）", "（最後一個走上來）", "「我準備得很充分啊。」", "（特寫：打哈欠）", "（上台前，鞋帶還沒綁好）", "（音樂下了，她才站好位置）", "（候場區，她在補妝）"]};
const SV_ED={focus:["導師：「這才叫舞台。」", "（練習室的燈，她最後一個關）", "同組成員：「她真的很拼。」", "（凌晨兩點，還在對鏡子練）", "副歌一出來，導師們互看了一眼", "導師：「好，沒什麼要說的。」", "（休息時間，她還在對動作）", "同組成員：「她幫我抓了一整晚的拍子。」", "（結束後，她一個人蹲在地上哭）", "導師：「這一週，你進步最多。」", "（她把舞步寫在手背上）", "（鏡子前，同一個動作練了二十次）", "同組成員：「有她在，我比較不怕。」", "導師：「這個表情，就對了。」"],
  evil:["導師：「這是你準備了一週的東西？」","（全場安靜）","練習時間，她在角落滑手機……","同組成員：「她都不太來練習……」","音樂一下，表情就垮了","（導師放下了筆）","導師：「你自己覺得呢？」","（同組成員互看了一眼）","同組成員：「……嗯，她有她自己的節奏吧。」","（鏡頭掃過練習室裡空著的位置）","導師翻了翻資料，沒有說話","她說，自己準備得很充分","（後排有人小聲笑了）","導師：「舞台上不會有第二次機會。」","（休息時間，她一個人坐在角落）","（特寫：隊友說話時，她翻了個白眼）","（鏡頭掃過，她一臉不耐煩）","（隊友道歉時，她冷冷地轉過頭）"],
  late:["練習時間，她在角落滑手機……","同組成員：「她都不太來練習……」","（大家已經在暖身了，她才推門進來）","練習到一半，她說要先休息一下","同組成員：「我們先練吧，不等她了。」","導師：「你這一週都在做什麼？」","（其他人還在對動作，她已經收好包包）","她打了一個大大的哈欠"]};
function svSh(){ const s=svSeason(); if(!s||!svVoting()) return; try{ S.set(acK("daisuki_sv_shw"),svShK(s)); }catch(e){} ui.svSh={i:0,st:svShSteps(s)}; svShDraw(); }
function svShDraw(){ const S0=ui.svSh, s=svSeason(); if(!S0||!s) return; const x=S0.st[S0.i], m=svMsNow(s), tr=svTrainee(s), host=t=>`<div class="aws-say"><div><small>${esc(svHostN(s))}</small><p>${t}</p></div></div>`, prog=`<div class="aws-pg"><i style="width:${Math.round(S0.i/Math.max(1,S0.st.length-1)*100)}%"></i></div>`;
  let b="";
  if(x.t==="open") b=`<div class="aws-open"><small>${SV_PH[s.ph]}・第 ${svDayN(s)} 天</small><h1><i>PRODUCE DAY</i>本週節目</h1></div>${host(svShOpenTx(s,m))}`;
  else if(x.t==="ms"){ const end=svPhT0(s)+m.d[1]*864e5; b=`<div class="aws-cat"><small>這週的任務</small><b>${esc(m.t)}</b></div>${host(SV_MSTV[m.k]||`這週練習生們要挑戰「${esc(m.t)}」，一起看看他們的表現吧！`)}`; }
  else if(x.t==="pr"){ const c=svC1(s), w=c.win||{}, y=svStages("r1","lv").find(z=>z.tid===w.id)||{};
    b=`<div class="aws-cat"><small>1 分鐘 PR</small><b>${esc(w.name||"")}</b><span class="svsh-tag">${esc(w.co||svCoOf(w.email)||"個人練習生")}</span></div><div class="aws-v">${svShMed(y,w)}</div><div class="svsh-tmr"><i></i><b id="svPrT">1:00</b></div>${w.msg?`<p class="svsh-int"><small>${esc(w.name||"")}</small>「${esc(w.msg)}」</p>`:""}${host(svHe(s,`1 號位，${esc(w.name||"")}。給她一分鐘。`))}`; }
  else if(x.t==="co"){ const L=x.ids.map(id=>svById(id)).filter(Boolean), solo=x.co==="個人練習生";
    b=`<div class="aws-cat svsh-co"><small>${solo?"INDIVIDUAL TRAINEE":"ENTERTAINMENT"}</small><b>${esc(x.co)}</b></div><div class="svsh-mont fast">${L.map(t=>`<span><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></span>`).join("")}</div>${svWh(s,x.co,2)}`; }
  else if(x.t==="qt"){ const t=svById(x.id)||{}; b=`<div class="aws-cat svsh-evil"><small>⋯⋯</small><b>${esc(t.name||"")}</b></div><div class="aws-v"><div class="svsh-nov">${svPh(t)}</div></div><p class="svsh-cut ev">${esc(svHe(s,["（她的位置，空著）","（舞台上，沒有她）","（名牌被收了起來）"][svHash(x.id)%3]))}</p>${host("沒有交舞台的練習生，就沒有舞台。")}`; }
  else if(x.t==="rc"){ const fin=[...svAlive("final")], all=svAll(), T=id=>all.find(t=>t.id===id)||{}, G0=s.grade0||s.grade||(s.demo?svGrDemo(s):{}), tile=(id,tag)=>{ const t=T(id); return `<span><i class="svsh-ph">${svPh(t)}</i>${tag||""}<b>${esc(t.name||"")}</b></span>`; };
    if(x.k==="meet") b=`<div class="aws-cat"><small>回顧</small><b>第一次見面</b></div><div class="svsh-mont fast">${fin.map(id=>tile(id,G0[id]?`<em class="sv3-gr g${G0[id]}">${G0[id]}</em>`:"")).join("")}</div>${host(svHe(s,"第一次見面那天。"))}`;
    else if(x.k==="cen"){ const c=s.grCen||(s.demo?Object.keys(G0).find(id=>G0[id]==="A"):""); b=`<div class="aws-cat"><small>回顧</small><b>主題曲 C 位</b></div><div class="svsh-mont">${c?tile(c):""}</div>${host(svHe(s,`主題曲的 C 位，是練習生們一起投出來的 ${esc(T(c).name||"")}。${c&&!fin.includes(c)?"（她，已經不在這裡了）":""}`))}`; }
    else if(x.k==="r1"){ const r=svRank("r1"), k1=(s.keep||{}).r1||[]; b=`<div class="aws-cat"><small>回顧</small><b>第一次排名發表</b></div><div class="svsh-mont">${r.slice(0,3).map((id,i)=>tile(id,`<em class="svsh-rk">${i+1}</em>`)).join("")}</div>${host(`第一次排名發表，1 位是 ${esc(T(r[0]).name||"")}。${k1.length?`那天，${k1.length} 位練習生留了下來。`:""}`)}`; }
    else b=`<div class="aws-cat"><small>回顧</small><b>第二次排名發表</b></div><div class="svsh-mont fast">${fin.map(id=>tile(id)).join("")}</div>${host(`剩下 ${fin.length} 位。今天，出道組決定。`)}`; }
  else if(x.t==="cand"){ const t=svById(x.id)||{}, G0=s.grade0||s.grade||(s.demo?svGrDemo(s):{}), g0=G0[x.id], r1=((s.rk||{}).r1||svRank("r1")).indexOf(x.id)+1, sp=(t.sp||{}).r2||(t.real?t.msg:"")||svPk(S0,"itf",SV_INT.focus,x.id+"cd");
    b=`<div class="aws-cat"><small>出道組候補 ${x.i}／${x.n}</small><b>${esc(t.name||"")}</b><span class="svsh-tag">${esc(svCoName(t))}</span></div><div class="aws-v"><div class="svsh-nov">${svPh(t)}</div></div><div class="svsh-path">${g0?`<span>等級評價<b>${g0}</b></span>`:""}${r1?`<span>第一次排名<b>${r1} 位</b></span>`:""}<span>決賽<b>?</b></span></div><p class="svsh-int"><small>後採訪</small>「${esc(sp)}」</p>`; }
  else if(x.t==="nx") b=`<div class="aws-cat svsh-co"><small>NEXT</small><b>${esc(x.co)}</b></div>${svWh(s,x.co,2,"ev")}`;
  else if(x.t==="evo") b=`<div class="aws-cat"><small>EPISODE 1</small><b>等級評價</b></div><p class="svsh-how">${[...svAlive("r1")].length} 位練習生，全部入座。</p>${host("我是國民製作人代表。出道，由國民製作人決定。第一個任務，等級評價。")}`;
  else if(x.t==="ev"){ const t=svById(x.id)||{}, y=svStages("r1","lv").find(z=>z.tid===x.id)||{}, g=svGrade(t)||((s.demo?svGrDemo(s):s.grade||{})[x.id]), cm=svGrCm(s,t), ev=x.ed==="evil";
    if(!x.p){ const EP=ev&&x.lt&&svHash(x.id+"lt")%100<75?SV_EDLV.late:(SV_EDLV[x.ed]||SV_EDLV.focus), ec=svPk(S0,"ec"+(EP===SV_EDLV.late?"l":ev?"e":"f"),EP,s.id+x.id+"c"), it=y.iv?y.iv:t.real&&t.msg&&!ev?t.msg:svPk(S0,"it"+(ev?"e":"f"),SV_INT[ev?"evil":"focus"],x.id+"it");
      b=`<div class="aws-cat ${ev?"svsh-evil":""}"><small>${ev?"⋯⋯":"等級評價"}</small><b>${esc(t.name||"")}</b><span class="svsh-tag">${esc(t.co||svCoOf(t.email)||"個人練習生")}</span></div><div class="aws-v">${svShMed(y,t)}</div><p class="svsh-cut ${ev?"ev":""}">${esc(svHe(s,ec))}</p><p class="svsh-int"><small>後採訪</small>「${esc(it)}」</p><button class="svsh-skip" data-a="svShSkip">跳過，直接看等級結果 ›</button>`; }
    else b=`<div class="aws-cat"><small>${esc(cm.n)}</small><b>${esc(t.name||"")}</b></div><p class="svsh-crit">「${esc(cm.t)}」</p><div class="svsh-stamp g${g}"><i>${g}</i><small>${g} 班</small></div>`; }
  else if(x.t==="evm") b=`<div class="aws-cat"><small>等級評價</small><b>還有這些練習生</b></div><div class="svsh-mont fast">${x.ids.map(id=>{ const t=svById(id)||{}, g=svGrade(t)||((s.demo?svGrDemo(s):s.grade||{})[id]); return `<span><i class="svsh-ph">${svPh(t)}</i><em class="sv3-gr g${g}">${g}</em><b>${esc(t.name||"")}</b></span>`; }).join("")}</div>`;
  else if(x.t==="stg"){ const y=svStages(x.ph||s.ph).find(z=>z.id===x.id)||{}, t=svById(y.tid)||{}, lv=m&&svMyLv()[s.id+m.k], idx=S0.st.filter(z=>z.t==="stg").findIndex(z=>z.id===x.id)+1, tot=S0.st.filter(z=>z.t==="stg").length;
    const EP=x.ed==="evil"&&x.lt&&svHash(y.id+"lt")%100<75?SV_ED.late:(SV_ED[x.ed]||SV_ED.focus), ec=svPk(S0,"sc"+(EP===SV_ED.late?"l":x.ed),EP,s.id+y.id+"c");
    const rvM=y.mk&&(!m||y.mk!==m.k||(x.ph&&x.ph!==s.ph))?(svMsList(x.ph||s.ph).find(z=>z.k===y.mk)||{}).t:"";   /* 12/5 播的是上一個任務的舞台：標清楚是上集回顧 */
    b=`${rvM?`<p class="svsh-rv">上集回顧・${esc(rvM)}</p>`:""}<div class="aws-cat ${x.ed==="evil"?"svsh-evil":""}"><small>${x.ed==="evil"?"⋯⋯":"STAGE "+idx}</small><b>${esc(t.name||"")}</b>${y.team||y.pos?`<span class="svsh-tag">${esc(svTmLab(y))}</span>`:""}</div><div class="aws-v">${svShMed(y,t)}</div><p class="svsh-cut ${x.ed==="evil"?"ev":""}">${esc(svHe(s,ec))}</p>${y.cap&&x.ed!=="evil"?`<p class="svsh-how">${esc(y.cap)}</p>`:""}${(()=>{ const ev=x.ed==="evil", P=SV_INT[ev?"evil":"focus"], it=y.iv||(t.real?"":svPk(S0,"it"+(ev?"e":"f"),P,y.id+"it")); return it?`<p class="svsh-int"><small>後採訪</small>「${esc(it)}」</p>`:""; })()}${tr||!svVoting()||(x.ph&&(x.ph!==s.ph||y.mk!==(m&&m.k)))||!svLvOpen(s,y.mk).ok?"":`<button class="aws-btn ${lv?"off":""}" data-a="svLv" data-v="${y.id}" ${lv?"disabled":""}>${lv===y.id?"♥ 投了這個舞台":lv?"這個任務投過現場票了":"♥ 投現場票"}</button>`}`; }
  else if(x.t==="gr"){ const G=s.demo?svGrDemo(s):s.grade||{}, all=svAll(), A=Object.keys(G).filter(id=>G[id]==="A").map(id=>all.find(t=>t.id===id)).filter(Boolean);
    b=`<div class="aws-cat"><small>等級評價結果</small><b>A 班 ${A.length} 位</b></div><div class="svsh-mont">${A.slice(0,6).map(t=>`<span><i class="svsh-ph">${svPh(t)}</i><em class="sv3-gr gA">A</em><b>${esc(t.name||"")}</b></span>`).join("")}</div>${host(`A 班，${A.length} 位。主題曲的分量最多。其他班，還有重新評價的機會。`)}<button class="aws-btn" data-a="svShGr">看全部等級和評語</button>`; }
  else if(x.t==="mont"){ const L=x.ids.map(id=>svStages(x.ph||s.ph).find(z=>z.id===id)).filter(Boolean);
    b=`<div class="aws-cat"><small>其他練習生的舞台</small><b>還有這些練習生</b></div><div class="svsh-mont">${L.map(y=>{ const t=svById(y.tid)||{}; return `<button data-a="svStage" data-v="${y.id}"><i class="svsh-ph">${svPh(t)}</i><b>${esc(t.name||"")}</b></button>`; }).join("")}</div>${host("還有這些練習生，也站上了舞台。")}`; }
  else if(x.t==="end"){ const L=svLeft(); b=`<div class="aws-open"><small>${SV_PH[s.ph]}</small><h1><i>SEE YOU</i>NEXT EPISODE</h1></div>${tr?host("練習生們，這週也辛苦了！別忘了在期限前交舞台，排名發表見。")+`<button class="aws-btn" data-a="svShX">回選秀</button>`:host(L?`國民製作人，今天還有 ${L} 票！快去選出你的練習生吧。`:"今天的票都投完了，明天見！")+`<button class="aws-btn" data-a="svShGo">${svFanNext(s)==="st"?"看舞台・投現場票":L?"去 PICK":"看排名"}</button>`}`; }
  clearInterval(ui.svPrI); if(x.t==="pr"){ const T0=Date.now(); ui.svPrI=setInterval(()=>{ const el=document.getElementById("svPrT"), left=Math.max(0,60-Math.floor((Date.now()-T0)/1000)); if(!el||!ui.svSh||ui.svSh.st[ui.svSh.i]!==x){ clearInterval(ui.svPrI); return; } el.textContent=left>=60?"1:00":`0:${String(left).padStart(2,"0")}`; const bar=el.previousElementSibling; if(bar) bar.style.width=(100-left/60*100)+"%"; if(!left){ clearInterval(ui.svPrI); ui.svSh.i++; svShDraw(); } },500); }
  setLayer(`<div class="aws svsh aw-c-${svTheme()==="g"?"svg":"svb"} ${(x.ed==="evil"&&!(x.t==="ev"&&x.p))||x.t==="qt"?"evil":""}" data-a="svShN"><div class="aws-beams"><i></i><i></i><i></i></div><div class="svsh-rib"><b>PRODUCE DAY</b><span>${esc(SV_PH[s.ph]||"")}・第 ${svDayN(s)} 天</span>${svShLive(s)?`<em class="live">● LIVE</em>`:`<em>重播</em>`}</div><button class="svsh-x" data-a="svShX" aria-label="關閉">${I.x||"✕"}</button><div class="aws-in">${b}</div>${x.t!=="end"?`<p class="aws-tap">點一下繼續</p>`:""}</div>`); svShSub(); }
/* 電視字幕：旁白／惡剪字幕、後採訪直接疊在畫面上，依序淡入 */
const svShSub=()=>{ const v=document.querySelector(".aws.svsh .aws-v"); if(!v) return; const L=[...document.querySelectorAll(".aws.svsh .svsh-cut,.aws.svsh .svsh-int")]; if(!L.length) return;
  const w=document.createElement("div"); w.className="svsh-tv"; const nm=(document.querySelector(".aws.svsh .aws-cat b")||{}).textContent||"", co=(document.querySelector(".aws.svsh .aws-cat .svsh-tag")||{}).textContent||""; L.forEach((p,i)=>{ const sm=p.querySelector("small"); if(sm&&nm) sm.innerHTML=`<i>${esc(co)}</i>${esc(nm)}`; if(p.classList.contains("svsh-cut")) p.textContent=p.textContent.replace(/^（(.*)）$/,"$1"); p.style.animationDelay=(.5+i*1.8)+"s"; w.appendChild(p); }); v.appendChild(w); v.classList.add("svsub"); if(v.querySelector("video")) v.classList.add("svvid"); };
document.addEventListener("click",e=>{ const t0=e.target.closest&&e.target.closest("[data-a]"); if(!t0||!/^svSh/.test(t0.dataset.a)) return; const t=t0, a=t.dataset.a; e.stopImmediatePropagation();   /* 裡面的其他按鈕（投現場票、交舞台）交給原本的處理 */
  if(a==="svSh"){ svSh(); return; }
  if(a==="svShSkip"){ const S0=ui.svSh; if(!S0) return; const k=S0.st.findIndex(z=>z.t==="gr"); if(k>0){ S0.i=k; svShDraw(); } return; }
  if(a==="svShGr"){ ui.svSh=null; layer.innerHTML=""; navTo("#/fan/core?p=survival&v=gr"); return; }
  if(a==="svShX"){ ui.svSh=null; layer.innerHTML=""; return; }
  if(a==="svShGo"){ ui.svSh=null; layer.innerHTML=""; const nx=svFanNext(svSeason()); navTo((route().role==="artist"?"#/artist?tab=foc&p=survival":"#/fan/core?p=survival")+"&v="+(nx==="st"?"st":svLeft()?"pick":"rk")); return; }
  if(a==="svShN"){ if(e.target.closest("video,.aws-v")) return; const S0=ui.svSh; if(!S0) return; if(S0.i<S0.st.length-1){ S0.i++; svShDraw(); } return; }
},true);

window.addEventListener("hashchange",()=>{ if(ui.svSh){ ui.svSh=null; layer.innerHTML=""; } });
addEventListener("hashchange",()=>{ if(!/p=survival/.test(location.hash)) ui.svShIn=0; });   /* 離開選秀主頁再回來，就再開播一次 */
addEventListener("popstate",e=>{ if(ui.svSh&&!(e.state&&e.state.svsh)){ ui.svSh=null; layer.innerHTML=""; } });   /* 節目中按返回＝關掉節目回到選秀頁 */

/* 11/24 管理員的 App 開著就會準時開播（不用等換頁） */
setInterval(()=>{ try{ if(!isAdminAcct()||document.hidden||!svCloudOk()) return; const s=svReal(); if(s&&s.end&&s.ph!=="done"&&Date.now()>=s.end){ const b=JSON.stringify(s); svTick(); const a2=svReal(); if(a2&&JSON.stringify(a2)!==b&&a2.ph!==s.ph&&!document.querySelector(".sb-moving")) render(); } }catch(e){} },15000);   /* 只有真的換階段才重畫，不會在滑動時一直重畫 */

/* 交舞台：影片取景（拖曳＝移動，滑桿＝放大） */
(function(){ let d=null; const ap=()=>{ const f=ui.svU, v=document.querySelector("#svFr video"); if(f&&v) v.setAttribute("style",svFp(f)); };
  document.addEventListener("pointerdown",e=>{ const fr=e.target.closest&&e.target.closest("#svFr"); if(!fr||!ui.svU) return; if(!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; d={x:e.clientX,y:e.clientY,p:{...ui.svU.fp},w:fr.clientWidth,h:fr.clientHeight}; try{ fr.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); });
  document.addEventListener("pointermove",e=>{ if(!d||!ui.svU) return; const k=1/Math.max(1,d.p.z); ui.svU.fp.x=Math.max(0,Math.min(100,d.p.x-(e.clientX-d.x)/d.w*100*k)); ui.svU.fp.y=Math.max(0,Math.min(100,d.p.y-(e.clientY-d.y)/d.h*100*k)); ap(); });
  addEventListener("pointerup",()=>{ d=null; }); addEventListener("pointercancel",()=>{ d=null; });
  document.addEventListener("input",e=>{ if(e.target&&e.target.id==="svFz"&&ui.svU){ if(!ui.svU.fp) ui.svU.fp={x:50,y:50,z:1}; ui.svU.fp.z=+e.target.value; ap(); } });
})();
