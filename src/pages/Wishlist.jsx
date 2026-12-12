import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import ProductVisual from '../components/ProductVisual.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { calcDiscountPercent } from '../utils/format.js'

export default function Wishlist() {
  const { wishlist, find, toggleWish, addToCart } = useStore()
  const items = wishlist.map(find).filter(Boolean)

  return (
    <div className="page wrap">
      <div className="between" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h1>Your Wishlist</h1>
          <p className="muted">Saved iPhones &amp; accessories ready whenever you are.</p>
        </div>
        {items.length > 0 && (
          <Link className="btn ghost" to="/iphones">
            Continue Shopping <ArrowRight size={15} />
          </Link>
        )}
      </div>

      {!items.length ? (
        <motion.div
          className="empty card pad"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="wish-empty-art">
            <Heart size={44} strokeWidth={1.4} className="blue" />
          </div>
          <h2>Your wishlist is empty</h2>
          <p className="muted">Tap the heart icon on any iPhone or accessory to save your favorite models here — no sign-in required.</p>
          <Link className="btn lg" to="/iphones">
            Explore iPhones <ArrowRight size={16} />
          </Link>
        </motion.div>
      ) : (
        <div className="grid">
          <AnimatePresence>
            {items.map((p) => {
              const out = p.stock <= 0
              const discountPct = calcDiscountPercent(p.price, p.originalPrice)
              const defaultColor = p.colors?.[0]?.name || ''
              const defaultStorage = p.storage?.[0]?.size || ''

              return (
                <motion.article
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  key={p.id}
                  className="card product"
                >
                  <div className="product-top">
                    <span className={`tag ${out ? 'red' : ''}`}>
                      {out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}
                    </span>
                    {discountPct > 0 && <span className="tag green">{discountPct}% OFF</span>}
                  </div>
                  <Link to={`/product/${p.id}`} className="product-img">
                    <ProductVisual product={p} color={defaultColor} />
                  </Link>
                  <div className="product-info">
                    <h3>{p.name}</h3>
                    <p className="muted small">
                      {[defaultColor, defaultStorage, p.condition].filter(Boolean).join(' · ')}
                    </p>
                    <div className="price-row">
                      <span className="price">{money(p.price)}</span>
                      {p.originalPrice > p.price && (
                        <span className="mrp muted small">{money(p.originalPrice)}</span>
                      )}
                    </div>
                    <div className="actions">
                      <button
                        className="btn"
                        disabled={out}
                        onClick={() => {
                          if (addToCart(p, { color: defaultColor, storage: defaultStorage })) {
                            toggleWish(p.id)
                          }
                        }}
                      >
                        <ShoppingBag size={15} /> {out ? 'Out of stock' : 'Move to Bag'}
                      </button>
                      <button className="btn ghost" onClick={() => toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
