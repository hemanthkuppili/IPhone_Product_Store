import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedProducts } from '../src/data/products.js'
import { catalogueColorImages } from '../src/data/productImages.js'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const slug = (value) => String(value || 'default').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const categoryFor = (product) => product.type === 'phone' ? 'iphone'
  : product.type === 'tablet' ? 'ipad'
    : ['laptop', 'desktop'].includes(product.type) ? 'mac'
      : product.category === 'Headphones' ? 'headphones' : 'accessories'

// Only count reviewed, exact-model photos. Existing generated mock renders and
// old group shots remain on disk but are intentionally treated as missing.
const isReviewed = (path) =>
  /^\/images\/iphone\/iphone-17e\/(?:black|white|soft-pink)-back\.webp$/.test(path) ||
  /^\/images\/iphone\/iphone-17-pro-max\/(?:cosmic-orange|deep-blue|silver)-back\.webp$/.test(path) ||
  /^\/images\/iphone\/iphone-duo\/(?:star-white|night-sky)-back\.webp$/.test(path) ||
  path === '/images/iphone/iphone-17-pro/cosmic-orange-front-back.jpg' ||
  /^\/images\/iphone\/iphone-15(?:-plus|-pro|-pro-max)?\/[a-z]+(?:titanium)?-back\.webp$/.test(path) ||
  /^\/images\/iphones\/iphone-18-pro(?:-max)?\/(?:burgundy|black|silver|glacier)-back\.webp$/.test(path) ||
  /^\/images\/ipad\/(?:ipad-a16|ipad-mini-a20-pro|ipad-air-m4|ipad-pro-m5)\/[a-z-]+-back\.webp$/.test(path) ||
  /^\/images\/mac\/(?:macbook-neo|macbook-air-m5|macbook-pro|imac|mac-mini|mac-studio)\/[a-z-]+-back\.webp$/.test(path) ||
  /^\/images\/headphones\/(?:airpods-4|airpods-5|airpods-pro-3)\/white-back\.(?:webp|jpg)$/.test(path) ||
  path === '/images/headphones/airpods-max-2/midnight-back.webp' ||
  path === '/images/headphones/nexora-wireless-buds/black-back.jpg' ||
  /^\/images\/accessories\/(?:case\/iphone-17-clear-back|charger\/white-back|cable\/white-back)\.webp$/.test(path)

const groups = new Map()
for (const product of seedProducts) {
  const category = categoryFor(product)
  const group = groups.get(category) || { products: 0, variants: 0, added: [], missing: [] }
  group.products++
  const colors = product.colors?.length ? product.colors.map(({ name }) => name) : ['default']
  group.variants += colors.length
  for (const color of colors) {
    const mapped = catalogueColorImages[product.id]?.[color]?.back
    const file = mapped && isReviewed(mapped) && existsSync(resolve(root, `public${mapped}`)) ? mapped : null
    if (file) group.added.push(`public${file}`)
    else group.missing.push(`public/images/${category}/${product.id}/${slug(color)}-back.webp`)
  }
  groups.set(category, group)
}

const order = ['iphone', 'ipad', 'mac', 'headphones', 'accessories']
const labels = { iphone: 'iPhone', ipad: 'iPad', mac: 'Mac', headphones: 'Headphones', accessories: 'Accessories' }
const rows = order.filter((key) => groups.has(key))
const count = (field) => rows.reduce((sum, key) => sum + groups.get(key)[field].length, 0)
const addedCount = count('added')
const missingCount = count('missing')
const lines = [
  '# NEXORA image audit',
  '',
  'This audit reads every product and colour in `src/data/products.js`. Only reviewed, exact-model back photos count as added. Legacy generated illustrations, mismatched finishes and group photos are not counted. Product cards fall back to a device icon when an exact photo is unavailable.',
  '',
  `Catalogue: ${seedProducts.length} products, ${rows.reduce((sum, key) => sum + groups.get(key).variants, 0)} model/colour variants. Reviewed photos: ${addedCount}. Exact photos still needed: ${missingCount}.`,
  '',
  '| Category | Products | Colour variants | Added | Missing |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...rows.map((key) => `| ${labels[key]} | ${groups.get(key).products} | ${groups.get(key).variants} | ${groups.get(key).added.length} | ${groups.get(key).missing.length} |`),
  '',
  '## Added exact-model images',
  '',
  ...rows.flatMap((key) => [`### ${labels[key]}`, '', ...(groups.get(key).added.length ? groups.get(key).added.map((file) => `- [x] ${file}`) : ['- None']), '']),
  '## Missing exact-model images',
  '',
  ...rows.flatMap((key) => [`### ${labels[key]}`, '', ...(groups.get(key).missing.length ? groups.get(key).missing.map((file) => `- [ ] ${file}`) : ['- None']), '']),
  '## Additional gallery views',
  '',
  'Only the listed back-view files are currently verified. Front, side, camera, open, ports and accessory gallery views should be added only when a matching photo exists; the product gallery must skip unavailable views. No matching `.glb` models are present, so 360° controls should remain hidden.',
  '',
  'Regenerate with `node scripts/generate-image-list.mjs`.'
]

writeFileSync(resolve(root, 'IMAGE-LIST.md'), `${lines.join('\n')}\n`, 'utf8')
console.log('| Category | Products | Variants | Added | Missing |')
console.log('| --- | ---: | ---: | ---: | ---: |')
for (const key of rows) {
  const g = groups.get(key)
  console.log(`| ${labels[key]} | ${g.products} | ${g.variants} | ${g.added.length} | ${g.missing.length} |`)
}
console.log(`Generated IMAGE-LIST.md (${addedCount} added, ${missingCount} missing).`)
