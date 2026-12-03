import { apiRequest } from './client.js'

export function getStyles({ signal } = {}) {
  return apiRequest('/api/styles/', { signal })
}
