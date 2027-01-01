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
box((0,2,-.02),(9,11,.04),floor,g=BG); box((0,4.2,2.2),(14,.1,11),wall,g=BG); box((-3.3,1,2.2),(.1,8,11),wall,g=BG); box((3.3,1,2.2),(.1,8,11),wall,g=BG)
# 白背景紙：從橫桿垂下來，弧形接到地上
prof=[(1.9,3.02)]+[(1.9,3-i*.1) for i in range(1,23)]; R=.75
prof=[(1.9,3.02-i*.11) for i in range(21)]+[(1.9-R*(1-math.cos(t)),.012+R*(1-math.sin(t))) for t in [i/16*math.pi/2 for i in range(17)]]+[(1.15-i*.12,.012) for i in range(1,22)]
me=bpy.data.meshes.new('pp'); bm=bmesh.new(); W=1.36; rows=[]
for k,(y,z) in enumerate(prof): rows.append([bm.verts.new((x/20*2*W-W,y+.006*math.sin(x*.9+k*.2)*(1 if z>.8 else 0),z)) for x in range(21)])
for i in range(len(rows)-1):
    for j in range(20): bm.faces.new((rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]))
bm.to_mesh(me); P=bpy.data.objects.new('pp',me); sc.collection.objects.link(P); fin(P,paper,grp=BG)
cyl((-1.62,1.93,3.07),(1.62,1.93,3.07),.045,paper,g=BG); cyl((-1.75,1.93,3.07),(1.75,1.93,3.07),.017,mt,g=BG)
def stand(x,y,h,legs=.5,g=BG):
    cyl((x,y,.1),(x,y,h*.55),.017,mt,g=g); cyl((x,y,h*.5),(x,y,h),.012,mt,g=g); cyl((x,y,h*.53),(x,y,h*.57),.026,blk,g=g)
    for i in range(3):
        t=i*2.094+.5; cyl((x,y,.62),(x+math.cos(t)*legs,y+math.sin(t)*legs,.02),.01,mt,g=g); cyl((x,y,.22),(x+math.cos(t)*legs*.72,y+math.sin(t)*legs*.72,.19),.007,mt,g=g)
stand(-1.7,1.93,3.12,.42); stand(1.7,1.93,3.12,.42)
for x in(-1.7,1.7): box((x,1.93,3.07),(.07,.09,.09),blk,.01,g=BG)
# 沙包
for x in(-1.7,1.7):
    o=box((x+.02,1.88,.13),(.34,.2,.14),blk,.06,g=BG)
# 柔光箱
def soft(pos,tar,w,h):
    q=(Vector(tar)-Vector(pos)).to_track_quat('Z','Y'); M4=q.to_matrix().to_4x4(); M4.translation=pos
    def add(vs,fs,m):
        me=bpy.data.meshes.new('s'); me.from_pydata([M4@Vector(v) for v in vs],[],fs); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); o.data.materials.append(m); BG.append(o); return o
    f=[(-w,-h,.0),(w,-h,.0),(w,h,.0),(-w,h,.0)]; rim=[(-w,-h,.07),(w,-h,.07),(w,h,.07),(-w,h,.07)]; b=[(-.09,-.09,-.42),(.09,-.09,-.42),(.09,.09,-.42),(-.09,.09,-.42)]
    add(f,[(0,1,2,3)],glow); add(f+rim,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],blk); add(f+b,[(1,0,4,5),(2,1,5,6),(3,2,6,7),(0,3,7,4),(4,7,6,5)],blk)
    c=M4@Vector((0,0,-.42)); d=M4@Vector((0,0,-.8)); cyl(c,d,.075,dark,g=BG); return d
cu=bpy.data.curves.new('w','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.008; s=cu.splines.new('BEZIER'); pts=[(-1.9,.6,.01),(-1.5,-.4,.01),(-2.2,-1,.01),(-1.2,-1.6,.01)]; s.bezier_points.add(3)
for p,v in zip(s.bezier_points,pts): p.co=v; p.handle_left_type=p.handle_right_type='AUTO'
o=bpy.data.objects.new('w',cu); sc.collection.objects.link(o); cu.materials.append(blk); BG.append(o)
# 眼前這台相機（從後面看）：機身寬 .142、螢幕 .0855 x .0605
C=Vector((0,-3.3,1.27))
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
# 鏡頭（從機身後面露出來一圈）
cyl(C+Vector((-.006,.055,0)),C+Vector((-.006,.16,0)),.041,dark,.043,g=CM,bev=.002); cyl(C+Vector((-.006,.16,0)),C+Vector((-.006,.2,0)),.046,blk,.058,g=CM,bev=.001)
# 快拆板、雲台、腳架
bx(0,.032,-.0485,.062,.05,.008,mt,.0015); bx(0,.032,-.0565,.072,.056,.009,body,.0025); cyl(C+Vector((.036,.032,-.0565)),C+Vector((.062,.032,-.0565)),.0085,rub,g=CM,bev=.0015)
cyl(C+Vector((0,.032,-.061)),C+Vector((0,.032,-.074)),.019,dark,g=CM,bev=.002); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0205,segments=56,ring_count=32,location=C+Vector((0,.032,-.084))); fin(bpy.context.object,mt,grp=CM)
cyl(C+Vector((0,.032,-.089)),C+Vector((0,.032,-.135)),.0265,body,g=CM,bev=.003); cyl(C+Vector((0,.032,-.1235)),C+Vector((0,.032,-.1275)),.0272,gold,g=CM,bev=.0004); cyl(C+Vector((-.024,.03,-.108)),C+Vector((-.052,.02,-.11)),.0085,rub,.0105,g=CM,bev=.0015)
cyl(C+Vector((0,.032,-.135)),C+Vector((0,.032,-.147)),.033,mt,g=CM,bev=.002); cyl(C+Vector((0,.032,-.147)),C+Vector((0,.032,-.5)),.0135,mt,g=CM); cyl(C+Vector((0,.032,-.16)),C+Vector((0,.032,-.2)),.037,body,g=CM,bev=.005)
for t in(math.pi*1.5-.95,math.pi*1.5+.95,math.pi/2):
    u=Vector((math.cos(t),math.sin(t),0)); p=C+Vector((0,.032,-.178))+u*.026; q=C+Vector((0,.032,-1.25))+u*.46; cyl(p,p+(q-p)*.45,.0155,body,g=CM); cyl(p+(q-p)*.42,q,.0115,mt,g=CM); cyl(p-(q-p).normalized()*.012,p+(q-p)*.045,.021,mt,g=CM,bev=.003); cyl(p+(q-p)*.41,p+(q-p)*.45,.0195,rub,g=CM,bev=.002)
# 鏡頭：眼睛的位置
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.lens_unit='FOV'; cam.angle=math.radians(61); co.location=(0,-3.3-.27,1.385); co.rotation_euler=(math.pi/2,0,0); cam.shift_y=-.1; cam.clip_start=.01
cam.dof.use_dof=False; cam.dof.focus_distance=2.2; cam.dof.aperture_fstop=11
def area(p,t,s,e,c=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; l.color=c
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
area((-1.25,.2,2.2),(.1,1.5,1.2),.7,95,(1,.97,.93),1.1); area((1.35,.42,2.02),(0,1.4,1.2),.6,62,(1,.97,.94),1.2); area((0,.9,3.9),(0,1.5,0),2,60)
area((-.75,-4.0,1.75),(0,-3.3,1.25),.5,5,(1,.95,.9)); area((.7,-3.75,1.7),(0,-3.3,1.25),.3,3,(.85,.9,1)); area((0,-3.25,2.0),(0,-3.3,1.2),.6,7); area((-.5,-3.1,1.4),(0,-3.3,1.25),.25,3); area((.5,-3.1,1.4),(0,-3.3,1.25),.25,3)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.035,.035,.04,1)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=8; cy.sample_clamp_indirect=4; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
sc.render.resolution_x=RX; sc.render.resolution_y=RX*2; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35; sc.render.image_settings.color_mode='RGBA'
bpy.context.view_layer.update(); pr=lambda v:(round(world_to_camera_view(sc,co,v).x,5),round(1-world_to_camera_view(sc,co,v).y,5)); J={'lcd':[pr(C+Vector((LX-SW/2,-.0003,LZ+SH/2))),pr(C+Vector((LX+SW/2,-.0003,LZ-SH/2)))],'paper':[pr(Vector((-W,1.9,3))),pr(Vector((W,1.9,.8)))],'foot':pr(Vector((0,1.0,.01))),'head':pr(Vector((0,1.0,1.68)))}; json.dump(J,open(OUT+'.json','w')); print(J)
for o in CM: o.hide_render=True
sc.render.filepath=OUT+'_bg.png'; bpy.ops.render.render(write_still=True)
# 紙的遮罩
if len(a)>3:
    mats={}
    for o in BG:
        o.data.materials[0]=M('e1',(1,1,1)) if False else o.data.materials[0]
    wm=M('wm',(0,0,0)); wm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1); wm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1; km=M('km',(0,0,0),1); old=[(o,o.data.materials[0]) for o in BG]
    for o in BG: o.data.materials[0]=wm if o.name.startswith('pp') or o.data.materials[0].name=='paper' else km
    hid=[x for x in sc.objects if x.type=='LIGHT']
    for x in hid: x.hide_render=True
    w.node_tree.nodes['Background'].inputs[1].default_value=0; vt=sc.view_settings.view_transform; ex=sc.view_settings.exposure; lk=sc.view_settings.look; sc.view_settings.look='None'; sc.view_settings.view_transform='Raw'; sc.view_settings.exposure=0; cy.samples=8; cy.max_bounces=0
    sc.render.filepath=OUT+'_mask.png'; bpy.ops.render.render(write_still=True)
    for o,m in old: o.data.materials[0]=m
    for x in hid: x.hide_render=False
    w.node_tree.nodes['Background'].inputs[1].default_value=1; sc.view_settings.view_transform=vt; sc.view_settings.look=lk; sc.view_settings.exposure=ex; cy.samples=SPP; cy.max_bounces=8
