import { FileText, Minus, Plus } from 'lucide-react'

// The signed agreements with two universities, page by page. The ID number and the QR code on the stamp paper are covered.
// Files in public/ are cached by name, so a changed page needs a new name.
const agreements: { name: string; when: string; pages: [src: string, title: string][] }[] = [
  { name: 'Himachal Pradesh University', when: 'June 2026, 3 Years', pages: [
    ['/pine/reports/hpu-mou-1-9f600964de.webp', 'Stamp Paper'],
    ['/pine/reports/hpu-mou-2-b96eda71d6.webp', 'Purpose'],
    ['/pine/reports/hpu-mou-3-ef0dbdfe05.webp', 'Collaboration'],
    ['/pine/reports/hpu-mou-4-e6604683cd.webp', 'Terms'],
    ['/pine/reports/hpu-mou-5-543b7e61e9.webp', 'Signatures'],
  ] },
  { name: 'APG University, Shimla', when: 'December 2026, 2 Years', pages: [
    ['/pine/reports/apg-mou-1-9f3278d4f4.webp', 'Purpose'],
    ['/pine/reports/apg-mou-2-25976d5ef6.webp', 'Student Programs'],
    ['/pine/reports/apg-mou-3-49d9d83372.webp', 'Research'],
    ['/pine/reports/apg-mou-4-0b84199e91.webp', 'Terms'],
    ['/pine/reports/apg-mou-5-7aacedaf16.webp', 'Signatures'],
  ] },
]

/** The scanned agreements over the slide. The partners page opens them, so this has no button of its own while closed. */
export const MouSheet = () => (
  <details className="mou mou-scans" data-ue-group="mou">
    <summary><FileText size={14}/><span>View MoUs</span></summary>
    <section className="nf-report">
      <header>Signed With Two Universities</header>
      <h3>Memorandum of <em>Understanding</em></h3>
      <nav aria-label="Pages of the agreements">
        {agreements.map(({ name, when, pages }, a) => <div key={name}>
          <button type="button" data-report-page={a * 5}><b>{name}</b>{when}</button>
          {pages.map(([, title], i) => <button type="button" key={title} data-report-page={a * 5 + i}><i>{i + 1}</i>{title}</button>)}
        </div>)}
      </nav>
      <div className="nf-zoom">
        <button type="button" data-report-zoom="-25" aria-label="Zoom Out"><Minus size={18} strokeWidth={2}/></button>
        <button type="button" data-report-zoom="0" title="Reset Zoom">100%</button>
        <button type="button" data-report-zoom="25" aria-label="Zoom In"><Plus size={18} strokeWidth={2}/></button>
      </div>
      <div className="nf-pages">{agreements.flatMap(({ name, pages }) => pages.map(([src, title]) => <img key={src} src={src} alt={`Agreement with ${name}: ${title}`} width="1240" height="1753" loading="lazy"/>))}</div>
    </section>
  </details>
)
