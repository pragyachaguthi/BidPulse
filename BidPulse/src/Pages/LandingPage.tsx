import { useEffect, useState } from 'react'
import { Gavel, ImagePlus, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import AuctionCard from '../components/AuctionCard'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import type { Auction } from '../types'

const steps = [
  { icon: ImagePlus, title: '1. List', text: 'Sellers add an item with a starting price, a bid increment and an end time.' },
  { icon: Gavel, title: '2. Bid', text: 'Bidders place bids while the countdown runs. Each bid must beat the last one.' },
  { icon: Trophy, title: '3. Win', text: 'When the timer ends, the highest bidder wins the auction.' },
]

export default function Landing() {
  const { user } = useAuth()
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    useEffect(() => {
    api<Auction[]>('/auctions?status=active&sort=ending_soon')
        .then((list) => setAuctions(list.slice(0, 4)))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }, [])

  return (
    <div className="min-h-screen bg-page">
      <Navbar />

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-brand-forest leading-tight">
          Bid live on rare finds,<br />win at the final bell.
        </h1>
        <p className="mt-5 text-gray-600 max-w-xl mx-auto">
          Browse live auctions, place bids in real time, or list your own items and watch the bids come in.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/auctions" className="rounded-lg bg-brand-forest text-white font-semibold px-6 py-3 hover:bg-brand-teal">
            Browse Auctions
          </Link>
          {!user && (
            <Link to="/signup" className="rounded-lg bg-white border border-gray-300 text-brand-forest font-semibold px-6 py-3 hover:border-brand-moss">
              Create Account
            </Link>
          )}
        </div>
      </section>

      {/* Ending soon */}
      <section className="bg-white border-y border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-brand-forest">Ending Soon</h2>
              <p className="text-sm text-gray-600">Auctions closing next.</p>
            </div>
            <Link to="/auctions" className="text-sm font-semibold text-brand-teal hover:underline">
              View all →
            </Link>
          </div>

          {loading && <p className="text-gray-600">Loading auctions...</p>}
          {error && <p className="text-red-800">{error}</p>}
          {!loading && !error && auctions.length === 0 && (
            <p className="text-gray-600">No live auctions right now.</p>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {auctions.map((a) => (
              <AuctionCard key={a.id} auction={a} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold text-brand-forest text-center mb-8">How BidPulse Works</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white rounded-xl border border-gray-200 p-6">
              <span className="w-10 h-10 rounded-lg bg-brand-moss/20 text-brand-forest flex items-center justify-center">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-semibold text-brand-forest">{title}</h3>
              <p className="mt-1 text-sm text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}