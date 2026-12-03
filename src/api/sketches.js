import { resolveMediaUrl } from './client.js'
import { authRequest } from './auth.js'

function normalizeSketch(sketch) {
  return { ...sketch, image: resolveMediaUrl(sketch.image) }
}

export async function createSketch({ prompt, style }, { signal } = {}) {
  const body = style ? { prompt, style } : { prompt }
  const sketch = await authRequest('/api/sketches/', { method: 'POST', body, signal })
  return normalizeSketch(sketch)
}

export async function saveSketch(id) {
  const sketch = await authRequest(`/api/sketches/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: { is_saved: true },
  })
  return normalizeSketch(sketch)
}

export async function getSketches({ page, signal } = {}) {
  const query = page > 1 ? `?page=${page}` : ''
  const data = await authRequest(`/api/sketches/${query}`, { signal })
  return { ...data, results: data.results.map(normalizeSketch) }
}

export function deleteSketch(id) {
  return authRequest(`/api/sketches/${encodeURIComponent(id)}/`, { method: 'DELETE' })
}
