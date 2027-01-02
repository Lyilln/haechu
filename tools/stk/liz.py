from rig import *
import rig
from dog import star5
from fox import circ
MT="#8ADABC"; DK="#57B995"; YL="#FFF3C0"; PALE="#DDEBE6"
HD="M440 262 C560 258 700 300 718 410 C728 514 604 592 440 594 C276 592 152 514 162 410 C180 300 320 258 440 262Z"
LB="M346 560 C296 640 282 756 306 822 C326 872 380 884 440 884 C500 884 554 872 574 822 C598 756 584 640 534 560Z"
LEAF="M0 0 C-60 -120 -40 -300 120 -380 C260 -440 420 -400 520 -330 C470 -190 360 -60 200 -20 C130 -2 60 6 0 0Z"
rig.DEFS=rig.DEFS.replace('</defs>',f'''<linearGradient id="mi" x1="0" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="#B4EFD8"/><stop offset=".55" stop-color="#8ADABC"/><stop offset="1" stop-color="#63C3A0"/></linearGradient>
<linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3FAF7"/><stop offset="1" stop-color="#C9DCD5"/></linearGradient><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FCB6B"/><stop offset="1" stop-color="#4E9F4C"/></linearGradient>
<radialGradient id="lam" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#FFFDF0"/><stop offset=".6" stop-color="#FFE9A6"/><stop offset="1" stop-color="#FFC96B"/></radialGradient><radialGradient id="lau"><stop offset=".55" stop-color="#FFE08A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient>
<pattern id="wal" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#F9C9D8"/><path d="M0 0 H60 V120 H0Z" fill="#FBDCE6"/><path d="M30 40 C10 24 8 8 20 2 C28 -2 32 6 32 10 C34 2 46 0 50 10 C52 22 42 34 30 40Z" transform="translate(-1 36)" fill="#F08CAB"/><circle cx="90" cy="30" r="9" fill="#fff"/><circle cx="90" cy="90" r="9" fill="#fff"/></pattern>
<clipPath id="lH"><path d="{HD}"/></clipPath><clipPath id="lB"><path d="{LB}"/></clipPath></defs>''')
def leye(n,k,c):
    X=(238,642)[n];Y=342;m=(1,-1)[n]
    if k=="shut": return tp([(X-34,Y),(X-16,Y+24),(X+16,Y+24),(X+34,Y)],12)
    if k=="happy": return tp([(X-36,Y+16),(X-20,Y-24),(X+20,Y-24),(X+36,Y+16)],13)
    if k=="wide": return f'<circle cx="{X}" cy="{Y}" r="50" fill="#fff" stroke="{LN}" stroke-width="7"/><circle cx="{X}" cy="{Y}" r="10" fill="#2A1712"/>'
    if k=="blank": return f'<circle cx="{X}" cy="{Y}" r="34" fill="#2A1712"/>'
    if k=="water": return f'<circle cx="{X}" cy="{Y}" r="46" fill="#2A1712"/><path d="M{X-40} {Y+18} C{X-20} {Y+6} {X+20} {Y+30} {X+40} {Y+16} C{X+30} {Y+44} {X-30} {Y+44} {X-40} {Y+18}Z" fill="#8FCBEF"/><circle cx="{X-13}" cy="{Y-15}" r="16" fill="#fff"/><circle cx="{X+17}" cy="{Y+6}" r="7" fill="#fff"/>'
    s=f'<circle cx="{X}" cy="{Y}" r="40" fill="#2A1712"/>'
    dx={"dot":-12,"right":14,"left":-16,"half":-12}[k]
    s+=f'<circle cx="{X+dx}" cy="{Y-(13 if k!="half" else -4)}" r="13" fill="#fff"/><circle cx="{X+14 if dx<0 else X-14}" cy="{Y+15}" r="6" fill="#fff"/>'
    if k=="half": s+=f'<path d="M{X-48} {Y-4} A48 48 0 0 1 {X+48} {Y-4}Z" fill="{c}"/>'+tp([(X-46,Y-4),(X-16,Y-8),(X+16,Y-8),(X+46,Y-4)],9)
    return s
LM={"flat":tp([(370,484),(410,487),(470,487),(510,484)],9),"tiny":tp([(414,478),(424,494),(456,494),(466,478)],9),"wide":tp([(340,470),(386,514),(494,514),(540,470)],10)+tp([(330,476),(336,468),(342,462),(350,460)],7)+tp([(530,460),(538,462),(544,468),(550,476)],7),
"wob":tp([(392,488),(404,474),(418,498),(432,484)],8)+tp([(432,484),(446,472),(460,498),(484,480)],8),"o":ink("M440 468 C456 468 462 480 460 490 C458 500 450 504 440 504 C430 504 422 500 420 490 C418 480 424 468 440 468Z","#A53648",6),
"hee":ink("M392 472 C410 482 424 470 440 478 C456 470 470 482 488 472 C488 506 466 520 440 520 C414 520 392 506 392 472Z","#A53648",7),
"tongue":tp([(370,484),(410,487),(470,487),(510,484)],9)+ink("M470 488 C472 530 476 560 496 566 C518 568 518 530 508 488Z","#FF8FA0",7),"smirk":tp([(404,486),(430,500),(458,494),(478,470)],9)}
def lhead(x=440,y=400,rot=0,s=1,eyes="dot",m="flat",blush=.7,pale=0,sx=1,hid=0):
    f="url(#pa)" if pale else "url(#mi)"; c="#E6F1ED" if pale else "#A2E5CC"; d="#B9CFC7" if pale else DK
    if hid: f="url(#wal)"
    o="".join(f'<circle cx="{X+1.5}" cy="344" r="71" fill="{LN}"/><circle cx="{X}" cy="342" r="65" fill="{"url(#wal)" if hid else c}"/>' for X in(238,642))
    if not hid: o=ink("M398 276 C392 236 414 224 428 246 C430 214 462 214 464 246 C480 226 500 240 488 278Z","#6FCBA9" if not pale else "#CFE0DA",8)+o
    o+=ink(HD,f,10)
    if not hid:
        o+="".join(f'<circle cx="{X}" cy="342" r="58" fill="{c}"/>' for X in(238,642))+f'<g clip-path="url(#lH)"><path d="M150 500 C280 560 600 560 730 500 V640 H150Z" fill="{YL if not pale else "#F7F7EE"}"/><path d="M180 560 C320 620 560 620 700 560 L740 660 H140Z" fill="#9CBF8E" opacity=".35" filter="url(#b14)"/><ellipse cx="380" cy="304" rx="20" ry="13" fill="{d}" opacity=".55"/><ellipse cx="520" cy="318" rx="15" ry="10" fill="{d}" opacity=".55"/><ellipse cx="452" cy="336" rx="11" ry="8" fill="{d}" opacity=".55"/></g>'
    else: o+="".join(f'<circle cx="{X}" cy="342" r="52" fill="#F9D3DF"/>' for X in(238,642))
    if blush: o+=f'<ellipse cx="258" cy="462" rx="46" ry="26" fill="#FF7F92" opacity="{blush}" filter="url(#b6)"/><ellipse cx="622" cy="462" rx="46" ry="26" fill="#FF7F92" opacity="{blush}" filter="url(#b6)"/>'
    if blush>.85: o+=line("M240 470 l10 -20 M262 474 l10 -20 M604 474 l10 -20 M626 470 l10 -20",5,"#E0506C")
    e=eyes if isinstance(eyes,tuple) else (eyes,eyes)
    o+=leye(0,e[0],c)+leye(1,e[1],c)+f'<circle cx="420" cy="430" r="5" fill="{LN}"/><circle cx="460" cy="430" r="5" fill="{LN}"/>'+LM[m]
    return G(o,f"translate({x} {y}) rotate({rot}) scale({s*sx} {s}) translate(-440 -400)")
def foot(x,y,a,s=1,c="#C4F2DF",col=MT):
    """壁虎的腳：四根短趾頭張開，尖端一顆圓圓的吸盤"""
    P=[(x+math.cos(a+q)*50*s,y+math.sin(a+q)*50*s) for q in(-1.2,-.42,.42,1.2)]
    L=lambda w,k:"".join(f'<path d="M{x:.1f} {y:.1f} L{u:.1f} {v:.1f}" stroke="{k}" stroke-width="{w*s:.1f}" stroke-linecap="round"/>' for u,v in P)
    return L(31,LN)+"".join(f'<circle cx="{u+1:.1f}" cy="{v+1.5:.1f}" r="{24*s:.1f}" fill="{LN}"/>' for u,v in P)+L(18,col)+"".join(f'<circle cx="{u:.1f}" cy="{v:.1f}" r="{17*s:.1f}" fill="{c}"/>' for u,v in P)
def A(S,E,b=0,w0=72,w1=44,cut=.3,fa=None,fs=1,col=MT,pad="#C4F2DF"):
    mx,my=(S[0]+E[0])/2,(S[1]+E[1])/2;dx,dy=E[0]-S[0],E[1]-S[1];l=math.hypot(dx,dy) or 1;c=(mx-dy/l*b*2,my+dx/l*b*2);N=70;P=[]
    for i in range(N+1):
        t=i/N;u=1-t;P.append((u*u*S[0]+2*u*t*c[0]+t*t*E[0],u*u*S[1]+2*u*t*c[1]+t*t*E[1],(w0+(w1-w0)*t**.8)/2*min(1,.5+.5*t/max(cut,.01))))
    k=int(N*cut);a=math.atan2(E[1]-P[-8][1],E[0]-P[-8][0]) if fa is None else math.radians(fa)
    return circ(P[k:],6,LN)+foot(E[0],E[1],a,fs,pad,col)+circ(P,0,col)
def AA(x,y,b=0,sx=350,sy=690,fa=None,**k): return A((sx,sy),(440-x,y),b,fa=fa,**k)+A((880-sx,sy),(440+x,y),-b,fa=None if fa is None else 180-fa,**k)
def TL(P,big=44,base=30,sm=18,col=MT,d=DK,cap=0):
    L=spl(P,40);D=[0]
    for a,b in zip(L,L[1:]): D.append(D[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    tot=D[-1];n=int(tot/4);Q=[];j=0
    for i in range(n+1):
        q=tot*i/n
        while j<len(D)-2 and D[j+1]<q: j+=1
        u=(q-D[j])/((D[j+1]-D[j]) or 1);Q.append((L[j][0]+(L[j+1][0]-L[j][0])*u,L[j][1]+(L[j+1][1]-L[j][1])*u))
    for _ in range(sm): Q=[Q[0]]+[((a[0]+b[0]*2+c[0])/4,(a[1]+b[1]*2+c[1])/4) for a,b,c in zip(Q,Q[1:],Q[2:])]+[Q[-1]]
    R=[]
    for i,(x,y) in enumerate(Q):
        t=i/n; r=base+(big-base)*math.sin(min(1,t/.38)*math.pi/2) if t<.38 else big*(1-((t-.38)/.62)**1.5)+6*((t-.38)/.62); R.append((x,y,max(5,r)))
    def nx(i):
        a,b=Q[max(0,i-1)],Q[min(n,i+1)];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;return (b[0]-a[0])/l,(b[1]-a[1])/l
    o=circ([(x+1.3,y+2,r) for x,y,r in R],6.5,LN)+circ(R,0,col)
    for t in(.3,.46,.61,.75):
        i=int(n*t);x,y,r=R[i];a,b=nx(i);X=lambda al,pe:f"{x+a*al-b*pe:.1f} {y+b*al+a*pe:.1f}"
        o+=f'<path d="M{X(0,-r)} Q{X(13,0)} {X(0,r)}" fill="none" stroke="{d}" stroke-width="{max(7,r*.3):.1f}" opacity=".7"/>'
    hl=[(x+nx(i)[1]*r*.5,y-nx(i)[0]*r*.5) for i,(x,y,r) in enumerate(R)][int(n*.12):int(n*.5)]
    o+=f'<path d="{pp(hl)}" fill="none" stroke="#D2F7E8" stroke-width="9" stroke-linecap="round" opacity=".85"/>'
    if cap: x,y,r=R[0]; o+=f'<ellipse cx="{x}" cy="{y}" rx="{r*.62}" ry="{r*.62}" fill="#FFB3BC" stroke="{LN}" stroke-width="5"/><circle cx="{x}" cy="{y}" r="{r*.22}" fill="#fff"/>'
    return o
def lbody(feet=1,pale=0):
    o=ink(LB,"url(#pa)" if pale else "url(#mi)")+f'<g clip-path="url(#lB)"><ellipse cx="440" cy="760" rx="96" ry="150" fill="{YL if not pale else "#F7F7EE"}"/><path d="M370 700 Q440 716 510 700 M360 746 Q440 764 520 746 M360 792 Q440 810 520 792 M376 836 Q440 850 504 836" stroke="#E8D58F" stroke-width="6" fill="none" opacity=".8"/><path d="M260 540 H620 V620 C540 660 340 660 260 620Z" fill="#3E8F73" opacity=".35" filter="url(#b14)"/></g>'
    c,p=(PALE,"#F4F8F6") if pale else (MT,"#C4F2DF")
    return (A((350,810),(286,880),6,fa=150,col=c,pad=p,w0=84,w1=56,cut=.1)+A((530,810),(594,880),-6,fa=30,col=c,pad=p,w0=84,w1=56,cut=.1) if feet else "")+o
T1=[(520,820),(640,870),(750,850),(800,770),(770,690),(700,690),(700,750)]
def leaf(x,y,r=0,s=1): return G(ink(LEAF,"url(#lf)",10)+line("M0 0 C80 -120 220 -260 500 -326",9,"#DDF2C8",.9)+line("M90 -110 C90 -180 100 -240 130 -300 M190 -200 C210 -260 240 -310 280 -350 M130 -140 C190 -130 250 -120 310 -130 M260 -240 C320 -220 360 -220 410 -230",6,"#DDF2C8",.75),f"translate({x} {y}) rotate({r}) scale({s})")
C={}
C["hi"]=TL(T1)+lbody()+A((350,690),(326,800),12,fa=100)+lhead(440,420,0,1,"right","tiny",.8)+A((530,690),(716,600),-16)+leaf(80,380,12,1.3)+line("M790 560 q20 16 20 42 M810 530 q34 24 34 64",8,LN,.6)
C["love"]=heart(440,560,3.7,w=5)+TL([(500,760),(580,830),(660,830),(720,760),(700,690),(640,700)],34,26)+A((370,780),(270,860),0,fa=130)+A((510,780),(560,890),0,fa=70)+A((370,650),(230,640),-8,fa=190)+A((510,650),(650,620),8,fa=-15)+G(lbody(0),"translate(0 60) scale(1 .88)")+lhead(440,430,-5,.82,"blank","flat",1)
C["wink"]=TL(T1)+lbody()+AA(140,792,30,fa=60)+lhead(440,390,-5,1,"half","smirk",.6)+spark(740,230,36)+spark(800,320,18)
C["wow"]=TL([(700,700),(770,660),(830,560),(800,450),(860,360)],44,38,cap=1)+line("M640 560 q-10 -60 30 -100 M680 790 q50 20 90 -10 M900 640 q40 -40 30 -90",9,LN,.6)+lbody(1,1)+A((350,690),(312,820),0,fa=90,col=PALE,pad="#F4F8F6")+A((530,690),(568,820),0,fa=90,col=PALE,pad="#F4F8F6")+lhead(440,390,0,1,"wide","o",0,1)+line("M130 190 l-26 -44 M220 140 l-12 -50 M660 140 l12 -50 M750 190 l26 -44",13,"#FF7A5C")
C["cry"]="".join(line(f"M{x} {y} l-10 44",10,"#7CC4F0") for x,y in((20,300),(60,470),(10,620),(830,260),(870,430),(820,560),(880,690),(440,-30),(200,20),(680,0)))+'<path d="M150 890 C180 850 320 846 440 848 C600 846 740 856 760 894 C760 930 600 940 440 940 C280 940 150 930 150 890Z" fill="#9AD3F5" stroke="'+LN+'" stroke-width="7"/>'+TL([(520,820),(630,870),(730,850),(770,780),(740,720)])+lbody()+lhead(440,410,0,1,"water","wob",.6)+A((530,690),(500,800),-12,fa=110)+A((350,690),(212,640),16,fa=200)+leaf(70,370,10,1.36)+line("M80 372 C130 460 170 560 206 690",15,"#3F8740")
lamp='<ellipse cx="400" cy="420" rx="520" ry="430" fill="url(#lau)" opacity=".7"/>'+ink("M250 400 H400 L420 900 H230Z","#F3E3CF",9)+ink("M150 900 C150 860 500 860 500 900 V936 C500 966 150 966 150 936Z","#B98E6A",9)+ink("M-60 430 C-60 160 120 20 330 20 C540 20 720 160 720 430 C720 470 -60 470 -60 430Z","url(#lam)",10)+'<path d="M20 330 C50 200 130 110 240 80" stroke="#fff" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M-50 436 C100 462 560 462 710 436" stroke="#F0B25A" stroke-width="10" fill="none" stroke-linecap="round"/>'
C["sleep"]=lamp+G(TL([(510,820),(600,880),(700,870),(760,800),(820,860)],38,28)+A((360,800),(250,880),0,fa=130)+A((520,800),(620,760),0,fa=-10)+A((350,660),(210,690),8,fa=170)+A((530,660),(640,560),0,fa=-60)+lbody(0)+lhead(440,410,4,.9,"shut","tiny",.7),"translate(1046 1030) rotate(180) scale(.9)")+G('<path d="M0 0 h44 l-44 52 h46 M74 -66 h34 l-34 40 h36 M130 -112 h24 l-24 28 h26" fill="none" stroke="#8E6BE8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>',"translate(-20 640)")
C["cheer"]=TL(T1)+lbody()+A((530,690),(556,806),-12,fa=80)+stick(196,690,-8,.8)+A((350,690),(212,716),-10,fa=200)+lhead(440,400,0,1,"dot","flat",.6)+note(790,300,.9,8)
flw="".join(f'<circle cx="{math.cos(a)*26:.1f}" cy="{math.sin(a)*26:.1f}" r="21" fill="#FF9DB5" stroke="{LN}" stroke-width="6"/>' for a in(0,1.26,2.51,3.77,5.03))+f'<circle r="17" fill="#FFD45C" stroke="{LN}" stroke-width="5"/>'
C["thanks"]=TL([(560,560),(660,500),(700,410),(660,330),(590,340),(600,400)],42,34)+ink("M250 820 C240 640 320 520 440 516 C560 520 640 640 630 820Z","url(#mi)")+f'<ellipse cx="390" cy="590" rx="18" ry="12" fill="{DK}" opacity=".6"/><ellipse cx="480" cy="574" rx="14" ry="10" fill="{DK}" opacity=".6"/>'+A((290,780),(120,836),0,fa=170,cut=.2)+A((590,780),(760,836),0,fa=10,cut=.2)+lhead(440,760,0,1,"shut","tiny",.8).replace("scale(1 1)","scale(1.04 .8)")+G(flw,"translate(452 622) rotate(8) scale(1.15)")
ring="".join(f'<circle cx="{440+math.cos(i*math.pi/4)*62:.1f}" cy="{80+math.sin(i*math.pi/4)*62:.1f}" r="15" fill="#8E6BE8" opacity="{.4+.6*i/7:.2f}"/>' for i in range(8))
C["xa"]=TL(T1)+lbody()+AA(112,812,12,fa=90)+ring+lhead(440,420,0,1,"blank","o",.5)
C["xb"]=ink("M-20 20 H900 V900 H-20Z","url(#wal)",9)+ink("M-40 880 H920 V944 H-40Z","#FFFFFF",9)+G(ink(LB,"url(#wal)",6)+lhead(440,400,0,1,"dot","wob",.0,0,1,1),"translate(0 20)")+A((350,700),(270,790),12,fa=120,col="#F9CFDC",pad="#FDEBF1")+A((530,700),(610,790),-12,fa=60,col="#F9CFDC",pad="#FDEBF1")+tear(770,250,.7,-14)+tear(110,300,.5,10)
C["xc"]=ink("M150 330 C150 290 176 270 210 270 H670 C704 270 730 290 730 330 V1020 C730 1060 704 1080 670 1080 H210 C176 1080 150 1060 150 1020Z","#3E3550",10)+'<rect x="182" y="306" width="516" height="736" rx="30" fill="#E7DCFF"/><rect x="220" y="700" width="270" height="70" rx="34" fill="#fff"/><rect x="390" y="800" width="270" height="70" rx="34" fill="#B99CFF"/><rect x="220" y="900" width="200" height="70" rx="34" fill="#fff"/>'+heart(600,660,.4,rot=10)+TL([(540,260),(700,250),(800,180),(810,90),(750,50),(720,100)],42,34)+lhead(440,240,-3,1,"happy","tiny",.9)+A((330,360),(290,500),6,fa=95,cut=0,w0=50)+A((550,360),(590,500),-6,fa=85,cut=0,w0=50)
ck=f'<circle cx="2" cy="4" r="99" fill="{LN}"/><circle r="92" fill="#fff"/><circle r="92" fill="none" stroke="#FFD45C" stroke-width="16"/>'+"".join(line(f"M{math.cos(a)*64:.0f} {math.sin(a)*64:.0f} L{math.cos(a)*72:.0f} {math.sin(a)*72:.0f}",7) for a in(0,1.571,3.142,4.712))+line("M0 0 V-48 M0 0 L34 20",10)+'<path d="M0 0 L0 -70 A70 70 0 0 1 21 -66Z" fill="#FF6F93" opacity=".7"/>'
C["xd"]=TL([(520,820),(630,870),(740,850),(780,770),(740,700)])+lbody()+A((530,690),(560,806),-12,fa=80)+lhead(430,410,-3,1,"happy","hee",.85)+A((350,690),(380,770),16,fa=60)+G(ck,"translate(820 190) rotate(8)")+line("M110 250 l-34 -24 M80 340 h-42",10,"#FFB34D")+line("M700 250 l10 1",1,LN,0)
def spir(x,y,r0,c):
    P=[(x+math.cos(t/6)*(r0*(1-t/92)),y+math.sin(t/6)*(r0*(1-t/92))) for t in range(80)];return line(pp(P),10,c)
C["xe"]=ink("M330 520 C330 480 360 460 400 460 H900 C1010 460 1060 560 1060 680 C1060 800 1010 900 900 900 H400 C350 900 330 870 330 830Z","#F6B4C8",10)+"".join(line(f"M{x} 470 C{x+40} 600 {x+40} 760 {x} 890",16,"#fff",.75) for x in(470,600,730))+f'<ellipse cx="922" cy="682" rx="132" ry="212" fill="#FBD5E0" stroke="{LN}" stroke-width="8"/>'+G(spir(0,0,118,"#E88BA8"),"translate(922 682) scale(1 1.62)")+lhead(330,660,-4,.98,"half","flat",.7)
sn=ink("M-120 60 C-150 20 -150 -40 -120 -60 C-100 -70 -84 -50 -84 -20 C-60 20 60 20 120 50 C130 64 120 74 100 74 H-90 C-104 74 -114 70 -120 60Z","#F4D9A8",8)+line("M-128 -56 l-14 -44 M-104 -62 l4 -46",8)+f'<circle cx="-143" cy="-106" r="10" fill="{LN}"/><circle cx="-99" cy="-114" r="10" fill="{LN}"/><circle cx="22" cy="-30" r="78" fill="{LN}"/><circle cx="20" cy="-34" r="71" fill="#E59A7B"/>'+spir(20,-34,52,"#A85A3E")+tp([(-136,0),(-130,10),(-120,10),(-114,2)],6)
cupp=ink("M-52 -44 H52 C52 20 30 48 0 48 C-30 48 -52 20 -52 -44Z","#fff",8)+ink("M50 -30 C88 -32 86 22 38 24 L42 8 C64 6 64 -14 48 -14Z","#fff",7)+heart(2,8,.16,"#FF7F9C",0)
C["xf"]=TL([(520,820),(640,880),(780,880),(880,820),(950,860)])+A((370,810),(300,890),0,fa=120,w0=84,w1=56,cut=.1)+A((530,810),(620,870),0,fa=20,w0=84,w1=56,cut=.1)+lbody(0)+lhead(440,400,3,1,"left","tiny",.6)+G(cupp,"translate(434 750) scale(1.5)")+A((350,690),(340,776),22,fa=10,fs=.85)+A((530,690),(544,780),-22,fa=170,fs=.85)+G(line("M0 0 c-14 -14 10 -24 0 -40 M28 4 c-14 -14 10 -24 0 -40",7,"#B9A6C9",.9),"translate(420 668)")+G(sn,"translate(60 850) scale(1.05)")
C["xg"]=TL([(520,820),(640,880),(770,880),(880,820),(960,850)])+lbody()+lhead(440,390,0,1,"dot","flat",.6)+G(line("M0 130 V330",20,LN)+line("M0 130 V326",11,"#D9A679")+f'<circle cx="3" cy="5" r="142" fill="{LN}"/><circle r="134" fill="#fff"/><circle r="113" fill="none" stroke="#8EDDB0" stroke-width="12"/><path d="M-58 4 L-16 48 L64 -46" fill="none" stroke="#35B37A" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>',"translate(850 440)")+A((530,690),(836,690),22,fa=-10)+A((350,690),(324,806),12,fa=100)
bat=ink("M-110 -56 H110 C122 -56 130 -48 130 -36 V36 C130 48 122 56 110 56 H-110 C-122 56 -130 48 -130 36 V-36 C-130 -48 -122 -56 -110 -56Z","#fff",9)+ink("M134 -22 H154 V22 H134Z","#fff",8)+'<rect x="-112" y="-38" width="42" height="76" rx="8" fill="#F0455E"/>'
C["xh"]=G(bat,"translate(450 330) rotate(-6)")+line("M300 230 l-20 -30 M610 220 l20 -30",10,"#F0455E")+TL([(760,800),(880,820),(990,800),(1070,840),(1110,810)],38,34)+A((640,790),(700,690),0,fa=-60,cut=.2)+A((660,840),(740,930),0,fa=60,cut=.2)+ink("M420 820 C430 720 560 700 680 716 C790 730 830 780 820 830 C800 880 700 890 600 890 C500 890 420 880 420 820Z","url(#mi)")+f'<ellipse cx="600" cy="770" rx="26" ry="14" fill="{DK}" opacity=".6"/><ellipse cx="690" cy="790" rx="18" ry="10" fill="{DK}" opacity=".6"/><ellipse cx="540" cy="750" rx="15" ry="9" fill="{DK}" opacity=".6"/>'+A((470,830),(520,930),0,fa=70,cut=.2)+A((200,800),(40,860),0,fa=160,cut=.2)+lhead(300,770,0,1,"half","tongue",.25).replace("scale(1 1)","scale(1.06 .74)")
