const NITRA = ['Wear Test Report', 'Heat Test Report', 'Antibacterial Report', 'Soil Burial Report', 'Wash Test Report'];
const MOU = ['MoA and Partnerships', 'HPU MoU: Stamp Paper', 'HPU MoU: Purpose', 'HPU MoU: Collaboration', 'HPU MoU: Terms', 'HPU MoU: Signatures', 'APG MoU: Purpose', 'APG MoU: Student Programs', 'APG MoU: Research', 'APG MoU: Terms', 'APG MoU: Signatures'];
const PRODUCTS = ['Laptop & Gift Bags', 'Conference Totes', 'Degree Folders', 'Nehru Jackets', 'Pine Planters', 'HIM GI Gift Kit', 'Shawls', 'Stoles', 'Himachali Caps', 'Pahari Lace'];
/** Sheets that open from a button on a slide, in the order they stand on it. The key is the slide number and a running part number, such as "6.1". */
const DETAILS: Record<number, string[]> = {
  3: NITRA,
  5: ['Expansion Plan'],
  6: PRODUCTS,
  8: MOU,
  12: ['3-Year Forecast', 'Costs and Profit', 'Break-Even', 'Growth and Margins'],
  14: ['Full Breakdown'],
  105: NITRA,
  121: PRODUCTS,
  113: MOU,
};
/** The slides whose one sheet holds several scanned pages. */
const SCANS = [3, 8, 105, 113];
/** On these slides the partners page comes before the scanned ones. */
const PARTNERS = [8, 113];
export type DeckPage = { key: string; num: number; view: number | null; label: string };
export const detailPages = (num: number): DeckPage[] =>
  (DETAILS[num] ?? []).map((label, i) => ({ key: `${num}.${i + 1}`, num, view: i + 1, label }));
export const deckPages = (slides: { num: number; label: string }[]): DeckPage[] =>
  slides.flatMap(({ num, label }) => [{ key: String(num), num, view: null, label }, ...detailPages(num)]);

/** The slide with one of its sheets already open. */
export function withSheet(html: string, num: number, view: number): string {
  let count = 0;
  const first = PARTNERS.includes(num) ? 1 : 0;
  const scan = SCANS.includes(num) && view > first;
  const wanted = scan ? first + 1 : view;
  // Sheets that share a name close each other, also between two copies of a slide.
  let next = html.replace(/<details([^>]*)>/g, (tag, attributes: string) =>
    ++count === wanted ? `<details open=""${attributes.replace(/ name="[^"]*"/, '')}>` : tag);
  next = next.replace(/ loading="lazy"/g, '');
  return scan ? next.replace('class="nf-pages"', `class="nf-pages" data-only="${view - first}"`) : next;
}
