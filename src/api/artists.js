import { apiRequest, resolveMediaUrl } from './client.js'

function normalizeWork(work) {
  return { ...work, image: resolveMediaUrl(work.image) }
}

function normalizeArtist(artist) {
  return {
    ...artist,
    photo: resolveMediaUrl(artist.photo),
    ...(Array.isArray(artist.works) && { works: artist.works.map(normalizeWork) }),
  }
}

export async function getArtists({ style, page, signal } = {}) {
  const params = new URLSearchParams()
  if (style) params.set('style', style)
  if (page) params.set('page', String(page))
  const query = params.toString()
  const data = await apiRequest(`/api/artists/${query ? `?${query}` : ''}`, { signal })
  return { ...data, results: data.results.map(normalizeArtist) }
}

export async function getArtist(id, { signal } = {}) {
  const data = await apiRequest(`/api/artists/${encodeURIComponent(id)}/`, { signal })
  return normalizeArtist(data)
}
