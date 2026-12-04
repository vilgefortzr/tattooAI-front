import { authRequest } from './auth.js'
import { normalizeRequest } from './requests.js'

export async function getArtistRequests({ status, page, signal } = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (page > 1) params.set('page', String(page))
  const query = params.size > 0 ? `?${params}` : ''
  const data = await authRequest(`/api/artist/requests/${query}`, { signal })
  return { ...data, results: data.results.map(normalizeRequest) }
}

export async function getArtistRequest(id, { signal } = {}) {
  const request = await authRequest(`/api/artist/requests/${encodeURIComponent(id)}/`, { signal })
  return normalizeRequest(request)
}

export async function updateArtistRequest(id, body) {
  const request = await authRequest(`/api/artist/requests/${encodeURIComponent(id)}/`, { method: 'PATCH', body })
  return normalizeRequest(request)
}
