import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ShoppingBag,
  MapPin,
  Plus,
  CreditCard,
  ShieldCheck,
  Loader2,
  FileText,
  Truck,
  PackageCheck,
  ArrowRight
} from 'lucide-react'
import ProductVisual from '../components/ProductVisual.jsx'
import { Empty } from '../components/UI.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { PAYMENT_METHODS, ORDER_FLOW_STATUSES } from '../config/storeConfig.js'
import { isValidEmail, isValidPhone, isValidPin } from '../utils/validators.js'

const confettiPieces = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 420,
  y: -120 - Math.random() * 180,
  rotate: (Math.random() - 0.5) * 520,
  color: ['#2f6bff', '#1fa65a', '#f59e0b', '#ec4899', '#6366f1'][i % 5],
  size: 6 + (i % 5)
}))

export default function Checkout() {
  const s = useStore()
  const [form, setForm] = useState({
    name: s.session?.name || '',
    email: s.session?.email || '',
    phone: s.session?.phone || '',
    address: '',
    city: '',
    pin: '',
    giftMessage: '',
    orderNotes: ''
  })
  const [selectedAddrIdx, setSelectedAddrIdx] = useState(0)
  const [useNewAddress, setUseNewAddress] = useState(s.addresses.length === 0)
  const [errors, setErrors] = useState({})
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState(PAYMENT_METHODS[0].label)
  const [upiDemoId, setUpiDemoId] = useState('')
  const [bankDemo, setBankDemo] = useState('HDFC Bank (Demo)')
  const [processing, setProcessing] = useState(false)
  const [order, setOrder] = useState(null)

  useEffect(() => {
    if (s.session) {
      setForm((f) => ({
        ...f,
        name: f.name || s.session.name || '',
        email: f.email || s.session.email || '',
        phone: f.phone || s.session.phone || ''
      }))
    }
  }, [s.session])

  const freeThreshold = Number(s.settings.freeDeliveryThreshold ?? 50000)
  const isFreeEligible = s.subtotal >= freeThreshold
  const fee = delivery === 'express' && !isFreeEligible ? Number(s.settings.deliveryFee || 0) : 0
  const gstRate = Number(s.settings.gstRate ?? 18)
  const includedTax = Math.round(((s.subtotal - s.discount) * gstRate) / (100 + gstRate))

  const estimatedDelivery = useMemo(() => {
    const days = delivery === 'express' ? 2 : 4
    const target = new Date(Date.now() + days * 86400000)
    return target.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  }, [delivery])

  if (!s.cartLines.length && !order) {
    return (
      <div className="page wrap">
        <Empty icon={ShoppingBag} title="Nothing to check out" text="Your bag is empty." />
      </div>
    )
  }

  if (!s.session && !order) {
    return (
      <div className="page wrap">
        <h1>Checkout</h1>
        <motion.div className="card pad auth-checkout" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h2>Sign in to continue with your purchase.</h2>
          <p className="muted">
            Your shopping bag ({s.count} {s.count === 1 ? 'item' : 'items'}) and wishlist are safely preserved.
            Sign in or create a demo account to place your order.
          </p>
          <div className="row">
            <button type="button" className="btn lg" onClick={() => s.openAuthModal('/checkout', 'Sign in to continue with your purchase.')}>
              Quick Sign In / Register
            </button>
            <Link className="btn lg ghost" to="/login" state={{ from: '/checkout', register: false }}>
              Open Full Login Page
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  if (order) {
    return (
      <div className="page wrap order-success-page">
        <div className="confetti-stage" aria-hidden="true">
          {confettiPieces.map((c) => (
            <motion.span
              key={c.id}
              className="confetti-dot"
              style={{ width: c.size, height: c.size * 1.4, background: c.color }}
              initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.4 }}
              animate={{ opacity: 0, x: c.x, y: c.y, rotate: c.rotate, scale: 1 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          ))}
        </div>

        <motion.div
          className="card pad order-success-card"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="tick"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14 }}
          >
            <Check size={48} />
          </motion.div>
          <span className="tag" style={{ marginTop: 14 }}>ORDER CONFIRMED (SIMULATION)</span>
          <h1 style={{ marginTop: 10 }}>Thank you, {order.customer.split(' ')[0]}!</h1>
          <p className="muted">
            Your simulated order has been confirmed. No real payment was charged and no physical item will be shipped.
          </p>

          <div className="success-meta-grid">
            <div className="success-meta-box">
              <span className="muted small">Order ID</span>
              <b>{order.id}</b>
            </div>
            <div className="success-meta-box">
              <span className="muted small">Transaction ID (Demo)</span>
              <b>{order.transactionId || 'Cash on Delivery'}</b>
            </div>
            <div className="success-meta-box">
              <span className="muted small">Payment Method</span>
              <b>{order.payment}</b>
            </div>
            <div className="success-meta-box">
              <span className="muted small">Total Amount</span>
              <b>{money(order.total)}</b>
            </div>
          </div>

          <div className="success-split">
            <div>
              <h3>Purchased Items</h3>
              {order.items.map((item, idx) => {
                const prod = s.find(item.id)
                return (
                  <div key={`${item.id}-${idx}`} className="between line-row">
                    <div className="row nowrap" style={{ marginTop: 0 }}>
                      {prod && <ProductVisual product={prod} color={item.color} className="thumb" />}
                      <div>
                        <b>{item.name}</b>
                        <p className="muted small">{[item.color, item.storage].filter(Boolean).join(' · ')} · Qty {item.qty}</p>
                      </div>
                    </div>
                    <b>{money(item.price * item.qty)}</b>
                  </div>
                )
              })}
            </div>

            <div>
              <h3>Delivery &amp; Tracking</h3>
              <p className="small"><MapPin size={14} className="blue" /> <b>Deliver to:</b> {order.address}</p>
              <p className="small" style={{ marginTop: 6 }}><Truck size={14} className="blue" /> <b>Estimated arrival:</b> {estimatedDelivery}</p>
              <div className="mini-tracker">
                {ORDER_FLOW_STATUSES.slice(0, 4).map((st, idx) => (
                  <div key={st} className={`mini-step ${idx === 0 ? 'on' : ''}`}>
                    <PackageCheck size={14} />
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="row center" style={{ marginTop: 24 }}>
            <Link className="btn lg" to={`/account/invoice/${encodeURIComponent(order.id)}`}>
              <FileText size={16} /> Download / Print Invoice
            </Link>
            <Link className="btn lg ghost" to="/account">View My Orders</Link>
            <Link className="btn lg ghost" to="/iphones">Continue Shopping <ArrowRight size={15} /></Link>
          </div>
        </motion.div>
      </div>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    if (processing) return

    const bad = {}
    if (form.name.trim().length < 2) bad.name = 'Enter your full name'
    if (!isValidEmail(form.email)) bad.email = 'Enter a valid email'
    if (!isValidPhone(form.phone)) bad.phone = 'Enter a 10-digit mobile number'

    let finalAddress = s.addresses[selectedAddrIdx] || ''
    if (useNewAddress || !finalAddress) {
      if (form.address.trim().length < 5) bad.address = 'Enter your street address'
      if (form.city.trim().length < 2) bad.city = 'Enter your city'
      if (!isValidPin(form.pin)) bad.pin = 'Enter a valid 6-digit PIN code'
      finalAddress = `${form.address.trim()}, ${form.city.trim()} ${form.pin.trim()}`
    }

    setErrors(bad)
    if (Object.keys(bad).length) return s.notify('Please fix the highlighted checkout fields', 'error')

    if (useNewAddress && finalAddress && !s.addresses.includes(finalAddress)) {
      s.setAddresses([...s.addresses, finalAddress])
    }

    setProcessing(true)
    setTimeout(() => {
      const placed = s.placeOrder(
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: finalAddress,
          payment,
          deliveryMethod: delivery === 'express' ? 'Express (1–2 days)' : 'Standard (3–5 days)',
          giftMessage: form.giftMessage.trim(),
          orderNotes: form.orderNotes.trim()
        },
        fee
      )
      setProcessing(false)
      if (placed) {
        setOrder(placed)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }, 1250)
  }

  const fieldInput = (k, label, placeholder = '') => (
    <label key={k}>
      {label}
      <input
        className={`input ${errors[k] ? 'bad' : ''}`}
        placeholder={placeholder}
        value={form[k] || ''}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
      />
      {errors[k] && <span className="error small">{errors[k]}</span>}
    </label>
  )

  return (
    <div className="page wrap">
      <h1>Checkout</h1>
      <p className="notice">
        <ShieldCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
        Frontend payment simulation only. No real card numbers are collected or stored, and no real money is charged.
      </p>

      <form className="split" onSubmit={submit} noValidate>
        <div>
          <div className="card pad">
            <h3>1. Customer Details</h3>
            <div className="form">
              {fieldInput('name', 'Full Name', 'Your name')}
              {fieldInput('email', 'Email Address', 'you@example.com')}
              {fieldInput('phone', 'Mobile Number', '10-digit mobile number')}
            </div>
          </div>

          <div className="card pad">
            <div className="between" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>2. Delivery Address</h3>
              {s.addresses.length > 0 && (
                <button
                  type="button"
                  className="link"
                  onClick={() => setUseNewAddress((v) => !v)}
                >
                  <Plus size={14} /> {useNewAddress ? 'Use Saved Address' : 'Add New Address'}
                </button>
              )}
            </div>

            {!useNewAddress && s.addresses.length > 0 ? (
              <div>
                {s.addresses.map((addr, idx) => (
                  <label key={`${addr}-${idx}`} className={`option ${selectedAddrIdx === idx ? 'on' : ''}`}>
                    <input
                      type="radio"
                      name="savedAddr"
                      checked={selectedAddrIdx === idx}
                      onChange={() => setSelectedAddrIdx(idx)}
                    />
                    <span>{addr}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="form">
                {fieldInput('address', 'Street & Flat / Building', 'House no, street, locality')}
                {fieldInput('city', 'City', 'Bengaluru')}
                {fieldInput('pin', '6-Digit PIN Code', '560001')}
              </div>
            )}
          </div>

          <div className="card pad">
            <h3>3. Delivery Options &amp; Notes</h3>
            <label className={`option ${delivery === 'standard' ? 'on' : ''}`}>
              <input type="radio" name="d" checked={delivery === 'standard'} onChange={() => setDelivery('standard')} />
              <span>Standard Delivery (3–5 days) · <b>Free</b></span>
            </label>
            <label className={`option ${delivery === 'express' ? 'on' : ''}`}>
              <input type="radio" name="d" checked={delivery === 'express'} onChange={() => setDelivery('express')} />
              <span>
                Express Priority (1–2 days) · <b>{isFreeEligible ? 'Free (Above ₹50,000)' : money(s.settings.deliveryFee)}</b>
              </span>
            </label>
            <div className="form" style={{ marginTop: 12 }}>
              {fieldInput('giftMessage', 'Gift Message (Optional)', 'Add a personal note...')}
              {fieldInput('orderNotes', 'Delivery Instructions (Optional)', 'Call before arrival, etc.')}
            </div>
          </div>

          <div className="card pad">
            <h3>4. Payment Simulation</h3>
            <p className="muted small" style={{ marginBottom: 8 }}>
              Choose any simulated method below. Never enter real card or banking credentials.
            </p>
            {PAYMENT_METHODS.map((pm) => (
              <label key={pm.id} className={`option ${payment === pm.label ? 'on' : ''}`}>
                <input type="radio" name="p" checked={payment === pm.label} onChange={() => setPayment(pm.label)} />
                <div>
                  <b>{pm.label}</b>
                  <p className="muted small" style={{ margin: 0 }}>{pm.hint}</p>
                </div>
              </label>
            ))}

            {payment.includes('UPI') && (
              <div className="sim-box">
                <label>
                  Demo UPI ID (Optional placeholder)
                  <input className="input" placeholder="demo-user@upi" value={upiDemoId} onChange={(e) => setUpiDemoId(e.target.value)} />
                </label>
              </div>
            )}
            {payment.includes('Card') && (
              <div className="sim-box">
                <p className="small muted">
                  <CreditCard size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                  Simulated card terminal: clicking Place Order generates a demo Transaction ID without collecting card numbers.
                </p>
              </div>
            )}
            {payment.includes('Net Banking') && (
              <div className="sim-box">
                <label>
                  Select Demo Bank
                  <select className="input" value={bankDemo} onChange={(e) => setBankDemo(e.target.value)}>
                    <option>HDFC Bank (Demo)</option>
                    <option>ICICI Bank (Demo)</option>
                    <option>SBI Online (Demo)</option>
                    <option>Axis Bank (Demo)</option>
                  </select>
                </label>
              </div>
            )}
          </div>
        </div>

        <aside className="card pad summary">
          <h3>Order Summary</h3>
          {s.cartLines.map((l) => (
            <div key={l.key} className="between small">
              <span>
                {l.product.name} × {l.qty}
                <br />
                <span className="muted">{[l.color, l.storage].filter(Boolean).join(' · ')}</span>
              </span>
              <span>{money(l.price * l.qty)}</span>
            </div>
          ))}
          <hr />
          <div className="between"><span>Subtotal</span><span>{money(s.subtotal)}</span></div>
          <div className="between"><span>Discount</span><span>−{money(s.discount)}</span></div>
          <div className="between"><span>Included GST ({gstRate}%)</span><span>{money(includedTax)}</span></div>
          <div className="between"><span>Delivery</span><span>{fee === 0 ? 'Free' : money(fee)}</span></div>
          <div className="between total"><span>Total</span><span>{money(Math.max(0, s.subtotal - s.discount + fee))}</span></div>
          <button type="submit" className="btn lg block" disabled={processing}>
            {processing ? <><Loader2 size={16} className="spin-icon" /> Simulating Payment...</> : 'Place Order (Demo)'}
          </button>
        </aside>
      </form>

      <AnimatePresence>
        {processing && (
          <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="modal center"
              style={{ maxWidth: 380, padding: 36 }}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
            >
              <Loader2 size={42} className="blue spin-icon" style={{ margin: '0 auto 14px' }} />
              <h3>Simulating Payment...</h3>
              <p className="muted small">Generating demo transaction ID, invoice number, and reserving inventory.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
