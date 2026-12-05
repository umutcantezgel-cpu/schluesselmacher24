import { NAV_AREAS } from '@/lib/navigation';
import type { Guide, Tutorial } from '@/lib/types';

/*
 * Bilder der Ratgeber und Tutorials (Dokument 12: R01 bis R08 für die acht Ratgeber, R09 bis R18 als
 * Vorschaubild je Tutorial) und die Karten dazu auf Leistungs- und Themenseiten (Dokument 09, Abschnitt 2.7).
 * Nur Beiträge, die es veröffentlicht gibt; fehlt einer, entfällt seine Karte (R4: nichts erfinden).
 */

export const RATGEBER_BILDER = {
  R01: { art: 'ratgeber', slug: 'autoschluessel-verloren-was-tun' },
  R02: { art: 'ratgeber', slug: 'unterschied-kopie-und-programmierung' },
  R03: { art: 'ratgeber', slug: 'zylinder-richtig-ausmessen' },
  R04: { art: 'ratgeber', slug: 'welche-schliessanlage-passt' },
  R05: { art: 'ratgeber', slug: 'schluesselcode-finden' },
  R06: { art: 'ratgeber', slug: 'einbruchschutz-wo-anfangen' },
  R07: { art: 'ratgeber', slug: 'schluessel-verloren-wohnung' },
  R08: { art: 'ratgeber', slug: 'mechanisch-oder-elektronisch' },
  R09: { art: 'tutorial', slug: 'schluessel-richtig-fotografieren' },
  R10: { art: 'tutorial', slug: 'autoschluessel-richtig-fotografieren' },
  R11: { art: 'tutorial', slug: 'angaben-im-fahrzeugschein' },
  R12: { art: 'tutorial', slug: 'so-funktioniert-schluessel-nach-code' },
  R13: { art: 'tutorial', slug: 'schluessel-richtig-einschicken' },
  R14: { art: 'tutorial', slug: 'profilzylinder-messen' },
  R15: { art: 'tutorial', slug: 'not-und-gefahrenfunktion' },
  R16: { art: 'tutorial', slug: 'was-bedeutet-gleichschliessend' },
  R17: { art: 'tutorial', slug: 'hs-und-ghs' },
  R18: { art: 'tutorial', slug: 'gehaeuseumbau' },
} as const satisfies Record<string, { art: 'ratgeber' | 'tutorial'; slug: string }>;

export type RatgeberBildId = keyof typeof RATGEBER_BILDER;

/** Daten einer Ratgeber-Karte (Bildkarte, Variante `ratgeber`). */
export interface RatgeberKarte {
  bildId: RatgeberBildId;
  titel: string;
  href: string;
  text: string;
  /** Thema des Beitrags (Bereich), in normaler Schreibung. */
  kicker?: string;
}

/** Bild-ID zu einem Beitrag (Ratgeber oder Tutorial) oder `undefined`, wenn ihm keines zugeordnet ist. */
export function ratgeberBildId(art: 'ratgeber' | 'tutorial', slug: string): RatgeberBildId | undefined {
  return (Object.keys(RATGEBER_BILDER) as RatgeberBildId[]).find(
    (id) => RATGEBER_BILDER[id].art === art && RATGEBER_BILDER[id].slug === slug,
  );
}

function thema(topic: string): string | undefined {
  return NAV_AREAS.find((bereich) => bereich.key === topic)?.label;
}

/** Karten zu den Bild-IDs in dieser Reihenfolge; Beiträge, die es nicht veröffentlicht gibt, entfallen. */
export function ratgeberKarten(
  ids: readonly RatgeberBildId[],
  quellen: { guides: readonly Pick<Guide, 'slug' | 'title' | 'excerpt' | 'topic'>[]; tutorials: readonly Pick<Tutorial, 'slug' | 'title' | 'answer' | 'topic'>[] },
): RatgeberKarte[] {
  const karten: RatgeberKarte[] = [];
  for (const id of ids) {
    const ziel = RATGEBER_BILDER[id];
    if (ziel.art === 'ratgeber') {
      const guide = quellen.guides.find((g) => g.slug === ziel.slug);
      if (guide) karten.push({ bildId: id, titel: guide.title, href: `/ratgeber/${guide.slug}`, text: guide.excerpt, kicker: thema(guide.topic) });
    } else {
      const tutorial = quellen.tutorials.find((t) => t.slug === ziel.slug);
      if (tutorial) karten.push({ bildId: id, titel: tutorial.title, href: `/tutorials/${tutorial.slug}`, text: tutorial.answer, kicker: thema(tutorial.topic) });
    }
  }
  return karten;
}
