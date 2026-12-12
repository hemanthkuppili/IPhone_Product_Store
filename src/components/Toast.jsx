import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function Toast() {
  const { toasts } = useStore()
  return (
    <div className="toasts" role="status">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }}>
            <CheckCircle2 size={18} /> {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
