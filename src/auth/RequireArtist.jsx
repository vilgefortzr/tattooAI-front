import { Navigate } from 'react-router'
import { isArtist, useAuth } from './AuthContext.js'

export default function RequireArtist({ children }) {
  const { status, user } = useAuth()

  if (status === 'loading') {
    return (
      <div className="page">
        <p className="code auth-checking" role="status">Перевіряємо доступ…</p>
      </div>
    )
  }

  if (status !== 'authenticated' || !isArtist(user)) {
    return <Navigate to="/" replace />
  }

  return children
}
