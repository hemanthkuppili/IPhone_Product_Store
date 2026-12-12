import { Outlet, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import Navbar from '../components/Navbar.jsx'
import OfferBar from '../components/OfferBar.jsx'
import Footer from '../components/Footer.jsx'

export default function CustomerLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()

  return (
    <>
      <Navbar />
      <OfferBar />
      <motion.main
        key={pathname}
        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </motion.main>
      <Footer />
    </>
  )
}
