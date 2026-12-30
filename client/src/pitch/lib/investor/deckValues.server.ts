import type { Fund } from '@/pitch/components/allocations'
import type { Published, Values } from '@/pitch/components/editModel'

// The published figures of the deck. They stay on the server until an investor has signed in.
const cost = (price: number, raw: number, mfg: number, pack: number) => ({ price, raw, mfg, pack })
const units = {
  laptop: cost(650, 51, 141, 20), conference: cost(180, 22, 42, 20), folder: cost(180, 11, 40, 20), jacket: cost(2200, 82, 570, 20),
  gift: cost(180, 22, 42, 20), shawl: cost(900, 40, 86, 20), stole: cost(1200, 77, 72, 20), cap: cost(250, 14, 75, 20), lace: cost(270, 32, 28, 10),
}
/** Average profit left from the price of a product, after its raw material, making and packing. Every product counts once. */
const averageMargin = Math.round(Object.values(units).reduce((sum, u) => sum + 100 * (1 - (u.raw + u.mfg + u.pack) / u.price), 0) / Object.keys(units).length)
/** Lowest and highest price on the product cards. Both are the same for a single price. */
const cardPrices = { laptop: [600, 900], conference: [250, 300], folder: [150, 250], jacket: [2200, 2200], gift: [150, 150] }

/** The five groups of the plan. Each has its own heads on the Full Breakdown page. */
const equityFunds: Fund[] = [
  { label: 'Making the Product', pct: 41.2 },
  { label: 'Marketing and Sales', pct: 30 },
  { label: 'Team', pct: 14 },
  { label: 'Tech and Legal', pct: 8.8 },
  { label: 'Safety Reserve', pct: 6 },
]
const grantFunds: Fund[] = [
  { label: 'Fiber R&D and Samples', pct: 30 },
  { label: 'Machinery and Equipment', pct: 25 },
  { label: 'Raw Materials', pct: 15 },
  { label: 'Lab Testing', pct: 15 },
  { label: 'Patents and IPR', pct: 5 },
  { label: 'Travel and Events', pct: 5 },
  { label: 'Contingency', pct: 5 },
]

export const defaults: Values = {
  texts: {},
  lead: 'WASTE TO WEALTH', tagline: 'Forest Biomass Into', taglineBold: 'Natural Fibers',
  // Sources and sums are explained beside the Market slide.
  wearBase: 12.8, wearNext: 22.845, bagBase: 9.2, bagNext: 14.8, sam: 3.8581,
  units, cards: cardPrices,
  previous: 493903.57, ytd: 1600000, orderRevenue: 1535160, orderCost: 565262,
  won: [450000, 300000, 700000, 500000, 400000], scaling: 500000,
  // The margin comes from the unit costs. Team, rent, marketing and tax are not in them, so they come off in the plan.
  // Sales of 2029-30 and the fixed costs after 2027-28 are our own assumptions: sales double again, fixed costs grow slower.
  thisYear: 22, target: 250, nextTarget: 500, lastTarget: 1000, margin: averageMargin, fixed: 52, fixedNext: 90, fixedLast: 150,
  mix: [[30, 0, 70], [52, 20, 28], [55, 20, 25]],
  stage: 'Pre-Seed', amount: 100000, currency: 'USD', grant: false, equity: 2, milestone: 'Break-Even in 13 Months',
  grantSource: 'Government Grants', equitySource: 'Angels / VC', equityFunds, grantFunds,
  preset: 'none', scheme: 'great', focus: 'prototype',
}

/** Money already received, by the id of the scheme in components/grants.ts. */
const granted: Published['granted'] = {
  'himpalam': '₹5 lakh from CSK HPKV',
  'nith': '₹4 lakh from NIT Hamirpur',
  'himcoste': '₹4.5 lakh from HIMCOSTE',
  'big': '₹7 lakh through C-CAMP',
}
export const published: Published = { values: defaults, granted }
