import { Navigate } from 'react-router'
import { AlertIcon } from '../components/Icons.jsx'
import { useAuth } from './AuthContext.js'
import { useReturnPath } from './returnPath.js'
import './AuthLayout.css'

export default function AuthLayout({ title, form, submitLabel, pendingLabel, footer, wide = false, children }) {
  const { status } = useAuth()
  const returnPath = useReturnPath()

  if (status === 'authenticated') return <Navigate to={returnPath} replace />

  return (
    <div className={wide ? 'page auth auth--wide' : 'page auth'}>
      <title>{`${title} - tattooAI`}</title>
      <header className="auth-head">
        <h1 id="auth-title" className="auth-title">{title}</h1>
      </header>
      <div className="auth-body">
        <form
          className="auth-form"
          noValidate
          aria-labelledby="auth-title"
          aria-busy={form.pending}
          onSubmit={form.handleSubmit}
          onBlur={form.handleBlur}
          onInput={form.handleInput}
        >
          <div className="auth-fields">{children}</div>
          {form.formError && (
            <p className="auth-alert" role="alert">
              <AlertIcon />
              <span>{form.formError}</span>
            </p>
          )}
          <button type="submit" className="button button--steel auth-submit" aria-disabled={form.pending || undefined}>
            {form.pending ? pendingLabel : submitLabel}
          </button>
        </form>
        <p className="auth-switch">{footer}</p>
      </div>
    </div>
  )
}
