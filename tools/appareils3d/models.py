import bpy, bmesh, math, json, sys
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, base, metal=0.0, rough=0.4, coat=0.0, coat_rough=0.03, spec=0.5, emit=None):
    m=bpy.data.materials.new(name); m.use_nodes=True
    n=m.node_tree.nodes; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1)
    b.inputs['Metallic'].default_value=metal
    b.inputs['Roughness'].default_value=rough
    b.inputs['Coat Weight'].default_value=coat
    b.inputs['Coat Roughness'].default_value=coat_rough
    b.inputs['Specular IOR Level'].default_value=spec
    return m

def holdout_mat():
    m=bpy.data.materials.new('hole'); m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links
    for x in list(n): n.remove(x)
    h=n.new('ShaderNodeHoldout'); o=n.new('ShaderNodeOutputMaterial')
    l.new(h.outputs[0],o.inputs['Surface']); return m

def rrect(name,w,h,r,d,bev=0.0,material=None,seg=24):
    me=bpy.data.meshes.new(name); ob=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(ob)
    bm=bmesh.new()
    v=[bm.verts.new((sx*w/2,sy*h/2,0)) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    bm.faces.new(v)
    if r>0:
        bmesh.ops.bevel(bm,geom=list(bm.verts),offset=r,segments=seg,affect='VERTICES',profile=0.5,offset_type='OFFSET')
    bm.to_mesh(me); bm.free()
    if d>0:
        s=ob.modifiers.new('s','SOLIDIFY'); s.thickness=d; s.offset=0
        if bev>0:
            bm_=ob.modifiers.new('b','BEVEL'); bm_.width=bev; bm_.segments=8; bm_.limit_method='ANGLE'; bm_.angle_limit=math.radians(30)
    for p in me.polygons: p.use_smooth=True
    if material: ob.data.materials.append(material)
    return ob

def box(name,w,h,d,bev=0.01,material=None,loc=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); ob=bpy.context.object; ob.name=name
    ob.scale=(w,h,d); bpy.ops.object.transform_apply(scale=True)
    b=ob.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5
    for p in ob.data.polygons: p.use_smooth=True
    if material: ob.data.materials.append(material)
    return ob

def light(name,loc,target,size,energy,color=(1,1,1),shape='RECTANGLE',sy=None):
    d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.size=size; d.shape=shape; d.color=color
    if sy: d.size_y=sy
    ob=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(ob); ob.location=loc
    dirv=Vector(target)-Vector(loc); ob.rotation_euler=dirv.to_track_quat('-Z','Y').to_euler(); return ob

def setup_world(strength=0.04):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(0.07,0.08,0.11,1); bg.inputs[1].default_value=strength

def camera(target,yaw,pitch,dist,lens=75):
    cd=bpy.data.cameras.new('c'); cd.lens=lens; cd.sensor_width=36
    c=bpy.data.objects.new('c',cd); bpy.context.collection.objects.link(c)
    y=math.radians(yaw); p=math.radians(pitch)
    c.location=Vector(target)+Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)))*dist
    c.rotation_euler=(Vector(target)-c.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.camera=c; return c

def render_cfg(w,h,samples):
    s=bpy.context.scene; s.render.engine='CYCLES'
    s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print('no oidn',e)
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    s.render.film_transparent=True; s.render.filter_size=1.5
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'
    s.cycles.max_bounces=6; s.cycles.glossy_bounces=6; s.cycles.transparent_max_bounces=8

def corners(hole):
    s=bpy.context.scene; c=s.camera; w,h=s.render.resolution_x,s.render.resolution_y
    # hole local bbox in x,y
    xs=[v.co.x for v in hole.data.vertices]; ys=[v.co.y for v in hole.data.vertices]
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    out=[]
    for (x,y) in ((x0,y1),(x1,y1),(x1,y0),(x0,y0)):  # TL,TR,BR,BL
        co=hole.matrix_world@Vector((x,y,0)); v=world_to_camera_view(s,c,co)
        out.append((v.x*w,(1-v.y)*h))
    return out,(x1-x0,y1-y0)
