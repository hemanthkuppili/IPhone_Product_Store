import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingCart,
  Users,
  Boxes,
  Tags,
  Star,
  Percent,
  BarChart3,
  Settings,
  ArrowLeft,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react'
import Logo from './Logo.jsx'
import { useStore } from '../context/StoreContext.jsx'

const items = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/products', 'Products', Package],
  ['/admin/add', 'Add Product', PlusCircle],
  ['/admin/orders', 'Orders', ShoppingCart],
  ['/admin/customers', 'Customers', Users],
  ['/admin/inventory', 'Inventory', Boxes],
  ['/admin/categories', 'Categories', Tags],
  ['/admin/reviews', 'Reviews', Star],
  ['/admin/promotions', 'Coupons', Percent],
  ['/admin/analytics', 'Analytics', BarChart3],
  ['/admin/operations', 'Operations', ClipboardList],
  ['/admin/settings', 'Store Settings', Settings]
]

export default function AdminSidebar({ open, collapsed, onToggleCollapse }) {
  const navigate = useNavigate()
  const { adminSignOut, settings } = useStore()

  return (
    <aside className={`side ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
      <div className="between" style={{ paddingInline: 6 }}>
        {!collapsed && <Logo brandName={settings.brandName} />}
        <button
          type="button"
          className="icon-btn collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </div>
      {!collapsed && <p className="side-note">Admin · Store Management</p>}
      <nav aria-label="Admin navigation">
        {items.map(([to, name, Icon]) => (
          <NavLink key={to} to={to} end={to === '/admin'} title={collapsed ? name : undefined}>
            <Icon size={17} />
            {!collapsed && <span>{name}</span>}
          </NavLink>
        ))}
        <Link to="/" title={collapsed ? 'View Storefront' : undefined}>
          <ArrowLeft size={17} />
          {!collapsed && <span>View Storefront</span>}
        </Link>
        <button
          type="button"
          className="admin-logout"
          title={collapsed ? 'Sign out admin' : undefined}
          onClick={() => {
            adminSignOut()
            navigate('/admin/login', { replace: true })
          }}
        >
          <LogOut size={17} />
          {!collapsed && <span>Sign out admin</span>}
        </button>
      </nav>
    </aside>
  )
}
