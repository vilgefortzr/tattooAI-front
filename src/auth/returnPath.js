import { useLocation } from 'react-router'

const AUTH_PATHS = ['/login', '/register']

export function useReturnPath() {
  const { state } = useLocation()
  const from = state?.from
  if (!from?.pathname || AUTH_PATHS.includes(from.pathname)) return '/'
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}
