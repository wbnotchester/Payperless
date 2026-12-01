import { useEffect } from 'react'
import { Link } from 'react-router'
import { FileQuestion, WifiOff } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { isApiError } from '@/services/api/contract'

/**
 * Estado de erro de um pedido à API.
 * - 404: o documento não existe ou é de outra conta (a API não distingue, RF03)
 * - 401: a sessão terminou → volta a verificar a sessão, o que leva ao login
 * - outros: mensagem e "Tentar novamente"
 */
export function ApiErrorState({ error, onRetry, notFoundTitle = 'Documento não encontrado' }) {
  const { refresh } = useAuth()
  const unauthorized = isApiError(error, 'unauthorized')

  useEffect(() => {
    if (unauthorized) refresh()
  }, [unauthorized, refresh])

  if (unauthorized) return null

  if (isApiError(error, 'not_found')) {
    return (
      <EmptyState
        icon={FileQuestion}
        title={notFoundTitle}
        description="Não existe ou não pertence a esta conta."
        action={
          <Button as={Link} to="/app/documents" size="sm" variant="outline">
            Ver os meus documentos
          </Button>
        }
      />
    )
  }

  return (
    <EmptyState
      icon={WifiOff}
      title="Não foi possível carregar"
      description={error?.message || 'Verifique a ligação e tente novamente.'}
      action={
        onRetry && (
          <Button size="sm" onClick={onRetry}>
            Tentar novamente
          </Button>
        )
      }
    />
  )
}
