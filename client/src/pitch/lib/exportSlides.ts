import { createContext, destroyContext, domToCanvas } from 'modern-screenshot';
import type { PDFDocument, PDFPage } from 'pdf-lib';
import { MOBILE_ROTATE } from './landscape';

export type ExportFormat = 'pdf' | 'png';
export type ExportProgress = { done: number; message: string };

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

// The capture is composited on white. Write its RGB samples directly, without
// a JPEG encode or a PNG decode/re-encode for every page.
async function appendPage(pdf: PDFDocument, canvas: HTMLCanvasElement, budget: number, signal: AbortSignal) {
  const { concatTransformationMatrix, drawObject, pushGraphicsState, popGraphicsState } = await import('pdf-lib');
  const { width, height } = canvas;
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
  const rgb = new Uint8Array(pixels.buffer);
  let target = 0;
  for (let i = 0; i < rgb.length; i += 4) {
    rgb[target++] = rgb[i]!;
    rgb[target++] = rgb[i + 1]!;
    rgb[target++] = rgb[i + 2]!;
  }
  const source = new Blob([rgb.subarray(0, target)]);
  const stream = source.stream().pipeThrough(new CompressionStream('deflate'));
  const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
  if (compressed.length > budget) {
    const blob = await fitImage(canvas, budget, signal, true);
    const jpg = await pdf.embedJpg(await blob.arrayBuffer());
    pdf.addPage([960, 540]).drawImage(jpg, { width: 960, height: 540 });
    return blob.size;
  }
  const image = pdf.context.stream(compressed, {
    Type: 'XObject', Subtype: 'Image', Width: width, Height: height,
    ColorSpace: 'DeviceRGB', BitsPerComponent: 8, Filter: 'FlateDecode',
  });
  const page = pdf.addPage([960, 540]);
  const key = page.node.newXObject('Slide', pdf.context.register(image));
  page.pushOperators(pushGraphicsState(), concatTransformationMatrix(960, 0, 0, 540, 0, 0), drawObject(key), popGraphicsState());
  return compressed.length;
}

type Link = { url: string; box: [number, number, number, number] };

/** Where each source link sits on the slide, in the points of a 960 x 540 page. */
function linksOf(page: HTMLElement): Link[] {
  const base = page.getBoundingClientRect();
  // On portrait phones the viewer turns the whole deck by 90 degrees.
  const turned = base.height > base.width, k = 960 / (turned ? base.height : base.width);
  // An open sheet covers its slide, so only its own links count.
  const from = page.querySelector('details[open] > [role=dialog], details[open] > .nf-report') ?? page;
  return [...from.querySelectorAll<HTMLAnchorElement | SVGAElement>('a[href]')].flatMap(a => {
    const url = typeof a.href === 'string' ? a.href : a.href.baseVal, r = a.getBoundingClientRect();
    if (!/^https?:/.test(url) || !r.width || !r.height) return [];
    const [left, top, right, bottom] = !turned ? [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top]
      : MOBILE_ROTATE === 90 ? [r.top - base.top, base.right - r.right, r.bottom - base.top, base.right - r.left]
      : [base.bottom - r.bottom, r.left - base.left, base.bottom - r.top, r.right - base.left];
    return [{ url, box: [left! * k, 540 - bottom! * k, right! * k, 540 - top! * k] }];
  });
}

async function addLinks(page: PDFPage, links: Link[]) {
  const { PDFName, PDFString } = await import('pdf-lib');
  const { context } = page.doc;
  for (const { url, box } of links) page.node.addAnnot(context.register(context.obj({
    Type: 'Annot', Subtype: 'Link', Rect: box, Border: [0, 0, 0], F: 4, A: { Type: 'Action', S: PDFName.of('URI'), URI: PDFString.of(url) },
  })));
}

/** The capture rounds widths, which can push the last word of a line down. Words on one line are told to stay there. */
function holdLines(page: HTMLElement) {
  const held: [HTMLElement, string][] = [];
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const parent = node.parentElement;
    if (!node.nodeValue?.trim() || !(parent instanceof HTMLElement) || held.some(([el]) => el === parent)) continue;
    range.selectNodeContents(parent);
    const lines = [...range.getClientRects()].filter(box => box.width > 0);
    if (!lines.length) continue;
    const top = Math.min(...lines.map(box => box.top)), bottom = Math.max(...lines.map(box => box.bottom));
    // Rects of one line overlap. A second line starts below the middle of the first.
    if (lines.some(box => box.top > (top + Math.min(...lines.map(b => b.bottom))) / 2) || bottom - top === 0) continue;
    held.push([parent, parent.style.whiteSpace]);
    parent.style.whiteSpace = 'nowrap';
  }
  return () => held.forEach(([el, was]) => { el.style.whiteSpace = was; });
}

function encode(canvas: HTMLCanvasElement, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')),
      quality === undefined ? 'image/png' : 'image/jpeg', quality);
  });
}

async function fitImage(original: HTMLCanvasElement, budget: number, signal: AbortSignal, jpeg = false) {
  const scaled = document.createElement('canvas');
  let current = original;
  try {
    while (true) {
      signal.throwIfAborted();
      let blob = await encode(current, jpeg ? 1 : undefined);
      if (blob.size <= budget) return blob;
      if (jpeg) {
        // Prefer full pixel dimensions before reducing the resolution.
        let low = 85, high = 99;
        let best: Blob | undefined;
        while (low <= high) {
          signal.throwIfAborted();
          const q = Math.floor((low + high) / 2);
          blob = await encode(current, q / 100);
          if (blob.size <= budget) {
            best = blob;
            low = q + 1;
          } else high = q - 1;
        }
        if (best) return best;
      }
      const units = Math.floor(current.width / 16 * Math.sqrt(budget / blob.size) * .99);
      if (units < 1) throw new RangeError('Size limit too small');
      scaled.width = units * 16;
      scaled.height = units * 9;
      const ctx = scaled.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(original, 0, 0, scaled.width, scaled.height);
      current = scaled;
    }
  } finally {
    scaled.width = scaled.height = 0;
  }
}

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// One fixed-layout PDF across devices. Copy pages without rasterising the text.
async function readDeck(details: boolean, signal: AbortSignal) {
  const chunks: ArrayBuffer[] = [];
  let size = 0, total = 0;
  do {
    const response = await fetch('/pitch-deck?part=' + chunks.length + (details ? '&deck=details' : ''), {
      cache: 'no-store', signal
    });
    if (!response.ok) throw new Error('Could not download the investor PDF');
    const length = Number(response.headers.get('X-Deck-Size'));
    const chunk = await response.arrayBuffer();
    if (!length || !chunk.byteLength || (total && total !== length)) throw new Error('Invalid deck response');
    chunks.push(chunk);
    total = length;
    size += chunk.byteLength;
  } while (size < total);
  if (size !== total) throw new Error('Incomplete deck');
  return new Blob(chunks, {type:'application/pdf'});
}

/** Every reader opens the file as a presentation: one whole page at a time, fitted to the window. */
// Acrobat follows the Fit setting below. Chrome and Edge do not: they open a PDF at 100% and only shrink it to the width.
// At 100% this page is 1008 x 567 pixels, the room a browser leaves on a 1366 x 768 laptop, so a whole slide always shows.
const PAGE_WIDTH = 756;

async function finish(pdf: PDFDocument, title: string) {
  const { PDFName } = await import('pdf-lib');
  // Links are scaled too. Pages that come from an already finished file have this size.
  for (const page of pdf.getPages()) {
    const k = PAGE_WIDTH / page.getWidth();
    if (Math.abs(k - 1) > .001) page.scale(k, k);
  }
  pdf.setTitle(title, { showInWindowTitleBar: true });
  const view = pdf.catalog.getOrCreateViewerPreferences();
  view.setFitWindow(true);
  view.setCenterWindow(true);
  pdf.catalog.set(PDFName.of('PageLayout'), PDFName.of('SinglePage'));
  pdf.catalog.set(PDFName.of('PageMode'), PDFName.of('UseNone'));
  pdf.catalog.set(PDFName.of('OpenAction'), pdf.context.obj([pdf.getPage(0).ref, 'Fit']));
  return new Blob([Uint8Array.from(await pdf.save())], { type: 'application/pdf' });
}

export type ExportJob = {
  source: HTMLElement;
  /** Page keys in the order of the file, such as "2" and "2.1". */
  keys: string[];
  /** Every page of the deck, in the order of the saved PDFs. */
  all: string[];
  /** Pages that differ from the saved PDFs and are captured from the screen. */
  edited: string[];
  buttons: boolean;
  /** Sources open their web page when clicked in the PDF. */
  links: boolean;
  format: ExportFormat;
  name: string;
  limitMB?: number | undefined;
};

export async function exportSlides({ source, keys, all, edited, buttons, links, format, name, limitMB }: ExportJob, signal: AbortSignal, progress: (status: ExportProgress) => void) {
  const pages = keys.map(key => {
    const page = source.querySelector<HTMLElement>(`[data-page="${key}"] article`);
    if (!page) throw new Error('Missing slide ' + key);
    return { key, page };
  });
  if (!pages.length) throw new Error('Select at least one slide');
  // Pinetastic.pdf holds the slides. Pinetastic-details.pdf holds the slides with buttons, then the detail pages.
  const main = all.filter(k => !k.includes('.')), full = [...main, ...all.filter(k => k.includes('.'))];
  let saved = format === 'pdf' ? keys.filter(k => !edited.includes(k)) : [];
  let master: PDFDocument | undefined
  let baseBytes = 0
  if (saved.length) {
    progress({done:0,message:'Preparing PDF'});
    const { PDFDocument, PDFName } = await import('pdf-lib');
    master = await PDFDocument.create();
    const ready = new Map<string, Awaited<ReturnType<PDFDocument['copyPages']>>[number]>();
    for (const details of [false, true]) {
      const from = saved.filter(k => (buttons || k.includes('.')) === details);
      if (!from.length) continue;
      const original = await PDFDocument.load(await (await readDeck(details, signal)).arrayBuffer());
      const copies = await master.copyPages(original, from.map(k => (details ? full : main).indexOf(k)));
      from.forEach((k, i) => ready.set(k, copies[i]!));
    }
    for (const k of saved) master.addPage(ready.get(k));
    if (!links) for (const page of master.getPages()) page.node.delete(PDFName.of('Annots'));
    const file = await finish(master, name);
    signal.throwIfAborted();
    const captured = keys.length - saved.length;
    if (!captured && (limitMB === undefined || file.size <= limitMB * 1_000_000)) {
      progress({done:keys.length,message:'Saving PDF'});
      download(file, name + '.pdf');
      return;
    }
    // Keep the vector pages where the file budget allows it.
    if (captured && (!limitMB || file.size + captured * 480000 < limitMB * 950000)) baseBytes = file.size;
    else { master = undefined; saved = []; }
  }
  const pdf = format === 'pdf' ? await (await import('pdf-lib')).PDFDocument.create() : null;
  const images: Record<string, Uint8Array> = {};
  const cap = limitMB === undefined ? Infinity : Math.floor(limitMB * 950_000);
  // Reserve container metadata and roll unused bytes into the remaining slides.
  let remaining = cap - baseBytes - 2048 - pages.length * (pdf ? 1024 : 128);
  signal.throwIfAborted();
  source.classList.add('pd-export-source');
  let context: Awaited<ReturnType<typeof createContext<HTMLElement>>> | undefined;
  try {
    await frame();
    // A picture in a closed sheet loads only when it opens, so waiting for it would never end.
    await Promise.all(pages.filter(({ key }) => !saved.includes(key)).flatMap(({ page }) =>
      Array.from(page.querySelectorAll('img')).filter(image => image.offsetWidth > 0).map(image => { image.loading = 'eager'; return image.decode(); })));
    await document.fonts.ready;
    await frame();
    context = await createContext(pages[0]!.page, {
      scale: 3, width: 1280, height: 720, backgroundColor: '#fff',
      filter: node => node.nodeName !== 'STYLE',
      // No preferred font format: with one, the library drops every second font, so Inter turned into Arial.
      timeout: 12000,
    });
    const originals = pdf && master ? await pdf.copyPages(master,master.getPageIndices()) : []
    let left = pages.length - saved.length
    for (const [index, { key, page }] of pages.entries()) {
      if(!source.isConnected) throw new Error('Edit session expired. Please reopen export.')
      if (pdf && saved.includes(key)) {
        pdf.addPage(originals.shift()!)
        continue
      }
      signal.throwIfAborted();
      progress({ done: index, message: `Rendering slide ${index + 1}` });
      for (const animation of page.getAnimations({ subtree: true })) {
        if (animation.effect?.getComputedTiming().endTime === Infinity) animation.pause();
        else animation.finish();
      }
      await frame();
      await document.fonts.ready;
      await frame();
      context.node = page;
      context.fontFamilies.clear();
      const release = holdLines(page);
      const canvas = await domToCanvas(context).finally(release);
      try {
        signal.throwIfAborted();
        if (canvas.width !== 3840 || canvas.height !== 2160) throw new Error('Unexpected capture size');
        progress({ done: index, message: `Encoding slide ${index + 1}` });
        const budget = Math.floor(remaining / left--);
        if (pdf) {
          remaining -= await appendPage(pdf, canvas, budget, signal);
          if (links) await addLinks(pdf.getPage(pdf.getPageCount() - 1), linksOf(page));
        }
        else {
          const blob = await fitImage(canvas, budget, signal);
          remaining -= blob.size;
          images[`Slide-${String(index + 1).padStart(2, '0')}.png`] = new Uint8Array(await blob.arrayBuffer());
        }
      } finally {
        canvas.width = canvas.height = 0;
      }
    }
    signal.throwIfAborted();
    progress({ done: pages.length, message: pdf ? 'Saving PDF' : pages.length > 1 ? 'Packaging ZIP' : 'Saving PNG' });
    await frame();
    // One picture is saved as it is. Several are packed together.
    const [only, ...more] = Object.values(images);
    const single = !pdf && only && !more.length;
    const file = pdf ? await finish(pdf, name)
      : single ? new Blob([Uint8Array.from(only)], { type: 'image/png' })
      : new Blob([Uint8Array.from((await import('fflate')).zipSync(images, { level: 0 }))], { type: 'application/zip' });
    signal.throwIfAborted();
    if (file.size > cap) throw new RangeError('Size limit too small');
    if(!source.isConnected) throw new Error('Edit session expired. Please reopen export.')
    download(file, name + (pdf ? '.pdf' : single ? '.png' : '.zip'));
  } finally {
    if (context) destroyContext(context);
    source.classList.remove('pd-export-source');
  }
}
