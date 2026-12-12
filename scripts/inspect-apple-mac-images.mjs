import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const output = resolve('.asset-preview/apple-mac-og')
await mkdir(output, { recursive: true })
const urls = [
  'https://www.apple.com/in/shop/buy-mac/macbook-neo/silver-256gb',
  'https://www.apple.com/in/shop/buy-mac/macbook-neo/blush-256gb',
  'https://www.apple.com/in/shop/buy-mac/macbook-neo/indigo-256gb',
  'https://www.apple.com/in/shop/buy-mac/macbook-neo/citrus-256gb',
  'https://www.apple.com/in/shop/buy-mac/macbook-air',
  'https://www.apple.com/in/shop/buy-mac/macbook-pro',
  'https://www.apple.com/in/imac/',
  'https://www.apple.com/in/mac-mini/',
  'https://www.apple.com/in/mac-studio/'
]

for (const url of urls) {
  try {
    const response = await fetch(url)
    const html = await response.text()
    const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim()
    const image = html.match(/<meta property="og:image" content="([^"]+)/i)?.[1]?.replaceAll('&amp;', '&')
    console.log(`${response.status}\t${title}\t${image || 'no og:image'}\t${url}`)
    if (image) {
      const imageResponse = await fetch(image.replace('wid=1200&hei=630', 'wid=1800&hei=1200'))
      const bytes = Buffer.from(await imageResponse.arrayBuffer())
      const name = url.split('/').filter(Boolean).at(-1).replace(/[^a-z0-9-]/gi, '-')
      await writeFile(resolve(output, `${name}.jpg`), bytes)
    }
  } catch (error) {
    console.log(`ERROR\t${url}\t${error.message}`)
  }
}
