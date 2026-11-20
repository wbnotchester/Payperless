import { Link, useParams, useSearchParams } from 'react-router'
import { FileSearch, FolderOpen, LayoutDashboard, PenLine, Upload } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, EmptyState } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { greeting } from '@/lib/format'

// Páginas provisórias do esqueleto de rotas (bloco M0).
// Cada uma é substituída pela página real no bloco indicado.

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

export function DocumentsPage() {
  const [params] = useSearchParams()
  const q = params.get('q')
  return (
    <>
      <PageHeader
        title="Documentos"
        description={
          q
            ? `Resultados para «${q}»`
            : 'Arquivo com pesquisa por tipo, entidade, data e categoria.'
        }
      />
      <EmptyState
        icon={FolderOpen}
        title="Arquivo em construção"
        description="Lista, tabs por tipo, filtros e paginação (bloco M2)."
      />
    </>
  )
}

export function DocumentDetailPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title="Detalhe do documento" description={`Documento ${id}`} />
      <EmptyState
        icon={FileSearch}
        title="Detalhe em construção"
        description="Pré-visualização do original e campos confirmados (bloco M2)."
      />
    </>
  )
}

export function ReviewPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title="Rever e confirmar" description={`Documento ${id}`} />
      <EmptyState
        icon={PenLine}
        title="Revisão em construção"
        description="Campos extraídos, correção manual e confirmação (bloco M2)."
      />
    </>
  )
}

export function UploadPage() {
  return (
    <>
      <PageHeader title="Carregar documento" description="PDF, JPEG ou PNG até 10 MB." />
      <EmptyState
        icon={Upload}
        title="Carregamento em construção"
        description="Dropzone, validação do ficheiro e extração simulada (bloco M2)."
      />
    </>
  )
}
