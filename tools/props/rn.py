import bpy,json,sys,math,base64,os,time
from mathutils import Vector,Matrix,Euler
argv=sys.argv[sys.argv.index('--')+1:]; K=argv[0]; OUT=argv[1]; N=int(argv[2]); FR=[int(x) for x in argv[3].split(',')] if argv[3]!='all' else list(range(N)); RES=int(argv[4]); SPP=int(argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
JW=K in('ring','band','neck','pearl','tennis','ear','hoop','bangle','watch')
GL=K in('shoe','sung')
if GL:
    bpy.ops.import_scene.gltf(filepath=f'/home/claude/haechu/co/pr/{K}.glb'); J={'M':[],'base':[.14 if K=='shoe' else .06,0,0]}
else:
    J=json.load(open(f'/tmp/gl/ex/{K}.json')); bpy.ops.import_scene.gltf(filepath=f'/tmp/gl/ex/{K}.glb')
obs=[o for o in sc.objects if o.type=='MESH']
def img(data,name,srgb=True):
    p=f'/tmp/gl/ex/_{name}.png'; open(p,'wb').write(base64.b64decode(data.split(',')[1])); i=bpy.data.images.load(p); i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; return i
def mk(i):
    d=J['M'][i]; m=bpy.data.materials.new(f'x{K}{i}'); m.use_nodes=True; t=m.node_tree; L=t.links; b=t.nodes['Principled BSDF']; col=(*d['c'],1); I=b.inputs
    uv=t.nodes.new('ShaderNodeTexCoord')
    def tex(im,rx,ry):
        mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(rx,-ry,1); x=t.nodes.new('ShaderNodeTexImage'); x.image=im; L.new(uv.outputs['UV'],mp.inputs[0]); L.new(mp.outputs[0],x.inputs[0]); return x
    I['Base Color'].default_value=col; I['Roughness'].default_value=d['rough']
    if d['map']:
        x=tex(img(d['map'],f'{K}{i}m'),*d['rep']); L.new(x.outputs['Color'],I['Base Color'])
        if d['tr']: L.new(x.outputs['Alpha'],I['Alpha'])
    if d['type']=='metal':
        I['Metallic'].default_value=1; I['Roughness'].default_value=max(.06,d['rough']*.8)
        nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(.05,d['rough']*.85); mr.inputs['To Max'].default_value=d['rough']*1.1; L.new(uv.outputs['Object'],nz.inputs['Vector']); L.new(nz.outputs[0],mr.inputs[0]); L.new(mr.outputs[0],I['Roughness'])
    elif d['type']=='gem':
        o=t.nodes['Material Output']; S=[]
        for c,n in (((1,0,0,1),2.38),((0,1,0,1),2.42),((0,0,1,1),2.46)):
            g=t.nodes.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value=c; g.inputs['IOR'].default_value=n; g.inputs['Roughness'].default_value=0; S.append(g)
        a=t.nodes.new('ShaderNodeAddShader'); a2=t.nodes.new('ShaderNodeAddShader'); L.new(S[0].outputs[0],a.inputs[0]); L.new(S[1].outputs[0],a.inputs[1]); L.new(a.outputs[0],a2.inputs[0]); L.new(S[2].outputs[0],a2.inputs[1]); L.new(a2.outputs[0],o.inputs['Surface'])
    elif d['type']=='glass' and not d['map']:
        liquid=d['op']>.45; I['Transmission Weight'].default_value=1; I['Roughness'].default_value=.02; I['IOR'].default_value=1.34 if liquid else 1.46
        I['Base Color'].default_value=tuple(c**.6 for c in d['c'])+(1,) if liquid else (1,1,1,1)
    else:
        I['Coat Weight'].default_value=min(1,d['cc']*.8); I['Coat Roughness'].default_value=.08
        if K in('burger','pizza','chick','noodle','cake','yog','ice','banana','boba','pearl') and max(d['c'])>.2: I['Subsurface Weight'].default_value=.12; I['Subsurface Radius'].default_value=(.06,.03,.015); I['Subsurface Scale'].default_value=.5
    if d.get('em'):
        x=tex(img(d['em'],f'{K}{i}e'),1,1); L.new(x.outputs['Color'],I['Emission Color']); I['Emission Strength'].default_value=1.0
    if d['type'] in('glass','gem') and not d['map']:
        o=t.nodes['Material Output']; src=o.inputs['Surface'].links[0].from_socket; lp=t.nodes.new('ShaderNodeLightPath'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); k=.93 if d['type']=='gem' or d['op']<.45 else .8; tr.inputs[0].default_value=(k,k,k,1); mx=t.nodes.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); L.new(src,mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs['Surface'])
    if d['bump']:
        x=tex(img(d['bump'][0],f'{K}{i}b',False),d['bump'][1],d['bump'][1]); bm=t.nodes.new('ShaderNodeBump'); bm.inputs['Distance'].default_value=min(.03,d['bump'][2]*1.6); bm.inputs['Strength'].default_value=.6; L.new(x.outputs['Color'],bm.inputs['Height']); L.new(bm.outputs[0],I['Normal'])
    return m
MT={}
if GL:
    from PIL import Image as PI; import numpy as np
    for o in obs:
        for sl in o.material_slots:
            m=sl.material; n=m.name; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs; ty='std'; col=False
            if K=='shoe':
                a=np.array(PI.open('/tmp/gl/x_MaterialsVariantsShoe/baseColor_1.jpg').convert('RGB').resize((1024,1024))).astype(float); mxx=a.max(2); mnn=a.min(2); w=np.clip((mxx-mnn-26)/40,0,1)[...,None]; l=(a@np.array([.3,.59,.11]))/104; g=np.clip(l,0,1.1)[...,None]*np.array([226,224,220]); PI.fromarray(np.clip(a*(1-w)+g*w,0,255).astype('uint8')).save('/tmp/gl/ex/sh_c.png'); PI.fromarray((w[...,0]*255).astype('uint8')).save('/tmp/gl/ex/sh_m.png')
                for nd in m.node_tree.nodes:
                    if nd.type=='TEX_IMAGE' and any(k.to_socket==I['Base Color'] for k in nd.outputs[0].links): nd.image=bpy.data.images.load('/tmp/gl/ex/sh_c.png')
                col='tex'
            else:
                if 'temples' in n: ty='metal'; I['Metallic'].default_value=1; I['Base Color'].default_value=(.87,.88,.9,1); I['Roughness'].default_value=.12
                elif 'lens' in n: I['Base Color'].default_value=(.012,.012,.014,1); I['Roughness'].default_value=.02; I['Coat Weight'].default_value=1
                elif 'nose' in n: I['Transmission Weight'].default_value=1; I['Roughness'].default_value=.05
                else:
                    for k in list(I['Base Color'].links): m.node_tree.links.remove(k)
                    I['Base Color'].default_value=(.01,.01,.012,1); I['Roughness'].default_value=.3
            m['ty']=ty; m['col']=1 if col else 0
for o in ([] if GL else obs):
    i=int(o.data.materials[0].name.split('.')[0][1:]); MT.setdefault(i,None) or MT.__setitem__(i,mk(i)) if MT.get(i) is None else None; o.data.materials[0]=MT[i]; d=J['M'][i]
    MT[i]['ty']=d['type']; MT[i]['col']=1 if d.get('col') else 0
    import bmesh
    if d['type']!='gem':
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(o.data); bm.free()
        try: o.data.normals_split_custom_set([(0,0,0)]*len(o.data.loops))
        except Exception: pass
        o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(42))
    else:
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
        o.data.shade_flat()
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active=obs[0]
piv=bpy.data.objects.new('P',None); sc.collection.objects.link(piv); bpy.context.view_layer.update()
mn=Vector((9,)*3); mx=-mn
for o in obs:
    for c in o.bound_box: w=o.matrix_world@Vector(c); mn=Vector(map(min,mn,w)); mx=Vector(map(max,mx,w))
c=(mn+mx)/2; R=max((mx-mn).z, math.hypot((mx-mn).x,(mx-mn).y)*.98,.01)
for o in obs: mw=o.matrix_world.copy(); o.parent=piv; o.matrix_world=Matrix.Translation(-c)@mw
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.type='ORTHO'; cam.ortho_scale=R*1.08; pit=J['base'][0]; dist=R/2*1.12/math.tan(math.radians(9)); co.location=(0,-dist*math.cos(pit),dist*math.sin(pit)); co.rotation_euler=(math.pi/2-pit,0,0)
def area(loc,sz,pw,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=pw*R*R; l.size=sz*R; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy*R
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=Vector(loc)*R; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-1.6,-1.5,1.7),1.3,42,(1,.97,.93)); area((2,-.7,.7),.5,16,(.94,.97,1),1.8); area((0,.9,2.2),1.8,22); area((-.9,2,.6),.5,18,(1,1,1),1.6)
if JW:
    for q in ((0,-2.2,.5),(1.5,1.5,1.2),(-1.8,.3,-.4),(.6,-1.6,-1.2),(-2,-.5,1)): area(q,.45,13)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; gr=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.radians(90),0); mp.inputs['Location'].default_value=(.5,0,0); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.1,.1,.11,1); cr.color_ramp.elements[1].color=(.85,.86,.88,1); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],gr.inputs[0]); nt.links.new(gr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.8 if JW else .6
if JW:
    lp=nt.nodes.new('ShaderNodeLightPath'); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=3.4; nt.links.new(tc.outputs['Generated'],vo.inputs['Vector']); r2=nt.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.interpolation='CONSTANT'; e=r2.color_ramp.elements; e[0].color=(.06,.06,.07,1); e[0].color=(.02,.02,.03,1); e[1].position=.46; e[1].color=(1.05,1.07,1.12,1); q=e.new(.74); q.color=(3.6,3.6,3.6,1); sp=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(vo.outputs['Color'],sp.inputs[0]); nt.links.new(sp.outputs[0],r2.inputs[0]); mi=nt.nodes.new('ShaderNodeMix'); mi.data_type='RGBA'; nt.links.new(lp.outputs['Is Transmission Ray'],mi.inputs['Factor']); nt.links.new(cr.outputs[0],mi.inputs[6]); nt.links.new(r2.outputs[0],mi.inputs[7]); nt.links.new(mi.outputs[2],bg.inputs[0])
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=14; cy.transmission_bounces=18; cy.transparent_max_bounces=12; cy.glossy_bounces=8; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=6; cy.film_transparent_glass=not JW; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
if JW: cy.max_bounces=40; cy.glossy_bounces=40; cy.transmission_bounces=40; cy.sample_clamp_indirect=0
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=RES; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.62; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.use_persistent_data=True
os.makedirs(OUT,exist_ok=True)
for f in FR:
    piv.rotation_euler=(0,0,J['base'][1]+2*math.pi*f/N); sc.render.filepath=f'{OUT}/{K}_{f:02d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('T',K,f,round(time.time()-t,1),flush=True)

if 'mask' in argv:
    for o in obs:
        for sl in o.material_slots:
            m=sl.material; n='MK'+m.name; q=bpy.data.materials.get(n)
            if not q:
                q=bpy.data.materials.new(n); q.use_nodes=True; t=q.node_tree; out=t.nodes['Material Output']; e=t.nodes.new('ShaderNodeEmission'); v=(1 if m.get('ty')=='metal' else 0, 1 if m.get('ty')=='gem' else 0, 1 if m.get('col') else 0,1); e.inputs[0].default_value=v
                if GL and K=='shoe':
                    x=t.nodes.new('ShaderNodeTexImage'); x.image=bpy.data.images.load('/tmp/gl/ex/sh_m.png'); cb=t.nodes.new('ShaderNodeCombineColor'); t.links.new(x.outputs[0],cb.inputs[2]); t.links.new(cb.outputs[0],e.inputs[0])
                if m.get('ty')=='glass':
                    tr=t.nodes.new('ShaderNodeBsdfTransparent'); t.links.new(tr.outputs[0],out.inputs[0])
                else: t.links.new(e.outputs[0],out.inputs[0])
            sl.material=q
    cy.samples=6; cy.use_denoising=False; cy.use_adaptive_sampling=False; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.render.resolution_x=sc.render.resolution_y=RES//2; sc.render.film_transparent=False; w.use_nodes=True; bg.inputs[1].default_value=0
    sc.render.image_settings.color_mode='RGB'
    for f in FR: piv.rotation_euler=(0,0,J['base'][1]+2*math.pi*f/N); sc.render.filepath=f'{OUT}/{K}_{f:02d}m.png'; bpy.ops.render.render(write_still=True)
