import { resolveMediaUrl } from './client.js'
import { authRequest } from './auth.js'

function normalizeImage(item) {
  return { ...item, image: resolveMediaUrl(item.image) }
}

export function normalizeRequest(request) {
  return {
    ...request,
    artist: request.artist ? { ...request.artist, photo: resolveMediaUrl(request.artist.photo) } : request.artist,
    sketches: (request.sketches ?? []).map(normalizeImage),
    references: (request.references ?? []).map(normalizeImage),
  }
}

export async function createRequest({ artist, description, placement, size, sketches, references }) {
  const body = new FormData()
  body.append('artist', String(artist))
  body.append('description', description)
  if (placement) body.append('placement', placement)
  if (size) body.append('size', size)
  sketches.forEach((id) => body.append('sketches', String(id)))
  references.forEach((file) => body.append('references', file))
  const request = await authRequest('/api/requests/', { method: 'POST', body })
  return normalizeRequest(request)
}

export async function getRequests({ page, signal } = {}) {
  const query = page > 1 ? `?page=${page}` : ''
  const data = await authRequest(`/api/requests/${query}`, { signal })
  return { ...data, results: data.results.map(normalizeRequest) }
}

export async function getRequest(id, { signal } = {}) {
  const request = await authRequest(`/api/requests/${encodeURIComponent(id)}/`, { signal })
  return normalizeRequest(request)
}

export async function cancelRequest(id) {
  const request = await authRequest(`/api/requests/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: { status: 'cancelled' },
  })
  return normalizeRequest(request)
}
