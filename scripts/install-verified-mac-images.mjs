import { mkdir, stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const sourceRoot = resolve('.asset-preview/apple-mac-jpeg')
const jobs = [
  ['neo-silver.jpg', 'macbook-neo/silver-back.webp'],
  ['neo-blush.jpg', 'macbook-neo/blush-back.webp'],
  ['neo-indigo.jpg', 'macbook-neo/indigo-back.webp'],
  ['neo-citrus.jpg', 'macbook-neo/citrus-back.webp'],
  ['air-sky.jpg', 'macbook-air-m5/sky-blue-back.webp'],
  ['air-midnight.jpg', 'macbook-air-m5/midnight-back.webp'],
  ['air-silver.jpg', 'macbook-air-m5/silver-back.webp'],
  ['air-starlight.jpg', 'macbook-air-m5/starlight-back.webp'],
  ['pro-black.jpg', 'macbook-pro/space-black-back.webp'],
  ['pro-silver.jpg', 'macbook-pro/silver-back.webp'],
  ['imac-blue.jpg', 'imac/blue-back.webp'],
  ['imac-green.jpg', 'imac/green-back.webp'],
  ['imac-pink.jpg', 'imac/pink-back.webp'],
  ['mini.jpg', 'mac-mini/silver-back.webp'],
  ['studio.jpg', 'mac-studio/silver-back.webp']
]

for (const [source, target] of jobs) {
  const destination = resolve('public/images/mac', target)
  await mkdir(dirname(destination), { recursive: true })
  const cropped = await sharp(resolve(sourceRoot, source))
    .trim({ background: { r: 247, g: 247, b: 249 }, threshold: 24 })
    // Fit the trimmed device to a shared display size so it reads clearly in
    // the cards without changing its aspect ratio.
    .resize({ width: 1400, height: 1000, fit: 'inside' })
    .png()
    .toBuffer()
  const { width, height } = await sharp(cropped).metadata()
  const left = Math.round((1600 - width) / 2)
  const top = Math.round((1200 - height) / 2)
  await sharp(cropped)
    .extend({ top, bottom: 1200 - height - top, left, right: 1600 - width - left, background: '#fff' })
    .webp({ quality: 86, effort: 6 })
    .toFile(destination)
  const image = await sharp(destination).metadata()
  console.log(`${target}\t${image.width}x${image.height}\t${(await stat(destination)).size} bytes`)
}
