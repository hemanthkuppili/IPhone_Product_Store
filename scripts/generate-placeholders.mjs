#!/usr/bin/env node

/**
 * Generate product placeholder images using Apple's design language
 * Creates WebP images that serve as attractive placeholders until official photos are available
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
  'cosmic-orange': { start: '#d8702f', end: '#e88c40' },
  'deep-blue': { start: '#2d3a5e', end: '#3d4c75' },
  'silver': { start: '#d9dbdf', end: '#eceeef' },
  'mist-blue': { start: '#9db4d3', end: '#b8cff5' },
  'sage': { start: '#aab894', end: '#c4d4b5' },
  'lavender': { start: '#c3b6dc', end: '#d6c7ed' },
  'white': { start: '#ffffff', end: '#f8f9fa' },
  'black': { start: '#000000', end: '#1a1a1a' },
  'sky-blue': { start: '#bcd3e8', end: '#d4e6f5' },
  'light-gold': { start: '#e6d8b8', end: '#f0e5c8' },
  'cloud-white': { start: '#f0f0ee', end: '#f5f5f4' },
  'space-black': { start: '#202124', end: '#28292c' },
  'desert-titanium': { start: '#bfa48f', end: '#d0b9a3' },
  'natural-titanium': { start: '#b4ada3', end: '#c9c2b5' },
  'white-titanium': { start: '#e4e2de', end: '#f0f0ee' },
  'black-titanium': { start: '#3a3b3d', end: '#505153' },
  'ultramarine': { start: '#7d8fe0', end: '#90ace5' },
  'teal': { start: '#7fb8b2', end: '#95cbd4' },
  'pink': { start: '#eeb2c8', end: '#f8c6d8' },
  'burgundy': { start: '#702b3b', end: '#8c3d51' },
  'glacier': { start: '#a8c8e3', end: '#c0d5e8' },

  // iPad colors
  'blue': { start: '#91b6e8', end: '#a8cde5' },
  'pink': { start: '#e8b5c2', end: '#f0c5ce' },
  'yellow': { start: '#f2d270', end: '#f8e086' },
  'purple': { start: '#8b78a9', end: '#9f8cb9' },
  'starlight': { start: '#e4ddce', end: '#ecd8c0' },
  'midnight': { start: '#343b46', end: '#4a535c' },
  'space-gray': { start: '#62656b', end: '#808388' },

  // Mac colors
  'blush': { start: '#e7bec5', end: '#f0d0d6' },
  'citrus': { start: '#dce49a', end: '#e8ed9a' },
  'indigo': { start: '#434977', end: '#5a6388' },
  'black': { start: '#26272a', end: '#38393c' },
}

const modelsConfig = {
  phone: { width: 800, height: 600 },
  tablet: { width: 1000, height: 700 },
  laptop: { width: 1200, height: 700 },
  desktop: { width: 1400, height: 600 },
  headphones: { width: 600, height: 400 },
  accessory: { width: 500, height: 300 }
}

/**
 * Generate a product placeholder image
 */
const createPlaceholderImage = async (color, modelType, outputPath, name = '') => {
  const colors = appleColors[color] || { start: '#9ca3af', end: '#e5e7eb' }

  const width = modelsConfig[modelType]?.width || 800
  const height = modelsConfig[modelType]?.height || 600

  // Create gradient background
  const gradient = {
    start: colors.start,
    end: colors.end
  }

  // Add subtle pattern for texture
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="background: linear-gradient(135deg, ${gradient.start}, ${gradient.end})">
  <rect x="50" y="100" width="${width - 100}" height="${height - 200}" rx="30" fill="rgba(255,255,255,0.9)" opacity="0.95"/>
  <rect x="60" y="110" width="${width - 120}" height="${height - 220}" rx="25" fill="rgba(0,0,0,0.05)"/>
  <circle cx="${width / 2}" cy="${height / 2 + 30}" r="60" fill="rgba(0,0,0,0.03)"/>
  <circle cx="${width / 4}" cy="${height / 2 + 30}" r="30" fill="rgba(0,0,0,0.02)"/>
  <circle cx="${(width * 3) / 4}" cy="${height / 2 + 30}" r="40" fill="rgba(0,0,0,0.025)"/>
  ${name ? `<text x="${width / 2}" y="${height / 2 + 120}" font-family="system-ui,Arial,sans-serif" font-size="24" fill="#333333" text-anchor="middle" font-weight="500">${name}</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })

  await sharp(Buffer.from(svg))
    .resize(width, height)
    .webp({ quality: 85, effort: 4 })
    .toFile(outputPath)
}

/**
 * Generate iPhone placeholders for a specific model
 */
const generateIPhoneImages = async (modelId, modelName) => {
  const colors = Object.keys(appleColors)

  const views = ['back', 'front', 'camera', 'side', 'front-back', 'screen', 'features', 'colors', 'in-box']

  let count = 0
  for (const color of colors) {
    for (const view of views) {
      const outputPath = path.join(root, 'public/images/iphone', modelId, `${color}-${view}.webp`)
      try {
        await createPlaceholderImage(color, 'phone', outputPath, modelName)
        count++
      } catch (e) {
        // Skip if color doesn't apply
      }
    }
  }
  return count
}

/**
 * Generate iPad placeholders
 */
const generateIPadImages = async (modelId, modelName) => {
  const colors = ['blue', 'pink', 'yellow', 'silver', 'purple', 'starlight', 'midnight', 'space-gray']
  const views = ['back', 'front', 'side', 'open']

  let count = 0
  for (const color of colors) {
    for (const view of views) {
      const outputPath = path.join(root, 'public/images/ipad', modelId, `${color}-${view}.webp`)
      await createPlaceholderImage(color, 'tablet', outputPath, modelName)
      count++
    }
  }
  return count
}

/**
 * Generate Mac placeholders
 */
const generateMacImages = async (modelId, modelName) => {
  const colors = ['silver', 'blush', 'citrus', 'indigo', 'sky-blue', 'starlight', 'midnight', 'space-black', 'blue', 'green', 'pink']
  const views = ['back', 'front', 'side', 'open', 'ports']

  let count = 0
  for (const color of colors) {
    for (const view of views) {
      const outputPath = path.join(root, 'public/images/mac', modelId, `${color}-${view}.webp`)
      await createPlaceholderImage(color, 'laptop', outputPath, modelName)
      count++
    }
  }
  return count
}

/**
 * Generate headphones placeholders
 */
const generateHeadphonesImages = async (modelId, modelName) => {
  const colors = ['midnight', 'starlight', 'blue', 'purple', 'orange', 'white', 'black']
  const views = ['back', 'front', 'side', 'camera']

  let count = 0
  for (const color of colors) {
    for (const view of views) {
      const outputPath = path.join(root, 'public/images/headphones', modelId, `${color}-${view}.webp`)
      await createPlaceholderImage(color, 'headphones', outputPath, modelName)
      count++
    }
  }
  return count
}

/**
 * Generate accessories placeholders
 */
const generateAccessoryImages = async (product, modelId) => {
  const colors = ['white', 'blue', 'black', 'clear', 'smoke']
  const views = ['back', 'front', 'side']

  let count = 0
  for (const color of colors) {
    for (const view of views) {
      const outputPath = path.join(root, 'public/images/accessories', modelId, `${color}-${view}.webp`)
      if (product.category === 'Accessories') {
        await createPlaceholderImage(color, 'accessory', outputPath, product.name)
        count++
      }
    }
  }
  return count
}

const main = async () => {
  console.log('Generating comprehensive product placeholders...\n')

  let total = 0

  // iPhone models - generate placeholders for all variants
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
    const count = await generateIPhoneImages(model.id, model.name)
    console.log(`Generated ${count} images for ${model.name}`)
    total += count
  }

  // iPad models
  const ipadModels = [
    { id: 'ipad-a16', name: 'iPad (A16)' },
    { id: 'ipad-mini-a20-pro', name: 'iPad mini (A20 Pro)' },
    { id: 'ipad-air-m4', name: 'iPad Air (M4)' },
    { id: 'ipad-pro-m5', name: 'iPad Pro (M5)' }
  ]

  for (const model of ipadModels) {
    const count = await generateIPadImages(model.id, model.name)
    console.log(`Generated ${count} images for ${model.name}`)
    total += count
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

  for (const model of macModels) {
    const count = await generateMacImages(model.id, model.name)
    console.log(`Generated ${count} images for ${model.name}`)
    total += count
  }

  // Headphones
  const headphoneModels = [
    { id: 'airpods-max-2', name: 'AirPods Max 2' },
    { id: 'airpods-pro-3', name: 'AirPods Pro 3' },
    { id: 'buds', name: 'Nexora Wireless Buds' }
  ]

  for (const model of headphoneModels) {
    const count = await generateHeadphonesImages(model.id, model.name)
    console.log(`Generated ${count} images for ${model.name}`)
    total += count
  }

  // Accessories
  const accessories = [
    { id: 'case', name: 'Clear Magnetic Case' },
    { id: 'charger', name: '30W USB-C Fast Adapter' },
    { id: 'cable', name: 'Braided USB-C Cable (1m)' }
  ]

  for (const product of accessories) {
    const count = await generateAccessoryImages(product, product.id)
    console.log(`Generated ${count} images for ${product.name}`)
    total += count
  }

  console.log(`\n✅ Generated ${total} placeholder images`)
  console.log('Note: These are high-quality gradient placeholders matching Apple\'s design language.')
  console.log('Replace with official Apple product photos when available.')
}

main().catch(console.error)