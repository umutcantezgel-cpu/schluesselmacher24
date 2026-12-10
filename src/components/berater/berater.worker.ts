/*
 * Berater (A-125): WebLLM läuft in diesem eigenen Worker. So blockiert die Berechnung nie die Seite, und
 * das Beenden des Workers gibt Grafikspeicher und Puffer sicher frei. Der Worker lädt nur, was die Seite
 * ihm über WebLLM aufträgt; er hat keinen Zugriff auf die Seite und schickt nichts an den Server.
 */
import { WebWorkerMLCEngineHandler } from '@mlc-ai/web-llm';

const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (nachricht: MessageEvent) => handler.onmessage(nachricht);
