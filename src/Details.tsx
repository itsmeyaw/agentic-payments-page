import { Button } from './ui/components/Button'
import { DrawerBody, DrawerContent, DrawerDescription, DrawerTitle } from './ui/components/Drawer'
import { PopoverHint } from './ui/components/Popover'
import { Icon, LayerIcon } from './ui/Icon'
import { categories, layers, lifecycleCodes, stages, type Protocol } from './protocols'

const papers = {
  zhang: {
    author: 'Zhang et al.',
    title: 'SoK: Blockchain Agent-to-Agent Payments',
    href: 'https://arxiv.org/abs/2604.03733',
  },
  imf: {
    author: 'IMF',
    title: 'How Agentic AI Will Reshape Payments',
    href: 'https://www.imf.org/en/publications/imf-notes/issues/2026/04/22/how-agentic-ai-will-reshape-payments-575560',
  },
}

export function Sources({ expanded }: { expanded?: boolean }) {
  return (
    <div className={expanded ? 'grid gap-2' : 'flex flex-wrap gap-4'}>
      {!expanded && <span>Sources</span>}
      {(['zhang', 'imf'] as const).map((key) => {
        const paper = papers[key]
        return (
          <a
            key={key}
            className="w-fit font-medium text-link underline-offset-4 hover:underline"
            href={paper.href}
            target="_blank"
            rel="noreferrer"
          >
            {paper.author}
            {expanded && `, ${paper.title}`}
            <span className="whitespace-nowrap">
              {'\u00a0'}
              <Icon name="external" className="inline size-3.5 align-text-bottom" />
            </span>
          </a>
        )
      })}
    </div>
  )
}

function Guide() {
  return (
    <>
      <DrawerTitle>How to read the map</DrawerTitle>
      <DrawerDescription>
        The map compares 28 protocols, research proposals and payment systems. Zhang and colleagues
        describe 16 of them. The IMF note covers five of those and adds 12 more.
      </DrawerDescription>
      <h3>Reading the matrix</h3>
      <p>
        Each column shows a payment stage. Each row shows which layer handles it. Point to a
        protocol or focus it with the keyboard to trace its path. Select it to read the details.
      </p>
      <p>Colors group protocols by category. Open Filters to show one category at a time.</p>
      <ul className="mt-3 grid gap-3">
        <li className="flex gap-3">
          <span className="legend primary mt-1" />
          <span>
            A primary role means the protocol performs that task. The table shows a full circle.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="legend partial mt-1" />
          <span>
            A partial role means the protocol helps with the task or relies on another system. The
            table shows a half circle.
          </span>
        </li>
      </ul>
      <h3>Payment stages</h3>
      <p>
        Zhang and colleagues use letter and number codes to distinguish designs at each stage.
        Select a code in the protocol details to see its meaning.
      </p>
      {stages.map((stage, index) => (
        <section key={stage.id} className="mt-4">
          <h4 className="flex items-center gap-2">
            <Icon name={stage.id} />
            {index + 1}. {stage.name}
          </h4>
          <p>{stage.description}</p>
          {Object.entries<Record<string, string>>(stage.codeGroups).map(([name, codes]) => (
            <div key={name} className="ms-4 mt-3 text-[13px]">
              <h5 className="font-semibold text-ink">{name}</h5>
              <dl className="mt-1 grid gap-1">
                {Object.entries(codes).map(([code, definition]) => (
                  <div key={code} className="grid grid-cols-[2rem_1fr] gap-2">
                    <dt className="font-mono font-medium text-ink">{code}</dt>
                    <dd>{definition}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>
      ))}
      <h3>IMF layers</h3>
      <p>
        The signing boundary separates the first two layers. An agent can propose a payment, but a
        separate control must verify that the user authorized it.
      </p>
      {layers.map((layer, index) => (
        <section key={layer.id} className="mt-4 flex gap-3">
          <LayerIcon index={index} />
          <div>
            <h4>
              {layer.id}. {layer.name}
            </h4>
            <p>{layer.description}</p>
          </div>
        </section>
      ))}
      <h3>Sources</h3>
      <Sources expanded />
    </>
  )
}

function ProtocolDetails({ protocol }: { protocol: Protocol }) {
  return (
    <>
      <DrawerTitle aria-live="polite">{protocol.fullName ?? protocol.name}</DrawerTitle>
      <div className="mb-4 flex items-center gap-2 text-[13px] font-medium">
        <span data-category={protocol.category} className="category-dot" />
        {categories[protocol.category]}
      </div>
      <DrawerDescription>{protocol.summary}</DrawerDescription>
      <h3>Payment stages</h3>
      <ol className="grid gap-4">
        {protocol.placements.map(({ stage, strength, layer, note }) => (
          <li key={stage}>
            <h4 className="flex flex-wrap items-center gap-2">
              <Icon name={stage} />
              {stages.find((s) => s.id === stage)?.name}
              {layer && <span className="text-xs font-medium text-muted">{layer}</span>}
              <span className="ms-auto flex items-center gap-1.5 text-xs font-medium text-muted capitalize">
                <span className={`legend ${strength}`} />
                {strength}
              </span>
            </h4>
            <p>{note}</p>
          </li>
        ))}
      </ol>
      <h3>Limitations</h3>
      <p>{protocol.limitation}</p>
      <h3>Lifecycle codes</h3>
      <p className="font-mono text-[13px]">
        {protocol.variants.split(/(\b[A-Z]\d+\b)/).map((part, index) => {
          const definition = lifecycleCodes.get(part)
          return definition ? (
            <PopoverHint key={index} label={part}>
              {definition}
            </PopoverHint>
          ) : (
            part
          )
        })}
      </p>
      <h3>Sources</h3>
      <div className="grid gap-2">
        {protocol.originalSources.map((source) => (
          <a
            key={source.href}
            className="w-fit font-medium text-link underline-offset-4 hover:underline"
            href={source.href}
            target="_blank"
            rel="noreferrer"
          >
            {source.title}
            <span className="whitespace-nowrap">
              {'\u00a0'}
              <Icon name="external" className="inline size-3.5 align-text-bottom" />
            </span>
          </a>
        ))}
      </div>
    </>
  )
}

type DetailsProps = {
  selected: Protocol | null
  protocols: Protocol[]
  onSelect: (protocol: Protocol) => void
}

export function Details({ selected, protocols, onSelect }: DetailsProps) {
  const index = selected ? protocols.indexOf(selected) : -1
  function move(offset: number) {
    onSelect(protocols[(index + offset + protocols.length) % protocols.length])
  }

  const toolbar = selected ? (
    <>
      <Button
        aria-label="Previous protocol"
        variant="icon"
        disabled={protocols.length < 2}
        onClick={() => move(-1)}
      >
        <Icon name="right" className="size-4 rotate-180" />
      </Button>
      <span className="tabular-nums">
        {index + 1} of {protocols.length}
      </span>
      <Button
        aria-label="Next protocol"
        variant="icon"
        disabled={protocols.length < 2}
        onClick={() => move(1)}
      >
        <Icon name="right" />
      </Button>
    </>
  ) : (
    <>
      <Icon name="guide" />
      Guide
    </>
  )

  return (
    <DrawerContent toolbar={toolbar}>
      <DrawerBody key={selected?.id}>
        <div className="details">
          {selected ? <ProtocolDetails protocol={selected} /> : <Guide />}
        </div>
      </DrawerBody>
    </DrawerContent>
  )
}
