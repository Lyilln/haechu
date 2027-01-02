/* HAECHU｜主題 TINT */
/* =========================================================
   主題（照 LINE 主題小舖）：SHOP 裡的「TINT」
   ・一套主題＝素材包：封面、配色（淺色／深色各一組）、背景圖案、主角插圖、花邊、對話框裝飾、選單圖示 6 個
   ・換的地方：App 背景與文字顏色、底部選單、TIE 聊天室（背景、插圖、花邊、對話框）；TIE 的頂部和輸入列不換，維持原本的白／深色、不透明（11/18 她定）
   ・只有自己看得到；自己設過的 TIE 背景不會被蓋掉（對話框還是會跟著主題）
   ・主題有淺色＋深色兩版 → 跟著外觀切換；只有一版 → 怎麼切都維持原樣
   ・主題輪播：預設關閉，每個人自己決定
   ・團可以出一套、藝人也可以各自出；管理員自己做，或審核藝人送來的申請
   ========================================================= */
const TH_STORE="TINT";
const TH_TABS=[["home","LOVE"],["whisper","TIE"],["core","FEST"],["sns","SNS"],["shop","SHOP"],["me","ME"]];   /* 跟現在的底部選單一樣（11/17 補上 SNS） */
const TH_TABS_ART=[["home","LOVE"],["live","MEET"],["whisper","TIE"],["foc","FOC"],["sns","SNS"],["me","ME"]];
const TH_TABS_ADM=[["ad_home","總覽"],["ad_artist","藝人"],["ad_content","內容"],["ad_foc","活動"],["ad_ops","營運"]];   /* 1/2 她：管理員自己出的主題，管理端導覽列也要能放圖示；只有管理員帳號看得到這幾格 */
const TH_TABS_ALL=[...TH_TABS,["live","MEET"],["foc","FOC"],...TH_TABS_ADM];
/* 這套主題要不要出現管理端的圖示格：自己是管理員，而且是新的、官方的、或管理員出的 */
const thAdmTh=t=>{ try{ if(!isAdminAcct()) return false; if(!t||!t.owner||t.scope==="app"||t.by==="admin") return true; const a=ACCOUNTS[t.owner]; return t.owner===(session()||{}).email||!!(a&&a.role==="admin"); }catch(e){ return false; } };
const TH_COLS=[["ac","主色"],["bg","背景"],["ink","文字"],["sub","次要文字"],["bubA","藝人對話框"],["bubAB","藝人對話框邊框"],["bubM","我的對話框"],["bubMB","我的對話框邊框"],["bar","輸入列"]];
const TH_DEF={light:{ac:"#8843FB",bg:"#FAF9FC",ink:"#1D1A24",sub:"#837D90",bubA:"#FFFFFF",bubAB:"#ECE8F2",bubM:"#8843FB",bubMB:"#8843FB",bar:"#FFFFFF"},
  dark:{ac:"#A48CFF",bg:"#141219",ink:"#F3F1F7",sub:"#9A94A6",bubA:"#2A2733",bubAB:"#2A2733",bubM:"#7B35F0",bubMB:"#7B35F0",bar:"#1B1A21"}};
/* 吉祥物主題是 HAECHU 內建的免費主題：不存在資料裡，每個人都看得到 */
let MS_BUILT=null;
const msBuilt=()=>MS_BUILT||(MS_BUILT=MS_THEMES.map((m,i)=>({id:"th_ms_"+m.sp,name:m.name,desc:`HAECHU官方的免費主題。${m.name}拿著應援棒陪你追星，聊天室和選單圖示都換成${m.name}。淺色和深色都有。`,by:"admin",scope:"app",gid:"",mid:"",price:0,modes:"both",light:m.light,dark:m.dark,...msPack(m.sp,m.p,m.strip),status:"on",ts:Date.UTC(2026,9,1)-i*DAY})));
const getThemes=()=>{ const L=(S.get(K.themes,[])||[]).map(t=>t.id==="th_ms_dog"&&t.light&&/^#(CDE9C0|9ED68A)$/i.test(t.light.bar)?{...t,light:msBuilt()[1].light,dark:msBuilt()[1].dark}:t).map(t=>t.price>0&&t.price!==pxFit(t.price)?{...t,price:pxFit(t.price)}:t), have=new Set(L.map(t=>t.id)); return [...msBuilt().filter(t=>!have.has(t.id)),...L]; };
const saveThemes=L=>S.set(K.themes,L.filter(t=>!(String(t.id).startsWith("th_ms_")&&msBuilt().some(x=>x.id===t.id&&JSON.stringify(x)===JSON.stringify(t)))));
const thById=id=>{ if(String(id).startsWith("upd:")){ const t=getThemes().find(x=>x.id===id.slice(4)); return t&&t.upd?{...t,...t.upd,id:t.id}:t; } return getThemes().find(t=>t.id===id); };
/* 11/17 照 LINE：上架後藝人也能改，送出的是「更新」——審核期間舊版照常上架；有這套主題的人會收到「OOO 主題更新中」，通過後收到「OOO 主題更新完畢」 */
function thUpdNotify(){ const s=session(); if(!s||s.role==="admin") return; const own=thOwned(), seen=S.get(acK("daisuki_th_seen"),{}); let ch=false; const L=S.get(K.notifs,[]);
  own.forEach(id=>{ const t=thById(id); if(!t) return; const o=seen[id]||{v:t.ver||1,u:0}; if(!seen[id]) ch=true;
    const say=txt=>{ L.unshift({id:"n"+Date.now()+Math.random().toString(36).slice(2,5),kind:"core",direct:true,text:txt,ts:Date.now()}); S.set(K.unread,"1"); };
    if(t.upd&&o.u!==t.upd.ts){ o.u=t.upd.ts; ch=true; say(`「${t.name}」主題更新中`); }
    if((t.ver||1)>o.v){ o.v=t.ver||1; o.u=0; ch=true; say(`「${t.name}」主題更新完畢`); if(thCurId()===id) setTimeout(()=>toast(`「${t.name}」主題更新完畢`),600); }
    seen[id]=o; });
  if(ch){ S.set(acK("daisuki_th_seen"),seen); S.set(K.notifs,L.slice(0,100)); } }
/* 每個帳號自己的（藝人帳號切到粉絲端也是同一份） */
const acK=k=>{ const s=session(); const e=s&&s.email?String(s.email).toLowerCase():""; return !e||e===DEMO_FAN?k:k+"@"+e; };
const thOwned=()=>{ const L=getThemes(), se=session()||{}, me=(ACCOUNTS[se.email]||{}).member||se.member, mg=me&&MEMBERS[me]?MEMBERS[me].group:null;
  /* 11/17 官方免費的、自己做的、自己（或自己的團）的主題：不用買，直接在「我的主題」 */
  const off=L.filter(t=>t.status==="on"&&(t.scope==="app"||(se.email&&t.owner===se.email)||(me&&t.scope==="member"&&t.mid===me)||(mg&&t.scope==="group"&&t.gid===mg))).map(t=>t.id); return [...new Set([...off,...S.get(acK(K.thOwned),[])])].filter(id=>{ const t=L.find(x=>x.id===id); return t&&t.status!=="deleted"; }); };
const thCurId=()=>{ const id=S.get(acK(K.thCur),""); return id&&thOwned().includes(id)?id:""; };
const thCur=()=>{ const id=thCurId(); return id?thById(id):null; };
const thRot=()=>{ const r={on:false,every:24,last:0,sel:null,...S.get(acK(K.thRot),{})}; if(r.every<=7) r.every*=24; if(!Array.isArray(r.sel)) r.sel=[]; return r; };
const TH_EVERY=[[12,"每 12 小時"],[24,"每天"],[72,"每 3 天"],[168,"每週"]];
const thModeTxt=t=>t.modes==="both"?"淺色＋深色":t.modes==="light"?"只有淺色":"只有深色";
const thFor=t=>t.scope==="app"?"HAECHU":t.scope==="member"?(MEMBERS[t.mid]?MEMBERS[t.mid].name:""):(groupOf(t.gid)?groupOf(t.gid).name:"");
const thForce=()=>{ const t=thCur(); if(!t) return null; return t.modes==="light"?false:t.modes==="dark"?true:null; };
const thVar=(t,dark)=>{ const k=t.modes==="both"?(dark?"dark":"light"):t.modes; return {...TH_DEF[k],...((t[k])||{})}; };
const thDarkNow=()=>document.documentElement.getAttribute("data-theme")==="dark";
const hexRgb=h=>{ h=String(h||"#8843FB").replace("#",""); if(h.length===3) h=h.split("").map(c=>c+c).join(""); const n=parseInt(h,16)||0; return [n>>16&255,n>>8&255,n&255]; };
const mixHex=(h,to,k)=>{ const a=hexRgb(h), b=hexRgb(to); return "#"+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,"0")).join(""); };
const lumHex=h=>{ const [r,g,b]=hexRgb(h); return (0.2126*r+0.7152*g+0.0722*b)/255; };
const rgba=(h,a)=>{ const [r,g,b]=hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
const thTxtOn=(fill,v)=>lumHex(fill)>.6?(lumHex(v.ink)<.5?v.ink:"#1D1A24"):"#FFFFFF";
const thArtOf=t=>t.art||(t.light&&t.light.img)||(t.dark&&t.dark.img)||"";
/* 背景圖案：深色時蓋一層半透明底色，讓圖案淡一點 */
const thPat=(t,v,dark)=>t.pattern?`${dark?`linear-gradient(${rgba(v.bg,.8)},${rgba(v.bg,.8)}),`:""}url("${t.pattern}") repeat 0 0/150px,`:"";

/* 1/2 她：像素風主題。對話框可以選「像素邊」（階梯狀細邊＋小尾巴），主角可以選大小；沒選的主題跟以前一模一樣 */
function thPxB(fill,line,me){ const n=8, T=3, W=T+n+2+n, H=2*n+2, r=n-.5, F=[], O=[], dot=(x,y)=>{ const X=x>=T+n+2?x-T-n-2+.5:x<T+n?T+n-x-.5:0, Y=y<n?n-y-.5:y>=n+2?y-n-2+.5:0; return !(X&&Y)||Math.hypot(X,Y)<=r+.15; };
  const inn=(x,y)=>x>=T&&x<W&&y>=0&&y<H&&dot(x,y), tail=(x,y)=>(y===3&&x<=T+2)||(y===4&&x>=1&&x<=T+2)||(y===5&&x>=2&&x<=T+2), at=(x,y)=>inn(x,y)||tail(x,y);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(at(x,y)) (at(x-1,y)&&at(x+1,y)&&at(x,y-1)&&at(x,y+1)?F:O).push([me?W-1-x:x,y]);
  const P=L=>L.map(([x,y])=>`M${x} ${y}h1v1h-1z`).join(""), S=`<svg xmlns='http://www.w3.org/2000/svg' width='${W*8}' height='${H*8}' viewBox='0 0 ${W} ${H}' shape-rendering='crispEdges'><path fill='${fill}' d='${P(F)}'/><path fill='${line}' d='${P(O)}'/></svg>`, L=(T+n)*8, N=n*8;
  return `url("data:image/svg+xml,${encodeURIComponent(S).replace(/'/g,"%27")}") ${N} ${me?L:N} ${N} ${me?N:L} fill / 14px ${me?19.25:14}px 14px ${me?14:19.25}px / 0 ${me?5.25:0}px 0 ${me?0:5.25}px stretch`; }
const thArtZ=t=>["m","s","0"].includes(t&&t.artS)?t.artS:"";
/* 套用：寫一段樣式蓋在最後面 */
/* 主題換色：App 裡原本寫死的紫色／粉紅色（卡片底、漸層、標籤、文字…），換主題時全部換成主題的顏色
   照深淺色分開處理，深色模式的顏色不會跑到淺色模式，反過來也一樣 */
let thRcKey="";
function thRecolor(t,v){ let st=document.getElementById("thRecolor"); if(!st){ st=document.createElement("style"); st.id="thRecolor"; const th=document.getElementById("thCSS"); document.head.insertBefore(st,th||null); }
  if(!t){ st.textContent=""; thRcKey=""; return; } const key=t.id+"|"+v.ac; if(key===thRcKey) return; thRcKey=key;
  const toHsl=(r,g,b)=>{ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2; let h=0, s=0; if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; h*=60; } return [h,s,l]; };
  const toRgb=(h,s,l)=>{ const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l), f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))); return [f(0)*255,f(8)*255,f(4)*255]; };
  const [ar,ag,ab]=hexRgb(v.ac), [TH,TS]=toHsl(ar,ag,ab);
  const P=["background-color","background-image","color","-webkit-text-fill-color","text-shadow","border-top-color","border-right-color","border-bottom-color","border-left-color","box-shadow","outline-color","fill","stroke"];
  const hex2rgb=x=>x.replace(/#([0-9a-f]{3,8})\b/gi,(m,h)=>{ if(h.length===3||h.length===4) h=h.split("").map(c=>c+c).join(""); if(h.length!==6&&h.length!==8) return m; const n=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)), a=h.length===8?parseInt(h.slice(6,8),16)/255:1; return a<1?`rgba(${n[0]},${n[1]},${n[2]},${+a.toFixed(3)})`:`rgb(${n[0]},${n[1]},${n[2]})`; });
  const fix=val=>hex2rgb(val).replace(/rgba?\(([^)]+)\)/g,(m0,inner)=>{ const q=inner.split(/[\s,\/]+/).filter(Boolean).map(Number); const [r,g,b]=q, a=q.length>3?q[3]:1; if([r,g,b].some(isNaN)) return m0;
    const [h,sa,l]=toHsl(r,g,b); if(sa<.18||l<.06||l>.985||!(h>=235&&h<=350)) return m0;
    const [R2,G2,B2]=toRgb(TH,Math.min(1,sa*Math.max(.45,TS)),l); return a<1?`rgba(${Math.round(R2)},${Math.round(G2)},${Math.round(B2)},${+a.toFixed(3)})`:`rgb(${Math.round(R2)},${Math.round(G2)},${Math.round(B2)})`; });
  /* 11/17 前綴包在 :where() 裡＝不加權重：換色只蓋過 App 原本的顏色，不會蓋過主題自己指定的（例如淺色時的提示框、對話框） */
  const W1='html:where([data-th])', W2='html:where([data-th]:not([data-theme="dark"]))';
  const pre=sel=>sel.split(",").map(x=>{ x=x.trim(); if(/^html\[data-theme="dark"\]/.test(x)) return x.replace(/^html/,W1); if(/^html\b/.test(x)) return x.replace(/^html/,W2); if(x===":root") return W2; return W2+' '+x; }).join(",");
  const out=[]; const walk=rules=>{ for(const r of rules){ if(r.type===1){ if(/data-th\b|\[data-th\]|\.bzs|#hcSc|\.wlc\b|\.au-|\.th-cov|\.th-keep|\.a-nick|\.nick-me|\.toast|\.mu[23]-|\.s-(?:ts|sc|mcd|mb|ink)\b|\.mcx|\.t-tr\b|\.t-rh|\.t-foot|\.t-inp|\.from-fan|\.wk(?![a-zA-Z])|\.wkp?-|\.aws?-|\.aw(?![a-zA-Z-])/.test(r.selectorText)) continue;   /* 音樂節目卡、公放卡登場：各節目有自己的品牌色，不跟著主題換；TIE 的翻譯文字用藝人選的顏色 */   /* 主題的預覽圖（例如「基本」）是那個主題自己的顏色，不跟著目前的主題變 */ const d=[];
      for(const p2 of P){ const val=r.style.getPropertyValue(p2); if(!val||/var\(/.test(val)) continue; const nv=fix(val); if(nv!==val) d.push(`${p2}:${nv}${r.style.getPropertyPriority(p2)?"!important":""}`); }
      if(d.length) out.push(`${pre(r.selectorText)}{${d.join(";")}}`); }
    else if(r.type===4&&r.cssRules){ const b0=out.length; walk(r.cssRules); if(out.length>b0){ const inner=out.splice(b0); out.push(`@media ${r.conditionText||r.media.mediaText}{${inner.join("\n")}}`); } } } };
  [...document.styleSheets].filter(x=>x.ownerNode&&(x.ownerNode.tagName==="STYLE"||x.ownerNode.tagName==="LINK"&&x.ownerNode.dataset.app!=null)&&!["thCSS","thRecolor"].includes(x.ownerNode.id)).forEach(sh=>{ try{ walk(sh.cssRules); }catch(e){} });
  st.textContent=out.join("\n"); }
function thApplyCSS(){
  let st=document.getElementById("thCSS"); if(!st){ st=document.createElement("style"); st.id="thCSS"; document.head.appendChild(st); }
  const root=document.documentElement, t=session()?thCur():null;
  if(!t){ st.textContent=""; root.removeAttribute("data-th"); thRecolor(null); return; }
  const dark=thDarkNow(), v=thVar(t,dark), [r,g,b]=hexRgb(v.ac); try{ thRecolor(t,thVar(t,false)); }catch(e){}
  const card=dark?mixHex(v.bg,"#ffffff",.07):mixHex(v.bg,"#ffffff",.62), s2=dark?mixHex(v.bg,"#ffffff",.11):mixHex(v.bg,v.ac,.06), s3=dark?mixHex(v.bg,"#ffffff",.16):mixHex(v.bg,v.ac,.11);
  const vink=dark?mixHex(v.ac,"#ffffff",.35):mixHex(v.ac,v.ink,.35), H="html[data-th][data-theme]";
  /* 11/18 TIE 聊天室的頂部和輸入列不跟著主題：先讀沒套主題時的顏色變數，套在這兩條上（按鈕維持原本的紫色）；底色是原本的白／深色（不透明） */
  root.removeAttribute("data-th"); const cs0=getComputedStyle(root), TV=["--violet","--violet-ink","--violet-soft","--candy","--bg","--s1","--s2","--s3","--card-solid","--glass","--glass-pink","--line","--ink","--ink-2","--ink-3"].map(k=>{ const x=cs0.getPropertyValue(k).trim(); return x?`${k}:${x}`:""; }).filter(Boolean).join(";");
  root.setAttribute("data-th",t.id);
  st.textContent=`${H}{--violet:${v.ac};--violet-ink:${vink};--violet-soft:${rgba(v.ac,dark?.2:.13)};--candy:linear-gradient(135deg,${mixHex(v.ac,"#ffffff",.22)} 0%,${v.ac} 100%);--bg:${v.bg};--s1:${card};--s2:${s2};--s3:${s3};--card-solid:${card};--glass:${card};--glass-pink:${card};--line:${rgba(v.ink,dark?.12:.09)};--ink:${v.ink};--ink-2:${v.sub};--ink-3:${mixHex(v.sub,v.bg,.25)}}
${H} .t-rh,${H} .t-foot{${TV}}
${H} .wk{${TV};color:var(--ink)}
${H} .t-rh,${H} .t-foot{background:${dark?"#1B1A21":"#FFFFFF"}!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${H} body{background:${thPat(t,v,dark)}${v.bg}!important}
${H} .t-art-n b:not(.a-nick),${H} .t-acc b{color:${v.ink}!important}
${H} .bg{display:none}
${H} header.top,${H} .t-lh{background:${rgba(v.bg,.86)}!important;border-bottom-color:${rgba(v.ink,.06)}!important}
${H} .nav-in{background:${rgba(card,.92)}!important}
${H} .nav-btn.on,${H} .nav-btn.on .nav-ico{color:${vink}!important}
${H} .t-b{background:${v.bubA}!important;color:${thTxtOn(v.bubA,v)}!important;border:1.5px solid ${v.bubAB}!important;box-shadow:none!important;position:relative}
${H} .t-b.me{background:${v.bubM}!important;color:${thTxtOn(v.bubM,v)}!important;border-color:${v.bubMB}!important;text-shadow:none!important}
${["",".me"].map(m=>`${H}${H.slice(4)} :is(.t-msgs,.t-page) .t-b${m}:not(.t-stk):not(.t-recl){background:${m?v.bubM:v.bubA}!important;color:${thTxtOn(m?v.bubM:v.bubA,v)}!important;border-color:${m?v.bubMB:v.bubAB}!important}`).join("")}   /* 1/2 她：聊天室裡「我」的對話框以前被自動換色蓋掉，改成照主題設定的顏色 */
${t.px?`${H}${H.slice(4)} :is(.t-msgs,.t-page) .t-b:not(.t-stk):not(.t-recl),${H} .t-b:not(.t-stk):not(.t-recl){background:transparent!important;border-color:transparent!important;border-image:${thPxB(v.bubA,v.bubAB)}!important}${H}${H.slice(4)} :is(.t-msgs,.t-page) .t-b.me:not(.t-stk):not(.t-recl){background:transparent!important;border-color:transparent!important}${H}${H.slice(4)} :is(.t-msgs,.t-page) .t-b.me:not(.t-stk):not(.t-recl),${H} .t-b.me:not(.t-stk):not(.t-recl){border-image:${thPxB(v.bubM,v.bubMB,1)}!important}`:""}${t.deco2?`${H} .t-b::before{content:"";position:absolute;right:14px;bottom:-11px;width:20px;height:20px;background:url("${t.deco2}") center/contain no-repeat;pointer-events:none;z-index:1}${H} .t-b.me::before{right:auto;left:14px}${H} .t-b.t-stk::before,${H} .t-bw .t-media::before{display:none}`:""}${t.deco?`${H} .t-b::after{content:"";position:absolute;right:12px;top:-12px;width:18px;height:18px;background:url("${t.deco}") center/contain no-repeat;pointer-events:none}${H} .t-b.me::after{right:auto;left:12px}${H} .t-b.t-stk::after,${H} .t-bw .t-media::after,${H} .t-b:has(img,video)::after{display:none}`:""}
${H} .t-glow{display:none!important}   /* 11/18 主色光暈在主題背景上很突兀 */
${H} .t-page{background:${v.bg}!important}
${H} .t-bgl.t-default{background:${thPat(t,v,dark)}${v.bg}!important}
${H} .t-pill{color:${vink}!important;border-color:${rgba(v.ac,.25)}!important;background:${card}!important}
${H} .t-empty-ico{color:${rgba(v.ac,.6)}!important;border-color:${rgba(v.ac,.2)}!important}
${H} .t-meta span,${H} .t-time,${H} .t-day span{color:${v.sub}!important}
${(()=>{ if(1.05/(wcagLum(v.ac)+.05)>=3) return ""; /* 換成深色字：主題文字色跟主色對比夠（4.5 以上）才用，不然一律用深墨色，避免「紫底淡紫字」看不到 */
    const cr=(a,b2)=>{ const A=wcagLum(a)+.05, B=wcagLum(b2)+.05; return Math.max(A,B)/Math.min(A,B); }, on=cr(v.ink,v.ac)>=4.5?v.ink:"#1D1A24", L=thAcFillSel(); const L2=[...L,".th-dot.on"]; return `${L2.map(x=>H+" "+x).join(",")}{color:${on}!important;text-shadow:none!important}`; })()}`;
}
/* 主題的主色太淺時（例如粉橘），按鈕上的白字會看不清楚：找出所有「主色底＋白字」的地方，改成深色字 */
const wcagLum=hex=>{ const [r,g,b]=hexRgb(hex).map(x=>{ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }); return .2126*r+.7152*g+.0722*b; };
let thAcSel=null;
function thAcFillSel(){ if(thAcSel) return thAcSel; const out=new Set(), over=new Set();   // over：淺色／深色模式另外改成別的底色的，不算
  const walk=rules=>{ for(const r of rules){ if(r.type===1){ const st=r.style, bg=(st.getPropertyValue("background")+" "+st.getPropertyValue("background-color")+" "+st.getPropertyValue("background-image")), c=st.getPropertyValue("color").trim().toLowerCase();
        if(/var\(--(violet|candy)\)/.test(bg)&&/^(#fff|#ffffff|white|rgb\(255,\s*255,\s*255\))$/.test(c)) r.selectorText.split(",").forEach(x=>{ x=x.trim().replace(/^html\[data-theme\]\s+body\s+/,""); if(!/^html|:root|\[data-th/.test(x)) out.add(x); });
        else if(/^html\[data-theme\]\s+body\s/.test(r.selectorText)&&bg.trim()&&!/var\(--(violet|candy)\)/.test(bg)) r.selectorText.split(",").forEach(x=>over.add(x.trim().replace(/^html\[data-theme\]\s+body\s+/,""))); }
      else if(r.cssRules) walk(r.cssRules); } };
  [...document.styleSheets].filter(x=>x.ownerNode&&(x.ownerNode.tagName==="STYLE"||x.ownerNode.tagName==="LINK"&&x.ownerNode.dataset.app!=null)&&!["thCSS","thRecolor"].includes(x.ownerNode.id)).forEach(sh=>{ try{ walk(sh.cssRules); }catch(e){} });
  return thAcSel=[...out].filter(x=>!over.has(x)); }
/* 選單圖示：主題有放就用主題的（藝人端的 FOC 沿用 CORE 的圖） */
/* 11/17 照 LINE：每個分頁可以放兩張——平常一張、選中時換另一個動作（沒放選中那張就用平常那張） */
function thIcon(k,on){ const t=session()?thCur():null; if(!t||!t.icons) return ""; const I=t.icons; if((session()||{}).role==="admin"){ const b="ad_"+k, s=(on&&I[b+"_on"])||I[b]; return s?`<img class="th-ic ${on&&s!==I[b]?"th-on":""}" src="${s}" alt="">`:""; }   /* 管理端只用管理端自己的圖，不再拿 LOVE、FOC 的圖來頂 */
  const base=I[k]||(k==="foc"?I.core:""), src=(on&&(I[k+"_on"]||(k==="foc"&&!I.foc?I.core_on:"")))||base; return src?`<img class="th-ic ${on&&src!==base?"th-on":""}" src="${src}" alt="">`:""; }
/* 每次畫面更新都對一次：淺色／深色／跟隨系統、目前的主題，跟畫面上的不一樣就重新套（別的手機改了主題、系統切換深色時，TIE 才不會一下對一下錯） */
let thSig="";
function thSync(){ try{ const t=session()?thCur():null, fz=t?thForce():null, dk=fz==null?themeDark():fz, sig=(t?t.id+":"+(t.ts||0):"-")+"|"+(dk?1:0);
  if(sig!==thSig||document.documentElement.getAttribute("data-theme")!==(dk?"dark":"light")){ thSig=sig; applyTheme(); } }catch(e){} }
/* 主題輪播：每次畫面更新時看一下是不是該換了 */
function thRotTick(){ if(!session()) return; const R=thRot(), own=thOwned(), pool=R.sel.filter(id=>id===""||own.includes(id)); if(!R.on||pool.length<2) return; const now=Date.now(); if(R.last&&now-R.last<R.every*36e5) return;
  const cur=thCurId(), i=pool.indexOf(cur), next=pool[(i+1)%pool.length];
  S.set(acK(K.thCur),next); S.set(acK(K.thRot),{...R,last:now}); applyTheme(); }
/* TIE 聊天室：還在用預設背景時，才換成主題的背景圖案＋主角插圖＋花邊 */
function thChatBg(cls){ const t=thCur(); if(!t) return ""; const v=thVar(t,thDarkNow()), z=thArtZ(t), art=z==="0"?"":thArtOf(t);
  return `<div class="${cls} th-chat ${thDarkNow()?"dk":""}${z?" az-"+z:""}" style='background:${thPat(t,v,thDarkNow())}${v.bg}'>${art?`<img class="th-art" src="${art}" alt="">`:""}${t.strip?`<span class="th-strip" style="background-image:url('${t.strip}')"></span>`:""}</div>`; }

/* ---------- 預覽：照真的畫面縮小（主畫面、TIE 聊天室） ---------- */
function thIco(t,k,col,on){ const I=t.icons||{}, src=(on&&I[k+"_on"])||I[k]; return src?`<img src="${src}" alt="">`:`<span style="color:${col}">${NAV[{home:"love",live:"meet",whisper:"tie",core:"core",foc:"foc",sns:"sns",shop:"shop",me:"me"}[k]]||""}</span>`; }
function thMock(kind,t,dark,k=.5){ const v=thVar(t,dark), card=dark?mixHex(v.bg,"#ffffff",.07):mixHex(v.bg,"#ffffff",.62), pat=thPat(t,v,dark).replace(/"/g,"'"), z=thArtZ(t), art=z==="0"?"":thArtOf(t), pb=(f,l,me)=>t.px?`background:transparent;border-color:transparent;border-image:${thPxB(f,l,me).replace(/"/g,"&quot;")}`:`background:${f};border-color:${l}`;
  let body="";
  if(kind==="home"||kind==="admin") body=`<div class="mk-bgf" style="background:${pat}${v.bg}"></div>
    <div class="mk-hd"><b style="color:${v.ac}">${esc(APP_NAME)}</b><i style="background:${card}"></i></div>
    <div class="mk-tabs"><b style="color:${v.ink}">${kind==="admin"?"總覽":"動態"}</b>${kind==="admin"?"":`<span style="color:${v.sub}">探索</span>`}</div>
    ${[0,1].map(i=>`<div class="mk-card" style="background:${card}"><div class="mk-u"><i style="background:linear-gradient(135deg,${mixHex(v.ac,"#ffffff",.3)},${v.ac})"></i><span><b style="background:${v.ink}"></b><s style="background:${v.sub}"></s></span></div>
      <p style="background:${rgba(v.ink,.14)}"></p><p style="background:${rgba(v.ink,.14)};width:62%"></p>${i?"":`<div class="mk-pic" style="background:${rgba(v.ac,.22)}"></div>`}<div class="mk-act"><i style="background:${v.ac}"></i><i style="background:${rgba(v.ink,.25)}"></i></div></div>`).join("")}
    <div class="mk-nav" style="background:${card}">${(kind==="admin"?TH_TABS_ADM:TH_TABS).map(([key,l],i)=>`<span class="${i?"":"on"}" style="${i?"":`background:${rgba(v.ac,.14)}`}">${thIco(t,key,i?v.sub:v.ac,!i)}<small style="color:${i?v.sub:v.ink}">${l}</small></span>`).join("")}</div>`;
  if(kind==="chat"){ const bt=(f,txt)=>thTxtOn(f,v);
    const deco=(t.deco?`<img class="mk-deco" src="${t.deco}" alt="">`:"")+(t.deco2?`<img class="mk-deco mk-deco2" src="${t.deco2}" alt="">`:"");
    body=`<div class="mk-bgf" style="background:${pat}${v.bg}"></div>${art?`<img class="mk-art${z?" az-"+z:""}" src="${art}" alt="">`:""}${t.strip?`<span class="mk-strip" style="background-image:url('${t.strip}')"></span>`:""}
    <div class="mk-ch"><span style="color:${v.ink}">‹</span><b style="color:${v.ink}">${esc(t.scope==="member"&&MEMBERS[t.mid]?MEMBERS[t.mid].name:"藝人")}</b><span style="color:${v.ink}">⋮</span></div>
    <div class="mk-msgs">
      <div class="mk-l"><i style="background:linear-gradient(135deg,${mixHex(v.ac,"#ffffff",.3)},${v.ac})"></i><span class="mk-b" style="${pb(v.bubA,v.bubAB)};color:${bt(v.bubA)}">今天的舞台好開心！${deco}</span></div>
      <div class="mk-r"><span class="mk-b" style="${pb(v.bubM,v.bubMB,1)};color:${bt(v.bubM)}">辛苦了 💜${deco}</span></div>
      <div class="mk-l"><i style="background:linear-gradient(135deg,${mixHex(v.ac,"#ffffff",.3)},${v.ac})"></i><span class="mk-b" style="${pb(v.bubA,v.bubAB)};color:${bt(v.bubA)}">大家早點睡喔～${deco}</span></div>
      <div class="mk-r"><span class="mk-b" style="${pb(v.bubM,v.bubMB,1)};color:${bt(v.bubM)}">晚安！${deco}</span></div></div>
    <div class="mk-in" style="background:${v.bar}"><span style="color:${v.ink}">＋</span><i style="background:${dark?mixHex(v.bar,"#ffffff",.08):"#fff"}"></i></div>`; }
  return `<div class="mk" style="--k:${k}"><div class="mk-in0">${body}</div></div>`; }

function thCover(t,cls=""){ return t.cover?`<img class="th-cov ${cls}" src="${t.cover}" alt="">`:`<span class="th-cov ${cls}">${thMock("home",t,t.modes==="dark",.3)}</span>`; }

/* ---------- SHOP 裡的 TINT ---------- */
function thShopCard(){ const L=getThemes().filter(t=>t.status==="on"); if(!L.length) return "";
  return `<button class="card th-shop" data-a="thStore"><span class="th-shop-l"><b>${TH_STORE}</b><small>主題小舖・${L.length} 套主題</small></span><span class="th-shop-p">${L.slice(0,3).map(t=>thCover(t,"mini")).join("")}</span></button>`; }
function viewTint(id){
  const head=`<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">${TH_STORE}</div><span class="sh-sp"></span></div></header>`;
  const own=thOwned(), cur=thCurId();
  if(id&&thById(id)){ const t=thById(id), mine=own.includes(id), both=t.modes==="both", dk=both?!!ui.thPvDark:t.modes==="dark";
    return head+`<main class="page th-det">
      <div class="thd-top">${thCover(t,"big")}<div class="thd-info"><small>${esc(thFor(t))}${t.by==="admin"&&t.scope!=="app"?" 官方":""}</small><h2>${esc(t.name)}</h2><small>有效期間・無期限</small>
        <b class="thd-price">${t.price?`<i>✦</i>${fmt(t.price)}`:"免費"}</b><small>我的積分：${fmt(points())}</small></div></div>
      <div class="thd-btns">${mine?(cur===id?`<button class="btn btn-soft btn-block" disabled>使用中</button>`:`<button class="btn btn-main btn-block" data-a="thUse" data-v="${id}">套用</button>`)
        :`<button class="btn btn-main btn-block" data-a="thBuy" data-v="${id}">${t.price?"購買":"免費下載"}</button>`}</div>
      ${t.desc?`<p class="thd-desc">${esc(t.desc)}</p>`:""}
      <div class="thd-meta"><span>${t.scope==="app"?"官方免費主題":t.scope==="member"?"藝人主題":"團體主題"}</span><span>${thModeTxt(t)}</span></div>
      <div class="thd-pvh"><b>套用後的樣子</b>${both?`<div class="seg2 th-seg" style="--i:${dk?1:0}"><i class="seg2-ind"></i><button class="${dk?"":"on"}" data-a="thPv" data-v="0">淺色</button><button class="${dk?"on":""}" data-a="thPv" data-v="1">深色</button></div>`:""}</div>
      <div class="thd-pv">${["home","chat"].map(k=>`<figure>${thMock(k,t,dk,.6)}<figcaption>${{home:"主畫面",chat:"TIE 聊天室"}[k]}</figcaption></figure>`).join("")}</div>
    </main>`; }
  const on=getThemes().filter(t=>t.status==="on"), f=followed();
  const sort=L=>L.slice().sort((a,b)=>(f.includes(b.gid)-f.includes(a.gid))||(b.ts-a.ts));
  const grid=L=>L.length?`<div class="th-grid">${sort(L).map(t=>`<button class="th-it" data-a="thOpen" data-v="${t.id}">${thCover(t)}${own.includes(t.id)?`<em class="th-own">${cur===t.id?"使用中":t.scope==="app"?"已下載":"已擁有"}</em>`:""}<b>${esc(t.name)}</b><small>${t.price?`✦ ${fmt(t.price)}`:"免費"}</small></button>`).join("")}</div>`:`<p class="me-none">還沒有主題</p>`;
  return head+`<main class="page">
    <section class="card pts"><div><span>我的積分</span><b>${fmt(points())} <i>✦</i></b></div><button class="btn btn-soft btn-sm" data-a="thLook">我的主題</button></section>
    <h2 class="mf-h">HAECHU官方・免費</h2>${grid(on.filter(t=>t.scope==="app"))}
    <h2 class="mf-h">團體主題</h2>${grid(on.filter(t=>t.scope==="group"))}
    <h2 class="mf-h">藝人主題</h2>${grid(on.filter(t=>t.scope==="member"))}
  </main>`;
}
function thBuy(id){ const t=thById(id); if(!t) return;
  if(t.price&&points()<t.price){ layer.innerHTML=""; toast("積分不夠"); return; }
  if(t.price) S.set(K.points,points()-t.price);
  S.set(acK(K.thOwned),[...new Set([...S.get(acK(K.thOwned),[]),id])]);
  recordSale("theme",{gid:t.scope==="member"?null:t.gid,mid:t.scope==="member"?t.mid:null,pts:t.price||0,label:`主題・${t.name}`});
  /* 11/23 主題賣出：粉絲付的積分直接全額給藝人（藝人主題給那位；團體主題全團平分），不走 3% 分潤 */
  if(t.price){ try{ const ids=t.scope==="member"&&t.mid?[t.mid]:(typeof groupArtists==="function"?groupArtists(t.gid):[]); if(ids.length){ const L=S.get(K.ptGrants,[])||[], each=Math.floor(t.price/ids.length), now=Date.now(), b=myEmail()||"me"; ids.forEach((mid,i)=>L.push({id:`ths_${t.id}_${b}_${now.toString(36)}_${i}`,to:"art:"+mid,mid,n:each,art:1,why:`主題「${t.name}」賣出`.slice(0,30),by:"auto",ts:now})); S.set(K.ptGrants,ptGrKeep(L)); } }catch(e){} }
  layer.innerHTML=""; render();
  iosAlert("下載完成",`要現在套用「${esc(t.name)}」嗎？`,`<button data-a="tCloseLayer">稍後</button><button data-a="thUse" data-v="${id}">套用</button>`); }
function thUse(id){ S.set(acK(K.thCur),id||""); layer.innerHTML=""; applyTheme(); render(); }

/* ---------- 外觀（模式、主題一覽、輪播） ---------- */
function viewLook(){
  const m=themeMode(), own=thOwned(), cur=thCurId(), R=thRot(), f=thForce(), t=thCur();
  const ck=on=>on?`<span class="r lk-ck">✓</span>`:"";
  return `<header class="top core-top"><div class="top-row"><button class="icon-btn" data-a="back" aria-label="返回">${I.back}</button><div class="top-title">外觀</div><span class="sh-sp"></span></div></header><main class="page">
    <div class="section-h">顯示模式${f!=null?`<span class="muted">${esc(t.name)}${f?"只有深色":"只有淺色"}</span>`:""}</div>
    <section class="card">${[["light","淺色"],["dark","深色"],["system","跟隨系統"]].map(([k,l])=>`<button class="list-btn" data-a="themeSet" data-v="${k}">${l}${ck(m===k)}</button>`).join("")}</section>
    <div class="section-h">我的主題<span class="spacer"></span>${own.some(id=>thById(id).scope!=="app")?`<button class="th-edit" data-a="thEditMode">${ui.thEditMode?"完成":"編輯"}</button>`:""}</div>
    <section class="card">
      <div class="list-btn">自動換主題<button class="sw" role="switch" aria-checked="${R.on}" aria-label="主題輪播" data-a="thRotSw" style="margin-left:auto"></button></div>
      ${R.on?`<button class="list-btn" data-a="thEveryOpen">更換頻率<span class="r">${(TH_EVERY.find(x=>x[0]===R.every)||TH_EVERY[1])[1]} ›</span></button>`:""}
    </section>
    <div class="th-my">${["",...own].map(id=>{ const x=id?thById(id):null, on=R.on?R.sel.indexOf(id)+1:(cur===id), del=ui.thEditMode&&x&&x.scope!=="app";
      return `<div class="th-mi"><button class="th-mi-c" data-a="${del?"thDel":"thUse"}" data-v="${id}">${x?thCover(x):`<span class="th-cov basic"><b>${esc(APP_NAME)}</b></span>`}</button>
        ${del?`<button class="th-dot del" data-a="thDel" data-v="${id}" aria-label="刪除">${XI}</button>`:R.on?`<button class="th-dot ${on?"on":""}" data-a="thRotPick" data-v="${id}" aria-label="加入輪播">${on||""}</button>`:`<span class="th-dot ${on?"on":""}">${on?"✓":""}</span>`}
        <b>${x?esc(x.name):"基本"}</b><small>${x&&x.upd?"更新中":"有效期間・無期限"}</small></div>`; }).join("")}</div>
    <button class="btn btn-soft btn-block th-goshop" data-a="thStore">到 ${TH_STORE} 逛主題</button>
  </main>`;
}
