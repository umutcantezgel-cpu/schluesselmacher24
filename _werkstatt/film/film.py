"""Filmmaschine. film.py <plan> [--probe t,t,..] [--titel] : rechnet Bild für Bild und schreibt teile/<plan>.mp4 (ohne Ton)."""
import sys, os, json, math, glob, subprocess, functools
import numpy as np, cv2, skia
import zeichnen as z
from zeichnen import aus, weich, klemm
cv2.setNumThreads(1)
H = z.H; G3 = os.environ.get('G3', H + '/../short/gross/'); name = sys.argv[1]; p = json.load(open(f'{os.environ.get("PLAN", H + "/plan")}/{name}.json')); Q = p['quer']; W, Hh = (1920, 1080) if Q else (1080, 1920); FPS = 30; T_ = name.startswith(('trailer', 'launch'))
rng = np.random.default_rng(24)
XX, YY = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(Hh, dtype=np.float32)); hx, hy = np.meshgrid(np.arange(0, W, 4, dtype=np.float32) + 1.5, np.arange(0, Hh, 4, dtype=np.float32) + 1.5)
KORN = [np.clip(cv2.GaussianBlur(rng.normal(0, 5.0, (Hh, W)), (0, 0), .75) + 128, 0, 255).astype(np.uint8) for _ in range(6)]; KORN = [cv2.merge([k, k, k]) for k in KORN]

# ---------- Farbstimmung der Fotos: etwas mehr Kontrast, kühle Tiefen, warme Lichter
u_ = np.arange(256) / 255.; s_ = u_ + .10 * np.sin(2 * np.pi * (u_ - .5)) * .55 + 0; LUT = np.stack([np.clip((s_ * .985 + a * (1 - u_) ** 2 + b * u_ ** 2) * 255, 0, 255) for a, b in ((.028, -.030), (.004, -.004), (-.006, .012))], 1).astype(np.uint8).reshape(256, 1, 3)

@functools.lru_cache(8)
def foto(n):
    b = cv2.LUT(cv2.imread(f'{H}/bilder/{n}.jpg'), LUT); d = cv2.imread(f'{H}/tiefe/{n}.png', 0); h, w = b.shape[:2]
    g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY); kl = cv2.resize(g, (219, 292), interpolation=cv2.INTER_AREA).astype(np.float32); kante = cv2.GaussianBlur(np.abs(kl - cv2.GaussianBlur(kl, (0, 0), 7)), (0, 0), 3); dk = cv2.resize(d, (219, 292)).astype(np.float32) / 255
    s = kante * (.25 + dk) ; s[:8] = s[-8:] = 0; s = np.where(s > s.max() * .30, s, 0); sx, sy = s.sum(0), s.sum(1); cx, cy = np.cumsum(sx) / sx.sum(), np.cumsum(sy) / sy.sum()
    q = lambda c, v, n_: float(np.searchsorted(c, v)) / n_
    kasten = (q(cx, .06, 219), q(cx, .94, 219), q(cy, .06, 292), q(cy, .94, 292)); fx, fy = q(cx, .5, 219), q(cy, .5, 292)
    df = float(np.median(dk[int(max(0, fy - .06) * 291):int((fy + .06) * 291) + 1, int(max(0, fx - .06) * 218):int((fx + .06) * 218) + 1]))
    # Schärfentiefe: Ferne leicht weich; Alphakanal trägt die Glanzstellen
    wm = cv2.resize(np.clip((df - .22 - dk) * 1.7, 0, .85), (w, h)); weichb = cv2.resize(cv2.GaussianBlur(cv2.resize(b, (w // 4, h // 4), interpolation=cv2.INTER_AREA), (0, 0), 2.2), (w, h)); m = cv2.merge([wm] * 3); b = (b * (1 - m) + weichb * m).astype(np.uint8)
    gl = np.clip((g.astype(np.float32) - 120) / 110, 0, 1) * cv2.resize(np.clip((dk - df + .30) * 3, 0, 1) * np.clip(kante / 9, 0, 1), (w, h)); return cv2.merge([*cv2.split(b), (gl * 255).astype(np.uint8)]), d.astype(np.float32) / 255, (fx, fy), kasten, df
FAHRT = dict(rein=(1.0, 1.13, 0, 0), raus=(1.15, 1.0, 0, 0), links=(1.09, 1.11, .035, 0), rechts=(1.09, 1.11, -.035, 0), hoch=(1.10, 1.12, 0, .035))
STREIF = {}
def streif(pos):
    """Schräger Lichtstreifen, halbe Auflösung, als Verschiebung einer breiten Vorlage."""
    b = W // 2; hh = Hh // 2
    if not STREIF: x = np.arange(b * 4) - b * 2; STREIF['z'] = (255 * np.exp(-(x / (b * .13)) ** 2)).astype(np.uint8)
    m = np.float32([[1, .42, 0], [0, 1, 0]]); i = int(b * 2 - pos * b * 1.6 - b * .0); zeile = STREIF['z'][klemm(i, 0, b * 2 - 1).__int__():][:b * 2]; bild = np.broadcast_to(zeile, (hh, len(zeile))).copy(); return cv2.warpAffine(bild, np.float32([[1, .42, -.42 * hh], [0, 1, 0]]), (b, hh))
FOKUS = {'eingangstuer-stangengriff-mehrfamilienhaus': (.52, .70, 1.25), 'mehrfachverriegelung-tuerkante-treppenhaus': (.60, .66, 1.3), 'hotelflur-notausgang-druckstange': (.52, .42, 1.35), 'pflegeheim-flur-tuerschliesser': (.52, .44, 1.35)}
def f_foto(b, t, d):
    im, tief, (fx, fy), k, df = foto(b['quelle']); fo = FOKUS.get(b['quelle']); fx, fy = fo[:2] if fo else (fx, fy); h, w = im.shape[:2]; s0 = max(W / w, Hh / h); art = b['zusatz'][0] if b['zusatz'] else 'rein'; za, zb, vx, vy = FAHRT[art]
    bw, bh = max(.05, k[1] - k[0]) * w * s0, max(.05, k[3] - k[2]) * h * s0
    s = s0 * klemm(min(W * (.70 if not Q else .52) / bw, Hh * (.36 if not Q else .60) / bh), 1.05 if not Q else 1.22, 1.62 if not Q else 1.7); s = min(s, s0 * fo[2]) if fo else s
    zx, zy = (W * .5, Hh * (.555 if not b.get('li') else .50)) if not Q else (W * .66, Hh * .50); u = klemm(t / max(d, .5)); e = .42 * aus(t / .9) + .58 * u; zo = za + (zb - za) * e; sk = s * zo
    ox, oy = fx * w * s - zx, fy * h * s - zy; li = -.17 * W if Q else 0; ox = klemm(ox, li, max(li, w * s - W)); oy = klemm(oy, -.17 * Hh if not Q else 0, h * s - Hh); ox += vx * W * (e - .5) * 2; oy += vy * Hh * (e - .5) * 2
    # Bildpunkt -> Quelle, Zoom um den Blickpunkt, dazu Versatz nach Tiefe
    ax, ay = (hx - zx) / zo + zx, (hy - zy) / zo + zy; qx, qy = (ax + ox) / s, (ay + oy) / s; tk = cv2.remap(tief, qx * tief.shape[1] / w, qy * tief.shape[0] / h, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - df
    dz = (e - .5) * (.085 if zb > za else -.085); px = (vx * 30 if vx else .55 * math.sin(t * .8 + len(b['quelle']))) * (e - .5) * 34; qx -= tk * ((hx - zx) * dz + px) / s; qy -= tk * ((hy - zy) * dz + (e - .5) * (vy * 700 + 8)) / s
    mx, my = cv2.resize(qx, (W, Hh), interpolation=cv2.INTER_LINEAR), cv2.resize(qy, (W, Hh), interpolation=cv2.INTER_LINEAR)
    o = cv2.remap(im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101); a = o[:, :, 3]; o = cv2.cvtColor(o, cv2.COLOR_BGRA2BGR); ph = (t - .15) / 1.15
    if 0 < ph < 1: st = cv2.resize(streif(-1.1 + 2.9 * ph), (W, Hh)); g = cv2.multiply(st, a, scale=1 / 255.); o = cv2.add(o, cv2.merge([cv2.convertScaleAbs(g, alpha=.62), cv2.convertScaleAbs(g, alpha=.82), g]))
    return o
@functools.lru_cache(40)
def folge(s, i): return cv2.imread(f'{G3}{s}/{i:04d}.jpg')
ANZ = {s: len(glob.glob(f'{G3}{s}/*.jpg')) for s in os.listdir(G3)}
ZIEL3 = dict(s01=(1.0, .5), s02=(1.14, .46), s03=(1.12, .42), s05=(.94, .52), s06=(1.0, .5), s06b=(1.05, .5), s07=(1.0, .46), s08=(1.0, .5), s08b=(1.04, .48), s09=(.98, .5), s11=(1.0, .5))
def f_3d(b, t, d):
    s = b['quelle']; ab = float(b['zusatz'][0]) if b['zusatz'] else 0; v = float(b['zusatz'][1]) if len(b['zusatz']) > 1 else 1; n = ANZ[s]; rest = (n - 1) / 30 - ab; v = v if v * d <= rest + .4 else max(.55, rest / d)
    f = min(n - 1.001, (ab + t * v) * 30); i = int(f); a = folge(s, i); r = f - i
    if v < .95 and r > .02: a = cv2.addWeighted(a, 1 - r, folge(s, min(n - 1, i + 1)), r, 0)
    k, my = ZIEL3[s]; k *= 1 + .05 * klemm(t / max(d, 1)); h, w = a.shape[:2]
    if not Q:
        dy = (-.10 if b.get('hoch') else (.555 if not b.get('li') else .5) - my) if s in ('s02', 's05', 's11', 's08b') else 0
        return cv2.warpAffine(a, np.float32([[k, 0, W / 2 - k * w / 2], [0, k, Hh * (my + dy * .8) - k * h * my]]), (W, Hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    k *= dict(s01=1.06, s06=1.0, s07=.80, s08=1.05, s09=.86, s06b=.9, s03=1.0, s02=1.0, s08b=1.0).get(s, 1.0); cx = W * dict(s01=.68, s09=.72).get(s, .70); o = cv2.warpAffine(a, np.float32([[k, 0, cx - k * w / 2], [0, k, Hh / 2 - k * h * dict(s07=.42, s09=.60, s06=.62, s02=.44, s03=.36, s08b=.40).get(s, my)]]), (W, Hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    l = int(cx - k * w / 2); m = np.clip((XX[0] - l - 6) / 240, 0, 1); re = int(cx + k * w / 2)
    if l > 0: sp = cv2.GaussianBlur(cv2.resize(o[:, l + 4:l + 60], (8, 135), interpolation=cv2.INTER_AREA), (0, 0), 12); sp = cv2.resize(sp, (W, Hh)); mm = m[None, :, None].astype(np.float32); o = (o * mm + sp * (1 - mm)).astype(np.uint8)
    if re < W: m = np.clip((re - XX[0] - 6) / 160, 0, 1); sp = cv2.resize(cv2.GaussianBlur(cv2.resize(o[:, re - 60:re - 4], (8, 135), interpolation=cv2.INTER_AREA), (0, 0), 12), (W, Hh)); mm = m[None, :, None].astype(np.float32); o = (o * mm + sp * (1 - mm)).astype(np.uint8)
    return o
def flaeche(): return np.zeros((Hh, W, 4), np.uint8)
def auf(arr): return skia.Surface(arr, colorType=skia.kBGRA_8888_ColorType, alphaType=skia.kPremul_AlphaType) if False else skia.Surface.MakeRasterDirect(skia.ImageInfo.Make(W, Hh, skia.kBGRA_8888_ColorType, skia.kPremul_AlphaType), arr)
def f_skia(b, t, d):
    arr = flaeche(); c = auf(arr).getCanvas(); z.grund(c, W, Hh, t + 3)
    if b['art'] == 'w':
        if Q: z.handy(c, b['quelle'], t, d, W * .72, 90, 470, 1 if b['satz'] % 2 else -1)
        else: z.handy(c, b['quelle'], t, d, W / 2, 770 if p['saetze'][b['satz']]['nr'] else 640, 610 if b['quelle'] != 'bks' else 690, 1 if b['satz'] % 2 else -1)
    elif b['quelle'] == 'mass': z.mass(c, W, Hh, t, b['zusatz'][0])
    elif b['quelle'] == 'plan': z.schliessplan(c, W, Hh, t)
    elif b['quelle'] == 'panik':
        w = [q for q in p['saetze'][b['satz']]['worte'] if q[0].strip('.,') in ('E', 'B', 'D', 'C')]; z.panik(c, W, Hh, t, [q[1] - b['t0'] - .05 for q in w])
    elif b['art'] == 'logo':
        e = aus(t / .8); c.save(); c.translate(W / 2, Hh * .5); s = 1.12 - .10 * e + .012 * t; c.scale(s, s); gr = 84 if not Q else 132
        for i in range(24): a = i * math.pi / 12 + t * .05; l = 200 + 900 * aus(t / 1.2); c.drawLine(math.cos(a) * l * .7, math.sin(a) * l * .7, math.cos(a) * l * 1.5, math.sin(a) * l * 1.5, z.strich(z.BLAUH, .16 * (1 - klemm(t / 1.6)), 5))
        z.marke(c, 0, gr * .2, gr, klemm(t * 9), True, -.018 + .05 * (1 - e)); u = aus((t - .35) / .6); br = (430 if not Q else 700) * u; c.drawRRect(z.rr(-br, gr * .55, 2 * br, 8, 4), z.P(z.ORANGE)); c.restore()
    return arr[:, :, :3].copy()
ART = dict(f=f_foto, w=f_skia, g=f_skia, logo=f_skia); ART['3'] = f_3d
def schuss(i, t): b = p['schuesse'][i]; return ART[b['art']](b, max(0, t - b['t0']), b['t1'] - b['t0'])

# ---------- Übergänge
UEB = ['wisch', 'linie', 'zoom', 'blitz']; ST = p['stil']; satzwechsel = 0; WAHL = []
for i, b in enumerate(p['schuesse']):
    if i == 0: WAHL.append('start')
    elif b['art'] == 'logo': WAHL.append('blitz')
    elif b['neu']: WAHL.append(UEB[(satzwechsel + ST) % 4]); satzwechsel += 1
    else: WAHL.append('schnitt' if i % 2 else 'stoss')
def bild(t):
    n = len(p['schuesse'])
    if t >= p['schluss']: i = n
    else: i = max(j for j in range(n) if p['schuesse'][j]['t0'] <= t + 1e-6)
    if i == n:
        u = t - p['schluss']; a = f_3d(dict(quelle='s11', zusatz=['1.0', '1'], li=False, hoch=1), u, 6.0) if not Q else mitte_s11(u); art = 'linie'; vor = n - 1
    else: b = p['schuesse'][i]; u = t - b['t0']; a = None; art = WAHL[i]; vor = i - 1
    d = dict(wisch=.30, linie=.34, zoom=.26, blitz=.34, stoss=.16, schnitt=0, start=.0)[art]
    hol = lambda: schuss(i, t) if a is None else a
    if u >= d: return hol()
    v = u / d; e = aus(v)
    if art == 'wisch':
        x = int(W * (1 - e)) if not Q else int(W * (1 - e)); o = np.empty((Hh, W, 3), np.uint8); neu, alt = hol(), schuss(vor, t); o[:, :W - x] = alt[:, x:] if x < W else alt[:, :0]; o[:, W - x:] = neu[:, :x] if x else neu[:, :0]
        # neu schiebt von rechts herein
        o[:, :x] = alt[:, W - x:]; o[:, x:] = neu[:, :W - x]; k = int(170 * (1 - v) ** 1.6) | 1; return cv2.blur(o, (k, 1)) if k > 2 else o
    if art == 'linie':
        neu, alt = hol(), schuss(vor, t); y = Hh * 1.32 * (1 - e) - Hh * .16; m = np.zeros((Hh, W), np.uint8); st = Hh * .16
        cv2.fillPoly(m, [np.int32([[0, y + st], [W, y - st], [W, Hh], [0, Hh]])], 255, cv2.LINE_AA); o = cv2.copyTo(neu, m, alt.copy()); br = Hh * .022 * (1 - v) + 2; cv2.fillPoly(o, [np.int32([[0, y + st - br], [W, y - st - br], [W, y - st + br], [0, y + st + br]])], (14, 83, 212), cv2.LINE_AA); return o
    if art in ('zoom', 'stoss'):
        neu = hol(); s = 1 + (.38 if art == 'zoom' else .10) * (1 - e); o = cv2.warpAffine(neu, np.float32([[s, 0, W / 2 * (1 - s)], [0, s, Hh / 2 * (1 - s)]]), (W, Hh), flags=cv2.INTER_LINEAR); k = (1 - v) * (9 if art == 'zoom' else 2)
        if k > .8: kl = cv2.resize(o, (W // 3, Hh // 3), interpolation=cv2.INTER_AREA); o = cv2.addWeighted(o, 1 - (1 - v) * .85, cv2.resize(cv2.GaussianBlur(kl, (0, 0), k), (W, Hh)), (1 - v) * .85, 0)
        return o
    neu = hol(); g = (1 - v) ** 2; return cv2.add(cv2.convertScaleAbs(neu, alpha=1 + 1.1 * g), np.full_like(neu, (118 * g, 150 * g, 190 * g)))
def mitte_s11(u):
    i = min(ANZ['s11'] - 1, int((1.0 + u) * 30)); a = folge('s11', i); k = .84; o = cv2.warpAffine(a, np.float32([[k, 0, W / 2 - k * 540], [0, k, Hh / 2 - k * 1920 * .553 - 6]]), (W, Hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); l = int(W / 2 - k * 540); m = (np.clip((XX[0] - l - 6) / 260, 0, 1) * np.clip((W - l - XX[0] - 6) / 260, 0, 1))[None, :, None].astype(np.float32)
    sp = cv2.resize(cv2.GaussianBlur(cv2.resize(o[:, l + 4:l + 60], (8, 135), interpolation=cv2.INTER_AREA), (0, 0), 14), (W, Hh)); return (o * m + sp * (1 - m)).astype(np.uint8)

# ---------- Abdunklung oben und unten, damit Schrift überall lesbar bleibt
def schatten(art):
    y = YY / Hh; x = XX / W
    if art == 'schluss': a = .30 + .45 * np.clip(1 - y / .42, 0, 1) + .42 * np.clip((y - .56) / .3, 0, 1)
    elif art == 'ruhig': a = .55 * np.clip((y - .60) / .40, 0, 1) + .25 * np.clip(1 - y / .25, 0, 1)
    elif art == 'skia': a = (.80 * (1 - z_smooth(y, .15, .36)) if not Q else .55 * np.clip(1 - x / .55, 0, 1)) + (.55 * z_smooth(y, .80, 1.0))
    elif Q: a = np.maximum(.93 * np.clip(1 - x / .60, 0, 1) ** .85, .82 * np.clip((y - .70) / .30, 0, 1))
    else: a = .94 * (1 - z_smooth(y, .13, .50)) + .74 * z_smooth(y, .60, .92)
    a = np.clip(a, 0, 1); inv = cv2.merge([(255 * (1 - a)).astype(np.uint8)] * 3); dazu = cv2.merge([(a * q).astype(np.uint8) for q in (38, 20, 13)]); return inv, dazu
def z_smooth(v, a, b): u = np.clip((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
SCH = {k: schatten(k) for k in ('normal', 'ruhig', 'schluss', 'skia')}
def dunkel(o, k, st=1.):
    inv, dazu = SCH[k]
    if st < 1: r = cv2.add(cv2.multiply(o, inv, scale=1 / 255.), dazu); return cv2.addWeighted(o, 1 - st, r, st, 0)
    return cv2.add(cv2.multiply(o, inv, scale=1 / 255.), dazu)

GR = [(s, g, (z.gruppen(s['worte'], 21 if not Q else 34))) for s in p['saetze'] for g in [0]]; UT = []
for s, _, gg in GR:
    for j, g in enumerate(gg): UT.append((g[0][1] - .06, (gg[j + 1][0][1] - .06) if j + 1 < len(gg) else s['t1'] - .04, g))
def rahmen(t, titel=False):
    o = bild(t); end = t >= p['schluss'] + .18; satz_ = [s for s in p['saetze'] if s['worte'] and s['t0'] - .12 <= t]; s = satz_[-1] if satz_ else None; ohne = not end and (s is None or not s['kopf'])
    j_ = [b for b in p['schuesse'] if b['t0'] <= t]; o = dunkel(o, 'schluss' if end else 'skia' if j_ and j_[-1]['art'] in ('w', 'g') else 'ruhig' if j_ and j_[-1]['art'] == 'logo' else 'ruhig' if ohne else 'normal'); k = KORN[int(t * FPS) % 6]; o = cv2.addWeighted(o, 1, k, 1, -128); arr = cv2.cvtColor(o, cv2.COLOR_BGR2BGRA); c = auf(arr).getCanvas()
    if end:
        z.schlussbild(c, W, Hh, t - p['schluss'] - .18, p['cta'], Q); r = p['dauer'] - t
        if T_ and r < .5: c.drawPaint(z.P(z.NAVY, 1 - r / .5))
        return arr
    if t >= p['schluss']: return arr
    i = p['saetze'].index(s) if s else -1; haken_ = i == 0 and not T_; x, y, gr, br = (78, 300, 142 if haken_ else 120, 924) if not Q else (110, 236, 124, 830); q = t - (s['t0'] - .12) if s else 0
    if haken_: q = t + .16
    mk = klemm((t - .2) * 3); 
    if not (T_ and ohne): z.marke(c, x + 2, 226 if not Q else 130, 34, .92 * mk)
    if s and i > 0 and q < .18:
        v = p['saetze'][i - 1]
        if v['kopf']: yy = y + (142 if v['nr'] else 0); z.kopf(c, v['kopf'], x, yy, 142 if i == 1 and not T_ else gr, br, 9, q)
        if v.get('li'): z.liste(c, v['li'], v['liz'], t, x, (905 if len(v['li']) < 4 else 775) if not Q else 600, 54, weich(q / .16))
    if s and s['kopf']:
        yy = y
        if s['nr']: z.schritt(c, s['nr'], s['von'], q - .04, x, y + 2); yy += 142
        z.kopf(c, s['kopf'], x, yy, gr, br, q - (.13 if i else 0))
    if s and s.get('li'): z.liste(c, s['li'], s['liz'], t, x, (905 if len(s['li']) < 4 else 775) if not Q else 600, 54 if not Q else 50)
    for a, b, g in UT:
        if a <= t < b: z.untertitel(c, g, t, W / 2, 1392 if not Q else 985, 62 if not Q else 46, 924 if not Q else 1500); break
    if T_ and t < .5: c.drawPaint(z.P(z.NAVY, 1 - t / .5))
    return arr
def titelbild():
    """Titelbild: großes Motiv, großer Titel, alles innerhalb der mittleren 4:5- und 3:4-Fläche."""
    b = next((b for b in p['schuesse'] if b['art'] in 'f3'), p['schuesse'][0]); wahl = dict(TITELMOTIV.get(name, b)); wahl.setdefault('li', False); o = ART[wahl['art']](wahl, 1.6, 2.4); o = dunkel(o, 'normal'); arr = cv2.cvtColor(o, cv2.COLOR_BGR2BGRA); c = auf(arr).getCanvas(); zl = p['titel'].split('|')
    if Q: z.marke(c, 110, 190, 46); z.kopf(c, 'Die neue|b:Seite b:ist b:da.', 110, 330, 190, 1000, 9); z.text(c, 'schluesselmacher24.de', 114, 900, 58); return arr
    z.marke(c, 80, 352, 44); m = zl[0] + '|' + ' '.join('o:' + w for w in zl[1].split()) if len(zl) > 1 else zl[0]; z.kopf(c, m, 78, 420, 150, 924, 9); return arr
TITELMOTIV = json.load(open(H + '/titelmotiv.json')) if os.path.exists(H + '/titelmotiv.json') else {}
if __name__ == '__main__':
    if '--probe' in sys.argv:
        ts = sys.argv[sys.argv.index('--probe') + 1]; ts = [float(x) for x in ts.split(',')] if ',' in ts else [p['dauer'] * (i + .5) / int(ts) for i in range(int(ts))]; kl = [cv2.resize(rahmen(t)[:, :, :3], (W // 3, Hh // 3) if len(ts) > 3 else (W, Hh), interpolation=cv2.INTER_AREA) for t in ts]
        sp = 7 if not Q else 4; kl += [np.zeros_like(kl[0])] * (-len(kl) % sp); cv2.imwrite(f'{H}/log/p-{name}.jpg', np.vstack([np.hstack(kl[i:i + sp]) for i in range(0, len(kl), sp)]), [1, 84]); sys.exit()
    if '--titel' in sys.argv: os.makedirs(H + '/fertig', exist_ok=True); cv2.imwrite(f'{H}/fertig/{name}-titelbild.jpg', titelbild()[:, :, :3], [1, 93]); sys.exit()
    os.makedirs(H + '/teile', exist_ok=True); n = int(round(p['dauer'] * FPS)); ziel = f'{H}/teile/{name}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{Hh}', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd,format=yuv420p', '-c:v', 'libx264', '-preset', os.environ.get('P', 'fast'), '-crf', os.environ.get('CRF', '21'), '-maxrate', '9M', '-bufsize', '16M', '-profile:v', 'high', '-level', '4.2', '-g', '60', '-bf', '2', '-threads', '1', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', ziel + '.tmp.mp4'], stdin=subprocess.PIPE)
    import time; t0 = time.time()
    for f in range(n): ff.stdin.write(rahmen(f / FPS).tobytes())
    ff.stdin.close(); ff.wait(); os.replace(ziel + '.tmp.mp4', ziel); print('FILM', name, n, 'Bilder', round((time.time() - t0) / n * 1000), 'ms je Bild', flush=True)
