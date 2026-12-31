import mark from "@/assets/Generated/pinetastic-mark.png";
import WhyPine from "@/pitch/components/slides/WhyPine";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement, ReactNode } from "react";
import Intro from "@/pitch/components/slides/Slide1";
import Solution from "@/pitch/components/slides/Slide3";
import Team from "@/pitch/components/slides/Slide8";
import Closing from "@/pitch/components/slides/Slide11";
import { Expansion } from "./Expansion.server";
import { MouSheet } from "./MouSheet.server";
import { raftaarSlides } from "./Raftaar.server";
import MediaCoverage from "./MediaCoverage.server.tsx";
import Problem from "@/pitch/components/slides/Slide2";
import { money, type CardKey, type UnitKey, type Values } from "@/pitch/components/editModel";
import { defaults } from "./deckValues.server";
import { forecast, laterYears, gst, incomeTax, invested, milestones, months, planRate, uses } from "@/pitch/components/plan";
import { totalPercent } from "@/pitch/components/allocations";
import { kindOf } from "@/pitch/components/grants";
import { ExternalLink, Folders, ArrowLeft, ArrowRight } from "lucide-react";
import showcase from "@/pitch/assets/Field/stall.jpg";
import festival from "@/pitch/assets/Field/festival.jpg";
import hpu from "@/pitch/assets/Field/hpu.jpg";
import catalyst from "@/pitch/assets/Field/catalyst-presentation.jpg";
import mankind from "@/pitch/assets/Field/mankind.svg";
import biozenta from "@/pitch/assets/Field/biozenta.png";
import iitLogo from "@/pitch/assets/Product/12-qfkQF5BE.jpg";
import nitLogo from "@/pitch/assets/Product/13-Bau4yMpi.jpg";
import himLogo from "@/pitch/assets/Product/14-CtLMqYbw.jpg";
import hpuLogo from "@/pitch/assets/Product/15-ClzF92Fv.jpg";

// The figures of the deck being drawn. Drawing is one synchronous step, so two visitors never share them.
let v: Values = defaults;
export const deckValues = () => v;
/** The plan in lakh rupees: what is left of sales after making and delivery has to cover the fixed cost. */
let plan = planOf(defaults);
function planOf(x: Values) {
  const contribution = x.margin / 100;
  return {
    thisYear: x.thisYear, target: x.target, nextTarget: x.nextTarget, fixed: x.fixed, contribution,
    breakEven: Number((x.fixed / contribution).toFixed(2)),
  };
}

function Page({
  section,
  title,
  accent,
  children,
  source,
  className,
}: {
  section: string;
  title: string;
  accent: string;
  children: ReactNode;
  source?: ReactNode;
  className?: string;
}) {
  return (
    <section className={className ? `seed-page ${className}` : "seed-page"}>
      <header>{section}</header>
      <h2>
        {title} <em>{accent}</em>
      </h2>
      {children}
      {source && <footer>{source}</footer>}
    </section>
  );
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children} <ExternalLink size={15} />
    </a>
  );
}

export function CurrencySwitch({ showRate = true }: { showRate?: boolean }) {
  return (
    <div className="rev-switch" role="group" aria-label="Display currency">
      {showRate && <small data-fx-label="" />}
      <button type="button" data-currency="USD">
        $ USD
      </button>
      <button type="button" data-currency="INR">
        &#8377; INR
      </button>
    </div>
  );
}

function Market() {
  // Worldwide markets for what we make, 2025 to 2033 in US dollars.
  const categories = [
    // Sustainable fashion, Grand View Research: 12.8B in 2025, 26.4B in 2035, 7.5% a year, so 22.845B in 2033.
    { name: "Wearables", base: v.wearBase * 1e9, forecast: v.wearNext * 1e9 },
    // Reusable fabric bags, Verified Market Research: 9.2B to 14.8B.
    { name: "Non-Wearables", base: v.bagBase * 1e9, forecast: v.bagNext * 1e9 },
  ];
  const growth = (base: number, forecast: number) => (((forecast / base) ** (1 / 8) - 1) * 100).toFixed(1) + "%";
  const tam = categories.reduce((sum, { base }) => sum + base, 0);
  const tamNext = categories.reduce((sum, { forecast }) => sum + forecast, 0);
  const peak = Math.max(...categories.map(({ forecast }) => forecast));
  // Europe sustainable fashion (Market Data Forecast) + India sustainable fashion, 2024 grown one year
  // at its own rate (Apparel Resources) + India jute bags (IMARC).
  // 3.42B + 272.51M * (1599.12 / 272.51) ** (1 / 9) + 106.4M = 3.8581B.
  const sam = v.sam * 1e9;
  const usd = (v: number, svg = false) => {
    const Tag = svg ? "tspan" : "span";
    return (
      <Tag data-rupees="" data-market="" data-dollars={v}>
        &#36;{v >= 1e9 ? (v / 1e9).toFixed(1) : (v / 1e6).toFixed(2)}
        {v >= 1e9 ? "B" : "M"}
      </Tag>
    );
  };
  let source = 0;
  const rings = [
    ["TAM", usd(tam, true), "Global · 2025", "Apparel & Eco Bags"],
    ["SAM", usd(sam, true), "India + Europe · 2025", "Apparel & Eco Bags"],
    ["SOM", lakhs(plan.nextTarget, true), "Our Plan · 2028-29", "Yearly Revenue"],
  ] as const;
  return (
    <Page
      className="market-page"
      section="Market Size"
      title="Global Market for"
      accent="Pine-Based Products"
      source={
        <div className="market-sources">
          <strong>Sources</strong>
          {(
            [
              ["Grand View Research", "https://www.grandviewresearch.com/industry-analysis/sustainable-fashion-market-report"],
              ["Verified Market Research", "https://www.verifiedmarketresearch.com/product/reusable-fabric-shopping-bag-market/"],
              ["Market Data Forecast", "https://www.marketdataforecast.com/market-reports/europe-sustainable-fashion-market"],
              ["Apparel Resources", "https://apparelresources.com/business-news/sustainability/sustainable-scalable-lessons-40-indian-fashion-startups/"],
              ["IMARC", "https://www.imarcgroup.com/india-jute-bags-market"],
              ["© OpenStreetMap", "https://www.openstreetmap.org/copyright"],
            ] as const
          ).map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              {name.startsWith("©") ? name : `${++source}. ${name}`} <ExternalLink size={13} />
            </a>
          ))}
        </div>
      }
    >
      <CurrencySwitch showRate={false} />
      <div className="market-layout">
        <section>
          <h3>Annual Market Potential</h3>
          <div className="mk-size">
            <svg width="325" height="290" viewBox="0 0 325 290" aria-hidden="true">
              <defs>
                <radialGradient id="pineSom" cx="40%" cy="30%" r="90%">
                  <stop offset="0%" stopColor="#22C55E" />
                  <stop offset="100%" stopColor="#064E3B" />
                </radialGradient>
              </defs>
              <circle
                cx="100"
                cy="150"
                r="96"
                fill="rgba(187,247,208,.38)"
                stroke="rgba(22,101,52,.35)"
                strokeWidth="1.2"
              />
              <circle
                cx="100"
                cy="186"
                r="60"
                fill="rgba(74,222,128,.42)"
                stroke="rgba(22,101,52,.45)"
                strokeWidth="1.2"
              />
              <circle cx="100" cy="218" r="28" fill="url(#pineSom)" />
              {(
                [
                  [
                    [168, 82],
                    [202, 10],
                  ],
                  [
                    [142, 144],
                    [202, 106],
                  ],
                  [
                    [128, 218],
                    [202, 202],
                  ],
                ] as const
              ).map(([a, b], i) => (
                <line
                  key={i}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke="#166534"
                  strokeDasharray="2 4"
                  opacity=".6"
                />
              ))}
              {rings.map(([k, value, caption, note], i) => (
                <g
                  key={k}
                  transform={`translate(0 ${96 * i})`}
                  fontFamily="Inter, sans-serif"
                  fill={i === 2 ? "#16A34A" : "#052E16"}
                >
                  <text
                    x="210"
                    y="14"
                    fontWeight="600"
                    fontSize="12"
                    letterSpacing="2"
                    opacity={i === 2 ? 1 : 0.58}
                  >
                    {k}
                  </text>
                  <text x="210" y="46" fontWeight="600" fontSize="24" letterSpacing="-0.5">
                    {value}
                  </text>
                  <text x="210" y="67" fontWeight="500" fontSize="12" fill="#052E16" opacity=".78">
                    {caption}
                  </text>
                  <text x="210" y="85" fontSize="12" fill="#052E16" opacity=".58">
                    {note}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <p>
            Growing <b>{growth(tam, tamNext)} CAGR</b> to <b>{usd(tamNext)}</b> by 2033
          </p>
        </section>
        <section>
          <h3>Category Growth</h3>
          <div className="mk-key">
            <span>Base</span>
            <span>Forecast</span>
          </div>
          <div className="mk-bars">
            {categories.map((c) => (
              <div key={c.name}>
                {[c.base, c.forecast].map((v, idx) => (
                  <div key={v}>
                    <b>{usd(v)}</b>
                    <i style={{ height: (v / peak) * 150 }} />
                    <small>{idx === 0 ? 2025 : 2033}</small>
                  </div>
                ))}
                <p>
                  {c.name}
                  <em>{growth(c.base, c.forecast)} CAGR</em>
                </p>
              </div>
            ))}
          </div>
          <p>Global &middot; Sustainable Apparel and Fabric Bags</p>
        </section>
        <figure>
          <h3>Operating Market</h3>
          <img src="/pine/market-india-hp.svg" alt="Himachal Pradesh in India" />
          <figcaption>Current Operating Region</figcaption>
          <strong>Himachal Pradesh</strong>
          <div className="mk-next">
            <div>
              After Funding<b>Pan-India</b>
            </div>
            <div>
              Next Phase<b>International</b>
            </div>
          </div>
        </figure>
      </div>
      <Expansion />
    </Page>
  );
}

type UnitEcon = {
  id: string;
  name: string;
  subtitle: string;
  img: string;
  blend: string;
  fabricG?: number;
  pineG?: number;
  partnerLabel?: string;
  partnerG?: number;
  needlesG?: number;
  raw?: number;
  mfg?: number;
  pack?: number;
  cogs?: number;
  price?: number;
  profit?: number;
  margin?: string;
  qty?: string;
  needlesTotal?: string;
  note?: string;
  isBenchmark?: boolean;
  isPilot?: boolean;
};

const unitEconomics: Record<string, UnitEcon> = {
  laptop: {
    id: "laptop",
    name: "Laptop Bag (16 in · 2 Zips)",
    subtitle: "Blended pine-fiber laptop & gift bag",
    img: "/pine/laptop-et02.png",
    blend: "60% pine · 40% cotton",
    fabricG: 150,
    pineG: 90,
    partnerLabel: "Cotton",
    partnerG: 60,
    needlesG: 225,
    raw: 51,
    mfg: 141,
    pack: 20,
    cogs: 212,
    price: 650,
    profit: 438,
    margin: "67%",
    qty: "780 pcs",
    needlesTotal: "333 kg",
  },
  conference: {
    id: "conference",
    name: "Conference Bag (14×12×5 in)",
    subtitle: "Higher-GSM pine-fiber tote for events",
    img: "/pine/744.png",
    blend: "60% pine · 40% cotton",
    fabricG: 150,
    pineG: 90,
    partnerLabel: "Cotton",
    partnerG: 60,
    needlesG: 225,
    raw: 22,
    mfg: 42,
    pack: 20,
    cogs: 84,
    price: 180,
    profit: 96,
    margin: "53%",
    qty: "2,994 pcs",
    needlesTotal: "900 kg",
  },
  folder: {
    id: "folder",
    name: "File / Degree Folder (A4)",
    subtitle: "Institutional stationery & convocation folder",
    img: "/pine/degree.png",
    blend: "60% pine · 40% cotton",
    fabricG: 75,
    pineG: 45,
    partnerLabel: "Cotton",
    partnerG: 30,
    needlesG: 112,
    raw: 11,
    mfg: 40,
    pack: 20,
    cogs: 71,
    price: 180,
    profit: 109,
    margin: "60.5%",
    qty: "450 pcs",
    needlesTotal: "50 kg",
  },
  jacket: {
    id: "jacket",
    name: "Nehru Jacket",
    subtitle: "Himachali pine-fiber waistcoat",
    img: "/pine/869.png",
    blend: "60% pine · 40% cotton",
    fabricG: 510,
    pineG: 306,
    partnerLabel: "Cotton",
    partnerG: 204,
    needlesG: 765,
    raw: 82,
    mfg: 570,
    pack: 20,
    cogs: 672,
    price: 2200,
    profit: 1528,
    margin: "69%",
    qty: "2 pcs",
    needlesTotal: "1.53 kg",
  },
  planter: {
    id: "planter",
    name: "Pine Planters",
    subtitle: "Moulded pine-needle biomass pot",
    img: "/pine/787.png",
    blend: "Moulded pine biomass + natural binder",
    note: "Pilot product. Unit costs are not final yet.",
    isPilot: true,
  },
  gift: {
    id: "gift",
    name: "HIM GI Gift Kit (Bag: 14×12×5 in)",
    subtitle: "Reusable pine-fiber carry bag",
    img: "/pine/gift-kit-et01.webp",
    blend: "60% pine · 40% cotton",
    fabricG: 150,
    pineG: 90,
    partnerLabel: "Cotton",
    partnerG: 60,
    needlesG: 225,
    raw: 22,
    mfg: 42,
    pack: 20,
    cogs: 84,
    price: 180,
    profit: 96,
    margin: "53%",
    qty: "Benchmark",
    needlesTotal: "—",
    note: "Based on the Conference Bag cost sheet, the closest matching product.",
    isBenchmark: true,
  },
  shawl: {
    id: "shawl",
    name: "Shawl (2 m × 1 m)",
    subtitle: "Woven Himachali pine-fiber shawl",
    img: "/pine/woven-detail.jpg",
    blend: "60% pine · 40% cotton",
    fabricG: 450,
    pineG: 270,
    partnerLabel: "Cotton",
    partnerG: 180,
    needlesG: 675,
    raw: 40,
    mfg: 86,
    pack: 20,
    cogs: 146,
    price: 900,
    profit: 754,
    margin: "84%",
    qty: "104 pcs",
    needlesTotal: "162 kg",
  },
  stole: {
    id: "stole",
    name: "Stole (1 m × 0.7 m)",
    subtitle: "Lightweight wearable pine-cotton stole",
    img: "/pine/woven-detail.jpg",
    blend: "60% pine · 40% cotton",
    fabricG: 300,
    pineG: 180,
    partnerLabel: "Cotton",
    partnerG: 120,
    needlesG: 450,
    raw: 77,
    mfg: 72,
    pack: 20,
    cogs: 189,
    price: 1200,
    profit: 1011,
    margin: "84%",
    qty: "0 pcs (ready to scale)",
    needlesTotal: "—",
    note: "Listed costs add up to ₹169. The cost sheet total is ₹189.",
  },
  cap: {
    id: "cap",
    name: "Himachali (Pahadi) Cap",
    subtitle: "Traditional pine-fiber blended cap",
    img: "/pine/woven-detail.jpg",
    blend: "60% pine · 40% cotton",
    fabricG: 104,
    pineG: 62,
    partnerLabel: "Cotton",
    partnerG: 42,
    needlesG: 156,
    raw: 14,
    mfg: 75,
    pack: 20,
    cogs: 109,
    price: 250,
    profit: 141,
    margin: "56.4%",
    qty: "160 pcs",
    needlesTotal: "40.6 kg",
  },
  lace: {
    id: "lace",
    name: "Pahari Lace (9 m Roll · 3 in)",
    subtitle: "Pine-nylon woven heritage lace trim",
    img: "/pine/woven-detail.jpg",
    blend: "180 g pine · 120 g nylon / roll",
    fabricG: 300,
    pineG: 180,
    partnerLabel: "Nylon",
    partnerG: 120,
    needlesG: 450,
    raw: 32,
    mfg: 28,
    pack: 10,
    cogs: 70,
    price: 270,
    profit: 200,
    margin: "74%",
    qty: "1,200 rolls (10,800 m)",
    needlesTotal: "540 kg",
    note: "Sold by the 9 m roll.",
  },
};

function unitMoney(inr: number, svg = false) {
  const Tag = svg ? "tspan" : "span";
  return (
    <Tag data-rupees={inr} data-unit-price="">
      ₹{inr.toLocaleString("en-IN")}
    </Tag>
  );
}

/** Where the product sits inside its photo file: x, y, width, height, then the file's size. */
const photoCrops: Record<string, [number, number, number, number, number, number]> = {
  "/pine/laptop-et02.png": [68, 238, 724, 696, 864, 1184],
  "/pine/744.png": [58, 57, 312, 495, 432, 592],
  "/pine/degree.png": [38, 57, 1019, 1336, 1098, 1433],
  "/pine/869.png": [14, 20, 658, 481, 692, 538],
  "/pine/787.png": [19, 229, 635, 408, 667, 687],
  "/pine/gift-kit-et01.webp": [0, 0, 600, 1089, 600, 1089],
};

/** Files that show several pieces: the card uses one, the unit-economics sheet shows them all. */
const cardCrops: typeof photoCrops = {
  "/pine/787.png": [420, 229, 234, 408, 667, 687],
  "/pine/869.png": [358, 20, 315, 481, 692, 538],
};

/** A product cut out of its photo file and fitted to the card's photo panel. */
function CardPhoto({ src, alt }: { src: string; alt: string }) {
  const [x, y, w, h, fileW, fileH] = cardCrops[src] ?? photoCrops[src]!;
  const scale = Math.min(122 / w, 128 / h);
  return (
    <div className="product-photo">
      <span style={{ width: w * scale, height: h * scale }}>
        <img
          src={src}
          alt={alt}
          style={{ left: -x * scale, top: -y * scale, width: fileW * scale, height: fileH * scale }}
        />
      </span>
      <i className="photo-lens" aria-hidden="true" />
    </div>
  );
}

/** A product with the prices and costs being shown. Changed figures give a new total, profit and margin. */
function priced(id: string): UnitEcon {
  const base = unitEconomics[id]!;
  const now = v.units[id as UnitKey], was = defaults.units[id as UnitKey];
  if (!now || JSON.stringify(now) === JSON.stringify(was)) return base;
  const cogs = (base.cogs ?? 0) + now.raw + now.mfg + now.pack - was.raw - was.mfg - was.pack;
  const profit = now.price - cogs;
  return { ...base, ...now, cogs, profit, margin: `${Math.round((profit / now.price) * 100)}%` };
}

/** Steps through the sheets of one group, naming the ones on either side. */
function StepNav({ label, names, index }: { label: string; names: readonly string[]; index: number }) {
  return (
    <nav className="ue-nav" aria-label={label}>
      <button type="button" data-ue-step="-1">
        <span>
          <small>Previous</small>
          {names[(index + names.length - 1) % names.length]}
        </span>
        <i>
          <ArrowLeft size={18} strokeWidth={1.7} aria-hidden="true" />
        </i>
      </button>
      <p>
        <b>{index + 1}</b> / {names.length}
      </p>
      <button type="button" data-ue-step="1">
        <i>
          <ArrowRight size={18} strokeWidth={1.7} aria-hidden="true" />
        </i>
        <span>
          <small>Next</small>
          {names[(index + 1) % names.length]}
        </span>
      </button>
    </nav>
  );
}

function UnitEconModal({
  ue,
  trigger,
  btnClass,
  group,
  names,
  index,
}: {
  ue: UnitEcon;
  group: string;
  names: readonly string[];
  index: number;
  trigger: string;
  btnClass: string;
}) {
  const [name, spec] = ue.name.split(" (");
  const split: [string, number, string][] = [
    ["Profit", ue.profit ?? 0, "#14674e"],
    ["Manufacturing", ue.mfg ?? 0, "#cda45c"],
    ["Raw Material", ue.raw ?? 0, "#7a5a36"],
    ["Pack & Ship", ue.pack ?? 0, "#b5a896"],
  ];
  const crop = photoCrops[ue.img];
  const pineShare = Math.round(((ue.pineG ?? 0) / (ue.fabricG ?? 1)) * 100);
  const blend: [string, number, number | undefined, string][] = [
    ["Pine Fiber", pineShare, ue.pineG, "#7a5a36"],
    [ue.partnerLabel ?? "Cotton", 100 - pineShare, ue.partnerG, "#e2cda3"],
  ];
  const pilotFacts = [
    ["Made From", "Pine Needles"],
    ["Process", "Natural Moulding"],
    ["Stage", "In Pilot"],
  ];

  return (
    <details className="ue-details" name="ue-sheet" data-ue-group={group}>
      <summary className={btnClass}>
        <span>{trigger}</span>
        {group === "main" && <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />}
      </summary>
      <div className="ue-modal" role="dialog" aria-label={`${ue.name} unit economics`}>
        <p className="ue-kicker">Unit Economics</p>
        <h3>
          {name}
          {spec && <small>{spec.replace(/^Benchmark: /, "").replace(")", "")}</small>}
        </h3>
        {crop ? (
          <svg className="ue-photo" viewBox={crop.slice(0, 4).join(" ")} aria-hidden="true">
            <image href={ue.img} width={crop[4]} height={crop[5]} />
          </svg>
        ) : (
          <img className="ue-photo" src={ue.img} alt="" />
        )}
        {ue.isPilot ? (
          <dl className="ue-body ue-pilot">
            {pilotFacts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="ue-body">
            <dl className="ue-figures">
              <div>
                <dt>Selling Price</dt>
                <dd>{unitMoney(ue.price ?? 0)}</dd>
              </div>
              <div>
                <dt>Total Cost</dt>
                <dd>{unitMoney(ue.cogs ?? 0)}</dd>
              </div>
              <div className="ue-profit">
                <dt>Profit per Unit &middot; {ue.margin}</dt>
                <dd>{unitMoney(ue.profit ?? 0)}</dd>
              </div>
            </dl>
            <div>
              <h4>Price Breakdown</h4>
              <ul className="ue-rows">
                {split.map(([label, value, color]) => {
                  const share = Math.round((value / (ue.price || 1)) * 100);
                  return (
                    <li key={label}>
                      <span>{label}</span>
                      <div aria-hidden="true">
                        <i style={{ width: `${share}%`, background: color }} />
                      </div>
                      <b>{unitMoney(value)}</b>
                      <small>{share}%</small>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h4>
                Fiber Blend
                <small>Made from {ue.needlesG} g dry needles</small>
              </h4>
              <div className="ue-bar">
                {blend.map(([label, share, grams, color]) => (
                  <p key={label} style={{ width: `${share}%`, background: color }}>
                    <b>{share}%</b>
                    <span>{label}</span>
                    <small>{grams} g</small>
                  </p>
                ))}
              </div>
            </div>
            {ue.note && <p className="ue-note">{ue.note}</p>}
          </div>
        )}
        <StepNav label="Products" names={names} index={index} />
      </div>
    </details>
  );
}

// Card prices are in components/editModel.ts. A product without one is in pilot.
const products = [
  {
    src: "/pine/laptop-et02.png",
    name: "Laptop & Gift Bags",
    unitsSold: "1,500",
    margin: "55–60%",
    ueKey: "laptop",
  },
  {
    src: "/pine/744.png",
    name: "Conference Totes",
    unitsSold: "2,000",
    margin: "60–65%",
    ueKey: "conference",
  },
  {
    src: "/pine/degree.png",
    name: "Degree Folders",
    unitsSold: "1,200",
    margin: "60–65%",
    ueKey: "folder",
  },
  {
    src: "/pine/869.png",
    name: "Nehru Jackets",
    unitsSold: "2",
    margin: "69%",
    ueKey: "jacket",
  },
  {
    src: "/pine/787.png",
    name: "Pine Planters",
    unitsSold: "—",
    margin: "—",
    ueKey: "planter",
  },
  {
    src: "/pine/gift-kit-et01.webp",
    name: "HIM GI Gift Kit",
    unitsSold: "Bulk Orders",
    margin: "53% est.",
    ueKey: "gift",
  },
] as const;

export function Products() {
  const extras = [
    ["Shawls", "shawl"],
    ["Stoles", "stole"],
    ["Himachali Caps", "cap"],
    ["Pahari Lace", "lace"],
  ] as const;
  const shownProducts = products.map((item) => {
    const [low, high] = v.cards[item.ueKey as CardKey] ?? [];
    return { ...item, price: low === undefined ? null : low === high ? [low] : [low, high!] };
  });

  return (
    <Page
      className="product-page"
      section="Our Products"
      title="The Pinetastic"
      accent="Collection"
      source={
        <>
          <Link href="https://www.pinetastic.in/catalog">Catalogue</Link>
          <span>March 2025 – December 2026</span>
        </>
      }
    >
      <CurrencySwitch showRate={false} />
      {["Top Selling Products", "New Additions"].map((label, i) => (
        <section className="product-row" key={label}>
          <h3>{label}</h3>
          <div className="seed-products">
            {shownProducts.slice(i * 3, i * 3 + 3).map((item, k) => (
              <figure key={item.name}>
                <CardPhoto src={item.src} alt={item.name} />
                <figcaption>
                  <div className="pd-info">
                    <b>{item.name}</b>
                    <strong>
                      {item.price === null
                        ? "In Pilot"
                        : item.price.length === 2
                          ? (
                            <>
                              {unitMoney(item.price[0]!)}&ndash;{unitMoney(item.price[1]!)}
                            </>
                          )
                          : unitMoney(item.price[0]!)}
                    </strong>
                    <dl>
                      <div>
                        <dt>Units Sold</dt>
                        <dd>{item.unitsSold}</dd>
                      </div>
                      <div>
                        <dt>Margin</dt>
                        <dd>{item.margin}</dd>
                      </div>
                    </dl>
                  </div>
                </figcaption>
                <UnitEconModal
                  ue={priced(item.ueKey)}
                  trigger="Unit Economics"
                  btnClass="ue-more-btn"
                  group="main"
                  names={products.map((p) => p.name)}
                  index={i * 3 + k}
                />
              </figure>
            ))}
          </div>
        </section>
      ))}
      <div className="photo-zoom" aria-hidden="true" hidden>
        <div />
      </div>
      <div className="more-products">
        <b>Also Available</b>
        <div className="ue-extra-pills">
          {extras.map(([label, ueKey], i) => (
            <UnitEconModal
              key={ueKey}
              ue={priced(ueKey)}
              trigger={label}
              btnClass="ue-pill-btn"
              group="extra"
              names={extras.map(([name]) => name)}
              index={i}
            />
          ))}
        </div>
      </div>
    </Page>
  );
}

// A line break in a name marks where it splits under the logo.
type Customer = { name: string; logo?: string; mark?: string };
const institutions: Customer[] = [
  { name: "Himachal Pradesh\nUniversity", logo: hpuLogo },
  { name: "IIT Mandi Catalyst", logo: iitLogo },
  { name: "Himachal Pradesh\nNational Law University", logo: "/pine/hpnlu.png" },
  { name: "Uttishthati Foundation\nITBI, NIT Hamirpur", logo: nitLogo },
  { name: "HIMUDA", logo: "/pine/himuda.png" },
  {
    name: "HIMCOSTE",
    logo: himLogo,
  },
  {
    name: "Department of Industries\nof Himachal Pradesh",
    logo: "/pine/hp.png",
    mark: "Government of Himachal Pradesh",
  },
  { name: "IIM Sirmaur", logo: "/pine/iim.png" },
  {
    name: "HIPA, Shimla",
    logo: "/pine/hipa.png",
    mark: "Government of Himachal Pradesh",
  },
  { name: "JICA", logo: "/pine/jica.png" },
];

const companies: Customer[] = [
  { name: "Biozenta Lifescience\nPvt. Ltd.", logo: biozenta },
  { name: "Mankind Pharma, Unit III", logo: mankind },
  { name: "Sun Pharma", logo: "/pine/sun.svg" },
  { name: "Modulus Cosmetics\nPvt. Ltd.", logo: "/pine/modulus.webp" },
  {
    name: "Salsan Steels\nPvt. Ltd.",
    logo: "/pine/prabal.png",
    mark: "Prabal, a Salsan Steels brand",
  },
  {
    name: "Sukhjit Agro Industries",
    logo: "/pine/sukhjit.png",
    mark: "The Sukhjit Starch & Chemicals Ltd.",
  },
  { name: "MAHLE ANAND Filter\nSystems Pvt. Ltd.", logo: "/pine/mahle.png", mark: "MAHLE" },
  { name: "Gabriel India Limited", logo: "/pine/Gabriel.png" },
  { name: "Vardhman Ispat Udyog" },
  { name: "APG University,\nShimla", logo: "/pine/apg.png", mark: "Alakh Prakash Goyal Shimla University" },
  { name: "Sardar Patel University,\nMandi", logo: "/pine/spu.png" },
];

/** The customers with a logo that reads well in a small row. */
export const clients = [...institutions, ...companies].filter(({ logo }) => logo && ![himLogo, "/pine/hp.png", "/pine/hipa.png", "/pine/prabal.png", "/pine/sukhjit.png", "/pine/apg.png", "/pine/spu.png", biozenta].includes(logo));
export const clientCount = institutions.length + companies.length;

function ClientList({
  code,
  title,
  clients,
}: {
  code: string;
  title: string;
  clients: Customer[];
}) {
  return (
    <section>
      <h3>
        <strong>{code}</strong>
        {title}
        <span>{clients.length}</span>
      </h3>
      <ul>
        {clients.map(({ name, logo, mark }) => (
          <li key={name} data-client={name.replace("\n", " ")}>
            <div className="client-mark">
              {logo ? (
                <img src={logo} alt={mark ?? ""} />
              ) : (
                <b className="viu" aria-label="Initials">
                  VIU
                </b>
              )}
            </div>
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Customers() {
  return (
    <Page
      className="customer-page"
      section="Our Customers"
      title={clientCount + " Clients in"}
      accent="Himachal Pradesh"
    >
      <div className="seed-customers">
        <ClientList code="B2G" title="Government Departments & Institutions" clients={institutions} />
        <ClientList code="B2B" title="Private Companies, Corporates & Institutes" clients={companies} />
      </div>
    </Page>
  );
}

// Everyone we have an agreement or a partnership with. `page` is the first page of the signed agreement in MouSheet.
type Partner = Customer & { page?: number };
const governmentPartners: Partner[] = [
  { name: "Himachal Pradesh\nUniversity", logo: hpuLogo, page: 0 },
  { name: "CSK Himachal Pradesh\nKrishi Vishvavidyalaya", logo: "/pine/raftaar/csk-logo.webp" },
  { name: "Uttishthati Foundation\nITBI, NIT Hamirpur", logo: nitLogo },
  { name: "Department of Industries\nof Himachal Pradesh", logo: "/pine/hp.png", mark: "Government of Himachal Pradesh" },
  { name: "IIM Sirmaur", logo: "/pine/iim.png" },
  { name: "HIMUDA", logo: "/pine/himuda.png" },
  { name: "HIPA, Shimla", logo: "/pine/hipa.png", mark: "Government of Himachal Pradesh" },
  { name: "Himachal Pradesh\nNational Law University", logo: "/pine/hpnlu.png" },
];
const privatePartners: Partner[] = [
  { name: "APG University,\nShimla", logo: "/pine/apg.png", mark: "Alakh Prakash Goyal Shimla University", page: 5 },
  { name: "Sri Sai University,\nPalampur", logo: "/pine/sri-sai.webp" },
  { name: "Career Point University,\nHamirpur", logo: "/pine/career-point.webp" },
  { name: "Jaypee University (JUIT),\nWaknaghat", logo: "/pine/juit.webp" },
  { name: "Run and Thrive\nPvt. Ltd.", logo: "/pine/run-thrive.webp" },
];

/** A quiet link at the foot of the slide. It opens a full page with every partner, and the signed agreements from there. */
function Partners() {
  return (
    <details className="ue-details pt" data-ue-group="partners">
      <summary className="pt-more">
        <span>MoA and Partnerships</span>
        <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
      </summary>
      <div className="pt-sheet" role="dialog" aria-label="MoA and Partnerships">
        <p className="pt-kicker">MoA and Partnerships</p>
        <h2>
          {governmentPartners.length + privatePartners.length} Partners in <em>Himachal Pradesh</em>
        </h2>
        <div className="seed-customers">
          {([["Government Institutions", governmentPartners], ["Private Institutions", privatePartners]] as const).map(([title, partners]) => (
            <section key={title}>
              <h3>
                {title}
                <span>{partners.length}</span>
              </h3>
              <ul>
                {partners.map(({ name, logo, mark, page }) => (
                  <li key={name} data-client={name.replace("\n", " ")}>
                    <div className="client-mark">
                      <img src={logo} alt={mark ?? ""} />
                    </div>
                    <span>{name}</span>
                    {page !== undefined && (
                      <button type="button" className="pt-view" data-agreement={page}>
                        View MoA <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </details>
  );
}

const events = [
  [catalyst, "IIT Mandi Catalyst", "Custom Conference Bags"],
  [hpu, "Himachal Pradesh University", "Memorandum of Understanding (MoU)"],
  ["/pine/marathon.jpg", "Mashobra Marathon", "Bags for Runners"],
  [festival, "HIM MSME Fest", "Textile Demonstration"],
  ["/pine/nit-certificate.jpg", "NIT Hamirpur", "Uttishthati Foundation · MoA"],
  [showcase, "Pinetastic Exhibition", "Visitors Explore the Collection"],
];

export function Highlights() {
  return (
    <Page
      className="field-page"
      section="Field Highlights"
      title="Pinetastic Across"
      accent="Himachal Pradesh"
      source={
        <div className="field-impact">
          <span>
            <b>6 Tonnes</b> Collected Across 4–5 Hectares
          </span>
          <span>
            <b>₹18,000</b> Paid to Collectors
          </span>
          <span>
            <b>₹1.6 Lakh</b> Paid to Six Women’s Groups
          </span>
          <span className="field-date">Through December 2026</span>
        </div>
      }
    >
      <div className="seed-events">
        {events.map(([src, name, detail]) => (
          <figure key={name}>
            <div className="field-photo">
              <img src={src} alt={detail} />
            </div>
            <figcaption>
              <b>{name}</b>
              <span>{detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <Partners />
      <MouSheet />
    </Page>
  );
}

function Competition() {
  const brands = {
    himgra: { name: "HimGra", logo: "/pine/competitors/himgra.webp", wordmark: true, site: "https://himgra.com" },
    doodlage: { name: "Doodlage", logo: "/pine/competitors/doodlage.png", wordmark: true, site: "https://doodlage.in" },
    hemporio: { name: "Hemporio", logo: "/pine/competitors/hemporio.png", wordmark: true, site: "https://hemporio.in" },
    heelium: { name: "Heelium", logo: "/pine/competitors/heelium.png", wordmark: true, site: "https://heelium.in" },
    ecoright: { name: "EcoRight", logo: "/pine/competitors/ecoright.png", wordmark: true, site: "https://ecoright.com" },
    // PIRUL Handicrafts has no website of its own, so its logo opens a news story about it.
    pirul: { name: "PIRUL", logo: "/pine/competitors/pirul.png", wordmark: false, site: "https://yourstory.com/herstory/2024/04/uttarakhand-startup-pirul-handicrafts-pine-trees-needles-upcycling" },
    ours: { name: "Pinetastic", logo: "/pinetastic.png", wordmark: false, site: "https://www.pinetastic.in" },
  } as const;
  type BrandId = keyof typeof brands;

  // Wordmark logos already spell the name; symbol logos need it beside them.
  const brand = (id: BrandId) => {
    const { name, logo, wordmark, site } = brands[id];
    return (
      <a className={`cp-brand cp-${id}${wordmark ? " cp-wordmark" : ""}`} href={site} target="_blank" rel="noopener noreferrer" title={`Open ${name}`}>
        <img src={logo} alt={wordmark ? name : ""} />
        {!wordmark && <b>{name}</b>}
      </a>
    );
  };

  // Brands selling both wearables and other textiles sit where those circles overlap.
  const areas: { area: string; label?: ReactNode; ids: BrandId[] }[] = [
    { area: "pine", label: "Pine Needles", ids: ["pirul"] },
    {
      area: "wear",
      label: "Wearables",
      ids: ["hemporio"],
    },
    {
      area: "nonwear",
      label: "Non-Wearables",
      ids: ["ecoright"],
    },
    { area: "both", ids: ["himgra", "heelium", "doodlage"] },
  ];

  const work: [BrandId, string, string | null, string | null][] = [
    ["himgra", "Himalayan Grass", "Dresses & Jackets", "Home Textiles"],
    ["doodlage", "Fabric Waste", "Dresses & Saris", "Bags & Home Textiles"],
    ["heelium", "Bamboo", "Socks & Innerwear", "Towels"],
    ["hemporio", "Hemp", "Dresses & Shirts", null],
    ["ecoright", "Cotton & rPET", null, "Bags"],
    ["pirul", "Pine Needles", null, "Home Decor"],
    ["ours", "Pine Needles", "Women’s Clothing", "Bags & Folders"],
  ];

  const core =
    "M210 129.9A145 145 0 0 1 290.8 266.4A145 145 0 0 1 129.2 266.4A145 145 0 0 1 210 129.9Z";

  const swot = [
    ["Strength", "Patented Extraction"],
    ["Weakness", "Seasonal Collection"],
    ["Opportunity", "Annual Supply Contracts"],
    ["Threat", "Lower-Priced Jute Bags"],
  ] as const;

  return (
    <Page
      className="peer-page peer-pro"
      section="Competition"
      title="Where Pinetastic"
      accent="Competes"
      source="Women’s clothing starts in 2027-28. Comparison covers featured product lines only. HimGra garments are made by partner labels. Logos belong to their respective owners."
    >
      <div className="cp-venn">
        <svg viewBox="0 0 420 406" aria-hidden="true">
          <circle className="cp-c-pine" cx="210" cy="146" r="145" />
          <circle className="cp-c-wear" cx="146" cy="260" r="145" />
          <circle className="cp-c-nonwear" cx="274" cy="260" r="145" />
          {/* The exact area shared by all three circles, with a fine gold line inside. */}
          <path className="cp-core" d={core} />
          <path
            className="cp-core-line"
            d={core}
            transform="translate(210 221) scale(.915) translate(-210 -221)"
          />
        </svg>
        {areas.map(({ area, label, ids }) => (
          <div key={area} className={`cp-area cp-a-${area}`}>
            {label && <h3>{label}</h3>}
            <div>
              {ids.map((id) => (
                <span key={id}>{brand(id)}</span>
              ))}
            </div>
          </div>
        ))}
        <a className="cp-us" href={brands.ours.site} target="_blank" rel="noopener noreferrer" title="Open Pinetastic">
          <img src="/pinetastic.png" alt="" />
          <b>Pinetastic</b>
        </a>
      </div>

      <table className="cp-work">
        <thead>
          <tr>
            <th scope="col">BRAND</th>
            <th scope="col">Raw Material</th>
            <th scope="col">Wearables</th>
            <th scope="col">Non-Wearables</th>
          </tr>
        </thead>
        <tbody>
          {work.map(([id, from, ...makes]) => (
            <tr key={id} className={id === "ours" ? "cp-row-us" : undefined}>
              <th scope="row">{brand(id)}</th>
              <td>{from}</td>
              {makes.map((item, i) => (
                <td key={i}>{item ?? <i role="img" aria-label="None" />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="cp-swot">
        {swot.map(([title, point]) => (
          <div key={title} className={`cp-${title.toLowerCase()}`}>
            <i aria-hidden="true">{title[0]}</i>
            <dt>{title}</dt>
            <dd>{point}</dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}

const grantors = ["HIMCOSTE", "Himachal Pradesh University", "C-CAMP, Bengaluru", "CSK HPKV, Palampur", "NIT Hamirpur"];

function amount(inr: number) {
  return (
    <span data-rupees={inr} data-lakh="">
      {inr}
    </span>
  );
}

function Financials() {
  const grants = grantors.map((name, i) => [name, v.won[i]!] as const);
  const total = grants.reduce((sum, [, value]) => sum + value, 0);
  const { scaling, previous, ytd, orderCost, orderRevenue: orderRev } = v;
  const target = plan.thisYear * 100000;
  const nextTarget = plan.target * 100000;
  const growth = (value: number) => (value < previous ? "" : "+") + ((value / previous - 1) * 100).toFixed(1) + "%";
  const orderProfit = orderRev - orderCost;
  const profitShare = (100 * orderProfit) / orderRev;
  // Four bars share this scale. Next year's bar is cut and labelled as not to scale.
  const barH = (value: number) => Math.max(2, Math.round((value / Math.max(target, ytd, previous)) * 206));
  const bars = [
    { year: "FY 2024-25", value: 0, stage: "R&D phase", tone: "past" },
    { year: "FY 2025-26", value: previous, stage: "First sales", tone: "past" },
    {
      year: "FY 2026-27",
      value: ytd,
      stage: "Year to date",
      note: `${((100 * ytd) / target).toFixed(1)}% of target`,
      tone: "now",
    },
    {
      year: "FY 2026-27",
      value: target,
      stage: "This year’s target",
      note: growth(target),
      tone: "target",
    },
    { year: "FY 2027-28", value: nextTarget, stage: "Next year’s target", tone: "next" },
  ];

  const grantColors = ["#0b6b4b", "#3f8d72", "#79b39d", "#a9cdbf", "#d0e3da"];
  const ranked = [...grants].sort((a, b) => b[1] - a[1]);
  const segments = ranked.filter(([, value]) => value > 0).map(([name, value], i) => ({
    name: name === "Himachal Pradesh University" ? "HPU" : name,
    value,
    start: (100 * ranked.slice(0, i).reduce((sum, [, v]) => sum + v, 0)) / total,
    share: (100 * value) / total,
    color: grantColors[i],
  }));

  return (
    <Page
      className="rev-page fm-page"
      section="Financials"
      title="Revenue"
      accent="& Growth"
      source={
        <>
          Eco Thrive Innovations Private Limited. FY 2024-25 and FY 2025-26 sales audited. Other figures:
          management. COGS excludes &#8377;72,552 Pahari lace stock. FY 2027-28 bar is not to scale.
          <br />
          Grants: {amount(scaling)} to the company for scaling, {amount(total - scaling)} to
          founders&rsquo; personal accounts for R&amp;D and patents. Records and certificates
          available.
        </>
      }
    >
      <CurrencySwitch />

      <section className="fm-revenue">
        <h3>Estimated Revenue &middot; FY 2026-27 YTD</h3>
        <strong>{amount(ytd)}</strong>
        <div className="fm-bars">
          {/* The jump from last year's bar to this year's. */}
          <svg viewBox="0 0 600 360" aria-hidden="true" fill="none">
            <path pathLength="1" d="M 180 276 C 180 212, 204 172, 255 172" />
            <path pathLength="1" d="M 247 165 L 256 172 L 247 179" />
          </svg>
          <p>
            <b>{growth(ytd)}</b>
            vs. full FY 2025-26
          </p>
          {bars.map((bar) => (
            <div className={`fm-${bar.tone}`} key={bar.stage}>
              <b>{amount(Math.round(bar.value))}</b>
              {bar.note && <small>{bar.note}</small>}
              <i style={{ height: bar.tone === "next" ? 306 : barH(bar.value) }}>
                {bar.tone === "next" && <u />}
              </i>
            </div>
          ))}
        </div>
        <div className="fm-axis">
          {bars.map((bar) => (
            <span key={bar.stage}>
              {bar.year}
              <small>{bar.stage}</small>
            </span>
          ))}
        </div>
      </section>

      <section className="fm-margin">
        <h3>Average Product Margin</h3>
        <strong>
          <em>&asymp;</em>{v.margin}%
        </strong>
        <div className="fm-split" aria-hidden="true">
          <i style={{ width: `${profitShare}%` }} />
          <i style={{ width: `${100 - profitShare}%` }} />
        </div>
        <div className="fm-parts">
          <span className="fm-profit">
            <b>{amount(orderProfit)}</b>
            <i className="fm-key-profit" />
            Profit on Orders &middot; {profitShare.toFixed(1)}%
          </span>
          <span>
            <b>{amount(orderCost)}</b>
            <i className="fm-key-cost" />
            Product Cost
          </span>
          <span>
            <b>{amount(orderRev)}</b>
            <i className="fm-key-profit" />
            <i className="fm-key-cost" />
            Sold-Order Revenue
          </span>
        </div>
      </section>

      <section className="fm-grants">
        <h3>Government Grants</h3>
        <strong>{amount(total)}</strong>
        <div className="fm-ring">
          <svg viewBox="0 0 200 200" aria-hidden="true" fill="none">
            {segments.map((s) => (
              <circle
                key={s.name}
                cx="100"
                cy="100"
                r="91"
                pathLength="100"
                stroke={s.color}
                strokeWidth="16"
                transform="rotate(-90 100 100)"
                strokeDasharray={`${s.share - 0.9} ${100.9 - s.share}`}
                strokeDashoffset={-s.start}
              />
            ))}
          </svg>
          <p>
            <b>100%</b>
            Non-dilutive
          </p>
        </div>
        <ul>
          {segments.map((s) => (
            <li key={s.name}>
              <i style={{ background: s.color }} />
              <span>{s.name}</span>
              <b>{amount(s.value)}</b>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

function Ring({ parts, label }: { parts: { name: string; color: string; share: number }[]; label: string }) {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label} className="split-ring">
      {parts.map(({ name, color, share: v }, i) => (
        <circle
          key={name}
          cx="100"
          cy="100"
          r="84"
          pathLength="100"
          fill="none"
          transform="rotate(-90 100 100)"
          strokeWidth="23"
          stroke={color}
          strokeDasharray={v - 0.55 + " " + (100 - v + 0.55)}
          strokeDashoffset={-parts.slice(0, i).reduce((s, x) => s + x.share, 0)}
        />
      ))}
      <text x="100" y="100" textAnchor="middle" fontSize="29" fontWeight="600" fill="#2b2018">
        100%
      </text>
      <text x="100" y="121" textAnchor="middle" fontSize="12" fill="#75675a">
        {label}
      </text>
    </svg>
  );
}

// Sales mix in the order of `buyers`: this year to date, then the plan.
const periods = ["2026-27", "2027-28", "2028-29"];
const salesMix = () => periods.map((period, i) => ({ period, mix: v.mix[i]! }));
const buyers = [
  ["B2B", "Companies and Institutes", "#8f3a7b"],
  ["B2C", "Online Buyers", "#d59ac5"],
  ["B2G", "Government", "#f2deec"],
] as const;

const streams = [
  { name: "Bags & Folders", unit: "", price: [150, 900], margin: [55, 65] },
  { name: "Wearables", unit: "", price: [1299, 2499], margin: [55, 60] },
  { name: "Lignin", unit: " a kg", price: [50, 65], margin: [75, 80] },
  { name: "Cellulose", unit: "", price: null, margin: [60, 60] },
] as const;

export function lakhs(value: number, svg = false) {
  const Tag = svg ? "tspan" : "span";
  if (Math.abs(value) < 0.001) return "0";
  return (
    <Tag data-rupees={value * 100000} data-dollars={Math.round(value * planRate)} data-market="">
      {value >= 100 ? `₹${Number((value / 100).toFixed(2))} Cr` : `₹${Number(value.toFixed(2))} L`}
    </Tag>
  );
}

const totalCost = (sales: number) => plan.fixed + sales * (1 - plan.contribution);

/** Sales against total costs. */
function BreakEvenChart() {
  // The next year fills the chart: 440 px wide and 232.5 px high.
  const [w, h, left, base, sx, sy] = [540, 316, 70, 270, 440 / plan.target, 232.5 / plan.target];
  const x = (sales: number) => left + sales * sx;
  const y = (money: number) => base - money * sy;
  const { breakEven: even, target: end, fixed } = plan;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Sales pass total costs at the break-even point">
                <path d={`M${x(0)} ${y(0)} V${y(fixed)} H${x(end)} V${y(0)}Z`} fill="#fae8f4" />
          <path d={`M${x(0)} ${y(fixed)} L${x(end)} ${y(totalCost(end))} V${y(fixed)}Z`} fill="#fdf5e8" />
          {[fixed, even, end].map((tick) => (
            <g key={tick}>
              <path d={`M${left} ${y(tick)} H${w - 14}`} stroke="#e4dccf" />
              <text x={left - 10} y={y(tick) + 4} textAnchor="end" fontSize="12.5" fill="#79546f">
                {lakhs(tick, true)}
              </text>
            </g>
          ))}
      <path d={`M${x(even)} ${y(even)} L${x(end)} ${y(end)} V${y(totalCost(end))}Z`} fill="#efbfe0" />
      <path d={`M${left} ${base} H${w - 14}`} stroke="#cfaac4" />
      <path d={`M${x(even)} ${base} V${y(even)}`} stroke="#a51f86" strokeDasharray="4 4" />
      <path d={`M${x(0)} ${y(fixed)} L${x(end)} ${y(totalCost(end))}`} stroke="#b9822b" strokeWidth="2.5" />
      <path d={`M${x(0)} ${base} L${x(end)} ${y(end)}`} stroke="#a51f86" strokeWidth="3" />
      <circle cx={x(even)} cy={y(even)} r="6.5" fill="#fff" stroke="#7a1263" strokeWidth="3.5" />
      <g fontSize={14} fontWeight="600">
        <text x={x(end * 0.82)} y={y(end * 0.82) - 12} textAnchor="end" fill="#8f1874">
          Sales
        </text>
        <text x={x(end * 0.12)} y={y(totalCost(end * 0.12)) - 20} fill="#8a5d16">
          Costs
        </text>
                    <text x={x(even) + 14} y={y(even) + 24} fill="#3a0d31">
              Costs of the Year Covered
            </text>
            <text x={x(end) - 8} y={y(end * 0.832)} textAnchor="end" fill="#7a1263">
              Profit
            </text>
            <text x={x(end) - 10} y={y(end * 0.072)} textAnchor="end" fontWeight="500" fill="#79546f">
              Fixed Costs
            </text>
            <text x={x(end) - 10} y={y(end * 0.312)} textAnchor="end" fontWeight="500" fill="#8a5d16">
              Variable Costs
            </text>
            <g fontSize="12.5" fontWeight="500" fill="#79546f" textAnchor="middle">
              <text x={x(plan.thisYear)} y={base + 20}>
                2026-27 {lakhs(plan.thisYear, true)}
              </text>
              <text x={x(even)} y={base + 20}>
                {lakhs(even, true)}
              </text>
              <text x={x(end) - 32} y={base + 20}>
                2027-28 {lakhs(end, true)}
              </text>
              <text x={x(end / 2)} y={base + 41}>
                Yearly Sales
              </text>
            </g>
      </g>
    </svg>
  );
}

function MixChart() {
  return (
    <svg viewBox="0 0 344 200" role="img" aria-label="Share of sales by buyer, 2026-27 to 2028-29">
      {salesMix().map(({ period, mix }, c) => (
        <g key={period} textAnchor="middle" fontSize="13">
          {mix.map((share, i) => {
            if (!share) return null;
            const below = mix.slice(0, i).reduce((sum, part) => sum + part, 0);
            return (
              <g key={i}>
                <rect
                  x={6 + c * 78}
                  y={172 - (below + share) * 1.62}
                  width="58"
                  height={share * 1.62 - 2}
                  fill={buyers[i]![2]}
                />
                <text
                  x={35 + c * 78}
                  y={172 - (below + share / 2) * 1.62 + 3.5}
                  fontWeight="600"
                  fill={i ? "#3a0d31" : "#fff"}
                >
                  {share}%
                </text>
              </g>
            );
          })}
          <text x={35 + c * 78} y="191" fill="#79546f">
            {period}
          </text>
        </g>
      ))}
      {[...buyers].reverse().map(([name, , color], i) => (
        <g key={name} fontSize="13" fill="#3a0d31">
          <rect x="244" y={30 + i * 30} width="11" height="11" fill={color} />
          <text x="262" y={40 + i * 30}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function MarginChart() {
  const x = (percent: number) => 104 + percent * 1.9;
  return (
    <svg viewBox="0 0 344 200" role="img" aria-label="Gross margin by revenue stream">
      {[0, 50, 100].map((tick) => (
        <g key={tick}>
          <path d={`M${x(tick)} 8 V172`} stroke={tick ? "#e4dccf" : "#cfaac4"} />
          <text x={x(tick)} y="191" textAnchor="middle" fontSize="13" fill="#79546f">
            {tick}%
          </text>
        </g>
      ))}
      {streams.map(({ name, price, unit, margin: [low, high] }, i) => (
        <g key={name} fontSize="13">
          <text x="94" y={28 + i * 41} textAnchor="end" fill="#3a0d31">
            {name}
          </text>
          {price && (
            <text x="94" y={43 + i * 41} textAnchor="end" fontSize="11" fill="#79546f">
              {unitMoney(price[0], true)}&ndash;{unitMoney(price[1], true)}
              {unit && "/kg"}
            </text>
          )}
          <rect x={x(0)} y={19 + i * 41} width={low * 1.9} height="22" fill={i < 2 ? "#a51f86" : "#dd86c6"} />
          <rect x={x(low)} y={19 + i * 41} width={(high - low) * 1.9} height="22" fill="#efbfe0" />
          <text
            x={x(low) - 7}
            y={34.5 + i * 41}
            textAnchor="end"
            fontWeight="600"
            fill={i < 2 ? "#fff" : "#3a0d31"}
          >
            {low === high ? `${low}%+` : `${low}–${high}%`}
          </text>
        </g>
      ))}
    </svg>
  );
}

const times = (value: number) => `${Number(value.toFixed(1))}x`;

/** The same number in either currency: these are parts of every 100 earned. */
function ofHundred(value: number) {
  return (
    <span data-rupees={value} data-dollars={value}>
      ${value}
    </span>
  );
}

// Our own engraved note: light paper for costs and a pink one for what is left.
// Files in public/ are cached by name, so a changed note needs a new name.
const notes = { cost: "/pine/note-cost-aad30f96.svg", back: "/pine/note-back-72be50ec.svg" };

/**
 * Every 100 earned in 2027-28 as one bank note: who pays it stands above, where it goes is marked below, piece by piece.
 * Every cost is taken off, so the last piece is the real sum that pays the round back.
 */
export function HundredNote({ paysBack = true, wide = 544, income }: { paysBack?: boolean; wide?: number; income?: boolean }) {
  const { year, sales, making, back, ours, mix } = uses(v)[0]!;
  const share = (value: number) => Math.round((100 * value) / sales);
  const cost = share(making), left = Math.max(0, share(back + ours));
  const parts = [
    { name: "Product Cost", value: cost },
    { name: "Team, Marketing, Tax", value: 100 - cost - left },
    { name: paysBack ? "Investment Paid Back" : income ? "Net Profit" : "Our Net Profit", value: left, last: true },
  ].filter(({ value }) => value > 0);
  // The note is `wide` px wide, with a 6 px cut between its pieces.
  const width = (percent: number) => (percent * (wide - 6 * (parts.length - 1))) / 100;
  return (
    <section className="hn">
      <h3>
        Every {ofHundred(100)} <em>in {year}</em>
        {income ? <small className="hn-says">Who Pays Us</small> : <small>
          From
          {buyers.map(([type], i) => mix[i]! > 0 && (
            <span key={type}>
              {type} <b>{ofHundred(mix[i]!)}</b>
            </span>
          ))}
        </small>}
      </h3>
      {income && (
        <ul className="hn-from">
          {buyers.map(([type], i) => mix[i]! > 0 && (
            <li key={type} style={{ flexGrow: mix[i] }}>
              {["Companies", "Online", "Government"][i]} <b>{ofHundred(mix[i]!)}</b>
            </li>
          ))}
        </ul>
      )}
      <ul className="hn-note">
        {parts.map(({ name, value, last }, i) => (
          <li key={name} data-last={last} style={{ width: width(value) }}>
            <div>
              <img src={last ? notes.back : notes.cost} alt="" decoding="sync" style={{ width: width(100), left: -width(parts.slice(0, i).reduce((sum, part) => sum + part.value, 0)) }} />
              <b>{ofHundred(value)}</b>
            </div>
            <span>{name}</span>
          </li>
        ))}
      </ul>
      {income && <small className="hn-says">Where It Goes</small>}
      <p style={{ width: wide - width(cost) - 6 }}>
        Product Profit <b>{ofHundred(100 - cost)}</b>
      </p>
    </section>
  );
}

/** The three years after that. */
export function NextYears() {
  const years = laterYears(v);
  const rows = [
    ["Revenue", "sales"],
    [`Product Profit (${v.margin}%)`, "gross"],
    ["Net Profit", "net"],
  ] as const;
  return (
    <table className="hn-years">
      <thead>
        <tr>
          <th scope="col">Next Three Years</th>
          {years.map(({ year }) => (
            <th scope="col" key={year}>{year}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, key]) => (
          <tr key={key}>
            <th scope="row">{name}</th>
            {years.map((year) => (
              <td key={year.year}>{lakhs(year[key], true)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Graded plum shades, deepest first: the main one, the second and the palest.
const shades = [
  ["#6d1a5e", "#b3549a"],
  ["#c57fb2", "#dfaed0"],
  ["#ead2e2", "#f3e3ed"],
] as const;
const graded = (i: 0 | 1 | 2) => `linear-gradient(to top, ${shades[i][0]}, ${shades[i][1]})`;

/** Who buys, year by year. Every column is the whole year; the key stands beside them in the same order. */
function BuyerMix() {
  const years = salesMix();
  return (
    <section className="bm-part">
      <h3>
        Revenue <em>Channels</em>
      </h3>
      <p className="bm-says">Who Buys from Us</p>
      <ol className="bm-buyers">
        {years.map(({ period, mix }) => (
          <li key={period}>
            <div className="bm-bar">
              {buyers.map(([type], i) => mix[i]! > 0 && (
                <span key={type} style={{ flexGrow: mix[i], background: graded(i as 0 | 1 | 2), color: i ? "#4a1c40" : "#fff" }}>
                  {mix[i]}%
                </span>
              ))}
            </div>
            <h4>{period}</h4>
          </li>
        ))}
      </ol>
      <ul className="bm-key">
        {[...buyers].reverse().map(([type, name], i) => (
          <li key={type}>
            <i style={{ background: graded((2 - i) as 0 | 1 | 2) }} />
            <b>{type}</b>
            {name.split(" and ")[0]}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One measure over three years, drawn to scale, with a word or two under each year. */
function YearBars({ steps, shade }: { steps: { year: string; value: number; push?: React.ReactNode; notes: string[] }[]; shade: 0 | 1 }) {
  const peak = Math.max(...steps.map(({ value }) => value));
  return (
    <ol className="bm-steps-up">
      {steps.map(({ year, value, push, notes }) => (
        <li key={year}>
          <div className="bm-plot">
            {push && <small>{push}</small>}
            <strong>{lakhs(value)}</strong>
            <i className="bm-bar" style={{ height: Math.max(3, (value / peak) * 88), background: graded(shade) }} />
          </div>
          <h4>{year}</h4>
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </li>
      ))}
    </ol>
  );
}

function GrowthSteps() {
  return (
    <section className="bm-part">
      <h3>
        Revenue <em>Growth</em>
      </h3>
      <p className="bm-says">Total Sales Each Year</p>
      <YearBars
        shade={0}
        steps={[
          { year: "2026-27", value: plan.thisYear, notes: ["Non-Wearables", "Only in Himachal"] },
          { year: "2027-28", value: plan.target, push: <><b>{v.grant ? times(plan.target / plan.thisYear) : <Raised round />}</b>{v.grant ? "Growth" : v.stage}</>, notes: ["+ Wearables", "All India, Online"] },
          { year: "2028-29", value: plan.nextTarget, push: <><b>{times(plan.nextTarget / plan.target)}</b>Growth</>, notes: ["+ Co-Products", "Expanding Globally"] },
        ]}
      />
    </section>
  );
}

function YearsAhead() {
  return (
    <section className="bm-part">
      <h3>
        Net <em>Profit</em>
      </h3>
      <p className="bm-says">What Is Left After All Costs and Tax</p>
      <YearBars shade={1} steps={forecast(v).map(({ year, sales, net }) => ({ year, value: net, notes: [`${Math.round((100 * net) / sales)}% of Revenue`] }))} />
    </section>
  );
}

// What each step adds.
const growth = [
  ["Market", "Himachal", "India, Global", "+ Countries"],
  ["Products", "Non-Wearables", "+ Wearables", "+ Cellulose"],
  ["Channel", "Offline", "+ Online", "+ Brands"],
] as const;
/** Sales and what is left of them, side by side for each of the three years. */
function ForecastChart() {
  const years = forecast(v);
  const peak = Math.max(...years.map(({ sales }) => sales));
  const tall = (value: number) => Math.max(2, (Math.max(0, value) / peak) * 290);
  return (
    <svg viewBox="0 0 400 420" role="img" aria-label="Sales and net profit of each year">
      {years.map(({ year, sales, net }, i) => (
        <g key={year} textAnchor="middle" fontSize="14.5" fontWeight="600">
          {([[sales, "#a51f86", "#8f1874"], [net, "#2e8b5c", "#17633d"]] as const).map(([value, fill, ink], k) => (
            <g key={fill}>
              <rect x={12 + i * 134 + k * 57} y={372 - tall(value)} width="50" height={tall(value)} fill={fill} />
              <text x={37 + i * 134 + k * 57} y={364 - tall(value)} fill={ink}>
                {lakhs(value, true)}
              </text>
            </g>
          ))}
          <text x={65 + i * 134} y="396" fontSize="15" fill="#3a0d31">
            {year}
          </text>
        </g>
      ))}
      <path d="M0 372.5 H400" stroke="#cfaac4" />
      <g fontSize="14" fill="#3a0d31">
        <rect x="12" y="14" width="12" height="12" fill="#a51f86" />
        <text x="31" y="25">Sales</text>
        <rect x="88" y="14" width="12" height="12" fill="#2e8b5c" />
        <text x="107" y="25">Net Profit</text>
      </g>
    </svg>
  );
}

/** The round is spent first and then earned back by profit, month by month over two years. */
function PaybackChart() {
  const list = months(v).slice(0, 24);
  const points = [-invested(v), ...list.map((month) => month.after)];
  const [low, high] = [Math.min(...points), Math.max(...points, 1)];
  const x = (month: number) => 74 + month * 19.4;
  const y = (value: number) => 24 + ((high - value) / (high - low)) * 236;
  const line = points.map((value, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join(" ");
  const { afterTax: even } = milestones(v);
  const cross = even && even <= 24 ? even - 1 + points[even - 1]! / (points[even - 1]! - points[even]!) : null;
  return (
    <svg viewBox="0 0 560 316" role="img" aria-label="Money still to be earned back, month by month">
      {cross !== null && (
        <>
          <path d={`M${x(0)} ${y(0)} ${line.slice(1, line.indexOf(`L${x(even!).toFixed(1)} `)).replace(/^/, "L")} L${x(cross)} ${y(0)} Z`} fill="#fdf0dc" />
          <path d={`M${x(cross)} ${y(0)} ${line.slice(line.indexOf(`L${x(even!).toFixed(1)} `))} L${x(24)} ${y(0)} Z`} fill="#dff0e6" />
        </>
      )}
      <g fontSize="12.5" fill="#79546f" textAnchor="end">
        <text x="64" y={y(high) + 4}>{lakhs(high, true)}</text>
        <text x="64" y={y(0) + 4}>0</text>
        <text x="64" y={y(points[0]!) + 4}>&minus;<Raised svg round /></text>
      </g>
      <path d={`M${x(0)} ${y(0)} H${x(24)}`} stroke="#cfaac4" />
      <path d={line} fill="none" stroke="#a51f86" strokeWidth="3" strokeLinejoin="round" />
      {cross !== null && (
        <>
          <circle cx={x(cross)} cy={y(0)} r="6.5" fill="#fff" stroke="#7a1263" strokeWidth="3.5" />
          <text x={x(cross) - 12} y={y(0) - 14} textAnchor="end" fontSize="14" fontWeight="600" fill="#3a0d31">
            Break-Even, Month {even}
          </text>
        </>
      )}
      <g fontSize="12.5" fontWeight="500" fill="#79546f" textAnchor="middle">
        {[6, 12, 18, 24].map((month) => (
          <text key={month} x={x(month)} y="284">
            {month}
          </text>
        ))}
        <text x={x(0)} y="284">Start</text>
        <text x={x(12)} y="305">Months After Funding</text>
      </g>
    </svg>
  );
}

const modelPages = ["3-Year Forecast", "Costs and Tax", "Break-Even", "Growth and Margins"] as const;
const monthOf = (month: number | null) => (month ? `Month ${month}` : "After Month 36");
const taxPercent = Number((incomeTax * 100).toFixed(2));

function ModelSheet({ index, children }: { index: number; children: ReactNode }) {
  return (
    <details className="ue-details" data-ue-group="model">
      <summary className="bm-more">
        <span>{modelPages[index]}</span>
        <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
      </summary>
      <div className="bm-sheet" role="dialog" aria-label={modelPages[index]}>
        <p className="ue-kicker">Business Model</p>
        <h3>{modelPages[index]}</h3>
        {children}
        <StepNav label="Business model pages" names={modelPages} index={index} />
      </div>
    </details>
  );
}

function Business() {
  const years = forecast(v);
  type Year = (typeof years)[number];
  const cell = (value: number) => (value < 0 ? <>({lakhs(-value)})</> : lakhs(value));
  const rows: { label: ReactNode; value: (year: Year) => number; kind?: string }[] = [
    ...buyers.map(([type, name], i) => ({
      label: <>{type} <small>{name}</small></>,
      value: ({ sales, mix }: Year) => (sales * mix[i]!) / 100,
    })),
    { label: "Total Sales", value: (y) => y.sales, kind: "bm-total" },
    { label: "Making, Delivery, Commissions", value: (y) => -y.making },
    { label: "Product Profit", value: (y) => y.gross, kind: "bm-total" },
    { label: "Team, Rent and Marketing", value: (y) => -y.fixed },
    { label: "Profit Before Tax", value: (y) => y.profit, kind: "bm-total" },
    { label: "Income Tax", value: (y) => -y.tax },
    { label: "Net Profit", value: (y) => y.net, kind: "bm-profit" },
  ];
  // Each step takes a part of what the customer pays; the bars show what is left after it.
  const [first, second] = [years[0]!, years[1]!];
  const steps: { label: string; means: string; value: (year: Year) => number; left: (year: Year) => number; kind?: string }[] = [
    { label: "Customers Pay", means: `The full bill, with ${gst}% GST`, value: (y) => y.sales + y.gst, left: () => 0, kind: "bm-total" },
    { label: "GST", means: "Handed to the government", value: (y) => -y.gst, left: (y) => y.sales },
    { label: "Our Sales", means: buyers.map(([type], i) => `${type} ${first.mix[i]}%`).join(", "), value: (y) => y.sales, left: () => 0, kind: "bm-total" },
    { label: "Making and Delivery", means: "Fiber, weaving, stitching, packing, commissions", value: (y) => -y.making, left: (y) => y.gross },
    { label: "Product Profit", means: `${v.margin}%, the average of our products`, value: (y) => y.gross, left: () => 0, kind: "bm-total" },
    { label: "Team, Rent, Marketing", means: "Paid every month, even with few sales", value: (y) => -y.fixed, left: (y) => Math.max(0, y.profit) },
    { label: "Profit Before Tax", means: "What the year has earned", value: (y) => y.profit, left: () => 0, kind: "bm-total" },
    { label: "Income Tax", means: `${taxPercent}% of this profit`, value: (y) => -y.tax, left: (y) => Math.max(0, y.net) },
    { label: "Net Profit", means: "Stays in the company", value: (y) => y.net, left: () => 0, kind: "bm-profit" },
  ];
  const { profit, even, afterTax } = milestones(v);
  return (
    <Page
      className="bm-page"
      section="How We Work"
      title="Business"
      accent="Model"
    >
      <CurrencySwitch showRate={false} />
      <div className="bm-parts">
        <HundredNote wide={528} income paysBack={false} />
        <BuyerMix />
        <GrowthSteps />
        <YearsAhead />
      </div>
      <nav className="bm-tabs" aria-label="Business model pages">
        <ModelSheet index={0}>
          <div className="bm-forecast">
            <table>
              <thead>
                <tr>
                  <th scope="col">Yearly Plan</th>
                  {years.map(({ year }) => (
                    <th scope="col" key={year}>{year}</th>
                  ))}
                  <th scope="col">Share</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ label, value, kind }, i) => (
                  <tr key={i} className={kind}>
                    <th scope="row">{label}</th>
                    {years.map((year) => (
                      <td key={year.year} className={value(year) < 0 ? "bm-minus" : undefined}>{cell(value(year))}</td>
                    ))}
                    <td>{Number(Math.abs((value(first) / first.sales) * 100).toFixed(1))}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">GST <small>Paid by customers, passed on</small></th>
                  {years.map((year) => (
                    <td key={year.year}>{lakhs(year.gst)}</td>
                  ))}
                  <td>{gst}%</td>
                </tr>
              </tfoot>
            </table>
            <figure>
              <figcaption>Sales and Net Profit</figcaption>
              <ForecastChart />
            </figure>
          </div>
          <p className="bm-small">Planned figures, rounded. Share is of 2027-28 sales. Income tax at {taxPercent}% of profit. GST is added to the bill, so it is not our income.</p>
        </ModelSheet>
        <ModelSheet index={1}>
          <table className="bm-steps">
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">What It Means</th>
                <th scope="col">Share of the Bill, 2027-28</th>
                <th scope="col">2027-28</th>
                <th scope="col">2028-29</th>
              </tr>
            </thead>
            <tbody>
              {steps.map(({ label, means, value, left, kind }) => {
                const bill = first.sales + first.gst;
                return (
                  <tr key={label} className={kind}>
                    <th scope="row">{label}</th>
                    <td>{means}</td>
                    <td>
                      <i
                        style={{
                          left: `${(100 * left(first)) / bill}%`,
                          width: `${(100 * Math.abs(value(first))) / bill}%`,
                          background: value(first) < 0 ? "#e9b25f" : kind === "bm-profit" ? "#2e8b5c" : "#c469ac",
                        }}
                      />
                    </td>
                    {[first, second].map((year) => (
                      <td key={year.year} className={value(year) < 0 ? "bm-minus" : undefined}>{cell(value(year))}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ModelSheet>
        <ModelSheet index={2}>
          <dl className="bm-when">
            <div>
              <dt>Profit Starts</dt>
              <dd>{monthOf(profit)}</dd>
              <dd>Sales cover the costs of the month</dd>
            </div>
            <div>
              <dt>Before Income Tax</dt>
              <dd>{monthOf(even)}</dd>
              <dd>Profit has earned back the <Raised round /></dd>
            </div>
            <div>
              <dt>Break-Even</dt>
              <dd>{monthOf(afterTax)}</dd>
              <dd>The <Raised round /> is back with tax paid</dd>
            </div>
          </dl>
          <div className="bm-pair">
            <figure>
              <figcaption>Earning Back the Investment</figcaption>
              <PaybackChart />
            </figure>
            <figure>
              <figcaption>Yearly Sales Against Costs</figcaption>
              <BreakEvenChart />
            </figure>
          </div>
        </ModelSheet>
        <ModelSheet index={3}>
          <table className="bm-drivers">
            <thead>
              <tr>
                <th scope="col">What Changes</th>
                <th scope="col">2026-27</th>
                <th scope="col">2027-28</th>
                <th scope="col">2028-29</th>
              </tr>
            </thead>
            <tbody>
              {growth.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((text) => (
                    <td key={text}>{text}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Sales</th>
                <td>{lakhs(plan.thisYear)}</td>
                <td>{lakhs(plan.target)}</td>
                <td>{lakhs(plan.nextTarget)}</td>
              </tr>
            </tbody>
          </table>
          <div className="bm-pair">
            <figure>
              <figcaption>Share of Sales by Buyer</figcaption>
              <MixChart />
            </figure>
            <figure>
              <figcaption>Product Margin by Revenue Stream</figcaption>
              <MarginChart />
            </figure>
          </div>
        </ModelSheet>
      </nav>
    </Page>
  );
}

// The nine planned heads, in rupees of the first plan. They set how each of the five default groups is divided.
const fundGroups = [
  ["Making the Product", "#8f2440"],
  ["Marketing and Sales", "#d98f92"],
  ["Team", "#5c2230"],
  ["Tech and Legal", "#bba5a4"],
  ["Safety Reserve", "#f0d3cd"],
] as const;
const fundHeads: [group: number, head: string, inr: number, covers: string, inShort: string][] = [
  [0, "Product R&D and Fiber Development", 3500000, "Fiber extraction and softening, pilot equipment, prototypes, lab tests, patents and trademarks", "Fiber R&D, pilot equipment, lab tests, patents"],
  [0, "Manufacturing and First Inventory", 5500000, "Machinery, lease, contract spinning and weaving, first 3,000–4,000 units, eco packaging, quality control", "Machinery, first 3–4k units, packaging, QC"],
  [0, "Pine Needle Supply Chain", 1300000, "Village collection hubs, training for women’s self-help groups, raw material advances, transport", "Village hubs, women’s group training, transport"],
  [1, "Brand and Marketing", 5000000, "Brand identity, content and film, digital ads, influencers, launch and PR, pop-ups, free samples", "Brand film, digital ads, influencers, pop-ups"],
  [1, "Sales and Distribution", 2500000, "Online marketplaces, retail tie-ups, corporate and B2B sales, delivery and returns", "Marketplaces, retail, B2B, delivery, returns"],
  [2, "Team and Salaries", 3500000, "Textile technologist, design lead, 2 unit staff, statutory costs", "2 key hires and 2 unit staff, 12 months"],
  [3, "Technology and Operations", 1200000, "Online store, inventory software, QR traceability, office setup", "Online store, inventory, QR tracing, office"],
  [3, "Legal and Certifications", 1000000, "Legal and accounting retainers, carbon footprint study, licenses", "Legal, accounting, carbon study, licenses"],
  [4, "Contingency Reserve", 1500000, "R&D delays, raw material price swings, extra stock, unplanned costs", "R&D delays, price swings, extra stock"],
];

/** An amount of the round. Dollars and rupees follow the switch on the slide; any other currency stays as entered. */
export function Raised({ share = 1, round = false, svg = false, lakh = false }: { share?: number; round?: boolean; svg?: boolean; lakh?: boolean }) {
  const Tag = svg ? "tspan" : "span";
  const value = Math.round(v.amount * share * 100) / 100;
  const inRupees = v.currency === "INR", inDollars = v.currency === "USD";
  const text = round
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: v.currency, notation: "compact", maximumFractionDigits: 2 }).format(value)
    : money(value, v.currency);
  if (!inDollars && !inRupees) return <Tag>{text}</Tag>;
  return (
    <Tag
      data-rupees={inDollars ? "" : value}
      data-dollars={inDollars ? value : undefined}
      // A round entered in rupees opens in rupees.
      data-own={inRupees ? "INR" : undefined}
      data-round={round ? "" : undefined}
      data-lakh={lakh ? "" : undefined}
    >
      {text}
    </Tag>
  );
}

// The first five tones belong to the groups of the plan, the rest to allocations added in the editor.
const fundTones = [...fundGroups.map(([, tone]) => tone), "#b5566a", "#8a6f70", "#e3b0ab", "#73404c", "#cbbab6"];
// What the usual heads of a grant pay for.
const grantCovers: Record<string, string> = {
  "Fiber R&D and Samples": "Fiber extraction and softening, fabric samples",
  "Machinery and Equipment": "Fiber extraction and softening machines",
  "Raw Materials": "Pine needles, cotton for blending, supplies",
  "Lab Testing": "Strength, skin safety, color and wash tests",
  "Patents and IPR": "Patent filing, trademarks, renewals",
  "Travel and Events": "Lab visits, exhibitions, buyer meetings",
  "Contingency": "Price swings, repeat tests, delays",
  "Marketing and Sales": "Online store, exhibitions, brand content",
  "Village Collection and Training": "Collection hubs, women’s group training",
  "Building and Electrical Work": "Unit space, power and safety work",
  "Mentors and Support Team": "Technical mentors, project staff",
  "Travel and Overheads": "Lab visits, office and account costs",
  "Team Salaries": "Textile technologist and lab staff",
};
type FundRow = { head: string; share: number; covers: string; inShort: string; start: number; color: string; subtotal: boolean; whole?: boolean };
/** Table rows. A group of the plan opens with a subtotal and keeps the proportions of its heads. `start` is the running total. */
function fundRows(): FundRow[] {
  let start = 0;
  return (v.grant ? v.grantFunds : v.equityFunds).flatMap(({ label, pct }, i): FundRow[] => {
    const from = start, color = fundTones[i]!;
    start += pct;
    const group = v.grant ? -1 : fundGroups.findIndex(([name]) => name === label);
    const heads = fundHeads.filter(([g]) => g === group);
    const whole = heads.reduce((sum, [, , inr]) => sum + inr, 0);
    if (heads.length < 2) {
      const [, head = label, , covers = "", inShort = grantCovers[label] ?? ""] = heads[0] ?? [];
      return [{ head, share: pct, covers, inShort, start: from, color, subtotal: false, whole: !v.grant }];
    }
    let at = from;
    const rows = heads.map(([, head, inr, covers, inShort]) => {
      const share = (pct * inr) / whole;
      at += share;
      return { head, share, covers, inShort, start: at - share, color, subtotal: false };
    });
    return [{ head: label, share: pct, covers: "", inShort: "", start: from, color, subtotal: true }, ...rows];
  });
}
const oneDecimal = (n: number) => Number(n.toFixed(1));

function Ask() {
  const funds = v.grant ? v.grantFunds : v.equityFunds;
  const groups = funds.map(({ label, pct }, i) => ({ name: label, color: fundTones[i]!, share: pct }));
  const rows = fundRows();
  const source = v.grant ? v.grantSource : v.equitySource;
  // More than five rows sit closer together, so the milestone below keeps its place.
  const tight = groups.length > 5 ? { fontSize: groups.length > 7 ? 14.5 : 16.5, lineHeight: `${205 / groups.length}px` } : undefined;
  return (
    <section className="seed-page round-page">
      <div className="seed-ask">
        <section className="ak-hero">
          <div className="ak-orbits">
            <i />
            <i />
            <i />
          </div>
          <div className="ak-frame" />

          <div className="ak-kicker ak-in" style={{ animationDelay: ".1s" }}>
            The Ask
          </div>

          <div className="ak-core">
            <div className="ak-raise ak-in" style={{ animationDelay: ".3s" }}>
              We Are Raising
            </div>
            <div
              className="ak-amount ak-in"
              style={{ animationDelay: ".45s" }}
            >
              <Raised round />
            </div>
            <div className="ak-rule" />
            <div className="ak-round ak-in" style={{ animationDelay: "1.8s" }}>
              {v.stage} Round
            </div>
          </div>

          <div className="ak-terms ak-in" style={{ animationDelay: "2.1s" }}>
            <div>
              <span>{v.grant ? "Funding Type" : "Equity"}</span>
              <b>{v.grant ? kindOf(v.scheme) : `${v.equity}%`}</b>
            </div>
            <div>
              <span>Raising From</span>
              <b style={source.length > 12 ? { fontSize: source.length > 21 ? 15 : 18, lineHeight: 1.2 } : undefined}>{source}</b>
            </div>
          </div>
        </section>

        <section className="seed-uses">
          <h3>Use of Funds</h3>
          <Ring parts={groups} label="Allocation" />
          {groups.map(({ name, color, share }) => (
            <div key={name} style={tight}>
              <i style={{ background: color }} />
              <p style={tight}>{name}</p>
              <Raised share={share / 100} />
              <b>{share}%</b>
            </div>
          ))}
          <aside className="ak-goal ak-in" style={{ animationDelay: "2.5s" }}>
            <span>Milestone</span>
            <p style={v.milestone.length > 24 ? { fontSize: v.milestone.length > 50 ? 13.5 : 15.5, lineHeight: v.milestone.length > 50 ? "17px" : "20px", textAlign: "left" } : { whiteSpace: "nowrap" }}>{v.milestone}</p>
          </aside>
        </section>
      </div>
      {(v.currency === "USD" || v.currency === "INR") && <CurrencySwitch />}
      <details className="ue-details" data-ue-group="funds">
        <summary className="ask-more">
          <span>View Full Breakdown</span>
          <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" />
        </summary>
        <div className="ask-sheet" role="dialog" aria-label="Full breakdown of funds">
          <p className="ue-kicker">Use of Funds</p>
          <h3>Full Breakdown</h3>
          <table>
            <thead>
              <tr>
                <th scope="col" aria-label="Row" />
                <th scope="col">Cost Head</th>
                <th scope="col">What It Pays For</th>
                <th scope="col">Running Total</th>
                <th scope="col">Amount</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, n) => (
                <tr key={row.head} className={row.subtotal ? "ask-sub" : row.whole ? "ask-only" : undefined}>
                  <td>{n + 1}</td>
                  <th scope="row">{row.head}</th>
                  <td title={row.covers || undefined}>{row.inShort}</td>
                  <td>
                    <i
                      style={{
                        left: `${oneDecimal(row.start)}%`,
                        width: `${oneDecimal(row.share)}%`,
                        background: row.color,
                      }}
                    />
                  </td>
                  <td>
                    <Raised lakh share={row.share / 100} />
                  </td>
                  <td>{oneDecimal(row.share)}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>{rows.length + 1}</td>
                <th scope="row">Total Raise</th>
                <td />
                <td>
                  <i style={{ left: 0, width: "100%", background: "#4a0f20" }} />
                </td>
                <td>
                  <Raised lakh />
                </td>
                <td>{totalPercent(funds)}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </details>
    </section>
  );
}

export const markup = (element: ReactElement) => renderToStaticMarkup(element).replace(/<link rel="preload"[^>]*>/g, "");

/** Draws the deck. Without figures it is the published one. */
export function pitchSlides(values: Values = defaults) {
  v = values;
  if (values.preset === "raftaar") return raftaarSlides(values);
  plan = planOf(v);
  const pages: Array<[string, ReactElement | null]> = [
    ["The Intro", <Intro lead={v.lead} tagline={v.tagline} bold={v.taglineBold} />],
    ["Problem Statement", null],
    ["Proposed Solution", <Solution />],
    ["Why This?", <WhyPine />],
    ["Market Size", <Market />],
    ["Our Products", <Products />],
    ["Our Customers", <Customers />],
    ["Field Highlights", <Highlights />],
    ["Media Coverage", <MediaCoverage />],
    ["Competition", <Competition />],
    ["Revenue & Growth", <Financials />],
    ["Business Model", <Business />],
    ["The Team", <Team />],
    ["The Ask", <Ask />],
    ["Thank You", <Closing />],
  ];
  return pages.map(([label, element], i) => ({ num: i + 1, label, html: element && markup(element) }));
}

/** The Problem slide is drawn in the browser. This copy is only compared with the saved PDF. */
export const problemMarkup = () => renderToStaticMarkup(<Problem />);
