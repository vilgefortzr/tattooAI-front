import { withMediaImage } from './client.js'
import { authRequest } from './auth.js'

export async function createSketch({ prompt, style }, { signal } = {}) {
  const body = style ? { prompt, style } : { prompt }
  const sketch = await authRequest('/api/sketches/', { method: 'POST', body, signal })
  return withMediaImage(sketch)
}

export async function saveSketch(id) {
  const sketch = await authRequest(`/api/sketches/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: { is_saved: true },
  })
  return withMediaImage(sketch)
}

export async function getSketches({ page, signal } = {}) {
  const query = page > 1 ? `?page=${page}` : ''
  const data = await authRequest(`/api/sketches/${query}`, { signal })
  return { ...data, results: data.results.map(withMediaImage) }
}

export function deleteSketch(id) {
  return authRequest(`/api/sketches/${encodeURIComponent(id)}/`, { method: 'DELETE' })
}
