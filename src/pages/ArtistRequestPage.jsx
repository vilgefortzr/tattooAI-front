import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BackIcon, RetryIcon } from '../components/Icons.jsx'
import { EmptyPanel, ErrorPanel } from '../components/StatusPanel.jsx'
import { FieldError, FormAlert } from '../components/FieldError.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { AppointmentSlot, Attachments, CommentSection, DetailSkeleton, RequestIdea, StatusSection } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getArtistRequest, updateArtistRequest } from '../api/artistRequests.js'
import { formErrorOf } from '../lib/apiErrors.js'
import { clientNameOf, detailErrorsOf, listHref, todayValue, toOffsetIso, validateSlot } from '../lib/artistRequests.js'
import '../requests/requests.css'
import '../requests/artistRequests.css'

const STATUS_NOTES = {
  new: 'Клієнт чекає на відповідь. Призначте сеанс або відхиліть заявку.',
  accepted: 'Сеанс призначено. Після роботи позначте заявку завершеною.',
  declined: 'Ви відхилили цю заявку.',
  cancelled: 'Клієнт скасував цю заявку.',
  completed: 'Роботу завершено.',
}

const SLOT_FIELDS = ['date', 'starts_at', 'ends_at', 'artist_comment']

function isStale(error) {
  return error?.status === 409 || (error?.status === 400 && Boolean(error.details?.status))
}

function failureText(error) {
  if (isStale(error)) return 'Статус заявки вже змінився. Оновіть заявку, щоб побачити актуальний.'
  if (error?.status === 404) return 'Ця заявка вам більше недоступна.'
  return formErrorOf(error, 'Не вдалося зберегти відповідь. Спробуйте ще раз.')
}

function SlotField({ name, label, error, ...input }) {
  const id = `slot-${name}`
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
        <span className="field-required"> · обовʼязково</span>
      </label>
      <div className="field-control">
        <input
          id={id}
          name={name}
          className="field-input"
          required
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          {...input}
        />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function CommentField({ id, value, onChange, error, hint }) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        Коментар для клієнта
        <span className="field-optional"> · необовʼязково</span>
      </label>
      <textarea
        id={id}
        name="artist_comment"
        className="field-textarea artist-comment-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={[error && errorId, hintId].filter(Boolean).join(' ')}
      />
      <FieldError id={errorId} message={error} />
      <p id={hintId} className="field-hint">{hint}</p>
    </div>
  )
}

function AcceptForm({ request, onSaved, onStale }) {
  const formRef = useRef(null)
  const [values, setValues] = useState({ date: '', start: '', end: '', comment: '' })
  const [errors, setErrors] = useState({})
  const [alert, setAlert] = useState(null)
  const [pending, setPending] = useState(false)

  const update = (key, errorKey) => (event) => {
    const value = typeof event === 'string' ? event : event.target.value
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[errorKey]) return current
      const next = { ...current }
      delete next[errorKey]
      return next
    })
  }

  const focusFirst = (found) => {
    const first = SLOT_FIELDS.find((field) => found[field])
    const target = { date: 'slot-date', starts_at: 'slot-start', ends_at: 'slot-end', artist_comment: 'accept-comment' }[first]
    if (target) requestAnimationFrame(() => formRef.current?.querySelector(`#${target}`)?.focus())
  }

  const submit = async (event) => {
    event.preventDefault()
    if (pending) return
    setAlert(null)
    const { errors: found, startsAt, endsAt } = validateSlot(values)
    if (Object.keys(found).length > 0) {
      setErrors(found)
      focusFirst(found)
      return
    }
    setErrors({})
    setPending(true)
    try {
      const body = { status: 'accepted', starts_at: toOffsetIso(startsAt), ends_at: toOffsetIso(endsAt) }
      if (values.comment.trim()) body.artist_comment = values.comment.trim()
      onSaved(await updateArtistRequest(request.id, body))
    } catch (error) {
      const fieldErrors = detailErrorsOf(error.details)
      const known = Object.fromEntries(Object.entries(fieldErrors).filter(([field]) => SLOT_FIELDS.includes(field)))
      if (Object.keys(known).length > 0) {
        setErrors(known)
        focusFirst(known)
      } else {
        setAlert(failureText(error))
        if (isStale(error)) onStale()
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <form ref={formRef} className="artist-action artist-action--accept" onSubmit={submit} noValidate aria-labelledby="accept-title">
      <h2 id="accept-title" className="request-section-title">Призначити сеанс</h2>
      <SlotField
        name="date"
        label="Дата"
        type="date"
        min={todayValue()}
        value={values.date}
        onChange={update('date', 'date')}
        error={errors.date}
      />
      <div className="artist-slot-times">
        <SlotField
          name="start"
          label="Початок"
          type="time"
          step="300"
          value={values.start}
          onChange={update('start', 'starts_at')}
          error={errors.starts_at}
        />
        <SlotField
          name="end"
          label="Кінець"
          type="time"
          step="300"
          value={values.end}
          onChange={update('end', 'ends_at')}
          error={errors.ends_at}
        />
      </div>
      <CommentField
        id="accept-comment"
        value={values.comment}
        onChange={update('comment', 'artist_comment')}
        error={errors.artist_comment}
        hint="Наприклад, як підготуватися до сеансу. Клієнт побачить це у своїй заявці."
      />
      <FormAlert message={alert} />
      <button type="submit" className="button button--steel" aria-disabled={pending || undefined}>
        {pending ? 'Зберігаємо…' : 'Прийняти заявку'}
      </button>
    </form>
  )
}

function ClientCard({ client }) {
  if (!client) return null
  const name = clientNameOf(client)
  return (
    <section className="artist-client" aria-labelledby="artist-client-title">
      <h2 id="artist-client-title" className="code request-artist-label">Клієнт</h2>
      <p className="request-artist-name">{name}</p>
      {name !== client.username && <p className="code artist-client-handle">@{client.username}</p>}
      <ul className="artist-contacts">
        {client.email && (
          <li>
            <a href={`mailto:${client.email}`} className="artist-contact">
              <span className="code artist-contact-label">Пошта</span>
              <span className="artist-contact-value">{client.email}</span>
            </a>
          </li>
        )}
        {client.phone && (
          <li>
            <a href={`tel:${client.phone.replace(/[^\d+]/g, '')}`} className="artist-contact">
              <span className="code artist-contact-label">Телефон</span>
              <span className="artist-contact-value">{client.phone}</span>
            </a>
          </li>
        )}
      </ul>
      {!client.email && !client.phone && <p className="request-slot-empty">Клієнт не залишив контактів.</p>}
    </section>
  )
}

function RequestDetails({ request, stateRef, onSaved, onStale, onDecline, onComplete }) {
  return (
    <article className="request-detail">
      <h1 className="page-title artist-request-title">{clientNameOf(request.client)}</h1>

      <StatusSection status={request.status} note={STATUS_NOTES[request.status]} valueRef={stateRef}>
        {request.status === 'accepted' && (
          <button type="button" className="button button--steel request-cancel" onClick={onComplete} aria-haspopup="dialog">
            Завершити роботу
          </button>
        )}
      </StatusSection>

      <CommentSection title="Ваш коментар" text={request.artist_comment} />

      <div className="request-body">
        <div className="request-primary">
          <RequestIdea request={request} />
          <Attachments
            title="Ескізи"
            items={request.sketches}
            labels={{ item: 'Ескіз', previous: 'Попередній', next: 'Наступний' }}
            altOf={(item) => `Ескіз: ${item.prompt}`}
          />
          <Attachments
            title="Референси"
            items={request.references}
            labels={{ item: 'Референс', previous: 'Попередній', next: 'Наступний' }}
            altOf={(_, index) => `Референс ${index + 1}`}
          />
        </div>

        <aside className="request-aside">
          <ClientCard client={request.client} />
          <AppointmentSlot appointment={request.appointment} />
          {request.status === 'new' && (
            <>
              <AcceptForm request={request} onSaved={onSaved} onStale={onStale} />
              <div className="artist-decline">
                <p className="request-slot-empty">Не берете цю роботу? Клієнт побачить відмову і зможе звернутися до іншого майстра.</p>
                <button type="button" className="button button--ghost" onClick={onDecline} aria-haspopup="dialog">
                  Відхилити заявку
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </article>
  )
}

export default function ArtistRequestPage() {
  const { id } = useParams()
  const load = useCallback(({ signal }) => getArtistRequest(id, { signal }), [id])
  const resource = useApiResource(load)
  const stateRef = useRef(null)
  const [updated, setUpdated] = useState(null)
  const [stale, setStale] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [comment, setComment] = useState('')
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(null)
  const [justSaved, setJustSaved] = useState(0)

  const request = updated?.id === resource.data?.id && updated ? updated : resource.data
  const notFound = resource.status === 'error' && (resource.error?.status === 404 || resource.error?.status === 403)

  useEffect(() => {
    if (justSaved) stateRef.current?.focus()
  }, [justSaved])

  const saved = (next) => {
    setUpdated(next)
    setStale(false)
    setJustSaved((value) => value + 1)
  }

  const openDialog = (kind) => {
    setFailed(null)
    setComment('')
    setDialog(kind)
  }

  const confirm = async () => {
    if (!request || pending) return
    setPending(true)
    setFailed(null)
    try {
      const body = dialog === 'decline' ? { status: 'declined' } : { status: 'completed' }
      if (dialog === 'decline' && comment.trim()) body.artist_comment = comment.trim()
      const next = await updateArtistRequest(request.id, body)
      setDialog(null)
      saved(next)
    } catch (error) {
      setFailed(failureText(error))
      if (isStale(error)) setStale(true)
    } finally {
      setPending(false)
    }
  }

  const reload = () => {
    setUpdated(null)
    setStale(false)
    resource.retry()
  }

  const clientName = request ? clientNameOf(request.client) : ''

  return (
    <div className="page page-stack">
      <title>{request ? `Заявка від ${clientName} - tattooAI` : 'Заявка - tattooAI'}</title>
      <Link to={listHref({})} className="back-link">
        <BackIcon />
        <span>Заявки клієнтів</span>
      </Link>

      {stale && (
        <button type="button" className="button button--ghost artist-reload" onClick={reload}>
          <RetryIcon />
          <span>Оновити заявку</span>
        </button>
      )}

      <div aria-busy={resource.status === 'loading'}>
        {resource.status === 'loading' && <DetailSkeleton square />}
        {notFound && (
          <EmptyPanel title="Заявку не знайдено">
            <p className="status-panel-text">Можливо, посилання застаріло. Усі заявки клієнтів є у списку.</p>
            <Link to={listHref({})} className="button button--ghost">До заявок</Link>
          </EmptyPanel>
        )}
        {resource.status === 'error' && !notFound && (
          <ErrorPanel title="Не вдалося показати заявку" error={resource.error} onRetry={resource.retry} />
        )}
        {request && (
          <RequestDetails
            key={request.id}
            request={request}
            stateRef={stateRef}
            onSaved={saved}
            onStale={() => setStale(true)}
            onDecline={() => openDialog('decline')}
            onComplete={() => openDialog('complete')}
          />
        )}
      </div>

      <ConfirmDialog
        open={dialog === 'decline'}
        title="Відхилити заявку?"
        text={`${clientName} отримає відмову. Змінити рішення потім не вийде.`}
        cancelLabel="Назад"
        confirmLabel="Відхилити"
        pendingLabel="Відхиляємо…"
        error={failed}
        pending={pending}
        onConfirm={confirm}
        onClose={() => setDialog(null)}
      >
        <CommentField
          id="decline-comment"
          value={comment}
          onChange={setComment}
          hint="Поясніть причину, якщо хочете. Клієнт побачить це у своїй заявці."
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'complete'}
        title="Завершити роботу?"
        text={`Заявку від ${clientName} буде позначено завершеною.`}
        cancelLabel="Назад"
        confirmLabel="Завершити"
        pendingLabel="Зберігаємо…"
        error={failed}
        pending={pending}
        onConfirm={confirm}
        onClose={() => setDialog(null)}
      />
    </div>
  )
}
