import { useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { useStore, money } from '../../context/StoreContext.jsx'

const valid = (orders) => orders.filter((o) => o.status !== 'Cancelled')
const PIE_COLORS = ['#2f6bff', '#1fa65a', '#f59e0b', '#6366f1', '#ec4899', '#e0474c', '#14b8a6']

export const daily = (orders) => {
  const map = {}
  valid(orders).forEach((o) => {
    map[o.date] = (map[o.date] || 0) + o.total
  })
  return Object.keys(map).sort().slice(-14).map((d) => ({ name: d.slice(5), value: map[d] }))
}

export const weekly = (orders) => {
  const map = {}
  valid(orders).forEach((o) => {
    const dt = new Date(o.date)
    if (Number.isNaN(dt.getTime())) return
    const start = new Date(dt)
    start.setDate(dt.getDate() - dt.getDay())
    const key = start.toISOString().slice(0, 10)
    map[key] = (map[key] || 0) + o.total
  })
  return Object.keys(map).sort().map((w) => ({ name: `Wk ${w.slice(5)}`, value: map[w] }))
}

export const monthly = (orders) => {
  const map = {}
  valid(orders).forEach((o) => {
    const m = o.date.slice(0, 7)
    map[m] = (map[m] || 0) + o.total
  })
  return Object.keys(map).sort().map((m) => ({
    name: new Date(m + '-02').toLocaleString('en', { month: 'short', year: '2-digit' }),
    value: map[m]
  }))
}

export const yearly = (orders) => {
  const map = {}
  valid(orders).forEach((o) => {
    const y = o.date.slice(0, 4)
    map[y] = (map[y] || 0) + o.total
  })
  return Object.keys(map).sort().map((y) => ({ name: y, value: map[y] }))
}

export const bestSellers = (orders) => {
  const map = {}
  valid(orders).forEach((o) =>
    o.items.forEach((i) => {
      map[i.name] = (map[i.name] || 0) + i.qty
    })
  )
  return Object.entries(map).map(([name, units]) => ({ name, units })).sort((a, b) => b.units - a.units)
}

export const salesByStorage = (orders) => {
  const map = {}
  valid(orders).forEach((o) =>
    o.items.forEach((i) => {
      const key = i.storage || 'Accessory / N/A'
      map[key] = (map[key] || 0) + i.qty
    })
  )
  return Object.entries(map).map(([name, units]) => ({ name, units })).sort((a, b) => b.units - a.units)
}

export const statusDistribution = (orders) => {
  const map = {}
  orders.forEach((o) => {
    map[o.status] = (map[o.status] || 0) + 1
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

export const SalesChart = ({ data, dataKey = 'value', isMoney = true }) => (
  <ResponsiveContainer width="100%" height={260}>
    <BarChart data={data} margin={{ left: 4, right: 4 }}>
      <CartesianGrid vertical={false} stroke="#e6e8ec" />
      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
      <YAxis
        width={52}
        tick={{ fontSize: 11 }}
        axisLine={false}
        tickLine={false}
        allowDecimals={false}
        tickFormatter={(v) => (isMoney ? `₹${Math.round(v / 1000)}k` : v)}
      />
      <Tooltip formatter={(v) => [isMoney ? money(v) : v, isMoney ? 'Revenue' : 'Units']} />
      <Bar dataKey={dataKey} fill="#2f6bff" radius={[6, 6, 0, 0]} maxBarSize={48} />
    </BarChart>
  </ResponsiveContainer>
)

export default function Analytics() {
  const { orders } = useStore()
  const [period, setPeriod] = useState('monthly')

  const good = valid(orders)
  const revenue = good.reduce((n, o) => n + o.total, 0)
  const rate = orders.length ? Math.round((orders.filter((o) => o.status === 'Delivered').length / orders.length) * 100) : 0
  const periodSeries =
    period === 'daily' ? daily(orders) : period === 'weekly' ? weekly(orders) : period === 'yearly' ? yearly(orders) : monthly(orders)

  const monthData = monthly(orders)
  const latestMonthRev = monthData[monthData.length - 1]?.value || 0
  const prevMonthRev = monthData[monthData.length - 2]?.value || 0
  const growth = prevMonthRev ? Math.round(((latestMonthRev - prevMonthRev) / prevMonthRev) * 100) : 0
  const statusData = statusDistribution(orders)

  return (
    <>
      <h1>Sales &amp; Store Analytics</h1>
      <div className="kpis">
        <div className="panel"><p>Total Valid Revenue</p><h2>{money(revenue)}</h2></div>
        <div className="panel"><p>Average Order Value</p><h2>{money(good.length ? revenue / good.length : 0)}</h2></div>
        <div className="panel"><p>Delivery Completion</p><h2>{rate}%</h2></div>
        <div className="panel"><p>Latest Month Growth</p><h2>{growth >= 0 ? `+${growth}%` : `${growth}%`}</h2></div>
      </div>

      <div className="panel">
        <div className="between" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Revenue Trend</h3>
          <div className="row" style={{ marginTop: 0 }}>
            {[['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']].map(([k, label]) => (
              <button key={k} type="button" className={`chip ${period === k ? 'on' : ''}`} onClick={() => setPeriod(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={270}>
          <AreaChart data={periodSeries} margin={{ left: 4, right: 8 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2f6bff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2f6bff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e6e8ec" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
            <YAxis width={54} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
            <Tooltip formatter={(v) => [money(v), 'Revenue']} />
            <Area type="monotone" dataKey="value" stroke="#2f6bff" strokeWidth={2.5} fill="url(#revGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="two">
        <div className="panel">
          <h3>Sales by iPhone Model (Units)</h3>
          <SalesChart data={bestSellers(orders).slice(0, 6)} dataKey="units" isMoney={false} />
        </div>
        <div className="panel">
          <h3>Sales by Storage Variant</h3>
          <SalesChart data={salesByStorage(orders)} dataKey="units" isMoney={false} />
        </div>
      </div>

      <div className="two">
        <div className="panel">
          <h3>Order Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={88} paddingAngle={3}>
                {statusData.map((entry, idx) => (
                  <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>Top-Selling Products Breakdown</h3>
          {bestSellers(orders).map((item, idx) => (
            <div key={item.name} className="between line-row">
              <span><b>#{idx + 1}</b> {item.name}</span>
              <b>{item.units} units</b>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
