# writes lib/works.hoon and the credits from works.py, meta.json and rights.json
import json,shutil,os
from works import WORKS
M=json.load(open('meta.json')); R=json.load(open('rights.json'))
# credits checked by hand, where Wikidata's is missing or unclear
B={'ejiri':'Later edition, recut about 1930; picture from visipix.com','inwang':'National Museum of Korea','basket':'Private collection','summers-day':'National Gallery, London'}
def t(s): return "'"+s.replace('\\','\\\\').replace("'","\\'")+"'"
NOTE={'pines':'one of a pair of screens','morning-glories':'one of a pair of screens','old-trees':'detail of a handscroll','jewel-rivers':'detail of a handscroll'}
KIND=json.load(open('kinds.json')) # one of the 11 kinds of the big catalogue, for its slider
o=['::  works: the catalogue. Made by a script; one entry for each file in /pic','::','|%','+$  work','  $:  id=@tas  title=@t  artist=@t  year=@t  place=@t','      kind=@tas  question=@t','      credit=@t  licence=@t  source=@t','      ::  its shape, width over height, and the window shapes it fills, each','      ::  times 10.000','      ::','      shape=@ud  lo=@ud  hi=@ud','      ::  its two mats, whether names read on it as on light, and its version','      ::','      dark=@t  sand=@t  over=?(%light %dark)  tag=@t','  ==','++  all','  ^-  (list work)','  :~']
cred=[]
ud=lambda n:f'{n:,}'.replace(',','.')
for w in WORKS:
    i,q=w[0],w[1]; m=M[i]; r=R[q]; lic='CC0' if r['licence']=='CC0' else 'Public domain'
    col=[B[i]] if i in B else r['coll']
    c=col[0] or ''
    if NOTE.get(i): c=(c+'; ' if c else '')+NOTE[i]
    src=r['page']
    o.append('    :*  %'+i); 
    for a in (t(w[2]),t(w[3]),t(w[4]),t(w[5]),'%'+KIND[i],t(w[13]),t(c),t(lic),t(src),ud(round(m['ratio']*10000))+'  '+ud(m['lo'])+'  '+ud(m['hi']),t(m['dark'])+'  '+t(m['sand'])+'  %'+m['over']+'  '+t(m['sha'])): o.append('        '+a)
    o.append('    ==')
    cred.append(f"| {w[2]} | {w[3]} | {w[4]} | {c or 'not recorded'} | {lic} | [Wikimedia Commons]({src}) |")
o+=['  ==','--','']
os.makedirs('../desk/lib',exist_ok=True); open('../desk/lib/works.hoon','w').write('\n'.join(o)); open('credits.md','w').write('| Work | Artist | Date | Collection | Rights | Source |\n|---|---|---|---|---|---|\n'+'\n'.join(cred)+'\n')
print('\n'.join(cred))
