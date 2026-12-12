import { useState } from 'react'
import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { Modal } from '../../components/UI.jsx'
import { useStore, money } from '../../context/StoreContext.jsx'
import { seedCustomers } from '../../data/products.js'

export default function Customers() {
  const { orders, demoUsers, setDemoUsers, notify, logActivity } = useStore()
  const [q, setQ] = useState('')
  const [who, setWho] = useState(null)

  const customers = [
    ...demoUsers,
    ...seedCustomers.filter((seed) => !demoUsers.some((user) => user.id === seed.id))
  ]

  const list = customers.filter((c) => `${c.name} ${c.email} ${c.city || ''} ${c.phone || ''}`.toLowerCase().includes(q.toLowerCase()))
  const ordersOf = (id) => orders.filter((o) => o.customerId === id)
  const spentOf = (id) => ordersOf(id).filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + Number(o.total || 0), 0)

  const toggleBlock = (customer) => {
    const existsInDemo = demoUsers.some((u) => u.id === customer.id)
    if (!existsInDemo) {
      setDemoUsers((users) => [...users, { ...customer, blocked: !customer.blocked }])
    } else {
      setDemoUsers((users) => users.map((u) => (u.id === customer.id ? { ...u, blocked: !u.blocked } : u)))
    }
    const nextState = !customer.blocked
    logActivity(`Customer ${customer.name} ${nextState ? 'blocked' : 'unblocked'}`, 'customer')
    notify(`${customer.name} ${nextState ? 'blocked' : 'unblocked'}`)
  }

  return (
    <>
      <h1>Customer Management <span className="tag">{customers.length} records</span></h1>
      <input
        className="input"
        placeholder="Search customers by name, email, city, or phone..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>City</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name}</b></td>
                <td className="small">{c.email}<br /><span className="muted">{c.phone || '—'}</span></td>
                <td>{c.city || 'Not provided'}</td>
                <td>{ordersOf(c.id).length}</td>
                <td><b>{money(spentOf(c.id))}</b></td>
                <td>
                  <span className={`status ${c.blocked ? 'Cancelled' : 'Delivered'}`}>
                    {c.blocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td>
                  <div className="row nowrap" style={{ marginTop: 0 }}>
                    <button type="button" className="link" onClick={() => setWho(c)}>Profile &amp; Orders</button>
                    <button
                      type="button"
                      className={`icon-btn ${c.blocked ? 'blue' : 'danger'}`}
                      title={c.blocked ? 'Unblock account' : 'Block account'}
                      aria-label={`${c.blocked ? 'Unblock' : 'Block'} ${c.name}`}
                      onClick={() => toggleBlock(c)}
                    >
                      {c.blocked ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="muted">No customers match your search.</p>}
      </div>

      {who && (
        <Modal title={`${who.name} · Customer Profile`} onClose={() => setWho(null)}>
          <p className="small muted">{who.email} · {who.phone || 'No phone'} · {who.city || 'City not listed'}</p>
          <p className="small" style={{ margin: '8px 0 14px' }}>
            Total orders: <b>{ordersOf(who.id).length}</b> · Total spend: <b>{money(spentOf(who.id))}</b>
          </p>
          <h4>Purchase History</h4>
          {ordersOf(who.id).length ? (
            ordersOf(who.id).map((o) => (
              <div key={o.id} className="between line-row">
                <span>
                  <b>{o.id}</b> · {o.date}
                  <br />
                  <span className="muted small">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</span>
                </span>
                <span className={`status ${o.status}`}>{o.status}</span>
                <b>{money(o.total)}</b>
              </div>
            ))
          ) : (
            <p className="muted small">No orders placed by this customer yet.</p>
          )}
        </Modal>
      )}
    </>
  )
}
