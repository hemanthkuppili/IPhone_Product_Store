import { useMemo, useState } from 'react'
import { Download, Plus, Printer, Trash2 } from 'lucide-react'
import { useStore, money } from '../../context/StoreContext.jsx'
import { ALL_ORDER_STATUSES } from '../../config/storeConfig.js'
import { downloadCsv, formatDateTime } from '../../utils/format.js'

const tabs = ['Sales', 'IMEI', 'Employees', 'Activity']

function Sales() {
  const { orders, allProducts } = useStore()
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')
  const [productFilter, setProductFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')

  const filtered = orders.filter((o) => {
    const matchesQ = `${o.id} ${o.customer}`.toLowerCase().includes(q.toLowerCase())
    const matchesStatus = !statusFilter || o.status === statusFilter
    const matchesPayment = !paymentFilter || (o.payment || '').toLowerCase().includes(paymentFilter.toLowerCase())
    const matchesProd = !productFilter || o.items.some((i) => i.id === productFilter)
    const matchesDate = !dateFrom || o.date >= dateFrom
    return matchesQ && matchesStatus && matchesPayment && matchesProd && matchesDate
  })

  const paidOrders = filtered.filter((order) => order.status !== 'Cancelled')
  const revenue = paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0)
  const totalDiscounts = paidOrders.reduce((sum, order) => sum + Number(order.discount || 0), 0)
  const totalTax = paidOrders.reduce((sum, order) => sum + Number(order.tax || 0), 0)
  const units = paidOrders.reduce((sum, order) => sum + order.items.reduce((count, item) => count + Number(item.qty || 0), 0), 0)

  const today = new Date().toLocaleDateString('en-CA')
  const thisMonth = today.slice(0, 7)
  const dailyRevenue = paidOrders.filter((o) => o.date === today).reduce((s, o) => s + Number(o.total || 0), 0)
  const monthlyRevenue = paidOrders.filter((o) => (o.date || '').startsWith(thisMonth)).reduce((s, o) => s + Number(o.total || 0), 0)

  const exportRows = () =>
    downloadCsv(
      'nexora-sales-report.csv',
      ['Order', 'Date', 'Customer', 'Status', 'Subtotal', 'Discount', 'GST Included', 'Delivery', 'Total', 'Payment'],
      filtered.map((order) => [
        order.id,
        order.date,
        order.customer,
        order.status,
        order.subtotal ?? '',
        order.discount ?? 0,
        order.tax ?? 0,
        order.deliveryFee ?? 0,
        order.total,
        order.payment || ''
      ])
    )

  return (
    <>
      <div className="kpis">
        <div className="panel"><p>Valid Orders</p><h2>{paidOrders.length}</h2></div>
        <div className="panel"><p>Total Revenue</p><h2>{money(revenue)}</h2></div>
        <div className="panel"><p>Discounts Given</p><h2>{money(totalDiscounts)}</h2></div>
        <div className="panel"><p>Included GST</p><h2>{money(totalTax)}</h2></div>
        <div className="panel"><p>Units Sold</p><h2>{units}</h2></div>
        <div className="panel"><p>Today / This Month</p><h2>{money(dailyRevenue)} / {money(monthlyRevenue)}</h2></div>
      </div>

      <div className="toolbar">
        <input className="input grow" placeholder="Search order ID or customer..." value={q} onChange={(e) => setQ(e.target.value)} />
        <input className="input" type="date" aria-label="From date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <select className="input" value={productFilter} onChange={(e) => setProductFilter(e.target.value)} aria-label="Filter by product">
          <option value="">All Products</option>
          {allProducts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="input" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} aria-label="Filter by payment">
          <option value="">All Payments</option>
          <option value="UPI">UPI</option>
          <option value="Card">Card</option>
          <option value="Net Banking">Net Banking</option>
          <option value="Cash">Cash on Delivery</option>
        </select>
        <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="panel">
        <div className="between" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>Sales Report</h2>
          <div className="row" style={{ marginTop: 0 }}>
            <button type="button" className="btn ghost" onClick={() => window.print()}><Printer size={15} /> Print Report</button>
            <button type="button" className="btn ghost" onClick={exportRows}><Download size={15} /> Export CSV</button>
          </div>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Status</th><th>Payment</th><th>Discount</th><th>GST</th><th>Total</th></tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td><b>{order.id}</b></td>
                  <td>{order.date}</td>
                  <td>{order.customer}</td>
                  <td><span className={`status ${order.status}`}>{order.status}</span></td>
                  <td className="small muted">{order.payment || '—'}</td>
                  <td>{money(order.discount || 0)}</td>
                  <td>{money(order.tax || 0)}</td>
                  <td><b>{money(order.total)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <p className="muted">No matching sales records.</p>}
        </div>
      </div>
    </>
  )
}

function ImeiInventory() {
  const { imeiRecords, setImeiRecords, allProducts, notify, logActivity } = useStore()
  const [search, setSearch] = useState('')
  const [record, setRecord] = useState({ imei: '', productId: '', storage: '256 GB', status: 'In stock' })

  const selectedProduct = allProducts.find((p) => p.id === record.productId)

  const add = (event) => {
    event.preventDefault()
    const imei = record.imei.trim()
    if (!/^[\dA-Za-z-]{8,28}$/.test(imei)) return notify('Enter a fictional IMEI/serial (8–28 letters, numbers, or hyphens)', 'error')
    if (imeiRecords.some((item) => item.imei.toLowerCase() === imei.toLowerCase())) return notify('Duplicate IMEI / serial entry blocked', 'error')
    if (!selectedProduct) return notify('Choose a product for this record', 'error')

    setImeiRecords((items) => [
      {
        id: `imei-${Date.now()}`,
        imei,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        storage: record.storage || selectedProduct.storage?.[0]?.size || 'Standard',
        status: record.status,
        orderId: '',
        fictionalNote: 'Fictional demo identifier',
        updatedAt: new Date().toISOString()
      },
      ...items
    ])
    logActivity(`Fictional IMEI added for ${selectedProduct.name}`, 'inventory')
    setRecord({ imei: '', productId: '', storage: '256 GB', status: 'In stock' })
  }

  const updateStatus = (id, status) =>
    setImeiRecords((items) => items.map((item) => (item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item)))

  const remove = (item) => {
    setImeiRecords((items) => items.filter((recordItem) => recordItem.id !== item.id))
    logActivity(`Fictional IMEI removed for ${item.productName}`, 'inventory')
  }

  const visible = imeiRecords.filter((item) =>
    `${item.imei} ${item.productName} ${item.orderId || ''} ${item.status}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="panel">
      <h2>Fictional Device IMEI / Serial Register</h2>
      <p className="muted small">
        Sample demonstration identifiers only (not real Apple IMEIs). Never enter real device identifiers.
      </p>

      <form className="toolbar" onSubmit={add}>
        <input
          className="input grow"
          aria-label="Fictional IMEI or serial"
          placeholder="e.g. DEMO-IMEI-35901799"
          value={record.imei}
          onChange={(event) => setRecord({ ...record, imei: event.target.value })}
        />
        <select
          className="input"
          aria-label="Product"
          value={record.productId}
          onChange={(event) => {
            const p = allProducts.find((item) => item.id === event.target.value)
            setRecord({ ...record, productId: event.target.value, storage: p?.storage?.[0]?.size || 'Standard' })
          }}
        >
          <option value="">Select product</option>
          {allProducts.filter((p) => p.type === 'phone').map((product) => (
            <option key={product.id} value={product.id}>{product.name}</option>
          ))}
        </select>
        <select
          className="input"
          aria-label="Storage variant"
          value={record.storage}
          onChange={(e) => setRecord({ ...record, storage: e.target.value })}
        >
          {(selectedProduct?.storage?.length ? selectedProduct.storage : [{ size: '128 GB' }, { size: '256 GB' }, { size: '512 GB' }, { size: '1 TB' }]).map((s) => (
            <option key={s.size}>{s.size}</option>
          ))}
        </select>
        <select className="input" aria-label="Device status" value={record.status} onChange={(event) => setRecord({ ...record, status: event.target.value })}>
          {['In stock', 'Reserved', 'Sold', 'Returned', 'Service'].map((status) => <option key={status}>{status}</option>)}
        </select>
        <button type="submit" className="btn"><Plus size={16} /> Add Demo IMEI</button>
      </form>

      <input
        className="input"
        style={{ marginBottom: 12 }}
        placeholder="Search IMEI records, models, or order IDs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="scroll">
        <table>
          <thead>
            <tr><th>Fictional IMEI</th><th>Product</th><th>Storage</th><th>Status</th><th>Linked Order</th><th>Updated</th><th></th></tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td><b>{item.imei}</b><div className="muted small">{item.fictionalNote || 'Demo only'}</div></td>
                <td>{item.productName}</td>
                <td>{item.storage || '—'}</td>
                <td>
                  <select
                    className="input cell wide"
                    aria-label={`Status for ${item.imei}`}
                    value={item.status}
                    onChange={(event) => updateStatus(item.id, event.target.value)}
                  >
                    {['In stock', 'Reserved', 'Sold', 'Returned', 'Service'].map((status) => <option key={status}>{status}</option>)}
                  </select>
                </td>
                <td>{item.orderId || '—'}</td>
                <td className="small muted">{new Date(item.updatedAt).toLocaleDateString()}</td>
                <td>
                  <button type="button" className="link danger" aria-label={`Remove ${item.imei}`} onClick={() => remove(item)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <p className="muted">No matching IMEI records.</p>}
      </div>
    </div>
  )
}

function EmployeeManagement() {
  const { employees, setEmployees, notify, logActivity } = useStore()
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Sales associate', responsibilities: '' })

  const add = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return notify('Enter a name and valid email', 'error')
    if (employees.some((employee) => employee.email.toLowerCase() === email)) return notify('An employee with that email already exists', 'error')
    const employee = {
      id: `emp-${Date.now()}`,
      name,
      email,
      phone: form.phone.trim() || '9800000000',
      role: form.role,
      responsibilities: form.responsibilities.trim() || 'General store operations',
      active: true,
      addedAt: new Date().toISOString()
    }
    setEmployees((items) => [employee, ...items])
    logActivity(`Employee added: ${name} (${form.role})`, 'employee')
    setForm({ name: '', email: '', phone: '', role: 'Sales associate', responsibilities: '' })
  }

  const toggle = (employee) => {
    setEmployees((items) => items.map((item) => (item.id === employee.id ? { ...item, active: !item.active } : item)))
    logActivity(`Employee ${employee.name} marked ${employee.active ? 'Inactive' : 'Active'}`, 'employee')
  }

  const remove = (employee) => {
    setEmployees((items) => items.filter((item) => item.id !== employee.id))
    logActivity(`Employee removed: ${employee.name}`, 'employee')
  }

  return (
    <div className="panel">
      <h2>Store Employee Directory (Simulation)</h2>
      <p className="muted small">Frontend simulation only — not a real HR, payroll, or access-control system.</p>
      <form className="form" style={{ marginTop: 12 }} onSubmit={add}>
        <input className="input" aria-label="Employee name" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" aria-label="Employee email" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" aria-label="Employee phone" placeholder="Contact phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <select className="input" aria-label="Employee role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          {['Sales associate', 'Inventory manager', 'Store manager', 'Customer support'].map((role) => <option key={role}>{role}</option>)}
        </select>
        <input className="input" aria-label="Responsibilities" placeholder="Assigned responsibilities" value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
        <button type="submit" className="btn"><Plus size={16} /> Add Employee</button>
      </form>

      {employees.map((employee) => (
        <div key={employee.id} className="between line-row" style={{ flexWrap: 'wrap' }}>
          <div>
            <b>{employee.name}</b> <span className="tag">{employee.role}</span>
            <p className="muted small">{employee.email} · {employee.phone || '—'} · {employee.responsibilities || 'Store duties'}</p>
          </div>
          <div className="row" style={{ marginTop: 0 }}>
            <span className={`status ${employee.active ? 'Delivered' : 'Cancelled'}`}>{employee.active ? 'Active' : 'Inactive'}</span>
            <button type="button" className="link" onClick={() => toggle(employee)}>{employee.active ? 'Deactivate' : 'Activate'}</button>
            <button type="button" className="link danger" onClick={() => remove(employee)}>Remove</button>
          </div>
        </div>
      ))}
      {!employees.length && <p className="muted">No employees in the directory.</p>}
    </div>
  )
}

function ActivityCenter() {
  const { activity, markActivityRead, markAllActivityRead } = useStore()
  const [typeFilter, setTypeFilter] = useState('')
  const unread = useMemo(() => activity.filter((item) => !item.read).length, [activity])
  const list = activity.filter((a) => !typeFilter || a.type === typeFilter)

  return (
    <div className="panel">
      <div className="between" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Notifications &amp; Admin Activity Log</h2>
          <p className="muted small">{unread} unread · newest first</p>
        </div>
        <div className="row" style={{ marginTop: 0 }}>
          <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} aria-label="Filter activity type">
            <option value="">All Types</option>
            {['order', 'inventory', 'product', 'customer', 'return', 'employee', 'support', 'review'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <button type="button" className="btn ghost" onClick={markAllActivityRead} disabled={!unread}>
            Mark all read
          </button>
        </div>
      </div>

      {list.map((item) => (
        <div key={item.id} className="between line-row">
          <span>
            <b style={{ opacity: item.read ? 0.65 : 1 }}>{item.message}</b>
            <br />
            <span className="muted small">{formatDateTime(item.createdAt)} · {item.type}</span>
          </span>
          {!item.read ? (
            <button type="button" className="link" onClick={() => markActivityRead(item.id)}>Mark read</button>
          ) : (
            <span className="muted small">Read</span>
          )}
        </div>
      ))}
      {!list.length && <p className="muted">No matching activity records.</p>}
    </div>
  )
}

export default function Operations() {
  const [tab, setTab] = useState('Sales')
  return (
    <>
      <h1>Store Operations</h1>
      <div className="row tabs">
        {tabs.map((name) => (
          <button key={name} type="button" className={`chip ${tab === name ? 'on' : ''}`} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 'Sales' && <Sales />}
      {tab === 'IMEI' && <ImeiInventory />}
      {tab === 'Employees' && <EmployeeManagement />}
      {tab === 'Activity' && <ActivityCenter />}
    </>
  )
}
