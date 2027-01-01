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
def lathe(pr,m,n=96,g=CM,x=-.006):
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); R=[]
    for r,y in pr: R.append([bm.verts.new((x+r*math.cos(i/n*2*math.pi),y,r*math.sin(i/n*2*math.pi))) for i in range(n)])
    for i in range(len(R)-1):
        for j in range(n): bm.faces.new((R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-7); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); return fin(o,m,grp=g)
# 相機轉過來正對著你
from mathutils import Matrix
CX=Vector((0,.70,1.325)); T=Matrix.Translation(CX)@Matrix.Rotation(math.pi,4,'Z')@Matrix.Scale(1.12,4)
bpy.context.view_layer.update()
for o in CM: o.matrix_world=T@o.matrix_world
# 房間
box((0,4,-.02),(12,14,.04),floor,g=BG); box((0,5.6,2.2),(12,.1,5.6),wall,g=BG); box((-3.4,2,2.2),(.1,9,5.6),wall,g=BG); box((3.4,2,2.2),(.1,9,5.6),wall,g=BG); box((0,-.1,.004),(2.72,4.2,.006),paper,g=BG)
d=soft((-.95,2.9,1.95),(-.6,0,1.4),.3,.42); stand(d.x,d.y,d.z,.5); # 後面：板凳、木箱、捲起來的背景紙、燈架
box((.55,4.6,.2),(.55,.36,.4),wood,.01,(0,0,.3),g=BG); box((.5,4.62,.5),(.42,.3,.2),wood,.01,(0,0,.1),g=BG)
for i,(x,c) in enumerate(((-1.75,(.55,.3,.33)),(-1.6,(.3,.4,.5)),(-1.44,(.62,.55,.42)),(-1.3,(.75,.74,.72)))): cyl((x,5.4,.02),(x+.03,5.5,2.75),.055,M('r%d'%i,c,.8),g=BG)
# 看畫面的螢幕（直的）
MC=Vector((0,.60,1.30)); MW,MH=.264,.3485; tl=0
def mb(x,y,z,sx,sy,sz,m,b): 
    p=Vector((x,y,z)); p.rotate(__import__('mathutils').Euler((tl,0,0))); return box(MC+p,(sx,sy,sz),m,b,(tl,0,0),CM)
mb(0,.011,0,MW+.016,.018,MH+.016,M('bz',(.03,.03,.033),.38),.0045); mb(0,.0015,0,MW+.0035,.002,MH+.0035,scr,.0008); mb(0,.03,0,.1,.03,.12,body,.01)
cyl(MC+Vector((0,.045,0)),MC+Vector((0,.045,-.262)),.02,mt,g=CM); box(MC+Vector((0,.045,-.258)),(.2,.14,.008),body,.002,g=CM); box(MC+Vector((0,.12,-.275)),(.9,.5,.025),M('tb',(.05,.045,.042),.5),.004,g=CM); box(MC+Vector((.0,-.07,-.259)),(.27,.085,.006),body,.003,g=CM)
for r in range(4):
    for c in range(14): box(MC+Vector((-.1235+c*.019,-.098+r*.0185,-.2545)),(.0155,.0155,.004),btn,.0015,g=CM)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.lens_unit='FOV'; cam.angle=math.radians(61); co.location=(0,0,1.345); co.rotation_euler=(math.pi/2,0,0); cam.shift_y=-.05; cam.clip_start=.01; cam.dof.use_dof=True; cam.dof.focus_distance=.58; cam.dof.aperture_fstop=9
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
J={'q':[mp(-MW/2,MH/2),mp(MW/2,MH/2),mp(MW/2,-MH/2),mp(-MW/2,-MH/2)],'lens':0}; json.dump(J,open(OUT+'.json','w')); print('lcd',J)
sc.render.filepath=OUT+'.png'; bpy.ops.render.render(write_still=True)
