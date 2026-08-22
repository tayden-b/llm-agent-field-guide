import { Container, Stat, Tag } from '@/components/carbon/ui'

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="carbon-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />
      <Container className="relative py-16 md:py-24">
        <div className="flex flex-col gap-10">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="blue">Visual explainer</Tag>
            <Tag tone="teal">LLMs</Tag>
            <Tag tone="magenta">Agents</Tag>
            <Tag tone="purple">Orchestration</Tag>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h1 className="text-4xl leading-[1.05] font-light tracking-tight text-balance md:text-6xl">
              How AI actually works —{' '}
              <span className="text-muted-foreground">from a single token</span> to a swarm of
              agents.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground text-pretty">
              Twelve annotated diagrams, live charts and walkable workflows that take you through
              tokenization, attention, training, inference economics, retrieval, tool-using agents
              and the patterns used to orchestrate them.
            </p>
          </div>

          <div className="grid gap-6 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <Stat value="9" label="Chapters" hint="Sequential, but each stands alone." />
            <Stat value="14" label="Diagrams & charts" hint="Several are interactive." />
            <Stat value="1×" label="Model call" hint="The atom every agent is built from." />
            <Stat value="N×" label="Agent loops" hint="Where orchestration begins." />
          </div>
        </div>
      </Container>
    </section>
  )
}
