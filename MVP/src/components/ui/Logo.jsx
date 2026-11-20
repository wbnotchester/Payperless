import { cn } from '@/lib/cn'

const sizes = {
  sm: { tile: 'size-7 rounded-md', svg: 'size-4', text: 'text-base' },
  md: { tile: 'size-8 rounded-lg', svg: 'size-[18px]', text: 'text-lg' },
  lg: { tile: 'size-12 rounded-xl', svg: 'size-7', text: 'text-2xl' },
}

/** Ícone documento + € (provisório até haver logótipo oficial vetorial). */
function LogoGlyph({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 3h7l5 5v11.5A1.5 1.5 0 0 1 17.5 21h-10A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7 3Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path
        d="M14.6 12.2a3 3 0 1 0 0 4.1M8.8 13.6h4.4M8.8 15.2h4.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Logótipo Payperless. Grafia oficial: "Payperless".
 *
 * @param {object} props
 * @param {'mark'|'full'} [props.variant] só o ícone, ou ícone + nome
 * @param {'sm'|'md'|'lg'} [props.size]
 * @param {string} [props.tagline] linha pequena por baixo do nome
 */
export function Logo({ variant = 'full', size = 'md', tagline, className }) {
  const s = sizes[size]
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center bg-primary-container text-white',
          s.tile,
        )}
        aria-hidden={variant === 'full' ? true : undefined}
      >
        <LogoGlyph className={s.svg} />
      </span>
      {variant === 'full' ? (
        <span className="flex flex-col leading-tight">
          <span className={cn('font-display font-bold tracking-tight text-on-surface', s.text)}>
            Payperless
          </span>
          {tagline && (
            <span className="text-[10px] font-semibold tracking-wider text-on-surface-variant uppercase">
              {tagline}
            </span>
          )}
        </span>
      ) : (
        <span className="sr-only">Payperless</span>
      )}
    </span>
  )
}
