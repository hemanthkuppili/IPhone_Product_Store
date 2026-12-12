import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import { useStore, money } from '../context/StoreContext.jsx'

export default function CartDrawer() {
  const {
    miniCartOpen,
    setMiniCartOpen,
    cartLines,
    count,
    subtotal,
    discount,
    setQty,
    removeLine,
    session,
    openAuthModal
  } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!miniCartOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMiniCartOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [miniCartOpen, setMiniCartOpen])

  const handleCheckout = () => {
    setMiniCartOpen(false)
    if (!session) {
      openAuthModal('/checkout', 'Sign in to continue with your purchase.')
      return
    }
    navigate('/checkout')
  }

  return (
    <AnimatePresence>
      {miniCartOpen && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setMiniCartOpen(false)}
        >
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <div className="row nowrap" style={{ marginTop: 0 }}>
                <ShoppingBag size={20} className="blue" />
                <div>
                  <h3>Your Bag</h3>
                  <span className="muted small">{count} {count === 1 ? 'item' : 'items'}</span>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setMiniCartOpen(false)} aria-label="Close bag drawer">
                <X size={19} />
              </button>
            </div>

            <div className="drawer-body">
              {!cartLines.length ? (
                <div className="drawer-empty">
                  <ShoppingBag size={42} strokeWidth={1.3} className="muted" />
                  <p className="muted">Your shopping bag is currently empty.</p>
                  <Link className="btn" to="/iphones" onClick={() => setMiniCartOpen(false)}>
                    Explore iPhones
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cartLines.map((line) => (
                    <motion.div
                      key={line.key}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="drawer-item"
                    >
                      <Link to={`/product/${line.id}`} onClick={() => setMiniCartOpen(false)} className="drawer-thumb">
                        <ProductVisual product={line.product} color={line.color} />
                      </Link>
                      <div className="grow">
                        <Link to={`/product/${line.id}`} onClick={() => setMiniCartOpen(false)}>
                          <b>{line.product.name}</b>
                        </Link>
                        <p className="muted small">{[line.color, line.storage].filter(Boolean).join(' · ') || 'Standard'}</p>
                        <p className="price small">{money(line.price * line.qty)}</p>
                        <div className="between" style={{ marginTop: 6 }}>
                          <div className="qty">
                            <button
                              type="button"
                              onClick={() => (line.qty > 1 ? setQty(line, line.qty - 1) : removeLine(line.key))}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{line.qty}</span>
                            <button type="button" onClick={() => setQty(line, line.qty + 1)} aria-label="Increase quantity">
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="icon-btn danger"
                            onClick={() => removeLine(line.key)}
                            aria-label={`Remove ${line.product.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cartLines.length > 0 && (
              <div className="drawer-foot">
                <div className="between small">
                  <span className="muted">Subtotal</span>
                  <b>{money(subtotal)}</b>
                </div>
                {discount > 0 && (
                  <div className="between small" style={{ color: '#177a41' }}>
                    <span>Promo Discount</span>
                    <b>−{money(discount)}</b>
                  </div>
                )}
                <div className="between total">
                  <span>Estimated Total</span>
                  <span>{money(subtotal - discount)}</span>
                </div>
                <button type="button" className="btn lg block" onClick={handleCheckout}>
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
                <div className="drawer-foot-links">
                  <Link className="btn ghost" to="/cart" onClick={() => setMiniCartOpen(false)}>
                    View Bag
                  </Link>
                  <button type="button" className="btn ghost" onClick={() => setMiniCartOpen(false)}>
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
