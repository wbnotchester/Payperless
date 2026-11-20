import { cn } from '@/lib/cn'

const variants = {
  tonal:
    'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
  ghost: 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
}

const sizes = {
  sm: 'size-8 rounded-md [&_svg]:size-4',
  md: 'size-10 rounded-lg [&_svg]:size-5',
}

/**
 * Botão só com ícone. `label` é obrigatório (vira aria-label e title).
 *
 * @param {object} props
 * @param {string} props.label
 * @param {'tonal'|'ghost'|'primary'} [props.variant]
 * @param {'sm'|'md'} [props.size]
 */
export function IconButton({
  label,
  variant = 'ghost',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
