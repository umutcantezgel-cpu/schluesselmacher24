/*
 * Strukturdaten eines Großstadt-Hubs (R8: nur Sichtbares). Jede Stadtseite hat ihren eigenen Graphen:
 *
 * - `WebPage` mit der sichtbaren H1, der Beschreibung, dem Redaktionsstand und der Stadt als Thema (`about`),
 * - die Stadt als `City` mit ihrem Bundesland (beides steht im Seitenkopf),
 * - jede Quelle der sichtbaren Quellenliste als `citation`: Gesetze, Verordnungen und Satzungen als `Legislation` mit
 *   Geltungsgebiet, alles andere als `CreativeWork`, auch Richtlinien, Merkblätter und Anschlussbedingungen, die keine
 *   Rechtsnormen sind; die `@id` endet auf den Anker in der Liste,
 * - die sichtbare Brotkrume als `BreadcrumbList`.
 *
 * Kein `LocalBusiness` mit Stadtadresse, kein `Service` mit Leistungsgebiet in der Stadt, keine FAQ (R8, L-003): Der
 * Betrieb steht einmal im Root-Layout und wird nur per `@id` als Herausgeber genannt. Reine Funktion, nur relative
 * Importe; Adresse der Website und Kennungen übergibt die Seite.
 */

import { belegAnker, type NummerierterBeleg } from './belege';
import type { BelegArt, StadtHub } from './typen';

const RECHTSQUELLEN: Readonly<Partial<Record<BelegArt, string>>> = {
  gesetz: 'Gesetz',
  verordnung: 'Verordnung',
  satzung: 'Satzung',
};

export interface HubGraphEingabe {
  hub: StadtHub;
  /** Adresse der Website ohne Schrägstrich am Ende. */
  siteUrl: string;
  kennung: { organisation: string; website: string };
  /** Sichtbare H1 (mit eingesetztem Ort der Werkstatt). */
  titel: string;
  beschreibung: string;
  stadt: string;
  bundesland: string;
  crumbs: ReadonlyArray<{ href: string; label: string }>;
  belege: readonly NummerierterBeleg[];
}

type Knoten = Record<string, unknown>;

/** Der Graph der Stadtseite für `<JsonLd>`. */
export function hubGraph(eingabe: HubGraphEingabe): { '@context': 'https://schema.org'; '@graph': Knoten[] } {
  const { hub, siteUrl, kennung } = eingabe;
  const seite = `${siteUrl}/standorte/${hub.slug}`;
  const zitat = (id: string) => `${seite}#${belegAnker(id)}`;

  const webseite: Knoten = {
    '@type': 'WebPage',
    '@id': `${seite}#webpage`,
    url: seite,
    name: eingabe.titel,
    description: eingabe.beschreibung,
    inLanguage: 'de-DE',
    dateModified: hub.stand,
    isPartOf: { '@id': kennung.website },
    publisher: { '@id': kennung.organisation },
    about: { '@id': `${seite}#stadt` },
    breadcrumb: { '@id': `${seite}#breadcrumb` },
    citation: eingabe.belege.map((beleg) => ({ '@id': zitat(beleg.id) })),
  };

  const stadt: Knoten = {
    '@type': 'City',
    '@id': `${seite}#stadt`,
    name: eingabe.stadt,
    containedInPlace: { '@type': 'State', name: eingabe.bundesland },
  };

  const quellen: Knoten[] = eingabe.belege.map((beleg) => {
    const rechtsart = RECHTSQUELLEN[beleg.art];
    return {
      '@type': rechtsart ? 'Legislation' : 'CreativeWork',
      '@id': zitat(beleg.id),
      name: beleg.titel,
      url: beleg.url,
      publisher: { '@type': 'Organization', name: beleg.herausgeber },
      ...(beleg.stand ? { version: beleg.stand } : {}),
      ...(rechtsart ? { legislationType: rechtsart } : {}),
      ...(rechtsart && beleg.gebiet ? { legislationJurisdiction: beleg.gebiet } : {}),
    };
  });

  const brotkrume: Knoten = {
    '@type': 'BreadcrumbList',
    '@id': `${seite}#breadcrumb`,
    itemListElement: [{ href: '/', label: 'Startseite' }, ...eingabe.crumbs.filter((crumb) => crumb.href !== '/')].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: crumb.href === '/' ? `${siteUrl}/` : `${siteUrl}${crumb.href}`,
    })),
  };

  return { '@context': 'https://schema.org', '@graph': [webseite, stadt, ...quellen, brotkrume] };
}
