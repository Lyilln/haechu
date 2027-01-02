from rig import *
import rig
from dog import star5,bag
ORG="#F79A54"; SOC="#7B4B3A"; W="#FFF9F0"
mir=lambda d:G(d,"translate(880 0) scale(-1 1)")
FH="M440 224 C556 220 640 282 664 384 C674 424 702 452 736 468 C712 476 700 484 696 498 C706 506 708 516 704 528 C690 528 678 534 668 546 C622 596 530 626 440 628 C350 626 258 596 212 546 C202 534 190 528 176 528 C172 516 174 506 184 498 C180 484 168 476 144 468 C178 452 206 424 216 384 C240 282 324 220 440 224Z"
FB="M352 580 C300 650 268 750 278 848 C284 900 330 912 440 912 C550 912 596 900 602 848 C612 750 580 650 528 580Z"
EL="M240 336 C198 226 192 130 216 62 C300 92 374 166 402 246 C336 252 280 286 240 336Z"
ALM="M-50 4 C-40 -36 4 -50 36 -30 C48 -20 52 0 46 20 C38 46 -6 52 -28 34 C-40 26 -46 14 -50 4Z"
rig.DEFS=rig.DEFS.replace('</defs>',f'''<linearGradient id="fo" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="#FFB873"/><stop offset=".6" stop-color="#F99E57"/><stop offset="1" stop-color="#EC843F"/></linearGradient>
<linearGradient id="grn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F5B4C"/><stop offset=".55" stop-color="#3FA588"/><stop offset="1" stop-color="#9BE8CB"/></linearGradient>
<linearGradient id="gol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset=".5" stop-color="#FFCF4D"/><stop offset="1" stop-color="#E9A52C"/></linearGradient>
<linearGradient id="vel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D65A8E"/><stop offset="1" stop-color="#A53268"/></linearGradient>
<linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF3B8" stop-opacity=".45"/></linearGradient>
<linearGradient id="shd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2358" stop-opacity=".8"/><stop offset="1" stop-color="#3B2358" stop-opacity="0"/></linearGradient>
<clipPath id="fH"><path d="{FH}"/></clipPath><clipPath id="fB"><path d="{FB}"/></clipPath><clipPath id="fE"><path d="{EL}"/></clipPath><clipPath id="fA"><path d="{ALM}"/></clipPath></defs>''')
def feye(n,k,look=0):
    X,Y=((328,552)[n],432); m=(1,-1)[n]; lk=look*m; g=lambda s:G(s,f"translate({X} {Y}) scale({1.14*m} 1.14)")
    lash=tp([(-44,-4),(-58,-10),(-68,-20),(-74,-34)],9)+tp([(-36,-18),(-48,-28),(-54,-40),(-56,-54)],9)+tp([(-22,-30),(-30,-42),(-32,-52),(-30,-66)],8)
    if k=="shut": return g(tp([(-52,-2),(-26,28),(20,28),(48,2)],14)+tp([(-46,6),(-60,8),(-70,4),(-78,-4)],9)+tp([(-36,16),(-50,22),(-60,22),(-70,18)],9)+tp([(-20,22),(-30,34),(-40,38),(-50,38)],8))
    if k=="happy": return g(tp([(-50,20),(-28,-30),(22,-30),(48,18)],15)+tp([(-48,14),(-60,10),(-68,2),(-74,-10)],9)+tp([(-40,-4),(-52,-10),(-60,-20),(-64,-32)],9))
    if k=="wide": return g('<circle r="52" fill="#fff" stroke="'+LN+'" stroke-width="8"/><circle r="17" fill="url(#grn)" stroke="#17352D" stroke-width="7"/><circle cx="-5" cy="-6" r="5" fill="#fff"/>'+G(lash,"translate(-6 -10)"))
    lid={"open":0,"half":16,"sly":26,"spark":0,"tear":4}[k]
    s=f'<path d="{ALM}" fill="#fff"/><g clip-path="url(#fA)"><ellipse cx="{4+lk*16}" cy="2" rx="34" ry="41" fill="url(#grn)"/><ellipse cx="{5+lk*18}" cy="0" rx="19" ry="28" fill="#17251F"/>'
    s+=(star5(-4*m+lk*16,-10,17,"#fff",0).replace(f'stroke="{LN}"','stroke="none"')+f'<circle cx="{18*m+lk*16}" cy="18" r="7" fill="#fff"/>' if k=="spark" else f'<circle cx="{-9*m+lk*16}" cy="{-14+lid*.7}" r="11" fill="#fff"/><circle cx="{15*m+lk*16}" cy="18" r="6" fill="#fff" opacity=".9"/>')
    if k=="tear": s+='<path d="M-50 24 C-20 40 20 40 50 20 V60 H-50Z" fill="#BFE6FF" opacity=".95"/>'
    if lid: s+=f'<path d="M-60 -60 H60 V{-24+lid} C30 {-34+lid} -30 {-26+lid} -60 {6+lid*.7}Z" fill="#E9B9D0"/>'
    s+='</g>'; o=lid*.8
    s+=tp([(-54,10+o*.6),(-40,-38+o),(10,-52+o),(50,-18+o*.9)],15)+G(lash,f"translate(0 {o*.7})")+tp([(-30,34),(-10,48),(24,46),(40,28)],6)
    return g(s)
FBR={"n":[(276,346),(300,328),(332,328),(360,344)],"up":[(272,322),(296,296),(334,292),(364,314)],"mad":[(276,330),(306,334),(338,348),(366,370)],"sad":[(272,372),(294,350),(326,334),(360,328)]}
def fmouth(k):
    if k=="none": return ""
    if k=="smile": return tp([(392,566),(408,590),(430,590),(440,568)],9)+tp([(440,568),(450,590),(472,590),(488,566)],9)
    if k=="smirk": return tp([(410,574),(436,592),(472,584),(500,552)],10)+tp([(494,546),(502,548),(508,554),(510,562)],7)
    if k=="kiss": return ink("M440 562 C456 554 470 564 466 574 C474 582 462 598 440 592 C418 598 406 582 414 574 C410 564 424 554 440 562Z","#F0607E",6)+line("M420 576 h40",4)
    if k=="D": return ink("M384 558 C414 572 428 568 440 560 C452 568 466 572 496 558 C496 604 472 626 440 626 C408 626 384 604 384 558Z","#A53648",8)+'<path d="M402 606 C414 586 466 586 478 606 C466 618 456 622 440 622 C424 622 414 618 402 606Z" fill="#FF8FA0"/>'
    if k=="O": return ink("M440 556 C464 556 474 576 472 594 C470 612 456 620 440 620 C424 620 410 612 408 594 C406 576 416 556 440 556Z","#A53648",7)+'<ellipse cx="440" cy="608" rx="18" ry="8" fill="#FF8FA0"/>'
    if k=="flat": return tp([(410,580),(430,577),(450,577),(470,580)],9)+line("M440 548 V562",6)
    if k=="wob": return tp([(396,584),(410,566),(424,592),(440,576)],9)+tp([(440,576),(456,562),(470,592),(486,572)],9)
    if k=="grin": return ink("M380 556 C414 578 466 578 500 556 C496 598 472 612 440 612 C408 612 384 598 380 556Z","#fff",8)+line("M388 582 C420 594 460 594 492 582 M418 570 V608 M440 574 V612 M462 570 V608",5)
def fhead(x=440,y=400,rot=0,s=1,eyes="open",m="smile",brow="n",look=0,blush=.55,ear=0,extra="",shade=0):
    eyes=eyes if isinstance(eyes,tuple) else (eyes,eyes); brow=brow if isinstance(brow,tuple) else (brow,brow)
    e=ink(EL,"url(#fo)",10)+f'<g clip-path="url(#fE)"><path d="M150 0 H420 V150 L380 168 L350 142 L318 172 L288 140 L258 168 L232 138 L200 168 L150 140Z" fill="#6B4033"/></g>'+f'<path d="M262 292 C236 230 232 190 246 150 C296 172 338 212 358 248 C320 254 288 268 262 292Z" fill="{W}"/><path d="M272 284 C252 236 250 206 260 180 C290 200 314 226 328 250 C306 258 288 268 272 284Z" fill="#FFB0AC"/>'
    o=G(e,f"rotate({-ear} 320 300)")+G(mir(e),f"rotate({ear} 560 300)")
    o+=ink(FH,"url(#fo)",10)+f'<g clip-path="url(#fH)"><path d="M120 440 C220 424 320 440 372 492 C400 520 424 540 440 540 C456 540 480 520 508 492 C560 440 660 424 760 440 V680 H120Z" fill="{W}"/><path d="M180 580 C320 660 560 660 700 560 L740 700 H140Z" fill="#E2A27A" opacity=".45" filter="url(#b14)"/><path d="M372 252 C318 268 282 300 262 344" stroke="#fff" stroke-width="15" stroke-linecap="round" fill="none" opacity=".7" filter="url(#b6)"/>'
    if blush: o+=f'<ellipse cx="246" cy="512" rx="42" ry="24" fill="#FF6F86" opacity="{blush}" filter="url(#b6)"/><ellipse cx="634" cy="512" rx="42" ry="24" fill="#FF6F86" opacity="{blush}" filter="url(#b6)"/>'
    o+='</g><path d="M400 238 C396 206 374 190 350 190 C380 172 412 180 426 198 C430 176 448 162 472 160 C464 176 466 192 474 204 C484 196 498 194 512 198 C496 208 486 222 484 240Z" fill="#FFB670"/><path d="M400 234 C396 206 374 190 350 190 C380 172 412 180 426 198 C430 176 448 162 472 160 C464 176 466 192 474 204 C484 196 498 194 512 198 C496 208 486 222 484 236" fill="none" stroke="'+LN+'" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'
    o+=feye(0,eyes[0],look)+feye(1,eyes[1],look)+tp(FBR[brow[0]],11,"#8A4A2A")+tp([(880-a,c) for a,c in FBR[brow[1]]],11,"#8A4A2A")
    o+=fmouth(m)+ink("M440 508 C460 508 470 516 468 526 C464 540 452 546 440 546 C428 546 416 540 412 526 C410 516 420 508 440 508Z","#4A2C26",6)+'<path d="M424 520 q8 -6 18 -3" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/>'
    if shade: o+='<g clip-path="url(#fH)"><path d="M120 190 H760 V520 H120Z" fill="url(#shd)"/></g>'
    return G(o+extra,f"translate({x} {y}) rotate({rot}) scale({s}) translate(-440 -400)")
FF="".join(ink(f"M{a} 914 C{a-22} 914 {a-32} 884 {a-8} 866 C{a+20} 848 {a+76} 850 {a+90} 878 C{a+98} 902 {a+86} 914 {a+64} 914Z",SOC,8)+line(f"M{a+22} 892 v14 M{a+48} 892 v14",5,"#4A2A20") for a in(320,478))
def fbody(feet=1): return ink(FB,"url(#fo)")+f'<g clip-path="url(#fB)"><path d="M330 560 H550 C560 640 548 700 528 740 L506 722 L492 766 L466 742 L440 792 L414 742 L388 766 L374 722 L352 740 C332 700 320 640 330 560Z" fill="{W}"/><path d="M250 560 H640 V640 C540 684 340 684 250 640Z" fill="#B9602F" opacity=".38" filter="url(#b14)"/><path d="M500 940 C620 900 600 780 600 700 L680 700 V960 H400 Z" fill="#C4602B" opacity=".35" filter="url(#b24)"/></g>'+(FF if feet else "")
FT=lambda s,k=.88:G(s,f"translate(0 {590*(1-k):.0f}) scale(1 {k})")
def circ(L,o,q): return "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{max(.5,r+o):.1f}" fill="{q}"/>' for x,y,r in L)
def A(S,E,b=0,w0=82,w1=56,pr=39,cut=.3,toes=1):
    mx,my=(S[0]+E[0])/2,(S[1]+E[1])/2;dx,dy=E[0]-S[0],E[1]-S[1];l=math.hypot(dx,dy) or 1;c=(mx-dy/l*b*2,my+dx/l*b*2);N=70;P=[]
    for i in range(N+1):
        t=i/N;u=1-t;P.append((u*u*S[0]+2*u*t*c[0]+t*t*E[0],u*u*S[1]+2*u*t*c[1]+t*t*E[1],(w0+(w1-w0)*t**.8)/2*min(1,.5+.5*t/max(cut,.01))))
    k=int(N*cut);ow=6;ex,ey=E;a=math.atan2(E[1]-P[-8][1],E[0]-P[-8][0])
    o=circ(P[k:],ow,LN)+f'<circle cx="{ex+2}" cy="{ey+2.5}" r="{pr+ow}" fill="{LN}"/>'+circ(P,0,ORG)
    m=int(N*.66);x,y,r=P[m];q=math.atan2(P[m+1][1]-P[m-1][1],P[m+1][0]-P[m-1][0]);X=lambda al,pe:f"{x+math.cos(q)*al-math.sin(q)*pe:.1f} {y+math.sin(q)*al+math.cos(q)*pe:.1f}"
    o+=circ(P[m+int(N*r/max(l,1))+1:],0,SOC)+f'<path d="M{X(r+6,-r)} L{X(0,-r)} L{X(-13,-r*.6)} L{X(-1,-r*.3)} L{X(-17,0)} L{X(-1,r*.3)} L{X(-13,r*.6)} L{X(0,r)} L{X(r+6,r)}Z" fill="{SOC}"/><circle cx="{ex}" cy="{ey}" r="{pr}" fill="{SOC}"/><circle cx="{ex-pr*.3}" cy="{ey-pr*.35}" r="{pr*.3}" fill="#9A6650" opacity=".7"/>'
    if toes:
        for q2 in(-.42,.42): o+=line(f"M{ex+math.cos(a+q2)*pr:.1f} {ey+math.sin(a+q2)*pr:.1f} L{ex+math.cos(a+q2*1.25)*pr*.5:.1f} {ey+math.sin(a+q2*1.25)*pr*.5:.1f}",5.5,"#4A2A20")
    return o
def AA(x,y,b=0,sx=348,sy=702,**k): return A((sx,sy),(440-x,y),b,**k)+A((880-sx,sy),(440+x,y),-b,**k)
def TAIL(P,big=104,tip=.36,base=24,sm=20):
    """大蓬尾：根部細、中間最胖、尾端收尖；外緣有毛撮"""
    L=spl(P,40);D=[0]
    for a,b in zip(L,L[1:]): D.append(D[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    tot=D[-1];n=int(tot/5);Q=[];j=0
    for i in range(n+1):
        d=tot*i/n
        while j<len(D)-2 and D[j+1]<d: j+=1
        u=(d-D[j])/((D[j+1]-D[j]) or 1);Q.append((L[j][0]+(L[j+1][0]-L[j][0])*u,L[j][1]+(L[j+1][1]-L[j][1])*u))
    for _ in range(sm): Q=[Q[0]]+[((a[0]+b[0]*2+c[0])/4,(a[1]+b[1]*2+c[1])/4) for a,b,c in zip(Q,Q[1:],Q[2:])]+[Q[-1]]
    def rr(t): return base*(1-t)+big*(math.sin(math.pi*min(1,t/1.24)**1.25)**.9) if t<.66 else None
    r66=base*.34+big*(math.sin(math.pi*(.66/1.24)**1.25)**.9)
    R=[(x,y,rr(i/n) if i/n<.66 else max(3,r66*(1-((i/n-.66)/.34)**1.3))) for i,(x,y) in enumerate(Q)]
    m=int(n*(1-tip))
    def nx(i):
        a,b=Q[max(0,i-1)],Q[min(n,i+1)];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;return (b[0]-a[0])/l,(b[1]-a[1])/l
    o=circ([(x+1.5,y+2.5,r) for x,y,r in R],7,LN); tf=""
    for t in(.4,.52,.64,.76):
        i=int(n*t);x,y,r=R[i];a,b=nx(i)
        for q in(-1,1):
            X=lambda al,pe:f"{x+a*al-b*pe*q:.1f} {y+b*al+a*pe*q:.1f}"
            c="url(#fo)" if 0 else (W if i>=m else ORG); tf+=f'<path d="M{X(-34,r-12)} Q{X(0,r+10)} {X(30,r+24)} Q{X(22,r+4)} {X(30,r-22)}" fill="{c}" stroke="{LN}" stroke-width="7" stroke-linejoin="round"/>'
    o+=tf+circ(R,0,ORG); x,y,r=R[m];a,b=nx(m);X=lambda al,pe:f"{x+a*al-b*pe:.1f} {y+b*al+a*pe:.1f}"
    k=[i for i in range(m,n+1) if (Q[i][0]-x)*a+(Q[i][1]-y)*b-R[i][2]>=-4]; k=k[0] if k else n
    z=" ".join(f"L{X(-34 if h%2 else -2,-r+r*2*h/8)}" for h in range(9))
    o+=circ(R[k:],0,W)+f'<path d="M{X(r*1.05,-r*.62)} L{X(r*.45,-r*.86)} {z} L{X(r*.45,r*.86)} L{X(r*1.05,r*.62)}Z" fill="{W}"/>'
    sh=lambda f,i0,i1:[(R[i][0]-nx(i)[1]*R[i][2]*f,R[i][1]+nx(i)[0]*R[i][2]*f) for i in range(i0,i1)]
    o+=f'<path d="{pp(sh(-.55,int(n*.16),int(n*.5)))}" fill="none" stroke="#FFC68C" stroke-width="15" stroke-linecap="round" opacity=".85"/><path d="{pp(sh(.5,int(n*.28),int(n*.46)))}" fill="none" stroke="#DB7434" stroke-width="8" stroke-linecap="round" opacity=".65"/><path d="{pp(sh(.15,int(n*.4),int(n*.52)))}" fill="none" stroke="#DB7434" stroke-width="7" stroke-linecap="round" opacity=".5"/><path d="{pp(sh(.35,int(n*.8),int(n*.9)))}" fill="none" stroke="#E6CDBB" stroke-width="7" stroke-linecap="round"/>'
    return o
R1=[(520,870),(660,900),(800,850),(860,710),(820,560),(860,420),(950,330)]
bolt=lambda x,y,s=1,r=0:G(ink("M-10 -110 L54 -110 L18 -24 L62 -24 L-36 116 L-8 14 L-52 14Z","#FFD84F",8),f"translate({x} {y}) rotate({r}) scale({s})")
def conf(L): 
    c=["#FF6F93","#FFD45C","#7CCBF2","#B99CFF","#8EDDB0"]; return "".join(G(f'<rect x="-13" y="-7" width="26" height="14" rx="4" fill="{c[i%5]}"/>',f"translate({x} {y}) rotate({(i*47)%180})") for i,(x,y) in enumerate(L))
rose=line("M0 20 C6 90 -4 150 4 220",11,"#4FA36B")+ink("M4 120 C40 84 74 96 84 112 C66 140 34 144 4 120Z","#6CC388",7)+ink("M0 -70 C52 -74 74 -36 66 0 C58 34 30 46 0 46 C-30 46 -58 34 -66 0 C-74 -36 -52 -74 0 -70Z","#E83E62",9)+line("M-62 -14 C-30 20 30 20 62 -14 M-34 -46 C-18 -14 24 -12 38 -44 M0 -66 C-22 -46 4 -26 16 -40",7,"#A81F42")
flash=lambda x,y,r:spark(x,y,r,"#FFFFFF")
C={}
C["hi"]=ink("M200 850 H680 L800 990 H80Z","#D9405F",9)+line("M226 872 H654 M110 968 H770",6,"#F7A0AF")+TAIL([(360,860),(220,880),(90,800),(50,660),(90,520),(50,400),(-30,330)])+FT(fbody())+A((350,706),(300,820),14)+fhead(440,390,-5,1,("open","shut"),"kiss","up",.6,.65)+A((532,704),(566,606),40)+heart(720,520,.42,rot=14)+heart(820,420,.6,rot=18)+heart(930,290,.78,rot=14)+flash(150,160,44)+flash(780,150,36)+flash(60,270,24)
C["love"]=TAIL([(360,860),(230,890),(100,820),(50,680),(100,540),(60,410),(-20,350)])+FT(fbody())+A((350,706),(420,786),24)+fhead(440,390,6,1,("half","half"),"smirk",("up","n"),.7,.7)+G(rose,"translate(760 560) rotate(14) scale(.95)")+A((530,706),(724,716),-12)+heart(890,360,.62,rot=12)+heart(800,250,.34,rot=-10)
gls=lambda y:ink(f"M196 {y} C250 {y-24} 360 {y-22} 410 {y-2} H470 C520 {y-22} 630 {y-24} 684 {y} C690 {y+66} 650 {y+112} 580 {y+112} C520 {y+112} 480 {y+76} 468 {y+28} H412 C400 {y+76} 360 {y+112} 300 {y+112} C230 {y+112} 190 {y+66} 196 {y}Z","#3A2A55",9)+f'<path d="M232 {y+18} L272 {y+10} L250 {y+70}Z M506 {y+18} L546 {y+10} L524 {y+70}Z" fill="#9C83E0" opacity=".85"/>'
C["wink"]=TAIL(R1)+FT(fbody())+A((350,706),(310,820),14)+fhead(440,390,-5,1,("open","shut"),"none",("up","n"),0,.3,0,gls(470)+G(fmouth("smirk"),"translate(0 26)"))+A((530,706),(668,540),30)+spark(150,190,40)+spark(770,170,28)
C["wow"]=bolt(120,260,1.25,14)+bolt(800,230,1.35,-10)+TAIL([(520,870),(660,900),(800,860),(880,760),(880,640),(940,540)],112)+FT(fbody())+A((350,706),(400,764),20)+fhead(430,380,-12,1,"wide","O","up",0,.2,8)+A((534,700),(640,600),30)
cl=ink("M160 130 C90 130 80 40 150 30 C150 -50 260 -80 310 -20 C360 -90 500 -80 520 0 C600 -20 650 60 600 110 C590 130 570 134 540 134Z","#B9C2DA",9)+'<path d="M180 60 C190 20 230 10 260 20" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none" opacity=".8"/>'
C["cry"]=G(cl,"translate(70 -40)")+"".join(line(f"M{x} {y} l-10 44",10,"#7CC4F0") for x,y in((170,150),(120,300),(150,460),(740,150),(800,290),(760,450),(840,560),(90,620)))+TAIL([(520,870),(640,910),(780,900),(880,850),(960,880)],84)+FT(fbody())+A((350,706),(320,820),12)+fhead(440,430,10,.94,("shut","tear"),"wob","sad",-.5,.5,-12)+A((530,706),(596,610),36)+tear(290,560,1)
mask=f'<path d="M150 400 C280 350 600 350 730 400 L724 440 C660 420 640 420 640 420 H240 C220 420 180 430 156 440Z" fill="#8E6BE8" stroke="{LN}" stroke-width="7"/>'+ink("M226 396 C300 366 580 366 654 396 C672 440 650 500 560 498 C500 496 470 470 440 470 C410 470 380 496 320 498 C230 500 208 440 226 396Z","#B99CFF",9)+tp([(276,436),(296,464),(336,464),(358,436)],9,"#5B3FB0")+tp([(522,436),(544,464),(584,464),(604,436)],9,"#5B3FB0")+star5(440,420,18,"#FFE07A",4)
cuc=lambda x,y:f'<circle cx="{x+2}" cy="{y+3}" r="43" fill="{LN}"/><circle cx="{x}" cy="{y}" r="38" fill="#7CC77A"/><circle cx="{x}" cy="{y}" r="30" fill="#DDF4C4"/>'+"".join(f'<ellipse cx="{x+math.cos(h)*16:.0f}" cy="{y+math.sin(h)*16:.0f}" rx="4" ry="6" fill="#A9D88E"/>' for h in(0,1.05,2.1,3.14,4.2,5.2))
C["sleep"]=ink("M70 800 C60 730 130 716 200 726 H780 C870 716 950 730 944 800 C950 890 890 906 810 900 H200 C110 906 62 890 70 800Z","url(#vel)")+line("M120 786 C170 764 220 762 280 764",10,"#F3A6C4",.9)+ink("M280 790 C270 620 420 560 580 570 C760 580 840 670 830 780 C826 820 790 822 700 822 H350 C300 822 280 820 280 790Z","url(#fo)")+TAIL([(790,806),(880,826),(856,886),(720,884),(560,836),(420,852),(290,884)],96,.34)+fhead(300,600,-8,.84,"shut","smile","n",0,.5,0,mask)+cuc(880,930)+cuc(960,880)+G('<path d="M0 0 h44 l-44 52 h46 M74 -66 h34 l-34 40 h36 M130 -112 h24 l-24 28 h26" fill="none" stroke="#8E6BE8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>',"translate(600 460)")
C["cheer"]=ink("M60 900 C60 850 260 830 440 830 C620 830 820 850 820 900 V950 C820 990 620 1010 440 1010 C260 1010 60 990 60 950Z","#9C83E0",9)+'<ellipse cx="440" cy="896" rx="360" ry="44" fill="#C9B6F7"/>'+TAIL([(520,850),(660,880),(790,820),(840,690),(800,560),(840,430),(920,350)])+FT(fbody())+A((534,704),(700,540),-16)+fhead(440,390,-10,1,"shut","D","up",0,.6)+stick(276,690,22,1)+A((348,706),(296,750),30)+note(110,300,1.3,-12,"#FF6F93")+note(60,480,1,-6)+spark(760,420,30)+spark(150,160,26)
tro=ink("M-64 -96 H64 C66 -20 44 30 14 40 V74 H44 V106 H-44 V74 H-14 V40 C-44 30 -66 -20 -64 -96Z","url(#gol)",9)+f'<path d="M-64 -80 C-120 -86 -116 0 -48 4 M64 -80 C120 -86 116 0 48 4" fill="none" stroke="{LN}" stroke-width="20" stroke-linecap="round"/><path d="M-64 -80 C-120 -86 -116 0 -48 4 M64 -80 C120 -86 116 0 48 4" fill="none" stroke="#FFCF4D" stroke-width="9" stroke-linecap="round"/>'+star5(0,-36,26,"#fff",4)
C["thanks"]=conf([(120,140),(60,320),(150,460),(740,100),(800,260),(60,600),(300,60),(620,40)])+TAIL(R1)+FT(fbody())+G(tro,"translate(230 660) rotate(-8) scale(1.15)")+A((348,706),(246,770),20)+fhead(450,380,6,1,("happy","tear"),"D","sad",0,.75)+A((530,706),(634,566),36)+tear(700,520,.62)
C["xa"]=ink("M120 620 C110 520 260 500 300 590 C460 560 760 560 900 600 C920 480 1060 500 1050 620 V860 C1050 900 1030 910 1000 910 H170 C140 910 120 900 120 860Z","url(#vel)",10)+line("M330 640 C480 612 720 612 870 640",9,"#F3A6C4",.8)+ink("M110 740 C120 700 180 700 200 740 H970 C990 700 1050 700 1060 740 V850 H110Z","#C4487E",9)+"".join(ink(f"M{x} 906 h50 l-8 50 h-34z","url(#gol)",8) for x in(190,930))+ink("M420 760 C410 660 540 640 680 650 C800 656 860 700 850 760 C846 790 800 790 720 790 H480 C440 790 424 786 420 760Z","url(#fo)")+f'<path d="M450 724 C540 690 660 690 740 720 C700 770 520 780 450 724Z" fill="{W}"/>'+TAIL([(810,740),(920,720),(990,800),(960,900),(1010,980)],82,.36)+A((780,770),(880,850),0,cut=.2)+A((560,770),(540,880),10,cut=.2)+fhead(330,590,-24,.88,"shut","wob","sad",0,.55)+A((520,690),(372,446),92,w0=78)+line("M600 470 q24 -20 46 0 t46 0 M640 530 q18 -14 36 0 t36 0",9,LN,.55)
mel=ink("M-190 -40 H190 C180 80 90 140 0 140 C-90 140 -180 80 -190 -40Z","#5FBF77",10)+'<path d="M-170 -36 H170 C160 66 80 116 0 116 C-80 116 -160 66 -170 -36Z" fill="#E9FBD8"/><path d="M-154 -36 H154 C144 56 74 98 0 98 C-74 98 -144 56 -154 -36Z" fill="#FF6B74"/>'+"".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="11" fill="#4A2A20" transform="rotate({r} {x} {y})"/>' for x,y,r in((-90,0,14),(-40,30,6),(10,0,0),(50,40,-8),(96,4,-14),(0,66,0)))+'<circle cx="-150" cy="-46" r="34" fill="#FFF9F0"/><circle cx="-112" cy="-52" r="28" fill="#FFF9F0"/>'
C["xb"]=TAIL(R1)+FT(fbody())+fhead(440,385,4,1,"spark","D","up",.8,.7)+G(mel,"translate(440 760) rotate(-4)")+AA(176,758,26)+"".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="11" fill="#4A2A20" transform="rotate({r} {x} {y})"/>' for x,y,r in((110,600,40),(80,690,-20)))+G(ink("M-60 -40 H60 C74 -40 80 -30 80 -18 V22 C80 36 72 42 60 42 H0 L-34 72 V42 H-60 C-74 42 -80 34 -80 22 V-18 C-80 -32 -72 -40 -60 -40Z","#fff",8)+'<circle cx="-34" cy="2" r="9" fill="#8E6BE8"/><circle cx="0" cy="2" r="9" fill="#8E6BE8"/><circle cx="34" cy="2" r="9" fill="#8E6BE8"/>',"translate(110 200)")
tea=ink("M-150 96 C-150 80 150 80 150 96 C140 124 -140 124 -150 96Z","#fff",8)+ink("M82 -34 C140 -40 138 40 64 44 L70 20 C98 18 100 -12 80 -12Z","#fff",8)+ink("M-92 -60 H92 C92 30 60 88 0 88 C-60 88 -92 30 -92 -60Z","#fff",9)+'<ellipse cx="0" cy="-58" rx="80" ry="13" fill="#C98A4E"/><path d="M-60 0 C-20 16 20 16 60 0" stroke="#FF9DB5" stroke-width="9" fill="none" stroke-linecap="round"/>'+line("M30 -60 L64 -140",11,"#E9B93C")
C["xc"]=TAIL(R1)+FT(fbody())+fhead(440,385,-3,1,("half","half"),"flat",("n","up"),.3,.3)+G(tea,"translate(420 790)")+A((350,706),(306,806),26)+A((530,706),(500,664),-26,w0=72,w1=50,pr=34)+line("M780 190 l0 1 M816 190 l0 1 M852 190 l0 1",20)
C["xd"]=TAIL([(530,870),(690,880),(830,780),(880,600),(850,420),(930,270),(1040,220)],118)+FT(fbody())+A((350,706),(306,816),16)+fhead(430,390,-12,1,"shut","smirk","up",0,.55)+A((530,706),(752,600),-20)+spark(700,170,40)+spark(1020,480,34)+spark(960,620,22)+spark(800,90,22)+line("M960 760 q50 -20 60 -70 M1000 800 q56 -24 70 -84",9,LN,.55)
hl="M-6 -70 C-36 -130 -120 -116 -116 -44 C-112 20 -60 66 -6 104 L16 60 L-22 24 L14 -16 L-20 -40Z"; hr="M4 -72 C36 -128 112 -112 108 -44 C104 20 54 66 4 104 L26 60 L-12 24 L24 -16 L-10 -40Z"
C["xe"]='<path d="M330 -120 H550 L880 980 H0Z" fill="url(#spot)"/><ellipse cx="440" cy="966" rx="430" ry="52" fill="#FFF0A8"/>'+TAIL([(520,880),(640,920),(760,920),(860,900),(950,930)],76)+FT(fbody())+fhead(440,400,0,1,"tear","wob","sad",0,.5,-14)+G(ink(hl,"url(#ht)",9),"translate(250 770) rotate(-16) scale(1.1)")+G(ink(hr,"url(#ht)",9),"translate(634 770) rotate(16) scale(1.1)")+AA(150,786,20)+tear(278,540,.7)+tear(604,540,.7)
C["xf"]=TAIL(R1)+FT(fbody())+A((350,706),(456,770),18)+A((530,706),(424,790),-18)+fhead(440,390,0,1,"sly","grin","mad",0,0,0,"",1)+line("M150 130 C120 180 170 220 140 270 M90 200 C64 240 104 270 84 310 M730 120 C760 170 710 210 740 260 M794 190 C820 230 780 260 800 300",11,"#8E6BE8",.85)+line("M520 690 l34 -18 M530 728 h38 M356 690 l-34 -18 M346 728 h-38",8,LN,.0)
ph=ink("M-62 -104 C-62 -120 -54 -128 -40 -128 H40 C54 -128 62 -120 62 -104 V104 C62 120 54 128 40 128 H-40 C-54 128 -62 120 -62 104Z","#FF9DB5",9)+'<circle cx="-30" cy="-92" r="15" fill="#3E3550"/><circle cx="-30" cy="-54" r="15" fill="#3E3550"/><circle cx="6" cy="-92" r="8" fill="#fff"/>'+heart(4,30,.24,"#fff",0)
C["xg"]=TAIL([(360,860),(230,890),(100,820),(50,680),(100,540),(60,410),(-20,350)])+FT(fbody())+fhead(420,410,12,1,("open","shut"),"kiss","up",.9,.7)+G(ph,"translate(800 250) rotate(24)")+A((530,706),(764,360),34,w0=84)+A((350,706),(300,600),-30)+flash(700,90,48)+flash(930,110,26)
C["xh"]=conf([(110,120),(50,280),(130,420),(740,70),(780,420),(40,540),(270,40),(600,30),(700,560)])+TAIL(R1)+FT(fbody())+fhead(440,385,-4,1,("half","half"),"smirk","up",0,.5)+A((350,706),(406,772),22)+A((530,706),(470,772),-22)+line("M232 700 l-36 -18 M226 756 h-42 M236 812 l-34 16",10,"#FF7A5C")
