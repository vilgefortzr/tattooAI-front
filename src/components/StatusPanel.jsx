import { RetryIcon } from './Icons.jsx'
import { isUnavailable } from '../lib/apiErrors.js'
import './StatusPanel.css'

function detailOf(error) {
  if (isUnavailable(error)) return 'Схоже, сервер зараз недоступний. Перевірте зʼєднання і спробуйте ще раз.'
  if (error?.status === 403) return 'У вас немає доступу до цих даних. Якщо ви змінили акаунт, оновіть сторінку.'
  if (error?.status === 429) return 'Забагато запитів поспіль. Зачекайте хвилину і спробуйте ще раз.'
  return 'Сервер відповів помилкою. Спробуйте ще раз за хвилину.'
}

export function ErrorPanel({ title, error, onRetry }) {
  const detail = detailOf(error)
  return (
    <div className="status-panel status-panel--error" role="alert">
      <p className="status-panel-title">{title}</p>
      <p className="status-panel-text">{detail}</p>
      <button type="button" className="button button--ghost" onClick={onRetry}>
        <RetryIcon />
        <span>Спробувати ще раз</span>
      </button>
    </div>
  )
}

export function EmptyPanel({ title, children }) {
  return (
    <div className="status-panel status-panel--empty">
      {title && <p className="status-panel-title">{title}</p>}
      {children}
    </div>
  )
}
