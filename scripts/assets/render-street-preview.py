"""Offline Blender view of the exact authored GLBs; not a game screenshot."""
import bpy
from pathlib import Path
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for name,x,y,color in [('car-sedan',-1.7,.68,(.23,.33,.42,1)),('car-hatch',0,.68,(.51,.075,.045,1)),('car-crossover',1.7,.68,(.38,.39,.34,1)),('playground',0,-2.1,None)]:
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='assets-src/models/'+name+'.glb');new=set(bpy.data.objects)-before
    for o in new:
        if o.parent is None:o.location.x+=x;o.location.y+=y
        if color and o.type=='MESH':
            for i,m in enumerate(o.data.materials):
                if m and m.name.startswith('auto-paint_'):
                    key=name+' preview paint';newmat=bpy.data.materials.get(key)
                    if not newmat:newmat=m.copy();newmat.name=key;newmat.diffuse_color=color;newmat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=color
                    o.data.materials[i]=newmat
bpy.ops.mesh.primitive_plane_add(size=200);plane=bpy.context.object;m=bpy.data.materials.new('studio');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.19,.23,.25,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.88;plane.data.materials.append(m)
bpy.ops.object.camera_add(location=(4.1,6.8,4.5));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-.35,.42))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.5
scene=bpy.context.scene;scene.camera=cam
for loc,power,size in [((-4,-4,7),1350,6),((4,-1,5),900,5),((1,5,5),1100,4)]:
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat('-Z','Y').to_euler()
scene.world.color=(.13,.13,.13);scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=1000;scene.render.resolution_y=700;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=88;scene.render.filepath=str(Path('docs/street-assets-preview.jpg').resolve());bpy.ops.render.render(write_still=True)
