import { useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { Alert, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { api } from '@/services/api/client'
import { loadSamples } from './loadSamples'

/**
 * Botão "Carregar documentos de exemplo" com progresso.
 * Serve para a demonstração (RT02): enche o arquivo e o painel com documentos fictícios,
 * processados pelo fluxo normal.
 */
export function SampleLoader({ onDone, className }) {
  const [state, setState] = useState({ status: 'idle', done: 0, total: 0 })

  async function run() {
    setState({ status: 'running', done: 0, total: 0 })
    try {
      const result = await loadSamples(api, {
        onProgress: (done, total) => setState({ status: 'running', done, total }),
      })
      setState({ status: 'done', result })
      onDone?.(result)
    } catch (error) {
      setState({ status: 'error', message: error.message })
    }
  }

  if (state.status === 'running') {
    const percent = state.total ? Math.round((state.done / state.total) * 100) : 0
    return (
      <div className={cn('w-full max-w-sm space-y-2', className)}>
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          A carregar exemplos… {state.done} de {state.total || '…'}
        </p>
        <div
          role="progressbar"
          aria-label="Carregamento dos exemplos"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2 overflow-hidden rounded-full bg-surface-container"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    )
  }

  if (state.status === 'done') {
    const { total, skipped, confirmed, needsReview, failed } = state.result
    return (
      <Alert tone="success" className={className}>
        {skipped === total
          ? 'Os documentos de exemplo já estavam carregados.'
          : `${confirmed} exemplos confirmados, ${needsReview} por rever e ${failed} com falha na extração.`}
        {skipped > 0 && skipped < total && ` ${skipped} já existiam e não foram repetidos.`}
      </Alert>
    )
  }

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <Button variant="outline" size="sm" onClick={run}>
        <FlaskConical className="size-4" aria-hidden="true" />
        Carregar documentos de exemplo
      </Button>
      {state.status === 'error' && (
        <p role="alert" className="text-xs font-medium text-error">
          {state.message}
        </p>
      )}
    </div>
  )
}
