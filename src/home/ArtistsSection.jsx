import { Fragment } from 'react'
import { Link } from 'react-router'
import Pouch from '../components/Pouch.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { formatYears } from '../lib/plural.js'
import './ArtistsSection.css'

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

function splitName(name) {
  const [first, ...rest] = name.trim().split(/\s+/)
  return { first, last: rest.join(' ') }
}

function styleNamesFor(artist, styleById) {
  return artist.styles.map((id) => styleById.get(id)).filter(Boolean)
}

function PacketImage({ artist }) {
  if (artist.photo) {
    return (
      <img
        src={artist.photo}
        alt={`Фото майстра ${artist.display_name}`}
        loading="lazy"
        decoding="async"
        width="600"
        height="800"
      />
    )
  }
  return (
    <div className="artist-photo-empty">
      <span className="artist-initials" aria-hidden="true">{initialsOf(artist.display_name)}</span>
      <span className="code">Фото скоро</span>
    </div>
  )
}

function ArtistPacket({ artist, styleById }) {
  const styleNames = styleNamesFor(artist, styleById)
  const { first, last } = splitName(artist.display_name)
  const hasImage = Boolean(artist.photo)
  return (
    <li>
      <Link to={`/artists/${artist.id}`} className="artist-packet">
        <Pouch variant={hasImage ? 'sealed' : 'draft'} className="artist-pouch">
          <div className="artist-photo">
            <PacketImage artist={artist} />
          </div>
          <div className="artist-label">
            <h3 className="artist-name">
              <span className="artist-name-part">{first}</span>
              {last && (
                <>
                  {' '}
                  <span className="artist-name-part">{last}</span>
                </>
              )}
            </h3>
            <p className="code artist-years">Досвід {formatYears(artist.experience_years)}</p>
            {styleNames.length > 0 && (
              <p className="code artist-styles"><span className="visually-hidden">Стилі: </span><span lang="en">
                {styleNames.map((name, index) => (
                  <Fragment key={name}>
                    {index > 0 && ' '}
                    <span className="artist-style">
                      {name}
                      {index < styleNames.length - 1 && <span className="artist-style-sep"> ·</span>}
                    </span>
                  </Fragment>
                ))}
              </span></p>
            )}
          </div>
        </Pouch>
      </Link>
    </li>
  )
}

function ArtistSkeletons() {
  return (
    <ul className="artist-grid" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index}>
          <Pouch variant="draft" className="artist-pouch artist-pouch--loading">
            <div className="artist-photo" />
            <div className="artist-label">
              <span className="skeleton-bar" />
              <span className="skeleton-bar skeleton-bar--short" />
            </div>
          </Pouch>
        </li>
      ))}
    </ul>
  )
}

export default function ArtistsSection({ artists, styles }) {
  const styleById = new Map((styles.data ?? []).map((style) => [style.id, style.name]))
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
