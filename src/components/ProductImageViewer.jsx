import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import { getAvailableProductViews, resolveProductImage } from '../data/productImages.js'

export default function ProductImageViewer({ product, initialColor, onClose }) {
  const reduce = useReducedMotion()
  const [color, setColor] = useState(initialColor || product.imageColor || product.colors?.[0]?.name || '')
  const [viewIndex, setViewIndex] = useState(0)
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const dragStart = useRef(null)
  const pinchStart = useRef(null)
  const touchStartX = useRef(null)
  const closeButtonRef = useRef(null)
  const [views, setViews] = useState(['back'])
  useEffect(() => {
    let cancelled = false
    Promise.all(getAvailableProductViews(product).map(async (candidate) => {
      try {
        const path = resolveProductImage(product, { color, view: candidate, fallback: false })
        if (!path) return null
        const response = await fetch(path, { method: 'HEAD' })
        return response.ok && (response.headers.get('content-type') || '').startsWith('image/') ? candidate : null
      } catch { return null }
    })).then((found) => { if (!cancelled) setViews(found.filter(Boolean).length ? found.filter(Boolean) : ['back']) })
    return () => { cancelled = true }
  }, [product.id, color])

  const changeView = (offset) => {
    setViewIndex((index) => (index + offset + views.length) % views.length)
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') changeView(-1)
      if (event.key === 'ArrowRight') changeView(1)
      if (event.key === '+' || event.key === '=') zoomIn()
      if (event.key === '-') zoomOut()
      if (event.key === '0') resetZoom()
    }
    window.addEventListener('keydown', handleKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  const chooseColor = (next) => {
    setColor(next)
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  const onPointerDown = (event) => {
    if (scale <= 1) return
    dragStart.current = { x: event.clientX - position.x, y: event.clientY - position.y }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!dragStart.current) return
    setPosition({ x: event.clientX - dragStart.current.x, y: event.clientY - dragStart.current.y })
  }
  const onPointerUp = () => { dragStart.current = null }

  const onTouchStart = (event) => {
    if (event.touches.length === 1) {
      touchStartX.current = event.touches[0].clientX
    }
    if (event.touches.length === 2) {
      const [a, b] = event.touches
      pinchStart.current = { distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), scale }
    }
  }
  const onTouchMove = (event) => {
    if (event.touches.length !== 2 || !pinchStart.current) return
    const [a, b] = event.touches
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    setScale(Math.min(4, Math.max(1, pinchStart.current.scale * (distance / pinchStart.current.distance))))
  }
  const onTouchEnd = (event) => {
    if (event.changedTouches.length === 1 && touchStartX.current != null) {
      const dx = event.changedTouches[0].clientX - touchStartX.current
      if (Math.abs(dx) > 48 && views.length > 1) changeView(dx < 0 ? 1 : -1)
    }
    touchStartX.current = null
    pinchStart.current = null
  }

  const doubleClick = () => {
    setScale((value) => {
      const next = value > 1 ? 1 : 2
      if (next === 1) setPosition({ x: 0, y: 0 })
      return next
    })
  }

  const zoomIn = () => {
    setScale((value) => Math.min(4, Number((value + 0.25).toFixed(2))))
  }
  const zoomOut = () => {
    setScale((value) => {
      const next = Math.max(1, Number((value - 0.25).toFixed(2)))
      if (next === 1) setPosition({ x: 0, y: 0 })
      return next
    })
  }
  const resetZoom = () => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }
  const onWheel = (event) => {
    event.preventDefault()
    if (event.deltaY < 0) zoomIn()
    if (event.deltaY > 0) zoomOut()
  }

  return createPortal(
    <motion.div
      className="image-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} full-screen image viewer`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.32 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <button type="button" className="image-viewer-back" onClick={onClose} aria-label="Go back">
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>
      <button ref={closeButtonRef} type="button" className="image-viewer-close" onClick={onClose} aria-label="Close image viewer"><X size={22} /></button>
      {views.length > 1 && <button type="button" className="image-viewer-arrow prev" onClick={() => changeView(-1)} aria-label="Previous image"><ArrowLeft size={22} /></button>}
      <motion.div
        className="image-viewer-stage"
        layoutId={`product-image-${product.id}`}
        onDoubleClick={doubleClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onWheel={onWheel}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${product.id}-${color}-${views[viewIndex]}`}
            className="image-viewer-shot"
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale, x: position.x, y: position.y }}
            exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.015 }}
            transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProductVisual product={product} color={color} view={views[viewIndex]} />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      {views.length > 1 && <button type="button" className="image-viewer-arrow next" onClick={() => changeView(1)} aria-label="Next image"><ArrowRight size={22} /></button>}
      <div className="image-viewer-tools">
        <div className="image-viewer-colors" aria-label="Choose colour">
          {product.colors?.map((item) => (
            <button
              type="button"
              key={item.name}
              className={color === item.name ? 'on' : ''}
              style={{ background: item.hex }}
              onClick={() => chooseColor(item.name)}
              aria-label={item.name}
              aria-pressed={color === item.name}
            />
          ))}
        </div>
        <div className="image-viewer-zoom" onClick={(event) => event.stopPropagation()}>
          <button type="button" onClick={zoomOut} aria-label="Zoom out"><ZoomOut size={18} /></button>
          <span>{Math.round(scale * 100)}%</span>
          <button type="button" onClick={zoomIn} aria-label="Zoom in"><ZoomIn size={18} /></button>
        </div>
        <div className="image-viewer-thumbs">
          {views.map((view, index) => (
            <button type="button" key={view} className={index === viewIndex ? 'on' : ''} onClick={() => { setViewIndex(index); setScale(1); setPosition({ x: 0, y: 0 }) }}>
              <ProductVisual product={product} color={color} view={view} />
              <span>{view}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>,
    document.body
  )
}
