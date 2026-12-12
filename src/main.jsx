import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import App from './App.jsx'
import { StoreProvider } from './context/StoreContext.jsx'
import './styles/base.css'
import './styles/store.css'
import './styles/admin.css'
import './styles/upgrades.css'
import './styles/nexora-theme.css'
import './styles/store-polish.css'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <StoreProvider>
        <App />
      </StoreProvider>
    </HashRouter>
  </MotionConfig>
)

