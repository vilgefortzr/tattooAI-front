import { RetryIcon } from './Icons.jsx'
import './StatusPanel.css'

const UNAVAILABLE_STATUSES = [502, 503, 504]

export function ErrorPanel({ title, error, onRetry }) {
  const unavailable = error?.code === 'network_error' || UNAVAILABLE_STATUSES.includes(error?.status)
  const detail = unavailable
    ? 'Схоже, сервер зараз недоступний. Перевірте зʼєднання і спробуйте ще раз.'
    : 'Сервер відповів помилкою. Спробуйте ще раз за хвилину.'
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
