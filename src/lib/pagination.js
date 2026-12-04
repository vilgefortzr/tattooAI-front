const PAGE_SIZE = 12

export function readPage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : 1
}

export function pageCountOf(count) {
  return Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
}

export function shownData(resource) {
  if (resource.status === 'success') return resource.data
  if (resource.status === 'loading') return resource.latest
  return null
}

export function isMissingPage(resource, page) {
  return resource.status === 'error' && resource.error?.status === 404 && page > 1
}
