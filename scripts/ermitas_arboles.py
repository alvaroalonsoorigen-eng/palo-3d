"""Encinar alrededor de las tres ermitas de Palo: copas oscuras de la ortofoto del IGN (1 px = 10 cm). Uso: python ermitas_arboles.py carpeta. Alturas ESTIMADAS."""
import sys,random,json
from PIL import Image,ImageFilter,ImageDraw
D=sys.argv[1].rstrip('/')+'/';random.seed(11);T=[];W=Image.new('RGB',(1950,650))
# centro de la foto, edificios que no se pisan [x0,x1,z0,z1] y claros delante de cada entrada (x, z, radio)
S={'clem':(-590,-125,[(-571,-553,-134,-116)],[(-577,-112,4.5),(-571,-118,4)]),
   'brig':(-94,1108,[(-79,-66,1099,1113)],[(-84.5,1106,6)]),
   'barb':(-1040,488,[(-1066,-1048,455,470),(-1033,-1018,470,493),(-1012,-990,475,495)],[(-1031.5,483,5)])}
for i,(n,(X,Z,E,C)) in enumerate(S.items()):
    o=Image.open(D+n+'.jpg').convert('RGB');m=o.resize((320,320),Image.BOX).filter(ImageFilter.GaussianBlur(1.6));p=m.load();L=[]
    def osc(x,z):
        a,b=int((x-X+80)*2),int((z-Z+80)*2)
        if not(0<=a<320 and 0<=b<320):return False
        r,g,bl=p[a,b];return r+g+bl<248 and g>=r-3 and g>=bl-6
    for t in range(60000):
        x,z=X-80+random.random()*160,Z-80+random.random()*160
        if not osc(x,z) or any(a-1.5<x<b+1.5 and c-1.5<z<d+1.5 for a,b,c,d in E) or any((x-a)**2+(z-b)**2<r*r for a,b,r in C):continue
        # Radio: lo que aguanta la mancha oscura alrededor.
        r=1.0
        while r<2.6 and sum(osc(x+r*u,z+r*v) for u,v in((1,0),(-1,0),(0,1),(0,-1)))>=3:r+=0.4
        if any((x-q[0])**2+(z-q[1])**2<((r+q[2])*0.78)**2 for q in L):continue
        L.append([round(x,1),round(z,1),round(r,2),4,round(1.3+r*1.55+random.random()*0.7,1)])
    q=ImageDraw.Draw(o)
    for x,z,r,_,h in L:q.ellipse([(x-r-X+80)*10,(z-r-Z+80)*10,(x+r-X+80)*10,(z+r-Z+80)*10],outline='cyan',width=4)
    W.paste(o.resize((645,650)),(i*650,0));print(n,len(L));T+=L
W.save(D+'copas.jpg')
open('src/mundo/palo/ermitasArboles.ts','w').write('/** Encinar de las tres ermitas: [x, z, radio, especie, alto]. Lo escribe scripts/ermitas_arboles.py a partir de la ortofoto; alturas estimadas. */\nexport const ARBOLES_ERMITAS: number[][] = '+json.dumps(T,separators=(',',':'))+';\n')
