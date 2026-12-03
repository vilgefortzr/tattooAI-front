import { Link } from 'react-router'
import { ArrowIcon, BackIcon } from '../components/Icons.jsx'
import './Pagination.css'

function pageItems(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? ['gap', page] : [page]))
}

export default function Pagination({ current, total, hrefFor, label = 'Сторінки каталогу' }) {
  if (total <= 1) return null

  return (
    <nav className="pagination" aria-label={label}>
      {current > 1 ? (
        <Link to={hrefFor(current - 1)} className="pagination-step" rel="prev">
          <BackIcon />
          <span className="pagination-step-label">Назад</span>
        </Link>
      ) : (
        <span className="pagination-step is-disabled" aria-hidden="true">
          <BackIcon />
          <span className="pagination-step-label">Назад</span>
        </span>
      )}
      <ul className="pagination-pages">
        {pageItems(current, total).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className="pagination-gap" aria-hidden="true">…</li>
          ) : (
            <li key={item}>
              <Link
                to={hrefFor(item)}
                className="pagination-page"
                aria-current={item === current ? 'page' : undefined}
                aria-label={`Сторінка ${item}`}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
      {current < total ? (
        <Link to={hrefFor(current + 1)} className="pagination-step" rel="next">
          <span className="pagination-step-label">Далі</span>
          <ArrowIcon />
        </Link>
      ) : (
        <span className="pagination-step is-disabled" aria-hidden="true">
          <span className="pagination-step-label">Далі</span>
          <ArrowIcon />
        </span>
      )}
    </nav>
  )
}
