import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Search, Heart, ShoppingBag, User, Menu, X, LogOut, ChevronDown, ArrowRight } from 'lucide-react'
import Logo from './Logo.jsx'
import SearchBar from './SearchBar.jsx'
import { useStore } from '../context/StoreContext.jsx'

const links = [
  ['/', 'Home'],
  ['/iphones', 'iPhone'],
  ['/ipads', 'iPad'],
  ['/mac', 'Mac'],
  ['/headphones', 'Headphones'],
  ['/accessories', 'Accessories'],
  ['/compare', 'Compare'],
  ['/about', 'About'],
  ['/contact', 'Contact']
]

export default function Navbar() {
  const { count, wishlist, session, setMiniCartOpen, settings, customerNotifications, products } = useStore()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)
  const [mega, setMega] = useState('')
  const [mobileExpanded, setMobileExpanded] = useState('')
  const [search, setSearch] = useState(false)
  const [bagBounce, setBagBounce] = useState(0)
  const [flyingProduct, setFlyingProduct] = useState(null)
  const bagRef = useRef(null)
  const prevCount = useRef(count)
  const unreadNotifs = session ? customerNotifications.filter((n) => !n.read).length : 0

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenu(false); setMega(''); setMobileExpanded('') }, [pathname])

  useEffect(() => {
    if (!menu) return undefined
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = oldOverflow }
  }, [menu])

  useEffect(() => {
    if (count > prevCount.current) {
      setBagBounce((b) => b + 1)
    }
    prevCount.current = count
  }, [count])

  useEffect(() => {
    const receiveFlight = (event) => {
      if (reduce) return
      const destination = bagRef.current?.getBoundingClientRect()
      if (!destination) return
      const { image, name, x, y, width, height } = event.detail
      setFlyingProduct({ id: Date.now(), image, name, x, y, width, height, dx: destination.left + destination.width / 2 - (x + width / 2), dy: destination.top + destination.height / 2 - (y + height / 2) })
    }
    window.addEventListener('nexora:fly-to-bag', receiveFlight)
    return () => window.removeEventListener('nexora:fly-to-bag', receiveFlight)
  }, [reduce])

  const badge = (n) =>
    n > 0 && (
      <motion.i
        key={n}
        className="badge"
        initial={reduce ? false : { scale: 1.65 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 18 }}
      >
        {n}
      </motion.i>
    )

  return (
    <header className={`nav ${solid || menu || mega || pathname !== '/' ? 'solid' : ''}`} onMouseLeave={() => setMega('')}>
      <div className="nav-in">
        <Link to="/" aria-label={`${settings.brandName || 'NEXORA'} home`}>
          <Logo brandName={settings.brandName} />
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {links.map(([to, name]) => (
            <NavLink key={to} to={to} end={to === '/'} onMouseEnter={() => ['iPhone', 'iPad', 'Mac', 'Headphones', 'Accessories'].includes(name) ? setMega(name) : setMega('')} onFocus={() => ['iPhone', 'iPad', 'Mac', 'Headphones', 'Accessories'].includes(name) ? setMega(name) : setMega('')}>
              {name}{['iPhone', 'iPad', 'Mac', 'Headphones', 'Accessories'].includes(name) && <ChevronDown className="nav-chevron" size={12}/>}
            </NavLink>
          ))}
        </nav>
        <div className="nav-icons">
          <button
            className="icon-btn"
            onClick={() => {
              setMenu(false)
              setSearch(true)
            }}
            aria-label="Search"
            aria-expanded={search}
          >
            <Search size={19} />
          </button>
          <Link className="icon-btn" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}>
            <Heart size={19} />
            {badge(wishlist.length)}
          </Link>
          <motion.button
            type="button"
            className="icon-btn"
            ref={bagRef}
            data-bag-target
            onClick={() => setMiniCartOpen(true)}
            aria-label={`Shopping bag, ${count} items`}
            whileTap={reduce ? undefined : { scale: 0.9 }}
          >
            <motion.span
              key={bagBounce}
              initial={bagBounce > 0 && !reduce ? { scale: 1, y: 0 } : false}
              animate={bagBounce > 0 && !reduce ? { scale: [1, 1.32, 0.94, 1], y: [0, -4, 0] } : undefined}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              style={{ display: 'inline-grid', placeItems: 'center' }}
            >
              <ShoppingBag size={19} />
            </motion.span>
            {badge(count)}
          </motion.button>
          <Link className="icon-btn" to={session ? '/account' : '/login'} aria-label={session ? 'Customer profile' : 'Customer sign in'}>
            <User size={19} />
            {unreadNotifs > 0 && <i className="badge">{unreadNotifs}</i>}
          </Link>
          <Link className="session-link" to={session ? '/account' : '/login'}>
            {session ? session.name.split(' ')[0] : 'Sign in'}
          </Link>
          {session && (
            <Link className="icon-btn session-logout" to="/logout" aria-label="Sign out" title="Sign out">
              <LogOut size={16} />
            </Link>
          )}
          <button
            className="icon-btn burger"
            onClick={() => {
              setSearch(false)
              setMenu(!menu)
            }}
            aria-label="Menu"
            aria-expanded={menu}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mega && <MegaMenu category={mega} products={products} onLeave={() => setMega('')} />}
      </AnimatePresence>
      {createPortal(<AnimatePresence>
        {menu && <>
          <motion.button className="nav-backdrop" aria-label="Close menu" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.nav className="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
            <div className="mobile-menu-top"><span>Menu</span><button type="button" className="mobile-menu-close" onClick={() => setMenu(false)} aria-label="Close menu"><X size={21}/><span>Close</span></button></div>
            <div className="mobile-menu-list">
              <button type="button" className="mobile-menu-item" onClick={() => { setMenu(false); setSearch(true) }}>Search devices</button>
              {links.map(([to, name]) => {
                const expandable = ['iPhone', 'iPad', 'Mac', 'Headphones', 'Accessories'].includes(name)
                const expanded = mobileExpanded === name
                if (!expandable) return <NavLink key={to} className="mobile-menu-item" to={to} end={to === '/'} onClick={() => setMenu(false)}>{name}</NavLink>
                const id = `mobile-submenu-${name.toLowerCase()}`
                return <div key={to} className={`mobile-menu-group ${expanded ? 'expanded' : ''}`}>
                  <button type="button" className="mobile-menu-category" aria-expanded={expanded} aria-controls={id} onClick={() => setMobileExpanded(expanded ? '' : name)}><span>{name}</span><ChevronDown size={18}/></button>
                  {expanded && <div className="mobile-submenu" id={id}>{mobileCategoryProducts(name, products).map((p) => <Link key={p.id} to={`/product/${p.id}`} onClick={() => setMenu(false)}>{p.name}</Link>)}<NavLink to={categoryPath(name)} onClick={() => setMenu(false)}>Shop all {name}</NavLink></div>}
                </div>
              })}
              <NavLink className="mobile-menu-item" to="/cart" onClick={() => setMenu(false)}>Shopping Bag ({count})</NavLink>
              <NavLink className="mobile-menu-item" to="/wishlist" onClick={() => setMenu(false)}>Wishlist ({wishlist.length})</NavLink>
              <NavLink className="mobile-menu-item" to={session ? '/account' : '/login'} onClick={() => setMenu(false)}>{session ? 'My Profile' : 'Sign in'}</NavLink>
              {session && <NavLink className="mobile-menu-item" to="/logout" onClick={() => setMenu(false)}>Sign out</NavLink>}
            </div>
          </motion.nav>
        </>}
      </AnimatePresence>, document.body)}
      {search && <SearchBar onClose={() => setSearch(false)} />}
      <AnimatePresence>{flyingProduct && <motion.div key={flyingProduct.id} className="bag-flight" style={{ left: flyingProduct.x, top: flyingProduct.y, width: Math.min(142, Math.max(48, flyingProduct.width * .48)), height: Math.min(142, Math.max(48, flyingProduct.height * .48)) }} initial={{ opacity: 1, x: 0, y: 0, scale: 1 }} animate={{ opacity: .15, x: flyingProduct.dx, y: flyingProduct.dy, scale: .12 }} transition={{ duration: .34, ease: [ .22, 1, .36, 1 ] }} onAnimationComplete={() => setFlyingProduct(null)}><img src={flyingProduct.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }}/><span aria-hidden="true">N</span></motion.div>}</AnimatePresence>
    </header>
  )
}

const categoryPath = (category) => ({ iPhone: '/iphones', iPad: '/ipads', Mac: '/mac', Headphones: '/headphones', Accessories: '/accessories' })[category] || '/'
const desktopProductOrder = {
  iPhone: ['iphone-duo', 'iphone-18-pro-max', 'iphone-18-pro', 'air', 'p17', 'iphone-17e', 'p16', 'iphone-15', 'iphone-15-plus', 'iphone-15-pro', 'iphone-15-pro-max'],
  Mac: ['macbook-neo', 'macbook-air-m5', 'macbook-pro', 'imac', 'mac-mini', 'mac-studio'],
  iPad: ['ipad-pro-m5', 'ipad-air-m4', 'ipad-a16', 'ipad-mini-a20-pro'],
  Headphones: ['airpods-4', 'airpods-pro-3', 'airpods-max-2', 'buds']
}
function mobileCategoryProducts(category, products) {
  const matches = products.filter((p) => category === 'iPhone' ? p.type === 'phone' : category === 'iPad' ? p.type === 'tablet' : category === 'Mac' ? ['laptop', 'desktop'].includes(p.type) : category === 'Headphones' ? p.category === 'Headphones' : p.type === 'accessory')
  return matches
}
function MegaMenu({ category, products, onLeave }) {
  const byId = new Map(products.map((product) => [product.id, product]))
  const preferred = desktopProductOrder[category] || []
  const items = preferred.length ? preferred.map((id) => byId.get(id)).filter(Boolean) : mobileCategoryProducts(category, products)
  return <motion.div className="mega-menu" role="region" aria-label={`${category} menu`} onMouseEnter={() => {}} onMouseLeave={onLeave} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
    <div className="mega-inner">
      <div className="mega-main"><Link className="mega-title" to={categoryPath(category)}>Explore {category}<ArrowRight size={17}/></Link><div className="mega-product-grid">{items.map((p) => <Link className="mega-product" key={p.id} to={`/product/${p.id}`}>{p.name}</Link>)}</div></div>
      <div className="mega-links"><strong>Shop</strong><Link to={categoryPath(category)}>Shop all {category}</Link><Link to="/compare">Compare products</Link><Link to="/accessories">Chargers & cables</Link></div>
      <div className="mega-links"><strong>Help</strong><Link to="/support">Support & FAQs</Link><Link to="/contact">Contact NEXORA</Link><Link to="/about">About NEXORA</Link></div>
    </div>
  </motion.div>
}
