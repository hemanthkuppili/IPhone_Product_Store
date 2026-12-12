// Product image resolver. Paths below are keyed by the REAL product ids from
// src/data/products.js (p17pm, p17p, p17, air, p16pm, p16, iphone-17e, ...)
// and must point at files that actually exist under public/.

export const catalogueFrontImage = '/images/phones/iphone-front.png'

const PH = '/images/phones' // clean transparent phone renders (back view)
const IP = '/images/iphones' // official Apple photos (sometimes multi-colour lineup shots)
const IPAD = '/images/ipad'
const MAC = '/images/mac'
const HP = '/images/headphones'

// Product source files stay intact. The normalized derivatives crop only
// empty source margins and make their visual scale consistent in every view.
export const displayImagePath = (sourcePath) => {
  if (!sourcePath || !sourcePath.startsWith('/images/')) return sourcePath || ''
  const relative = sourcePath.replace(/^\/images\//, '').replace(/\.[^.]+$/, '.display.webp')
  return `/images/optimized/${relative}`
}

// Per-colour back/front views. `front` is the shared front render where one
// exists; products with their own front render use it.
const imageSets = {
  p17pm: {
    'Cosmic Orange': { back: '/images/iphone/iphone-17-pro-max/cosmic-orange-back.webp' },
    'Deep Blue': { back: '/images/iphone/iphone-17-pro-max/deep-blue-back.webp' },
    Silver: { back: '/images/iphone/iphone-17-pro-max/silver-back.webp' },
  },
  // Apple newsroom image: exact iPhone 17 Pro in Cosmic Orange.
  p17p: {
    'Cosmic Orange': { back: '/images/iphone/iphone-17-pro/cosmic-orange-front-back.jpg' },
  },
  p17: {
    'Mist Blue': { back: `${PH}/p17-mist-blue.png`, front: `${IP}/iphone-17-mist-blue-back.webp` },
    Sage: { back: `${PH}/p17-sage.png`, front: `${PH}/iphone-front.png` },
    Lavender: { back: `${PH}/p17-lavender.png`, front: `${PH}/iphone-front.png` },
    White: { back: `${PH}/p17-white.png`, front: `${PH}/iphone-front.png` },
    Black: { back: `${PH}/p17-black.png`, front: `${PH}/iphone-front.png` },
  },
  air: {
    'Sky Blue': { back: `${PH}/air-sky-blue.png`, front: `${IP}/iphone-air-sky-blue-back.webp` },
    'Light Gold': { back: `${PH}/air-light-gold.png`, front: `${PH}/iphone-front.png` },
    'Cloud White': { back: `${PH}/air-cloud-white.png`, front: `${PH}/iphone-front.png` },
    'Space Black': { back: `${PH}/air-space-black.png`, front: `${PH}/iphone-front.png` },
  },
  p16pm: {
    'Desert Titanium': { back: `${PH}/p16pm-desert-titanium.png`, front: `${PH}/iphone-front.png` },
    'Natural Titanium': { back: `${PH}/p16pm-natural-titanium.png`, front: `${PH}/iphone-front.png` },
    'White Titanium': { back: `${PH}/p16pm-white-titanium.png`, front: `${PH}/iphone-front.png` },
    'Black Titanium': { back: `${PH}/p16pm-black-titanium.png`, front: `${PH}/iphone-front.png` },
  },
  p16: {
    Ultramarine: { back: `${PH}/p16-ultramarine.png`, front: `${IP}/iphone-16-ultramarine-back.webp` },
    Teal: { back: `${PH}/p16-teal.png`, front: `${PH}/iphone-front.png` },
    Pink: { back: `${PH}/p16-pink.png`, front: `${PH}/iphone-front.png` },
    White: { back: `${PH}/p16-white.png`, front: `${PH}/iphone-front.png` },
    Black: { back: `${PH}/p16-black.png`, front: `${PH}/iphone-front.png` },
  },
  'iphone-17e': {
    Black: { back: '/images/iphone/iphone-17e/black-back.webp' },
    White: { back: '/images/iphone/iphone-17e/white-back.webp' },
    'Soft Pink': { back: '/images/iphone/iphone-17e/soft-pink-back.webp' },
  },
  'iphone-18-pro': {
    Burgundy: { back: `${IP}/iphone-18-pro/burgundy-back.webp` },
    Black: { back: `${IP}/iphone-18-pro/black-back.webp` },
    Silver: { back: `${IP}/iphone-18-pro/silver-back.webp` },
    Glacier: { back: `${IP}/iphone-18-pro/glacier-back.webp` },
  },
  'iphone-18-pro-max': {
    Burgundy: { back: `${IP}/iphone-18-pro-max/burgundy-back.webp` },
    Black: { back: `${IP}/iphone-18-pro-max/black-back.webp` },
    Silver: { back: `${IP}/iphone-18-pro-max/silver-back.webp` },
    Glacier: { back: `${IP}/iphone-18-pro-max/glacier-back.webp` },
  },
  'iphone-15': {
    Black: { back: '/images/iphone/iphone-15/black-back.webp' },
    Blue: { back: '/images/iphone/iphone-15/blue-back.webp' },
    Green: { back: '/images/iphone/iphone-15/green-back.webp' },
    Yellow: { back: '/images/iphone/iphone-15/yellow-back.webp' },
    Pink: { back: '/images/iphone/iphone-15/pink-back.webp' },
  },
  'iphone-15-plus': {
    Black: { back: '/images/iphone/iphone-15-plus/black-back.webp' },
    Blue: { back: '/images/iphone/iphone-15-plus/blue-back.webp' },
    Green: { back: '/images/iphone/iphone-15-plus/green-back.webp' },
    Yellow: { back: '/images/iphone/iphone-15-plus/yellow-back.webp' },
    Pink: { back: '/images/iphone/iphone-15-plus/pink-back.webp' },
  },
  'iphone-15-pro': {
    'Black Titanium': { back: '/images/iphone/iphone-15-pro/blacktitanium-back.webp' },
    'White Titanium': { back: '/images/iphone/iphone-15-pro/whitetitanium-back.webp' },
    'Blue Titanium': { back: '/images/iphone/iphone-15-pro/bluetitanium-back.webp' },
    'Natural Titanium': { back: '/images/iphone/iphone-15-pro/naturaltitanium-back.webp' },
  },
  'iphone-15-pro-max': {
    'Black Titanium': { back: '/images/iphone/iphone-15-pro-max/blacktitanium-back.webp' },
    'White Titanium': { back: '/images/iphone/iphone-15-pro-max/whitetitanium-back.webp' },
    'Blue Titanium': { back: '/images/iphone/iphone-15-pro-max/bluetitanium-back.webp' },
    'Natural Titanium': { back: '/images/iphone/iphone-15-pro-max/naturaltitanium-back.webp' },
  },
  'iphone-duo': {
    'Star White': { back: '/images/iphone/iphone-duo/star-white-back.webp' },
    'Night Sky': { back: '/images/iphone/iphone-duo/night-sky-back.webp' },
  },
  'ipad-a16': {
    Blue: { back: `${IPAD}/ipad-a16/blue-back.webp` },
    Pink: { back: `${IPAD}/ipad-a16/pink-back.webp` },
    Yellow: { back: `${IPAD}/ipad-a16/yellow-back.webp` },
    Silver: { back: `${IPAD}/ipad-a16/silver-back.webp` },
  },
  'ipad-mini-a20-pro': {
    Starlight: { back: `${IPAD}/ipad-mini-a20-pro/starlight-back.webp` },
    Midnight: { back: `${IPAD}/ipad-mini-a20-pro/midnight-back.webp` },
  },
  'ipad-air-m4': {
    'Space Gray': { back: `${IPAD}/ipad-air-m4/space-gray-back.webp` },
    Blue: { back: `${IPAD}/ipad-air-m4/blue-back.webp` },
    Purple: { back: `${IPAD}/ipad-air-m4/purple-back.webp` },
    Starlight: { back: `${IPAD}/ipad-air-m4/starlight-back.webp` },
  },
  'ipad-pro-m5': {
    Silver: { back: `${IPAD}/ipad-pro-m5/silver-back.webp` },
    'Space Black': { back: `${IPAD}/ipad-pro-m5/space-black-back.webp` },
  },
  'macbook-neo': {
    Silver: { back: `${MAC}/macbook-neo/silver-back.webp` },
    Blush: { back: `${MAC}/macbook-neo/blush-back.webp` },
    Citrus: { back: `${MAC}/macbook-neo/citrus-back.webp` },
    Indigo: { back: `${MAC}/macbook-neo/indigo-back.webp` },
  },
  'macbook-air-m5': {
    'Sky Blue': { back: `${MAC}/macbook-air-m5/sky-blue-back.webp` },
    Silver: { back: `${MAC}/macbook-air-m5/silver-back.webp` },
    Starlight: { back: `${MAC}/macbook-air-m5/starlight-back.webp` },
    Midnight: { back: `${MAC}/macbook-air-m5/midnight-back.webp` },
  },
  'macbook-pro': {
    'Space Black': { back: `${MAC}/macbook-pro/space-black-back.webp` },
    Silver: { back: `${MAC}/macbook-pro/silver-back.webp` },
  },
  imac: {
    Blue: { back: `${MAC}/imac/blue-back.webp` },
    Green: { back: `${MAC}/imac/green-back.webp` },
    Pink: { back: `${MAC}/imac/pink-back.webp` },
  },
  'mac-mini': { Silver: { back: `${MAC}/mac-mini/silver-back.webp` } },
  'mac-studio': { Silver: { back: `${MAC}/mac-studio/silver-back.webp` } },
  case: {
    Clear: { back: `/images/accessories/case/iphone-17-clear-back.webp` },
  },
  charger: {
    White: { back: `/images/accessories/charger/white-back.webp` },
  },
  cable: {
    White: { back: `/images/accessories/cable/white-back.webp` },
  },
  'airpods-max-2': { Midnight: { back: `${HP}/airpods-max-2/midnight-back.webp` } },
  'airpods-pro-3': { White: { back: `${HP}/airpods-pro-3/white-back.jpg` } },
  'airpods-4': { White: { back: `${HP}/airpods-4/white-back.webp` } },
  'airpods-5': { White: { back: `${HP}/airpods-5/white-back.webp` } },
  buds: { Black: { back: `${HP}/nexora-wireless-buds/black-back.jpg` } },
}

export const catalogueImages = Object.fromEntries(
  Object.entries(imageSets).map(([id, colours]) => [id, Object.values(colours)[0]?.back || ''])
)
export const catalogueColorImages = imageSets
export const catalogueImageColors = {
  p17pm: 'Cosmic Orange',
  p17p: 'Cosmic Orange',
  p17: 'Mist Blue',
  air: 'Sky Blue',
  p16pm: 'Desert Titanium',
  p16: 'Ultramarine',
  'iphone-17e': 'Black',
  'iphone-18-pro': 'Burgundy',
  'iphone-18-pro-max': 'Burgundy',
  'iphone-duo': 'Star White',
  'iphone-15': 'Black',
  'iphone-15-plus': 'Black',
  'iphone-15-pro': 'Black Titanium',
  'iphone-15-pro-max': 'Black Titanium',
  'ipad-a16': 'Blue',
  'ipad-mini-a20-pro': 'Midnight',
  'ipad-air-m4': 'Blue',
  'ipad-pro-m5': 'Silver',
  'macbook-neo': 'Silver',
  'macbook-air-m5': 'Sky Blue',
  'macbook-pro': 'Space Black',
  imac: 'Blue',
  'mac-mini': 'Silver',
  'mac-studio': 'Silver',
  'airpods-max-2': 'Midnight',
  'airpods-4': 'White',
  'airpods-5': 'White',
  'airpods-pro-3': 'White',
  buds: 'Black',
  case: 'Clear',
  charger: 'White',
  cable: 'White',
}

// Views each product type can offer: only those backed by a real file.
export function getAvailableProductViews(product) {
  if (!product) return ['back']
  const sets = imageSets[product.id]
  if (sets) {
    const views = new Set()
    for (const colourViews of Object.values(sets)) {
      for (const view of Object.keys(colourViews)) views.add(view)
    }
    return [...views].length ? [...views] : ['back']
  }
  if (product.type === 'phone') return ['front', 'back']
  if (product.type === 'laptop' || product.type === 'desktop') return ['front', 'open']
  return ['front', 'back']
}

export function resolveProductImage(product, { color, view = 'back', fallback = true } = {}) {
  if (!product) return ''
  if (product.image?.startsWith('data:')) return product.image

  const selectedColor = color || product.imageColor || catalogueImageColors[product.id] || product.colors?.[0]?.name
  const modelImages = imageSets[product.id] || {}
  const selectedImages = modelImages[selectedColor] || {}
  const exact = selectedImages[view]
  if (exact) return displayImagePath(exact)
  if (!fallback) return ''

  // Same colour, another view (e.g. camera ask -> back photo).
  const sameColour = selectedImages.back || selectedImages.front || selectedImages.camera
  if (sameColour) return displayImagePath(sameColour)

  // Curated default colour for this model.
  const defaultColour = catalogueImageColors[product.id]
  const defaultImage = defaultColour ? modelImages[defaultColour]?.back : null
  if (defaultImage) return displayImagePath(defaultImage)

  // Any colour of this model.
  const anyImage = Object.values(modelImages).map((v) => v.back || v.front || v.camera).find(Boolean)
  if (anyImage) return displayImagePath(anyImage)

  if (product.image) return displayImagePath(product.image)

  // No guessed paths: unverified or missing photos should show the device icon.
  return ''
}

export function getProductAltText(product, { color, view = 'back' } = {}) {
  if (!product) return 'Product photo'
  const finish = color || product.imageColor || catalogueImageColors[product.id] || product.colors?.[0]?.name || ''
  const viewLabel = view === 'camera' ? 'camera detail' : view === 'front-back' ? 'front and back studio view' : view === 'open' ? 'open view' : view === 'ports' ? 'port detail' : `${view} view`
  return finish ? `${product.name} in ${finish}, ${viewLabel}` : `${product.name}, ${viewLabel}`
}

export function getProductBackImage(product) {
  if (!product) return ''
  const imageColor = product.imageColor || catalogueImageColors[product.id]
  return resolveProductImage(product, { color: imageColor, view: 'back' })
}
