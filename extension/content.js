// Isolierter Kontext: sammelt Signale, meldet Upload-Versuche, schickt alle 2 s einen „Tick“
// (der Hintergrund misst dann den CPU-Verbrauch und ordnet ihn dieser Seite zu).
(() => {
  const zaehler = { worker: 0, wasm: 0 };
  let letzterUpload = 0;

  const upload = (art) => {
    if (Date.now() - letzterUpload < 1000) return;
    letzterUpload = Date.now();
    chrome.runtime.sendMessage({ typ: 'upload', art }).catch(() => {});
  };

  // Auffälligkeiten: je Art nur einmal pro Seite melden
  const AUFFAELLIG = ['perm-kamera', 'perm-standort', 'perm-mitteilung', 'fp-canvas', 'fp-audio', 'clip-schreiben'];
  const gemeldet = new Set();

  const beiSignal = (e) => {
    if (AUFFAELLIG.includes(e.detail) && !gemeldet.has(e.detail)) {
      gemeldet.add(e.detail);
      chrome.runtime.sendMessage({ typ: 'auffaellig', art: e.detail }).catch(() => {});
    } else if (e.detail === 'worker' || e.detail === 'wasm') {
      zaehler[e.detail] = Math.min(zaehler[e.detail] + 1, 9999);
    } else if (e.detail === 'filepicker') {
      upload('Datei-Picker (API)');
    }
  };
  const beiKlick = (e) => {
    const el = e.composedPath()[0];   // auch in offenem Shadow DOM
    if (el instanceof HTMLInputElement && el.type === 'file') upload('Dateifeld');
  };
  const beiDrop = (e) => {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) upload('Drag & Drop');
  };

  // Echte Klicks und Tasten melden (nie von der Seite erzeugte: isTrusted) – daran erkennt der Hintergrund,
  // ob ein Seitenwechsel gewollt war. Kein Inhalt, nur „es gab eine Eingabe“, höchstens alle 300 ms.
  let letzteEingabe = 0;
  const beiEingabe = (e) => {
    if (!e.isTrusted || Date.now() - letzteEingabe < 300) return;
    letzteEingabe = Date.now();
    chrome.runtime.sendMessage({ typ: 'eingabe' }).catch(() => {});
  };

  // document.open()/document.write() löscht alle Listener (z. B. bei Editor-iframes).
  // Gleiche Funktion erneut anmelden ist ein No-op, falls sie noch da ist.
  const anmelden = () => {
    window.addEventListener('sb-signal', beiSignal);
    document.addEventListener('click', beiKlick, true);
    document.addEventListener('drop', beiDrop, true);
    for (const art of ['pointerdown', 'click', 'keydown']) window.addEventListener(art, beiEingabe, true);
  };
  anmelden();

  const tick = (e) => {
    if (e && !e.isTrusted) return;   // nicht auf von der Seite erzeugte Ereignisse reagieren
    const sichtbar = window === window.top && document.visibilityState === 'visible';
    if (!sichtbar && zaehler.worker === 0 && zaehler.wasm === 0) return;
    chrome.runtime.sendMessage({ typ: 'tick', sichtbar, ...zaehler }).catch(() => {});
    zaehler.worker = 0;
    zaehler.wasm = 0;
  };
  // Sofort beim Laden und beim Zurückwechseln auf den Tab messen, danach alle 2 s
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, { once: true });
  else tick();
  document.addEventListener('visibilitychange', tick);
  setInterval(() => { anmelden(); tick(); }, 2000);
})();
