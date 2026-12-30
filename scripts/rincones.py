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
