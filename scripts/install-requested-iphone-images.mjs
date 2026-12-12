import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const images = [
  ...[
    ['cosmicorange', 'cosmic-orange'],
    ['deepblue', 'deep-blue'],
    ['silver', 'silver'],
  ].map(([sourceColor, fileColor]) => ({
    model: 'iphone-17-pro-max', color: fileColor,
    url: `https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/iphone-17-pro-finish-select-202509-6-9inch-${sourceColor}?wid=1200&hei=1200&fmt=png-alpha`,
    crop: { left: 400, top: 350, width: 400, height: 500 },
  })),
]

const duoHtml = (await (await fetch('https://www.apple.com/shop/buy-iphone/iphone-duo')).text()).replaceAll('&amp;', '&')
for (const color of ['star-white', 'night-sky']) {
  const url = duoHtml.match(new RegExp(`https://store\\.storeimages\\.cdn-apple\\.com/[^\"'<> ]*iphone-duo-finish-select-${color}-202609[^\"'<> ]*fmt=png-alpha[^\"'<> ]*`))?.[0]
  if (url) images.push({ model: 'iphone-duo', color, url })
}

for (const { model, color, url } of images) {
  if (!url) continue
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Image download failed (${response.status}): ${model} ${color}`)
  const source = Buffer.from(await response.arrayBuffer())
  const output = resolve(`public/images/iphone/${model}/${color}-back.webp`)
  await mkdir(dirname(output), { recursive: true })
  let image = sharp(source)
  if (images.find((item) => item.model === model && item.color === color)?.crop) {
    image = image.extract(images.find((item) => item.model === model && item.color === color).crop)
  }
  await image.resize(1200, 1200, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90, effort: 6 }).toFile(output)
  console.log(`Added ${output}`)
}
