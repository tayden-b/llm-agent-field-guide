'use client'

import { useState } from 'react'
import { ArrowDown, FlowNode, Legend } from '@/components/carbon/flow'
import { Note, Section, Tile, TileTitle } from '@/components/carbon/ui'

const sentence = ['The', 'agent', 'called', 'the', 'tool', 'because', 'it', 'was', 'stuck']

/** Deterministic pseudo attention: causal, favours nearby + semantically linked tokens. */
const links: Record<number, number[]> = {
  0: [0],
  1: [0, 1],
  2: [1, 2],
  3: [2, 3],
  4: [1, 3, 4],
  5: [2, 4, 5],
  6: [1, 4, 6],
  7: [6, 7],
  8: [2, 6, 7, 8],
}

function weight(row: number, col: number) {
  if (col > row) return null
  const strong = links[row] ?? []
  const base = strong.includes(col) ? 0.72 : 0.12
  const decay = 1 / (1 + (row - col) * 0.8)
  return Math.min(1, base * (0.5 + decay))
}

export function Transformer() {
  const [activeRow, setActiveRow] = useState(8)

  return (
    <Section
      id="transformer"
      index="03"
      eyebrow="Architecture"
      title="Inside the transformer: attention, then a feed-forward layer, ninety-six times"
      lede="The block below is the entire idea. Stack it, widen it, feed it the internet, and you get a large language model."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <Tile>
          <TileTitle meta="Data flow">Decoder-only stack</TileTitle>
          <div className="flex flex-col">
            <FlowNode kind="input" label="Token ids" sub="[1094, 883, 24, …]" tone="cyan" />
            <ArrowDown />
            <FlowNode
              kind="layer"
              label="Embedding + positional encoding"
              sub="ids → vectors that also carry order"
              tone="cyan"
            />
            <ArrowDown label="hidden state" />
            <div className="border border-dashed border-chart-1/60 p-2">
              <p className="mb-2 font-mono text-[10px] tracking-widest text-chart-1 uppercase">
                Transformer block × N
              </p>
              <div className="flex flex-col">
                <FlowNode
                  kind="attention"
                  label="Masked multi-head self-attention"
                  sub="every token looks at earlier tokens"
                  tone="blue"
                />
                <ArrowDown label="residual + norm" />
                <FlowNode
                  kind="mlp"
                  label="Feed-forward network"
                  sub="per-token non-linear transform, ~4× width"
                  tone="purple"
                />
                <ArrowDown label="residual + norm" />
              </div>
            </div>
            <ArrowDown />
            <FlowNode
              kind="head"
              label="Unembedding → logits"
              sub="one score per vocabulary token"
              tone="magenta"
            />
            <ArrowDown label="softmax + sample" />
            <FlowNode kind="output" label="Next token" sub="appended, then repeat" tone="teal" />
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <Legend
              items={[
                { label: 'embed', tone: 'cyan' },
                { label: 'attend', tone: 'blue' },
                { label: 'transform', tone: 'purple' },
                { label: 'decode', tone: 'magenta' },
              ]}
            />
          </div>
        </Tile>

        <div className="flex min-w-0 flex-col gap-6">
          <Tile>
            <TileTitle meta="Interactive heatmap">Attention — who looks at whom</TileTitle>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground text-pretty">
              Select a row to see which earlier tokens that position pulls information from. The
              upper triangle is empty because a decoder cannot see the future — that mask is what
              makes generation autoregressive.
            </p>

            <div className="overflow-x-auto">
              <div className="min-w-max">
                <div className="mb-1 flex">
                  <span className="w-20 shrink-0" />
                  {sentence.map((t) => (
                    <span
                      key={t}
                      className="w-9 shrink-0 text-center font-mono text-[10px] text-muted-foreground"
                    >
                      {t.slice(0, 4)}
                    </span>
                  ))}
                </div>
                {sentence.map((rowToken, row) => (
                  <button
                    key={rowToken + row}
                    type="button"
                    onClick={() => setActiveRow(row)}
                    aria-pressed={activeRow === row}
                    className={`flex w-full items-center border-l-2 transition-colors ${
                      activeRow === row ? 'border-chart-1 bg-layer' : 'border-transparent'
                    }`}
                  >
                    <span className="w-20 shrink-0 pr-2 text-right font-mono text-[11px] text-foreground">
                      {rowToken}
                    </span>
                    {sentence.map((colToken, col) => {
                      const w = weight(row, col)
                      return (
                        <span
                          key={colToken + col}
                          className="h-8 w-9 shrink-0 border border-background"
                          style={{
                            backgroundColor:
                              w === null
                                ? 'var(--layer)'
                                : `color-mix(in oklab, var(--chart-1) ${Math.round(w * 100)}%, var(--layer))`,
                            opacity: activeRow === row || w === null ? 1 : 0.35,
                          }}
                          title={w === null ? 'masked' : `${(w * 100).toFixed(0)}% attention`}
                        />
                      )
                    })}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
              <span className="font-mono text-chart-1">{sentence[activeRow]}</span> attends most to{' '}
              {(links[activeRow] ?? [])
                .filter((i) => i !== activeRow)
                .map((i) => sentence[i])
                .join(', ') || 'itself only — it is the first token'}
              .
            </p>
          </Tile>

          <div className="grid gap-6 sm:grid-cols-2">
            <Tile>
              <TileTitle meta="Q · K · V">One attention head, three projections</TileTitle>
              <ul className="divide-y divide-border">
                {[
                  { k: 'Query', v: 'What am I looking for?' },
                  { k: 'Key', v: 'What do I offer to others?' },
                  { k: 'Value', v: 'What do I hand over when matched?' },
                ].map((row) => (
                  <li key={row.k} className="flex gap-4 py-3">
                    <span className="w-16 shrink-0 font-mono text-xs text-chart-1">{row.k}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{row.v}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground">
                {'softmax( Q · K'}
                <sup>T</sup>
                {' / sqrt(d) ) · V'}
              </p>
            </Tile>

            <Tile>
              <TileTitle meta="Multi-head">Many heads, different jobs</TileTitle>
              <div className="grid grid-cols-4 gap-1">
                {[
                  'syntax',
                  'coref',
                  'names',
                  'numbers',
                  'quotes',
                  'code',
                  'topic',
                  'position',
                  'negation',
                  'lists',
                  'tone',
                  'rare',
                ].map((head, i) => (
                  <span
                    key={head}
                    className="flex h-12 flex-col justify-end border border-border p-1 font-mono text-[9px] text-muted-foreground"
                    style={{
                      backgroundColor: `color-mix(in oklab, var(--chart-4) ${8 + ((i * 7) % 40)}%, var(--layer))`,
                    }}
                  >
                    {head}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground text-pretty">
                Heads run in parallel and specialise on their own. Nobody assigns them these roles;
                they fall out of training.
              </p>
            </Tile>
          </div>

          <Note label="Scale check">
            A frontier model is this block repeated 80–120 times, with a hidden width in the
            thousands and tens of billions of weights — but the operation at every single step is
            still just &ldquo;predict the next token&rdquo;.
          </Note>
        </div>
      </div>
    </Section>
  )
}
