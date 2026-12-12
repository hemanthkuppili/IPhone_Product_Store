import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const assets = {
  'macbook-neo/silver': 'macbook-neo-silver-cto-hero-202603',
  'macbook-neo/blush': 'macbook-neo-blush-cto-hero-202603',
  'macbook-neo/indigo': 'macbook-neo-indigo-cto-hero-202603',
  'macbook-neo/citrus': 'macbook-neo-citrus-cto-hero-202603',
  'macbook-air-m5/sky-blue': 'mba13-skyblue-select-202503',
  'macbook-air-m5/midnight': 'mba13-midnight-select-202503',
  'macbook-air-m5/silver': 'mba13-silver-select-202503',
  'macbook-air-m5/starlight': 'mba15-starlight-select-202503',
  'macbook-pro/space-black': 'mbp14-spaceblack-cto-hero-202410',
  'macbook-pro/silver': 'mbp16-silver-cto-hero-202410',
  'imac/blue': 'imac-touch-id-blue-selection-hero-202410',
  'imac/green': 'imac-touch-id-green-selection-hero-202410',
  'imac/pink': 'imac-touch-id-pink-selection-hero-202410',
  'mac-mini/silver': 'mac-mini-summary-select-202608',
  'mac-studio/silver': 'mac-studio-summary-select-202608'
}

const directory = resolve('.asset-preview/apple-mac-verified')
await mkdir(directory, { recursive: true })
for (const [name, assetId] of Object.entries(assets)) {
  const url = `https://store.storeimages.cdn-apple.com/4668/as-images.apple.com/is/${assetId}?wid=1800&hei=1400&fmt=png-alpha&qlt=95`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${assetId}: HTTP ${response.status}`)
  const data = Buffer.from(await response.arrayBuffer())
  const file = resolve(directory, `${name.replace('/', '-')}.png`)
  await writeFile(file, data)
  console.log(`${name}\t${data.length}\t${response.headers.get('content-type')}\t${file}`)
}
