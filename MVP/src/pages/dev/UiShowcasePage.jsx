import { useState } from 'react'
import {
  AtSign,
  Bell,
  CircleCheck,
  FileText,
  ListFilter,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Wallet,
} from 'lucide-react'
import {
  Button,
  Card,
  CardHeader,
  Checkbox,
  EmptyState,
  Field,
  IconButton,
  Input,
  KpiCard,
  Logo,
  PasswordInput,
  Pill,
  SegmentedControl,
  Select,
  Skeleton,
  StatusPill,
  Tabs,
} from '@/components/ui'
import { formatCurrency } from '@/lib/format'

const COLORS = [
  ['primary', '#006194'],
  ['primary-container', '#007bb9'],
  ['primary-fixed-dim', '#93ccff'],
  ['tertiary', '#00685f'],
  ['tertiary-container', '#d0f4f8'],
  ['error', '#ba1a1a'],
  ['error-container', '#ffdad6'],
  ['surface', '#f8f9ff'],
  ['surface-container-low', '#eff4ff'],
  ['surface-container', '#e5eeff'],
  ['surface-container-high', '#dce9ff'],
  ['surface-container-highest', '#d3e4fe'],
  ['on-surface', '#0b1c30'],
  ['on-surface-variant', '#3f4850'],
  ['outline', '#707881'],
  ['outline-variant', '#bfc7d2'],
]

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="eyebrow text-on-surface-variant">{title}</h2>
      {children}
    </section>
  )
}

/** Catálogo das primitivas (só em desenvolvimento, rota /ui). */
export function UiShowcasePage() {
  const [tab, setTab] = useState('all')
  const [period, setPeriod] = useState('month')
  const [email, setEmail] = useState('')

  return (
    <div className="min-h-dvh bg-surface px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Logo tagline="Design system" />
          <Pill tone="secure" icon={ShieldCheck}>
            Tokens dos mockups (Stitch / Material 3)
          </Pill>
        </header>

        <Section title="Cores">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {COLORS.map(([name, hex]) => (
              <div
                key={name}
                className="overflow-hidden rounded-lg bg-surface-container-lowest shadow-card"
              >
                <div className="h-12" style={{ backgroundColor: hex }} />
                <div className="px-3 py-2">
                  <p className="truncate text-xs font-semibold">{name}</p>
                  <p className="font-mono text-[11px] text-on-surface-variant">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Tipografia">
          <Card className="space-y-3">
            <p className="font-display text-4xl font-bold tracking-tight">
              Plus Jakarta Sans · Títulos
            </p>
            <p className="font-display text-lg font-semibold tracking-tight">Documentos recentes</p>
            <p className="text-sm">Inter · Texto corrido da aplicação, tabelas e formulários.</p>
            <p className="eyebrow text-primary">Geist Mono · Eyebrow</p>
          </Card>
        </Section>

        <Section title="Botões">
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <Plus className="size-4" /> Carregar documento
            </Button>
            <Button variant="tonal">
              <ListFilter className="size-4" /> Filtrar
            </Button>
            <Button variant="ghost">Cancelar</Button>
            <Button variant="outline" size="sm">
              Gerir
            </Button>
            <Button variant="danger">Eliminar</Button>
            <Button loading>A guardar</Button>
            <Button disabled>Desativado</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg">Entrar</Button>
            <Button variant="dark">Experimentar a demo</Button>
            <Button variant="subtle">Começar grátis</Button>
            <IconButton label="Notificações" variant="tonal">
              <Bell />
            </IconButton>
            <IconButton label="Pesquisar">
              <Search />
            </IconButton>
          </div>
        </Section>

        <Section title="Formulários">
          <Card className="grid gap-5 sm:grid-cols-2">
            <Field label="E-mail" hint="Use a conta de demonstração.">
              <Input
                icon={AtSign}
                type="email"
                placeholder="exemplo@empresa.pt"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Field
              label="Palavra-passe"
              action={
                <a href="#" className="text-xs font-semibold text-primary hover:underline">
                  Ajuda
                </a>
              }
            >
              <PasswordInput placeholder="••••••••" />
            </Field>
            <Field label="Categoria">
              <Select defaultValue="">
                <option value="" disabled>
                  Escolha uma categoria
                </option>
                <option>Habitação</option>
                <option>Alimentação</option>
                <option>Software</option>
              </Select>
            </Field>
            <Field label="Valor" error="Indique um valor maior que zero.">
              <Input icon={Lock} inputMode="decimal" defaultValue="-3" />
            </Field>
            <Field label="Data">
              <Input type="date" />
            </Field>
            <div className="flex items-end">
              <Checkbox label="Lembrar este dispositivo" defaultChecked />
            </div>
          </Card>
        </Section>

        <Section title="Pills e estados">
          <div className="flex flex-wrap gap-2">
            <Pill tone="positive" dot>
              Sincronizado
            </Pill>
            <Pill tone="primary">14 dias</Pill>
            <Pill tone="danger">7 dias</Pill>
            <Pill tone="neutral">48 documentos</Pill>
            <Pill tone="secure" icon={ShieldCheck}>
              Ligação cifrada (HTTPS)
            </Pill>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill status="confirmed" />
            <StatusPill status="needs_review" />
            <StatusPill status="processing" />
            <StatusPill status="failed" />
          </div>
        </Section>

        <Section title="Tabs e controlo segmentado">
          <Tabs
            label="Tipo de documento"
            value={tab}
            onChange={setTab}
            items={[
              { value: 'all', label: 'Todos', count: 48 },
              { value: 'invoice', label: 'Faturas', count: 18 },
              { value: 'receipt', label: 'Recibos', count: 16 },
              { value: 'contract', label: 'Contratos', count: 6 },
            ]}
          />
          <SegmentedControl
            label="Período"
            value={period}
            onChange={setPeriod}
            items={[
              { value: 'month', label: 'Este mês' },
              { value: 'quarter', label: 'Trimestre' },
              { value: 'year', label: 'Ano' },
            ]}
          />
        </Section>

        <Section title="Cards e KPI">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Gastos do mês" icon={Wallet} value={formatCurrency(84200)}>
              <p className="text-xs text-on-surface-variant">Documentos confirmados</p>
            </KpiCard>
            <KpiCard
              label="Confirmados"
              icon={CircleCheck}
              iconTone="positive"
              value="34"
              suffix="docs"
            />
            <KpiCard label="Por rever" icon={Sparkles} iconTone="high" value="3" />
            <KpiCard label="A carregar" icon={FileText} value={<Skeleton className="h-8 w-24" />} />
          </div>
          <Card>
            <CardHeader
              title="Documentos recentes"
              description="Os 5 últimos documentos confirmados."
              actions={
                <Button variant="tonal" size="sm">
                  Ver todos
                </Button>
              }
            />
          </Card>
          <EmptyState
            icon={Upload}
            title="Ainda não há documentos"
            description="Carregue o primeiro documento ou use os exemplos fictícios."
            action={<Button size="sm">Carregar documento</Button>}
          />
        </Section>
      </div>
    </div>
  )
}
