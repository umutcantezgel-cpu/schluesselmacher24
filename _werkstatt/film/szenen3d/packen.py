"""Verpackt die Bilder aus web.py für die Website: packen.py <arbeitsordner> [--nur teil,teil]

Einzelbilder (Wand, Leiste, Haken, Dinge am Brett) und Bildfolgen werden AVIF unter public/schau/<Fassung>/.
Zu jeder Folge kommen die Ankerpunkte (anker.json aus web.py --anker) nach src/lib/schau/anker.json."""
import sys, os, json, glob
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

WURZEL = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
FASSUNG = 'v1'
ZIEL = os.path.join(WURZEL, 'public', 'schau', FASSUNG)
EINZEL = {'wand-quer': 62, 'wand-hoch': 62, 'leiste': 60, 'haken': 70, **{f'brett_{a}': 68 for a in ('auto', 'code', 'zylinder', 'anlage', 'zutritt', 'einschicken')}}
FOLGEN = {'zylinder': 52, 'auto': 58, 'fraesen': 52, **{f'tuer_{a}': 54 for a in ('haustuer', 'buero', 'werkstatt', 'lager', 'keller')}}

NEUER_ORDNER = {'auto-quer': 'auto-quer-2'}      # nach der Fassung neu gerechnet; dieselbe Liste steht in src/lib/schau/folgen.ts


def auslaufend(bild, rand=.24):
    """Der Schatten an der Wand darf nicht an der Bildkante abreißen: Er läuft zu allen Rändern aus, das Ding selbst bleibt."""
    b, h = bild.size; x, y = np.meshgrid((np.arange(b) + .5) / b, (np.arange(h) + .5) / h); d = np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y) * h / b)
    w = np.clip(d / rand, 0, 1); a = np.asarray(bild.convert('RGBA')).copy(); w = w * w * (3 - 2 * w); fest = np.clip((a[..., 3] / 255. - .86) / .12, 0, 1); a[..., 3] = (a[..., 3] * (w + (1 - w) * fest)).astype(np.uint8); return Image.fromarray(a)


def packe(auftrag):
    quelle, ziel, guete = auftrag
    if os.path.exists(ziel) and os.path.getmtime(ziel) > os.path.getmtime(quelle): return os.path.getsize(ziel)
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    bild = Image.open(quelle)
    if '/brett_' in quelle or '/haken' in quelle: bild = auslaufend(bild)
    bild.save(ziel, 'AVIF', quality=guete, speed=4)
    return os.path.getsize(ziel)


if __name__ == '__main__':
    arbeit = sys.argv[1]; nur = sys.argv[3].split(',') if '--nur' in sys.argv else None
    liste = [(q, os.path.join(ZIEL, n.replace('_', '-') + '.avif'), g) for n, g in EINZEL.items() for q in glob.glob(f'{arbeit}/{n if n.startswith("wand") else n + "-quer"}/p0.500.png')]
    for n, g in FOLGEN.items():
        for f in ('quer', 'hoch'): o = f'{n.replace("_", "-")}-{f}'; liste += [(q, os.path.join(ZIEL, NEUER_ORDNER.get(o, o), os.path.basename(q)[:-3] + 'avif'), g) for q in sorted(glob.glob(f'{arbeit}/{n}-{f}/[0-9][0-9][0-9].png'))]
    if nur: liste = [x for x in liste if any(t in x[1] for t in nur)]
    summe = {}
    with ProcessPoolExecutor(int(os.environ.get('KERNE', 3))) as p:
        for (q, z, g), b in zip(liste, p.map(packe, liste)): k = os.path.relpath(z, ZIEL).split('/')[0]; summe[k] = summe.get(k, 0) + b
    for k, b in summe.items(): print(f'{k:24s}{b / 1024:9.0f} KB')
    anker = {}
    for n in FOLGEN:
        for f in ('quer', 'hoch'):
            if os.path.exists(f'{arbeit}/{n}-{f}/anker.json'): anker[f'{n}-{f}'] = json.load(open(f'{arbeit}/{n}-{f}/anker.json'))[-1]
    if anker: json.dump(anker, open(os.path.join(WURZEL, 'src/lib/schau/anker.json'), 'w'), indent=1); print('Anker', list(anker))
