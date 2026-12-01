import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, CircleAlert, FileWarning, Loader2, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  Alert,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  Pill,
  Select,
  Skeleton,
  StatusPill,
} from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { ApiErrorState } from '@/features/documents/ApiErrorState'
import { FilePreview } from '@/features/documents/FilePreview'
import { categoryLabel, typeLabel } from '@/features/documents/labels'
import { formatCurrency, formatDate, formatPercent } from '@/lib/format'
import { centsToInput, parseAmountToCents } from '@/lib/money'
import { useResource } from '@/lib/useResource'
import { api } from '@/services/api/client'
import { CATEGORIES, DOCUMENT_TYPES, isApiError } from '@/services/api/contract'

const POLL_MS = 1000
const LOW_CONFIDENCE = 0.8

/** Rever e confirmar (RF13, RF14). Também serve para corrigir um documento já confirmado. */
export function ReviewPage() {
  const { id } = useParams()
  const { data, error, reload, setData } = useResource(`documento:${id}`, () =>
    api.documents.get(id),
  )
  const doc = data?.id === id ? data : undefined

  // Enquanto o OCR corre, pergunta de novo a cada segundo
  useEffect(() => {
    if (doc?.status !== 'processing') return
    const timer = setTimeout(reload, POLL_MS)
    return () => clearTimeout(timer)
    // `error` está nas dependências para voltar a tentar quando um pedido do polling falha
  }, [doc, error, reload])

  const editing = doc?.status === 'confirmed'

  return (
    <>
      <PageHeader
        title={editing ? 'Corrigir documento' : 'Rever e confirmar'}
        description={doc ? doc.file.name : 'Confirme os dados extraídos do documento.'}
        actions={
          <Button
            as={Link}
            to={editing ? `/app/documents/${id}` : '/app/documents'}
            variant="ghost"
            size="sm"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {editing ? 'Voltar ao documento' : 'Documentos'}
          </Button>
        }
      />

      {error && !doc && <ApiErrorState error={error} onRetry={reload} />}

      {!error && !doc && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="aspect-[3/4] w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )}

      {doc && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card padding="sm" className="lg:sticky lg:top-24">
            <FilePreview document={doc} />
          </Card>

          {doc.status === 'processing' && <ProcessingCard />}
          {doc.status === 'failed' && <FailedCard />}
          {(doc.status === 'needs_review' || doc.status === 'confirmed') && (
            <ReviewForm key={doc.id} doc={doc} onSaved={setData} />
          )}
        </div>
      )}
    </>
  )
}

function ProcessingCard() {
  return (
    <Card padding="lg" className="flex flex-col items-center gap-3 text-center" role="status">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
      <h2 className="font-display text-lg font-semibold">A extrair os dados…</h2>
      <p className="max-w-sm text-sm text-on-surface-variant">
        Isto demora alguns segundos. Pode sair desta página: o documento fica na lista como «A
        processar».
      </p>
    </Card>
  )
}

function FailedCard() {
  return (
    <Card padding="lg" className="flex flex-col items-center gap-3 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-error-container text-error">
        <FileWarning className="size-5" aria-hidden="true" />
      </span>
      <h2 className="font-display text-lg font-semibold">Não foi possível ler este documento</h2>
      <p className="max-w-sm text-sm text-on-surface-variant">
        A extração automática falhou: o ficheiro pode estar ilegível ou danificado. Experimente
        carregar uma digitalização mais nítida.
      </p>
      <Button as={Link} to="/app/upload" size="sm">
        Carregar outro ficheiro
      </Button>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Formulário
// ---------------------------------------------------------------------------

const FIELDS = ['type', 'issuer', 'date', 'amountCents', 'category']

function toFormValues(doc) {
  return {
    type: doc.type ?? '',
    issuer: doc.issuer ?? '',
    date: doc.date ?? '',
    amount: centsToInput(doc.amountCents),
    category: doc.category ?? '',
  }
}

/** Valores do formulário → DocumentPatch, ou erros por campo. */
function parseForm(values) {
  const errors = {}
  const amountCents = parseAmountToCents(values.amount)
  if (Number.isNaN(amountCents)) errors.amount = 'Indique um valor em euros, por exemplo 54,20.'
  const patch = {
    type: values.type || null,
    issuer: values.issuer.trim() || null,
    date: values.date || null,
    amountCents: Number.isNaN(amountCents) ? null : amountCents,
    category: values.category || null,
  }
  return { patch, errors }
}

// Nomes do contrato → nomes dos campos do formulário (erros 400 da API)
const FORM_FIELD = { amountCents: 'amount' }

function formatExtracted(key, value) {
  if (value === null || value === undefined) return '—'
  if (key === 'type') return typeLabel(value)
  if (key === 'category') return categoryLabel(value)
  if (key === 'date') return formatDate(value)
  if (key === 'amountCents') return formatCurrency(value)
  return value
}

/** Etiqueta ao lado do rótulo: extraído (com confiança) ou não identificado. */
function ExtractionBadge({ field }) {
  if (!field) return null
  if (field.status === 'not_identified') {
    return (
      <Pill tone="danger" icon={CircleAlert}>
        Não identificado
      </Pill>
    )
  }
  if (field.confidence !== undefined && field.confidence < LOW_CONFIDENCE) {
    return (
      <Pill tone="primary" icon={CircleAlert} title="Confiança baixa: confirme este valor">
        Verificar · {formatPercent(field.confidence)}
      </Pill>
    )
  }
  return (
    <Pill tone="positive" icon={Sparkles}>
      Extraído{field.confidence !== undefined && ` · ${formatPercent(field.confidence)}`}
    </Pill>
  )
}

function ReviewForm({ doc, onSaved }) {
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const [values, setValues] = useState(() => toFormValues(doc))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(null) // 'draft' | 'confirm'
  const isConfirmed = doc.status === 'confirmed'
  const extraction = doc.extraction

  const setField = (name) => (event) => {
    setValues((v) => ({ ...v, [name]: event.target.value }))
    setSaved(false)
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const { patch } = parseForm(values)
  const missing = FIELDS.filter((key) => patch[key] === null)

  /** Pista por baixo do campo quando o valor atual difere do que o OCR extraiu. */
  function extractedHint(key) {
    const field = extraction?.[key]
    if (!field || field.status !== 'extracted' || field.value === patch[key]) return undefined
    return `Extraído: ${formatExtracted(key, field.value)}`
  }

  async function submit(mode) {
    const parsed = parseForm(values)
    setErrors(parsed.errors)
    setFormError(null)
    setSaved(false)
    if (Object.keys(parsed.errors).length) return

    const changes = Object.fromEntries(
      Object.entries(parsed.patch).filter(([key, value]) => doc[key] !== value),
    )

    setSubmitting(mode)
    try {
      let updated = doc
      if (Object.keys(changes).length) updated = await api.documents.update(doc.id, changes)
      if (mode === 'confirm' && updated.status !== 'confirmed') {
        updated = await api.documents.confirm(doc.id)
      }

      if (mode === 'confirm') {
        navigate(`/app/documents/${doc.id}`, {
          state: {
            flash: isConfirmed
              ? 'Alterações guardadas.'
              : 'Documento confirmado. Já conta para o painel e para a pesquisa.',
          },
        })
        return
      }
      onSaved(updated)
      setValues(toFormValues(updated))
      setSaved(true)
      setSubmitting(null)
    } catch (error) {
      setSubmitting(null)
      if (isApiError(error, 'unauthorized')) return refresh()
      if (isApiError(error, 'validation_error') && error.details) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.details).map(([key, message]) => [
              FORM_FIELD[key] ?? key,
              message,
            ]),
          ),
        )
      }
      setFormError(error.message || 'Não foi possível guardar. Tente novamente.')
    }
  }

  return (
    <Card padding="md" className="space-y-5">
      <CardHeader
        title="Dados do documento"
        description={
          isConfirmed
            ? 'As correções ficam guardadas e aparecem nas consultas seguintes.'
            : 'Confirme ou corrija os valores antes de guardar.'
        }
        actions={<StatusPill status={doc.status} />}
      />

      {formError && <Alert tone="error">{formError}</Alert>}
      {saved && (
        <Alert tone="success">Rascunho guardado. O documento continua por confirmar.</Alert>
      )}

      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit('confirm')
        }}
      >
        <Field
          label="Tipo de documento"
          action={<ExtractionBadge field={extraction?.type} />}
          hint={extractedHint('type')}
          error={errors.type}
        >
          <Select value={values.type} onChange={setField('type')}>
            <option value="">Por definir</option>
            {Object.entries(DOCUMENT_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Entidade / emitente"
          action={<ExtractionBadge field={extraction?.issuer} />}
          hint={extractedHint('issuer')}
          error={errors.issuer}
        >
          <Input
            value={values.issuer}
            onChange={setField('issuer')}
            placeholder="Ex.: Luz Atlântica, S.A."
            autoComplete="off"
          />
        </Field>

        <Field
          label="Data do documento"
          action={<ExtractionBadge field={extraction?.date} />}
          hint={extractedHint('date')}
          error={errors.date}
        >
          <Input type="date" value={values.date} onChange={setField('date')} />
        </Field>

        <Field
          label="Valor"
          action={<ExtractionBadge field={extraction?.amountCents} />}
          hint={extractedHint('amountCents')}
          error={errors.amount}
        >
          <Input
            inputMode="decimal"
            value={values.amount}
            onChange={setField('amount')}
            placeholder="0,00"
            autoComplete="off"
            endAdornment={
              <span className="pr-2 text-sm text-on-surface-variant" aria-hidden="true">
                €
              </span>
            }
          />
        </Field>

        <Field
          label="Categoria"
          action={<ExtractionBadge field={extraction?.category} />}
          hint={extractedHint('category')}
          error={errors.category}
        >
          <Select value={values.category} onChange={setField('category')}>
            <option value="">Por definir</option>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>

        {missing.length > 0 && (
          <p className="text-xs text-on-surface-variant">
            Campos vazios ficam por identificar. Um documento sem data ou sem valor não entra nos
            totais do painel.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Button type="submit" loading={submitting === 'confirm'} disabled={Boolean(submitting)}>
            {isConfirmed ? 'Guardar alterações' : 'Confirmar documento'}
          </Button>
          {!isConfirmed && (
            <Button
              variant="tonal"
              loading={submitting === 'draft'}
              disabled={Boolean(submitting)}
              onClick={() => submit('draft')}
            >
              Guardar rascunho
            </Button>
          )}
        </div>
      </form>

      {extraction?.text && (
        <details className="group rounded-lg bg-surface-container-low px-4 py-3">
          <summary className="cursor-pointer rounded-sm text-sm font-semibold text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2">
            Texto extraído
          </summary>
          <pre className="mt-3 font-mono text-xs whitespace-pre-wrap text-on-surface-variant">
            {extraction.text}
          </pre>
        </details>
      )}
    </Card>
  )
}
