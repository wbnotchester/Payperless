import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { AtSign, CircleAlert, KeyRound, Lock, UserRound } from 'lucide-react'
import { Button, Card, Field, Input, Logo, PasswordInput, Pill } from '@/components/ui'
import { FullPageLoader } from '@/features/auth/RequireAuth'
import { safeNext, useAuth } from '@/features/auth/AuthContext'
import { API_MODE } from '@/services/api/client'
import { DEMO_ACCOUNTS } from '@/services/api/mock/seed'

function loginErrorMessage(error) {
  switch (error?.code) {
    case 'invalid_credentials':
      return 'Email ou palavra-passe incorretos.'
    case 'network_error':
      return 'Não foi possível ligar ao servidor. Tente novamente.'
    default:
      return 'Ocorreu um erro inesperado. Tente novamente.'
  }
}

function validate({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Indique o seu email.'
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Indique um email válido.'
  if (!password) errors.password = 'Indique a palavra-passe.'
  return errors
}

/** Login (RF01). Sem registo nem recuperação de palavra-passe (não especificados). */
export function LoginPage() {
  const { status, login } = useAuth()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))

  const [values, setValues] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'loading') return <FullPageLoader />
  if (status === 'authenticated') return <Navigate to={next} replace />

  const setField = (name) => (event) => {
    setValues((v) => ({ ...v, [name]: event.target.value }))
    if (fieldErrors[name]) setFieldErrors((e) => ({ ...e, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validate(values)
    setFieldErrors(errors)
    setFormError(null)
    if (Object.keys(errors).length) return

    setSubmitting(true)
    try {
      await login(values.email.trim(), values.password)
      // O redirecionamento acontece no próximo render (status = authenticated)
    } catch (error) {
      setFormError(loginErrorMessage(error))
      setSubmitting(false)
    }
  }

  function fillDemoAccount(account) {
    setValues({ email: account.email, password: account.password })
    setFieldErrors({})
    setFormError(null)
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface px-4 py-10">
      <Pill tone="muted" dot className="bg-surface-container-low">
        Ambiente de demonstração · dados fictícios
      </Pill>

      <Card elevated padding="lg" className="w-full max-w-md">
        <div className="text-center">
          <Logo variant="mark" size="lg" className="mb-4" />
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Bem-vindo de volta ao Payperless
          </h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Inicie sessão para aceder aos seus documentos.
          </p>
        </div>

        <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-error-container px-3 py-2.5 text-sm font-medium text-error"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {formError}
            </div>
          )}

          <Field label="E-mail" error={fieldErrors.email}>
            <Input
              icon={AtSign}
              type="email"
              name="email"
              autoComplete="username"
              placeholder="exemplo@empresa.pt"
              value={values.email}
              onChange={setField('email')}
            />
          </Field>

          <Field label="Palavra-passe" error={fieldErrors.password}>
            <PasswordInput
              icon={Lock}
              name="password"
              placeholder="••••••••"
              value={values.password}
              onChange={setField('password')}
            />
          </Field>

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {!submitting && <KeyRound className="size-5" aria-hidden="true" />}
            {submitting ? 'A entrar…' : 'Entrar'}
          </Button>
        </form>

        {API_MODE === 'mock' && (
          <div className="mt-6 rounded-lg bg-surface-container-low p-4">
            <p className="text-xs font-semibold text-on-surface">Contas de demonstração</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Palavra-passe <span className="font-mono">{DEMO_ACCOUNTS[0].password}</span>. Os dados
              ficam guardados só neste browser.
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.id} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-sm text-on-surface">
                    <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{account.email}</span>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoAccount(account)}
                    aria-label={`Usar a conta ${account.name}`}
                  >
                    Usar
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <p className="text-xs text-on-surface-variant">Projeto académico · ISCTE</p>
    </div>
  )
}
