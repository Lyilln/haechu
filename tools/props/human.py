import json,numpy as np,bpy,math
D='/tmp/mh/'; P=D+'p1/package/public/data/'
def nrm(v): return v/np.linalg.norm(v)
def rotm(ax,a):
    ax=nrm(np.array(ax,float)); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def r2r(a,b):
    a,b=nrm(a),nrm(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-9 else rotm(c,math.atan2(s,a@b))
def frame(d,n): d=nrm(d); n=nrm(n-(n@d)*d); return np.stack([d,n,np.cross(d,n)],1)
conv=lambda V: np.stack([V[:,0],-V[:,2],V[:,1]],1)/10
V=[];UV=[];F=[];FU=[];g=''
for l in open(D+'base.obj'):
    if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[:3]=='vt ': UV.append([float(x) for x in l.split()[1:3]])
    elif l[:2]=='g ': g=l.split()[1]
    elif l[:2]=='f ' and g=='body': q=[x.split('/') for x in l.split()[1:]]; F.append([int(x[0])-1 for x in q]); FU.append([int(x[1])-1 for x in q])
V=np.array(V)
def target(f,w):
    for l in open(D+f):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
def build(tg=(('asian-male-young.target',1),('universal-male-young-averagemuscle-averageweight.target',1)),pose=None,cloth=('male_casualsuit01','shoes03'),hair='short01',skin='young_asian_male/textures/young_lightskinned_male_diffuse3.png',tint=(.16,.16,.17),mk=None,coll=None):
    for f,w in tg: target(f,w)
    B=conv(V); sk=json.load(open(D+'default.mhskel')); W=json.load(open(D+'default_weights.mhw'))['weights']; J={k:B[v].mean(0) for k,v in sk['joints'].items()}; bones=sk['bones']; names=list(bones)
    order=[]; 
    while len(order)<len(names):
        for n in names:
            if n not in order and (not bones[n]['parent'] or bones[n]['parent'] in order): order.append(n)
    H={n:J[bones[n]['head']] for n in names}; T={n:J[bones[n]['tail']] for n in names}; z0=B[[i for f in F for i in f]][:,2].min()
    idx={n:i for i,n in enumerate(names)}; WM=np.zeros((len(B),len(names)))
    for n,L in W.items():
        for i,w in L: WM[i,idx[n]]+=w
    s=WM.sum(1,keepdims=True); WM=np.where(s>0,WM/np.maximum(s,1e-9),0); WM[s[:,0]==0,idx['head']]=1
    G=pose(H,T,bones,order) ; M=np.stack([G[n] for n in names])
    skinf=lambda X,w: np.einsum('vb,bij,vj->vi',w,M[:,:3,:4],np.c_[X,np.ones(len(X))])
    out=[]
    def mesh(name,X,faces,uvs,fuv,mat,sub=1):
        me=bpy.data.meshes.new(name); me.from_pydata(X.tolist(),[],faces); u=me.uv_layers.new(); k=0; fl=[i for f in fuv for i in f]; u.data.foreach_set('uv',np.array([uvs[i] for i in fl],float).ravel()); me.shade_smooth(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
        if sub: m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=sub
        out.append(o); return o
    def mat(name,img,r,tint=None,alpha=False,normal=None,sss=0):
        m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=r; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(img); o=i.outputs['Color']
        if tint: x=t.nodes.new('ShaderNodeHueSaturation'); x.inputs['Saturation'].default_value=tint[0]; x.inputs['Value'].default_value=tint[1]; t.links.new(o,x.inputs['Color']); o=x.outputs[0]
        t.links.new(o,b.inputs['Base Color'])
        if alpha: t.links.new(i.outputs['Alpha'],b.inputs['Alpha'])
        if normal: n=t.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(normal); n.image.colorspace_settings.name='Non-Color'; nm=t.nodes.new('ShaderNodeNormalMap'); t.links.new(n.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal'])
        if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.012,.005,.003); b.inputs['Subsurface Scale'].default_value=1
        return m
    PB=skinf(B,WM); mesh('body',PB,F,UV,FU,mat('skin',P+'skins/'+skin,.48,None,False,None,.12))
    def proxy(path,name,m,sub=1):
        j=json.load(open(path)); R=np.array(j['ref_vIdxs']); w=np.array(j['weights'])[...,None]; off=conv(np.array(j['offsets'])); X=(B[R]*w).sum(1)+off; pw=(WM[R]*w).sum(1); pw/=pw.sum(1,keepdims=True); f=j['faces']; fa=[];fu=[];i=0
        while i<len(f):
            t=f[i]; n=4 if t&1 else 3; i+=1; a=f[i:i+n]; i+=n
            if t&2: i+=1
            if t&4: i+=1
            if t&8: fu.append(f[i:i+n]); i+=n
            if t&16: i+=1
            if t&32: i+=n
            if t&64: i+=1
            if t&128: i+=n
            fa.append(a)
        u=np.array(j['uvs'][0]).reshape(-1,2); return mesh(name,skinf(X,pw),fa,u,fu,m,sub)
    import glob,os
    for c in cloth:
        d=P+'proxies/clothes/'+c+'/'; df=glob.glob(d+'textures/*diffuse*')or glob.glob(d+'textures/*.png'); nr=glob.glob(d+'textures/*normal*'); proxy(d+c+'.json',c,mat(c,df[0],.85,tint,c.startswith('shoes')==False,nr[0] if nr else None))
    if hair: d=P+'proxies/hair/'+hair+'/'; proxy(d+hair+'.json',hair,mat(hair,glob.glob(d+'textures/*.png')[0],.68,(.5,.4),True),0)
    return out,PB,G,z0
# 拿相機的姿勢；cam＝相機中心（人自己的座標）
def holdcam(cam,eye=(.0,.0)):
    def pose(H,T,bones,order):
        G={}; L={}
        def setr(n,R): L[n]=R          # 在全域座標裡、繞自己的關節再轉
        lean=rotm((1,0,0),.10)
        tgt={}
        def run():
            for n in order:
                p=bones[n]['parent']; A=G[p] if p else np.eye(4); h=(A@np.r_[H[n],1])[:3]; 
                if n in L: R=L[n](A,h) if callable(L[n]) else L[n]; X=np.eye(4); X[:3,:3]=R; X[:3,3]=h-R@h; A=X@A
                G[n]=A
        L['spine03']=lean; L['neck01']=rotm((1,0,0),-.02); 
        # 眼睛對到觀景窗
        def arm(s,wr,pole,hd,hn,curl,thumb):
            S=H['upperarm01.'+s]; E=H['lowerarm01.'+s]; Wr=H['wrist.'+s]; a=np.linalg.norm(E-S); b=np.linalg.norm(Wr-E); K=H['finger3-1.'+s]; d0=K-Wr; ac=H['finger2-1.'+s]-H['finger5-1.'+s]; n0=np.cross(d0,ac)*(1 if s=='R' else -1)
            st={}
            def up(A,h):
                W_=np.array(wr); v=W_-h; d=min(np.linalg.norm(v),(a+b)*.995); u=nrm(v); x=(a*a-b*b+d*d)/(2*d); y=math.sqrt(max(a*a-x*x,0)); po=np.array(pole,float); po=nrm(po-(po@u)*u); st['e']=h+u*x+po*y; return r2r(A[:3,:3]@(E-S),st['e']-h)
            def lo(A,h): return r2r(A[:3,:3]@(Wr-E),np.array(wr)-h)
            def ha(A,h): return frame(np.array(hd,float),np.array(hn,float))@frame(A[:3,:3]@d0,A[:3,:3]@n0).T
            L['upperarm01.'+s]=up; L['lowerarm01.'+s]=lo; L['wrist.'+s]=ha
            for f in range(2,6):
                for k in range(3):
                    L[f'finger{f}-{k+1}.{s}']=(lambda ang: (lambda A,h: rotm(A[:3,:3]@ac*(-1 if s=='R' else 1),ang)))(curl[f-2][k])
            for k in range(3): L[f'finger1-{k+1}.{s}']=(lambda ang: (lambda A,h: rotm(A[:3,:3]@d0,ang[0]*(1 if s=='R' else -1))@rotm(A[:3,:3]@ac*(1 if s=='R' else -1),ang[1])))(thumb[k])
        c=np.array(cam)
        arm('R',c+[-.098,.062,-.05],(-.75,.15,-1),(.10,-.95,.30),(1,.12,.1),[(.35,.75,.35),(.5,1.25,.6),(.5,1.3,.6),(.5,1.3,.6)],[(-.9,.2),(-.3,.2),(-.2,.2)])
        arm('L',c+[.088,-.03,-.058],(.45,.1,-1),(-.72,-.62,-.05),(-.1,.12,1),[(.5,.9,.5),(.5,.95,.5),(.5,.95,.5),(.45,.95,.5)],[(.9,.0),(.3,.0),(.2,.0)])
        tr=H['finger1-3.R']-H['finger1-1.R']; L['finger1-1.R']=lambda A,h: r2r(A[:3,:3]@tr,np.array((.62,-.12,.72)))
        for k in(2,3): L.pop(f'finger1-{k}.R',None)
        run(); return G
    return pose
