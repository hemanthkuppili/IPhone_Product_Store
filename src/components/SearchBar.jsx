import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import ProductVisual from './ProductVisual.jsx'
import { useStore } from '../context/StoreContext'

export default function SearchBar({ onClose }) {
  const { products } = useStore()
  const panelRef = useRef(null)
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const found = query ? products.filter((p) => p.name.toLowerCase().includes(query)).slice(0, 6) : []

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!panelRef.current?.contains(event.target)) onClose()
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  return (
    <div className="search-panel" ref={panelRef} role="dialog" aria-label="Search products">
      <div className="between search-head">
        <h3>Search</h3>
        <button className="icon-btn" onClick={onClose} aria-label="Close search"><X size={18} /></button>
      </div>
      <input autoFocus className="input" placeholder="Search iPhones and accessories" value={q} onChange={(e) => setQ(e.target.value)} />
      {query && (
        <ul className="search-list">
          {found.map((p) => (
            <li key={p.id}>
              <Link to={`/product/${p.id}`} onClick={onClose}><ProductVisual product={p} className="thumb search-thumb" /><span>{p.name}</span></Link>
            </li>
          ))}
          {!found.length && <li className="muted">No products match “{q}”.</li>}
        </ul>
      )}
    </div>
  )
}
