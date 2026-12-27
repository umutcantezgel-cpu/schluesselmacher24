import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getCodeLines, getPageContent, getRubrik, getSettings, getSystemerklaerungen } from '@/lib/data';
import { MEDIENSTELLEN } from '@/bilder/medienstellen';
import { hinweisMitFoto, mitFoto } from '@/components/ui/bildstelle';
import { hinweisMitRegisterbild } from '@/components/ui/bildstelle-register';
import { Medienbild } from '@/components/ui/medienbild';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweisSeite } from '@/components/tutorial/tutorial-hinweis-seite';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { PROCESS_LABELS } from '@/lib/navigation';
import { SpaetVorladen } from '@/lib/spaet-vorladen';
import type { InfoHint } from '@/lib/types';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { Alert } from '@/components/ui/alert';
import { Accordion } from '@/components/ui/accordion';
import { InfoTip } from '@/components/ui/info-tip';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { PageHeader } from '@/components/layout/page-header';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { NachbestellenAbschnitt, sicherungskartenLinie } from '@/components/schliessung/nachbestellen';
import { LIEFERZEIT_LANG } from '@/lib/projektanfrage/schliessanlage-daten';
import { SCHLIESSPLAN_VORLAGE_PFAD } from '@/lib/pdf/schliessplan-vorlage';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { ZylinderKaufAbschnitt, ladeKaufdaten, zeigtKaufabschnitt, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import {
  ErweiterbareAnlage,
  SystemVergleich,
  gezeigteSysteme,
  schliesssystemeMit,
  systemReiter,
} from '@/components/schliessanlagen/system-erklaerung';
import { AnlageBeispiele } from '@/components/schliessanlagen/anlage-beispiele';
import { Grossprojekte } from '@/components/schliessanlagen/grossprojekte';
import { MUSTER_TEXT, MUSTER_TITEL, MusterAnlage } from '@/components/schliessanlagen/muster-anlage';
import { SchluesselHierarchie } from '@/components/schliessanlagen/schluessel-hierarchie';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { SchliessplanInteraktiv } from '@/components/visual/interaktiv/schliessplan-interaktiv';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { gegenrichtung } from '@/components/seo/verweise';
import { TuerenWahl } from '@/components/schau/tueren-wahl';
import { SCHLIESSANLAGEN_FAQ } from './faq';

const ROUTE = 'schliessanlagen';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Mechanische Schließanlagen planen',
    description:
      page?.seo.description
      ?? 'Wir planen Ihre mechanische Schließanlage mit Ihnen, von der Hauptschlüsselanlage bis zur '
        + 'Generalhauptschlüsselanlage. Die Anlage bleibt später erweiterbar.',
    ...seoAdresse(page?.seo, { canonical: '/schliessanlagen' }),
  };
}

/** Begriffe, die auf dieser Seite immer wieder vorkommen. */
const GLOSSARY: { term: string; summary: string; hint: InfoHint }[] = [
  {
    term: 'Schließstelle',
    summary: 'Jede Stelle, an der geschlossen wird. Meist ist das ein Zylinder in einer Tür.',
    hint: {
      title: 'Schließstelle',
      body:
        'Eine Schließstelle ist ein Punkt, an dem ein Zylinder oder ein Schloss sitzt. Eine Tür '
        + 'mit einem Zylinder ist eine Schließstelle. Eine doppelflügelige Tür mit zwei Zylindern '
        + 'sind zwei. Auch Briefkästen, Schränke, Schranken oder Vorhangschlösser zählen mit, '
        + 'wenn sie in die Anlage aufgenommen werden sollen.',
      figure: {
        stelle: 'schliessanlagen-schliessstellen',
        motif: 'Schemazeichnung Grundriss mit markierten Schließstellen an Türen und Nebenstellen',
        ratio: '4/3',
      },
    },
  },
  {
    term: 'Schließplan',
    summary: 'Die Tabelle, in der steht, welcher Schlüssel welche Tür öffnet.',
    hint: {
      title: 'Schließplan',
      body:
        'Der Schließplan ist eine Tabelle. In den Zeilen stehen die Türen, in den Spalten die '
        + 'Schlüssel. Ein Kreuz oder ein Punkt heißt, dass dieser Schlüssel diese Tür öffnet. Wir stimmen den '
        + 'Plan vor der Fertigung mit Ihnen ab. Danach ist er die Grundlage der Anlage.',
      figure: {
        stelle: 'schliessanlagen-schliessplan',
        bildId: MEDIENSTELLEN.Z05.bildId,
        motif: 'Schemazeichnung Schließplan: Raster aus Türen, Schlüsseln und Kreuzen',
        ratio: '16/9',
      },
    },
  },
  {
    term: 'Sicherungskarte',
    summary:
      'Ein Nachweis, meist eine Karte. Nur damit lassen sich Schlüssel für eine bestehende Anlage nachbestellen. '
      + 'Die Sicherungskarte ist ohne Aufpreis dabei.',
    hint: {
      title: 'Sicherungskarte',
      body:
        'Zu vielen Anlagen gehört eine Karte oder ein anderes Dokument als Nachweis. Nur wer diesen '
        + 'Nachweis vorlegt, kann weitere Schlüssel für die Anlage bestellen. Finden Sie die Karte '
        + 'nicht, sagen Sie uns das im Konfigurator. Wir prüfen dann, welche Wege es gibt.',
      figure: {
        stelle: 'schliessanlagen-sicherungskarte',
        motif: 'Schemazeichnung Sicherungskarte mit Anlagennummer, neutral ohne Herstellerbezug',
        ratio: '3/2',
      },
    },
  },
];

const AUDIENCES: { title: string; body: string; href: string; linkLabel: string }[] = [
  {
    title: 'Privat',
    body:
      'Haus oder Wohnung mit Nebentüren wie Keller, Garage, Gartentor oder Briefkasten. Meist '
      + 'genügt eine Gleichschließung mit einem Schlüssel für alles.',
    href: '/gleichschliessende-zylinder',
    linkLabel: 'Zu den gleichschließenden Zylindern',
  },
  {
    title: 'Gewerbe',
    body:
      'Büro, Werkstatt, Lager oder Serverraum. Nicht jede Person braucht jede Tür. Bei einer '
      + 'Hauptschlüsselanlage (HS) öffnet jeder Schlüssel nur die Türen, die sein Besitzer braucht. '
      + 'Der Hauptschlüssel öffnet alle Türen.',
    href: '/schliessanlagen/konfigurator',
    linkLabel: 'Schließanlage konfigurieren',
  },
  {
    title: 'Hausverwaltung',
    body:
      'Mehrere Parteien teilen sich Türen wie Hauseingang und Keller, und Mieter wechseln. Jeder '
      + 'Schlüssel öffnet die eigene Wohnung und die gemeinsamen Türen.',
    href: '/schliessanlagen/konfigurator',
    linkLabel: 'Schließanlage konfigurieren',
  },
  {
    title: 'Öffentliche Einrichtung',
    body:
      'Schule, Verwaltung oder Einrichtung mit Publikumsverkehr. Hier gibt es viele Bereiche mit '
      + 'klar getrennten Zuständigkeiten. Ein Schließplan hält nachvollziehbar fest, wer wohin darf.',
    href: '/schliessanlagen/konfigurator',
    linkLabel: 'Schließanlage konfigurieren',
  },
  {
    title: 'Mehrere Liegenschaften',
    body:
      'Mehrere Standorte oder eine größere Liegenschaft. Bei einer Generalhauptschlüsselanlage '
      + '(GHS) hat jedes Gebäude einen eigenen Hauptschlüssel. Der Generalhauptschlüssel öffnet '
      + 'alle Türen.',
    href: '/schliessanlagen/konfigurator',
    linkLabel: 'Schließanlage konfigurieren',
  },
];

/**
 * Direkt bestellen für kleine Vorhaben (Plan „Direkt kaufen“ 12/2026). Dazu die gleichschließende Gruppe von ABUS
 * Magtec.1500 (A-120): ohne Freigabe der Preise nur unter „Bald bestellbar“ und ohne Betrag, mit Freigabe von selbst
 * eine Kaufkarte. Die Einzelschließung passt nicht zu einer Anlage mit einem Schlüssel für mehrere Türen.
 */
const KAUFWEGE: readonly Zylinderkaufweg[] = ['bks-sperr', 'gz', 'magtec-gleich'];

/** Weiterführende Seiten: Stückliste mit Haarlinien, die ganze Zeile ist der Link. */
const WEITERFUEHREND = [
  {
    href: '/schliessanlagen/konfigurator',
    label: 'Projektkonfigurator',
    body: 'Fragen zu Objekt, Nutzern, Türen und Berechtigungen, Schritt für Schritt.',
  },
  {
    href: '/gleichschliessende-zylinder',
    label: 'Gleichschließende Zylinder',
    body: 'Für kleine Vorhaben ohne Berechtigungsstufen.',
  },
  {
    href: '/elektronische-zutrittsloesungen',
    label: 'Elektronische Zutrittslösungen',
    body: 'Wenn Rechte änderbar sein sollen, ohne Zylinder zu tauschen.',
  },
  {
    href: '/tuer-und-schliesstechnik',
    label: 'Tür- und Schließtechnik',
    body: 'Zylinder, Schlösser und Beschläge rund um die Tür.',
  },
  {
    href: '/ratgeber/welche-schliessanlage-passt',
    label: 'Welche Anlage passt?',
    body: 'Entscheidungshilfe im Ratgeber.',
  },
  {
    href: '/service-und-termin/kontakt',
    label: 'Kontakt',
    body: 'Wenn Sie vor der Erfassung eine Frage klären möchten.',
  },
];


export default async function SchliessanlagenPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('schliessanlage');
  const [page, codeLines, tutorials, erklaertexte, fotos, settings, kaufDaten] = await Promise.all([
    getPageContent(ROUTE),
    getCodeLines(),
    tutorialVerweiseFuer('schliessanlagen'),
    getSystemerklaerungen(),
    getBildstellen(),
    getSettings(),
    ladeKaufdaten({ magtec: true }),
  ]);
  // Flächen wechseln nach „Wenige Türen“ (grau): Kaufen, Nachbestellen, Fragen, Passend dazu, je nachdem, ob der
  // Kaufabschnitt erscheint (A-118).
  const zeigtKauf = zeigtKaufabschnitt(KAUFWEGE, kaufDaten);
  const [toneKauf, toneNachbestellen, toneFragen, toneWeiter] = wechselndeFlaechen([zeigtKauf, true, true, true], 'muted');
  // Erklärtexte der Systeme aus dem Admin (FA-INHALT-06); leere Felder zeigen den Standardtext.
  // Eigene Fotos statt der Zeichnungen aus dem Global „Bildstellen“ (FA-INHALT-04).
  // Gleichschließung und Zentralschlossanlage pflegt der Admin weiter, die Seite zeigt sie nicht mehr (REQ-41).
  const systeme = gezeigteSysteme(schliesssystemeMit(erklaertexte.schliesssysteme, fotos));
  // Gegenrichtung der Verweisliste (FA-SEO-01C): Ratgeber und veröffentlichte Ortsseiten, die hierher verweisen.
  const weiterfuehrend: Array<{ href: string; label: string; body?: string }> = [
    ...WEITERFUEHREND,
    ...(await gegenrichtung(`/${ROUTE}`, { ausser: WEITERFUEHREND.map((link) => link.href) })),
  ];
  const faq = page?.faq?.length ? page.faq : SCHLIESSANLAGEN_FAQ;
  const process = PROCESS_LABELS.projektkonfigurator;

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  const kurztext =
    page?.subline ?? 'Wir planen Ihre Schließanlage mit Ihnen, von der Hauptschlüsselanlage bis zur Generalhauptschlüsselanlage.';

  // Ein vom Betrieb hochgeladenes Foto der Kopf-Bildstelle füllt den dunklen Kopf (vor dem Bild der Hero-Familie).
  const kopfFoto = mitFoto({ stelle: 'schliessanlagen-kopf', motif: 'Schließanlage: Schlüssel und Zylinder eines Objekts', ratio: '16/9' }, fotos).bild;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: '/schliessanlagen',
          name: page?.headline ?? 'Schließanlagen',
          service: { name: page?.headline ?? 'Schließanlagen', description: kurztext },
          description: page?.seo.description,
          crumbs: [{ href: '/schliessanlagen', label: 'Schließanlagen' }],
          faq: faq,
        })}
      />

      {/* Themenwelt mit dunklem Kopf: das Bild der Hero-Familie liegt als Fläche dahinter (Paket P6) */}
      <PageHeader
        art="themenwelt"
        bild={{ bildId: 'DE-H3', foto: kopfFoto }}
        bildAuftritt="iris"
        rubrik={rubrik}
        eyebrow="Leistungsbereich"
        bereich={ROUTE}
        title={page?.headline ?? 'Mechanische Schließanlagen'}
        lead={kurztext}
        crumbs={[{ href: '/schliessanlagen', label: 'Schließanlagen' }]}
        actions={
          <>
            <ButtonLink href="/schliessanlagen/konfigurator" prefetch={false} size="lg" pfeil className="w-full sm:w-auto">
              Schließanlage konfigurieren
            </ButtonLink>
            {/* Ziel des Kopfknopfs erst nach der Fräsbahn vorladen (D-044) */}
            <SpaetVorladen ziele={['/schliessanlagen/konfigurator']} />
            {/* Leerer Schließplan (REQ-37). Einfacher Link: Eine Datei soll Next weder vorladen noch als Seite öffnen. */}
            <a
              href={SCHLIESSPLAN_VORLAGE_PFAD}
              className="inline-flex min-h-touch items-center text-lead font-medium text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2"
            >
              Schließplan zum Ausfüllen (PDF)
            </a>
          </>
        }
      />

      {/* Muster-Schließanlage vor allem anderen (REQ-38): Wer den Plan einmal gesehen hat, versteht den Rest */}
      <Section id="beispiel" labelledBy="beispiel-titel" tone="muted" tight>
        <SectionHeading id="beispiel-titel" title={MUSTER_TITEL} lead={MUSTER_TEXT} />
        <MusterAnlage />
      </Section>

      {/* Dasselbe zum Ausprobieren: Schlüssel wählen, Türen öffnen sich (A-197). Ohne Knopf, der Hauptknopf steht im Kopf (REQ-36) */}
      <section aria-labelledby="tueren-titel" className="flaeche-dunkel section">
        <div className="shell">
          <div className="sm24-mitte">
            <h2 id="tueren-titel" className="sm24-plakat">
              Ein Schlüssel. Die richtigen Türen.
            </h2>
            <p>In einer Schließanlage legen Sie fest, welcher Schlüssel welche Tür öffnet. Probieren Sie es aus.</p>
          </div>
          <TuerenWahl />
        </div>
      </section>

      {/* Einstieg: Text und Ablauf links, Begriffe als Haarlinienliste rechts */}
      <Section tight labelledBy="einstieg-titel">
        <SectionHeading id="einstieg-titel" title="So läuft die Planung ab" />
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <p className="text-body leading-relaxed text-foreground-muted">
              {page?.intro
                ?? 'Eine Schließanlage regelt, wer welche Tür öffnen darf. Wir erklären die Arten in '
                  + 'einfacher Sprache. Ihre Anlage planen wir so, dass sie später erweitert werden kann.'}
            </p>

            <p className="mt-4 text-body leading-relaxed text-foreground-muted">
              Der Weg ist immer gleich. Sie beschreiben Ihr Objekt, Ihre Nutzer und Ihre Türen.
              Daraus entsteht ein Schließplan, den wir mit Ihnen abstimmen. Erst danach wird
              gefertigt.
            </p>

            {/* Preisweg (B28-OBJEKT-01, Briefing S. 7): Zylinder mit Festpreis im Shop, ganze Anlage nur über die Projektanfrage */}
            <Alert tone="info" title="Einzelner Zylinder oder ganze Anlage?" className="mt-6">
              Einen einzelnen Zylinder, den Sie selbst konfigurieren, kaufen Sie zum Festpreis im Shop, zum
              Beispiel den{' '}
              <Link href="/bks-pz-88" className="font-semibold text-accent hover:underline">
                BKS PZ 88
              </Link>
              . Eine vollständige Schließanlage planen wir über eine kostenlose Projektanfrage. Dafür gibt es
              keinen Pauschalpreis: Sie bekommen ein Angebot zu Ihrem Schließplan.
            </Alert>

            <div className="mt-6">
              <PfeilLink href="#systeme" variante="sektion">
                Zu den Systemen
              </PfeilLink>
            </div>

            <dl className="mt-6">
              <dt className="text-caption font-semibold text-foreground-muted">
                {process.label}
              </dt>
              <dd className="mt-1.5 max-w-measure text-small leading-relaxed text-foreground-muted">
                {process.hint}
              </dd>
            </dl>

            {/* Schritte aus den Rubrikdaten (G-10, G-11) */}
            {rubrik && (
              <>
                <p className="mt-8 text-caption font-semibold text-foreground-muted">So läuft Ihr Auftrag ab</p>
                <RubrikAblauf rubrik={rubrik} className="mt-5" />
              </>
            )}

            <dl className="mt-8">
              <dt className="text-caption font-semibold text-foreground-muted">Lieferzeit</dt>
              <dd className="mt-1.5 max-w-measure text-small leading-relaxed text-foreground-muted">{LIEFERZEIT_LANG}</dd>
            </dl>

            <SeitenMotiv seite="/schliessanlagen" className="mt-10" />
          </div>

          <div className="lg:col-span-5">
            <dl className="border-t border-border">
              {GLOSSARY.map((item) => (
                <div key={item.term} className="border-b border-border py-5">
                  <dt className="flex items-start justify-between gap-3">
                    <span className="text-title-sm font-semibold text-foreground">{item.term}</span>
                    <InfoTip hint={hinweisMitRegisterbild(hinweisMitFoto(item.hint, fotos))} />
                  </dt>
                  <dd className="mt-1.5 max-w-measure text-small leading-relaxed text-foreground-muted">
                    {item.summary}
                  </dd>
                </div>
              ))}
            </dl>
            {/* Rohling (REQ-39, Medien-Paket Z03) */}
            <Medienbild
              id="Z03"
              statt="K02"
              sizes="(min-width: 1024px) 503px, calc(100vw - 56px)"
              unterschrift="Vom Rohling zum Schlüssel: Welche Einschnitte er bekommt, steht erst mit dem Schließplan fest"
              className="mt-8"
            />
          </div>
        </div>
      </Section>

      {/* Die Systeme einmal erzählt: der interaktive Plan mit den Texten als Reiterinhalt (REQ-41: HS und GHS) */}
      <Section id="systeme" labelledBy="systeme-titel" tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          {/* Am Telefon löst sich die linke Spalte auf: Dort folgt der bedienbare Plan gleich auf den Satz, die Zeichnung danach. */}
          <div className="contents lg:sticky lg:top-28 lg:col-span-5 lg:block lg:self-start">
            <SectionHeading
              id="systeme-titel"
              className="mb-0 lg:mb-8"
              title="Schließanlagen in einfacher Sprache"
              lead="Zwei Arten reichen für die meisten Objekte. Wählen Sie unter dem Plan einen Schlüssel oder eine Tür, dann sehen Sie, was zusammengehört."
            />
            {/* Rang der Schlüssel als Zeichnung (REQ-39), statt der früheren Fotoreihe; nach der Lieferung das Foto Z04 darunter */}
            <SchluesselHierarchie className="order-last max-w-lg" />
            <Medienbild
              id="Z04"
              sizes="(min-width: 1024px) 480px, calc(100vw - 56px)"
              unterschrift="Oben der Generalhauptschlüssel (GHS), darunter zwei Hauptgruppenschlüssel (HGS), unten vier Einzelschlüssel"
              className="order-last max-w-lg lg:mt-8"
            />
          </div>
          <div className="lg:col-span-7">
            <SchliessplanInteraktiv
              systeme={['haupt', 'generalhaupt']}
              anfang="haupt"
              tueren={4}
              gruppen={2}
              details={systemReiter(systeme)}
            />
          </div>
        </div>

        <div className="mt-16">
          <ErweiterbareAnlage systeme={systeme} />
        </div>

        <div className="mt-16">
          <h3 className="text-title font-bold text-foreground">Die Systeme im Vergleich</h3>
          <p className="mt-2 max-w-2xl text-body leading-relaxed text-foreground-muted">
            Die Tabelle zeigt die Unterschiede nebeneinander. Wenn Sie unsicher sind, beschreiben
            Sie Ihr Objekt im Konfigurator. Daraus machen wir Ihnen einen Vorschlag.
          </p>
          <div className="mt-6">
            <SystemVergleich systeme={systeme} />
          </div>
        </div>

        {/* Tutorial-Hinweis (FA-INHALT-01B) */}
        <TutorialHinweisSeite verweise={tutorials} ort="schliessanlagen" className="mt-10 max-w-3xl" />
      </Section>

      {/* Für wen: Liste, ganze Zeile ist der Link */}
      <Section labelledBy="fuer-wen-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading
            id="fuer-wen-titel"
            className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start"
            title="Welche Anlage zu wem passt"
            lead="Die Zuordnung ist ein Anhaltspunkt, keine Festlegung. Entscheidend sind Ihre Türen und Ihre Zuständigkeiten."
          />

          <ol className="border-t border-border lg:col-span-8">
            {AUDIENCES.map((item) => (
              <li key={item.title} className="border-b border-border">
                <Link href={item.href} className="group flex min-h-touch py-6">
                  <span className="min-w-0 flex-1">
                    <h3 className="block text-title-sm font-semibold text-foreground group-hover:text-accent">
                      {item.title}
                    </h3>
                    <span className="mt-1.5 block max-w-measure text-small leading-relaxed text-foreground-muted">
                      {item.body}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-small font-semibold text-accent">
                      {item.linkLabel}
                      <GlyphPfeilRechts
                        size={16}
                        className="transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                      />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        {/* Drei Beispiele als Schema (B28-OBJEKT-01, Briefing S. 7) */}
        <AnlageBeispiele className="mt-16" />

        {/* Großprojekte mit den Werken (REQ-46) */}
        <Grossprojekte mitBranchen className="mt-16" />
      </Section>

      {/* Kleine Vorhaben */}
      <Section tone="muted" tight labelledBy="gleich-titel">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading id="gleich-titel" title="Wenige Türen, ein Schlüssel für alles" />
            <p className="mt-3 text-body leading-relaxed text-foreground-muted">
              Dafür brauchen Sie keinen Schließplan. Gleichschließende Zylinder stellen Sie selbst
              zusammen und bestellen sie direkt. Sie wählen Bauform, Maße und die Zahl der
              gemeinsamen Schlüssel. Der Projektkonfigurator lohnt sich erst, wenn verschiedene
              Personen verschiedene Türen öffnen sollen.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-x-6">
              <ButtonLink href="/gleichschliessende-zylinder" className="w-full sm:w-auto">
                Zu den gleichschließenden Zylindern
              </ButtonLink>
              <PfeilLink href="/schliessanlagen/konfigurator" variante="sektion">
                Trotzdem Schließanlage konfigurieren
              </PfeilLink>
            </div>

            <Alert tone="info" title="Woran Sie den Unterschied erkennen" className="mt-8">
              Soll jemand eine Tür nicht öffnen können, reicht eine Gleichschließung nicht mehr aus.
              Das gilt etwa für einen Mieter und die Wohnung nebenan oder für eine Aushilfe und das
              Büro der Leitung. Dann planen wir eine Anlage mit Ebenen.
            </Alert>
          </div>

          {/* Schemazeichnung der Gleichschließung: drei Schlüssel mit derselben Schließung. */}
          <ImagePlaceholder
            className="lg:col-span-5"
            slot={mitFoto(
              {
                stelle: 'schliessanlagen-gleichschliessung',
                motif: 'Schemazeichnung Gleichschließung: drei Schlüssel mit derselben Schließung',
                ratio: '16/9',
                visual: { generator: 'schluessel', params: { typ: 'zylinder', anzahl: 3 } },
              },
              fotos,
            )}
            frei
          />
        </div>
      </Section>

      {/* Direkt bestellen für kleine Vorhaben (Plan „Direkt kaufen“ 12/2026): Sperrschließung und Konfigurator für
          gleichschließende Zylinder. Anlagen mit Ebenen bleiben Anfrage (R9). */}
      <ZylinderKaufAbschnitt
        daten={kaufDaten}
        id="kaufen"
        wege={KAUFWEGE}
        lead="Für wenige Türen, die alle mit demselben Schlüssel schließen. Eine Anlage mit Ebenen planen wir mit Ihnen über die Projektanfrage."
        tone={toneKauf}
      />

      {/* Nachbestellen mit Sicherungskarte */}
      <NachbestellenAbschnitt linie={sicherungskartenLinie(codeLines)} tone={toneNachbestellen} />

      {/* Fragen */}
      <Section tone={toneFragen} labelledBy="fragen-titel">
        <SectionHeading id="fragen-titel" title="Häufige Fragen zu Schließanlagen" />
        <div className="mt-8">
          <Accordion items={faq} />
        </div>
      </Section>

      {/* Weiterführend: Stückliste mit Haarlinien */}
      <Section tone={toneWeiter} tight labelledBy="weiter-titel">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
          <SectionHeading id="weiter-titel" title="Passend dazu" className="lg:col-span-4" />

          <ol className="border-t border-border lg:col-span-8">
            {weiterfuehrend.map((link) => (
              <li key={link.href} className="border-b border-border">
                <Link
                  href={link.href}
                  className="group flex min-h-touch items-center gap-4 py-5 transition-colors duration-quick ease-standard sm:gap-6"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-title-sm font-semibold text-foreground group-hover:text-accent">
                      {link.label}
                    </span>
                    {link.body && (
                      <span className="mt-1 block max-w-measure text-small leading-relaxed text-foreground-muted">
                        {link.body}
                      </span>
                    )}
                  </span>
                  <GlyphPfeilRechts
                    size={18}
                    className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/schliessanlagen/konfigurator', label: 'Schließanlage konfigurieren' }}
      />
    </>
  );
}
