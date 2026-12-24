import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Clock, Gavel } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import type { Auction, Bid } from '../types'
import { formatPrice, imageSrc, timeLeft } from '../utils'

export default function AuctionDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [auction, setAuction] = useState<Auction | null>(null)
  const [bids, setBids] = useState<Bid[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [amount, setAmount] = useState('')
  const [bidError, setBidError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [, setTick] = useState(0)

  const load = useCallback(async () => {
    try {
      const a = await api<Auction>(`/auctions/${id}`)
      setAuction(a)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this auction')
    } finally {
      setLoading(false)
    }
    try {
      const data = await api<Bid[] | { bids: Bid[] }>(`/auctions/${id}/bids`)
      setBids(Array.isArray(data) ? data : data.bids)
    } catch {
      setBids(null) // no history endpoint: hide the section
    }
  }, [id])

  // Load once, re-render every second for the countdown, refresh data every 5 seconds
  useEffect(() => {
    load()
    const tick = setInterval(() => setTick((t) => t + 1), 1000)
    const refresh = setInterval(load, 5000)
    return () => {
      clearInterval(tick)
      clearInterval(refresh)
    }
  }, [load])

  if (loading) return <p className="p-8">Loading...</p>
  if (error || !auction) {
    return (
      <div className="min-h-screen bg-page">
        <Navbar />
        <p className="max-w-6xl mx-auto px-4 py-10 text-red-800">{error || 'Auction not found'}</p>
      </div>
    )
  }

  const ended = auction.status !== 'active' || new Date(auction.ends_at).getTime() <= Date.now()
  const minNext =
    auction.bids_count === 0
      ? auction.starting_price
      : auction.current_price + auction.min_increment
  const isOwnAuction = user?.id === auction.seller.id
  const image = imageSrc(auction.image_url)

  async function placeBid(e: FormEvent) {
    e.preventDefault()
    setBidError('')
    const value = Number(amount)
    if (!value || value < minNext) {
      setBidError(`Your bid must be at least ${formatPrice(minNext)}`)
      return
    }
    setSubmitting(true)
    try {
      await api(`/auctions/${id}/bids`, {
        method: 'POST',
        body: JSON.stringify({ bid: { amount: value } }),
      })
      await load()
      setAmount(String(value + auction!.min_increment))
    } catch (err) {
      setBidError(err instanceof Error ? err.message : 'Bid failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10">
        <Link to="/auctions" className="text-sm font-semibold text-brand-teal hover:underline">
          ← Back to auctions
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left: photo + details */}
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 overflow-hidden h-80 sm:h-96 bg-brand-moss/20 flex items-center justify-center text-brand-forest/30">
              {image ? (
                <img src={image} alt={auction.title} className="w-full h-full object-cover" />
              ) : (
                <Gavel size={64} />
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <p className="text-xs font-semibold text-gray-500">{auction.category.name}</p>
              <h1 className="mt-1 text-3xl font-bold text-brand-forest">{auction.title}</h1>
              <p className="mt-4 text-gray-700">{auction.description}</p>
              <dl className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-gray-500">Condition</dt>
                  <dd className="font-semibold text-brand-forest capitalize">{auction.condition}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Seller</dt>
                  <dd className="font-semibold text-brand-forest">{auction.seller.name}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Starting price</dt>
                  <dd className="font-semibold text-brand-forest">{formatPrice(auction.starting_price)}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: bidding */}
          <div className="space-y-6 self-start">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold rounded-full px-3 py-1 ${
                    ended ? 'bg-gray-200 text-gray-700' : 'bg-brand-moss/25 text-brand-forest'
                  }`}
                >
                  {ended ? 'Closed' : 'Live bidding'}
                </span>
                <span
                  className={`flex items-center gap-1 rounded-full text-xs font-semibold px-3 py-1 ${
                    ended ? 'bg-gray-200 text-gray-700' : 'bg-brand-rosy text-brand-forest'
                  }`}
                >
                  <Clock size={12} /> {ended ? 'Ended' : `Ends in ${timeLeft(auction.ends_at)}`}
                </span>
              </div>

              <p className="mt-5 text-xs text-gray-500">Current highest bid</p>
              <div className="flex items-end justify-between">
                <p className="text-4xl font-bold text-brand-forest">{formatPrice(auction.current_price)}</p>
                <p className="text-sm font-semibold text-gray-600">{auction.bids_count} bids</p>
              </div>

              {auction.status !== 'active' && (
                <p className="mt-4 text-sm text-gray-600 capitalize">Status: {auction.status}</p>
              )}

              {!ended && (
                <div className="mt-6 pt-5 border-t border-gray-100">
                  {!user && (
                    <p className="text-sm text-gray-700">
                      <Link to="/login" className="font-semibold text-brand-teal hover:underline">Log in</Link>{' '}
                      or{' '}
                      <Link to="/signup" className="font-semibold text-brand-teal hover:underline">sign up</Link>{' '}
                      to place a bid.
                    </p>
                  )}

                  {user && isOwnAuction && (
                    <p className="text-sm text-gray-700">You can't bid on your own auction.</p>
                  )}

                  {user && !isOwnAuction && (
                    <form onSubmit={placeBid} className="space-y-3">
                      <label className="block text-sm font-semibold text-brand-forest">Your bid (USD)</label>
                      {bidError && (
                        <p className="text-sm text-red-800 bg-red-50 rounded-lg px-3 py-2">{bidError}</p>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="any"
                          min={minNext}
                          value={amount}
                          placeholder={String(minNext)}
                          onChange={(e) => setAmount(e.target.value)}
                          className="flex-1 min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-moss"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-lg bg-brand-forest text-white font-semibold px-5 hover:bg-brand-teal disabled:opacity-60"
                        >
                          {submitting ? '...' : 'Place Bid'}
                        </button>
                      </div>
                      <p className="text-xs text-gray-600">
                        Minimum bid: <strong>{formatPrice(minNext)}</strong> (increment {formatPrice(auction.min_increment)})
                      </p>
                      <button
                        type="button"
                        onClick={() => setAmount(String(minNext))}
                        className="text-xs font-semibold text-brand-teal hover:underline"
                      >
                        Use minimum bid
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Bid history */}
            {bids && (
              <div className="bg-white rounded-xl border border-gray-200">
                <h2 className="px-6 py-4 font-bold text-brand-forest border-b border-gray-100">Bid history</h2>
                {bids.length === 0 ? (
                  <p className="px-6 py-4 text-sm text-gray-600">No bids yet. Be the first!</p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {[...bids]
                      .sort((a, b) => Number(b.amount) - Number(a.amount))
                      .map((b, i) => (
                        <li key={b.id} className="px-6 py-3 flex items-center justify-between text-sm">
                          <div>
                            <p className="font-semibold text-brand-forest">
                              {b.bidder.name}
                              {user?.id === b.bidder.id && ' (You)'}
                              {i === 0 && (
                                <span className="ml-2 text-xs font-semibold rounded-full bg-brand-moss/25 px-2 py-0.5">
                                  Highest
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">{new Date(b.created_at).toLocaleString()}</p>
                          </div>
                          <p className="font-bold text-brand-forest">{formatPrice(b.amount)}</p>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}