import type {
  FahrzeugReihe,
  BlockedDay,
  BusinessRecord,
  CityPage,
  CodeLine,
  CylinderCatalog,
  Guide,
  PageContent,
  PricingGroup,
  PricingRule,
  ServicePage,
  Settings,
  VehicleMake,
  CarKeyService,
  StandardArticle,
  Rubrik,
  ShopHersteller,
  ShopKategorie,
  GehaeuseBauform,
  UmbauBeispiel,
  Tutorial,
} from '@/lib/types';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { Erklaertexte } from './systemerklaerungen';
import type { Bildstellenfotos } from '@/lib/types';

/**
 * Sammlungen, die im Backend gepflegt werden.
 * Wer die Datenhaltung austauschen will, implementiert nur dieses Interface.
 */
export interface Collections {
  settings: Settings;
  pricingGroups: PricingGroup[];
  pricingRules: PricingRule[];
  carKeyServices: CarKeyService[];
  vehicleMakes: VehicleMake[];
  codeLines: CodeLine[];
  standardArticles: StandardArticle[];
  cylinderCatalog: CylinderCatalog;
  servicePages: ServicePage[];
  pages: PageContent[];
  guides: Guide[];
  cities: CityPage[];
  blockedDays: BlockedDay[];
  records: BusinessRecord[];
  /** Rubriken des Hubs und der Navigation (KERN K-014). */
  rubriken: Rubrik[];
  /** Fahrzeugkatalog: Modellreihen mit Quelle (A-009). */
  fahrzeugkatalog: FahrzeugReihe[];
  /** Shop-Kategorien mit Unterkategorien (FA-SHOP-01). */
  kategorien: ShopKategorie[];
  /** Hersteller-Stammliste (FA-SHOP-01). */
  hersteller: ShopHersteller[];
  /** Bauformen der Gehäuse, pflegbare Liste (FA-SHOP-02). */
  bauformen: GehaeuseBauform[];
  /** Umbau-Beispiele mit Vorher- und Nachher-Foto (FA-SHOP-02), nur zeigbare. */
  umbauBeispiele: UmbauBeispiel[];
  /** Tutorials (FA-INHALT-01), auch unveröffentlichte; die Seite zeigt nur veröffentlichte. */
  tutorials: Tutorial[];
  /** BKS PZ 88: Preisregeln und Ausführungen der Preisliste (Paket B28-PZ88-01). */
  bksPz88: BksPz88Daten;
  /** ABUS Magtec.1500: Preisraster, Ausführungen und Schalter „Preise bestätigt“ (Paket B28-MAGTEC-01). */
  abusMagtec: AbusMagtecDaten;
  /** Erklärtexte der Schließsysteme und Zutrittsbausteine (FA-INHALT-06), auch unvollständig gepflegt. */
  systemerklaerungen: Erklaertexte;
  /** Fotos der fest gezeichneten Bildstellen (FA-INHALT-04), nur Stellen mit freigegebenem Foto. */
  bildstellen: Bildstellenfotos;
}

export type CollectionName = keyof Collections;

/**
 * Datenschicht der Anwendung.
 *
 * Die Standardumsetzung liest und schreibt JSON-Dateien unter `content/`.
 * Für den Dauerbetrieb auf einer Plattform mit schreibgeschütztem
 * Dateisystem wird stattdessen ein Datenbank-Adapter eingesetzt — die
 * Aufrufer bleiben unverändert, weil sie nur dieses Interface kennen.
 */
export interface DataAdapter {
  read<K extends CollectionName>(name: K): Promise<Collections[K]>;
  write<K extends CollectionName>(name: K, value: Collections[K]): Promise<void>;
  /** Ob diese Umsetzung Schreibzugriffe unterstützt. */
  readonly writable: boolean;
  /** Kurzname für Diagnosezwecke im Backend. */
  readonly name: string;
}
