import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const html = (await (await fetch('https://www.apple.com/in/shop/buy-iphone/iphone-17e')).text()).replaceAll('&amp;', '&')
for (const color of ['black', 'white', 'softpink']) {
  const url = html.match(new RegExp(`https://store\\.storeimages\\.cdn-apple\\.com/[^\"'<> ]*iphone-17e-finish-select-${color}-202603\\?wid=940&hei=1112&fmt=png-alpha[^\"'<> ]*`))?.[0]
  if (!url) throw new Error(`No official image URL found for iPhone 17e ${color}`)
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed for ${color}: ${response.status}`)
  const source = Buffer.from(await response.arrayBuffer())
  const name = color === 'softpink' ? 'soft-pink' : color
  const output = resolve(`public/images/iphone/iphone-17e/${name}-back.webp`)
  await mkdir(dirname(output), { recursive: true })
  await sharp(source).resize(1200, 1200, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90, effort: 6 }).toFile(output)
  console.log(`Added ${output}`)
}
