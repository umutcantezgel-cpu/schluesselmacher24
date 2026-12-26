"""Schrift, Schilder, Untertitel, Handy, Grafiken und Schlussbild (skia). Alle Maße für 1080 Pixel Breite, quer eigene Lagen."""
import os, math, re, functools
import numpy as np, skia, uharfbuzz as hb

H = os.path.dirname(os.path.abspath(__file__))
NAVY, NAVY2, WEISS = 0xFF0B1122, 0xFF192133, 0xFFFFFFFF
ORANGE, ORANGEH, BLAU, BLAUH = 0xFFD4530E, 0xFFFFA768, 0xFF2F62D0, 0xFF8FB4FF
TF = {k: skia.Typeface.MakeFromFile(f'{H}/schrift/{k}.ttf') for k in ('s500', 's600', 's700', 'm500', 'm600')}
HB = {k: hb.Font(hb.Face(hb.Blob.from_file_path(f'{H}/schrift/{k}.ttf'))) for k in TF}

def klemm(x, a=0., b=1.): return a if x < a else b if x > b else x
def aus(u): u = klemm(u); return 1 if u >= 1 else 1 - 2 ** (-10 * u)          # schnell hinein, weich aus
def weich(u): u = klemm(u); return u * u * (3 - 2 * u)
def feder(u):
    u = klemm(u); return 1 - math.exp(-6.2 * u) * math.cos(9.5 * u) if u < 1 else 1.
def farbe(c, a=1.): return skia.Color((c >> 16) & 255, (c >> 8) & 255, c & 255, int(klemm(a) * 255))
def P(c, a=1., **k): return skia.Paint(Color=farbe(c, a), AntiAlias=True, **k)

@functools.lru_cache(4000)
def satz(text, gr, schnitt='s700', eng=0.):
    """Text mit Unterschneidung setzen: (Blob, Breite)."""
    f = HB[schnitt]; b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(f, b, {'kern': True, 'liga': False}); k = gr / f.face.upem
    x, gl, px = 0., [], []
    for i, p in zip(b.glyph_infos, b.glyph_positions): gl.append(i.codepoint); px.append(x + p.x_offset * k); x += p.x_advance * k + eng * gr
    fo = skia.Font(TF[schnitt], gr); fo.setSubpixel(True); fo.setEdging(skia.Font.Edging.kAntiAlias); fo.setHinting(skia.FontHinting.kNone)
    bb = skia.TextBlobBuilder(); bb.allocRunPosH(fo, gl, px, 0) if gl else None
    return (bb.make(), x - eng * gr)
def text(c, s, x, y, gr, farb=WEISS, a=1., schnitt='s700', eng=0., mitte=False):
    b, w = satz(s, gr, schnitt, eng)
    if b: c.drawTextBlob(b, x - (w / 2 if mitte else 0), y, P(farb, a))
    return w
def rr(x, y, w, h, r): return skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r)
def pfad(*z):
    p = skia.Path()
    for i, (x, y) in enumerate(z): p.lineTo(x, y) if i else p.moveTo(x, y)
    return p
def strich(c, a, br, **k): return P(c, a, Style=skia.Paint.kStroke_Style, StrokeWidth=br, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join, **k)
def haken(c, x, y, g, farb=WEISS, a=1., u=1.):
    pts = [(-.30, .02), (-.08, .24), (.32, -.22)]; l = [0, .31, .92]; z = [(x + pts[0][0] * g, y + pts[0][1] * g)]; s = u * .92
    for i in (1, 2):
        q = klemm((s - l[i - 1]) / (l[i] - l[i - 1]))
        if q > 0: z.append((x + (pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q) * g, y + (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q) * g))
    if len(z) > 1: c.drawPath(pfad(*z), strich(farb, a, g * .13))
def pfeil(c, x, y, g, farb=WEISS, a=1.): p = strich(farb, a, g * .13); c.drawPath(pfad((x - .42 * g, y), (x + .42 * g, y)), p); c.drawPath(pfad((x + .1 * g, y - .32 * g), (x + .42 * g, y), (x + .1 * g, y + .32 * g)), p)

# ---------------------------------------------------------------- Schlagzeile
@functools.lru_cache(200)
def kopf_satz(kopf, gr, breit):
    """Zeilen in Gruppen gleicher Farbe zerlegen und so groß setzen, dass alles in die Breite passt."""
    zl = [[(w[:2] if w[1:2] == ':' else '', w[2:] if w[1:2] == ':' else w) for w in z.split()] for z in kopf.split('|')]; gz = []
    for z in zl:
        g = []
        for f, w in z:
            if g and g[-1][0] == f and f: g[-1][1] += ' ' + w
            else: g.append([f, w])
        gz.append(g)
    def masse(gr):
        aus_ = []
        for g in gz:
            x = 0; r = []
            for f, w in g:
                b, w_ = satz(w, gr, 's700', -.018); pad = gr * .17 if f else 0
                if r and f: x += gr * .02
                r.append((f, w, x, w_ + 2 * pad, pad)); x += w_ + 2 * pad + gr * .235
            aus_.append((r, x - gr * .235))
        return aus_
    m = masse(gr); mx = max(x[1] for x in m)
    if mx > breit: gr = gr * breit / mx; m = masse(gr)
    return gr, m
def kopf(c, kopf_, x, y, gr, breit, t, raus=None, mitte=False):
    """t: Sekunden seit Einblendung, raus: Sekunden seit Ausblendung. y = Oberkante. Gibt die Unterkante zurück."""
    gr, m = kopf_satz(kopf_, gr, breit); zh = gr * 1.20; n = 0; e2 = weich(raus / .16) if raus is not None else 0
    for i, (r, bz) in enumerate(m):
        x0 = x - bz / 2 if mitte else x; yb = y + zh * i + gr * .93
        for f, w, xx, wb, pad in r:
            v = (t - n * .07) / .42; n += 1
            if v <= 0: continue
            e = aus(v); al = klemm(v * 3) * (1 - e2); dy = -e2 * 46
            if f:
                h = gr * 1.12; box = rr(x0 + xx, yb - gr * .89 + dy, wb * e, h, gr * .12)
                c.save(); c.clipRRect(box, True); c.drawPaint(P(ORANGE if f == 'o:' else BLAU, al)); text(c, w, x0 + xx + pad, yb + (1 - e) * gr * .6 + dy, gr, WEISS, al, 's700', -.018); c.restore()
            else:
                c.save(); c.clipRect(skia.Rect.MakeXYWH(x0 + xx - 40, yb - gr * 1.0 + dy, wb + 80, gr * 1.36))
                b, _ = satz(w, gr, 's700', -.018); yy = yb + (1 - e) * gr * 1.1 + dy
                if v > 1.2 and not e2: c.drawImage(schatten(w, round(gr, 1)), x0 + xx - 60, yy - gr - 40)
                c.drawTextBlob(b, x0 + xx, yy, P(WEISS, al)); c.restore()
    return y + zh * len(m)
@functools.lru_cache(300)
def schatten(w, gr):
    b, br = satz(w, gr, 's700', -.018); s = skia.Surface(int(br + 120), int(gr * 1.5 + 80)); s.getCanvas().drawTextBlob(b, 60, gr + 44, skia.Paint(Color=farbe(NAVY, .55), AntiAlias=True, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 13))); return s.makeImageSnapshot()

# ---------------------------------------------------------------- Untertitel
def gruppen(worte, mx=21):
    g = []; akt = []
    for w in worte:
        l = sum(len(x[0]) + 1 for x in akt) + len(w[0])
        if akt and (l > mx or len(akt) >= 4): g.append(akt); akt = []
        akt.append(w)
        if re.search(r'[.,:?!]$', w[0]) and (len(akt) > 1 or w[0][-1] in '.?!:'): g.append(akt); akt = []
    if akt: g.append(akt)
    return g
def untertitel(c, gr, t, x, y, gross=62, breit=940):
    """Eine Wortgruppe, das gesprochene Wort hebt sich ab."""
    w = [satz(q[0], gross, 's700', -.01)[1] for q in gr]; l = gross * .36; ges = sum(w) + l * (len(w) - 1); k = min(1, breit / ges); auf = .90 + .10 * aus((t - gr[0][1] + .05) / .16)
    c.save(); c.translate(x, y); c.scale(k * auf, k * auf); ph = gross * .46
    c.drawRRect(rr(-ges / 2 - ph, -gross * 1.02, ges + 2 * ph, gross * 1.56, gross * .34), P(NAVY, .84)); xx = -ges / 2
    for q, b in zip(gr, w):
        an = q[1] - .04 <= t; jetzt = an and t < q[2] + .05; s = 1 + (.03 * aus((t - q[1] + .04) / .10) if jetzt else 0)
        c.save(); c.translate(xx + b / 2, -gross * .02); c.scale(s, s); c.translate(-b / 2, 0); text(c, q[0], 0, gross * .02, gross, ORANGEH if jetzt else WEISS, 1 if an else .50, 's700', -.01); c.restore(); xx += b + l
    c.restore()

# ---------------------------------------------------------------- Liste, Schritt, Marke
def liste(c, punkte, zeiten, t, x, y, gr=54, raus=0.):
    h = gr * 1.92
    for i, (p, z) in enumerate(zip(punkte, zeiten)):
        u = (t - z) / .5
        if u <= 0: continue
        e = feder(u); a = klemm(u * 4) * (1 - raus); w = satz(p, gr, 's600', -.008)[1]; bx = x - (1 - e) * 190 - raus * 60; by = y + i * h * 1.17
        c.drawRRect(rr(bx, by, w + h * 1.50, h, h * .28), P(NAVY, .90 * a)); c.drawCircle(bx + h * .58, by + h / 2, h * .31, P(ORANGE, a)); haken(c, bx + h * .58, by + h / 2, h * .46, WEISS, a, klemm((t - z - .10) / .26)); text(c, p, bx + h * 1.10, by + h * .5 + gr * .35, gr, WEISS, a, 's600', -.008)
def schritt(c, nr, von, t, x, y, raus=0.):
    e = feder(t / .45); a = klemm(t * 7) * (1 - raus); r = 56
    c.save(); c.translate(x + r, y + r); c.scale(.4 + .6 * e, .4 + .6 * e); c.drawCircle(0, 0, r, P(ORANGE, a)); text(c, str(nr), 0, 27, 76, WEISS, a, 's700', 0, True); c.restore()
    for i in range(von): c.drawRRect(rr(x + 2 * r + 28 + i * 62, y + r - 5, 50, 10, 5), P(ORANGE if i < nr else WEISS, a * (1 if i < nr else .42)))
def marke(c, x, y, gr, a=1., mitte=False, eng=.0):
    w1 = satz('SCHLÜSSELMACHER', gr, 's700', eng)[1]; w2 = satz('24', gr, 's700', eng)[1]; l = gr * .24; x0 = x - (w1 + l + w2) / 2 if mitte else x
    text(c, 'SCHLÜSSELMACHER', x0, y, gr, WEISS, a, 's700', eng); text(c, '24', x0 + w1 + l, y, gr, BLAUH, a, 's700', eng); return w1 + l + w2

# ---------------------------------------------------------------- Handy mit echter Seite
KNOPF = dict(start=(120, 616), zylinder=(195, 517), auto=(195, 656), einsenden=(195, 640), code=(195, 697), anlage=(195, 517), check=(195, 912), bks=None, berater=None)
WEG = dict(start=(0, 470), zylinder=(0, 0), auto=(0, 330), einsenden=(0, 200), code=(0, 260), anlage=(0, 330), check=(0, 420), bks=(0, 0), berater=(0, 0))
@functools.lru_cache(20)
def seite(n): return skia.Image.open(f'{H}/web/s-{n}.jpg').convert(alphaType=skia.kPremul_AlphaType, colorType=skia.kN32_ColorType).withDefaultMipmaps()
def handy(c, n, t, dauer, cx, oben, br, seitlich=1., tippen=True):
    im = seite(n); k = br / 390.; h = 844 * k; e = aus(t / .7); rand = br * .034; a, b = WEG[n]; u = weich((t - .55) / max(.8, min(2.2, dauer - 1.1))); sy = a + (b - a) * u
    c.save(); wi = (1 - e) * .55 * seitlich + .11 * seitlich * math.cos(t * .55); f = 2600.
    c.translate(cx, oben + h / 2 + (1 - e) * 420 + 7 * math.sin(t * 1.3)); m = skia.Matrix(); m.setAll(math.cos(wi), 0, 0, math.sin(wi) * .05, 1, 0, math.sin(wi) / f, 0, 1); c.concat(m); c.rotate(-1.6 * seitlich * (1 - .4 * e)); c.translate(-br / 2, -h / 2)
    r = br * .135; c.drawRRect(rr(-rand - 26, -rand + 30, br + 2 * rand + 52, h + 2 * rand, r + rand), skia.Paint(Color=farbe(0xFF000000, .50), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 34)))
    g = skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(br, h)], [0xFF5C6680, 0xFF1A2032, 0xFF465069]); c.drawRRect(rr(-rand, -rand, br + 2 * rand, h + 2 * rand, r + rand), skia.Paint(Shader=g, AntiAlias=True)); c.drawRRect(rr(-rand + 5, -rand + 5, br + 2 * rand - 10, h + 2 * rand - 10, r + rand - 5), P(0xFF05070D))
    c.save(); c.clipRRect(rr(0, 0, br, h, r), True); c.drawPaint(P(WEISS)); s = im.width() / 390.; q = skia.Rect.MakeXYWH(0, sy * s, im.width(), min(844 * s, im.height() - sy * s)); kopfh = 40 * k
    c.drawRect(skia.Rect.MakeXYWH(0, 0, br, kopfh), P(0xFF1A2137)); c.drawImageRect(im, q, skia.Rect.MakeXYWH(0, kopfh, br, q.height() / s * k), skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear), skia.Paint())
    c.drawRRect(rr(br / 2 - 60 * k, 10 * k, 120 * k, 24 * k, 12 * k), P(0xFF05070D)); kn = KNOPF[n]
    if kn and tippen:
        tt = t - (dauer - .95);
        if 0 < tt < 1.2:
            px, py = kn[0] * k, (kn[1] - sy) * k + kopfh; u1 = klemm(tt / .30); u2 = klemm((tt - .30) / .55)
            if u2 > 0: c.drawCircle(px, py, (26 + 80 * aus(u2)) * k, strich(WEISS, .85 * (1 - u2), 5 * k))
            c.drawCircle(px, py + (1 - aus(u1)) * 90 * k, (22 - 5 * math.sin(math.pi * klemm((tt - .24) / .2))) * k, P(WEISS, .80 * klemm(u1 * 3))); c.drawCircle(px, py + (1 - aus(u1)) * 90 * k, (22 - 5 * math.sin(math.pi * klemm((tt - .24) / .2))) * k, strich(BLAU, .9 * klemm(u1 * 3), 3 * k))
    gl = skia.GradientShader.MakeLinear([skia.Point(br * (-.6 + t * .5), 0), skia.Point(br * (.1 + t * .5), h * .5)], [0x00FFFFFF, 0x24FFFFFF, 0x00FFFFFF]); c.drawPaint(skia.Paint(Shader=gl)); c.restore(); c.restore()

# ---------------------------------------------------------------- Grafiken
def grund(c, W, Hh, t):
    c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(0, 0), skia.Point(W * .3, Hh)], [0xFF131B30, 0xFF0B1122])))
    for fx, fy, r, fa, a, v in ((.86, .30, .62, BLAU, .50, .5), (.10, .82, .55, ORANGE, .30, .37)):
        x, y = W * (fx + .07 * math.sin(t * v)), Hh * (fy + .04 * math.cos(t * v * 1.3)); R = r * max(W, Hh) * .62; c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(x, y), R, [farbe(fa, a), farbe(fa, 0)])))
def raster(c, W, Hh, a=.07):
    p = strich(WEISS, a, 1.5)
    for x in range(0, W + 1, 60): c.drawLine(x, 0, x, Hh, p)
    for y in range(0, Hh + 1, 60): c.drawLine(0, y, W, y, p)
def mass(c, W, Hh, t, was):
    """Schnitt durch die Tür von oben: Zylinder, Schraube als Nullpunkt, Maß A außen, Maß B innen."""
    raster(c, W, Hh); cx, cy = W / 2, Hh * .535; la, lb, hh = 330, 400, 112; cx -= 35; e = aus(t / .6)
    c.save(); c.translate(0, (1 - e) * 60)
    for s, n, l in ((-1, 'AUSSEN', la), (1, 'INNEN', lb)): text(c, n, cx + s * l * .60, cy + 226, 38, WEISS, .80 * e, 'm600', .04, True)
    c.drawRect(skia.Rect.MakeLTRB(cx - la + 26, cy - 165, cx + lb - 26, cy + 172), P(WEISS, .075 * e)); c.drawRect(skia.Rect.MakeLTRB(cx - la + 26, cy - 165, cx + lb - 26, cy + 172), strich(WEISS, .20 * e, 2))
    sh = skia.GradientShader.MakeLinear([skia.Point(0, cy - hh), skia.Point(0, cy + hh)], [0xFF7F8AA3, 0xFFF4F6FA, 0xFFA9B2C6, 0xFFDDE2EC, 0xFF6C7690], [0, .24, .5, .74, 1]); koerper = skia.Paint(Shader=sh, AntiAlias=True, Alpha=int(255 * e))
    c.drawRRect(rr(cx - la, cy - hh * .62, la + lb, hh * 1.05, 16), koerper); c.drawRRect(rr(cx - la, cy + hh * .30, la + lb, hh * .86, 14), koerper)
    c.drawRect(skia.Rect.MakeLTRB(cx - 46, cy - hh * .66, cx + 46, cy + hh * 1.2), P(0xFF141B2E, e)); c.drawRRect(rr(cx - 36, cy - hh * 1.16, 72, hh * 1.42, 20), P(0xFF3A4563, e))
    c.drawRect(skia.Rect.MakeLTRB(cx - 46, cy + hh * .62, cx + 46, cy + hh * 1.16), koerper); c.drawCircle(cx, cy + hh * .88, 25, P(0xFF141B2E, e)); c.drawCircle(cx, cy + hh * .88, 16, P(ORANGE, e))
    c.drawLine(cx, cy - 262, cx, cy + 236, strich(ORANGEH, .95 * e, 5, PathEffect=skia.DashPathEffect.Make([20, 15], t * 24)))
    text(c, 'Mitte der Schraube', cx, cy + 292, 42, ORANGEH, e, 's600', 0, True)
    for z, s, l, fa, n in (('a', -1, la, BLAU, 'A'), ('b', 1, lb, ORANGE, 'B')):
        if z not in was: continue
        u = aus((t - (.15 if len(was) == 1 else .15 + .3 * (z == 'b'))) / .7)
        if u <= 0: continue
        y = cy - 214; x1 = cx + s * l * u; p = strich(0xFF7FA6F5 if z == 'a' else ORANGEH, 1, 9); c.drawLine(cx + s * 12, y, x1, y, p); c.drawPath(pfad((x1 - s * 30, y - 24), (x1, y), (x1 - s * 30, y + 24)), p); c.drawLine(cx + s * l, y - 44, cx + s * l, cy - hh * .5, strich(WEISS, .5 * u, 3))
        c.save(); c.translate(cx + s * l * .52, y); q = feder((t - .3) / .5); c.scale(q, q); w = satz('Maß ' + n, 54)[1] + 48; c.drawRRect(rr(-w / 2, -43, w, 86, 20), P(fa)); text(c, 'Maß ' + n, 0, 19, 54, WEISS, 1, 's700', 0, True); c.restore()
    c.restore()
PLAN = dict(sp=['Haupt-\nschlüssel', 'Büro', 'Werk-\nstatt', 'Reini-\ngung'], ze=[('Haustür', '1111'), ('Büro', '1101'), ('Werkstatt', '1011'), ('Lager', '1010'), ('Technik', '1000')])
def schliessplan(c, W, Hh, t):
    raster(c, W, Hh, .045); x0, y0, z, s, v = W / 2 - 460, Hh * .345, 96, 158, 288; e = aus(t / .5); c.drawRRect(rr(x0, y0, 920, 150 + z * 5 + 10, 30), P(NAVY, .92 * e)); c.drawRRect(rr(x0, y0, 920, 150 + z * 5 + 10, 30), strich(WEISS, .18 * e, 2))
    for j, n in enumerate(PLAN['sp']):
        zl = n.split('\n'); a = aus((t - .1 - j * .06) / .4)
        for q, l in enumerate(zl): text(c, l, x0 + v + s * j + s / 2 - 4, y0 + 70 + q * 40 - (len(zl) - 2) * 20 - (20 if len(zl) == 1 else 0), 35, ORANGEH if j == 0 else WEISS, a, 's600', -.01, True)
    for i, (n, m) in enumerate(PLAN['ze']):
        y = y0 + 150 + i * z; a = aus((t - .2 - i * .07) / .4); c.drawLine(x0 + 24, y, x0 + 896, y, strich(WEISS, .16 * a, 2)); text(c, n, x0 + 40, y + z / 2 + 15, 44, WEISS, a, 's600', -.01)
        for j, q in enumerate(m):
            x = x0 + v + s * j + s / 2 - 4; u = feder((t - .55 - (i + j * 1.4) * .16) / .4)
            if q == '1' and u > 0: c.drawCircle(x, y + z / 2, 29 * u, P(ORANGE if j == 0 else BLAU)); haken(c, x, y + z / 2, 40 * u)
            elif q == '0': c.drawCircle(x, y + z / 2, 6, P(WEISS, .30 * a))
def panik(c, W, Hh, t, zeit):
    raster(c, W, Hh, .045); T = [('E', 'Außen nur mit Schlüssel'), ('B', 'Außendrücker zeitweise frei'), ('D', 'Außendrücker zeitweise frei'), ('C', 'Schließzwang, selten')]
    for i, (b, n) in enumerate(T):
        u = (t - zeit[i]) / .5
        e = feder(u) if u > 0 else 0; y = Hh * .345 + i * 165; c.drawRRect(rr(80, y, 920, 146, 28), P(NAVY, .90)); c.drawRRect(rr(80, y, 920, 146, 28), strich(WEISS, .16, 2))
        if e: c.save(); c.translate(80 + 88, y + 75); c.scale(e, e); c.drawRRect(rr(-54, -54, 108, 108, 24), P(ORANGE if i % 2 == 0 else BLAU)); text(c, b, 0, 30, 84, WEISS, 1, 's700', 0, True); c.restore(); text(c, n, 80 + 184, y + 92, 48, WEISS, klemm(u * 3), 's600', -.012)

# ---------------------------------------------------------------- Schlussbild
def schlussbild(c, W, Hh, t, cta, quer=False, klein='Stimme, Bilder und 3D computergeneriert'):
    a = lambda z, d=.5: aus((t - z) / d); X = W / 2; k = W / 1080 if not quer else 1.
    y = Hh * (.265 if not quer else .27); e = a(.05); g = 86 if not quer else 118; c.save(); c.translate(X, y); q = .86 + .14 * e; c.scale(q, q); marke(c, 0, 0, g, klemm((t - .02) * 6), True, -.018); c.restore()
    text(c, 'Werkstatt in Wetzlar. Versand in ganz Deutschland.', X, y + 74, 38 if not quer else 42, WEISS, .86 * a(.35), 's500', -.004, True)
    y = Hh * (.672 if not quer else .755); u = feder((t - .55) / .6) if t > .55 else 0
    if u:
        gr = 58 if not quer else 54; w = satz(cta, gr, 's700', -.012)[1]; b = w + 170; h = 136 if not quer else 118; puls = 1 + .018 * math.sin(max(0, t - 1.3) * 5.2); c.save(); c.translate(X, y); c.scale(u * puls, u * puls)
        c.drawRRect(rr(-b / 2, -h / 2 + 14, b, h, 30), skia.Paint(Color=farbe(ORANGE, .55), MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 26))); c.drawRRect(rr(-b / 2, -h / 2, b, h, 26), P(ORANGE)); text(c, cta, -b / 2 + 50, gr * .35, gr, WEISS, 1, 's700', -.012); pfeil(c, b / 2 - 66, 0, 46); c.restore()
    e = a(.8); text(c, 'schluesselmacher24.de', X, y + (152 if not quer else 132) + (1 - e) * 30, 66 if not quer else 62, WEISS, klemm((t - .8) * 5), 's700', -.014, True)
    text(c, klein, X, y + (216 if not quer else 188), 29 if not quer else 26, WEISS, .70 * a(1.1), 's500', 0, True)
