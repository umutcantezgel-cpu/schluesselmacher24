import type { Metadata } from 'next';

import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { seoDerSeite } from '@/lib/seo/seiten-seo';
import { FahrzeugAnfrageSeite, seitenMetadata } from '@/components/fahrzeug-anfrage/seiten';
import { KlassenSeitenDaten } from '@/components/seo/seiten-daten';

export async function generateMetadata(): Promise<Metadata> {
  // Eigene kanonische Adresse dieser Seite; noindex nach dem Schalter der Klasse (seitenMetadata).
  return { ...(await seitenMetadata('seniorenmobil', 'anfrage')), ...seoAdresse(await seoDerSeite(ANFRAGE_FORMULAR['seniorenmobil'].anfrage), { canonical: ANFRAGE_FORMULAR['seniorenmobil'].anfrage }) };
}

/** Anfrage der Klasse „seniorenmobil“ im gemeinsamen Ablauf (FA-KERN-02B). */
export default async function AnfragePage() {
  return (
    <>
      <KlassenSeitenDaten klasse="seniorenmobil" art="anfrage" />
      <FahrzeugAnfrageSeite klasse="seniorenmobil" />
    </>
  );
}
