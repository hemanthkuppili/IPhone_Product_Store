import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X, ShoppingBag, Star, ArrowRight, Check } from 'lucide-react'
import ProductGallery from './ProductGallery.jsx'
import { useStore, money, priceOf } from '../context/StoreContext.jsx'
import { calcDiscountPercent } from '../utils/format.js'
import { flyProductToBag } from '../utils/cartMotion.js'

export default function QuickViewModal({ product, initialColor, onClose }) {
  const { addToCart, products } = useStore()
  const [color, setColor] = useState(initialColor || product.colors?.[0]?.name || '')
  const [storage, setStorage] = useState(product.storage?.[0]?.size || '')
  const [added, setAdded] = useState(false)
  const galleryRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const out = product.stock <= 0 || product.pricePending
  const currentPrice = priceOf(product, storage)
  const originalTotal = product.originalPrice ? product.originalPrice + (product.storage?.find((s) => s.size === storage)?.extra || 0) : 0
  const discountPct = calcDiscountPercent(currentPrice, originalTotal)
  const phoneSeries = product.name.match(/^iPhone (15|16|17|18)(?: Pro Max| Pro| Plus)?$/)?.[1]
  const phoneVariants = phoneSeries
    ? products.filter((item) => item.type === 'phone' && item.name.match(/^iPhone (15|16|17|18)(?: Pro Max| Pro| Plus)?$/)?.[1] === phoneSeries)
    : []

  const handleAdd = () => {
    if (addToCart(product, { color, storage })) {
      flyProductToBag(product, color, galleryRef.current)
      setAdded(true)
      setTimeout(() => {
        setAdded(false)
        onClose()
      }, 650)
    }
  }

  return createPortal(
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal quick-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view ${product.name}`}
        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="icon-btn quick-close" onClick={onClose} aria-label="Close quick view">
          <X size={18} />
        </button>
        <div className="quick-grid">
          <div className="quick-visual" ref={galleryRef}><ProductGallery key={product.id} product={product} color={color} /></div>
          <div className="quick-copy">
            <div className="row" style={{ marginTop: 0 }}>
              <span className="tag">{product.category}</span>
              {product.condition && product.condition !== 'New' && <span className="tag">{product.condition}</span>}
              {discountPct > 0 && <span className="tag green">{discountPct}% OFF</span>}
            </div>
            <h2 style={{ marginTop: 10 }}>{product.name}</h2>
            {phoneVariants.length > 1 && <div className="product-variant-tabs" role="tablist" aria-label="iPhone variants">{phoneVariants.map((p) => <Link key={p.id} role="tab" aria-selected={p.id === product.id} className={p.id === product.id ? 'active' : ''} to={`/product/${p.id}`} onClick={onClose}>{p.name.replace(/^iPhone \d+\s*/, '') || 'Standard'}</Link>)}</div>}
            {product.rating > 0 && <p className="rating small">
              <Star size={14} fill="currentColor" /> {product.rating} <span className="muted">rating</span>
            </p>}
            <div className="price-row" style={{ margin: '10px 0' }}>
              <span className="big-price" style={{ margin: 0 }}>{product.pricePending ? 'Price to be added' : money(currentPrice)}</span>
              {originalTotal > currentPrice && <span className="mrp muted">{money(originalTotal)}</span>}
            </div>
            <p className="muted small">{product.description}</p>

            {product.colors?.length > 0 && (
              <>
                <h4>Colour: {color}</h4>
                <div className="swatches">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`swatch big ${color === c.name ? 'on' : ''}`}
                      style={{ background: c.hex }}
                      aria-label={c.name}
                      onClick={() => setColor(c.name)}
                    />
                  ))}
                </div>
              </>
            )}

            {product.storage?.length > 0 && (
              <>
                <h4>Storage</h4>
                <div className="row">
                  {product.storage.map((s) => (
                    <button
                      key={s.size}
                      type="button"
                      className={`chip ${storage === s.size ? 'on' : ''}`}
                      onClick={() => setStorage(s.size)}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </>
            )}

            <p className={`small ${out ? 'error' : 'muted'}`} style={{ marginTop: 10 }}>
              {product.pricePending ? 'Price to be added' : out ? 'Currently out of stock' : `${product.stock} units available`}
            </p>

            <div className="row" style={{ marginTop: 14 }}>
              <button type="button" className="btn lg grow" disabled={out} onClick={handleAdd}>
                {product.pricePending ? 'Price to be added' : added ? <><Check size={16} /> Added!</> : <><ShoppingBag size={16} /> {out ? 'Out of stock' : 'Add to Bag'}</>}
              </button>
              <Link className="btn lg ghost" to={`/product/${product.id}`} onClick={onClose}>
                Full Details <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  )
}
