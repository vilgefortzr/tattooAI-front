import { Link, useLocation } from 'react-router'
import AuthLayout from '../auth/AuthLayout.jsx'
import AuthField from '../auth/AuthField.jsx'
import { useAuth } from '../auth/AuthContext.js'
import { useAuthForm } from '../auth/useAuthForm.js'
import { loginErrorOf } from '../lib/apiErrors.js'

export default function LoginPage() {
  const { login } = useAuth()
  const { state } = useLocation()
  const form = useAuthForm({
    submit: ({ username, password }) => login({ username: username.trim(), password }),
    errorOf: loginErrorOf,
  })

  return (
    <AuthLayout
      title="Вхід"
      notice={state?.expired ? 'Сесія завершилась. Увійдіть знову, щоб продовжити.' : null}
      form={form}
      submitLabel="Увійти"
      pendingLabel="Входимо…"
      footer={
        <>
          Ще немає акаунта? <Link to="/register" state={state}>Зареєструватися</Link>
        </>
      }
    >
      <AuthField
        name="username"
        label="Імʼя користувача"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        enterKeyHint="next"
        error={form.errors.username}
      />
      <AuthField
        name="password"
        label="Пароль"
        type="password"
        autoComplete="current-password"
        enterKeyHint="done"
        error={form.errors.password}
      />
    </AuthLayout>
  )
}
