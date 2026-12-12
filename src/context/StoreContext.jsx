import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { DEMO_AUTH_CONFIG } from '../config/storeConfig.js'
import {
  seedProducts,
  seedCategories,
  seedOrders,
  seedReviews,
  seedPromos,
  seedSettings,
  seedImeiRecords,
  seedEmployees
} from '../data/products.js'
import { money } from '../utils/format.js'

export { money }
export const MAX_PRODUCT_STOCK = 30
const clampStock = (stock) => Math.min(MAX_PRODUCT_STOCK, Math.max(0, Math.floor(Number(stock) || 0)))
const cataloguePatchKey = 'nx_catalogue_fixes_2026_12_v3'
const contactPatchKey = 'nx_contact_details_2026_12_v1'
const catalogueRefreshIds = new Set([
  'iphone-15', 'iphone-15-plus', 'iphone-15-pro', 'iphone-15-pro-max',
  'iphone-17e', 'iphone-18-pro', 'iphone-18-pro-max', 'iphone-duo',
  'airpods-max-2', 'airpods-pro-3', 'airpods-5', 'case', 'charger', 'cable',
  'ipad-a16', 'ipad-mini-a20-pro', 'ipad-air-m4', 'ipad-pro-m5',
  'macbook-neo', 'macbook-air-m5', 'macbook-pro', 'imac', 'mac-mini', 'mac-studio',
])

export const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}

export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked */
  }
}

function usePersist(key, initial) {
  const [value, set] = useState(() => read(key, initial))
  useEffect(() => {
    set(read(key, initial))
  }, [key])
  useEffect(() => {
    write(key, value)
  }, [key, value])
  return [value, set]
}

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const priceOf = (p, size) => p.price + (p.storage?.find((s) => s.size === size)?.extra || 0)

export function StoreProvider({ children }) {
  const [products, setProducts] = usePersist('nx_products', seedProducts)
  const [categories, setCategories] = usePersist('nx_categories', seedCategories)
  const [orders, setOrders] = usePersist('nx_orders', seedOrders)
  const [reviews, setReviews] = usePersist('nx_reviews', seedReviews)
  const [promos, setPromos] = usePersist('nx_promos', seedPromos)
  const [settings, setSettings] = usePersist('nx_settings', seedSettings)
  const [employees, setEmployees] = usePersist('nx_employees', seedEmployees)
  const [imeiRecords, setImeiRecords] = usePersist('nx_imei', seedImeiRecords)
  const [stockHistory, setStockHistory] = usePersist('nx_stock_history', [])
  const [activity, setActivity] = usePersist('nx_activity', [
    { id: 'act-init-1', message: 'Store initialized with demo catalogue & sample orders', type: 'system', createdAt: '2026-12-01T08:00:00.000Z', read: false }
  ])
  const [customerNotifications, setCustomerNotifications] = usePersist('nx_customer_notifs', [
    { id: 'cn-1', customerId: 'c1', message: 'Welcome to NEXORA! Use code NEXORA5 for 5% demo savings.', createdAt: '2026-12-01T08:30:00.000Z', read: false }
  ])
  const [saved, setSaved] = usePersist('nx_saved', [])
  const [recent, setRecent] = usePersist('nx_recent', [])
  const [compareIds, setCompareIds] = usePersist('nx_compare', ['p17pm', 'p17'])
  const [coupon, setCoupon] = usePersist('nx_coupon', '')
  const [session, setSession] = usePersist('nx_session', null)
  const [adminSession, setAdminSession] = usePersist('nx_admin_session', null)
  const [demoUsers, setDemoUsers] = usePersist('nx_demo_users', [
    { ...DEMO_AUTH_CONFIG.customer, blocked: false, city: 'Chennai', notifOrders: true, notifOffers: true }
  ])
  const [contactMessages, setContactMessages] = usePersist('nx_contact_messages', [])

  const cartKey = session ? `nx_cart_${session.id}` : 'nx_cart'
  const wishKey = session ? `nx_wishlist_${session.id}` : 'nx_wishlist'
  const addrKey = session ? `nx_addresses_${session.id}` : 'nx_addresses'

  const [cart, setCart] = usePersist(cartKey, [])
  const [wishlist, setWishlist] = usePersist(wishKey, [])
  const [addresses, setAddresses] = usePersist(addrKey, ['12 Horizon Park, Indiranagar, Bengaluru 560038'])

  const [miniCartOpen, setMiniCartOpen] = useState(false)
  const [authModal, setAuthModal] = useState({ open: false, redirectTo: '/checkout', message: '' })
  const [toasts, setToasts] = useState([])
  const nextToast = useRef(0)
  const orderLockRef = useRef(false)

  // Normalize migrated LocalStorage products & remove retired placeholder models without own photos
  useEffect(() => {
    const retiredIds = new Set(['p16p', 'p15', 'p15p_refurb'])
    let applyCataloguePriceFixes = false
    try {
      applyCataloguePriceFixes = localStorage.getItem(cataloguePatchKey) !== 'done'
      if (applyCataloguePriceFixes) localStorage.setItem(cataloguePatchKey, 'done')
    } catch {
      /* storage can be unavailable in private browsing */
    }
    setProducts((current) => {
      const updated = current
        .filter((item) => !retiredIds.has(item.id))
        .map((item) => {
          const stock = clampStock(item.stock)
          const sample = seedProducts.find((p) => p.id === item.id)
          if (!sample) return { enabled: true, condition: 'New', ...item, stock }
          return {
            ...sample,
            ...item,
            ...(applyCataloguePriceFixes && catalogueRefreshIds.has(item.id)
              ? {
                  name: sample.name,
                  price: sample.price,
                  pricePending: sample.pricePending,
                  originalPrice: sample.originalPrice,
                  colors: sample.colors,
                  image: sample.image,
                  imageColor: sample.imageColor,
                  description: sample.description
                }
              : {}),
            stock,
            image: item.image?.startsWith('data:') ? item.image : sample.image,
            imageColor: item.image?.startsWith('data:') ? item.imageColor : sample.imageColor,
            specs: { ...sample.specs, ...(item.specs || {}) }
          }
        })
      const missingSeeds = seedProducts.filter((s) => !updated.some((u) => u.id === s.id))
      return missingSeeds.length ? [...updated, ...missingSeeds] : updated
    })
  }, [setProducts])

  useEffect(() => {
    setSettings((current) => ({ ...seedSettings, ...current }))
  }, [setSettings])

  useEffect(() => {
    try {
      if (localStorage.getItem(contactPatchKey) === 'done') return
      setSettings((current) => ({
        ...current,
        supportEmail: seedSettings.supportEmail,
        supportPhone: seedSettings.supportPhone,
        storeAddress: seedSettings.storeAddress,
      }))
      localStorage.setItem(contactPatchKey, 'done')
    } catch {
      /* storage can be unavailable in private browsing */
    }
  }, [setSettings])

  useEffect(() => {
    setPromos((current) =>
      current.map((p) => ({
        type: p.amount > 0 && !p.percent ? 'flat' : 'percent',
        amount: 0,
        minOrder: 0,
        maxDiscount: 20000,
        expiry: '2027-12-31',
        usageLimit: 100,
        usedCount: 0,
        ...p
      }))
    )
  }, [setPromos])

  const notify = (text, tone = 'info') => {
    const id = ++nextToast.current
    setToasts((t) => [...t.slice(-2), { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }

  const logActivity = (message, type = 'info') =>
    setActivity((items) =>
      [{ id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, message, type, createdAt: new Date().toISOString(), read: false }, ...items].slice(0, 120)
    )

  const pushCustomerNotification = (customerId, message) =>
    setCustomerNotifications((items) =>
      [{ id: `cn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, customerId, message, createdAt: new Date().toISOString(), read: false }, ...items].slice(0, 60)
    )

  const markActivityRead = (id) => setActivity((items) => items.map((item) => (item.id === id ? { ...item, read: true } : item)))
  const markAllActivityRead = () => setActivity((items) => items.map((item) => ({ ...item, read: true })))
  const markCustomerNotifRead = (id) => setCustomerNotifications((items) => items.map((item) => (item.id === id ? { ...item, read: true } : item)))

  const find = (id) => products.find((p) => p.id === id)
  const storefrontProducts = products.filter((p) => p.enabled !== false)

  const lines = (list) =>
    list.flatMap((i) => {
      const product = find(i.id)
      return product && product.enabled !== false ? [{ ...i, product, price: priceOf(product, i.storage) }] : []
    })

  const cartLines = lines(cart)
  const savedLines = lines(saved)
  const count = cartLines.reduce((n, i) => n + i.qty, 0)
  const subtotal = cartLines.reduce((n, i) => n + i.price * i.qty, 0)

  const isPromoValidForSubtotal = (p, amount) => {
    if (!p || !p.active) return false
    if (p.expiry && p.expiry < new Date().toISOString().slice(0, 10)) return false
    if (p.usageLimit && (p.usedCount || 0) >= p.usageLimit) return false
    if (p.minOrder && amount < p.minOrder) return false
    return true
  }

  const promo = promos.find((p) => p.code === coupon && isPromoValidForSubtotal(p, subtotal))
  const discount = promo
    ? Math.min(
        promo.maxDiscount || Infinity,
        promo.type === 'flat' ? Number(promo.amount || 0) : Math.round((subtotal * Number(promo.percent || 0)) / 100),
        subtotal
      )
    : 0

  const applyCoupon = (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase()
    if (!code) {
      setCoupon('')
      return { ok: false, message: 'Enter a promo code' }
    }
    const found = promos.find((p) => p.code === code)
    if (!found || !found.active) {
      setCoupon('')
      return { ok: false, message: 'Promo code is invalid or inactive' }
    }
    if (found.expiry && found.expiry < new Date().toISOString().slice(0, 10)) {
      return { ok: false, message: 'This promo code has expired' }
    }
    if (found.usageLimit && (found.usedCount || 0) >= found.usageLimit) {
      return { ok: false, message: 'Promo code usage limit reached' }
    }
    if (found.minOrder && subtotal < found.minOrder) {
      return { ok: false, message: `Minimum order of ${money(found.minOrder)} required for ${found.code}` }
    }
    setCoupon(found.code)
    return {
      ok: true,
      promo: found,
      message: found.type === 'flat' ? `${money(found.amount)} demo discount applied` : `${found.percent}% demo discount applied`
    }
  }

  const unitsInCart = (id) => cart.filter((i) => i.id === id).reduce((n, i) => n + i.qty, 0)

  const addToCart = (product, { color, storage, qty = 1, openDrawer = true } = {}) => {
    if (!product || product.enabled === false) return false
    color = color || product.colors?.[0]?.name || ''
    storage = storage || product.storage?.[0]?.size || ''
    const room = product.stock - unitsInCart(product.id)
    if (room <= 0) {
      notify(product.stock ? 'All available stock is already in your bag' : 'This item is out of stock', 'error')
      return false
    }
    const add = Math.min(qty, room)
    const key = [product.id, color, storage].join('|')
    setCart((old) =>
      old.some((i) => i.key === key)
        ? old.map((i) => (i.key === key ? { ...i, qty: i.qty + add } : i))
        : [...old, { key, id: product.id, color, storage, qty: add }]
    )
    notify(`${product.name} added to your bag`)
    if (openDrawer) setMiniCartOpen(true)
    return true
  }

  const setQty = (line, qty) => {
    const max = line.product.stock - (unitsInCart(line.id) - line.qty)
    if (qty > max) notify('No more stock available', 'error')
    setCart((old) => old.map((i) => (i.key === line.key ? { ...i, qty: Math.max(1, Math.min(qty, max)) } : i)))
  }

  const removeLine = (key) => setCart((old) => old.filter((i) => i.key !== key))

  const saveForLater = (key) => {
    const item = cart.find((i) => i.key === key)
    if (!item) return
    setSaved((old) => [...old.filter((i) => i.key !== key), item])
    removeLine(key)
    notify('Saved for later')
  }

  const removeSaved = (key) => setSaved((old) => old.filter((i) => i.key !== key))
  const moveToCart = (line) => {
    if (addToCart(line.product, { ...line, openDrawer: false })) removeSaved(line.key)
  }

  const toggleWish = (id) => {
    const has = wishlist.includes(id)
    setWishlist(has ? wishlist.filter((x) => x !== id) : [...wishlist, id])
    notify(has ? 'Removed from wishlist' : 'Saved to wishlist')
  }

  const toggleCompare = (id) => {
    const exists = compareIds.includes(id)
    if (exists) {
      setCompareIds(compareIds.filter((x) => x !== id))
      notify('Removed from comparison')
      return
    }
    if (compareIds.length >= 3) {
      setCompareIds([...compareIds.slice(1), id])
      notify('Replaced oldest model in comparison (max 3)')
      return
    }
    setCompareIds([...compareIds, id])
    notify('Added to model comparison')
  }

  const viewed = (id) => setRecent((old) => (old[0] === id ? old : [id, ...old.filter((x) => x !== id)].slice(0, 6)))

  const recordStockChange = (product, delta, reason) => {
    if (!delta) return
    setStockHistory((h) => [
      { id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, productId: product.id, productName: product.name, delta, after: Math.max(0, product.stock + delta), reason, at: new Date().toISOString() },
      ...h
    ].slice(0, 120))
  }

  const placeOrder = (info, deliveryFee) => {
    if (orderLockRef.current) return null
    orderLockRef.current = true
    try {
      const short = cartLines.find((l) => unitsInCart(l.id) > l.product.stock)
      if (short) {
        notify(`Not enough stock for ${short.product.name}`, 'error')
        return null
      }
      const now = new Date()
      const id = 'NX-' + now.getTime().toString().slice(-6)
      const discountedSubtotal = Math.max(0, subtotal - discount)
      const gstRate = Number(settings.gstRate ?? 18) || 0
      const order = {
        id,
        invoiceNo: `INV-${now.getFullYear()}-${id.slice(-6)}`,
        transactionId: info.payment?.toLowerCase().includes('cash') ? '' : `DEMO-TXN-${now.getTime().toString().slice(-8)}`,
        customerId: session?.id || 'c1',
        customer: info.name,
        email: info.email,
        phone: info.phone,
        date: now.toLocaleDateString('en-CA'),
        status: 'Placed',
        inventoryAdjusted: true,
        items: cartLines.map((l) => ({
          id: l.id,
          name: l.product.name,
          color: l.color,
          storage: l.storage,
          qty: l.qty,
          price: l.price,
          image: l.product.image
        })),
        subtotal,
        discount,
        couponCode: promo?.code || '',
        deliveryFee,
        deliveryMethod: info.deliveryMethod || 'Standard',
        deliveryPartner: '',
        giftMessage: info.giftMessage || '',
        orderNotes: info.orderNotes || '',
        tax: gstRate ? Math.round((discountedSubtotal * gstRate) / (100 + gstRate)) : 0,
        total: discountedSubtotal + deliveryFee,
        address: info.address,
        payment: info.payment,
        timeline: [{ status: 'Placed', at: now.toISOString() }]
      }
      setOrders((o) => [order, ...o])

      const lowAlerts = []
      setProducts((list) =>
        list.map((p) => {
          const soldQty = unitsInCart(p.id)
          if (!soldQty) return p
          const nextStock = Math.max(0, p.stock - soldQty)
          recordStockChange(p, -soldQty, `Order ${id}`)
          if (nextStock === 0) lowAlerts.push(`${p.name} is now out of stock`)
          else if (nextStock <= (settings.lowStock ?? 5)) lowAlerts.push(`${p.name} is low on stock (${nextStock} left)`)
          return { ...p, stock: nextStock }
        })
      )

      if (promo) {
        setPromos((all) => all.map((p) => (p.code === promo.code ? { ...p, usedCount: (p.usedCount || 0) + 1 } : p)))
      }

      setCart([])
      setCoupon('')
      logActivity(`New order ${id} placed by ${info.name} (${money(order.total)})`, 'order')
      lowAlerts.forEach((msg) => logActivity(msg, 'inventory'))
      pushCustomerNotification(order.customerId, `Order ${id} has been placed! Estimated delivery in 3–5 days (demo).`)
      return order
    } finally {
      setTimeout(() => {
        orderLockRef.current = false
      }, 600)
    }
  }

  const reorder = (order) => {
    let added = 0
    order.items.forEach((item) => {
      const prod = find(item.id)
      if (prod && prod.enabled !== false && prod.stock > 0) {
        if (addToCart(prod, { color: item.color, storage: item.storage, qty: item.qty, openDrawer: false })) added += 1
      }
    })
    if (added > 0) {
      setMiniCartOpen(true)
      notify(`Added ${added} item${added > 1 ? 's' : ''} from order ${order.id} to your bag`)
      return true
    }
    notify('Items from that order are currently unavailable', 'error')
    return false
  }

  const saveProduct = (product) => {
    const existing = products.find((p) => p.id === product.id)
    const normalized = { enabled: true, condition: 'New', ...product, stock: clampStock(product.stock) }
    if (existing && existing.stock !== normalized.stock) {
      recordStockChange(existing, normalized.stock - existing.stock, 'Admin stock adjustment')
    } else if (!existing) {
      recordStockChange({ ...normalized, stock: 0 }, normalized.stock, 'Initial product stock')
    }
    setProducts((list) =>
      list.some((p) => p.id === normalized.id)
        ? list.map((p) => (p.id === normalized.id ? normalized : p))
        : [normalized, ...list]
    )
    logActivity(`Product saved: ${normalized.name}`, 'product')
  }

  const duplicateProduct = (product) => {
    const copy = {
      ...product,
      id: `${product.id}-copy-${Date.now().toString().slice(-4)}`,
      name: `${product.name} (Copy)`,
      released: new Date().toISOString().slice(0, 7)
    }
    setProducts((list) => [copy, ...list])
    logActivity(`Product duplicated: ${copy.name}`, 'product')
    notify(`Duplicated ${product.name}`)
  }

  const deleteProduct = (id) => {
    const removed = products.find((p) => p.id === id)
    setProducts((l) => l.filter((p) => p.id !== id))
    setCart((l) => l.filter((i) => i.id !== id))
    setSaved((l) => l.filter((i) => i.id !== id))
    setWishlist((l) => l.filter((x) => x !== id))
    if (removed) logActivity(`Product deleted: ${removed.name}`, 'product')
    notify('Product deleted')
  }

  const cancelOrder = (id) => {
    const order = orders.find((item) => item.id === id && item.customerId === session?.id)
    if (!order || !['Placed', 'Confirmed', 'Processing', 'Packed'].includes(order.status)) return false
    if (order.inventoryAdjusted) {
      const quantities = order.items.reduce((all, item) => ({ ...all, [item.id]: (all[item.id] || 0) + item.qty }), {})
      setProducts((all) =>
        all.map((product) =>
          quantities[product.id]
            ? { ...product, stock: Math.min(MAX_PRODUCT_STOCK, product.stock + quantities[product.id]) }
            : product
        )
      )
    }
    const now = new Date().toISOString()
    setOrders((all) =>
      all.map((item) =>
        item.id === id ? { ...item, status: 'Cancelled', timeline: [...(item.timeline || []), { status: 'Cancelled', at: now }] } : item
      )
    )
    logActivity(`Order ${id} cancelled by customer`, 'order')
    pushCustomerNotification(order.customerId, `Order ${id} has been cancelled.`)
    notify(`Order ${id} cancelled`)
    return true
  }

  const requestReturn = (id, reason = 'Return / replacement requested via customer dashboard') => {
    const order = orders.find((item) => item.id === id && item.customerId === session?.id)
    if (!order || order.status !== 'Delivered') return false
    const now = new Date().toISOString()
    setOrders((all) =>
      all.map((item) =>
        item.id === id
          ? { ...item, status: 'Return Requested', returnReason: reason, timeline: [...(item.timeline || []), { status: 'Return Requested', at: now }] }
          : item
      )
    )
    logActivity(`Return requested for order ${id}`, 'return')
    pushCustomerNotification(order.customerId, `Return request submitted for order ${id}.`)
    notify(`Return requested for ${id}`)
    return true
  }

  const addReview = ({ productId, rating, text }) => {
    if (!session) return { ok: false, message: 'Sign in to leave a review' }
    const entry = {
      id: Date.now(),
      productId,
      name: session.name,
      text: text.trim(),
      rating: Number(rating) || 5,
      visible: true,
      createdAt: new Date().toISOString()
    }
    setReviews((r) => [entry, ...r])
    logActivity(`New product review added by ${session.name}`, 'review')
    notify('Thank you! Demo review published.')
    return { ok: true }
  }

  const reset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('nx_'))
        .forEach((k) => localStorage.removeItem(k))
    } catch {
      /* ignore */
    }
    window.location.hash = '#/'
    window.location.reload()
  }

  const mergeSessionData = (customer) => {
    const guestCart = read('nx_cart', [])
    const accountCart = read(`nx_cart_${customer.id}`, [])
    const mergedCart = [...accountCart]
    guestCart.forEach((guestLine) => {
      const existing = mergedCart.find((line) => line.key === guestLine.key)
      if (existing) {
        existing.qty = Math.min(MAX_PRODUCT_STOCK, existing.qty + guestLine.qty)
      } else {
        mergedCart.push(guestLine)
      }
    })
    write(`nx_cart_${customer.id}`, mergedCart)
    write('nx_cart', [])

    const guestWishlist = read('nx_wishlist', [])
    const accountWishlist = read(`nx_wishlist_${customer.id}`, [])
    write(`nx_wishlist_${customer.id}`, [...new Set([...accountWishlist, ...guestWishlist])])
    write('nx_wishlist', [])
  }

  const signIn = ({ email, password }) => {
    const customer = demoUsers.find((user) => user.email.toLowerCase() === email.trim().toLowerCase() && user.password === password)
    if (!customer) return { ok: false, message: 'Email or password is incorrect.' }
    if (customer.blocked) return { ok: false, message: 'This demo account has been suspended by the store administrator.' }
    const safeCustomer = {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      avatar: customer.avatar || customer.name?.[0]?.toUpperCase() || 'C',
      role: 'customer'
    }
    mergeSessionData(safeCustomer)
    write('nx_profile', safeCustomer)
    setSession(safeCustomer)
    setAuthModal((m) => ({ ...m, open: false }))
    notify(`Welcome back, ${safeCustomer.name}`)
    return { ok: true }
  }

  const register = ({ name, email, phone, password }) => {
    if (demoUsers.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, message: 'An account with this email already exists.' }
    }
    const customer = {
      id: 'c' + Date.now().toString().slice(-8),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      avatar: name.trim()[0]?.toUpperCase() || 'C',
      role: 'customer',
      blocked: false,
      city: 'Bengaluru',
      notifOrders: true,
      notifOffers: true,
      registeredAt: new Date().toISOString().slice(0, 10)
    }
    setDemoUsers((users) => [...users, customer])
    const safeCustomer = {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      avatar: customer.avatar,
      role: 'customer'
    }
    mergeSessionData(safeCustomer)
    write('nx_profile', safeCustomer)
    setSession(safeCustomer)
    setAuthModal((m) => ({ ...m, open: false }))
    logActivity(`New customer registered: ${customer.name}`, 'customer')
    pushCustomerNotification(customer.id, 'Your demo account is ready! Enjoy browsing NEXORA.')
    notify('Demo account created')
    return { ok: true }
  }

  const updateCustomerProfile = (updates) => {
    if (!session) return
    const nextSession = { ...session, ...updates }
    setSession(nextSession)
    write('nx_profile', nextSession)
    setDemoUsers((users) => users.map((u) => (u.id === session.id ? { ...u, ...updates } : u)))
    notify('Profile updated')
  }

  const changeCustomerPassword = ({ currentPassword, newPassword }) => {
    if (!session) return { ok: false, message: 'Not signed in' }
    const user = demoUsers.find((u) => u.id === session.id)
    if (!user || user.password !== currentPassword) return { ok: false, message: 'Current password is incorrect' }
    setDemoUsers((users) => users.map((u) => (u.id === session.id ? { ...u, password: newPassword } : u)))
    notify('Demo password updated')
    return { ok: true }
  }

  const resetCustomerPasswordDemo = ({ email, newPassword }) => {
    const found = demoUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found) return { ok: false, message: 'No demo account found with that email address.' }
    setDemoUsers((users) => users.map((u) => (u.id === found.id ? { ...u, password: newPassword } : u)))
    notify('Demo password reset successfully')
    return { ok: true }
  }

  const signOut = () => setSession(null)

  const adminSignIn = ({ email, password }) => {
    if (
      email.trim().toLowerCase() === DEMO_AUTH_CONFIG.admin.email.toLowerCase() &&
      password === DEMO_AUTH_CONFIG.admin.password
    ) {
      setAdminSession({
        name: DEMO_AUTH_CONFIG.admin.name,
        email: DEMO_AUTH_CONFIG.admin.email,
        role: 'admin'
      })
      notify('Admin demo session started')
      return { ok: true }
    }
    return { ok: false, message: 'Invalid admin demo credentials.' }
  }

  const adminSignOut = () => setAdminSession(null)

  const openAuthModal = (redirectTo = '/checkout', message = 'Sign in to continue with your purchase.') => {
    setAuthModal({ open: true, redirectTo, message })
  }
  const closeAuthModal = () => setAuthModal((m) => ({ ...m, open: false }))

  const submitContact = (entry) => {
    setContactMessages((m) => [{ id: `msg-${Date.now()}`, ...entry, createdAt: new Date().toISOString() }, ...m])
    logActivity(`New contact message from ${entry.name}`, 'support')
    notify('Message sent (demo)')
  }

  const value = {
    products: storefrontProducts,
    allProducts: products,
    find,
    saveProduct,
    duplicateProduct,
    deleteProduct,
    categories,
    setCategories,
    orders,
    setOrders,
    reviews,
    setReviews,
    addReview,
    promos,
    setPromos,
    applyCoupon,
    settings,
    setSettings,
    employees,
    setEmployees,
    imeiRecords,
    setImeiRecords,
    stockHistory,
    activity,
    logActivity,
    markActivityRead,
    markAllActivityRead,
    customerNotifications: customerNotifications.filter((n) => !session || n.customerId === session.id),
    pushCustomerNotification,
    markCustomerNotifRead,
    cartLines,
    savedLines,
    count,
    subtotal,
    discount,
    coupon,
    setCoupon,
    promo,
    miniCartOpen,
    setMiniCartOpen,
    addToCart,
    setQty,
    removeLine,
    saveForLater,
    removeSaved,
    moveToCart,
    cancelOrder,
    requestReturn,
    reorder,
    wishlist: wishlist.filter((id) => {
      const p = find(id)
      return p && p.enabled !== false
    }),
    toggleWish,
    compareIds: compareIds.filter((id) => find(id)?.enabled !== false),
    toggleCompare,
    recent,
    viewed,
    addresses,
    setAddresses,
    placeOrder,
    toasts,
    notify,
    reset,
    session,
    signIn,
    register,
    signOut,
    updateCustomerProfile,
    changeCustomerPassword,
    resetCustomerPasswordDemo,
    demoUsers,
    setDemoUsers,
    adminSession,
    adminSignIn,
    adminSignOut,
    authModal,
    openAuthModal,
    closeAuthModal,
    contactMessages,
    submitContact
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
