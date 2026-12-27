import sys; sys.path.insert(0,'/tmp/bl')
from models import *
reset(); setup_world()
W,H,D=2.5,1.46,0.07
plastic=mat('plastic',(0.012,0.013,0.016),rough=0.32,coat=0.4)
black=mat('glass',(0.004,0.004,0.006),rough=0.05,coat=1.0,coat_rough=0.01)
metal=mat('metal',(0.16,0.17,0.2),metal=1,rough=0.25)
body=rrect('body',W,H,0.03,D,bev=0.012,material=plastic)
glass=rrect('glass',W-0.02,H-0.02,0.025,0.004,material=black); glass.location.z=D/2+0.0005
hole=rrect('hole',2.42,1.372,0.012,0,material=holdout_mat()); hole.location.z=D/2+0.003; hole.location.y=0.012
rear=rrect('rear',W-0.5,H-0.4,0.05,0.05,bev=0.015,material=plastic); rear.location.z=-D/2-0.025
neck=box('neck',0.2,0.26,0.05,0.012,metal,(0,-H/2-0.06,-0.07))
foot=box('foot',1.15,0.03,0.42,0.012,metal,(0,-H/2-0.2,-0.07))
root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
for o in bpy.data.objects:
    if o.type=='MESH': o.parent=root
root.matrix_world=Matrix.Rotation(math.radians(-22),4,'Z')@Matrix.Rotation(math.radians(90-3),4,'X')
light('key',(-4,-3,4),(0,0,0),3.5,1100,sy=3)
light('rim',(5,-2,2),(0,0,0),1.5,600,(0.7,0.8,1.0),sy=3)
light('fill',(0,-5,-2),(0,0,0),3,120)
camera((0,-0.2,0),0,4,9.6,lens=80)
RW,RH=int(sys.argv[-3]),int(sys.argv[-2]); render_cfg(RW,RH,int(sys.argv[-1]))
bpy.context.scene.render.filepath='/tmp/bl/tv.png'; bpy.ops.render.render(write_still=True)
c,sz=corners(hole); json.dump({'corners':c,'size':sz,'res':[RW,RH]},open('/tmp/bl/tv.json','w')); print(c)
