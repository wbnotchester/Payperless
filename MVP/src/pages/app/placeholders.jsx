import { Link } from 'react-router'
import { LayoutDashboard } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, EmptyState } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { greeting } from '@/lib/format'

// Página provisória do painel, substituída no bloco M3.

export function DashboardPage() {
  const { user } = useAuth()
  const firstName = user?.name.split(' ')[0]
  return (
    <>
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : 'Painel'}
        description="Despesas do mês, por categoria e documentos recentes."
      />
      <EmptyState
        icon={LayoutDashboard}
        title="Painel em construção"
        description="Totais do mês, por categoria, últimos 6 meses e 5 documentos recentes (bloco M3)."
        action={
          <Button as={Link} to="/app/upload" size="sm">
            Carregar documento
          </Button>
        }
      />
    </>
  )
}
