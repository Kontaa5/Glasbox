import { istWebUrl, ladeConfig, wendeDesignAn } from './lib.js';

ladeConfig().then((c) => wendeDesignAn(c));

let daten = {};
try {
  daten = JSON.parse(decodeURIComponent(location.hash.slice(1)));
} catch {
  daten = {};
}
const von = typeof daten.von === 'string' ? daten.von : '';
const nach = typeof daten.nach === 'string' && istWebUrl(daten.nach) ? daten.nach : '';

document.getElementById('von').textContent = von || '–';
document.getElementById('nach').textContent = nach || (typeof daten.nachText === 'string' && daten.nachText) || '–';

document.getElementById('neu').addEventListener('click', () => {
  location.href = chrome.runtime.getURL('newtab.html');
});

const trotzdem = document.getElementById('trotzdem');
// Erst nach 1 s klickbar: sonst könnte eine Seite zum Doppelklick verleiten und dazwischen hierher umleiten
trotzdem.disabled = true;
if (nach) setTimeout(() => { trotzdem.disabled = false; }, 1000);
trotzdem.addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ typ: 'einmalErlauben', nach });
  location.href = nach;
});
