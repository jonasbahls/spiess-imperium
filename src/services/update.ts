/* Neue Version: lädt im Hintergrund. Nur kurz nach dem Start sofort umschalten, sonst beim nächsten Öffnen. */
export function watchUpdates(before: () => void) {
  const sw = navigator.serviceWorker;
  if (!sw?.controller) return; // erster Besuch: schon die neueste Version
  sw.addEventListener('controllerchange', () => { if (performance.now() < 15000) { before(); location.reload(); } });
}
