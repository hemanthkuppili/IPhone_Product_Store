import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BatteryFull, Camera, ChevronRight, CreditCard, Headphones, Laptop, LockKeyhole, Pause, Play, Plus, RotateCcw, Smartphone, Tablet, Truck, Wrench } from 'lucide-react'
import { useStore, money } from '../context/StoreContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductVisual from '../components/ProductVisual.jsx'
import { Reveal } from '../components/UI.jsx'

const serviceCards = [
  [RotateCcw, 'Exchange options', 'Review indicative trade-in options for eligible devices.'],
  [CreditCard, 'Flexible checkout', 'See available payment choices before placing an order.'],
  [Wrench, 'Setup guidance', 'A clear first-day setup checklist for your next device.'],
  [Truck, 'Delivery updates', 'Follow order progress from packing to delivery.']
]
const features = [
  ['Design', 'Comfortable by design', 'A considered shape, tactile finishes and a display that feels natural in your hand.'],
  ['Camera', 'Ready for every detail', 'Explore the camera tools and capture styles that fit your everyday moments.'],
  ['Battery', 'Power through your day', 'See battery and charging details beside every model before choosing.'],
  ['Privacy', 'Your choices stay yours', 'Review privacy information and account choices before you decide.']
]

export function PageIntro({ products = [], title = 'Find your next favourite.', blurb = 'A thoughtful guide to phones, tablets, computers and the things that go with them.' }) {
  const featured = [...products].sort((a, b) => (b.released || '').localeCompare(a.released || ''))
  return <section className="catalog-intro wrap">
    <div><span className="eyebrow">THE NEXORA DEVICE EDIT</span><h1>{title}</h1><p className="muted">{blurb}</p></div>
    <div className="device-quick-links" aria-label="Featured devices">
      {featured.slice(0, 7).map((p) => <Link className="device-quick-link" to={`/product/${p.id}`} key={p.id}>
        <span className="device-quick-icon"><ProductVisual product={p} color={p.imageColor || p.colors?.[0]?.name} className="quick-device-visual"/></span><span>{p.name.replace('iPhone ', '')}</span>{p.released >= '2026-03' && <b>New</b>}
      </Link>)}
    </div>
  </section>
}

export function HeroSlider({ products, slideIds = ['iphone-18-pro-max', 'iphone-18-pro', 'iphone-17e'] }) {
  const reduce = useReducedMotion()
  const slides = useMemo(() => {
    const preferred = slideIds.map((id) => products.find((p) => p.id === id)).filter(Boolean)
    return preferred.length ? preferred : products.slice(0, 3)
  }, [products, slideIds])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const product = slides[active]
  useEffect(() => {
    if (paused || reduce || slides.length < 2) return undefined
    const timer = window.setInterval(() => setActive((n) => (n + 1) % slides.length), 6500)
    return () => window.clearInterval(timer)
  }, [paused, reduce, slides.length])
  if (!product) return null
  return <section className="banner-section wrap" aria-label="Featured products">
    <div className="banner-track">
      <AnimatePresence mode="wait">
        <motion.article className="feature-banner" key={product.id} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -18 }} transition={{ duration: .34 }}>
          <div className="feature-banner-copy"><span className="eyebrow">FEATURED · {product.category}</span><h2>{product.name}</h2><p>Explore finishes and key specifications for this model.</p>
            <div className="row"><Link className="btn ghost" to={`/product/${product.id}`}>Learn more <ChevronRight size={16} /></Link><Link className="btn" to={`/product/${product.id}`}>Buy · {money(product.price)} <ArrowRight size={16} /></Link></div>
            <div className="banner-spec-pills"><span>{product.specs?.chip || 'Details in product guide'}</span><span>{product.specs?.display || 'Explore the details'}</span></div>
          </div>
          <motion.div
            className="feature-banner-device"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Link to={`/product/${product.id}`} aria-label={`Open ${product.name}`}><ProductVisual product={product} color={product.imageColor} className="hero-phone" /></Link>
          </motion.div>
        </motion.article>
      </AnimatePresence>
      <aside className="banner-peek" aria-hidden="true"><span>UP NEXT</span><strong>{slides[(active + 1) % slides.length]?.name}</strong></aside>
    </div>
    <div className="banner-controls"><div className="banner-dots" role="tablist" aria-label="Choose featured product">{slides.map((p, i) => <button key={p.id} className={i === active ? 'active' : ''} aria-label={`Show ${p.name}`} aria-selected={i === active} onClick={() => setActive(i)}><span /></button>)}</div>
      <div className="banner-arrows"><button className="icon-btn" aria-label="Previous featured product" onClick={() => setActive((active + slides.length - 1) % slides.length)}><ArrowLeft size={18}/></button><button className="icon-btn" aria-label="Next featured product" onClick={() => setActive((active + 1) % slides.length)}><ArrowRight size={18}/></button><button className="icon-btn" aria-label={paused ? 'Resume slides' : 'Pause slides'} onClick={() => setPaused(!paused)}>{paused ? <Play size={17}/> : <Pause size={17}/>}</button></div>
    </div>
  </section>
}

export function Lineup({ phones }) {
  const scroll = (dir) => document.querySelector('.lineup-rail')?.scrollBy({ left: dir * 340, behavior: 'smooth' })
  return <section className="section wrap lineup-section">
    <Reveal><div className="between lineup-heading"><div><span className="eyebrow">A CLEARER CHOICE</span><h2 className="title">Explore the line-up</h2><p className="muted">Compare the essentials, then open any model for the full details.</p></div><div className="banner-arrows"><button className="icon-btn" aria-label="Scroll products left" onClick={() => scroll(-1)}><ArrowLeft size={18}/></button><button className="icon-btn" aria-label="Scroll products right" onClick={() => scroll(1)}><ArrowRight size={18}/></button></div></div></Reveal>
    <div className="lineup-rail">{phones.map((p, i) => <Reveal key={p.id} delay={i * .035} className="lineup-card-wrap"><LineupCard product={p}/></Reveal>)}</div>
  </section>
}

function LineupCard({ product }) {
  const [color, setColor] = useState(product.imageColor || product.colors?.[0]?.name || '')
  return <article className="lineup-card"><Link to={`/product/${product.id}`} className="lineup-product-image"><ProductVisual product={product} color={color}/></Link><div className="swatches" aria-label={`${product.name} colours`}>{product.colors?.slice(0,5).map(c => <button key={c.name} type="button" className={`swatch ${color === c.name ? 'on' : ''}`} title={c.name} aria-label={`${product.name} ${c.name}`} aria-pressed={color === c.name} style={{background:c.hex}} onClick={()=>setColor(c.name)}/>)}</div><h3>{product.name}</h3><p className="muted small lineup-desc">Compare {product.specs?.chip || 'product details'}, finish choices and {product.storage?.length ? 'storage options' : 'key specifications'}.</p><b>{product.pricePending || product.price <= 0 ? 'Price to be added' : money(product.price)}</b><div className="row"><Link className="btn ghost" to={`/product/${product.id}`}>Details</Link><Link className="btn" to={`/product/${product.id}`}>Choose</Link></div></article>
}

export function KnowPhone() {
  const [open, setOpen] = useState(null)
  return <section className="section wrap">
    <Reveal><span className="eyebrow">MADE FOR EVERYDAY</span><h2 className="title">Get to know iPhone</h2><p className="muted">Four useful starting points. Open a card to see what to compare.</p></Reveal>
    <div className="know-grid">{features.map(([name,title,body], i) => <Reveal key={name} delay={i * .04}><article className={`know-card know-card-${i+1}`}><span className="know-index">0{i+1}</span><div className="know-icon">{i===0?<Smartphone/>:i===1?<Camera/>:i===2?<BatteryFull/>:<LockKeyhole/>}</div><h3>{title}</h3><p className="muted">{body}</p><button className="know-more" aria-expanded={open===name} onClick={()=>setOpen(open===name?null:name)}><Plus size={18}/><span className="sr-only">{open===name?'Close':'Open'} details for {name}</span></button>{open===name&&<motion.p className="know-extra" initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}}>Compare {name.toLowerCase()} specifications across the product cards and detailed model pages.</motion.p>}</article></Reveal>)}</div>
  </section>
}

export function BenefitsSection() {
  return <section className="section service-section"><div className="wrap"><Reveal><span className="eyebrow">NEXORA SERVICES</span><h2 className="title">Why shop at NEXORA</h2><p className="muted">Helpful guidance as you choose your next device.</p></Reveal><div className="service-grid">{serviceCards.map(([Icon,title,body],i)=><Reveal key={title} delay={i*.04}><article className="service-card"><Icon size={22}/><h3>{title}</h3><p className="muted small">{body}</p></article></Reveal>)}</div></div></section>
}

export function EssentialsSection({ products = [] }) {
  const headphones = products.find((p) => p.category === 'Headphones')
  const everyday = products.find((p) => p.type === 'accessory' && p.category !== 'Headphones')
  const items = [headphones, everyday].filter(Boolean)
  return <section className="section wrap essentials-section"><Reveal><div className="between"><div><span className="eyebrow">THE EVERYDAY EXTRAS</span><h2 className="title">Essentials</h2><p className="muted">Useful additions for the small moments around your device.</p></div><Link className="link" to="/accessories">View accessories <ArrowRight size={15}/></Link></div></Reveal><div className="essentials-grid">{items.map((p,i)=><Reveal key={p.id} delay={i*.06}><Link className={`essential-card essential-${i+1}`} to={`/product/${p.id}`}><div><span className="eyebrow">NEXORA ESSENTIALS</span><h3>{p.name}</h3><p className="muted">{p.description}</p><b>{p.pricePending || p.price <= 0 ? 'Price to be added' : money(p.price)}</b><span className="btn">Explore <ArrowRight size={15}/></span></div><ProductVisual product={p} color={p.colors?.[0]?.name}/></Link></Reveal>)}</div></section>
}

export default function Home() {
  const { products } = useStore()
  const phones = products.filter((p) => p.type === 'phone')
  return <div className="nexora-home">
    <PageIntro products={phones}/>
    <HeroSlider products={phones}/>
    <Lineup phones={phones}/>
    <BenefitsSection/>
    <KnowPhone/>
    <EssentialsSection products={products}/>
  </div>
}
