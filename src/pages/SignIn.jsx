import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Sparkles,
  UserRound
} from 'lucide-react'
import { useStore, read, write } from '../context/StoreContext.jsx'
import ProductVisual from '../components/ProductVisual.jsx'
import { isValidEmail, isValidPhone, getPasswordStrength } from '../utils/validators.js'

const showcasePhones = [
  { id: 'iphone-18-pro-max', name: 'iPhone 18 Pro Max', finish: 'Black', accent: '#2f6bff' },
  { id: 'iphone-duo', name: 'iPhone Duo', finish: 'Star White', accent: '#8798bd' },
  { id: 'air', name: 'iPhone Air', finish: 'Sky Blue', accent: '#62a4e8' }
]

export default function SignIn() {
  const { signIn, register, adminSignIn, resetCustomerPasswordDemo, session, products } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const [portal, setPortal] = useState(location.state?.register ? 'register' : 'login')
  const [forgotMode, setForgotMode] = useState(false)
  const [showcaseIdx, setShowcaseIdx] = useState(0)

  const [name, setName] = useState('')
  const [email, setEmail] = useState(() => read('nx_remember_email', session?.email || ''))
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [terms, setTerms] = useState(true)
  const [remember, setRemember] = useState(() => read('nx_remember_me', true))
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const [resetEmail, setResetEmail] = useState('')
  const [resetPass, setResetPass] = useState('')

  const strength = getPasswordStrength(password)
  const activeVisual = showcasePhones[showcaseIdx]
  const activeProduct = products.find((item) => item.id === activeVisual.id)

  const switchTab = (next) => {
    setPortal(next)
    setForgotMode(false)
    setError('')
    setSuccessMsg('')
    if (next === 'login') {
      setEmail(read('nx_remember_email', ''))
      setPassword('')
    } else {
      setEmail('')
      setPassword('')
    }
  }

  const submit = (event) => {
    event.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!isValidEmail(email)) return setError('Please enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')

    if (portal === 'register') {
      if (name.trim().length < 2) return setError('Enter your full name.')
      if (!isValidPhone(phone)) return setError('Enter a valid 10-digit Indian mobile number.')
      if (password !== confirmPassword) return setError('Passwords do not match.')
      if (!terms) return setError('Accept the demo terms to continue.')
      const result = register({ name, email, phone, password })
      if (!result.ok) return setError(result.message)
      setSuccessMsg('Account created! Taking you to the store...')
      setTimeout(() => navigate(location.state?.from || '/', { replace: true }), 420)
      return
    }

    const adminResult = adminSignIn({ email, password })
    if (adminResult.ok) {
      setSuccessMsg('Admin session verified. Opening administration...')
      setPassword('')
      setTimeout(() => navigate('/admin', { replace: true }), 320)
      return
    }

    const result = signIn({ email, password })
    if (!result.ok) return setError(result.message)
    write('nx_remember_me', remember)
    write('nx_remember_email', remember ? email.trim() : '')
    setSuccessMsg('Signed in successfully! Redirecting...')
    setPassword('')
    setTimeout(() => navigate(location.state?.from || '/account', { replace: true }), 320)
  }

  const handleForgot = (e) => {
    e.preventDefault()
    setError('')
    if (!isValidEmail(resetEmail)) return setError('Enter your registered demo email address.')
    if (resetPass.length < 6) return setError('New password must be at least 6 characters.')
    const res = resetCustomerPasswordDemo({ email: resetEmail, newPassword: resetPass })
    if (!res.ok) return setError(res.message)
    setSuccessMsg('Demo password updated! You can sign in now.')
    setForgotMode(false)
    setPortal('login')
    setEmail(resetEmail)
    setPassword('')
  }

  return (
    <main className="page wrap auth-split-page">
      <motion.div
        className="auth-split-shell"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        {/* Left Visual Showcase */}
        <section className="auth-showcase" style={{ '--auth-accent': activeVisual.accent }}>
          <motion.div
            className="auth-orb orb-1"
            animate={{ y: [0, -18, 0], x: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="auth-orb orb-2"
            animate={{ y: [0, 20, 0], x: [0, -14, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="auth-showcase-top">
            <span className="tag" style={{ background: '#ffffff1a', color: '#fff' }}>
              <Sparkles size={12} /> NEXORA STUDIO
            </span>
            <h2>Designed around the iPhone experience.</h2>
            <p>Access saved bags, wishlist items, order tracking and printable A4 invoices across sessions.</p>
          </div>

          <div className="auth-phone-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeVisual.name}
                className="auth-phone-img"
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.35 },
                  y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
                }}
              ><ProductVisual product={activeProduct} color={activeVisual.finish} /></motion.div>
            </AnimatePresence>
          </div>

          <div className="auth-showcase-foot">
            <div>
              <b>{activeVisual.name}</b>
              <span>{activeVisual.finish}</span>
            </div>
            <div className="auth-showcase-dots">
              {showcasePhones.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  className={idx === showcaseIdx ? 'on' : ''}
                  aria-label={`Preview ${item.name}`}
                  onClick={() => setShowcaseIdx(idx)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="auth-form-panel">
          <div className="auth-panel-head">
            <div className="sign-icon">
              {forgotMode ? <KeyRound size={24} /> : <UserRound size={24} />}
            </div>
            <span className="eyebrow">
              NEXORA ACCOUNT
            </span>
            <h1>
              {forgotMode
                ? <>Reset <em>password.</em></>
                : portal === 'login'
                  ? <>Welcome <em>back.</em></>
                  : portal === 'register'
                    ? <>Create <em>account.</em></>
                    : <>Welcome <em>back.</em></>}
            </h1>
          </div>

          <AnimatePresence mode="wait">
            {forgotMode ? (
              <motion.form
                key="forgot"
                className="form sign-form"
                onSubmit={handleForgot}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                noValidate
              >
                <label>
                  Registered email
                  <input
                    className="input"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="demo@nexora.test"
                  />
                </label>
                <label className="password-field">
                  New demo password
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    value={resetPass}
                    onChange={(e) => setResetPass(e.target.value)}
                    placeholder="6+ character password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </label>
                {error && <p className="error small" role="alert">{error}</p>}
                <button className="btn lg" type="submit">Reset demo password <ArrowRight size={16} /></button>
                <button type="button" className="link" onClick={() => { setForgotMode(false); setError('') }}>
                  Back to sign in
                </button>
              </motion.form>
            ) : (
              <motion.form
                key={portal}
                className="form sign-form"
                onSubmit={submit}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                noValidate
              >
                {portal === 'register' && (
                  <>
                    <label>
                      Full name
                      <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
                    </label>
                    <label>
                      Phone number
                      <input
                        className="input"
                        inputMode="numeric"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                          setPhone(digits)
                          setError('')
                        }}
                        placeholder="9876543210"
                        aria-invalid={Boolean(error && /mobile|phone/i.test(error))}
                      />
                    </label>
                  </>
                )}

                <label>
                  Email address
                  <input
                    className="input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError('') }}
                    placeholder="you@example.com"
                  />
                </label>

                <label className="password-field">
                  Password
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={portal === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError('') }}
                    placeholder="6+ character password"
                  />
                  <motion.button
                    type="button"
                    className="password-toggle"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </motion.button>
                </label>

                {portal === 'register' && (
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
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat your password"
                      />
                    </label>
                  </>
                )}

                {portal === 'login' && (
                  <div className="between" style={{ marginTop: 2 }}>
                    <label className="check-line" style={{ margin: 0 }}>
                      <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                      Remember me
                    </label>
                    <button type="button" className="link" style={{ padding: 0 }} onClick={() => { setForgotMode(true); setError('') }}>
                      Forgot password?
                    </button>
                  </div>
                )}

                {portal === 'register' && (
                  <label className="check-line">
                    <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                    I accept the frontend simulation terms
                  </label>
                )}

                {error && <p className="error small" role="alert">{error}</p>}
                {successMsg && (
                  <motion.p className="success-msg small row nowrap" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                    <CheckCircle2 size={16} /> {successMsg}
                  </motion.p>
                )}

                <button className="btn lg" type="submit">
                  {portal === 'register' ? 'Create Account' : 'Sign in'} <ArrowRight size={16} />
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {!forgotMode && (
            <p className="auth-mode-switch">
              {portal === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => switchTab('register')}>Register here</button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchTab('login')}>Sign in here</button>
                </>
              )}
            </p>
          )}

          <Link className="sign-back" to="/">Continue shopping as guest</Link>
        </section>
      </motion.div>
    </main>
  )
}
