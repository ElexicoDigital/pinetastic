import { createContext, destroyContext, domToCanvas } from 'modern-screenshot';
import { addCoverageLinks } from './coverageLinks';
import type { PDFDocument } from 'pdf-lib';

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

export async function exportSlides(
  source: HTMLElement,
  numbers: number[],
  format: ExportFormat,
  name: string,
  signal: AbortSignal,
  progress: (status: ExportProgress) => void,
  limitMB?: number,
) {
  const pages = numbers.map(num => {
    const page = source.querySelector<HTMLElement>(`[data-page="${num}"] article`);
    if (!page) throw new Error('Missing slide ' + num);
    return { num, page };
  });
  if (!pages.length) throw new Error('Select at least one slide');
  const pdf = format === 'pdf' ? await (await import('pdf-lib')).PDFDocument.create() : null;
  const images: Record<string, Uint8Array> = {};
  const cap = limitMB === undefined ? Infinity : Math.floor(limitMB * 950_000);
  // Reserve container metadata and roll unused bytes into the remaining slides.
  let remaining = cap - 2048 - pages.length * (pdf ? 1024 : 128);
  signal.throwIfAborted();
  source.classList.add('pd-export-source');
  let context: Awaited<ReturnType<typeof createContext<HTMLElement>>> | undefined;
  try {
    await frame();
    await Promise.all(pages.flatMap(({ page }) =>
      Array.from(page.querySelectorAll('img'), image => image.decode())));
    await document.fonts.ready;
    context = await createContext(pages[0]!.page, {
      scale: 3, width: 1280, height: 720, backgroundColor: '#fff',
      filter: node => node.nodeName !== 'STYLE',
      font: { preferredFormat: 'woff2' },
      timeout: 12000,
    });
    for (const [index, { num, page }] of pages.entries()) {
      signal.throwIfAborted();
      progress({ done: index, message: `Rendering slide ${num}` });
      for (const animation of page.getAnimations({ subtree: true })) {
        if (animation.effect?.getComputedTiming().endTime === Infinity) animation.pause();
        else animation.finish();
      }
      await frame();
      context.node = page;
      context.fontFamilies.clear();
      const canvas = await domToCanvas(context);
      try {
        signal.throwIfAborted();
        if (canvas.width !== 3840 || canvas.height !== 2160) throw new Error('Unexpected capture size');
        progress({ done: index, message: `Encoding slide ${num}` });
        const budget = Math.floor(remaining / (pages.length - index));
        if (pdf) {
          remaining -= await appendPage(pdf, canvas, budget, signal);
          await addCoverageLinks(pdf.getPage(index), page);
        }
        else {
          const blob = await fitImage(canvas, budget, signal);
          remaining -= blob.size;
          images[`Slide-${String(num).padStart(2, '0')}.png`] = new Uint8Array(await blob.arrayBuffer());
        }
      } finally {
        canvas.width = canvas.height = 0;
      }
    }
    signal.throwIfAborted();
    progress({ done: pages.length, message: pdf ? 'Saving PDF' : 'Packaging ZIP' });
    await frame();
    const data = pdf ? await pdf.save() : (await import('fflate')).zipSync(images, { level: 0 });
    signal.throwIfAborted();
    const file = new Blob([Uint8Array.from(data)], { type: pdf ? 'application/pdf' : 'application/zip' });
    if (file.size > cap) throw new RangeError('Size limit too small');
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = name + (pdf ? '.pdf' : '.zip');
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  } finally {
    if (context) destroyContext(context);
    source.classList.remove('pd-export-source');
  }
}
