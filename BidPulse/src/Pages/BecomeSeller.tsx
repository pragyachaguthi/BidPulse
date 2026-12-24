import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import type { SellerApplication } from '../types'

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-moss'
const labelClass = 'block text-sm font-semibold text-brand-forest mb-1'

export default function BecomeSeller() {
  const { user, loading: authLoading, refresh } = useAuth()
  const [application, setApplication] = useState<SellerApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [storeName, setStoreName] = useState('')
  const [storeDescription, setStoreDescription] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadApplication() {
    try {
      const data = await api<SellerApplication>('/seller_application')
      setApplication(data && data.status ? data : null)
    } catch {
      setApplication(null) // "No application found"
    }
  }

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    refresh() // picks up a role change if an admin approved us
    loadApplication().finally(() => setLoading(false))
  }, [user?.id])

  if (authLoading || loading) return <p className="p-8">Loading...</p>
  if (!user) return <Navigate to="/login" replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api('/seller_application', {
        method: 'POST',
        body: JSON.stringify({
          seller_application: {
            store_name: storeName,
            store_description: storeDescription,
            phone,
            message,
          },
        }),
      })
      setStoreName('')
      setStoreDescription('')
      setPhone('')
      setMessage('')
      await loadApplication()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your application')
    } finally {
      setSubmitting(false)
    }
  }

  const status = application?.status
  const showForm = !application || status === 'rejected'

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-brand-forest">Become a Seller</h1>
        <p className="text-sm text-gray-600 mt-1">
          Tell us about your store. An admin reviews every application.
        </p>

        <div className="mt-6 space-y-5">
          {user.role === 'seller' && (
            <div className="rounded-xl border border-brand-moss bg-brand-moss/20 p-5">
              <p className="font-semibold text-brand-forest">You're an approved seller.</p>
              <Link to="/sell" className="text-sm font-semibold text-brand-teal hover:underline">
                Create your first auction →
              </Link>
            </div>
          )}

          {user.role === 'admin' && (
            <p className="rounded-xl border border-gray-200 bg-white p-5 text-gray-700">
              Admins don't need to apply.
            </p>
          )}

          {user.role === 'bidder' && status === 'pending' && (
            <div className="rounded-xl border border-brand-rosy bg-brand-rosy/20 p-5">
              <p className="font-semibold text-brand-forest">Your application is being reviewed.</p>
              <p className="text-sm text-gray-700 mt-1">
                Check back soon. Once it's approved, a Sell link appears in the menu.
              </p>
              {application?.store_name && (
                <p className="text-sm text-gray-700 mt-3">
                  Store: <strong>{application.store_name}</strong>
                </p>
              )}
            </div>
          )}

          {user.role === 'bidder' && status === 'rejected' && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="font-semibold text-red-800">Your last application was not approved.</p>
              <p className="text-sm text-gray-700 mt-1">You can apply again below.</p>
            </div>
          )}

          {user.role === 'bidder' && showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
            >
              {error && (
                <p className="text-sm text-red-800 bg-red-50 rounded-lg px-3 py-2">{error}</p>
              )}

              <div>
                <label className={labelClass}>Store name</label>
                <input
                  required
                  maxLength={80}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Kali Music House"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Store description</label>
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="What kind of store is it?"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone number</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977 9812345678"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  What do you plan to sell? <span className="font-normal text-gray-500">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Items, experience, anything the admin should know"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-brand-forest text-white font-semibold px-6 py-2.5 hover:bg-brand-teal disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}