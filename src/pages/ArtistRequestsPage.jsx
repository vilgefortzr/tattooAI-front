import { useCallback, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import Pagination from '../artists/Pagination.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { RequestRowMeta, RequestSkeletons, StatusBadge } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getArtistRequests } from '../api/artistRequests.js'
import { formatRequests } from '../lib/requests.js'
import { initialsOf } from '../lib/artists.js'
import { STATUS_FILTERS, clientNameOf, coverOf, listHref, readStatus } from '../lib/artistRequests.js'
import { isMissingPage, pageCountOf, readPage, shownData } from '../lib/pagination.js'
import { revealActive } from '../lib/revealActive.js'
import '../artists/StyleFilter.css'
import '../requests/requests.css'
import '../requests/artistRequests.css'

const EMPTY_TEXT = {
  all: 'Щойно клієнт надішле вам свою ідею, заявка зʼявиться тут.',
  new: 'Нових заявок немає. Усі звернення розглянуто.',
  accepted: 'Прийнятих заявок немає. Призначені сеанси будуть тут.',
  completed: 'Завершених робіт поки немає.',
  declined: 'Відхилених заявок немає.',
  cancelled: 'Клієнти не скасовували заявок.',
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
          <RequestRowMeta request={request} />
        </span>
      </Link>
    </li>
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

  const view = shownData(requests)
  const list = view?.results ?? []
  const totalPages = pageCountOf(view?.count)
  const missingPage = isMissingPage(requests, page)
  const showEmpty = requests.status === 'success' && list.length === 0
  const hrefFor = (target) => listHref({ status, page: target })

  return (
    <div className="page page-stack">
      <title>Заявки клієнтів - tattooAI</title>
      <h1 className="page-title">Заявки клієнтів</h1>
      <StatusTabs active={status} />

      <section className="results" aria-labelledby="requests-count" aria-busy={requests.status === 'loading'}>
        <p id="requests-count" className="code results-count" role="status">
          {!view && requests.status === 'loading' && 'Завантажуємо заявки…'}
          {view && view.count > 0 && (
            <>
              {formatRequests(view.count)}
              {totalPages > 1 && ` · сторінка ${view.page} з ${totalPages}`}
            </>
          )}
        </p>

        {!view && requests.status === 'loading' && <RequestSkeletons square />}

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
