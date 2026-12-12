import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Award,
  Bell,
  FileText,
  Heart,
  MapPin,
  Package,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sparkles,
  User
} from 'lucide-react'
import ProductCard from '../components/ProductCard.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { ORDER_FLOW_STATUSES } from '../config/storeConfig.js'
import { formatDate, formatDateTime } from '../utils/format.js'

const avatars = ['A', 'N', 'S', 'R', 'K', 'M']

export default function CustomerDashboard() {
  const {
    orders,
    wishlist,
    recent,
    find,
    notify,
    session,
    demoUsers,
    updateCustomerProfile,
    changeCustomerPassword,
    cancelOrder,
    requestReturn,
    reorder,
    addresses,
    setAddresses,
    customerNotifications,
    markCustomerNotifRead
  } = useStore()
  const navigate = useNavigate()

  const [tab, setTab] = useState('Overview')
  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('')
  const [draftAddress, setDraftAddress] = useState('')

  const currentUser = demoUsers.find((u) => u.id === session?.id) || session || {}
  const [profileForm, setProfileForm] = useState({
    name: session?.name || '',
    email: session?.email || '',
    phone: session?.phone || '',
    avatar: session?.avatar || 'A',
    notifOrders: currentUser.notifOrders ?? true,
    notifOffers: currentUser.notifOffers ?? true
  })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  const mine = useMemo(
    () => orders.filter((o) => o.customerId === (session?.id || 'c1')),
    [orders, session]
  )
  const filteredOrders = mine.filter((o) => {
    const text = `${o.id} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase()
    return text.includes(orderSearch.toLowerCase()) && (!orderStatusFilter || o.status === orderStatusFilter)
  })

  const totalSpent = mine.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + Number(o.total || 0), 0)
  const loyaltyPoints = Math.floor(totalSpent / 100)
  const loyaltyTier = loyaltyPoints >= 2500 ? 'Platinum' : loyaltyPoints >= 1000 ? 'Gold' : 'Silver'
  const seen = recent.map(find).filter(Boolean)
  const unreadNotifs = customerNotifications.filter((n) => !n.read).length

  const saveProfile = (e) => {
    e.preventDefault()
    updateCustomerProfile(profileForm)
  }

  const updatePassword = (e) => {
    e.preventDefault()
    if (passForm.newPassword.length < 6) return notify('New password must be at least 6 characters', 'error')
    if (passForm.newPassword !== passForm.confirmPassword) return notify('Passwords do not match', 'error')
    const res = changeCustomerPassword(passForm)
    if (!res.ok) return notify(res.message, 'error')
    setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  return (
    <div className="page wrap">
      <div className="account-heading">
        <div className="row nowrap" style={{ marginTop: 0 }}>
          <div className="profile-avatar-lg">{session?.avatar || session?.name?.[0] || 'C'}</div>
          <div>
            <span className="tag">{loyaltyTier} Demo Member · {loyaltyPoints.toLocaleString('en-IN')} pts</span>
            <h1>Hello, {session?.name || 'Customer'}</h1>
            <p className="muted small">{session?.email}</p>
          </div>
        </div>
        <button type="button" className="btn ghost" onClick={() => navigate('/logout')}>Sign out</button>
      </div>

      <div className="row tabs">
        {['Overview', 'My Orders', 'Profile & Security', 'Addresses', 'Rewards', 'Notifications', 'Recently Viewed'].map((t) => (
          <button key={t} type="button" className={`chip ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>
            {t} {t === 'Notifications' && unreadNotifs > 0 ? `(${unreadNotifs})` : ''}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="features">
            <button type="button" className="card pad stat" onClick={() => setTab('My Orders')}>
              <Package size={20} className="blue" />
              <h2>{mine.length}</h2>
              <p className="muted">My Orders</p>
            </button>
            <Link className="card pad stat" to="/wishlist">
              <Heart size={20} className="blue" />
              <h2>{wishlist.length}</h2>
              <p className="muted">Saved Wishlist</p>
            </Link>
            <button type="button" className="card pad stat" onClick={() => setTab('Rewards')}>
              <Award size={20} className="blue" />
              <h2>{loyaltyPoints.toLocaleString('en-IN')}</h2>
              <p className="muted">Loyalty Points ({loyaltyTier})</p>
            </button>
            <button type="button" className="card pad stat" onClick={() => setTab('Notifications')}>
              <Bell size={20} className="blue" />
              <h2>{unreadNotifs}</h2>
              <p className="muted">Unread Alerts</p>
            </button>
          </div>

          {mine[0] && (
            <div className="card pad" style={{ marginTop: 18 }}>
              <div className="between">
                <h3>Latest Order: {mine[0].id}</h3>
                <span className={`status ${mine[0].status}`}>{mine[0].status}</span>
              </div>
              <p className="muted small">
                {mine[0].items.map((i) => `${i.name} × ${i.qty}`).join(', ')} · {money(mine[0].total)}
              </p>
              <div className="row" style={{ marginTop: 12 }}>
                <button type="button" className="btn ghost" onClick={() => setTab('My Orders')}>Track Order</button>
                <Link className="btn ghost" to={`/account/invoice/${encodeURIComponent(mine[0].id)}`}>View Invoice</Link>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {tab === 'My Orders' && (
        <div>
          <div className="toolbar">
            <input
              className="input grow"
              placeholder="Search orders by ID or iPhone model..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
            <select className="input" value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              {[...ORDER_FLOW_STATUSES, 'Cancelled', 'Return Requested', 'Returned', 'Refunded'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {filteredOrders.length ? (
            filteredOrders.map((o) => {
              const flowIdx = ORDER_FLOW_STATUSES.indexOf(o.status)
              const canCancel = ['Placed', 'Confirmed', 'Processing', 'Packed'].includes(o.status)
              return (
                <div key={o.id} className="card pad">
                  <div className="between" style={{ flexWrap: 'wrap' }}>
                    <div>
                      <b>{o.id}</b> <span className="muted small">· Placed {formatDate(o.date)}</span>
                      {o.transactionId && <p className="muted small">Txn: {o.transactionId}</p>}
                    </div>
                    <span className={`status ${o.status}`}>{o.status}</span>
                  </div>

                  <div style={{ margin: '12px 0' }}>
                    {o.items.map((item, idx) => (
                      <div key={idx} className="between small" style={{ padding: '4px 0' }}>
                        <span>
                          <Link to={`/product/${item.id}`} className="link" style={{ padding: 0 }}>{item.name}</Link> × {item.qty}
                          <span className="muted"> ({[item.color, item.storage].filter(Boolean).join(' · ') || 'Standard'})</span>
                        </span>
                        <b>{money(item.price * item.qty)}</b>
                      </div>
                    ))}
                  </div>

                  <div className="between muted small">
                    <span>{o.payment || 'Demo payment'}{o.deliveryPartner ? ` · ${o.deliveryPartner}` : ''}</span>
                    <b style={{ color: 'var(--ink)' }}>Total: {money(o.total)}</b>
                  </div>

                  {flowIdx >= 0 && (
                    <div className="order-stepper" aria-label="Order progress">
                      {ORDER_FLOW_STATUSES.map((step, i) => (
                        <div key={step} className={`order-step ${i <= flowIdx ? 'done' : ''}`}>
                          <span className="step-dot" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {o.timeline?.length > 0 && (
                    <div className="order-timeline">
                      {o.timeline.map((event, index) => (
                        <p key={`${event.at}-${index}`} className="small muted">
                          <b>{event.status}</b> · {formatDateTime(event.at)}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="row order-actions">
                    <Link className="btn ghost" to={`/account/invoice/${encodeURIComponent(o.id)}`}>
                      <FileText size={14} /> Invoice / PDF
                    </Link>
                    <button type="button" className="btn ghost" onClick={() => reorder(o)}>
                      <RefreshCw size={14} /> Reorder
                    </button>
                    {o.items[0] && (
                      <Link className="btn ghost" to={`/product/${o.items[0].id}`}>Review Product</Link>
                    )}
                    {canCancel && (
                      <button type="button" className="btn ghost danger" onClick={() => cancelOrder(o.id)}>
                        Cancel Order
                      </button>
                    )}
                    {o.status === 'Delivered' && (
                      <button type="button" className="btn ghost" onClick={() => requestReturn(o.id)}>
                        Request Return / Replacement
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="card pad center">
              <p className="muted">No orders match your filter.</p>
              <Link className="btn" to="/iphones" style={{ marginTop: 10 }}>
                <ShoppingBag size={15} /> Shop iPhones
              </Link>
            </div>
          )}
        </div>
      )}

      {tab === 'Profile & Security' && (
        <div className="two-col-cards">
          <form className="card pad form sign-form" onSubmit={saveProfile}>
            <h3><User size={17} className="blue" /> Profile &amp; Preferences</h3>
            <div>
              <span className="muted small">Choose Avatar Initial</span>
              <div className="row" style={{ marginTop: 6 }}>
                {avatars.map((a) => (
                  <button
                    key={a}
                    type="button"
                    className={`avatar-pick ${profileForm.avatar === a ? 'on' : ''}`}
                    onClick={() => setProfileForm({ ...profileForm, avatar: a })}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <label>Full Name<input className="input" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} /></label>
            <label>Email<input className="input" type="email" required value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} /></label>
            <label>Phone<input className="input" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} /></label>
            <label className="check-line">
              <input type="checkbox" checked={profileForm.notifOrders} onChange={(e) => setProfileForm({ ...profileForm, notifOrders: e.target.checked })} />
              Order status notifications
            </label>
            <label className="check-line">
              <input type="checkbox" checked={profileForm.notifOffers} onChange={(e) => setProfileForm({ ...profileForm, notifOffers: e.target.checked })} />
              Special offers &amp; new arrival updates (demo)
            </label>
            <button type="submit" className="btn">Save Profile</button>
          </form>

          <form className="card pad form sign-form" onSubmit={updatePassword}>
            <h3><Shield size={17} className="blue" /> Change Demo Password</h3>
            <label>Current Password<input className="input" type="password" value={passForm.currentPassword} onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })} /></label>
            <label>New Password<input className="input" type="password" value={passForm.newPassword} onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })} /></label>
            <label>Confirm New Password<input className="input" type="password" value={passForm.confirmPassword} onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })} /></label>
            <button type="submit" className="btn ghost">Update Password</button>
          </form>
        </div>
      )}

      {tab === 'Addresses' && (
        <div className="card pad">
          <h3><MapPin size={17} className="blue" /> Saved Delivery Addresses</h3>
          {addresses.map((a, i) => (
            <div key={`${a}-${i}`} className="between line-row">
              <span>{a}</span>
              <button type="button" className="link danger" onClick={() => setAddresses(addresses.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}
          <form
            className="row nowrap"
            style={{ marginTop: 14 }}
            onSubmit={(e) => {
              e.preventDefault()
              if (!draftAddress.trim()) return
              setAddresses([...addresses, draftAddress.trim()])
              setDraftAddress('')
              notify('Address added')
            }}
          >
            <input className="input grow" placeholder="Add full address with city & 6-digit PIN" value={draftAddress} onChange={(e) => setDraftAddress(e.target.value)} />
            <button type="submit" className="btn">Add Address</button>
          </form>
        </div>
      )}

      {tab === 'Rewards' && (
        <div className="card pad">
          <div className="between" style={{ flexWrap: 'wrap' }}>
            <div>
              <span className="tag"><Sparkles size={12} /> NEXORA REWARDS (DEMO)</span>
              <h2 style={{ marginTop: 8 }}>{loyaltyPoints.toLocaleString('en-IN')} Points · {loyaltyTier} Tier</h2>
              <p className="muted small">Earn 1 demo point for every ₹100 in non-cancelled orders. Total Demo Spend: {money(totalSpent)}.</p>
            </div>
            <Link className="btn" to="/iphones">Shop to Earn More</Link>
          </div>
          <div className="features" style={{ marginTop: 18 }}>
            <div className="card pad"><b>Silver Tier (0+ pts)</b><p className="muted small">Access demo promo codes like NEXORA5.</p></div>
            <div className="card pad"><b>Gold Tier (1,000+ pts)</b><p className="muted small">Priority simulated support &amp; accessory perks.</p></div>
            <div className="card pad"><b>Platinum Tier (2,500+ pts)</b><p className="muted small">Simulated express courier upgrades.</p></div>
          </div>
        </div>
      )}

      {tab === 'Notifications' && (
        <div className="card pad">
          <h3>Notification Centre</h3>
          {customerNotifications.length ? (
            customerNotifications.map((n) => (
              <div key={n.id} className="between line-row">
                <div>
                  <b style={{ opacity: n.read ? 0.65 : 1 }}>{n.message}</b>
                  <p className="muted small">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.read ? (
                  <button type="button" className="link" onClick={() => markCustomerNotifRead(n.id)}>Mark read</button>
                ) : (
                  <span className="muted small">Read</span>
                )}
              </div>
            ))
          ) : (
            <p className="muted">No order notifications yet.</p>
          )}
        </div>
      )}

      {tab === 'Recently Viewed' && (
        seen.length ? (
          <div className="grid">{seen.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="card pad"><p className="muted">Products you view will appear here.</p></div>
        )
      )}
    </div>
  )
}
