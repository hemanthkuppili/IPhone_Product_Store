// Store catalogue with model information, example inventory and customer feedback.
import { STORE_CONFIG } from '../config/storeConfig.js'
import { catalogueImages, catalogueImageColors, catalogueColorImages, catalogueFrontImage } from './productImages.js'

export { catalogueImages, catalogueImageColors, catalogueColorImages, catalogueFrontImage }

const c = (name, hex) => ({ name, hex })
const s = (...list) => list.map(([size, extra]) => ({ size, extra }))

const phone = (o) => ({
  type: 'phone',
  image: '',
  condition: 'New',
  featured: false,
  enabled: true,
  warranty: STORE_CONFIG.defaultWarranty,
  whatsInBox: ['iPhone with iOS', 'USB-C Charge Cable (1 m)', 'Quick Start Documentation'],
  ...o
})

export const seedProducts = [
  phone({
    id: 'p17pm',
    name: 'iPhone 17 Pro Max',
    category: 'Pro Series',
    price: 149900,
    originalPrice: 159900,
    stock: 14,
    lenses: 3,
    rating: 4.9,
    popularity: 98,
    released: '2025-09',
    featured: true,
    image: catalogueImages.p17pm,
    imageColor: catalogueImageColors.p17pm,
    colors: [c('Cosmic Orange', '#d8702f'), c('Deep Blue', '#2d3a5e'), c('Silver', '#d9dbdf')],
    storage: s(['256 GB', 0], ['512 GB', 20000], ['1 TB', 40000], ['2 TB', 80000]),
    description: 'The largest Pro model, engineered for extended battery endurance, triple 48 MP telephoto optics, and demanding pro workflows.',
    specs: {
      display: '6.9-inch Super Retina XDR OLED, up to 120 Hz ProMotion',
      chip: 'A19 Pro with 6-core GPU & Neural Engine',
      camera: 'Triple 48 MP Pro Fusion system with 5x Telephoto',
      battery: 'Up to 37 hours video playback',
      os: 'iOS 26',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, USB-C (USB 3)',
      weight: '233 g',
      dimensions: '163.4 × 78.0 × 8.75 mm'
    }
  }),
  phone({
    id: 'p17p',
    name: 'iPhone 17 Pro',
    category: 'Pro Series',
    price: 134900,
    originalPrice: 139900,
    stock: 18,
    lenses: 3,
    rating: 4.8,
    popularity: 94,
    released: '2025-09',
    featured: true,
    image: catalogueImages.p17p,
    imageColor: catalogueImageColors.p17p,
    colors: [c('Deep Blue', '#2d3a5e'), c('Cosmic Orange', '#d8702f'), c('Silver', '#d9dbdf')],
    storage: s(['256 GB', 0], ['512 GB', 20000], ['1 TB', 40000]),
    description: 'Pro-grade cameras, titanium-grade precision, and flagship performance in a comfortable one-handed size.',
    specs: {
      display: '6.3-inch Super Retina XDR OLED, up to 120 Hz ProMotion',
      chip: 'A19 Pro with 6-core GPU',
      camera: 'Triple 48 MP Pro Fusion system',
      battery: 'Up to 31 hours video playback',
      os: 'iOS 26',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, USB-C (USB 3)',
      weight: '206 g',
      dimensions: '150.0 × 71.9 × 8.75 mm'
    }
  }),
  phone({
    id: 'p17',
    name: 'iPhone 17',
    category: 'Standard Series',
    price: 99900,
    originalPrice: 99900,
    stock: 20,
    lenses: 2,
    rating: 4.7,
    popularity: 95,
    released: '2025-09',
    featured: true,
    image: catalogueImages.p17,
    imageColor: catalogueImageColors.p17,
    colors: [c('Mist Blue', '#9db4d3'), c('Sage', '#aab894'), c('Lavender', '#c3b6dc'), c('White', '#eceef0'), c('Black', '#26272a')],
    storage: s(['256 GB', 0], ['512 GB', 20000]),
    description: 'A bright, smooth 120 Hz display and capable dual 48 MP camera system built for effortless everyday photography.',
    specs: {
      display: '6.3-inch OLED, up to 120 Hz',
      chip: 'A19 chip',
      camera: 'Dual 48 MP Fusion rear system',
      battery: 'Up to 30 hours video playback',
      os: 'iOS 26',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, USB-C',
      weight: '177 g',
      dimensions: '149.6 × 71.5 × 7.95 mm'
    }
  }),
  phone({
    id: 'air',
    name: 'iPhone Air',
    category: 'Standard Series',
    price: 149900,
    originalPrice: 149900,
    stock: 4,
    lenses: 1,
    rating: 4.6,
    popularity: 83,
    released: '2025-09',
    featured: true,
    image: catalogueImages.air,
    imageColor: catalogueImageColors.air,
    colors: [c('Sky Blue', '#bcd3e8'), c('Light Gold', '#e6d8b8'), c('Cloud White', '#f0f0ee'), c('Space Black', '#202124')],
    storage: s(['256 GB', 0], ['512 GB', 20000], ['1 TB', 40000]),
    description: 'An ultra-thin 5.64 mm silhouette crafted for featherweight portability without compromising screen real estate.',
    specs: {
      display: '6.5-inch OLED, up to 120 Hz',
      chip: 'A19 Pro chip',
      camera: 'Single 48 MP Fusion rear camera',
      battery: 'Up to 27 hours video playback',
      os: 'iOS 26',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, USB-C',
      weight: '165 g',
      dimensions: '156.2 × 74.7 × 5.64 mm'
    }
  }),
  phone({
    id: 'p16pm',
    name: 'iPhone 16 Pro Max',
    category: 'Previous Generations',
    price: 129900,
    originalPrice: 144900,
    stock: 7,
    lenses: 3,
    rating: 4.8,
    popularity: 89,
    released: '2024-09',
    featured: true,
    image: catalogueImages.p16pm,
    imageColor: catalogueImageColors.p16pm,
    colors: [c('Desert Titanium', '#bfa48f'), c('Natural Titanium', '#b4ada3'), c('White Titanium', '#e4e2de'), c('Black Titanium', '#3a3b3d')],
    storage: s(['256 GB', 0], ['512 GB', 20000], ['1 TB', 40000]),
    description: 'Grade 5 titanium powerhouse with 4K 120 fps Dolby Vision video and a massive 6.9-inch canvas.',
    specs: {
      display: '6.9-inch Super Retina XDR OLED, up to 120 Hz',
      chip: 'A18 Pro',
      camera: '48 MP Main + 48 MP Ultra Wide + 12 MP 5x Telephoto',
      battery: 'Up to 33 hours video playback',
      os: 'iOS 18 (upgradable)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, USB-C',
      weight: '227 g',
      dimensions: '163.0 × 77.6 × 8.25 mm'
    }
  }),
  phone({
    id: 'p16',
    name: 'iPhone 16',
    category: 'Previous Generations',
    price: 89900,
    originalPrice: 89900,
    stock: 12,
    lenses: 2,
    rating: 4.6,
    popularity: 91,
    released: '2024-09',
    featured: true,
    image: catalogueImages.p16,
    imageColor: catalogueImageColors.p16,
    colors: [c('Ultramarine', '#7d8fe0'), c('Teal', '#7fb8b2'), c('Pink', '#eeb2c8'), c('White', '#eceef0'), c('Black', '#303236')],
    storage: s(['128 GB', 0], ['256 GB', 10000], ['512 GB', 30000]),
    description: 'Vibrant colour-infused glass back, Action button, and A18 performance at an approachable price.',
    specs: {
      display: '6.1-inch Super Retina XDR OLED, 60 Hz',
      chip: 'A18',
      camera: '48 MP Fusion + 12 MP Ultra Wide',
      battery: 'Up to 22 hours video playback',
      os: 'iOS 18 (upgradable)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, USB-C',
      weight: '170 g',
      dimensions: '147.6 × 71.6 × 7.80 mm'
    }
  }),
  // Current Apple India catalogue additions. Sample ratings and stock remain demo values.
  ...[
    ['iphone-17e', 'iPhone 17e', 79900, 'Value Series', '2026-03', [c('Black', '#292a2d'), c('White', '#e9e9e7'), c('Soft Pink', '#e6bec5')], ['128 GB', '256 GB', '512 GB'], { display: '6.1-inch Super Retina XDR OLED', chip: 'A19', camera: '48 MP Fusion; 2x optical-quality Telephoto', battery: 'Up to 26 hours video playback', weight: '170 g', dimensions: '146.7 × 71.5 × 7.80 mm' }],
    ['iphone-18-pro', 'iPhone 18 Pro', 164900, 'Pro Series', '2026-09', [c('Burgundy', '#702b3b'), c('Black', '#292a2d'), c('Silver', '#d9dbdf'), c('Glacier', '#a8c8e3')], ['256 GB', '512 GB', '1 TB', '2 TB'], { display: '6.3-inch Super Retina XDR OLED, ProMotion up to 120 Hz', chip: 'A20 Pro', camera: '48 MP Pro Fusion camera system', battery: 'Up to 34 hours video playback', weight: '211 g', dimensions: '150.0 × 71.9 × 8.75 mm' }],
    ['iphone-18-pro-max', 'iPhone 18 Pro Max', 179900, 'Pro Series', '2026-09', [c('Burgundy', '#702b3b'), c('Black', '#292a2d'), c('Silver', '#d9dbdf'), c('Glacier', '#a8c8e3')], ['256 GB', '512 GB', '1 TB', '2 TB'], { display: '6.9-inch Super Retina XDR OLED, ProMotion up to 120 Hz', chip: 'A20 Pro', camera: '48 MP Pro Fusion camera system', battery: 'Up to 43 hours video playback', weight: '249 g', dimensions: '163.4 × 78.0 × 8.75 mm' }],
    ['iphone-duo', 'iPhone Duo', 299900, 'Foldable Series', '2026-09', [c('Star White', '#ece9e5'), c('Night Sky', '#283247')], ['512 GB', '1 TB'], { display: '5.4-inch outer and 7.6-inch inner Super Retina XDR displays', chip: 'A20 Pro', camera: 'Advanced camera system; specifications to be confirmed', battery: 'Dual-battery architecture; runtime to be confirmed', weight: 'To be confirmed', dimensions: 'To be confirmed' }]
  ].map(([id, name, price, category, released, colors, capacities, specs], i) => phone({
    id, name, price,
    pricePending: false,
    stock: 8,
    category, released, rating: 4.8, popularity: 95 - i,
    originalPrice: price + 10000, featured: true, image: catalogueImages[id] || '', imageColor: colors[0]?.name,
    colors, storage: s(...capacities.map((capacity, idx) => [capacity, idx * 10000])),
    description: `${name} — Experience the latest innovation at NEXORA.`, specs
  })),
  ...[
    ['iphone-15', 'iPhone 15', 79900, [c('Black', '#292a2d'), c('Blue', '#9ab8d6'), c('Green', '#c4d4c0'), c('Yellow', '#eadb9c'), c('Pink', '#e5b9c5')], ['128 GB', '256 GB', '512 GB']],
    ['iphone-15-plus', 'iPhone 15 Plus', 89900, [c('Black', '#292a2d'), c('Blue', '#9ab8d6'), c('Green', '#c4d4c0'), c('Yellow', '#eadb9c'), c('Pink', '#e5b9c5')], ['128 GB', '256 GB', '512 GB']],
    ['iphone-15-pro', 'iPhone 15 Pro', 134900, [c('Black Titanium', '#454448'), c('White Titanium', '#d9d8d5'), c('Blue Titanium', '#4f617a'), c('Natural Titanium', '#b7aa96')], ['128 GB', '256 GB', '512 GB', '1 TB']],
    ['iphone-15-pro-max', 'iPhone 15 Pro Max', 159900, [c('Black Titanium', '#454448'), c('White Titanium', '#d9d8d5'), c('Blue Titanium', '#4f617a'), c('Natural Titanium', '#b7aa96')], ['256 GB', '512 GB', '1 TB']]
  ].map(([id, name, price, colors, capacities], i) => phone({
    id, name, price, pricePending: false, originalPrice: price + 5000, stock: 10,
    category: 'Previous Generations', released: '2023-09', rating: 4.8, popularity: 62 - i,
    featured: false, image: catalogueImages[id] || '', imageColor: colors[0]?.name, colors,
    storage: s(...capacities.map((capacity, idx) => [capacity, idx * 10000])),
    description: `${name}. A powerful choice from the previous generation.`,
    specs: { display: 'Retina XDR display', chip: 'A16/A17 chip', camera: 'Advanced camera system' },
    whatsInBox: ['iPhone with iOS', 'USB-C Charge Cable (1 m)']
  })),
  ...[
    ['ipad-a16', 'iPad (A16)', 49900, 'iPad', 'A16', '11-inch Liquid Retina display', [c('Blue', '#91b6e8'), c('Pink', '#e8b5c2'), c('Yellow', '#f2d270'), c('Silver', '#d5d7d8')]],
    ['ipad-mini-a20-pro', 'iPad mini (A20 Pro)', 82900, 'iPad', 'A20 Pro', '8.5-inch Super Retina XDR display', [c('Starlight', '#e4ddce'), c('Midnight', '#343b46')]],
    ['ipad-air-m4', 'iPad Air (M4)', 89900, 'iPad', 'M4', '11-inch or 13-inch Liquid Retina display', [c('Space Gray', '#62656b'), c('Blue', '#8eafd6'), c('Purple', '#9d8eb4'), c('Starlight', '#e4ddce')]],
    ['ipad-pro-m5', 'iPad Pro (M5)', 139900, 'iPad', 'M5', '11-inch or 13-inch Ultra Retina XDR display', [c('Silver', '#d9dbdf'), c('Space Black', '#34363a')]]
  ].map(([id, name, price, category, chip, display, colors], i) => ({
    id, name, price, originalPrice: price + 5000, stock: 8, category, type: 'tablet', kind: 'tablet',
    condition: 'New', featured: i === 3, enabled: true, warranty: STORE_CONFIG.defaultWarranty,
    released: '2026-03', rating: 4.8, popularity: 90 - i, image: catalogueImages[id] || '', imageColor: colors[0]?.name,
    colors, storage: s(['128 GB', 0], ['256 GB', 10000], ['512 GB', 30000]),
    description: `${name}. Versatile performance for work and play.`,
    specs: { display, chip, camera: '12 MP Wide camera', battery: 'Up to 10 hours', os: 'iPadOS', weight: 'Approx 450g', dimensions: 'To be confirmed' }
  })),
  ...[
    ['macbook-neo', 'MacBook Neo', 79900, 'A18 Pro', '13.0-inch Liquid Retina display', [c('Silver', '#d9dbdf'), c('Blush', '#e7bec5'), c('Citrus', '#dce49a'), c('Indigo', '#434977')]],
    ['macbook-air-m5', 'MacBook Air (M5)', 149900, 'M5', '13.6-inch or 15.3-inch Liquid Retina display', [c('Sky Blue', '#9ab9d8'), c('Silver', '#d9dbdf'), c('Starlight', '#e4ddce'), c('Midnight', '#30333a')]],
    ['macbook-pro', 'MacBook Pro', 239900, 'M5 Pro / M5 Max', '14-inch or 16-inch Liquid Retina XDR display', [c('Space Black', '#34363a'), c('Silver', '#d9dbdf')]]
  ].map(([id, name, price, chip, display, colors], i) => ({
    id, name, price, originalPrice: price + 20000, stock: 6, category: 'Mac laptops', type: 'laptop', kind: 'laptop',
    condition: 'New', featured: i === 0, enabled: true, warranty: STORE_CONFIG.defaultWarranty,
    released: '2026-03', rating: 4.8, popularity: 88 - i, image: catalogueImages[id] || '', imageColor: colors[0]?.name,
    colors, storage: s(['256 GB', 0], ['512 GB', 20000], ['1 TB', 40000]),
    description: `${name}. Extreme power for demanding professional workflows.`,
    specs: { display, chip, camera: '1080p FaceTime HD', battery: 'Up to 18 hours', os: 'macOS', weight: 'To be confirmed', dimensions: 'To be confirmed' }
  })),
  ...[
    ['imac', 'iMac', 174900, 'M6', '24-inch Retina display', [c('Blue', '#8eafd6'), c('Green', '#a8c6a5'), c('Pink', '#e8b5c2'), c('Silver', '#d9dbdf')]],
    ['mac-mini', 'Mac mini', 99900, 'M6', 'Compact desktop system', [c('Silver', '#d9dbdf')]],
    ['mac-studio', 'Mac Studio', 279900, 'M5 Max', 'Professional desktop system', [c('Silver', '#d9dbdf')]]
  ].map(([id, name, price, chip, display, colors], i) => ({
    id, name, price, pricePending: false, originalPrice: price + 15000, stock: 5, category: 'Mac desktops', type: 'desktop', kind: 'desktop',
    condition: 'New', featured: false, enabled: true, warranty: STORE_CONFIG.defaultWarranty,
    released: '2026-09', rating: 4.9, popularity: 70 - i, image: catalogueImages[id] || '', imageColor: colors[0]?.name, colors, storage: s(['512 GB', 0], ['1 TB', 20000], ['2 TB', 60000]),
    description: `${name}. A masterpiece of performance and design.`,
    specs: { display, chip, camera: 'N/A', battery: 'Not applicable', os: 'macOS', weight: 'To be confirmed', dimensions: 'To be confirmed' }
  })),
  ...[
    ['case', 'Clear Magnetic Case for iPhone 17', 5900, 5900, 20, 'case', 'Clear protective case with magnetic charging support. Model fit is iPhone 17.', [c('Clear', '#cfd8e3')]],
    ['charger', '20W USB-C Power Adapter', 2190, 2190, 20, 'charger', 'Compact USB-C power adapter for everyday charging. Cable sold separately.', [c('White', '#eceef0')]],
    ['buds', 'Nexora Wireless Buds', 8999, 10999, 16, 'headphones', 'Lightweight active-noise-cancelling wireless earbuds with pocket charging case.', [c('Black', '#26272a'), c('White', '#eceef0')]],
    ['cable', '60W Braided USB-C Cable (1m)', 2190, 2190, 3, 'cable', 'Woven 1-metre USB-C cable for charging and data transfer.', [c('White', '#eceef0')]],
    ['airpods-max-2', 'AirPods Max 2', 74900, 74900, 8, 'headphones', 'Over-ear Apple headphones with Active Noise Cancellation, Adaptive Audio, and USB-C lossless audio.', [c('Midnight', '#34363c'), c('Starlight', '#e6ddcd'), c('Blue', '#9bb5d2'), c('Purple', '#a696c1'), c('Orange', '#e6a47c')]],
    ['airpods-4', 'AirPods 4', 12900, 12900, 15, 'headphones', 'Open-ear Apple earbuds with a refined fit and spatial listening.', [c('White', '#eceef0')]],
    ['airpods-pro-3', 'AirPods Pro 3', 27900, 27900, 12, 'headphones', 'Premium in-ear Apple earbuds with noise cancellation.', [c('White', '#eceef0')]],
    ['airpods-5', 'AirPods 5', 14900, 14900, 0, 'headphones', 'Spatial audio experience with a compact charging case.', [c('White', '#eceef0')]]
  ].map(([id, name, price, originalPrice, stock, kind, description, colors]) => ({
    id,
    name,
    price,
    originalPrice,
    stock,
    kind,
    description,
    colors,
    pricePending: false,
    type: 'accessory',
    category: kind === 'headphones' ? 'Headphones' : 'Accessories',
    condition: 'New',
    featured: id === 'buds' || id === 'airpods-max-2',
    enabled: true,
    warranty: '6 Months Accessory Warranty',
    whatsInBox: [name, 'Product Documentation'],
    storage: [],
    rating: 4.5,
    popularity: 68,
    released: id === 'airpods-max-2' ? '2026-03' : '2025-01',
    image: catalogueImages[id] || '',
    specs: {}
  }))
]

export const seedCategories = ['Pro Series', 'Standard Series', 'Previous Generations', 'Value Series', 'Foldable Series', 'iPad', 'Mac laptops', 'Mac desktops', 'Headphones', 'Accessories']

export const seedCustomers = [
  { id: 'c1', name: 'Demo Customer', email: 'demo@nexora.test', phone: '9000000001', city: 'Chennai', blocked: false, registeredAt: '2026-01-01' },
  { id: 'c2', name: 'Ananya Rao', email: 'ananya.rao@example.com', phone: '9845011223', city: 'Bengaluru', blocked: false, registeredAt: '2026-02-14' },
  { id: 'c3', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '9820044556', city: 'Mumbai', blocked: false, registeredAt: '2026-03-09' },
  { id: 'c4', name: 'Kavya Nair', email: 'kavya.nair@example.com', phone: '9811077889', city: 'Delhi', blocked: false, registeredAt: '2026-04-21' }
]

const order = (n, customerId, date, status, id, qty, payment = 'UPI (Demo Simulation)') => {
  const p = seedProducts.find((x) => x.id === id)
  const total = p.price * qty
  return {
    id: 'NX-' + (1000 + n),
    invoiceNo: `INV-2026-${1000 + n}`,
    transactionId: payment.includes('Cash') ? '' : `DEMO-TXN-88${1000 + n}`,
    customerId,
    date,
    status,
    customer: seedCustomers.find((x) => x.id === customerId).name,
    email: seedCustomers.find((x) => x.id === customerId).email,
    phone: seedCustomers.find((x) => x.id === customerId).phone,
    address: `12 Horizon Park, ${seedCustomers.find((x) => x.id === customerId).city} 560001`,
    payment,
    deliveryPartner: status === 'Shipped' || status === 'Delivered' ? 'BlueDart Air Express (Demo)' : '',
    items: [{
      id,
      name: p.name,
      color: p.colors[0].name,
      storage: p.storage[0]?.size || '',
      qty,
      price: p.price,
      image: p.image
    }],
    subtotal: total,
    discount: 0,
    deliveryFee: 0,
    tax: Math.round((total * 18) / 118),
    total,
    timeline: [{ status, at: `${date}T10:30:00.000Z` }]
  }
}

export const seedOrders = [
  order(9, 'c1', '2026-12-02', 'Processing', 'buds', 1),
  order(8, 'c2', '2026-11-21', 'Shipped', 'p17pm', 1, 'Credit / Debit Card (Demo Simulation)'),
  order(7, 'c3', '2026-11-04', 'Delivered', 'p17', 2),
  order(6, 'c4', '2026-10-18', 'Delivered', 'p17p', 1, 'Net Banking (Demo Simulation)'),
  order(5, 'c1', '2026-10-05', 'Delivered', 'case', 2),
  order(4, 'c2', '2026-09-26', 'Delivered', 'p17', 1),
  order(3, 'c3', '2026-09-09', 'Cancelled', 'air', 1),
  order(2, 'c4', '2026-08-14', 'Delivered', 'p16', 2),
  order(1, 'c1', '2026-07-22', 'Delivered', 'p16pm', 1)
]

export const seedReviews = [
  { id: 1, productId: 'p17pm', name: 'Maya R.', text: 'The 6.9-inch display makes reading and travel photos feel remarkable. Cosmic Orange looks striking in person.', rating: 5, visible: true },
  { id: 2, productId: 'p17pm', name: 'Arjun K.', text: 'Effortlessly fast and polished. Having 512 GB gives plenty of room for 4K video shoots.', rating: 5, visible: true },
  { id: 3, productId: 'p17p', name: 'Nina S.', text: 'Ideal balance of a pocket-friendly size and a flagship triple camera. Deep Blue is my favorite finish.', rating: 5, visible: true },
  { id: 4, productId: 'p17p', name: 'Dev P.', text: 'ProMotion feels buttery smooth and low-light portraits come out crisp.', rating: 4, visible: true },
  { id: 5, productId: 'p17', name: 'Leah M.', text: 'Smooth everyday performance and a bright 120 Hz screen. Mist Blue gives it a clean, modern look.', rating: 5, visible: true },
  { id: 6, productId: 'p17', name: 'Rohan D.', text: 'A dependable all-round iPhone with a camera that makes casual photos look great.', rating: 4, visible: true },
  { id: 7, productId: 'air', name: 'Isha T.', text: 'Surprisingly featherlight in hand, with a spacious display without feeling bulky.', rating: 5, visible: true },
  { id: 8, productId: 'p16pm', name: 'Sam W.', text: 'Still feels like an ultra-capable flagship. Great value with the current discount.', rating: 4, visible: true },
  { id: 9, productId: 'p16', name: 'Aarav N.', text: 'Familiar, snappy, and reliable battery life through a full workday.', rating: 4, visible: true }
]

export const seedPromos = [
  { code: 'NEXORA5', type: 'percent', percent: 5, amount: 0, minOrder: 0, maxDiscount: 10000, expiry: '2027-12-31', usageLimit: 100, usedCount: 3, active: true },
  { code: 'IPHONE10', type: 'percent', percent: 10, amount: 0, minOrder: 75000, maxDiscount: 15000, expiry: '2027-06-30', usageLimit: 50, usedCount: 1, active: true },
  { code: 'FLAT3000', type: 'flat', percent: 0, amount: 3000, minOrder: 50000, maxDiscount: 3000, expiry: '2027-12-31', usageLimit: 40, usedCount: 0, active: true }
]

export const seedImeiRecords = [
  { id: 'imei-demo-1', imei: 'DEMO-IMEI-35901701', productId: 'p17pm', productName: 'iPhone 17 Pro Max', storage: '256 GB', status: 'In stock', orderId: '', fictionalNote: 'Fictional demo identifier', updatedAt: '2026-12-01T09:00:00.000Z' },
  { id: 'imei-demo-2', imei: 'DEMO-IMEI-35901702', productId: 'p17pm', productName: 'iPhone 17 Pro Max', storage: '512 GB', status: 'Sold', orderId: 'NX-1008', fictionalNote: 'Fictional demo identifier', updatedAt: '2026-11-21T11:30:00.000Z' },
  { id: 'imei-demo-3', imei: 'DEMO-IMEI-35901703', productId: 'p17p', productName: 'iPhone 17 Pro', storage: '256 GB', status: 'In stock', orderId: '', fictionalNote: 'Fictional demo identifier', updatedAt: '2026-12-02T10:15:00.000Z' },
  { id: 'imei-demo-4', imei: 'DEMO-IMEI-35901704', productId: 'p17', productName: 'iPhone 17', storage: '256 GB', status: 'In stock', orderId: '', fictionalNote: 'Fictional demo identifier', updatedAt: '2026-12-03T12:00:00.000Z' },
  { id: 'imei-demo-5', imei: 'DEMO-IMEI-35901605', productId: 'p16pm', productName: 'iPhone 16 Pro Max', storage: '256 GB', status: 'Sold', orderId: 'NX-1001', fictionalNote: 'Fictional demo identifier', updatedAt: '2026-07-22T14:00:00.000Z' }
]

export const seedEmployees = [
  { id: 'emp-1', name: 'Vikram Sethi', email: 'vikram@nexora-demo.example', phone: '9800001101', role: 'Store manager', responsibilities: 'Store operations & escalated returns', active: true, addedAt: '2026-01-10T09:00:00.000Z' },
  { id: 'emp-2', name: 'Meera Krishnan', email: 'meera@nexora-demo.example', phone: '9800001102', role: 'Inventory manager', responsibilities: 'Stock replenishment & demo IMEI register', active: true, addedAt: '2026-01-15T09:00:00.000Z' },
  { id: 'emp-3', name: 'Kabir Sharma', email: 'kabir@nexora-demo.example', phone: '9800001103', role: 'Sales associate', responsibilities: 'Customer walkthroughs & order packing', active: true, addedAt: '2026-02-01T09:00:00.000Z' }
]

export const seedSettings = {
  brandName: STORE_CONFIG.brandName,
  tagline: STORE_CONFIG.tagline,
  supportEmail: STORE_CONFIG.supportEmail,
  supportPhone: STORE_CONFIG.supportPhone,
  storeAddress: STORE_CONFIG.storeAddress,
  currency: 'INR',
  deliveryFee: STORE_CONFIG.deliveryFee,
  freeDeliveryThreshold: STORE_CONFIG.freeDeliveryThreshold,
  lowStock: STORE_CONFIG.lowStockThreshold,
  gstRate: STORE_CONFIG.gstRate,
  returnWindowDays: STORE_CONFIG.returnWindowDays,
  warrantyInfo: STORE_CONFIG.defaultWarranty,
  serviceablePins: STORE_CONFIG.serviceablePins.join(', ')
}
