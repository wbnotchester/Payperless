import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui'

/** Provisório: a landing PT/EN completa é feita em paralelo para a entrega de 14/12. */
export function LandingPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="eyebrow inline-flex items-center gap-2 text-primary">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        Gestão documental inteligente
      </p>
      <h1 className="mt-4 font-sans text-4xl leading-[1.05] font-extrabold tracking-tighter text-zinc-950 sm:text-6xl">
        Menos papel. Mais controlo.
        <span className="block text-primary">Tudo num só lugar.</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600">
        Guarde, organize e encontre faturas, contratos e comprovativos num só lugar. O Payperless
        extrai a informação relevante dos seus documentos e poupa-lhe tempo na gestão do dia a dia.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button as={Link} to="/login" variant="dark" size="lg">
          Experimentar a demo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
