import { translateFieldError } from './apiErrors.js'
import { pluralize } from './plural.js'

export const STATUS_LABELS = {
  new: 'Нова',
  accepted: 'Прийнята',
  declined: 'Відхилена',
  cancelled: 'Скасована',
  completed: 'Завершена',
}

export const SIZE_OPTIONS = [
  { value: 'small', label: 'Малий' },
  { value: 'medium', label: 'Середній' },
  { value: 'large', label: 'Великий' },
]

export const SIZE_LABELS = Object.fromEntries(SIZE_OPTIONS.map((option) => [option.value, option.label]))

export const REFERENCE_LIMIT = 5

export function formatRequests(count) {
  return `${count} ${pluralize(count, { one: 'заявка', few: 'заявки', many: 'заявок' })}`
}

const REQUEST_RULES = [
  [/yourself/i, (field) => (field === 'artist' ? 'Не можна надіслати заявку самому собі. Оберіть іншого майстра.' : null)],
  [/not a valid choice|invalid pk|does not exist/i, (field) => {
    if (field === 'artist') return 'Цього майстра не знайдено. Оберіть іншого.'
    if (field === 'sketches') return 'Можна додати лише власні збережені ескізи.'
    if (field === 'size') return 'Оберіть розмір зі списку.'
    return 'Неприпустиме значення.'
  }],
  [/upload a valid image|not an image|corrupted/i, () => 'Файл не схожий на зображення. Додайте JPG, PNG або WebP.'],
  [/at most|no more than 5|ensure this list|too many/i, (field) => (field === 'references' ? `Можна додати до ${REFERENCE_LIMIT} референсів.` : 'Задовге значення.')],
  [/file size|too large|exceeds/i, () => 'Файл завеликий. Зменште його і спробуйте ще раз.'],
  [/own|saved/i, (field) => (field === 'sketches' ? 'Можна додати лише власні збережені ескізи.' : null)],
]

function requestFieldError(field, message) {
  const text = String(message)
  for (const [pattern, translate] of REQUEST_RULES) {
    if (pattern.test(text)) {
      const result = translate(field)
      if (result) return result
    }
  }
  return translateFieldError(field, text)
}

export function requestErrorsOf(details) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return {}
  return Object.fromEntries(
    Object.entries(details).map(([field, messages]) => {
      const first = Array.isArray(messages) ? messages[0] : messages
      const text = first && typeof first === 'object' ? Object.values(first).flat()[0] : first
      return [field, requestFieldError(field, text ?? '')]
    }),
  )
}

const dayFormat = new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit' })
const fullFormat = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function toDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function formatAppointment(appointment) {
  const start = toDate(appointment?.starts_at)
  const end = toDate(appointment?.ends_at)
  if (!start) return null
  if (!end) return { day: dayFormat.format(start), time: timeFormat.format(start) }
  if (sameDay(start, end)) return { day: dayFormat.format(start), time: timeFormat.formatRange(start, end) }
  return { day: fullFormat.formatRange(start, end), time: null }
}
