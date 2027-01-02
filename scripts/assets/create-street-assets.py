"""Original street-scale GLB source generator, no external models (Blender 4.3).
Game axes X right, Y up, Z longitudinal. All models fit existing game envelopes.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
OUT=Path(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'assets-src/models'); OUT.mkdir(parents=True,exist_ok=True)
def xyz(p):return (p[0],-p[2],p[1])
def lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(surface,color):
    name=surface+'_'+color
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];rgb=tuple(lin(int(color[i:i+2],16)/255) for i in (0,2,4));p.inputs['Base Color'].default_value=(*rgb,1);m.diffuse_color=(*rgb,1)
    p.inputs['Roughness'].default_value={'auto-paint':.30,'auto-glass':.19,'steel':.34,'rubber':.92}.get(surface,.68)
    p.inputs['Metallic'].default_value=.30 if surface=='steel' else .15 if surface=='auto-paint' else 0
    return m
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials):bpy.data.materials.remove(m)
def geom(name,verts,polys,material,smooth=False):
    m=bpy.data.meshes.new(name);m.from_pydata([xyz(p) for p in verts],[],polys);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(material)
    for p in m.polygons:p.use_smooth=smooth
    return o
def quad(name,pts,material):return geom(name,pts,[(0,1,2,3)],material)
def cube(name,x,y,z,w,h,d,material,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz((x,y+h/2,z)));o=bpy.context.object;o.name=name;o.dimensions=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
    if bevel:m=o.modifiers.new('edge bevel','BEVEL');m.width=bevel;m.segments=1
    return o
def pole(name,a,b,r,material,n=8):
    a,b=Vector(xyz(a)),Vector(xyz(b));d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(a+b)*.5);o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(material);return o
def strip_rings(name,rings,material,cap=False,smooth=True):
    n=len(rings[0]);v=[p for ring in rings for p in ring];f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)];
    if cap:f.extend([tuple(reversed(range(n))),tuple((len(rings)-1)*n+i for i in range(n))])
    return geom(name,v,f,material,smooth)
def export(name):
    # Normals are consistent on closed meshes. Open decorative sheets are double sided in game.
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',export_apply=True,export_yup=True)

def car(name,kind):
    reset();paint=mat('auto-paint','b7c3c5');rubber=mat('rubber','25282a');dark=mat('plain','252d30');glass=mat('auto-glass','627b8b');edge=mat('steel','aeb7b9');rim=mat('steel','c7cbcc');black=mat('paint','3d4548');white=mat('plain','f3efe0');red=mat('paint','be3840');redlight=mat('plain','ef6662');lamp=mat('plain','fff6c8');plate=mat('plain','eae8df')
    # Sculpted transverse sections. Wheel openings are encoded into both side walls.
    axle=(-.63,.64);radius=.195 if kind==2 else .181;wheel_y=radius+.014;body_w=.488 if kind==2 else .475
    # The hood, shoulder and trunk break in different positions on each variant.
    stations=[(-1.10,.36,.36),(-1.04,.43,.43),(-.89,.47,.47),(-.82,body_w,.48),(-.74,body_w,.49),(-.63,body_w,.50),(-.52,body_w,.51),(-.44,body_w,.515),(-.25,body_w,.52),(.10,body_w,.52),(.40,body_w,.51),(.46,body_w,.50),(.55,body_w,.50),(.64,body_w,.49),(.73,body_w,.48),(.83,body_w,.47),(.94,.46,.45),(1.04,.42,.41),(1.10,.36,.34)]
    rings=[]
    for z,w,top in stations:
        arch=max([0]+[math.sqrt(max(0,(radius+.038)**2-(z-a)**2)) for a in axle]);lo=max(.145,wheel_y+arch if arch>0 else .145);top+=.045 if kind==2 else 0
        lo=min(lo,top-.055);side_mid=lo+(top-lo)*.47
        half=[(0,.135,z),(.66*w,.135,z),(.90*w,lo,z),(w,side_mid,z),(.96*w,top-.055,z),(.74*w,top-.012,z),(0,top,z)]
        rings.append(half+[(-x,y,z) for x,y,z in reversed(half[1:-1])])
    strip_rings('rounded body and wheel arch shell',rings,paint,True)
    # Continuous upper cabin panels: separate windshield, side glass and painted pillars.
    wb=.375 if kind!=2 else .397;wt=.299 if kind==0 else .318 if kind==1 else .329
    low=.51 if kind!=2 else .555;high=.835 if kind==0 else .875 if kind==1 else .98
    front_bottom=-.58;front_top=-.25;rear_top=.42 if kind==0 else .55 if kind==1 else .65;rear_bottom=.74 if kind==0 else .91 if kind==1 else .98
    def sill_y(z):
        for (za,wa,ta),(zb,wb_,tb) in zip(stations,stations[1:]):
            if za<=z<=zb:return ta+(tb-ta)*(z-za)/(zb-za)+(.045 if kind==2 else 0)-.026
        return low-.03
    A=(-wb,sill_y(front_bottom),front_bottom);B=(wb,sill_y(front_bottom),front_bottom);C=(wt,high-.018,front_top);D=(-wt,high-.018,front_top)
    E=(-wt,high-.018,rear_top);F=(wt,high-.018,rear_top);G=(wb,sill_y(rear_bottom),rear_bottom);H=(-wb,sill_y(rear_bottom),rear_bottom)
    def window(name,p,margin=.055):
        # Four independent painted border panels, inset glazing slightly proud of shell.
        mid=[sum(q[i] for q in p)/4 for i in range(3)];inner=[tuple(v+(mid[i]-v)*margin for i,v in enumerate(q)) for q in p]
        geom(name+' painted surround',p+inner,[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],paint)
        quad(name+' glass',inner,glass)
    window('curved windshield',[A,B,C,D],.09);window('rear window',[G,H,E,F],.12)
    # Slightly crowned roof with beveled edges and tapered front/rear.
    roofmid=(front_top+rear_top)/2;strip_rings('crowned roof',[[(-wt,high-.018,z),(-wt*.67,high,z),(wt*.67,high,z),(wt,high-.018,z)] for z in (front_top,roofmid,rear_top)],paint,False)
    for s in (-1,1):
        def lower(z):return (s*wb,sill_y(z),z)
        def upper(z):return (s*wt,high-.018,z)
        window('front door window',[lower(front_bottom),lower(.09),upper(.04),upper(front_top)],.09)
        window('rear door window',[lower(.11),lower(rear_bottom),upper(rear_top),upper(.09)],.10)
        quad('continuous center pillar',[lower(.09),lower(.11),upper(.09),upper(.04)],paint)
        # Mirrors on shaped arms, side door seams, door handles and rocker trim.
        cube('mirror arm',s*.421,low+.055,-.36,.082,.042,.065,black,.007)
        cube('rounded mirror',s*.48,low+.065,-.375,.12,.064,.11,paint,.016)
        cube('mirror glass',s*.48,low+.08,-.319,.087,.038,.008,edge,.003)
        for z in (-.15,.47):cube('recessed door handle',s*.469,low-.095,z,.019,.026,.099,edge,.004)
        for z in (.09,):cube('door seam',s*.481,.25,z,.007,max(.1,low-.26),.009,black)
        cube('black lower rocker',s*.46,.13,.02,.048,.052,.74,black,.005)
    # Four actual radial wheels, rounded sidewalls, 5 alloy spokes each.
    for s in (-1,1):
      for az in axle:
        cx=s*.448;cy=wheel_y
        rr=[(-.071,radius*.81),(-.052,radius*.98),(0,radius),( .048,radius*.98),(.075,radius*.78),(.077,radius*.58)]
        rings=[[(cx+s*dx,cy+math.cos(a*math.tau/16)*r,az+math.sin(a*math.tau/16)*r) for a in range(16)] for dx,r in rr]
        strip_rings('rubber tire and sidewall',rings,rubber,False)
        # Ring rim and hub disk; wheel spokes sit in a dark recess.
        def wheelring(dx,r):return [(cx+s*dx,cy+math.cos(a*math.tau/16)*r,az+math.sin(a*math.tau/16)*r) for a in range(16)]
        strip_rings('alloy rim', [wheelring(.078,radius*.60),wheelring(.083,radius*.54),wheelring(.079,radius*.45)],rim,False)
        outer=wheelring(.076,radius*.46);geom('dark wheel hub',outer,[tuple(range(16))],dark)
        for a in range(5):
            th=a*math.tau/5;v=[]
            for rad,off in ((.026,-.18),(.026,.18),(radius*.49,.10),(radius*.49,-.10)):
                ang=th+off;v.append((cx+s*.084,cy+rad*math.cos(ang),az+rad*math.sin(ang)))
            quad('five spoke wheel',v,rim)
        geom('hub cap',wheelring(.085,.032),[tuple(range(16))],edge)
    # Bright sculpted lamp clusters and separate front grille/intakes.
    for s in (-1,1):
        z=-1.097;top=.38+(.045 if kind==2 else 0)
        quad('headlamp main',[(s*.17,top-.055,z),(s*.34,top-.045,z),(s*.40,top+.012,-1.065),(s*.19,top+.023,-1.065)],white)
        quad('headlamp LED strip',[(s*.18,top+.008,z-.008),(s*.34,top+.004,z-.008),(s*.39,top+.016,-1.073),(s*.19,top+.026,-1.073)],lamp)
        quad('tail lamp',[(s*.18,.305,1.106),(s*.35,.31,1.106),(s*.39,.392,1.067),(s*.18,.407,1.067)],red)
        quad('tail light lens',[(s*.19,.35,1.112),(s*.34,.35,1.112),(s*.37,.368,1.078),(s*.19,.37,1.078)],redlight)
    cube('lower front intake',0,.18,-1.105,.52,.10,.022,dark,.009)
    cube('upper grille',0,.31,-1.100,.32,.07,.027,black,.007)
    for y in (.327,.351):cube('grille bar',0,y,-1.117,.302,.009,.009,edge)
    cube('front bumper trim',0,.158,-1.105,.55,.023,.020,paint,.004)
    cube('rear diffuser',0,.147,1.092,.56,.076,.036,black,.007)
    for z in (-1.119,1.119):cube('blank number plate',0,.253,z,.23,.055,.008,plate,.003)
    export(name)

def playground():
    reset();steel=mat('steel','477b88');red=mat('paint','cc7257');yellow=mat('paint','e5b95e');blue=mat('paint','5593a6');wood=mat('wood','c5ad83');floor=mat('rubber','b99b79');rail=mat('steel','587985')
    cube('rubber playground surface',0,.035,0,2.44,.052,2.38,floor)
    for x in (-.49,.49):
      for z in (-.46,.46):pole('rounded tower post',(x,.08,z),(x,1.42,z),.043,steel,8)
    cube('platform',0,.81,0,1.04,.12,.98,wood,.015)
    # Rail panels flank the platform without obstructing the slide or stairs.
    for s in (-1,1):
      cube('side protective panel',s*.49,.93,0,.055,.36,.75,blue,.012)
      pole('top hand rail',(s*.49,1.31,-.44),(s*.49,1.31,.44),.027,rail,6)
      pole('ladder side rail',(s*.31,.14,-1.15),(s*.31,.97,-.49),.031,rail,8)
    for i in range(5):cube('ladder tread',0,.15+i*.145,-1.14+i*.133,.57,.07,.14,blue,.005)
    # A real smoothly curved trough with raised sides and landing lip.
    path=[(.47,.94),(.61,.89),(.75,.70),(.89,.47),(1.03,.23),(1.16,.14)]
    rings=[[(x,y+dy,z) for x,dy in [(-.315,.09),(-.29,0),(.29,0),(.315,.09)]] for z,y in path]
    v=[p for ring in rings for p in ring];f=[(j*4+i,j*4+i+1,(j+1)*4+i+1,(j+1)*4+i) for j in range(len(rings)-1) for i in range(3)];geom('curved continuous slide',v,f,yellow,True)
    for s in (-1,1):pole('slide landing support',(s*.25,.09,1.01),(s*.25,.25,1.01),.027,steel,6)
    # Roof with actual overhanging raised ridge, thickness and two curved fascia returns.
    for s in (-1,1):
      q=[(0,1.84,-.65),(s*.65,1.44,-.65),(s*.65,1.44,.65),(0,1.84,.65)];quad('canopy roof',q,red);quad('canopy underside',[(x,y-.045,z) for x,y,z in reversed(q)],red)
      for i in range(4):j=(i+1)%4;quad('roof edge',[q[i],q[j],(q[j][0],q[j][1]-.045,q[j][2]),(q[i][0],q[i][1]-.045,q[i][2])],red)
    export('playground')

for name,kind in [('car-sedan',0),('car-hatch',1),('car-crossover',2)]:car(name,kind)
playground()
