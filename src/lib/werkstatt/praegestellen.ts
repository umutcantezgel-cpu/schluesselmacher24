import type { PixelFigur } from '@/components/pixel/figuren';

/* Zerlegung einer Pixelfigur in Zellen und Prägestellen für die Schlagzahlen (A-191). */

export type Zelle = { x: number; y: number; rolle: string };
export type Stelle = { mx: number; my: number; zellen: Zelle[] };

/** Zellen einer Figur aus ihren Pfaden (`M x y h b v h h -b z`), je Zelle die Farbrolle. */
export function figurZellen(figur: PixelFigur): Zelle[] {
  const zellen: Zelle[] = [];
  const muster = /M(\d+) (\d+)h(\d+)v(\d+)h-\d+z/g;
  for (const [rolle, d] of figur.ebenen) {
    for (const m of d.matchAll(muster)) {
      const [x0, y0, b, h] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      for (let y = y0; y < y0 + h; y += 1) for (let x = x0; x < x0 + b; x += 1) zellen.push({ x, y, rolle });
    }
  }
  return zellen;
}

/**
 * Prägestellen: zusammenhängende Messingzellen auf dem Schaft (rechte Hälfte der Figur) samt der Kontur in ihrer
 * Mitte, von der Reide zur Spitze sortiert. Der Anschlag am Schaftbeginn gehört zum Rohling.
 */
export function praegestellen(figur: PixelFigur): Stelle[] {
  const zellen = figurZellen(figur);
  const ort = new Map(zellen.map((z) => [`${z.x},${z.y}`, z]));
  const messing = (z?: Zelle) => !!z && z.rolle.startsWith('messing') && z.x >= figur.b / 2;
  const gesehen = new Set<Zelle>();
  const stellen: Stelle[] = [];
  for (const start of zellen) {
    if (!messing(start) || gesehen.has(start)) continue;
    const teil: Zelle[] = [];
    const offen = [start];
    gesehen.add(start);
    while (offen.length) {
      const z = offen.pop()!;
      teil.push(z);
      for (let dy = -1; dy <= 1; dy += 1)
        for (let dx = -1; dx <= 1; dx += 1) {
          const n = ort.get(`${z.x + dx},${z.y + dy}`);
          if (n && messing(n) && !gesehen.has(n)) {
            gesehen.add(n);
            offen.push(n);
          }
        }
    }
    const xs = teil.map((z) => z.x);
    const ys = teil.map((z) => z.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // Mulde: Konturzellen im Rahmen, die mindestens zwei Messingnachbarn haben
    for (let y = y0; y <= y1; y += 1)
      for (let x = x0; x <= x1; x += 1) {
        const z = ort.get(`${x},${y}`);
        const nachbarn = [ort.get(`${x - 1},${y}`), ort.get(`${x + 1},${y}`), ort.get(`${x},${y - 1}`), ort.get(`${x},${y + 1}`)];
        if (z?.rolle === 'kontur' && nachbarn.filter((n) => teil.includes(n!)).length >= 2) teil.push(z);
      }
    stellen.push({ mx: (x0 + x1 + 1) / 2, my: (y0 + y1 + 1) / 2, zellen: teil });
  }
  return stellen.sort((a, b) => a.mx - b.mx);
}
