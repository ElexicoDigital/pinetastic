import { ArrowRight, Handshake, Package, PackageCheck, Repeat, ShoppingBag, Store } from 'lucide-react'
import needles from '@/pitch/assets/Background/needle-slope.jpg'
import runners from '@/pitch/assets/Field/run.jpg'
import type { CSSProperties, ReactElement, ReactNode } from 'react'
import type { Values } from '@/pitch/components/editModel'
import { forecast } from '@/pitch/components/plan'
import { PineFrame } from '@/pitch/components/slides/PineFrame'
import Closing from '@/pitch/components/slides/Slide11'
import { ReportSheet } from '@/pitch/components/slides/Slide3'
import Team from '@/pitch/components/slides/Slide8'
import MediaCoverage from './MediaCoverage.server'
import { clientCount, Customers, Highlights, HundredNote, markup, Products } from './seedDeck.server'

// The seed deck for the RKVY RAFTAAR agri incubators, in as few slides as their template allows.
// The order and the headings are theirs. The content is the pitch deck's: its own slide where one fits, else drawn here.
// The slides are numbered from 101, so words changed here never reach the pitch deck.

const INK = '#2a1a10', RUST = '#97451e', GOLD = '#cda45c', SAND = '#ead8bb', WINE = '#8f2440', NIGHT = '#2a1226'
/** An amount in lakh rupees. */
const inr = (lakh: number) => lakh >= 100 ? `₹${Number((lakh / 100).toFixed(2))} Cr` : `₹${Number(lakh.toFixed(2))} L`
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
/** When a part moves in, in seconds. */
const at = (s: number) => ({ '--t': `${s}s` }) as CSSProperties
/** A detail only the company can give. It stands out until it is typed in the editor. */
const Add = ({ children }: { children: string }) => <span className="rf-add">{children}</span>

/** The programme on the left, the company in the middle, the incubator on the right. */
const Logos = () => (
  <div className="rf-logos">
    <img src="/pine/raftaar/rkvy-logo.webp" alt="Rashtriya Krishi Vikas Yojana"/>
    <img src="/pine/raftaar/pinetastic-logo.webp" alt="Pinetastic"/>
    <img src="/pine/raftaar/csk-logo.webp" alt="CSK Himachal Pradesh Agricultural University"/>
  </div>
)
function Sheet({ kicker, title, accent, className, children }: { kicker: string; title: string; accent?: string; className: string; children: ReactNode }) {
  return <section className={`rf ${className}`}><header>{kicker}</header><h2>{title}{accent && <> <em>{accent}</em></>}</h2><Logos/>{children}</section>
}
/** A slide of the pitch deck, with the three logos on it. */
const Copy = ({ rupees, children }: { rupees?: boolean; children: ReactNode }) => <div className="rf-copy" data-own={rupees ? 'INR' : undefined}>{children}<Logos/></div>

/** The cover of the pitch deck between the two other logos, with only the details the template asks on its first page. */
const Company = ({ v }: { v: Values }) => (
  <div className="rf-first">
    <PineFrame words={{ lead: v.lead, tagline: v.tagline, bold: v.taglineBold }}/>
    <img className="rf-left" src="/pine/raftaar/rkvy-logo.webp" alt="Rashtriya Krishi Vikas Yojana"/>
    <img className="rf-right" src="/pine/raftaar/csk-logo.webp" alt="CSK Himachal Pradesh Agricultural University"/>
    <div className="rf-foot-line">
      <p><b>Dr. Kritika Sharma</b> Founder<br/><b>Krishna Sharma</b> Co-Founder</p>
      <p><strong>Eco Thrive Innovations Private Limited</strong><br/>Registered Address: H. No. 133/7, Moti Bazar, Mandi, Himachal Pradesh 175001</p>
      <p>CIN <b>U38300HP2026PTC013303</b><br/>DPIIT <b>DIPP189051</b></p>
    </div>
  </div>
)

/** The second page of the template, part by part where they put it. */
const Innovation = () => (
  <Sheet kicker="Our Innovation" title="Pine Fiber" accent="for Everyday Textiles" className="rf-idea">
    <div className="rf-photos">{([[needles, 'Collect Needles'], ['/pine/refined-fiber.jpg', 'Extract Fiber'], ['/pine/thread-spool.jpg', 'Spin Thread'], ['/pine/woven-detail.jpg', 'Weave Fabric']] as const).map(([src, name], i) => <figure key={name} style={at(.1 + i * .1)}><img src={src} alt=""/><figcaption>{name}</figcaption></figure>)}</div>
    <dl className="rf-facts">{([['Website', <a href="https://www.pinetastic.in" target="_blank" rel="noopener noreferrer">www.pinetastic.in</a>], ['Focus Area', 'Waste to Wealth'], ['Founded In', '2024'], ['Location', 'Mandi, Himachal Pradesh']] as const).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <div className="rf-brief">
      <h3>Problem Statement</h3><p>Dry pine needles cover the ground, cause forest fires and leave cattle without grass.</p>
      <h3>Name of Technology</h3><p>Pine Needle Fiber Extraction</p>
      <h3>Tech Brief</h3><p>We turn fallen needles into fiber, spin it into thread and weave fabric for apparel and bags.</p>
    </div>
    <div className="rf-usp"><h3>Unique Selling Proposition</h3><ul><li>Made From Forest Waste</li><li>Lab-Tested Fabric</li><li>Income for Villages</li></ul></div>
    <dl className="rf-figures">{[['4,700+', 'Units Sold'], [String(clientCount), 'Total Customers'], ['6', 'Women’s Groups Benefitted'], ['6 t', 'Pine Needles Collected']].map(([n, name]) => <div key={name}><dt>{n}</dt><dd>{name}</dd></div>)}</dl>
  </Sheet>
)

const Validation = () => (
  <Sheet kicker="Tested by NITRA, Used in the Field" title="Tech Validation," accent="IP & Field Trials" className="rf-proof">
    <h3>Technology Validation</h3>
    <div className="rf-nitra"><img src="/pine/nitra-logo.webp" alt="NITRA logo"/><p>Tested By NITRA, Ghaziabad<b>Linked to Ministry of Textiles</b></p></div>
    <dl>{([['99', '%', 'Fewer Bacteria'], ['180', '°C', 'Heat, No Damage'], ['3', '×', 'Strength Left vs Cotton in Soil'], ['<1', '%', 'Shrinkage in Heat']] as const).map(([n, unit, name], i) => <div key={name} style={at(.1 + i * .08)}><dt>{n}<sup>{unit}</sup></dt><dd>{name}</dd></div>)}</dl>
    <section className="rf-ip" style={at(.35)}><h3>Intellectual Property</h3><strong>2</strong><p><b>Patents Filed</b>Pine Needle Fiber Extraction</p><p>Application Numbers <Add>Add Application Numbers</Add></p></section>
    <section className="rf-field" style={at(.45)}><h3>Field Trials</h3><img src={runners} alt="Runners with Pinetastic bags at a marathon in Shimla"/><ul><li><b>4,700+</b>Products Sold</li><li><b>500+</b>Runners at Chandigarh Marathon</li><li><b>{clientCount}</b>Customers Across Himachal</li></ul></section>
    <ReportSheet className="mou"/>
  </Sheet>
)

const Progress = ({ v }: { v: Values }) => {
  const now = v.ytd / 1e5, last = v.previous / 1e5, peak = Math.max(now, last, v.thisYear)
  const tall = (n: number) => Math.max(4, n / peak * 262)
  return (
    <Sheet kicker="October to December 2026" title="Progress in" accent="Last 3 Months" className="rf-progress">
      <section style={at(.1)}>
        <h3>Sales This Year</h3>
        <svg viewBox="0 0 600 350" role="img" aria-label="Sales of last year, this year till date and the target of this year" textAnchor="middle">
          <defs><linearGradient id="rfRise" x2="0" y2="1"><stop stopColor="#b9612f"/><stop offset="1" stopColor="#87390f"/></linearGradient><pattern id="rfHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fbf5ea"/><path d="M0 0V9" stroke="#dcc190" strokeWidth="5"/></pattern></defs>
          {([[last, '2025-26', 'Full Year', SAND, 90], [now, '2026-27', 'Till Date', 'url(#rfRise)', 300], [v.thisYear, '2026-27', 'Target', 'url(#rfHatch)', 510]] as const).map(([n, year, note, tone, x]) => <g key={note}>
            <rect className="rf-tall" x={x - 62} y={296 - tall(n)} width="124" height={tall(n)} rx="5" fill={tone} stroke={note === 'Target' ? '#cda45c' : undefined}/>
            <text className="rf-serif" x={x} y={284 - tall(n)} fontSize="30" fill={INK}>{inr(n)}</text>
            <text x={x} y="321" fontSize="17" fontWeight="600" fill={INK}>{year}</text><text x={x} y="342" fontSize="15.500" fill="#745238">{note}</text>
          </g>)}
          <path d="M0 296.500H600" stroke="#cfb68a"/>
          <text className="rf-serif" x="90" y="126" fontSize="40" fill={RUST}>{now >= last ? '+' : ''}{((now / last - 1) * 100).toFixed(0)}%</text><text x="90" y="149" fontSize="15.500" fill="#745238">Over Last Year</text>
        </svg>
      </section>
      <ol>
        {([['October', 'First NITRA Report'], ['November', 'Second NITRA Report'], ['November', 'Chandigarh Marathon'], ['December', 'APG University MoU']] as const).map(([month, name], i) => <li key={name} style={at(.3 + i * .1)}><small>{month}</small><b>{name}</b></li>)}
      </ol>
      <dl>
        {([[`${Number((100 * now / v.thisYear).toFixed(1))}%`, 'Of the Target Reached'], ['8', 'Lab Tests Done'], ['500+', 'Chandigarh Marathon Runners'], [<Add>Add New Orders</Add>, 'Orders Since October']] as const).map(([n, name], i) => <div key={name} style={at(.5 + i * .08)}><dt>{n}</dt><dd>{name}</dd></div>)}
      </dl>
    </Sheet>
  )
}

const BUYERS = [['B2B', 'Companies and Institutes', RUST, '#fff'], ['B2G', 'Government', GOLD, INK], ['B2C', 'Online Buyers', SAND, INK]] as const
const Marketing = ({ v }: { v: Values }) => {
  const years = ([['2026-27', v.thisYear], ['2027-28', v.target], ['2028-29', v.nextTarget]] as const)
  return (
    <Sheet kicker="Business Model and Channels" title="Marketing" accent="and Traction" className="rf-market">
      <section style={at(.1)}>
        <h3>Business Model: Sales by Buyer</h3>
        <ul className="rf-key">{BUYERS.map(([type, name, tone]) => <li key={type}><i style={{ background: tone }}/><b>{type}</b>{name}</li>)}</ul>
        <svg viewBox="0 0 620 420" role="img" aria-label="Sales of each year by buyer">
          {years.map(([year, sales], r) => {
            const mix = v.mix[r]!, parts = [mix[0]!, mix[2]!, mix[1]!]
            let x = 0
            return <g key={year}>
              <text x="0" y={r * 142 + 24} fontSize="18" fontWeight="600" fill={INK}>{year}</text><text className="rf-serif" x="620" y={r * 142 + 25} fontSize="25" textAnchor="end" fill={RUST}>{inr(sales)}</text>
              {parts.map((share, i) => {
                if (!share) return null
                const from = x, wide = share * 6.2
                x += wide
                return <g key={i}><rect className="rf-wide" x={from} y={r * 142 + 38} width={wide - 3} height="70" rx="6" fill={BUYERS[i]![2]}/><text x={from + 14} y={r * 142 + 69} fontSize="20" fontWeight="600" fill={BUYERS[i]![3]}>{share}%</text><text x={from + 14} y={r * 142 + 91} fontSize="15.500" fill={BUYERS[i]![3]}>{inr(Number((sales * share / 100).toPrecision(3)))}</text></g>
              })}
            </g>
          })}
        </svg>
      </section>
      <aside style={at(.25)}>
        <h3>Where We Sell</h3>
        <p><Store size={27} strokeWidth={1.5}/><b>Offline Today</b>Exhibitions, marathons, supply contracts</p>
        <p><ShoppingBag size={27} strokeWidth={1.5}/><b>Online From 2027-28</b>Women’s clothing, sold across India</p>
        <h3>How We Win a Customer</h3>
        <ol>{([[Handshake, 'Meet the Buyer'], [Package, 'Share a Sample'], [PackageCheck, 'Deliver in Bulk'], [Repeat, 'Supply Every Year']] as const).map(([Icon, name], i) => <li key={name}><Icon size={30} strokeWidth={1.4}/>{name}{i < 3 && <ArrowRight className="rf-next" size={18}/>}</li>)}</ol>
        <h4>Cost per Customer <Add>Add Cost per Customer</Add></h4>
      </aside>
      <dl>{[['4,700+', 'Units Sold'], [String(clientCount), 'Customers'], [inr(v.ytd / 1e5), 'Sales This Year']].map(([n, name]) => <div key={name}><dt>{n}</dt><dd>{name}</dd></div>)}</dl>
    </Sheet>
  )
}

/** What the template asks on two pages: the revenue model as two notes, and five years of revenue. */
const Revenue = ({ v }: { v: Values }) => {
  const bars: { year: string; note: string; value: number }[] = [
    { year: '2025-26', note: 'Actual', value: v.previous / 1e5 },
    { year: '2026-27', note: 'Till Date', value: v.ytd / 1e5 },
    ...forecast(v).map(({ year, sales }) => ({ year, note: 'Projection', value: sales })),
  ]
  const peak = Math.max(...bars.map(b => b.value)), tall = (n: number) => Math.max(5, n / peak * 340), x = (i: number) => 50 + i * 108
  return (
    <Sheet kicker="Revenue Model: Product Sales" title="Revenue" accent="and Projection" className="rf-revenue">
      <div className="rf-notes" data-own="INR"><HundredNote index={0} paysBack={false}/><HundredNote index={1} paysBack={false}/></div>
      <section>
        <h3>Our <em>Revenue</em></h3>
        <svg viewBox="0 0 530 440" role="img" aria-label="Revenue of 2025-26, 2026-27 till date and the next three years" textAnchor="middle">
          {bars.map(({ year, note, value }, i) => <g key={year}>
            <rect className="rf-tall" style={at(i * .12)} x={x(i) - 36} y={390 - tall(value)} width="72" height={tall(value)} fill={i < 2 ? '#d9a9cc' : '#7d2466'}/>
            <text x={x(i)} y={377 - tall(value)} fontSize="23" fontWeight="600" letterSpacing="-0.9" fill={NIGHT}>{inr(value)}</text>
            <text x={x(i)} y="414" fontSize="17" fontWeight="600" letterSpacing="-0.3" fill={NIGHT}>{year}</text><text x={x(i)} y="434" fontSize="14.500" fill="#6f5f6b">{note}</text>
          </g>)}
          <path d="M0 390.500H530" stroke="#dcbfd4"/>
        </svg>
      </section>
    </Sheet>
  )
}

const Raised = ({ v }: { v: Values }) => {
  const [himcoste, hpuGrant, ccamp, csk, nit] = v.won.map(n => n / 1e5) as [number, number, number, number, number]
  const grants = ([['C-CAMP, Bengaluru', ccamp], ['RKVY at CSK HPKV', csk], ['NIT Hamirpur', nit], ['HIMCOSTE', himcoste], ['Himachal Pradesh University', hpuGrant]] as [string, number][]).filter(([, n]) => n > 0)
  grants.sort((a, b) => b[1] - a[1])
  const total = sum(v.won) / 1e5, most = grants[0]?.[1] ?? 1
  return (
    <Sheet kicker="Funding So Far" title="Current Investments" accent="Raised" className="rf-raised">
      <aside style={at(.1)}>
        <small>Grants Received</small><strong>{inr(total)}</strong>
        <ul>{grants.map(([name, value]) => <li key={name}>{name}<b>{inr(value)}</b><i><u style={{ width: `${100 * value / most}%` }}/></i></li>)}</ul>
      </aside>
      <dl>
        <div><dt>Grant in Aid From State Government</dt><dd><b>{inr(himcoste + hpuGrant)}</b></dd></div>
        <div><dt>Grant in Aid From Central Government</dt><dd><b>{inr(ccamp + csk + nit)}</b></dd></div>
        {[['Equity Funds From Government', 'Add Equity Amount'], ['Debt From Government Bank', 'Add Loan Amount'], ['Fund Raised From Investor', 'Add Investor Amount'], ['Own Investment', 'Add Own Amount'], ['Others', 'Add Other Amount']].map(([name, ask]) => <div key={name}><dt>{name}</dt><dd><Add>{ask!}</Add></dd></div>)}
      </dl>
    </Sheet>
  )
}

/** The grant in lakh rupees, and what we add on top: 18% of it is a little over 15% of the whole project. */
export const GRANT = 25
const OWN = 0.18
const HEADS: [string, string, string, number, string, string][] = [
  ['Manpower', 'Technologist, 2 unit staff', '20–25%', 20, WINE, '#fff'],
  ['Capital Expenditure', 'Extraction, softening machines', '25–40%', 32, '#5c2230', '#fff'],
  ['Working Capital', 'Needles, cotton, weaving', '15–35%', 20, '#b5566a', '#fff'],
  ['Marketing & Trials', 'Online store, lab tests', '15–30%', 18, '#e3a9a6', '#3b1220'],
  ['Contingency', 'Price changes, repeat tests', '10%', 10, '#f0d3cd', '#3b1220'],
]
const Funds = () => {
  const n = (x: number) => String(Number(x.toFixed(3)))
  const cells = (share: number) => {
    const rabi = GRANT * share / 100, own = rabi * OWN
    return [rabi / 2, own / 2, rabi / 2, own / 2, rabi, own, rabi + own].map((x, i) => <td key={i}>{n(x)}</td>)
  }
  return (
    <Sheet kicker="Seed Stage, Amounts in ₹ Lakh" title="Funds" accent="Utilization" className="rf-funds">
      <div className="rf-split">{HEADS.map(([name, , , share, tone, text], i) => <div key={name} style={{ ...at(i * .1), width: `${share}%`, background: tone, color: text }}><span>{name}</span><b>{share}%</b></div>)}</div>
      <table>
        <thead>
          <tr><th scope="col" rowSpan={2}>KPI</th><th scope="col" rowSpan={2}>Description</th><th scope="col" rowSpan={2}>Limit</th><th scope="colgroup" colSpan={2}>T1 (50%)</th><th scope="colgroup" colSpan={2}>T2 (50%)</th><th scope="colgroup" colSpan={2}>Total</th><th scope="col" rowSpan={2}>Grand Total</th></tr>
          <tr>{['RABI', 'Owner', 'RABI', 'Owner', 'RABI', 'Owner'].map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr>
        </thead>
        <tbody>{HEADS.map(([name, what, range, share, tone]) => <tr key={name}><th scope="row"><i style={{ background: tone }}/>{name}</th><td>{what}</td><td>{range}</td>{cells(share)}</tr>)}</tbody>
        <tfoot><tr><th scope="row">Total</th><td/><td>100%</td>{cells(100)}</tr></tfoot>
      </table>
      <p className="rf-foot">Our share is {Number((100 * OWN / (1 + OWN)).toFixed(2))}% of the {inr(GRANT * (1 + OWN))} project. The scheme asks for at least 15%.</p>
    </Sheet>
  )
}

/** First month, number of months, goal, action. */
const TASKS: [number, number, string, string][] = [
  [1, 3, 'Pilot Fiber Unit', 'Install the machines'],
  [2, 4, 'Softer Fiber for Clothing', 'Improve, then test at NITRA'],
  [3, 4, 'Needle Supply From Villages', 'Collection points, training'],
  [7, 3, 'First Women’s Clothing', 'Weave, stitch, check'],
  [8, 4, 'Sales Across India', 'Online store, exhibitions'],
  [9, 4, 'Yearly Supply Contracts', 'Repeat orders from bag buyers'],
]
const Milestones = () => (
  <Sheet kicker="12 Months, 6 Goals" title="Milestones" accent="& Timelines" className="rf-miles">
    <div className="rf-gantt">
      <div className="rf-half"><b>Instalment 1 (50%)</b>{inr(GRANT / 2)}</div><div className="rf-half"><b>Instalment 2 (50%)</b>{inr(GRANT / 2)}</div>
      {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ gridColumn: i + 1 }}>M{i + 1}</span>)}
      {TASKS.map(([from, long, goal, action], i) => <div key={goal} className="rf-task" data-late={i > 2 || undefined} style={{ ...at(.2 + i * .1), gridRow: i + 3, gridColumn: `${from} / span ${long}` }}><b>{goal}</b><small>{action}</small></div>)}
    </div>
  </Sheet>
)

const OTHER = 'Any Other Important Information'
type Drawn = { num: number; label: string; html: string }
export function raftaarSlides(v: Values): Drawn[] {
 // Numbers stay with their slide, so typed words and scanned sheets follow it when the order changes.
  const pages: [number, string, ReactElement][] = [
    [101, 'Company Details', <Company v={v}/>], [102, 'Our Innovation', <Innovation/>], [121, 'Products Pictures', <Copy rupees><Products/></Copy>], [122, 'Team', <Copy><Team/></Copy>],
    [105, 'Tech Validation & IP', <Validation/>], [106, 'Last 3 Months', <Progress v={v}/>], [107, 'Marketing', <Marketing v={v}/>], [108, 'Revenue', <Revenue v={v}/>], [110, 'Investments Raised', <Raised v={v}/>],
    [111, 'Funds Utilization', <Funds/>], [112, 'Milestones', <Milestones/>], [117, 'Our Customers', <Copy><Customers/></Copy>], [113, 'Field Highlights & MoUs', <Copy><Highlights/></Copy>], [118, 'Media Coverage', <Copy><MediaCoverage/></Copy>], [114, 'Thank You', <Closing/>],
  ]
  // Where a pitch deck slide answers a page of the template, it carries the heading of that page.
  const headings: Record<number, [RegExp, string]> = {
    121: [/The Pinetastic(.*?)Collection/s, 'Products$1Pictures'],
    122: [/The Team(<\/p>.*?)The Founders/s, 'Research, Production and Sales$1Team'],
    117: [/Our Customers(?=<\/header>)/, OTHER], 113: [/Field Highlights(?=<\/header>)/, OTHER], 118: [/Media Coverage(?=<\/header>)/, OTHER],
  }
  const headed = (num: number, html: string) => headings[num] ? html.replace(...headings[num]) : html
  return pages.map(([num, label, element]) => ({ num, label, html: headed(num, markup(element)) }))
}
