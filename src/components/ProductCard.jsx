import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Heart, Star, ShoppingBag, Eye, GitCompare, Check } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import QuickViewModal from './QuickViewModal.jsx'
import ProductImageViewer from './ProductImageViewer.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { calcDiscountPercent } from '../utils/format.js'
import { flyProductToBag } from '../utils/cartMotion.js'

export function Heartbtn({ id }) {
  const { wishlist, toggleWish } = useStore()
  const reduce = useReducedMotion()
  const on = wishlist.includes(id)
  return (
    <motion.button
      type="button"
      className={`icon-btn heart ${on ? 'on' : ''}`}
      whileTap={reduce ? undefined : { scale: 0.72 }}
      onClick={() => toggleWish(id)}
      aria-pressed={on}
      aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'}
      title={on ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <motion.span
        key={String(on)}
        initial={reduce ? false : { scale: 0.45 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 14 }}
      >
        <Heart size={18} fill={on ? 'currentColor' : 'none'} />
      </motion.span>
    </motion.button>
  )
}

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, compareIds, toggleCompare } = useStore()
  const reduce = useReducedMotion()
  const [color, setColor] = useState(product.imageColor || product.colors?.[0]?.name || '')
  const [quickOpen, setQuickOpen] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const imageRef = useRef(null)

  const active = product.colors?.some((c) => c.name === color) ? color : product.colors?.[0]?.name || ''
  const pricePending = product.pricePending || product.price <= 0
  const out = product.stock <= 0 || pricePending
  const low = product.stock > 0 && product.stock <= 5
  const discountPct = calcDiscountPercent(product.price, product.originalPrice)
  const compared = compareIds.includes(product.id)

  const handleAdd = () => {
    if (out || adding) return
    setAdding(true)
    const ok = addToCart(product, { color: active })
    if (ok) flyProductToBag(product, active, imageRef.current)
    setTimeout(() => setAdding(false), ok ? 650 : 200)
  }

  return (
    <>
      <motion.article
        className={`card product ${product.type === 'laptop' || product.type === 'desktop' ? 'mac-product' : ''}`}
        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        whileHover={reduce ? undefined : { y: -6 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.34, delay: reduce ? 0 : Math.min(index * 0.025, 0.08), ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="product-top">
          <div className="row" style={{ marginTop: 0, gap: 6 }}>
            <span className={`tag ${out ? 'red' : low ? 'amber' : ''}`}>
              {pricePending ? 'Price to be added' : out ? 'Out of stock' : low ? `Only ${product.stock} left` : product.category}
            </span>
            {discountPct > 0 && <span className="tag green">{discountPct}% OFF</span>}
          </div>
          <div className="row nowrap" style={{ marginTop: 0, gap: 2 }}>
            {product.type !== 'accessory' && (
              <motion.button
                type="button"
                className={`icon-btn ${compared ? 'on blue' : ''}`}
                whileTap={reduce ? undefined : { scale: 0.85 }}
                onClick={() => toggleCompare(product.id)}
                aria-label={`Compare ${product.name}`}
                title={compared ? 'In comparison' : 'Add to compare'}
              >
                <GitCompare size={16} />
              </motion.button>
            )}
            <motion.button
              type="button"
              className="icon-btn"
              whileTap={reduce ? undefined : { scale: 0.85 }}
              onClick={() => setQuickOpen(true)}
              aria-label={`Quick view ${product.name}`}
              title="Quick view"
            >
              <Eye size={17} />
            </motion.button>
            <Heartbtn id={product.id} />
          </div>
        </div>

        <motion.button
          type="button"
          className="product-img"
          ref={imageRef}
          onClick={() => setImageOpen(true)}
          aria-label={`Open full-screen view of ${product.name}`}
          layoutId={`product-image-${product.id}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${product.id}-${active}`}
              className="product-img-stage"
              initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <ProductVisual product={product} color={active} />
            </motion.div>
          </AnimatePresence>
        </motion.button>

        <div className="product-info">
          <Link to={`/product/${product.id}`}>
            <h3>{product.name}</h3>
          </Link>
          <div className="price-row">
            <span className="price">{product.pricePending || product.price <= 0 ? 'Price to be added' : money(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="mrp muted small">{money(product.originalPrice)}</span>
            )}
          </div>
          {product.colors?.length > 0 && (
            <div className="swatches">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`swatch ${active === c.name ? 'on' : ''}`}
                  style={{ background: c.hex }}
                  title={c.name}
                  aria-label={`${product.name} ${c.name}`}
                  aria-pressed={active === c.name}
                  onClick={() => setColor(c.name)}
                />
              ))}
            </div>
          )}
          {product.storage?.length > 0 && (
            <p className="muted small">{product.storage.map((s) => s.size).join(' · ')}</p>
          )}
          {product.rating > 0 && <p className="rating small">
            <Star size={13} fill="currentColor" /> {product.rating} <span className="muted">rating</span>
          </p>}
          <div className="actions">
            <Link className="btn ghost" to={`/product/${product.id}`}>Details</Link>
            <motion.button
              type="button"
              className="btn"
              disabled={out || product.pricePending}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              onClick={handleAdd}
            >
              {product.pricePending ? 'Price to be added' : adding ? <><Check size={15} /> Added</> : <><ShoppingBag size={15} /> Add to Bag</>}
            </motion.button>
          </div>
        </div>
      </motion.article>

      <AnimatePresence>
        {imageOpen && (
          <ProductImageViewer
            product={product}
            initialColor={active}
            onClose={() => setImageOpen(false)}
          />
        )}
        {quickOpen && (
          <QuickViewModal product={product} initialColor={active} onClose={() => setQuickOpen(false)} />
        )}
      </AnimatePresence>
    </>
  )
}
