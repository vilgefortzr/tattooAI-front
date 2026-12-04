import { useState } from 'react'
import WorkViewer from '../artist/WorkViewer.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import { initialsOf } from '../lib/artists.js'
import { formatDate } from '../lib/dates.js'
import { SIZE_LABELS, STATUS_LABELS, formatAppointment } from '../lib/requests.js'
import './requests.css'

const emptyStyles = new Map()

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

export function Attachments({ title, items, labels, altOf }) {
  const [openIndex, setOpenIndex] = useState(null)
  if (items.length === 0) return null
  const viewerItems = items.map((item, index) => ({
    id: item.id,
    image: item.image,
    title: labels.item,
    description: item.prompt,
    alt: altOf(item, index),
  }))

  return (
    <section className="request-section" aria-label={title}>
      <h2 className="code request-aside-title">{title}</h2>
      <ul className="attachment-grid">
        {items.map((item, index) => (
          <li key={item.id}>
            <button type="button" className="attachment-tile" onClick={() => setOpenIndex(index)} aria-haspopup="dialog">
              <img src={item.image} alt="" loading="lazy" decoding="async" width="600" height="600" />
              <span className="visually-hidden">Переглянути: {altOf(item, index)}</span>
            </button>
          </li>
        ))}
      </ul>
      <WorkViewer
        works={viewerItems}
        index={openIndex !== null && openIndex < viewerItems.length ? openIndex : null}
        styleById={emptyStyles}
        onChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
        labels={labels}
      />
    </section>
  )
}

function thumbClass(square) {
  return square ? 'request-thumb request-thumb--square' : 'request-thumb'
}

export function RequestSkeletons({ square = false }) {
  return (
    <ul className="request-list" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index}>
          <span className="request-row request-row--loading">
            <span className={thumbClass(square)} />
            <span className="request-row-body">
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--short" />
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function DetailSkeleton({ square = false }) {
  return (
    <div className="request-detail request-detail--loading" aria-hidden="true">
      <span className="skeleton-line request-skeleton-title" />
      <span className="skeleton-line skeleton-line--short" />
      <span className="request-row request-row--loading">
        <span className={thumbClass(square)} />
        <span className="request-row-body">
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-line--short" />
        </span>
      </span>
    </div>
  )
}

export function RequestRowMeta({ request }) {
  const slot = request.appointment ? formatAppointment(request.appointment) : null
  if (slot) {
    return (
      <span className="code request-row-meta">
        Сеанс: {slot.day}{slot.time && `, ${slot.time}`}
      </span>
    )
  }
  const date = formatDate(request.created_at)
  if (!date) return null
  return (
    <span className="code request-row-meta">
      Надіслано <time dateTime={request.created_at}>{date}</time>
    </span>
  )
}

export function AppointmentSlot({ appointment, pendingText }) {
  const slot = appointment ? formatAppointment(appointment) : null
  if (slot) {
    return (
      <div className="request-slot request-slot--set">
        <p className="code request-slot-label">Сеанс</p>
        <p className="request-slot-day">{slot.day}</p>
        {slot.time && <p className="request-slot-time">{slot.time}</p>}
      </div>
    )
  }
  if (!pendingText) return null
  return (
    <div className="request-slot">
      <p className="code request-slot-label">Сеанс</p>
      <p className="request-slot-empty">{pendingText}</p>
    </div>
  )
}

export function RequestIdea({ request }) {
  const date = formatDate(request.created_at)
  const facts = [
    request.placement && ['Місце', request.placement],
    request.size && ['Розмір', SIZE_LABELS[request.size] ?? request.size],
    date && ['Надіслано', <time key="date" dateTime={request.created_at}>{date}</time>],
  ].filter(Boolean)

  return (
    <section className="request-idea" aria-labelledby="request-idea-title">
      <h2 id="request-idea-title" className="request-section-title">Ідея</h2>
      <p className="request-description">{request.description}</p>
      {facts.length > 0 && (
        <dl className="request-facts">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="code">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export function StatusSection({ status, note, valueRef, children }) {
  return (
    <section className={`request-state request-state--${status}`} aria-labelledby="request-state-value">
      <p className="code request-state-label">Статус</p>
      <p id="request-state-value" ref={valueRef} tabIndex={valueRef ? -1 : undefined} className="request-state-value">
        {STATUS_LABELS[status] ?? status}
      </p>
      <p className="request-note">{note}</p>
      {children}
    </section>
  )
}

export function CommentSection({ title, text }) {
  if (!text) return null
  return (
    <section className="request-comment" aria-labelledby="request-comment-title">
      <h2 id="request-comment-title" className="code request-comment-label">{title}</h2>
      <p className="request-comment-text">{text}</p>
    </section>
  )
}
