"""Original modular game models. Run with Blender 4.x in background.
Coordinates supplied in game metres (X, up Y, Z), translated to Blender Z-up.
No external artwork, photographs or character assets.
"""
import bpy, math, sys
from pathlib import Path
OUT=Path(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'assets-src/models')
OUT.mkdir(parents=True,exist_ok=True)
def reset():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)
def linear(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(surface,color):
    name=surface+'_'+color
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=[linear(int(color[i:i+2],16)/255) for i in (0,2,4)]
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Roughness'].default_value=.36 if surface in ('steel','glass') else .8
    m.diffuse_color=(*rgb,1);return m
def cube(name,x,y,z,w,h,d,material,bevel=.0,segments=1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y+h/2))
    o=bpy.context.object;o.name=name;o.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(material)
    if bevel:
        m=o.modifiers.new('rounded edges','BEVEL');m.width=bevel;m.segments=segments
        m=o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
    return o
def cyl(name,x,y,z,r,h,material,vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=h,location=(x,-z,y+h/2))
    o=bpy.context.object;o.name=name;o.data.materials.append(material);return o
def export(name):
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',export_apply=True,export_yup=True)
def bed():
    reset(); fabric=mat('textile','b4a0c2');wood=mat('wood','ad8964');white=mat('textile','f4e9d9');quilt=mat('quilt','b094c9');trim=mat('textile','d3c4db')
    for x in (-.84,.84):
        for z in (-1.32,1.32):cube('wooden leg',x,.04,z,.14,.22,.14,wood,.025)
    cube('upholstered base',0,.21,0,2.1,.31,3.4,fabric,.08,2)
    cube('mattress',0,.52,0,2.02,.22,3.3,white,.07,2)
    cube('padded headboard',0,.12,-1.68,2.26,1.12,.20,fabric,.08,2)
    for i in range(5):cube('headboard channel',-.86+i*.43,.70,-1.55,.37,.47,.09,trim,.04,2)
    for x in (-.46,.46):
        cube('pillow',x,.74,-1.19,.80,.24,.64,white,.11,3)
    cube('duvet',0,.73,.40,2.01,.19,2.30,quilt,.08,2)
    cube('folded duvet edge',0,.89,-.62,1.96,.065,.24,trim,.025,2)
    for x in (-.99,.99):cube('duvet hanging edge',x,.53,.4,.09,.31,2.2,quilt,.04,2)
    export('bed')
def sofa():
    reset();base=mat('textile','688e79');cushion=mat('textile','9db7a4');back=mat('textile','7c9c88');wood=mat('wood','aa8058');pillow=mat('textile','ddbd89')
    # Faces +X like the original living room sofa.
    for x in (-.55,.55):
        for z in (-1.40,1.40):cube('tapered leg',x,.04,z,.13,.14,.13,wood,.02)
    cube('sofa base',0,.18,0,1.5,.34,3.3,base,.09,2)
    for z in (-1.02,0,1.02):
        cube('seat cushion',.14,.47,z,1.04,.22,.98,cushion,.09,3)
        cube('back cushion',-.49,.58,z,.32,.63,.99,back,.10,3)
    for z in (-1.46,1.46):cube('rounded armrest',0,.42,z,1.5,.48,.34,back,.10,3)
    for z in (-.91,.91):
        o=cube('throw cushion',-.30,.76,z,.25,.42,.43,pillow,.115,3);o.rotation_euler[0]=.15 if z<0 else -.15
    export('sofa')
def bench():
    reset();steel=mat('steel','414b4a');wood=mat('wood','b48b59');bolt=mat('steel','a4aba7')
    # Smaller facade-scale version; the picnic version uses a scale at placement.
    for x in (-.44,.44):
        for z in (-.16,.16):cube('cast metal leg',x,.035,z,.065,.28,.065,steel,.012)
        cube('seat bracket',x,.27,0,.085,.065,.40,steel,.01)
        cube('back upright',x,.27,.19,.066,.47,.066,steel,.014)
        cube('armrest',x,.48,-.01,.065,.055,.35,steel,.012)
        cube('arm support',x,.3,-.16,.055,.20,.055,steel,.01)
    for i in range(4):cube('seat slat',0,.33,-.15+i*.1,1.20,.045,.085,wood,.009)
    for i in range(3):cube('back slat',0,.44+i*.097,.196,1.20,.077,.046,wood,.009)
    for x in (-.44,.44):
        for z in (-.15,-.05,.05,.15):cyl('fastener',x,.375,z,.012,.009,bolt,8)
    export('bench')
def umbrella():
    reset();steel=mat('steel','67716e');wood=mat('wood','b8936a');seat=mat('textile','668d83');canvas=mat('awning','e8d19a');canvas2=mat('textile','c4a66b')
    cyl('table foot',0,.035,0,.26,.06,steel);cyl('table column',0,.095,0,.046,.49,steel);cyl('table top',0,.58,0,.45,.065,wood,24)
    cyl('umbrella center',0,.64,0,.024,1.10,steel)
    # Tensioned umbrella: eight alternating panels plus thin support rods.
    verts=[(0,0,1.80)]+[(.82*math.cos(i*math.tau/8),.82*math.sin(i*math.tau/8),1.48) for i in range(8)]
    mesh=bpy.data.meshes.new('canopy');mesh.from_pydata(verts,[],[(0,i+1,(i+1)%8+1) for i in range(8)]);mesh.update()
    o=bpy.data.objects.new('canvas canopy',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(canvas);o.data.materials.append(canvas2)
    for i,p in enumerate(mesh.polygons):p.material_index=i%2
    for i in range(4):
        a=i*math.pi/2;x=.64*math.cos(a);z=.64*math.sin(a)
        # Stools with four independent legs. Keep within existing footprint.
        for dx in (-.10,.10):
            for dz in (-.10,.10):cube('chair leg',x+dx,.035,z+dz,.038,.25,.038,steel,.005)
        cube('chair seat',x,.285,z,.31,.055,.31,seat,.025,2)
        if i%2==0:cube('chair back',x+(.145 if x>0 else -.145),.32,z,.045,.32,.29,seat,.02)
        else:cube('chair back',x,.32,z+(.145 if z>0 else -.145),.29,.32,.045,seat,.02)
    export('umbrella')
def pavilion():
    reset();steel=mat('steel','405554');glass=mat('glass','809f9e');wood=mat('wood','aa8c63');stone=mat('stone','d0bba0');roof=mat('roof','52615a')
    cube('raised plinth',0,.025,0,3.35,.13,2.25,stone,.035)
    # Opaque tinted glazing approximates a pavilion without copying its actual architectural plan.
    for side in (-1,1):
        for i in range(5):
            x=-1.32+i*.66
            cube('window wall panel',x,.23,side*1.07,.61,1.16,.085,glass,.015)
        for x in (-1.65,-.99,-.33,.33,.99,1.65):cube('window mullion',x,.12,side*1.10,.045,1.35,.11,steel,.008)
        cube('timber lower cladding',0,.14,side*1.10,3.3,.18,.11,wood,.012)
        cube('top fascia',0,1.37,side*1.1,3.3,.16,.11,steel,.012)
    for side in (-1,1):
        for z in (-.73,0,.73):cube('side glazing',side*1.60,.23,z,.085,1.16,.67,glass,.015)
        for z in (-1.1,-.37,.37,1.1):cube('side mullion',side*1.65,.12,z,.10,1.35,.045,steel,.008)
        cube('side cladding',side*1.65,.14,0,.11,.18,2.2,wood,.012)
    cube('overhanging roof',0,1.52,0,3.80,.13,2.70,roof,.045,2)
    cube('roof cap',0,1.65,0,3.58,.075,2.48,steel,.025)
    for i in range(9):cube('standing roof rib',-1.60+.40*i,1.725,0,.035,.025,2.40,roof,.004)
    export('pavilion')
for build in (bed,sofa,bench,umbrella,pavilion):build()
