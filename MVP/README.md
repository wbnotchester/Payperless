# Payperless — MVP web

Aplicação web do Payperless (React + JavaScript + Vite). Este primeiro incremento ("30% do MVP")
constrói o frontend completo sobre uma API simulada que segue o contrato da futura API Node.js/MySQL.

## Correr localmente

Requer Node.js 22.22 ou mais recente (a CI usa Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Comando                | O que faz                           |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento         |
| `npm run build`        | Build de produção em `dist/`        |
| `npm run preview`      | Serve o build localmente            |
| `npm run lint`         | ESLint                              |
| `npm test`             | Testes (Vitest + Testing Library)   |
| `npm run test:watch`   | Testes em modo watch                |
| `npm run format`       | Formata o código com Prettier       |
| `npm run format:check` | Verifica a formatação (corre na CI) |

Em desenvolvimento, a rota **`/ui`** mostra o catálogo de componentes e os tokens de design.

### Contas de demonstração (API simulada)

| Email                      | Palavra-passe |
| -------------------------- | ------------- |
| `ana@demo.payperless.pt`   | `demo1234`    |
| `bruno@demo.payperless.pt` | `demo1234`    |

São fictícias e os dados ficam só no browser (localStorage + IndexedDB). Duas contas servem para
demonstrar o isolamento: a Bruno não vê os documentos da Ana.

### Configuração (`.env.local`)

Copiar `.env.example` para `.env.local`. Por omissão a app usa a API simulada (`VITE_API_MODE=mock`)
com atraso de 300–1200 ms. Quando o backend Node.js existir: `VITE_API_MODE=http` e `VITE_API_URL`.
O contrato está em [`docs/api-contract.md`](docs/api-contract.md).

## Stack

- **React 19** com React Compiler, **Vite 8**, JavaScript
- **Tailwind CSS v4** — tokens em `src/styles/index.css` (`@theme`)
- **React Router** — rotas em `src/app/routes.jsx`
- **lucide-react** — ícones
- Fontes self-hosted via `@fontsource` (Plus Jakarta Sans, Inter, Geist Mono), sem CDN de terceiros

## Estrutura

```
src/
  app/          App, rotas e layouts (MarketingLayout, AppLayout)
  pages/        landing/, auth/, app/ (páginas da aplicação), dev/ (catálogo /ui)
  components/   ui/ (primitivas), layout/ (Sidebar, PageHeader)
  features/     auth/ (sessão, guarda de rotas)
  services/api/ contrato, API simulada (mock/) e cliente HTTP (http/)
  lib/          utilitários (cn, formatação pt-PT, estados de documento)
  styles/       tokens e estilos base
  test/         configuração dos testes
```

## Rotas

| Rota                        | Página               |
| --------------------------- | -------------------- |
| `/`                         | Landing              |
| `/login`                    | Login                |
| `/app/dashboard`            | Painel               |
| `/app/documents`            | Arquivo              |
| `/app/documents/:id`        | Detalhe              |
| `/app/documents/:id/review` | Revisão              |
| `/app/upload`               | Carregar documento   |
| `/ui`                       | Catálogo (só em dev) |

## Design

Os tokens vêm dos mockups do Google Stitch (tema Material 3): primary `#006194`, superfícies
azuladas `#f8f9ff` / `#eff4ff`, texto `#0b1c30`. Desvios conscientes aos mockups, por
acessibilidade: os inputs têm borda `outline` (#707881) e os placeholders usam `on-surface-variant`.

## Estado do incremento

| Bloco                 | Estado    |
| --------------------- | --------- |
| M0 Fundação           | ✅ feito  |
| M1 Dados e sessão     | ✅ feito  |
| M2 Fluxo do documento | por fazer |
| M3 Painel             | por fazer |
| M4 Fecho              | por fazer |
