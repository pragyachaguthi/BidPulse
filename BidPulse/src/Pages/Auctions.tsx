import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import AuctionCard from '../components/AuctionCard'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import type { Auction, Category } from '../types'

const SORT_OPTIONS = [
  { value: 'ending_soon', label: 'Ending soonest' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_low', label: 'Price: low to high' },
  { value: 'price_high', label: 'Price: high to low' },
]

export default function Auctions() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Current filters come from the URL
  const status = params.get('status') ?? 'active'
  const categoryId = params.get('category_id') ?? ''
  const sort = params.get('sort') ?? 'ending_soon'
  const q = params.get('q') ?? ''

  const [search, setSearch] = useState(q)

  // Load categories once
  useEffect(() => {
    api<Category[] | { categories: Category[] }>('/categories')
      .then((data) => setCategories(Array.isArray(data) ? data : data.categories))
      .catch(() => {})
  }, [])

  // Load auctions whenever a filter changes
  useEffect(() => {
    setLoading(true)
    setError('')
    const query = new URLSearchParams({ status, sort })
    if (categoryId) query.set('category_id', categoryId)
    if (q) query.set('q', q)

    api<Auction[]>(`/auctions?${query}`)
      .then(setAuctions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [status, categoryId, sort, q])

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    updateFilter('q', search.trim())
  }

  const pill = (active: boolean) =>
    `w-full text-left rounded-lg px-3 py-2 text-sm font-semibold ${
      active ? 'bg-brand-forest text-white' : 'text-brand-forest hover:bg-brand-moss/20'
    }`

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-brand-forest">
              {status === 'closed' ? 'Ended Auctions' : 'Live Auctions'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {loading ? 'Loading...' : `${auctions.length} ${auctions.length === 1 ? 'auction' : 'auctions'} found`}
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            Sort by
            <select
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-brand-forest font-semibold"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* Filters */}
          <aside className="bg-white rounded-xl border border-gray-200 p-5 space-y-6 self-start">
            <form onSubmit={handleSearch} className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search auctions..."
                className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-moss"
              />
            </form>

            <div>
              <h2 className="text-sm font-bold text-brand-forest mb-2">Category</h2>
              <div className="space-y-1">
                <button className={pill(categoryId === '')} onClick={() => updateFilter('category_id', '')}>
                  All categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    className={pill(categoryId === String(c.id))}
                    onClick={() => updateFilter('category_id', String(c.id))}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-brand-forest mb-2">Status</h2>
              <div className="space-y-1">
                <button className={pill(status === 'active')} onClick={() => updateFilter('status', 'active')}>
                  Live
                </button>
                <button className={pill(status === 'closed')} onClick={() => updateFilter('status', 'closed')}>
                  Ended
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setSearch('')
                setParams(new URLSearchParams())
              }}
              className="text-sm font-semibold text-brand-teal hover:underline"
            >
              Reset all
            </button>
          </aside>

          {/* Results */}
          <section>
            {error && <p className="text-red-800">{error}</p>}
            {!loading && !error && auctions.length === 0 && (
              <p className="text-gray-600">No auctions match these filters.</p>
            )}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {auctions.map((a) => (
                <AuctionCard key={a.id} auction={a} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}