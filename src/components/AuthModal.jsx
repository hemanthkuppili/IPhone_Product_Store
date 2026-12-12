import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Eye, EyeOff, Lock, ArrowRight } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { isValidEmail, isValidPhone, getPasswordStrength } from '../utils/validators.js'

export default function AuthModal() {
  const { authModal, closeAuthModal, signIn, register, count } = useStore()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  if (!authModal.open) return null

  const strength = getPasswordStrength(password)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValidEmail(email)) return setError('Please enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')

    if (mode === 'register') {
      if (name.trim().length < 2) return setError('Enter your full name.')
      if (!isValidPhone(phone)) return setError('Enter a valid 10-digit mobile number.')
      if (password !== confirmPassword) return setError('Passwords do not match.')
      const res = register({ name, email, phone, password })
      if (!res.ok) return setError(res.message)
    } else {
      const res = signIn({ email, password })
      if (!res.ok) return setError(res.message)
    }

    const dest = authModal.redirectTo || '/checkout'
    closeAuthModal()
    navigate(dest)
  }

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeAuthModal}
      >
        <motion.div
          className="modal auth-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to continue"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="between">
            <span className="tag"><Lock size={12} /> Secure sign-in</span>
            <button type="button" className="icon-btn" onClick={closeAuthModal} aria-label="Close sign in dialog">
              <X size={18} />
            </button>
          </div>

          <h2 style={{ marginTop: 12 }}>{authModal.message || 'Sign in to continue with your purchase.'}</h2>
          <p className="muted small">
            Your bag ({count} {count === 1 ? 'item' : 'items'}) and wishlist are safely preserved and will sync with your account.
          </p>

          <p className="muted small">Your account details stay on this device.</p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'on' : ''}
              onClick={() => { setMode('login'); setError('') }}
            >
              Sign in
              {mode === 'login' && <motion.span layoutId="modal-auth-tab" className="auth-tab-pill" />}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'on' : ''}
              onClick={() => { setMode('register'); setError('') }}
            >
              Create account
              {mode === 'register' && <motion.span layoutId="modal-auth-tab" className="auth-tab-pill" />}
            </button>
          </div>

          <form className="form sign-form" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <>
                <label>
                  Full name
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
                </label>
                <label>
                  Phone number
                  <input className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
                </label>
              </>
            )}
            <label>
              Email address
              <input className="input" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} placeholder="you@example.com" />
            </label>
            <label className="password-field">
              Password
              <input
                className="input"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                placeholder="6+ character password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowPass(!showPass)} aria-label="Toggle password">
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </label>
            {mode === 'register' && (
              <>
                <div className="strength-meter" aria-live="polite">
                  <div className="strength-bar">
                    <motion.span
                      animate={{ width: `${(strength.score / 4) * 100}%`, backgroundColor: strength.color }}
                      transition={{ duration: 0.25 }}
                    />
                  </div>
                  <span className="small" style={{ color: strength.color }}>{strength.label}</span>
                </div>
                <label>
                  Confirm password
                  <input
                    className="input"
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                  />
                </label>
              </>
            )}
            {error && <p className="error small" role="alert">{error}</p>}
            <button type="submit" className="btn lg block">
              {mode === 'login' ? 'Sign in & Continue to Checkout' : 'Create Account & Checkout'} <ArrowRight size={16} />
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  )
}
