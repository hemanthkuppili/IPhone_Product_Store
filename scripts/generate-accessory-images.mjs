#!/usr/bin/env node
// Generate clean product renders for the 3 generic accessories that have no
// photo anywhere in the project: case, charger, cable.
// Run: node scripts/generate-accessory-images.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const OUT = 'public/images/accessories'

const caseSVG = (tint, ring) => `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint}" stop-opacity="0.95"/><stop offset="1" stop-color="${tint}" stop-opacity="0.55"/></linearGradient></defs>
<ellipse cx="500" cy="880" rx="280" ry="34" fill="#000" opacity="0.10"/>
<rect x="330" y="90" width="340" height="780" rx="58" fill="url(#g)" stroke="#9aa7b4" stroke-opacity="0.5" stroke-width="6"/>
<rect x="352" y="112" width="296" height="736" rx="48" fill="#ffffff" opacity="0.22"/>
<rect x="378" y="138" width="120" height="120" rx="34" fill="#000" opacity="0.10"/>
<circle cx="420" cy="178" r="26" fill="#1f2937" opacity="0.85"/><circle cx="458" cy="218" r="26" fill="#1f2937" opacity="0.85"/>
<circle cx="500" cy="500" r="86" fill="none" stroke="${ring}" stroke-width="20"/>
<circle cx="500" cy="500" r="86" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="20" stroke-dasharray="4 14"/>
<rect x="690" y="250" width="14" height="120" rx="7" fill="#6b7280"/>
<rect x="690" y="400" width="14" height="80" rx="7" fill="#6b7280"/>
</svg>`

const chargerSVG = () => `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e7eaee"/></linearGradient></defs>
<ellipse cx="500" cy="815" rx="250" ry="30" fill="#000" opacity="0.10"/>
<g fill="#c7ccd3"><rect x="340" y="180" width="34" height="150" rx="10"/><rect x="626" y="180" width="34" height="150" rx="10"/></g>
<rect x="280" y="300" width="440" height="440" rx="72" fill="url(#g)" stroke="#c3c9d1" stroke-width="5"/>
<rect x="300" y="322" width="400" height="396" rx="58" fill="#ffffff" opacity="0.55"/>
<rect x="430" y="330" width="140" height="44" rx="22" fill="#111827"/>
<text x="500" y="540" font-family="Arial,sans-serif" font-size="64" font-weight="bold" fill="#111827" text-anchor="middle">30W</text>
<text x="500" y="590" font-family="Arial,sans-serif" font-size="30" fill="#6b7280" text-anchor="middle">USB-C FAST CHARGE</text>
<rect x="400" y="745" width="200" height="28" rx="14" fill="#d1d5db"/>
</svg>`

const cableSVG = (color) => `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>
<ellipse cx="500" cy="855" rx="330" ry="36" fill="#000" opacity="0.10"/>
<path d="M500 500 m-250 0 a250 250 0 1 1 500 0 a250 250 0 1 1 -500 0" fill="none" stroke="url(#g)" stroke-width="56" stroke-linecap="round"/>
<path d="M500 500 m-250 0 a250 250 0 1 1 500 0 a250 250 0 1 1 -500 0" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="56" stroke-dasharray="3 22"/>
<g transform="rotate(-90 500 500)"><rect x="628" y="462" width="150" height="76" rx="28" fill="#d7dce2"/><rect x="742" y="476" width="92" height="48" rx="22" fill="#9aa4b1"/></g>
<g><rect x="222" y="462" width="150" height="76" rx="28" fill="#d7dce2"/><rect x="166" y="476" width="92" height="48" rx="22" fill="#9aa4b1"/></g>
</svg>`

const jobs = [
  ['case/clear-back.webp', caseSVG('#dfe9f2', '#8fb3d9')],
  ['case/smoke-back.webp', caseSVG('#4b5563', '#9ca3af')],
  ['charger/white-back.webp', chargerSVG()],
  ['cable/blue-back.webp', cableSVG('#3b6ef5')],
  ['cable/black-back.webp', cableSVG('#26272a')],
]

for (const [rel, svg] of jobs) {
  const out = path.join(OUT, rel)
  await mkdir(path.dirname(out), { recursive: true })
  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(out)
  const meta = await sharp(out).metadata()
  console.log(`${rel}  ${meta.width}x${meta.height}`)
}
console.log('Done: accessory renders generated.')
