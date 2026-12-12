import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Trash2 } from 'lucide-react'
import ProductVisual from '../components/ProductVisual.jsx'
import { useStore, money } from '../context/StoreContext.jsx'

const rows = [
  ['Display', (p) => p.specs?.display],
  ['Processor', (p) => p.specs?.chip],
  ['Camera', (p) => p.specs?.camera],
  ['Battery', (p) => p.specs?.battery],
  ['Operating System', (p) => p.specs?.os],
  ['Connectivity', (p) => p.specs?.connectivity],
  ['Storage Options', (p) => p.storage?.map((s) => s.size).join(', ')],
  ['Weight', (p) => p.specs?.weight],
  ['Dimensions', (p) => p.specs?.dimensions],
  ['Available Colours', (p) => p.colors?.map((c) => c.name).join(', ')],
  ['Condition', (p) => p.condition || 'New'],
  ['Warranty', (p) => (p.warranty || '1 Year Limited Warranty').replace(/\s*Demo\b/gi, '')],
  ['Starting Price', (p) => money(p.price)]
]

export default function Compare() {
  const { products, compareIds, addToCart } = useStore()
  const phones = products.filter((p) => p.type !== 'accessory')

  const [picked, setPicked] = useState(() => {
    const valid = compareIds.filter((id) => phones.some((p) => p.id === id))
    return [
      valid[0] || phones[0]?.id || '',
      valid[1] || phones.find((p) => p.id !== (valid[0] || phones[0]?.id))?.id || '',
      valid[2] || ''
    ]
  })

  useEffect(() => {
    if (compareIds.length >= 2) {
      setPicked([compareIds[0] || '', compareIds[1] || '', compareIds[2] || ''])
    }
  }, [compareIds])

  const chosen = picked.map((id) => phones.find((p) => p.id === id)).filter(Boolean)

  return (
    <div className="page wrap">
      <div className="between" style={{ flexWrap: 'wrap' }}>
        <div>
          <h1>Compare Products</h1>
          <p className="muted">Choose two or three models. Specification differences are highlighted automatically.</p>
        </div>
        <button
          type="button"
          className="btn ghost"
          onClick={() => setPicked([phones[0]?.id || '', phones[1]?.id || '', ''])}
        >
          <Trash2 size={15} /> Reset Selection
        </button>
      </div>

      <div className="pickers">
        {picked.map((id, i) => (
          <select
            key={i}
            className="input"
            aria-label={`Model ${i + 1}`}
            value={id || ''}
            onChange={(e) => setPicked(picked.map((v, j) => (j === i ? e.target.value : v)))}
          >
            <option value="">{i === 2 ? 'Add a third model (optional)' : 'Choose a model'}</option>
            {phones.map((p) => (
              <option key={p.id} value={p.id} disabled={picked.includes(p.id) && p.id !== id}>
                {p.name}
              </option>
            ))}
          </select>
        ))}
      </div>

      {chosen.length < 2 ? (
        <p className="empty card pad">Select at least two models above to compare their specifications.</p>
      ) : (
        <div className="card scroll">
          <table className="compare">
            <thead>
              <tr>
                <th>Specification</th>
                {chosen.map((p) => (
                  <th key={p.id}>
                    <Link to={`/product/${p.id}`}>
                      <ProductVisual product={p} className="compare-img" />
                      <b>{p.name}</b>
                    </Link>
                    <div className="swatches center" style={{ marginTop: 8 }}>
                      {p.colors.map((c) => (
                        <span key={c.name} className="swatch" style={{ background: c.hex }} title={c.name} />
                      ))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, get]) => {
                const values = chosen.map((p) => get(p) || 'Not listed')
                const diff = new Set(values).size > 1
                return (
                  <tr key={label} className={diff ? 'diff' : ''}>
                    <th>{label}</th>
                    {values.map((v, i) => <td key={i}>{v}</td>)}
                  </tr>
                )
              })}
              <tr>
                <th>Action</th>
                {chosen.map((p) => (
                  <td key={p.id}>
                    <button
                      type="button"
                      className="btn"
                      disabled={p.stock <= 0}
                      onClick={() => addToCart(p)}
                    >
                      <ShoppingBag size={14} /> {p.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
