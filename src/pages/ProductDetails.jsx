import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Minus,
  Plus,
  ShoppingBag,
  PackageX,
  Star,
  Monitor,
  Camera,
  Battery,
  Cpu,
  MapPin,
  ShieldCheck,
  GitCompare,
  Check,
  Box,
  Wifi,
  Smartphone,
  RotateCcw
} from 'lucide-react'
import ProductGallery from '../components/ProductGallery.jsx'
import ProductCard, { Heartbtn } from '../components/ProductCard.jsx'
import ProductVisual from '../components/ProductVisual.jsx'
import { Empty } from '../components/UI.jsx'
import { useStore, money, priceOf } from '../context/StoreContext.jsx'
import { catalogueImageColors } from '../data/productImages.js'
import { calcDiscountPercent } from '../utils/format.js'
import { flyProductToBag } from '../utils/cartMotion.js'

export default function ProductDetails() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    find,
    products,
    reviews,
    addReview,
    addToCart,
    viewed,
    session,
    openAuthModal,
    compareIds,
    toggleCompare,
    settings,
    notify
  } = useStore()
  const navigate = useNavigate()
  const product = find(id)

  const [color, setColor] = useState(() => searchParams.get('color') || '')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [pin, setPin] = useState('')
  const [pinMessage, setPinMessage] = useState('')
  const [adding, setAdding] = useState(false)
  const [compareWithId, setCompareWithId] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [galleryElement, setGalleryElement] = useState(null)

  useEffect(() => {
    setColor(searchParams.get('color') || '')
    setSize('')
    setQty(1)
    setPinMessage('')
    const other = products.find((p) => p.type !== 'accessory' && p.id !== id)
    setCompareWithId(other?.id || '')
  }, [id])

  useEffect(() => {
    const requested = searchParams.get('color')
    if (requested && product?.colors?.some((entry) => entry.name === requested)) setColor(requested)
  }, [id, searchParams])

  useEffect(() => {
    if (product) viewed(id)
  }, [id])

  if (!product || product.enabled === false) {
    return (
      <div className="page wrap">
        <Empty icon={PackageX} title="Product not found" text="It may have been removed or disabled by the store." />
      </div>
    )
  }

  const imageColor = product.imageColor || catalogueImageColors[product.id]
  const activeColor = product.colors?.some((c) => c.name === color)
    ? color
    : product.colors?.find((c) => c.name === imageColor)?.name || product.colors?.[0]?.name || ''
  const activeSize = product.storage?.some((s) => s.size === size) ? size : product.storage?.[0]?.size || ''
  const out = product.stock <= 0
  const choice = { color: activeColor, storage: activeSize, qty }

  const unitPrice = priceOf(product, activeSize)
  const pricePending = product.pricePending || product.price <= 0
  const sizeExtra = product.storage?.find((s) => s.size === activeSize)?.extra || 0
  const unitOriginal = product.originalPrice ? product.originalPrice + sizeExtra : 0
  const discountPct = calcDiscountPercent(unitPrice, unitOriginal)

  const related = products.filter((p) => p.id !== id && p.type === product.type).slice(0, 3)
  const extras = products.filter((p) => p.id !== id && p.type === 'accessory').slice(0, 3)
  const phoneOptions = products.filter((p) => p.type === 'phone' && p.id !== id)
  const compareTarget = products.find((p) => p.id === compareWithId) || phoneOptions[0]
  const isCompared = compareIds.includes(product.id)

  const labels = {
    display: 'Display',
    chip: 'Processor',
    camera: 'Camera System',
    battery: 'Battery',
    os: 'Operating System',
    connectivity: 'Connectivity',
    weight: 'Weight',
    dimensions: 'Dimensions'
  }

  const highlights = [
    [Monitor, 'display'],
    [Camera, 'camera'],
    [Battery, 'battery'],
    [Cpu, 'chip'],
    [Smartphone, 'os'],
    [Wifi, 'connectivity']
  ].filter(([, k]) => product.specs?.[k])

  const productReviews = reviews.filter((r) => r.visible && r.productId === product.id)
  const phoneSeries = product.name.match(/^iPhone (15|16|17|18)(?: Pro Max| Pro| Plus)?$/)?.[1]
  const phoneVariants = phoneSeries
    ? products.filter((item) => item.type === 'phone' && item.name.match(/^iPhone (15|16|17|18)(?: Pro Max| Pro| Plus)?$/)?.[1] === phoneSeries)
    : []
  const selectColor = (nextColor) => {
    setColor(nextColor)
    const next = new URLSearchParams(searchParams)
    next.set('color', nextColor)
    setSearchParams(next)
  }
  const handleNotify = () => notify(`We'll notify you when ${product.name} is back in stock.`)

  const handleAdd = () => {
    if (out || pricePending || adding) return
    setAdding(true)
    const ok = addToCart(product, choice)
    if (ok) flyProductToBag(product, activeColor, galleryElement)
    setTimeout(() => setAdding(false), ok ? 650 : 200)
  }

  const handleBuyNow = () => {
    if (out || pricePending) return
    const ok = addToCart(product, { ...choice, openDrawer: false })
    if (!ok) return
    if (!session) {
      openAuthModal('/checkout', 'Sign in to continue with your purchase.')
      return
    }
    navigate('/checkout')
  }

  const checkPin = () => {
    if (!/^\d{6}$/.test(pin)) {
      setPinMessage('Enter a valid 6-digit PIN code.')
      return
    }
    const list = String(settings.serviceablePins || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const fast = list.includes(pin)
    setPinMessage(
      fast
        ? `Express & Standard delivery available to ${pin} (1–3 days).`
        : `Standard delivery available to ${pin} (3–5 days).`
    )
  }

  const submitReview = (e) => {
    e.preventDefault()
    if (!reviewText.trim()) return
    const res = addReview({ productId: product.id, rating: reviewRating, text: reviewText })
    if (res.ok) setReviewText('')
  }

  return (
    <div className="page wrap product-detail-page">
      <div className="detail">
        <div ref={setGalleryElement}><ProductGallery key={id} product={product} color={activeColor} productPage /></div>
        <motion.div
          className="detail-info"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="row" style={{ marginTop: 0 }}>
            <span className="tag">{product.category}</span>
            {product.condition && <span className="tag">{product.condition}</span>}
            {discountPct > 0 && <span className="tag green">{discountPct}% OFF</span>}
          </div>
          <h1 style={{ marginTop: 10 }}>{product.name}</h1>
          {phoneVariants.length > 1 && <div className="product-variant-tabs" role="tablist" aria-label="iPhone variants">{phoneVariants.map((p) => <Link key={p.id} role="tab" aria-selected={p.id === product.id} className={p.id === product.id ? 'active' : ''} to={`/product/${p.id}`}>{p.name.replace(/^iPhone \d+\s*/, '') || 'Standard'}</Link>)}</div>}
          {product.rating > 0 && <p className="rating small">
            <Star size={14} fill="currentColor" /> {product.rating}
            <span className="muted">({productReviews.length} {productReviews.length === 1 ? 'review' : 'reviews'})</span>
          </p>}

          <div className="price-row" style={{ margin: '10px 0' }}>
            <span className="big-price" style={{ margin: 0 }}>{pricePending ? 'Price coming soon' : money(unitPrice * qty)}</span>
            {unitOriginal > unitPrice && (
              <span className="mrp muted">{money(unitOriginal * qty)}</span>
            )}
          </div>
          {unitOriginal > unitPrice && (
            <p className="small" style={{ color: '#177a41', fontWeight: 600 }}>
              You save {money((unitOriginal - unitPrice) * qty)} ({discountPct}% off) · Inclusive of GST
            </p>
          )}

          <p style={{ marginTop: 10 }}>{product.description}</p>

          {product.colors?.length > 0 && (
            <>
              <h4>Colour: <span className="selected-colour-name">{activeColor}</span></h4>
              <div className="colour-photo-thumbs" aria-label="Choose a colour">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`colour-photo-thumb ${activeColor === c.name ? 'on' : ''}`}
                    aria-label={`Choose ${c.name}`}
                    aria-pressed={activeColor === c.name}
                    title={c.name}
                    onClick={() => selectColor(c.name)}
                  ><span className="colour-photo-preview" style={{'--swatch-color': c.hex}}><ProductVisual product={product} color={c.name} view="back" className="colour-preview-visual"/></span><span>{c.name}</span></button>
                ))}
              </div>
            </>
          )}

          {product.storage?.length > 0 && (
            <>
              <h4>Storage capacity</h4>
              <div className="storage-option-grid">
                {product.storage.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    className={`storage-option ${activeSize === s.size ? 'on' : ''}`}
                    onClick={() => setSize(s.size)}
                  >
                    <b>{s.size}</b><span>{pricePending ? 'Price coming soon' : money(product.price + (s.extra || 0))}</span><small className={out ? 'error' : 'stock-demo'}>{out ? 'Out of stock' : `${product.stock} in stock`}</small>
                  </button>
                ))}
              </div>
            </>
          )}

          <h4>Quantity</h4>
          <div className="row nowrap">
            <div className="qty">
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">
                <Minus size={14} />
              </button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty(Math.min(Math.max(product.stock, 1), qty + 1))} aria-label="Increase">
                <Plus size={14} />
              </button>
            </div>
            <span className={`small ${out ? 'error' : product.stock <= (settings.lowStock ?? 5) ? 'warn-text' : 'muted'}`}>
              {pricePending ? 'Price coming soon' : out ? 'Out of stock' : product.stock <= (settings.lowStock ?? 5) ? `Only ${product.stock} left` : `${product.stock} units in stock`}
            </span>
          </div>

          <div className="detail-actions">
            {out ? <button type="button" className="btn lg notify-stock" onClick={handleNotify}>Notify Me</button> : <>
              <motion.button type="button" className="btn lg" disabled={pricePending} whileTap={{ scale: 0.97 }} onClick={handleAdd}>
                {adding ? <><Check size={16} /> Added to Bag</> : <><ShoppingBag size={16} /> Add to Bag</>}
              </motion.button>
              <button type="button" className="btn lg ghost" disabled={pricePending} onClick={handleBuyNow}>Buy Now</button>
            </>}
          </div>

          {product.type === 'phone' && (
            <button
              type="button"
              className={`btn ghost block ${isCompared ? 'on' : ''}`}
              style={{ marginTop: 0, marginBottom: 12 }}
              onClick={() => toggleCompare(product.id)}
            >
              <GitCompare size={15} /> {isCompared ? 'Added to Compare (View Compare)' : 'Add to Model Comparison'}
            </button>
          )}

          <div className="delivery-check">
            <label><MapPin size={16} /> Check delivery</label>
            <div className="row">
              <input
                className="input"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit PIN (e.g. 560001)"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              <button type="button" className="btn ghost" onClick={checkPin}>Check</button>
            </div>
            {pinMessage && <p className="muted small" style={{ marginTop: 8 }}>{pinMessage}</p>}
          </div>

          <div className="product-demo-offers"><b>Offers</b><p>Offer availability and eligibility may vary.</p></div>

          <div className="warranty-line">
            <ShieldCheck size={18} />
            <span><b>Warranty:</b> {(product.warranty || settings.warrantyInfo || '1 Year Limited Warranty').replace(/\s*Demo\b/gi, '')}</span>
          </div>
        </motion.div>
      </div>

      {/* Key Specification Highlights */}
      {highlights.length > 0 && (
        <section className="section-gap">
          <h2>Key Highlights</h2>
          <div className="features">
            {highlights.map(([Icon, k]) => (
              <div key={k} className="card pad">
                <Icon className="blue" size={22} />
                <h3>{labels[k]}</h3>
                <p className="muted small">{product.specs[k]}</p>
              </div>
            ))}
          </div>

          <h2>Technical Specifications</h2>
          <div className="card scroll">
            <table className="specs">
              <tbody>
                {Object.entries(labels).map(([k, label]) => (
                  <tr key={k}>
                    <th>{label}</th>
                    <td>{typeof product.specs?.[k] === 'string' ? product.specs[k].replace(/\s*Demo\b/gi, '') : (product.specs?.[k] || 'Not listed')}</td>
                  </tr>
                ))}
                <tr>
                  <th>Condition</th>
                  <td>{product.condition || 'New'}</td>
                </tr>
                <tr>
                  <th>Warranty</th>
                  <td>{product.warranty || settings.warrantyInfo}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* What's in the box & Returns */}
      <section className="section-gap two-col-cards">
        <div className="card pad">
          <div className="row nowrap" style={{ marginTop: 0 }}>
            <Box size={20} className="blue" />
            <h3 style={{ margin: 0 }}>What&apos;s in the Box</h3>
          </div>
          <ul className="box-list">
            {(product.whatsInBox || ['iPhone with iOS', 'USB-C Charge Cable (1 m)', 'Documentation']).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="card pad">
          <div className="row nowrap" style={{ marginTop: 0 }}>
            <RotateCcw size={20} className="blue" />
            <h3 style={{ margin: 0 }}>Warranty &amp; Returns</h3>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            <b>Coverage:</b> {(product.warranty || settings.warrantyInfo || '').replace(/\s*Demo\b/gi, '')}
          </p>
          <p className="muted small" style={{ marginTop: 6 }}>
            <b>Return window:</b> {settings.returnWindowDays || 7}-day return &amp; replacement request workflow available after delivery in My Orders.
          </p>
        </div>
      </section>

      {/* Interactive Inline Model Comparison */}
      {product.type === 'phone' && compareTarget && (
        <section className="section-gap card pad">
          <div className="between" style={{ flexWrap: 'wrap', marginBottom: 16 }}>
            <div>
              <span className="eyebrow">QUICK COMPARE</span>
              <h2 style={{ margin: '4px 0 0' }}>Compare {product.name}</h2>
            </div>
            <div className="row" style={{ marginTop: 0 }}>
              <select
                className="input"
                aria-label="Choose model to compare"
                value={compareTarget.id}
                onChange={(e) => setCompareWithId(e.target.value)}
              >
                {phoneOptions.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <Link className="btn ghost" to="/compare">Full Comparison</Link>
            </div>
          </div>
          <div className="scroll">
            <table className="compare">
              <thead>
                <tr>
                  <th>Specification</th>
                  <th>
                    <ProductVisual product={product} color={activeColor} className="compare-img" />
                    <span>{product.name}</span>
                  </th>
                  <th>
                    <ProductVisual product={compareTarget} className="compare-img" />
                    <Link to={`/product/${compareTarget.id}`}>{compareTarget.name}</Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {['display', 'chip', 'camera', 'battery', 'weight'].map((k) => {
                  const a = product.specs?.[k] || '—'
                  const b = compareTarget.specs?.[k] || '—'
                  return (
                    <tr key={k} className={a !== b ? 'diff' : ''}>
                      <th>{labels[k]}</th>
                      <td>{a}</td>
                      <td>{b}</td>
                    </tr>
                  )
                })}
                <tr className={product.price !== compareTarget.price ? 'diff' : ''}>
                  <th>Starting Price</th>
                  <td>{product.pricePending ? 'Price coming soon' : money(product.price)}</td>
                  <td>{compareTarget.pricePending ? 'Price coming soon' : money(compareTarget.price)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* FAQs */}
      {product.type === 'phone' && (
        <section className="section-gap product-faq">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            <details>
              <summary>Does clicking colour swatches update the device view?</summary>
              <p className="muted">Choosing a finish updates the product URL and any matching photos. If a colour photo is unavailable, the page keeps a clear model preview and the selected finish.</p>
            </details>
            <details>
              <summary>Are GST and warranty details included on the invoice?</summary>
              <p className="muted">Yes. Your downloadable A4 invoice displays the GST breakdown, original unit price at checkout, and warranty summary.</p>
            </details>
            <details>
              <summary>Can I cancel or request a return after ordering?</summary>
              <p className="muted">Yes. Orders can be cancelled before dispatch, and delivered orders support return requests from your customer account.</p>
            </details>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section className="section-gap feedback-section">
        <h2>Customer Reviews</h2>
        <p className="muted small">Reviews from customers and feedback shared by signed-in shoppers.</p>

        {session && (
          <form className="card pad review-form" style={{ gridColumn: '1 / -1' }} onSubmit={submitReview}>
            <h3>Write a Review</h3>
            <div className="row">
              <label>
                Rating
                <select className="input" value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </label>
              <label className="grow">
                Your impression
                <input
                  className="input"
                  placeholder="Share your thoughts on display, camera, or finish..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
              </label>
              <button className="btn" type="submit" style={{ alignSelf: 'flex-end' }}>Submit Review</button>
            </div>
          </form>
        )}

        {productReviews.length > 0 ? (
          productReviews.map((r) => (
            <article key={r.id} className="card pad">
              <p className="rating">
                {Array.from({ length: r.rating }, (_, i) => <Star key={i} size={15} fill="currentColor" />)}
                <span className="muted small">{r.rating}.0 / 5</span>
              </p>
              <p>“{r.text}”</p>
              <p className="muted small">{r.name}</p>
            </article>
          ))
        ) : (
          <p className="muted">No reviews for this item yet.</p>
        )}
      </section>

      {product.type === 'phone' && extras.length > 0 && (
        <section className="section-gap">
          <h2>Recommended Accessories</h2>
          <div className="grid">{extras.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section-gap">
          <h2>Similar iPhone Models</h2>
          <div className="grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  )
}
