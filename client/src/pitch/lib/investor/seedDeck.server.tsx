import WhyPine from "@/pitch/components/slides/WhyPine";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement, ReactNode } from "react";
import Intro from "@/pitch/components/slides/Slide1";
import Solution from "@/pitch/components/slides/Slide3";
import Team from "@/pitch/components/slides/Slide8";
import Closing from "@/pitch/components/slides/Slide11";
import MediaCoverage from "./MediaCoverage.server.tsx";
import {
  ExternalLink,
  CheckCircle2,
  Trees,
  Layers,
  ShieldCheck,
  CalendarDays,
  TrendingUp,
  TriangleAlert,
  ShoppingBag,
  Folders,
  Building2,
  Plus,
  ArrowRight,
} from "lucide-react";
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

function CurrencySwitch({ showRate = true }: { showRate?: boolean }) {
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
  const categories = [
    { name: "Handbags", base: 5834900000, forecast: 11503500000, year: 2033 },
    { name: "Sportswear", base: 12630000000, forecast: 17630000000, year: 2034 },
  ];
  const total = categories.reduce((sum, c) => sum + c.base, 0),
    target = 26000000;
  const usd = (v: number, svg = false) => {
    const Tag = svg ? "tspan" : "span";
    return (
      <Tag data-rupees="" data-market="" data-dollars={v}>
        &#36;{(v / (v >= 1e9 ? 1e9 : 1e6)).toFixed(2)}
        {v >= 1e9 ? "B" : "M"}
      </Tag>
    );
  };
  const inr = (v: number, svg = false) => {
    const Tag = svg ? "tspan" : "span";
    return (
      <Tag data-rupees={v} data-market="">
        {v / 1e5} L
      </Tag>
    );
  };
  const rings = [
    ["TAM", usd(total, true), "India · 2025", "Both Categories"],
    ["SAM", usd(total / 100, true), "Assumed Share", "1% of TAM"],
    ["SOM", inr(target, true), "Product Sales", "FY32 Target"],
  ] as const;
  return (
    <Page
      className="market-page"
      section="Market Size"
      title="India’s Market for"
      accent="Bags and Sportswear"
      source={
        <div className="market-sources">
          <strong>Sources</strong>
          <Link href="https://www.grandviewresearch.com/horizon/outlook/handbag-market/india">
            1. GVR · Handbags
          </Link>
          <Link href="https://deepmarketinsights.com/vista/insights/sports-apparel-market/india">
            2. DMI · Sports Apparel
          </Link>
          <span>3. Eco Thrive · FY32 Plan</span>
          <Link href="https://www.openstreetmap.org/copyright">
            4. © OpenStreetMap Contributors
          </Link>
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
          <p>Order Scenario · 52 × {inr(target / 52)}</p>
        </section>
        <section>
          <h3>Category Growth</h3>
          <div className="mk-key">
            <span>2025</span>
            <span>Forecast</span>
          </div>
          <div className="mk-bars">
            {categories.map((c) => (
              <div key={c.name}>
                {[c.base, c.forecast].map((v) => (
                  <div key={v}>
                    <b>{usd(v)}</b>
                    <i style={{ height: (v / 17630000000) * 185 }} />
                    <small>{v === c.base ? 2025 : c.year}</small>
                  </div>
                ))}
                <p>{c.name}</p>
              </div>
            ))}
          </div>
          <p>India · Annual Revenue</p>
        </section>
        <figure>
          <h3>Operating Market</h3>
          <img src="/pine/market-india-hp.svg" alt="Shimla in Himachal Pradesh, India" />
          <figcaption>Current Operating Region</figcaption>
          <strong>Shimla, Himachal Pradesh</strong>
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
    </Page>
  );
}

const products = [
  ["/pine/laptop-et02.png", "Laptop & Gift Bags", "₹600–900", "1,500 Units Sold", "55–60% Margin"],
  ["/pine/744.png", "Conference Totes", "₹250–300", "2,000 Units Sold", "60–65% Margin"],
  ["/pine/degree.png", "Degree Folders", "₹150–250", "1,200 Units Sold", "60–65% Margin"],
  ["/pine/869.png", "Nehru Jackets", "On Request", "Himachali Waistcoats"],
  ["/pine/787.png", "Pine Planters", "On Request", "Moulded Biomass"],
  ["/pine/776.png", "Gift Totes", "₹150", "Reusable Carry Bag"],
] as const;

function Products() {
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
          <span>Estimated Gross Margins</span>
        </>
      }
    >
      {["Top Selling Products", "New Additions"].map((label, i) => (
        <section className="product-row" key={label}>
          <h3>{label}</h3>
          <div className="seed-products">
            {products.slice(i * 3, i * 3 + 3).map(([src, name, price, detail, margin]) => (
              <figure key={name}>
                <div className="product-photo">
                  <img src={src} alt={name} />
                </div>
                <figcaption>
                  <b>{name}</b>
                  <strong>{price}</strong>
                  <small>{detail}</small>
                  {margin && <small>{margin}</small>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
      <div className="more-products">
        <b>Also Available</b>Shawls · Stoles · Sports T-Shirts · Caps · File Folders
      </div>
    </Page>
  );
}

type Customer = { name: string; logo?: string; mark?: string };
const institutions: Customer[] = [
  { name: "Himachal Pradesh University", logo: hpuLogo },
  { name: "IIT Mandi Catalyst", logo: iitLogo },
  { name: "Himachal Pradesh National Law University", logo: "/pine/hpnlu.png" },
  { name: "Uttishthati Foundation, NIT Hamirpur", logo: nitLogo },
  { name: "HIMUDA", logo: "/pine/himuda.png" },
  {
    name: "Himachal Pradesh Council for Science, Technology & Environment (HIMCOSTE)",
    logo: himLogo,
  },
  {
    name: "Department of Industries, Himachal Pradesh",
    logo: "/pine/hp.png",
    mark: "Government of Himachal Pradesh",
  },
  { name: "IIM Sirmaur", logo: "/pine/iim.png" },
  {
    name: "Dr. Manmohan Singh Himachal Pradesh Institute of Public Administration (HIPA), Shimla",
    logo: "/pine/hipa.png",
    mark: "Government of Himachal Pradesh",
  },
  { name: "Japan International Cooperation Agency (JICA)", logo: "/pine/jica.png" },
];

const companies: Customer[] = [
  { name: "Biozenta Lifescience Pvt. Ltd.", logo: biozenta },
  { name: "Mankind Pharma, Unit III", logo: mankind },
  { name: "Sun Pharma", logo: "/pine/sun.svg" },
  { name: "Modulus Cosmetics Pvt. Ltd.", logo: "/pine/modulus.webp" },
  {
    name: "Salsan Steels Pvt. Ltd.",
    logo: "/pine/prabal.png",
    mark: "Prabal, a Salsan Steels brand",
  },
  {
    name: "Sukhjit Agro Industries",
    logo: "/pine/sukhjit.png",
    mark: "The Sukhjit Starch & Chemicals Ltd.",
  },
  { name: "MAHLE ANAND Filter Systems Pvt. Ltd.", logo: "/pine/mahle.png", mark: "MAHLE" },
  { name: "Gabriel India Limited", logo: "/pine/Gabriel.png" },
  { name: "Vardhman Ispat Udyog" },
];

function ClientList({
  title,
  code,
  clients,
}: {
  title: string;
  code: string;
  clients: Customer[];
}) {
  return (
    <section>
      <h3>
        <small>{code}</small>
        {title}
        <span>{clients.length}</span>
      </h3>
      <ul>
        {clients.map(({ name, logo, mark }) => (
          <li key={name} data-client={name}>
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

function Customers() {
  return (
    <Page
      className="customer-page"
      section="Our Customers"
      title={institutions.length + companies.length + " Clients in"}
      accent="Himachal Pradesh"
    >
      <div className="seed-customers">
        <ClientList code="B2G" title="Departments & Institutions" clients={institutions} />
        <ClientList code="B2B" title="Private Companies" clients={companies} />
      </div>
    </Page>
  );
}

const events = [
  [catalyst, "IIT Mandi Catalyst", "Custom Conference Bags"],
  [hpu, "Himachal Pradesh University", "Memorandum of Agreement (MoA)"],
  ["/pine/marathon.jpg", "Mashobra Marathon", "Bags for Runners"],
  ["/pine/nit-certificate.jpg", "NIT Hamirpur", "Uttishthati Foundation · MoA"],
  [festival, "HIM MSME Fest", "Textile Demonstration"],
  [showcase, "Pinetastic Exhibition", "Visitors Explore the Collection"],
];

function Highlights() {
  return (
    <Page
      className="field-page"
      section="Field Highlights"
      title="Pinetastic Across"
      accent="Himachal Pradesh"
      source={
        <div className="field-impact">
          <span>Through December 2026</span>
          <span>
            <b>6 Tonnes</b> Collected Across 4–5 Hectares
          </span>
          <span>
            <b>₹18,000</b> Paid to Collectors
          </span>
          <span>
            <b>₹1.6 Lakh</b> Paid to Six Women’s Groups
          </span>
        </div>
      }
    >
      <div className="seed-events">
        {events.map(([src, name, detail], index) => (
          <figure key={name}>
            <div className="field-photo">
              <img src={src} alt={detail} />
            </div>
            <figcaption>
              <span aria-hidden="true">0{index + 1}</span>
              <div>
                <b>{name}</b>
                {detail}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </Page>
  );
}

function Competition() {
  const groups = [
    ["HimGra", "Himalayan plant fiber", true, false, false],
    ["PIRUL Handicrafts", "Pine crafts", false, true, false],
    ["Vadalo", "Corporate bags", false, false, true],
    ["Pinetastic", "Pine fiber bags", true, true, true],
  ] as const;
  const swot = [
    [ShieldCheck, "Strength", "Fiber, Cellulose & Lignin"],
    [CalendarDays, "Weakness", "Seasonal Collection"],
    [TrendingUp, "Opportunity", "Annual Supply Contracts"],
    [TriangleAlert, "Threat", "Lower-Priced Jute Bags"],
  ] as const;
  const features = [
    [Layers, "Textile Fiber", 205, 67],
    [Trees, "Pine Needles", 93, 229],
    [ShoppingBag, "Corporate Bags", 317, 229],
  ] as const;
  return (
    <Page
      className="peer-page"
      section="Competition"
      title="Where Pinetastic"
      accent="Competes"
      source="Comparison covers the featured product lines only. A dash indicates a feature outside the comparison."
    >
      <div className="peer-layout">
        <svg
          className="peer-venn"
          viewBox="0 0 410 350"
          role="img"
          aria-label="Pinetastic makes corporate bags with textile fiber extracted from pine needles"
        >
          {[
            [205, 116, "#e8b974"],
            [125, 233, "#78baa8"],
            [285, 233, "#99afcd"],
          ].map(([cx, cy, color], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="113"
              fill={String(color)}
              fillOpacity=".32"
              stroke={String(color)}
            />
          ))}
          {features.map(([Icon, label, x, y]) => (
            <g key={label} transform={`translate(${x} ${y})`}>
              <Icon x={-15} y={-22} size={30} strokeWidth={1.6} />
              <text y="33" textAnchor="middle">
                {label}
              </text>
            </g>
          ))}
          <rect x="138" y="155" width="134" height="42" rx="21" fill="#42291c" />
          <text x="205" y="182" fill="white" textAnchor="middle">
            Pinetastic
          </text>
        </svg>
        <div className="peer-matrix">
          <table>
            <thead>
              <tr>
                <th>Brand</th>
                {features.map(([, label]) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map(([name, focus, ...marks]) => (
                <tr key={name}>
                  <th scope="row">
                    {name}
                    <small>{focus}</small>
                  </th>
                  {marks.map((mark, i) => (
                    <td key={i}>
                      {mark ? (
                        <CheckCircle2 size={23} aria-label="Featured" />
                      ) : (
                        <span aria-label="Outside this comparison">&ndash;</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="peer-swot" aria-label="SWOT">
        {swot.map(([Icon, title, point]) => (
          <div key={title}>
            <b>
              <Icon size={19} />
              {title}
            </b>
            {point}
          </div>
        ))}
      </div>
    </Page>
  );
}

const grants = [
  ["HIMCOSTE", 450000],
  ["Himachal Pradesh University", 300000],
  ["C-CAMP, Bengaluru", 700000],
  ["CSK HPKV, Palampur", 500000],
  ["NIT Hamirpur", 400000],
] as const;

function amount(inr: number) {
  return <span data-rupees={inr}>{inr}</span>;
}

const colors = ["#143f54", "#4887a7", "#07846b", "#76baa1", "#d4a158"];

function Financials() {
  const total = grants.reduce((sum, [, value]) => sum + value, 0);
  const scaling = 500000;
  const previous = 493903.57;
  const ytd = 1600000;
  const target = 2200000;
  const growth = (value: number) => "+" + ((value / previous - 1) * 100).toFixed(1) + "%";
  const rows = [
    ["FY 2024-25", 0, "Baseline"],
    ["FY 2025-26", previous, "First sales"],
    ["FY 2026-27 YTD", ytd, growth(ytd)],
    ["FY 2026-27 target", target, growth(target)],
  ] as const;
  const palette = ["#213e60", "#85aac3", "#13795b", "#79b69d", "#b76a59"];
  const point = (value: number) => {
    const angle = (2 * Math.PI * value) / total;
    return [100 + 98 * Math.sin(angle), 100 - 98 * Math.cos(angle)].join(" ");
  };
  return (
    <Page
      className="rev-page"
      section="Financials"
      title="Revenue"
      accent="& Growth"
      source={
        <>
          Source &middot; Eco Thrive Innovations LLP &middot; Audited FY 2024-25 and FY 2025-26
          sales. Estimates and grants: management.
        </>
      }
    >
      <CurrencySwitch />
      <div className="rev-kpis">
        <div>
          <span>Estimated Revenue &middot; FY 2026-27 YTD</span>
          <b>{amount(ytd)}</b>
        </div>
        <div>
          <span>Growth vs. Full FY 2025-26</span>
          <b>{growth(ytd)}</b>
        </div>
        <div>
          <span>Est. Product Margin</span>
          <b>&asymp;65%</b>
        </div>
      </div>
      <div className="rev-panels">
        <section>
          <h3>Sales Revenue</h3>
          <table>
            <thead>
              <tr>
                <th>Fiscal Year</th>
                <th>Revenue</th>
                <th>Growth</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([fy, value, change]) => (
                <tr key={fy}>
                  <th>{fy}</th>
                  <td>{amount(value)}</td>
                  <td>{change}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="rev-progress">
            <strong>{((100 * ytd) / target).toFixed(1)}% of target</strong>
            <span>FY 2026-27</span>
          </div>
          <div className="rev-track">
            <div style={{ width: (100 * ytd) / target + "%" }} />
          </div>
        </section>
        <section>
          <h3>
            Government Grants <b>{amount(total)}</b>
          </h3>
          <div className="rev-chart">
            <svg
              className="grant-pie"
              width="176"
              height="176"
              viewBox="0 0 200 200"
              role="img"
              aria-label="Government grants by institution"
            >
              {grants.map(([name, value], i) => {
                const start = grants.slice(0, i).reduce((sum, [, v]) => sum + v, 0);
                return (
                  <path
                    key={name}
                    d={`M100 100 L${point(start)} A98 98 0 ${value > total / 2 ? 1 : 0} 1 ${point(start + value)} Z`}
                    fill={palette[i]}
                    stroke="white"
                    strokeWidth="2.5"
                  />
                );
              })}
            </svg>
            <div>
              {grants.map(([name, value], i) => (
                <div className="rev-key" key={name}>
                  <i style={{ backgroundColor: palette[i] }} />
                  {i === 1 ? "HPU" : name}
                  <b>{amount(value)}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="rev-split">
            <div>
              Company &middot; Scaling<b>{amount(scaling)}</b>
            </div>
            <div>
              Founders &middot; R&amp;D and patents<b>{amount(total - scaling)}</b>
            </div>
          </div>
          <p>
            R&amp;D grants went to founders' personal accounts. Incubator records and certificates
            are available.
          </p>
        </section>
      </div>
    </Page>
  );
}

function Ring({ values, label }: { values: readonly number[]; label: string }) {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label} className="split-ring">
      {values.map((v, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r="84"
          pathLength="100"
          fill="none"
          transform="rotate(-90 100 100)"
          strokeWidth="23"
          stroke={colors[i]}
          strokeDasharray={v - 0.55 + " " + (100 - v + 0.55)}
          strokeDashoffset={-values.slice(0, i).reduce((s, x) => s + x, 0)}
        />
      ))}
      <text x="100" y="100" textAnchor="middle" fontSize="29" fontWeight="600" fill="#173f42">
        100%
      </text>
      <text x="100" y="121" textAnchor="middle" fontSize="12" fill="#57716e">
        {label}
      </text>
    </svg>
  );
}

function Business() {
  const mix = [
    ["B2G", "Institutions", 50],
    ["B2B", "Companies", 40],
    ["B2C", "Individuals", 10],
  ] as const;
  const milestones = [
    ["Order Letters", "₹6.5 lakh", "Bulk Orders"],
    ["FY28 Target", "₹11 lakh", "Recurring Sales"],
    ["FY29 Break-Even", "₹1.3 crore", "Annual Sales"],
    ["FY32 Target", "₹9 crore", "Annual Revenue"],
  ] as const;
  return (
    <section className="seed-page pine-bm">
      <div className="pb-head">
        <h2>
          Business <em>Model</em>
        </h2>
        <span>
          Bulk Orders <ArrowRight size={17} /> Repeat Sales
        </span>
      </div>
      <div className="pb-grid">
        <section>
          <h3>Value Proposition</h3>
          <div className="pb-flow">
            {(
              [
                [ShoppingBag, "Pine Fiber Bags"],
                [Folders, "Event Folders"],
                [Building2, "Institutions"],
              ] as const
            ).map(([Icon, label], i) => (
              <div key={String(label)}>
                {i > 0 && (i === 1 ? <Plus /> : <ArrowRight />)}
                <Icon size={52} strokeWidth={1.35} />
                <b>{String(label)}</b>
              </div>
            ))}
          </div>
          <p>
            We customize bags and folders for institutional events and price each bulk order per
            unit.
          </p>
        </section>
        <section>
          <h3>
            Sales by Customer <small>FY27 YTD</small>
          </h3>
          {mix.map(([key, name, value]) => (
            <div className="pb-stream" key={key}>
              <b>{key}</b>
              <span>{name}</span>
              <div>
                <i style={{ width: value + "%" }} />
              </div>
              <strong>{value}%</strong>
            </div>
          ))}
          <p>We aim to turn repeat orders into annual contracts.</p>
        </section>
        <section className="pb-road">
          <h3>
            Go-to-Market <small>Online Sales in 2027, Then Fabric Trials With Apparel Brands</small>
          </h3>
          <div>
            {milestones.map(([label, v, detail]) => (
              <div key={label}>
                {label}
                <b>{v}</b>
                <span>{detail}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <footer>
        FY27 sales through December 2026. Break-even assumes ₹52 lakh in fixed costs and a 40%
        contribution margin.
      </footer>
    </section>
  );
}

const uses = [
  ["Fiber production", 25],
  ["Cellulose trials", 25],
  ["Collection and storage", 20],
  ["Working capital", 20],
  ["Sales and distribution", 10],
] as const;

function Ask() {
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
              We are raising
            </div>
            <div
              className="ak-amount ak-in"
              style={{ animationDelay: ".45s" }}
              data-rupees=""
              data-dollars="250000"
              data-round=""
            >
              $250K
            </div>
            <div className="ak-rule" />
            <div className="ak-round ak-in" style={{ animationDelay: "1.8s" }}>
              Seed Round
            </div>
          </div>

          <div className="ak-terms ak-in" style={{ animationDelay: "2.1s" }}>
            <div>
              <span>Equity</span>
              <b>3%</b>
            </div>
            <div>
              <span>Raising from</span>
              <b>Angels / VC</b>
            </div>
          </div>
        </section>

        <section className="seed-uses">
          <h3>Use of Funds</h3>
          <Ring values={uses.map((item) => item[1])} label="Allocation" />
          {uses.map(([name, pct], i) => (
            <div key={name}>
              <i style={{ background: colors[i] }} />
              <p>{name}</p>
              <span data-rupees="" data-dollars={(250000 * pct) / 100} data-allocation={pct}>
                ${((250000 * pct) / 100).toLocaleString("en-US")}
              </span>
              <b>{pct}%</b>
            </div>
          ))}
          <aside className="ak-goal ak-in" style={{ animationDelay: "2.5s" }}>
            <span>Milestone</span>
            <p>Scale Pine Fiber Production &amp; Validate Cellulose</p>
          </aside>
        </section>
      </div>
      <CurrencySwitch />
      <footer>Proposed use of funds over 24 months</footer>
    </section>
  );
}

export function pitchSlides() {
  const pages: Array<[string, ReactElement | null]> = [
    ["The Intro", <Intro />],
    ["Problem Statement", null],
    ["Proposed Solution", <Solution />],
    ["Why this?", <WhyPine />],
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
  return pages.map(([label, element], i) => ({
    num: i + 1,
    label,
    html: element ? renderToStaticMarkup(element).replace(/<link rel="preload"[^>]*>/g, "") : null,
  }));
}
