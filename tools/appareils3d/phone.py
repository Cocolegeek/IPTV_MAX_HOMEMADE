import sys; sys.path.insert(0,'/tmp/bl')
from models import *
reset(); setup_world()
W,H,D=1.0,2.06,0.10
frame=mat('frame',(0.07,0.08,0.10),metal=1,rough=0.28)
black=mat('glass',(0.005,0.005,0.007),rough=0.04,coat=1.0,coat_rough=0.01)
body=rrect('body',W,H,0.16,D,bev=0.035,material=frame)
glass=rrect('glass',W-0.04,H-0.04,0.14,0.004,material=black); glass.location.z=D/2+0.0005
hole=rrect('hole',0.92,1.96,0.12,0,material=holdout_mat()); hole.location.z=D/2+0.003
# boutons latéraux
btn=mat('btn',(0.09,0.10,0.13),metal=1,rough=0.3)
for y,hh in ((0.35,0.30),(-0.05,0.12)):
    b=box('btn',0.03,hh,0.05,0.008,btn,(W/2+0.008,y,0)); 
# dos (verre mat) pour l'épaisseur visible
backm=mat('back',(0.05,0.06,0.09),metal=0.2,rough=0.5)
back=rrect('back',W-0.02,H-0.02,0.15,0.004,material=backm); back.location.z=-D/2-0.0005
for o in (body,glass,hole,back):
    o.rotation_euler=(0,0,0)
root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
for o in bpy.data.objects:
    if o.type=='MESH': o.parent=root
root.matrix_world=Matrix.Rotation(math.radians(20),4,'Z')@Matrix.Rotation(math.radians(90-4),4,'X')
bpy.context.view_layer.update()
light('key',(-3.5,-2.5,4),(0,0,0),3.0,900,sy=4.5)
light('rim',(3.8,-1.2,2.5),(0,0,0),1.2,500,(0.7,0.8,1.0),sy=4)
light('fill',(0.5,-4,-1.5),(0,0,0),3,90)
camera((0,0,0),0,4,7.4,lens=80)
RW,RH=int(sys.argv[-3]),int(sys.argv[-2])
render_cfg(RW,RH,int(sys.argv[-1]))
bpy.context.scene.render.filepath='/tmp/bl/phone.png'
bpy.ops.render.render(write_still=True)
c,sz=corners(hole); json.dump({'corners':c,'size':sz,'res':[RW,RH]},open('/tmp/bl/phone.json','w'))
print(c)
