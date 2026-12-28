# Original scenery for the site: misty ridges under a soft sky, one palette per section.
import numpy as np, sys
from PIL import Image
OUT=sys.argv[1]
def noise1(n,octs,rng,p=.52,base=3):
    x=np.linspace(0,1,n); y=np.zeros(n); a=1
    for o in range(octs):
        k=base*2**o; pts=rng.uniform(-1,1,k+3); i=x*k; f=i%1; f=f*f*(3-2*f) if o<2 else f; j=i.astype(int); y+=a*(pts[j]*(1-f)+pts[j+1]*f); a*=p
    return y
def fbm(w,h,rng,sx,sy,octs=6):
    out=np.zeros((h,w),np.float32); a=1;t=0
    for o in range(octs):
        g=rng.uniform(0,1,(sy*2**o+2,sx*2**o+2)).astype(np.float32)
        out+=a*np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC)); t+=a; a*=.5
    return out/t
def hexc(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)
def scene(name,W,H,seed,sky,sun,glow,far,near,horizon,layers,cloud,amp=.16):
    rng=np.random.default_rng(seed); yy=np.linspace(0,1,H,dtype=np.float32)[:,None]; xx=np.linspace(0,1,W,dtype=np.float32)[None,:]
    cols=np.stack([hexc(c) for c in sky]); pos=np.linspace(0,horizon+.05,len(sky)); img=np.stack([np.interp(yy[:,0],pos,cols[:,c]) for c in range(3)],-1)[:,None,:].repeat(W,1).astype(np.float32)
    d=np.sqrt(((xx-sun[0])*W/H)**2+(yy-sun[1])**2); g=np.exp(-(d/sun[2])**2)[...,None]; img=img*(1-.85*g)+hexc(glow)*.85*g
    n=fbm(W,H,rng,3,7); c=np.clip((n-.5)*5,0,1)*np.clip(1-abs(yy-horizon*.5)/(horizon*.62),0,1)*cloud; lit=np.clip((n-np.roll(n,14,0))*9+.55,0,1)[...,None]
    img=img*(1-c[...,None])+(hexc(sky[0])*.35+hexc('#FFFFFF')*.65)*c[...,None]*(.96+.04*lit)
    F,N=hexc(far),hexc(near); hz=img[int(H*horizon),W//2]
    for l in range(layers):
        t=l/(layers-1); y0=horizon+(1.02-horizon)*t**1.15; r=noise1(W,8,rng,base=3+l//2); r=r/np.abs(r).max(); top=y0-(.35+r*.65)*amp*(1.05-.55*t)
        a=np.clip((yy-top[None,:])*H/1.6,0,1); col=F*(1-t)+N*t; depth=np.clip((yy-top[None,:])/.20,0,1)[...,None]
        mist=hz*(1-t*.75)+col*t*.75; body=col*(1-depth*.72)+mist*depth*.72
        tex=(fbm(W,H,rng,40,24,3)-.5)[...,None]*(10+16*t); img=img*(1-a[...,None])+(body+tex)*a[...,None]
    img+=rng.normal(0,1.6,(H,W,1)); Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(f"{OUT}/{name}.webp",quality=86,method=5); print(name)
S={
 'hero':(2560,1700,7,['#7FB2EE','#A9CDF5','#D6E8FA','#F6EFE6'],(.74,.40,.42),'#FFF3DC','#A9C6E6','#174E85',.62,7,0,.17),
 'blue':(2000,1200,21,['#6FA8EC','#A6CCF6','#E4F0FC'],(.25,.45,.4),'#FFFFFF','#A5C5EA','#0F4C87',.52,7,.7,.2),
 'amber':(2000,1200,33,['#F2A66B','#F9C99A','#FDEBD3'],(.68,.46,.38),'#FFF6E2','#EDB48C','#8A3E1E',.52,7,.55,.2),
 'green':(2000,1200,45,['#8CCBC0','#BCE3D8','#EEF7EE'],(.35,.42,.4),'#FFFDF0','#A7D2C2','#14584A',.52,7,.55,.2),
 'violet':(2000,1200,58,['#5C63C9','#A08FE0','#F0CFE0'],(.6,.5,.36),'#FFE6DC','#A79ADB','#2B2670',.52,7,.55,.2),
 # Low mountains under a tall sky, for headers with no product screen: the words stay on the sky.
 'low':(2560,1200,64,['#7FB2EE','#A9CDF5','#D6E8FA','#F6EFE6'],(.72,.5,.46),'#FFF3DC','#A9C6E6','#174E85',.86,4,0,.13),
 'top-amber':(2560,1500,71,['#F7C08F','#FAD9B5','#FDEFDD'],(.3,.4,.42),'#FFF8EA','#F0C19B','#A34F28',.64,7,0,.16),
 'top-green':(2560,1500,83,['#A5D9CC','#CBEADF','#F1F8EF'],(.7,.38,.42),'#FFFEF3','#B2DACB','#1C6655',.64,7,0,.16),
 'top-violet':(2560,1500,97,['#B5ACF0','#D3CBF7','#F6E6EE'],(.32,.42,.42),'#FFF1EA','#BDB2E8','#443B96',.64,7,0,.16),
}
n=sys.argv[2]; scene(n,*S[n])
