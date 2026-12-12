import { Link, useParams } from 'react-router-dom'
import { Printer, ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import { useStore, money } from '../context/StoreContext.jsx'
import { formatDate } from '../utils/format.js'

export default function Invoice() {
  const { id } = useParams()
  const { orders, session, adminSession, settings } = useStore()
  const order = orders.find(
    (item) => item.id === id && (adminSession?.role === 'admin' || item.customerId === session?.id)
  )

  if (!order) {
    return (
      <div className="page wrap">
        <h1>Invoice unavailable</h1>
        <p className="muted">This invoice is not available for the current account.</p>
        <Link className="btn" to="/account">Back to account</Link>
      </div>
    )
  }

  const brand = settings.brandName || 'NEXORA'
  const subtotal = order.subtotal ?? order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const gstRate = Number(settings.gstRate ?? 18)
  const tax = order.tax ?? Math.round(((subtotal - (order.discount || 0)) * gstRate) / (100 + gstRate))
  const cgst = Math.round(tax / 2)
  const sgst = tax - cgst
  const invoiceNo = order.invoiceNo || `INV-${String(order.date || '').replace(/\D/g, '')}-${order.id}`

  return (
    <div className="page wrap invoice-page">
      <div className="between invoice-actions">
        <Link className="btn ghost" to={adminSession?.role === 'admin' && !session ? '/admin/orders' : '/account'}>
          <ArrowLeft size={15} /> Back to Orders
        </Link>
        <button type="button" className="btn" onClick={() => window.print()}>
          <Printer size={15} /> Print / Save PDF
        </button>
      </div>

      <article className="card pad invoice a4-invoice">
        <div className="between" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div>
            <Logo brandName={brand} />
            <p className="muted small" style={{ marginTop: 6 }}>{settings.storeAddress}</p>
            <p className="muted small">{[settings.supportEmail, settings.supportPhone].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="invoice-meta">
            <span className="tag">DEMO TAX INVOICE</span>
            <h2 style={{ margin: '6px 0 4px' }}>{invoiceNo}</h2>
            <span>Order ID: <b>{order.id}</b></span><br />
            <span>Date: <b>{formatDate(order.date)}</b></span><br />
            <span>Status: <b>{order.status}</b></span>
          </div>
        </div>

        <hr style={{ margin: '18px 0' }} />

        <div className="invoice-address">
          <div>
            <h4>Billed To</h4>
            <p>
              <b>{order.customer}</b><br />
              {order.email || 'Email not recorded'}<br />
              {order.phone || 'Phone not recorded'}
            </p>
          </div>
          <div>
            <h4>Delivery &amp; Payment</h4>
            <p>{order.address || 'Address not recorded'}</p>
            <p className="small muted" style={{ marginTop: 4 }}>
              Payment: <b>{order.payment || 'Demo Payment'}</b>
              {order.transactionId ? ` · Txn: ${order.transactionId}` : ''}
            </p>
          </div>
        </div>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Item &amp; Model</th>
                <th>Storage &amp; Colour</th>
                <th>Qty</th>
                <th>Unit Price (Original)</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={`${item.id}-${index}`}>
                  <td>
                    <b>{item.name}</b>
                    {item.imei && <div className="muted small">Demo IMEI: {item.imei}</div>}
                  </td>
                  <td>{[item.storage, item.color].filter(Boolean).join(' · ') || '—'}</td>
                  <td>{item.qty}</td>
                  <td>{money(item.price)}</td>
                  <td><b>{money(item.price * item.qty)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="invoice-totals">
          <div className="between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="between">
            <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
            <span>−{money(order.discount || 0)}</span>
          </div>
          <div className="between"><span>Delivery Fee</span><span>{money(order.deliveryFee || 0)}</span></div>
          <div className="between small muted"><span>Included CGST ({gstRate / 2}%)</span><span>{money(cgst)}</span></div>
          <div className="between small muted"><span>Included SGST ({gstRate / 2}%)</span><span>{money(sgst)}</span></div>
          <hr />
          <div className="between total"><b>Grand Total</b><b>{money(order.total)}</b></div>
        </div>

        <div className="invoice-footer">
          <div>
            <h4>Warranty Information</h4>
            <p className="muted small">{settings.warrantyInfo || '1 Year Limited Demo Warranty'}. Keep this demo invoice for reference.</p>
          </div>
          <div>
            <h4>Terms &amp; Portfolio Notice</h4>
            <p className="muted small">
              Demo invoice generated by {brand}. Prices reflect the historical unit amounts captured at checkout.
              No real GST invoice, payment receipt, or physical sale is created.
            </p>
          </div>
        </div>
      </article>
    </div>
  )
}
