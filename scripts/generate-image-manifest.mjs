import { access, mkdir, writeFile } from 'node:fs/promises'

const imageModels = [
  ['iphones', 'iPhone 17 Pro Max', ['Cosmic Orange', 'Deep Blue', 'Silver'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 17 Pro', ['Deep Blue', 'Cosmic Orange', 'Silver'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 17', ['Mist Blue', 'Sage', 'Lavender', 'White', 'Black'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone Air', ['Sky Blue', 'Light Gold', 'Cloud White', 'Space Black'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 16 Pro Max', ['Desert Titanium', 'Natural Titanium', 'White Titanium', 'Black Titanium'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 16', ['Ultramarine', 'Teal', 'Pink', 'White', 'Black'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 17e', ['Black', 'White', 'Soft Pink'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 18 Pro', ['Black', 'Silver', 'Glacier', 'Burgundy'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone 18 Pro Max', ['Black', 'Silver', 'Glacier', 'Burgundy'], ['back', 'front', 'camera']],
  ['iphones', 'iPhone Duo', ['Star White', 'Night Sky'], ['back', 'front', 'camera']],
  ['ipad', 'iPad (A16)', ['Blue', 'Pink', 'Yellow', 'Silver'], ['back']],
  ['ipad', 'iPad mini (A20 Pro)', ['Purple', 'Starlight', 'Midnight'], ['back']],
  ['ipad', 'iPad Air (M4)', ['Space Gray', 'Blue', 'Purple', 'Starlight'], ['back']],
  ['ipad', 'iPad Pro (M5)', ['Silver', 'Space Black'], ['back']],
  ['mac', 'MacBook Neo', ['Silver', 'Blush', 'Citrus', 'Indigo'], ['back']],
  ['mac', 'MacBook Air (M5)', ['Sky Blue', 'Silver', 'Starlight', 'Midnight'], ['back']],
  ['mac', 'MacBook Pro', ['Space Black', 'Silver'], ['back']],
  ['headphones', 'AirPods Max 2', ['Midnight', 'Starlight', 'Blue', 'Purple', 'Orange'], ['back']]
]

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const paths = imageModels.flatMap(([category, model, colors, views]) =>
  colors.flatMap((color) => views.map((view) => `/public/images/${category}/${slug(model)}-${slug(color)}-${view}.webp`))
)
const exists = async (publicPath) => {
  try {
    await access(publicPath.replace(/^\/public\//, 'public/'))
    return true
  } catch {
    return false
  }
}
const checks = await Promise.all(paths.map(async (path) => ({ path, present: await exists(path) })))
const supplied = checks.filter(({ present }) => present)
const missing = checks.filter(({ present }) => !present).map(({ path }) => path)

for (const folder of ['public/images/iphones', 'public/images/ipad', 'public/images/mac']) {
  await mkdir(folder, { recursive: true })
}

const document = [
  '# Official product image files needed',
  '',
  'The app requests these exact local paths. Add official Apple product photography in WebP format only; do not substitute another model or a CSS/SVG drawing.',
  'Phone Back, Front, and Camera images must be three distinct official views. Each finish needs its own image.',
  '',
  ...missing.map((path) => `- \`${path}\``),
  '',
  `Official Apple product image files currently supplied: ${supplied.length}.`,
  `Total files still required: ${missing.length}.`
].join('\n')

await writeFile('public/images/ASSET_REQUIREMENTS.md', document)
console.log(`Wrote ${missing.length} missing image paths to public/images/ASSET_REQUIREMENTS.md`)
