import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import Navbar from '../components/navbar'

type Mode = 'login' | 'signup'

const inputClass =
  'w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-moss'
const labelClass = 'block text-sm font-semibold text-brand-forest mb-1'

export default function AuthPage({ initialMode }: { initialMode: Mode }) {
  const { user, login, signup } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/" replace />

  function switchMode(next: Mode) {
    setMode(next)
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (mode === 'signup' && password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setSubmitting(true)
    try {
      if (mode === 'login') await login(email, password)
      else await signup(name, email, password, confirm)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const tab = (m: Mode, text: string) => (
    <button
      type="button"
      onClick={() => switchMode(m)}
      className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
        mode === m ? 'bg-brand-forest text-white' : 'text-brand-forest'
      }`}
    >
      {text}
    </button>
  )

  return (
    <div className="min-h-screen bg-page">
      <Navbar />
      <div className="flex justify-center px-4 pt-20">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm bg-white rounded-xl border border-gray-200 shadow-md p-8 space-y-4 self-start"
        >
          <div className="text-center">
            <h1 className="text-xl font-bold text-brand-forest">Welcome to BidPulse</h1>
            <p className="text-sm text-gray-600 mt-1">
              Join live auctions as a verified bidder or seller.
            </p>
          </div>

          <div className="flex gap-1 p-1 rounded-xl bg-page border border-gray-200">
            {tab('login', 'Log In')}
            {tab('signup', 'Sign Up')}
          </div>

          {error && (
            <p className="text-sm text-red-800 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          {mode === 'signup' && (
            <div>
              <label className={labelClass}>Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
          )}

          <div>
            <label className={labelClass}>Email address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>

          {mode === 'signup' && (
            <div>
              <label className={labelClass}>Confirm password</label>
              <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand-forest text-white font-semibold py-2.5 hover:bg-brand-teal disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log In to BidPulse'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}