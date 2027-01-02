import bpy,math
from pathlib import Path
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for name,x,y in [('bed',-3,1.4),('sofa',0,1.4),('pavilion',3.3,1.4),('bench',-2,-2.5),('umbrella',1.5,-2.5)]:
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='assets-src/models/'+name+'.glb')
 for o in set(bpy.data.objects)-before:
  if o.parent is None:o.location.x+=x;o.location.y+=y
bpy.ops.mesh.primitive_plane_add(size=200);floor=bpy.context.object
m=bpy.data.materials.new('preview ground');m.diffuse_color=(.24,.27,.29,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.24,.27,.29,1);floor.data.materials.append(m)
bpy.ops.object.camera_add(location=(8,-12,13));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.3))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=12.5
scene=bpy.context.scene;scene.camera=cam
for loc,power,size in [((-4,-5,8),1600,7),((6,4,7),1100,6)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
scene.world.color=(.18,.18,.18);scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=900;scene.render.resolution_y=600;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=86;scene.render.filepath=str(Path('docs/model-preview.jpg').resolve());bpy.ops.render.render(write_still=True)
