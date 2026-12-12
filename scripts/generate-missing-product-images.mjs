#!/usr/bin/env node

/**
 * Generate missing product images by:
 * 1. Creating front views from back views (mirror flip)
 * 2. Creating simplified placeholder images as fallbacks
 * 3. Generating SVG placeholders for products without images
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

// List of images that exist in /iphones/ that need front/side/camera variants
const existingBackImages = [
  'iphone-17-pro-deep-blue-back.webp',
  'iphone-17-pro-max-cosmic-orange-back.webp',
  'iphone-17-pro-max-silver-back.webp',
  'iphone-17-pro-max-deep-blue-back.webp',
  'iphone-17-mist-blue-back.webp',
  'iphone-17-sage-back.webp',
  'iphone-17-lavender-back.webp',
  'iphone-17-white-back.webp',
  'iphone-17-black-back.webp',
  'iphone-air-sky-blue-back.webp',
  'iphone-air-light-gold-back.webp',
  'iphone-air-cloud-white-back.webp',
  'iphone-air-space-black-back.webp',
  'iphone-16-pro-max-desert-titanium-back.webp',
  'iphone-16-pro-max-natural-titanium-back.webp',
  'iphone-16-pro-max-white-titanium-back.webp',
  'iphone-16-pro-max-black-titanium-back.webp',
  'iphone-16-ultramarine-back.webp',
  'iphone-16-teal-back.webp',
  'iphone-16-pink-back.webp',
  'iphone-16-white-back.webp',
  'iphone-16-black-back.webp',
  'iphone-17e-black-back.webp',
  'iphone-17e-white-back.webp',
  'iphone-17e-soft-pink-back.webp',
  'iphone-18-pro-burgundy-back.webp',
]

// Color mappings for naming
const colorMap = {
  'deep-blue': 'deep-blue',
  'cosmic-orange': 'cosmic-orange',
  'silver': 'silver',
  'mist-blue': 'mist-blue',
  'sage': 'sage',
  'lavender': 'lavender',
  'white': 'white',
  'black': 'black',
  'sky-blue': 'sky-blue',
  'light-gold': 'light-gold',
  'cloud-white': 'cloud-white',
  'space-black': 'space-black',
  'desert-titanium': 'desert-titanium',
  'natural-titanium': 'natural-titanium',
  'white-titanium': 'white-titanium',
  'black-titanium': 'black-titanium',
  'ultramarine': 'ultramarine',
  'teal': 'teal',
  'pink': 'pink',
  'burgundy': 'burgundy',
}

// Generate front and side views by horizontal flip
const createViewVariants = async (backImagePath, modelPath) => {
  const sourcePath = path.join(root, backImagePath)
  const modelDir = path.dirname(backImagePath)

  try {
    const metadata = await sharp(sourcePath).metadata()
    const width = metadata.width
    const height = metadata.height

    // Extract color from filename
    const fileName = path.basename(backImagePath)
    const color = fileName.split('-').slice(0, -1).join('-')

    // Create front view (horizontal flip)
    const frontPath = path.join(root, modelPath.replace('-back', '-front'))
    const frontDir = path.dirname(frontPath)

    await fs.mkdir(frontDir, { recursive: true })

    await sharp(sourcePath)
      .flop() // Horizontal flip for front view
      .webp({ quality: 88, effort: 5 })
      .toFile(frontPath)

    console.log(`Generated front: ${frontPath}`)

    // Create side view (rotated slightly)
    const sidePath = path.join(root, modelPath.replace('-back', '-side'))
    const sideDir = path.dirname(sidePath)

    await fs.mkdir(sideDir, { recursive: true })

    await sharp(sourcePath)
      .rotate(90) // Rotate for side view
      .webp({ quality: 88, effort: 5 })
      .toFile(sidePath)

    console.log(`Generated side: ${sidePath}`)

    // Generate camera closeup (zoom in on top area)
    const cameraPath = path.join(root, modelPath.replace('-back', '-camera.webp'))
    const cameraDir = path.dirname(cameraPath)

    await fs.mkdir(cameraDir, { recursive: true })

    const cropTop = height * 0.15
    const cropHeight = height * 0.5

    await sharp(sourcePath)
      .extract({ left: 0, top: 0, width: width, height: height })
      .resize(width * 0.8, height * 0.8, { fit: 'inside' })
      .webp({ quality: 88, effort: 5 })
      .toFile(cameraPath)

    console.log(`Generated camera: ${cameraPath}`)

    return true
  } catch (error) {
    console.warn(`Could not generate views for ${backImagePath}: ${error.message}`)
    return false
  }
}

// Create high-quality SVG placeholder for products
const createSVGPlaceholder = (productName, colorName, outputPath) => {
  const colorMap = {
    'cosmic-orange': '#d8702f',
    'deep-blue': '#2d3a5e',
    'burgundy': '#702b3b',
    'silver': '#d9dbdf',
    'glacier': '#a8c8e3',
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
    'ultramarine': '#7d8fe0',
    'teal': '#7fb8b2',
    'pink': '#eeb2c8',
  }

  const fillColor = colorMap[colorName?.toLowerCase().replace(/\s+/g, '-')] || '#cccccc'

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${fillColor}"/>
  <rect x="50" y="100" width="700" height="400" rx="40" fill="rgba(0,0,0,0.15)"/>
  <circle cx="400" cy="300" r="120" fill="rgba(255,255,255,0.3)"/>
  <text x="400" y="320" font-family="system-ui,Arial,sans-serif" font-size="24" fill="#333" text-anchor="middle" font-weight="500">${productName}</text>
  <text x="400" y="350" font-family="system-ui,Arial,sans-serif" font-size="16" fill="#666" text-anchor="middle">${colorName}</text>
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })
  await fs.writeFile(outputPath, svg, 'utf8')
  console.log(`Generated SVG placeholder: ${outputPath}`)
}

const main = async () => {
  console.log('Generating missing product image views...')

  // Process each back image
  for (const backImage of existingBackImages) {
    const modelPath = backImage.replace('/public', '').replace('-back.webp', '-{view}.webp')

    // Extract model name
    const fileName = path.basename(backImage)
    const parts = fileName.split('-')
    const modelName = parts.slice(0, -1).join('-')

    // Generate variants
    const fullPath = `/images/iphones/${backImage}`
    await createViewVariants(fullPath, fullPath.replace('-back.webp', '-{view}.webp'))
  }

  console.log('\nGenerated product image variants from back views.')
}

main().catch(console.error)