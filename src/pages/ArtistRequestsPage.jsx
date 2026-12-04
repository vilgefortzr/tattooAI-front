import { useCallback, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import Pagination from '../artists/Pagination.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { StatusBadge } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getArtistRequests } from '../api/artistRequests.js'
import { formatDate } from '../lib/dates.js'
import { formatAppointment } from '../lib/requests.js'
import { initialsOf } from '../lib/artists.js'
import { STATUS_FILTERS, clientNameOf, coverOf, listHref, readStatus } from '../lib/artistRequests.js'
import { pluralize } from '../lib/plural.js'
import '../artists/StyleFilter.css'
import '../requests/requests.css'
import '../requests/artistRequests.css'

const PAGE_SIZE = 12

const EMPTY_TEXT = {
  all: 'Щойно клієнт надішле вам свою ідею, заявка зʼявиться тут.',
  new: 'Нових заявок немає. Усі звернення розглянуто.',
  accepted: 'Прийнятих заявок немає. Призначені сеанси будуть тут.',
  completed: 'Завершених робіт поки немає.',
  declined: 'Відхилених заявок немає.',
  cancelled: 'Клієнти не скасовували заявок.',
}

function readPage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

function formatRequests(count) {
  return `${count} ${pluralize(count, { one: 'заявка', few: 'заявки', many: 'заявок' })}`
}

function revealActive(list) {
  const tab = list?.querySelector('[aria-current]')
  if (!tab || list.scrollWidth <= list.clientWidth) return
  const box = list.getBoundingClientRect()
  const rect = tab.getBoundingClientRect()
  const inset = parseFloat(getComputedStyle(list).scrollPaddingInlineStart) || 0
  if (rect.left >= box.left + inset && rect.right <= box.right - inset) return
  list.scrollTo({ left: list.scrollLeft + rect.left - box.left - inset, behavior: 'instant' })
}

function StatusTabs({ active }) {
  const listRef = useRef(null)

  useEffect(() => {
    revealActive(listRef.current)
  }, [active])

  return (
    <nav className="style-filter" aria-label="Фільтр за статусом">
      <ul className="style-filter-list" ref={listRef}>
        {STATUS_FILTERS.map((filter) => (
          <li key={filter.label}>
            <Link
              to={listHref({ status: filter.value })}
              className="style-filter-link"
              aria-current={active === filter.value ? 'true' : undefined}
            >
              {filter.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ClientThumb({ request, name }) {
  const cover = coverOf(request)
  return (
    <span className={cover ? 'request-thumb request-thumb--square' : 'request-thumb request-thumb--square request-thumb--empty'}>
      {cover ? (
        <img src={cover} alt="" loading="lazy" decoding="async" width="600" height="600" />
      ) : (
        <span className="request-thumb-initials" aria-hidden="true">{initialsOf(name)}</span>
      )}
    </span>
  )
}

function ClientRequestRow({ request }) {
  const name = clientNameOf(request.client)
  const date = formatDate(request.created_at)
  const slot = request.appointment ? formatAppointment(request.appointment) : null
  return (
    <li>
      <Link to={`/artist/requests/${request.id}`} className={`request-row request-row--${request.status}`}>
        <ClientThumb request={request} name={name} />
        <span className="request-row-body">
          <span className="request-row-head">
            <span className="request-row-artist">{name}</span>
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
            <span className="request-thumb request-thumb--square" />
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

export default function ArtistRequestsPage() {
  const [searchParams] = useSearchParams()
  const status = readStatus(searchParams.get('status'))
  const page = readPage(searchParams.get('page'))
  const load = useCallback(
    ({ signal }) => getArtistRequests({ status, page, signal }).then((data) => ({ ...data, page, status })),
    [status, page],
  )
  const requests = useApiResource(load)

  const view = requests.status === 'success' ? requests.data : requests.status === 'loading' ? requests.latest : null
  const list = view?.results ?? []
  const totalPages = Math.max(1, Math.ceil((view?.count ?? 0) / PAGE_SIZE))
  const missingPage = requests.status === 'error' && requests.error?.status === 404 && page > 1
  const showEmpty = requests.status === 'success' && list.length === 0
  const hrefFor = (target) => listHref({ status, page: target })

  return (
    <div className="page requests">
      <title>Заявки клієнтів - tattooAI</title>
      <h1 className="requests-title">Заявки клієнтів</h1>
      <StatusTabs active={status} />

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
            <Link to={listHref({ status })} className="button button--ghost">До першої сторінки</Link>
          </EmptyPanel>
        )}

        {requests.status === 'error' && !missingPage && (
          <ErrorPanel title="Не вдалося показати заявки" error={requests.error} onRetry={requests.retry} />
        )}

        {showEmpty && (
          <EmptyPanel title="Заявок немає">
            <p className="status-panel-text">{EMPTY_TEXT[status ?? 'all']}</p>
            {status && <Link to={listHref({})} className="button button--ghost">Усі заявки</Link>}
          </EmptyPanel>
        )}

        {view && list.length > 0 && (
          <>
            <ul className="request-list">
              {list.map((request) => (
                <ClientRequestRow key={request.id} request={request} />
              ))}
            </ul>
            <Pagination current={view.page} total={totalPages} hrefFor={hrefFor} label="Сторінки заявок" />
          </>
        )}
      </section>
    </div>
  )
}
