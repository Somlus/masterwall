import json,os,sys,io,colorsys,base64,hashlib
from PIL import Image,ImageCms
from works import WORKS,TALL
import mksvg
LONG=int(sys.argv[1]) if len(sys.argv)>1 else 2400; Q=int(sys.argv[2]) if len(sys.argv)>2 else 80
TH=int(sys.argv[3]) if len(sys.argv)>3 else 1900; TQ=int(sys.argv[4]) if len(sys.argv)>4 else 72
OUT='../desk/pic'; os.makedirs(OUT,exist_ok=True)
def mat(im,L):   # beige tinted by the picture
    px=list(im.resize((48,48)).getdata()); a=[sum(p[i] for p in px)/len(px) for i in range(3)]
    m=[.62*b+.38*x for b,x in zip((196,172,136),a)]; h,l,s=colorsys.rgb_to_hls(*[v/255 for v in m])
    h=min(36,max(20,h*360-6))/360
    return '#%02x%02x%02x'%tuple(round(v*255) for v in colorsys.hls_to_rgb(h,L,min(.24,max(.11,s*.75))))
def lum(im):
    f=lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    px=list(im.resize((64,40)).getdata()); return sum(.2126*f(r/255)+.7152*f(g/255)+.0722*f(b/255) for r,g,b in px)/len(px)
srgb=ImageCms.createProfile('sRGB'); meta={}; total=0
for (i,q,title,artist,year,place,sub,reg,fx,fy,sides,ends,tr,quest) in WORKS:
    im=Image.open(f'big/{q}.jpg'); icc=im.info.get('icc_profile'); im=im.convert('RGB')
    if icc:
        try: im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(icc)),srgb,outputMode='RGB')
        except Exception as e: print(i,'icc',e)
    w,h=im.size; im=im.crop((round(w*tr[0]),round(h*tr[1]),round(w*(1-tr[2])),round(h*(1-tr[3]))))
    big=im; im=im.copy(); im.thumbnail((LONG,LONG),Image.LANCZOS)
    # the tall part
    a,p=TALL[i]; bw,bh=big.size; iw=round(bh*.7); x=min(round(a*bw),bw-iw)
    part=big.crop((x,0,x+iw,bh)); part.thumbnail((TH,TH),Image.LANCZOS); part.save('t/tall.webp','WEBP',quality=TQ,method=6); tr=part.width/part.height
    pw=.462*bh; tf=min(1,max(0,(p*bw-x)/(iw-pw)))
    aw=.85*bh; wf=min(1,max(0,(x+iw/2-aw/2)/(bw-aw)))
    clean=Image.new('RGB',im.size); clean.paste(im)   # nothing but pixels goes in the file
    clean.save('t/p.webp','WEBP',quality=Q,method=6)
    dark,sand=mat(im,.17),mat(im,.57)
    s=mksvg.svg('t/p.webp',*im.size,fx,fy,sides,ends,dark,sand,'t/tall.webp',tr,tf,wf)
    open(f'{OUT}/{i}.svg','w').write(s); total+=len(s)
    r=im.width/im.height
    meta[i]=dict(q=q,w=im.width,h=im.height,ratio=round(r,4),lo=round(r*(1-sides)*10000),hi=round(r/(1-ends)*10000),dark=dark,sand=sand,over='light' if lum(im)>.18 else 'dark',lum=round(lum(im),3),tall=round(lum(part.crop((round(tf*(part.width-.462*part.height)),0,round(tf*(part.width-.462*part.height)+.462*part.height),part.height))),3),tallsize=part.size,bytes=len(s),sha=hashlib.sha256(s.encode()).hexdigest()[:8])
json.dump(meta,open('meta.json','w'),indent=1); print(len(meta),'works',round(total/1e6,2),'MB', {k:(v['bytes']//1000,v['over'],v['lum'],v['tall'],v['tallsize']) for k,v in meta.items()})
