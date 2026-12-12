import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = process.cwd()
const assets = [
  // Apple’s iPhone 18 Pro product viewer exposes a real finish-specific render.
  ...[
    ['black', 'color_black__dseo2tvypuc2_large_2x.jpg'],
    ['silver', 'color_silver__c0oudn0fzw4m_large_2x.jpg'],
    ['glacier', 'color_glacier__fkxlpbz0ruy6_large_2x.jpg'],
    ['burgundy', 'color_burgundy__f95it7a6dnyq_large_2x.jpg']
  ].map(([finish, file]) => ({
    path: `/v/iphone-18-pro/e/images/overview/product-viewer/${file}`,
    output: `public/images/iphones/iphone-18-pro-${finish}-camera.webp`,
    source: 'Apple iPhone 18 Pro product viewer'
  })),
  { url: 'https://www.apple.com/newsroom/images/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/article/Apple-iPhone-18-Pro-color-lineup-260909_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-18-pro-burgundy-back.webp', source: 'Apple iPhone 18 Pro press photography' },
  { url: 'https://www.apple.com/newsroom/images/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/article/Apple-iPhone-18-Pro-color-lineup-260909_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-18-pro-max-burgundy-back.webp', source: 'Apple iPhone 18 Pro Max press photography' },
  { path: '/in/iphone-17/images/overview/welcome/hero_startframe__fslo8k8lane6_xlarge.jpg', output: 'public/images/iphones/iphone-17-mist-blue-back.webp', source: 'Apple iPhone 17 product page' },
  { url: 'https://www.apple.com/newsroom/images/2026/03/apple-introduces-iphone-17e/geo/Apple-iPhone-17e-family-lineup-ROW-260302_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-17e-black-back.webp', source: 'Apple iPhone 17e press photography' },
  { path: '/v/iphone-air/i/images/overview/welcome/hero__c8vidxwr9imq_xlarge.jpg', output: 'public/images/iphones/iphone-air-sky-blue-back.webp', source: 'Apple iPhone Air product page' },
  { url: 'https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-colors-260909_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-duo-star-white-back.webp', source: 'Apple iPhone Duo press photography' },
  { url: 'https://www.apple.com/newsroom/images/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/article/Apple-iPhone-17-Pro-color-lineup-250909_inline.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-17-pro-deep-blue-back.webp', source: 'Apple iPhone 17 Pro and Pro Max press photography' },
  { url: 'https://www.apple.com/newsroom/images/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/article/Apple-iPhone-17-Pro-color-lineup-250909_inline.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-17-pro-max-cosmic-orange-back.webp', source: 'Apple iPhone 17 Pro and Pro Max press photography' },
  { url: 'https://www.apple.com/newsroom/images/2024/09/apple-debuts-iphone-16-pro-and-iphone-16-pro-max/article/Apple-iPhone-16-Pro-finish-lineup-240909_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-16-pro-max-desert-titanium-back.webp', source: 'Apple iPhone 16 Pro and Pro Max press photography' },
  { url: 'https://www.apple.com/newsroom/images/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/article/geo/Apple-iPhone-16-finish-lineup-geo-240909_big.jpg.large_2x.jpg', output: 'public/images/iphones/iphone-16-ultramarine-back.webp', source: 'Apple iPhone 16 press photography' },
  { path: '/v/ipad-mini/a/images/overview/media-hero/hero_startframe__ck0movyphdzm_xlarge.png', output: 'public/images/ipad/ipad-mini-a20-pro-purple-back.webp', source: 'Apple iPad mini product page' },
  { path: '/v/ipad-air/ah/images/overview/hero/hero_endframe__6gl84bccyaqi_large.png', output: 'public/images/ipad/ipad-air-m4-blue-back.webp', source: 'Apple iPad Air product page' },
  { path: '/v/ipad-pro/aw/images/overview/hero/hero_endframe__du5kcy4qnxkm_large.jpg', output: 'public/images/ipad/ipad-pro-m5-silver-back.webp', source: 'Apple iPad Pro product page' },
  { path: '/v/macbook-neo/c/images/overview/welcome/hero_endframe__c62q483im5si_xlarge.jpg', output: 'public/images/mac/macbook-neo-silver-back.webp', source: 'Apple MacBook Neo product page' },
  { path: '/v/macbook-air/z/images/overview/hero/hero_endframe__c67cz35iy9me_large.png', output: 'public/images/mac/macbook-air-m5-sky-blue-back.webp', source: 'Apple MacBook Air product page' },
  { url: 'https://www.apple.com/v/macbook-pro/a/images/meta/mbp_splitter__c9bpyxdvy6eu_og.png?202611110539', output: 'public/images/mac/macbook-pro-space-black-back.webp', source: 'Apple MacBook Pro product page' },
  ...[
    ['midnight', 'airpods_max_black__x3byrd2venmu_large_2x.png'],
    ['starlight', 'airpods_max_stardust__l9lr6719rmaa_large_2x.png'],
    ['blue', 'airpods_max_blue__fsfaleh1smuu_large_2x.png'],
    ['purple', 'airpods_max_purple__d9y3g3n7cnyq_large_2x.png'],
    ['orange', 'airpods_max_orange__gln3ifz5o9ei_large_2x.png']
  ].map(([finish, file]) => ({
    path: `/v/airpods/ag/images/overview/${file}`,
    output: `public/images/headphones/airpods-max-2-${finish}-back.webp`,
    source: 'Apple AirPods Max 2 product image'
  }))
]

const download = async (asset) => {
  const url = asset.url || new URL(asset.path, 'https://www.apple.com').href
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 NEXORA demo asset setup' } })
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  const output = path.join(root, asset.output)
  await fs.mkdir(path.dirname(output), { recursive: true })
  await sharp(bytes).rotate().webp({ quality: 88, effort: 5 }).toFile(output)
  const metadata = await sharp(output).metadata()
  console.log(`${asset.output} · ${metadata.width}x${metadata.height} · ${asset.source}`)
}

for (const asset of assets) {
  try {
    await download(asset)
  } catch (error) {
    console.warn(`Could not download ${asset.output}: ${error.message}`)
  }
}
