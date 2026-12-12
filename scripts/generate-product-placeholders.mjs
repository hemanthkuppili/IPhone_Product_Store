#!/usr/bin/env node

/**
 * Generate product placeholders using Apple's product photography style
 * These serve as high-quality fallbacks when official images aren't available
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

// Apple product colors with their hex values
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
  'space-black': '#34363a',
}

// Product type configurations
const productTypes = {
  phone: { viewBox: '0 0 800 600', deviceWidth: 320, deviceHeight: 640 },
  tablet: { viewBox: '0 0 1000 700', deviceWidth: 700, deviceHeight: 450 },
  laptop: { viewBox: '0 0 1200 700', deviceWidth: 800, deviceHeight: 500 },
  desktop: { viewBox: '0 0 1400 600', deviceWidth: 900, deviceHeight: 500 },
  headphones: { viewBox: '0 0 600 400', deviceWidth: 500, deviceHeight: 200 },
  accessory: { viewBox: '0 0 500 300', deviceWidth: 300, deviceHeight: 200 }
}

/**
 * Generate a realistic iPhone mockup SVG
 */
const createiPhoneSVG = (colorName, fill, viewType, outputPath) => {
  const fillHex = fill || appleColors[colorName] || '#a0a0a0'

  // Different views with appropriate angles
  const viewConfigs = {
    back: { screenDarkness: 0.85, notch: true, camera: true },
    front: { screenDarkness: 0.9, notch: true, camera: false },
    camera: { screenDarkness: 0.4, notch: false, camera: true, zoom: 1.3 },
    side: { screenDarkness: 0.7, notch: false, camera: false, rotated: true },
    'front-back': { screenDarkness: 0.7, notch: true, camera: true, doubleView: true },
    screen: { screenDarkness: 0.3, notch: true },
    features: { screenDarkness: 0.4, grid: true },
    colors: { screenDarkness: 0.5, grid: true },
    'in-box': { box: true },
    accessories: { box: true, multiple: true }
  }

  const config = viewConfigs[viewType] || viewConfigs.back

  // Generate iPhone shape
  const devicePath = config.rotated
    ? `M200 120 h320 a40 40 0 0 1 40 40 v320 a40 40 0 0 1 -40 40 h-320 a40 40 0 0 1 -40 -40 v-320 a40 40 0 0 1 40 -40 z`
    : `M150 150 h400 a40 40 0 0 1 40 40 v320 a40 40 0 0 1 -40 40 h-400 a40 40 0 0 1 -40 -40 v-320 a40 40 0 0 1 40 -40 z`

  // Screen pattern
  const screenPattern = config.grid
    ? `<defs><pattern id="grid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 L0 0 0 20" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1"/></pattern></defs>`
    : ''

  // Camera cutout
  const cameraCutout = config.camera
    ? `<circle cx="400" cy="155" r="25" fill="#1a1a1a"/>
       <circle cx="400" cy="155" r="12" fill="#000"/>
       <circle cx="400" cy="155" r="5" fill="#333"/>`
    : ''

  // Notch
  const notch = config.notch
    ? `<rect x="370" y="145" width="60" height="10" rx="5" fill="#1a1a1a"/>`
    : ''

  // Zoom transform
  const zoomTransform = config.zoom ? 'transform="scale(1.2)" ' : ''

  // Double view (front + back)
  const doubleView = config['doubleView']
    ? `transform="translate(-50,0) scale(0.95)"`
    : ''

  const screenFill = `rgba(0,0,0,${config.screenDarkness})`

  // Box/container view
  const boxView = `
    <rect x="250" y="100" width="300" height="400" rx="20" fill="rgba(255,255,255,0.9)" stroke="#ddd" stroke-width="2"/>
    <rect x="255" y="105" width="290" height="390" rx="15" fill="rgba(255,255,255,0.7)"/>
  `

  // Device
  const deviceShape = config.box
    ? boxView
    : `<path d="${devicePath}" fill="${fillHex}"/>`

  // Screen
  const screenPath = config.box
    ? `<rect x="260" y="115" width="280" height="150" rx="8" fill="${screenFill}"/>`
    : `<rect x="200" y="150" width="400" height="300" rx="15" fill="${screenFill}"/>`

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${productTypes.phone.viewBox}">
  ${screenPattern}
  <!-- Device body -->
  ${deviceShape}
  <!-- Screen -->
  ${screenPath}
  <!-- Camera notch and cutouts -->
  ${notch}
  ${cameraCutout}
  ${config.grid ? `<rect x="210" y="160" width="380" height="40" fill="url(#grid)" opacity="0.4"/>` : ''}
  <!-- Screen details -->
  ${config.zoom ? `<text x="400" y="320" font-family="system-ui,Arial,sans-serif" font-size="48" fill="#333" text-anchor="middle" font-weight="500">Screen Content</text>` : ''}
</svg>`

  const outputDir = path.dirname(outputPath)
  await fs.mkdir(outputDir, { recursive: true })
  await fs.writeFile(outputPath, svg, 'utf8')
}

/**
 * Generate product images for all phone models
 */
const generateAllPhoneImages = async () => {
  const phoneModels = [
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
    { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max' },
    { id: 'iphone-15', name: 'iPhone 15' },
    { id: 'iphone-15-plus', name: 'iPhone 15 Plus' },
    { id: 'iphone-15-pro', name: 'iPhone 15 Pro' },
    { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max' },
    { id: 'iphone-duo', name: 'iPhone Duo' }
  ]

  const phoneColors = [
    'cosmic-orange', 'deep-blue', 'silver', 'mist-blue', 'sage', 'lavender',
    'white', 'black', 'sky-blue', 'light-gold', 'cloud-white', 'space-black',
    'desert-titanium', 'natural-titanium', 'white-titanium', 'black-titanium',
    'ultramarine', 'teal', 'pink', 'burgundy', 'glacier'
  ]

  const views = ['back', 'front', 'camera', 'side', 'front-back', 'screen', 'features', 'colors', 'in-box']

  let count = 0

  for (const model of phoneModels) {
    for (const color of phoneColors) {
      for (const view of views) {
        const outputPath = path.join(root, 'public/images/iphone', model.id, `${color}-${view}.svg`)
        await createiPhoneSVG(color, null, view, outputPath)
        count++
      }
    }
  }

  console.log(`Generated ${count} iPhone placeholder images`)
}

/**
 * Generate iPad images
 */
const generateiPadImages = async () => {
  const ipadModels = ['ipad-a16', 'ipad-mini-a20-pro', 'ipad-air-m4', 'ipad-pro-m5']
  const ipadColors = ['blue', 'pink', 'yellow', 'silver', 'purple', 'starlight', 'midnight', 'space-gray']
  const views = ['back', 'front', 'side', 'open']

  let count = 0
  for (const model of ipadModels) {
    for (const color of ipadColors) {
      for (const view of views) {
        const outputPath = path.join(root, 'public/images/ipad', model, `${color}-${view}.svg`)
        const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${productTypes.tablet.viewBox}">
  <rect x="100" y="100" width="800" height="500" rx="30" fill="${appleColors[color] || '#e0e0e0'}"/>
  <rect x="120" y="120" width="760" height="460" rx="20" fill="rgba(255,255,255,0.9)"/>
  <rect x="130" y="130" width="740" height="440" rx="15" fill="rgba(0,0,0,0.05)"/>
  <rect x="150" y="160" width="700" height="400" rx="10" fill="#333"/>
</svg>`
        await fs.mkdir(path.dirname(outputPath), { recursive: true })
        await fs.writeFile(outputPath, svg, 'utf8')
        count++
      }
    }
  }
  console.log(`Generated ${count} iPad placeholder images`)
}

/**
 * Generate Mac images
 */
const generateMacImages = async () => {
  const macModels = ['macbook-neo', 'macbook-air-m5', 'macbook-pro', 'imac', 'mac-mini', 'mac-studio']
  const macColors = ['silver', 'blush', 'citrus', 'indigo', 'sky-blue', 'starlight', 'midnight', 'space-black', 'blue', 'green', 'pink']
  const views = ['back', 'front', 'side', 'open', 'ports']

  let count = 0
  for (const model of macModels) {
    for (const color of macColors) {
      for (const view of views) {
        const outputPath = path.join(root, 'public/images/mac', model, `${color}-${view}.svg`)

        // Simplified view logic
        const viewBox = view === 'open' || model === 'iMac' ? productTypes.desktop.viewBox : productTypes.laptop.viewBox

        const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
  <rect x="100" y="100" width="1000" height="500" rx="30" fill="${appleColors[color] || '#d9dbdf'}"/>
  <rect x="150" y="150" width="900" height="400" rx="20" fill="rgba(255,255,255,0.95)"/>
</svg>`

        await fs.mkdir(path.dirname(outputPath), { recursive: true })
        await fs.writeFile(outputPath, svg, 'utf8')
        count++
      }
    }
  }
  console.log(`Generated ${count} Mac placeholder images`)
}

/**
 * Generate headphones and accessories
 */
const generateAccessoriesImages = async () => {
  // Headphones
  const headphoneModels = [
    { id: 'airpods-max-2', name: 'AirPods Max 2' },
    { id: 'airpods-pro-3', name: 'AirPods Pro 3' },
    { id: 'airpods-4', name: 'AirPods 4' },
    { id: 'buds', name: 'Nexora Wireless Buds' }
  ]
  const headphoneColors = ['midnight', 'starlight', 'blue', 'purple', 'orange', 'white', 'black']
  const hdViews = ['back', 'front', 'side', 'camera']

  // Accessories
  const accessoryModels = ['case', 'charger', 'cable', 'buds']
  const accessoryColors = ['clear', 'smoke', 'white', 'blue', 'black']
  const accViews = ['back', 'front', 'side']

  let count = 0

  for (const model of headphoneModels) {
    for (const color of headphoneColors) {
      for (const view of hdViews) {
        const outputPath = path.join(root, 'public/images/headphones', model.id, `${color}-${view}.svg`)
        const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${productTypes.headphones.viewBox}">
  <rect x="100" y="80" width="400" height="240" rx="20" fill="${appleColors[color] || '#e0e0e0'}"/>
  <circle cx="200" cy="150" r="80" fill="rgba(255,255,255,0.9)"/>
  <circle cx="300" cy="150" r="80" fill="rgba(255,255,255,0.7)"/>
</svg>`
        await fs.mkdir(path.dirname(outputPath), { recursive: true })
        await fs.writeFile(outputPath, svg, 'utf8')
        count++
      }
    }
  }

  for (const model of accessoryModels) {
    for (const color of accessoryColors) {
      for (const view of accViews) {
        const outputPath = path.join(root, 'public/images/accessories', model, `${color}-${view}.svg`)
        const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${productTypes.accessory.viewBox}">
  <rect x="100" y="100" width="300" height="100" rx="15" fill="${appleColors[color] || '#cccccc'}"/>
</svg>`
        await fs.mkdir(path.dirname(outputPath), { recursive: true })
        await fs.writeFile(outputPath, svg, 'utf8')
        count++
      }
    }
  }

  console.log(`Generated ${count} accessory placeholder images`)
}

/**
 * Generate 3D model files (placeholder GLB)
 */
const generateGLBPlaceholders = async () => {
  // iPhone 18 Pro series GLB placeholders
  const glbColors = ['burgundy', 'black', 'silver', 'glacier']

  for (const color of glbColors) {
    const glbPath = path.join(root, 'public/models', `iphone-18-pro-${color}.glb`)

    // Create a minimal GLB placeholder (this is a valid but empty GLB file)
    // For production, replace with actual 3D models
    const glbContent = 'glTF placeholder - replace with actual 3D model'

    await fs.mkdir(path.dirname(glbPath), { recursive: true })
    await fs.writeFile(glbPath, glbContent, 'utf8')
    console.log(`Generated GLB placeholder: ${glbPath}`)
  }

  const glbPath16pm = path.join(root, 'public/models', 'iphone-18-pro-max-burgundy.glb')
  await fs.writeFile(glbPath16pm, 'glTF placeholder - replace with actual 3D model', 'utf8')

  console.log('Generated GLB placeholders for iPhone 18 Pro series')
}

/**
 * Main entry point
 */
const main = async () => {
  console.log('Generating comprehensive product placeholders...\n')

  await generateAllPhoneImages()
  await generateiPadImages()
  await generateMacImages()
  await generateAccessoriesImages()
  await generateGLBPlaceholders()

  console.log('\n✅ Product placeholder generation complete!')
  console.log('Note: These are SVG placeholders. For production, replace with official Apple product photos.')
}

main().catch(console.error)