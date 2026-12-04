import { CheckIcon } from '../components/Icons.jsx'
import { initialsOf } from '../lib/artists.js'
import { STATUS_LABELS } from '../lib/requests.js'
import './requests.css'

export function StatusBadge({ status }) {
  return (
    <span className={`code request-status request-status--${status}`}>
      {status === 'completed' && <CheckIcon width={16} height={16} />}
      <span className="visually-hidden">Статус: </span>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

export function ArtistThumb({ artist, className = 'request-thumb' }) {
  return (
    <span className={artist?.photo ? className : `${className} ${className}--empty`}>
      {artist?.photo ? (
        <img src={artist.photo} alt="" loading="lazy" decoding="async" width="600" height="800" />
      ) : (
        <span className="request-thumb-initials" aria-hidden="true">{initialsOf(artist?.display_name ?? '')}</span>
      )}
    </span>
  )
}
