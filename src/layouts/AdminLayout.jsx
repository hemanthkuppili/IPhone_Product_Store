import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, Menu } from 'lucide-react'
import AdminSidebar from '../components/AdminSidebar.jsx'
import { useStore } from '../context/StoreContext.jsx'

export default function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { adminSignOut, activity } = useStore()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const unread = activity.filter((a) => !a.read).length

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="admin">
      <AdminSidebar open={open} collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="work">
        <header className="work-top">
          <button type="button" className="icon-btn side-toggle" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <span>Store Management Console · Local Simulation</span>
          <div className="row nowrap" style={{ marginLeft: 'auto', marginTop: 0 }}>
            <Link className="icon-btn" to="/admin/operations" aria-label={`Notifications, ${unread} unread`} title="Activity & Alerts">
              <Bell size={18} />
              {unread > 0 && <i className="badge">{unread}</i>}
            </Link>
            <button
              type="button"
              className="link"
              onClick={() => {
                adminSignOut()
                navigate('/admin/login', { replace: true })
              }}
            >
              Sign out
            </button>
          </div>
        </header>
        <motion.div key={pathname} className="work-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Outlet />
        </motion.div>
      </div>
    </div>
  )
}
