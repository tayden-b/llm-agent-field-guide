'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ArrowRight, FlowNode, Lane } from '@/components/carbon/flow'
import { DefinitionList, Note, Section, Tile, TileTitle } from '@/components/carbon/ui'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const failures = [
  { mode: 'Wrong tool choice', share: 27 },
  { mode: 'Bad / missing retrieval', share: 23 },
  { mode: 'Malformed arguments', share: 16 },
  { mode: 'Loop without progress', share: 14 },
  { mode: 'Unsafe or out-of-scope action', share: 11 },
  { mode: 'Fluent but wrong answer', share: 9 },
]

export function Evaluation() {
  return (
    <Section
      id="evaluation"
      index="11"
      eyebrow="Evaluation & guardrails"
      title="Nothing above matters without a way to tell whether it worked"
      lede="Model output is probabilistic, so quality is a measurement problem. Evals are the test suite of an AI system, and traces are its stack traces."
    >
      <Tile className="mb-6">
        <TileTitle meta="Workflow">The improvement loop</TileTitle>
        <Lane>
          <FlowNode kind="01" label="Collect real traces" sub="prompts, tool calls, outcomes" tone="cyan" className="w-44" />
          <ArrowRight />
          <FlowNode kind="02" label="Label failures" sub="turn each bug into a test case" tone="blue" className="w-44" />
          <ArrowRight />
          <FlowNode kind="03" label="Offline eval set" sub="assertions, rubrics, LLM-as-judge" tone="purple" className="w-44" />
          <ArrowRight />
          <FlowNode kind="04" label="Change one thing" sub="prompt, tool, model, retriever" tone="magenta" className="w-44" />
          <ArrowRight />
          <FlowNode kind="05" label="Canary in prod" sub="shadow traffic, then a slice of users" tone="teal" className="w-44" />
          <ArrowRight label="repeat" />
        </Lane>
      </Tile>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tile>
          <TileTitle meta="Field data">Where agent runs actually break</TileTitle>
          <ChartContainer
            config={{ share: { label: 'Share of failures %', color: 'var(--chart-3)' } }}
            className="h-64 w-full"
          >
            <BarChart data={failures} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} stroke="var(--border)" />
              <XAxis
                type="number"
                unit="%"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                type="category"
                dataKey="mode"
                width={128}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="share" fill="var(--color-share)" />
            </BarChart>
          </ChartContainer>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground text-pretty">
            Indicative distribution. Notice how little of it is the model being unintelligent — most
            failures are context, contracts and control flow.
          </p>
        </Tile>

        <Tile>
          <TileTitle meta="Defence in depth">Guardrail layers</TileTitle>
          <ol className="flex flex-col gap-2">
            {[
              { n: 'L1', label: 'Input validation', sub: 'Reject or sanitise before a token is spent' },
              { n: 'L2', label: 'Instruction hierarchy', sub: 'System prompt outranks user text and tool output' },
              { n: 'L3', label: 'Structured output', sub: 'Schema-constrained generation; parse, never regex' },
              { n: 'L4', label: 'Permissioned tools', sub: 'Least privilege per agent; writes are scoped and audited' },
              { n: 'L5', label: 'Approval gates', sub: 'Human sign-off before irreversible or costly actions' },
              { n: 'L6', label: 'Runtime monitors', sub: 'Cost, loops, PII, jailbreak detection, kill switch' },
            ].map((layer) => (
              <li
                key={layer.n}
                className="flex items-baseline gap-3 border-l-4 border-chart-2/60 bg-layer p-3"
              >
                <span className="font-mono text-[11px] text-chart-2">{layer.n}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{layer.label}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">
                    {layer.sub}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Tile>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Tile>
          <TileTitle meta="Glossary">Terms in one line each</TileTitle>
          <DefinitionList
            items={[
              { term: 'Context window', detail: 'Maximum tokens the model can attend to in one call — prompt and output combined.' },
              { term: 'KV cache', detail: 'Stored attention keys and values so previous tokens are not recomputed each step.' },
              { term: 'Tool / function call', detail: 'A structured request from the model that your code executes and returns.' },
              { term: 'MCP', detail: 'Model Context Protocol — a standard way to expose tools and data to any model.' },
              { term: 'Chain of thought', detail: 'Intermediate reasoning tokens generated before the final answer.' },
              { term: 'Hallucination', detail: 'A confident, fluent claim the training data or context does not support.' },
              { term: 'LLM-as-judge', detail: 'Using a model with a rubric to score another model’s output at scale.' },
              { term: 'Durable execution', detail: 'Persisting workflow state so long agent runs survive restarts and retries.' },
            ]}
          />
        </Tile>
        <div className="flex flex-col gap-6">
          <Note label="Start here">
            Twenty labelled examples of real failures beat a perfect architecture diagram. Build the
            eval set first; it decides every trade-off you will make afterwards.
          </Note>
          <Note label="One more thing">
            The whole stack — attention, training, retrieval, agents, orchestration — exists to put
            the right tokens in front of the model at the right moment. That is the entire craft.
          </Note>
        </div>
      </div>
    </Section>
  )
}
