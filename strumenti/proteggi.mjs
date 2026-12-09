/*
 * NAO CogniLab – protezione con codice
 * ------------------------------------------------------------
 * Cifra l'intera app (HTML) con AES-GCM 256; la chiave si ricava dal codice con PBKDF2-SHA256 (600.000 iterazioni).
 * Il risultato è un index.html che mostra solo il tastierino: senza il codice giusto il gioco e il suo codice non si vedono.
 *
 * Uso (Node 18+):   node strumenti/proteggi.mjs <app_in_chiaro.html> <codice> <index.html>
 *
 * IMPORTANTE: il file in chiaro NON va mai caricato su GitHub, e il codice non va scritto qui né nel README.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const [src, code, out] = process.argv.slice(2);
if (!src || !code || !out) { console.error('Uso: node strumenti/proteggi.mjs <app_in_chiaro.html> <codice> <index.html>'); process.exit(1); }
const ITER = 600000, LEN = code.length;
const html = readFileSync(src);
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const enc = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, html));
const b64 = u => Buffer.from(u).toString('base64');

const page = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="NAO CogniLab"><meta name="theme-color" content="#EEF3FC">
<meta name="robots" content="noindex,nofollow"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png">
<title>NAO CogniLab</title>
<style>
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{font:18px/1.4 system-ui,-apple-system,sans-serif;background:linear-gradient(180deg,#EEF3FC,#DCE6FA);color:#1E293B;display:grid;place-items:center;
 padding:env(safe-area-inset-top) 16px env(safe-area-inset-bottom);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.box{width:min(100%,380px);text-align:center}
h1{font-size:28px;margin:12px 0 4px}p{margin:0 0 18px;color:#475569}
.dots{display:flex;gap:14px;justify-content:center;margin:0 0 22px}.dots i{width:20px;height:20px;border-radius:50%;background:#C7D2E8}.dots i.on{background:#2F6BEA}
.dots.shake{animation:sh .35s}@keyframes sh{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.pad button{height:72px;border:0;border-radius:22px;background:#fff;font:700 28px/1 inherit;color:#1E293B;box-shadow:0 4px 12px rgba(30,60,120,.12);cursor:pointer}
.pad button:active{transform:scale(.96)}.pad button:focus-visible{outline:3px solid #2F6BEA}
.msg{min-height:24px;margin-top:16px;font-weight:600;color:#475569}
@media(prefers-reduced-motion:reduce){.dots.shake{animation:none}}
</style></head><body>
<div class="box">
<svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><rect x="12" y="14" width="60" height="46" rx="20" fill="#fff" stroke="#2F6BEA" stroke-width="4"/><circle cx="32" cy="37" r="7" fill="#2F6BEA"/><circle cx="52" cy="37" r="7" fill="#2F6BEA"/><path d="M34 50q8 6 16 0" fill="none" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/><rect x="30" y="62" width="24" height="14" rx="6" fill="#2F6BEA"/></svg>
<h1>Ciao!</h1><p>Scrivi il codice segreto per giocare con NAO</p>
<div class="dots" id="dots">${'<i></i>'.repeat(LEN)}</div>
<div class="pad" id="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}" aria-label="${k === '⌫' ? 'Cancella' : k}">${k}</button>`).join('')}</div>
<div class="msg" id="msg" role="status"></div>
</div>
<script>
{
  const LEN = ${LEN}, ITER = ${ITER}, SALT = '${b64(salt)}', IV = '${b64(iv)}';
  const DATA = '${b64(enc)}';
  const b64d = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const dots = document.getElementById('dots'), msg = document.getElementById('msg');
  let code = '', busy = false;
  const show = () => dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < code.length));
  async function tryOpen() {
    busy = true; msg.textContent = 'Apro…';
    try {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64d(SALT), iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(IV) }, key, b64d(DATA)));
      document.open(); document.write(html); document.close();
    } catch (e) {
      msg.textContent = (window.crypto && crypto.subtle) ? 'Codice sbagliato, riprova!' : 'Questo browser non riesce ad aprire l\\'app: usa Safari o Chrome aggiornati.';
      dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake'); code = ''; show(); busy = false;
    }
  }
  document.getElementById('pad').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || busy) return;
    if (b.dataset.k === '⌫') code = code.slice(0, -1); else if (code.length < LEN) code += b.dataset.k;
    show(); msg.textContent = '';
    if (code.length === LEN) tryOpen();
  });
  document.addEventListener('keydown', e => { if (busy) return; if (/^\\d$/.test(e.key) && code.length < LEN) { code += e.key; show(); if (code.length === LEN) tryOpen(); } else if (e.key === 'Backspace') { code = code.slice(0, -1); show(); } });
}
</script></body></html>
`;
writeFileSync(out, page);
console.log(`Creato ${out}: ${(page.length / 1048576).toFixed(1)} MB, codice di ${LEN} cifre, PBKDF2 ${ITER} iterazioni.`);
