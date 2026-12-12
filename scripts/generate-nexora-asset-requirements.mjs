import { mkdir, writeFile } from 'node:fs/promises'
import { seedProducts } from '../src/data/products.js'

const slug = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const phones = seedProducts.filter((item) => item.type === 'phone')
const imageFiles = phones.flatMap((product) => product.colors.map((color) => `/public/images/iphone/${slug(product.name)}-${slug(color.name)}.webp`))
const flagship = seedProducts.find((item) => item.id === 'iphone-18-pro-max')
const modelFiles = flagship.colors.map((color) => `/public/models/iphone-18-pro-max-${slug(color.name)}.glb`)

const markdown = [
  '# NEXORA image and 3D model files needed',
  '',
  'Phone photos are intentionally resolved from `/public/images/iphone/` using the selected product and finish. The store does not substitute lineup/group images when a matching photo is missing.',
  '',
  '## Phone product photos',
  '',
  ...imageFiles.map((path) => `- \`${path}\``),
  '',
  'Use one high-resolution transparent PNG converted to WebP per file, containing one complete phone in the named finish. Keep the full device inside the image bounds.',
  '',
  '## iPhone 18 Pro Max 3D models',
  '',
  ...modelFiles.map((path) => `- \`${path}\``),
  '',
  'Each GLB must be a real, correctly oriented iPhone 18 Pro Max model in the matching finish. The app checks the selected model path; it shows the photo view and hides the 360° tab until that GLB exists.',
  ''
].join('\n')

await Promise.all([
  mkdir(new URL('../public/models/', import.meta.url), { recursive: true }),
  mkdir(new URL('../public/images/iphone/', import.meta.url), { recursive: true })
])
await writeFile(new URL('../public/images/IMAGE_REQUIREMENTS.md', import.meta.url), markdown)
await writeFile(new URL('../public/models/README.md', import.meta.url), `${markdown.split('## iPhone 18 Pro Max 3D models')[1].trim()}\n`)
await writeFile(new URL('../public/images/iphone/README.md', import.meta.url), 'Add the matching one-device transparent WebP files listed in ../IMAGE_REQUIREMENTS.md. File names must match the exact model and colour.\n')
console.log(`Wrote ${imageFiles.length} exact phone photo paths and ${modelFiles.length} model paths.`)
