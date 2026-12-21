import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from './api'
import type { User } from './types'

const PATHS = {
  login: '/login',
  signup: '/signup',
  logout: '/logout', // guess, change if your route is different
  me: '/me', // guess, change if your route is different
}

interface AuthValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string, confirm: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

// Your API returns { user: {...} }
function extractUser(data: any): User {
  return data.user ?? data
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // On page load, ask Rails if the cookie is still valid
  useEffect(() => {
    api(PATHS.me)
      .then((data) => setUser(extractUser(data)))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    const data = await api(PATHS.login, {
      method: 'POST',
      body: JSON.stringify({ user: { email, password } }),
    })
    setUser(extractUser(data))
  }

  async function signup(name: string, email: string, password: string, confirm: string) {
    await api(PATHS.signup, {
      method: 'POST',
      body: JSON.stringify({
        user: { name, email, password, password_confirmation: confirm },
      }),
    })
    // Log in right after, whether or not Rails signs them in on signup
    await login(email, password)
  }

  async function logout() {
    await api(PATHS.logout, { method: 'DELETE' }).catch(() => {})
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}