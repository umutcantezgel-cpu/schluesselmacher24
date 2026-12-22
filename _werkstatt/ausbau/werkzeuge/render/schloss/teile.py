"""Bauteile: Europrofilzylinder, Schlüssel, Schrauben. Achse des Zylinders = X, Steg nach unten (−Z). Maße in mm."""
from basis import *

R_KOPF, STEG, TIEF = 8.5, 5.0, 24.5       # Radius rund, halbe Stegbreite, Achse bis Unterkante
SPALT = 5.3                                # halbe Breite der Aussparung für den Schließbart
SCHRAUBE_Z = -20.1
STIFTE = [5.6, 10.2, 14.8, 19.4, 24.0]     # Abstand der Stifte von der Stirnseite
KERBEN = [1.6, 3.3, 2.2, 3.6, 2.7]         # Tiefe der Einschnitte
KL_OBEN, KL_UNTEN = 2.7, -5.5              # Schlüsselhalm: Rücken und Unterkante zur Achse


def euro_umriss(ein=0.0, n=64):
    """Profil (y, z); ein = nach innen versetzt."""
    r, s, rb = R_KOPF-ein, STEG-ein, STEG-ein
    zc = -TIEF+STEG
    w = math.degrees(atan2(-sqrt(r*r-s*s), s))
    p = bogen(0, 0, r, w, 180-w, n)
    p += bogen(0, zc, rb, 180, 360, n//2)
    return p


def halm_profil(g=0.0):
    """Querschnitt des Schlüsselhalms (y, z), g = Luft für den Schlüsselkanal."""
    d, o, u = 1.1+g, KL_OBEN+g, KL_UNTEN-g
    f = .28
    # Nuten: (z oben, z unten, Tiefe, Seite)
    rechts = [(d-.35, o), (d, o-.35), (d, .9-g), (d-.85, .9-g-f), (d-.85, -.7+g+f), (d, -.7+g), (d, u+.3), (d-.3, u)]
    links = [(-d+.3, u), (-d, u+.3), (-d, -3.9+g), (-d+.75, -3.9+g+f), (-d+.75, -2.2-g-f), (-d, -2.2-g), (-d, o-.35), (-d+.35, o)]
    # Kanal: Nuten werden enger, Halm bleibt; oben die Reihenfolge gegen den Uhrzeigersinn ab oben rechts umgedreht
    return rechts+links


def koerper(a, b, mat, spalt=True, ende_a=.45, ende_b=.45):
    o = prisma('koerper', euro_umriss(), -a, b, 'x', ende_a, ende_b, 5, mat)
    return o


def gewinde_innen(r, tiefe, stg, y0, y1, z, mat):
    """Werkzeug zum Abziehen: Kernloch mit Rillen, gesenkt."""
    p = [(y0-1, 0), (y0-1, r+.55), (y0, r+.55), (y0+.55, r)]
    y = y0+.75
    while y+stg < y1-.75:
        p += [(y, r), (y+stg*.5, r+tiefe)]; y += stg
    p += [(y1-.55, r), (y1, r+.55), (y1+1, r+.55), (y1+1, 0)]
    return drehteil('gew', p, 'y', 64, mat, (0, 0, z))


def kern(x0, x1, mat, mat_kanal, seite=-1, kopf=.55, kanal=True):
    """Kern (Drehteil) von Stirnseite x0 bis x1, seite = −1 links, +1 rechts."""
    s = seite
    a = x0+s*kopf
    prof = [(a, 0), (a, 6.55), (a-s*.12, 6.85), (a-s*.45, 7.0), (x0-s*2.6, 7.0), (x0-s*2.6, 6.45), (x1, 6.45), (x1, 0)]
    if s > 0:
        prof = prof[::-1]
    o = drehteil('kern', prof, 'x', 128, mat)
    if kanal:
        w = prisma('kanal', halm_profil(.17), min(a, a-s*31)-(1 if s < 0 else 0), max(a, a-s*31)+(1 if s > 0 else 0), 'x', mats=mat_kanal)
        # Einführschräge am Kanal
        t = halm_profil(.17); nn = innen_normal(t)
        v = [(a+s*.02, *p) for p in [(q[0]-n[0]*.15, q[1]-n[1]*.15) for q, n in zip(t, nn)]]
        v += [(a-s*.15, *p) for p in [(q[0]+n[0]*.02, q[1]+n[1]*.02) for q, n in zip(t, nn)]]
        k = len(t)
        fase = netz('fase', v, [(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)]+[tuple(range(k)), tuple(range(k, 2*k))], mat)
        bool_(o, [w, fase])
    return o


def schliessbart(mat, winkel=0):
    """Schließbart: Ring mit einem Nocken, nach unten (−Z); winkel dreht um die Achse."""
    r = 8.15
    nb, zu = 3.55, -14.7
    w0 = math.degrees(atan2(-sqrt(r*r-nb*nb), nb))
    ring = bogen(0, 0, r, w0, 180-w0, 72)
    nase = [(-nb, -9.0), (-nb, zu+.9), (-nb+.9, zu), (nb-.9, zu), (nb, zu+.9), (nb, -9.0)]
    o = prisma('bart', ring+nase, -4.85, 4.85, 'x', .35, .35, 4, mat)
    # Nocken schmaler als der Ring: seitlich abgesetzt
    for s in (-1, 1):
        q = quader('q', (s*4.05, s*8) if s > 0 else (-8, -4.05), (-9, 9), (-20, -8.45), mat)
        bool_(o, q)
    if winkel:
        o.rotation_euler.x = radians(winkel)
        bpy.context.view_layer.update(); backen(o)
    return o


def zylinder(a=35, b=35, bart=0, m_k=None, m_kern=None, halb=False, kanal=(True, True)):
    """Doppelzylinder (halb: nur linke Seite, rechts 5 mm Überstand mit Schließbart am Ende)."""
    mk = m_k or m_nickel('x'); mb = m_kern or metall('kernflaeche', (.70, .65, .585), .23, .05, 'r', .002, 0, 2.2, .09)
    mi = metall('kanal', (.42, .38, .33), .38, .06, 'x', .003, 0, 1, 0); ms = m_schwarz()
    if halb:
        b = 10
    k = koerper(a, b, mk)
    wz = [quader('luft', (-SPALT, SPALT if not halb else 30), (-20, 20), (-15.5, 20), mk)]
    wz.append(drehteil('bohr', [(-a-1, 0), (-a-1, 7.12), (-a+2.8, 7.12), (-a+2.8, 6.55), (b+(-2.8 if not halb else 1), 6.55)]+([(b-2.8, 7.12), (b+1, 7.12)] if not halb else [])+[(b+1, 0)], 'x', 128, mk))
    wz.append(gewinde_innen(2.1, .38, .8, -STEG, STEG, SCHRAUBE_Z, metall('gewinde', (.60, .55, .48), .3, .06, 'n', .002)))
    bool_(k, wz)
    glatt(k, 28)
    teile = [k]
    kl = kern(-a, -SPALT+.1, mb, mi, -1, kanal=kanal[0]); glatt(kl, 28); teile.append(kl)
    if not halb:
        kr = kern(b, SPALT-.1, mb, mi, 1, kanal=kanal[1]); glatt(kr, 28); teile.append(kr)
    sb = schliessbart(ms, bart)
    if halb:
        pass
    glatt(sb, 28); teile.append(sb)
    # Sicherungsringe zwischen Körper und Schließbart
    for s in ((-1, 1) if not halb else (-1,)):
        ri = drehteil('ring', [(s*4.9, 6.4), (s*5.25, 6.4), (s*5.25, 7.75), (s*4.9, 7.75), (s*4.9, 6.4)], 'x', 96, m_stahl('n') if False else metall('federstahl', (.30, .29, .28), .3, .04, 'n', .001))
        glatt(ri, 28); teile.append(ri)
    return teile


def schluessel(m=None, m_schnitt=None, laenge=29.5, kopf='rund', profil=True, kerben=KERBEN, stifte=STIFTE, dicke=2.2,
               oben=KL_OBEN, unten=KL_UNTEN, reide=12.6, loch=3.0, flach=.45, winkel=48, nuten=None, hals=6.5):
    """Schlüssel in der xz-Ebene, Anschlag bei x=0, Halm nach +x, Einschnitte nach unten (−Z)."""
    m = m or m_nickel('x'); ms = m_schnitt or metall('schnitt', (.86, .70, .40), .22, .05, 'y', .002, 0, 1.6, .05)
    mitte = (oben+unten)/2; h2 = (oben-unten)/2
    rx, rz = reide, reide*1.02
    cx = -(hals+rx*.86)
    # Umriss gegen den Uhrzeigersinn (x, z)
    halm = [(0, unten-2.0), (0, unten), (laenge-h2*.95, unten), (laenge, unten+h2*1.1), (laenge, oben-h2*.5), (laenge-h2*.45, oben), (0, oben), (0, oben+1.5)]
    kopf_w = 180-math.degrees(math.asin(min(.95, (h2+3.0)/rz)))
    if kopf == 'rund':
        r = [(cx+rx*cos(radians(w)), mitte+rz*sin(radians(w))) for w in np.linspace(38, 322, 72)]
    elif kopf == 'eckig':   # gerundetes Achteck
        e = [(cx+rx*c, mitte+rz*s) for c, s in ((.98, .62), (.55, .98), (-.5, .98), (-1, .5), (-1, -.5), (-.5, -.98), (.55, -.98), (.98, -.62))]
        r = runden(e, [2.5]+[3.2]*6+[2.5], 8)
    elif kopf == 'kreis':
        r = [(cx+rx*cos(radians(w)), mitte+rx*sin(radians(w))) for w in np.linspace(30, 330, 72)]
    um = halm+[(-1.2, oben+2.2)]+[(-3.2, oben+2.4)]+r+[(-3.2, unten-2.8), (-1.2, unten-2.8)]
    rad = [.5, .25, .6, .7, .8, .9, .25, .5, .6, 2.5]+[0]*len(r)+[2.5, .6]
    um = runden(um, rad, 6)
    p = prisma('schluessel', um, -dicke/2, dicke/2, 'y', .16, .16, 3, m)
    wz = []
    # Bohrung in der Reide
    wz.append(walze('l', loch, -5, 5, 'y', (cx-rx*.52, 0, mitte), n=64, mats=m))
    if profil:
        d = dicke/2
        for (z0, z1, t, s) in nuten or [(.9, -.7, .85, 1), (-2.2, -3.9, .75, -1), (oben-.0, oben-.001, 0, 0)]:
            if not t: continue
            # Fräsnut mit Auslauf (Scheibenfräser) in der xy-Ebene, z-Bereich, schräge Flanken
            R = 14.0; xa = 1.0
            au = sqrt(R*R-(R-t)**2)
            bah = [(laenge+5, d-t)]+[(xa-au*k/10, d-t+(R-sqrt(R*R-(au*k/10)**2))) for k in range(11)]+[(xa-au, d+1), (laenge+5, d+1)]
            v = []
            for (zz, auf) in ((z0, 0), (z0-.28, 1), (z1+.28, 1), (z1, 0)):
                for q in bah:
                    y = q[1] if auf else max(q[1], d-.0)
                    v.append((q[0], s*y, zz))
            k = len(bah)
            # Trapeznut als konvexe Hülle je Schicht: drei Prismen reichen
            f = []
            for i in range(3):
                for j in range(k):
                    f.append((i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j))
            f += [tuple(range(k)), tuple(3*k+j for j in range(k))]
            wz.append(netz('nut', v, f, m))
    bool_(p, wz)
    # Einschnitte einzeln fräsen: frische Schnittflächen
    if kerben:
        for x, t in zip(stifte, kerben):
            zt = unten+t; w = t+1.2; b = w*math.tan(radians(winkel))
            c = prisma('k', [(x-flach, zt), (x+flach, zt), (x+flach+b, zt-w), (x-flach-b, zt-w)], -4, 4, 'y', mats=ms)
            bool_(p, c)
    glatt(p, 24)
    return p


def stulpschraube(laenge=40, m=None, r=2.45, stg=.8, kopf_r=4.4, kopf_h=2.6, glatt_l=0, schlitz=True):
    """Senkschraube mit echtem Gewindegang, Achse +X, Kopffläche bei x=0."""
    m = m or metall('zinkblank', (.72, .74, .765), .17, .05, 'n', .0012, 0, 1.2, .05)
    n = 48
    # Gewinde als Schraubenfläche
    kernr = r-.5*stg
    prof = [(0.0, kernr), (.12, kernr), (.44, r), (.56, r), (1.0, kernr)]
    xa = kopf_h+glatt_l+.4; xe = laenge
    gaenge = (xe-xa)/stg
    v, f = [], []
    N = int(gaenge*n)
    np_ = len(prof)-1
    for i in range(N+1):
        w = 2*pi*i/n; x = xa+stg*i/n
        for (t, rr) in prof:
            xx = x+(t-1)*stg
            ein = min(1, max(0, (xx-xa)/1.0)); aus = min(1, max(0, (xe-.1-xx)/1.4))
            q = kernr+(rr-kernr)*min(ein, aus)
            q2 = q if xx < xe-.9 else q-(xx-(xe-.9))*.45
            v.append((min(max(xx, xa-.05), xe), q2*cos(w), q2*sin(w)))
    k = len(prof)
    for i in range(N):
        for j in range(k-1):
            f.append((i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j))
    g = netz('gewinde', v, f, m)
    g.data.shade_smooth(); g.data.set_sharp_from_angle(angle=radians(50))
    # Kopf, Schaft und Kern
    p = [(0, 0), (0, kopf_r-.12), (.12, kopf_r), (.42, kopf_r), (.6, kopf_r-.14), (kopf_h, r-.05), (xa-.2, r-.08), (xa+.3, kernr+.02), (xe-1.0, kernr+.02), (xe, kernr-.45), (xe, 0)]
    s = drehteil('kopf', p, 'x', 96, m)
    if schlitz:
        bool_(s, quader('sl', (-1, 1.15), (-.6, .6), (-9, 9), m))
    glatt(s, 28)
    return [g, s]
