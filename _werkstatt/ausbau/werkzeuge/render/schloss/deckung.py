from basis import *
a=bild_lesen(FERTIG+'/z01.png')[...,:3]; b=bild_lesen(FERTIG+'/z01-x.png')[...,:3]
def k(i):
    m=(i.min(2)<.985); y=np.where(m.any(1))[0]; x=np.where(m.any(0))[0]; return x[0],x[-1],y[0],y[-1],m
ka,kb=k(a),k(b); print('Kasten',ka[:4],kb[:4]); d=ka[4]^kb[4]; print('Maske abweichend %.3f %%'%(d.sum()/ka[4].sum()*100))
png_schreiben(PROBE+'/deckung.png',((a+b)/2*255).astype(np.uint8))
