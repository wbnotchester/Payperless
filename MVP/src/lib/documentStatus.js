import { CircleAlert, CircleCheck, Loader2, PenLine } from 'lucide-react'

/**
 * Estados possíveis de um documento (PaperDocument.status) e como se apresentam.
 * O painel e o arquivo "confirmado" só contam documentos `confirmed`.
 */
export const DOCUMENT_STATUS = {
  confirmed: { label: 'Confirmado', tone: 'positive', icon: CircleCheck },
  needs_review: { label: 'Por rever', tone: 'primary', icon: PenLine },
  processing: { label: 'A processar', tone: 'muted', icon: Loader2, spin: true },
  failed: { label: 'Falhou', tone: 'danger', icon: CircleAlert },
}
