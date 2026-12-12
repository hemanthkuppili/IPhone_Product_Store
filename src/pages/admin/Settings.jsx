import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useStore, money } from '../../context/StoreContext.jsx'
import { seedCategories } from '../../data/products.js'

export function Categories() {
  const { categories, setCategories, allProducts, notify } = useStore()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState({ old: '', draft: '' })

  const add = (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n || categories.some((c) => c.toLowerCase() === n.toLowerCase())) return notify('Enter a new, unique name', 'error')
    setCategories([...categories, n])
    setName('')
  }

  const move = (idx, dir) => {
    const next = [...categories]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setCategories(next)
  }

  const saveRename = (oldName) => {
    const next = editing.draft.trim()
    if (!next || categories.some((c) => c.toLowerCase() === next.toLowerCase() && c !== oldName)) {
      return notify('Enter a unique category name', 'error')
    }
    setCategories(categories.map((c) => (c === oldName ? next : c)))
    setEditing({ old: '', draft: '' })
    notify('Category updated')
  }

  return (
    <>
      <h1>Category Management</h1>
      <div className="panel">
        {categories.map((c, idx) => {
          const used = allProducts.filter((p) => p.category === c).length
          const fixed = seedCategories.includes(c)
          return (
            <div key={c} className="between line-row" style={{ flexWrap: 'wrap' }}>
              {editing.old === c ? (
                <div className="row nowrap" style={{ marginTop: 0 }}>
                  <input className="input" value={editing.draft} onChange={(e) => setEditing({ ...editing, draft: e.target.value })} />
                  <button type="button" className="btn" onClick={() => saveRename(c)}>Save</button>
                  <button type="button" className="btn ghost" onClick={() => setEditing({ old: '', draft: '' })}>Cancel</button>
                </div>
              ) : (
                <span><b>{c}</b> <span className="muted small">· {used} products</span></span>
              )}
              <div className="row nowrap" style={{ marginTop: 0 }}>
                <button type="button" className="icon-btn" disabled={idx === 0} onClick={() => move(idx, -1)} aria-label={`Move ${c} up`}><ArrowUp size={15} /></button>
                <button type="button" className="icon-btn" disabled={idx === categories.length - 1} onClick={() => move(idx, 1)} aria-label={`Move ${c} down`}><ArrowDown size={15} /></button>
                {!fixed && <button type="button" className="link" onClick={() => setEditing({ old: c, draft: c })}>Rename</button>}
                <button
                  type="button"
                  className="link danger"
                  disabled={fixed || used > 0}
                  title={fixed ? 'Built-in category' : used ? 'Reassign its products first' : 'Delete category'}
                  onClick={() => setCategories(categories.filter((x) => x !== c))}
                >
                  Remove
                </button>
              </div>
            </div>
          )
        })}
        <form className="row nowrap" style={{ marginTop: 14 }} onSubmit={add}>
          <input className="input grow" placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit" className="btn"><Plus size={15} /> Add</button>
        </form>
      </div>
    </>
  )
}

export function Reviews() {
  const { reviews, setReviews, find } = useStore()
  return (
    <>
      <h1>Reviews <span className="tag">sample data</span></h1>
      {reviews.map((r) => (
        <div key={r.id} className="panel between">
          <div>
            <b>{r.name}</b> · {r.rating}/5
            <p className="muted small">{find(r.productId)?.name || 'Store experience'}</p>
            <p>{r.text}</p>
          </div>
          <button
            type="button"
            className="btn ghost"
            onClick={() => setReviews(reviews.map((x) => (x.id === r.id ? { ...x, visible: !x.visible } : x)))}
          >
            {r.visible ? 'Hide from store' : 'Show on store'}
          </button>
        </div>
      ))}
    </>
  )
}

export function Promotions() {
  const { promos, setPromos, notify } = useStore()
  const [form, setForm] = useState({
    code: '',
    type: 'percent',
    percent: 10,
    amount: 2000,
    minOrder: 0,
    maxDiscount: 10000,
    expiry: '2027-12-31',
    usageLimit: 50
  })

  const add = (e) => {
    e.preventDefault()
    const c = form.code.trim().toUpperCase()
    if (!c || promos.some((p) => p.code === c)) return notify('Enter a unique coupon code', 'error')
    if (form.type === 'percent' && !(form.percent > 0 && form.percent <= 90)) return notify('Percent must be 1–90', 'error')
    if (form.type === 'flat' && !(form.amount > 0)) return notify('Flat discount must be above zero', 'error')

    setPromos([
      ...promos,
      {
        code: c,
        type: form.type,
        percent: form.type === 'percent' ? +form.percent : 0,
        amount: form.type === 'flat' ? +form.amount : 0,
        minOrder: Math.max(0, +form.minOrder || 0),
        maxDiscount: Math.max(0, +form.maxDiscount || 0),
        expiry: form.expiry || '2027-12-31',
        usageLimit: Math.max(1, +form.usageLimit || 50),
        usedCount: 0,
        active: true
      }
    ])
    setForm({ ...form, code: '' })
    notify(`Coupon ${c} created`)
  }

  return (
    <>
      <h1>Coupon &amp; Discount Management</h1>
      <div className="panel">
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Max Cap</th><th>Expiry</th><th>Usage</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.code}>
                  <td><b>{p.code}</b></td>
                  <td>{p.type === 'flat' ? `${money(p.amount)} flat` : `${p.percent}% off`}</td>
                  <td>{money(p.minOrder || 0)}</td>
                  <td>{money(p.maxDiscount || 0)}</td>
                  <td>{p.expiry || '—'}</td>
                  <td>{p.usedCount || 0} / {p.usageLimit || '∞'}</td>
                  <td>
                    <button
                      type="button"
                      className="link"
                      onClick={() => setPromos(promos.map((x) => (x.code === p.code ? { ...x, active: !x.active } : x)))}
                    >
                      {p.active ? 'Active (Disable)' : 'Disabled (Enable)'}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label={`Delete ${p.code}`}
                      onClick={() => setPromos(promos.filter((x) => x.code !== p.code))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 style={{ marginTop: 18 }}>Create New Coupon</h3>
        <form className="form" onSubmit={add} noValidate>
          <label>Code<input className="input" placeholder="e.g. FESTIVE15" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></label>
          <label>Type
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat Amount (₹)</option>
            </select>
          </label>
          {form.type === 'percent' ? (
            <label>Percent (%)<input className="input" type="number" min="1" max="90" value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} /></label>
          ) : (
            <label>Flat Amount (₹)<input className="input" type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
          )}
          <label>Minimum Order (₹)<input className="input" type="number" min="0" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} /></label>
          <label>Max Discount Cap (₹)<input className="input" type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} /></label>
          <label>Expiry Date<input className="input" type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} /></label>
          <label>Usage Limit<input className="input" type="number" min="1" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} /></label>
          <button type="submit" className="btn" style={{ alignSelf: 'end' }}><Plus size={15} /> Add Coupon</button>
        </form>
      </div>
    </>
  )
}

export default function Settings() {
  const { settings, setSettings, reset, notify } = useStore()
  const upd = (k, v) => setSettings({ ...settings, [k]: v })

  return (
    <>
      <h1>Store Settings</h1>
      <div className="panel">
        <h3>Branding &amp; Contact</h3>
        <div className="form">
          <label>Store Name<input className="input" value={settings.brandName || ''} onChange={(e) => upd('brandName', e.target.value)} /></label>
          <label>Tagline<input className="input" value={settings.tagline || ''} onChange={(e) => upd('tagline', e.target.value)} /></label>
          <label>Support Email<input className="input" value={settings.supportEmail || ''} onChange={(e) => upd('supportEmail', e.target.value)} /></label>
          <label>Support Phone<input className="input" value={settings.supportPhone || ''} onChange={(e) => upd('supportPhone', e.target.value)} /></label>
          <label>Store Address<input className="input" value={settings.storeAddress || ''} onChange={(e) => upd('storeAddress', e.target.value)} /></label>
          <label>Currency<input className="input" value={settings.currency || 'INR'} readOnly /></label>
        </div>

        <h3 style={{ marginTop: 18 }}>Pricing, Delivery &amp; Policies</h3>
        <div className="form">
          <label>GST Included Rate (%)<input className="input" type="number" min="0" max="28" value={settings.gstRate ?? 18} onChange={(e) => upd('gstRate', Math.min(28, Math.max(0, +e.target.value || 0)))} /></label>
          <label>Express Delivery Fee (₹)<input className="input" type="number" min="0" value={settings.deliveryFee ?? 199} onChange={(e) => upd('deliveryFee', Math.max(0, +e.target.value || 0))} /></label>
          <label>Free Express Threshold (₹)<input className="input" type="number" min="0" value={settings.freeDeliveryThreshold ?? 50000} onChange={(e) => upd('freeDeliveryThreshold', Math.max(0, +e.target.value || 0))} /></label>
          <label>Low-Stock Threshold<input className="input" type="number" min="1" value={settings.lowStock ?? 5} onChange={(e) => upd('lowStock', Math.max(1, +e.target.value || 1))} /></label>
          <label>Return Window (Days)<input className="input" type="number" min="1" value={settings.returnWindowDays ?? 7} onChange={(e) => upd('returnWindowDays', Math.max(1, +e.target.value || 1))} /></label>
          <label>Default Warranty Text<input className="input" value={settings.warrantyInfo || ''} onChange={(e) => upd('warrantyInfo', e.target.value)} /></label>
        </div>
        <label style={{ marginTop: 8 }}>
          Express Serviceable PIN Codes (comma-separated)
          <input className="input" value={settings.serviceablePins || ''} onChange={(e) => upd('serviceablePins', e.target.value)} />
        </label>
        <div className="row" style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={() => notify('Store settings saved in LocalStorage')}>Save Confirmation</button>
        </div>
      </div>

      <div className="panel">
        <h3>Demo Data Management</h3>
        <p className="muted small">Resetting restores seed products, orders, fictional IMEIs, employees and settings.</p>
        <div className="row">
          <button type="button" className="btn red" onClick={() => window.confirm('Erase all local demo changes?') && reset()}>
            Reset Demo Data
          </button>
        </div>
      </div>
    </>
  )
}
