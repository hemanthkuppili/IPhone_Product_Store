import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Eye, EyeOff, ImageOff, Pencil, Star, Trash2 } from 'lucide-react'
import ProductVisual from '../../components/ProductVisual.jsx'
import { Modal } from '../../components/UI.jsx'
import { MAX_PRODUCT_STOCK, useStore } from '../../context/StoreContext.jsx'
import { resolveProductImage } from '../../data/productImages.js'
import { calcDiscountPercent } from '../../utils/format.js'

export function NumberCell({ product, field, label }) {
  const { saveProduct } = useStore()
  return (
    <input
      className="input cell"
      type="number"
      min="0"
      max={field === 'stock' ? MAX_PRODUCT_STOCK : undefined}
      aria-label={`${label} for ${product.name}`}
      value={product[field]}
      onChange={(e) =>
        saveProduct({
          ...product,
          [field]: Math.min(
            field === 'stock' ? MAX_PRODUCT_STOCK : Number.MAX_SAFE_INTEGER,
            Math.max(0, Math.floor(+e.target.value || 0))
          )
        })
      }
    />
  )
}

export default function ManageProducts() {
  const { allProducts, categories, saveProduct, duplicateProduct, deleteProduct } = useStore()
  const [q, setQ] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [missingOnly, setMissingOnly] = useState(false)
  const [doomed, setDoomed] = useState(null)

  const hasImage = (p) => Boolean(resolveProductImage(p, { color: p.imageColor || p.colors?.[0]?.name }))
  const missingImageCount = allProducts.filter((p) => !hasImage(p)).length

  const list = allProducts.filter((p) => {
    const matchesQ = `${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase())
    const matchesCat = !catFilter || p.category === catFilter
    const matchesMissing = !missingOnly || !hasImage(p)
    return matchesQ && matchesCat && matchesMissing
  })

  return (
    <>
      <div className="between" style={{ flexWrap: 'wrap' }}>
        <div>
          <h1>Products</h1>
          <p className="muted small">
            {allProducts.length} total · {missingImageCount} missing image{missingImageCount === 1 ? '' : 's'}
          </p>
        </div>
        <Link className="btn" to="/admin/add">Add Product</Link>
      </div>

      <div className="toolbar">
        <input
          className="input grow"
          placeholder="Search products by name or category..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button
          type="button"
          className={`chip ${missingOnly ? 'on' : ''}`}
          onClick={() => setMissingOnly((v) => !v)}
        >
          <ImageOff size={14} /> Missing Images ({missingImageCount})
        </button>
      </div>

      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category &amp; Condition</th>
              <th>Selling Price (₹)</th>
              <th>Discount</th>
              <th>Stock</th>
              <th>Flags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const imgPresent = hasImage(p)
              const disc = calcDiscountPercent(p.price, p.originalPrice)
              return (
                <tr key={p.id}>
                  <td>
                    <div className="row nowrap" style={{ marginTop: 0 }}>
                      <ProductVisual product={p} className="thumb" />
                      <div>
                        <b>{p.name}</b>
                        {!imgPresent && (
                          <div className="error small row nowrap" style={{ marginTop: 2, gap: 4 }}>
                            <ImageOff size={12} /> Missing image
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span>{p.category}</span>
                    <div className="muted small">{p.condition || 'New'}</div>
                  </td>
                  <td><NumberCell product={p} field="price" label="Price" /></td>
                  <td>{disc > 0 ? <span className="tag green">{disc}% OFF</span> : <span className="muted small">—</span>}</td>
                  <td><NumberCell product={p} field="stock" label="Stock" /></td>
                  <td>
                    <div className="row nowrap" style={{ marginTop: 0, gap: 4 }}>
                      <button
                        type="button"
                        className={`icon-btn ${p.featured ? 'on blue' : ''}`}
                        title={p.featured ? 'Featured on home' : 'Mark as featured'}
                        aria-label={`Toggle featured for ${p.name}`}
                        onClick={() => saveProduct({ ...p, featured: !p.featured })}
                      >
                        <Star size={15} fill={p.featured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        className={`icon-btn ${p.enabled === false ? 'danger' : 'on'}`}
                        title={p.enabled === false ? 'Hidden from store (click to enable)' : 'Visible on store (click to disable)'}
                        aria-label={`Toggle visibility for ${p.name}`}
                        onClick={() => saveProduct({ ...p, enabled: p.enabled === false })}
                      >
                        {p.enabled === false ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </td>
                  <td>
                    <div className="row nowrap" style={{ marginTop: 0, gap: 4 }}>
                      <Link className="icon-btn" to={`/admin/edit/${p.id}`} aria-label={`Edit ${p.name}`} title="Edit">
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Duplicate ${p.name}`}
                        title="Duplicate"
                        onClick={() => duplicateProduct(p)}
                      >
                        <Copy size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        aria-label={`Delete ${p.name}`}
                        title="Delete"
                        onClick={() => setDoomed(p)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!list.length && <p className="muted">No products match your filter.</p>}
      </div>

      {doomed && (
        <Modal title="Delete product?" onClose={() => setDoomed(null)}>
          <p>{doomed.name} will be removed from the catalogue.</p>
          <div className="row">
            <button type="button" className="btn red" onClick={() => { deleteProduct(doomed.id); setDoomed(null) }}>Delete</button>
            <button type="button" className="btn ghost" onClick={() => setDoomed(null)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}
