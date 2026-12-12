import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import IntroAnimation from './components/IntroAnimation.jsx'
import Toast from './components/Toast.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import AuthModal from './components/AuthModal.jsx'
import CustomerLayout from './layouts/CustomerLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import Compare from './pages/Compare.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Wishlist from './pages/Wishlist.jsx'
import CustomerDashboard from './pages/CustomerDashboard.jsx'
import Invoice from './pages/Invoice.jsx'
import SignIn from './pages/SignIn.jsx'
import SignOut from './pages/SignOut.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import { About, Support, Privacy, Terms, NotFound } from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import ManageProducts from './pages/admin/ManageProducts.jsx'
import AddProduct from './pages/admin/AddProduct.jsx'
import ManageOrders from './pages/admin/ManageOrders.jsx'
import Customers from './pages/admin/Customers.jsx'
import Inventory from './pages/admin/Inventory.jsx'
import Analytics from './pages/admin/Analytics.jsx'
import Settings, { Categories, Reviews, Promotions } from './pages/admin/Settings.jsx'
import Operations from './pages/admin/Operations.jsx'
import { useStore } from './context/StoreContext.jsx'

function CustomerAccountRoute() {
  const { session } = useStore()
  const location = useLocation()
  return session ? <CustomerDashboard /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function CustomerProtectedRoute({ children }) {
  const { session, adminSession } = useStore()
  const location = useLocation()
  return session || adminSession?.role === 'admin'
    ? children
    : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function AdminRoute() {
  const { adminSession } = useStore()
  return adminSession?.role === 'admin' ? <AdminLayout /> : <Navigate to="/admin/login" replace />
}

export default function App() {
  const [intro, setIntro] = useState(() => !sessionStorage.getItem('nx_intro_seen'))
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  const done = () => {
    try {
      sessionStorage.setItem('nx_intro_seen', '1')
    } catch {
      /* ignore */
    }
    setIntro(false)
  }

  return (
    <ErrorBoundary>
      <AnimatePresence>{intro && <IntroAnimation onDone={done} />}</AnimatePresence>
      {!intro && (
        <>
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route index element={<Home />} />
              <Route path="iphones" element={<Products />} />
              <Route path="ipads" element={<Products type="tablet" />} />
              <Route path="mac" element={<Products type="laptop" />} />
              <Route path="headphones" element={<Products headphones />} />
              <Route path="accessories" element={<Products accessories />} />
              <Route path="product/:id" element={<ProductDetails />} />
              <Route path="compare" element={<Compare />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="account" element={<CustomerAccountRoute />} />
              <Route path="account/invoice/:id" element={<CustomerProtectedRoute><Invoice /></CustomerProtectedRoute>} />
              <Route path="login" element={<SignIn />} />
              <Route path="logout" element={<SignOut />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="support" element={<Support />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin/login" element={<AdminLogin />} />
            <Route path="admin" element={<AdminRoute />}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<ManageProducts />} />
              <Route path="add" element={<AddProduct />} />
              <Route path="edit/:id" element={<AddProduct />} />
              <Route path="orders" element={<ManageOrders />} />
              <Route path="customers" element={<Customers />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="categories" element={<Categories />} />
              <Route path="reviews" element={<Reviews />} />
              <Route path="promotions" element={<Promotions />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="operations" element={<Operations />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
          <CartDrawer />
          <AuthModal />
        </>
      )}
      <Toast />
    </ErrorBoundary>
  )
}
