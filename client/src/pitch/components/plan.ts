import type { Values } from './editModel'
import { toRupees } from './editModel'

/** Plan figures are fixed in both currencies: ₹2.5 crore is shown as $270K whatever the day’s rate. Dollars in one lakh rupees. */
export const planRate = 1080
/** Income tax of a private limited company: 22%, plus 10% surcharge and 4% cess on it. */
export const incomeTax = 0.22 * 1.1 * 1.04
/** GST on cotton and jute bags, added to the bill and handed to the government. */
export const gst = 5
export const planYears = ['2027-28', '2028-29', '2029-30']
/** The round in lakh rupees, at the plan’s own rate. */
export const invested = (x: Values) => x.currency === 'USD' ? x.amount / planRate : toRupees(x.amount, x.currency) / 1e5

/** The three years after the round, in lakh rupees. */
export function forecast(x: Values) {
  return ([[x.target, x.fixed], [x.nextTarget, x.fixedNext], [x.lastTarget, x.fixedLast]] as const).map(([sales, fixed], i) => {
    const gross = sales * x.margin / 100, profit = gross - fixed, tax = Math.max(0, profit * incomeTax)
    return { year: planYears[i]!, sales, gst: sales * gst / 100, making: sales - gross, gross, fixed, profit, tax, net: profit - tax, mix: x.mix[Math.min(i + 1, 2)]! }
  })
}

/** One year more than the plan holds: sales and fixed costs both grow by this much after its last year. */
const later = 1.5
/** The three years after the investment is paid back, in lakh rupees. The last one is worked out from the year before it. */
export function laterYears(x: Values) {
  const [, second, third] = forecast(x) as [unknown, ReturnType<typeof forecast>[number], ReturnType<typeof forecast>[number]]
  return [second, third, { ...third, year: '2030-31', sales: third.sales * later, gross: third.gross * later, net: third.net * later }].map(({ year, sales, gross, net }) => ({ year, sales, gross, net }))
}

/** Month by month: sales climb in a straight line within each year and add up to its target. `left` is the money still to be earned back. */
export function months(x: Values) {
  let rate = x.thisYear / 12, before = -invested(x), after = before
  return forecast(x).flatMap(({ sales, fixed, profit }) => {
    const start = rate, step = (sales - 12 * start) / 78
    rate = start + 12 * step
    return Array.from({ length: 12 }, (_, i) => {
      const month = start + (i + 1) * step, made = month * x.margin / 100 - fixed / 12
      before += made
      after += made * (profit > 0 ? 1 - incomeTax : 1)
      return { sales: month, made, before, after }
    })
  })
}

const first = (found: number) => found < 0 ? null : found + 1
/** The months in which profit starts, the round is earned back, and it is earned back after income tax. Null when later than three years. */
export function milestones(x: Values) {
  const list = months(x)
  return {
    profit: first(list.findIndex(m => m.made > 0)),
    even: first(list.findIndex(m => m.before >= 0)),
    afterTax: first(list.findIndex(m => m.after >= 0)),
  }
}
/**
 * Where the sales of a year go, in lakh rupees. Profit first pays back the round; only what comes after that is ours.
 * The parts add up to the sales of the year.
 */
export function uses(x: Values) {
  let owed = invested(x)
  return forecast(x).map(({ year, sales, making, fixed, tax, net, mix }) => {
    const back = Math.min(owed, Math.max(0, net))
    owed -= back
    return { year, sales, making, fixed, tax, back, ours: Math.max(0, net - back), mix }
  })
}
/** The goal named on the Ask slide. The round is back with every cost and tax paid. */
export const evenGoal = (x: Values) => {
  const { afterTax } = milestones(x)
  return afterTax ? `Break-Even in ${afterTax} Months` : undefined
}
