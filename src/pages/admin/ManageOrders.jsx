import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText } from 'lucide-react'
import { Modal } from '../../components/UI.jsx'
import { useStore, money, MAX_PRODUCT_STOCK } from '../../context/StoreContext.jsx'
import { ALL_ORDER_STATUSES, DELIVERY_PARTNERS } from '../../config/storeConfig.js'
import { downloadCsv, formatDateTime } from '../../utils/format.js'

export default function ManageOrders() {
  const {
    orders,
    setOrders,
    allProducts,
    setProducts,
    imeiRecords,
    setImeiRecords,
    notify,
    logActivity,
    pushCustomerNotification
  } = useStore()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)

  const open = orders.find((o) => o.id === openId)
  const list = orders.filter(
    (o) =>
      (!status || o.status === status) &&
      `${o.id} ${o.customer} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase().includes(q.toLowerCase())
  )

  const update = (id, value) => {
    const order = orders.find((item) => item.id === id)
    if (!order || order.status === value) return
    const wasCancelled = order.status === 'Cancelled'
    const willCancel = value === 'Cancelled'

    if (order.inventoryAdjusted && wasCancelled !== willCancel) {
      const quantities = order.items.reduce((all, item) => ({ ...all, [item.id]: (all[item.id] || 0) + item.qty }), {})
      if (wasCancelled) {
        const short = Object.entries(quantities).find(([productId, qty]) => (allProducts.find((p) => p.id === productId)?.stock || 0) < qty)
        if (short) return notify('Cannot reopen this order: insufficient stock', 'error')
      }
      setProducts((all) =>
        all.map((product) => {
          const qty = quantities[product.id] || 0
          return qty ? { ...product, stock: Math.min(MAX_PRODUCT_STOCK, product.stock + (willCancel ? qty : -qty)) } : product
        })
      )
    }

    const now = new Date().toISOString()
    const returned = value === 'Returned' && order.status === 'Return Requested' && !order.returnInventoryAdjusted
    if (returned) {
      const quantities = order.items.reduce((all, item) => ({ ...all, [item.id]: (all[item.id] || 0) + item.qty }), {})
      setProducts((all) =>
        all.map((product) =>
          quantities[product.id]
            ? { ...product, stock: Math.min(MAX_PRODUCT_STOCK, product.stock + quantities[product.id]) }
            : product
        )
      )
    }

    setOrders((all) =>
      all.map((item) =>
        item.id === id
          ? {
              ...item,
              status: value,
              returnInventoryAdjusted: item.returnInventoryAdjusted || returned,
              timeline: [...(item.timeline || []), { status: value, at: now }]
            }
          : item
      )
    )
    logActivity(`Order ${id} updated to ${value}`, 'order')
    pushCustomerNotification(order.customerId, `Your order ${id} is now ${value}.`)
    notify(`${id} marked ${value}`)
  }

  const assignPartner = (orderId, partner) => {
    setOrders((all) => all.map((o) => (o.id === orderId ? { ...o, deliveryPartner: partner } : o)))
    logActivity(`Delivery partner assigned to ${orderId}: ${partner}`, 'order')
    notify('Delivery partner updated')
  }

  const assignImei = (orderId, itemIndex, imeiId) => {
    const imeiRec = imeiRecords.find((r) => r.id === imeiId)
    if (!imeiRec) return
    setOrders((all) =>
      all.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((it, idx) => (idx === itemIndex ? { ...it, imei: imeiRec.imei } : it))
            }
          : o
      )
    )
    setImeiRecords((all) =>
      all.map((r) =>
        r.id === imeiId ? { ...r, status: 'Sold', orderId, updatedAt: new Date().toISOString() } : r
      )
    )
    logActivity(`Fictional IMEI ${imeiRec.imei} assigned to order ${orderId}`, 'inventory')
    notify(`Assigned ${imeiRec.imei} to ${orderId}`)
  }

  const exportOrders = () => {
    downloadCsv(
      'nexora-orders.csv',
      ['Order ID', 'Date', 'Customer', 'Status', 'Payment', 'Delivery Partner', 'Total'],
      list.map((o) => [o.id, o.date, o.customer, o.status, o.payment || '', o.deliveryPartner || '', o.total])
    )
  }

  return (
    <>
      <div className="between" style={{ flexWrap: 'wrap' }}>
        <h1>Order Management</h1>
        <button type="button" className="btn ghost" onClick={exportOrders}>
          <Download size={15} /> Export Orders CSV
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input grow"
          placeholder="Search by order ID, customer, or product..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="input" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td><b>{o.id}</b></td>
                <td>{o.date}</td>
                <td>{o.customer}</td>
                <td className="small muted">{o.payment || 'Demo'}</td>
                <td><b>{money(o.total)}</b></td>
                <td>
                  <select
                    className="input cell wide"
                    aria-label={`Status of ${o.id}`}
                    value={o.status}
                    onChange={(e) => update(o.id, e.target.value)}
                  >
                    {ALL_ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <div className="row nowrap" style={{ marginTop: 0 }}>
                    <button type="button" className="link" onClick={() => setOpenId(o.id)}>Manage</button>
                    <Link className="link" to={`/account/invoice/${encodeURIComponent(o.id)}`} title="View invoice">
                      <FileText size={14} />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="muted">No orders match your filter.</p>}
      </div>

      {open && (
        <Modal title={`Manage Order ${open.id}`} onClose={() => setOpenId(null)}>
          <p>
            <b>{open.customer}</b> · {open.date} · <span className={`status ${open.status}`}>{open.status}</span>
          </p>
          <p className="small muted">{open.address || 'Sample address'}</p>
          <p className="small muted">Payment: {open.payment || 'Demo payment'} {open.transactionId ? `(${open.transactionId})` : ''}</p>

          <div style={{ margin: '14px 0' }}>
            <label>
              Assign Delivery Partner
              <select
                className="input"
                value={open.deliveryPartner || ''}
                onChange={(e) => assignPartner(open.id, e.target.value)}
              >
                <option value="">Unassigned</option>
                {DELIVERY_PARTNERS.map((dp) => <option key={dp}>{dp}</option>)}
              </select>
            </label>
          </div>

          {open.status === 'Return Requested' && (
            <div className="row" style={{ marginBottom: 12 }}>
              <button type="button" className="btn" onClick={() => update(open.id, 'Returned')}>Approve Return</button>
              <button type="button" className="btn ghost" onClick={() => update(open.id, 'Delivered')}>Reject Return</button>
            </div>
          )}

          <h4>Items &amp; Fictional IMEI Assignment</h4>
          {open.items.map((item, idx) => {
            const availableImeis = imeiRecords.filter((r) => r.status === 'In stock' && r.productId === item.id)
            return (
              <div key={idx} className="line-row">
                <div className="between">
                  <span>
                    <b>{item.name}</b> × {item.qty}
                    <br />
                    <span className="muted small">{[item.color, item.storage].filter(Boolean).join(' · ')}</span>
                  </span>
                  <b>{money(item.price * item.qty)}</b>
                </div>
                {item.imei ? (
                  <p className="small blue" style={{ marginTop: 4 }}>Assigned Fictional IMEI: <b>{item.imei}</b></p>
                ) : (
                  <div className="row nowrap" style={{ marginTop: 6 }}>
                    <select
                      className="input"
                      aria-label={`Assign IMEI for ${item.name}`}
                      defaultValue=""
                      onChange={(e) => e.target.value && assignImei(open.id, idx, e.target.value)}
                    >
                      <option value="">Assign available demo IMEI...</option>
                      {availableImeis.map((r) => (
                        <option key={r.id} value={r.id}>{r.imei} ({r.storage || 'Standard'})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )
          })}

          {open.timeline?.length > 0 && (
            <div className="line-row">
              <b>Order Timeline</b>
              {open.timeline.map((event, index) => (
                <p key={`${event.at}-${index}`} className="small muted">
                  {event.status} · {formatDateTime(event.at)}
                </p>
              ))}
            </div>
          )}

          <div className="between total" style={{ marginTop: 12 }}>
            <span>Grand Total</span>
            <span>{money(open.total)}</span>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <Link className="btn ghost" to={`/account/invoice/${encodeURIComponent(open.id)}`}>Open Printable Invoice</Link>
          </div>
        </Modal>
      )}
    </>
  )
}
