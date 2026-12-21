import { Gavel } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="bg-brand-forest">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg">
          <span className="w-9 h-9 rounded-lg bg-brand-teal flex items-center justify-center">
            <Gavel size={18} />
          </span>
          BidPulse
          <span className="w-2 h-2 rounded-full bg-brand-rosy" />
        </Link>
      </div>
    </header>
  )
}