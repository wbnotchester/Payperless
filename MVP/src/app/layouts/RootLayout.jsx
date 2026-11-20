import { Outlet } from 'react-router'
import { AuthProvider } from '@/features/auth/AuthProvider'

/** Raiz da app: providers partilhados por todas as rotas. */
export function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}
