export const sections = [
  { id: 'foundations', label: 'Foundations' },
  { id: 'stack', label: 'The stack' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'transformer', label: 'Transformer' },
  { id: 'training', label: 'Training' },
  { id: 'inference', label: 'Inference' },
  { id: 'rag', label: 'Retrieval' },
  { id: 'agents', label: 'Agents' },
  { id: 'orchestration', label: 'Orchestration' },
  { id: 'deployment', label: 'Deployment' },
  { id: 'evaluation', label: 'Evaluation' },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-layer">
      <div className="flex h-12 items-center">
        <a
          href="#top"
          className="flex h-12 items-center gap-2 border-r border-border px-4 text-sm whitespace-nowrap transition-colors hover:bg-layer-accent"
        >
          <span className="font-mono tracking-widest uppercase">AI</span>
          <span className="font-medium">Field Guide</span>
        </a>
        <nav aria-label="Sections" className="min-w-0 flex-1 overflow-x-auto">
          <ul className="flex min-w-max items-stretch">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex h-12 items-center border-b-2 border-transparent px-4 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-layer-accent hover:text-foreground"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
