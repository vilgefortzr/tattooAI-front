import { useCallback, useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { ArtistPacket, ArtistSkeletons } from '../components/ArtistPacket.jsx'
import { styleMap } from '../lib/artists.js'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import StyleFilter from '../artists/StyleFilter.jsx'
import Pagination from '../artists/Pagination.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getStyles } from '../api/styles.js'
import { getArtists } from '../api/artists.js'
import { formatArtists } from '../lib/plural.js'
import './ArtistsPage.css'

const PAGE_SIZE = 12

function readPage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

function catalogHref(style, page, sketchId) {
  const params = new URLSearchParams()
  if (style) params.set('style', style)
  if (sketchId) params.set('sketch', sketchId)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/artists?${query}` : '/artists'
}

function CatalogEmpty({ style, styleName, stylesReady, sketchId }) {
  if (!style) {
    return (
      <EmptyPanel title="Майстри ще розкладають свої столи">
        <p className="status-panel-text">Поки можна почати з ескізу. Він знадобиться, коли майстри зʼявляться.</p>
        <Link to="/generate" className="button button--ghost">Створити ескіз</Link>
      </EmptyPanel>
    )
  }
  const title = styleName
    ? <>У стилі <span lang="en">{styleName}</span> поки немає майстрів</>
    : stylesReady
      ? 'Такого стилю в каталозі немає'
      : 'За цим стилем майстрів не знайдено'
  return (
    <EmptyPanel title={title}>
      <p className="status-panel-text">Оберіть інший стиль або подивіться всіх майстрів студії.</p>
      <Link to={catalogHref(null, 1, sketchId)} className="button button--ghost">Усі майстри</Link>
    </EmptyPanel>
  )
}

export default function ArtistsPage() {
  const [searchParams] = useSearchParams()
  const { search } = useLocation()
  const style = searchParams.get('style') || null
  const page = readPage(searchParams.get('page'))
  const sketchId = searchParams.get('sketch')

  const styles = useApiResource(getStyles)
  const loadArtists = useCallback(
    ({ signal }) => getArtists({ style, page, signal }).then((data) => ({ ...data, style, page })),
    [style, page],
  )
  const artists = useApiResource(loadArtists)

  const styleById = styleMap(styles.data)
  const activeStyle = styles.data?.find((item) => item.slug === style)
  const view = artists.status === 'success' ? artists.data : artists.status === 'loading' ? artists.latest : null
  const viewStyle = view ? styles.data?.find((item) => item.slug === view.style) : null
  const list = view?.results ?? []
  const totalPages = Math.max(1, Math.ceil((view?.count ?? 0) / PAGE_SIZE))
  const missingPage = artists.status === 'error' && artists.error?.status === 404 && page > 1
  const unknownStyle = Boolean(view?.style) && styles.status === 'success' && !viewStyle
  const retryAll = () => {
    artists.retry()
    if (styles.status === 'error') styles.retry()
  }

  const headingRef = useRef(null)
  const previousPage = useRef(page)
  useEffect(() => {
    if (previousPage.current === page) return
    previousPage.current = page
    headingRef.current?.scrollIntoView({ block: 'start' })
  }, [page])

  const pageTitle = activeStyle ? `Майстри ${activeStyle.name} - tattooAI` : 'Майстри - tattooAI'

  return (
    <div className="page catalog">
      <title>{pageTitle}</title>
      <header className="catalog-head">
        <h1 className="catalog-title" ref={headingRef}>Майстри</h1>
        <StyleFilter styles={styles} active={style} showRetry={artists.status !== 'error'} sketchId={sketchId} />
      </header>

      <section className="catalog-results" aria-labelledby="catalog-count" aria-busy={artists.status === 'loading'}>
        <p id="catalog-count" className="code catalog-count" role="status">
          {!view && artists.status === 'loading' && 'Завантажуємо майстрів…'}
          {view && unknownStyle && 'Стиль не знайдено'}
          {view && !unknownStyle && (
            <>
              {formatArtists(view.count)}
              {viewStyle && (
                <>
                  {' · '}
                  <span lang="en">{viewStyle.name}</span>
                </>
              )}
              {totalPages > 1 && ` · сторінка ${view.page} з ${totalPages}`}
            </>
          )}
        </p>

        {!view && artists.status === 'loading' && <ArtistSkeletons count={8} seal={false} />}

        {missingPage && (
          <EmptyPanel title="Такої сторінки в каталозі немає">
            <p className="status-panel-text">Можливо, майстрів стало менше. Почніть з першої сторінки.</p>
            <Link to={catalogHref(style, 1, sketchId)} className="button button--ghost">До першої сторінки</Link>
          </EmptyPanel>
        )}

        {artists.status === 'error' && !missingPage && (
          <ErrorPanel title="Не вдалося показати майстрів" error={artists.error} onRetry={retryAll} />
        )}

        {view && list.length === 0 && (
          <CatalogEmpty style={view.style} styleName={viewStyle?.name} stylesReady={styles.status === 'success'} sketchId={sketchId} />
        )}

        {view && list.length > 0 && (
          <>
            <ul className="artist-grid">
              {list.map((artist) => (
                <ArtistPacket key={artist.id} artist={artist} styleById={styleById} heading="h2" from={search} seal={false} sketchId={sketchId} />
              ))}
            </ul>
            <Pagination current={view.page} total={totalPages} hrefFor={(target) => catalogHref(view.style, target, sketchId)} />
          </>
        )}
      </section>
    </div>
  )
}
