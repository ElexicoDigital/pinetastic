import needles from "@/pitch/assets/Background/needle-slope.jpg";
import { ArrowRight } from "lucide-react";

const stages = [
  [needles, "Collect Pine Needles"],
  ["/pine/refined-fiber.jpg", "Extract Fiber"],
  ["/pine/thread-spool.jpg", "Spin Thread"],
  ["/pine/woven-detail.jpg", "Weave Fabric"],
];

const tests = [
  [
    "Perspiration",
    "ISO 105 E04:2013",
    "Grade 4–5 in both acidic and alkaline conditions for color change and staining on wool, acrylic, polyester, nylon, cotton and acetate.",
  ],
  ["Heat shrinkage", "IS 12170:1987 (RA 2020)", "Warp −0.4% and weft −0.5%."],
  [
    "Convective heat",
    "ISO 17493:2016",
    "180 ± 5°C for 5 min. Warp −0.7%, weft −0.3%. No charring, embrittlement, ignition, melting or separation observed.",
  ],
  [
    "Composition",
    "AATCC TM20 / TM20A",
    "100% cellulosic by dry mass. The client supplied the fiber proportions.",
  ],
  [
    "Antibacterial activity",
    "ISO 20743:2021",
    "S. aureus scored 2.05 log and met the 2.0 threshold. K. pneumoniae scored 1.96 log, below it. Neither reached 3.0 for full effect.",
  ],
  [
    "Soil burial",
    "3-week observation",
    "Sample lost 6.0% mass and 22.5% strength, retaining 77.5% with slight discoloration. Cotton control lost 25.9% mass and 75.2% strength, retaining 24.8% with heavy rot. Control missed the 90% strength-loss requirement. Biodegradability remains unconfirmed.",
  ],
  [
    "Wash shrinkage",
    "ISO 5077 / AATCC TM124",
    "Warp −3.9% and weft −1.4% after hand washing at 40 ± 3°C and line drying.",
  ],
  [
    "Odor",
    "MS 300-34",
    "Dry (60 ± 2°C, 2 h) grade 3, weak but detectable. Wet (23 ± 2°C, 1 h) grade 2, barely detectable.",
  ],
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
            src="/pine/nitra-textile-logo.png"
            alt="NITRA logo"
          />
          <div>
            <small>NITRA Testing, Ghaziabad</small>
            <b>Heat, Shrinkage and Odor</b>
          </div>
        </div>
        <details>
          <summary>
            <span>View All 8 Tests</span>
          </summary>
          <section className="nf-report">
            <header>Technical results · Eco Thrive Innovations LLP</header>
            <h3>Northern India Textile Research Association, Ghaziabad</h3>
            <p>
              Sample 6009 · ETI/01 · Client description: 60% chir pine needle fiber and 40% cotton
            </p>
            <table>
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Method</th>
                  <th>Fabric sample results</th>
                </tr>
              </thead>
              <tbody>
                {tests.map(([name, method, result]) => (
                  <tr key={name}>
                    <th>{name}</th>
                    <td>{method}</td>
                    <td>{result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <small>
              N2601930 · 23 Oct 2026 and N2601930(A) · 21 Nov 2026. Negative values indicate
              shrinkage.
            </small>
          </section>
        </details>
      </aside>
    </section>
  );
}
