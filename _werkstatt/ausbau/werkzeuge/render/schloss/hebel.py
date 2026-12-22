"""Hebelzylinder für Briefkasten und Spind. Achse = X, Stirnseite bei x=0 nach −X, Körper nach +X."""
from studio import *

KLEIN = dict(oben=2.9, unten=-2.9, dicke=1.7, laenge=21.5, stifte=[4.2, 6.7, 9.2, 11.7, 14.2], kerben=[1.0, 1.9, .8, 1.7, 1.2], flach=.35,
             nuten=[(1.35, -.35, .55, 1), (-1.0, -2.3, .5, -1)], hals=4.2, loch=2.1)


def profil_klein(g):
    """Schlüsselkanal passend zu KLEIN (y, z)."""
    d, o, u, f = .85+g, 2.9+g, -2.9-g, .16
    return [(d, o), (d, 1.35-g), (d-.55, 1.35-g-f), (d-.55, -.35+g+f), (d, -.35+g), (d, u), (-d, u), (-d, -2.3+g), (-d+.5, -2.3+g+f), (-d+.5, -1.0-g-f), (-d, -1.0-g), (-d, o)]


def hebelzylinder(r_flansch=11, d_flansch=2.6, r_g=9.4, lang=17, flach=7.9, mutter=True, x_mutter=7.5, hebel=(34, 17, 2.0), kroepfung=0, h_winkel=90,
                  m_k=None, kegel=True):
    mc = m_k or m_chrom()
    mk = metall('hz_kern', (.71, .70, .68), .20, .05, 'r', .002, 0, 2.5, .08)
    mz = m_zink('n'); mi = metall('hz_kanal', (.25, .24, .22), .4, .05, 'x', .002, 0, 1, 0)
    t = []
    # Flansch mit Fase, dahinter Gewindekörper mit zwei Schlüsselflächen
    if kegel:
        pf = [(-.2, 6.35), (-d_flansch+.1, 6.35)]+[(-d_flansch+.35*(1-cos(a)), 6.7-.0+.35*(sin(a))-.35+.35*0) for a in (0, .5, 1.0, 1.57)]
        pf += [(-d_flansch, 7.4), (-d_flansch*.93, 7.9), (-1.05, r_flansch-.35), (-.8, r_flansch-.08), (-.55, r_flansch), (-.25, r_flansch), (-.05, r_flansch-.12), (0, r_flansch-.35), (0, 6.35), (-.2, 6.35)]
        pf = [(-.2, 6.35), (-d_flansch+.25, 6.35), (-d_flansch+.05, 6.5), (-d_flansch, 6.7), (-d_flansch, 7.4), (-d_flansch+.12, 7.75), (-1.15, r_flansch-.45), (-.85, r_flansch-.1), (-.55, r_flansch), (-.25, r_flansch), (-.05, r_flansch-.12), (0, r_flansch-.35), (0, 6.35), (-.2, 6.35)]
    else:
        q = d_flansch
        pf = [(-.2, 6.35), (-q+.25, 6.35), (-q+.05, 6.5), (-q, 6.7), (-q, r_flansch-.7), (-q+.07, r_flansch-.42), (-q+.22, r_flansch-.2), (-q+.45, r_flansch-.05), (-q+.7, r_flansch), (-.35, r_flansch), (-.1, r_flansch-.1), (0, r_flansch-.35), (0, 6.35), (-.2, 6.35)]
    fl = drehteil('flansch', pf, 'x', 160, mc); glatt(fl, 40); t.append(fl)
    p = [(-.3, 0), (-.3, r_g-.6), (.9, r_g-.6)]
    x = .9
    while x+1 < lang-.6:
        p += [(x+.12, r_g-.6), (x+.44, r_g), (x+.56, r_g), (x+.88, r_g-.6)]; x += 1.0
    p += [(x+.2, r_g-.6), (lang-.4, r_g-.6), (lang, r_g-1.0), (lang, 0)]
    kp = drehteil('koerper', p, 'x', 128, mc)
    bool_(kp, [quader('f1', (-1, 60), (-20, 20), (flach, 20), mc), quader('f2', (-1, 60), (-20, 20), (-20, -flach), mc)]); glatt(kp, 28); t.append(kp)
    # Kern mit Schlüsselkanal
    f = d_flansch+.25
    kn = drehteil('kern', [(-f, 0), (-f, 5.75), (-f+.12, 6.0), (-f+.35, 6.15), (-.25, 6.15), (-.25, 0)], 'x', 128, mk)
    w = prisma('kanal', profil_klein(.16), -f-1, -.6, 'x', mats=mi)
    tp = profil_klein(.16); nn = innen_normal(tp); n = len(tp)
    v = [(-f-.02, q[0]-m[0]*.13, q[1]-m[1]*.13) for q, m in zip(tp, nn)]+[(-f+.13, q[0]+m[0]*.01, q[1]+m[1]*.01) for q, m in zip(tp, nn)]
    fa = netz('fase', v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n)), tuple(range(n, 2*n))], mk)
    bool_(kn, [w, fa]); glatt(kn, 28); t.append(kn)
    bl = walze('grund', 6.0, -.4, -.3, 'x', mats=mi); t.append(bl)
    if mutter:
        s = 11.0; e = s/cos(pi/6)
        sech = [(e*cos(radians(60*i)), e*sin(radians(60*i))) for i in range(6)]
        mu = prisma('mutter', sech, x_mutter, x_mutter+4.6, 'x', mats=mz)
        # beidseitig Kegelfase und Bohrung
        sch = drehteil('fasung', [(x_mutter-1, 0), (x_mutter-1, s-.55), (x_mutter, s-.15), (x_mutter+1.0, e+.3), (x_mutter+3.6, e+.3), (x_mutter+4.6, s-.15), (x_mutter+5.6, s-.55), (x_mutter+5.6, 0)], 'x', 128, mz)
        bool_(mu, sch, 'INTERSECT')
        boh = drehteil('boh', [(x_mutter-1, 0), (x_mutter-1, r_g+.55), (x_mutter, r_g+.45), (x_mutter+.6, r_g-.15), (x_mutter+4.0, r_g-.15), (x_mutter+4.6, r_g+.45), (x_mutter+5.6, r_g+.55), (x_mutter+5.6, 0)], 'x', 96, mz)
        bool_(mu, boh); glatt(mu, 25); t.append(mu)
    # Vierkant, Hebel, Scheibe, Schraube
    vk = quader('vierkant', (lang-.5, lang+hebel[2]+.3), (-3.6, 3.6), (-3.6, 3.6), mc, .2); glatt(vk, 30); t.append(vk)
    l, b, d = hebel
    um = bogen(0, 0, b/2, 90, 270, 32)+[(l-3.5, -b/2), (l, -b/2+3.5), (l, b/2-3.5), (l-3.5, b/2)]
    um = runden(um, [0]*33+[5, 5, 5, 5], 10)
    hb = prisma('hebel', um, 0, d, 'z', .28, .28, 3, m_zink('x') if False else metall('hebelblech', (.66, .69, .72), .25, .08, 'x', .0035, .2, .8, .1, laenge=.05))
    bool_(hb, quader('vk', (-3.7, 3.7), (-3.7, 3.7), (-1, 9), mz)); glatt(hb, 28)
    # Hebel aus der xy-Ebene senkrecht zur Achse stellen: lokale x-Achse -> h_winkel um die Zylinderachse
    M = Matrix.Rotation(radians(h_winkel), 4, 'X')@Matrix.Translation((lang, 0, 0))@Matrix(((0, 0, 1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1)))
    hb.data.transform(M); hb.data.flip_normals() if M.determinant() < 0 else None
    t.append(hb)
    a = lang+hebel[2]
    sb = drehteil('scheibe', [(a+.35, 2.6), (a+.35, 5.8), (a+.45, 6.0), (a+1.25, 6.0), (a+1.35, 5.8), (a+1.35, 2.6), (a+.35, 2.6)], 'x', 96, mz); glatt(sb, 30); t.append(sb)
    sk = drehteil('schraube', [(a+1.35, 0), (a+1.35, 3.9), (a+1.6, 4.15), (a+3.0, 4.15), (a+3.6, 3.7), (a+3.9, 2.8), (a+4.0, 0)], 'x', 96, mz)
    bool_(sk, [quader('k1', (a+2.0, a+9), (-.5, .5), (-2.6, 2.6), mz), quader('k2', (a+2.0, a+9), (-2.6, 2.6), (-.5, .5), mz)]); glatt(sk, 28); t.append(sk)
    return t
