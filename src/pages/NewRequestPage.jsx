import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AlertIcon, CalendarIcon, CheckIcon, ChevronIcon, CloseIcon, PlusIcon, RetryIcon } from '../components/Icons.jsx'
import { ArtistThumb } from '../requests/RequestParts.jsx'
import { useApiResource } from '../hooks/useApiResource.js'
import { getArtists } from '../api/artists.js'
import { getSketches } from '../api/sketches.js'
import { createRequest } from '../api/requests.js'
import { formErrorOf } from '../lib/authErrors.js'
import { REFERENCE_LIMIT, SIZE_OPTIONS, requestErrorsOf } from '../lib/requests.js'
import { formatYears } from '../lib/plural.js'
import '../requests/requests.css'

const FIELD_ORDER = ['artist', 'description', 'placement', 'size', 'sketches', 'references']
const FOCUS_TARGET = {
  artist: 'request-artist',
  description: 'request-description',
  placement: 'request-placement',
  size: 'request-size-small',
  sketches: 'request-sketches-title',
  references: 'request-references-input',
}

async function loadAll(fetchPage, signal) {
  const items = []
  for (let page = 1; page <= 20; page += 1) {
    const data = await fetchPage({ page, signal })
    items.push(...data.results)
    if (!data.next) break
  }
  return items
}

const loadArtists = ({ signal }) => loadAll(getArtists, signal)
const loadSketches = ({ signal }) => loadAll(getSketches, signal)

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="field-error">
      <AlertIcon />
      <span>{message}</span>
    </p>
  )
}

function ArtistField({ artists, value, onChange, error }) {
  const list = artists.data ?? []
  const selected = list.find((artist) => String(artist.id) === value)
  const describedBy = [error && 'request-artist-error', artists.status === 'error' && 'request-artist-hint'].filter(Boolean).join(' ') || undefined

  return (
    <div className="field">
      <label htmlFor="request-artist" className="field-label">
        Майстер
        <span className="field-required"> · обовʼязково</span>
      </label>
      <div className="field-control">
        <select
          id="request-artist"
          name="artist"
          className="field-select"
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          aria-busy={artists.status === 'loading' || undefined}
        >
          <option value="">{artists.status === 'loading' ? 'Завантажуємо майстрів…' : 'Оберіть майстра'}</option>
          {list.map((artist) => (
            <option key={artist.id} value={String(artist.id)}>{artist.display_name}</option>
          ))}
        </select>
        <ChevronIcon className="field-select-icon" />
      </div>
      <FieldError id="request-artist-error" message={error} />
      {artists.status === 'error' && (
        <div id="request-artist-hint" className="request-inline-alert">
          <p className="field-hint">Список майстрів не завантажився.</p>
          <button type="button" className="request-text-button" onClick={artists.retry}>
            <RetryIcon />
            <span>Спробувати ще раз</span>
          </button>
        </div>
      )}
      {selected && (
        <div className="request-artist request-artist--chosen">
          <ArtistThumb artist={selected} />
          <span className="request-artist-body">
            <span className="request-artist-name">{selected.display_name}</span>
            <span className="code request-artist-label">Досвід {formatYears(selected.experience_years)}</span>
          </span>
        </div>
      )}
    </div>
  )
}

function SizeField({ value, onChange, error }) {
  const options = [...SIZE_OPTIONS, { value: '', label: 'Ще не знаю' }]
  return (
    <fieldset className="field request-fieldset" aria-describedby={error ? 'request-size-error' : undefined}>
      <legend className="field-label">
        Розмір
      </legend>
      <div className="size-options">
        {options.map((option) => (
          <label key={option.value || 'unknown'} className="size-option">
            <input
              id={`request-size-${option.value || 'unknown'}`}
              type="radio"
              name="size"
              value={option.value}
              className="visually-hidden"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      <FieldError id="request-size-error" message={error} />
    </fieldset>
  )
}

function SketchPicker({ sketches, selected, onToggle, error }) {
  const list = sketches.data ?? []
  return (
    <fieldset className="field request-fieldset" aria-describedby={error ? 'request-sketches-error' : undefined}>
      <legend id="request-sketches-title" className="field-label" tabIndex={-1}>
        Мої ескізи
      </legend>

      {sketches.status === 'loading' && (
        <ul className="pick-grid" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => <li key={index} className="pick-tile pick-tile--loading" />)}
        </ul>
      )}

      {sketches.status === 'error' && (
        <div className="request-inline-alert">
          <p className="field-hint">Збережені ескізи не завантажились. Заявку можна надіслати і без них.</p>
          <button type="button" className="request-text-button" onClick={sketches.retry}>
            <RetryIcon />
            <span>Спробувати ще раз</span>
          </button>
        </div>
      )}

      {sketches.status === 'success' && list.length === 0 && (
        <div className="request-empty-slot">
          <p>Збережених ескізів поки немає.</p>
          <Link to="/generate">Створити ескіз</Link>
        </div>
      )}

      {list.length > 0 && (
        <ul className="pick-grid">
          {list.map((sketch) => {
            const key = String(sketch.id)
            return (
              <li key={sketch.id}>
                <label className="pick-tile">
                  <input
                    type="checkbox"
                    name="sketches"
                    value={key}
                    className="visually-hidden"
                    checked={selected.has(key)}
                    onChange={() => onToggle(key)}
                  />
                  <img src={sketch.image} alt="" loading="lazy" decoding="async" width="600" height="600" />
                  <span className="pick-tile-mark" aria-hidden="true"><CheckIcon width={18} height={18} /></span>
                  <span className="visually-hidden">{sketch.prompt}</span>
                </label>
              </li>
            )
          })}
        </ul>
      )}
      <FieldError id="request-sketches-error" message={error} />
    </fieldset>
  )
}

function ReferencePicker({ files, onAdd, onRemove, error }) {
  const full = files.length >= REFERENCE_LIMIT
  const describedBy = ['request-references-count', error && 'request-references-error'].filter(Boolean).join(' ')

  return (
    <fieldset className="field request-fieldset" aria-describedby={describedBy}>
      <legend className="field-label">
        Референси
      </legend>
      <p id="request-references-count" className="code request-picker-count">
        {files.length} / {REFERENCE_LIMIT}
      </p>
      <ul className="pick-grid">
        {files.map((item, index) => (
          <li key={item.key} className="ref-tile">
            <img src={item.url} alt={`Референс ${index + 1}: ${item.file.name}`} decoding="async" />
            <button type="button" className="ref-tile-remove" onClick={() => onRemove(item.key)}>
              <CloseIcon width={20} height={20} />
              <span className="visually-hidden">Прибрати {item.file.name}</span>
            </button>
          </li>
        ))}
        {!full && (
          <li>
            <label className="ref-add">
              <input
                id="request-references-input"
                type="file"
                accept="image/*"
                multiple
                className="visually-hidden"
                aria-invalid={error ? 'true' : 'false'}
                onChange={(event) => {
                  onAdd([...event.target.files])
                  event.target.value = ''
                }}
              />
              <PlusIcon />
              <span className="ref-add-label">Додати фото</span>
            </label>
          </li>
        )}
      </ul>
      <FieldError id="request-references-error" message={error} />
    </fieldset>
  )
}

export default function NewRequestPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const artists = useApiResource(loadArtists)
  const sketches = useApiResource(loadSketches)
  const [artist, setArtist] = useState(() => searchParams.get('artist') ?? '')
  const [description, setDescription] = useState('')
  const [placement, setPlacement] = useState('')
  const [size, setSize] = useState('')
  const [selected, setSelected] = useState(() => new Set(searchParams.get('sketch') ? [searchParams.get('sketch')] : []))
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [pending, setPending] = useState(false)
  const filesRef = useRef(files)

  useEffect(() => {
    filesRef.current = files
  }, [files])

  useEffect(() => () => filesRef.current.forEach((item) => URL.revokeObjectURL(item.url)), [])

  const clearError = useCallback((field) => {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }, [])

  const availableSketches = new Set((sketches.data ?? []).map((sketch) => String(sketch.id)))
  const chosenSketches = sketches.status === 'success' ? [...selected].filter((id) => availableSketches.has(id)) : []

  const toggleSketch = (key) => {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
    clearError('sketches')
  }

  const addFiles = (incoming) => {
    const images = incoming.filter((file) => file.type.startsWith('image/'))
    const room = REFERENCE_LIMIT - files.length
    const accepted = images.slice(0, Math.max(0, room))
    const skippedType = images.length < incoming.length
    const skippedCount = images.length > accepted.length
    setFiles((current) => [
      ...current,
      ...accepted.map((file) => ({ file, url: URL.createObjectURL(file), key: `${file.name}-${file.lastModified}-${Math.random()}` })),
    ])
    if (skippedType) setErrors((current) => ({ ...current, references: 'Додавати можна лише зображення: JPG, PNG або WebP.' }))
    else if (skippedCount) setErrors((current) => ({ ...current, references: `Можна додати до ${REFERENCE_LIMIT} референсів. Зайві файли пропущено.` }))
    else clearError('references')
  }

  const removeFile = (key) => {
    setFiles((current) => {
      const target = current.find((item) => item.key === key)
      if (target) URL.revokeObjectURL(target.url)
      return current.filter((item) => item.key !== key)
    })
    clearError('references')
    requestAnimationFrame(() => document.getElementById('request-references-input')?.focus())
  }

  const focusFirst = (found) => {
    const first = FIELD_ORDER.find((field) => found[field])
    if (first) document.getElementById(FOCUS_TARGET[first])?.focus()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (pending) return
    const found = {}
    if (!artist) found.artist = 'Оберіть майстра, якому надіслати заявку.'
    if (!description.trim()) found.description = 'Опишіть ідею татуювання.'
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0) {
      focusFirst(found)
      return
    }

    setPending(true)
    try {
      const created = await createRequest({
        artist,
        description: description.trim(),
        placement: placement.trim(),
        size,
        sketches: chosenSketches,
        references: files.map((item) => item.file),
      })
      navigate(`/requests/${created.id}`)
    } catch (error) {
      const known = error?.status === 400 ? requestErrorsOf(error.details) : {}
      const onForm = Object.fromEntries(Object.entries(known).filter(([field]) => FIELD_ORDER.includes(field)))
      const rest = Object.entries(known).filter(([field]) => !FIELD_ORDER.includes(field))
      setErrors(onForm)
      if (rest.length > 0) setFormError(rest[0][1])
      else if (Object.keys(onForm).length === 0) setFormError(formErrorOf(error, 'Не вдалося надіслати заявку. Спробуйте ще раз.'))
      focusFirst(onForm)
    } finally {
      setPending(false)
    }
  }

  const descriptionDescribedBy = ['request-description-hint', errors.description && 'request-description-error'].filter(Boolean).join(' ')

  return (
    <div className="page new-request">
      <title>Нова заявка - tattooAI</title>
      <h1 id="new-request-title" className="requests-title">Нова заявка</h1>

      <form className="request-form" noValidate onSubmit={handleSubmit} aria-labelledby="new-request-title">
        <div className="request-form-main">
          <ArtistField
            artists={artists}
            value={artist}
            onChange={(value) => {
              setArtist(value)
              if (value) clearError('artist')
            }}
            error={errors.artist}
          />

          <div className="field">
            <label htmlFor="request-description" className="field-label">
              Ідея татуювання
              <span className="field-required"> · обовʼязково</span>
            </label>
            <textarea
              id="request-description"
              name="description"
              className="field-textarea"
              rows={6}
              required
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                if (event.target.value.trim()) clearError('description')
              }}
              placeholder="Що зобразити, у якому настрої, що для вас важливо"
              aria-invalid={errors.description ? 'true' : 'false'}
              aria-describedby={descriptionDescribedBy}
            />
            <p id="request-description-hint" className="request-hint">
              <CalendarIcon />
              <span>Побажання щодо дати й часу сеансу теж пишіть тут.</span>
            </p>
            <FieldError id="request-description-error" message={errors.description} />
          </div>

          <div className="field">
            <label htmlFor="request-placement" className="field-label">
              Місце на тілі
            </label>
            <div className="field-control">
              <input
                id="request-placement"
                name="placement"
                className="field-input"
                value={placement}
                onChange={(event) => {
                  setPlacement(event.target.value)
                  clearError('placement')
                }}
                placeholder="Наприклад: внутрішній бік передпліччя"
                aria-invalid={errors.placement ? 'true' : 'false'}
                aria-describedby={errors.placement ? 'request-placement-error' : undefined}
                enterKeyHint="next"
              />
            </div>
            <FieldError id="request-placement-error" message={errors.placement} />
          </div>

          <SizeField
            value={size}
            onChange={(value) => {
              setSize(value)
              clearError('size')
            }}
            error={errors.size}
          />
        </div>

        <div className="request-form-side">
          <SketchPicker sketches={sketches} selected={selected} onToggle={toggleSketch} error={errors.sketches} />
          <ReferencePicker files={files} onAdd={addFiles} onRemove={removeFile} error={errors.references} />
        </div>

        <div className="request-form-submit">
          {formError && (
            <p className="form-alert" role="alert">
              <AlertIcon />
              <span>{formError}</span>
            </p>
          )}
          <button type="submit" className="button button--steel" aria-disabled={pending || undefined}>
            {pending ? 'Надсилаємо…' : 'Надіслати заявку'}
          </button>
        </div>
      </form>
    </div>
  )
}
