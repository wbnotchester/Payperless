import { FlaskConical } from 'lucide-react'
import { API_MODE } from '@/services/api/client'

/** Aviso permanente enquanto a app corre sobre a API simulada. */
export function DemoBanner() {
  if (API_MODE !== 'mock') return null
  return (
    <div className="flex items-center justify-center gap-2 bg-tertiary-container px-4 py-1.5 text-center text-xs font-medium text-tertiary">
      <FlaskConical className="size-3.5 shrink-0" aria-hidden="true" />
      <span>
        <strong className="font-semibold">Modo demonstração</strong> · dados guardados só neste
        browser
        <span className="hidden sm:inline"> · use apenas documentos fictícios</span>
      </span>
    </div>
  )
}
