import { Navigate } from 'react-router'
import { AppLayout } from './layouts/AppLayout'
import { MarketingLayout } from './layouts/MarketingLayout'
import { RootLayout } from './layouts/RootLayout'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { LandingPage } from '@/pages/landing/LandingPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { DashboardPage } from '@/pages/app/DashboardPage'
import { DocumentDetailPage } from '@/pages/app/DocumentDetailPage'
import { DocumentsPage } from '@/pages/app/DocumentsPage'
import { ReviewPage } from '@/pages/app/ReviewPage'
import { UploadPage } from '@/pages/app/UploadPage'
import { NotFoundPage, RouteErrorPage } from '@/pages/NotFoundPage'
import { UiShowcasePage } from '@/pages/dev/UiShowcasePage'

/**
 * Mapa de rotas (ver analise/ANALISE_MVP_30.md §7.2).
 * Exportado à parte do router para os testes poderem usar createMemoryRouter.
 */
export const routes = [
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <MarketingLayout />,
        children: [{ index: true, element: <LandingPage /> }],
      },
      { path: 'login', element: <LoginPage /> },
      {
        path: 'app',
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'documents', element: <DocumentsPage /> },
          { path: 'documents/:id', element: <DocumentDetailPage /> },
          { path: 'documents/:id/review', element: <ReviewPage /> },
          { path: 'upload', element: <UploadPage /> },
        ],
      },
      // Catálogo de componentes, só em desenvolvimento
      ...(import.meta.env.DEV ? [{ path: 'ui', element: <UiShowcasePage /> }] : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
