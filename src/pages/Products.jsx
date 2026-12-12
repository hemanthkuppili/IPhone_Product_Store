import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LayoutGrid, List, SlidersHorizontal, SearchX } from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import Filters from '../components/Filters.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { calcDiscountPercent } from '../utils/format.js'
import { PageIntro, HeroSlider, Lineup, BenefitsSection, KnowPhone, EssentialsSection } from './Home.jsx'

const blank = {
  cat: '',
  model: '',
  price: '',
  color: '',
  storage: '',
  condition: '',
  availability: '',
  discount: ''
}

export default function Products({ accessories = false, headphones = false, type = '' }) {
  const { products } = useStore()
  const [params] = useSearchParams()
  const [filters, setFilters] = useState({ ...blank, cat: params.get('cat') || '' })
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('newest')
  const [view, setView] = useState('grid')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setFilters({ ...blank, cat: params.get('cat') || '' })
    setQ('')
    setOpen(false)
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 260)
    return () => clearTimeout(t)
  }, [accessories, headphones, params])

  const pool = products.filter((p) => headphones
    ? p.type === 'accessory' && p.category === 'Headphones'
    : accessories
      ? p.type === 'accessory'
      : type === 'laptop' ? ['laptop', 'desktop'].includes(p.type)
        : type ? p.type === type : p.type === 'phone')
  const unique = (list) => [...new Set(list)]
  const [min, max] = filters.price ? filters.price.split('-').map(Number) : [0, Infinity]

  const sorters = {
    newest: (a, b) => (b.released || '').localeCompare(a.released || ''),
    popular: (a, b) => (b.popularity || 0) - (a.popularity || 0),
    rating: (a, b) => (b.rating || 0) - (a.rating || 0),
    low: (a, b) => a.pricePending !== b.pricePending ? Number(a.pricePending) - Number(b.pricePending) : a.pricePending ? 0 : a.price - b.price,
    high: (a, b) => a.pricePending !== b.pricePending ? Number(a.pricePending) - Number(b.pricePending) : a.pricePending ? 0 : b.price - a.price
  }

  const list = pool
    .filter((p) => {
      const text = `${p.name} ${p.category} ${p.description || ''}`.toLowerCase()
      const matchesQ = text.includes(q.trim().toLowerCase())
      const matchesCat =
        !filters.cat ||
        (filters.cat === 'latest' ? p.released >= '2025-09' : p.category === filters.cat)
      const matchesModel = !filters.model || p.name === filters.model
      const matchesPrice = !filters.price || (!p.pricePending && p.price >= min && p.price < max)
      const matchesColor = !filters.color || p.colors?.some((c) => c.name === filters.color)
      const matchesStorage = !filters.storage || p.storage?.some((s) => s.size === filters.storage)
      const matchesCondition = !filters.condition || (p.condition || 'New') === filters.condition
      const matchesAvailability =
        !filters.availability ||
        (filters.availability === 'in' ? p.stock > 0 : p.stock <= 0)
      const matchesDiscount =
        !filters.discount || calcDiscountPercent(p.price, p.originalPrice) > 0

      return (
        matchesQ &&
        matchesCat &&
        matchesModel &&
        matchesPrice &&
        matchesColor &&
        matchesStorage &&
        matchesCondition &&
        matchesAvailability &&
        matchesDiscount
      )
    })
    .sort(sorters[sort])

  const clear = () => {
    setFilters(blank)
    setQ('')
    setSort('newest')
  }

  const poolCategories = unique(pool.map((p) => p.category).filter(Boolean))
  const title = headphones ? 'Headphones' : accessories ? 'Accessories' : type === 'tablet' ? 'Explore iPad' : type === 'laptop' ? 'Explore Mac' : 'Explore iPhone'
  const blurb = headphones ? 'Sound, comfort and controls for your everyday listening.' : accessories ? 'Small details and useful extras for your daily setup.' : `Explore the ${type === 'tablet' ? 'tablet' : type === 'laptop' ? 'computer' : 'phone'} line-up and compare the details that matter to you.`

  return (
    <div className="category-page">
      <PageIntro products={pool} title={title} blurb={blurb} />
      <HeroSlider products={pool} slideIds={!type && !accessories && !headphones ? ['iphone-18-pro-max', 'iphone-18-pro', 'iphone-17e'] : []} />
      <Lineup phones={pool} />
      <div className="page wrap category-list">

      <div className="toolbar">
        <input
          className="input grow"
          placeholder={accessories ? 'Search accessories...' : `Search ${type === 'tablet' ? 'iPad' : type === 'laptop' ? 'Mac' : 'iPhone'} models or features...`}
          aria-label="Search products"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
          <option value="newest">Newest Arrivals</option>
          <option value="popular">Popularity</option>
          <option value="rating">Highest Rated</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
        <button type="button" className="btn ghost filter-toggle" onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={15} /> Filters
        </button>
        <button type="button" className={`icon-btn ${view === 'grid' ? 'on' : ''}`} onClick={() => setView('grid')} aria-label="Grid view">
          <LayoutGrid size={18} />
        </button>
        <button type="button" className={`icon-btn ${view === 'list' ? 'on' : ''}`} onClick={() => setView('list')} aria-label="List view">
          <List size={18} />
        </button>
      </div>

      {open && <button type="button" className="filter-backdrop" aria-label="Close filters" onClick={() => setOpen(false)} />}
      <div className={`filters ${open ? 'open' : ''}`} role={open ? 'dialog' : undefined} aria-modal={open ? 'true' : undefined} aria-label="Product filters">
        <div className="filter-drawer-head"><b>Filters</b><button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close filters">×</button></div>
        <Filters
          value={filters}
          set={(k, v) => setFilters({ ...filters, [k]: v })}
          accessories={accessories}
          categories={poolCategories}
          models={pool.map((p) => p.name)}
          colors={unique(pool.flatMap((p) => (p.colors || []).map((c) => c.name)))}
          sizes={unique(pool.flatMap((p) => (p.storage || []).map((s) => s.size)))}
        />
        <button type="button" className="btn ghost" onClick={clear}>Clear all</button>
        <button type="button" className="btn filter-apply" onClick={() => setOpen(false)}>Show {list.length} products</button>
      </div>

      <p className="muted small">
        Showing {list.length} {list.length === 1 ? 'product' : 'products'}
      </p>

      {loading ? (
        <div className="grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}
        </div>
      ) : list.length ? (
        <div className={view === 'grid' ? 'grid' : 'list'}>
          {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      ) : (
        <div className="empty card pad">
          <SearchX size={40} />
          <h2>No matching products</h2>
          <p className="muted">Try adjusting your search term or clearing active filters.</p>
          <button type="button" className="btn" onClick={clear}>Clear all filters</button>
        </div>
      )}
      </div>
      <BenefitsSection />
      {!type && !accessories && !headphones && <KnowPhone />}
      <EssentialsSection products={products} />
    </div>
  )
}
