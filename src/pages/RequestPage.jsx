import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BackIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import WorkViewer from '../artist/WorkViewer.jsx'
import { ArtistThumb } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { cancelRequest, getRequest } from '../api/requests.js'
import { formatDate } from '../lib/dates.js'
import { SIZE_LABELS, STATUS_LABELS, formatAppointment } from '../lib/requests.js'
import '../requests/requests.css'

const emptyStyles = new Map()

const STATUS_NOTES = {
  new: 'Майстер ще не відповів. Поки заявка нова, її можна скасувати.',
  accepted: 'Майстер прийняв заявку.',
  declined: 'Майстер відхилив заявку.',
  cancelled: 'Ви скасували цю заявку.',
  completed: 'Роботу завершено.',
}

function Attachments({ title, items, labels, altOf }) {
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

function Appointment({ request }) {
  const slot = request.appointment ? formatAppointment(request.appointment) : null
  if (slot) {
    return (
      <div className="request-slot request-slot--set">
        <p className="code request-slot-label">Сеанс</p>
        <p className="request-slot-day">{slot.day}</p>
        {slot.time && <p className="request-slot-time">{slot.time}</p>}
      </div>
    )
  }
  if (request.status !== 'new' && request.status !== 'accepted') return null
  return (
    <div className="request-slot">
      <p className="code request-slot-label">Сеанс</p>
      <p className="request-slot-empty">Час ще не призначено. Майстер запропонує його після розгляду заявки.</p>
    </div>
  )
}

function RequestDetails({ request, onCancel }) {
  const date = formatDate(request.created_at)
  const facts = [
    request.placement && ['Місце', request.placement],
    request.size && ['Розмір', SIZE_LABELS[request.size] ?? request.size],
    date && ['Надіслано', <time key="date" dateTime={request.created_at}>{date}</time>],
  ].filter(Boolean)

  return (
    <article className="request-detail">
      <h1 className="request-title">Заявка</h1>

      <section className={`request-state request-state--${request.status}`} aria-labelledby="request-state-value">
        <p className="code request-state-label">Статус</p>
        <p id="request-state-value" className="request-state-value">{STATUS_LABELS[request.status] ?? request.status}</p>
        <p className="request-note">{STATUS_NOTES[request.status]}</p>
        {request.status === 'new' && (
          <button type="button" className="button button--ghost request-cancel" onClick={onCancel} aria-haspopup="dialog">
            Скасувати заявку
          </button>
        )}
      </section>

      {request.artist_comment && (
        <section className="request-comment" aria-labelledby="request-comment-title">
          <h2 id="request-comment-title" className="code request-comment-label">Коментар майстра</h2>
          <p className="request-comment-text">{request.artist_comment}</p>
        </section>
      )}

      <div className="request-body">
        <div className="request-primary">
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
          <Attachments
            title="Ескізи"
            items={request.sketches}
            labels={{ item: 'Ескіз', previous: 'Попередній', next: 'Наступний' }}
            altOf={(item) => `Ескіз: ${item.prompt}`}
          />
        </div>

        <aside className="request-aside">
          <Link to={`/artists/${request.artist.id}`} className="request-artist">
            <ArtistThumb artist={request.artist} />
            <span className="request-artist-body">
              <span className="code request-artist-label">Майстер</span>
              <span className="request-artist-name">{request.artist.display_name}</span>
            </span>
          </Link>
          <Appointment request={request} />
          <Attachments
            title="Референси"
            items={request.references}
            labels={{ item: 'Референс', previous: 'Попередній', next: 'Наступний' }}
            altOf={(_, index) => `Референс ${index + 1}`}
          />
        </aside>
      </div>
    </article>
  )
}

function DetailSkeleton() {
  return (
    <div className="request-detail request-detail--loading" aria-hidden="true">
      <span className="skeleton-line request-skeleton-title" />
      <span className="skeleton-line skeleton-line--short" />
      <span className="request-row request-row--loading">
        <span className="request-thumb" />
        <span className="request-row-body">
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-line--short" />
        </span>
      </span>
    </div>
  )
}

export default function RequestPage() {
  const { id } = useParams()
  const load = useCallback(({ signal }) => getRequest(id, { signal }), [id])
  const resource = useApiResource(load)
  const [updated, setUpdated] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelFailed, setCancelFailed] = useState(false)

  const request = updated?.id === resource.data?.id && updated ? updated : resource.data
  const notFound = resource.status === 'error' && resource.error?.status === 404

  const confirmCancel = async () => {
    if (!request || cancelling) return
    setCancelling(true)
    setCancelFailed(false)
    try {
      setUpdated(await cancelRequest(request.id))
      setConfirming(false)
    } catch {
      setCancelFailed(true)
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="page request-page">
      <title>{request ? `Заявка до ${request.artist.display_name} - tattooAI` : 'Заявка - tattooAI'}</title>
      <Link to="/requests" className="back-link">
        <BackIcon />
        <span>Мої заявки</span>
      </Link>

      <div aria-busy={resource.status === 'loading'}>
        {resource.status === 'loading' && <DetailSkeleton />}
        {notFound && (
          <EmptyPanel title="Заявку не знайдено">
            <p className="status-panel-text">Можливо, посилання застаріло. Усі ваші заявки є у списку.</p>
            <Link to="/requests" className="button button--ghost">До моїх заявок</Link>
          </EmptyPanel>
        )}
        {resource.status === 'error' && !notFound && (
          <ErrorPanel title="Не вдалося показати заявку" error={resource.error} onRetry={resource.retry} />
        )}
        {request && (
          <RequestDetails
            request={request}
            onCancel={() => {
              setCancelFailed(false)
              setConfirming(true)
            }}
          />
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Скасувати заявку?"
        text={request ? `Заявку до майстра ${request.artist.display_name} буде скасовано. Відновити її не вийде, лише надіслати нову.` : ''}
        cancelLabel="Залишити"
        confirmLabel="Скасувати"
        pendingLabel="Скасовуємо…"
        failedText="Не вдалося скасувати заявку. Спробуйте ще раз."
        pending={cancelling}
        failed={cancelFailed}
        onConfirm={confirmCancel}
        onClose={() => setConfirming(false)}
      />
    </div>
  )
}
