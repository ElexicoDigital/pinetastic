import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement, ReactNode } from 'react';
import Intro from '@/pitch/components/slides/Slide1';
import Solution from '@/pitch/components/slides/Slide3';
import Team from '@/pitch/components/slides/Slide8';
import Closing from '@/pitch/components/slides/Slide11';
import MediaCoverage from './MediaCoverage.server.tsx';
import bag from '@/pitch/assets/Field/bag.jpg';
import batch from '@/pitch/assets/Field/batch.jpg';
import dispatch from '@/pitch/assets/Field/dispatch.jpg';
import map from '@/pitch/assets/Field/map.jpg';
import visit from '@/pitch/assets/Field/visit.jpg';
import folder from '@/pitch/assets/Field/folder.jpg';
import festival from '@/pitch/assets/Field/festival.jpg';
import hpu from '@/pitch/assets/Field/hpu.jpg';
import run from '@/pitch/assets/Field/run.jpg';
import stall from '@/pitch/assets/Field/stall.jpg';
import catalyst from '@/pitch/assets/Field/catalyst-presentation.jpg';
import forum from '@/pitch/assets/Field/forum.jpg';
import mankind from '@/pitch/assets/Field/mankind.svg';
import biozenta from '@/pitch/assets/Field/biozenta.png';
import iitLogo from '@/pitch/assets/Product/12-qfkQF5BE.jpg';
import nitLogo from '@/pitch/assets/Product/13-Bau4yMpi.jpg';
import himLogo from '@/pitch/assets/Product/14-CtLMqYbw.jpg';
import hpuLogo from '@/pitch/assets/Product/15-ClzF92Fv.jpg';

function Page({ section, title, accent, children, source }: {
  section: string; title: string; accent: string; children: ReactNode; source?: ReactNode;
}) {
  return <section className="seed-page">
    <header>{section}</header>
    <h2>{title} <em>{accent}</em></h2>
    {children}
    {source && <footer>{source}</footer>}
  </section>;
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children} &#8599;</a>;
}

function Market() {
  return <Page section="Market Size" title="Conference Kits Are Our" accent="First Market"
    source={<Link href="https://icpb.in/news/icca-ranking-analytics-2025">India Convention Promotion Bureau &middot; ICCA 2025 rankings</Link>}>
    <div className="seed-split">
      <img src={bag} style={{objectPosition:"50% 56%"}} alt="Conference bag with Himachali trim" />
      <div>
        <h3>One buyer, many delegates</h3>
        <p>Universities and event organisers order bags and stationery for an entire conference at once.</p>
        <div className="seed-counts">
          <div><strong>158</strong>India</div>
          <div><strong>12,400+</strong>Worldwide</div>
        </div>
        <p className="seed-small">International and regional association meetings tracked by ICCA in 2025.</p>
        <p>We can offer the same buyers branded totes and gift kits for their next event.</p>
      </div>
    </div>
  </Page>;
}

const products = [
  [batch,'Conference bags','Stitched in batches for delegate orders','69%'],
  [folder,'Document folders','Woven covers with Himachali trim','64%'],
  [map,'Custom totes','Himachal map design for HIMCOSTE','50%'],
  [run,'Event bags','Shimla Mashobra Marathon, May 2025','65%'],
  [stall,'Gift kits and waistcoats','Matching bags and boxed gifts for events','48%'],
  [festival,'Blended textiles','Fabric demonstration at HIM MSME Fest','91%'],
];

function Products() {
  return <Page section="Our Products" title="Bags, Kits and" accent="Textiles"
    source={<Link href="https://www.pinetastic.in/catalog">Pinetastic product catalogue</Link>}>
    <div className="seed-products">{products.map(([src,name,detail,y])=>
      <figure key={name}><img src={src} style={{objectPosition:"50% "+y}} alt={name} /><figcaption><b>{name}</b>{detail}</figcaption></figure>
    )}</div>
  </Page>;
}

const institutions = [
  'Himachal Pradesh University (HPU)',
  'Himachal Pradesh National Law University (HPNLU)',
  'IIT Mandi Catalyst',
  'HIMUDA',
  'Department of Industries, Himachal Pradesh',
  'Uttishthati Foundation, NIT Hamirpur',
  'HIMCOSTE',
  'IIM Sirmaur',
  'HIPA, Shimla',
  'JICA',
];

const companies = [
  'Biozenta Lifescience Pvt. Ltd.',
  'Modulus Cosmetics Pvt. Ltd.',
  'Salsan Steels Pvt. Ltd.',
  'Sukhjit Agro Industries',
  'Mankind Pharma, Unit III',
  'Vardhman Ispat Udyog',
  'Sun Pharma',
  'MAHLE ANAND Filter Systems Pvt. Ltd.',
  'Gabriel India Limited',
];

const logos = new Map([
  [institutions[0],hpuLogo], [institutions[2],iitLogo], [institutions[5],nitLogo], [institutions[6],himLogo],
  [companies[0],biozenta], [companies[4],mankind],
]);

function ClientList({title, names}: {title: string; names: string[]}) {
  return <section>
    <h3>{title}<span>{names.length}</span></h3>
    <ul>
      {names.filter(name=>logos.has(name)).map(name=><li className="client-logo" key={name}><img src={logos.get(name)} alt={name} /><span>{name}</span></li>)}
      {names.filter(name=>!logos.has(name)).map(name=><li key={name}>{name}</li>)}
    </ul>
  </section>;
}

function Customers() {
  return <Page section="Our Customers" title={institutions.length + companies.length + ' Clients in'} accent="Himachal Pradesh">
    <div className="seed-customers">
      <ClientList title="B2G &middot; Public institutions" names={institutions} />
      <ClientList title="B2B &middot; Companies" names={companies} />
    </div>
  </Page>;
}

const events = [
  [festival, 'HIM MSME Fest 2026', 'Chief Minister Sukhvinder Singh Sukhu opened the festival in Shimla.', 'https://www.tribuneindia.com/news/himachal/inked-rs-5000-crore-mous-in-3-years-himachal-cm-sukhu/'],
  [hpu, 'HPU agreement', 'Vice-Chancellor Prof. Mahavir Singh led the university partnership with Eco Thrive.', 'https://www.tribuneindia.com/news/himachal/himachal-pradesh-university-signs-mou-to-promote-green-tech/amp/'],
  [catalyst, 'IIT Mandi Catalyst', 'The IIT Mandi Catalyst tote features a woven border and custom branding.', 'https://www.iitmandicatalyst.in/about.html'],
  [visit, 'HIMCOSTE exhibition', 'Our team showed visitors the finished bags and their custom designs.'],
  [stall, 'Eco Thrive exhibition stall', 'Visitors explored textile samples, gift kits and a Himachali waistcoat.'],
  [forum, 'PRAMAAN consultation', 'The Shimla discussion covered forest certification, traceability and market access.'],
];

function Highlights() {
  return <Page section="Field Highlights" title="Institutional Partnerships" accent="and Exhibitions">
    <div className="seed-events">{events.map(([src,title,caption,url])=>
      <figure key={title}><img src={src} alt={title} className={src === catalyst ? "catalyst-photo" : undefined}/><figcaption>
        <b>{url ? <Link href={url}>{title}</Link> : title}</b>{caption}
      </figcaption></figure>)}</div>
  </Page>;
}

const competitors = [
  ['Vadalo','Branded bags for events','Jute, cotton and canvas','https://www.vadalobags.com/pages/event-exhibition-bags'],
  ['Bags2Crown','Conference bags and kits','Jute bags with custom printing and packing','https://bags2crown.com/jute-bags-manufacturers-in-mumbai/jute-conference-bags/'],
  ['BanFab','Alternative textile materials','Banana fibre yarn and fabrics','https://banfab.com/'],
] as const;

function Competition() {
  return <Page section="Competition" title="How We Compete on" accent="Material and Design">
    <p>Event buyers can already choose natural fabrics. We offer a pine-cotton bag with a Himachali Patti border.</p>
    <table className="seed-matrix">
      <thead><tr><th>Supplier</th><th>Product category</th><th>Material or finish</th></tr></thead>
      <tbody>
        <tr className="seed-highlight"><th>Pinetastic</th><td>Conference bags and kits</td><td>Bioorganic fibers from pine needles blended with cotton</td></tr>
        {competitors.map(([name,category,material,href])=><tr key={name}><th><Link href={href}>{name}</Link></th><td>{category}</td><td>{material}</td></tr>)}
      </tbody>
    </table>
    <p className="seed-small">Vadalo and Bags2Crown compete for event orders. BanFab offers an alternative fibre for textile buyers.</p>
  </Page>;
}

// Eco Thrive Innovations LLP, signed P&Ls (p. 1) and schedules 12-17.
// Store rupees as integer paise so totals reconcile to the statements.
const annualResults = [
  { period: 'FY 2024-25', sales: 0, grant: 0, materials: 0, direct: 0, admin: 15_994 },
  { period: 'FY 2025-26', sales: 49_390_357, grant: 50_000_000, materials: 30_614_240, direct: 47_827_000, admin: 17_443_249 },
].map(year => {
  const income = year.sales + year.grant;
  const costs = year.materials + year.direct + year.admin;
  return { ...year, income, costs, net: income - costs, beforeGrant: year.sales - costs };
});

const metrics = [
  ['Bag sales', 'sales'], ['Grant income recognised', 'grant'], ['Total income', 'income'],
  ['Materials consumed', 'materials'], ['Direct expenses', 'direct'],
  ['Administrative expenses', 'admin'], ['Total expenses', 'costs'],
  ['Profit / (loss) after tax', 'net'],
] as const;

const money = new Intl.NumberFormat('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2});
function rupees(paise: number) {
  const value = money.format(Math.abs(paise) / 100);
  return paise < 0 ? '(' + value + ')' : value;
}

function Financials() {
  const current = annualResults[1]!;
  return <Page section="Sales & Profitability" title="Profit" accent="& Loss"
    source="Source · Eco Thrive Innovations LLP · Statements of Profit and Loss for the years ended 31 March 2025 and 31 March 2026">
    <div className="seed-ledger">
      <table>
        <thead><tr><th>Amount in INR</th>{annualResults.map(x=><th key={x.period}>{x.period}</th>)}</tr></thead>
        <tbody>{metrics.map(([label,key])=><tr key={key} className={['net','income','costs'].includes(key)?'seed-highlight':''}>
          <th>{label}</th>{annualResults.map(x=><td key={x.period}>{rupees(x[key])}</td>)}
        </tr>)}</tbody>
      </table>
      <aside>
        <div>FY 2025-26</div>
        <strong>&#8377;{rupees(Math.abs(current.beforeGrant))}</strong>
        <p>Loss excluding grant income</p>
        <strong>&#8377;{rupees(current.net)}</strong>
        <p>Profit after tax including the &#8377;5 lakh grant</p>
        <div className="seed-margin">Average margin per product</div>
        <strong>&asymp;65%</strong>
        <p>Management estimate. The team reinvests proceeds in inventory. The P&amp;L shows reported expenses.</p>
      </aside>
    </div>
  </Page>;
}

function Business() {
  return <Page section="Business Model" title="Bulk Orders for" accent="Institutions and Companies">
    <div className="seed-split">
      <figure className="seed-order"><img src={batch} alt="Batch of stitched bags"/><img src={dispatch} alt="Eco Thrive cartons being unloaded"/></figure>
      <div className="seed-list">
        <div><h3>Value proposition</h3><p>Buyers get custom conference kits made with Himalayan bioorganic fibers, local weaving and their own branding.</p></div>
        <div><h3>Revenue streams</h3><p>Public institutions order delegate bags and folders. Companies buy branded totes and gift kits. Each order earns the agreed unit price times the quantity delivered.</p></div>
        <div><h3>Product margin</h3><p>Management estimates an average margin of about 65% per product and reinvests proceeds in stock for the next batch.</p></div>
      </div>
    </div>
  </Page>;
}

const grants = [
  { scheme: 'HP CM Startup', institution: 'HIMCOSTE', lakh: 4.5 },
  { scheme: 'HP CM Startup', institution: 'Himachal Pradesh University', lakh: 3 },
  { scheme: 'DST NIDHI PRAYAS', institution: 'C-CAMP, Bengaluru', lakh: 7 },
  { scheme: 'PM RKVY-RAFTAAR (Pre-Seed)', institution: 'CSK Himachal Pradesh Krishi Vishvavidyalaya, Palampur', lakh: 5 },
];

function Ask() {
  const received = grants.reduce((sum, grant) => sum + grant.lakh, 0);
  return <Page section="The Ask" title="Seed Round" accent="for Bioorganic Fibers">
    <div className="seed-ask">
      <div>
        <h3 className="seed-sub">Raising now</h3>
        <strong>US$250K</strong>
        <p>We are raising seed capital to scale production of bioorganic fibers and fulfil larger institutional orders.</p>
      </div>
      <section className="seed-grants">
        <h3>Government grants received</h3>
        <p>Non-dilutive funding <b>&#8377;{received} lakh</b></p>
        <dl>
          {grants.map(grant => (
            <div key={grant.institution}>
              <dt>{grant.scheme}<small>{grant.institution}</small></dt>
              <dd>&#8377;{grant.lakh} lakh</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
    <h3 className="seed-sub">Proposed use of funds</h3>
    <div className="seed-uses">
      <p>Expand seasonal collection and storage of dry needles.</p>
      <p>Increase fiber processing and spinning capacity.</p>
      <p>Fund materials and production for bulk orders.</p>
    </div>
  </Page>;
}

export function pitchSlides() {
  const pages: Array<[string, ReactElement | null]> = [
    ['The Intro', <Intro />],
    ['Problem Statement', null],
    ['Proposed Solution', <Solution />],
    ['Market Size', <Market />],
    ['Our Products', <Products />],
    ['Our Customers', <Customers />],
    ['Field Highlights', <Highlights />],
    ['Media Coverage', <MediaCoverage />],
    ['Competition', <Competition />],
    ['Sales & P&L', <Financials />],
    ['Business Model', <Business />],
    ['The Team', <Team />],
    ['The Ask', <Ask />],
    ['Thank You', <Closing />],
  ];
  return pages.map(([label, element], i) => ({
    num: i + 1, label,
    html: element ? renderToStaticMarkup(element).replace(/<link rel="preload"[^>]*>/g, '') : null,
  }));
}
