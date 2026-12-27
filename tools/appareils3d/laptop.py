import sys; sys.path.insert(0,'/tmp/bl')
from models import *
reset(); setup_world(0.9)
bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(0.42,0.44,0.5,1)
BW,BD,BT=2.5,1.58,0.06
alu=mat('alu',(0.62,0.64,0.68),metal=1,rough=0.22)
alu_d=mat('alu2',(0.50,0.52,0.56),metal=1,rough=0.3)
deck=mat('deck',(0.015,0.016,0.02),rough=0.45)
key=mat('key',(0.02,0.021,0.026),rough=0.35,coat=0.3)
pad=mat('pad',(0.46,0.48,0.52),metal=1,rough=0.6)
alu_l=mat('alul',(0.60,0.62,0.66),metal=1,rough=0.42)
black=mat('glass',(0.004,0.004,0.006),rough=0.05,coat=1.0,coat_rough=0.01)
base=rrect('base',BW,BD,0.06,BT,bev=0.02,material=alu)
base.location=(0,-BD/2,BT/2)  # plan z=0
# clavier : zone sombre + touches
dk=rrect('deck',BW-0.18,0.82,0.025,0.004,material=deck); dk.location=(0,-0.54,BT+0.0015)
rows,cols=5,14; kw,kh=0.14,0.125; gx,gy=0.157,0.14
k=box('key',kw,kh,0.016,0.012,key,(0,0,0))
k.location=(-gx*(cols-1)/2,-0.30-0.0,BT+0.011)
a1=k.modifiers.new('ax','ARRAY'); a1.count=cols; a1.relative_offset_displace=(gx/kw,0,0)
a2=k.modifiers.new('ay','ARRAY'); a2.count=rows; a2.relative_offset_displace=(0,-gy/kh,0)
for m_ in list(k.modifiers):
    if m_.type=='BEVEL': k.modifiers.move(list(k.modifiers).index(m_),0)
tp=rrect('pad',0.85,0.5,0.03,0.004,material=pad); tp.location=(0,-1.2,BT+0.002)
# couvercle : charnière au bord arrière (y=0,z=BT)
lw,lh,ld=BW,1.5,0.045
lid=rrect('lid',lw,lh,0.055,ld,bev=0.015,material=alu_l)
lg=rrect('lg',lw-0.03,lh-0.03,0.045,0.004,material=black); lg.location.z=ld/2+0.0005
hole=rrect('hole',2.275,1.38,0.02,0,material=holdout_mat()); hole.location=(0,0.005,ld/2+0.003)
pivot=bpy.data.objects.new('pivot',None); bpy.context.collection.objects.link(pivot)
pivot.location=(0,0.0,BT+0.012)
for o in (lid,lg,hole):
    o.parent=pivot; o.location.y+=lh/2+0.0 if o is lid else 0
lg.location=(0,lh/2,ld/2+0.0005); hole.location=(0,lh/2+0.005,ld/2+0.003); lid.location=(0,lh/2,0)
# angle : le couvercle s'ouvre (face interne vers la caméra)
pivot.rotation_euler=(math.radians(105),0,0)
hing=box('hinge',1.9,0.04,0.035,0.012,alu_d,(0,0.0,BT+0.012))
root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
for o in bpy.data.objects:
    if o.type=='MESH' and o.parent is None: o.parent=root
pivot.parent=root
root.matrix_world=Matrix.Rotation(math.radians(-18),4,'Z')@Matrix.Translation((0,0.5,-0.4))
light('key',(-4,-4,5),(0,0,0.5),4,1300,sy=3)
light('rim',(5,-1,3),(0,0,0.5),1.5,700,(0.7,0.8,1.0),sy=3)
light('top',(0,-1,6),(0,0,0),3,500,sy=3)
camera((0,0,0.55),0,13,10.5,lens=80)
RW,RH=int(sys.argv[-3]),int(sys.argv[-2]); render_cfg(RW,RH,int(sys.argv[-1]))
bpy.context.scene.render.filepath='/tmp/bl/laptop.png'; bpy.ops.render.render(write_still=True)
bpy.context.view_layer.update()
c,sz=corners(hole); json.dump({'corners':c,'size':sz,'res':[RW,RH]},open('/tmp/bl/laptop.json','w')); print(c)
