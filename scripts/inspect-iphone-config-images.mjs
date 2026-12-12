import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const newsroomImageRoot = 'https://www.apple.com/newsroom/images/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/article/'
const newsroomFiles = ['Apple-iPhone-17-Pro-cosmic-orange-250909_inline.jpg.large_2x.jpg', 'Apple-iPhone-17-Pro-color-lineup-250909_inline.jpg.large_2x.jpg']
await mkdir(resolve('.asset-preview/iphone-17pro-source'), { recursive: true })
for (const file of newsroomFiles) {
  const response = await fetch(`${newsroomImageRoot}${file}`)
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
  await writeFile(resolve('.asset-preview/iphone-17pro-source', file), Buffer.from(await response.arrayBuffer()))
}

const pages = [
  'https://www.apple.com/in/shop/buy-iphone/iphone-17-pro',
  'https://www.apple.com/in/shop/buy-iphone/iphone-17-pro-max',
  'https://www.apple.com/in/shop/buy-iphone/iphone-17e',
  'https://www.apple.com/in/shop/buy-iphone/iphone-air'
]
pages.push('https://www.apple.com/in/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/')
for (const url of pages) {
  const response = await fetch(url)
  const html = await response.text()
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1]
  const ids = [...new Set([...html.matchAll(/as-images\.apple\.com\/is\/([a-z0-9-]+)/gi)].map((match) => match[1]))]
  const newsroomImages = [...new Set([...html.matchAll(/https?:[^"'\s<>]+\.(?:jpg|jpeg|png|webp)[^"'\s<>]*/gi)].map((match) => match[0]))]
  console.log(`\n${response.status}\t${title}\t${url}\n${ids.filter((id) => /iphone-17|iphone-air/i.test(id)).join('\n')}\n${newsroomImages.filter((image) => /iphone-17-pro/i.test(image)).slice(0, 30).join('\n')}`)
}
