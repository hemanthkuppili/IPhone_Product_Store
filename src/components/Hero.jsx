import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'framer-motion'
import { Sparkles, ArrowRight, Cpu, Camera, BatteryCharging } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { catalogueImageColors } from '../data/productImages.js'

const fadeUp = (delay, reduce) => ({
  initial: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }
})

export default function Hero() {
  const { products } = useStore()
  const [modelId, setModelId] = useState('iphone-18-pro-max')
  const [color, setColor] = useState('')
  const [canHover, setCanHover] = useState(false)
  const reduce = useReducedMotion()

  const models = ['iphone-18-pro-max', 'iphone-18-pro', 'iphone-duo', 'iphone-17', 'iphone-17e', 'iphone-16', 'air']
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
  const product = products.find((p) => p.id === modelId) || models[0] || products.find((p) => p.type === 'phone')

  const defaultColor = product?.imageColor || catalogueImageColors[product?.id] || product?.colors?.[0]?.name
  const active =
    product?.colors?.find((c) => c.name === color) ||
    product?.colors?.find((c) => c.name === defaultColor) ||
    product?.colors?.[0]

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanHover(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), { stiffness: 160, damping: 20 })
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 160, damping: 20 })

  const handleMouseMove = (e) => {
    if (!canHover || reduce) return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const chooseModel = (next) => {
    setModelId(next.id)
    setColor(next.imageColor || catalogueImageColors[next.id] || next.colors?.[0]?.name || '')
  }

  const glowColor = active?.hex || '#5CE1C1'
  const startingPrice = Math.min(...models.filter((model) => !model.pricePending && model.price > 0).map((model) => model.price))

  return (
    <section className="hero" style={{ '--glow': glowColor }}>
      <motion.div
        className="hero-ambient-blob"
        animate={{ backgroundColor: glowColor }}
        transition={{ duration: 0.6 }}
      />
      <div className="wrap hero-grid">
        <div>
          <motion.span className="hero-pill" {...fadeUp(0.05, reduce)}>
            <Sparkles size={14} /> NEXORA device collection · From {Number.isFinite(startingPrice) ? money(startingPrice) : 'Price to be added'}
          </motion.span>
          <motion.h1 {...fadeUp(0.16, reduce)}>
            Tech for your<br />next move.
          </motion.h1>
          <motion.p className="lead" {...fadeUp(0.28, reduce)}>
            Discover a considered lineup, compare the details, and choose what works for you.
          </motion.p>
          <motion.div className="hero-highlights" {...fadeUp(0.36, reduce)}>
            <span><Cpu size={15} className="blue" /> {product.specs?.chip || 'Compare processor'}</span>
            <span><Camera size={15} className="blue" /> {product.specs?.camera?.split(';')[0] || 'Camera details'}</span>
            <span><BatteryCharging size={15} className="blue" /> All-Day Endurance</span>
          </motion.div>
          <motion.div className="row" style={{ marginTop: 22 }} {...fadeUp(0.46, reduce)}>
            <Link className="btn lg" to={product ? `/product/${product.id}` : '/iphones'}>
              Shop {product ? product.name.replace('iPhone ', '') : 'iPhone'} <ArrowRight size={16} />
            </Link>
            <Link className="btn lg ghost" to="/iphones">Explore All Models</Link>
            <Link className="btn lg outline" to="/compare">Compare</Link>
          </motion.div>
        </div>

        {product && (
          <div className="stage">
            <motion.div
              className="hero-tilt-zone"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              initial={reduce ? { opacity: 1 } : { opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={canHover && !reduce ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${product.id}-${active?.name}`}
                  className="float"
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.div
                    animate={reduce ? undefined : { y: [0, -10, 0] }}
                    transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ProductVisual product={product} color={active?.name} view="back" className="hero-phone" />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <motion.div
                className="hero-floor-glow"
                aria-hidden="true"
                animate={reduce ? { opacity: 0.35 } : { scale: [1, 0.86, 1], opacity: [0.42, 0.24, 0.42] }}
                transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>

            <div className="swatches center">
              {product.colors.map((c) => (
                <motion.button
                  key={c.name}
                  type="button"
                  whileTap={reduce ? undefined : { scale: 0.9 }}
                  className={`swatch big ${c.name === active?.name ? 'on' : ''}`}
                  style={{ background: c.hex }}
                  aria-label={`${product.name} ${c.name}`}
                  aria-pressed={c.name === active?.name}
                  onClick={() => setColor(c.name)}
                />
              ))}
            </div>
            <p className="small"><b>{product.name}</b> · {active?.name} · {product.pricePending || product.price <= 0 ? 'Price to be added' : money(product.price)}</p>
            <div className="hero-models" role="group" aria-label="Choose a featured iPhone">
              {models.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  className={model.id === product.id ? 'on' : ''}
                  aria-pressed={model.id === product.id}
                  onClick={() => chooseModel(model)}
                >
                  {model.name.replace('iPhone ', '')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
