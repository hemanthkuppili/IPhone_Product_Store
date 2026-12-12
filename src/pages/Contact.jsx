import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, Send, CheckCircle2, Clock } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { isValidEmail } from '../utils/validators.js'

export default function Contact() {
  const { settings, submitContact } = useStore()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (form.name.trim().length < 2) return setError('Please enter your name.')
    if (!isValidEmail(form.email)) return setError('Please enter a valid email address.')
    if (form.message.trim().length < 8) return setError('Please enter a message of at least 8 characters.')
    submitContact(form)
    setError('')
    setSent(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <main className="page wrap">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">GET IN TOUCH</span>
        <h1>Contact {settings.brandName || 'NEXORA'}</h1>
        <p className="muted">Questions about a product or order? Send us a note.</p>

        <div className="split" style={{ marginTop: 28 }}>
          <section className="card pad">
            {sent ? (
              <div className="empty" style={{ paddingBlock: 36 }}>
                <CheckCircle2 size={44} className="blue" />
                <h2>Message received</h2>
                <p className="muted">Your message has been saved in this browser preview.</p>
                <button type="button" className="btn ghost" onClick={() => setSent(false)}>Send another message</button>
              </div>
            ) : (
              <form className="form sign-form" onSubmit={submit} noValidate>
                <label>
                  Your Name
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
                </label>
                <label>
                  Email Address
                  <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                </label>
                <label>
                  Subject
                  <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Model inquiry, order help, etc." />
                </label>
                <label>
                  Message
                  <textarea className="input" rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
                </label>
                {error && <p className="error small" role="alert">{error}</p>}
                <button type="submit" className="btn lg"><Send size={16} /> Send Message</button>
                <p className="muted small">Messages are saved in this browser and are not emailed.</p>
              </form>
            )}
          </section>

          <aside className="card pad summary">
            <h3>Store Details</h3>
            <div className="contact-item">
              <MapPin size={18} className="blue" />
              <div>
                <b>JNTU, Hyderabad</b>
                <p className="muted small">{settings.storeAddress}</p>
              </div>
            </div>
            <div className="contact-item">
              <Phone size={18} className="blue" />
              <div>
                <b>Phone</b>
                <a className="muted small" href={`tel:${settings.supportPhone?.replace(/[^+\d]/g, '')}`}>{settings.supportPhone}</a>
              </div>
            </div>
            <div className="contact-item">
              <Clock size={18} className="blue" />
              <div>
                <b>Store Hours</b>
                <p className="muted small">Mon – Sun, 10:00 AM – 8:00 PM IST</p>
              </div>
            </div>
          </aside>
        </div>
      </motion.div>
    </main>
  )
}
