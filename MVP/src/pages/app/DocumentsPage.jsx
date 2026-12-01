import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FolderOpen, Plus, Search, SearchX, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Pagination,
  Select,
  Skeleton,
  StatusPill,
  Tabs,
} from '@/components/ui'
import { ApiErrorState } from '@/features/documents/ApiErrorState'
import { DocTypeIcon } from '@/features/documents/DocTypeIcon'
import { SampleLoader } from '@/features/samples/SampleLoader'
import { documentHref, documentSubtitle, documentTitle } from '@/features/documents/labels'
import { cn } from '@/lib/cn'
import { formatCurrency, formatDate } from '@/lib/format'
import { useResource } from '@/lib/useResource'
import { api } from '@/services/api/client'
import { CATEGORIES, DEFAULT_PAGE_SIZE } from '@/services/api/contract'
import { DOCUMENT_STATUS } from '@/lib/documentStatus'

/** Filtros que vivem na query string (partilháveis e com "voltar atrás"). */
const FILTER_KEYS = ['q', 'issuer', 'category', 'status', 'from', 'to']

/** Filtros que no telemóvel ficam atrás do botão "Filtros", para a lista caber no 1.º ecrã. */
const ADVANCED_KEYS = ['issuer', 'category', 'from', 'to', 'status']

const TYPE_TABS = [
  { value: '', label: 'Todos' },
  { value: 'invoice', label: 'Faturas' },
  { value: 'receipt', label: 'Recibos' },
  { value: 'contract', label: 'Contratos' },
  { value: 'proof_of_payment', label: 'Comprovativos' },
  { value: 'other', label: 'Outros' },
]

function readFilters(params) {
  const filters = {}
  for (const key of [...FILTER_KEYS, 'type']) {
    const value = params.get(key)?.trim()
    if (value) filters[key] = value
  }
  return filters
}

/**
 * Valor de um input de texto que segue a query string, mas pode ser editado antes de aplicar.
 * Se a query string mudar por fora (ex.: pesquisa da topbar), o rascunho acompanha.
 */
function useDraft(value) {
  const [draft, setDraft] = useState({ source: value, value })
  if (draft.source !== value) {
    setDraft({ source: value, value })
    return [value, (next) => setDraft({ source: value, value: next })]
  }
  return [draft.value, (next) => setDraft({ source: value, value: next })]
}

/** Arquivo (RF17) com pesquisa por tipo, entidade, data e categoria (RF18). */
export function DocumentsPage() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const otherFilters = { ...filters }
  delete otherFilters.type

  const [q, setQ] = useDraft(filters.q ?? '')
  const [issuer, setIssuer] = useDraft(filters.issuer ?? '')
  const advancedActive = ADVANCED_KEYS.filter((key) => filters[key]).length
  // Uma ligação partilhada com filtros avançados abre-os, para se ver o que está a filtrar
  const [moreFilters, setMoreFilters] = useState(() => advancedActive > 0)

  const listKey = JSON.stringify({ ...filters, page })
  const list = useResource(`documentos:${listKey}`, () =>
    api.documents.list({ ...filters, page, pageSize: DEFAULT_PAGE_SIZE }),
  )

  // Contagens das tabs: mesmos filtros, um pedido por tipo (só precisa do total)
  const countsKey = JSON.stringify(otherFilters)
  const counts = useResource(`contagens:${countsKey}`, async () => {
    const totals = await Promise.all(
      TYPE_TABS.map((tab) =>
        api.documents
          .list({ ...otherFilters, ...(tab.value && { type: tab.value }), pageSize: 1 })
          .then((result) => result.total),
      ),
    )
    return Object.fromEntries(TYPE_TABS.map((tab, index) => [tab.value, totals[index]]))
  })
  const tabCounts = counts.loading ? undefined : counts.data

  function setFilters(changes) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  const activeFilters = FILTER_KEYS.filter((key) => filters[key]).length + (filters.type ? 1 : 0)
  const clearFilters = () => setParams(new URLSearchParams())
  const dateError =
    filters.from && filters.to && filters.from > filters.to
      ? 'A data inicial é posterior à data final.'
      : undefined

  const result = list.data
  const items = result?.items ?? []

  // Documentos "A processar" mudam de estado sozinhos: volta a pedir a lista até terminarem
  const { reload: reloadList, error: listError } = list
  useEffect(() => {
    if (!result?.items.some((doc) => doc.status === 'processing')) return
    const timer = setTimeout(reloadList, 1500)
    return () => clearTimeout(timer)
    // `listError` está nas dependências para voltar a tentar quando um pedido do polling falha
  }, [result, listError, reloadList])

  return (
    <>
      <PageHeader
        title="Documentos"
        description={
          filters.q
            ? `Resultados para «${filters.q}»`
            : 'Pesquise por tipo, entidade, data ou categoria.'
        }
        actions={
          <Button as={Link} to="/app/upload" size="sm">
            <Plus className="size-4" aria-hidden="true" />
            Carregar documento
          </Button>
        }
      />

      <Card padding="md" className="space-y-5">
        <Tabs
          label="Tipo de documento"
          value={filters.type ?? ''}
          onChange={(type) => setFilters({ type })}
          items={TYPE_TABS.map((tab) => ({ ...tab, count: tabCounts?.[tab.value] }))}
        />

        <form
          role="search"
          aria-label="Filtrar documentos"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault()
            setFilters({ q: q.trim(), issuer: issuer.trim() })
          }}
        >
          <Field label="Pesquisar" className="lg:col-span-2">
            <Input
              type="search"
              icon={Search}
              value={q}
              onChange={(event) => setQ(event.target.value)}
              onBlur={() => q.trim() !== (filters.q ?? '') && setFilters({ q: q.trim() })}
              placeholder="Entidade, tipo, categoria…"
            />
          </Field>
          <div id="filtros-avancados" className={cn('contents', !moreFilters && 'max-sm:hidden')}>
            <Field label="Entidade">
              <Input
                value={issuer}
                onChange={(event) => setIssuer(event.target.value)}
                onBlur={() =>
                  issuer.trim() !== (filters.issuer ?? '') && setFilters({ issuer: issuer.trim() })
                }
                placeholder="Ex.: Luz Atlântica"
              />
            </Field>
            <Field label="Categoria">
              <Select
                value={filters.category ?? ''}
                onChange={(event) => setFilters({ category: event.target.value })}
              >
                <option value="">Todas</option>
                {Object.entries(CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="De" error={dateError}>
              <Input
                type="date"
                value={filters.from ?? ''}
                onChange={(event) => setFilters({ from: event.target.value })}
              />
            </Field>
            <Field label="Até">
              <Input
                type="date"
                value={filters.to ?? ''}
                onChange={(event) => setFilters({ to: event.target.value })}
              />
            </Field>
            <Field label="Estado">
              <Select
                value={filters.status ?? ''}
                onChange={(event) => setFilters({ status: event.target.value })}
              >
                <option value="">Todos</option>
                {Object.entries(DOCUMENT_STATUS).map(([value, { label }]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-1">
            {/* Enter num campo de texto aplica a pesquisa; o botão existe para quem não usa Enter */}
            <Button type="submit" variant="tonal">
              <Search className="size-4" aria-hidden="true" />
              Pesquisar
            </Button>
            <Button
              variant="outline"
              className="sm:hidden"
              aria-expanded={moreFilters}
              aria-controls="filtros-avancados"
              onClick={() => setMoreFilters((open) => !open)}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {advancedActive > 0 ? `Filtros (${advancedActive})` : 'Filtros'}
            </Button>
            {activeFilters > 0 && (
              <Button variant="ghost" onClick={clearFilters}>
                Limpar filtros ({activeFilters})
              </Button>
            )}
          </div>
        </form>

        <div className="h-px bg-outline-variant/30" />

        {list.error && !result && <ApiErrorState error={list.error} onRetry={list.reload} />}

        {!list.error && !result && <ListSkeleton />}

        {result && result.total === 0 && activeFilters === 0 && (
          <EmptyState
            icon={FolderOpen}
            title="Ainda não tem documentos"
            description="Carregue uma fatura, recibo ou contrato. Os dados são extraídos automaticamente."
            action={
              <div className="flex flex-col items-center gap-3">
                <Button as={Link} to="/app/upload" size="sm">
                  Carregar documento
                </Button>
                <SampleLoader
                  onDone={() => {
                    list.reload()
                    counts.reload()
                  }}
                />
              </div>
            }
          />
        )}

        {result && result.total === 0 && activeFilters > 0 && (
          <EmptyState
            icon={SearchX}
            title="Nenhum documento corresponde aos filtros"
            description="Experimente outros critérios ou limpe os filtros."
            action={
              <Button size="sm" variant="outline" onClick={clearFilters}>
                Limpar filtros
              </Button>
            }
          />
        )}

        {result && result.total > 0 && items.length === 0 && (
          <EmptyState
            icon={SearchX}
            title="Esta página está vazia"
            action={
              <Button size="sm" variant="outline" onClick={() => setFilters({ page: '' })}>
                Ir para a primeira página
              </Button>
            }
          />
        )}

        {items.length > 0 && (
          <div
            aria-busy={list.loading || undefined}
            className={cn('space-y-4 transition-opacity', list.loading && 'opacity-60')}
          >
            <DocumentTable items={items} />
            <DocumentList items={items} />
            <Pagination
              page={result.page}
              pageSize={result.pageSize}
              total={result.total}
              onChange={(next) => setFilters({ page: next > 1 ? String(next) : '' })}
            />
          </div>
        )}
      </Card>
    </>
  )
}

function DocumentTable({ items }) {
  return (
    <table className="hidden w-full text-left text-sm md:table">
      <caption className="sr-only">Documentos</caption>
      <thead>
        <tr className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
          <th scope="col" className="pb-3 font-semibold">
            Documento · entidade
          </th>
          <th scope="col" className="pb-3 font-semibold">
            Data
          </th>
          <th scope="col" className="pb-3 text-right font-semibold">
            Valor
          </th>
          <th scope="col" className="pb-3 pl-6 font-semibold">
            Estado
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-outline-variant/30">
        {items.map((doc) => (
          <tr key={doc.id} className="group">
            <td className="py-3 pr-4">
              <div className="flex items-center gap-3">
                <DocTypeIcon type={doc.type} />
                <div className="min-w-0">
                  <Link
                    to={documentHref(doc)}
                    className="block truncate font-semibold text-on-surface hover:text-primary hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    {documentTitle(doc)}
                  </Link>
                  <p className="truncate text-xs text-on-surface-variant">
                    {documentSubtitle(doc) || doc.file.name}
                  </p>
                </div>
              </div>
            </td>
            <td className="py-3 pr-4 whitespace-nowrap text-on-surface-variant">
              {formatDate(doc.date)}
            </td>
            <td className="py-3 text-right font-semibold whitespace-nowrap tabular-nums">
              {formatCurrency(doc.amountCents)}
            </td>
            <td className="py-3 pl-6">
              <StatusPill status={doc.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Em ecrãs estreitos a tabela passa a lista. */
function DocumentList({ items }) {
  return (
    <ul className="divide-y divide-outline-variant/30 md:hidden">
      {items.map((doc) => (
        <li key={doc.id}>
          <Link
            to={documentHref(doc)}
            className="flex items-center gap-3 py-3 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <DocTypeIcon type={doc.type} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-on-surface">{documentTitle(doc)}</p>
              <p className="truncate text-xs text-on-surface-variant">
                {formatDate(doc.date)}
                {documentSubtitle(doc) && ` · ${documentSubtitle(doc)}`}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums">
                {formatCurrency(doc.amountCents)}
              </span>
              <StatusPill status={doc.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  )
}
