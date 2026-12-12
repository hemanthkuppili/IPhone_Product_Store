import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ProductVisual from '../../components/ProductVisual.jsx'
import { MAX_PRODUCT_STOCK, useStore } from '../../context/StoreContext.jsx'
import { calcDiscountPercent } from '../../utils/format.js'

const palette = [
  ['Black', '#26272a'],
  ['White', '#eceef0'],
  ['Silver', '#d9dbdf'],
  ['Blue', '#3b6ef5'],
  ['Deep Blue', '#2d3a5e'],
  ['Cosmic Orange', '#d8702f'],
  ['Pink', '#eeb2c8'],
  ['Sage', '#aab894'],
  ['Lavender', '#c3b6dc'],
  ['Gold', '#e6d8b8']
].map(([name, hex]) => ({ name, hex }))

const sizes = [
  ['128 GB', 0],
  ['256 GB', 10000],
  ['512 GB', 30000],
  ['1 TB', 50000],
  ['2 TB', 80000]
].map(([size, extra]) => ({ size, extra }))

const blank = () => ({
  id: 'n' + Date.now(),
  name: '',
  category: 'Standard Series',
  condition: 'New',
  type: 'phone',
  price: '',
  originalPrice: '',
  stock: 10,
  lenses: 2,
  rating: 4.6,
  popularity: 75,
  featured: false,
  enabled: true,
  warranty: '1 Year Limited Demo Warranty',
  released: new Date().toISOString().slice(0, 7),
  image: '',
  description: '',
  colors: [palette[0]],
  storage: [sizes[0]],
  specs: {}
})

const shrink = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 640 / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/webp', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })

export default function AddProduct() {
  const { id } = useParams()
  const { find, saveProduct, categories, notify } = useStore()
  const navigate = useNavigate()
  const [p, setP] = useState(() => (id && find(id)) || blank())

  useEffect(() => setP((id && find(id)) || blank()), [id])
  const set = (k, v) => setP((old) => ({ ...old, [k]: v }))

  const merge = (own, base, key) => [...own, ...base.filter((b) => !own.some((o) => o[key] === b[key]))]
  const original = (id && find(id)) || null
  const colorOptions = merge(original?.colors || [], palette, 'name')
  const sizeOptions = merge(original?.storage || [], sizes, 'size')
  const toggle = (field, key, item) =>
    set(field, p[field].some((x) => x[key] === item[key]) ? p[field].filter((x) => x[key] !== item[key]) : [...p[field], item])
  const accessory = p.category === 'Accessories'

  const upload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      set('image', await shrink(file))
      notify('Image uploaded and compressed for LocalStorage')
    } catch {
      notify('Could not read that image', 'error')
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (!p.name.trim() || !(+p.price > 0)) return notify('Enter a name and a selling price above zero', 'error')
    if (+p.stock > MAX_PRODUCT_STOCK) return notify(`Stock cannot exceed ${MAX_PRODUCT_STOCK} units per product`, 'error')
    if (!p.colors.length) return notify('Select at least one colour', 'error')
    if (!accessory && !p.storage.length) return notify('Select at least one storage option', 'error')
    saveProduct({
      ...p,
      name: p.name.trim(),
      price: +p.price,
      originalPrice: +p.originalPrice || +p.price,
      stock: Math.min(MAX_PRODUCT_STOCK, Math.max(0, Math.floor(+p.stock || 0))),
      type: accessory ? 'accessory' : 'phone',
      kind: accessory ? p.kind || 'case' : undefined,
      storage: accessory ? [] : [...p.storage].sort((a, b) => a.extra - b.extra)
    })
    notify(id ? 'Product updated' : 'Product added to the store')
    navigate('/admin/products')
  }

  const disc = calcDiscountPercent(p.price, p.originalPrice)

  return (
    <>
      <h1>{id ? `Edit ${p.name}` : 'Add New Product'}</h1>
      <form className="two" onSubmit={submit} noValidate>
        <div className="panel">
          <div className="form">
            <label>Product Name<input className="input" value={p.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label>Selling Price (₹)<input className="input" type="number" min="0" value={p.price} onChange={(e) => set('price', e.target.value)} /></label>
            <label>Original MRP (₹) {disc > 0 && <span className="tag green">{disc}% OFF</span>}
              <input className="input" type="number" min="0" value={p.originalPrice || ''} onChange={(e) => set('originalPrice', e.target.value)} />
            </label>
            <label>Stock Quantity<input className="input" type="number" min="0" max={MAX_PRODUCT_STOCK} value={p.stock} onChange={(e) => set('stock', e.target.value)} /></label>
            <label>Category
              <select className="input" value={p.category} onChange={(e) => set('category', e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Condition
              <select className="input" value={p.condition || 'New'} onChange={(e) => set('condition', e.target.value)}>
                {['New', 'Refurbished', 'Used'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <label>Warranty Details<input className="input" value={p.warranty || ''} onChange={(e) => set('warranty', e.target.value)} /></label>
          <label style={{ marginTop: 10 }}>Description<textarea className="input" rows="3" value={p.description} onChange={(e) => set('description', e.target.value)} /></label>

          <div className="row" style={{ marginTop: 12 }}>
            <label className="check-line"><input type="checkbox" checked={Boolean(p.featured)} onChange={(e) => set('featured', e.target.checked)} /> Featured on Home</label>
            <label className="check-line"><input type="checkbox" checked={p.enabled !== false} onChange={(e) => set('enabled', e.target.checked)} /> Visible on Storefront</label>
          </div>

          <h4>Colours</h4>
          <div className="row">
            {colorOptions.map((c) => (
              <button
                type="button"
                key={c.name}
                className={`chip ${p.colors.some((x) => x.name === c.name) ? 'on' : ''}`}
                onClick={() => toggle('colors', 'name', c)}
              >
                <i style={{ background: c.hex }} />{c.name}
              </button>
            ))}
          </div>

          {!accessory && (
            <>
              <h4>Storage Variants</h4>
              <div className="row">
                {sizeOptions.map((s) => (
                  <button
                    type="button"
                    key={s.size}
                    className={`chip ${p.storage.some((x) => x.size === s.size) ? 'on' : ''}`}
                    onClick={() => toggle('storage', 'size', s)}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
              <h4>Technical Specifications</h4>
              <div className="form">
                {['display', 'chip', 'camera', 'battery', 'os', 'connectivity', 'weight', 'dimensions'].map((k) => (
                  <label key={k}>
                    {k[0].toUpperCase() + k.slice(1)}
                    <input
                      className="input"
                      value={p.specs?.[k] || ''}
                      onChange={(e) => set('specs', { ...p.specs, [k]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
            </>
          )}
          <button type="submit" className="btn lg" style={{ marginTop: 14 }}>
            {id ? 'Save Changes' : 'Add Product to Store'}
          </button>
        </div>

        <div className="panel center">
          <h3>Product Image Preview</h3>
          {p.colors.length > 0 && (
            <ProductVisual product={{ ...p, type: accessory ? 'accessory' : 'phone' }} className="preview" />
          )}
          <p className="muted small">Upload a custom photo (auto-compressed) or use the studio product image.</p>
          <input type="file" accept="image/*" onChange={upload} />
          {p.image && (
            <button type="button" className="link danger" onClick={() => set('image', '')}>
              Reset to default studio visual
            </button>
          )}
        </div>
      </form>
    </>
  )
}
