import { Link } from 'react-router'
import { Info } from 'lucide-react'
import { Button, Card, Logo, Pill } from '@/components/ui'

/** Provisório: o formulário de login e a sessão chegam no bloco M1. */
export function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface px-4 py-10">
      <Pill tone="muted" dot className="bg-surface-container-low">
        Ambiente de demonstração · dados fictícios
      </Pill>
      <Card elevated padding="lg" className="w-full max-w-md text-center">
        <Logo variant="mark" size="lg" className="mb-4" />
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Bem-vindo de volta ao Payperless
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Inicie sessão para aceder aos seus documentos.
        </p>
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-surface-container-low p-4 text-left text-sm text-on-surface-variant">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />O formulário de
          autenticação chega no bloco M1. Por agora, entre diretamente na área da aplicação.
        </div>
        <Button as={Link} to="/app/dashboard" size="lg" fullWidth className="mt-6">
          Entrar em modo demonstração
        </Button>
      </Card>
      <p className="text-xs text-on-surface-variant">Projeto académico · ISCTE</p>
    </div>
  )
}
