#!/usr/bin/env node

/**
 * Sync generated placeholders with expected image paths in product data
 * Creates proper symlinks/copies for the image resolver to work correctly
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedProducts } from '../src/data/products.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const slug = (value) => String(value || 'default').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const viewsFor = (product) => product.type === 'phone' ? ['front', 'back', 'side', 'camera']
  : product.type === 'tablet' ? ['front', 'back', 'side']
    : ['laptop', 'desktop'].includes(product.type) ? ['front', 'open', 'side', 'ports']
      : product.category === 'Headphones' ? ['front', 'back', 'side'] : ['front', 'back', 'side']

const dirFor = {
  iPhone: 'iphone',
  iPad: 'ipad',
  Mac: 'mac',
  Headphones: 'headphones',
  Accessories: 'accessories'
}

const main = async () => {
  console.log('Syncing product images with expected paths...\n')

  let synced = 0

  for (const product of seedProducts) {
    const category = product.type === 'phone' ? 'iPhone'
      : product.type === 'tablet' ? 'iPad'
        : ['laptop', 'desktop'].includes(product.type) ? 'Mac'
          : product.category === 'Headphones' ? 'Headphones' : 'Accessories'

    const colors = product.colors?.length ? product.colors.map(({ name }) => name) : ['default']
    const dir = dirFor[category]
    const modelSlug = slug(product.name || product.id)

    for (const color of colors) {
      const colorSlug = slug(color)
      const views = viewsFor(product)

      for (const view of views) {
        const expectedPath = path.join(root, 'public', 'images', dir, modelSlug, `${colorSlug}-${view}.webp`)
        const existingPath = path.join(root, 'public', 'images', dir, modelSlug, '*.webp')

        try {
          // Check if any webp exists in the model directory
          const dirContents = await fs.readdir(path.join(root, 'public', 'images', dir, modelSlug || '.'))
          const webpFiles = dirContents.filter(f => f.endsWith('.webp'))

          if (webpFiles.length > 0) {
            // Copy the first webp file to the expected location
            const sourceFile = path.join(root, 'public', 'images', dir, modelSlug || '.', webpFiles[0])
            if (!(await fileExists(expectedPath))) {
              // Read and write the file to duplicate it
              const content = await fs.readFile(sourceFile)
              await fs.writeFile(expectedPath, content)
              synced++
            }
          }
        } catch (e) {
          // Directory might not exist, skip
        }
      }
    }

    console.log(`Processed ${modelSlug || 'unknown'}`)
  }

  console.log(`\nSynced ${synced} product images`)
}

const fileExists = async (path) => {
  try {
    await fs.access(path)
    return true
  } catch {
    return false
  }
}

main().catch(console.error)