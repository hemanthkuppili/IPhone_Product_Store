import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Compass,
  SearchX,
  Smartphone,
  ShieldCheck,
  Sparkles,
  BadgeIndianRupee,
  Headphones,
  Award,
  Lock
} from 'lucide-react'
import { Empty, Reveal } from '../components/UI.jsx'
import ProductVisual from '../components/ProductVisual.jsx'
import { useStore } from '../context/StoreContext.jsx'

const Page = ({ title, children }) => (
  <div className="page wrap narrow">
    <h1>{title}</h1>
    {children}
  </div>
)

export function About() {
  const { settings, products } = useStore()
  const featurePhone = products.find((item) => item.id === 'iphone-18-pro-max')
  const brand = settings.brandName || 'NEXORA'

  const pillars = [
    [Award, 'Product Quality', 'Every model is presented with detailed studio photography, finish previews, and full hardware specs.'],
    [BadgeIndianRupee, 'Transparent Pricing', 'See selling prices, original MRP savings, storage upgrades, and included GST with zero surprises.'],
    [Sparkles, 'Customer Experience', 'Guest-friendly bag & wishlist, side-by-side comparison, and fluid animations across all devices.'],
    [Lock, 'Secure Shopping Simulation', 'Clean checkout flow with PIN check, duplicate-order protection, and printable A4 invoices.'],
    [ShieldCheck, 'Warranty Information', 'Clear 1-year and 6-month refurbished demo warranty terms displayed before purchase.'],
    [Headphones, 'Customer Support', 'Dedicated help centre, FAQs, contact page, and instant order tracking timeline.']
  ]

  return (
    <main className="page wrap about-page">
      <motion.header
        className="about-hero split-about"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div>
          <span className="tag">ABOUT {brand}</span>
          <h1>Technology deserves an experience as exceptional as the product itself.</h1>
          <p className="lead">
            We created {brand} with one simple vision: to make discovering and owning an iPhone simple, transparent and enjoyable.
          </p>
          <div className="row about-actions">
            <Link className="btn lg" to="/iphones">Explore iPhones <ArrowRight size={16} /></Link>
            <Link className="btn lg ghost" to="/compare">Compare Models</Link>
            <Link className="btn lg ghost" to="/contact">Contact Us</Link>
          </div>
        </div>
        <div className="about-hero-visual">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          ><ProductVisual product={featurePhone} color="Black" /></motion.div>
        </div>
      </motion.header>

      <section className="about-section">
        <div className="about-grid">
          <Reveal className="about-card">
            <div className="about-icon"><Smartphone size={21} /></div>
            <h3>Our Story</h3>
            <p>
              From exploring the latest iPhone models to comparing specifications and selecting the perfect storage and colour,
              every step in {brand} is designed around clarity and delight.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="about-card">
            <div className="about-icon"><Compass size={21} /></div>
            <h3>Our Mission</h3>
            <p>
              To provide a carefully curated iPhone collection with transparent pricing, intuitive comparisons,
              and a frictionless checkout and order-tracking journey.
            </p>
          </Reveal>
          <Reveal delay={0.16} className="about-card">
            <div className="about-icon"><Sparkles size={21} /></div>
            <h3>Our Vision</h3>
            <p>
              We believe shopping for premium technology should feel premium too — thoughtful, honest, responsive,
              and built with genuine care for every detail.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="about-section" aria-labelledby="why-shop-title">
        <div className="about-section-heading">
          <span className="eyebrow">WHY SHOP WITH US?</span>
          <h2 id="why-shop-title">Discover your next iPhone with confidence</h2>
          <p>Our commitment is to deliver clear product information and a customer-first experience from browse to invoice.</p>
        </div>
        <div className="about-grid">
          {pillars.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={i * 0.05} className="about-card">
              <div className="about-icon"><Icon size={21} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="about-note">
        <div className="about-icon"><Check size={21} /></div>
        <div>
          <h2>Independent Portfolio Demonstration</h2>
          <p>
            {brand} is an independent frontend demonstration project and is not an Apple Authorized Reseller, nor affiliated with or endorsed by Apple Inc.
            No real payments are processed and no physical products are shipped.
          </p>
        </div>
      </section>
    </main>
  )
}

const faqs = [
  ['Is this a real online store?', 'No. This is a frontend portfolio demonstration with simulated LocalStorage persistence.'],
  ['Will my card or UPI account be charged?', 'No. All payment options are strictly simulated. Never enter real banking or card numbers.'],
  ['Can I add to bag or wishlist without logging in?', 'Yes! Guest users can browse, add to bag, manage wishlist, and merge everything automatically upon sign in.'],
  ['How do I reset the demo data?', 'Open Admin Login, go to Settings, and click Reset Demo Data.'],
  ['Are IMEI numbers real?', 'No. IMEI records in Admin Operations use clearly marked fictional demo identifiers.']
]

export const Support = () => (
  <Page title="Support & FAQs">
    <p className="muted" style={{ marginBottom: 20 }}>Answers to common questions about browsing, orders, and this frontend simulation.</p>
    <div className="faq-list">
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p className="muted">{a}</p>
        </details>
      ))}
    </div>
    <div style={{ marginTop: 24 }}>
      <Link className="btn" to="/contact">Need more help? Contact us</Link>
    </div>
  </Page>
)

export const Privacy = () => (
  <Page title="Privacy Policy">
    <p>This demo operates entirely inside your browser without a backend server. Cart, wishlist, demo orders, and profile edits stay in your browser&apos;s LocalStorage.</p>
    <p>Do not submit sensitive personal data or real payment credentials.</p>
  </Page>
)

export const Terms = () => (
  <Page title="Terms and Conditions">
    <p>This website is a frontend portfolio demonstration. Prices, stock counts, ratings, reviews, and specifications are sample data and do not form a contract of sale.</p>
  </Page>
)

export const NotFound = () => (
  <div className="page wrap">
    <Empty icon={SearchX} title="Page not found" text="That page does not exist in this store." to="/" action="Go Home" />
  </div>
)
