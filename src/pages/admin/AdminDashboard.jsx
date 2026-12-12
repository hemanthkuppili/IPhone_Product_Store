import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingCart,
  IndianRupee,
  Users,
  AlertTriangle,
  Boxes,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp
} from 'lucide-react'
import { Counter } from '../../components/UI.jsx'
import { useStore, money } from '../../context/StoreContext.jsx'
import { seedCustomers } from '../../data/products.js'
import { SalesChart, bestSellers, monthly } from './Analytics.jsx'

export default function AdminDashboard() {
  const { allProducts, orders, settings, demoUsers } = useStore()
  const live = orders.filter((o) => o.status !== 'Cancelled')
  const totalRevenue = live.reduce((n, o) => n + Number(o.total || 0), 0)
  const totalUnitsSold = live.reduce((n, o) => n + o.items.reduce((q, i) => q + Number(i.qty || 0), 0), 0)
  const availableStock = allProducts.reduce((n, p) => n + Number(p.stock || 0), 0)
  const lowStock = allProducts.filter((p) => p.stock > 0 && p.stock <= (settings.lowStock ?? 5))
  const outStock = allProducts.filter((p) => p.stock <= 0)
  const pendingOrders = orders.filter((o) => ['Placed', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery'].includes(o.status))
  const completedOrders = orders.filter((o) => o.status === 'Delivered')
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled')
  const totalCustomers = new Set([...seedCustomers.map((c) => c.id), ...demoUsers.map((u) => u.id)]).size

  const stats = [
    ['Total Revenue', totalRevenue, IndianRupee, money],
    ['Units Sold', totalUnitsSold, TrendingUp],
    ['Total Orders', orders.length, ShoppingCart],
    ['Total Customers', totalCustomers, Users],
    ['Total Products', allProducts.length, Package],
    ['Available Stock', availableStock, Boxes],
    ['Low-Stock Items', lowStock.length, AlertTriangle],
    ['Out-of-Stock Items', outStock.length, XCircle],
    ['Pending Orders', pendingOrders.length, Clock],
    ['Completed Orders', completedOrders.length, CheckCircle2]
  ]

  return (
    <>
      <div className="between" style={{ flexWrap: 'wrap' }}>
        <h1>Store Dashboard</h1>
        <div className="row" style={{ marginTop: 0 }}>
          <Link className="btn ghost" to="/admin/add">Add Product</Link>
          <Link className="btn" to="/admin/analytics">Full Analytics</Link>
        </div>
      </div>

      <div className="kpis">
        {stats.map(([name, v, Icon, format]) => (
          <div key={name} className="panel">
            <Icon size={18} className="blue" />
            <p>{name}</p>
            <h2><Counter value={v} format={format} /></h2>
          </div>
        ))}
      </div>

      <div className="two">
        <div className="panel">
          <h3>Monthly Revenue</h3>
          <SalesChart data={monthly(orders)} />
        </div>
        <div className="panel">
          <h3>Best-Selling Models</h3>
          {bestSellers(orders).slice(0, 6).map((p) => (
            <div key={p.name} className="between line-row">
              <span>{p.name}</span>
              <b>{p.units} sold</b>
            </div>
          ))}
          {!bestSellers(orders).length && <p className="muted">No sales recorded yet.</p>}
        </div>
      </div>

      <div className="two">
        <div className="panel">
          <div className="between">
            <h3>Recent Transactions</h3>
            <Link className="link" to="/admin/orders">Manage orders</Link>
          </div>
          {orders.slice(0, 6).map((o) => (
            <div key={o.id} className="between line-row">
              <span>
                <b>{o.id}</b> · {o.customer}
                <br />
                <span className="muted small">{o.payment || 'Demo payment'} · {o.date}</span>
              </span>
              <span className={`status ${o.status}`}>{o.status}</span>
              <b>{money(o.total)}</b>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="between">
            <h3>Stock Alerts ({cancelledOrders.length} cancelled orders)</h3>
            <Link className="link" to="/admin/inventory">Open inventory</Link>
          </div>
          {outStock.map((p) => (
            <div key={p.id} className="between line-row">
              <span>{p.name}</span>
              <b className="error">Out of stock</b>
            </div>
          ))}
          {lowStock.map((p) => (
            <div key={p.id} className="between line-row">
              <span>{p.name}</span>
              <b className="warn-text">{p.stock} left</b>
            </div>
          ))}
          {!outStock.length && !lowStock.length && <p className="muted">All products are well stocked.</p>}
        </div>
      </div>
    </>
  )
}
