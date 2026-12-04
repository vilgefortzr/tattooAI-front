import { Link, useLocation } from 'react-router'
import AuthLayout from '../auth/AuthLayout.jsx'
import AuthField from '../auth/AuthField.jsx'
import { useAuth } from '../auth/AuthContext.js'
import { useAuthForm } from '../auth/useAuthForm.js'
import { formErrorOf } from '../lib/apiErrors.js'

function check(name, elements) {
  if (name === 'password' && /^\d+$/.test(elements.password.value)) {
    return 'Пароль не може складатися лише з цифр.'
  }
  if (name === 'password_confirmation' && elements.password_confirmation.value !== elements.password.value) {
    return 'Паролі не збігаються.'
  }
  return null
}

function cleanFields(values) {
  return {
    username: values.username.trim(),
    email: values.email.trim(),
    password: values.password,
    password_confirmation: values.password_confirmation,
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    phone: values.phone.trim(),
  }
}

export default function RegisterPage() {
  const { register } = useAuth()
  const { state } = useLocation()
  const form = useAuthForm({
    check,
    submit: (values) => register(cleanFields(values)),
    errorOf: (error) => formErrorOf(error, 'Не вдалося створити акаунт. Спробуйте ще раз.'),
  })

  return (
    <AuthLayout
      title="Реєстрація"
      form={form}
      submitLabel="Створити акаунт"
      pendingLabel="Створюємо акаунт…"
      wide
      footer={
        <>
          Вже маєте акаунт? <Link to="/login" state={state}>Увійти</Link>
        </>
      }
    >
      <div className="auth-row">
        <AuthField
          name="first_name"
          label="Імʼя"
          autoComplete="given-name"
          optional
          maxLength={150}
          enterKeyHint="next"
          error={form.errors.first_name}
        />
        <AuthField
          name="last_name"
          label="Прізвище"
          autoComplete="family-name"
          optional
          maxLength={150}
          enterKeyHint="next"
          error={form.errors.last_name}
        />
      </div>
      <AuthField
        name="username"
        label="Імʼя користувача"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        maxLength={150}
        pattern="[\p{L}\p{N}_.@+\-]+"
        data-pattern-message="Лише літери, цифри та символи @ . + - _"
        hint="Літери, цифри та символи @ . + - _, без пробілів"
        enterKeyHint="next"
        error={form.errors.username}
      />
      <AuthField
        name="email"
        label="Пошта"
        type="email"
        autoComplete="email"
        spellCheck="false"
        enterKeyHint="next"
        error={form.errors.email}
      />
      <AuthField
        name="phone"
        label="Телефон"
        type="tel"
        autoComplete="tel"
        maxLength={20}
        optional
        enterKeyHint="next"
        error={form.errors.phone}
      />
      <AuthField
        name="password"
        label="Пароль"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        hint="Щонайменше 8 символів, не лише цифри"
        enterKeyHint="next"
        error={form.errors.password}
      />
      <AuthField
        name="password_confirmation"
        label="Повторіть пароль"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        data-depends-on="password"
        enterKeyHint="done"
        error={form.errors.password_confirmation}
      />
    </AuthLayout>
  )
}
