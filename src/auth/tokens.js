const ACCESS_KEY = 'tattooai.access'
const REFRESH_KEY = 'tattooai.refresh'
const listeners = new Set()

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(apply) {
  try {
    apply(localStorage)
    return true
  } catch {
    return false
  }
}

function notify(source) {
  listeners.forEach((listener) => listener(source))
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === ACCESS_KEY || event.key === REFRESH_KEY) notify('external')
  })
}

export const tokenStore = {
  access: () => read(ACCESS_KEY),
  refresh: () => read(REFRESH_KEY),
  set({ access, refresh }) {
    write((storage) => {
      storage.setItem(ACCESS_KEY, access)
      if (refresh) storage.setItem(REFRESH_KEY, refresh)
    })
    notify('local')
  },
  clear(reason = 'local') {
    write((storage) => {
      storage.removeItem(ACCESS_KEY)
      storage.removeItem(REFRESH_KEY)
    })
    notify(reason)
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
