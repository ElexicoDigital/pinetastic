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

// Loose fibers spread evenly over the drum: position, tilt and bend follow from the index.
const loose = Array.from({ length: 46 }, (_, i) => {
  const r = 51 * Math.sqrt((i + 0.5) / 46);
  const x = 70 + r * Math.cos(i * 2.4);
  const y = 70 + r * Math.sin(i * 2.4);
  const length = 7 + ((i * 7) % 6);
  const bend = ((i * 5) % 9) - 4;
  return {
    d: `M${-length / 2} 0 Q0 ${bend} ${length / 2} 0`,
    transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 67) % 180})`,
    stroke: ["#f3c9d1", "#d98a9c", "#fff1ee"][i % 3],
  };
});

/** A washing-machine door with fibers turning in the water. */
function WashDrum() {
  return (
    <svg className="pt-drum" viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="70" r="67.5" fill="#fff" stroke="#c798a2" />
      <circle cx="70" cy="70" r="58" fill="#410c1e" />
      <path d="M12.6 62 Q41 50 70 62 T127.4 62 A58 58 0 1 1 12.6 62Z" fill="#6a1a33" />
      <g className="pt-loose" fill="none" strokeWidth="1.5" strokeLinecap="round">
        {loose.map((fiber) => (
          <path key={fiber.transform} {...fiber} />
        ))}
      </g>
      <path d="M27 48 A48 48 0 0 1 52 26" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export default function Problem() {
  return (
    <section className="pt-problem">
      <header>
        <p>The Problem</p>
        <h2>
          Polyester <em>Sheds Microplastics</em>
        </h2>
      </header>
      <div className="pt-layout">
        <GarmentDetail />
        <div className="pt-evidence">
          <div>
            <h3>Most New Fiber Is Plastic</h3>
            <strong>59%</strong>
            <p>of all fiber made in 2024 was polyester, a plastic.</p>
          </div>
          <div className="pt-wash">
            <h3>Every Wash Releases It</h3>
            <WashDrum />
            <strong>~496,000</strong>
            <p>
              tiny plastic fibers come off when 6 kg of polyester clothes are washed once.<sup>4</sup>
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
