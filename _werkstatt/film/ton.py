"""Musik, Klänge und Stimme je Film, vollständig aus Formeln erzeugt. Aufruf: ton.py <plan> ; schreibt ton/<plan>.wav"""
import sys, os, json, wave, zlib, numpy as np, soundfile as sf
from scipy import signal as sg
import klang as k
from klang import *
H = os.path.dirname(os.path.abspath(__file__)); name = sys.argv[1]; p = json.load(open(f'{H}/plan/{name}.json')); D = p['dauer']; saat = zlib.crc32(name.replace('-quer', '').encode()); k.setze(D, saat); N = k.N; SR = k.SR; rng = k.rng; spur = k.spur; r_ = np.random.default_rng(saat)
SA, SCHL, ST = p['saetze'][:-1], p['schluss'], p['stil']; nr = int(name[:2]) if name[0].isdigit() else 0; tr = [0, 2, -2, 3, -1, 1, -3][nr % 7]
AK = dict(Dm=([50, 57, 60, 65, 69], 38), Bb=([46, 53, 57, 62, 65], 34), F=([53, 57, 60, 64, 69], 41), C=([48, 55, 60, 64, 67], 36), Gm=([43, 50, 58, 62, 65], 31), Am=([45, 52, 57, 60, 64], 33), G=([43, 50, 59, 62, 67], 31), Em=([52, 55, 59, 64, 67], 40))
STIL = {0: (112, ['Dm', 'Bb', 'F', 'C']), 1: (92, ['Am', 'F', 'C', 'G']), 2: (120, ['F', 'C', 'Dm', 'Bb']), 3: (102, ['Em', 'C', 'G', 'Am']), 9: (116, ['Dm', 'Bb', 'F', 'C'])}
BPM, FO = STIL[ST]; FO = FO[nr % 4:] + FO[:nr % 4] if ST != 9 and nr % 2 else FO; S4 = 60 / BPM; TAKT = 4 * S4
trom, bas, pad, arp, hat = spur(), spur(), spur(), spur(), spur(); K, KL = kick(), klatsch(); tritte = []
def e_piano(m, d): t = T(d); f = hz(m); return saum((np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 6) * np.sin(2 * np.pi * f * t)) + .22 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9)) * np.exp(-t * 1.7) * .4, .003, .06)
muster = [(q * [3, 5, 7][nr % 3] + nr) % 16 < (6 + nr % 3) for q in range(16)]
def takt(t0, b, stark, bis):
    tone, w = AK[FO[b % 4]]; tone = [x + tr for x in tone]; w += tr; w = w + 12 if w < 32 else w; voll = lambda q: t0 + q < bis - .02 and t0 + q > -.01
    hell = [900, 1500, 2100, 2600][min(3, stark)]; d = min(TAKT * 1.02, bis - t0 + .05)
    if d <= .1: return
    if t0 > -.01: rein(pad, flaeche(tone, max(.3, d), hell), max(0, t0), .20 + .03 * stark)
    if ST in (0, 2, 9):
        if stark:
            for q in range(4):
                if voll(q * S4): rein(trom, K, t0 + q * S4, .74); tritte.append(t0 + q * S4)
            for q in (1, 3):
                if stark > 1 and voll(q * S4): rein(trom, KL, t0 + q * S4, .30)
            for q in range(8):
                if voll(q * S4 / 2): rein(bas, bass(w + (0, 0, 12, 0, 0, 7, 12, 0)[(q + nr) % 8], S4 * .46), t0 + q * S4 / 2, (.50 if q % 2 or ST != 2 else .30) * (.9 if q else 1)); rein(hat, hihat(.05 if q % 2 else .03), t0 + q * S4 / 2, .30 if q % 2 else .13, .3 * (-1) ** q)
    else:
        if stark:
            for q in ((0, 1.75, 2.5) if ST == 1 else (0, 1.5, 2, 3.25)):
                if voll(q * S4): rein(trom, K, t0 + q * S4, .80 if q == 0 else .62); tritte.append(t0 + q * S4)
            for q in ((1, 3) if ST == 3 else (1, 3)):
                if voll(q * S4): rein(trom, KL, t0 + q * S4, .32); 
            for q, l in (((0, 1.4), (1.75, .6), (2.5, 1.3)) if ST == 1 else ((0, .9), (1.5, .4), (2, .8), (3.25, .6))):
                if voll(q * S4): rein(bas, bass(w + (0 if q < 3 else 7), l * S4, 1.6), t0 + q * S4, .58)
            for q in range(16 if stark > 1 else 8):
                z = q * S4 / (4 if stark > 1 else 2) + (S4 * .06 if q % 2 else 0)
                if voll(z): rein(hat, hihat(.03), t0 + z, .20 if q % 4 == 2 else .10, .35 * (-1) ** q)
        for q in ((0, 1.5, 3) if ST == 1 else (0, 2.5)):
            if voll(q * S4):
                for m in tone[1:]: rein(pad, e_piano(m + 12, S4 * 2.2), t0 + q * S4 + rng.uniform(0, .012), .10, rng.uniform(-.5, .5))
    for q in range(16):
        if muster[q] and voll(q * S4 / 4): rein(arp, zupf(tone[(q * 3 + b) % 5] + 12 + 12 * (q % 7 == 3), .5, .7), t0 + q * S4 / 4, (.10, .13, .16, .19)[min(3, stark)], .55 * np.sin(q * 1.7))
def strecke(a, b, stark, takt0=0, riss=False):
    """Takte ab a bis b; takt0 zählt die Akkorde weiter."""
    i = 0
    while a + i * TAKT < b - .05: takt(a + i * TAKT, takt0 + i, stark, b); i += 1
    return takt0 + i
if ST != 9:
    ein = SA[1]['t0'] - .12; vor = ein - TAKT * np.ceil(ein / TAKT); takt(vor, 3, 0, ein); takt(vor + TAKT, 3, 0, ein); 
    for q in range(int(ein / S4) + 1): rein(trom, K, ein - q * S4, .42) if ein - q * S4 > .02 and q else None
    mitte = SA[len(SA) // 2]['t0'] - .1; b = strecke(ein, SCHL, 2 if ST != 2 else 2)
else:
    b = 0; kurz = len(SA) < 6
    m = dict(hit=SA[0]['t0'] if kurz else SA[4]['t0'] - .12)
    if kurz: strecke(m['hit'] + .0, SCHL, 3)
    else:
        a1, a2, a3 = SA[1]['t0'], SA[2]['t0'], SA[3]['t0']; ruhe = SA[-1]['t0'] - .3
        t = T(a1 + .8); dr = (np.sin(2 * np.pi * hz(26) * t) + .5 * np.sin(2 * np.pi * hz(38) * t + .4 * np.sin(2 * np.pi * .7 * t)) + .16 * sg.sawtooth(2 * np.pi * hz(38.06) * t)) * np.minimum(1, t / 1.2) * np.minimum(1, (a1 + .8 - t) / .3); rein(bas, tief(dr, 420), 0, .34); rein(pad, flaeche([62, 65, 69, 74], a1 + .4, 800) * np.linspace(.1, 1, int((a1 + .4) * SR))[:, None], 0, .26)
        for q in range(int((a1 - .2) / S4)): rein(hat, metall(2600, .05, .5), .5 + q * S4, .10 + .02 * (q % 2), .4 * (-1) ** q)
        x = a2 - .15; L = m['hit'] - x; t = T(L); rein(bas, tief(np.sin(2 * np.pi * hz(38) * t) + .4 * sg.sawtooth(2 * np.pi * hz(38.05) * t), 500) * np.linspace(.4, 1, len(t)), x, .40); rein(pad, flaeche([62, 65, 69, 74, 77], L, 1500) * np.linspace(.3, 1, int(L * SR))[:, None], x, .30)
        q = x
        while q < a3 - .1: rein(trom, K, q, .55); tritte.append(q); q += S4
        while q < m['hit'] - .1: rein(trom, KL, q, .10 + .25 * (q - a3) / (m['hit'] - a3)); rein(trom, K, q, .5); q += S4 / 2
        b = strecke(m['hit'], ruhe, 3); strecke(ruhe, SCHL, 0, b)
# Schlussakkord mit Ausklang
ak = [x + (tr if ST != 9 else 0) for x in AK['F' if ST in (0, 2, 9) else 'C' if ST == 1 else 'G'][0]]; rest = D - SCHL
rein(pad, flaeche(ak, rest, 2300), SCHL, .30); rein(bas, bass(ak[0] - 12 if ak[0] > 48 else ak[0], min(rest, 3), 2.6), SCHL, .55)
for q in range(int(rest / (S4 / 2)) - 2): rein(arp, zupf(ak[(q * 2) % 5] + 12, .9, .6), SCHL + q * S4 / 2, .15 * max(.25, 1 - q * S4 / 2 / rest), .5 * np.sin(q * 2.1))
seite = np.ones(len(trom))
for q in tritte:
    i = int(max(0, q) * SR); n = int(.24 * SR); seite[i:i + n] = np.minimum(seite[i:i + n], 1 - .55 * (1 - np.arange(n) / n)[:len(seite[i:i + n])] ** 1.6)
musik = trom + hall(hat, .6, .12) + (bas + hall(pad, 2.2, .28) + hall(echo(arp, S4 * .75), 2.0, .28)) * seite[:, None]
# ---------------------------------------------------------------- Klänge zum Bild
fx, nass = spur(), spur()
for i, b_ in enumerate(p['schuesse']):
    if i and b_['neu']: rein(nass, wisch(.42, 500, 5200, .7, .72), b_['t0'] - .22, .30); rein(fx, schlag(.24, .7), b_['t0'] + .02, .30)
    elif i: rein(fx, wisch(.22, 1200, 5200, .6, .7), b_['t0'] - .12, .16)
    if b_['art'] == 'w': rein(fx, wisch(.5, 260, 1600, .7, .5), b_['t0'], .22); rein(fx, blip(1500, .05), max(b_['t0'] + .3, b_['t1'] - .60), .42); rein(fx, schlag(.10, .3), max(b_['t0'] + .3, b_['t1'] - .60), .25)
    if b_['art'] == '3':
        q, ab, t0, d = b_['quelle'], float(b_['zusatz'][0]), b_['t0'], b_['t1'] - b_['t0']
        if q == 's02': rein(fx, schlag(.7, 1.4), t0 + max(.05, .75 - ab), .9); rein(nass, metall(760, .9, .7), t0 + max(.05, .75 - ab), .34)
        if q == 's01':
            for j in range(5): rein(fx, metall(1750 + 180 * j, .28), t0 + .12 + j * d / 7, .36, -.35 + .17 * j)
        if q == 's05': rein(fx, schlag(.5, 1.2), t0 + 1.5, .7); rein(nass, metall(900, .6), t0 + 1.5, .28)
        if q == 's08':
            for j in range(4): rein(fx, schlag(.28, 1.0), t0 + .3 + j * .28, .60); rein(nass, metall(920, .35, .9), t0 + .3 + j * .28, .22)
        if q == 's09': rein(nass, metall(1300, .5), t0 + .5, .22); rein(fx, schlag(.4, 1.1), t0 + .5, .45)
        if q == 's08b' and ab < 4.5:
            l = min(d, 4.7 - ab); n = T(l); laut = .62 if name.startswith('20') and i == 0 else .34 if name.startswith('20') else .22; fr = band(k.rausch(l), 1900, 7800) * (.62 + .38 * sg.square(2 * np.pi * 121 * n)) + .5 * np.sin(2 * np.pi * (690 + 30 * np.sin(2 * np.pi * 1.4 * n)) * n) * (.5 + .5 * np.sin(2 * np.pi * 121 * n)) + .30 * sg.sawtooth(2 * np.pi * 121 * n)
            hue = np.minimum(1, n / .18) * np.minimum(1, (l - n) / .2) * (.72 + .28 * np.abs(np.sin(2 * np.pi * .62 * n))); rein(fx, tief(fr * hue, 8200) * .16, t0, laut, .15)
            for j in range(int(l * 16)): rein(fx, metall(rng.uniform(3600, 6500), .05, .5), t0 + rng.uniform(0, l), rng.uniform(.03, .08), rng.uniform(-.9, .9))
for i, s in enumerate(SA):
    for j, z in enumerate(s.get('liz', [])): rein(nass, blip(1050 * 2 ** (j * 2 / 12), .09), z + .06, .46, -.3 + .2 * j); rein(fx, schlag(.10, .4), z + .06, .24)
    if s['nr']: rein(nass, metall(1500 + 140 * s['nr'], .30), s['t0'] - .02, .26); rein(fx, schlag(.16, .6), s['t0'] - .02, .34)
    if s['fx'] == 'foto': z = s['t1'] - .42; rein(fx, blip(3200, .012), z, .7); rein(fx, saum(hoch(k.rausch(.05), 2500) * np.exp(-T(.05) * 60)), z + .01, .34); rein(fx, saum(hoch(k.rausch(.06), 1800) * np.exp(-T(.06) * 50)), z + .085, .28)
    if s['fx'] == 'sperre': rein(nass, blip(620, .14), s['t0'] + .1, .6); rein(nass, blip(466, .22), s['t0'] + .28, .6); rein(fx, schlag(.4, 1.3), s['t0'] + .50, .8)
if name.startswith(('trailer',)):
    z = SA[1]['t1'] - .75; rein(fx, wucht(2.2, 110, 32), SA[1]['t0'] - .1, .7); rein(nass, wisch(1.6, 200, 5200, .8, .97), SA[4]['t0'] - 1.75, .5); rein(fx, wucht(2.6), SA[4]['t0'] - .12, 1.0); rein(nass, metall(1180, 1.6, .8), SA[4]['t0'] - .12, .42); rein(nass, wisch(1.4, 300, 6000, .8, .96), SCHL - 1.36, .42)
if name.startswith('launch'): rein(fx, wucht(2.0), SA[0]['t0'] - .1, .9); rein(nass, wisch(.45, 300, 5000, .8, .95), 0, .4)
rein(nass, wisch(.7, 400, 6000, .8, .95), SCHL - .66, .32); rein(fx, wucht(2.4, 110, 36), SCHL, .62 if ST != 9 else .95); rein(nass, metall(1180, 1.5, .7), SCHL, .26); rein(fx, schlag(.5, 1.2), SCHL + 1.55, .55); rein(nass, metall(820, .7), SCHL + 1.55, .20)
klang_ = fx + hall(nass, 1.8, .38)
# ---------------------------------------------------------------- Stimme
st = spur(); duck = np.ones(len(st))
for s in p['saetze']:
    x, sr = sf.read(f"{H}/tts/fertig/{s['ton']}.wav"); x = hoch(x, 80); x += band(x, 2600, 5200, 1) * .16; x -= band(x, 240, 420, 1) * .12; e = np.sqrt(tief(x ** 2, 14, 1).clip(1e-9)); x = x * (np.maximum(e, .03) / .12) ** -.36; ss = band(x, 5600, 9500); es = np.sqrt(tief(ss ** 2, 40, 1).clip(1e-12)); x = x - ss * np.clip(1 - .030 / (es + 1e-6), 0, .55); x = x / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-9) * .155
    x = saum(x, .004, .03); rein(st, np.stack([x, x], 1), s['t0']); i, j = int((s['t0'] - .10) * SR), int((s['t0'] + len(x) / SR + .04) * SR); duck[max(0, i):j] = 0
duck = 1 - .52 * (1 - sg.sosfiltfilt(sg.butter(1, 3.0, fs=SR, output='sos'), duck)); st = hall(st, .45, .045)
mix = musik * (.52 if ST != 9 else .66) * duck[:, None] + klang_ * .60 * (1 - (1 - duck) * .6)[:, None] + st * 1.12
mix = hoch(mix[:N], 28); mix = np.tanh(mix * 1.1) / 1.02; e = np.ones(N); m = int(.35 * SR); e[-m:] = np.linspace(1, 0, m) ** 1.4; mix *= e[:, None]
os.makedirs(H + '/ton', exist_ok=True); sf.write(f'{H}/ton/{name}-roh.wav', mix.clip(-1, 1), SR, subtype='PCM_16')
spr = np.concatenate([np.arange(int(s['t0'] * SR), int(s['t1'] * SR)) for s in SA]); spr = spr[spr < N]; ra = (musik * (.52 if ST != 9 else .66) * duck[:, None] + klang_ * .6 * (1 - (1 - duck) * .6)[:, None])[spr]; print('TON', name, round(D, 1), 's, Stimme über Musik', round(float(20 * np.log10(np.sqrt((st[spr] ** 2).mean()) * 1.12 / np.sqrt((ra ** 2).mean()))), 1), 'dB')
