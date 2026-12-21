import { Route, Routes } from 'react-router-dom'
import AuthPage from './Pages/AuthPage'
import Home from './Pages/Home'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<AuthPage initialMode="login" />} />
      <Route path="/signup" element={<AuthPage initialMode="signup" />} />
    </Routes>
  )
}