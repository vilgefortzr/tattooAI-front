const fallbackApiUrl = import.meta.env.DEV ? '' : 'http://127.0.0.1:8000'

const API_URL = (import.meta.env.VITE_API_URL || fallbackApiUrl).replace(/\/+$/, '')

export function resolveMediaUrl(url) {
  if (!url) return url
  try {
    const parsed = new URL(url, window.location.origin)
    if (!parsed.pathname.startsWith('/media/')) return url
    return `${API_URL}${parsed.pathname}${parsed.search}`
  } catch {
    return url
  }
}

export function withMediaImage(item) {
  return { ...item, image: resolveMediaUrl(item.image) }
}

export class ApiError extends Error {
  constructor({ status, code, message, details = null }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function readJson(response) {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function apiRequest(path, { signal, method = 'GET', body, headers } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined || isForm ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined || isForm ? body : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError({ status: 0, code: 'network_error', message: 'Немає звʼязку із сервером.' })
  }

  const payload = await readJson(response)

  if (!response.ok) {
    const error = payload?.error
    throw new ApiError({
      status: error?.status ?? response.status,
      code: error?.code ?? 'unknown_error',
      message: error?.message ?? response.statusText,
      details: error?.details ?? null,
    })
  }

  return payload
}
