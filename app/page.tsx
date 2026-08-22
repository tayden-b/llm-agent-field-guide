import { Container } from '@/components/carbon/ui'
import { Agents } from '@/components/sections/agents'
import { Deployment } from '@/components/sections/deployment'
import { Evaluation } from '@/components/sections/evaluation'
import { Foundations } from '@/components/sections/foundations'
import { Hero } from '@/components/sections/hero'
import { Inference } from '@/components/sections/inference'
import { Orchestration } from '@/components/sections/orchestration'
import { Retrieval } from '@/components/sections/retrieval'
import { Stack } from '@/components/sections/stack'
import { Tokens } from '@/components/sections/tokens'
import { Training } from '@/components/sections/training'
import { Transformer } from '@/components/sections/transformer'
import { SiteHeader } from '@/components/site-header'

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <Foundations />
        <Stack />
        <Tokens />
        <Transformer />
        <Training />
        <Inference />
        <Retrieval />
        <Agents />
        <Orchestration />
        <Deployment />
        <Evaluation />
      </main>
      <footer className="border-t border-border bg-layer py-8">
        <Container>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              A visual field guide to LLMs, agents and orchestration.
            </p>
            <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
              Built in the IBM Carbon design language
            </p>
          </div>
        </Container>
      </footer>
    </div>
  )
}
