import { Link } from 'react-router'
import { ArtistPacket, ArtistSkeletons } from '../components/ArtistPacket.jsx'
import { styleMap } from '../lib/artists.js'
import { ArrowIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import './ArtistsSection.css'

export default function ArtistsSection({ artists, styles }) {
  const styleById = styleMap(styles.data)
  const list = artists.data?.results ?? []

  return (
    <section className="section artists" aria-labelledby="artists-title" aria-busy={artists.status === 'loading'}>
      <div className="section-head artists-head">
        <h2 id="artists-title" className="section-title">Майстри студії</h2>
      </div>

      {artists.status === 'loading' && (
        <>
          <p className="visually-hidden" role="status">Завантажуємо майстрів…</p>
          <ArtistSkeletons />
        </>
      )}

      {artists.status === 'error' && (
        <ErrorPanel title="Не вдалося показати майстрів" error={artists.error} onRetry={artists.retry} />
      )}

      {artists.status === 'success' && list.length === 0 && (
        <EmptyPanel title="Майстри ще розкладають свої столи">
          <p className="status-panel-text">Поки можна почати з ескізу. Він знадобиться, коли майстри зʼявляться.</p>
          <Link to="/generate" className="button button--ghost">Створити ескіз</Link>
        </EmptyPanel>
      )}

      {artists.status === 'success' && list.length > 0 && (
        <>
          <ul className="artist-grid">
            {list.map((artist) => (
              <ArtistPacket key={artist.id} artist={artist} styleById={styleById} />
            ))}
          </ul>
          <Link to="/artists" className="section-more">
            <span>Портфоліо майстрів</span>
            <ArrowIcon />
          </Link>
        </>
      )}
    </section>
  )
}
