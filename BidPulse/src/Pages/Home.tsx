import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Home() {
  const { user, loading, logout } = useAuth()

  if (loading) return <p className="p-8">Loading...</p>
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-brand-forest">Logged in as {user.email}</h1>
      <p className="text-gray-600">Role: {user.role}</p>
      <button
        onClick={logout}
        className="mt-4 rounded-lg bg-brand-forest text-white px-4 py-2 hover:bg-brand-teal"
      >
        Log out
      </button>
    </div>
  )
}