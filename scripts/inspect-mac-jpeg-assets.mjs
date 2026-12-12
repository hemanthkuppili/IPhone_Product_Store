import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const assets = {
  'neo-silver': 'macbook-neo-silver-cto-hero-202603',
  'neo-blush': 'macbook-neo-blush-cto-hero-202603',
  'neo-indigo': 'macbook-neo-indigo-cto-hero-202603',
  'neo-citrus': 'macbook-neo-citrus-cto-hero-202603',
  'air-sky': 'mba13-skyblue-select-202503',
  'air-midnight': 'mba13-midnight-select-202503',
  'air-silver': 'mba13-silver-select-202503',
  'air-starlight': 'mba15-starlight-select-202503',
  'pro-black': 'mbp14-spaceblack-cto-hero-202410',
  'pro-silver': 'mbp16-silver-cto-hero-202410',
  'imac-blue': 'imac-touch-id-blue-selection-hero-202410',
  'imac-green': 'imac-touch-id-green-selection-hero-202410',
  'imac-pink': 'imac-touch-id-pink-selection-hero-202410',
  'mini': 'mac-mini-chip-unselect-202608-gallery-1',
  'studio': 'mac-studio-chip-unselect-202608-gallery-1'
}

const directory = resolve('.asset-preview/apple-mac-jpeg')
await mkdir(directory, { recursive: true })
for (const [name, id] of Object.entries(assets)) {
  const url = `https://store.storeimages.cdn-apple.com/4668/as-images.apple.com/is/${id}?wid=1600&hei=1100&fmt=jpeg&qlt=90`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  await writeFile(resolve(directory, `${name}.jpg`), bytes)
  console.log(`${name}\t${bytes.length}`)
}
