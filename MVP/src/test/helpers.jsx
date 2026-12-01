import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '@/app/routes'
import { api } from '@/services/api/client'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/services/api/mock/seed'

export const [ANA, BRUNO] = DEMO_ACCOUNTS

/** Renderiza a app num router em memória, a começar em `path`. */
export function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { router, ...view }
}

export async function loginAs(account) {
  await api.auth.login(account.email, DEMO_PASSWORD)
}

const SIGNATURES = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34],
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
}

/** Ficheiro com a assinatura certa para o tipo (a API valida-a, RF06). */
export function makeFile(name, type = 'application/pdf', size = 2048) {
  const bytes = new Uint8Array(size)
  bytes.set(SIGNATURES[type] ?? [])
  return new File([bytes], name, { type })
}

/** Carrega um documento pela API (já processado: nos testes a extração é imediata). */
export async function uploadDoc(name, type) {
  return api.documents.upload(makeFile(name, type))
}

export async function uploadAndConfirm(name, patch) {
  const doc = await uploadDoc(name)
  if (patch) await api.documents.update(doc.id, patch)
  return api.documents.confirm(doc.id)
}
