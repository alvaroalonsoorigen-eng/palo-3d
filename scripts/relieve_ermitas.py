"""Relieve fino del IGN (MDT05) alrededor de Santa Brígida y Santa Bárbara. Escribe src/mundo/palo/ermitasRelieve.json. Uso: python scripts/relieve_ermitas.py"""
import urllib.request,json
LA,LO,GX,GZ,ALT=42.3232,.244,82430.263,111079.533,706.1;O={}
for n,x,z in(('bri',-78.3,1105.4),('bar',-1023.7,485.1)):
    R=102;s,w,N,E=LA-(z+R)/GZ,LO+(x-R)/GX,LA-(z-R)/GZ,LO+(x+R)/GX
    u=f'https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&REQUEST=GetCoverage&VERSION=2.0.1&COVERAGEID=Elevacion4258_5&SUBSET=Lat({s},{N})&SUBSET=Long({w},{E})&FORMAT=ArcGrid'
    t=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'pueblo-3d-local'}),timeout=50).read().decode('ascii','replace');t=t[t.find('ncols'):].split('--wcs')[0];L=t.split('\n')
    H={l.split()[0]:float(l.split()[1]) for l in L[:9] if l[:1].isalpha()};V=[[float(v)-ALT for v in l.split()] for l in L if len(l.split())>20]
    dx,dy=H.get('dx',H.get('cellsize')),H.get('dy',H.get('cellsize'));nx,nz=len(V[0]),len(V)
    # Primera celda (centro) de la fila norte, en metros del modelo.
    O[n]={'x0':round((H['xllcorner']+dx/2-LO)*GX,2),'z0':round((LA-(H['yllcorner']+dy*(nz-.5)))*GZ,2),'px':round(dx*GX,4),'pz':round(dy*GZ,4),'nx':nx,'nz':nz,'v':[round(v*10) for r in V for v in r]};print(n,{k:v for k,v in O[n].items() if k!='v'})
    q=O[n];i,j=round((x-q['x0'])/q['px']),round((z-q['z0'])/q['pz'])
    for b in range(j-4,j+5):print(' '.join('%6.1f'%(q['v'][b*nx+a]/10) for a in range(i-5,i+6)))
json.dump(O,open('src/mundo/palo/ermitasRelieve.json','w'),separators=(',',':'))
