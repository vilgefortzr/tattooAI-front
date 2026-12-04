import { OFFLINE_TEXT, formErrorOf } from './apiErrors.js'

function waitLabel(message) {
  const seconds = Number(/(\d+)\s*second/i.exec(message ?? '')?.[1])
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  if (seconds < 3600) return `${Math.max(1, Math.ceil(seconds / 60))} хв`
  return `${Math.ceil(seconds / 3600)} год`
}

export function generateErrorOf(error) {
  if (error?.code === 'network_error') {
    return { text: OFFLINE_TEXT, retry: true }
  }
  if (error?.status === 429) {
    const wait = waitLabel(error.message)
    return {
      text: wait
        ? `Денний ліміт ескізів вичерпано. Наступний можна створити через ${wait}.`
        : 'Денний ліміт ескізів вичерпано. Спробуйте завтра.',
      retry: false,
    }
  }
  if (error?.status === 503) {
    return { text: 'Генератор ескізів зараз недоступний. Спробуйте за кілька хвилин.', retry: true }
  }
  if (error?.code === 'sketch_request_denied') {
    return { text: 'Опишіть ідею татуювання: що зобразити і, за бажання, на якому місці.', retry: false }
  }
  if (error?.status === 400 && error.details?.prompt) {
    return { text: 'Опис задовгий або порожній. Скоротіть його до 1000 символів.', retry: false }
  }
  return { text: 'Не вдалося створити ескіз. Спробуйте ще раз.', retry: true }
}

export function deleteErrorOf(error) {
  if (error?.status === 400 && error.details?.sketch) return 'Цей ескіз доданий до заявки, тому видалити його не можна.'
  if (error?.status === 404) return 'Цього ескізу вже немає. Оновіть сторінку.'
  return formErrorOf(error, 'Не вдалося видалити ескіз. Спробуйте ще раз.')
}
