# Rebuild the Canva export's raster gradient fills as vector linearGradients (each embedded PNG is a plain linear gradient).
import re,base64,io,sys,numpy as np
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
grads=[]
def fit(b64,k):
    im=np.asarray(Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB')).astype(float)
    h,w,_=im.shape; ys,xs=np.mgrid[0:h,0:w]; xs=xs.ravel()+.5; ys=ys.ravel()+.5
    P=im.reshape(-1,3)
    X=np.c_[np.ones(h*w),xs/w,ys/h]; coef,*_=np.linalg.lstsq(X,P,rcond=None)
    u,_,_=np.linalg.svd(coef[1:,:]); dv=u[:,0]
    g=np.array([dv[0]/w,dv[1]/h]); tr=xs*g[0]+ys*g[1]; t0,t1=tr.min(),tr.max()
    p0=g*t0/(g@g); p1=g*t1/(g@g)
    t=(tr-t0)/(t1-t0); N=24; bins=np.minimum((t*N).astype(int),N-1)
    cols=[];pos=[]
    for b in range(N):
        mk=bins==b
        if mk.any(): cols.append(P[mk].mean(0)); pos.append(t[mk].mean())
    cols=np.array(cols);pos=np.array(pos)
    # greedy stop reduction: keep a stop if linear interpolation from last kept misses by >1.5
    keep=[0]
    for i in range(1,len(pos)-1):
        a=keep[-1]; j=i+1
        f=(pos[i]-pos[a])/(pos[j]-pos[a]); est=cols[a]*(1-f)+cols[j]*f
        if np.abs(est-cols[i]).max()>1.5: keep.append(i)
    keep.append(len(pos)-1)
    stops=''.join(f'<stop offset="{pos[i]:.3f}" stop-color="#{"".join("%02x"%int(round(c)) for c in cols[i])}"/>' for i in keep)
    gid=f'vg{k}'
    grads.append(f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{p0[0]:.1f}" y1="{p0[1]:.1f}" x2="{p1[0]:.1f}" y2="{p1[1]:.1f}">{stops}</linearGradient>')
    return gid,w,h
k=[0]
def rep(m):
    tag=m.group(0)
    b64=re.search(r'base64,([^"]+)',tag).group(1)
    gid,w,h=fit(b64,k[0]); k[0]+=1
    return f'<rect x="0" y="0" width="{w}" height="{h}" fill="url(#{gid})"/>'
s=re.sub(r'<image [^>]*?/>',rep,s)
s=s.replace('<defs>','<defs>'+''.join(grads),1)
open(dst,'w').write(s); print(k[0],'images ->',len(s),'bytes')
