import { ApiError, apiRequest } from './client.js'
import { tokenStore } from '../auth/tokens.js'

let refreshing = null

function refreshAccess() {
  if (refreshing) return refreshing
  const refresh = tokenStore.refresh()
  if (!refresh) {
    tokenStore.clear('expired')
    return Promise.reject(new ApiError({ status: 401, code: 'not_authenticated', message: 'Not authenticated' }))
  }
  refreshing = apiRequest('/api/auth/token/refresh/', { method: 'POST', body: { refresh } })
    .then((tokens) => {
      tokenStore.set({ access: tokens.access, refresh: tokens.refresh ?? refresh })
      return tokens.access
    })
    .catch((error) => {
      if (error.status === 400 || error.status === 401) tokenStore.clear('expired')
      throw error
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

function withToken(options, token) {
  return token ? { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } } : options
}

export async function authRequest(path, options = {}) {
  try {
    return await apiRequest(path, withToken(options, tokenStore.access()))
  } catch (error) {
    if (error.status !== 401) throw error
    const access = await refreshAccess()
    return apiRequest(path, withToken(options, access))
  }
}

export function requestTokens({ username, password }) {
  return apiRequest('/api/auth/login/', { method: 'POST', body: { username, password } })
}

export function registerAccount(fields) {
  return apiRequest('/api/auth/register/', { method: 'POST', body: fields })
}

export function getMe({ signal } = {}) {
  return authRequest('/api/auth/me/', { signal })
}
