import { ArrowDown, FlowNode, Legend } from '@/components/carbon/flow'
import { Note, Section, Tile, TileTitle } from '@/components/carbon/ui'

// Graphic 4 — what shipping an agent to production actually looks like.
function DeploymentDiagram() {
  return (
    <Tile>
      <TileTitle meta="graphic 04">What deploying an agent looks like</TileTitle>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground text-pretty">
        A deployed agent is not one thing you install. It is a request that travels through your own
        code first, then out to a model, then back. Your server is always in the middle.
      </p>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto_260px]">
        <div className="flex flex-col">
          <FlowNode kind="client" tone="blue" label="User in a browser or Slack" sub="Sends a message. Holds no keys." />
          <ArrowDown label="https" />
          <FlowNode kind="your server" tone="magenta" label="API route / backend" sub="Checks who the user is and what they may access." />
          <ArrowDown label="assembles prompt" />
          <FlowNode
            kind="agent runtime"
            tone="magenta"
            label="The agent loop"
            sub="Builds context, calls the model, runs tools, repeats until done."
          />
          <ArrowDown label="tool calls + model calls" />
          <div className="grid gap-1 sm:grid-cols-2">
            <FlowNode kind="external" tone="purple" label="Model API" sub="Stateless. One call, one answer." />
            <FlowNode kind="external" tone="teal" label="Your tools & data" sub="DB, vector store, internal APIs." />
          </div>
          <ArrowDown label="streamed answer" />
          <FlowNode kind="client" tone="blue" label="Response renders token by token" sub="Long jobs finish in the background." />
        </div>

        <div aria-hidden="true" className="hidden w-px bg-border lg:block" />

        <div className="flex flex-col gap-2">
          <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            wrapped around all of it
          </span>
          {[
            { t: 'Secrets', d: 'Keys live on the server as env vars, never in the browser.' },
            { t: 'Rate limits', d: 'Per user, so one person cannot spend your whole budget.' },
            { t: 'Tracing', d: 'Log every prompt, tool call and cost, or you cannot debug it.' },
            { t: 'Timeouts & retries', d: 'Model calls fail. Assume it and retry safely.' },
            { t: 'Human approval', d: 'Gate the destructive tools behind a confirm step.' },
          ].map((item) => (
            <div key={item.t} className="border border-border bg-layer p-3">
              <span className="text-xs font-medium">{item.t}</span>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
                {item.d}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <Legend
          items={[
            { label: 'client', tone: 'blue' },
            { label: 'your code', tone: 'magenta' },
            { label: 'model', tone: 'purple' },
            { label: 'your data', tone: 'teal' },
          ]}
        />
      </div>
    </Tile>
  )
}

const lanes = [
  {
    agent: 'Intake',
    tone: 'chart-1',
    job: 'Reads the request, decides if it is even in scope',
    start: 0,
    span: 2,
    handoff: 'task',
    passes: 'hands over a clean, structured task',
  },
  {
    agent: 'Researcher',
    tone: 'chart-2',
    job: 'Searches docs and the database, gathers evidence',
    start: 2,
    span: 4,
    handoff: 'facts',
    passes: 'hands over facts with their sources',
  },
  {
    agent: 'Writer',
    tone: 'chart-5',
    job: 'Turns the evidence into a draft answer',
    start: 6,
    span: 3,
    handoff: 'draft',
    passes: 'hands over a written draft',
  },
  {
    agent: 'Reviewer',
    tone: 'chart-3',
    job: 'Checks claims against sources, sends it back if weak',
    start: 9,
    span: 2,
    handoff: 'verdict',
    passes: 'approves it, or bounces it back to the writer',
  },
  {
    agent: 'Publisher',
    tone: 'chart-4',
    job: 'Performs the real-world action once approved',
    start: 11,
    span: 1,
    handoff: 'done',
    passes: 'the job is finished',
  },
]

const TOTAL = 12

// Graphic 5 — a multi-agent workflow drawn as swimlanes over time.
function MultiAgentWorkflow() {
  return (
    <Tile>
      <TileTitle meta="graphic 05">A multi-agent workflow, over time</TileTitle>
      <p className="mb-5 text-sm leading-relaxed text-muted-foreground text-pretty">
        One agent doing five jobs gets confused. Five agents with one job each stay sharp. Each has
        its own instructions and its own small set of tools, and passes a defined handoff to the
        next.
      </p>

      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          <div className="mb-2 flex items-center gap-2">
            <span className="w-24 shrink-0" />
            <div className="flex flex-1 justify-between font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              <span>start</span>
              <span>time</span>
              <span>finish</span>
            </div>
          </div>

          <ul className="flex flex-col gap-1">
            {lanes.map((lane) => (
              <li key={lane.agent} className="flex items-center gap-2">
                <span className="w-24 shrink-0 font-mono text-[10px] tracking-wider text-foreground uppercase">
                  {lane.agent}
                </span>
                <div className="relative flex h-10 flex-1 border border-border bg-layer">
                  {Array.from({ length: TOTAL - 1 }).map((_, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="absolute top-0 h-full w-px bg-border"
                      style={{ left: `${((i + 1) / TOTAL) * 100}%` }}
                    />
                  ))}
                  <span
                    className="absolute top-1 bottom-1 flex items-center px-2"
                    style={{
                      left: `${(lane.start / TOTAL) * 100}%`,
                      width: `${(lane.span / TOTAL) * 100}%`,
                      backgroundColor: `var(--${lane.tone})`,
                    }}
                  >
                    <span className="truncate font-mono text-[10px] tracking-wider text-background uppercase">
                      {lane.handoff}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-5 divide-y divide-border">
        {lanes.map((lane) => (
          <li key={lane.agent} className="flex gap-3 py-2">
            <span
              aria-hidden="true"
              className="mt-1 h-3 w-3 shrink-0"
              style={{ backgroundColor: `var(--${lane.tone})` }}
            />
            <div className="flex flex-col">
              <span className="text-xs font-medium">{lane.agent}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">{lane.job}</span>
              <span className="mt-0.5 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                {lane.passes}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-l-2 border-dashed border-border-strong pl-3 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
        reviewer can bounce work back &mdash; that loop is the quality control
      </p>
    </Tile>
  )
}

export function Deployment() {
  return (
    <Section
      id="deployment"
      index="10"
      eyebrow="Deployment"
      title="From a script on your laptop to something people use"
      lede="Two views of production: the path a single request takes through your system, and how a team of agents divides one job between them."
    >
      <div className="flex flex-col gap-4">
        <DeploymentDiagram />
        <MultiAgentWorkflow />
        <Note label="Rule of thumb">
          Add a second agent only when you can name the handoff between them. If you cannot describe
          what one passes to the other, you want a better prompt, not more agents.
        </Note>
      </div>
    </Section>
  )
}
