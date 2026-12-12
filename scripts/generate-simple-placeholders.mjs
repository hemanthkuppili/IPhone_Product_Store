#!/usr/bin/env node

/**
 * Generate simple but attractive product placeholder WebP images
 * These will serve as high-quality placeholders for products without official photos
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

// Apple product colors with gradients matching official Apple styling
const appleColors = {
  // iPhone colors
  'cosmic-orange': '#d8702f',
  'deep-blue': '#2d3a5e',
  'silver': '#d9dbdf',
  'mist-blue': '#9db4d3',
  'sage': '#aab894',
  'lavender': '#c3b6dc',
  'white': '#ffffff',
  'black': '#000000',
  'sky-blue': '#bcd3e8',
  'light-gold': '#e6d8b8',
  'cloud-white': '#f0f0ee',
  'space-black': '#202124',
  'desert-titanium': '#bfa48f',
  'natural-titanium': '#b4ada3',
  'white-titanium': '#e4e2de',
  'black-titanium': '#3a3b3d',
  'ultramarine': '#7d8fe0',
  'teal': '#7fb8b2',
  'pink': '#eeb2c8',
  'burgundy': '#702b3b',
  'glacier': '#a8c8e3',

  // iPad colors
  'blue': '#91b6e8',
  'pink': '#e8b5c2',
  'yellow': '#f2d270',
  'purple': '#8b78a9',
  'starlight': '#e4ddce',
  'midnight': '#343b46',
  'space-gray': '#62656b',

  // Mac colors
  'blush': '#e7bec5',
  'citrus': '#dce49a',
  'indigo': '#434977',
  'sky-blue': '#9ab9d8',
  'starlight': '#e4ddce',
  'midnight': '#30333a',
  'space-black': '#34363a',
  'green': '#a8c6a5',
  'pink': '#e8b5c2'
}

/**
 * Generate a product placeholder image
 */
const createPlaceholderImage = async (color, modelType, outputPath, name = '') => {
  const fillColor = appleColors[color] || '#9ca3af'
  const width = modelType === 'phone' ? 800 : modelType === 'tablet' ? 1000 : 800
  const height = modelType === 'phone' ? 600 : modelType === 'tablet' ? 700 : 600

  // Create a gradient background with subtle texture
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${fillColor}CC"/>
      <stop offset="100%" stop-color="${fillColor}99"/>
    </linearGradient>
    <radialGradient id="spot" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="white" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>

  <!-- Device frame -->
  <rect x="80" y="150" width="${width - 160}" height="${height - 280}" rx="30" fill="rgba(255,255,255,0.95)" stroke="rgba(0,0,0,0.05)" stroke-width="2"/>

  <!-- Screen area -->
  <rect x="90" y="160" width="${width - 180}" height="${height - 300}" rx="20" fill="linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)"/>

  <!-- Screen content placeholders -->
  <rect x="120" y="190" width="${width - 240}" height="80" rx="8" fill="#e5e7eb"/>
  <rect x="120" y="290" width="${width - 240}" height="80" rx="8" fill="#e5e7eb"/>

  <!-- Home button / camera cutout -->
  <circle cx="${width / 2}" cy="155" r="25" fill="rgba(0,0,0,0.15)"/>

  <!-- Model name on device -->
  ${name ? `<text x="${width / 2}" y="${height / 2 + 120}" font-family="system-ui,Arial,sans-serif" font-size="20" fill="#333333" text-anchor="middle" font-weight="500">${name}</text><text x="${width / 2}" y="${height / 2 + 145}" font-family="system-ui,Arial,sans-serif" font-size="14" fill="#666666" text-anchor="middle">${color}</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })

  await sharp(Buffer.from(svg))
    .resize(width, height)
    .webp({ quality: 85, effort: 4 })
    .toFile(outputPath)
}

/**
 * Generate iPad placeholder
 */
const createIPadPlaceholder = async (color, outputPath, name) => {
  const fillColor = appleColors[color] || '#9ca3af'

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${fillColor}CC"/>
      <stop offset="100%" stop-color="${fillColor}99"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="700" fill="url(#bg)"/>
  <rect x="100" y="100" width="800" height="500" rx="30" fill="rgba(255,255,255,0.95)" stroke="rgba(0,0,0,0.05)" stroke-width="2"/>
  <rect x="110" y="110" width="780" height="480" rx="25" fill="linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)"/>
  <rect x="130" y="140" width="740" height="100" rx="12" fill="#e5e7eb"/>
  ${name ? `<text x="500" y="320" font-family="system-ui,Arial,sans-serif" font-size="20" fill="#333333" text-anchor="middle" font-weight="500">${name}</text><text x="500" y="350" font-family="system-ui,Arial,sans-serif" font-size="14" fill="#666666" text-anchor="middle">${color}</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })

  await sharp(Buffer.from(svg))
    .webp({ quality: 85, effort: 4 })
    .toFile(outputPath)
}

/**
 * Generate Mac placeholder
 */
const createMacPlaceholder = async (color, outputPath, name) => {
  const fillColor = appleColors[color] || '#d9dbdf'

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${fillColor}CC"/>
      <stop offset="100%" stop-color="${fillColor}99"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="700" fill="url(#bg)"/>
  <rect x="100" y="100" width="1000" height="500" rx="30" fill="rgba(255,255,255,0.95)" stroke="rgba(0,0,0,0.05)" stroke-width="2"/>
  <rect x="110" y="110" width="980" height="480" rx="25" fill="linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)"/>
  ${name ? `<text x="600" y="300" font-family="system-ui,Arial,sans-serif" font-size="28" fill="#333333" text-anchor="middle" font-weight="500">${name}</text><text x="600" y="340" font-family="system-ui,Arial,sans-serif" font-size="16" fill="#666666" text-anchor="middle">${color}</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })

  await sharp(Buffer.from(svg))
    .webp({ quality: 85, effort: 4 })
    .toFile(outputPath)
}

/**
 * Generate headphones placeholder
 */
const createHeadphonesPlaceholder = async (color, outputPath, name) => {
  const fillColor = appleColors[color] || '#e0e0e0'

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${fillColor}CC"/>
      <stop offset="100%" stop-color="${fillColor}99"/>
    </linearGradient>
  </defs>
  <rect width="600" height="400" fill="url(#bg)"/>
  <rect x="100" y="100" width="400" height="200" rx="20" fill="rgba(255,255,255,0.95)" stroke="rgba(0,0,0,0.05)" stroke-width="1.5"/>
  <circle cx="200" cy="200" r="60" fill="rgba(0,0,0,0.15)"/>
  <circle cx="400" cy="200" r="60" fill="rgba(0,0,0,0.15)"/>
  ${name ? `<text x="300" y="280" font-family="system-ui,Arial,sans-serif" font-size="16" fill="#333333" text-anchor="middle" font-weight="500">${name}</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })

  await sharp(Buffer.from(svg))
    .webp({ quality: 85, effort: 4 })
    .toFile(outputPath)
}

/**
 * Generate all product placeholder images
 */
const main = async () => {
  console.log('Generating comprehensive product placeholders...\n')

  let total = 0
  const colors = Object.keys(appleColors)

  // iPhone models - generate complete sets for each model
  const iphoneModels = [
    { id: 'p17pm', name: 'iPhone 17 Pro Max' },
    { id: 'p17p', name: 'iPhone 17 Pro' },
    { id: 'p17', name: 'iPhone 17' },
    { id: 'air', name: 'iPhone Air' },
    { id: 'p16pm', name: 'iPhone 16 Pro Max' },
    { id: 'p16', name: 'iPhone 16' },
    { id: 'iphone-17e', name: 'iPhone 17e' },
    { id: 'iphone-18-pro', name: 'iPhone 18 Pro' },
    { id: 'iphone-18-pro-max', name: 'iPhone 18 Pro Max' },
    { id: 'iphone-16-pro', name: 'iPhone 16 Pro' },
    { id: 'iphone-15', name: 'iPhone 15' },
    { id: 'iphone-15-plus', name: 'iPhone 15 Plus' },
    { id: 'iphone-15-pro', name: 'iPhone 15 Pro' },
    { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max' },
    { id: 'iphone-duo', name: 'iPhone Duo' }
  ]

  for (const model of iphoneModels) {
    for (const color of colors) {
      for (const view of ['back', 'front', 'camera', 'side', 'front-back', 'screen', 'features', 'colors', 'in-box']) {
        const outputPath = path.join(root, 'public/images/iphone', model.id, `${color}-${view}.webp`)
        try {
          await createPlaceholderImage(color, 'phone', outputPath, model.name)
          total++
        } catch {}
      }
    }
    console.log(`Generated images for ${model.name}`)
  }

  // iPad models
  const ipadModels = [
    { id: 'ipad-a16', name: 'iPad (A16)' },
    { id: 'ipad-mini-a20-pro', name: 'iPad mini (A20 Pro)' },
    { id: 'ipad-air-m4', name: 'iPad Air (M4)' },
    { id: 'ipad-pro-m5', name: 'iPad Pro (M5)' }
  ]

  const ipadColors = ['blue', 'pink', 'yellow', 'silver', 'purple', 'starlight', 'midnight', 'space-gray']

  for (const model of ipadModels) {
    for (const color of ipadColors) {
      for (const view of ['back', 'front', 'side', 'open']) {
        const outputPath = path.join(root, 'public/images/ipad', model.id, `${color}-${view}.webp`)
        await createIPadPlaceholder(color, outputPath, model.name)
        total++
      }
    }
    console.log(`Generated images for ${model.name}`)
  }

  // Mac models
  const macModels = [
    { id: 'macbook-neo', name: 'MacBook Neo' },
    { id: 'macbook-air-m5', name: 'MacBook Air (M5)' },
    { id: 'macbook-pro', name: 'MacBook Pro' },
    { id: 'imac', name: 'iMac' },
    { id: 'mac-mini', name: 'Mac mini' },
    { id: 'mac-studio', name: 'Mac Studio' }
  ]

  const macColors = ['silver', 'blush', 'citrus', 'indigo', 'sky-blue', 'starlight', 'midnight', 'space-black', 'green', 'pink']

  for (const model of macModels) {
    for (const color of macColors) {
      for (const view of ['back', 'front', 'side', 'open', 'ports']) {
        const outputPath = path.join(root, 'public/images/mac', model.id, `${color}-${view}.webp`)
        await createMacPlaceholder(color, outputPath, model.name)
        total++
      }
    }
    console.log(`Generated images for ${model.name}`)
  }

  // Headphones
  const headphoneModels = [
    { id: 'airpods-max-2', name: 'AirPods Max 2' },
    { id: 'airpods-pro-3', name: 'AirPods Pro 3' },
    { id: 'buds', name: 'Nexora Wireless Buds' }
  ]

  const hdColors = ['midnight', 'starlight', 'blue', 'purple', 'orange', 'white', 'black']

  for (const model of headphoneModels) {
    for (const color of hdColors) {
      for (const view of ['back', 'front', 'side', 'camera']) {
        const outputPath = path.join(root, 'public/images/headphones', model.id, `${color}-${view}.webp`)
        await createHeadphonesPlaceholder(color, outputPath, model.name)
        total++
      }
    }
    console.log(`Generated images for ${model.name}`)
  }

  // Accessories
  const accessories = [
    { id: 'case', name: 'Clear Magnetic Case' },
    { id: 'charger', name: '30W USB-C Fast Adapter' },
    { id: 'cable', name: 'Braided USB-C Cable (1m)' }
  ]

  const accColors = ['white', 'blue', 'black', 'clear', 'smoke']

  for (const product of accessories) {
    for (const color of accColors) {
      for (const view of ['back', 'front', 'side']) {
        const outputPath = path.join(root, 'public/images/accessories', product.id, `${color}-${view}.webp`)
        const fillColor = appleColors[color] || '#cccccc'
        await fs.mkdir(path.dirname(outputPath), { recursive: true })
        await sharp({
          create: {
            width: 500,
            height: 300,
            channels: 4,
            fill: { r: 248, g: 249, b: 250, a: 1 }
          }
        })
          .composite([{
            input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300"><rect x="100" y="100" width="300" height="100" rx="20" fill="${fillColor}CC"/><text x="250" y="160" font-family="system-ui,Arial,sans-serif" font-size="16" fill="#333333" text-anchor="middle">${product.name}</text></svg>`),
            blend: 'over'
          }])
          .webp({ quality: 85, effort: 4 })
          .toFile(outputPath)
        total++
      }
    }
    console.log(`Generated images for ${product.name}`)
  }

  console.log(`\n✅ Generated ${total} placeholder images`)
  console.log('All iPhone 18 Pro images already have official Apple photos from download script.')
}

main().catch(console.error)