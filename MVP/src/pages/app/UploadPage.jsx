import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CircleAlert, FileUp, Loader2, PenLine, ScanText, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert, Button, Card, CardHeader, StatusPill } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthContext'
import { SampleLoader } from '@/features/samples/SampleLoader'
import { Dropzone } from '@/features/upload/Dropzone'
import { formatFileSize, validateFile } from '@/lib/fileValidation'
import { api } from '@/services/api/client'
import { isApiError } from '@/services/api/contract'

let nextId = 0

const STEPS = [
  {
    icon: FileUp,
    title: 'Carregue o documento',
    text: 'O ficheiro é validado antes de ser processado.',
  },
  {
    icon: ScanText,
    title: 'Extração automática',
    text: 'Tipo, entidade, data, valor e categoria são lidos do documento.',
  },
  {
    icon: PenLine,
    title: 'Reveja e confirme',
    text: 'Corrija o que for preciso. Só os documentos confirmados contam no painel.',
  },
]

/** Carregar documento (RF04, RF05, RF06): valida no browser e envia para a API. */
export function UploadPage() {
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const [items, setItems] = useState([])
  // Se o utilizador sair da página durante o upload, não o levamos de volta para a revisão
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const update = (id, changes) =>
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)))

  async function uploadOne(item) {
    const validation = await validateFile(item.file)
    if (!validation.ok) {
      update(item.id, { status: 'error', message: validation.message })
      return null
    }
    update(item.id, { status: 'uploading' })
    try {
      const doc = await api.documents.upload(item.file)
      update(item.id, { status: 'done', document: doc })
      return doc
    } catch (error) {
      if (isApiError(error, 'unauthorized')) refresh()
      update(item.id, { status: 'error', message: error.message || 'Falha no carregamento.' })
      return null
    }
  }

  async function handleFiles(files) {
    const batch = files.map((file) => ({ id: ++nextId, file, status: 'validating' }))
    setItems((list) => [...batch, ...list])
    const results = await Promise.all(batch.map(uploadOne))
    // Um só ficheiro: segue diretamente para a revisão
    if (mounted.current && batch.length === 1 && results[0])
      navigate(`/app/documents/${results[0].id}/review`)
  }

  return (
    <>
      <PageHeader
        title="Carregar documento"
        description="Os dados são extraídos automaticamente e revistos por si antes de ficarem guardados."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Alert tone="info" title="Use apenas documentos fictícios ou anonimizados">
            Até estar concluída a avaliação RGPD do serviço de OCR, não carregue documentos reais.
          </Alert>

          <Card padding="md" className="space-y-5">
            <Dropzone onFiles={handleFiles} />

            {items.length > 0 && (
              <section aria-label="Ficheiros carregados" aria-live="polite">
                <ul className="divide-y divide-outline-variant/30">
                  {items.map((item) => (
                    <UploadRow key={item.id} item={item} />
                  ))}
                </ul>
              </section>
            )}
          </Card>
        </div>

        <aside className="space-y-4">
          <Card padding="md" className="space-y-4">
            <CardHeader title="Como funciona" />
            <ol className="space-y-4">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex gap-3">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary">
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      {index + 1}. {title}
                    </p>
                    <p className="text-sm text-on-surface-variant">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          <Card padding="md" className="space-y-3">
            <CardHeader
              title="Sem documentos à mão?"
              description="Carregue um conjunto de documentos fictícios pelo mesmo fluxo: a maioria fica confirmada, dois ficam por rever e um falha na extração."
            />
            <SampleLoader className="items-start" />
          </Card>
          <Card padding="md" className="flex gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-tertiary" aria-hidden="true" />
            <p className="text-sm text-on-surface-variant">
              Cada documento fica associado à sua conta. Outras contas não o veem nem o abrem.
            </p>
          </Card>
        </aside>
      </div>
    </>
  )
}

function UploadRow({ item }) {
  const { file, status, message, document: doc } = item
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-on-surface">{file.name}</p>
        <p className="text-xs text-on-surface-variant">{formatFileSize(file.size)}</p>
      </div>
      {(status === 'validating' || status === 'uploading') && (
        <span className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          {status === 'validating' ? 'A validar…' : 'A enviar…'}
        </span>
      )}
      {status === 'error' && (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-error">
          <CircleAlert className="size-3.5" aria-hidden="true" />
          {message}
        </span>
      )}
      {status === 'done' && (
        <>
          <StatusPill status={doc.status} />
          <Button as={Link} to={`/app/documents/${doc.id}/review`} size="sm" variant="outline">
            Rever
          </Button>
        </>
      )}
    </li>
  )
}
