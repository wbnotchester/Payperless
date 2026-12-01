import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ArrowLeft, PenLine } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert, Button, Card, CardHeader, Pill, Skeleton, StatusPill } from '@/components/ui'
import { ApiErrorState } from '@/features/documents/ApiErrorState'
import { FilePreview } from '@/features/documents/FilePreview'
import { categoryLabel, documentTitle, typeLabel } from '@/features/documents/labels'
import { formatFileSize } from '@/lib/fileValidation'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { useResource } from '@/lib/useResource'
import { api } from '@/services/api/client'

const FORMATS = { 'application/pdf': 'PDF', 'image/jpeg': 'JPEG', 'image/png': 'PNG' }

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
      <dt className="text-sm text-on-surface-variant">{label}</dt>
      <dd className="min-w-0 text-sm font-medium break-words text-on-surface">{children}</dd>
    </div>
  )
}

/** Valor atual + o que o OCR tinha lido, quando o utilizador corrigiu. */
function Value({ doc, field, format }) {
  const extracted = doc.extraction?.[field]
  const corrected =
    extracted?.status === 'extracted' &&
    extracted.value !== doc[field] &&
    doc.status !== 'processing'
  return (
    <>
      {doc[field] === null ? (
        <span className="font-normal text-on-surface-variant">Não identificado</span>
      ) : (
        format(doc[field])
      )}
      {corrected && (
        <span className="mt-0.5 block text-xs font-normal text-on-surface-variant">
          Extraído: {format(extracted.value)}
        </span>
      )}
    </>
  )
}

/** Detalhe do documento (F9): original + campos confirmados. De outra conta → 404 (RF03). */
export function DocumentDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { data, error, reload } = useResource(`documento:${id}`, () => api.documents.get(id))
  const doc = data?.id === id ? data : undefined
  const flash = location.state?.flash

  // Atualiza enquanto o documento está a ser processado
  useEffect(() => {
    if (doc?.status !== 'processing') return
    const timer = setTimeout(reload, 1000)
    return () => clearTimeout(timer)
    // `error` está nas dependências para voltar a tentar quando um pedido do polling falha
  }, [doc, error, reload])

  const dismissFlash = () => navigate(location.pathname, { replace: true, state: null })

  return (
    <>
      <PageHeader
        title={doc ? documentTitle(doc) : 'Documento'}
        description={doc ? `${typeLabel(doc.type)} · ${doc.file.name}` : undefined}
        actions={
          <>
            <Button as={Link} to="/app/documents" variant="ghost" size="sm">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Documentos
            </Button>
            {doc?.status === 'needs_review' && (
              <Button as={Link} to={`/app/documents/${id}/review`} size="sm">
                <PenLine className="size-4" aria-hidden="true" />
                Rever e confirmar
              </Button>
            )}
            {doc?.status === 'confirmed' && (
              <Button as={Link} to={`/app/documents/${id}/review`} size="sm" variant="outline">
                <PenLine className="size-4" aria-hidden="true" />
                Corrigir campos
              </Button>
            )}
          </>
        }
      />

      {flash && (
        <Alert tone="success" className="mb-6" onDismiss={dismissFlash}>
          {flash}
        </Alert>
      )}

      {error && !doc && <ApiErrorState error={error} onRetry={reload} />}

      {!error && !doc && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="aspect-[3/4] w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      )}

      {doc && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card padding="sm" className="lg:sticky lg:top-24">
            <FilePreview document={doc} />
          </Card>

          <div className="space-y-6">
            <Card padding="md">
              <CardHeader
                title="Dados do documento"
                actions={
                  <div className="flex flex-wrap justify-end gap-2">
                    {doc.manuallyCorrected && <Pill tone="neutral">Corrigido manualmente</Pill>}
                    <StatusPill status={doc.status} />
                  </div>
                }
              />
              {doc.status === 'needs_review' && (
                <Alert tone="info" className="mt-4">
                  Este documento ainda não foi confirmado e não conta para o painel.
                </Alert>
              )}
              <dl className="mt-3 divide-y divide-outline-variant/30">
                <Row label="Tipo">
                  <Value doc={doc} field="type" format={typeLabel} />
                </Row>
                <Row label="Entidade">
                  <Value doc={doc} field="issuer" format={(v) => v} />
                </Row>
                <Row label="Data">
                  <Value doc={doc} field="date" format={formatDate} />
                </Row>
                <Row label="Valor">
                  <Value doc={doc} field="amountCents" format={formatCurrency} />
                </Row>
                <Row label="Categoria">
                  <Value doc={doc} field="category" format={categoryLabel} />
                </Row>
              </dl>
            </Card>

            <Card padding="md">
              <CardHeader title="Ficheiro" />
              <dl className="mt-3 divide-y divide-outline-variant/30">
                <Row label="Nome">{doc.file.name}</Row>
                <Row label="Formato">
                  {FORMATS[doc.file.mimeType] ?? doc.file.mimeType} ·{' '}
                  {formatFileSize(doc.file.sizeBytes)}
                </Row>
                <Row label="Carregado em">{formatDateTime(doc.createdAt)}</Row>
                <Row label="Confirmado em">{formatDateTime(doc.confirmedAt)}</Row>
              </dl>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
