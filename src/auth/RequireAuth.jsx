import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthContext.js'

export function AuthChecking({ text = 'Перевіряємо вхід…' }) {
  return (
    <div className="page">
      <p className="code auth-checking" role="status">{text}</p>
    </div>
  )
}

export function LoginRedirect() {
  const location = useLocation()
  const { expired } = useAuth()
  return <Navigate to="/login" replace state={{ from: location, expired }} />
}

export default function RequireAuth({ children }) {
  const { status } = useAuth()
  if (status === 'loading') return <AuthChecking />
  if (status !== 'authenticated') return <LoginRedirect />
  return children
}
