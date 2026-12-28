import { z } from 'zod'

export const MAX_PARTS = 10
export type Fund = { label: string; pct: number }
export function totalPercent(rows: Fund[]) {
  return rows.reduce((sum, row) => sum + Math.round((row.pct || 0) * 100), 0) / 100
}

export const allocationSchema = z.array(z.object({
  label: z.string().trim().min(1).max(32),
  pct: z.number().positive().max(100).refine(n => Number(n.toFixed(2)) === n),
})).min(1).max(MAX_PARTS).refine(rows => totalPercent(rows) === 100)

// Split integer percentages in basis points, distributing leftover cents by largest remainder.
export function amounts(rows: Fund[], amount: number) {
  const shares = rows.map(r => (r.pct || 0) * amount / 100)
  if (!Number.isSafeInteger(amount) || totalPercent(rows) !== 100) return shares
  const parts = rows.map((r,i) => {
    const units = amount * Math.round(r.pct * 100)
    return {i, cents: Math.floor(units / 100), remainder: units % 100}
  })
  const extras = amount * 100 - parts.reduce((sum, p) => sum + p.cents, 0)
  for (const p of [...parts].sort((a,b) => b.remainder - a.remainder).slice(0,extras)) p.cents++
  return parts.map(p => p.cents / 100)
}
