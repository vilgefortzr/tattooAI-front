import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthContext.js'

export default function RequireAuth({ children }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="page">
        <p className="code auth-checking" role="status">Перевіряємо вхід…</p>
      </div>
    )
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
