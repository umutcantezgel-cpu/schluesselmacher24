"""Macht eine Bildfolge doppelt so fein (A-200): verdoppeln.py <quelle> <ziel>

Aus n Bildern werden 2n-1: Bild i der Quelle steht im Ziel als 2i (Verweis). Dazwischen kommt ein Bild aus dem
Bewegungsfluss, sofern sich beide Nachbarn über seinen Inhalt einig sind und keine Kante ausfranst. Wo etwas verdeckt
wird, sich wegdreht oder ein Licht springt, reißt der Fluss; diese Nummern bleiben frei, und `web.py <bühne> … --ziel
<ziel> --bilder 2n-1` rechnet genau sie nach. Ausgabe: Zahl der Bilder und der freien Nummern."""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np

KACHEL = 20
RISS = 30    # größte erlaubte Uneinigkeit der Nachbarn in einer Kachel, 0…255; darüber verwischen Kanten und kleine, schnelle Teile

FRANSE = 6   # größte erlaubte Abweichung von allem, was beide Nachbarn in der Nähe zeigen, 0…255; darüber stehen Doppelkanten


def lies(pfad):
    """Bild mit 0…1; Freigestelltes ist mit der Deckung verrechnet, damit unsichtbare Farbe nicht mitwandert."""
    x = cv2.imread(pfad, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    return np.dstack([x[..., :3] * x[..., 3:], x[..., 3:]]) if x.shape[2] == 4 else x


def mitte(a, b):
    """Bild genau zwischen a und b und die größte Uneinigkeit beider Seiten darüber."""
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); dis.setUseSpatialPropagation(True)
    ga, gb = ((x.mean(2) ** .7 * 255).astype(np.uint8) for x in (a, b)); weg = (dis.calc(ga, gb, None) - dis.calc(gb, ga, None)) / 4
    X, Y = np.meshgrid(np.arange(a.shape[1], dtype=np.float32), np.arange(a.shape[0], dtype=np.float32))
    x, y = (cv2.remap(p, X + v * weg[..., 0], Y + v * weg[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for p, v in ((a, -1), (b, 1)))
    streit = np.abs(x - y).max(2) * 255
    return np.clip((x + y) / 2, 0, 1), cv2.resize(streit, (streit.shape[1] // KACHEL, streit.shape[0] // KACHEL), interpolation=cv2.INTER_AREA).max()


def franse(a, x, b, r=4, kachel=8):
    """Stärkster Inhalt in x, den es im Umkreis von r Bildpunkten weder in a noch in b gibt."""
    kern = np.ones((2 * r + 1,) * 2, np.uint8)
    zuviel = np.maximum(x - np.maximum(cv2.dilate(a, kern), cv2.dilate(b, kern)), np.minimum(cv2.erode(a, kern), cv2.erode(b, kern)) - x)
    fremd = np.maximum(zuviel, 0).max(2) * 255
    return cv2.resize(fremd, (fremd.shape[1] // kachel, fremd.shape[0] // kachel), interpolation=cv2.INTER_AREA).max()


def schreibe(pfad, x):
    if x.shape[2] == 4: x = np.dstack([x[..., :3] / np.maximum(x[..., 3:], 1e-4), x[..., 3:]])
    cv2.imwrite(pfad, (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))


if __name__ == '__main__':
    quelle, ziel = sys.argv[1:3]; os.makedirs(ziel, exist_ok=True); cv2.setNumThreads(1)
    pfade = sorted(glob.glob(os.path.join(quelle, '[0-9][0-9][0-9].png')))

    def paar(i):
        a, b = lies(pfade[i]), lies(pfade[i + 1]); x, riss = mitte(a, b); frei = riss >= RISS or franse(a, x, b) >= FRANSE
        if not frei: schreibe(os.path.join(ziel, f'{2 * i + 1:03d}.png'), x)
        return 2 * i + 1 if frei else None

    for i, p in enumerate(pfade): os.path.lexists(z := os.path.join(ziel, f'{2 * i:03d}.png')) or os.symlink(os.path.realpath(p), z)
    with ThreadPoolExecutor(3) as e: frei = [k for k in e.map(paar, range(len(pfade) - 1)) if k is not None]
    print('BILDER', 2 * len(pfade) - 1, 'FREI', len(frei), *frei)
