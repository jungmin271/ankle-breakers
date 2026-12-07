import json,sys,math
import numpy as np
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
shots=json.load(open('/tmp/pose.json'))
def hull(pts):
    pts=sorted(set(map(tuple,pts)))
    if len(pts)<3:return pts
    cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[]
    for p in pts:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0:lo.pop()
        lo.append(p)
    up=[]
    for p in reversed(pts):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0:up.pop()
        up.append(p)
    return lo[:-1]+up[:-1]
def geom_pts(m):
    t=m['t'];a=m['a'];P=[]
    if t=='Cylinder':
        rt,rb,h=a[0],a[1],a[2]
        for k in range(12):
            th=k/12*2*math.pi
            P.append((rt*math.cos(th),h/2,rt*math.sin(th)));P.append((rb*math.cos(th),-h/2,rb*math.sin(th)))
    elif t=='Sphere':
        r=a[0]
        for i in range(7):
            ph=i/6*math.pi
            for k in range(12):
                th=k/12*2*math.pi;P.append((r*math.sin(ph)*math.cos(th),r*math.cos(ph),r*math.sin(ph)*math.sin(th)))
    elif t=='Box':
        w,h,d=a[:3]
        for sx in(-1,1):
            for sy in(-1,1):
                for sz in(-1,1):P.append((sx*w/2,sy*h/2,sz*d/2))
    elif t=='Lathe':
        for (r,y) in a[0]:
            for k in range(12):
                th=k/12*2*math.pi;P.append((r*math.cos(th),y,r*math.sin(th)))
    elif t=='Cone':
        r,h=a[0],a[1]
        for k in range(8):
            th=k/8*2*math.pi;P.append((r*math.cos(th),-h/2,r*math.sin(th)))
        P.append((0,h/2,0))
    return P
def tf(M,p):
    x,y,z=p
    return (M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14])
def draw(ax,shot,yaw):
    c,s=math.cos(yaw),math.sin(yaw)
    items=[]
    ang=shot['ang']
    for m in shot['meshes']:
        P=[tf(m['m'],p) for p in geom_pts(m)]
        if not P:continue
        out=[]
        for (x,y,z) in P:
            x-=shot['px'];z-=shot['pz']
            xr=x*math.cos(ang)-z*math.sin(ang); zr=x*math.sin(ang)+z*math.cos(ang)
            u=xr*c+zr*s; w=-xr*s+zr*c
            out.append((u,y,w))
        items.append((np.mean([o[2] for o in out]),[(o[0],o[1]) for o in out],m['c']))
    items.sort(key=lambda t:t[0])
    for d,pts,col in items:
        h=hull(pts)
        if len(h)>=3:
            ax.add_patch(Polygon(h,closed=True,fc='#%06x'%(col or 0x888888),ec='#00000055',lw=.4))
    ax.set_xlim(-1.1,1.1);ax.set_ylim(-.05,3.1);ax.set_aspect('equal');ax.axis('off');ax.axhline(0,color='#888',lw=.6)
sel=sys.argv[1:] or [s['name'] for s in shots]
sel=[s for s in shots if any(k in s['name'] for k in sel)]
cols=len(sel);fig,axs=plt.subplots(2,cols,figsize=(2.4*cols,8),squeeze=False)
for i,sh in enumerate(sel):
    draw(axs[0][i],sh,math.pi/2)
    axs[0][i].set_title(sh['name'],fontsize=9)
    draw(axs[1][i],sh,0.6)
plt.tight_layout();plt.savefig('/tmp/pose.png',dpi=90)
print('saved',len(sel))
