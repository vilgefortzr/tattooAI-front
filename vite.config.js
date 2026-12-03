import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'

function parseList(value) {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function ipv4ToNumber(address) {
  const parts = address.split('.').map(Number)
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return null
  return parts.reduce((total, part) => total * 256 + part, 0)
}

function normalizeAddress(address) {
  return (address ?? '').replace(/^::ffff:/, '')
}

function createIpMatcher(rules) {
  const matchers = rules.map((rule) => {
    const [base, bits] = rule.split('/')
    const baseNumber = ipv4ToNumber(base)
    if (baseNumber === null || bits === undefined) return (address) => address === base
    const size = 2 ** (32 - Number(bits))
    const start = Math.floor(baseNumber / size) * size
    return (address) => {
      const value = ipv4ToNumber(address)
      return value !== null && value >= start && value < start + size
    }
  })
  return (rawAddress) => {
    const address = normalizeAddress(rawAddress)
    if (address === '127.0.0.1' || address === '::1') return true
    return matchers.some((match) => match(address))
  }
}

function allowedClientsPlugin(rules) {
  const isAllowed = createIpMatcher(rules)
  const guard = (server) => {
    server.httpServer?.on('connection', (socket) => {
      if (!isAllowed(socket.remoteAddress)) socket.destroy()
    })
  }
  return {
    name: 'allowed-clients',
    configureServer: guard,
    configurePreviewServer: guard,
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const allowedClients = parseList(env.DEV_ALLOWED_CLIENTS)
  const allowedHosts = parseList(env.DEV_ALLOWED_HOSTS)
  const backendUrl = env.DEV_BACKEND_URL || 'http://127.0.0.1:8000'
  const exposed = allowedClients.length > 0

  const network = {
    host: exposed ? '0.0.0.0' : 'localhost',
    allowedHosts: allowedHosts.length > 0 ? allowedHosts : undefined,
    proxy: {
      '/api': { target: backendUrl, changeOrigin: true },
      '/media': { target: backendUrl, changeOrigin: true },
    },
  }

  return {
    plugins: [react(), allowedClientsPlugin(allowedClients)],
    server: network,
    preview: network,
  }
})
