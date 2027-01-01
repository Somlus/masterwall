"""One wallpaper file per work. No fixed size, so a browser draws it at exactly the
window's size, and the rules inside compare the window's shape with the picture's.
  #fit  fill the window unless that would crop too much, then the dark mat
  #dark, #sand  always on a mat
In a window taller than it is wide, #fit always fills it: up to 70 wide to 100 high with the
second image, a part of the picture chosen for that, and from there to square with the first."""
import base64
def svg(jpg,w,h,fx,fy,sides,ends,dark,sand,tall,tr,tf,wf):
    r=w/h; b64=base64.b64encode(open(jpg,'rb').read()).decode()
    t64=base64.b64encode(open(tall,'rb').read()).decode()
    lo,hi=r*(1-sides),r/(1-ends)   # narrower window: sides cut. wider window: top and bottom cut
    k=lambda v:f'{round(v*10000)}/10000'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><style>
svg{{--r:{r:.5f};--mat:{dark};--deep:.55;--lit:.10;
--aw:calc(100vw - 48px);--ah:calc(100vh - 122px);--l:24px;
--w:min(var(--aw),calc(var(--ah)*var(--r)));--h:calc(var(--w)/var(--r));
--x:max(var(--l),calc((100vw - var(--w))/2));--y:calc(58px + (var(--ah) - var(--h))/2)}}
@media (min-aspect-ratio:1/1){{svg{{--l:290px;--aw:calc(100vw - 314px)}}}}
#bg{{width:100%;height:100%;fill:var(--mat)}}
.at{{x:var(--x);y:var(--y);width:var(--w);height:var(--h)}}
#s1{{fill:#000;opacity:var(--deep);filter:url(#soft);transform:translateY(7px)}}
#cut{{x:calc(var(--x) - 5px);y:calc(var(--y) - 5px);width:calc(var(--w) + 10px);height:calc(var(--h) + 10px);fill:var(--mat);stroke:#fff;stroke-opacity:var(--lit)}}
#edge{{fill:none;stroke:#000;stroke-opacity:.45}}
#sand:target~*{{--mat:{sand};--deep:.34;--lit:.55}}
@media (min-aspect-ratio:{k(lo)}) and (max-aspect-ratio:{k(hi)}){{
#dark:not(:target)~#sand:not(:target)~*{{--w:max(100vw,calc(100vh*var(--r)));--h:calc(var(--w)/var(--r));--x:calc((100vw - var(--w))*{fx});--y:calc((100vh - var(--h))*{fy})}}
#dark:not(:target)~#sand:not(:target)~.mat{{display:none}}}}
#tall{{display:none}}
@media (max-aspect-ratio:9999/10000){{
#dark:not(:target)~#sand:not(:target)~*{{--w:max(100vw,calc(100vh*var(--r)));--h:calc(var(--w)/var(--r));--x:calc((100vw - var(--w))*{wf:.4f});--y:calc((100vh - var(--h))*.5)}}
#dark:not(:target)~#sand:not(:target)~.mat{{display:none}}}}
@media (max-aspect-ratio:{k(tr)}){{
#dark:not(:target)~#sand:not(:target)~#wide{{display:none}}
#dark:not(:target)~#sand:not(:target)~#tall{{display:block;--r:{tr:.5f};--x:calc((100vw - var(--w))*{tf:.4f})}}}}
</style><defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter></defs>
<g id="fit"/><g id="dark"/><g id="sand"/><rect id="bg" class="mat"/><rect id="s1" class="at mat"/><rect id="cut" class="mat"/>
<image id="wide" class="at" preserveAspectRatio="none" xlink:href="data:image/webp;base64,{b64}"/><image id="tall" class="at" preserveAspectRatio="none" xlink:href="data:image/webp;base64,{t64}"/><rect id="edge" class="at mat"/></svg>'''
