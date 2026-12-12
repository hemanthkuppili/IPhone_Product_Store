import { resolveProductImage } from '../data/productImages.js'

export function flyProductToBag(product, color, source) {
  if (!product || !source || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const image = resolveProductImage(product, { color, view: 'back' })
  const rect = source.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('nexora:fly-to-bag', {
    detail: { image, name: product.name, x: rect.left, y: rect.top, width: rect.width, height: rect.height }
  }))
}
