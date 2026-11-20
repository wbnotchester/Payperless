import { Navigate, useLocation } from 'react-router'
import { Loader2, WifiOff } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import { useAuth } from './AuthContext'

export function FullPageLoader({ label = 'A verificar a sessão…' }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface" role="status">
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

/** Guarda das rotas /app/*: sem sessão redireciona para /login?next=<destino>. */
export function RequireAuth({ children }) {
  const { status, refresh } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageLoader />

  if (status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface px-4">
        <EmptyState
          className="w-full max-w-md bg-surface-container-lowest shadow-card"
          icon={WifiOff}
          title="Não foi possível verificar a sessão"
          description="Verifique a ligação e tente novamente."
          action={
            <Button size="sm" onClick={refresh}>
              Tentar novamente
            </Button>
          }
        />
      </div>
    )
  }

  if (status === 'anonymous') {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }

  return children
}
