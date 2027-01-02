/* ===== 應援板手作（1/2 她：更多種類，或讓大家自己手搓）=====
   ・一塊板子＝底板（形狀 sh、材質 mt）＋一層一層的東西 it：
     字 {k:"t",v,f 字體,c 色,o 外框色,x,y,z 大小,r 角度,q:"n" 名字｜"a" 那句話}　貼紙 {k:"s",v,x,y,z 寬,r}
     照片 {k:"p",v:"@" 給誰就是誰｜成員｜"g" 團,s 剪法,x,y,z 寬,r}　畫的 {k:"w",d:[x,y,…],c,w 粗細,g 筆}
   ・款式（BDT）只是先幫忙擺好；沒動過就跟著「給誰、寫什麼」重排，動過之後只換字，不會動到自己擺的
   ・照片只能用藝人放在 App 裡的，不能上傳；貼紙用卡冊那批實物素材（co/bk） */
const BDSH={r:["長方",200,"M14 3H286A11 11 0 0 1 297 14V180A11 11 0 0 1 286 191H14A11 11 0 0 1 3 180V14A11 11 0 0 1 14 3Z",150,97],w:["長條",112,"M6 2H294A4 4 0 0 1 298 6V102A4 4 0 0 1 294 106H6A4 4 0 0 1 2 102V6A4 4 0 0 1 6 2Z",150,54],
  f:["圓扇",318,"M150 4A134 134 0 1 1 149.900 4Z",150,138],h:["愛心",240,"M150 229C96 190 8 136 8 72 8 32 38 6 76 6c32 0 58 16 74 42 16-26 42-42 74-42 38 0 68 26 68 66 0 64-88 118-142 157z",150,104],
  c:["雲朵",206,"M66 197C30 197 5 172 5 141c0-28 20-50 46-54C52 52 80 26 114 26c12 0 22 3 31 8C158 14 180 3 204 3c38 0 68 28 70 64 14 10 22 26 22 44 0 30-22 54-50 57-8 17-26 29-46 29z",150,112],
  b:["對話框",208,"M40 3H260A37 37 0 0 1 297 40V126A37 37 0 0 1 260 163H112L66 201 74 163H40A37 37 0 0 1 3 126V40A37 37 0 0 1 40 3Z",150,83],
  t:["星星",262,"M150 8c6 0 11 3 14 9l33 66 73 11c13 2 19 18 9 27l-53 52 13 73c2 13-12 22-23 16l-66-34-66 34c-11 6-25-3-23-16l13-73-53-52c-10-9-4-25 9-27l73-11 33-66c3-6 8-9 14-9z",150,140]};
/* 材質：#色｜@圖｜~格子 */
const BDMT=["#17161C","#FFFFFF","#FF8FBC","#CDBDFF","#A9D8FF","#FFE784","#BDEBD0","#E0294F","@holo","@gl-pink","@gl-vio","@gl-sil","@gl-blk","@kraft","@felt-w","@felt-p","@felt-b","~FF9CC6","~8FB8FF","~2A2833"];
const bdDark=m=>["#17161C","#E0294F","@gl-blk","@gl-vio","~2A2833"].includes(m);
const BDF=[["圓體","Huninn,Jua,'PingFang TC','Noto Sans TC',sans-serif",700],["粗黑","'Noto Sans TC','PingFang TC',sans-serif",900],["手寫","Iansui,Huninn,'PingFang TC',sans-serif",400],["麥克筆","'LXGW Marker Gothic',Huninn,'PingFang TC',sans-serif",400],["明體","'Noto Serif TC','Songti TC',serif",900]];
const BDCL=["#17161C","#FFFFFF","#FF2E88","#FF8FBC","#E0294F","#FF8A3D","#FFD93B","#F4FF3A","#35D07F","#3DF0C8","#3FA9FF","#2F4BD8","#8B5CFF","#CDBDFF","#8A5A34"];
/* 字體要用到才抓，一套一個連結（有一套抓不到，其他的不受影響） */
const bdFonts=(()=>{ let d=0; return ()=>{ if(d) return; d=1; ["Iansui","LXGW+Marker+Gothic","Noto+Sans+TC:wght@900","Noto+Serif+TC:wght@900"].forEach(f=>{ const l=document.createElement("link"); l.rel="stylesheet"; l.href="https://fonts.googleapis.com/css2?family="+f+"&display=swap"; document.head.appendChild(l); }); }; })();
const bdOkU=u=>/^(https?:|data:|blob:|co\/|\.\/)/.test(u||"")?u:"";
function bdPicU(v,x,gid){ if(v==="@") return bdPic(x,gid); if(v==="g") return bdOkU(gPhoto(gid)); const k=String(v).slice(-1), m=/[~!]/.test(k)?String(v).slice(0,-1):v; if(!MEMBERS[m]) return ""; const p=artProf(m)||{}; return bdOkU(k==="~"?p.avatar:k==="!"?p.cover:mPhoto(m)||p.avatar); }
/* 可以用的照片：團照、每位成員的公式照、頭貼、封面（一樣的不重複） */
function bdPics(gid){ const seen=new Set(), L=[]; ["g",...grpMembers(gid).filter(m=>!MEMBERS[m].official).flatMap(m=>[m,m+"~",m+"!"])].forEach(v=>{ const u=bdPicU(v,{},gid); if(u&&!seen.has(u)){ seen.add(u); L.push([v,u]); } }); return L; }

/* ---------- 畫出來 ---------- */
function bdPathD(d){ if(d.length<4) return `M${d[0]} ${d[1]}l.1 0`; let s=`M${d[0]} ${d[1]}`; for(let i=2;i<d.length-2;i+=2) s+=`Q${d[i]} ${d[i+1]} ${((d[i]+d[i+2])/2).toFixed(1)} ${((d[i+1]+d[i+3])/2).toFixed(1)}`; return s+`L${d[d.length-2]} ${d[d.length-1]}`; }
const BDPS={c:["圓形",1,"M50 0A50 50 0 1 1 49.900 0Z"],h:["愛心",.92,"M50 91C30 76 2 54 2 28 2 12 14 1 28 1c10 0 18 5 22 13C54 6 62 1 72 1c14 0 26 11 26 27 0 26-28 48-48 63z"],r:["長方",1.25,"M5 0H95A5 5 0 0 1 100 5V120A5 5 0 0 1 95 125H5A5 5 0 0 1 0 120V5A5 5 0 0 1 5 0Z"],o:["拍立得",1.2,"M8 8H92V94H8Z"]};
function bdItemIn(i,x,gid,id,n){ const e=esc;
  if(i.k==="t"){ const F=BDF[i.f]||BDF[0], a=`text-anchor="middle" font-size="${i.z}" y="${(i.z*.35).toFixed(1)}"`, o=i.o?(i.z*.21).toFixed(1):0; return `<g style="font-family:${F[1]};font-weight:${F[2]}">${o?`<text ${a} x="1.200" dy="${(i.z*.05).toFixed(1)}" fill="#000" stroke="#000" stroke-width="${o}" stroke-linejoin="round" opacity=".22">${e(i.v)}</text><text ${a} fill="${e(i.o)}" stroke="${e(i.o)}" stroke-width="${o}" stroke-linejoin="round">${e(i.v)}</text>`:""}<text ${a} fill="${e(i.c)}" ${F[2]===700?`stroke="${e(i.c)}" stroke-width="${(i.z*.04).toFixed(1)}" stroke-linejoin="round"`:""}>${e(i.v)}</text></g>`; }
  if(i.k==="s"){ const I=BDC_IM[i.v]; if(I) return `<image href="${I.u}" x="${-i.z/2}" y="${(-i.z*I.a/2).toFixed(1)}" width="${i.z}" height="${(i.z*I.a).toFixed(1)}"/>`; return BDS[i.v]?bdStk(i.v,0,0,i.z/24,0):""; }
  if(i.k==="p"){ const P=BDPS[i.s]||BDPS.c, u=bdPicU(i.v,x,gid), q=i.z/100, c=`${id}p${n}`, pol=i.s==="o", H=P[1]*100;
    return `<g transform="scale(${q.toFixed(3)}) translate(-50 ${-H/2})"><clipPath id="${c}"><path d="${P[2]}"/></clipPath>${pol?`<path d="M1 3H101V122H1Z" fill="#000" opacity=".2"/><path d="M0 0H100V120H0Z" fill="#FDFCF9"/>`:`<path d="${P[2]}" fill="#000" stroke="#000" stroke-width="10" stroke-linejoin="round" opacity=".2" transform="translate(1 2.500)"/><path d="${P[2]}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>`}<g clip-path="url(#${c})"><rect width="100" height="${H}" fill="#CFC6DE"/>${u?`<image href="${e(u)}" width="100" height="${H}" preserveAspectRatio="xMidYMin slice"/>`:""}</g></g>`; }
  if(i.k==="w"){ const d=bdPathD(i.d), s=(c,w,o)=>`<path d="${d}" fill="none" stroke="${e(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o?`opacity="${o}"`:""}/>`; return i.g===1?s(i.c,i.w*3.4,.16)+s(i.c,i.w*2.2,.3)+s(i.c,i.w*1.25)+s("#fff",i.w*.5,.92):i.g===2?s("#fff",i.w+5)+s(i.c,i.w):s(i.c,i.w); }
  return ""; }
const bdTf=i=>i.k==="w"?`translate(${i.x||0} ${i.y||0})`:`translate(${i.x} ${i.y}) rotate(${i.r||0})`;
function bdDiy(x,gid,ed){ const S=BDSH[x.sh]||BDSH.r, m=String(x.mt||"#FFFFFF"), id="bq"+(++BDN), im=m[0]==="@", ck=m[0]==="~", fill=im||ck?`url(#${id}m)`:esc(m), dk=bdDark(m), L=(x.it||[]).slice(0,44);
  if(L.some(i=>i.k==="t"&&i.f)) bdFonts();
  const lab=x.act||x.text?bdWho(x,gid)+" "+(x.act?(BD_ACTS.find(a=>a[0]===x.act)||[])[1]||"":x.text):"應援板";
  return `<svg class="bd m-d" viewBox="0 0 300 ${S[1]}" role="img" aria-label="${esc(lab)}"><defs>${im?`<pattern id="${id}m" width="${m==="@holo"?300:150}" height="${m==="@holo"?300:150}" patternUnits="userSpaceOnUse"><image href="co/bd/${esc(m.slice(1))}.webp" width="${m==="@holo"?300:150}" height="${m==="@holo"?300:150}"/></pattern>`:ck?`<pattern id="${id}m" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#fff"/><path d="M0 0H13V26H0Z" fill="#${esc(m.slice(1))}" opacity=".5"/><path d="M0 0H26V13H0Z" fill="#${esc(m.slice(1))}" opacity=".5"/></pattern>`:""}<linearGradient id="${id}g" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${dk?.16:.34}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>
    ${x.sh==="f"?`<path d="M141 262H159V305A9 9 0 0 1 141 305Z" fill="#C9C4D4"/><path d="M141 262H155V305A7 7 0 0 1 141 305Z" fill="#F4F2F8"/>`:""}<path d="${S[2]}" transform="translate(0 4.500)" fill="${dk?"#46434F":"#B6AFC3"}"/><path d="${S[2]}" fill="${fill}"/><path d="${S[2]}" fill="url(#${id}g)"/>
    <g>${L.map((i,n)=>`<g class="bdi" data-i="${n}" transform="${bdTf(i)}">${bdItemIn(i,x,gid,id,n)}</g>`).join("")}</g>${ed?'<g id="bdFr"></g>':""}</svg>`; }

/* ---------- 款式 ---------- */
const bR=v=>Math.round(v*10)/10;
const bdTx=(v,x,y,w,h,f,c,o,r,q)=>({k:"t",v,f,c,o:o||"",x,y,z:bR(Math.min(h,w/Math.max(.6,bdW(v))*(f===1||f===4?.92:1))),r:r||0,...(q?{q}:{})});
/* 兩行：有動作＝名字＋動作；自己寫＝照長度斷行 */
function bdTwo(C,x,y,w,h,f,c,o,c2,r){ const ls=C.act?[C.nm,C.act]:bdLines(C.tx,w,h,3).ls, n=ls.length, s=ls.map(l=>Math.min(h/n/1.05,w/Math.max(.6,bdW(l)))); if(C.act&&s[1]>s[0]*1.5) s[1]=s[0]*1.5; const H=s.reduce((a,b)=>a+b*1.08,0); let t=y-H/2;
  return ls.map((l,i)=>{ const k=bdTx(l,x,bR(t+s[i]*.54),w,s[i],f,i===n-1&&c2?c2:c,o,r||0,C.act?(i?"a":"n"):"a"); t+=s[i]*1.08; return k; }); }
const bS=(v,x,y,z,r)=>({k:"s",v,x,y,z,r:r||0}), bP=(s,x,y,z,r)=>({k:"p",v:"@",s,x,y,z,r:r||0});
/* [名字, 形狀, 配色 [材質,字,外框,第二行], 擺法] */
const BDT={
 cut:["剪字板","r",[["#17161C","#FF4FA0","#FFFFFF"],["#17161C","#F4FF3A","#FF2E88"],["#17161C","#3DF0C8","#6A3DFF"],["#FFFFFF","#F0287E","#FFD3E6"],["#FF8FBC","#FFFFFF","#C41F6B"],["#CDBDFF","#4B27C9","#FFFFFF"]],(C,c)=>[...bdTwo(C,150,98,226,140,0,c[1],c[2]),bS("cm3",32,34,40,-14),bS("cm3",268,160,44,14)]],
 fan:["照片扇","f",[["#FF8FBC","#FFFFFF","#FF2E88"],["@gl-vio","#FFFFFF","#5A2FE0"],["#A9D8FF","#FFFFFF","#2F6BD8"],["@felt-w","#E0294F","#FFFFFF"],["#17161C","#F4FF3A","#FF2E88"]],(C,c)=>[bP("c",150,108,172,0),bS("bw0",70,44,84,-22),...(C.act?[bdTx(C.nm+" "+C.act,150,218,196,46,0,c[1],c[2],0,"a")]:[bdTx(C.tx,150,218,196,46,0,c[1],c[2],0,"a")]),bS("cm3",238,62,40,16)]],
 heart:["亮片愛心","h",[["@gl-pink","#FFFFFF","#E0246F"],["@gl-vio","#FFFFFF","#4B1FC0"],["@gl-blk","#FF8FBC","#FFFFFF"],["#E0294F","#FFFFFF","#8E0F2E"],["@holo","#8B5CFF","#FFFFFF"]],(C,c)=>[...bdTwo(C,150,100,222,118,0,c[1],c[2]),bS("bw1",150,30,86,0),bS("cm2",150,190,72,0)]],
 photo:["大頭手幅","w",[["#CDBDFF","#4B27C9","#FFFFFF"],["#FF8FBC","#FFFFFF","#D81B6A"],["#17161C","#FFFFFF","#8B5CFF"],["#FFE784","#8A3B12","#FFFFFF"],["@holo","#17161C","#FFFFFF"]],(C,c)=>[bP("r",48,55,70,-3),...bdTwo(C,186,54,190,84,0,c[1],c[2]),bS("bw8",274,86,40,12)]],
 led:["LED","l",null,null],
 journal:["手帳拼貼","r",[["@kraft","#3A2A1E","","#E0294F"],["@felt-w","#2F4BD8","","#FF2E88"],["~FF9CC6","#5A1F3C","","#FF2E88"]],(C,c)=>[bS("pp10",198,104,176,2),bP("o",72,100,100,-6),bS("tq13",72,38,74,-10),...bdTwo(C,202,106,136,92,2,c[1],c[2],c[3],-2),bS("fl6",268,42,62,18),bS("fl0",132,166,44,-8)]],
 glit:["黑亮片","r",[["@gl-blk","#FFFFFF","#FF2E88"],["@gl-blk","#F4FF3A","#17161C"],["@gl-sil","#FF2E88","#FFFFFF"],["@gl-pink","#FFFFFF","#C41F6B"]],(C,c)=>[...bdTwo(C,150,98,214,142,1,c[1],c[2]),bS("cm0",30,42,42,-12),bS("cm0",272,154,48,14),bS("cm12",268,34,34,10)]],
 holo:["雷射","r",[["@holo","#17161C","#FFFFFF"],["@holo","#8B5CFF","#FFFFFF"],["@holo","#FF2E88","#FFFFFF"]],(C,c)=>[...bdTwo(C,150,98,216,140,1,c[1],c[2]),bS("cm7",40,36,58,-16),bS("cm8",268,150,42,8),bS("cm7",262,38,34,18)]],
 cloud:["雲朵","c",[["@felt-b","#FFFFFF","#3F7FD8"],["@felt-p","#FFFFFF","#E0518E"],["#FFFFFF","#8B5CFF","#E6DEFF"],["#CDBDFF","#FFFFFF","#6B45E0"]],(C,c)=>[...bdTwo(C,164,112,186,112,0,c[1],c[2]),bS("bw5",46,88,66,-14),bS("cm2",238,176,64,-6)]],
 talk:["對話框","b",[["#FFFFFF","#17161C","","#FF2E88"],["#17161C","#FFFFFF","","#F4FF3A"],["#F4FF3A","#17161C","","#17161C"],["#FF2E88","#FFFFFF","","#FFFFFF"]],(C,c)=>[...bdTwo(C,150,84,250,136,1,c[1],c[2],c[3])]],
 lace:["蕾絲公主","r",[["@felt-p","#A3174F","#FFFFFF"],["@felt-w","#8A5A34","#FFFFFF"],["~FF9CC6","#C41F6B","#FFFFFF"],["#CDBDFF","#4B27C9","#FFFFFF"]],(C,c)=>[...[46,118,190,256].map(x=>bS("lc4",x,181,80,0)),bP("h",68,98,98,-6),...bdTwo(C,202,96,148,112,4,c[1],c[2]),bS("bw0",70,34,70,-8),bS("bw18",268,34,46,12)]],
 star:["星星板","t",[["@gl-sil","#8B5CFF","#FFFFFF"],["#FFE784","#E0518E","#FFFFFF"],["@gl-vio","#FFE784","#4B1FC0"],["#17161C","#FFD93B","#FF2E88"]],(C,c)=>[...bdTwo(C,150,136,156,92,0,c[1],c[2]),bS("cm18",150,42,52,0),bS("cm3",222,214,34,14)]],
 blank:["空白","r",[["#FFFFFF"],["#17161C"],["@kraft"],["@holo"],["@felt-p"],["#CDBDFF"]],()=>[]]};
const bdCtx=(d,gid)=>{ const a=!d.custom&&BD_ACTS.find(y=>y[0]===(d.act||"heart")); return {nm:bdWho(d,gid)||"HAECHU",act:a?a[1]:"",tx:(d.text||"").trim()||"寫一句話"}; };
function bdGen(d,gid){ const T=BDT[d.tp]; if(!T||!T[3]) return; const P=T[2], c=P[d.pl%P.length]||P[0]; d.m="d"; d.sh=T[1]; d.mt=c[0]; d.it=T[3](bdCtx(d,gid),c); d.fr=0; }
const BDT_NEW=gid=>{ const d={...bdDef0(gid),m:"d",tp:"cut",pl:0}; bdGen(d,gid); return d; };
/* 改了「給誰／寫什麼」：沒動過就整塊重排；動過就只換那兩行字，大小照原本的寬度縮 */
function bdSync(d,gid){ if(d.m!=="d") return; if(!d.fr&&BDT[d.tp]&&d.tp!=="blank"){ bdGen(d,gid); return; } const C=bdCtx(d,gid), one=d.it.filter(i=>i.q).length===1;
  d.it.forEach(i=>{ if(!i.q) return; const v=i.q==="n"?C.nm:C.act?(one?C.nm+" "+C.act:C.act):C.tx; if(v===i.v) return; const w=bdW(i.v)*i.z; i.v=v; i.z=bR(Math.max(12,Math.min(i.z*1.25,w/Math.max(.6,bdW(v))))); }); }
/* 舊的紙板、手幅 → 手作（第一次按別的分頁時） */
function bdToDiy(){ const d=ui.bd; if(d.m==="d") return true; if(d.m==="l"){ toast("LED 只能換字和燈色"); return false; } bdPush(); d.tp=d.m==="s"?"photo":"cut"; d.pl=Math.min(d.bg||0,BDT[d.tp][2].length-1); bdGen(d,ui.bdG); return true; }

/* ---------- 編輯頁 ---------- */
const bdPush=()=>{ const H=ui.bdH=ui.bdH||[]; H.push(JSON.stringify(ui.bd)); if(H.length>40) H.shift(); };
const bdTouch=()=>{ const d=ui.bd; d.fr=1; };
const BDTB=[["tp","款式",'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'],["t","字",'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'],["s","貼紙",'<path d="M20 12.500V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h5.500zM20 12.500h-4.500a3 3 0 0 0-3 3V20"/>'],["p","照片",'<path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM4 16l5-5 4 4 2.500-2.500L20 17"/><circle cx="15.500" cy="8.500" r="1.300"/>'],["w","畫筆",'<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>'],["m","底板",'<path d="M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5" />']];
const bdSw=(k,L,v,n)=>`<div class="bd-x bde-sw">${L.map(c=>`<button class="${c===v?"on":""} ${c?"":"no"}" data-a="bdE" data-k="${k}" data-v="${c}" aria-label="${c?n:"不要"+n}"><i style="background:${c||"none"}"></i></button>`).join("")}</div>`;
function bdMtBg(m){ return m[0]==="@"?`url(co/bd/${m.slice(1)}.webp) center/70px`:m[0]==="~"?`repeating-linear-gradient(0deg,#${m.slice(1)}80 0 6px,transparent 6px 12px),repeating-linear-gradient(90deg,#${m.slice(1)}80 0 6px,transparent 6px 12px),#fff`:m; }
function bdWords(d,gid){ const ms=grpMembers(gid).filter(x=>!MEMBERS[x].official), g=groupOf(gid);
  return `<h4>寫什麼</h4><div class="bd-x bd-ac">${BD_ACTS.map(a=>`<button class="${!d.custom&&d.act===a[0]?"on":""}" data-a="bdSet" data-k="act" data-v="${a[0]}">${a[1]}</button>`).join("")}</div><input id="bdText" class="bd-tx" maxlength="15" placeholder="或自己寫，最多 15 個字" value="${esc(d.custom?d.text||"":"")}" autocomplete="off" enterkeyhint="done">
  ${ms.length<2?"":`<h4>給誰</h4><div class="bd-x bd-wh">${[...ms,"all"].map(x=>`<button class="${d.tg===x?"on":""}" data-a="bdSet" data-k="tg" data-v="${x}"><span style="background:${grad(x==="all"?g.g:MEMBERS[x].g)}">${x==="all"?(bdPic({tg:"all"},gid)?`<img src="${esc(bdPic({tg:"all"},gid))}" alt="">`:esc(ini(g.name))):mAvIn(x)}</span><b>${esc(x==="all"?"全團":artName(x,"feed"))}</b></button>`).join("")}</div>`}`; }
function bdPanel(d,gid){ const tb=ui.bdTb, E=(k,v)=>`data-a="bdE" data-k="${k}" data-v="${v}"`, s=d.m==="d"&&d.it[ui.bdSe];
  if(tb==="t"){ const t=s&&s.k==="t"?s:null; return t?`<input id="bdLn" class="bd-tx" maxlength="15" value="${esc(t.v)}" placeholder="寫什麼" autocomplete="off" enterkeyhint="done"><div class="bd-x bde-ft">${BDF.map((f,i)=>`<button class="${t.f===i?"on":""}" ${E("f",i)} style="font-family:${f[1].replace(/"/g,"'")};font-weight:${f[2]}">${f[0]}</button>`).join("")}</div><h4>字的顏色</h4>${bdSw("c",BDCL,t.c,"顏色")}<h4>外框</h4>${bdSw("o",["",...BDCL],t.o||"","外框")}<button class="bde-add" ${E("addT","")}>再加一句</button>`
    :`<button class="bde-add big" ${E("addT","")}>加一句話</button><p class="bde-h">點板子上的字就能改</p>`; }
  if(tb==="s"){ const c=ui.bdCt||"bow"; return `<div class="bd-x bd-ac">${BDC_CAT.filter(x=>x[0]!=="all"&&x[0]!=="photo").map(x=>`<button class="${c===x[0]?"on":""}" ${E("ct",x[0])}>${x[1]}</button>`).join("")}</div><div class="bde-gr">${BDC_IMG.filter(x=>x[1]===c).map(x=>`<button ${E("addS",x[0])} aria-label="${x[4]}"><img src="co/bk/${x[0]}.webp" loading="lazy" decoding="async" alt=""></button>`).join("")}</div>`; }
  if(tb==="p"){ const p=s&&s.k==="p"?s:null, L=bdPics(gid); return `${p?`<h4>怎麼剪</h4><div class="bd-x bd-ac">${Object.entries(BDPS).map(([k,v])=>`<button class="${p.s===k?"on":""}" ${E("ps",k)}>${v[0]}</button>`).join("")}</div><h4>換一張</h4>`:""}${L.length?`<div class="bde-gr ph">${L.map(([v,u])=>`<button class="${p&&bdPicU(p.v,d,gid)===u?"on":""}" ${E("addP",v)} aria-label="照片"><img src="${esc(u)}" loading="lazy" alt=""></button>`).join("")}</div>`:`<p class="bde-h">這團還沒有放照片</p>`}`; }
  if(tb==="w"){ const P=ui.bdPn=ui.bdPn||{c:"#FF2E88",w:6,g:0}; return `<div class="bd-x bd-ac">${[["0","麥克筆"],["1","霓虹燈管"],["2","白邊"]].map(([k,t])=>`<button class="${P.g===+k?"on":""}" ${E("pg",k)}>${t}</button>`).join("")}</div><div class="bde-wd">${[3,6,10,16].map(w=>`<button class="${P.w===w?"on":""}" ${E("pw",w)} aria-label="粗細 ${w}"><i style="width:${w+4}px;height:${w+4}px"></i></button>`).join("")}</div><div>${bdSw("pc",BDCL,P.c,"顏色")}</div><p class="bde-h">手指直接在板子上畫</p>`; }
  if(tb==="m") return `<h4>形狀</h4><div class="bde-sh">${Object.entries(BDSH).map(([k,v])=>`<button class="${d.sh===k?"on":""}" ${E("sh",k)}><svg viewBox="-6 -6 312 ${v[1]+12}"><path d="${v[2]}"/></svg><b>${v[0]}</b></button>`).join("")}</div><h4>材質</h4><div class="bde-mt">${BDMT.map(m=>`<button class="${d.mt===m?"on":""}" ${E("mt",m)} aria-label="材質"><i style="background:${bdMtBg(m)}"></i></button>`).join("")}</div>`;
  const T=BDT[d.tp], P=d.m==="l"?BDP.l:d.m==="d"&&!d.fr&&T&&T[2]||null, cur=d.m==="l"?"led":d.fr?"":d.tp;
  return `<div class="bd-x bde-tp">${Object.entries(BDT).map(([k,v])=>{ let h; if(k==="led") h=bdHtml({...d,m:"l",bg:d.m==="l"?d.bg:1,act:d.custom?null:d.act||"heart"},gid); else { const q={tg:d.tg,act:d.act,custom:d.custom,text:d.text,tp:k,pl:k===d.tp&&!d.fr?d.pl||0:0}; bdGen(q,gid); h=k==="blank"?`<span class="bde-bl"></span>`:bdDiy(q,gid); } return `<button class="${cur===k?"on":""}" ${E("tp",k)}><span>${h}</span><b>${v[0]}</b></button>`; }).join("")}</div>
  ${P&&P.length>1?`<h4>配色</h4><div class="bd-x bde-pl">${P.map((c,i)=>`<button class="${(d.m==="l"?d.bg||0:d.pl||0)===i?"on":""}" ${E("pl",i)} aria-label="配色 ${i+1}"><i style="background:${d.m==="l"?`radial-gradient(circle,${c[0]} 0 32%,#131217 36%)`:bdMtBg(c[0])}">${d.m==="l"||!c[1]?"":`<u style="color:${c[1]};${c[2]?`-webkit-text-stroke:0;text-shadow:0 0 2px ${c[2]},0 0 2px ${c[2]},0 0 3px ${c[2]}`:""}">字</u>`}</i></button>`).join("")}</div>`:""}${bdWords(d,gid)}`; }
function bdRender(){ const el=document.getElementById("bdLayer"); if(!el) return; if(ui.bdV) return bdVenue(el);
  const gid=ui.bdG, d=ui.bd, g=groupOf(gid); if(!g||!d){ bdClose(); return; } bdFonts(); const G=bdGrps(), L=bdMine(gid), pn=el.querySelector(".bde-pn"), y=pn&&el.dataset.tb===ui.bdTb?pn.scrollTop:0, cx=pn&&el.dataset.tb===ui.bdTb?[...pn.querySelectorAll(".bd-x")].map(x=>x.scrollLeft):[], gx=(el.querySelector(".bd-gs")||{}).scrollLeft||0;
  if(!["tp"].includes(ui.bdTb)&&d.m!=="d") ui.bdTb="tp"; const s=d.m==="d"&&d.it[ui.bdSe];
  el.dataset.tb=ui.bdTb; el.setAttribute("data-noswipe",""); el.classList.add("bde");
  el.innerHTML=`<header class="bd-hd"><button class="icon-btn" data-a="bdClose" aria-label="關閉">${XSVG}</button><b>我的應援板</b>${d.id?`<button class="bd-dl ${ui.bdX?"sure":""}" data-a="bdDel" data-v="${d.id}">${ui.bdX?"確定刪除":"刪除"}</button>`:"<span></span>"}</header>
  <div class="bd-stg m-${d.m}"><div id="bdPrev" class="${d.m==="d"?"ed sh-"+d.sh:""}">${d.m==="d"?bdDiy(d,gid,1):bdHtml(bdOut(d),gid)}</div>
    <div class="bde-ac"><button ${"data-a=\"bdE\" data-k=\"undo\" data-v=\"\""} ${(ui.bdH||[]).length?"":"disabled"}>上一步</button>${s?`<button data-a="bdE" data-k="dup" data-v="">複製</button><button data-a="bdE" data-k="up" data-v="">往上疊</button><button data-a="bdE" data-k="dn" data-v="">往下疊</button><button data-a="bdE" data-k="del" data-v="">拿掉</button>`:""}</div></div>
  <nav class="bde-tb">${BDTB.map(([k,t,i])=>`<button class="${ui.bdTb===k?"on":""}" data-a="bdE" data-k="tb" data-v="${k}" ${ui.bdTb===k?'aria-current="true"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${i}</svg>${t}</button>`).join("")}</nav>
  <div class="bde-pn">${ui.bdTb==="tp"?`${G.length>1?`<div class="bd-x bd-gs">${G.map(x=>`<button class="${x===gid?"on":""}" data-a="bdMake" data-v="${x}">${esc(groupOf(x).name)}</button>`).join("")}</div>`:""}${L.length?`<div class="bde-sl">${[0,1,2].map(i=>{ const x=L[i]; return x?`<button class="${d.id===x.id?"on":""}" data-a="bdSlot" data-v="${x.id}" aria-label="第 ${i+1} 塊">${bdHtml(x,gid)}</button>`:i===L.length?`<button class="new ${d.id?"":"on"}" data-a="bdSlot" data-v="" aria-label="做新的一塊"><i></i></button>`:`<span></span>`; }).join("")}</div>`:""}`:""}${bdPanel(d,gid)}</div>
  <div class="bd-ft"><button class="btn btn-main btn-block" data-a="bdSave">${d.id?"改好了":"做好了"}</button></div>`;
  const p2=el.querySelector(".bde-pn"); p2.scrollTop=y; [...p2.querySelectorAll(".bd-x")].forEach((x,i)=>{ if(cx[i]) x.scrollLeft=cx[i]; }); const g2=el.querySelector(".bd-gs"); if(g2) g2.scrollLeft=gx; bdFrame(); }
/* 只重畫板子（打字、拖拉時不動下面的面板） */
function bdPaint(){ const p=document.getElementById("bdPrev"), d=ui.bd; if(!p||!d) return; p.innerHTML=d.m==="d"?bdDiy(d,ui.bdG,1):bdHtml(bdOut(d),ui.bdG); bdFrame(); }
function bdBox(n){ const g=document.querySelector(`#bdPrev .bdi[data-i="${n}"]`); if(!g) return null; let b; try{ b=g.getBBox(); }catch(e){ return null; } const d=ui.bd.it[n]; if(!d) return null; if(d.k==="t"){ const w=b.width; return {x:b.x-3,y:-d.z*.6,width:w+6,height:d.z*1.2}; } if(d.k==="p"){ const h=d.z*(BDPS[d.s]||BDPS.c)[1]; return {x:-d.z/2-3,y:-h/2-3,width:d.z+6,height:h+6}; } return {x:b.x,y:b.y,width:b.width,height:b.height}; }
function bdFrame(){ const f=document.getElementById("bdFr"), d=ui.bd; if(!f) return; const i=d.it[ui.bdSe], b=i&&bdBox(ui.bdSe); if(!b){ f.innerHTML=""; return; } const X=b.x+b.width, Y=b.y+b.height; f.setAttribute("transform",bdTf(i));
  f.innerHTML=`<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="3" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.600"/><rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="3" fill="none" stroke="#fff" stroke-width="1.400"/>${i.k==="w"?"":`<g transform="translate(${X} ${Y})"><circle r="10" fill="#fff" stroke="#000" stroke-opacity=".18"/><path d="M-4 1.500V4H-1.500M4-1.500V-4H1.500M-4 4 4-4" fill="none" stroke="#17161C" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></g>`}`; }
function bdAdd(o){ const d=ui.bd; if(!bdToDiy()) return; if(d.it.length>=40){ toast("最多放 40 樣，先拿掉幾樣"); return; } bdPush(); bdTouch(); const S=BDSH[d.sh]||BDSH.r, n=d.it.filter(i=>i.k!=="w").length%5; d.it.push({r:0,x:S[3]+(n-2)*9,y:S[4]+(n-2)*7,...o}); ui.bdSe=d.it.length-1; }
function bdEdit(k,v){ const d=ui.bd, gid=ui.bdG; if(!d) return; const s=d.m==="d"?d.it[ui.bdSe]:null; ui.bdX=0;
  if(k==="tb"){ if(v!=="tp"&&!bdToDiy()) return; ui.bdTb=v; if(v==="w"||v==="m"||v==="tp") ui.bdSe=-1; }
  else if(k==="undo"){ const H=ui.bdH||[]; if(!H.length) return; ui.bd=JSON.parse(H.pop()); if(ui.bdDr&&!ui.bd.id) ui.bdDr[gid]=ui.bd; ui.bdSe=-1; }
  else if(k==="tp"){ bdPush(); if(v==="led"){ d.m="l"; d.bg=1; d.fr=0; } else { d.tp=v; d.pl=0; d.fr=0; bdGen(d,gid); if(v==="blank"){ d.fr=1; ui.bdTb="m"; } } ui.bdSe=-1; }
  else if(k==="pl"){ bdPush(); if(d.m==="l") d.bg=+v; else { d.pl=+v; bdGen(d,gid); } }
  else if(k==="sh"||k==="mt"){ bdPush(); bdTouch(); if(k==="sh"){ const A=BDSH[d.sh]||BDSH.r, B=BDSH[v]; d.it.forEach(i=>{ i.x=bR((i.x||0)+B[3]-A[3]); i.y=bR((i.y||0)+B[4]-A[4]); }); } d[k]=v; }
  else if(k==="addT"){ bdAdd({k:"t",v:"寫一句",f:0,c:bdDark(d.mt)?"#FFFFFF":"#FF2E88",o:bdDark(d.mt)?"#FF2E88":"#FFFFFF",z:36}); ui.bdTb="t"; }
  else if(k==="addS"){ const I=BDC_IM[v]; bdAdd({k:"s",v,z:/^tq/.test(v)?104:I.a>1.300?40:I.a<.5?90:62}); }
  else if(k==="ct") ui.bdCt=v;
  else if(k==="addP"){ if(s&&s.k==="p"){ bdPush(); bdTouch(); s.v=v; } else bdAdd({k:"p",v,s:"c",z:96}); }
  else if(k==="pg") ui.bdPn.g=+v; else if(k==="pw") ui.bdPn.w=+v; else if(k==="pc") ui.bdPn.c=v;
  else if(!s) return;
  else { bdPush(); bdTouch(); if(k==="f") s.f=+v; else if(k==="c") s.c=v; else if(k==="o") s.o=v; else if(k==="ps") s.s=v;
    else if(k==="del"){ d.it.splice(ui.bdSe,1); ui.bdSe=-1; }
    else if(k==="dup"){ if(d.it.length>=40){ toast("最多放 40 樣，先拿掉幾樣"); return; } const c=JSON.parse(JSON.stringify(s)); delete c.q; c.x=(c.x||0)+14; c.y=(c.y||0)+12; d.it.push(c); ui.bdSe=d.it.length-1; }
    else if(k==="up"||k==="dn"){ const i=ui.bdSe, j=i+(k==="up"?1:-1); if(j<0||j>=d.it.length){ toast(k==="up"?"已經在最上面":"已經在最下面"); return; } d.it.splice(i,1); d.it.splice(j,0,s); ui.bdSe=j; } }
  bdRender(); }
function bdSet(k,v){ const d=ui.bd; if(!d) return; bdPush(); if(k==="act"){ d.custom=false; d.act=v; } else d[k]=v; ui.bdX=0; bdSync(d,ui.bdG); bdRender(); }
document.addEventListener("input",e=>{ const t=e.target; if(!t||!ui.bd) return; const d=ui.bd;
  if(t.id==="bdText"){ d.text=t.value; d.custom=!!t.value.trim(); if(!d.custom&&!d.act) d.act="heart"; bdSync(d,ui.bdG); bdPaint(); const el=document.getElementById("bdLayer"); if(el) el.querySelectorAll(".bd-ac button").forEach(b=>b.classList.toggle("on",!d.custom&&b.dataset.v===d.act)); }
  else if(t.id==="bdLn"){ const s=d.it&&d.it[ui.bdSe]; if(!s||s.k!=="t") return; if(!t.__h){ t.__h=1; bdPush(); } bdTouch(); delete s.q; s.v=t.value.slice(0,15); bdPaint(); } });
document.addEventListener("change",e=>{ if(e.target&&e.target.id==="bdText"&&ui.bd) bdRender(); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229&&e.target&&/^bd(Text|Ln)$/.test(e.target.id)) e.target.blur(); });

/* ---------- 手指：拖、兩指放大旋轉、右下角那顆、畫筆 ---------- */
(function(){ const P=new Map(); let st=null;
  const svg=()=>document.querySelector("#bdPrev.ed svg");
  const at=e=>{ const s=svg(), r=s.getBoundingClientRect(), v=s.viewBox.baseVal; return [(e.clientX-r.left)/r.width*v.width,(e.clientY-r.top)/r.height*v.height]; };
  const loc=(i,x,y)=>{ const dx=x-(i.x||0), dy=y-(i.y||0), a=-(i.k==="w"?0:i.r||0)*Math.PI/180; return [dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]; };
  const hit=(x,y)=>{ const L=ui.bd.it, ok=n=>{ const b=bdBox(n); if(!b) return false; const [u,v]=loc(L[n],x,y), m=Math.max(0,(24-Math.min(b.width,b.height))/2); if(u<b.x-m||v<b.y-m||u>b.x+b.width+m||v>b.y+b.height+m) return false; if(L[n].k==="w"){ const d=L[n].d; for(let q=0;q<d.length;q+=2) if(Math.hypot(d[q]-u,d[q+1]-v)<L[n].w/2+9) return true; return false; } return true; };
    for(let n=L.length-1;n>=0;n--) if(ok(n)) return n; return -1; };
  const upd=()=>{ const i=ui.bd.it[ui.bdSe], g=document.querySelector(`#bdPrev .bdi[data-i="${ui.bdSe}"]`); if(!i||!g) return; g.setAttribute("transform",bdTf(i)+(st&&st.k&&st.k!==1?` scale(${st.k.toFixed(3)})`:"")); const f=document.getElementById("bdFr"); if(f) f.setAttribute("transform",bdTf(i)+(st&&st.k&&st.k!==1?` scale(${st.k.toFixed(3)})`:"")); };
  const snap=i=>{ const q=Math.round(i.r/90)*90; if(Math.abs(i.r-q)<4) i.r=q; i.r=((Math.round(i.r)%360)+360)%360; if(i.r>180) i.r-=360; };
  document.addEventListener("pointerdown",e=>{ if(!e.target.closest||!e.target.closest("#bdPrev.ed")||!svg()) return; e.preventDefault(); const [x,y]=at(e), d=ui.bd; P.set(e.pointerId,[x,y]);
    { const a=document.activeElement; if(a&&/^bd(Text|Ln)$/.test(a.id)) a.blur(); }
    if(ui.bdTb==="w"){ if(st) return; const c=ui.bdPn, tot=d.it.reduce((n,i)=>n+(i.k==="w"?i.d.length:0),0); if(tot>2400||d.it.length>=40){ toast("畫滿了，先拿掉幾筆"); return; } bdPush(); bdTouch(); st={m:"w",i:{k:"w",d:[Math.round(x),Math.round(y)],c:c.c,w:c.w,g:c.g,x:0,y:0}}; d.it.push(st.i); bdPaint(); return; }
    if(P.size===2&&d.it[ui.bdSe]&&d.it[ui.bdSe].k!=="w"){ const [A,B]=[...P.values()], i=d.it[ui.bdSe]; if(!st||!st.h){ bdPush(); } st={m:"2",h:1,d0:Math.hypot(A[0]-B[0],A[1]-B[1])||1,a0:Math.atan2(B[1]-A[1],B[0]-A[0]),c0:[(A[0]+B[0])/2,(A[1]+B[1])/2],o:{...i},k:1}; return; }
    if(P.size>1) return; const cur=d.it[ui.bdSe]; if(cur&&cur.k!=="w"){ const b=bdBox(ui.bdSe), [u,v]=loc(cur,x,y); if(b&&Math.hypot(u-b.x-b.width,v-b.y-b.height)<20){ st={m:"r",d0:Math.hypot(x-cur.x,y-cur.y)||1,a0:Math.atan2(y-cur.y,x-cur.x),o:{...cur},k:1}; return; } }
    const n=hit(x,y); st={m:"m",x,y,n,was:ui.bdSe,o:n>=0?{...d.it[n]}:null}; if(n>=0&&n!==ui.bdSe){ ui.bdSe=n; bdFrame(); } },{passive:false});
  document.addEventListener("pointermove",e=>{ if(!P.has(e.pointerId)||!st||!svg()) return; const [x,y]=at(e), d=ui.bd; P.set(e.pointerId,[x,y]); const H=svg().viewBox.baseVal.height;
    if(st.m==="w"){ const a=st.i.d, n=a.length; if(Math.hypot(x-a[n-2],y-a[n-1])<2.5||n>700) return; a.push(Math.round(x*2)/2,Math.round(y*2)/2); const g=document.querySelector(`#bdPrev .bdi[data-i="${d.it.length-1}"]`); if(g) g.querySelectorAll("path").forEach(p=>p.setAttribute("d",bdPathD(a))); return; }
    const i=d.it[ui.bdSe]; if(!i) return;
    if(st.m==="m"){ if(st.n<0) return; if(!st.h){ if(Math.hypot(x-st.x,y-st.y)<3) return; st.h=1; bdPush(); } i.x=(st.o.x||0)+x-st.x; i.y=(st.o.y||0)+y-st.y; if(i.k!=="w"){ i.x=Math.max(0,Math.min(300,i.x)); i.y=Math.max(0,Math.min(H,i.y)); const c=(BDSH[d.sh]||BDSH.r)[3]; if(Math.abs(i.x-c)<3.5) i.x=c; } upd(); return; }
    if(st.m==="r"){ if(!st.h){ st.h=1; bdPush(); } st.k=Math.hypot(x-i.x,y-i.y)/st.d0; i.r=st.o.r+(Math.atan2(y-i.y,x-i.x)-st.a0)*180/Math.PI; }
    else if(st.m==="2"&&P.size>=2){ const [A,B]=[...P.values()], c=[(A[0]+B[0])/2,(A[1]+B[1])/2]; st.k=Math.hypot(A[0]-B[0],A[1]-B[1])/st.d0; i.r=st.o.r+(Math.atan2(B[1]-A[1],B[0]-A[0])-st.a0)*180/Math.PI; i.x=Math.max(0,Math.min(300,st.o.x+c[0]-st.c0[0])); i.y=Math.max(0,Math.min(H,st.o.y+c[1]-st.c0[1])); }
    st.k=Math.max(10/st.o.z,Math.min(290/st.o.z,st.k)); snap(i); upd(); });
  const up=e=>{ if(!P.has(e.pointerId)) return; P.delete(e.pointerId); if(!st) return; const s=st, d=ui.bd; if(s.m==="2"&&P.size){ } st=null; if(!d||d.m!=="d") return; const i=d.it[ui.bdSe];
    if((s.m==="r"||s.m==="2")&&i){ i.z=bR(s.o.z*(s.k||1)); snap(i); } if(i&&s.h){ i.x=bR(i.x||0); i.y=bR(i.y||0); } if(s.h) bdTouch();
    if(s.m==="m"){ if(s.n<0) ui.bdSe=-1; else if(!s.h||s.was!==s.n){ const k=d.it[s.n]&&d.it[s.n].k, tb={t:"t",s:"s",p:"p"}[k]; if(tb) ui.bdTb=tb; } }
    bdRender(); };
  document.addEventListener("pointerup",up); document.addEventListener("pointercancel",up);
  document.addEventListener("touchmove",e=>{ if(e.target.closest&&e.target.closest("#bdPrev.ed")&&e.cancelable) e.preventDefault(); },{passive:false}); })();
