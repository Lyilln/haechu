import math
LN="#5A3830"
def bez(p,t):
    (x0,y0),(x1,y1),(x2,y2),(x3,y3)=p;u=1-t
    return (u**3*x0+3*u*u*t*x1+3*u*t*t*x2+t**3*x3, u**3*y0+3*u*u*t*y1+3*u*t*t*y2+t**3*y3, 3*u*u*(x1-x0)+6*u*t*(x2-x1)+3*t*t*(x3-x2), 3*u*u*(y1-y0)+6*u*t*(y2-y1)+3*t*t*(y3-y2))
def tp(pts,w,col=LN):
    A=[];B=[];N=26
    for i in range(N+1):
        t=i/N;x,y,dx,dy=bez(pts,t);l=(dx*dx+dy*dy)**.5 or 1;h=w/2*(.28+.72*(4*t*(1-t))**.6);A.append((x-dy/l*h,y+dx/l*h));B.append((x+dy/l*h,y-dx/l*h))
    return f'<path d="M'+" L".join(f"{x:.1f} {y:.1f}" for x,y in A+B[::-1])+f'Z" fill="{col}"/>'
def ink(d,fill,w=9): return f'<path d="{d}" fill="{LN}" stroke="{LN}" stroke-width="{w}" stroke-linejoin="round" transform="translate(2.5 3.5)"/><path d="{d}" fill="{fill}" stroke="{LN}" stroke-width="{w*.62}" stroke-linejoin="round" stroke-linecap="round"/>'
def line(d,w=8,c=LN,op=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>'
def spl(P,n=14):   # 平滑曲線
    Q=[P[0]]+list(P)+[P[-1]];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o+[tuple(P[-1])]
pp=lambda L:"M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in L)
def limb(P,w,fill="#FFF6E9",cut=.0,tip=None,tipcol=None,toes=0,ow=6.5):
    """手、尾巴：cut＝跟身體接的那一端不畫線；tip＝末端換色的比例；toes＝肉球那端的爪縫"""
    L=spl(P);k=int(len(L)*cut);D=L[k:];x,y=L[-1];r=w/2+ow
    s=f'<path d="{pp(D)}" fill="none" stroke="{LN}" stroke-width="{w+ow*2}" stroke-linejoin="round" stroke-linecap="{"butt" if cut else "round"}"/><circle cx="{x+1.500:.1f}" cy="{y+2:.1f}" r="{r}" fill="{LN}"/><path d="{pp(L)}" fill="none" stroke="{fill}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    if tip: s+=f'<path d="{pp(L[int(len(L)*(1-tip)):])}" fill="none" stroke="{tipcol}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    if toes:
        x1,y1=L[-4];a=math.atan2(y-y1,x-x1)
        for q in(-.3,.3):
            c=(x+math.cos(a+q*1.9)*w*.46,y+math.sin(a+q*1.9)*w*.46);e=(x+math.cos(a+q*2.2)*w*.12,y+math.sin(a+q*2.2)*w*.12);s+=line(f"M{c[0]:.1f} {c[1]:.1f} L{e[0]:.1f} {e[1]:.1f}",5.5)
    return s
HEAD="M196 420 C186 318 262 226 424 218 C590 210 690 300 694 418 C698 540 596 610 446 612 C330 614 262 590 226 548 C206 540 192 520 198 498 C190 474 194 448 196 420Z"
HEADS="M196 420 L166 396 L196 380 L176 340 L214 334 L206 292 L250 292 L256 250 L300 258 L322 222 L358 242 L392 206 L424 232 L462 204 L492 234 L536 216 L556 250 L604 244 L612 284 L654 292 L652 332 L692 346 L678 384 L716 410 L690 436 L716 470 L678 484 L684 520 C640 590 560 612 446 612 C340 612 250 590 214 540 L222 506 L178 496 L200 462 L160 446Z"
EARL="M232 318 C214 232 218 156 246 128 C290 138 350 186 384 238 C330 246 272 276 232 318Z"
EARR="M520 232 C552 176 606 126 652 116 C682 150 692 236 676 322 C636 272 580 240 520 232Z"
BODY="M330 570 C270 640 236 742 246 836 C250 890 300 910 440 910 C580 910 648 896 654 840 C664 742 634 640 566 570Z"
DEFS=f'''<defs><linearGradient id="fur" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#FFFDF7"/><stop offset=".6" stop-color="#FFF5E6"/><stop offset="1" stop-color="#F8E3CD"/></linearGradient>
<linearGradient id="org" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#FFC27E"/><stop offset="1" stop-color="#F29C55"/></linearGradient>
<radialGradient id="ht" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="#FFA9BE"/><stop offset=".5" stop-color="#FF6F93"/><stop offset="1" stop-color="#E4456F"/></radialGradient>
<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B4A1E"/><stop offset=".55" stop-color="#C98A2E"/><stop offset="1" stop-color="#FFD775"/></linearGradient>
<radialGradient id="glo" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F0E3FF"/><stop offset="1" stop-color="#C9A6FF"/></radialGradient><radialGradient id="aura"><stop offset="0" stop-color="#C79BFF" stop-opacity=".75"/><stop offset="1" stop-color="#C79BFF" stop-opacity="0"/></radialGradient>
<linearGradient id="cus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B6F7"/><stop offset="1" stop-color="#9C83E0"/></linearGradient><linearGradient id="tear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6F0FF"/><stop offset="1" stop-color="#6FBDF2"/></linearGradient>
<filter id="b6"><feGaussianBlur stdDeviation="6"/></filter><filter id="b14"><feGaussianBlur stdDeviation="14"/></filter><filter id="b24"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="hand" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="cut" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="17" result="d"/><feGaussianBlur in="d" stdDeviation="4"/><feComponentTransfer result="s"><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="s" operator="in" result="w"/><feGaussianBlur in="s" stdDeviation="9"/><feOffset dy="8"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .15 0 0 0 0 .2 0 0 0 .22 0" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="cH"><path d="{HEAD}"/></clipPath><clipPath id="cHS"><path d="{HEADS}"/></clipPath><clipPath id="cB"><path d="{BODY}"/></clipPath>
<clipPath id="e1"><path d="M262 440 C288 420 330 420 352 438 C360 486 340 524 306 524 C272 524 256 486 262 440Z"/></clipPath><clipPath id="e2"><path d="M446 434 C474 412 524 412 550 434 C560 486 536 528 498 528 C460 528 440 486 446 434Z"/></clipPath></defs>'''
def G(s,t): return f'<g transform="{t}">{s}</g>'
def svg(s): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 1300 1300" width="1300" height="1300">{DEFS}<g filter="url(#cut)"><g filter="url(#hand)">{s}</g></g></svg>'
# ---- 道具 ----
def heart(x,y,s=1,f="url(#ht)",w=9,rot=0): return G(ink("M0 92 C-68 46 -122 -4 -118 -66 C-114 -118 -48 -130 -12 -80 C14 -136 84 -136 94 -82 C104 -16 56 44 0 92Z",f,w)+'<path d="M-92 -60 C-88 -94 -60 -104 -36 -92 C-56 -86 -74 -72 -78 -44 C-80 -30 -94 -38 -92 -60Z" fill="#fff" opacity=".8"/>',f"translate({x} {y}) rotate({rot}) scale({s})")
def stick(x,y,rot=0,s=1): return G(f'<circle cx="0" cy="-120" r="150" fill="url(#aura)"/>'+ink("M-17 -58 L17 -58 L13 96 C12 108 -12 108 -13 96Z","#FFFFFF",8)+ink("M-27 -72 H27 V-50 H-27Z","#E9B7D8",7)+ink("M0 -192 C44 -192 70 -162 70 -128 C70 -92 44 -70 0 -70 C-44 -70 -70 -92 -70 -128 C-70 -162 -44 -192 0 -192Z","url(#glo)",8)+'<path d="M0 -164 L10 -139 L37 -137 L16 -119 L23 -93 L0 -108 L-23 -93 L-16 -119 L-37 -137 L-10 -139Z" fill="#fff" stroke="#A874F5" stroke-width="5" stroke-linejoin="round"/><path d="M-48 -150 C-42 -166 -30 -174 -18 -178" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>',f"translate({x} {y}) rotate({rot}) scale({s})")
def tear(x,y,s=1,rot=0): return G(ink("M0 -40 C18 -12 28 4 28 20 C28 38 16 48 0 48 C-16 48 -28 38 -28 20 C-28 4 -18 -12 0 -40Z","url(#tear)",7)+'<path d="M-12 14 C-12 26 -8 32 0 35" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>',f"translate({x} {y}) rotate({rot}) scale({s})")
def puff(x,y,s=1): return G(ink("M-34 20 C-58 20 -60 -10 -38 -14 C-38 -42 0 -48 10 -26 C34 -40 56 -16 42 2 C50 22 28 30 14 22 C0 32 -22 32 -34 20Z","#FFFFFF",7),f"translate({x} {y}) scale({s})")
def spark(x,y,r,c="#FFC94D"): return f'<path d="M{x} {y-r} Q{x+r*.16} {y-r*.16} {x+r} {y} Q{x+r*.16} {y+r*.16} {x} {y+r} Q{x-r*.16} {y+r*.16} {x-r} {y} Q{x-r*.16} {y-r*.16} {x} {y-r}Z" fill="{c}" stroke="{LN}" stroke-width="5" stroke-linejoin="round"/>'
def note(x,y,s=1,rot=0,c="#8E6BE8"): return G(f'<path d="M0 0 V-62 L34 -72 V-12" fill="none" stroke="{c}" stroke-width="9" stroke-linejoin="round"/><ellipse cx="-10" cy="2" rx="14" ry="10" fill="{c}"/><ellipse cx="24" cy="-9" rx="14" ry="10" fill="{c}"/>',f"translate({x} {y}) rotate({rot}) scale({s})")
