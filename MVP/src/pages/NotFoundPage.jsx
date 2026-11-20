import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { FileQuestion, TriangleAlert } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface px-4">
      <EmptyState
        className="w-full max-w-md bg-surface-container-lowest shadow-card"
        icon={FileQuestion}
        title="Página não encontrada"
        description="O endereço que procura não existe ou foi movido."
        action={
          <Button as={Link} to="/" size="sm">
            Voltar ao início
          </Button>
        }
      />
    </div>
  )
}

/** Erro inesperado numa rota (errorElement da raiz). */
export function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface px-4">
      <EmptyState
        className="w-full max-w-md bg-surface-container-lowest shadow-card"
        icon={TriangleAlert}
        title="Algo correu mal"
        description="Ocorreu um erro inesperado. Tente novamente."
        action={
          <Button as="a" href={import.meta.env.BASE_URL} size="sm">
            Recarregar
          </Button>
        }
      />
    </div>
  )
}
