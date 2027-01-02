"""Original clothed character with an MPFB2 CC0 head subset and the existing Ajian 51-joint layout.
Blender 4.x: blender -b --python scripts/assets/create-character.py
All source mesh coordinates are X, Y-up, Z-forward; Blender mapping X,Z,Y.
"""
import bpy, math, json
from mathutils import Vector
from pathlib import Path
P=Path('assets-src/characters')
R=json.loads((P/'rig-reference.json').read_text())
j={b['name']:Vector(b['position']) for b in R}
def bvec(v):return (v[0],v[2],v[1])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
def material(name,hex):
    m=bpy.data.materials.new(name);m.use_nodes=True
    def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    rgb=[lin(int(hex[i:i+2],16)/255) for i in (0,2,4)]
    m.diffuse_color=(*rgb,1);m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1);return m
M={k:material(k,v) for k,v in {'skin':'d9a47f','hair':'594032','textile':'8bafaa','denim':'4a6174','rubber':'4b4e52','sole':'e1ded4','eye-white':'f4efe6','iris':'45342b','trim':'ebe8d9'}.items()}
# Weighted mesh objects share an actual Blender armature with all 51 named joints.
arm=bpy.data.armatures.new('Ajian-compatible rest layout');rig=bpy.data.objects.new('Character rig',arm);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for bone in R:
    name=bone['name'];e=arm.edit_bones.new(name);e.head=bvec(j[name])
    kids=[b['name'] for b in R if b['parent']==name]
    tail=j[kids[0]] if kids else j[name]+Vector((0,.035,0))
    if (tail-j[name]).length<.01:tail=j[name]+Vector((0,.035,0))
    e.tail=bvec(tail)
    if bone['parent']:e.parent=arm.edit_bones[bone['parent']]
bpy.ops.object.mode_set(mode='OBJECT')
def attach(obj,weights):
    groups={}
    for i,w in enumerate(weights):
        for name,value in w.items():
            if value<=0:continue
            if name not in groups:groups[name]=obj.vertex_groups.new(name=name)
            groups[name].add([i],value,'REPLACE')
    obj.parent=rig;mod=obj.modifiers.new('51 joint skin','ARMATURE');mod.object=rig
def objmesh(name,verts,faces,weights,mats,face_mats=None):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([bvec(v) for v in verts],[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    for m in mats:mesh.materials.append(M[m])
    for i,p in enumerate(mesh.polygons):p.use_smooth=True;p.material_index=face_mats[i] if face_mats else 0
    attach(o,weights);return o
def w(name):return {name:1.0}
def mixw(a,b,t):return {a:1-t,b:t} if a!=b else w(a)
def ringbody(name,rings,segments,mats,mat_indices=None):
    # rings: center, axis, x-radius, z-radius, weights
    vs=[];fs=[];ws=[];mi=[]
    for center,axis,rx,rz,weights in rings:
        axis=Vector(axis).normalized();ref=Vector((1,0,0))
        if abs(axis.dot(ref))>.85:ref=Vector((0,0,1))
        u=(ref-axis*axis.dot(ref)).normalized();v=axis.cross(u).normalized()
        for i in range(segments):
            a=math.tau*i/segments;vs.append(Vector(center)+u*rx*math.cos(a)+v*rz*math.sin(a));ws.append(weights)
    for k in range(len(rings)-1):
        for i in range(segments):
            a=k*segments+i;b=k*segments+(i+1)%segments;fs.append((a,b,b+segments,a+segments));mi.append(mat_indices[k] if mat_indices else 0)
    fs.append(tuple(range(segments-1,-1,-1)));mi.append(0)
    fs.append(tuple(range((len(rings)-1)*segments,len(rings)*segments)));mi.append(mat_indices[-1] if mat_indices else 0)
    return objmesh(name,vs,fs,ws,mats,mi)
up=(0,1,0)
def level(y,rx,rz,weights,z=.01):return ((0,y,z),up,rx,rz,weights)
ringbody('continuous tailored shirt',[level(.82,.145,.101,w('hips')),level(.93,.157,.112,mixw('hips','spine',.4)),level(1.06,.165,.111,w('spine')),level(1.19,.181,.113,w('chest')),level(1.27,.174,.094,mixw('chest','neck',.15)),level(1.32,.077,.061,w('neck'))],14,['textile'])
ringbody('pants waist',[level(.82,.15,.103,w('hips')),level(.91,.158,.107,w('hips')),level(.95,.157,.105,w('hips'))],14,['denim'])
ringbody('neck and collar',[level(1.28,.068,.063,w('neck')),level(1.33,.059,.055,w('neck')),level(1.43,.064,.058,mixw('neck','head',.65))],12,['skin'])
def segment_rings(a,b,c,radii):
    A,B,C=(j[k] for k in (a,b,c));u=(B-A).normalized();v=(C-B).normalized();mid=(u+v).normalized()
    ts=[(A,u,radii[0],w(a)),(A.lerp(B,.65),u,radii[1],w(a)),(A.lerp(B,.90),mid,radii[2],mixw(a,b,.25)),(B,mid,radii[2],mixw(a,b,.5)),(B.lerp(C,.12),mid,radii[3],mixw(a,b,.8)),(B.lerp(C,.65),v,radii[4],w(b)),(C,v,radii[5],mixw(b,c,.3))]
    return [(p,ax,r,r*.91,wt) for p,ax,r,wt in ts]
def ellipsoid(name,center,radius,bone,mat,segments=10,rings=6):
    vs=[];ws=[];fs=[]
    for l in range(1,rings):
        theta=math.pi*l/rings
        for i in range(segments):
            a=math.tau*i/segments;vs.append(Vector(center)+Vector((radius[0]*math.sin(theta)*math.cos(a),radius[1]*math.cos(theta),radius[2]*math.sin(theta)*math.sin(a))));ws.append(w(bone))
    top=len(vs);vs.append(Vector(center)+Vector((0,radius[1],0)));ws.append(w(bone));bot=len(vs);vs.append(Vector(center)-Vector((0,radius[1],0)));ws.append(w(bone))
    for i in range(segments):
        n=(i+1)%segments;fs.append((top,n,i))
        for l in range(rings-2):
            a=l*segments+i;b=l*segments+n;fs.append((a,b,b+segments,a+segments))
        fs.append((bot,(rings-2)*segments+i,(rings-2)*segments+n))
    return objmesh(name,vs,fs,ws,[mat])
for side in ('left','right'):
    A,B,C=side+'UpperLeg',side+'LowerLeg',side+'Foot'
    ringbody(side+' continuous trousers',segment_rings(A,B,C,[.087,.079,.065,.061,.052,.045]),10,['denim'])
    foot=j[C];toe=j[side+'Toes'];center=foot.lerp(toe,.53);center.y=.052
    ellipsoid(side+' shoe',center,(.061,.055,.125),C,'rubber',12,6)
    ellipsoid(side+' sole',Vector((center.x,.025,center.z)),(.064,.021,.128),C,'sole',10,4)
    A,B,C=side+'UpperArm',side+'LowerArm',side+'Hand'
    ringbody(side+' continuous sleeved arm',segment_rings(A,B,C,[.071,.059,.049,.046,.037,.032]),10,['textile','skin'],[0,0,0,1,1,1])
    # Every finger is covered by actual named skin weights, not a disconnected static palm.
    hand=j[C];middle=j[side+'MiddleProximal'];ellipsoid(side+' palm',hand.lerp(middle,.35),(.041,.048,.030),C,'skin',10,5)
    for finger in ('Index','Middle','Ring','Little','Thumb'):
        names=[side+finger+s for s in (('Metacarpal','Proximal','Distal') if finger=='Thumb' else ('Proximal','Intermediate','Distal'))]
        a,b,c=names;A,B,Cp=(j[n] for n in names);d=(Cp-B).normalized()
        rings=[(A,(B-A).normalized(),.010,.010,w(a)),(B,(Cp-A).normalized(),.009,.009,mixw(a,b,.5)),(Cp,d,.008,.008,mixw(b,c,.6)),(Cp+d*.012,d,.005,.005,w(c))]
        ringbody(side+finger,rings,5,['skin'])
# CC0 MPFB2 head surface only. Normalized from decimetre-like model units,
# body, hidden helpers and sensitive body geometry deliberately not imported.
vs=[];fs=[]
for line in (P/'mpfb-head.obj').read_text().splitlines():
    if line.startswith('v '):
        x,y,z=map(float,line.split()[1:]);vs.append(Vector((x*.15,1.31+(y-6)*.145,(z-.63)*.15)))
    if line.startswith('f '):fs.append(tuple(int(v)-1 for v in line.split()[1:]))
# Decimate before adding weights, keeping realistic head topology at mobile scale.
headmesh=bpy.data.meshes.new('MPFB2 head subset');headmesh.from_pydata([bvec(v) for v in vs],[],fs);headmesh.update();head=bpy.data.objects.new('MPFB2 anatomical head',headmesh);bpy.context.collection.objects.link(head);head.data.materials.append(M['skin'])
bpy.ops.object.select_all(action='DESELECT');head.select_set(True);bpy.context.view_layer.objects.active=head
mod=head.modifiers.new('mobile reduction','DECIMATE');mod.ratio=.19;bpy.ops.object.modifier_apply(modifier=mod.name)
for p in head.data.polygons:p.use_smooth=True
attach(head,[w('head') for _ in head.data.vertices])
# Hair follows head topology and does not cover facial features.
hverts=[];hfaces=[];idx={}
for f in fs:
    if not all(vs[n].y>1.55 or (vs[n].y>1.45 and vs[n].z<-.025) for n in f):continue
    for n in f:
        if n not in idx:
            idx[n]=len(hverts);p=vs[n];center=Vector((0,1.50,.018));hverts.append(center+(p-center)*1.045+Vector((0,.008,0)))
    hfaces.append(tuple(idx[n] for n in f))
hair=objmesh('scalp hair',hverts,hfaces,[w('head') for _ in hverts],['hair'])
# reduce hair strip separately; vertex groups survive the modifier.
bpy.ops.object.select_all(action='DESELECT');hair.select_set(True);bpy.context.view_layer.objects.active=hair;mod=hair.modifiers.new('mobile reduction','DECIMATE');mod.ratio=.30
# apply before armature so weights remain interoperable
bpy.ops.object.modifier_move_up(modifier=mod.name);bpy.ops.object.modifier_apply(modifier=mod.name)
for side in (-1,1):
    ellipsoid('eye',Vector((side*.048,1.506,.105)),(.021,.017,.017),'head','eye-white',10,5)
    ellipsoid('iris',Vector((side*.048,1.506,.119)),(.009,.010,.006),'head','iris',8,4)
# Export game-format skin and editable rest mesh. No external textures.
bpy.ops.export_scene.gltf(filepath=str(P/'human-rig.glb'),export_format='GLB',export_apply=False,export_yup=True,export_animations=False,export_skins=True)
