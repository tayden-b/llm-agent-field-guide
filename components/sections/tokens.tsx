'use client'

import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Note, Section, Tag, Tile, TileTitle } from '@/components/carbon/ui'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

/** Toy sub-word tokenizer: good enough to show that tokens ≠ words. */
function tokenize(text: string) {
  const suffixes = ['ing', 'ed', 'tion', 'ers', 'er', 's', 'ly', 'ment']
  const raw = text.match(/\s+|[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]/g) ?? []
  const out: string[] = []
  for (const piece of raw) {
    if (/^\s+$/.test(piece)) continue
    if (/^[A-Za-z]+$/.test(piece) && piece.length > 6) {
      const hit = suffixes.find((s) => piece.toLowerCase().endsWith(s) && piece.length - s.length > 2)
      if (hit) {
        out.push(piece.slice(0, piece.length - hit.length), piece.slice(piece.length - hit.length))
        continue
      }
    }
    out.push(piece)
  }
  return out
}

function hashId(token: string) {
  let h = 0
  for (let i = 0; i < token.length; i++) h = (h * 31 + token.charCodeAt(i)) % 50257
  return h
}

const logits = [
  { token: 'loop', logit: 4.6 },
  { token: 'cycle', logit: 3.1 },
  { token: 'while', logit: 2.4 },
  { token: 'trench', logit: 1.2 },
  { token: 'hat', logit: 0.3 },
  { token: 'banana', logit: -0.9 },
]

function softmax(temperature: number) {
  const scaled = logits.map((d) => d.logit / Math.max(temperature, 0.01))
  const max = Math.max(...scaled)
  const exps = scaled.map((v) => Math.exp(v - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  return logits.map((d, i) => ({
    token: d.token,
    probability: Number(((exps[i] / sum) * 100).toFixed(2)),
  }))
}

export function Tokens() {
  const [text, setText] = useState('Agents are simply language models running in a loop.')
  const [temperature, setTemperature] = useState(1)

  const tokens = useMemo(() => tokenize(text), [text])
  const distribution = useMemo(() => softmax(temperature), [temperature])
  const top = distribution.reduce((a, b) => (a.probability >= b.probability ? a : b))

  return (
    <Section
      id="tokens"
      index="03"
      eyebrow="Tokens & probability"
      title="A model reads numbers and answers with a probability distribution"
      lede="Text is chopped into tokens, mapped to vectors, and the model returns a score for every token in its vocabulary. Sampling turns those scores into the one word you actually see."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Tile>
          <TileTitle meta="Interactive">Step 1 — Tokenization</TileTitle>
          <label htmlFor="tokenizer-input" className="mb-2 block text-xs text-muted-foreground">
            Type any sentence
          </label>
          <textarea
            id="tokenizer-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="mb-4 w-full resize-none border-0 border-b-2 border-border-strong bg-layer p-3 font-mono text-sm text-foreground outline-none focus:border-primary"
          />
          <div className="mb-4 flex flex-wrap gap-1">
            {tokens.map((token, i) => (
              <span
                key={`${token}-${i}`}
                className="flex flex-col border border-border bg-layer px-2 py-1"
                title={`token id ${hashId(token)}`}
              >
                <span className="font-mono text-sm">{token}</span>
                <span className="font-mono text-[10px] text-muted-foreground">{hashId(token)}</span>
              </span>
            ))}
          </div>
          <dl className="grid grid-cols-3 divide-x divide-border border-t border-border pt-3 text-center">
            <div>
              <dt className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                Characters
              </dt>
              <dd className="font-mono text-xl font-light">{text.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                Tokens
              </dt>
              <dd className="font-mono text-xl font-light text-chart-1">{tokens.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                Chars / token
              </dt>
              <dd className="font-mono text-xl font-light">
                {tokens.length ? (text.length / tokens.length).toFixed(1) : '0.0'}
              </dd>
            </div>
          </dl>
        </Tile>

        <Tile>
          <TileTitle meta="Interactive">Step 2 — Next-token distribution</TileTitle>
          <p className="mb-4 font-mono text-sm">
            <span className="text-muted-foreground">Agents are simply language models in a </span>
            <span className="border-b-2 border-chart-1 text-chart-1">{top.token}</span>
            <span className="text-muted-foreground"> …</span>
          </p>

          <ChartContainer
            config={{ probability: { label: 'Probability %', color: 'var(--chart-1)' } }}
            className="h-56 w-full"
          >
            <BarChart data={distribution} margin={{ left: 4, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="token"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                unit="%"
                tickLine={false}
                axisLine={false}
                width={38}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="probability" fill="var(--color-probability)" />
            </BarChart>
          </ChartContainer>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="temperature"
                className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase"
              >
                Temperature
              </label>
              <span className="font-mono text-sm text-chart-1">{temperature.toFixed(2)}</span>
            </div>
            <input
              id="temperature"
              type="range"
              min={0.1}
              max={2}
              step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="h-1 w-full appearance-none bg-layer-accent accent-primary"
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Low temperature sharpens the distribution — the model becomes deterministic and dull.
              High temperature flattens it, and low-probability tokens like{' '}
              <span className="font-mono">banana</span> start winning.
            </p>
          </div>
        </Tile>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Tile>
          <TileTitle meta="Vector space">Step 3 — Embeddings</TileTitle>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground text-pretty">
            Each token id becomes a vector of hundreds or thousands of numbers. Meaning is
            geometry: related concepts sit near each other, and directions encode relationships.
          </p>
          <div className="relative h-48 border border-border bg-layer">
            <div aria-hidden="true" className="carbon-grid absolute inset-0 opacity-50" />
            {[
              { label: 'king', x: 22, y: 26, color: 'var(--chart-1)' },
              { label: 'queen', x: 38, y: 18, color: 'var(--chart-1)' },
              { label: 'man', x: 26, y: 62, color: 'var(--chart-5)' },
              { label: 'woman', x: 42, y: 54, color: 'var(--chart-5)' },
              { label: 'server', x: 76, y: 30, color: 'var(--chart-2)' },
              { label: 'database', x: 84, y: 52, color: 'var(--chart-2)' },
              { label: 'kernel', x: 68, y: 66, color: 'var(--chart-2)' },
            ].map((p) => (
              <span
                key={p.label}
                className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <span className="h-2 w-2" style={{ backgroundColor: p.color }} />
                <span className="font-mono text-[11px] text-foreground">{p.label}</span>
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Tag tone="blue">royalty axis</Tag>
            <Tag tone="teal">infrastructure cluster</Tag>
          </div>
        </Tile>

        <div className="flex flex-col gap-6">
          <Tile>
            <TileTitle meta="Sampling controls">The three knobs you get at runtime</TileTitle>
            <ul className="divide-y divide-border">
              {[
                {
                  name: 'temperature',
                  what: 'Scales the logits before softmax. 0 = greedy, 1 = as trained, >1 = chaotic.',
                },
                {
                  name: 'top_p',
                  what: 'Nucleus sampling: keep the smallest set of tokens whose probability sums to p.',
                },
                {
                  name: 'top_k',
                  what: 'Hard cap on how many candidates survive before sampling.',
                },
              ].map((knob) => (
                <li key={knob.name} className="flex gap-4 py-3">
                  <span className="w-28 shrink-0 font-mono text-xs text-chart-3">{knob.name}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{knob.what}</span>
                </li>
              ))}
            </ul>
          </Tile>
          <Note label="Why it matters">
            Everything downstream — hallucination, JSON that fails to parse, an agent looping
            forever — traces back to this single fact: the model is sampling from a distribution,
            not looking up an answer.
          </Note>
        </div>
      </div>
    </Section>
  )
}
