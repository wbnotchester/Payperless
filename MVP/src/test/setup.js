import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom não implementa URLs blob: (usados na pré-visualização do original)
URL.createObjectURL ??= () => 'blob:payperless-test'
URL.revokeObjectURL ??= () => {}

afterEach(() => {
  cleanup()
  // A API simulada guarda sessão e documentos no localStorage
  window.localStorage.clear()
})
