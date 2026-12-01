import { useEffect, useState } from 'react'
import { ExternalLink, FileWarning } from 'lucide-react'
import { Button, Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'
import { api as defaultApi } from '@/services/api/client'

/**
 * Pré-visualização do ficheiro original (PDF ou imagem), pedido à API só pelo dono (RF15).
 * O ficheiro chega como Blob e é mostrado por um URL local (blob:), revogado ao sair.
 */
export function FilePreview({ document: doc, api = defaultApi, className }) {
  const [state, setState] = useState({ id: null, url: null, error: null })

  useEffect(() => {
    let cancelled = false
    let url = null
    api.documents.getFile(doc.id).then(
      (blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setState({ id: doc.id, url, error: null })
      },
      (error) => !cancelled && setState({ id: doc.id, url: null, error }),
    )
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [api, doc.id])

  const ready = state.id === doc.id
  const isPdf = doc.file.mimeType === 'application/pdf'
  const frame = 'w-full overflow-hidden rounded-lg bg-surface-container-low'

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {!ready && <Skeleton className="aspect-[3/4] w-full rounded-lg" />}

      {ready && state.error && (
        <div
          className={cn(frame, 'flex aspect-[3/4] flex-col items-center justify-center gap-2 p-6')}
        >
          <FileWarning className="size-6 text-on-surface-variant" aria-hidden="true" />
          <p className="text-center text-sm text-on-surface-variant">
            Não foi possível abrir o ficheiro original.
          </p>
        </div>
      )}

      {ready && state.url && isPdf && (
        <iframe
          src={state.url}
          title={`Pré-visualização de ${doc.file.name}`}
          className={cn(frame, 'aspect-[3/4] border-0')}
        />
      )}

      {ready && state.url && !isPdf && (
        <div className={cn(frame, 'flex justify-center')}>
          <img
            src={state.url}
            alt={`Imagem original de ${doc.file.name}`}
            className="max-h-[70vh] w-auto object-contain"
          />
        </div>
      )}

      {ready && state.url && (
        <Button
          as="a"
          href={state.url}
          target="_blank"
          rel="noreferrer"
          variant="outline"
          size="sm"
          className="self-start"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Abrir original
        </Button>
      )}
    </div>
  )
}
