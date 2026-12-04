import { Link } from 'react-router'
import { ArrowIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import './StylesSection.css'

function StyleSkeletons() {
  return (
    <ul className="style-list" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className="style-row style-row--loading">
          <span className="skeleton-line" />
        </li>
      ))}
    </ul>
  )
}

export default function StylesSection({ styles }) {
  const list = styles.data ?? []

  return (
    <section id="styles" className="section styles" aria-labelledby="styles-title" aria-busy={styles.status === 'loading'}>
      <div className="section-head">
        <h2 id="styles-title" className="section-title">Стилі</h2>
      </div>

      {styles.status === 'loading' && (
        <>
          <p className="visually-hidden" role="status">Завантажуємо стилі…</p>
          <StyleSkeletons />
        </>
      )}

      {styles.status === 'error' && (
        <ErrorPanel title="Не вдалося показати стилі" error={styles.error} onRetry={styles.retry} />
      )}

      {styles.status === 'success' && list.length === 0 && (
        <EmptyPanel title="Стилі ще не додані">
          <p className="status-panel-text">Тим часом подивіться на майстрів. У кожного свій почерк.</p>
          <Link to="/artists" className="button button--ghost">До майстрів</Link>
        </EmptyPanel>
      )}

      {styles.status === 'success' && list.length > 0 && (
        <ul className="style-list">
          {list.map((style) => (
            <li key={style.id} className="style-row">
              <Link to={`/artists?style=${encodeURIComponent(style.slug)}`} className="style-link">
                <span className="style-name" lang="en">{style.name}</span>
                {style.description && <span className="style-description">{style.description}</span>}
                <ArrowIcon className="style-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
