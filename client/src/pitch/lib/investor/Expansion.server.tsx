import { ExternalLink } from 'lucide-react'
import type { CSSProperties } from 'react'
import { forecast } from '@/pitch/components/plan'
import { deckValues, lakhs } from './seedDeck.server'

/** When a moving part starts, in seconds after the page opens. */
const at = (s: number) => ({ '--t': `${s}s` }) as CSSProperties
const HOME = '#07634a', HILL = '#17b978'
// The dotted world map is drawn from 168° west and 75° north.
const px = (lon: number) => (lon + 168) * (1168 / 360), py = (lat: number) => (75 - lat) * (1168 / 360)
const INDIA = { x: px(78.5), y: py(22) }
const PLACES = [
  { name: 'Europe', x: px(9), y: py(50), wait: 1.7, tone: '#2b9462', up: true },
  { name: 'Gulf', x: px(54), y: py(24), wait: 2.7, tone: '#c08a2c', up: false },
  { name: 'North America', x: px(-88), y: py(40), wait: 2.9, tone: '#c08a2c', up: false },
]

/** From Himachal to India and then abroad, one step a year. */
export function Expansion() {
  const v = deckValues()
  const [one, two, three] = forecast(v)
  const steps = [
    { year: '2026-27, Today', where: 'Himachal', how: 'Offline deals', sales: v.thisYear, tone: HILL },
    { year: '2027-28', where: 'All India', how: 'Online store, first orders from Europe', sales: one!.sales, tone: '#063f2c' },
    { year: '2028-29', where: 'Europe', how: 'Adding cellulose and lignin', sales: two!.sales, tone: '#2b9462' },
    { year: '2029-30', where: 'Gulf, North America', how: 'Selling with partner brands', sales: three!.sales, tone: '#c08a2c' },
  ]
  return (
    <details className="ue-details" data-ue-group="market">
      <summary className="mp-open"><span>Expansion Plan</span><ExternalLink size={15} strokeWidth={2} aria-hidden="true"/></summary>
      <div className="mp-sheet" role="dialog" aria-label="Expansion plan">
        <p className="ue-kicker">Expansion Plan</p>
        <h3>From Himachal to India, <em>Then the World</em></h3>
        <div className="mp-india">
          <img src="/pine/plan/india-base.svg" alt="India, opened from Himachal Pradesh outwards"/>
          {[3, 2, 1].map(n => <img key={n} className="mp-wave" style={at(.5)} src={`/pine/plan/india-open-${n}.svg`} alt=""/>)}
          <img src="/pine/plan/india-himachal-emerald.svg" alt=""/>
          <svg viewBox="0 0 560 629" aria-hidden="true" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="25">
            <circle className="mp-ping" cx="177" cy="107" r="9" fill={HILL}/><circle cx="177" cy="107" r="7" fill="#fff"/>
            <path d="M191 101L262 74" stroke={HOME} strokeWidth="2"/><text x="270" y="80" fill={HOME}>Himachal</text>
          </svg>
        </div>
        <svg className="mp-world" viewBox="-4 -4 1176 422" aria-hidden="true" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="23">
          <image href="/pine/plan/world-dots-emerald.svg" x="-4" y="-4" width="1176" height="422"/>
          {PLACES.map(({ name, x, y, wait, tone, up }) => (
            <g key={name}>
              <path className="mp-draw" pathLength={1} style={at(wait - .7)} d={`M${INDIA.x} ${INDIA.y}Q${(INDIA.x + x) / 2} ${Math.min(INDIA.y, y) - Math.abs(INDIA.x - x) * .22} ${x} ${y}`} fill="none" stroke={tone} strokeWidth="2.500"/>
              <g className="mp-late" style={at(wait)}><circle cx={x} cy={y} r="8" fill="#fff" stroke={tone} strokeWidth="4"/>
                <text x={x} y={up ? y - 18 : y + 34} textAnchor="middle" fill="#0c3a29" stroke="#f6fbf8" strokeWidth="6" paintOrder="stroke">{name}</text></g>
            </g>
          ))}
          <circle className="mp-ping" cx={INDIA.x} cy={INDIA.y} r="10" fill={HILL}/><circle cx={INDIA.x} cy={INDIA.y} r="9" fill={HOME} stroke="#fff" strokeWidth="3"/>
          <text x={INDIA.x + 18} y={INDIA.y + 30} fill={HOME} stroke="#f6fbf8" strokeWidth="6" paintOrder="stroke">India</text>
        </svg>
        <ol className="mp-years">
          {steps.map(({ year, where, how, sales, tone }, i) => (
            <li key={year} style={{ ...at(.4 + i * .8), borderColor: tone }}><small>{year}</small><strong>{where}</strong><span>{how}</span><b>{lakhs(sales)}</b></li>
          ))}
        </ol>
        <p className="mp-note">Planned sales of each year. Map of India: DataMeet, CC BY.</p>
      </div>
    </details>
  )
}
