import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  LayoutDashboard,
  Minus,
  PenLine,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  Button,
  Card,
  CardHeader,
  EmptyState,
  IconButton,
  KpiCard,
  SegmentedControl,
  Skeleton,
} from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { CategoryBars } from '@/features/dashboard/CategoryBars'
import { MonthBars, MonthTable } from '@/features/dashboard/MonthBars'
import { isMonth, monthOf, monthOverMonth, shiftMonth } from '@/features/dashboard/selectors'
import { ApiErrorState } from '@/features/documents/ApiErrorState'
import { DocTypeIcon } from '@/features/documents/DocTypeIcon'
import { documentSubtitle, documentTitle } from '@/features/documents/labels'
import { SampleLoader } from '@/features/samples/SampleLoader'
import { cn } from '@/lib/cn'
import { formatCurrency, formatDate, formatMonth, greeting } from '@/lib/format'
import { useResource } from '@/lib/useResource'
import { api } from '@/services/api/client'

const signedPercent = new Intl.NumberFormat('pt-PT', {
  style: 'percent',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
})

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/** Painel (RF19, RS01): despesas confirmadas do mês, por categoria, 6 meses e recentes. */
export function DashboardPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const thisMonth = monthOf()
  const requested = params.get('month')
  const month = isMonth(requested) && requested <= thisMonth ? requested : thisMonth

  const { data, error, loading, reload } = useResource(`painel:${month}`, () =>
    api.dashboard.summary({ month }),
  )
  const firstName = user?.name.split(' ')[0]

  const selectMonth = (next) =>
    setParams(next === thisMonth ? {} : { month: next }, { preventScrollReset: true })

  const hasDocuments =
    data && Object.values(data.counts).reduce((total, count) => total + count, 0) > 0

  return (
    <>
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : 'Painel'}
        description="Despesas dos documentos confirmados, por mês e por categoria."
        actions={
          <Button as={Link} to="/app/upload" size="sm">
            <Plus className="size-4" aria-hidden="true" />
            Carregar documento
          </Button>
        }
      />

      {error && !data && <ApiErrorState error={error} onRetry={reload} />}
      {!error && !data && <DashboardSkeleton />}

      {data && !hasDocuments && (
        <EmptyState
          icon={LayoutDashboard}
          title="O painel enche-se com os seus documentos"
          description="Carregue faturas, recibos ou contratos e confirme os dados extraídos. Também pode experimentar com documentos de exemplo, todos fictícios."
          action={
            <div className="flex flex-col items-center gap-3">
              <Button as={Link} to="/app/upload" size="sm">
                Carregar documento
              </Button>
              <SampleLoader onDone={reload} />
            </div>
          }
        />
      )}

      {data && hasDocuments && (
        <div className="space-y-6">
          <section
            aria-label={`Resumo de ${formatMonth(month)}`}
            aria-busy={loading || undefined}
            className="space-y-6"
          >
            <MonthPicker month={month} max={thisMonth} onChange={selectMonth} />
            <div className={cn('space-y-6 transition-opacity', loading && 'opacity-60')}>
              <Kpis summary={data} />
              <div className="grid gap-6 lg:grid-cols-5">
                <CategoryCard summary={data} />
                <TrendCard summary={data} onSelect={selectMonth} />
              </div>
            </div>
          </section>
          <RecentCard documents={data.recent} />
        </div>
      )}
    </>
  )
}

/** Filtro do mês, numa linha por cima de tudo o que ele afeta. */
function MonthPicker({ month, max, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex items-center gap-1 rounded-lg bg-surface-container-lowest p-1 shadow-card">
        <IconButton label="Mês anterior" size="sm" onClick={() => onChange(shiftMonth(month, -1))}>
          <ChevronLeft />
        </IconButton>
        <h2
          className="min-w-40 text-center font-display text-sm font-semibold text-on-surface"
          aria-live="polite"
        >
          {capitalize(formatMonth(month))}
        </h2>
        <IconButton
          label="Mês seguinte"
          size="sm"
          disabled={month >= max}
          onClick={() => onChange(shiftMonth(month, 1))}
        >
          <ChevronRight />
        </IconButton>
      </div>
      {month !== max && (
        <Button variant="ghost" size="sm" onClick={() => onChange(max)}>
          Voltar ao mês atual
        </Button>
      )}
      <p className="text-xs text-on-surface-variant sm:ml-auto">
        Só contam documentos confirmados, pelo mês da data do documento.
      </p>
    </div>
  )
}

function Kpis({ summary }) {
  const change = monthOverMonth(summary)
  const previousLabel = formatMonth(summary.previousMonth)
  const TrendIcon = change === null || change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown
  const { counts } = summary

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Gastos do mês" icon={Wallet} value={formatCurrency(summary.totalCents)}>
        <p className="text-xs text-on-surface-variant">
          {summary.documentCount === 0
            ? 'Sem despesas confirmadas neste mês'
            : `${summary.documentCount} ${summary.documentCount === 1 ? 'documento' : 'documentos'}`}
        </p>
      </KpiCard>

      <KpiCard
        label="Evolução mensal"
        icon={TrendIcon}
        value={change === null ? '—' : signedPercent.format(change)}
      >
        <p className="text-xs text-on-surface-variant">
          {change === null
            ? `Sem despesas em ${previousLabel} para comparar`
            : `Face a ${previousLabel}: ${formatCurrency(summary.previousTotalCents)}`}
        </p>
      </KpiCard>

      <KpiCard
        label="Documentos confirmados"
        icon={CircleCheck}
        iconTone="positive"
        value={counts.confirmed}
      >
        <p className="text-xs text-on-surface-variant">
          {summary.incomplete > 0
            ? `${summary.incomplete} sem data ou valor, fora dos totais`
            : 'Em todos os meses'}
        </p>
      </KpiCard>

      <KpiCard label="Por rever" icon={PenLine} iconTone="high" value={counts.needs_review}>
        {counts.needs_review > 0 ? (
          <Link
            to="/app/documents?status=needs_review"
            className="inline-flex items-center gap-1 self-start rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Rever agora
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <p className="text-xs text-on-surface-variant">Nada por rever</p>
        )}
        {counts.failed > 0 && (
          <Link
            to="/app/documents?status=failed"
            className="self-start rounded-sm text-xs font-medium text-error hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/40"
          >
            {counts.failed} com falha na extração
          </Link>
        )}
      </KpiCard>
    </div>
  )
}

function CategoryCard({ summary }) {
  return (
    <Card padding="md" className="space-y-4 lg:col-span-3">
      <CardHeader title="Por categoria" description={capitalize(formatMonth(summary.month))} />
      {summary.byCategory.length > 0 ? (
        <CategoryBars
          data={summary.byCategory}
          totalCents={summary.totalCents}
          month={summary.month}
        />
      ) : (
        <p className="rounded-lg bg-surface-container-low px-4 py-8 text-center text-sm text-on-surface-variant">
          Sem despesas confirmadas neste mês.
        </p>
      )}
    </Card>
  )
}

function TrendCard({ summary, onSelect }) {
  const [view, setView] = useState('chart')
  return (
    <Card padding="md" className="space-y-4 lg:col-span-2">
      <CardHeader
        title="Últimos 6 meses"
        description="Clique num mês para o ver em detalhe."
        actions={
          <SegmentedControl
            label="Forma de apresentação"
            value={view}
            onChange={setView}
            items={[
              { value: 'chart', label: 'Gráfico' },
              { value: 'table', label: 'Tabela' },
            ]}
          />
        }
      />
      {view === 'chart' ? (
        <MonthBars data={summary.monthly} selected={summary.month} onSelect={onSelect} />
      ) : (
        <MonthTable data={summary.monthly} selected={summary.month} />
      )}
    </Card>
  )
}

function RecentCard({ documents }) {
  return (
    <Card padding="md" className="space-y-3">
      <CardHeader
        title="Últimos documentos confirmados"
        actions={
          <Button as={Link} to="/app/documents?status=confirmed" variant="ghost" size="sm">
            Ver todos
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        }
      />
      {documents.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Ainda não confirmou nenhum documento.</p>
      ) : (
        <ul className="divide-y divide-outline-variant/30">
          {documents.map((doc) => (
            <li key={doc.id}>
              <Link
                to={`/app/documents/${doc.id}`}
                className="flex items-center gap-3 rounded-lg py-3 transition hover:bg-surface-container-low/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <DocTypeIcon type={doc.type} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-on-surface">
                    {documentTitle(doc)}
                  </p>
                  <p className="truncate text-xs text-on-surface-variant">
                    {documentSubtitle(doc)}
                  </p>
                </div>
                <span className="hidden text-sm text-on-surface-variant sm:block">
                  {formatDate(doc.date)}
                </span>
                <span className="w-24 text-right text-sm font-semibold tabular-nums">
                  {formatCurrency(doc.amountCents)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-72 rounded-xl lg:col-span-3" />
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
      </div>
    </div>
  )
}
