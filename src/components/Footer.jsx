import { Link } from 'react-router-dom'
import { Instagram, Youtube, Facebook } from 'lucide-react'
import Logo from './Logo.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { STORE_CONFIG } from '../config/storeConfig.js'

export default function Footer() {
  const { settings } = useStore()
  const brand = settings.brandName || STORE_CONFIG.brandName
  const social = [
    ['Instagram', Instagram, 'https://www.instagram.com/darling___rebel__/?hl=en'],
    ['Facebook', Facebook, 'https://www.facebook.com/k.hemanth.9619'],
    ['YouTube', Youtube, 'https://www.youtube.com/@kuppilihemanth7333'],
  ]

  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo brandName={brand} />
          <p className="muted" style={{ marginTop: 8 }}>{settings.tagline || STORE_CONFIG.tagline}</p>
          <p className="muted small" style={{ marginTop: 6 }}>{settings.storeAddress}</p>
          <div className="row">
            {social.map(([n, I, href]) => (
              <a
                key={n}
                className="icon-btn"
                aria-label={n}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={`Kuppili Hemanth on ${n}`}
              >
                <I size={18} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/iphones">Shop iPhones</Link>
          <Link to="/ipads">Shop iPad</Link>
          <Link to="/mac">Shop Mac laptops</Link>
          <Link to="/accessories">Accessories</Link>
          <Link to="/compare">Compare Models</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Customer Care</h4>
          <Link to="/account">My Account &amp; Orders</Link>
          <Link to="/support">Support &amp; FAQs</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/cart">Shopping Bag</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About {brand}</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <Link to="/admin/login">Store Admin Portal</Link>
        </div>
      </div>
      <div className="wrap legal">
        <p>Demo project. Not affiliated with Apple.</p>
        <div className="between" style={{ marginTop: 8, flexWrap: 'wrap' }}>
          <p><b>{STORE_CONFIG.portfolioDisclaimer}</b></p>
          <p>© {new Date().getFullYear()} {brand}</p>
        </div>
      </div>
    </footer>
  )
}
