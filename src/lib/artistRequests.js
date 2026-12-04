import { translateFieldError } from './authErrors.js'

export const STATUS_FILTERS = [
  { value: null, label: 'Усі' },
  { value: 'new', label: 'Нові' },
  { value: 'accepted', label: 'Прийняті' },
  { value: 'completed', label: 'Завершені' },
  { value: 'declined', label: 'Відхилені' },
  { value: 'cancelled', label: 'Скасовані' },
]

const FILTER_VALUES = new Set(STATUS_FILTERS.map((filter) => filter.value).filter(Boolean))

export function readStatus(value) {
  return FILTER_VALUES.has(value) ? value : null
}

export function listHref({ status, page = 1 }) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (page > 1) params.set('page', String(page))
  return params.size > 0 ? `/artist/requests?${params}` : '/artist/requests'
}

export function clientNameOf(client) {
  if (!client) return ''
  const full = [client.first_name, client.last_name].map((part) => part?.trim()).filter(Boolean).join(' ')
  return full || client.username
}

export function coverOf(request) {
  return request.sketches[0]?.image ?? request.references[0]?.image ?? null
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function todayValue(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function localDateTime(date, time) {
  if (!date || !time) return null
  const value = new Date(`${date}T${time}`)
  return Number.isNaN(value.getTime()) ? null : value
}

export function toOffsetIso(value) {
  const offset = -value.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const hours = pad(Math.floor(Math.abs(offset) / 60))
  const minutes = pad(Math.abs(offset) % 60)
  return `${todayValue(value)}T${pad(value.getHours())}:${pad(value.getMinutes())}:00${sign}${hours}:${minutes}`
}

const SLOT_RULES = [
  [/overlap|conflict|intersect|busy|already (has|have|booked)|another appointment/i, () => 'У цей час у вас уже є інший сеанс. Оберіть інший час.'],
  [/future|past/i, () => 'Цей час уже минув. Оберіть пізніший.'],
  [/after|before|greater|later|earlier/i, () => 'Кінець сеансу має бути пізніше за початок.'],
  [/required|blank|null|missing/i, (field) => (field === 'ends_at' ? 'Вкажіть час завершення.' : 'Вкажіть дату і час початку.')],
  [/time ?zone|aware|naive|format|valid/i, () => 'Час не розпізнано. Перевірте дату і години.'],
]

export function slotErrorOf(field, message) {
  const text = String(message ?? '')
  const rule = SLOT_RULES.find(([pattern]) => pattern.test(text))
  return rule ? rule[1](field) : translateFieldError(field, text)
}

export function detailErrorsOf(details) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return {}
  return Object.fromEntries(
    Object.entries(details).map(([field, messages]) => {
      const first = Array.isArray(messages) ? messages[0] : messages
      return [field, slotErrorOf(field, first)]
    }),
  )
}

export function validateSlot({ date, start, end }, now = new Date()) {
  const errors = {}
  if (!date) errors.date = 'Оберіть дату сеансу.'
  if (!start) errors.starts_at = 'Вкажіть час початку.'
  if (!end) errors.ends_at = 'Вкажіть час завершення.'
  if (Object.keys(errors).length > 0) return { errors }
  const startsAt = localDateTime(date, start)
  const endsAt = localDateTime(date, end)
  if (!startsAt) return { errors: { date: 'Дату не розпізнано.' } }
  if (!endsAt) return { errors: { ends_at: 'Час не розпізнано.' } }
  if (startsAt <= now) return { errors: { starts_at: 'Цей час уже минув. Оберіть пізніший.' } }
  if (endsAt <= startsAt) return { errors: { ends_at: 'Кінець сеансу має бути пізніше за початок.' } }
  return { errors: {}, startsAt, endsAt }
}
