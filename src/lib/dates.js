const dateFormat = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })

export function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = dateFormat.formatToParts(date)
  const yearIndex = parts.findIndex((part) => part.type === 'year')
  return parts
    .slice(0, yearIndex + 1)
    .map((part) => part.value)
    .join('')
}
