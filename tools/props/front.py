import bpy,bmesh,math,sys,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
a=sys.argv[sys.argv.index('--')+1:]; OUT,RX,SPP=a[0],int(a[1]),int(a[2])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def M(n,c,r=.5,m=0,e=0,coat=0,bump=None):
    x=bpy.data.materials.new(n); x.use_nodes=True; t=x.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat
    if e: b.inputs['Emission Color'].default_value=(1,.97,.93,1); b.inputs['Emission Strength'].default_value=e
    if bump:
        nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=bump[0]; nz.inputs['Detail'].default_value=8; tc=t.nodes.new('ShaderNodeTexCoord'); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value=bump[1]; t.links.new(tc.outputs['Object'],nz.inputs['Vector']); t.links.new(nz.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
        if len(bump)>2:
            r2=t.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.35; r2.color_ramp.elements[1].position=.7; r2.color_ramp.elements[0].color=(*[v*bump[2] for v in c],1); r2.color_ramp.elements[1].color=(*c,1); t.links.new(nz.outputs[0],r2.inputs[0]); t.links.new(r2.outputs[0],b.inputs['Base Color'])
    return x
blk=M('blk',(.02,.02,.022),.42,0,0,0,(160,.0004)); mt=M('mt',(.5,.5,.52),.28,1); rub=M('rub',(.02,.02,.022),.75,0,0,0,(380,.0012)); dark=M('dark',(.03,.03,.033),.3,0,0,.6); paper=M('paper',(.86,.855,.845),.85,0,0,0,(3,.004)); floor=M('floor',(.16,.15,.145),.42,0,0,0,(2.2,.003,.55)); wall=M('wall',(.2,.19,.19),.9,0,0,0,(5,.006,.8)); wood=M('wood',(.34,.2,.11),.55,0,0,0,(7,.002,.6)); glow=M('glow',(.9,.9,.9),.6,0,5.5); scr=M('scr',(.004,.004,.005),.12,0,0,1); red=M('red',(.6,.02,.02),.35)
def fin(o,m,bev=0,seg=4,grp=None):
    o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    o.data.shade_smooth(); 
    if bev: n=o.modifiers.new('n','WEIGHTED_NORMAL')
    else: o.data.set_sharp_from_angle(angle=math.radians(40))
    if grp is not None: grp.append(o)
    return o
def box(p,s,m,bev=0,rot=(0,0,0),g=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False); return fin(o,m,bev,4,g)
def cyl(p,q,r,m,r2=None,g=None,n=40,bev=0):
    p,q=Vector(p),Vector(q); d=q-p; bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(p+q)/2); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); return fin(o,m,bev,3,g)
BG=[]; CM=[]
def stand(x,y,h,legs=.5,g=BG):
    cyl((x,y,.1),(x,y,h*.55),.017,mt,g=g); cyl((x,y,h*.5),(x,y,h),.012,mt,g=g); cyl((x,y,h*.53),(x,y,h*.57),.026,blk,g=g)
    for i in range(3):
        t=i*2.094+.5; cyl((x,y,.62),(x+math.cos(t)*legs,y+math.sin(t)*legs,.02),.01,mt,g=g); cyl((x,y,.22),(x+math.cos(t)*legs*.72,y+math.sin(t)*legs*.72,.19),.007,mt,g=g)
def soft(pos,tar,w,h):
    q=(Vector(tar)-Vector(pos)).to_track_quat('Z','Y'); M4=q.to_matrix().to_4x4(); M4.translation=pos
    def add(vs,fs,m):
        me=bpy.data.meshes.new('s'); me.from_pydata([M4@Vector(v) for v in vs],[],fs); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); o.data.materials.append(m); BG.append(o); return o
    f=[(-w,-h,.0),(w,-h,.0),(w,h,.0),(-w,h,.0)]; rim=[(-w,-h,.07),(w,-h,.07),(w,h,.07),(-w,h,.07)]; b=[(-.09,-.09,-.42),(.09,-.09,-.42),(.09,.09,-.42),(-.09,.09,-.42)]
    add(f,[(0,1,2,3)],glow); add(f+rim,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],blk); add(f+b,[(1,0,4,5),(2,1,5,6),(3,2,6,7),(0,3,7,4),(4,7,6,5)],blk)
    c=M4@Vector((0,0,-.42)); d=M4@Vector((0,0,-.8)); cyl(c,d,.075,dark,g=BG); return d
C=Vector((0,0,0))
def bx(x,y,z,sx,sy,sz,m,b=.004,rot=(0,0,0)): return box(C+Vector((x,y,z)),(sx,sy,sz),m,b,rot,g=CM)
def cy2(x,z,y0,y1,rr,m,r2=None,bev=.0006): return cyl(C+Vector((x,y1,z)),C+Vector((x,y0,z)),rr,m,r2,g=CM,bev=bev,n=56)
body=M('body',(.028,.028,.031),.46,0,0,.12,(420,.00022)); lea=M('lea',(.017,.017,.018),.62,0,0,0,(1500,.0005)); lit=M('lit',(.5,.5,.52),.5); btn=M('btn',(.05,.05,.055),.32,0,0,.3); gold=M('gold',(.75,.5,.2),.25,1)
SW,SH=.0855,.0605; LX=-.0135; LZ=-.0055
bx(0,.03,0,.142,.046,.088,body,.011); bx(0,.0305,-.004,.1435,.044,.062,lea,.01)
bx(0,.034,.043,.128,.04,.012,body,.005); bx(.056,.024,-.004,.032,.056,.084,lea,.013); bx(.0535,.0035,.022,.022,.012,.026,lea,.0055)
# 螢幕
bx(LX,.0042,LZ,SW+.0085,.0075,SH+.0085,body,.0025); bx(LX,.0006,LZ,SW+.005,.0016,SH+.005,scr,.0006)
# 觀景窗
bx(-.006,.03,.056,.05,.052,.024,body,.008); bx(-.006,.0015,.0545,.036,.017,.0225,rub,.0045); bx(-.006,-.0068,.0545,.0235,.004,.0125,scr,.0012); bx(-.006,.034,.0695,.021,.024,.0035,mt,.0005); bx(-.006,.034,.0715,.0145,.026,.0015,dark,.0003)
# 右手邊：轉盤、按鈕、撥桿
cy2(.0525,-.0085,-.0035,.006,.0125,mt); cy2(.0525,-.0085,-.0046,.006,.0108,btn); cy2(.0525,-.0085,-.0052,.006,.0045,body)
for x,z in((.0445,.0135),(.0615,.0125),(.0445,-.0285),(.0605,-.0285)): cy2(x,z,-.0022,.006,.0036,btn)
cy2(-.0575,.0365,-.0012,.008,.0033,btn); cy2(.0365,.0365,-.0012,.008,.0033,btn); cy2(.034,.0265,-.004,.006,.0052,rub,.0044)
# 上面：模式轉盤、快門
def top(x,y,z0,z1,rr,m): return cyl(C+Vector((x,y,z0)),C+Vector((x,y,z1)),rr,m,g=CM,bev=.0007,n=64)
top(.038,.032,.046,.0585,.0108,body); top(.038,.032,.0505,.0565,.0113,mt); top(.038,.032,.0585,.0592,.0092,dark); top(.06,.046,.046,.054,.0078,body); top(.06,.046,.054,.0568,.0056,mt); top(-.047,.032,.046,.0555,.0118,body); top(-.047,.032,.0485,.0535,.0123,mt); top(.0575,.022,.046,.0505,.0035,red)
for x in(-.0715,.0715): cyl(C+Vector((x,.03,.033)),C+Vector((x+math.copysign(.006,x),.03,.033)),.0042,mt,g=CM,bev=.0006)

def lathe(pr,m,n=96,g=CM,x=-.006):
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); R=[]
    for r,y in pr: R.append([bm.verts.new((x+r*math.cos(i/n*2*math.pi),y,r*math.sin(i/n*2*math.pi))) for i in range(n)])
    for i in range(len(R)-1):
        for j in range(n): bm.faces.new((R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-7); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); return fin(o,m,grp=g)
knurl=M('kn',(.02,.02,.022),.7)
lathe([(.0,.05),(.036,.05),(.036,.056),(.0345,.0575),(.0345,.064)],mt)
lathe([(.034,.06),(.0375,.0605),(.0385,.063),(.0385,.082),(.0375,.083),(.0375,.085),(.0405,.0865)],body)
for i in range(16): lathe([(.0405,.0865+i*.0016),(.0417,.0869+i*.0016),(.0417,.0877+i*.0016),(.0405,.0881+i*.0016)],knurl)
lathe([(.0405,.1121),(.041,.113),(.041,.1225),(.0425,.124),(.0425,.1262)],body); lathe([(.0427,.1262),(.0427,.1278)],red)
for i in range(18): lathe([(.0425,.1285+i*.0016),(.0437,.1289+i*.0016),(.0437,.1297+i*.0016),(.0425,.1301+i*.0016)],knurl)
lathe([(.0425,.1573),(.0435,.1585),(.0435,.1685),(.0428,.1695),(.0412,.1695),(.0410,.1690),(.0408,.1600),(.0395,.1595),(.0392,.1590),(.0380,.1540),(.0362,.1535),(.0360,.1530),(.0345,.1470),(.0325,.1465)],body)
# 鏡片：外層鍍膜，裡面一層一層的環
gl=M('gl',(.9,.9,.95),.005); b=gl.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.5; b.inputs['Thin Film Thickness'].default_value=330; b.inputs['Thin Film IOR'].default_value=1.9
g2=M('g2',(.006,.006,.012),.02); b=g2.node_tree.nodes['Principled BSDF']; b.inputs['Thin Film Thickness'].default_value=420; b.inputs['Thin Film IOR'].default_value=2.2; b.inputs['IOR'].default_value=1.8
def dome(r,y,h,m): lathe([(max(r*math.sin(t),1e-9),y+h*math.cos(t)) for t in [i/20*math.pi/2 for i in range(21)]],m)
dome(.0358,.1512,.0085,g2)
for i,(r,y) in enumerate(((.0325,.1465),(.0285,.138),(.024,.13))): lathe([(r,y),(r-.0005,y-.008),(r-.004,y-.0085)],dark)
# 機身正面
bx(.056,.062,-.006,.03,.03,.078,lea,.0125); cy2(-.044,.03,.05,.0565,.0046,scr); bx(-.006,.0575,.058,.034,.004,.014,body,.002); cy2(.03,-.022,.05,.0575,.0052,btn); bx(0,.0528,-.004,.139,.002,.06,lea,.0008)
# 快拆板、雲台、腳架
bx(0,.032,-.0485,.062,.05,.008,mt,.0015); bx(0,.032,-.0565,.072,.056,.009,body,.0025); cyl(C+Vector((.036,.032,-.0565)),C+Vector((.062,.032,-.0565)),.0085,rub,g=CM,bev=.0015)
cyl(C+Vector((0,.032,-.061)),C+Vector((0,.032,-.074)),.019,dark,g=CM,bev=.002); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0205,segments=56,ring_count=32,location=C+Vector((0,.032,-.084))); fin(bpy.context.object,mt,grp=CM)
cyl(C+Vector((0,.032,-.089)),C+Vector((0,.032,-.135)),.0265,body,g=CM,bev=.003); cyl(C+Vector((0,.032,-.1235)),C+Vector((0,.032,-.1275)),.0272,gold,g=CM,bev=.0004); cyl(C+Vector((-.024,.03,-.108)),C+Vector((-.052,.02,-.11)),.0085,rub,.0105,g=CM,bev=.0015)
cyl(C+Vector((0,.032,-.135)),C+Vector((0,.032,-.147)),.033,mt,g=CM,bev=.002); cyl(C+Vector((0,.032,-.147)),C+Vector((0,.032,-.5)),.0135,mt,g=CM); cyl(C+Vector((0,.032,-.16)),C+Vector((0,.032,-.2)),.037,body,g=CM,bev=.005)
for t in(-.12,math.pi+.12,math.pi*1.5):
    u=Vector((math.cos(t),math.sin(t),0)); p=C+Vector((0,.032,-.178))+u*.026; q=C+Vector((0,.032,-1.25))+u*.34; cyl(p,p+(q-p)*.45,.0155,body,g=CM); cyl(p+(q-p)*.42,q,.0115,mt,g=CM); cyl(p-(q-p).normalized()*.012,p+(q-p)*.045,.021,mt,g=CM,bev=.003); cyl(p+(q-p)*.41,p+(q-p)*.45,.0195,rub,g=CM,bev=.002)

# 相機轉過來正對著你
from mathutils import Matrix
CX=Vector((0,.70,1.325)); T=Matrix.Translation(CX)@Matrix.Rotation(math.pi,4,'Z')@Matrix.Scale(1.12,4)
bpy.context.view_layer.update()
for o in CM: o.matrix_world=T@o.matrix_world
# 房間
box((0,4,-.02),(12,14,.04),floor,g=BG); box((0,5.6,2.2),(12,.1,5.6),wall,g=BG); box((-3.4,2,2.2),(.1,9,5.6),wall,g=BG); box((3.4,2,2.2),(.1,9,5.6),wall,g=BG); box((0,-.1,.004),(2.72,4.2,.006),paper,g=BG)
d=soft((-.74,2.55,1.68),(.1,0,1.35),.27,.38); stand(d.x,d.y,d.z,.5); d=soft((.80,2.5,1.60),(-.1,0,1.35),.25,.42); stand(d.x,d.y,d.z,.5)
# 後面：板凳、木箱、捲起來的背景紙、燈架
box((.55,4.6,.2),(.55,.36,.4),wood,.01,(0,0,.3),g=BG); box((.5,4.62,.5),(.42,.3,.2),wood,.01,(0,0,.1),g=BG)
for i,(x,c) in enumerate(((-1.75,(.55,.3,.33)),(-1.6,(.3,.4,.5)),(-1.44,(.62,.55,.42)),(-1.3,(.75,.74,.72)))): cyl((x,5.4,.02),(x+.03,5.5,2.75),.055,M('r%d'%i,c,.8),g=BG)
# 看畫面的螢幕（直的）
MC=Vector((0,.60,1.062)); MW,MH=.1985,.262; tl=0
def mb(x,y,z,sx,sy,sz,m,b): 
    p=Vector((x,y,z)); p.rotate(__import__('mathutils').Euler((tl,0,0))); return box(MC+p,(sx,sy,sz),m,b,(tl,0,0),CM)
mb(0,.011,0,MW+.016,.018,MH+.016,M('bz',(.03,.03,.033),.38),.0045); mb(0,.0015,0,MW+.0035,.002,MH+.0035,scr,.0008); mb(0,.03,0,.1,.03,.12,body,.01)
cyl(MC+Vector((0,.05,0)),MC+Vector((0,.05,-1.05)),.0125,mt,g=CM)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.lens_unit='FOV'; cam.angle=math.radians(61); co.location=(0,0,1.345); co.rotation_euler=(math.pi/2,0,0); cam.shift_y=-.235; cam.clip_start=.01; cam.dof.use_dof=True; cam.dof.focus_distance=.58; cam.dof.aperture_fstop=9
def area(p,t,s,e,c=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; l.color=c
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
# 從你背後的白布反射回去的光（鏡頭上的反光就是它）
area((0,-1.3,1.9),(0,.7,1.3),1.9,26,(1,.985,.97),1.5); area((-.9,-.1,1.7),(0,.7,1.2),.35,5,(1,.93,.86)); area((.8,.1,1.75),(0,.7,1.2),.3,5,(.86,.92,1)); area((0,3.2,3.6),(0,4.6,.6),1.5,70,(1,.9,.78)); area((0,1.5,2.5),(0,.7,1.3),.5,12)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.03,.03,.035,1)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=8; cy.sample_clamp_indirect=4; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
sc.render.resolution_x=RX; sc.render.resolution_y=RX*2; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.25
bpy.context.view_layer.update(); pr=lambda v:(round(world_to_camera_view(sc,co,v).x,5),round(1-world_to_camera_view(sc,co,v).y,5))
def mp(x,z): 
    p=Vector((x,.0005,z)); p.rotate(__import__('mathutils').Euler((tl,0,0))); return pr(MC+p)
J={'q':[mp(-MW/2,MH/2),mp(MW/2,MH/2),mp(MW/2,-MH/2),mp(-MW/2,-MH/2)],'lens':pr(Vector((0,.55,1.325)))}; json.dump(J,open(OUT+'.json','w')); print('lcd',J)
sc.render.filepath=OUT+'.png'; bpy.ops.render.render(write_still=True)
