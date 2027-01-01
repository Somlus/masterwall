"""python3 mkicon.py: put tools/icon.png in the listing as the app's icon.
To change the icon, replace that one file (square, 320 pixels or more) and run this."""
import base64,io,os,re
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); listing=os.path.join(here,'../desk/desk.docket-0')
im=Image.open(os.path.join(here,'icon.png')).convert('RGB').resize((320,320),Image.LANCZOS)
for q in range(84,30,-4):
    b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); t=base64.b64encode(b.getvalue()).decode()
    if len(t)<36000: break
s=open(listing).read()
s,n=re.subn(r"image\+'[^']*'","image+'data:image/webp;base64,"+t+"'",s); assert n==1
open(listing,'w').write(s); print('quality',q,'-',len(t),'characters in the listing')
