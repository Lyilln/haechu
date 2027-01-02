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
/* 1/2 她：提早報名關掉，回到當初說好的：選秀結束後留 3 天給大家看，之後只有出道組看得到；下一季等出道準備結束自動開招募週。
   已經報名的人留著，開季時照樣在名單裡。管理員可以在後台再打開 */
const SVPO="daisuki_sv_preopen", svPreOpen=()=>{ const s=svReal(), o=S.get(SVPO,null); return !!(s&&o&&o.id===s.id&&o.on); };
const svEnd3=s=>{ const t=(s.t0s||{}).prep||(s.ends||{}).final||0; return !!t&&Date.now()<t+3*864e5; };
const svMyPre=()=>{ const s=svReal(), me=myEmail(); if(!svPreOn(s)) return null; return (S.get(SVE,[])||[]).find(e=>e&&e.sid===svNextSid(s)&&e.email===me&&!e.out)||null; };
/* 12/23 後台：下一季已經報名的人 */
function svPreAdm(s){ const OP=svPreOpen(), W=svWonSet(), A0=(S.get(SVE,[])||[]).filter(e=>e&&e.sid===svNextSid(s)), BL=A0.filter(e=>e.bar||!e.out&&svNoGo(e.email,W)), L=A0.filter(e=>!e.out&&!svNoGo(e.email,W)).sort((a,b)=>(a.ts||0)-(b.ts||0)), md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
  return `<section class="card studio sva-card"><b class="sva-ct">${OP?"提早報名：開著":"提早報名：已關閉"}</b><p class="ae-tip">${OP?"大家都看得到選秀頁，可以先報名下一季。":`選秀頁只剩出道組和管理員看得到。${s.ph==="prep"&&s.end?`${md(s.end)} 出道準備結束後，`:""}會自動開始下一季的招募週，已經報名的 ${L.length} 位會留著。`}</p><button class="sva-save" data-a="svPreTg">${OP?"關閉提早報名":"再打開提早報名"}</button></section><div class="sva-h">第 ${(s.no||1)+1} 季報名・${L.length} 位</div><section class="card studio sva-card sva-list sva-pre">${L.length?L.map((e,i)=>`<div class="sva-r"><span class="sva-n">${i+1}</span><div class="sva-nm"><b>${esc(e.name||"")}</b><small>@${esc(acctUser(e.email))}・${esc(svCoOf(e.email)||e.co||"個人練習生")}${e.ts?`・${md(e.ts)} 報名`:""}・${(()=>{ const x=acSex(e.email), bad=x&&((s.g==="b")?x!=="m":x!=="f"); return x?(bad?`<b style="color:#E0408A">${x==="m"?"男":"女"}・性別不符</b>`:(x==="m"?"男":"女")):`<span style="color:#E0408A">性別未設定</span>`; })()}</small></div></div>`).join(""):`<p class="ae-tip">還沒有人報名。</p>`}${BL.length?`<p class="ae-tip"><b>不能報名，沒有算進去</b><br>${BL.map(e=>`${esc(e.name||"")}（@${esc(acctUser(e.email))}）：${esc((svNoGo(e.email,W)||{}).a||"出道組")}`).join("<br>")}</p>`:""}</section>`; }
function svNextHtml(s){ if(!s||s.demo) return ""; const md=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()}`; };
  if(s.ph==="final") return `<div class="sv-next"><b>第 ${(s.no||1)+1} 季練習生招募</b><span>${s.end?md(s.end):"出道組發表那天"} 開放報名（出道組發表那天）</span></div>`;
  if(!svPreOn(s)) return ""; if(!svPreOpen()){ const m0=svNoGo(myEmail(),svWonSet())?null:svMyPre(), d0=s.ph==="prep"&&s.end?md(s.end):""; return m0||d0?`<div class="sv-next"><b>第 ${(s.no||1)+1} 季${d0?` ${d0} 開始招募`:""}</b>${m0?`<em>你已經報名了（${esc(m0.name)}），開季時會直接在名單裡</em><button class="sv-next-q" data-a="svQuit">取消報名</button>`:""}</div>`:""; } const W=svWonSet(), bar=svNoGo(myEmail(),W), me=bar?null:svMyPre(), n=(S.get(SVE,[])||[]).filter(e=>e&&e.sid===svNextSid(s)&&!e.out&&!svNoGo(e.email,W)).length, op=s.ph==="prep"&&s.end?md(s.end):"";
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
/* 舊名字：別的地方還在用 */
const svTileSub=()=>{ const s=svSeason(); if(!s) return "還沒開始"; if(svVoting()){ const tr=svTrainee(s); if(tr) return svHid(s)?"排名保密中":`我現在第 ${svRank().indexOf(tr.id)+1} 位`; return svLeft()?`今天還有 ${svLeft()} 票`:"今天投完了"; } if(svPreOn(s)) return svPreOpen()?"下一季報名中":SV_PH.prep||""; return SV_PH[s.ph]||""; };
/* 每位參賽者在「這一輪」的分數：真人＝粉絲的票＋管理員加分；虛擬＝每天自動長一點（跟著真人的平均走，比較自然） */
const SV_SP_P={"r1": [["國民製作人，謝謝你們。", "我以為我會在這裡結束……", "叫到我名字的時候，腦袋一片空白。", "老實說今天好怕。", "真的嗎？是我嗎？", "我一直在等，等到手都冰了。", "剛剛一直不敢抬頭。", "我沒想到會被叫到。", "先深呼吸一下……好。", "說好不哭的。", "我的腿還在抖。", "怎麼辦，準備好的話都忘了。", "這個名次，比我想的高好多。", "剛剛旁邊的朋友一直握著我的手。", "我是不是在做夢？", "第一次站在這麼高的地方。", "啊……我先擦一下眼淚。", "等級評價那天，我真的以為完蛋了。", "我差一點就放棄了。", "謝謝，真的謝謝。", "我一直覺得自己會在後面。", "聽到名字的那一秒，我整個人跳起來。"], ["每天練到凌晨，就是為了今天。", "我知道我還有很多不夠的地方。", "聽說有人每天幫我投票，真的好感動。", "一起練習的大家，謝謝。", "媽，你有在看嗎？", "公司的老師們，我沒有讓你們丟臉吧？", "主題曲那幾天，我每天都在哭。", "我會把每一票都記著。", "室友每天都幫我加油。", "我們公司只有我一個人來，所以更想撐下去。", "在 F 班的時候，我真的很想回家。", "我想讓大家看到，我不只這樣。", "今天早上，我還在練那段副歌。", "爸爸應該也在看吧。", "之前一直被說不夠自信。", "我還是會緊張，但我不想逃。", "我的粉絲雖然不多，但我都知道你們在。", "導師說的話，我每天都記在本子上。", "朋友一直問我還好嗎，現在我可以說，我很好。", "排名不是全部，但我還是好開心。", "來這裡之前，我練了三年。", "每一則留言，我都有偷偷看。"], ["下一輪見！", "下一個舞台會更好。", "我會更努力的！", "請再相信我一次。", "謝謝大家！", "請繼續看著我。", "我不會讓你們失望。", "我會練到最好為止。", "請期待我的 Position 舞台！", "我會再往上爬。", "這只是開始。", "我愛你們！", "我們第二輪見。", "請一定要再投給我。", "下次，我想站更前面。", "我會變得更好。", "請記住我的名字。", "謝謝，我會加油的。", "我還想走更遠。", "陪我走下去吧。", "我會用舞台回答。", "請多多照顧！"]], "r2": [["剛剛真的以為是別人。", "說好不哭的……對不起。", "這兩週好累。", "Position 評價的時候，差點放棄。", "好多朋友走了。", "我還在這裡，真的嗎？", "名次往上跳了好多。", "我剛剛一直在發抖。", "我以為這次會掉下去。", "一直聽到別人的名字，我好怕。", "先恭喜留下來的大家。", "這次真的好險。", "我不知道該說什麼。", "看到這個名次，我愣住了。", "我一直盯著螢幕看。", "心臟快跳出來了。"], ["朋友跟我說，你可以的。", "我現在敢說了，我想出道。", "我要謝謝的人太多了。", "家人每天都在看。", "每次排名，都更想出道。", "走掉的朋友，我會連她們的份一起。", "概念評價那首歌，我真的很喜歡。", "當隊長很辛苦，但很值得。", "這次的組員，謝謝你們。", "一直有人說我不行，我想證明給他們看。", "被導師罵的那天，我哭了一整晚。", "這次站 Vocal，我終於有一點自信了。", "我知道我進步很慢，但我沒有停。", "收到的每一則留言我都有看。", "宿舍的燈，我每天都最後一個關。", "我以前很怕站中間。"], ["決賽見！", "請把我送上出道組！", "剩下的路，我會更拼。", "一定不會讓你們後悔。", "陪我走完吧。", "謝謝！", "我想出道。", "最後一段路，拜託了。", "決賽的舞台，我會拿出全部。", "請再投我一次。", "我會撐到最後。", "我們決賽見。", "不會白費你們的票。", "請看到最後。", "我會帶著大家的心意上台。", "謝謝，我愛你們。"]], "final": [["國民製作人……我出道了。", "真的出道了嗎？", "腿一直在抖。", "第一天到今天，好像在做夢。", "這個名字，我等了好多年。", "謝謝每一票。", "我到現在還不敢相信。", "剛剛閉著眼睛在祈禱。", "我先跟大家鞠個躬。", "終於……終於。", "說不出話來了。", "我一直以為我會在下面看。"], ["媽，我做到了。", "第一次排名的時候，我還在後面。", "一起走到最後的大家，你們都很棒。", "練習生的日子結束了。", "以後也請一直看著我們。", "我會記得今天。", "沒出道的朋友們，我們以後一定會在舞台上見。", "在 F 班的那個我，要是看到今天就好了。", "練習了五年，好像都值得了。", "公司的大家，謝謝你們等我。", "我會好好照顧成員們。", "每一個投票給我的人，謝謝。"], ["我會用舞台回報你們。", "謝謝，我愛你們！", "往後請多多指教！", "我們一起走花路吧！", "國民製作人，謝謝你們選了我。", "我們會讓大家驕傲的。", "出道舞台見！", "我們會一直在一起的。", "不會讓你們後悔選了我。", "以後也請多多支持我們。", "謝謝，真的謝謝。", "我們要走得很遠很遠。"]]};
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
/* 11/24 進行中的這一季也對齊到晚上六點（每個時間點改成同一天的 18:00，只做一次） */
/* 11/24 修正：開播那一刻把「等級評價沒交」的真人誤判成棄賽 → 全部救回來，撤掉「宣布退出」的新聞和通知（只做一次） */
/* 等級也重算，被漏掉的人補上等級 */
/* 11/24 第二次修正：上一次誤判是因為管理員開著示範，系統拿示範的舞台去比 → 真人交過的都沒被看到。
   棄賽全部撤回、等級用真的舞台重算、用示範名字發出去的節目新聞撤掉重發（只做一次） */
/* 12/2 救回：第一輪主題曲期限一到，沒交舞台的真人被判成棄賽（第一輪不該這樣）→ 全部救回、撤掉「宣布退出」新聞和動態（只做一次） */
function svOutUndo3(){ const s=svReal(); if(!s||svRehOn()||s.outUndo3||!isAdminAcct()||s.ph!=="r1") return; const nd={...(s.newsDone||{})}; Object.keys(nd).filter(k=>/^out/.test(k)).forEach(k=>delete nd[k]);
  try{ const NW=S.get(K.news,[])||[], rm=new Set(NW.filter(n=>n&&n.pd&&/宣布退出/.test(n.title||"")).map(n=>n.id)); if(rm.size){ S.set(K.news,NW.filter(n=>!rm.has(n.id))); const F=S.get(K.feed,[])||[]; S.set(K.feed,F.filter(x=>!(x&&x.newsId&&rm.has(x.newsId)))); } }catch(e){}
  S.set(SVS,{...s,out:[],newsDone:nd,outUndo3:1});
  try{ const s3=svReal(), P={...(s3.grPub||{})}; if(P.th&&s3.grade0){ const g=svGrPub({...s3,grade:s3.grade0},"th"); S.set(SVS,{...g,grPub:P,grCen:s3.grCen}); } }catch(e){} }   /* 主題曲等級照所有人重算（被漏掉的人補上），已公布的 C 位不變 */
/* 11/24 18:00 那一集當作播出失誤：退回「招募結束、等開播」，18:30 重新開播；自動發的新聞、通知、等級、棄賽全部收回（只做一次） */
/* 11/24 補：重播時間被「對齊六點」改回 18:00 → 改回 18:30；已經在 18:00 開了的，18:30 前退回等開播（只做一次） */
/* 11/24 再延一次：20:00 才開播（影片修好再播），18:30 那集收回（只做一次） */
/* 11/24 20:00 正式開播後，節目新聞照新的時間重發一次（18:30 那批被刪掉了，記號還在所以沒重發） */
/* 11/30 救回：某支手機用很久以前存的舊資料，在 11/30 19:16 把第一輪「重新開播」（時間變成現在、等級被清掉、發了首播新聞）
   → 時間改回 11/24 原本的時間表、等級照原本的舞台重算（公布時間不變，不會再跳一次）、撤掉那則首播新聞和通知（只做一次） */
/* 11/30 救回 2：那支舊手機重新開播時，用它自己的舊名單算虛擬練習生人數（以為沒有真人）→ 雲端合併後變成 35 人。
   改回「真人＋虛擬＝24」，等級照正確人數重算（公布時間不變，不會再跳一次）（只做一次） */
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
