import { useCallback } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { useAuth } from '../auth/AuthContext.js'
import Pouch from '../components/Pouch.jsx'
import { BackIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import WorkGallery from '../artist/WorkGallery.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getStyles } from '../api/styles.js'
import { getArtist } from '../api/artists.js'
import { formatYears } from '../lib/plural.js'
import { initialsOf, splitName, styleMap, stylesOf } from '../lib/artists.js'
import '../components/ArtistPacket.css'
import './ArtistPage.css'

function ArtistPortrait({ artist }) {
  return (
    <Pouch variant={artist.photo ? 'sealed' : 'draft'} seal={false} className="profile-pouch">
      <div className="profile-photo">
        {artist.photo ? (
          <img
            src={artist.photo}
            alt={`Фото майстра ${artist.display_name}`}
            fetchPriority="high"
            decoding="async"
            width="600"
            height="800"
          />
        ) : (
          <div className="artist-photo-empty">
            <span className="artist-initials" aria-hidden="true">{initialsOf(artist.display_name)}</span>
            <span className="code">Фото скоро</span>
          </div>
        )}
      </div>
    </Pouch>
  )
}

function requestSearch(artistId, sketchId) {
  const params = new URLSearchParams({ artist: String(artistId) })
  if (sketchId) params.set('sketch', sketchId)
  return `?${params}`
}

function ArtistProfile({ artist, styleById, sketchId }) {
  const { first, last } = splitName(artist.display_name)
  const styles = stylesOf(artist, styleById)
  const { status, user } = useAuth()
  const search = requestSearch(artist.id, sketchId)
  const signedIn = status === 'authenticated'
  const ownProfile = signedIn && user?.artist_profile_id === artist.id

  return (
    <>
      <title>{`${artist.display_name} - tattooAI`}</title>
      <header className="profile">
        <ArtistPortrait artist={artist} />
        <div className="profile-id">
          <h1 className="profile-name">
            <span className="profile-name-part">{first}</span>
            {last && (
              <>
                {' '}
                <span className="profile-name-part">{last}</span>
              </>
            )}
          </h1>
          <dl className="profile-facts">
            <div>
              <dt className="code">Досвід</dt>
              <dd className="code">{formatYears(artist.experience_years)}</dd>
            </div>
            {styles.length > 0 && (
              <div>
                <dt className="code">Стилі</dt>
                <dd>
                  <ul className="profile-styles">
                    {styles.map((style) => (
                      <li key={style.id}>
                        <Link to={`/artists?style=${encodeURIComponent(style.slug)}`} className="code profile-style" lang="en">
                          {style.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </div>
        <div className="profile-about">
          {artist.bio && <p className="profile-bio">{artist.bio}</p>}
          {ownProfile ? (
            <Link to="/artist/requests" className="button button--ghost">Кабінет майстра</Link>
          ) : (
            <Link
              to={signedIn ? `/requests/new${search}` : '/login'}
              state={signedIn ? undefined : { from: { pathname: '/requests/new', search } }}
              className="button button--steel"
            >
              Записатися
            </Link>
          )}
        </div>
      </header>
      <WorkGallery works={artist.works ?? []} styleById={styleById} artistName={first} />
    </>
  )
}

function ProfileSkeleton() {
  return (
    <div className="profile profile--loading" aria-hidden="true">
      <Pouch variant="draft" seal={false} className="profile-pouch">
        <div className="profile-photo" />
      </Pouch>
      <div className="profile-id">
        <span className="skeleton-line profile-skeleton-name" />
        <span className="skeleton-line skeleton-line--short" />
      </div>
    </div>
  )
}

export default function ArtistPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const [searchParams] = useSearchParams()
  const sketchId = searchParams.get('sketch')
  const from = typeof state?.from === 'string' && state.from.startsWith('?') ? state.from : sketchId ? `?sketch=${encodeURIComponent(sketchId)}` : ''
  const styles = useApiResource(getStyles)
  const loadArtist = useCallback(({ signal }) => getArtist(id, { signal }), [id])
  const artist = useApiResource(loadArtist)
  const notFound = artist.status === 'error' && artist.error?.status === 404

  return (
    <article className="page artist-page" aria-busy={artist.status === 'loading'}>
      {!notFound && (
        <Link to={`/artists${from}`} className="back-link">
          <BackIcon />
          <span>{state?.from ? 'До каталогу' : 'Усі майстри'}</span>
        </Link>
      )}

      {artist.status === 'loading' && (
        <>
          <title>Майстер - tattooAI</title>
          <p className="visually-hidden" role="status">Завантажуємо сторінку майстра…</p>
          <ProfileSkeleton />
        </>
      )}

      {notFound && (
        <>
          <title>Майстра не знайдено - tattooAI</title>
          <h1 className="page-title profile-missing-title">Майстра не знайдено</h1>
          <EmptyPanel>
            <p className="status-panel-text">Можливо, посилання застаріло. Усі майстри студії зібрані в каталозі.</p>
            <Link to="/artists" className="button button--ghost">До каталогу</Link>
          </EmptyPanel>
        </>
      )}

      {artist.status === 'error' && !notFound && (
        <>
          <title>Майстер - tattooAI</title>
          <h1 className="visually-hidden">Сторінка майстра</h1>
          <ErrorPanel title="Не вдалося показати майстра" error={artist.error} onRetry={artist.retry} />
        </>
      )}

      {artist.status === 'success' && <ArtistProfile artist={artist.data} styleById={styleMap(styles.data)} sketchId={sketchId} />}
    </article>
  )
}
