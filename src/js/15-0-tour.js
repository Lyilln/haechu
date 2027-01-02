/* HAECHU｜世巡、SHOP */
/* =========================================================
   世巡＋地圖
   ・藝人在 FOC 申請（名稱＋站點），管理員在 FOC → 世巡 核准／退回
   ・核准後每一站自動排成一場「演唱會燈海」（2 小時）；粉絲用 1,500 積分買票才能進場，進場就在地圖上蓋章
   ・照積分表：每一站算一場演唱會 +3,000；一年一次世巡、最多 5 站（算在「今年打歌積分」的顯示）
   ・開場前藝人可以說一句話，推播給買票的粉絲
   ・核准、每站結束、全部結束都會自動出一則娛樂新聞
   ========================================================= */
const TOUR_TIX=1500, TOUR_STOP_PTS=3000, TOUR_DONE_PTS=0, TOUR_MINS=120, TOUR_MAX_STOPS=5;
/* 一年一次：同一團、同一年（看第一站）已經有審核中或核准的世巡 */
const tourYearTaken=(gid,y)=>getTours().some(t=>t.gid===gid&&(t.status==="pending"||t.status==="approved")&&t.stops&&t.stops.length&&new Date(Math.min(...t.stops.map(x=>x.startTs))).getFullYear()===y);
const TOUR_CITIES=[["首爾",37.57,126.98],["釜山",35.18,129.08],["東京",35.68,139.69],["大阪",34.69,135.5],["名古屋",35.18,136.91],["福岡",33.59,130.4],["台北",25.03,121.56],["高雄",22.63,120.3],["香港",22.32,114.17],["澳門",22.2,113.54],["曼谷",13.76,100.5],["新加坡",1.35,103.82],["吉隆坡",3.14,101.69],["馬尼拉",14.6,120.98],["雅加達",-6.21,106.85],["胡志明市",10.82,106.63],["雪梨",-33.87,151.21],["墨爾本",-37.81,144.96],["奧克蘭",-36.85,174.76],["洛杉磯",34.05,-118.24],["舊金山",37.77,-122.42],["西雅圖",47.61,-122.33],["拉斯維加斯",36.17,-115.14],["達拉斯",32.78,-96.8],["芝加哥",41.88,-87.63],["紐約",40.71,-74.01],["亞特蘭大",33.75,-84.39],["多倫多",43.65,-79.38],["溫哥華",49.28,-123.12],["墨西哥城",19.43,-99.13],["聖保羅",-23.55,-46.63],["布宜諾斯艾利斯",-34.6,-58.38],["聖地牙哥",-33.45,-70.67],["倫敦",51.51,-0.13],["巴黎",48.86,2.35],["柏林",52.52,13.4],["阿姆斯特丹",52.37,4.9],["馬德里",40.42,-3.7],["米蘭",45.46,9.19],["杜拜",25.2,55.27]];
const cityOf=n=>TOUR_CITIES.find(c=>c[0]===n);
/* 地圖投影（Miller）：跟 TOUR_LAND 的陸地是同一套，寬 1000、高 474 */
const tourXY=(lat,lon)=>{ const Y=a=>1.25*Math.log(Math.tan(Math.PI/4+.4*a*Math.PI/180)), s=1000/(2*Math.PI); lat=Math.max(-58,Math.min(80,lat)); return [(lon+180)/360*1000,(Y(80)-Y(lat))*s]; };
const getTours=()=>(S.get(K.wtours,[])||[]).filter(t=>groupOf(t.gid)).sort((a,b)=>(b.ts||0)-(a.ts||0));
/* 示範世巡（跟示範演唱會一樣）：藝人端 HUSSEY／試玩、粉絲端試玩時才看得到；不存、不算積分、不用買票 */
function tourDemo(){ try{ const s=session(); if(!s) return null; const r=route().role; let gid=null;
    if(r==="artist"&&demoOn()){ const m=MEMBERS[demoMid()]; gid=m&&m.group; } else if(r==="fan"&&sbxOn()){ gid=coreStickGroup(); }
    if(!gid||!groupOf(gid)) return null; const D=864e5, H=36e5, n=Date.now(), d0=new Date(n); d0.setHours(19,0,0,0); const base=d0.getTime();
    const mk=(id,city,st,dur,msg)=>({id:"wtd_"+id,city,startTs:st,msg,dcc:{id:"wtdc_"+id,startTs:st,endTs:st+dur,ended:st+dur<=n}});
    /* 1/2 示範也改成新的世巡：首爾辦完、東京開著可以登機 */ const t8=new Date(n); t8.setHours(20,0,0,0); const b8=+t8-D, L3=(x)=>ccRunEnd(x)-x;
    return {id:"wt_demo",demo:true,v:2,gid,title:"示範世巡",status:"approved",ts:n,stops:[["首爾",-4,"首爾，好久不見！"],["東京",0,"東京的大家，等等見！"],["台北",4,""],["新加坡",8,""],["洛杉磯",12,""]].map(([c,d,m],i)=>mk(i+1,c,ccDayAt(b8,d,20),L3(ccDayAt(b8,d,20)),m))}; }catch(e){ return null; } }
const toursShown=()=>{ const d=tourDemo(); return d?[d,...getTours()]:getTours(); };
const tourOf=id=>toursShown().find(t=>t.id===id);
const myTix=()=>S.get(K.tourTix,{})||{}, myStamps=()=>S.get(K.tourStamp,{})||{};
const stopCC=st=>st&&st.dcc?st.dcc:st&&st.cid?S.get(K.concerts,[]).find(c=>c.id===st.cid):null;
function stopState(st){ const c=stopCC(st), n=Date.now(); if(!c) return "off"; if(c.ended||c.endTs<=n) return "done"; if(c.startTs<=n) return "live"; return "soon"; }
const tourStops=t=>(t.stops||[]).slice().sort((a,b)=>a.startTs-b.startTs);
function wtDone(t){ const L=tourStops(t).filter(st=>stopState(st)!=="off"); return L.length&&L.every(st=>stopState(st)==="done"); }
function tourPts(gid,{year=null}={}){ let n=0; getTours().filter(t=>t.gid===gid&&t.status==="approved").forEach(t=>{ const L=tourStops(t);
  L.forEach(st=>{ const c=stopCC(st); if(stopState(st)==="done"&&(!year||new Date(c.endTs).getFullYear()==year)) n+=TOUR_STOP_PTS; });
  if(wtDone(t)){ const last=stopCC(L[L.length-1]); if(!year||(last&&new Date(last.endTs).getFullYear()==year)) n+=TOUR_DONE_PTS; } }); return n; }
const tourMD=ts=>{ const d=new Date(ts); return `${d.getMonth()+1}.${pad(d.getDate())}`; };
/* 航線圖：自動拉近到「每一站都看得到」的範圍。太平洋兩邊都有站就從中間的空檔切開，首爾→洛杉磯才會往東飛，不會繞過非洲 */
/* 1/2 她：從南韓出發。第一站不是首爾的話，航線前面補一個首爾（只畫線，不算一站） */
const trFromKr=L=>L.length&&!["首爾","釜山"].includes(L[0].city)?[{id:"_kr",city:"首爾",startTs:0,kr:1},...L]:L;
function tourMapHtml(t){ const L=trFromKr(tourStops(t)), P0=L.map(st=>{ const c=cityOf(st.city)||[st.city,0,0]; return tourXY(c[1],c[2]); }); if(!P0.length) return "";
  const X=[...new Set(P0.map(p=>p[0]))].sort((a,b)=>a-b); let st0=X[0], gap=X[0]+1000-X[X.length-1]; X.forEach((x,i)=>{ if(i&&x-X[i-1]>gap){ gap=x-X[i-1]; st0=x; } });
  const P=P0.map(p=>[p[0]<st0?p[0]+1000:p[0],p[1]]), xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
  const R=1.55, w=Math.max(150,(x1-x0)*1.3,(y1-y0)*1.5*R), h=w/R, vx=(x0+x1)/2-w/2, vy=(y0+y1)/2-h/2, u=w/350, f=n=>n.toFixed(1), nx=L.findIndex(s=>!s.kr&&["live","soon"].includes(stopState(s)));
  const leg=i=>{ const a=P[i-1], p=P[i], d=Math.hypot(p[0]-a[0],p[1]-a[1]); return `M${f(a[0])} ${f(a[1])}Q${f((a[0]+p[0])/2)} ${f((a[1]+p[1])/2-d*.22)} ${f(p[0])} ${f(p[1])}`; };
  /* 城市名：上、右、左、下依序試，挑不會壓到別站和別的字的 */
  const box=[]; P.forEach(p=>box.push([p[0]-9*u,p[1]-9*u,p[0]+9*u,p[1]+9*u])); const lab=L.map((st,i)=>{ const [x,y]=P[i], W=st.city.length*14*u, H=15*u, T=[[x,y-15*u,"middle",x-W/2],[x+14*u,y+5*u,"start",x+14*u],[x-14*u,y+5*u,"end",x-14*u-W],[x,y+25*u,"middle",x-W/2]];
    const hit=q=>{ const b=[q[3],q[1]-12*u,q[3]+W,q[1]+3*u]; if(b[0]<vx+4*u||b[2]>vx+w-4*u) return 99; return box.reduce((n,c,j)=>n+(j!==i&&b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]?1:0),0); };
    const q=T.slice().sort((a,b)=>hit(a)-hit(b))[0]; box.push([q[3],q[1]-12*u,q[3]+W,q[1]+3*u]); return q; });
  return `<div class="trm"><svg viewBox="${f(vx)} ${f(vy)} ${f(w)} ${f(h)}" role="img" aria-label="${esc(t.title)} 航線"><defs><path id="trLand" d="${TOUR_LAND}"/></defs>
    ${[-1000,0,1000].filter(o=>vx<o+1000&&vx+w>o).map(o=>`<use href="#trLand" x="${o}" class="trm-l" stroke-width="${f(.6*u)}"/>`).join("")}
    ${L.slice(1).map((s,i)=>{ const go=stopState(s)==="done"||stopState(s)==="live"; return `<path d="${leg(i+1)}" class="trm-r ${go?"go":""}" stroke-width="${f(1.8*u)}" ${go?"":`stroke-dasharray="${f(.1*u)} ${f(5*u)}"`}/>`; }).join("")}
    ${L.map((s,i)=>{ const [x,y]=P[i], k=s.kr?"done":stopState(s), q=lab[i]; return `<g class="trm-p ${k} ${i===nx?"nx":""}">${i===nx?`<circle cx="${f(x)}" cy="${f(y)}" r="${f(13*u)}" class="hl"/>`:""}<circle cx="${f(x)}" cy="${f(y)}" r="${f(6*u)}" stroke-width="${f(2.6*u)}"/><text x="${f(q[0])}" y="${f(q[1])}" text-anchor="${q[2]}" font-size="${f(13.5*u)}" stroke-width="${f(4*u)}">${esc(s.city)}</text></g>`; }).join("")}</svg></div>`; }
function trmScroll(){}
/* ---------- 粉絲端（11/12 改版：入口＝大卡＋各站；點進去＝巡演護照） ---------- */
const TR_FLAG={首爾:"🇰🇷",釜山:"🇰🇷",東京:"🇯🇵",大阪:"🇯🇵",名古屋:"🇯🇵",福岡:"🇯🇵",台北:"🇹🇼",高雄:"🇹🇼",香港:"🇭🇰",澳門:"🇲🇴",曼谷:"🇹🇭",新加坡:"🇸🇬",吉隆坡:"🇲🇾",馬尼拉:"🇵🇭",雅加達:"🇮🇩",胡志明市:"🇻🇳",雪梨:"🇦🇺",墨爾本:"🇦🇺",奧克蘭:"🇳🇿",洛杉磯:"🇺🇸",舊金山:"🇺🇸",西雅圖:"🇺🇸",拉斯維加斯:"🇺🇸",達拉斯:"🇺🇸",芝加哥:"🇺🇸",紐約:"🇺🇸",亞特蘭大:"🇺🇸",多倫多:"🇨🇦",溫哥華:"🇨🇦",墨西哥城:"🇲🇽",聖保羅:"🇧🇷",布宜諾斯艾利斯:"🇦🇷",聖地牙哥:"🇨🇱",倫敦:"🇬🇧",巴黎:"🇫🇷",柏林:"🇩🇪",阿姆斯特丹:"🇳🇱",馬德里:"🇪🇸",米蘭:"🇮🇹",杜拜:"🇦🇪"};
const TR_EN={首爾:"SEOUL",釜山:"BUSAN",東京:"TOKYO",大阪:"OSAKA",名古屋:"NAGOYA",福岡:"FUKUOKA",台北:"TAIPEI",高雄:"KAOHSIUNG",香港:"HONG KONG",澳門:"MACAU",曼谷:"BANGKOK",新加坡:"SINGAPORE",吉隆坡:"KUALA LUMPUR",馬尼拉:"MANILA",雅加達:"JAKARTA",胡志明市:"HO CHI MINH",雪梨:"SYDNEY",墨爾本:"MELBOURNE",奧克蘭:"AUCKLAND",洛杉磯:"LOS ANGELES",舊金山:"SAN FRANCISCO",西雅圖:"SEATTLE",拉斯維加斯:"LAS VEGAS",達拉斯:"DALLAS",芝加哥:"CHICAGO",紐約:"NEW YORK",亞特蘭大:"ATLANTA",多倫多:"TORONTO",溫哥華:"VANCOUVER",墨西哥城:"MEXICO CITY",聖保羅:"SÃO PAULO",布宜諾斯艾利斯:"BUENOS AIRES",聖地牙哥:"SANTIAGO",倫敦:"LONDON",巴黎:"PARIS",柏林:"BERLIN",阿姆斯特丹:"AMSTERDAM",馬德里:"MADRID",米蘭:"MILAN",杜拜:"DUBAI"};
const trFlag=c=>TR_FLAG[c]||"📍";
const trYMD=ts=>{ const d=new Date(ts); return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`; };
/* 一站的購票／進場按鈕（粉絲端入口和護照共用） */
function trTag(t){ const L=tourStops(t), n=Date.now(); if(wtDone(t)) return "巡演完成"; if(L.some(st=>stopState(st)==="live")) return "● 進行中"; if(L.some(st=>stopState(st)==="done")) return "巡演中";
  const f=L[0], c=f&&stopCC(f); const d=c?Math.ceil((c.startTs-n)/864e5):0; return d>0?`${d} 天後開始`:"即將開始"; }
function viewTourFan(id){ const fol=followed(), stamps=myStamps();
  if(id) return viewTourPass(id);
  const L=toursShown().filter(t=>t.status==="approved").sort((a,b)=>(wtDone(a)-wtDone(b))||(fol.includes(b.gid)-fol.includes(a.gid))||((b.ts||0)-(a.ts||0)));
  if(!L.length) return coreHead("世巡")+`<main class="page xv tr2">${xvHero({tone:"g",small:"WORLD TOUR",title:"目前沒有世界巡演",meta:"藝人申請、管理員核准後，巡演就會出現在這裡"})}
    ${xvSh("要怎麼參加")}${xvHow([["🎫",`每站買票<br>${fmt(TOUR_TIX)} 積分`],["🗺️","進場就<br>蓋一個章"],["📘","蓋滿五站<br>護照變金色"],["💰","剩下全買<br>打 9 折"]])}</main>`;
  const t=L[0], g=groupOf(t.gid), S2=tourStops(t), d=S2.filter(st=>stopState(st)==="done").length, nS=S2.filter(st=>stamps[st.id]).length;
  return coreHead("世巡")+`<main class="page xv tr2">${laTour(t)}
    ${L.length>1?xvSh("其他巡演",`${L.length-1} 個`)+L.slice(1).map(x=>{ const gg=groupOf(x.gid), LL=tourStops(x), dd=LL.filter(st=>stopState(st)==="done").length; return xvRow({...xvGAv(x.gid),title:`${esc(gg.name)}〈${esc(x.title)}〉`,sub:`${LL.length} 站・${wtDone(x)?"巡演完成":`已完成 ${dd} 站`}`,right:xvChip(trTag(x),wtDone(x)?"":"on"),attrs:`data-a="tourOpen" data-v="${x.id}"`}); }).join(""):""}</main>`; }
/* 巡演護照（1/1 重做）：一本真的會翻開的護照。封面往上翻 → 上面是資料頁、下面是蓋章頁；下面接「現在要做的那一站」、航線、其他站。全部蓋滿封面變金色 */
const TR_IATA={首爾:"ICN",釜山:"PUS",東京:"NRT",大阪:"KIX",名古屋:"NGO",福岡:"FUK",台北:"TPE",高雄:"KHH",香港:"HKG",澳門:"MFM",曼谷:"BKK",新加坡:"SIN",吉隆坡:"KUL",馬尼拉:"MNL",雅加達:"CGK",胡志明市:"SGN",雪梨:"SYD",墨爾本:"MEL",奧克蘭:"AKL",洛杉磯:"LAX",舊金山:"SFO",西雅圖:"SEA",拉斯維加斯:"LAS",達拉斯:"DFW",芝加哥:"ORD",紐約:"JFK",亞特蘭大:"ATL",多倫多:"YYZ",溫哥華:"YVR",墨西哥城:"MEX",聖保羅:"GRU",布宜諾斯艾利斯:"EZE",聖地牙哥:"SCL",倫敦:"LHR",巴黎:"CDG",柏林:"BER",阿姆斯特丹:"AMS",馬德里:"MAD",米蘭:"MXP",杜拜:"DXB"};
const trCode=c=>TR_IATA[c]||(TR_EN[c]||c).slice(0,3);
const TR_INK=["#A3303F","#2B4C9B","#2C6E55","#5A3A8E","#2A2F3A"];
/* 印章：每一站形狀、顏色、角度都不一樣；還沒去的只印淡淡的框 */
function trSeal(st,i,ts,sub){ const en=TR_EN[st.city]||st.city, k=i%5, fs=Math.min(k===1?21:19,(k===0||k===2?128:140)/Math.max(4,en.length)), dt=ts?trYMD(ts):sub, c=ts?TR_INK[k]:"#9C9482", T=(y,s,t,x="")=>`<text x="70" y="${y}" font-size="${s}" ${x}>${esc(t)}</text>`;
  const sh=(w,o)=>[`<circle cx="70" cy="60" r="${54-o}" stroke-width="${w}"/>`,`<rect x="${6+o}" y="${18+o}" width="${128-2*o}" height="${84-2*o}" rx="${9-o*.6}" stroke-width="${w}"/>`,`<path d="M${36+o*.5} ${9+o}H${104-o*.5}L${134-o} 60L${104-o*.5} ${111-o}H${36+o*.5}L${6+o} 60Z" stroke-width="${w}" stroke-linejoin="round"/>`,`<ellipse cx="70" cy="60" rx="${65-o}" ry="${46-o}" stroke-width="${w}"/>`,`<path d="M${9+o} ${20+o}H${131-o}V${74-o*.2}Q${131-o} ${104-o} 70 ${112-o}Q${9+o} ${104-o} ${9+o} ${74-o*.2}Z" stroke-width="${w}" stroke-linejoin="round"/>`][k];
  const pl=`<path transform="translate(70 ${k===1||k===4?37:34}) scale(.62) translate(-12 -12)" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" stroke="none"/>`;
  return `<svg viewBox="0 0 140 120" style="color:${c}" role="img" aria-label="${esc(st.city)} ${esc(dt)}"><g fill="none" stroke="currentColor">${ts?sh(3.2,0)+sh(1,6):sh(1.4,0)}</g><g fill="currentColor" text-anchor="middle">${ts?pl:""}${T(ts?67:62,fs,en,'font-weight="800" letter-spacing=".4"')}${T(ts?84:80,ts?12.5:13.5,dt,'font-weight="700"')}</g></svg>`; }
const TR_POS={1:[[50,50]],2:[[28,50],[72,50]],3:[[20,34],[52,64],[81,34]],4:[[25,28],[73,27],[28,74],[75,74]],5:[[18,27],[50,30],[82,26],[33,75],[68,74]]}, TR_ROT=[-9,5,-4,8,-6];
function trCovCol(gid){ const m=/#([0-9a-f]{6})/i.exec(gTheme(gid)||""), v=m?[0,2,4].map(i=>parseInt(m[1].substr(i,2),16)/255):[.12,.23,.37], a=Math.max(...v), b=Math.min(...v), d=a-b; let h=216; if(d>.06) h=Math.round(60*(a===v[0]?((v[1]-v[2])/d+6)%6:a===v[1]?(v[2]-v[0])/d+2:(v[0]-v[1])/d+4)); return `hsl(${h},${d>.06?40:34}%,20%)`; }
const trEmb='<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="40" cy="40" r="25"/><ellipse cx="40" cy="40" rx="11" ry="25"/><path d="M15 40h50M19 27.5h42M19 52.5h42M40 15v50"/><circle cx="40" cy="40" r="35" stroke-width="1"/><circle cx="40" cy="40" r="38" stroke-width=".8" stroke-dasharray="1 2.4"/></svg>';
const trStampsOf=t=>{ const s={...myStamps()}; if(t.demo) tourStops(t).slice(0,ui.trPv?2:1).forEach(x=>{ s[x.id]=x.startTs; }); return s; };   /* 示範世巡先蓋兩站，看得到蓋起來的樣子（不存） */
function trBuyBtn(t,st){ if(trV(t)) return trFlyOk(t,st)?`<button class="hpt-go" data-a="trGo" data-v="${t.id}" data-s="${st.id}">登機</button>`:trHome(st)&&stopState(st)==="live"?`<button class="hpt-go" data-a="coreGo" data-v="concert">進場</button>`:""; const s=stopState(st), has=t.demo||!!myTix()[st.id]; if(s==="off"||s==="done") return ""; if(s==="live"&&has) return `<button class="hpt-go" ${t.demo?'data-a="lsDemoPlay" data-v="demo"':'data-a="concertOn"'}>進場</button>`; return has?"":`<button class="hpt-go" data-a="tourBuy" data-v="${t.id}" data-s="${st.id}">購票　${fmt(TOUR_TIX)} 積分</button>`; }
function trWhen(t,st){ const s=stopState(st), c=stopCC(st), d=c?Math.ceil((dayStart(c.startTs)-dayStart(Date.now()))/864e5):0; return s==="live"?"進行中":d<=0?"今天":d===1?"明天":`還有 ${d} 天`; }
function viewTourPass(id){ const t=tourOf(id); if(!t||t.status!=="approved") return coreHead("世巡")+`<main class="page"><p class="me-none">這個巡演已經取消</p></main>`;
  const g=groupOf(t.gid), L=tourStops(t), live=L.filter(st=>stopState(st)!=="off"), stamps=trStampsOf(t), nS=live.filter(st=>stamps[st.id]).length, full=live.length&&nS===live.length, tix=myTix(), me=myEmail()||"", u=cmAvU(me,t.gid), nm=String(acctUser(me)||"FAN");
  ui.trAnim=ui.trAnim||{}; ui.trOpen=ui.trOpen||{}; const fresh=st=>{ const ts=stamps[st.id]; if(t.demo||!ts||Date.now()-ts>864e5||ui.trAnim[st.id]) return false; ui.trAnim[st.id]=1; return true; };
  const op=ui.trOpen[id]; if(op==null) setTimeout(()=>{ const b=document.querySelector(".hpb"); if(b&&ui.trOpen[id]==null){ ui.trOpen[id]=1; b.classList.add("op"); } },1300);
  const no="H"+String(strHash(me+t.id)).replace(/\D/g,"").padStart(8,"0").slice(0,8), mz=(s,n)=>(s.toUpperCase().replace(/[^A-Z0-9<]/g,"<")+"<".repeat(n)).slice(0,n), pos=TR_POS[L.length]||TR_POS[5];
  const data=`<div class="hpb-d"><div class="hpb-ph">${u?`<img src="${esc(u)}" alt="">`:`<i>${esc(ini(nm))}</i>`}</div><dl><div class="w"><dt>姓名 NAME</dt><dd>${esc(nm)}</dd></div><div class="w"><dt>巡演 TOUR</dt><dd>${esc(t.title)}</dd></div><div><dt>藝人 ARTIST</dt><dd>${esc(g.name)}</dd></div><div><dt>蓋章 STAMPS</dt><dd>${nS} / ${live.length}</dd></div></dl><p class="hpb-mz">${esc(mz("P<HCU"+(/[a-z0-9]/i.test(nm)?nm:"FAN")+"<<"+g.name,32))}<br>${esc(mz(no+"<WORLD<TOUR<"+trYMD(L[0].startTs).replace(/\D/g,""),32))}</p></div>`;
  const book=`<div role="button" tabindex="0" class="hpb ${op?"op hpb-n":""} ${full?"gold":""}" data-a="psFlip" data-v="${t.id}" style="--pc:${trCovCol(t.gid)}" aria-label="${op?"闔上":"翻開"}護照"><span class="hpb-in"><span class="hpb-st">${L.map((st,i)=>{ const ts=stamps[st.id], s=stopState(st), q=pos[i]||[50,50]; return `<span class="${ts?"y":""} ${fresh(st)?"in":""}" style="left:${q[0]}%;top:${q[1]}%;--r:${ts?TR_ROT[i%5]:0}deg">${trSeal(st,i,ts,s==="done"?"沒去":s==="off"?"取消":tourMD(st.startTs))}</span>`; }).join("")}</span>
    <span class="hpb-cv"><span class="hpb-f"><small>WORLD TOUR</small>${trEmb}<b>PASSPORT</b><em>${esc(g.name)}</em></span><span class="hpb-b">${data}</span></span></span></div>`;
  const nx=live.find(s=>stopState(s)==="live")||live.find(s=>stopState(s)==="soon"), rest=tourRest(t).filter(s=>stopState(s)!=="off");
  const tk=nx?`<section class="hpt ${stopState(nx)}"><div class="hpt-h"><span>${trWhen(t,nx)}</span><small>${evWhen((stopCC(nx)||nx).startTs)}</small></div><div class="hpt-m"><b>${trCode(nx.city)}</b><span><strong>${esc(nx.city)}</strong>${nx.msg?`<small>「${esc(nx.msg)}」</small>`:`<small>${trV(t)?trFlyOk(t,nx)?"現在可以登機":`${ccMD(trOpenAt(nx))} 中午 12 點開放登機`:t.demo||tix[nx.id]?"票買好了，時間到就能進場":"買票才能進場蓋章"}</small>`}</span></div>${trBuyBtn(t,nx)}</section>`:"";
  const row=st=>{ const s=stopState(st), has=t.demo||!!tix[st.id], ts=stamps[st.id]; return `<div class="hpr ${s} ${ts?"y":""}"><b>${trCode(st.city)}</b><span><strong>${esc(st.city)}</strong><small>${evWhen((stopCC(st)||st).startTs)}</small>${st.msg?`<small>「${esc(st.msg)}」</small>`:""}</span>${s==="off"?"<em>取消</em>":ts?'<em class="ok">已蓋章</em>':s==="done"?"<em>沒去</em>":trV(t)?trFlyOk(t,st)?`<button data-a="trGo" data-v="${t.id}" data-s="${st.id}">登機</button>`:"":has?'<em class="has">有票</em>':`<button data-a="tourBuy" data-v="${t.id}" data-s="${st.id}">購票</button>`}</div>`; };
  const O=L.filter(s=>s!==nx);
  return coreHead("我的巡演護照")+`<main class="page hpp">${book}${tk}
    ${full?`<button class="hpt-go" data-a="trShare" data-v="${t.id}">分享護照到 SNS</button>`:""}
    <h3>航線</h3>${tourMapHtml(t)}${O.length?`<h3>${nx?"其他站":"各站"}</h3><section class="hpl">${O.map(row).join("")}</section>`:""}
    ${!t.demo&&rest.length>1&&!isSelfGid(t.gid)?`<button class="hpt-all" data-a="tourBuyAll" data-v="${t.id}">剩下 ${rest.length} 站一次買　${fmt(Math.round(rest.length*TOUR_TIX*.9))} 積分</button>`:""}</main>`; }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-a="psFlip"]'); if(!b) return; ui.trOpen=ui.trOpen||{}; b.classList.remove("hpb-n"); const o=b.classList.toggle("op"); ui.trOpen[b.dataset.v]=o?1:0; b.setAttribute("aria-label",(o?"闔上":"翻開")+"護照"); });
/* ---------- 藝人端 ---------- */
function viewTourArtist(mid){ const gid=MEMBERS[mid].group, mine=toursShown().filter(t=>t.gid===gid), d=ui.trDraft;
  const form=d?`<section class="card studio tr-form"><div class="foc-cfg-h"><h3>申請世巡</h3><span class="badge">最多 ${TOUR_MAX_STOPS} 站</span></div>
      <span class="fld-lab">巡演名稱</span><label class="field"><input id="trTi" maxlength="40" placeholder="輸入文字" value="${esc(d.title)}"></label>
      <span class="fld-lab">站點（${d.stops.length} / ${TOUR_MAX_STOPS}）</span>${d.stops.length?`<div class="tr-dl">${d.stops.slice().sort((a,b)=>a.startTs-b.startTs).map(st=>`<div class="tr-di"><b>${trFlag(st.city)} ${esc(st.city)}</b><small>${ccMD(st.startTs)} 到 ${ccMD(ccRunEnd(st.startTs))}</small><button data-a="trStopDel" data-v="${st.id}" aria-label="刪掉這站">${XI}</button></div>`).join("")}</div>`:""}
      <div class="tr-add"><label class="field"><select id="trCity">${TOUR_CITIES.map(c=>`<option ${d.city===c[0]?"selected":""}>${c[0]}</option>`).join("")}</select></label><label class="field"><input id="trWhen" type="date" value="${esc(d.when||trNextD(d))}" min="${trYMDi(ccDayAt(Date.now(),2,20))}"></label><button class="btn btn-soft" data-a="trStopAdd">加入</button></div>
      <p class="ccr-dn2">選每一站的首播日。每一站晚上 8 點首播，開三天，站跟站中間空一天。</p><div class="ls-btns"><button class="btn btn-soft" data-a="trCancel">取消</button><button class="btn btn-main" data-a="trSubmit">送出申請</button></div></section>`:"";
  if(mine.some(t=>t.status==="approved")) setTimeout(trmScroll,0);
  const act=mine.find(t=>t.status==="approved"&&!wtDone(t)), pend=mine.filter(t=>t.status==="pending"||t.status==="rejected"), past=mine.filter(t=>t.status==="approved"&&wtDone(t));
  let top="";
  if(act){ const L=tourStops(act), live=L.filter(st=>stopState(st)!=="off"), dn=live.filter(st=>stopState(st)==="done").length, nx=live.find(st=>stopState(st)==="live")||live.find(st=>stopState(st)==="soon"), c=nx&&stopCC(nx);
    const on=nx&&stopState(nx)==="live", dd=c?Math.ceil((c.startTs-Date.now())/864e5):0;
    const btns=trV(act)?[]:on?[["進場",`data-a="${act.demo?"lsDemo":"stOn"}"`]]:nx&&!nx.msg&&!act.demo?[["留一句話給粉絲",`data-a="trSay" data-v="${act.id}" data-s="${nx.id}"`]]:[];
    top=laTour(act,{artist:true})
      +xvStats([[`${dn}/${live.length}`,"已完成"],[`+${fmt(dn*TOUR_STOP_PTS)}`,"已拿到"],[`+${fmt((live.length-dn)*TOUR_STOP_PTS)}`,"還能拿"]])
      
      +`<div class="trp-map sm">${tourMapHtml(act)}</div>`;
  } else if(!d){ const taken=tourYearTaken(gid,new Date().getFullYear());
    top=xvHero({tone:"g",small:"WORLD TOUR",title:taken?"今年的世巡辦過了":"辦一場世界巡演",meta:taken?"一年一次世巡，明年再來申請吧":`最多 ${TOUR_MAX_STOPS} 站，每一站都會排成一場演唱會`,btns:taken?[]:[["申請世巡",`data-a="trNew"`]]})
      +xvSh("怎麼辦世巡")+xvHow([["📝","申請<br>名稱＋站點"],["✅","管理員<br>核准"],["🎤","每站一場<br>演唱會"],["💜",`一站<br>+${fmt(TOUR_STOP_PTS)}`]]); }
  const ST={pending:["審核中","w"],rejected:["沒有通過",""]};
  return `<main class="page foc xv tr2">${form}${top}
    ${pend.length?xvSh("申請")+pend.map(t=>xvRow({av:"📝",sq:1,avStyle:"background:var(--s2)",title:esc(t.title),sub:`${tourStops(t).map(st=>esc(st.city)).join(" → ")}${t.status==="rejected"&&t.why?`<br>${esc(t.why)}`:""}`,right:xvChip(...(ST[t.status]||["",""]))})).join(""):""}
    ${past.length?xvSh("之前的世巡")+past.map(t=>xvRow({av:"🏆",sq:1,avStyle:"background:var(--s2)",title:esc(t.title),sub:`${tourStops(t).length} 站・巡演完成`,right:xvChip(`+${fmt(tourStops(t).filter(st=>stopState(st)==="done").length*TOUR_STOP_PTS+TOUR_DONE_PTS)}`,"ok")})).join(""):""}
    ${act||!d?`<p class="xv-note">一年一次世巡、最多 ${TOUR_MAX_STOPS} 站</p>`:""}</main>`; }
/* ---------- 管理員 ---------- */
function tourAdminHtml(){ const L=getTours(), P=L.filter(t=>t.status==="pending"), A=L.filter(t=>t.status==="approved"&&!wtDone(t)), D=L.filter(t=>t.status==="approved"&&wtDone(t));
  const cur=xvSegCur("tour",P.length?"pend":"on"), y=new Date().getFullYear();
  const stops=(t,adm)=>tourStops(t).map(st=>{ const s=t.status==="approved"?stopState(st):"", c=stopCC(st); return `<div class="tr2-s"><span>${trFlag(st.city)} ${esc(st.city)}</span><small>${evWhen(c?c.startTs:st.startTs)}${trV(t)?`，開三天`:""}${s==="done"?"・已結束":s==="live"?"・● 進行中":s==="off"?"・已取消":""}</small>${adm&&s!=="done"&&s!=="live"&&s!=="off"?`<button class="xv-bt g" data-a="trStopRm" data-v="${t.id}" data-s="${st.id}">刪除</button>`:""}</div>`; }).join("");
  const card=(t,k)=>{ const g=groupOf(t.gid), Ls=tourStops(t), dn=Ls.filter(st=>stopState(st)==="done").length;
    return `<section class="tr2-c">${xvRow({...xvGAv(t.gid),title:`${esc(g.name)}〈${esc(t.title)}〉`,sub:k==="pend"?`${Ls.length} 站・${Ls.map(st=>esc(st.city)).join(" → ")}`:k==="on"?`${dn}/${Ls.length} 站`:`${Ls.length} 站・巡演完成`,right:xvChip(k==="pend"?"待審核":k==="on"?"巡演中":"已結束",k==="pend"?"w":k==="on"?"ok":"")})}
      <div class="tr2-sl">${stops(t,k==="on")}</div>
      ${k==="pend"?`<div class="tr2-b"><button class="xv-bt g" data-a="trReject" data-v="${t.id}">退回</button><button class="xv-bt" data-a="trApprove" data-v="${t.id}">核准</button></div>`:k==="on"?`<div class="tr2-b"><button class="xv-bt g" data-a="trEnd" data-v="${t.id}">取消世巡</button></div>`:""}</section>`; };
  const list=cur==="pend"?P:cur==="on"?A:D;
  return `<div class="xv tr2">${xvStats([[P.length,"待審核"],[A.length,"巡演中"],[D.filter(t=>tourStops(t).some(st=>{ const c=stopCC(st); return c&&new Date(c.endTs).getFullYear()===y; })).length,"今年辦完"]])}
    <div style="margin-top:12px">${xvSeg("tour",[["pend",`待審核 ${P.length}`],["on",`巡演中 ${A.length}`],["done",`已結束 ${D.length}`]],cur)}</div>
    <div style="margin-top:12px">${list.length?list.map(t=>card(t,cur)).join(""):xvEmpty(cur==="pend"?"沒有待審核的申請":cur==="on"?"現在沒有巡演":"還沒有辦完的世巡")}</div>
    <p class="xv-note">世巡由藝人在 FOC 申請：一年一次、最多 ${TOUR_MAX_STOPS} 站，核准後每一站自動排成三天的演唱會</p><button class="btn btn-soft btn-block" data-a="trTry">試飛東京</button></div>`; }
const trKeep=()=>{ const d=ui.trDraft; if(!d) return; const a=document.getElementById("trTi"), b=document.getElementById("trCity"), c=document.getElementById("trWhen"); if(a) d.title=a.value; if(b) d.city=b.value; if(c) d.when=c.value; };
function tourApprove(id){ const all=S.get(K.wtours,[])||[], t=all.find(x=>x.id===id); if(!t) return; if(trV(t)){ trApprove2(all,t); return; }
  const list=S.get(K.concerts,[]), add=[];
  for(const st of tourStops(t)){ const s0=st.startTs, e0=s0+TOUR_MINS*60e3, clash=[...list,...add].find(c=>!c.ended&&c.startTs<e0&&c.endTs>s0);
    if(clash){ toast(`${st.city}站跟「${groupOf(clash.gid)?groupOf(clash.gid).name+"・":""}${clash.title}」時間重疊了`); return; }
    if(s0<Date.now()){ toast(`${st.city}站的時間已經過了`); return; } add.push({id:"cc"+Date.now()+st.id.slice(-4),gid:t.gid,title:`${t.title}・${st.city}`,startTs:s0,endTs:e0,ended:false,notified:false,host:null,co:null,setlist:null,nIa:0,tour:t.id,stop:st.id}); }
  saveConcerts([...list,...add]); add.forEach(c=>{ const st=t.stops.find(x=>x.id===c.stop); if(st) st.cid=c.id; });
  t.status="approved"; t.okTs=Date.now(); S.set(K.wtours,all);
  const g=groupOf(t.gid); muNotify(`🌍 ${g.name} 世界巡演「${t.title}」確定！共 ${t.stops.length} 站，到 FEST →世巡 購票`,t.gid); toast("已核准，每一站都排成演唱會了"); }
/* 進場：世巡的站要有票；進場就蓋章 */
function tourGate(){ const c=liveConcert(); if(!c||!c.stop) return true; if(myTix()[c.stop]){ const s=myStamps(); if(!s[c.stop]){ s[c.stop]=Date.now(); S.set(K.tourStamp,s); } return true; }
  const t=tourOf(c.tour); if(t) tourBuyAsk(t.id,c.stop); return false; }
function tourBuyAsk(tid,sid){ const t=tourOf(tid), st=t&&t.stops.find(x=>x.id===sid); if(!st) return; if(isSelfGid(t.gid)){ toast(selfBuyMsg()); return; }
  const rest=tourRest(t), all=rest.length>1?Math.round(rest.length*TOUR_TIX*.9):0;
  iosAlert(`${esc(st.city)}站門票`,`${esc(t.title)}<br>${fmt(TOUR_TIX)} 積分・目前有 ${fmt(points())} 積分${all?`<br>一次買剩下 ${rest.length} 站打 9 折：${fmt(all)} 積分`:""}`,`<button data-a="tCloseLayer">取消</button>${all?`<button data-a="tourBuyAll" data-v="${tid}">全部站</button>`:""}<button data-a="tourBuyOk" data-v="${tid}" data-s="${sid}">購買</button>`); }
/* 世巡還沒買、還沒結束的站（一次全買打 9 折） */
const tourRest=t=>{ if(trV(t)) return []; const tx=myTix(); return (t&&t.stops||[]).filter(s=>!tx[s.id]&&(s.startTs||0)+120*60e3>Date.now()); };
function viewCoreSub(page,id){
  if(page==="dr"&&id==="watch"){ page="news"; id=null; }
  if(page==="dr") return viewFestDr(id);
  if(page==="dbteam") return viewDbTeam();
  if(page==="tour") return viewTourFan(id);
  if(page==="truck") return viewTruckFan();
  if(page==="cbs") return viewCbsFan(id);
  if(page==="biz") return (id?coreHead("代言・雜誌"):watchHead("biz"))+viewBizFan(id);
  if(page==="cafe") return viewCafe(id);
  if(page==="wiki") return (id?coreHead("SKpedia"):watchHead("wiki"))+viewWiki(id);
  if(page==="show") return (id?((vsGet(id)&&(vsGet(id).ea||vsGet(id).maf||(vsGet(id).rd&&vsGet(id).rd.w!=null)||vsGet(id).rm2))?"":coreHead(vsTitle(id))):"")+viewShowFan(id);   /* 12/25 綜藝首頁粉絲端也跟藝人端一樣整張海報到頂 */   /* 12/25 從地圖點進來不放「看」的分頁 */
  if(page==="news") return (id?coreHead("新聞"):watchHead("news"))+(id?newsDetailHtml(id):newsListHtml("#/fan/core?p=news",followed(),"我追蹤的"));
  if(page==="vod") return go("fan",null,"core");
  if(page==="gallery") return go("fan",null,"core");
  if(page==="xmas") return viewXmas(id);
  if(page==="lny") return viewLny(id);
  if(page==="promo") return viewPromo();
  if(page==="concert") return coreHead("演唱會")+`<main class="page">${ccRuns().some(c=>ccRunLive(c)&&followed().includes(c.gid))?ccFanPage()+`<div style="height:26px"></div>`+laFanConcert():laFanConcert()+ccFanPage()}</main>`;
  if(page==="fsl") return viewFsList();
  if(page==="cards") return viewCards();
  if(page==="survival") return svArtAcct()?coreHead("選秀")+`<main class="page"><p class="me-none">你的選秀在藝人端的 FOC 裡</p></main>`:viewSurvival(id);
  if(page==="awards") return viewAwards();
  if(page==="stubs") return viewStubs();
  if(page==="fansign") return viewFsFanRoom(id);
  if(page==="signed") return viewMyAlbums();
  go("fan",null,"core"); return "";
}
/* 彩紙（12/01 改寫）：紙片會翻面、左右飄、受空氣阻力慢慢落下，像真的紙花
   confetti(x,y,{cols,n,mode,shape})
   ・mode："burst"（預設，從 x,y 爆開）、"cannon"（左右下方兩邊斜噴，頒獎禮炮）、"snow"（從上面慢慢飄下來）
   ・shape："heart" 混愛心、"star" 混星星
   ・同時呼叫好幾次會疊在一起，用同一張畫布；開「減少動態效果」就不撒 */
const CFT={P:[],run:0,c:null};
function confetti(x,y,o={}){
  try{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(e){}
  let c=document.getElementById("confetti"); if(!c){ c=document.createElement("canvas"); c.id="confetti"; document.body.appendChild(c); }
  const dpr=Math.min(2,devicePixelRatio||1); if(c.width!==Math.round(innerWidth*dpr)||c.height!==Math.round(innerHeight*dpr)){ c.width=Math.round(innerWidth*dpr); c.height=Math.round(innerHeight*dpr); }
  CFT.c=c; const cols=o.cols||["#C084FC","#8843FB","#D8B4FE","#E9D5FF","#F472B6","#FFFFFF"], mode=o.mode||"burst", n=o.n||(mode==="snow"?70:mode==="cannon"?110:60);
  const mk=(px,py,ang,sp,i)=>({x:px,y:py,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,c:cols[i%cols.length],w:6+Math.random()*6,h:4+Math.random()*5,
    sh:o.shape&&Math.random()<.35?o.shape:(Math.random()<.18?"dot":"paper"),tilt:Math.random()*6,tv:(Math.random()-.5)*14,wob:Math.random()*6,wv:3+Math.random()*5,rot:Math.random()*6,rv:(Math.random()-.5)*8,
    g:mode==="snow"?.9:1,life:0,max:mode==="snow"?5+Math.random()*2:2.6+Math.random()*1.4});
  for(let i=0;i<n;i++){
    if(mode==="cannon"){ const L=i%2===0; CFT.P.push(mk(L?-10:innerWidth+10,innerHeight*.78,(L?-58:-122)*Math.PI/180+(Math.random()-.5)*.55,900+Math.random()*700,i)); }
    else if(mode==="snow"){ const p=mk(Math.random()*innerWidth,-20-Math.random()*innerHeight*.6,Math.PI/2,40+Math.random()*60,i); CFT.P.push(p); }
    else CFT.P.push(mk(x,y,-Math.PI/2+(Math.random()-.5)*Math.PI*1.25,350+Math.random()*650,i)); }
  if(CFT.run) return; CFT.run=1; let last=performance.now();
  (function f(now){ const dt=Math.min(.033,(now-last)/1000); last=now; const ctx=CFT.c.getContext("2d"), W=CFT.c.width, H=CFT.c.height, k=W/innerWidth; ctx.clearRect(0,0,W,H);
    CFT.P=CFT.P.filter(p=>p.life<p.max&&p.y<innerHeight+40);
    CFT.P.forEach(p=>{ p.life+=dt; const drag=p.sh==="dot"?1.2:2.6; p.vx-=p.vx*drag*dt; p.vy+=(620*p.g-p.vy*drag)*dt; p.wob+=p.wv*dt; p.tilt+=p.tv*dt; p.rot+=p.rv*dt;
      const flut=p.sh==="paper"?Math.sin(p.wob)*28:0; p.x+=(p.vx+flut)*dt; p.y+=p.vy*dt; const a=Math.min(1,(p.max-p.life)/.6);
      ctx.save(); ctx.globalAlpha=a; ctx.translate(p.x*k,p.y*k); ctx.rotate(p.rot); ctx.fillStyle=p.c;
      if(p.sh==="dot"){ ctx.beginPath(); ctx.arc(0,0,p.h*.45*k,0,7); ctx.fill(); }
      else if(p.sh==="heart"||p.sh==="star"){ const s=p.w*.11*k; ctx.scale(s,s*Math.max(.25,Math.abs(Math.cos(p.tilt)))); ctx.beginPath();
        if(p.sh==="heart"){ ctx.moveTo(0,3); ctx.bezierCurveTo(-6,-1,-4,-7,0,-4); ctx.bezierCurveTo(4,-7,6,-1,0,3); }
        else { for(let j=0;j<10;j++){ const r=j%2?2.2:5, an=j*Math.PI/5-Math.PI/2; ctx[j?"lineTo":"moveTo"](Math.cos(an)*r,Math.sin(an)*r); } ctx.closePath(); } ctx.fill(); }
      else { const sy=Math.cos(p.tilt); ctx.scale(1,sy); ctx.fillRect(-p.w/2*k,-p.h/2*k,p.w*k,p.h*k); if(Math.abs(sy)<.35){ ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(-p.w/2*k,-p.h/2*k,p.w*k,p.h*k); } }
      ctx.restore(); });
    if(CFT.P.length) requestAnimationFrame(f); else { ctx.clearRect(0,0,W,H); CFT.run=0; } })(last); }
/* 體感演唱會：應援棒模式 */
let concertTimer=null;
