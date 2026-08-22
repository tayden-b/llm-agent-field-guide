'use client'

import { Area, AreaChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { ArrowRight, FlowNode, Lane } from '@/components/carbon/flow'
import { Note, Section, Stat, Tile, TileTitle } from '@/components/carbon/ui'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const scaling = [
  { compute: 1e18, loss: 3.42 },
  { compute: 1e19, loss: 3.05 },
  { compute: 1e20, loss: 2.74 },
  { compute: 1e21, loss: 2.48 },
  { compute: 1e22, loss: 2.26 },
  { compute: 1e23, loss: 2.08 },
  { compute: 1e24, loss: 1.94 },
  { compute: 1e25, loss: 1.83 },
]

const alignment = [
  { stage: 'Base', helpful: 34, safe: 21 },
  { stage: 'SFT', helpful: 68, safe: 55 },
  { stage: 'Reward model', helpful: 74, safe: 71 },
  { stage: 'RLHF / DPO', helpful: 88, safe: 90 },
  { stage: 'Tool + eval loop', helpful: 93, safe: 92 },
]

export function Training() {
  return (
    <Section
      id="training"
      index="04"
      eyebrow="Training"
      title="How a pile of text becomes a model that follows instructions"
      lede="Pretraining buys raw capability; alignment converts it into something usable. They are entirely different processes with different data, costs and failure modes."
    >
      <Tile className="mb-6">
        <TileTitle meta="Workflow">Model lifecycle</TileTitle>
        <Lane>
          <FlowNode
            kind="stage 01"
            label="Pretraining"
            sub="Trillions of tokens. Self-supervised next-token loss. Months of GPU time."
            tone="cyan"
            className="w-56"
          />
          <ArrowRight label="base model" />
          <FlowNode
            kind="stage 02"
            label="Supervised fine-tuning"
            sub="Tens of thousands of curated instruction / response pairs."
            tone="blue"
            className="w-56"
          />
          <ArrowRight label="chat model" />
          <FlowNode
            kind="stage 03"
            label="Preference optimisation"
            sub="Humans rank outputs; RLHF or DPO pushes the model toward the preferred one."
            tone="purple"
            className="w-56"
          />
          <ArrowRight label="aligned" />
          <FlowNode
            kind="stage 04"
            label="Compression & serving"
            sub="Distillation, quantisation, speculative decoding, caching."
            tone="magenta"
            className="w-56"
          />
          <ArrowRight label="endpoint" />
          <FlowNode
            kind="stage 05"
            label="Post-deployment loop"
            sub="Evals, telemetry, red-teaming, new preference data. Never finishes."
            tone="teal"
            className="w-56"
          />
        </Lane>
      </Tile>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tile>
          <TileTitle meta="Scaling law">Loss falls predictably with compute</TileTitle>
          <ChartContainer
            config={{ loss: { label: 'Cross-entropy loss', color: 'var(--chart-1)' } }}
            className="h-64 w-full"
          >
            <LineChart data={scaling} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid stroke="var(--border)" />
              <XAxis
                dataKey="compute"
                scale="log"
                domain={['auto', 'auto']}
                type="number"
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `1e${Math.round(Math.log10(v))}`}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={34}
                domain={[1.6, 3.6]}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="loss"
                stroke="var(--color-loss)"
                strokeWidth={2}
                dot={{ r: 2, fill: 'var(--color-loss)' }}
              />
            </LineChart>
          </ChartContainer>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground text-pretty">
            X axis: training FLOPs, log scale. A straight line on a log axis means every 10× of
            compute buys a fixed, shrinking improvement — which is why labs keep spending, and why
            spending alone stops being enough.
          </p>
        </Tile>

        <Tile>
          <TileTitle meta="Alignment">What each stage actually improves</TileTitle>
          <ChartContainer
            config={{
              helpful: { label: 'Helpfulness', color: 'var(--chart-2)' },
              safe: { label: 'Instruction adherence', color: 'var(--chart-3)' },
            }}
            className="h-64 w-full"
          >
            <AreaChart data={alignment} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="stage"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                unit="%"
                tickLine={false}
                axisLine={false}
                width={38}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                dataKey="helpful"
                stroke="var(--color-helpful)"
                fill="var(--color-helpful)"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                dataKey="safe"
                stroke="var(--color-safe)"
                fill="var(--color-safe)"
                fillOpacity={0.14}
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground text-pretty">
            Illustrative shape, not measured numbers. The point: a base model is capable but
            unusable, and most of the &ldquo;it feels smarter&rdquo; delta comes from alignment.
          </p>
        </Tile>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        <Stat value="~1×" label="Pretraining runs" hint="Enormously expensive, done once." />
        <Stat value="10³×" label="Fine-tunes possible" hint="Cheap, task-specific, reversible." />
        <Stat value="∞" label="Inference calls" hint="Where the real bill accumulates." />
      </div>

      <div className="mt-6">
        <Note label="Fine-tune or prompt?">
          Fine-tuning teaches form — tone, format, a narrow skill. It does not reliably teach new
          facts. If the answer changes daily, use retrieval instead; if the style must be exact, fine-tune.
        </Note>
      </div>
    </Section>
  )
}
