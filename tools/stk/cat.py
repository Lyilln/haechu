from rig import *
OR="#F8AE67"
def eye(n,kind,look):
    c=(306,498)[n]; T=f'translate({(306,502)[n]} 474) scale(1.2) translate({-c} -470)'; P=("M262 440 C288 420 330 420 352 438 C360 486 340 524 306 524 C272 524 256 486 262 440Z","M446 434 C474 412 524 412 550 434 C560 486 536 528 498 528 C460 528 440 486 446 434Z")[n]; ir=((35,45,22,34),(41,48,25,36))[n]; cx=(304,498)[n]+look*22
    X=(306,498)[n]
    if kind=="wide": r=(50,56)[n]; return G(f'<ellipse cx="{X}" cy="474" rx="{r}" ry="{r+6}" fill="#fff" stroke="{LN}" stroke-width="7"/><circle cx="{X}" cy="474" r="15" fill="url(#iris)" stroke="#2C1712" stroke-width="7"/><circle cx="{X-4}" cy="468" r="5" fill="#fff"/>',T)
    if kind=="shut": return G(tp([(X-44,474),(X-22,498),(X+22,498),(X+44,474)],13),T)
    if kind=="happy": return G(tp([(X-44,496),(X-24,456),(X+24,456),(X+44,496)],14),T)
    if kind=="tight": a=1 if n==0 else -1; return G(tp([(X-38*a,452),(X-8*a,462),(X+18*a,472),(X+34*a,480)],13)+tp([(X-38*a,508),(X-8*a,498),(X+18*a,488),(X+34*a,480)],13),T)
    lid={"half":0,"open":-20,"dead":30,"low":18}[kind]; s=f'<path d="{P}" fill="#fff"/><g clip-path="url(#e{n+1})">'
    if kind=="dead": s+=f'<circle cx="{cx}" cy="488" r="19" fill="#2C1712"/>'
    else: s+=f'<ellipse cx="{cx}" cy="478" rx="{ir[0]}" ry="{ir[1]}" fill="url(#iris)"/><ellipse cx="{cx+4*look}" cy="476" rx="{ir[2]}" ry="{ir[3]}" fill="#2C1712"/><circle cx="{cx-9}" cy="{460+max(0,lid)*.7}" r="12" fill="#fff"/><circle cx="{cx+14}" cy="496" r="6" fill="#fff" opacity=".9"/>'
    if lid>0: s+=f'<path d="M{X-60} 400 h120 v{46+lid+8} h-120z" fill="#FBE6D3"/>'
    s+=f'<path d="M{X-60} {(444 if lid>0 else 410)+lid} h120 v{16 if lid>0 else 32} c-30 -{6 if lid>0 else 12} -90 -{6 if lid>0 else 12} -120 2z" fill="#B88A78" opacity=".45"/></g>'
    L=([(250,450),(276,424),(330,418),(360,440)],[(436,444),(466,410),(528,408),(562,436)])[n]
    if lid>0: L=[(L[0][0]+4,446+lid),(L[1][0],438+lid),(L[2][0],438+lid),(L[3][0]-4,446+lid)]
    s+=tp(L,(13,14)[n])
    if kind in("half","open"): s+=(tp([(254,446),(246,444),(240,438),(236,430)],9),tp([(556,432),(566,430),(574,424),(580,414)],9))[n]
    s+=(tp([(278,516),(292,527),(318,528),(334,516)],6),tp([(470,518),(486,531),(512,531),(530,516)],6))[n]
    return G(s,T)
MO={"pout":tp([(364,566),(372,548),(384,546),(390,556)],9)+tp([(388,556),(396,546),(410,548),(418,564)],9),
"smirk":tp([(356,552),(376,570),(408,566),(432,540)],10)+tp([(426,534),(434,536),(440,542),(442,550)],7),
"cat":tp([(352,546),(360,564),(380,564),(387,546)],9)+tp([(387,546),(394,564),(414,564),(422,546)],9),
"flat":tp([(362,556),(380,555),(396,555),(414,556)],9),
"wob":tp([(350,562),(362,546),(370,566),(382,552)],9)+tp([(382,552),(392,542),(402,568),(424,554)],9),
"o":ink("M387 546 C414 546 424 562 422 580 C420 598 404 604 387 604 C370 604 354 598 352 580 C350 562 360 546 387 546Z","#A83E4E",7)+'<ellipse cx="388" cy="594" rx="20" ry="9" fill="#FF8FA0"/>',
"sigh":ink("M374 552 C392 546 404 556 400 566 C396 576 376 576 370 566 C366 560 368 554 374 552Z","#A83E4E",6)}
BR={"cool":((262,372),(284,362),(310,364),(330,378),(470,374),(494,356),(524,352),(550,360)),"mad":((258,360),(284,358),(312,368),(336,388),(464,386),(488,364),(520,352),(552,350)),"sad":((254,386),(274,370),(302,356),(330,354),(470,350),(498,350),(530,362),(554,380)),"up":((254,350),(278,330),(310,330),(332,346),(468,342),(492,324),(526,322),(552,340))}
def head(x=440,y=400,rot=0,s=1,eyes=("half","half"),look=1,mouth="pout",brow="cool",blush=.75,ear=0,spiky=0,back=0,sh=1):
    H=HEADS if spiky else HEAD; c="cHS" if spiky else "cH"; o=""
    inn='<path d="M258 282 C244 226 246 182 258 164 C286 176 318 206 338 232 C308 242 280 258 258 282Z" fill="#FFB3B5"/><path d="M262 284 C254 250 256 220 268 206 C272 226 270 252 262 284Z" fill="#F08F98" opacity=".7"/><path d="M288 258 C286 236 284 222 278 208 M304 250 C302 236 298 226 292 216" stroke="#FFF8EC" stroke-width="9" stroke-linecap="round" fill="none"/>'
    inr='<path d="M564 232 C590 196 620 168 642 160 C658 184 662 232 656 284 C630 258 598 240 564 232Z" fill="#FFB3B5"/><path d="M652 280 C640 240 640 200 642 166 C660 190 664 236 652 280Z" fill="#F08F98" opacity=".7"/><path d="M590 246 C600 226 610 214 620 206 M606 252 C616 236 624 226 634 218" stroke="#FFF8EC" stroke-width="9" stroke-linecap="round" fill="none"/>'
    if back: inn=inr=""
    l,r=ink(EARL,"url(#fur)")+inn,ink(EARR,"url(#org)")+inr
    if back: l,r=ink(EARL,"url(#org)"),ink(EARR,"url(#fur)")
    o+=G(l,f"rotate({-ear} 300 280)")+G(r,f"rotate({ear} 600 280)")
    o+=ink(H,"url(#fur)",10)+f'<g clip-path="url(#{c})">'
    if back: o+='<path d="M400 190 C420 280 360 340 290 346 C230 350 190 340 160 320 V180Z" fill="url(#org)"/>'
    else: o+='<path d="M500 190 C484 270 520 330 590 346 C640 358 680 350 740 330 V180Z" fill="url(#org)"/><path d="M500 232 C496 292 536 330 590 346" stroke="#E88F48" stroke-width="5" fill="none" opacity=".5"/>'
    o+='<path d="M210 560 C330 650 620 650 700 440 L740 660 H200Z" fill="#E2B092" opacity=".55" filter="url(#b14)"/>'
    if blush and not back: o+=f'<ellipse cx="256" cy="534" rx="46" ry="26" fill="#FF7F92" opacity="{blush}" filter="url(#b6)"/><ellipse cx="572" cy="540" rx="58" ry="30" fill="#FF7F92" opacity="{blush}" filter="url(#b6)"/>'
    o+='<path d="M380 250 C330 262 286 292 262 330" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".85" filter="url(#b6)"/></g>'
    if not spiky: o+=f'<path d="M404 224 C404 204 394 192 378 188 C400 180 418 188 426 200 C428 186 424 174 414 164 C440 168 456 188 456 224Z" fill="#FFFCF5"/><path d="M404 220 C403 204 394 192 378 188 C400 180 418 188 426 200 C428 186 424 174 414 164 C440 168 454 188 456 218" fill="none" stroke="{LN}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'
    if not back:
        if blush>=.7: o+='<path d="M238 548 l9 -19 M256 552 l9 -19 M274 550 l8 -18 M552 552 l10 -21 M574 556 l10 -21 M596 554 l9 -20" stroke="#E0506C" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
        o+=eye(0,eyes[0],look)+eye(1,eyes[1],look); b=BR[brow]; o+=tp(b[:4],9)+tp(b[4:],9)
        o+=f'<path d="M368 516 C378 508 398 508 406 516 C404 530 394 536 387 536 C380 536 370 530 368 516Z" fill="#F58A93" stroke="{LN}" stroke-width="4" stroke-linejoin="round"/><path d="M376 516 q8 -4 16 -1" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>'+MO[mouth]
    o+=tp([(216,500),(190,492),(166,490),(142,494)],6)+tp([(220,524),(194,528),(172,536),(152,548)],6)+tp([(630,504),(660,494),(690,490),(718,494)],6)+tp([(626,530),(656,536),(682,546),(704,560)],6)
    return G(o,f"translate({x} {y}) rotate({rot}) scale({s}) translate(-440 -400)")
FT=ink("M286 912 C262 912 250 880 274 862 C306 842 372 846 388 876 C396 900 384 914 360 914Z","#FFFAF1",8)+ink("M470 914 C446 914 442 882 464 864 C498 844 566 850 578 878 C586 902 572 914 550 914Z","#FFFAF1",8)+"".join(tp([(a,888),(a-2,896),(a-1,902),(a+2,908)],6) for a in(312,342,500,532))
def body(feet=1,back=0):
    o=ink(BODY,"url(#fur)")+'<g clip-path="url(#cB)">'+('<path d="M420 560 C380 640 400 760 480 800 C560 820 620 760 680 760 V540Z" fill="url(#org)"/>' if back else '<path d="M570 560 C556 640 600 700 680 720 V560Z" fill="url(#org)"/>')
    o+='<path d="M230 560 H680 V640 C560 690 340 690 230 640Z" fill="#DDA98C" opacity=".5" filter="url(#b14)"/><path d="M560 930 C650 900 640 780 650 700 L720 700 V960 H400 Z" fill="#E5B595" opacity=".5" filter="url(#b24)"/></g>'
    return o+(FT if feet else "")
BT=lambda s:G(s,"translate(0 66) scale(1 .89)")
TL=lambda P,w=72,tip=.42:limb(P,w,"#FFF1E0",tip=tip,tipcol=OR)
ARMF="#FFF5E7"
def arm(P,w=74,cut=.28,toes=1): return limb(P,w,ARMF,cut=cut,toes=toes)
TAIL0=[(600,880),(760,880),(850,780),(840,640),(836,500),(900,430)]
swish=lambda x,y,r=0:G(line("M0 0 q20 12 24 34 M-10 -26 q34 12 46 40",8,LN,.7),f"translate({x} {y}) rotate({r})")
CRM="#FFF5E7"
def circ(L,o,q): return "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r+o:.1f}" fill="{q}"/>' for x,y,r in L)
def A(S,E,b=0,w0=94,w1=60,pr=39,cut=.3,toes=1):
    """前腳：肩膀粗、手腕細、掌圓；b＝往外彎；接身體那端不畫線"""
    mx,my=(S[0]+E[0])/2,(S[1]+E[1])/2;dx,dy=E[0]-S[0],E[1]-S[1];l=math.hypot(dx,dy) or 1;c=(mx-dy/l*b*2,my+dx/l*b*2);N=70;P=[]
    for i in range(N+1):
        t=i/N;u=1-t;P.append((u*u*S[0]+2*u*t*c[0]+t*t*E[0],u*u*S[1]+2*u*t*c[1]+t*t*E[1],(w0+(w1-w0)*t**.8)/2*min(1,.5+.5*t/max(cut,.01))))
    k=int(N*cut);ow=6;a=math.atan2(E[1]-P[-8][1],E[0]-P[-8][0]);ex,ey=E
    o=circ(P[k:],ow,LN)+f'<circle cx="{ex+2}" cy="{ey+2.5}" r="{pr+ow}" fill="{LN}"/>'+circ(P,0,CRM)+f'<circle cx="{ex}" cy="{ey}" r="{pr}" fill="{CRM}"/>'
    if toes:
        for q in(-.42,.42): o+=line(f"M{ex+math.cos(a+q)*pr:.1f} {ey+math.sin(a+q)*pr:.1f} L{ex+math.cos(a+q*1.25)*pr*.5:.1f} {ey+math.sin(a+q*1.25)*pr*.5:.1f}",5.5)
    return o
def AA(x,y,b=0,sx=318,sy=700,**k): return A((sx,sy),(440-x,y),b,**k)+A((880-sx,sy),(440+x,y),-b,**k)
def T(P,w0=64,w1=54,tip=.36,sm=14,fluff=0):
    """尾巴：曲線抹圓、根部粗尾端收，橘色交界是毛邊"""
    L=spl(P,40); D=[0]
    for a,b in zip(L,L[1:]): D.append(D[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    tot=D[-1];n=int(tot/5);Q=[];j=0
    for i in range(n+1):
        d=tot*i/n
        while j<len(D)-2 and D[j+1]<d: j+=1
        u=(d-D[j])/((D[j+1]-D[j]) or 1);Q.append((L[j][0]+(L[j+1][0]-L[j][0])*u,L[j][1]+(L[j+1][1]-L[j][1])*u))
    for _ in range(sm): Q=[Q[0]]+[((a[0]+b[0]*2+c[0])/4,(a[1]+b[1]*2+c[1])/4) for a,b,c in zip(Q,Q[1:],Q[2:])]+[Q[-1]]
    R=[]
    for i,(x,y) in enumerate(Q):
        t=i/n;r=(w0+(w1-w0)*t)/2;e=(1-t)*tot
        if not fluff and e<30: r*=.72+.28*(e/30)**.6
        R.append((x,y,r))
    m=int(n*(1-tip));nx=lambda i:(lambda a,b:(lambda l:((b[0]-a[0])/l,(b[1]-a[1])/l))(math.hypot(b[0]-a[0],b[1]-a[1]) or 1))(Q[max(0,i-1)],Q[min(n,i+1)])
    o=circ([(x+1.2,y+1.8,r) for x,y,r in R],6,LN)
    if fluff:
        for i in range(8,n,6):
            x,y,r=R[i];a,b=nx(i)
            for q in(-1,1):
                X=lambda al,pe:f"{x+a*al-b*pe*q:.1f} {y+b*al+a*pe*q:.1f}"
                o+=f'<path d="M{X(-17,r-4)} L{X(7,r+21)} L{X(17,r-4)}Z" fill="{OR if i>=m else CRM}" stroke="{LN}" stroke-width="6" stroke-linejoin="round"/>'
    o+=circ(R,0,"#FFF2E2")+f'<path d="{pp([(x-nx(i)[1]*-r*.52,y+nx(i)[0]*-r*.52) for i,(x,y,r) in enumerate(R)])}" fill="none" stroke="#FFFDF8" stroke-width="9" stroke-linecap="round" opacity=".8"/>'+circ(R[m+int(R[m][2]/5)+1:],0,OR)
    x,y,r=R[m];a,b=nx(m);X=lambda al,pe:f"{x+a*al-b*pe:.1f} {y+b*al+a*pe:.1f}"
    o+=f'<path d="M{X(r+8,-r)} L{X(2,-r)} L{X(-15,-r*.66)} L{X(-2,-r*.33)} L{X(-21,0)} L{X(-2,r*.33)} L{X(-15,r*.66)} L{X(2,r)} L{X(r+8,r)}Z" fill="{OR}"/>'
    hl=[(x+nx(i+m)[1]*r*.5,y-nx(i+m)[0]*r*.5) for i,(x,y,r) in enumerate(R[m:])][4:-6]
    return o+(f'<path d="{pp(hl)}" fill="none" stroke="#FFD3A0" stroke-width="8" stroke-linecap="round" opacity=".85"/>' if len(hl)>3 else "")
S1=[(570,868),(690,892),(790,850),(832,750),(812,630),(820,520),(886,462)]
C={}
C["hi"]=T([(560,862),(690,890),(800,860),(846,780),(780,690),(742,600),(780,535),(842,590),(905,535),(950,600),(912,690),(852,770)],50,40,.36,6)+BT(body(0,1))+A((318,706),(140,560),-18)+head(450,400,5,1,("low","low"),-1,"flat","cool",.4)+swish(64,500,-120)
C["wink"]=T(S1)+BT(body())+A((318,690),(462,730),14,w0=84,w1=64,toes=0)+A((564,690),(376,726),-14,w0=84,w1=64)+head(440,390,-9,1,("happy","half"),0,"smirk","cool",.45)+spark(740,250,44)+spark(800,340,22)
C["wow"]=f'<ellipse cx="450" cy="985" rx="190" ry="20" fill="#B9A6C9" opacity=".7"/>'+T([(570,800),(690,820),(770,760),(790,640),(780,520),(810,410)],62,92,.45,14,1)+G(A((350,838),(240,930),14)+A((530,838),(640,930),-14)+BT(body(0)),"translate(50 20) scale(.88)")+AA(270,566,-16,sx=318,sy=690,w0=84)+head(440,370,0,1,("wide","wide"),0,"o","up",0,-6,1)+line("M140 150 l-30 -50 M210 110 l-14 -56 M680 90 l20 -54 M750 130 l36 -44",14,"#FF7A5C")
C["cry"]=T([(570,868),(700,896),(800,850),(836,760),(800,690),(740,720)])+BT(body())+AA(34,806,30)+head(430,410,-7,1,("tight","shut"),0,"wob","sad",.8,10)+tear(600,545,1.15)+tear(690,680,.6)+G(line("M0 0 q14 -12 28 0 M8 24 q12 -10 22 0",7,LN,.6),"translate(90 560)")
C["sleep"]=ink("M70 800 C60 740 130 730 200 734 H760 C850 728 930 740 924 804 C930 880 880 900 800 898 H190 C110 900 62 880 70 800Z","url(#cus)")+line("M120 790 C160 770 210 768 260 770",9,"#EDE5FF",.8)+ink("M250 770 C250 600 420 520 600 540 C790 556 870 660 850 770 C846 810 800 816 700 816 H340 C280 816 250 806 250 770Z","url(#fur)")+'<path d="M560 546 C560 640 660 690 760 660 C800 650 830 680 846 700 C830 600 740 540 560 542Z" fill="url(#org)"/>'+'<path d="M300 800 H820 C840 790 846 760 846 740 C780 790 420 780 300 760Z" fill="#E0AD8E" opacity=".45" filter="url(#b6)"/>'+T([(812,740),(790,812),(690,842),(560,838),(452,800)],60,50,.45)+head(330,610,-6,.82,("shut","low"),1,"cat","cool",.5)+G(f'<path d="M0 0 h44 l-44 52 h46 M74 -66 h34 l-34 40 h36 M130 -112 h24 l-24 28 h26" fill="none" stroke="#8E6BE8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>',"translate(600 440)")
C["cheer"]=T([(560,862),(680,892),(780,840),(820,730),(830,610),(870,520)])+swish(980,520,10)+swish(900,410,-30)+BT(body())+A((562,706),(590,812),-10)+stick(136,540,-10,1.15)+A((320,706),(150,600),-14)+head(450,400,0,1,("low","low"),0,"flat","cool",.25)+note(760,200,1.2,8)+note(70,250,1,-12,"#FF6F93")
fish=ink("M-120 0 C-80 -62 40 -70 96 -8 L150 -52 C160 -20 160 20 150 52 L96 12 C40 66 -80 62 -120 0Z","#8FC9EE",8)+'<path d="M-60 -36 C-44 -14 -44 14 -60 36" stroke="#5A3830" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="-84" cy="-10" r="8" fill="#5A3830"/><path d="M-20 -14 q12 12 24 0 M14 8 q12 12 24 0 M-16 20 q12 12 24 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'
C["thanks"]=T([(570,868),(700,896),(800,850),(830,750),(800,660),(850,590)])+BT(body())+G(fish,"translate(440 770) rotate(-6) scale(1.5)")+A((318,700),(292,806),34)+A((564,700),(592,790),-34)+heart(770,540,.5,rot=14)+head(430,390,-8,1,("half","half"),-1,"pout","sad",.85)
# ---- 專屬 ----
C["xa"]=T([(570,868),(690,892),(790,850),(830,750),(800,650),(740,620),(716,670)])+BT(body())+A((318,690),(462,730),14,w0=84,w1=64,toes=0)+A((564,690),(376,726),-14,w0=84,w1=64,toes=0)+head(420,390,-16,1,("shut","shut"),0,"pout","mad",.5)+puff(660,130,1.3)+puff(760,70,.8)
mag=ink("M0 -130 L170 -150 V110 L0 130 L-170 110 V-150Z","#FF9DB5",9)+line("M0 -130 V130",7)+G('<path d="M-140 -110 h90 v70 h-90z" fill="#fff" opacity=".85"/><path d="M40 -96 h100 M40 -60 h100 M40 -24 h70" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M40 40 C20 24 6 6 18 -8 C28 -18 40 -8 40 0 C44 -12 62 -14 66 0 C70 16 54 30 40 40Z" transform="translate(44 44)" fill="#fff"/>',"rotate(180)")
C["xb"]=T([(570,868),(680,892),(760,850),(780,760),(740,680)])+BT(body())+head(430,390,3,1,("half","half"),1,"flat","up",.7)+G(mag,"translate(420 760) scale(1.08)")+"".join(ink(f"M{x} {y} c0 -36 60 -36 60 0 v30 c0 30 -60 30 -60 0z","#FFFAF1",8)+line(f"M{x+20} {y+20} v16 M{x+40} {y+20} v16",5.5) for x,y in((196,770),(590,770)))+G(ink("M-62 -104 C-62 -120 -54 -128 -40 -128 H40 C54 -128 62 -120 62 -104 V104 C62 120 54 128 40 128 H-40 C-54 128 -62 120 -62 104Z","#3E3550",9)+'<rect x="-48" y="-108" width="96" height="206" rx="10" fill="#D9CBFF"/><path d="M-26 -18 h52 v34 h-30 l-14 14 v-14 h-8z" fill="#8E6BE8"/>',"translate(900 800) rotate(12)")+line("M850 620 l-14 -34 M910 610 v-38 M968 634 l20 -32",10,"#8E6BE8")
cup=ink("M-62 -70 H62 L50 74 C48 86 -48 86 -50 74Z","#FFFFFF",9)+ink("M58 -40 C110 -44 110 30 52 30 L54 8 C78 6 78 -18 57 -18Z","#FFFFFF",8)+'<path d="M0 30 C-30 8 -34 -14 -18 -24 C-8 -30 0 -20 0 -12 C4 -26 24 -28 28 -12 C30 6 14 20 0 30Z" fill="#FF7F9C"/>'
C["xc"]=T([(320,760),(200,770),(110,700),(96,590),(130,490),(90,410)])+G(BT(body(0)),"translate(0 0)")+head(420,390,0,1,("low","low"),0,"cat","cool",.3)+ink("M20 800 H760 V868 C760 880 750 886 740 886 H20Z","#D9A679",9)+'<path d="M30 812 H748" stroke="#F0CBA4" stroke-width="12" stroke-linecap="round"/><path d="M60 850 h180 M300 846 h120" stroke="#B9835A" stroke-width="6" stroke-linecap="round"/>'+G(cup,"translate(842 812) rotate(28) scale(1.05)")+'<path d="M780 700 C790 690 806 694 808 706 M838 672 c14 -6 24 4 22 16" stroke="#9AD2F2" stroke-width="14" stroke-linecap="round" fill="none"/>'+A((546,706),(744,764),-8)+ink("M190 802 c0 -44 84 -44 84 0z","#FFFAF1",8)+line("M960 800 q18 30 10 66 M930 920 q-6 24 -30 36",8,LN,.6)
pad=ink("M0 -120 C66 -120 112 -74 112 -6 C112 66 62 112 0 112 C-62 112 -112 66 -112 -6 C-112 -74 -66 -120 0 -120Z","#FFFAF1",10)+'<path d="M0 -8 C34 -8 56 20 50 46 C44 68 18 60 0 60 C-18 60 -44 68 -50 46 C-56 20 -34 -8 0 -8Z" fill="#FF9EAD"/><ellipse cx="-58" cy="-22" rx="17" ry="23" fill="#FF9EAD" transform="rotate(-24 -58 -22)"/><ellipse cx="-22" cy="-58" rx="18" ry="24" fill="#FF9EAD" transform="rotate(-8 -22 -58)"/><ellipse cx="22" cy="-58" rx="18" ry="24" fill="#FF9EAD" transform="rotate(8 22 -58)"/><ellipse cx="58" cy="-22" rx="17" ry="23" fill="#FF9EAD" transform="rotate(24 58 -22)"/>'
C["xd"]=T([(560,868),(660,896),(760,880),(840,830),(900,850)])+BT(body())+head(450,390,7,1,("half","half"),-1,"pout","mad",.85)+ink("M960 560 C880 590 790 640 740 700 C730 740 750 780 790 790 C860 770 920 760 980 760Z","#8FB6F0",9)+line("M790 700 C830 690 850 680 880 660 M800 740 C850 730 880 726 920 720",6,"#5D86C9")+A((562,706),(740,744),-6)+A((322,700),(214,760),0,w0=100,w1=90,toes=0)+G(pad,"translate(170 760) scale(1.15)")
cur="".join(f'<path d="M{x} -60 C{x+16} 240 {x-14} 620 {x+6} 960" stroke="#C85C84" stroke-width="9" fill="none" opacity=".55"/>' for x in(590,690,790,890))
C["xe"]=G(T([(540,900),(440,925),(330,915),(262,850),(280,760),(340,740)])+head(430,460,-10,1,("open","open"),-1,"flat","up",.6)+ink("M500 130 H900 V960 H520 C560 820 470 700 510 560 C546 430 480 300 510 220 C520 190 510 160 500 130Z","#F58FB0",10)+"".join(f'<path d="M{x} 140 C{x+16} 340 {x-14} 680 {x+6} 960" stroke="#C85C84" stroke-width="9" fill="none" opacity=".55"/>' for x in(600,700,800))+ink("M440 84 H950 V136 H440Z","#E8C27A",9)+ink("M482 640 C440 636 436 700 482 704 C530 708 560 700 560 672 C560 644 530 640 482 640Z","#FFFAF1",8)+line("M466 660 h18 M464 682 h18",5.5),"translate(0 0)")
C["xf"]=T([(570,868),(690,892),(780,850),(812,760),(782,680),(820,610)])+BT(body())+A((562,706),(590,812),-10)+A((320,706),(160,580),-16)+head(450,400,8,1,("shut","shut"),0,"sigh","sad",.35)+swish(90,500,-110)+puff(810,520,1)+puff(880,470,.55)
C["xg"]=BT(body())+A((322,690),(176,760),24,toes=0)+A((560,690),(728,760),-24,toes=0)+ink("M180 660 C160 610 210 600 260 612 C380 640 520 640 640 612 C700 600 740 620 724 670 C706 740 706 800 726 860 C738 900 700 920 650 908 C520 884 380 884 250 908 C200 918 164 900 178 856 C200 790 200 730 180 660Z","url(#cus)",10)+line("M240 660 C330 682 430 690 520 682",11,"#EDE5FF",.8)+G('<path d="M0 30 C-40 4 -46 -24 -24 -34 C-10 -40 0 -28 0 -18 C6 -36 32 -38 36 -18 C40 4 20 20 0 30Z" fill="#fff" opacity=".85"/>',"translate(450 800) scale(1.5)")+T([(716,770),(780,810),(776,880),(690,912),(560,900),(430,862)],56,48,.5)+A((180,740),(282,806),22,w0=72,w1=60,cut=.12)+A((724,740),(622,806),-22,w0=72,w1=60,cut=.12)+head(450,400,0,1,("half","half"),1,"pout","mad",.85)
C["xh"]=ink("M40 800 C60 700 260 680 420 690 C640 680 900 690 980 790 C1010 860 900 880 760 872 C640 890 500 870 380 884 C240 896 30 890 40 800Z","url(#fur)",10)+'<path d="M640 694 C660 760 760 800 860 780 C920 770 960 790 984 800 C960 720 800 680 640 690Z" fill="url(#org)"/>'+'<path d="M80 850 C300 800 760 860 960 820 L940 870 H120Z" fill="#E0AD8E" opacity=".4" filter="url(#b6)"/>'+T([(900,790),(990,810),(1060,780),(1080,700),(1040,660)],52,42,.5)+A((180,800),(40,846),0,w0=80,w1=60)+head(360,690,0,1,("dead","dead"),0,"flat","cool",.0,38).replace("scale(1)","scale(1.08 .74)")+G(line("M0 0 h18 M44 0 h18 M88 0 h18",16,"#8E7C86"),"translate(760 500)")+A((500,820),(612,870),0,w0=80,w1=60)

C["love"]=T([(570,868),(700,896),(810,850),(862,740),(840,610),(850,490),(910,420),(962,462),(930,510)])+BT(body())+A((322,706),(386,786),26)+heart(806,724,1.12)+A((560,706),(706,694),-10)+head(440,400,0,1,("half","half"),1,"pout","cool",.75)+swish(1000,400,0)+line("M950 660 l26 -14 M962 706 h28 M950 752 l26 12",9,"#FF6F93")
