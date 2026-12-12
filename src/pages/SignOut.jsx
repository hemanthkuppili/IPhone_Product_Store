import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function SignOut() {
  const { signOut } = useStore()
  useEffect(() => { signOut() }, [])

  return (
    <main className="page wrap sign-page">
      <section className="sign-card signout-card">
        <div className="sign-icon"><Check size={24} /></div>
        <span className="eyebrow">DEMO SESSION ENDED</span>
        <h1>You’re all<br /><em>signed out.</em></h1>
        <p>Your local demo session has ended. You can continue browsing or start a new demo session whenever you like.</p>
        <div className="row center"><Link className="btn" to="/">Back to NEXORA</Link><Link className="btn ghost" to="/login">Sign in again</Link></div>
      </section>
    </main>
  )
}
