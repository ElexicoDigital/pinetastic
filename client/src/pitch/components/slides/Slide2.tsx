import { ExternalLink } from "lucide-react";
import "./Slide2.css";

const sources = [
  [
    "Textile Exchange",
    "https://textileexchange.org/app/uploads/2025/09/Materials-Market-Report-2025.pdf#page=11",
  ],
  [
    "European Environment Agency",
    "https://www.eea.europa.eu/en/analysis/publications/plastic-in-textiles-towards-a-circular-economy-for-synthetic-textiles-in-europe/",
  ],
  [
    "OECD",
    "https://www.oecd.org/en/publications/policies-to-reduce-microplastics-pollution-in-water_7ec7e5ef-en/full-report/component-6.html",
  ],
  [
    "Napper & Thompson · Wash study",
    "https://www.inquirylearningcenter.org/wp-content/uploads/2015/08/Napper2016.pdf#page=3",
  ],
] as const;

const detail = "/pine/fabric-detail.png";

function GarmentDetail() {
  return (
    <figure className="pt-garment" aria-label="Microfiber shedding from polyester clothing">
      <img className="pt-jersey" src="/pine/knit-shirt.png" alt="Sports jersey" />
      <img className="pt-blouse" src="/pine/draped-top.png" alt="Burgundy cap-sleeve top with a gold side clasp" />
      <svg viewBox="0 0 760 456" aria-hidden="true">
        {[
          [203, 127],
          [557, 127],
        ].map(([cx, cy]) => (
          <g key={cx} stroke="white" fill="none">
            <circle className="pt-beacon" cx={cx} cy={cy} r="15" />
            <circle cx={cx} cy={cy} r="10" strokeWidth="2" />
            <circle cx={cx} cy={cy} r="3" fill="white" />
          </g>
        ))}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[
            "M214 127 H262 L302 153 M291 153 H302 L298 142",
            "M546 127 H498 L458 153 M469 153 H458 L462 142",
          ].map((d) => (
            <g key={d}>
              <path d={d} stroke="white" strokeWidth="5" />
              <path d={d} stroke="#972e47" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>
      <div className="pt-lens">
        <img
          src={detail}
          alt="Magnified illustration of fine plastic fibers breaking away from a knit"
        />
      </div>
      <figcaption>
        Microplastic fibers <small>Magnified illustration</small>
      </figcaption>
    </figure>
  );
}

export default function Problem() {
  return (
    <section className="pt-problem">
      <header>
        <p>The Problem</p>
        <h2>
          How Polyester <em>Sheds Microplastics</em>
        </h2>
      </header>
      <div className="pt-layout">
        <GarmentDetail />
        <div className="pt-evidence">
          <div>
            <strong>59%</strong>
            <p>of global fiber production in 2024 was polyester.</p>
          </div>
          <div>
            <strong>≈496,000</strong>
            <p>
              plastic fibers released in one wash of 6 kg of polyester.<sup>4</sup>
            </p>
          </div>
        </div>
      </div>
      <footer>
        <span>Sources</span>
        {sources.map(([name, href], i) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {i + 1}. {name}
            <ExternalLink size={14} />
          </a>
        ))}
      </footer>
    </section>
  );
}
