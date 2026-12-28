/** Sheets that open from a button on a slide, in the order they stand on it. The key is the slide number and a running part number, such as "6.1". */
const DETAILS: Record<number, string[]> = {
  3: ['Wear Test Report', 'Heat Test Report', 'Antibacterial Report', 'Soil Burial Report', 'Wash Test Report'],
  6: ['Laptop & Gift Bags', 'Conference Totes', 'Degree Folders', 'Nehru Jackets', 'Pine Planters', 'Gift Totes', 'Shawls', 'Stoles', 'Himachali Caps', 'Pahari Lace'],
  12: ['Detailed Model'],
  14: ['Full Breakdown'],
};
/** The slide whose one sheet holds several scanned pages. */
const SCANS = 3;
export type DeckPage = { key: string; num: number; view: number | null; label: string };
export const detailPages = (num: number): DeckPage[] =>
  (DETAILS[num] ?? []).map((label, i) => ({ key: `${num}.${i + 1}`, num, view: i + 1, label }));
export const deckPages = (slides: { num: number; label: string }[]): DeckPage[] =>
  slides.flatMap(({ num, label }) => [{ key: String(num), num, view: null, label }, ...detailPages(num)]);

/** The slide with one of its sheets already open. */
export function withSheet(html: string, num: number, view: number): string {
  let count = 0;
  const wanted = num === SCANS ? 1 : view;
  // Sheets that share a name close each other, also between two copies of a slide.
  let next = html.replace(/<details([^>]*)>/g, (tag, attributes: string) =>
    ++count === wanted ? `<details open=""${attributes.replace(/ name="[^"]*"/, '')}>` : tag);
  next = next.replace(/ loading="lazy"/g, '');
  return num === SCANS ? next.replace('class="nf-pages"', `class="nf-pages" data-only="${view}"`) : next;
}
