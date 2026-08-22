import { ArrowDown, ArrowRight, FlowNode, Lane } from '@/components/carbon/flow'
import { Note, Section, Tag, Tile, TileTitle } from '@/components/carbon/ui'

const chunks = [
  { id: 'doc-114#3', score: 0.91, text: 'Refunds are issued to the original payment method within 5 business days.' },
  { id: 'doc-088#1', score: 0.84, text: 'Orders may be cancelled before the fulfilment centre scans the label.' },
  { id: 'doc-114#4', score: 0.77, text: 'Store credit is offered when the original method has expired.' },
  { id: 'doc-201#7', score: 0.41, text: 'Warehouse staffing schedule for the winter peak period.' },
]

export function Retrieval() {
  return (
    <Section
      id="rag"
      index="07"
      eyebrow="Retrieval"
      title="Retrieval-augmented generation: give the model the page, not the memory"
      lede="An LLM's weights are frozen at training time. RAG solves freshness and citation by putting the relevant source text into the prompt at the moment of the question."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Tile>
          <TileTitle meta="Offline">Indexing pipeline — runs ahead of time</TileTitle>
          <div className="flex flex-col">
            <FlowNode kind="source" label="Documents" sub="PDFs, tickets, wikis, tables, code" tone="neutral" />
            <ArrowDown />
            <FlowNode kind="split" label="Chunking" sub="500–1500 tokens, overlapping, structure-aware" tone="cyan" />
            <ArrowDown />
            <FlowNode kind="model" label="Embedding model" sub="each chunk → one vector" tone="blue" />
            <ArrowDown />
            <FlowNode kind="store" label="Vector index + metadata" sub="ANN search, filters, tenant scoping" tone="purple" />
          </div>
        </Tile>

        <Tile>
          <TileTitle meta="Online">Query pipeline — runs per question</TileTitle>
          <div className="flex flex-col">
            <FlowNode kind="input" label="User question" sub="&ldquo;Can I still get a refund?&rdquo;" tone="teal" />
            <ArrowDown label="embed" />
            <FlowNode kind="search" label="Hybrid retrieve" sub="vector similarity + keyword BM25" tone="blue" />
            <ArrowDown label="top 50" />
            <FlowNode kind="rank" label="Rerank" sub="cross-encoder keeps the best 4–8" tone="purple" />
            <ArrowDown label="top 6" />
            <FlowNode kind="prompt" label="Augmented prompt" sub="question + chunks + citation instruction" tone="magenta" />
            <ArrowDown />
            <FlowNode kind="model" label="Grounded answer with sources" tone="cyan" />
          </div>
        </Tile>
      </div>

      <Tile className="mt-6">
        <TileTitle meta="Ranked results">What the retriever actually returns</TileTitle>
        <ul className="flex flex-col divide-y divide-border">
          {chunks.map((chunk) => (
            <li key={chunk.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
              <span className="font-mono text-xs text-muted-foreground sm:w-24 sm:shrink-0">
                {chunk.id}
              </span>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="h-2 w-24 shrink-0 bg-layer-accent" aria-hidden="true">
                  <div
                    className={chunk.score > 0.6 ? 'h-2 bg-chart-2' : 'h-2 bg-chart-3'}
                    style={{ width: `${chunk.score * 100}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-foreground">{chunk.score.toFixed(2)}</span>
                <span className="truncate text-sm text-muted-foreground">{chunk.text}</span>
              </div>
              {chunk.score > 0.6 ? <Tag tone="teal">kept</Tag> : <Tag tone="magenta">dropped</Tag>}
            </li>
          ))}
        </ul>
      </Tile>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Tile>
          <TileTitle meta="Comparison">Three ways to give a model knowledge</TileTitle>
          <div className="overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr className="border-b border-border-strong text-left">
                  {['Approach', 'Freshness', 'Cost to change', 'Citations', 'Best for'].map((h) => (
                    <th
                      key={h}
                      className="py-2 pr-4 font-mono text-[11px] font-medium tracking-widest text-muted-foreground uppercase"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ['Prompting', 'Instant', 'Free', 'Manual', 'Behaviour and format'],
                  ['Retrieval', 'Seconds', 'Re-index only', 'Native', 'Facts that change'],
                  ['Fine-tuning', 'Stale', 'A training run', 'None', 'Style and narrow skills'],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (
                      <td
                        key={cell}
                        className={
                          i === 0
                            ? 'py-3 pr-4 font-medium text-foreground'
                            : 'py-3 pr-4 text-muted-foreground'
                        }
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tile>

        <div className="flex flex-col gap-6">
          <Lane>
            <FlowNode kind="metric" label="Recall@k" sub="did the right chunk make the cut?" tone="blue" className="w-44" />
            <ArrowRight />
            <FlowNode kind="metric" label="Groundedness" sub="is every claim traceable to a chunk?" tone="teal" className="w-44" />
          </Lane>
          <Note label="Debug order">
            When a RAG answer is wrong, check retrieval before blaming the model. Most
            &ldquo;hallucinations&rdquo; in production are the correct answer to a prompt that never
            contained the right chunk.
          </Note>
        </div>
      </div>
    </Section>
  )
}
