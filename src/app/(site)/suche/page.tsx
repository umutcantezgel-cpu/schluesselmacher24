import type { Metadata } from 'next';
import Link from 'next/link';

import { ArtikelKachel, type ListenArtikel } from '../artikel/artikel-liste';
import { zuListenArtikel } from '../artikel/artikel-ansicht';
import { getCodeLines, getCollection, getFahrzeugkatalog, getGuides, getKategorien, getRubriken, getSettings, getVehicleMakes } from '@/lib/data';
import { PageHeader } from '@/components/layout/page-header';
import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { Seitensuche } from '@/components/suche/seitensuche';
import { baueIndex, codeVorschlag, sucheGruppen, type SucheEintrag, type SucheGruppe } from '@/lib/suche';
import { fahrzeugQuelle, fahrzeugTreffer } from '@/lib/suche/fahrzeuge';
import { katalogIndex } from '@/components/autoschluessel/fahrzeug-ziel';
import { zielMarken } from '@/lib/fahrzeuge/uebersicht';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { telefonLink } from '@/lib/telefon';
import { kundenserviceSuchEintraege } from '@/lib/kundenservice/suche';
import { portalSuchEintraege } from '@/lib/portal/suche';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';

/* Ergebnisseite der Seitensuche (Paket S1; Paket P8, A-110). Liest `q` aus der Adresse; ohne JavaScript läuft die Suche
 * über das Formular. Die Seite ist nicht für Suchmaschinen bestimmt. Reihenfolge: Produkte (Artikel als Kaufkarten,
 * Codelinien und Kategorien als Liste), dann Leistungen, Fahrzeuge und Ratgeber. Ohne Treffer: Anruf oder Kontakt.
 * Fahrzeuge (FZ-28, A-119): Marken- und Modellseiten, dazu alle passenden Reihen aus dem Katalog beider Klassen mit
 * demselben Ziel wie in der Fahrzeugübersicht. Ohne Treffer führt ein dritter Weg zum KI-Berater mit dem Begriff als Frage (A-141).
 * Folgepaket A-111: Das Feld zeigt den Suchbegriff; sieht er wie ein Schlüsselcode aus, steht der Code-Vorschlag wie im
 * Suchfeld unter den Produkten (zu LG18-S4). */

export const metadata: Metadata = {
  title: 'Suche',
  robots: { index: false, follow: false },
};

interface SuchePageProps {
  searchParams: Promise<{ q?: string | string[] | undefined }>;
}

/** Reihenfolge der Abschnitte auf der Ergebnisseite (A-110, P8): Produkte zuerst. */
const ABSCHNITTE = ['Produkte', 'Leistungen', 'Fahrzeuge', 'Ratgeber', 'Fragen'] as const;

export default async function SuchePage(props: SuchePageProps) {
  const { q } = await props.searchParams;
  const begriff = (Array.isArray(q) ? (q[0] ?? '') : (q ?? '')).trim();

  const [rubriken, kategorien, codeLines, guides, artikel, settings, makes, katalog] = await Promise.all([
    getRubriken(),
    getKategorien(),
    getCodeLines(),
    getGuides(),
    getCollection('standardArticles'),
    getSettings(),
    getVehicleMakes(),
    getFahrzeugkatalog(),
  ]);
  const sichtbareArtikel = oeffentlicheEintraege(artikel);
  const index = baueIndex({
    rubriken,
    kategorien,
    codeLines: oeffentlicheEintraege(codeLines),
    guides,
    artikel: sichtbareArtikel,
    makes,
    zusatz: [...portalSuchEintraege(), ...kundenserviceSuchEintraege(settings, { zahlarten: onlineZahlarten() })],
  });
  // Krafträder nur bei laufender Rubrik Motorradschlüssel (wie die Übersicht auf ihrer Seite).
  const kraftrad = rubriken.some((r) => r.id === 'motorradschluessel' && r.status === 'live');
  const fahrzeuge =
    begriff.length >= 2
      ? fahrzeugTreffer(begriff, fahrzeugQuelle([...katalogIndex(katalog, 'pkw'), ...katalogIndex(katalog, 'kraftrad')], zielMarken(makes), { kraftrad }))
      : [];
  const gruppen = sucheGruppen(index, begriff, Number.POSITIVE_INFINITY, true, fahrzeuge);
  const anzahl = gruppen.reduce((summe, gruppe) => summe + gruppe.treffer.length, 0);
  // Der Code-Vorschlag ist kein Fund. Steht außer ihm nichts da („Notdienst 24“), folgt trotzdem der Weg zu Anruf und
  // Kontakt (A-135).
  const mitVorschlag = codeVorschlag(begriff) !== null;
  const ohneFund = begriff !== '' && anzahl - (mitVorschlag ? 1 : 0) <= 0;
  const telefon = telefonLink(settings.company.phone);

  const artikelNachId = new Map(sichtbareArtikel.map((a) => [a.id, a] as const));
  const nachBereich = new Map<string, SucheGruppe['treffer']>(gruppen.map((g) => [g.bereich, g.treffer]));
  const produkte = nachBereich.get('Produkte') ?? [];
  // Artikel-Treffer werden Kaufkarten; Codelinien und Kategorien bleiben eine Liste mit Typ-Label.
  const kaufkarten: ListenArtikel[] = [];
  const produktListe: SucheEintrag[] = [];
  for (const treffer of produkte) {
    const quelle = treffer.typ === 'Artikel' && treffer.id !== undefined ? artikelNachId.get(treffer.id) : undefined;
    if (quelle) kaufkarten.push(zuListenArtikel(quelle));
    else produktListe.push(treffer);
  }

  return (
    <>
      <PageHeader title="Suche" art="arbeit" />
      <div className="shell pb-section-tight">
        <div className="max-w-[560px]">
          {/* key: Ein neuer Begriff setzt das Feld neu, auch bei einem Wechsel innerhalb der App. */}
          <Seitensuche key={begriff} variante="mobil" startwert={begriff} />
        </div>

        {begriff === '' && <p className="mt-8 text-body text-foreground-muted">Geben Sie oben einen Begriff ein.</p>}

        {begriff !== '' && anzahl > 0 && (
          <>
            <p className="mt-8 text-body text-foreground-muted">
              {anzahl} Treffer für „{begriff}“
            </p>
            {ABSCHNITTE.map((bereich) => {
              if (bereich === 'Produkte') {
                if (produkte.length === 0) return null;
                return (
                  <section key={bereich} aria-labelledby="suche-Produkte" className="mt-8">
                    <h2 id="suche-Produkte" className="text-title-sm font-semibold text-foreground">
                      Produkte
                    </h2>
                    {kaufkarten.length > 0 && (
                      <ul className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                        {kaufkarten.map((article) => (
                          <li key={article.id}>
                            <ArtikelKachel article={article} />
                          </li>
                        ))}
                      </ul>
                    )}
                    {produktListe.length > 0 && (
                      <ul className={cn('divide-y divide-border border-y border-border', kaufkarten.length > 0 ? 'mt-8' : 'mt-3')}>
                        {produktListe.map((treffer) => (
                          <li key={`${treffer.href}-${treffer.titel}`}>
                            <Link href={treffer.href} className="flex min-h-12 flex-col justify-center py-3 no-underline">
                              <span className="text-body font-semibold text-accent hover:underline">{treffer.titel}</span>
                              {treffer.typ && (
                                <span className="text-small text-foreground-muted">{[treffer.typ, treffer.hinweis].filter(Boolean).join(' · ')}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              }
              const treffer = nachBereich.get(bereich);
              if (!treffer || treffer.length === 0) return null;
              return (
                <section key={bereich} aria-labelledby={`suche-${bereich}`} className="mt-8">
                  <h2 id={`suche-${bereich}`} className="text-title-sm font-semibold text-foreground">
                    {bereich}
                  </h2>
                  <ul className="mt-3 divide-y divide-border border-y border-border">
                    {treffer.map((eintrag) => (
                      <li key={`${eintrag.href}-${eintrag.titel}`}>
                        <Link href={eintrag.href} className="flex min-h-12 flex-col justify-center py-3 no-underline">
                          <span className="text-body font-semibold text-accent hover:underline">{eintrag.titel}</span>
                          {eintrag.typ && (
                            <span className="text-small text-foreground-muted">{[eintrag.typ, eintrag.hinweis].filter(Boolean).join(' · ')}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}

        {ohneFund && (
          <div className="mt-8 flex max-w-[797px] items-start gap-8 rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11">
            <div className="min-w-0">
              <p className="text-body text-foreground">
                {anzahl > 0 ? `Außer dem Vorschlag oben haben wir zu „${begriff}“` : `Zu „${begriff}“ haben wir`} keine Seite gefunden.
                Versuchen Sie einen anderen Begriff, stellen Sie die Frage unserem KI-Berater oder fragen Sie uns direkt.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-6">
                {telefon && (
                  <ButtonLink href={telefon} className="w-full sm:w-auto">
                    Anrufen
                  </ButtonLink>
                )}
                <ButtonLink href="/service-und-termin/kontakt" variant="outline" className="w-full sm:w-auto">
                  Kontakt
                </ButtonLink>
                {/* A-141: Der Berater übernimmt den Suchbegriff als Frage und sucht sofort, ohne Modell und ohne Netz. */}
                <ButtonLink href={`/ki-berater#frage=${encodeURIComponent(begriff)}`} variant="outline" className="w-full sm:w-auto">
                  KI-Berater fragen
                </ButtonLink>
              </div>
            </div>
            {/* Leerzustand als kleine Zeichnung (DE-08, Runde 5), ab 640 px; ohne Bild im Register steht nichts */}
            <KleineZeichnung bildId="DE-08" groesse={120} className="ml-auto self-center" />
          </div>
        )}
      </div>
    </>
  );
}
