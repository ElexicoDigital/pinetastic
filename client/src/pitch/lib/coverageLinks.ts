import type { PDFPage } from 'pdf-lib';
import { MOBILE_ROTATE } from './landscape';

// The exported slide is a raster image. Overlay its source links in PDF coordinates.
export async function addCoverageLinks(page: PDFPage, source: HTMLElement) {
  const anchors = source.querySelectorAll<HTMLAnchorElement>('.seed-press a[href^="https://"]');
  if (!anchors.length) return;
  const { PDFString } = await import('pdf-lib');
  const bounds = source.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  // On portrait phones the viewer rotates the whole 16:9 deck.
  const rotated = bounds.height > bounds.width;
  const sx = page.getWidth() / (rotated ? bounds.height : bounds.width);
  const sy = page.getHeight() / (rotated ? bounds.width : bounds.height);
  for (const anchor of anchors) {
    const rect = anchor.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    let x = rect.left - bounds.left;
    let y = bounds.bottom - rect.bottom;
    if (rotated) {
      x = MOBILE_ROTATE === 90 ? rect.top - bounds.top : bounds.bottom - rect.bottom;
      y = MOBILE_ROTATE === 90 ? rect.left - bounds.left : bounds.right - rect.right;
    }
    const w = rotated ? rect.height : rect.width;
    const h = rotated ? rect.width : rect.height;
    const annotation = page.doc.context.obj({
      Type: 'Annot', Subtype: 'Link', Border: [0, 0, 0],
      Rect: [x * sx, y * sy, (x + w) * sx, (y + h) * sy],
      A: { S: 'URI', URI: PDFString.of(anchor.href) },
    });
    page.node.addAnnot(page.doc.context.register(annotation));
  }
}
