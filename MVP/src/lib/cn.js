import { clsx } from 'clsx'

/** Junta classes condicionais: cn('a', cond && 'b', { c: true }) */
export function cn(...inputs) {
  return clsx(inputs)
}
