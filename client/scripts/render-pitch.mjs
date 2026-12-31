// Saves the sharp PDFs of the pitch deck. Needs Chrome, .env.local and the local site:
//   npm run dev -- --port 8090      and then, in a second window:      node --env-file=.env.local scripts/render-pitch.mjs 8090
// Run it after changing slides or their photos. Until then, changed slides are exported from the screen, which takes longer.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';

const origin = 'http://localhost:' + (process.argv[2] ?? 8090);
const port = 9400 + Math.floor(Math.random() * 400);
const password = process.env.SITE_PASSWORD;
if (!password) throw new Error('SITE_PASSWORD is missing. Start with --env-file=.env.local');
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
if (!chrome) throw new Error('Chrome was not found. Set CHROME_PATH.');
const profile = mkdtempSync(join(tmpdir(), 'pitch-'));
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

let socket;
async function connect() {
  for (let i = 0; i < 60; i++) {
    await sleep(300);
    const tabs = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => []);
    const tab = tabs.find(t => t.type === 'page');
    if (tab) { socket = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(resolve => { socket.onopen = resolve; }); return; }
  }
  throw new Error('Chrome did not start');
}
const waiting = new Map();
let count = 0;
const send = (method, params = {}) => new Promise((resolve, reject) => {
  waiting.set(++count, { resolve, reject });
  socket.send(JSON.stringify({ id: count, method, params }));
});
async function evaluate(expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}
async function until(expression, what) {
  for (let i = 0; i < 300; i++) { if (await evaluate(expression)) return; await sleep(200); }
  throw new Error('Waited too long for ' + what);
}
const stamps = () => evaluate(`fetch('/pitch-deck?stamps').then(r => r.json())`);

async function save(file, pages) {
  console.log('Drawing', file);
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await evaluate(`(async () => {
    const root = document.querySelector('.pd-print-all');
    await document.fonts.ready;
    // Photos are kept at up to three times the size they have on the slide, so the file stays small enough to send.
    await Promise.all([...root.querySelectorAll('img')].map(async img => {
      img.loading = 'eager';
      await img.decode();
      if (/\\.svg|^data:/.test(img.src) || !img.offsetWidth) return;
      const { naturalWidth: w, naturalHeight: h } = img;
      const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
      const draw = scale => {
        const k = Math.min(1, scale * Math.max(img.offsetWidth / w, img.offsetHeight / h));
        canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(img, 0, 0, canvas.width, canvas.height);
        return k;
      };
      let k = draw(3), clear = false;
      const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 3; i < data.length && !clear; i += 4) clear = data[i] < 250;
      // Cut-out photos cannot be packed as tightly.
      if (clear) k = draw(2);
      if (clear && k === 1) return;
      img.src = clear ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', .9);
      await img.decode();
    }));
    for (const animation of root.getAnimations({ subtree: true })) {
      if (animation.effect.getComputedTiming().endTime === Infinity) animation.pause(); else animation.finish();
    }
  })()`);
  await sleep(500);
  const { data } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
  await send('Emulation.setEmulatedMedia', { media: 'screen' });
  const bytes = Buffer.from(data, 'base64'), made = (await PDFDocument.load(bytes)).getPageCount();
  if (made !== pages || bytes.length > 30e6) throw new Error(`Expected ${pages} pages below 30 MB, got ${made} pages and ${bytes.length} bytes`);
  writeFileSync(file, bytes);
  console.log('Saved', file, made, 'pages,', (bytes.length / 1e6).toFixed(1), 'MB');
}

try {
  await connect();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data), job = waiting.get(message.id);
    // Without the live exchange rate, amounts stay at the dated rate in the code.
    if (message.method === 'Fetch.requestPaused') send('Fetch.failRequest', { requestId: message.params.requestId, errorReason: 'BlockedByClient' }).catch(() => { /* The page gave up first. */ });
    if (!job) return;
    waiting.delete(message.id);
    if (message.error) job.reject(new Error(message.error.message)); else job.resolve(message.result);
  };
  await send('Page.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: 'https://api.frankfurter.dev/*' }] });
  await send('Page.navigate', { url: origin + '/pitch' });
  await until(`Object.keys(document.querySelector('#password') ?? {}).some(k => k.startsWith('__react'))`, 'the sign-in page');
  await evaluate(`document.querySelector('#password').focus()`);
  await send('Input.insertText', { text: password });
  await evaluate(`document.querySelector('.access-submit').click()`);
  await until(`!!document.querySelector('.pd-print-page') && !document.querySelector('.dl')`, 'the deck');
  const before = await stamps(), slides = Object.keys(before).length;
  mkdirSync('private', { recursive: true });
  // The first file holds the slides, the second one the slides with their buttons and then every detail page.
  await save('private/Pinetastic.pdf', slides);
  const counts = { 3: 5, 5: 1, 6: 10, 8: 11, 12: 4, 14: 1 };
  const details = Object.entries(counts).flatMap(([num, n]) => Array.from({ length: n }, (_, i) => `${num}.${i + 1}`));
  await evaluate(`window.dispatchEvent(new CustomEvent('pitch:prepare', { detail: ${JSON.stringify({ details, buttons: true })} }))`);
  await until(`document.querySelectorAll('.pd-print-page').length === ${slides + details.length}`, 'the detail pages');
  await save('private/Pinetastic-details.pdf', slides + details.length);
  if (JSON.stringify(await stamps()) !== JSON.stringify(before)) throw new Error('A slide changed while saving. Run this again.');
  writeFileSync('private/deck-stamp.json', JSON.stringify(before, null, 2) + '\n');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  // Chrome may close before it answers.
  if (socket) void send('Browser.close').catch(() => {});
  await sleep(1500);
  browser.kill();
  // Windows may still hold a file of the closed browser. The folder is temporary anyway.
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Left to the system. */ }
}
process.exit();
