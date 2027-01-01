import type { Values } from './editModel'
import { toRupees } from './editModel'

/** Plan figures are fixed in both currencies: ₹2.5 crore is shown as $270K whatever the day’s rate. Dollars in one lakh rupees. */
export const planRate = 1080
/** GST on cotton and jute bags, added to the bill and handed to the government. */
export const gst = 5
export const planYears = ['2027-28', '2028-29', '2029-30']
/** The round in lakh rupees, at the plan’s own rate. */
export const invested = (x: Values) => x.currency === 'USD' ? x.amount / planRate : toRupees(x.amount, x.currency) / 1e5

/** The three years after the round, in lakh rupees. Profit is before income tax everywhere in the deck. */
export function forecast(x: Values) {
  return ([[x.target, x.fixed], [x.nextTarget, x.fixedNext], [x.lastTarget, x.fixedLast]] as const).map(([sales, fixed], i) => {
    const gross = sales * x.margin / 100, profit = gross - fixed
    return { year: planYears[i]!, sales, gst: sales * gst / 100, making: sales - gross, gross, fixed, profit, mix: x.mix[Math.min(i + 1, 2)]! }
  })
}

/** One year more than the plan holds: sales and fixed costs both grow by this much after its last year. */
const later = 1.5
/** The three years after the investment is paid back, in lakh rupees. The last one is worked out from the year before it. */
export function laterYears(x: Values) {
  const [, second, third] = forecast(x) as [unknown, ReturnType<typeof forecast>[number], ReturnType<typeof forecast>[number]]
  return [second, third, { ...third, year: '2030-31', sales: third.sales * later, gross: third.gross * later, profit: third.profit * later }].map(({ year, sales, gross, profit }) => ({ year, sales, gross, profit }))
}

/** Month by month: sales climb in a straight line within each year and add up to its target. `left` is the money still to be earned back. */
export function months(x: Values) {
  let rate = x.thisYear / 12, left = -invested(x)
  return forecast(x).flatMap(({ sales, fixed }) => {
    const start = rate, step = (sales - 12 * start) / 78
    rate = start + 12 * step
    return Array.from({ length: 12 }, (_, i) => {
      const month = start + (i + 1) * step, made = month * x.margin / 100 - fixed / 12
      left += made
      return { sales: month, made, left }
    })
  })
}

const first = (found: number) => found < 0 ? null : found + 1
/** The months in which profit starts and the round is earned back. Null when later than three years. */
export function milestones(x: Values) {
  const list = months(x)
  return {
    profit: first(list.findIndex(m => m.made > 0)),
    even: first(list.findIndex(m => m.left >= 0)),
  }
}
/**
 * Where the sales of a year go, in lakh rupees. Profit first pays back the round; only what comes after that is ours.
 * The parts add up to the sales of the year.
 */
export function uses(x: Values) {
  let owed = invested(x)
  return forecast(x).map(({ year, sales, making, fixed, profit, mix }) => {
    const back = Math.min(owed, Math.max(0, profit))
    owed -= back
    return { year, sales, making, fixed, back, ours: Math.max(0, profit - back), mix }
  })
}
/** The goal named on the Ask slide. Profit before income tax has earned the round back. */
export const evenGoal = (x: Values) => {
  const { even } = milestones(x)
  return even ? `Break-Even in ${even} Months` : undefined
}
