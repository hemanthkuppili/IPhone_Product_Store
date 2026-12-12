import { useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'
import { NumberCell } from './ManageProducts.jsx'
import { formatDateTime } from '../../utils/format.js'

export default function Inventory() {
  const { allProducts, orders, settings, stockHistory } = useStore()
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const soldByProduct = useMemo(() => {
    const map = {}
    orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned').forEach((o) => {
      o.items.forEach((i) => {
        map[i.id] = (map[i.id] || 0) + Number(i.qty || 0)
      })
    })
    return map
  }, [orders])

  const reservedByProduct = useMemo(() => {
    const map = {}
    orders.filter((o) => ['Placed', 'Confirmed', 'Processing', 'Packed'].includes(o.status)).forEach((o) => {
      o.items.forEach((i) => {
        map[i.id] = (map[i.id] || 0) + Number(i.qty || 0)
      })
    })
    return map
  }, [orders])

  const getStatus = (p) =>
    p.stock <= 0 ? 'Out of stock' : p.stock <= (settings.lowStock ?? 5) ? 'Low stock' : 'Available'

  const stateBadge = (s) => (s === 'Out of stock' ? 'Cancelled' : s === 'Low stock' ? 'Processing' : 'Delivered')

  const totalAvailable = allProducts.reduce((n, p) => n + p.stock, 0)
  const totalSold = Object.values(soldByProduct).reduce((n, v) => n + v, 0)
  const totalReserved = Object.values(reservedByProduct).reduce((n, v) => n + v, 0)
  const totalStock = totalAvailable + totalSold

  const filtered = [...allProducts]
    .filter((p) => {
      const st = getStatus(p)
      return p.name.toLowerCase().includes(q.toLowerCase()) && (!statusFilter || st === statusFilter)
    })
    .sort((a, b) => a.stock - b.stock)

  return (
    <>
      <h1>Inventory Management</h1>
      <div className="kpis">
        <div className="panel"><p>Total Stock (Hist + Avail)</p><h2>{totalStock}</h2></div>
        <div className="panel"><p>Available Units</p><h2>{totalAvailable}</h2></div>
        <div className="panel"><p>Sold Units</p><h2>{totalSold}</h2></div>
        <div className="panel"><p>Reserved in Pending</p><h2>{totalReserved}</h2></div>
        <div className="panel"><p>Low-Stock Alerts</p><h2>{allProducts.filter((p) => getStatus(p) === 'Low stock').length}</h2></div>
        <div className="panel"><p>Out-of-Stock Alerts</p><h2>{allProducts.filter((p) => p.stock <= 0).length}</h2></div>
      </div>

      <div className="toolbar">
        <input className="input grow" placeholder="Search inventory by model..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter stock status">
          <option value="">All Stock States</option>
          <option>Available</option>
          <option>Low stock</option>
          <option>Out of stock</option>
        </select>
      </div>

      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Status</th>
              <th>Available</th>
              <th>Reserved</th>
              <th>Sold</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const st = getStatus(p)
              return (
                <tr key={p.id}>
                  <td><b>{p.name}</b><div className="muted small">{p.category}</div></td>
                  <td><span className={`status ${stateBadge(st)}`}>{st}</span></td>
                  <td><NumberCell product={p} field="stock" label="Stock" /></td>
                  <td>{reservedByProduct[p.id] || 0}</td>
                  <td>{soldByProduct[p.id] || 0}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h3>Stock Adjustment History</h3>
        {stockHistory.length ? (
          <div className="scroll">
            <table>
              <thead><tr><th>Time</th><th>Product</th><th>Change</th><th>After</th><th>Reason</th></tr></thead>
              <tbody>
                {stockHistory.slice(0, 15).map((h) => (
                  <tr key={h.id}>
                    <td className="small muted">{formatDateTime(h.at)}</td>
                    <td>{h.productName}</td>
                    <td><b className={h.delta > 0 ? 'blue' : 'error'}>{h.delta > 0 ? `+${h.delta}` : h.delta}</b></td>
                    <td>{h.after}</td>
                    <td className="small">{h.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted small">Stock changes from orders or admin edits will appear here.</p>
        )}
      </div>
    </>
  )
}
