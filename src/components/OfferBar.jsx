import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight } from 'lucide-react'

export default function OfferBar() {
  return (
    <div className="offer-bar" role="region" aria-label="NEXORA promotion">
      <div className="wrap offer-bar-in">
        <span className="offer-badge">
          <Sparkles size={12} /> NEXORA offer
        </span>
        <p>
          Save 5% with code <b>NEXORA5</b>
        </p>
        <Link className="offer-link" to="/iphones">
          Shop iPhones <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  )
}
