import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'
import { catalogueColorImages, displayImagePath } from '../src/data/productImages.js'

const root = resolve('public')
const paths = new Set()
for (const colours of Object.values(catalogueColorImages)) {
  for (const views of Object.values(colours)) {
    for (const path of Object.values(views)) if (path?.startsWith('/images/')) paths.add(path)
  }
}

let written = 0
let missing = 0
for (const sourcePath of paths) {
  const source = resolve(root, sourcePath.slice(1))
  if (!existsSync(source)) { missing++; continue }
  const targetPath = displayImagePath(sourcePath)
  const target = resolve(root, targetPath.slice(1))
  await mkdir(dirname(target), { recursive: true })

  const metadata = await sharp(source).metadata()
  let content = await sharp(source).rotate()
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 2 })
    .toBuffer()
  // Many official shop images have a white rectangular canvas around the
  // device. Trim that empty margin too, while leaving the product untouched.
  content = await sharp(content)
    .trim({ background: { r: 255, g: 255, b: 255, alpha: 1 }, threshold: 18 })
    .toBuffer()

  const { width, height } = await sharp(content).metadata()
  const size = 1200
  const fit = Math.round(size * 0.86)
  const scaled = await sharp(content)
    .resize({ width: fit, height: fit, fit: 'inside', withoutEnlargement: false })
    .toBuffer()
  const { width: scaledWidth, height: scaledHeight } = await sharp(scaled).metadata()
  const left = Math.floor((size - scaledWidth) / 2)
  const top = Math.floor((size - scaledHeight) / 2)
  const transparent = metadata.hasAlpha
  await sharp(scaled)
    .extend({
      left, right: size - scaledWidth - left,
      top, bottom: size - scaledHeight - top,
      background: transparent ? { r: 0, g: 0, b: 0, alpha: 0 } : '#ffffff',
    })
    .webp({ quality: 92, effort: 6, alphaQuality: 100 })
    .toFile(target)
  written++
  void width
  void height
}
console.log(`Normalized ${written} image views; ${missing} missing sources will use device-icon fallbacks.`)
