import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export default function IntroAnimation({ onDone }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    const timer = setTimeout(onDone, reduce ? 900 : 2550)
    return () => clearTimeout(timer)
  }, [onDone, reduce])

  return (
    <motion.div className="intro" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }}>
      <motion.div
        className="intro-phone"
        initial={{ opacity: 0, scale: 0.78, rotateY: 25, y: 34 }}
        animate={reduce ? { opacity: 1, scale: 1, rotateY: 0, y: 0 } : { opacity: 1, scale: [0.78, 1.04, 1], rotateY: [25, -8, 0], y: [34, -8, 0] }}
        exit={{ opacity: 0, scale: 0.94, rotateY: -14, transition: { duration: 0.42, ease: [0.7, 0, 0.2, 1] } }}
        transition={{ duration: 1.35, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="intro-screen">
          <div className="intro-island" />
          <motion.div className="intro-screen-glow" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0, 1, 0.7], scale: [0.5, 1.15, 1] }} transition={{ duration: 1.8, delay: 0.2 }} />
          <motion.p className="intro-hello" initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, delay: 0.85 }}>
            NEXORA.
          </motion.p>
          <motion.p className="intro-brand" initial={{ opacity: 0 }} animate={{ opacity: 0.72 }} transition={{ duration: 0.5, delay: 1.6 }}>
            YOUR NEXT IPHONE STARTS HERE
          </motion.p>
          <motion.div className="intro-home-indicator" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} />
        </div>
      </motion.div>
      <p className="intro-caption">A new way to discover iPhone.</p>
      <button className="skip" onClick={onDone}>Skip intro <span aria-hidden="true">→</span></button>
    </motion.div>
  )
}
