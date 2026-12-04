import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'
import Pagination from '../artists/Pagination.jsx'
import { PlusIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { ArtistThumb, RequestRowMeta, RequestSkeletons, StatusBadge } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getRequests } from '../api/requests.js'
import { formatRequests } from '../lib/requests.js'
import { isMissingPage, pageCountOf, readPage, shownData } from '../lib/pagination.js'
import '../requests/requests.css'

function pageHref(page) {
  return page > 1 ? `/requests?page=${page}` : '/requests'
}

function RequestRow({ request }) {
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
          <RequestRowMeta request={request} />
        </span>
      </Link>
    </li>
  )
}

export default function RequestsPage() {
  const [searchParams] = useSearchParams()
  const page = readPage(searchParams.get('page'))
  const load = useCallback(({ signal }) => getRequests({ page, signal }).then((data) => ({ ...data, page })), [page])
  const requests = useApiResource(load)

  const view = shownData(requests)
  const list = view?.results ?? []
  const totalPages = pageCountOf(view?.count)
  const missingPage = isMissingPage(requests, page)

  return (
    <div className="page page-stack">
      <title>Мої заявки - tattooAI</title>
      <div className="requests-head">
        <h1 className="page-title">Мої заявки</h1>
        {list.length > 0 && (
          <Link to="/requests/new" className="button button--ghost">
            <PlusIcon />
            <span>Нова заявка</span>
          </Link>
        )}
      </div>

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
