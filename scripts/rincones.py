"""Quita del modelo la valla galvanizada del solar (no existe) y la tapia lisa de la calle Baja, que ahora van a mano en src/mundo/palo/rincones.ts, y aclara el arbolado de la entrada de Bruis. Repetible."""
import json,math
p='public/data/pueblo.json';d=json.load(open(p))
for t in ([-26.7,-15.9],[16.6,-13.6]):
    for i,q in enumerate(d['tapias']):
        if q[:2]==t: d['tapias'].pop(i);d['tapiaTipos'].pop(i);print('fuera',t);break
json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
f='src/mundo/palo/bruisArboles.ts';s=open(f).read();i,j=s.index('= [')+2,s.rindex(']')+1;A=json.loads(s[i:j])
L=[(861,-305.6),(885.9,-321.8),(928.2,-337.3),(958.3,-333.8)]
def dist(x,z):
    r=9e9
    for (a,b),(c,e) in zip(L,L[1:]):
        t=max(0,min(1,((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2)));r=min(r,math.hypot(x-a-t*(c-a),z-b-t*(e-b)))
    return r
B=[]; fuera=[]
for a in A:
    # Delante de la iglesia y al sur del seto los árboles reales son los podados, sin hoja: van en fase2.ts. En el propio camino no hay ninguno.
    if a[3]==1 and ((866<a[0]<913 and -326<a[1]<-299) or dist(a[0],a[1])<3.4): fuera.append(a)
    else: B.append(a)
print(len(A),len(B),fuera)
open(f,'w').write(s[:i]+json.dumps(B)+s[j:])

# --- Final de la calle Nueva: la valla va a mano (rincones.ts), se despejan las explanadas y los árboles de la valla son olivos (Street View P25)
import json as _j
_P=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','public','data','pueblo.json');_d=_j.load(open(_P))
_i=[k for k,t in enumerate(_d['tapias']) if t[:2]==[17.7,201]]
for k in _i:
    _d['tapias'].pop(k)
    for c in ('tapiaTipos',):
        if isinstance(_d.get(c),list) and len(_d[c])>k: _d[c].pop(k)
_libre=lambda x,z: not (3<x<23 and 290<z<304.5 or 11<x<17 and 303<z<306 or 26<x<44 and 289<z<297.5 or 38<x<44 and 296<z<307 or 31<x<40 and 302<z<308 or 23<x<29 and 294<z<308 or abs(x-15.6)<3 and abs(z-272.4)<3.5 or abs(x-21.4)<2.6 and abs(z-262.6)<4)
_d['arboles']=[([a[0]+1.2 if a[0]<21.5 else a[0],a[1],a[2]*.85,7,min(a[4],5.6)]+a[5:] if a[3]!=7 and 19<a[0]<26 and 234<a[1]<290 else a) for a in _d['arboles'] if _libre(a[0],a[1])]
_j.dump(_d,open(_P,'w'),ensure_ascii=False,separators=(',',':'))
