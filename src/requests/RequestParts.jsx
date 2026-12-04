import { useState } from 'react'
import WorkViewer from '../artist/WorkViewer.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import { initialsOf } from '../lib/artists.js'
import { STATUS_LABELS } from '../lib/requests.js'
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
