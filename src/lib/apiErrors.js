const FIELD_RULES = [
  [/may not be blank|is required/i, () => 'Заповніть це поле.'],
  [/already exists/i, (field) => (field === 'email' ? 'Ця пошта вже зареєстрована. Спробуйте увійти.' : 'Це імʼя користувача вже зайняте.')],
  [/valid email/i, () => 'Введіть пошту у форматі name@example.com.'],
  [/valid username/i, () => 'Лише літери, цифри та символи @ . + - _'],
  [/too short/i, () => 'Пароль закороткий: потрібно щонайменше 8 символів.'],
  [/too common/i, () => 'Цей пароль надто поширений. Оберіть інший.'],
  [/entirely numeric/i, () => 'Пароль не може складатися лише з цифр.'],
  [/too similar/i, () => 'Пароль надто схожий на ваші дані.'],
  [/don't match|do not match/i, () => 'Паролі не збігаються.'],
  [/no more than/i, () => 'Задовге значення.'],
]

export function translateFieldError(field, message) {
  const rule = FIELD_RULES.find(([pattern]) => pattern.test(message))
  return rule ? rule[1](field) : message
}

export const OFFLINE_TEXT = 'Немає звʼязку із сервером. Перевірте зʼєднання і спробуйте ще раз.'

export function isUnavailable(error) {
  return error?.code === 'network_error' || [502, 503, 504].includes(error?.status)
}

export function formErrorOf(error, fallback) {
  if (isUnavailable(error)) return OFFLINE_TEXT
  if (error?.status === 429) return 'Забагато спроб поспіль. Зачекайте хвилину і спробуйте ще раз.'
  if (error?.status === 403) return 'У вас немає доступу до цієї дії.'
  return fallback
}

export function loginErrorOf(error) {
  if (error?.code === 'no_active_account' || error?.status === 401) return 'Невірне імʼя користувача або пароль.'
  return formErrorOf(error, 'Не вдалося увійти. Спробуйте ще раз.')
}

export function fieldErrorsOf(details) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return {}
  return Object.fromEntries(
    Object.entries(details).map(([field, messages]) => {
      const first = Array.isArray(messages) ? messages[0] : messages
      return [field, translateFieldError(field, String(first))]
    }),
  )
}
