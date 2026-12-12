const pages = [
  ['air', 'https://www.apple.com/in/shop/buy-mac/macbook-air/13-inch-sky-blue-m5-chip-10-core-cpu-10-core-gpu-16gb-memory-1tb-storage'],
  ['pro', 'https://www.apple.com/in/shop/buy-mac/macbook-pro/14-inch-space-black-standard-display-apple-m6-chip-12-core-cpu-12-core-gpu-16gb-memory-1tb-storage'],
  ['imac', 'https://www.apple.com/in/shop/buy-mac/imac/24-inch-blue-m6-chip-10-core-cpu-10-core-gpu-16gb-memory-256gb-storage-stand'],
  ['mini', 'https://www.apple.com/in/shop/buy-mac/mac-mini/m6-chip-12-core-cpu-12-core-gpu-16gb-memory-256gb-storage'],
  ['studio', 'https://www.apple.com/in/shop/buy-mac/mac-studio/m5-max-chip-18-core-cpu-32-core-gpu-36gb-memory-512gb-storage']
]

for (const [label, url] of pages) {
  const html = await (await fetch(url)).text()
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1]
  const ids = [...new Set([...html.matchAll(/as-images\.apple\.com\/is\/([a-z0-9-]+)/gi)].map((match) => match[1]))]
    .filter((id) => !id.includes('creator-studio'))
  console.log(`\n${label}\t${title}\n${ids.join('\n')}`)
}
