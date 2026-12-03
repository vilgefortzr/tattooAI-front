import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { tokenStore } from './tokens.js'
import { getMe, registerAccount, requestTokens } from '../api/auth.js'

const anonymous = { status: 'anonymous', user: null }

function initialState() {
  return tokenStore.refresh() || tokenStore.access() ? { status: 'loading', user: null } : anonymous
}

export default function AuthProvider({ children }) {
  const [state, setState] = useState(initialState)

  const loadUser = useCallback(() => {
    return getMe()
      .then((user) => {
        setState({ status: 'authenticated', user })
        return user
      })
      .catch((error) => {
        if (error.status === 401) tokenStore.clear()
        setState(anonymous)
        throw error
      })
  }, [])

  useEffect(() => {
    if (tokenStore.refresh() || tokenStore.access()) loadUser().catch(() => null)
  }, [loadUser])

  useEffect(() => {
    return tokenStore.subscribe((source) => {
      if (!tokenStore.refresh() && !tokenStore.access()) {
        setState(anonymous)
        return
      }
      if (source === 'external') loadUser().catch(() => null)
    })
  }, [loadUser])

  const login = useCallback(
    async (credentials) => {
      const tokens = await requestTokens(credentials)
      tokenStore.set(tokens)
      return loadUser()
    },
    [loadUser],
  )

  const register = useCallback(
    async (fields) => {
      await registerAccount(fields)
      return login({ username: fields.username, password: fields.password })
    },
    [login],
  )

  const logout = useCallback(() => {
    tokenStore.clear()
  }, [])

  const value = useMemo(
    () => ({ status: state.status, user: state.user, login, register, logout }),
    [state, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
