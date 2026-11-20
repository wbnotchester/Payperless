import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
  // A API simulada guarda sessão e documentos no localStorage
  window.localStorage.clear()
})
