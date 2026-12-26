"""Sprachaufnahmen säubern (Stille ab, Tempo, 48 kHz) und Wortzeiten bestimmen; meldet Sätze, deren Wortlaut abweicht."""
import json, os, re, sys, glob, subprocess, difflib, numpy as np, soundfile as sf
from scipy import signal as sg
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); q = json.load(open(H + '/tts/sag.json')); zf = H + '/tts/zeiten.json'; Z = json.load(open(zf)) if os.path.exists(zf) else {}
os.makedirs(H + '/tts/fertig', exist_ok=True)
import drehbuch as d
zeigt = {}
for k, r in {**d.R, 'trailer': d.TR, 'launch-teaser': d.LT}.items():
    for i, s in enumerate(r['saetze']): zeigt[f'{k[:2] if k[0].isdigit() else k}_{i:02d}'] = s['text']
for v in ('jonas', 'lena', 'sabine', 'mila', 'finn', 'thomas'): zeigt['cta_' + v] = 'schluesselmacher24.de'
W = WhisperModel(glob.glob(H + '/../short/wh/**/model.bin', recursive=True)[0].rsplit('/', 1)[0], device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('F', '2')))
norm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
ZAHL = {'20': 'zwanzig', '24': 'vierundzwanzig', '3': 'drei', '88': 'achtundachtzig'}
for k, (stimme, sag) in q.items():
    p = f'{H}/tts/roh/{k}.wav'
    if not os.path.exists(p) or (k in Z and Z[k]['mt'] == os.path.getmtime(p) and Z[k]['sag'] == sag): continue
    x, sr = sf.read(p); n = int(sr * .02); e = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x) - n, n)]); an = np.where(e > max(.012, e.max() * .045))[0]
    a, b = max(0, an[0] * n - int(.05 * sr)), min(len(x), (an[-1] + 1) * n + int(.12 * sr)); x = x[a:b]
    # innere Pausen über 0,42 s kürzen
    e = np.array([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x) - n, n)]); st = e < max(.010, e.max() * .035); aus = []; i = 0
    while i < len(st):
        j = i
        while j < len(st) and st[j] == st[i]: j += 1
        s = x[i * n:j * n]
        if st[i] and (j - i) * .02 > .40: m = int(.17 * sr); s = np.concatenate([s[:m], s[-m:]])
        aus.append(s); i = j
    x = np.concatenate(aus + [x[len(st) * n:]]); zeichen = len(re.sub(r'\W', '', sag)); rate = zeichen / (len(x) / sr); tempo = float(np.clip((13.6 if stimme == 'thomas' else 15.4) / rate, 1.0, 1.16))
    sf.write('/tmp/_w.wav', x, sr); z = f'{H}/tts/fertig/{k}.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/_w.wav', '-af', f'atempo={tempo:.3f},aresample=48000:resampler=swr', '-ac', '1', z], check=True)
    y, _ = sf.read(z); dauer = len(y) / 48000
    seg, _i = W.transcribe(sg.resample_poly(y,1,3).astype(np.float32), language='de', word_timestamps=True, beam_size=3, condition_on_previous_text=False); hw = [(norm(w.word), w.start, w.end) for s in seg for w in s.words if norm(w.word)]
    ziel = sag.split() if len(sag.split()) == len(zeigt[k].split()) else zeigt[k].split(); zw = [norm(w) for w in ziel]
    sm = difflib.SequenceMatcher(None, [ZAHL.get(w[0], w[0]) for w in hw], [ZAHL.get(w, w) for w in zw]); t = [None] * len(zw)
    for m in sm.get_matching_blocks():
        for o in range(m.size): t[m.b + o] = [hw[m.a + o][1], hw[m.a + o][2]]
    # Lücken nach Buchstabenzahl füllen
    i = 0
    while i < len(t):
        if t[i] is None:
            j = i
            while j < len(t) and t[j] is None: j += 1
            l = t[i - 1][1] if i else .05; r = t[j][0] if j < len(t) else dauer - .10; g = np.cumsum([0] + [len(zw[o]) + 2 for o in range(i, j)]); g = l + (r - l) * g / g[-1]
            for o in range(i, j): t[o] = [float(g[o - i]), float(g[o - i + 1])]
            i = j
        i += 1
    gl = difflib.SequenceMatcher(None, ''.join(ZAHL.get(w[0], w[0]) for w in hw), ''.join(norm(w) for w in sag.split())).ratio()
    Z[k] = dict(mt=os.path.getmtime(p), sag=sag, dauer=round(dauer, 3), tempo=round(tempo, 3), gleich=round(gl, 3), worte=[[w, round(float(a), 3), round(float(b), 3)] for w, (a, b) in zip(zeigt[k].split(), t)], gehoert=' '.join(w[0] for w in hw))
    if gl < .93: print('ABWEICHUNG', k, stimme, round(gl, 2), '|', sag, '|', Z[k]['gehoert'], flush=True)
    json.dump(Z, open(zf, 'w'), ensure_ascii=False)
print('WORTZEITEN', len(Z), 'von', len(q), 'mittleres Tempo', round(np.mean([z['tempo'] for z in Z.values()]), 3))
