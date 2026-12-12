import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag, Minus, Plus, Trash2, Tag, ArrowRight } from 'lucide-react'
import ProductVisual from '../components/ProductVisual.jsx'
import { Empty } from '../components/UI.jsx'
import { useStore, money } from '../context/StoreContext.jsx'

export default function Cart() {
  const s = useStore()
  const navigate = useNavigate()
  const [code, setCode] = useState(s.coupon)
  const [couponFeedback, setCouponFeedback] = useState('')

  const apply = () => {
    const res = s.applyCoupon(code)
    setCouponFeedback(res.message)
    s.notify(res.message, res.ok ? 'info' : 'error')
  }

  const activeHints = s.promos.filter((p) => p.active).map((p) => p.code).join(', ')
  const freeThreshold = Number(s.settings.freeDeliveryThreshold ?? 50000)
  const remainingForFree = Math.max(0, freeThreshold - s.subtotal)

  const handleCheckout = () => {
    if (!s.session) {
      s.openAuthModal('/checkout', 'Sign in to continue with your purchase.')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="page wrap">
      <h1>Shopping Bag</h1>
      {!s.cartLines.length ? (
        <Empty icon={ShoppingBag} title="Your bag is empty" text="Add an iPhone or accessory to get started." action="Explore iPhones" />
      ) : (
        <div className="split">
          <div>
            <AnimatePresence>
              {s.cartLines.map((l) => (
                <motion.div layout exit={{ opacity: 0, x: -60 }} key={l.key} className="card line">
                  <Link to={`/product/${l.id}`} className="line-img">
                    <ProductVisual product={l.product} color={l.color} />
                  </Link>
                  <div className="grow">
                    <Link to={`/product/${l.id}`}><h3>{l.product.name}</h3></Link>
                    <p className="muted small">{[l.color, l.storage, l.product.condition].filter(Boolean).join(' · ')}</p>
                    <p className="muted small">Unit price: {money(l.price)}</p>
                    {l.qty > l.product.stock && (
                      <p className="error small">Only {l.product.stock} in stock. Please reduce quantity or remove.</p>
                    )}
                    <div className="qty">
                      <button type="button" onClick={() => s.setQty(l, l.qty - 1)} aria-label="Decrease"><Minus size={14} /></button>
                      <span>{l.qty}</span>
                      <button type="button" onClick={() => s.setQty(l, l.qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                    </div>
                    <div className="row">
                      <button type="button" className="link" onClick={() => s.saveForLater(l.key)}>Save for later</button>
                      <button type="button" className="link danger" onClick={() => s.removeLine(l.key)}><Trash2 size={13} /> Remove</button>
                    </div>
                  </div>
                  <b>{money(l.price * l.qty)}</b>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <aside className="card pad summary">
            <h3>Order Summary</h3>
            <div className="between"><span>Subtotal</span><span>{money(s.subtotal)}</span></div>
            <div className="between">
              <span>Discount {s.promo ? `(${s.promo.code})` : ''}</span>
              <span style={{ color: s.discount ? '#177a41' : undefined }}>−{money(s.discount)}</span>
            </div>
            <div className="between">
              <span>Standard Delivery</span>
              <span>{remainingForFree === 0 ? 'Free' : money(s.settings.deliveryFee)}</span>
            </div>
            {remainingForFree > 0 && (
              <p className="muted small">Add {money(remainingForFree)} more for free express delivery.</p>
            )}

            <div className="row nowrap">
              <input
                className="input grow"
                placeholder="Promo code"
                aria-label="Promo code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button type="button" className="btn ghost" onClick={apply}><Tag size={14} /> Apply</button>
            </div>
            {couponFeedback && <p className="small muted">{couponFeedback}</p>}
            {activeHints && <p className="muted small">Demo codes: <b>{activeHints}</b></p>}

            <hr />
            <div className="between total">
              <span>Estimated Total</span>
              <span>{money(Math.max(0, s.subtotal - s.discount))}</span>
            </div>
            <button type="button" className="btn lg block" onClick={handleCheckout}>
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <Link className="btn ghost block" to="/iphones">Continue Shopping</Link>
          </aside>
        </div>
      )}

      {s.savedLines.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2>Saved for later</h2>
          {s.savedLines.map((l) => (
            <div key={l.key} className="card line">
              <ProductVisual product={l.product} color={l.color} className="line-img" />
              <div className="grow">
                <h3>{l.product.name}</h3>
                <p className="muted small">{[l.color, l.storage].filter(Boolean).join(' · ')} · {money(l.price)}</p>
                <div className="row">
                  <button type="button" className="link" disabled={l.product.stock <= 0} onClick={() => s.moveToCart(l)}>
                    {l.product.stock > 0 ? 'Move to bag' : 'Out of stock'}
                  </button>
                  <button type="button" className="link danger" onClick={() => s.removeSaved(l.key)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
