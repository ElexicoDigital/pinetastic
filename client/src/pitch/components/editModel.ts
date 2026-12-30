import { useEffect, useState } from 'react'
import { z } from 'zod'
import { allocationSchema } from './allocations'

// The figures behind the slides. The server draws the slides from them (lib/investor/seedDeck.server.tsx);
// words are changed in the browser (TextEdits.tsx).
const text = (n: number) => z.string().trim().min(1).max(n)
const pct = z.number().min(0).max(100)
const shares = z.array(pct).length(3)
const rupees = z.number().min(0).max(1e10)
/** Yearly plan figures, in lakh rupees. */
const lakh = z.number().positive().max(100000)
const billion = z.number().positive().max(9999)
export const currencies = ['USD', 'INR', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD', 'JPY'] as const

const unit = z.object({ price: z.number().positive().max(1e6), raw: rupees, mfg: rupees, pack: rupees })
export const unitKeys = ['laptop', 'conference', 'folder', 'jacket', 'gift', 'shawl', 'stole', 'cap', 'lace'] as const
export type UnitKey = (typeof unitKeys)[number]
/** Lowest and highest price on the product cards. Both are the same for a single price. */
export const cardKeys = ['laptop', 'conference', 'folder', 'jacket', 'gift'] as const
export type CardKey = (typeof cardKeys)[number]
const each = <K extends string, S extends z.ZodTypeAny>(keys: readonly K[], schema: S) =>
  z.object(Object.fromEntries(keys.map(k => [k, schema])) as Record<K, S>)

const words = z.record(z.string().max(400), z.string().max(400))
export const schema = z.object({
  // Changed words: slide number, or "all", then the original words.
  texts: z.record(z.string().max(4), words),
  lead: text(26), tagline: text(34), taglineBold: text(30),
  // Worldwide markets in billion US dollars, 2025 and 2033, and the India and Europe market.
  wearBase: billion, wearNext: billion, bagBase: billion, bagNext: billion, sam: billion,
  units: each(unitKeys, unit), cards: each(cardKeys, z.array(z.number().positive().max(1e6)).length(2)),
  previous: rupees.min(1), ytd: rupees, orderRevenue: rupees.min(1), orderCost: rupees,
  won: z.array(rupees).length(5), scaling: rupees,
  thisYear: lakh, target: lakh, nextTarget: lakh, lastTarget: lakh, margin: pct.min(1),
  // Team, rent, marketing and other costs of each year that do not grow with every sale.
  fixed: lakh, fixedNext: lakh, fixedLast: lakh,
  mix: z.array(shares).length(3),
  stage: z.enum(['Pre-Seed', 'Seed']), amount: z.number().int().min(1).max(9999999999), currency: z.enum(currencies),
  grant: z.boolean(), equity: pct, milestone: text(68), grantSource: text(32), equitySource: text(32),
  equityFunds: allocationSchema, grantFunds: allocationSchema,
  // A whole deck in the pattern of one grant. "none" is our own pitch deck.
  preset: z.enum(['none', 'raftaar']),
  scheme: z.string().max(20), focus: z.enum(['prototype', 'research', 'testing', 'market']),
})
export type Values = z.infer<typeof schema>
/** The published figures and the grants already won. They arrive after signing in, so no public file holds them. */
export type Published = { values: Values; granted: Record<string, string> }
export let defaults = {} as Values
export let granted: Published['granted'] = {}
export function publish(from: Published) { defaults = from.values; granted = from.granted }

/** Why these values cannot be shown, or undefined. */
export function problem(input: Values): string | undefined {
  for (const key of ['equityFunds', 'grantFunds'] as const) {
    if (!allocationSchema.safeParse(input[key]).success) {
      return (key === 'grantFunds' ? 'Grants' : 'Private Equity') + ': name every allocation and use positive percentages totalling 100%.'
    }
  }
  const parsed = schema.safeParse(input)
  if (!parsed.success) return 'Please check ' + parsed.error.issues[0]?.path.join(' ') + ' and try again.'
  const v = parsed.data, sum = (list: number[]) => Number(list.reduce((a, b) => a + b, 0).toFixed(2))
  if (v.mix.some(year => sum(year) !== 100)) return 'The buyers of each year must total 100%.'
  if (v.sam > v.wearBase + v.bagBase) return 'SAM cannot exceed TAM.'
  if (v.orderCost > v.orderRevenue) return 'Order cost cannot exceed order revenue.'
  if (v.scaling > sum(v.won)) return 'The scaling grant cannot exceed all grants.'
  if (Object.values(v.cards).some(([low, high]) => low! > high!)) return 'Each lowest price must be at or below its highest.'
  if (Object.values(v.units).some(u => u.raw + u.mfg + u.pack > u.price)) return 'A product cannot cost more than its selling price.'
  if (v.fixed / (v.margin / 100) > v.target) return 'Break-even sales cannot be above the next year’s sales.'
  return undefined
}

/** Dollars at fixed rates of 24 Dec 2026, for rounds entered in other currencies. The dirham is pegged. */
const PER_USD: Record<string, number> = { USD: 1, EUR: 0.935, GBP: 0.7828, AED: 3.6725, SGD: 1.2991, CAD: 1.4364, AUD: 1.5345, JPY: 161.95 }
export const toRupees = (amount: number, from: string) => from === 'INR' ? amount : amount / (PER_USD[from] ?? 1) * 92.31
export const money = (amount: number, currency: string) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount)

const snapshot = z.object({ id: z.string(), expires: z.number(), minutes: z.number().int().min(0).max(300), values: schema })
type Session = z.infer<typeof snapshot>
// Kept for this tab only. An older format is dropped.
const storageKey = 'pinetastic:deck:edits:v2'
function clear() { try { sessionStorage.removeItem(storageKey) } catch { /* Storage disabled */ } }
function restore(): Session | null {
  try {
    const saved = snapshot.safeParse(JSON.parse(sessionStorage.getItem(storageKey) || 'null'))
    if (saved.success && saved.data.expires > Date.now()) return saved.data
  } catch { /* Not readable */ }
  clear()
  return null
}
export function useEdits() {
  // The page is first drawn on the server, which has no saved edits.
  const [session, setSession] = useState<Session | null>(null)
  const [restored, setRestored] = useState(false)
  useEffect(() => { setSession(restore()); setRestored(true) }, [])
  const reset = () => { clear(); setSession(null) }
  useEffect(() => {
    if (!session?.expires) return
    const check = () => { if (Date.now() >= session.expires) reset() }
    const timer = setTimeout(check, Math.max(0, session.expires - Date.now() + 10))
    document.addEventListener('visibilitychange', check)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', check) }
  }, [session])
  function save(input: Values, minutes: number) {
    const wrong = problem(input)
    if (wrong) return wrong
    const values = schema.parse(input)
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 300) return 'Choose up to 300 minutes.'
    if (JSON.stringify(values) === JSON.stringify(schema.parse(defaults))) { reset(); return undefined }
    const next = { values, minutes, id: crypto.randomUUID(), expires: minutes ? Date.now() + minutes * 60000 : 0 }
    if (minutes) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(next)) }
      catch { return 'Storage unavailable. Choose Until Refresh.' }
    } else clear()
    setSession(next)
    return undefined
  }
  return { session, restored, save, reset }
}
