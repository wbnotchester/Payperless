import { CATEGORIES, DOCUMENT_TYPES } from '@/services/api/contract'

/** Nome a mostrar: a entidade, ou o nome do ficheiro enquanto não há entidade. */
export function documentTitle(doc) {
  return doc.issuer?.trim() || doc.file.name
}

export function typeLabel(type) {
  return type ? (DOCUMENT_TYPES[type] ?? type) : 'Sem tipo'
}

export function categoryLabel(category) {
  return category ? (CATEGORIES[category] ?? category) : 'Sem categoria'
}

/** Linha secundária: "Fatura · Água, luz e telecomunicações". */
export function documentSubtitle(doc) {
  return [doc.type && typeLabel(doc.type), doc.category && categoryLabel(doc.category)]
    .filter(Boolean)
    .join(' · ')
}

/** Para onde leva um clique no documento: revisão se ainda está por rever, senão o detalhe. */
export function documentHref(doc) {
  return doc.status === 'needs_review' || doc.status === 'processing'
    ? `/app/documents/${doc.id}/review`
    : `/app/documents/${doc.id}`
}
