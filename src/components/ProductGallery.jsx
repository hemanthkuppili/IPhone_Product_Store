import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Maximize2, X, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, Share2, Heart } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import ProductModelViewer, { modelPathFor } from './ProductModelViewer.jsx'
import { getAvailableProductViews, resolveProductImage } from '../data/productImages.js'
import { useStore } from '../context/StoreContext.jsx'


export default function ProductGallery({ product, color, productPage = false }) {
  const { wishlist, toggleWish } = useStore()
  const [view, setView] = useState('back')
  const [expanded, setExpanded] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })
  const [modelReady, setModelReady] = useState(false)
  const [readyViews, setReadyViews] = useState([])
  const touchStartX = useRef(null)
  const reduce = useReducedMotion()

  const phone = product.type === 'phone' && !product.image?.startsWith('data:')
  const availableViews = product.image?.startsWith('data:') ? [] : getAvailableProductViews(product)
  const modelPath = modelPathFor(product, color)

  useEffect(() => {
    let cancelled = false
    if (!availableViews.length) { setReadyViews([]); return () => { cancelled = true } }
    Promise.all(availableViews.map(async (candidate) => {
      try {
        const path = resolveProductImage(product, { color, view: candidate, fallback: false })
        if (!path) return null
        const response = await fetch(path, { method: 'HEAD' })
        const type = response.headers.get('content-type') || ''
        return response.ok && type.startsWith('image/') ? candidate : null
      } catch { return null }
    })).then((checked) => {
      if (cancelled) return
      const present = checked.filter(Boolean)
      setReadyViews(present)
      setView(present.includes('back') ? 'back' : present[0] || 'back')
    })
    return () => { cancelled = true }
  }, [product.id, color, phone])

  useEffect(() => {
    let cancelled = false
    setModelReady(false)
    if (!modelPath) return undefined
    fetch(modelPath, { method: 'HEAD' }).then((response) => {
      const contentType = response.headers.get('content-type') || ''
      if (!cancelled) setModelReady(response.ok && !contentType.includes('text/html'))
    }).catch(() => { if (!cancelled) setModelReady(false) })
    return () => { cancelled = true }
  }, [modelPath])

  const views = [...(readyViews.length ? readyViews : ['back']), ...(phone && modelReady ? ['360'] : [])]

  useEffect(() => {
    setView('back')
    setZoomed(false)
  }, [product.id])

  useEffect(() => {
    if (!expanded) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') setExpanded(false)
      if (event.key === 'ArrowLeft') changeView(-1)
      if (event.key === 'ArrowRight') changeView(1)
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
    }
  }, [expanded, views.length])

  const handleMouseMove = (e) => {
    if (!zoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100))
    setOrigin({ x, y })
  }
  const changeView = (offset) => {
    if (views.length < 2) return
    const current = Math.max(0, views.indexOf(view))
    setView(views[(current + offset + views.length) % views.length])
    setZoomed(false)
  }
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return
    const distance = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(distance) > 45) changeView(distance < 0 ? 1 : -1)
    touchStartX.current = null
  }

  const openView = (nextView) => {
    setView(nextView)
    setZoomed(false)
    setExpanded(true)
  }
  const shareProduct = async () => {
    const shareData = { title: product.name, text: `Explore ${product.name} at NEXORA`, url: window.location.href }
    try {
      if (navigator.share) await navigator.share(shareData)
      else if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(shareData.url)
    } catch { /* Share sheets may be dismissed by the customer. */ }
  }

  const renderShot = (inLightbox = false) =>
    view === '360' ? (
      <ProductModelViewer src={modelPath} poster={resolveProductImage(product, { color })} name={product.name} />
    ) : (
      <AnimatePresence mode="wait">
        <motion.div
          key={`${view}-${color}`}
          className={`shot ${view === 'camera' ? 'camera-shot' : ''} ${zoomed && !inLightbox ? 'is-zoomed' : ''}`}
          style={zoomed && !inLightbox ? { transformOrigin: `${origin.x}% ${origin.y}%` } : undefined}
          initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: zoomed && !inLightbox ? 1.65 : 1 }}
          exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductVisual product={product} color={color} view={view} />
        </motion.div>
      </AnimatePresence>
    )

  return (
    <div className={`gallery ${productPage ? 'product-page-gallery' : ''}`}>
      {productPage && <div className="product-gallery-actions"><button type="button" className={`heart ${wishlist.includes(product.id) ? 'on' : ''}`} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleWish(product.id)}><Heart size={19} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button><button type="button" className="gallery-share" aria-label={`Share ${product.name}`} onClick={shareProduct}><Share2 size={18}/></button></div>}
      {productPage && <div className="product-photo-grid">
        {(readyViews.length ? readyViews : ['back']).map((photoView) => <button className="product-photo-tile" type="button" key={photoView} onClick={() => openView(photoView)} aria-label={`View ${photoView} photo of ${product.name}`}>
          <ProductVisual product={product} color={color} view={photoView}/>
          {readyViews.length > 1 && <span className="product-photo-caption">{photoView === 'camera' ? 'Camera close-up' : photoView.replaceAll('-', ' ')}</span>}
        </button>)}
      </div>}
      <div
        className={`gallery-main ${productPage ? 'product-gallery-mobile' : ''} ${zoomed ? 'zoom-cursor' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomed(false)}
        onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
        onTouchEnd={onTouchEnd}
      >
        <div className="gallery-controls">
          {view !== '360' && (
            <button
              type="button"
              className={`gallery-expand ${zoomed ? 'on' : ''}`}
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              title={zoomed ? 'Zoom out' : 'Zoom in'}
            >
              {zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
            </button>
          )}
          <button
            type="button"
            className="gallery-expand"
            onClick={() => setExpanded(true)}
            aria-label="Full-screen preview"
            title="Full-screen preview"
          >
            <Maximize2 size={17} />
          </button>
        </div>
        {views.length > 1 && <>
          <button type="button" className="gallery-nav gallery-prev" aria-label="Previous product view" onClick={() => changeView(-1)}><ArrowLeft size={18}/></button>
          <button type="button" className="gallery-nav gallery-next" aria-label="Next product view" onClick={() => changeView(1)}><ArrowRight size={18}/></button>
        </>}
        <button type="button" className="gallery-image-trigger" aria-label={`Open ${product.name} photo viewer`} onClick={() => openView(view)}>{renderShot(false)}</button>
        {views.length > 1 && <div className="gallery-dots" role="tablist" aria-label="Product image views">{views.map((v) => <button type="button" key={v} role="tab" aria-label={`${v === '360' ? '360 degree' : v} view`} aria-selected={v === view} className={v === view ? 'active' : ''} onClick={() => {setView(v);setZoomed(false)}} />)}</div>}
      </div>

      {views.length > 1 && (
        <div className="thumbs">
          {views.map((v) => (
            <button
              key={v}
              type="button"
              className={view === v ? 'on' : ''}
              onClick={() => {
                setView(v)
                setZoomed(false)
              }}
            >
              {v === '360' ? <b>360°</b> : <ProductVisual product={product} color={color} view={v} className="thumb" />}
              <span>{v === 'camera' ? 'Camera' : v}</span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {expanded && (
          <motion.div
            className={`gallery-overlay ${productPage ? 'product-gallery-viewer' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen product preview"
            onClick={() => setExpanded(false)}
          >
            <button type="button" className="gallery-back" onClick={() => setExpanded(false)} aria-label="Go back to product">
              <ArrowLeft size={20} />
              <span>Back</span>
            </button>
            <button type="button" className="gallery-close" onClick={() => setExpanded(false)} aria-label="Close full-screen preview">
              <X size={22} />
            </button>
            <div className="gallery-expanded" onClick={(e) => e.stopPropagation()} onMouseMove={handleMouseMove} onDoubleClick={() => setZoomed((current) => !current)} onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX }} onTouchEnd={(e) => { onTouchEnd(e) }}>
              {views.length > 1 && <button type="button" className="gallery-nav gallery-prev" aria-label="Previous photo" onClick={() => changeView(-1)}><ArrowLeft size={20}/></button>}
              {renderShot(true)}
              {views.length > 1 && <button type="button" className="gallery-nav gallery-next" aria-label="Next photo" onClick={() => changeView(1)}><ArrowRight size={20}/></button>}
              <div className="viewer-progress" role="status">{Math.max(0, views.indexOf(view) + 1)} / {views.length}</div>
              {views.length > 1 && <div className="viewer-progress-track"><span style={{width:`${((views.indexOf(view) + 1) / views.length) * 100}%`}}/></div>}
              <button type="button" className="gallery-expand viewer-zoom" aria-label={zoomed ? 'Zoom out' : 'Zoom in'} onClick={() => setZoomed((current) => !current)}>{zoomed ? <ZoomOut size={18}/> : <ZoomIn size={18}/>}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
