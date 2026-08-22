'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ArrowRight, FlowNode, Lane } from '@/components/carbon/flow'
import { Note, Section, Tile, TileTitle } from '@/components/carbon/ui'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const budget = [
  { part: 'System prompt', tokens: 900 },
  { part: 'Tool schemas', tokens: 1400 },
  { part: 'Retrieved docs', tokens: 6200 },
  { part: 'Conversation', tokens: 4800 },
  { part: 'Scratchpad', tokens: 2100 },
  { part: 'Reserved output', tokens: 2000 },
]

const latency = [
  { phase: 'Queue', ms: 40 },
  { phase: 'Prefill', ms: 320 },
  { phase: 'First token', ms: 180 },
  { phase: 'Decode 400 tok', ms: 3400 },
  { phase: 'Tool round-trip', ms: 900 },
]

const used = budget.reduce((a, b) => a + b.tokens, 0)
const CONTEXT_WINDOW = 32000

export function Inference() {
  return (
    <Section
      id="inference"
      index="06"
      eyebrow="Inference"
      title="Serving a model is a memory problem wearing a latency costume"
      lede="At runtime the model is frozen. What you control is the context you assemble, how much of it you re-send, and how many tokens you let it write."
    >
      <Tile className="mb-6">
        <TileTitle meta="Request lifecycle">One completion, end to end</TileTitle>
        <Lane>
          <FlowNode kind="client" label="Prompt assembled" sub="system + history + retrieved context" tone="cyan" className="w-48" />
          <ArrowRight />
          <FlowNode kind="gateway" label="Routing & rate limits" sub="model choice, keys, quotas, caching" tone="neutral" className="w-48" />
          <ArrowRight />
          <FlowNode kind="gpu" label="Prefill" sub="whole prompt processed in parallel → KV cache" tone="blue" className="w-48" />
          <ArrowRight label="ttft" />
          <FlowNode kind="gpu" label="Decode" sub="one token per forward pass, sequential" tone="purple" className="w-48" />
          <ArrowRight label="stream" />
          <FlowNode kind="client" label="Tokens streamed back" sub="stop sequence, tool call, or max_tokens" tone="teal" className="w-48" />
        </Lane>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
          Prefill is parallel and compute-bound; decode is sequential and memory-bandwidth-bound.
          That asymmetry explains almost every performance trick in serving — KV caching, batching,
          prompt caching, speculative decoding.
        </p>
      </Tile>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tile>
          <TileTitle meta="Context budget">What fills a 32k window</TileTitle>
          <ChartContainer
            config={{ tokens: { label: 'Tokens', color: 'var(--chart-5)' } }}
            className="h-64 w-full"
          >
            <BarChart data={budget} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} stroke="var(--border)" />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                type="category"
                dataKey="part"
                width={104}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="tokens" fill="var(--color-tokens)" />
            </BarChart>
          </ChartContainer>
          <div className="mt-3 border-t border-border pt-3">
            <div className="mb-1 flex items-baseline justify-between font-mono text-xs">
              <span className="text-muted-foreground">
                {used.toLocaleString()} / {CONTEXT_WINDOW.toLocaleString()} tokens
              </span>
              <span className="text-chart-5">{Math.round((used / CONTEXT_WINDOW) * 100)}% used</span>
            </div>
            <div className="h-2 w-full bg-layer-accent">
              <div
                className="h-2 bg-chart-5"
                style={{ width: `${(used / CONTEXT_WINDOW) * 100}%` }}
                role="presentation"
              />
            </div>
          </div>
        </Tile>

        <Tile>
          <TileTitle meta="Latency">Where the seconds go</TileTitle>
          <ChartContainer
            config={{ ms: { label: 'Milliseconds', color: 'var(--chart-3)' } }}
            className="h-64 w-full"
          >
            <BarChart data={latency} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="phase"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={{ fontSize: 9, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                unit="ms"
                tickLine={false}
                axisLine={false}
                width={52}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="ms" fill="var(--color-ms)" />
            </BarChart>
          </ChartContainer>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground text-pretty">
            Output length dominates. Halving <span className="font-mono">max_tokens</span> is
            usually a bigger win than switching models — and an agent that takes five turns pays
            this bill five times.
          </p>
        </Tile>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Tile>
          <TileTitle meta="Failure modes">Context is not free real estate</TileTitle>
          <ul className="divide-y divide-border">
            {[
              {
                k: 'Lost in the middle',
                v: 'Recall degrades for material buried mid-context. Put instructions first and the question last.',
              },
              {
                k: 'Cache invalidation',
                v: 'Editing anything early in the prompt discards the prefix cache and you re-pay prefill.',
              },
              {
                k: 'Context rot',
                v: 'In long agent runs, stale tool output crowds out the goal. Summarise and prune between turns.',
              },
              {
                k: 'Quadratic cost',
                v: 'Attention scales with sequence length squared. Bigger windows are possible, not cheap.',
              },
            ].map((row) => (
              <li key={row.k} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                <span className="font-mono text-xs text-chart-3 sm:w-40 sm:shrink-0">{row.k}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">{row.v}</span>
              </li>
            ))}
          </ul>
        </Tile>
        <Note label="Rule of thumb">
          Treat the context window like a stack frame, not a hard drive. Everything in it should be
          load-bearing for the very next decision the model has to make.
        </Note>
      </div>
    </Section>
  )
}
