"""Z01 außen und Z01-X Längsschnitt, deckungsgleich. Aufruf: z01.py aussen|schnitt [breite] [proben]"""
from teile import *


def schnittflaeche(name, farbe, rauh=.42):
    return metall(name, farbe, rauh, .10, 'x', .006, .3, 1.1, .07, flecken=.05, farbstreu=.16, laenge=.03)


def spirale(x, z0, z1, r, draht, wind, mat):
    """Druckfeder: Enden anliegend, dazwischen gleichmäßige Steigung."""
    n = 28; p = []; ges = wind+2
    for i in range(int(ges*n)+1):
        w = i/n
        if w < 1: h = draht*w*1.05
        elif w > ges-1: h = (z1-z0-2*draht)-draht*(ges-w)*1.05
        else: h = draht*1.05+(w-1)/wind*((z1-z0-2*draht)-2*draht*1.05)
        a = 2*pi*w
        p.append((x+r*cos(a), r*sin(a), z0+draht+h))
    return glatt(rohr('feder', p, draht, 12, mat), 60)


def zylinder_schnitt():
    a = b = 35
    mk = m_nickel('x')
    sk = schnittflaeche('s_koerper', (.40, .405, .415)); sn = schnittflaeche('s_kern', (.80, .775, .73), .36)
    ss = schnittflaeche('s_bart', (.20, .20, .21), .42)
    bohr = metall('bohrung', (.34, .335, .33), .36, .05, 'z', .002, 0, 1, 0)
    mb = metall('kernflaeche', (.70, .65, .585), .23, .05, 'r', .002, 0, 2.2, .09)
    mi = metall('kanal', (.40, .37, .33), .38, .06, 'x', .003, 0, 1, 0)
    ms = m_schwarz(); mp = metall('stift_messing', (.90, .67, .30), .20, .05, 'n', .001, 0, 1.2, .08)
    mg = metall('stift_stahl', (.56, .57, .585), .20, .05, 'n', .001, 0, 1.2, .08)
    mf = metall('feder', (.66, .665, .67), .22, .04, 'n', .001, 0, 1, 0)
    halb = lambda mat: quader('halb', (-60, 60), (-40, .0137), (-60, 40), mat)
    xs = [-a+p for p in STIFTE]+[b-p for p in STIFTE]; tief = KERBEN+KERBEN

    k = koerper(a, b, mk)
    wz = [quader('luft', (-SPALT, SPALT), (-20, 20), (-15.5, 20), mk)]
    wz.append(drehteil('bohr', [(-a-1, 0), (-a-1, 7.12), (-a+2.8, 7.12), (-a+2.8, 6.6), (b-2.8, 6.6), (b-2.8, 7.12), (b+1, 7.12), (b+1, 0)], 'x', 128, bohr))
    wz.append(gewinde_innen(2.1, .38, .8, -STEG, STEG, SCHRAUBE_Z, metall('gewinde', (.60, .55, .48), .3, .06, 'n', .002)))
    wz += [walze('pb', 1.62, -30, -5.5, 'z', (x, 0, 0), n=48, mats=bohr) for x in xs]
    bool_(k, wz); bool_(k, halb(sk)); glatt(k, 28)
    teile = [k]
    for s, x0, x1 in ((-1, -a, -SPALT+.1), (1, b, SPALT-.1)):
        kk = kern(x0, x1, mb, mi, s)
        # Bohrungen im Kern mit Kegelgrund, darüber endet der Weg der Stifte
        w = [drehteil('kb', [(-9, 0), (-9, 1.6), (-1.9, 1.6), (-1.05, .55), (-1.05, 0)], 'z', 48, bohr, (x, 0, 0)) for x in xs if x*s > 0]
        # Sacklochbohrung am inneren Ende für die Kupplung
        w.append(walze('kupb', 2.1, x1-s*3.2 if s < 0 else x1-1, x1+1 if s < 0 else x1+3.2, 'x', mats=bohr) if False else walze('kupb', 2.3, min(x1-.0*s-s*(-3.0), x1-s*1), max(x1-s*(-3.0), x1-s*1), 'x', mats=bohr))
        bool_(kk, w); bool_(kk, halb(sn)); glatt(kk, 28); teile.append(kk)
    # Stifte: Kernstift Messing mit Kegelspitze, Gehäusestift Stahl, Feder, Verschluss
    for x, t in zip(xs, tief):
        lk = -(KL_UNTEN+t)*-1+6.5  # Länge so, dass mit Schlüssel die Trennfuge auf dem Kernrand liegt
        lk = (KL_UNTEN+t)+6.5
        oben = -1.12; un = oben-lk
        st = drehteil('kernstift', [(un, 0), (un, 1.28), (un+.22, 1.5), (oben-.95, 1.5), (oben-.05, .52), (oben, .35), (oben, 0)], 'z', 48, mp, (x, 0, 0)); glatt(st, 28)
        lg = 5.6; o2 = un-.02; u2 = o2-lg
        gs = drehteil('gehstift', [(u2, 0), (u2, .95), (u2+.15, 1.05), (u2+.9, 1.05), (u2+.9, 1.35), (u2+1.05, 1.5), (o2-.22, 1.5), (o2, 1.28), (o2, 0)], 'z', 48, mg, (x, 0, 0)); glatt(gs, 28)
        ver = drehteil('verschluss', [(-24.42, 0), (-24.42, 1.5), (-24.3, 1.62), (-22.5, 1.62), (-22.4, 1.5), (-22.4, 0)], 'z', 48, mp, (x, 0, 0)); glatt(ver, 28)
        f = spirale(x, -22.4, u2+.88, 1.27, .19, 8, mf)
        teile += [st, gs, ver, f]
    sb = schliessbart(ms)
    bool_(sb, [walze('bb', 5.6, -9, 9, 'x', mats=ms)]); bool_(sb, halb(ss)); glatt(sb, 28); teile.append(sb)
    # Kupplung: zwei Hälften aus Stahl, greifen in den Schließbart
    for s in (-1, 1):
        p = [(s*.22, 0), (s*.22, 5.15), (s*.42, 5.35), (s*4.75, 5.35), (s*4.95, 5.15), (s*4.95, 2.05), (s*7.9, 2.05), (s*8.1, 1.85), (s*8.1, 0)]
        c = drehteil('kupplung', p if s > 0 else p, 'x', 96, metall('kupplung', (.50, .505, .515), .25, .05, 'n', .0015, 0, 1.4, .08))
        # Mitnehmernut quer
        bool_(c, quader('n', (s*1.0, s*4.0) if s > 0 else (-4.0, -1.0), (-9, 9), (-1.25, 1.25), metall('kupplung', 0, 0)))
        glatt(c, 28); teile.append(c)
    q = quader('mitnehmer', (-3.9, 3.9), (-4.4, 4.4), (-1.15, 1.15), ms, .15); glatt(q, 28)
    bpy.data.objects.remove(q)
    for s in (-1, 1):
        ri = drehteil('ring', [(s*4.9, 6.4), (s*5.25, 6.4), (s*5.25, 7.75), (s*4.9, 7.75), (s*4.9, 6.4)], 'x', 96, metall('federstahl', (.30, .29, .28), .3, .04, 'n', .001))
        bool_(ri, halb(ss)); glatt(ri, 28); teile.append(ri)
    return teile


def studio(schnitt):
    m = (0, 0, -8)
    welt(.95, .55, .55, .55)
    # Himmel über dem Zylinder gibt das breite Glanzband, unten Aufhellung, vorn große weiche Fläche
    softbox('oben', (0, -120, 200), m, 420, 170, 4.2, rand=.6)
    softbox('vorn', (-90, -420, 30), m, 460, 260, 1.45 if not schnitt else 1.6, rand=.9)
    softbox('unten', (0, -190, -170), m, 460, 170, 1.0, rand=.7)
    softbox('links', (-330, -150, 40), m, 260, 260, 1.7, rand=.8)
    softbox('rechts', (330, -90, 20), m, 160, 260, .9, rand=.6)
    flagge('dunkel', (0, -240, 118), m, 460, 28, .12)


if __name__ == '__main__':
    art = argument(1, 'aussen'); br = argument(2, 640); pr = argument(3, 32)
    s = neu()
    if art == 'aussen': zylinder()
    else: zylinder_schnitt()
    studio(art != 'aussen')
    kamera((0, -400, -8), (0, 0, -8), ortho=100)
    n = 'z01' if art == 'aussen' else 'z01-x'
    rendern(n, br, round(br*9/16), pr, look='AgX - Medium High Contrast', belichtung=.5)
