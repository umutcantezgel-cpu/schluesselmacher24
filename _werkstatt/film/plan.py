"""Zeitplan je Film aus Drehbuch und Wortzeiten: Sätze, Schnitte, Einblendungen, Schlussbild. Aufruf: plan.py [namen]"""
import json, os, re, sys, difflib
import drehbuch as d
H = os.path.dirname(os.path.abspath(__file__)); Z = json.load(open(H + '/tts/zeiten.json')); norm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def bau(name, r, quer=False):
    kz = name[:2] if name[0].isdigit() else name; t = .22 if name[0].isdigit() else (.9 if name == 'trailer' else .5); S = []; B = []; n = len(r['saetze'])
    nrs = [s['nr'] for s in r['saetze'] if 'nr' in s]
    for i, s in enumerate(r['saetze']):
        z = Z[f'{kz}_{i:02d}']; t0 = t; ende = t0 + z['dauer'] + s.get('nach', .20); w = [[a, round(t0 + b, 3), round(t0 + c, 3)] for a, b, c in z['worte']]
        e = dict(t0=round(t0, 3), t1=round(ende, 3), ton=f'{kz}_{i:02d}', worte=w, kopf=s['kopf'], nr=s.get('nr'), von=max(nrs) if nrs else None, fx=s.get('fx'))
        if s.get('li'):
            lz = []; ab = 0
            for j, it in enumerate(s['li']):
                g = None
                for q in range(ab, len(w)):
                    a, b = norm(w[q][0]), norm(it.split()[-1])
                    if a and (a == b or (len(a) > 3 and len(b) > 3 and (a[:5] == b[:5] or a in b or b in a))): g = q; break
                if g is not None: lz.append(w[g][1] - .08); ab = g + 1
                else: lz.append(None)
            for j, x in enumerate(lz):
                if x is None: lz[j] = (lz[j - 1] + .45) if j and lz[j - 1] else t0 + .35 + j * (z['dauer'] - .6) / len(lz)
            for j in range(1, len(lz)): lz[j] = max(lz[j], lz[j - 1] + .22)
            e['li'] = s['li']; e['liz'] = [round(x, 3) for x in lz]
        S.append(e); b0 = t0 - .10 if i else 0; m = len(s['bild']); g = [b0]
        for j in range(1, m):
            x = b0 + (ende - b0) * j / m; k = min((q for q in w), key=lambda q: abs(q[1] - x)); g.append(k[1] - .06 if abs(k[1] - x) < .45 and k[1] - .06 > g[-1] + .5 else x)
        g.append(ende - .10)
        for j, b in enumerate(s['bild']):
            a = b.split(':'); B.append(dict(t0=round(g[j], 3), t1=round(g[j + 1], 3), art=a[0], quelle=a[1] if len(a) > 1 else '', zusatz=a[2:], neu=j == 0, satz=i, li='li' in s))
        t = ende
    schluss = t + .12; B[-1]['t1'] = round(schluss, 3); sp = r['saetze'][-1]['wer']; c = Z['cta_' + sp]; dauer = schluss + max(3.9 if name[0].isdigit() else 5.4 if name == 'trailer' else 4.4, .55 + c['dauer'] + 1.3)
    S.append(dict(t0=round(schluss + .55, 3), t1=round(schluss + .55 + c['dauer'], 3), ton='cta_' + sp, worte=[], kopf='', nr=None, von=None, fx=None))
    p = dict(name=name, quer=quer, dauer=round(dauer, 3), schluss=round(schluss, 3), titel=r['titel'], cta=r['cta'], stil=r['stil'], saetze=S, schuesse=B); json.dump(p, open(f'{H}/plan/{name}{"-quer" if quer else ""}.json', 'w'), ensure_ascii=False, indent=1); return p
if __name__ == '__main__':
    nur = sys.argv[1:]
    for k, r in {**d.R, 'trailer': d.TR, 'launch-teaser': d.LT}.items():
        if nur and k not in nur: continue
        try:
            p = bau(k, r); print(k, p['dauer'], 's', len(p['schuesse']), 'Bilder')
            if k == 'trailer': bau(k, r, True)
        except KeyError as e: print(k, 'wartet auf', e)
