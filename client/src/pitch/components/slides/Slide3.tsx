import needles from "@/pitch/assets/Background/needle-slope.jpg";
import report1 from "@/pitch/assets/Reports/nitra-1.webp";
import report2 from "@/pitch/assets/Reports/nitra-2.webp";
import report3 from "@/pitch/assets/Reports/nitra-3.webp";
import report4 from "@/pitch/assets/Reports/nitra-4.webp";
import report5 from "@/pitch/assets/Reports/nitra-5.webp";
import thumbs from "@/pitch/assets/Reports/thumbs.webp";
import { ArrowRight, Minus, Plus } from "lucide-react";

const stages = [
  [needles, "Collect Pine Needles"],
  ["/pine/refined-fiber.jpg", "Extract Fiber"],
  ["/pine/thread-spool.jpg", "Spin Thread"],
  ["/pine/woven-detail.jpg", "Weave Fabric"],
];

// The five report pages exactly as issued: N2601930(A) of 21 Nov 2026, then N2601930 of 23 Oct 2026.
const reports = [
  [report1, "Sweat and Heat Shrinkage", "Color Stays, Under 1% Shrinkage"],
  [report2, "Heat and Composition", "No Damage at 180°C, 100% Cellulosic"],
  [report3, "Antibacterial Activity", "2.05 and 1.96 Log"],
  [report4, "Soil Burial", "77.5% Strength Left After 3 Weeks"],
  [report5, "Wash Shrinkage and Odor", "3.9% and 1.4%, Weak Odor"],
];

export default function Solution() {
  return (
    <section className="seed-page pine-solution needle-flow">
      <header>Proposed Solution</header>
      <h2>
        Pine Fiber <em>for Everyday Textiles</em>
      </h2>
      <p>We turn fallen pine needles into fabric for apparel and bags.</p>
      <div className="nf-stages">
        {stages.map(([src, title], i) => (
          <figure key={title} style={{ animationDelay: i * 0.2 + "s" }}>
            <div className="nf-octagon">
              <div>
                <img src={src} alt={title} />
              </div>
            </div>
            <figcaption>
              {title}
              {i === 1 && <small>(Patented Process)</small>}
              {i === 3 && <small>(Tested and Certified)</small>}
            </figcaption>
            {i < 3 && <ArrowRight size={32} strokeWidth={1.35} />}
          </figure>
        ))}
      </div>
      <aside className="nf-summary">
        <div>
          <small>Co-Products</small>
          <b>Cellulose and Lignin</b>
        </div>
        <div>
          <small>Intellectual Property</small>
          <b>2 Patents Filed</b>
        </div>
        <div className="nf-nitra">
          <img
            className="nf-nitra-logo"
            src="/pine/nitra-logo.webp"
            alt="NITRA logo"
          />
          <div>
            <small>Tested By NITRA, Ghaziabad</small>
            <b>Linked to Ministry of Textiles</b>
          </div>
        </div>
        <details data-ue-group="nitra">
          <summary>
            <span>View All 8 Tests</span>
          </summary>
          <section className="nf-report">
            <header>NITRA, Linked to Ministry of Textiles, Government of India</header>
            <h3>
              Test <em>Reports</em>
            </h3>
            <nav aria-label="Report pages">
              {reports.map(([, title, result], i) => (
                <button type="button" key={title} data-report-page={i}>
                  <i style={{ backgroundImage: `url(${thumbs})`, backgroundPositionX: i * 25 + "%" }} />
                  <span>
                    <b>{title}</b>
                    {result}
                  </span>
                </button>
              ))}
            </nav>
            <div className="nf-zoom">
              <button type="button" data-report-zoom="-25" aria-label="Zoom Out">
                <Minus size={18} strokeWidth={2} />
              </button>
              <button type="button" data-report-zoom="0" title="Reset Zoom">
                100%
              </button>
              <button type="button" data-report-zoom="25" aria-label="Zoom In">
                <Plus size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="nf-pages">
              {reports.map(([src, title]) => (
                <img key={title} src={src} alt={`NITRA test report: ${title}`} width="1240" height="1785" loading="lazy" />
              ))}
            </div>
          </section>
        </details>
      </aside>
    </section>
  );
}
