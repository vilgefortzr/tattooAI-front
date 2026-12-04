import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { RetryIcon } from '../components/Icons.jsx'
import './StyleFilter.css'

function filterHref(slug, sketchId) {
  const params = new URLSearchParams()
  if (slug) params.set('style', slug)
  if (sketchId) params.set('sketch', sketchId)
  const query = params.toString()
  return query ? `/artists?${query}` : '/artists'
}

function revealActive(list) {
  const chip = list?.querySelector('[aria-current]')
  if (!chip || list.scrollWidth <= list.clientWidth) return
  const box = list.getBoundingClientRect()
  const rect = chip.getBoundingClientRect()
  const inset = parseFloat(getComputedStyle(list).scrollPaddingInlineStart) || 0
  if (rect.left >= box.left + inset && rect.right <= box.right - inset) return
  list.scrollTo({ left: list.scrollLeft + rect.left - box.left - inset, behavior: 'instant' })
}

export default function StyleFilter({ styles, active, showRetry = true, sketchId }) {
  const list = styles.data ?? []
  const listRef = useRef(null)

  useEffect(() => {
    revealActive(listRef.current)
  }, [active, styles.status])

  return (
    <nav className="style-filter" aria-label="Фільтр за стилем" aria-busy={styles.status === 'loading'}>
      <ul className="style-filter-list" ref={listRef}>
        <li>
          <Link to={filterHref(null, sketchId)} className="style-filter-link" aria-current={active ? undefined : 'true'}>
            Усі стилі
          </Link>
        </li>
        {styles.status === 'loading' &&
          Array.from({ length: 5 }, (_, index) => (
            <li key={index} aria-hidden="true">
              <span className="style-filter-link style-filter-link--loading" />
            </li>
          ))}
        {list.map((style) => (
          <li key={style.id}>
            <Link
              to={filterHref(style.slug, sketchId)}
              className="style-filter-link"
              aria-current={active === style.slug ? 'true' : undefined}
              lang="en"
            >
              {style.name}
            </Link>
          </li>
        ))}
        {styles.status === 'error' && showRetry && (
          <li>
            <button type="button" className="style-filter-link style-filter-retry" onClick={styles.retry}>
              <RetryIcon />
              <span>Стилі не завантажились</span>
            </button>
          </li>
        )}
      </ul>
    </nav>
  )
}
