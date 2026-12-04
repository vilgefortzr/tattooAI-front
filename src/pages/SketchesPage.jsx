import { useCallback, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import SketchTile from '../sketch/SketchTile.jsx'
import WorkViewer from '../artist/WorkViewer.jsx'
import { formatDate } from '../lib/dates.js'
import DeleteDialog from '../sketch/DeleteDialog.jsx'
import Pagination from '../artists/Pagination.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getStyles } from '../api/styles.js'
import { deleteSketch, getSketches } from '../api/sketches.js'
import { styleMap } from '../lib/artists.js'
import { deleteErrorOf } from '../lib/sketchErrors.js'
import { formatSketches } from '../lib/plural.js'
import './SketchesPage.css'

const PAGE_SIZE = 12
const viewerLabels = { item: 'Ескіз', previous: 'Попередній', next: 'Наступний' }

function readPage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

function pageHref(page) {
  return page > 1 ? `/sketches?page=${page}` : '/sketches'
}

function SketchSkeletons() {
  return (
    <ul className="sketch-grid" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="sketch-tile sketch-tile--loading">
          <span className="sketch-tile-well" />
          <span className="sketch-skeleton" />
          <span className="sketch-skeleton sketch-skeleton--short" />
        </li>
      ))}
    </ul>
  )
}

export default function SketchesPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const page = readPage(searchParams.get('page'))
  const styles = useApiResource(getStyles)
  const load = useCallback(({ signal }) => getSketches({ page, signal }).then((data) => ({ ...data, page })), [page])
  const sketches = useApiResource(load)
  const [target, setTarget] = useState(null)
  const [openIndex, setOpenIndex] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteFailed, setDeleteFailed] = useState(false)

  const view = sketches.status === 'success' ? sketches.data : sketches.status === 'loading' ? sketches.latest : null
  const list = view?.results ?? []
  const totalPages = Math.max(1, Math.ceil((view?.count ?? 0) / PAGE_SIZE))
  const missingPage = sketches.status === 'error' && sketches.error?.status === 404 && page > 1
  const styleById = styleMap(styles.data)
  const viewerItems = list.map((sketch) => ({
    id: sketch.id,
    image: sketch.image,
    style: sketch.style,
    title: formatDate(sketch.created_at) ?? 'Ескіз',
    description: sketch.prompt,
    alt: `Ескіз: ${sketch.prompt}`,
  }))

  const openDelete = (sketch) => {
    setDeleteFailed(false)
    setTarget(sketch)
  }

  const confirmDelete = async () => {
    if (!target || deleting) return
    setDeleting(true)
    setDeleteFailed(false)
    try {
      await deleteSketch(target.id)
      setTarget(null)
      if (list.length === 1 && page > 1) navigate(pageHref(page - 1), { replace: true })
      else sketches.retry()
    } catch (error) {
      setDeleteFailed(deleteErrorOf(error))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page sketches">
      <title>Мої ескізи - tattooAI</title>
      <h1 className="sketches-title">Мої ескізи</h1>

      <section className="sketches-results" aria-labelledby="sketches-count" aria-busy={sketches.status === 'loading'}>
        <p id="sketches-count" className="code sketches-count" role="status">
          {!view && sketches.status === 'loading' && 'Завантажуємо ескізи…'}
          {view && view.count > 0 && (
            <>
              {formatSketches(view.count)}
              {totalPages > 1 && ` · сторінка ${view.page} з ${totalPages}`}
            </>
          )}
        </p>

        {!view && sketches.status === 'loading' && <SketchSkeletons />}

        {missingPage && (
          <EmptyPanel title="Такої сторінки немає">
            <p className="status-panel-text">Можливо, частину ескізів видалено. Почніть з першої сторінки.</p>
            <Link to="/sketches" className="button button--ghost">До першої сторінки</Link>
          </EmptyPanel>
        )}

        {sketches.status === 'error' && !missingPage && (
          <ErrorPanel title="Не вдалося показати ескізи" error={sketches.error} onRetry={sketches.retry} />
        )}

        {view && list.length === 0 && (
          <EmptyPanel title="Тут поки порожньо">
            <p className="status-panel-text">Збережені ескізи зʼявляться тут. Створіть перший і натисніть «Зберегти».</p>
            <Link to="/generate" className="button button--ghost">Створити ескіз</Link>
          </EmptyPanel>
        )}

        {view && list.length > 0 && (
          <>
            <ul className="sketch-grid">
              {list.map((sketch, index) => (
                <SketchTile
                  key={sketch.id}
                  sketch={sketch}
                  styleName={styleById.get(sketch.style)?.name}
                  onOpen={() => setOpenIndex(index)}
                  onDelete={() => openDelete(sketch)}
                />
              ))}
            </ul>
            <WorkViewer
              works={viewerItems}
              index={openIndex !== null && openIndex < viewerItems.length ? openIndex : null}
              styleById={styleById}
              onChange={setOpenIndex}
              onClose={() => setOpenIndex(null)}
              labels={viewerLabels}
            />
            <Pagination current={view.page} total={totalPages} hrefFor={pageHref} label="Сторінки ескізів" />
          </>
        )}
      </section>

      <DeleteDialog
        sketch={target}
        pending={deleting}
        failed={deleteFailed}
        onConfirm={confirmDelete}
        onClose={() => setTarget(null)}
      />
    </div>
  )
}
