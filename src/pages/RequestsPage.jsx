import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'
import Pagination from '../artists/Pagination.jsx'
import { PlusIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { ArtistThumb, StatusBadge } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getRequests } from '../api/requests.js'
import { formatDate } from '../lib/dates.js'
import { formatAppointment } from '../lib/requests.js'
import { pluralize } from '../lib/plural.js'
import '../requests/requests.css'

const PAGE_SIZE = 12

function readPage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

function pageHref(page) {
  return page > 1 ? `/requests?page=${page}` : '/requests'
}

function formatRequests(count) {
  return `${count} ${pluralize(count, { one: 'заявка', few: 'заявки', many: 'заявок' })}`
}

function RequestRow({ request }) {
  const date = formatDate(request.created_at)
  const slot = request.appointment ? formatAppointment(request.appointment) : null
  return (
    <li>
      <Link to={`/requests/${request.id}`} className={`request-row request-row--${request.status}`}>
        <ArtistThumb artist={request.artist} />
        <span className="request-row-body">
          <span className="request-row-head">
            <span className="request-row-artist">{request.artist?.display_name}</span>
            <StatusBadge status={request.status} />
          </span>
          <span className="request-row-text">{request.description}</span>
          {slot && (
            <span className="code request-row-meta">
              Сеанс: {slot.day}{slot.time && `, ${slot.time}`}
            </span>
          )}
          {!slot && date && (
            <span className="code request-row-meta">
              Надіслано <time dateTime={request.created_at}>{date}</time>
            </span>
          )}
        </span>
      </Link>
    </li>
  )
}

function RequestSkeletons() {
  return (
    <ul className="request-list" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index}>
          <span className="request-row request-row--loading">
            <span className="request-thumb" />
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

export default function RequestsPage() {
  const [searchParams] = useSearchParams()
  const page = readPage(searchParams.get('page'))
  const load = useCallback(({ signal }) => getRequests({ page, signal }).then((data) => ({ ...data, page })), [page])
  const requests = useApiResource(load)

  const view = requests.status === 'success' ? requests.data : requests.status === 'loading' ? requests.latest : null
  const list = view?.results ?? []
  const totalPages = Math.max(1, Math.ceil((view?.count ?? 0) / PAGE_SIZE))
  const missingPage = requests.status === 'error' && requests.error?.status === 404 && page > 1

  return (
    <div className="page requests">
      <title>Мої заявки - tattooAI</title>
      <div className="requests-head">
        <h1 className="requests-title">Мої заявки</h1>
        {list.length > 0 && (
          <Link to="/requests/new" className="button button--ghost">
            <PlusIcon />
            <span>Нова заявка</span>
          </Link>
        )}
      </div>

      <section className="requests-results" aria-labelledby="requests-count" aria-busy={requests.status === 'loading'}>
        <p id="requests-count" className="code requests-count" role="status">
          {!view && requests.status === 'loading' && 'Завантажуємо заявки…'}
          {view && view.count > 0 && (
            <>
              {formatRequests(view.count)}
              {totalPages > 1 && ` · сторінка ${view.page} з ${totalPages}`}
            </>
          )}
        </p>

        {!view && requests.status === 'loading' && <RequestSkeletons />}

        {missingPage && (
          <EmptyPanel title="Такої сторінки немає">
            <p className="status-panel-text">Почніть з першої сторінки заявок.</p>
            <Link to="/requests" className="button button--ghost">До першої сторінки</Link>
          </EmptyPanel>
        )}

        {requests.status === 'error' && !missingPage && (
          <ErrorPanel title="Не вдалося показати заявки" error={requests.error} onRetry={requests.retry} />
        )}

        {view && list.length === 0 && (
          <EmptyPanel title="Заявок поки немає">
            <p className="status-panel-text">Оберіть майстра, чиї роботи вам близькі, і надішліть йому свою ідею разом з ескізами.</p>
            <Link to="/artists" className="button button--ghost">Обрати майстра</Link>
          </EmptyPanel>
        )}

        {view && list.length > 0 && (
          <>
            <ul className="request-list">
              {list.map((request) => (
                <RequestRow key={request.id} request={request} />
              ))}
            </ul>
            <Pagination current={view.page} total={totalPages} hrefFor={pageHref} label="Сторінки заявок" />
          </>
        )}
      </section>
    </div>
  )
}
