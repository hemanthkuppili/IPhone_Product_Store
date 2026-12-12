// Renders product photos using semantic <figure> and <img>.
// Shows the category icon only when no photo exists.
import { useEffect, useState, useCallback, useMemo } from 'react'
import { Cable, Headphones, Laptop, Monitor, PlugZap, Smartphone, Tablet } from 'lucide-react'
import { catalogueImageColors, getProductAltText, resolveProductImage } from '../data/productImages.js'

export default function ProductVisual({ product, color, view = 'back', className = '', priority = false }) {
  const imageColor = product?.imageColor || catalogueImageColors[product?.id]
  const selectedColor = color || imageColor || product?.colors?.[0]?.name || ''
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const MissingIcon = product?.type === 'phone' ? Smartphone
    : product?.type === 'tablet' ? Tablet
      : product?.type === 'laptop' ? Laptop
        : product?.type === 'desktop' ? Monitor
          : product?.category === 'Headphones' ? Headphones
            : /cable|cord/i.test(product?.name || '') ? Cable : PlugZap

  const altText = useMemo(() => getProductAltText(product, { color: selectedColor, view }), [product, selectedColor, view])

  useEffect(() => {
    setFailed(false)
    setLoaded(false)
    setSrc(resolveProductImage(product, { color: selectedColor, view, fallback: true }))
  }, [product, selectedColor, view])

  const onLoad = useCallback(() => { setLoaded(true); setFailed(false) }, [])
  const onError = useCallback(() => {
    if (src.endsWith('.webp')) {
      const jpg = src.replace(/\.webp$/, '.jpg')
      if (jpg !== src) { setSrc(jpg); return }
    }
    setFailed(true)
  }, [src])

  if (!src || failed) {
    return (
      <figure className={`visual-frame ${className} visual-missing`} data-product={product?.id}>
        <div className="missing-device-placeholder" role="img" aria-label={`${product?.name || 'Product'} preview: ${selectedColor} ${view} view`}>
          <MissingIcon size={className.includes('quick-device-visual') ? 22 : 58} strokeWidth={1.15} />
        </div>
      </figure>
    )
  }

  return (
    <figure className={`visual-frame ${className} ${loaded ? 'is-loaded' : 'is-loading'}`} data-product={product?.id}>
      <img
        className={`visual ${loaded ? 'is-loaded' : 'is-loading'}`}
        src={src}
        alt={altText}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
      />
      {priority && <span className="sr-only">Primary product image</span>}
    </figure>
  )
}
