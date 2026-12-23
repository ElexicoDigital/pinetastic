import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Search, X, ArrowUpRight, Plus } from 'lucide-react'
import { Brand } from '@/components/brand'
import { metadata } from '@/lib/metadata'

export const Route = createFileRoute('/catalog')({
  head: () => metadata('Pinetastic | Product Catalogue', 'Explore pine-fibre bags, waistcoats and pine biomass planters from Himachal Pradesh.'),
  component: CataloguePage,
})

const catalogue = [
  { code: 'ET-01', category: 'Bags', name: 'Executive Conference Bag', detail: 'Blue trim, a padded laptop compartment and a woven Patti border.', image: 742, price: 650 },
  { code: 'ET-02', category: 'Bags', name: 'Corporate Bag', detail: 'Brown handles and a patterned border on pine-cotton fabric.', image: 743, price: 650 },
  { code: 'ET-03', category: 'Bags', name: 'Corporate Tote', detail: 'A tall green bag with a patterned trim for conferences and events.', image: 744, price: 250 },
  { code: 'ET-04', category: 'Bags', name: 'Corporate Gift Bag', detail: 'A simple reusable green bag with contrasting handles.', image: 776, price: 150 },
  { code: 'ET-06', category: 'Planters', name: 'Pine Biomass Planters', detail: 'Textured pots moulded from pine-needle biomass.', image: 787 },
  { code: 'ET-10', category: 'Apparel', name: 'Himachali Nehru Waistcoat', detail: 'Pine fibre and pashmina wool with a traditional standing collar.', image: 869 },
]


type Item = typeof catalogue[number]

function Product({ item }: { item: Item }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { code, category, name, image, price, detail } = item
  const cost = price ? <>&#8377;{price} <small>+ printing</small></> : 'Price on request'
  const enquiry = `mailto:business@pinetastic.in?subject=${encodeURIComponent(code + ' ' + name)}`
  return <article>
    <button className="pine-photo" aria-label={`View ${name}`} onClick={() => dialog.current?.showModal()}>
      <img src={`/pine/${image}.png`} alt={name} />
      <span>{code}</span><Plus aria-hidden />
    </button>
    <div className="pine-line">
      <h2><button onClick={() => dialog.current?.showModal()}>{name}</button></h2>
      <strong>{cost}</strong>
    </div>
    <dialog ref={dialog} className="pine-detail" aria-label={name} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
      <div>
        <button className="pine-dismiss" aria-label="Close product" onClick={() => dialog.current?.close()}><X /></button>
        <img src={`/pine/${image}.png`} alt={name} />
        <section>
          <p className="kicker">{category} / {code}</p>
          <h2>{name}</h2><strong>{cost}</strong>
          <p>{detail}</p>
          <a href={enquiry}>Enquire About This Product <ArrowUpRight size={18} /></a>
        </section>
      </div>
    </dialog>
  </article>
}

function CataloguePage() {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const results = catalogue.filter(item => (filter === 'All' || item.category === filter) &&
    [item.name, item.category, item.code, item.detail].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <main className="pine-shop">
    <header><div className="wrap">
      <Brand />
      <label><Search size={18} /><input type="search" aria-label="Search products" placeholder="Search products or codes" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <Link to="/" className="pine-dismiss" aria-label="Close catalogue and go home" title="Home"><X /></Link>
    </div></header>
    <section className="wrap">
      <p className="kicker center">Himalayan Pine</p>
      <h1>Product Catalogue</h1>
      <nav aria-label="Filter products">
        {['All','Bags','Planters','Apparel'].map(group => <button key={group} aria-pressed={group === filter} onClick={() => setFilter(group)}>{group}</button>)}
        <span aria-live="polite">{results.length} {results.length === 1 ? 'product' : 'products'}</span>
      </nav>
      <div className="pine-list">
        {results.map(item => <Product item={item} key={item.code} />)}
      </div>
      {!results.length && <p>No products found. <button onClick={() => { setQuery(''); setFilter('All') }}>Show all products</button></p>}
    </section>
  </main>
}
