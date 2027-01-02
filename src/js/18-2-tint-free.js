/* =========================================================
   官方免費主題：四隻候選吉祥物（貓咪、小狗、狐狸、蜥蜴）—— 名字還沒定
   全部是自己畫的向量圖：大頭圓身、粗描邊、腮紅、手拿應援棒
   ========================================================= */
const MS_LN="#4A3532";
const MSC={
  cat:{en:"CAT",body:"#FFF8EF",belly:"#FFFFFF",ear:"#FFC6BE",patch:"#F5AE62",patch2:"#6A5049",stick:"#FF8FB1"},
  dog:{en:"PUPPY",body:"#F2C38C",belly:"#FFF8EC",ear:"#C98E55",stick:"#7CC4FF"},
  fox:{en:"FOX",body:"#FF9F5C",belly:"#FFF8EE",ear:"#5E3B33",stick:"#FFD45C"},
  liz:{en:"LIZARD",body:"#9FE2BD",belly:"#FFF3C6",spike:"#5FC394",stick:"#C9A6FF"}
};
const tube=(d,c,w)=>`<path d="${d}" fill="none" stroke="${MS_LN}" stroke-width="${w+6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const LW=(w=3.4)=>`stroke="${MS_LN}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; const L3=LW();
/* 臉：expr = smile / wink / wow / love / sleep */
function msEyes(sp,expr){ const xs=sp==="liz"?[90,150]:[94,146], y=114;
  const eye=(x,k)=>{ if(expr==="sleep"||(expr==="wink"&&k===1)) return `<path d="M${x-8} ${y} q8 7 16 0" fill="none" ${L3}/>`;
    if(expr==="love") return ART.heart(x,y-9,.62,"#FF6F91",2,MS_LN);
    const rx=expr==="wow"?8:6.6, ry=expr==="wow"?10:8.8;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2E2222"/><circle cx="${x-2.4}" cy="${y-3.4}" r="2.8" fill="#fff"/><circle cx="${x+2.6}" cy="${y+3.2}" r="1.3" fill="#fff"/>`; };
  return eye(xs[0],0)+eye(xs[1],1); }
function msMouth(sp,expr){ const o=expr==="wow";
  if(sp==="cat") return `<path d="M116 125 l4 3 4-3" fill="#FF9AAE" ${LW(2.4)}/>`+(o?`<ellipse cx="120" cy="137" rx="5" ry="6" fill="#B5475E" ${LW(2.6)}/>`:`<path d="M110 131 q5 6 10 0 q5 6 10 0" fill="none" ${LW(2.8)}/>`)
    +`<path d="M58 122 l-20-4M58 130 l-19 4M182 122 l20-4M182 130 l19 4" ${LW(2.4)}/>`;
  if(sp==="dog") return `<ellipse cx="120" cy="134" rx="25" ry="18" fill="${MSC.dog.belly}" ${LW(2.6)}/><ellipse cx="120" cy="125" rx="8" ry="5.6" fill="#3A2826"/><ellipse cx="117.5" cy="123.4" rx="2.4" ry="1.4" fill="#fff" opacity=".8"/>`+(o?`<ellipse cx="120" cy="140" rx="5" ry="6" fill="#B5475E" ${LW(2.4)}/>`:`<path d="M120 131 v4 M111 136 q9 8 18 0" fill="none" ${LW(2.6)}/><path d="M116 139 q4 7 8 0" fill="#FF8FA3" ${LW(2.2)}/>`);
  if(sp==="fox") return `<ellipse cx="120" cy="127" rx="5.6" ry="4" fill="#3A2826"/>`+(o?`<ellipse cx="120" cy="138" rx="4.6" ry="5.6" fill="#B5475E" ${LW(2.4)}/>`:`<path d="M112 133 q4 5 8 0 q4 5 8 0" fill="none" ${LW(2.6)}/>`);
  return `<circle cx="112" cy="124" r="2" fill="${MS_LN}"/><circle cx="128" cy="124" r="2" fill="${MS_LN}"/>`+(o?`<ellipse cx="120" cy="139" rx="6" ry="7" fill="#B5475E" ${LW(2.6)}/>`:`<path d="M100 132 q20 17 40 0" fill="#FF8FA3" ${LW(2.8)}/><path d="M106 134.5 q14 4 28 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`); }
/* 頭（含耳朵），中心大約在 (120,108) */
function msHead(sp,expr="smile"){ const c=MSC[sp]; let back="", front="", head="";
  if(sp==="cat"){ back=`<path d="M56 96 L60 40 Q63 30 72 36 L108 64 Z" fill="${c.body}" ${L3}/><path d="M66 82 L68 50 L92 66 Z" fill="${c.ear}"/><path d="M184 96 L180 40 Q177 30 168 36 L132 64 Z" fill="${c.body}" ${L3}/><path d="M174 82 L172 50 L148 66 Z" fill="${c.ear}"/>`;
    head=`<defs><clipPath id="hc_${sp}"><ellipse cx="120" cy="110" rx="74" ry="62"/></clipPath></defs><ellipse cx="120" cy="110" rx="74" ry="62" fill="${c.body}"/><g clip-path="url(#hc_${sp})"><path d="M40 40 Q70 70 60 112 Q92 98 98 52 Z" fill="${c.patch}"/><path d="M150 46 Q170 60 196 58 L200 30 Z" fill="${c.patch2}"/></g><ellipse cx="120" cy="110" rx="74" ry="62" fill="none" ${L3}/>`; }
  if(sp==="fox"){ back=`<path d="M52 100 L58 30 Q61 20 70 26 L112 62 Z" fill="${c.body}" ${L3}/><path d="M58 52 L60 30 Q62 24 68 28 L84 40 Z" fill="${c.ear}"/><path d="M66 84 L68 46 L94 64 Z" fill="#FFE2CC"/><path d="M188 100 L182 30 Q179 20 170 26 L128 62 Z" fill="${c.body}" ${L3}/><path d="M182 52 L180 30 Q178 24 172 28 L156 40 Z" fill="${c.ear}"/><path d="M174 84 L172 46 L146 64 Z" fill="#FFE2CC"/>`;
    head=`<defs><clipPath id="hc_${sp}"><ellipse cx="120" cy="110" rx="76" ry="62"/></clipPath></defs><ellipse cx="120" cy="110" rx="76" ry="62" fill="${c.body}"/><g clip-path="url(#hc_${sp})"><path d="M30 120 Q70 100 104 130 Q110 160 70 176 L30 176 Z" fill="${c.belly}"/><path d="M210 120 Q170 100 136 130 Q130 160 170 176 L210 176 Z" fill="${c.belly}"/></g><ellipse cx="120" cy="110" rx="76" ry="62" fill="none" ${L3}/>`; }
  if(sp==="dog"){ head=`<ellipse cx="120" cy="110" rx="74" ry="62" fill="${c.body}" ${L3}/><path d="M92 54 Q120 40 148 54 Q132 64 120 62 Q108 64 92 54Z" fill="${c.belly}" opacity=".7"/>`;
    front=`<path d="M58 70 Q30 80 34 128 Q38 150 56 146 Q70 140 70 112 Q72 86 58 70Z" fill="${c.ear}" ${L3}/><path d="M182 70 Q210 80 206 128 Q202 150 184 146 Q170 140 170 112 Q168 86 182 70Z" fill="${c.ear}" ${L3}/>`; }
  if(sp==="liz"){ back=[[86,56,12],[104,46,14],[124,44,15],[144,48,13],[160,58,11]].map(([x,y,r])=>`<path d="M${x-r} ${y+10} Q${x-r*.4} ${y-r} ${x} ${y-r*.9} Q${x+r*.5} ${y-r} ${x+r} ${y+10}Z" fill="${c.spike}" ${L3}/>`).join("");
    head=`<ellipse cx="120" cy="112" rx="78" ry="60" fill="${c.body}" ${L3}/><ellipse cx="120" cy="138" rx="44" ry="18" fill="${c.belly}" opacity=".9"/><circle cx="70" cy="86" r="5" fill="${c.spike}" opacity=".7"/><circle cx="168" cy="90" r="4" fill="${c.spike}" opacity=".7"/><circle cx="160" cy="78" r="3" fill="${c.spike}" opacity=".7"/>`; }
  const blush=`<ellipse cx="${sp==="liz"?72:76}" cy="132" rx="11" ry="6.5" fill="#FF8FA3" opacity=".5"/><ellipse cx="${sp==="liz"?168:164}" cy="132" rx="11" ry="6.5" fill="#FF8FA3" opacity=".5"/>`;
  return back+head+front+blush+msEyes(sp,expr)+msMouth(sp,expr); }
/* 應援棒 */
const msStick=(x,y,c)=>`<g transform="rotate(22 ${x} ${y+40})"><rect x="${x-5}" y="${y}" width="10" height="44" rx="5" fill="#fff" ${LW(3)}/><rect x="${x-5}" y="${y+14}" width="10" height="6" fill="${c}"/><circle cx="${x}" cy="${y-14}" r="22" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y-12}" r="16" fill="${c}" ${LW(3)}/>${ART.star(x,y-12,8,"#fff")}<ellipse cx="${x-6}" cy="${y-19}" rx="4" ry="2.6" fill="#fff" opacity=".7"/></g>`;
/* 全身（240×260）：尾巴、身體、腳、手（一手揮、一手拿應援棒）、頭 */
function msBody(sp,expr="smile"){ const c=MSC[sp]; let tail="";
  if(sp==="cat") tail=tube("M162 214 Q206 214 204 176 Q202 156 186 160",c.body,16)+`<path d="M186 160 q-8 2 -6 12" stroke="${c.patch}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
  if(sp==="dog") tail=tube("M162 206 Q196 204 192 178 Q188 164 176 172",c.body,15);
  if(sp==="fox") tail=`<path d="M150 222 C214 236 242 172 220 136 C210 120 190 126 194 144 C202 178 182 204 150 202 Z" fill="${c.body}" ${L3}/><path d="M220 136 C210 120 190 126 194 144 C196 152 204 154 210 150 C218 146 224 142 220 136Z" fill="${c.belly}" ${L3}/>`;
  if(sp==="liz") tail=tube("M160 222 Q214 232 214 194 Q214 172 196 176",c.body,18)+[[188,226],[206,214],[214,196]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${c.spike}"/>`).join("");
  const body=`<ellipse cx="120" cy="198" rx="50" ry="42" fill="${c.body}" ${L3}/><ellipse cx="120" cy="208" rx="30" ry="26" fill="${c.belly}"/>${sp==="liz"?`<path d="M104 196 h32M102 208 h36M106 220 h28" stroke="${c.spike}" stroke-width="2" opacity=".5" stroke-linecap="round"/>`:""}
    <ellipse cx="98" cy="238" rx="17" ry="10" fill="${c.body}" ${L3}/><ellipse cx="142" cy="238" rx="17" ry="10" fill="${c.body}" ${L3}/>${sp!=="liz"?`<path d="M92 240 v-4M98 241 v-5M104 240 v-4M136 240 v-4M142 241 v-5M148 240 v-4" stroke="${MS_LN}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`:""}
    <ellipse cx="72" cy="176" rx="13" ry="21" fill="${c.body}" ${L3} transform="rotate(-38 72 176)"/>`;
  const stick=msStick(200,150,c.stick)+`<ellipse cx="176" cy="186" rx="13" ry="18" fill="${c.body}" ${L3} transform="rotate(34 176 186)"/>`;
  return tail+body+`<g transform="translate(0 -6)">${msHead(sp,expr)}</g>`+stick; }
/* 一隻吉祥物主題的素材包 */
function msPack(sp,p,strip){
  const pat=sp==="cat"||sp==="dog"?`<g fill="${p.c}" opacity=".5"><g transform="translate(36 38) rotate(-18)"><ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-5" r="3.6"/><circle cx="-3" cy="-10" r="3.6"/><circle cx="4" cy="-10" r="3.6"/><circle cx="10" cy="-4" r="3.6"/></g><g transform="translate(110 108) rotate(16) scale(.8)"><ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-5" r="3.6"/><circle cx="-3" cy="-10" r="3.6"/><circle cx="4" cy="-10" r="3.6"/><circle cx="10" cy="-4" r="3.6"/></g></g>${ART.spark(112,36,6,p.c)}${ART.spark(38,112,5,p.c)}`
    :sp==="fox"?`<g opacity=".5">${[[38,40,-30,1],[112,110,24,.8],[110,34,60,.6],[34,112,-70,.6]].map(([x,y,r,s])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0-16C11-8 11 8 0 16C-11 8-11-8 0-16Z" fill="${p.c}"/><path d="M0-14V14" stroke="${p.bg}" stroke-width="2"/></g>`).join("")}</g>`
    :`<g opacity=".55">${ART.flower(38,40,14,p.c,p.bg)}${ART.flower(112,112,11,p.c,p.bg)}${ART.spark(110,34,7,p.c)}${ART.spark(36,114,6,p.c)}</g>`;
  const pattern=svgUrl(150,150,pat);
  const ground=`<path d="M0 54 Q60 44 120 52 T240 50 T360 52 T420 50 V90 H0Z" fill="${p.bar}"/>`;
  const stripArt=strip==="grass"?ground+[...Array(28)].map((_,i)=>`<path d="M${i*15+4} 54 q3 -12 6 0" fill="${p.g}" stroke="${p.g2}" stroke-width="1.4"/>`).join("")+[[30,50],[110,46],[196,52],[280,46],[370,50]].map(([x,y])=>ART.flower(x,y,11,"#fff","#FFD34E",1.4,p.d)).join("")
    :strip==="leaf"?ground+[[20,50,-20,p.a],[54,46,30,p.e],[92,52,-50,p.b],[128,44,10,p.a],[166,50,60,p.e],[204,46,-30,p.b],[242,52,20,p.a],[280,46,-60,p.e],[318,50,40,p.b],[356,46,-10,p.a],[396,50,30,p.e]].map(([x,y,r,col])=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0-15C11-7 11 7 0 15C-11 7-11-7 0-15Z" fill="${col}" stroke="${p.d}" stroke-width="1.6"/><path d="M0-12V12" stroke="${p.d}" stroke-width="1.2" opacity=".6"/></g>`).join("")
    :ground+[[16,54,16,p.a],[48,48,20,p.b],[84,56,14,"#fff"],[116,50,19,p.a],[150,56,15,p.e],[182,48,21,p.b],[218,56,16,"#fff"],[250,50,19,p.a],[286,56,14,p.e],[318,48,20,p.b],[354,56,16,"#fff"],[388,50,19,p.a],[416,56,15,p.b]].map(([x,y,r,col])=>ART.flower(x,y,r,col,"#FFD86B",1.6,p.d)).join("");
  const stripU=svgUrl(420,90,stripArt);
  const art=svgUrl(240,260,msBody(sp,"smile"));
  const ic=inner=>svgUrl(48,48,inner);
  const icons={home:svgUrl(48,48,`<g transform="translate(-4.8 0) scale(.24)">${msHead(sp,"smile")}</g>`),
    live:ic(`<path d="M7 14h34a2 2 0 0 1 2 2v4a4 4 0 0 0 0 8v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4a4 4 0 0 0 0-8v-4a2 2 0 0 1 2-2z" fill="${p.b}" stroke="${MS_LN}" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 18v12" stroke="${MS_LN}" stroke-width="2" stroke-dasharray="2 3"/>`+ART.heart(30,18,.42,p.a,1.6,MS_LN)),
    whisper:ic(`<path d="M24 22C18 12 8 10 6 16s4 14 18 8M24 22c6-10 16-12 18-6s-4 14-18 8" fill="${p.a}" stroke="${MS_LN}" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 26l-6 14 5-1 3 4M26 26l6 14-5-1-3 4" fill="${p.b}" stroke="${MS_LN}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="23" r="4" fill="${p.e}" stroke="${MS_LN}" stroke-width="2"/>`),
    core:ic(`<path d="M18 34V12l20-5v22" fill="none" stroke="${MS_LN}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="13" cy="34" rx="6" ry="5" fill="${p.b}" stroke="${MS_LN}" stroke-width="2.4"/><ellipse cx="33" cy="29" rx="6" ry="5" fill="${p.a}" stroke="${MS_LN}" stroke-width="2.4"/>`+ART.spark(40,40,4,p.e)),
    shop:ic(`<path d="M13 8h22l8 11-19 22L5 19z" fill="${p.f}" stroke="${MS_LN}" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 19h38M17 8l7 33M31 8l-7 33" fill="none" stroke="${MS_LN}" stroke-width="1.8"/>`),
    me:svgUrl(48,48,`<g transform="translate(-4.8 0) scale(.24)">${msHead(sp,"wink")}</g>`)};
  const deco=svgUrl(40,40,`<g transform="translate(-1.6 2.3) scale(.18)">${msHead(sp,"smile")}</g>`);
  const props=sp==="cat"?`<g transform="translate(44 300)"><circle r="22" fill="${p.a}" stroke="${MS_LN}" stroke-width="3"/><path d="M-18-8q18 10 34-4M-20 6q20 8 38-6M-8-20q10 22 2 40" fill="none" stroke="#fff" stroke-width="2.4" opacity=".8"/><path d="M20 10q24 8 30 30" fill="none" stroke="${p.a}" stroke-width="3"/></g>`
    :sp==="dog"?`<g transform="translate(250 312) rotate(-20)"><rect x="-26" y="-7" width="52" height="14" rx="7" fill="#fff" stroke="${MS_LN}" stroke-width="3"/>${[[-26,-6],[-26,6],[26,-6],[26,6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${MS_LN}" stroke-width="3"/>`).join("")}<rect x="-24" y="-5" width="48" height="10" fill="#fff"/></g>`
    :sp==="fox"?`<g transform="translate(46 314)"><path d="M-18 4 Q0-26 18 4Z" fill="#E8574A" stroke="${MS_LN}" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-6" r="3" fill="#fff"/><circle cx="7" cy="-3" r="2.4" fill="#fff"/><rect x="-6" y="4" width="12" height="16" rx="5" fill="#FFF6E8" stroke="${MS_LN}" stroke-width="3"/></g>`
    :`${ART.star(46,300,14,p.e,3,MS_LN)}${ART.star(262,92,10,p.a,2.6,MS_LN)}`;
  const cover=svgUrl(300,400,`<rect width="300" height="400" fill="${p.bg}"/>${[0,150].map(x=>[0,150,300].map(y=>`<image href="${pattern}" x="${x}" y="${y}" width="150" height="150"/>`).join("")).join("")}
    ${ART.cloud(40,96,1,"#fff")}${ART.cloud(262,140,.8,"#fff")}${ART.spark(250,64,8,p.e)}${ART.spark(56,150,6,p.a)}
    <path d="M-10 336 Q150 292 310 336 V410 H-10Z" fill="${p.bar}"/>
    <text x="150" y="70" text-anchor="middle" font-family="'Arial Rounded MT Bold','Hiragino Maru Gothic ProN','PingFang TC',sans-serif" font-weight="900" font-size="44" fill="${p.a}" stroke="#fff" stroke-width="7" paint-order="stroke" letter-spacing="2">HAECHU</text>
    <text x="150" y="96" text-anchor="middle" font-family="'Arial Rounded MT Bold',sans-serif" font-weight="800" font-size="14" fill="${p.d}" letter-spacing="4">with ${MSC[sp].en}</text>
    ${props}<image href="${art}" x="26" y="104" width="248" height="268"/>`);
  return {pattern,deco,strip:stripU,art,icons,cover};
}
const MS_THEMES=[
  {sp:"cat",name:"貓咪",strip:"flower",p:{a:"#FF9FB4",b:"#FFD08A",c:"#F6C7B4",d:"#7A4434",e:"#FFE08A",f:"#BFE3FF",bg:"#FFF4EC",bar:"#FBD8C6"},
    light:{ac:"#EE7F62",bg:"#FFF4EC",ink:"#6B3A2C",sub:"#BD8A76",bubA:"#FFFFFF",bubAB:"#F4CDBC",bubM:"#FFE1D3",bubMB:"#F4CDBC",bar:"#FBD8C6"},
    dark:{ac:"#FF9F82",bg:"#1E1714",ink:"#FCEDE6",sub:"#C7A497",bubA:"#33261F",bubAB:"#4A372D",bubM:"#C45A3C",bubMB:"#C45A3C",bar:"#2B201B"}},
  {sp:"dog",name:"小狗",strip:"grass",p:{a:"#FF9FB4",b:"#9CCBFF",c:"#C9E2F7",d:"#2C4A6B",e:"#FFE08A",f:"#BFE3FF",bg:"#EEF7FF",bar:"#BFDCF5",g:"#7CC56A",g2:"#5BA54C"},
    light:{ac:"#3E8EDB",bg:"#EEF7FF",ink:"#24466B",sub:"#7E9BBB",bubA:"#FFFFFF",bubAB:"#C6DDF3",bubM:"#DCEBFA",bubMB:"#B6D1EE",bar:"#CFE3F6"},
    dark:{ac:"#6FB1F5",bg:"#121A22",ink:"#E6F1FB",sub:"#93A9BF",bubA:"#1F2B36",bubAB:"#2E3F4F",bubM:"#2F6DAE",bubMB:"#2F6DAE",bar:"#18222D"}},
  {sp:"fox",name:"狐狸",strip:"leaf",p:{a:"#FF8A4C",b:"#E8574A",c:"#F5CFA6",d:"#6A3415",e:"#FFC94D",f:"#FFE3B3",bg:"#FFF5EA",bar:"#F7D2AA"},
    light:{ac:"#E8722E",bg:"#FFF5EA",ink:"#6A3415",sub:"#C2875E",bubA:"#FFFDF6",bubAB:"#F1C9A2",bubM:"#FFE2C2",bubMB:"#F1C9A2",bar:"#F7D2AA"},
    dark:{ac:"#FF9A55",bg:"#1F1610",ink:"#FDEBDC",sub:"#C9A283",bubA:"#35261B",bubAB:"#4C3626",bubM:"#D86A2A",bubMB:"#D86A2A",bar:"#2C1F15"}},
  {sp:"liz",name:"蜥蜴",strip:"flower",p:{a:"#FF9FC2",b:"#C9A6FF",c:"#BDE8D2",d:"#1D5A42",e:"#FFE07A",f:"#BDEBFF",bg:"#EEFBF4",bar:"#C9EEDB"},
    light:{ac:"#2FAE7C",bg:"#EEFBF4",ink:"#1D5A42",sub:"#6FA690",bubA:"#FFFFFF",bubAB:"#BFE8D3",bubM:"#FFF4C9",bubMB:"#EADC9A",bar:"#C9EEDB"},
    dark:{ac:"#5BD6A2",bg:"#111C17",ink:"#E3F7EE",sub:"#8DB7A6",bubA:"#1C2E26",bubAB:"#2A4237",bubM:"#2F9C6F",bubMB:"#2F9C6F",bar:"#17271F"}}
];
function seedMascots(){ return; if(S.get(K.seedMascot2,false)) return; S.set(K.seedMascot2,true);
  const L=getThemes().filter(t=>!String(t.id).startsWith("th_ms_"));
  const add=MS_THEMES.map((m,i)=>({id:"th_ms_"+m.sp,name:m.name,desc:`HAECHU官方的免費主題。${m.name}拿著應援棒陪你追星，聊天室和選單圖示都換成${m.name}。淺色和深色都有。`,by:"admin",scope:"app",gid:"",mid:"",price:0,modes:"both",light:m.light,dark:m.dark,...msPack(m.sp,m.p,m.strip),status:"on",ts:Date.now()-(10+i)*DAY}));
  saveThemes([...add,...L]); }

/* =========================================================
   做主題的自動化（讓藝人省事、管理員不用一張張檢查）
   ① 整包上傳：照固定檔名放進 .zip（或一次選多張圖），自動放到對的位置
   ② 自動配色：從封面／插圖抓顏色，淺色一組、深色自動算一組
   ③ 自動檢查：文字看不清楚、不是透明底、尺寸太小、太大、缺必要的圖
   ④ 素材說明頁：圖解每張圖出現在哪、要多大
   ========================================================= */
/* 圖片處理：自動裁掉透明空白、置中；回傳圖和檢查用的資訊 */
const TH_KIND=f=>f.startsWith("icons.")||f==="deco"||f==="deco2"?"icon":f;
async function thImgX(blob,kind){ const url=URL.createObjectURL(blob);
  try{ const img=await new Promise((res,rej)=>{ const i=newImg(); i.onload=()=>res(i); i.onerror=rej; i.src=url; });
    const W=img.naturalWidth, H=img.naturalHeight, c0=document.createElement("canvas"); c0.width=W; c0.height=H; const x0=c0.getContext("2d"); x0.drawImage(img,0,0);
    let alpha=false, bx=[W,H,0,0];
    try{ const D=x0.getImageData(0,0,W,H).data, step=Math.max(1,Math.floor(Math.max(W,H)/400));
      for(let y=0;y<H;y+=step) for(let x=0;x<W;x+=step){ const a=D[(y*W+x)*4+3]; if(a<250) alpha=true; if(a>12){ if(x<bx[0]) bx[0]=x; if(y<bx[1]) bx[1]=y; if(x>bx[2]) bx[2]=x; if(y>bx[3]) bx[3]=y; } } }catch(e){}
    const trim=(kind==="icon"||kind==="art")&&alpha&&bx[2]>bx[0];
    const sx=trim?Math.max(0,bx[0]-2):0, sy=trim?Math.max(0,bx[1]-2):0, sw=trim?Math.min(W,bx[2]+3)-sx:W, sh=trim?Math.min(H,bx[3]+3)-sy:H;
    const c=document.createElement("canvas"), x=c.getContext("2d"); let data;
    if(kind==="icon"){ const n=128, pad=10, sc=Math.min((n-pad*2)/sw,(n-pad*2)/sh); c.width=c.height=n; x.drawImage(c0,sx,sy,sw,sh,(n-sw*sc)/2,(n-sh*sc)/2,sw*sc,sh*sc); data=c.toDataURL("image/png"); }
    else { const max={cover:600,art:700,pattern:300,strip:900}[kind]||700, sc=Math.min(1,max/Math.max(sw,sh)); c.width=Math.round(sw*sc); c.height=Math.round(sh*sc); x.drawImage(c0,sx,sy,sw,sh,0,0,c.width,c.height);
      data=kind==="cover"&&!alpha?c.toDataURL("image/jpeg",.86):c.toDataURL("image/png"); }
    return {data,meta:{w:W,h:H,alpha,kb:Math.round(data.length*.75/1024)}}; }
  finally{ URL.revokeObjectURL(url); } }
async function thPut(d,f,blob){ const r=await thImgX(blob,TH_KIND(f)); thSetF(d,f,r.data); d.meta=d.meta||{}; d.meta[f]=r.meta; return r; }

/* ① 整包上傳：固定檔名 → 欄位 */
const TH_FILES={deco2:"deco2","對話框裝飾2":"deco2",cover:"cover",art:"art",pattern:"pattern",strip:"strip",deco:"deco",
  nav_love:"icons.home",nav_meet:"icons.live",nav_tie:"icons.whisper",nav_core:"icons.core",nav_foc:"icons.foc",nav_sns:"icons.sns",nav_shop:"icons.shop",nav_me:"icons.me",
  nav_love_on:"icons.home_on",nav_meet_on:"icons.live_on",nav_tie_on:"icons.whisper_on",nav_core_on:"icons.core_on",nav_foc_on:"icons.foc_on",nav_sns_on:"icons.sns_on",nav_shop_on:"icons.shop_on",nav_me_on:"icons.me_on",
  "封面":"cover","主角插圖":"art","插圖":"art","背景圖案":"pattern","圖案":"pattern","花邊":"strip","對話框裝飾":"deco","裝飾":"deco"};
const thFieldOf=name=>{ const b=String(name).split("/").pop().replace(/\.[a-z0-9]+$/i,"").trim().toLowerCase().replace(/[\s-]+/g,"_"); const a=/^nav_admin_(home|artist|content|foc|ops)(_on)?$/.exec(b); if(a) return (()=>{ try{ return isAdminAcct(); }catch(e){ return false; } })()?"icons.ad_"+a[1]+(a[2]||""):null; return TH_FILES[b]||null; };
/* 自己讀 .zip（iPhone 內建的解壓縮），不行再用 JSZip */
async function thUnzip(file){ const buf=new Uint8Array(await file.arrayBuffer()), dv=new DataView(buf.buffer); let e=-1;
  for(let i=buf.length-22;i>=Math.max(0,buf.length-65558);i--) if(dv.getUint32(i,true)===0x06054b50){ e=i; break; }
  if(e<0) throw new Error("zip"); const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const out=[], dec=new TextDecoder();
  for(let k=0;k<n;k++){ if(dv.getUint32(p,true)!==0x02014b50) break; const method=dv.getUint16(p+10,true), csize=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), off=dv.getUint32(p+42,true);
    const name=dec.decode(buf.subarray(p+46,p+46+nl)); p+=46+nl+xl+cl; if(name.endsWith("/")) continue;
    const ln=dv.getUint16(off+26,true), lx=dv.getUint16(off+28,true), raw=buf.subarray(off+30+ln+lx,off+30+ln+lx+csize);
    let data; if(method===0) data=raw; else if(method===8){ if(typeof DecompressionStream==="undefined") throw new Error("nods"); data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()); } else continue;
    out.push({name,blob:new Blob([data],{type:/\.svg$/i.test(name)?"image/svg+xml":/\.png$/i.test(name)?"image/png":/\.jpe?g$/i.test(name)?"image/jpeg":""})}); }
  return out; }
let thZipLib=null;
function thLoadZip(){ if(window.JSZip) return Promise.resolve(window.JSZip); if(thZipLib) return thZipLib;
  thZipLib=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"; s.onload=()=>res(window.JSZip); s.onerror=()=>{ thZipLib=null; rej(new Error("zip")); }; document.head.appendChild(s); }); return thZipLib; }
async function thImport(files){ const d=ui.thDraft; if(!d) return; const got=[], skip=[];
  toast("正在讀取素材…");
  const items=[];
  for(const f of files){
    if(/\.zip$/i.test(f.name)||f.type==="application/zip"){
      let ents=null; try{ ents=await thUnzip(f); }catch(err){ try{ const Z=await thLoadZip(), z=await Z.loadAsync(f); ents=[]; for(const e of Object.values(z.files)){ if(!e.dir) ents.push({name:e.name,blob:await e.async("blob")}); } }catch(e2){ toast("壓縮檔打不開，可以改成一次選多張圖"); return; } }
      for(const e of ents){ if(/(^|\/)(__MACOSX|\.)/.test(e.name)) continue; if(!/\.(png|jpe?g|webp|gif|svg)$/i.test(e.name)){ skip.push(e.name.split("/").pop()); continue; } items.push(e); } }
    else items.push({name:f.name,blob:f}); }
  for(const it of items){ const fd=thFieldOf(it.name); if(!fd){ skip.push(it.name.split("/").pop()); continue; }
    try{ await thPut(d,fd,it.blob); got.push(fd); }catch(e){ skip.push(it.name.split("/").pop()); } }
  const auto=thIsDefault(d);
  if(auto&&(d.cover||d.art)) await thAutoColor(d,true);
  ui.thImportRep={got:got.length,skip}; const y=window.scrollY; render(); window.scrollTo(0,y);
  toast(`放好 ${got.length} 張${skip.length?`，${skip.length} 個檔名對不上`:""}${auto&&(d.cover||d.art)?"，也自動配好顏色了":""}`); }
const thIsDefault=d=>["light","dark"].every(k=>!d[k]||TH_COLS.every(([c])=>String(d[k][c]).toLowerCase()===TH_DEF[k][c].toLowerCase()));

/* ② 自動配色 */
const rgb2hsl=([r,g,b])=>{ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2; let h=0,s=0; if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; h*=60; } return [h,s,l]; };
const hsl=(h,s,l)=>{ s=Math.max(0,Math.min(1,s)); l=Math.max(0,Math.min(1,l)); const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l), f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)); return "#"+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join(""); };
async function thSampleHue(src){ const img=await new Promise((res,rej)=>{ const i=newImg(); i.onload=()=>res(i); i.onerror=rej; i.src=src; });
  const c=document.createElement("canvas"); c.width=c.height=64; const x=c.getContext("2d"); x.drawImage(img,0,0,64,64); const D=x.getImageData(0,0,64,64).data;
  const B=Array.from({length:24},()=>({w:0,r:0,g:0,b:0})); let lightW=0,lightH=0;
  for(let i=0;i<D.length;i+=4){ if(D[i+3]<200) continue; const p=[D[i],D[i+1],D[i+2]], [h,s,l]=rgb2hsl(p);
    if(l>.82&&s>.12){ lightW+=1; lightH+=h; }
    if(s<.28||l<.25||l>.86) continue; const k=Math.floor(h/15)%24, w=s*(1-Math.abs(l-.6)); B[k].w+=w; B[k].r+=p[0]*w; B[k].g+=p[1]*w; B[k].b+=p[2]*w; }
  const best=B.reduce((a,b)=>b.w>a.w?b:a); if(!best.w) return null;
  const [h,s]=rgb2hsl([best.r/best.w,best.g/best.w,best.b/best.w]); return {h,s,bgH:lightW?lightH/lightW:h}; }
function thPalette(h,s,bgH){ const S=Math.max(.5,Math.min(.85,s));
  return {light:{ac:hsl(h,S,.56),bg:hsl(bgH,.6,.965),ink:hsl(h,.45,.25),sub:hsl(h,.22,.5),bubA:"#FFFFFF",bubAB:hsl(h,.55,.86),bubM:hsl(h,.75,.93),bubMB:hsl(h,.55,.86),bar:hsl(h,.6,.87)},
    dark:{ac:hsl(h,S,.68),bg:hsl(h,.22,.085),ink:hsl(h,.3,.94),sub:hsl(h,.14,.66),bubA:hsl(h,.18,.17),bubAB:hsl(h,.18,.25),bubM:hsl(h,.5,.42),bubMB:hsl(h,.5,.42),bar:hsl(h,.2,.13)}}; }
async function thAutoColor(d,quiet){ const src=d.cover||d.art; if(!src){ if(!quiet) toast("先放封面或主角插圖，才能自動配色"); return; }
  try{ const r=await thSampleHue(src); if(!r){ if(!quiet) toast("這張圖顏色太淡，抓不到主色"); return; } const P=thPalette(r.h,r.s,r.bgH);
    if(d.modes!=="dark") d.light=P.light; if(d.modes!=="light") d.dark=P.dark; if(!quiet) toast("已自動配色，可以再微調"); }catch(e){ if(!quiet) toast("讀不到這張圖的顏色"); } }
function thDarkFrom(d){ const [h,s]=rgb2hsl(hexRgb(d.light.ac)); d.dark=thPalette(h,s,h).dark; }

/* ③ 自動檢查 */
const relLum=h=>{ const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; const [r,g,b]=hexRgb(h); return .2126*f(r)+.7152*f(g)+.0722*f(b); };
const contrast=(a,b)=>{ const A=relLum(a), B=relLum(b); return (Math.max(A,B)+.05)/(Math.min(A,B)+.05); };
function thCheck(d){ const W=[], vs=d.modes==="both"?["light","dark"]:[d.modes];
  if(!d.cover) W.push({hard:1,s:0,f:"cover",t:"還沒放封面"}); if(!thArtOf(d)&&thArtZ(d)!=="0") W.push({hard:1,s:0,f:"art",t:"還沒放主角插圖"});
  vs.forEach(k=>{ const v={...TH_DEF[k],...(d[k]||{})}, nm=k==="dark"?"深色版":"淺色版";
    if(contrast(v.ink,v.bg)<4.5) W.push({s:2,t:`${nm}：文字和背景太接近，會看不清楚`});
    if(contrast(v.sub,v.bg)<2.6) W.push({s:2,t:`${nm}：次要文字太淡`});
    if(contrast(thTxtOn(v.bubA,v),v.bubA)<3) W.push({s:2,t:`${nm}：藝人對話框裡的字會看不清楚`});
    if(contrast(thTxtOn(v.bubM,v),v.bubM)<3) W.push({s:2,t:`${nm}：我的對話框裡的字會看不清楚`});
    if(contrast(v.ink,v.bar)<3) W.push({s:2,t:`${nm}：輸入列的字會看不清楚`});
    if(contrast(v.ac,v.bg)<1.8) W.push({s:2,t:`${nm}：主色和背景太像，按鈕會不明顯`});
    if(k==="dark"&&lumHex(v.bg)>.35) W.push({s:2,t:"深色版的背景太亮了"}); if(k==="light"&&lumHex(v.bg)<.6) W.push({s:2,t:"淺色版的背景太暗了"}); });
  const M=d.meta||{}, need=["art","pattern","strip","deco","deco2"].concat(Object.keys(M).filter(f=>f.startsWith("icons.")));
  const NM=f=>({cover:"封面",art:"主角插圖",pattern:"背景圖案",strip:"花邊",deco:"對話框裝飾（上）",deco2:"對話框裝飾（下）"})[f]||("選單圖示 "+((TH_TABS_ALL.find(x=>x[0]===f.slice(6).replace("_on",""))||[])[1]||"")+(f.endsWith("_on")?"（選中）":""));
  [...new Set(need)].forEach(f=>{ const m=M[f]; if(m&&!m.alpha) W.push({s:f.startsWith("icons.")?1:0,f,bg:1,t:`${NM(f)}還有底色，會看到一塊方框`}); });
  Object.entries(M).forEach(([f,m])=>{ const min=f==="cover"?450:f==="art"?400:f==="strip"?600:f==="pattern"?120:f==="deco"||f==="deco2"?40:80, side=f==="strip"?m.w:Math.min(m.w,m.h); if(side<min) W.push({s:f.startsWith("icons.")?1:0,f,t:`${NM(f)}太小了（${m.w}×${m.h}），放大會糊`}); });
  const kb=JSON.stringify(d).length/1024; if(kb>900&&!(HB_ON&&MEDIA_URL)) W.push({s:0,t:`整套素材太大（約 ${Math.round(kb)} KB），請換小一點的圖`});
  return W; }
const thCheckHtml=d=>{ const W=thCheck(d).filter(w=>w.s===2); return `<div class="th-chk tmk-cw">${W.length?`${W.map(w=>`<p>${w.t}</p>`).join("")}<button data-a="tmkFix">幫我調到看得清楚</button>`:""}</div>`; };   /* 顏色那一步：只講顏色的事，按一下就修好 */

/* ④ 素材說明頁（用貓咪主題當範例，數字標出每張圖的位置） */
function openThGuide(){ const t=thById("th_ms_cat")||thDraft(route().id); const pin=(n,x,y)=>`<i class="thg-pin" style="left:${x}%;top:${y}%">${n}</i>`;
  const SPEC=[["1","主角插圖","art.png","透明 PNG・約 800×900","放在聊天室右下角。角色朝左或朝前，腳要完整。","必要"],
    ["2","背景圖案","pattern.png","透明 PNG・300×300","會一直重複鋪滿背景，上下左右要能無縫接起來，線條淡一點。",""],
    ["3","花邊","strip.png","透明 PNG・1260×270","放在輸入列上方。左右要能接起來，下半部的地面跟「輸入列」同色。",""],
    ["4","對話框裝飾","deco.png","透明 PNG・64×64","放在每個對話框的角落，小小的就好。",""],
    ["4","對話框裝飾（下）","deco2.png","透明 PNG・64×64","放在對話框下面的角，像 LINE 那樣一上一下各一個（例如上面小圓點、下面小雲或星星）。對話框本身的形狀不會變。",""],
    ["5","選單圖示 8 個","nav_love / nav_tie / nav_core / nav_sns / nav_shop / nav_me（粉絲端）＋ nav_meet / nav_foc（藝人端）.png","透明 PNG・128×128","圖放正中間，每個看起來要一樣大。沒放的就用原本的圖示。檔名後面加 _on（例如 nav_love_on）是選中時的那張，可以換一個動作。",""],
    ...(isAdminAcct()?[["5","管理端圖示 5 個","nav_admin_home / nav_admin_artist / nav_admin_content / nav_admin_foc / nav_admin_ops.png","透明 PNG・128×128","只有管理員看得到。依序是總覽、藝人、內容、活動、營運，檔名後面加 _on 是選中時的。",""]]:[]),
    ["6","封面","cover.png","3:4・600×800","放在 TINT 商店和「我的主題」。","必要"]];
  setLayer(`<div class="thg" role="dialog" aria-label="素材說明"><header><span></span><b>素材說明</b><button data-a="tCloseLayer" aria-label="關閉">${XI}</button></header><div class="thg-b">
    <div class="thg-mk">${[["chat",[pin(1,72,68),pin(2,18,30),pin(3,40,84),pin(4,63,18)]],["home",[pin(5,50,95)]]].map(([k,p])=>`<div class="thg-m">${thMock(k,t,false,.44)}${p.join("")}</div>`).join("")}</div>
    <h3>每張圖</h3><div class="thg-list">${SPEC.map(([n,nm,file,size,tip,req])=>`<div class="thg-it"><i class="thg-pin s">${n}</i><div><b>${nm}${req?`<em>${req}</em>`:""}</b><code>${file}</code><small>${size}</small><p>${tip}</p></div></div>`).join("")}</div>
    <h3>一次上傳整包</h3><p class="thg-p">把圖照上面的檔名放進同一個 .zip，在「圖片」那一步最下面按「一次放一整包」選這個檔案，App 會自動放到對的位置。也可以不壓縮，直接一次選多張圖。檔名也可以用中文：封面、主角插圖、背景圖案、花邊、對話框裝飾。</p>
    <h3>顏色</h3><p class="thg-p">放好封面或主角插圖後，App 會自動抓顏色配好淺色和深色兩組，再自己微調就好。字太淡、看不清楚的話會提醒，按「幫我調到看得清楚」就會修好。</p>
    <h3>像素風</h3><p class="thg-p">「圖片」那一步最下面，對話框的邊可以選「像素邊」。主角太大的話，把大小改成中或小，也可以不放。</p><h3>圖要怎麼去背</h3><p class="thg-p">直接放原圖就好。圖有底色的話，App 會跳出去背畫面，先自動去一次，沒去乾淨的地方再用手指點掉或擦掉，去過頭了可以補回來。</p><p class="thg-p">底很花的照片（例如人像），用 iPhone 相簿比較乾淨：在相簿打開照片，長按主角，選「拷貝」，回到去背畫面按「貼上」。</p>
  </div></div>`,"thg"); }
