import { isArtist, useAuth } from './AuthContext.js'
import { AuthChecking, LoginRedirect } from './RequireAuth.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'

export default function RequireArtist({ children }) {
  const { status, user } = useAuth()
  if (status === 'loading') return <AuthChecking text="Перевіряємо доступ…" />
  if (status !== 'authenticated') return <LoginRedirect />
  if (!isArtist(user)) {
    return <NotFoundPage title="Розділ для майстрів" lead="Тут майстри студії розглядають заявки клієнтів. Ваші власні заявки зібрані в розділі «Мої заявки»." action={{ to: '/requests', label: 'Мої заявки' }} />
  }
  return children
}
