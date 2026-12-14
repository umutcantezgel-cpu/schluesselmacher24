import { Section, SectionHeading, type SectionProps } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { ButtonLink } from '@/components/ui/button';
import { ArtikelKachel } from '@/app/(site)/artikel/artikel-kachel';
import { zuListenArtikel } from '@/app/(site)/artikel/artikel-ansicht';
import { sortiereArtikel } from '@/lib/artikel';
import { getCollection, getKategorien } from '@/lib/data';
import { kategorieAbschnitt } from '@/lib/data/shop';
import { artikelVerfuegbarkeit } from '@/lib/varianten';

/*
 * Artikel einer Shop-Kategorie auf der Seite, zu der sie fachlich gehören (Plan „Direkt kaufen“ 12/2026), nach
 * dem Muster „Produkte mit Preisen“ auf /elektronische-zutrittsloesungen (B28-SHOP-01): höchstens vier Karten
 * mit Schnellkauf, wo die Karte ihn erlaubt, dazu der Weg in die ganze Liste. Nur veröffentlichte Artikel (keine
 * Beispiele, keine Fahrzeugteile, R4); ohne Artikel oder bei verborgener Kategorie erscheint nichts. Sobald die
 * Inhaberin Artikel der Kategorie anlegt, stehen sie hier ohne weitere Änderung.
 */

const KARTEN_MAX = 4;

/** Treffer einer Kategorie für den Abschnitt; `null` ohne veröffentlichte Artikel. Die Seite lädt ihn einmal. */
export async function ladeKategorieArtikel(kategorieId: string) {
  const [kategorien, alleArtikel] = await Promise.all([getKategorien(), getCollection('standardArticles')]);
  return kategorieAbschnitt(kategorien, sortiereArtikel(alleArtikel), kategorieId);
}

export interface KategorieArtikelAbschnittProps {
  /** Aus `ladeKategorieArtikel()`; ohne Treffer kein Abschnitt. */
  treffer: Awaited<ReturnType<typeof ladeKategorieArtikel>>;
  /** Kennung der Überschrift (für `aria-labelledby`), eindeutig auf der Seite. */
  id: string;
  titel?: string;
  lead?: string;
  tone?: SectionProps['tone'];
}

export function KategorieArtikelAbschnitt({ treffer, id, titel, lead, tone }: KategorieArtikelAbschnittProps) {
  if (!treffer) return null;
  const sichtbar = treffer.artikel.slice(0, KARTEN_MAX);
  const titelId = `${id}-titel`;
  // „mit Preisen“ nur, wenn jeder Artikel einen Preis zeigt; Artikelarten auf Anfrage (M5) tragen keinen (R9).
  const mitPreis = treffer.artikel.filter((artikel) => artikelVerfuegbarkeit(artikel) !== 'auf-anfrage').length;
  const name = treffer.kategorie.name;
  const standardTitel = mitPreis === treffer.artikel.length ? `${name} mit Preisen` : mitPreis === 0 ? `${name} auf Anfrage` : name;

  return (
    <Section tight tone={tone} id={id} labelledBy={titelId}>
      <SectionHeading id={titelId} title={titel ?? standardTitel} lead={lead} />
      <ul className="grid grid-cols-1 gap-kachel md:grid-cols-2 md:gap-6 xl:grid-cols-4">
        {sichtbar.map((artikel) => (
          <li key={artikel.id}>
            <ArtikelKachel article={zuListenArtikel(artikel)} />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <ButtonLink href={treffer.pfad} pfeil prefetch={false}>
          {treffer.artikel.length > sichtbar.length
            ? `Alle ${treffer.artikel.length} Artikel ansehen`
            : `Zur Kategorie ${treffer.kategorie.name}`}
        </ButtonLink>
        {mitPreis > 0 && <PreisHinweis />}
      </div>
    </Section>
  );
}
