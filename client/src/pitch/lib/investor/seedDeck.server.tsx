import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement, ReactNode } from 'react';
import Intro from '@/pitch/components/slides/Slide1';
import Solution from '@/pitch/components/slides/Slide3';
import Team from '@/pitch/components/slides/Slide8';
import Closing from '@/pitch/components/slides/Slide11';
import MediaCoverage from './MediaCoverage.server.tsx';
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

function Page({ section, title, accent, children, source, className }: {
  section: string; title: string; accent: string; children: ReactNode; source?: ReactNode; className?: string;
}) {
  return <section className={className ? `seed-page ${className}` : "seed-page"}>
    <header>{section}</header>
    <h2>{title} <em>{accent}</em></h2>
    {children}
    {source && <footer>{source}</footer>}
  </section>;
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children} &#8599;</a>;
}

function CurrencySwitch() {
  return <div className="rev-switch" role="group" aria-label="Display currency">
      <small data-fx-label="" />
      <button type="button" data-currency="USD">$ USD</button>
      <button type="button" data-currency="INR">&#8377; INR</button>
    </div>;
}

function Market() {
  const segments = [
    ['TAM', 'Conference kits across India', 100000],
    ['SAM', 'Institutional buyers in North India', 10000],
    ['SOM', 'Annual orders we aim to secure', 200],
  ] as const;
  const orderValue = 50000;
  return <Page className="market-page" section="Market Size" title="How Big Is the" accent="Market Opportunity?">
    <CurrencySwitch />
    <div className="market-layout">
      <section>
        <h3>Institutional Conference Kits</h3>
        <p>Market model &middot; Assumed order value {amount(orderValue)}</p>
        <dl>
          {segments.map(([label,description,orders]) =>
            <div key={label}>
              <dt>{label}</dt>
              <dd>{description}<small>{orders.toLocaleString('en-US')} orders / year</small></dd>
              <dd><span data-market="" data-rupees={orders * orderValue} /></dd>
            </div>
          )}
        </dl>
      </section>
      <figure>
        <img src="/pine/india-hp.svg" alt="India with Himachal Pradesh highlighted" />
        <a className="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">&copy; OpenStreetMap contributors</a>
        <figcaption><b>100% of current orders</b> come from Himachal Pradesh.<br />Our next step is expansion across North India.</figcaption>
      </figure>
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

type Customer = { name: string; logo?: string; mark?: string };
const institutions: Customer[] = [
  { name: 'Himachal Pradesh University', logo: hpuLogo },
  { name: 'IIT Mandi Catalyst', logo: iitLogo },
  { name: 'Himachal Pradesh National Law University', logo: '/pine/hpnlu.png' },
  { name: 'Uttishthati Foundation, NIT Hamirpur', logo: nitLogo },
  { name: 'HIMUDA', logo: '/pine/himuda.png' },
  { name: 'Himachal Pradesh Council for Science, Technology & Environment (HIMCOSTE)', logo: himLogo },
  { name: 'Department of Industries, Himachal Pradesh', logo: '/pine/hp.png', mark: 'Government of Himachal Pradesh' },
  { name: 'IIM Sirmaur', logo: '/pine/iim.png' },
  { name: 'Dr. Manmohan Singh Himachal Pradesh Institute of Public Administration (HIPA), Shimla', logo: '/pine/hipa.png', mark: 'Government of Himachal Pradesh' },
  { name: 'Japan International Cooperation Agency (JICA)', logo: '/pine/jica.png' },
];

const companies: Customer[] = [
  { name: 'Biozenta Lifescience Pvt. Ltd.', logo: biozenta },
  { name: 'Mankind Pharma, Unit III', logo: mankind },
  { name: 'Sun Pharma', logo: '/pine/sun.svg' },
  { name: 'Modulus Cosmetics Pvt. Ltd.', logo: '/pine/modulus.webp' },
  { name: 'Salsan Steels Pvt. Ltd.', logo: '/pine/prabal.png', mark: 'Prabal, a Salsan Steels brand' },
  { name: 'Sukhjit Agro Industries', logo: '/pine/sukhjit.png', mark: 'The Sukhjit Starch & Chemicals Ltd.' },
  { name: 'MAHLE ANAND Filter Systems Pvt. Ltd.', logo: '/pine/mahle.png', mark: 'MAHLE' },
  { name: 'Gabriel India Limited', logo: '/pine/Gabriel.png' },
  { name: 'Vardhman Ispat Udyog' },
];

function ClientList({title, code, clients}: {title: string; code: string; clients: Customer[]}) {
  return <section>
    <h3><small>{code}</small>{title}<span>{clients.length}</span></h3>
    <ul>
      {clients.map(({name,logo,mark}) => <li key={name} className={name.length > 60 ? "long-institute" : undefined}>
        {logo ? <><img src={logo} alt={mark ?? ''} /><span>{name}</span></> :
          <strong className="client-letterhead">{name}</strong>}
      </li>)}
    </ul>
  </section>;
}

function Customers() {
  return <Page className="customer-page" section="Our Customers" title={institutions.length + companies.length + ' Clients in'} accent="Himachal Pradesh">
    <div className="seed-customers">
      <ClientList code="B2G" title="Public Institutions" clients={institutions} />
      <ClientList code="B2B" title="Companies" clients={companies} />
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

const grants = [
  ['HIMCOSTE', 450000],
  ['Himachal Pradesh University', 300000],
  ['C-CAMP, Bengaluru', 700000],
  ['CSK HPKV, Palampur', 500000],
  ['NIT Hamirpur', 400000],
] as const;

function amount(inr: number) {
  return <span data-rupees={inr}>{inr}</span>;
}

function Financials() {
  const total = grants.reduce((sum, [, value]) => sum + value, 0);
  const scaling = 500000;
  const previous = 493903.57;
  const ytd = 1600000;
  const target = 2200000;
  const growth = (value: number) => '+' + ((value / previous - 1) * 100).toFixed(1) + '%';
  const rows = [
    ['FY 2024-25', 0, 'Baseline'],
    ['FY 2025-26', previous, 'First sales'],
    ['FY 2026-27 YTD', ytd, growth(ytd)],
    ['FY 2026-27 target', target, growth(target)],
  ] as const;
  const palette = ['#213e60', '#85aac3', '#13795b', '#79b69d', '#b76a59'];
  const point = (value: number) => {
    const angle = 2 * Math.PI * value / total;
    return [100 + 98 * Math.sin(angle), 100 - 98 * Math.cos(angle)].join(' ');
  };
  return <Page className="rev-page" section="Financials" title="Revenue" accent="& Growth"
    source={<>Source &middot; Eco Thrive Innovations LLP &middot; Audited FY 2024-25 and FY 2025-26 sales. Estimates and grants: management.</>}>
    <CurrencySwitch />
    <div className="rev-kpis">
      <div><span>Estimated Revenue &middot; FY 2026-27 YTD</span><b>{amount(ytd)}</b></div>
      <div><span>Growth vs. Full FY 2025-26</span><b>{growth(ytd)}</b></div>
      <div><span>Est. Product Margin</span><b>&asymp;65%</b></div>
    </div>
    <div className="rev-panels">
      <section>
        <h3>Sales Revenue</h3>
        <table>
          <thead><tr><th>Fiscal Year</th><th>Revenue</th><th>Growth</th></tr></thead>
          <tbody>{rows.map(([fy,value,change])=>
            <tr key={fy}>
              <th>{fy}</th><td>{amount(value)}</td><td>{change}</td>
            </tr>)}</tbody>
        </table>
        <div className="rev-progress"><strong>{(100*ytd/target).toFixed(1)}% of target</strong><span>FY 2026-27</span></div>
        <div className="rev-track"><div style={{width: (100*ytd/target)+'%'}} /></div>
      </section>
      <section>
        <h3>Government Grants <b>{amount(total)}</b></h3>
        <div className="rev-chart">
          <svg width="176" height="176" viewBox="0 0 200 200" role="img" aria-label="Government grants by institution">
            {grants.map(([name,value],i) => {
              const start = grants.slice(0,i).reduce((sum, [,v]) => sum + v, 0);
              return <path key={name} d={`M100 100 L${point(start)} A98 98 0 ${value > total/2 ? 1 : 0} 1 ${point(start+value)} Z`} fill={palette[i]} stroke="white" strokeWidth="2.5"/>;
            })}
          </svg>
          <div>{grants.map(([name,value],i)=>
            <div className="rev-key" key={name}><i style={{backgroundColor:palette[i]}}/>{i===1?'HPU':name}<b>{amount(value)}</b></div>
          )}</div>
        </div>
        <div className="rev-split">
          <div>Company &middot; Scaling<b>{amount(scaling)}</b></div>
          <div>Founders &middot; R&amp;D and patents<b>{amount(total-scaling)}</b></div>
        </div>
        <p>R&amp;D grants went to founders' personal accounts. Incubator records and certificates are available.</p>
      </section>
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

function Ask() {
  return <Page section="The Ask" title="Seed Round" accent="for Bioorganic Fibers">
    <div className="seed-ask">
      <div>
        <h3 className="seed-sub">Raising now</h3>
        <strong>US$250K</strong>
        <p>We are raising seed capital to scale production of bioorganic fibers and fulfil larger institutional orders.</p>
      </div>
      <img src={dispatch} alt="Pinetastic orders packed for dispatch" />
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
    ['Revenue & Growth', <Financials />],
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
