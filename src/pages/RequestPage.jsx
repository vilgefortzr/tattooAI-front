import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BackIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { AppointmentSlot, ArtistThumb, Attachments, CommentSection, DetailSkeleton, RequestIdea, StatusSection } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { cancelRequest, getRequest } from '../api/requests.js'
import { formErrorOf } from '../lib/apiErrors.js'
import '../requests/requests.css'

const STATUS_NOTES = {
  new: 'Майстер ще не відповів. Поки заявка нова, її можна скасувати.',
  accepted: 'Майстер прийняв заявку і призначив сеанс.',
  declined: 'Майстер відхилив заявку. Можна надіслати ідею іншому майстру.',
  cancelled: 'Ви скасували цю заявку.',
  completed: 'Роботу завершено.',
}

const PENDING_SLOT = 'Час ще не призначено. Майстер запропонує його після розгляду заявки.'

function cancelErrorOf(error) {
  if (error?.status === 400) return 'Майстер уже відповів на заявку, тому скасувати її не можна. Закрийте вікно, щоб побачити новий статус.'
  if (error?.status === 404) return 'Цієї заявки вже немає.'
  return formErrorOf(error, 'Не вдалося скасувати заявку. Спробуйте ще раз.')
}

function RequestDetails({ request, onCancel }) {
  return (
    <article className="request-detail">
      <h1 className="page-title">Заявка</h1>

      <StatusSection status={request.status} note={STATUS_NOTES[request.status]}>
        {request.status === 'new' && (
          <button type="button" className="button button--ghost request-cancel" onClick={onCancel} aria-haspopup="dialog">
            Скасувати заявку
          </button>
        )}
      </StatusSection>

      <CommentSection title="Коментар майстра" text={request.artist_comment} />

      <div className="request-body">
        <div className="request-primary">
          <RequestIdea request={request} />
          <Attachments
            title="Ескізи"
            items={request.sketches}
            labels={{ item: 'Ескіз', previous: 'Попередній', next: 'Наступний' }}
            altOf={(item) => `Ескіз: ${item.prompt}`}
          />
        </div>

        <aside className="request-aside">
          {request.artist && (
            <Link to={`/artists/${request.artist.id}`} className="request-artist">
              <ArtistThumb artist={request.artist} />
              <span className="request-artist-body">
                <span className="code request-artist-label">Майстер</span>
                <span className="request-artist-name">{request.artist.display_name}</span>
              </span>
            </Link>
          )}
          <AppointmentSlot
            appointment={request.appointment}
            pendingText={request.status === 'new' ? PENDING_SLOT : null}
          />
          <Attachments
            title="Референси"
            items={request.references}
            labels={{ item: 'Референс', previous: 'Попередній', next: 'Наступний' }}
            altOf={(_, index) => `Референс ${index + 1}`}
          />
        </aside>
      </div>
    </article>
  )
}

export default function RequestPage() {
  const { id } = useParams()
  const load = useCallback(({ signal }) => getRequest(id, { signal }), [id])
  const resource = useApiResource(load)
  const [updated, setUpdated] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)

  const request = updated?.id === resource.data?.id && updated ? updated : resource.data
  const notFound = resource.status === 'error' && resource.error?.status === 404
  const artistName = request?.artist?.display_name ?? ''

  const confirmCancel = async () => {
    if (!request || cancelling) return
    setCancelling(true)
    setCancelError(null)
    try {
      setUpdated(await cancelRequest(request.id))
      setConfirming(false)
    } catch (error) {
      setCancelError(cancelErrorOf(error))
    } finally {
      setCancelling(false)
    }
  }

  const closeDialog = () => {
    setConfirming(false)
    if (cancelError) {
      setCancelError(null)
      setUpdated(null)
      resource.retry()
    }
  }

  return (
    <div className="page page-stack">
      <title>{request ? `Заявка до ${artistName} - tattooAI` : 'Заявка - tattooAI'}</title>
      <Link to="/requests" className="back-link">
        <BackIcon />
        <span>Мої заявки</span>
      </Link>

      <div aria-busy={resource.status === 'loading'}>
        {resource.status === 'loading' && <DetailSkeleton />}
        {notFound && (
          <EmptyPanel title="Заявку не знайдено">
            <p className="status-panel-text">Можливо, посилання застаріло. Усі ваші заявки є у списку.</p>
            <Link to="/requests" className="button button--ghost">До моїх заявок</Link>
          </EmptyPanel>
        )}
        {resource.status === 'error' && !notFound && (
          <ErrorPanel title="Не вдалося показати заявку" error={resource.error} onRetry={resource.retry} />
        )}
        {request && (
          <RequestDetails
            request={request}
            onCancel={() => {
              setCancelError(null)
              setConfirming(true)
            }}
          />
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Скасувати заявку?"
        text={`Заявку до майстра ${artistName} буде скасовано. Відновити її не вийде, лише надіслати нову.`}
        cancelLabel="Залишити"
        confirmLabel="Скасувати"
        pendingLabel="Скасовуємо…"
        error={cancelError}
        pending={cancelling}
        onConfirm={confirmCancel}
        onClose={closeDialog}
      />
    </div>
  )
}
