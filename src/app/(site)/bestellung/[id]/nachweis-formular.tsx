'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';

import { nachweisNachreichen } from '@/lib/nachweis/aktion';
import { NACHWEIS_ART_DATEN, NACHWEIS_DATEIEN_JE_VERSAND, NACHWEIS_MELDUNG, type NachweisArt } from '@/lib/nachweis/arten';
import { BEISPIEL_ERSATZNACHWEIS, BEISPIEL_FAHRZEUGSCHEIN } from '@/components/fahrzeug-anfrage/kern';
import { Select } from '@/components/forms/controls';
import { feldFokussieren } from '@/components/forms/feld-fehler';
import { Field } from '@/components/forms/field';
import { BEISPIEL_KARTE_VORDERSEITE } from '@/components/forms/karten-nachweis';
import { PhotoUpload, alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { aktuellerStand } from '@/components/forms/upload-stand';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const FELD = 'nachweis-datei';

const HINWEIS: Record<NachweisArt, string> = {
  fahrzeugschein: 'Als Foto oder als PDF. Vollständig und lesbar, alle vier Ecken im Bild.',
  berechtigung: 'Als Foto oder als PDF. Vollständig und lesbar.',
  sicherungskarte: 'Vorder- und Rückseite, also mindestens zwei Dateien. Die Nummer muss lesbar sein.',
};

interface NachweisFormularProps {
  recordId: string;
  /** Link-Schlüssel aus der Adresse; die Aktion prüft ihn erneut. */
  token: string;
  /** Was der Kunde hochladen kann, Fehlendes zuerst. */
  arten: NachweisArt[];
  /** Der Nachweis liegt schon vor: Das Formular öffnet erst auf Wunsch. */
  eingeklappt: boolean;
}

/** Nachweis auf der Vorgangsseite hochladen (E-07). */
export function NachweisFormular({ recordId, token, arten, eingeklappt }: NachweisFormularProps) {
  const router = useRouter();
  const bereich = useRef<HTMLDivElement>(null);
  const [offen, setOffen] = useState(false);
  const [gewaehlt, setGewaehlt] = useState(arten[0]);
  const [dateien, setDateien] = useState<PickedFile[]>([]);
  const [fehler, setFehler] = useState<string>();
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  // Nach dem Speichern liefert der Server eine neue Liste.
  const art = arten.includes(gewaehlt) ? gewaehlt : arten[0];
  const { name, kategorie, steckplatz, mindestens } = NACHWEIS_ART_DATEN[art];

  function fehlerZeigen(text: string) {
    setFehler(text);
    requestAnimationFrame(() => feldFokussieren(FELD));
  }

  async function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFehler(undefined);
    setMeldung(null);
    setLaeuft(true);
    // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
    await uploadsAbwarten();
    const jetzt = aktuellerStand(dateien, uploadErgebnisVon);
    const gescheitert = jetzt.find((datei) => datei.status === 'fehler');
    if (gescheitert || jetzt.length < mindestens) {
      setLaeuft(false);
      fehlerZeigen(gescheitert?.fehler ?? (mindestens === 2 ? NACHWEIS_MELDUNG.karte : NACHWEIS_MELDUNG.auswahl));
      return;
    }
    try {
      const antwort = await nachweisNachreichen({ recordId, token, art, uploads: jetzt.map((datei) => alsUpload(datei, kategorie, steckplatz)) });
      setMeldung({ ok: antwort.ok, text: antwort.meldung });
      if (antwort.ok) {
        setDateien([]);
        setOffen(false);
        // Der Knopf kann mit dem Formular verschwinden: Der Fokus bleibt am Bereich mit der Meldung.
        bereich.current?.focus();
        router.refresh();
      }
    } catch {
      setMeldung({ ok: false, text: NACHWEIS_MELDUNG.fehler });
    }
    setLaeuft(false);
  }

  const feld = {
    id: FELD,
    label: name,
    description: HINWEIS[art],
    files: dateien,
    onChange: (liste: PickedFile[]) => {
      setDateien(liste);
      setFehler(undefined);
    },
    required: true,
    multiple: true,
    maxFiles: NACHWEIS_DATEIEN_JE_VERSAND,
    allowDocuments: true,
    category: kategorie,
    steckplatz,
    kamera: 'ruhig' as const,
    error: fehler,
  };

  return (
    <div ref={bereich} tabIndex={-1} className="mt-4 space-y-4 focus:outline-hidden">
      {meldung && (
        <Alert tone={meldung.ok ? 'success' : 'warning'} role={meldung.ok ? 'status' : 'alert'}>
          {meldung.text}
        </Alert>
      )}
      {eingeklappt && !offen ? (
        <Button variant="secondary" onClick={() => setOffen(true)}>
          Weitere Datei hochladen
        </Button>
      ) : (
        <form onSubmit={absenden} className="max-w-measure space-y-5" noValidate>
          {arten.length > 1 && (
            <Field label="Was möchten Sie hochladen?">
              {({ id, describedBy, invalid }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={art}
                  onChange={(event) => {
                    // Schon gewählte Dateien gehören zur vorigen Art.
                    setGewaehlt(event.target.value as NachweisArt);
                    setDateien([]);
                    setFehler(undefined);
                  }}
                >
                  {arten.map((wert) => (
                    <option key={wert} value={wert}>
                      {NACHWEIS_ART_DATEN[wert].name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}
          {art === 'fahrzeugschein' && <PhotoUpload {...feld} example={BEISPIEL_FAHRZEUGSCHEIN} />}
          {art === 'berechtigung' && <PhotoUpload {...feld} example={BEISPIEL_ERSATZNACHWEIS} />}
          {art === 'sicherungskarte' && <PhotoUpload {...feld} example={BEISPIEL_KARTE_VORDERSEITE} />}
          <Button type="submit" loading={laeuft} disabled={laeuft}>
            Nachweis absenden
          </Button>
        </form>
      )}
    </div>
  );
}
