"""Pinar y árboles junto al santuario de Bruis: copas verdes de la ortofoto del IGN (1 px = 10 cm). Uso: python bruis_arboles.py orto.jpg. Alturas ESTIMADAS."""
import sys,random,json
from PIL import Image,ImageFilter,ImageDraw
random.seed(7);o=Image.open(sys.argv[1]).convert('RGB');m=o.resize((180,140),Image.BOX).filter(ImageFilter.GaussianBlur(1.2))
def verde(x,z):
    i,j=int(x-850),int(z+390)
    if not(0<=i<180 and 0<=j<140):return False
    r,g,b=m.getpixel((i,j));return g>=r-1 and g>b+2 and r+g+b<330
# Zonas de pino (el resto, frondosas): al norte de la pista y al este del santuario.
pino=lambda x,z:(z<-343 and x>925) or (x>970 and z<-300) or z<-352
NO=[(918,957,-338,-311),(943,985,-322,-280)] # edificios
L=[]
for _ in range(26000):
    x,z=850+random.random()*180,-390+random.random()*140
    if any(a<x<b and c<z<d for a,b,c,d in NO) or not verde(x,z):continue
    p=pino(x,z);sep=4.3 if p else 4.0
    if any((x-t[0])**2+(z-t[1])**2<sep*sep for t in L):continue
    r=(2.3+random.random()*0.7) if p else 1.5+random.random()*0.9
    L.append([round(x,1),round(z,1),round(r,2),6 if p else 1,round((8+random.random()*3) if p else r*2.3+0.8,1)])
# Árboles sueltos leídos a ojo en la misma foto: [x, z, radio, especie, alto].
L=[t for t in L if not(925<t[0]<955 and -318<t[1]<-296)]
L+=[[958.5,-326,5,1,9.5],[966.5,-317.5,2.6,1,5],[936,-313.5,3.2,1,6],[931,-310.5,2.6,1,5.2],[938,-303,3,1,6],[949.5,-304.5,3.6,1,6.8],[944,-300.5,2.2,1,4.6],[947.5,-289.5,4.6,1,8.5],[886,-313.5,4.4,1,8],[1007,-297,4.6,1,8.5]]
L=[t for i,t in enumerate(L) if not any((t[0]-u[0])**2+(t[1]-u[1])**2<9 for u in L[i+1:])]
# Fuera la copa falsa del campo, las que pisan un árbol grande y las que taparían la portada (allí ya están los árboles podados, según Street View).
G=[t for t in L if t[2]>=4.3]
L=[t for t in L if t[2]>=4.3 or not((t[0]<880 and t[1]<-370) or (906<t[0]<926 and -328<t[1]<-304) or any((t[0]-u[0])**2+(t[1]-u[1])**2<(u[2]+1)**2 for u in G))]
open('src/mundo/palo/bruisArboles.ts','w').write('/** Pinar y árboles de Bruis: [x, z, radio, especie, alto]. Lo escribe scripts/bruis_arboles.py a partir de la ortofoto; alturas estimadas. */\nexport const ARBOLES_BRUIS: number[][] = '+json.dumps(L)+';\n')
q=ImageDraw.Draw(o)
for x,z,r,t,h in L:q.ellipse([(x-r-850)*10,(z-r+390)*10,(x+r-850)*10,(z+r+390)*10],outline='red' if t==6 else 'cyan',width=3)
o.resize((1100,856)).save(sys.argv[1].replace('.jpg','-arb.jpg'));print(len(L))
