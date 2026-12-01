import { BadgeCheck, File, FileSignature, FileText, Receipt } from 'lucide-react'
import { cn } from '@/lib/cn'

const ICONS = {
  invoice: FileText,
  receipt: Receipt,
  contract: FileSignature,
  proof_of_payment: BadgeCheck,
  other: File,
}

/** Ícone do tipo de documento, num quadrado azulado (como na tabela do mockup). */
export function DocTypeIcon({ type, className }) {
  const Icon = ICONS[type] ?? File
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-primary',
        className,
      )}
      aria-hidden="true"
    >
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </span>
  )
}
