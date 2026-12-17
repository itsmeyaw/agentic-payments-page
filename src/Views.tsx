import { useState } from 'react'
import { DrawerTrigger } from './ui/components/Drawer'
import { Icon, LayerIcon } from './ui/Icon'
import { coverage, layers, stages, type Protocol, type Role } from './protocols'

type ViewProps = {
  protocols: Protocol[]
  showPartial: boolean
  onSelect: (protocol: Protocol) => void
}

function Trace({ protocol }: { protocol: Protocol }) {
  const [path, setPath] = useState('')

  function connect(svg: SVGSVGElement) {
    const matrix = svg.parentElement!
    const nodes = Array.from(matrix.querySelectorAll(`[data-protocol="${protocol.id}"]`)).sort(
      (a, b) => Number(a.getAttribute('data-order')) - Number(b.getAttribute('data-order')),
    )

    function draw() {
      const { left, top } = matrix.getBoundingClientRect()
      const points = nodes.map((node) => {
        const box = node.getBoundingClientRect()
        return { x: box.left + box.width / 2 - left, y: box.top + box.height / 2 - top }
      })
      setPath(
        points
          .slice(1)
          .map((to, i) => {
            const from = points[i]
            const mid = (from.x + to.x) / 2
            return `M${from.x} ${from.y} C${mid} ${from.y} ${mid} ${to.y} ${to.x} ${to.y}`
          })
          .join(' '),
      )
    }
    const observer = new ResizeObserver(draw)
    observer.observe(matrix)
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }

  return (
    <svg
      ref={connect}
      aria-hidden="true"
      data-category={protocol.category}
      className="pointer-events-none absolute inset-0 z-10 hidden size-full fill-none lg:block"
    >
      <path d={path} strokeWidth="6" className="stroke-panel" />
      <path
        d={path}
        strokeWidth="2.5"
        strokeDasharray="6 5"
        strokeLinecap="round"
        className="stroke-(--hue) motion-safe:animate-[trace_1s_linear_infinite]"
      />
    </svg>
  )
}

export function Matrix({ protocols, showPartial, onSelect }: ViewProps) {
  const [active, setActive] = useState<Protocol | null>(null)

  return (
    <div className="relative isolate">
      <table className="matrix w-full table-fixed border-separate border-spacing-0 text-start max-lg:block lg:overflow-hidden lg:rounded-xl lg:border lg:bg-panel">
        <caption className="sr-only">Payment stages by IMF layer</caption>
        <thead className="bg-subtle max-lg:sr-only">
          <tr>
            <th className="relative w-[15%] text-[13px] font-medium text-muted">
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full stroke-line"
              >
                <path d="M0 0 100 100" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute end-4 top-2.5 flex items-center gap-1">
                Stage <Icon name="arrow" />
              </span>
              <span className="absolute bottom-2.5 start-4 flex items-center gap-1">
                Layer <Icon name="arrow" className="size-4 rotate-90" />
              </span>
            </th>
            {stages.map((stage) => (
              <th key={stage.id} scope="col" className="h-14 border-s text-[15px] font-semibold">
                <span className="flex items-center justify-center gap-2">
                  <Icon name={stage.id} className="size-5 text-muted" />
                  {stage.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-lg:grid max-lg:gap-4">
          {layers.map((layer, index) => (
            <tr
              key={layer.id}
              className="max-lg:block max-lg:overflow-hidden max-lg:rounded-xl max-lg:border max-lg:bg-panel max-lg:not-has-[button]:hidden"
            >
              <th scope="row" className="bg-subtle text-start max-lg:block lg:border-t">
                <div className="flex items-center gap-2 px-4 py-3 lg:flex-col lg:items-start lg:py-4.5 xl:px-5">
                  <LayerIcon index={index} />
                  <div className="flex flex-col gap-0.5 lg:gap-1">
                    <span className="text-xs font-medium text-muted lg:text-[13px]">
                      Layer {index + 1}
                    </span>
                    <span className="text-[15px] leading-snug font-semibold tracking-[-0.015em] lg:max-w-36 lg:text-base">
                      {layer.name}
                    </span>
                  </div>
                </div>
              </th>
              {stages.map((stage) => {
                const items = protocols
                  .flatMap((protocol) => {
                    const order = protocol.placements.findIndex(
                      (p) => p.layer === layer.id && p.stage === stage.id,
                    )
                    if (order === -1) return []
                    const { strength } = protocol.placements[order]
                    if (!showPartial && strength === 'partial') return []
                    return [{ protocol, strength, order }]
                  })
                  .sort(
                    (a, b) => Number(a.strength === 'partial') - Number(b.strength === 'partial'),
                  )
                if (!items.length) {
                  return (
                    <td key={stage.id} className="empty border-s border-t max-lg:hidden">
                      <span className="sr-only">No matching roles</span>
                    </td>
                  )
                }
                return (
                  <td
                    key={stage.id}
                    className="border-t p-3.5 align-middle max-lg:block lg:border-s lg:px-2.5 lg:py-3"
                  >
                    <span
                      aria-hidden="true"
                      className="mb-2 flex items-center gap-1.5 font-medium text-muted lg:hidden"
                    >
                      <Icon name={stage.id} />
                      {stage.name}
                    </span>
                    <div className="flex flex-wrap gap-1.5 lg:justify-center lg:gap-1.25">
                      {items.map(({ protocol, strength, order }) => (
                        <DrawerTrigger
                          key={protocol.id}
                          data-protocol={protocol.id}
                          data-category={protocol.category}
                          data-order={order}
                          data-active={active === protocol || undefined}
                          className={`chip ${strength} ${active && active !== protocol ? 'lg:opacity-30' : ''}`}
                          onPointerEnter={(e) => {
                            if (e.pointerType === 'mouse') setActive(protocol)
                          }}
                          onPointerLeave={() => setActive(null)}
                          onFocus={(e) => {
                            if (e.target.matches(':focus-visible')) setActive(protocol)
                          }}
                          onBlur={() => setActive(null)}
                          onClick={() => {
                            setActive(null)
                            onSelect(protocol)
                          }}
                        >
                          {protocol.name}
                          <span className="sr-only">
                            , {strength} role in {stage.name}, {layer.name}
                          </span>
                        </DrawerTrigger>
                      ))}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {active && <Trace key={active.id} protocol={active} />}
    </div>
  )
}

export function RoleMark({ role }: { role: Role | null }) {
  return (
    <span className="inline-flex items-center justify-center align-middle">
      {role ? (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 text-accent sm:size-4">
          <circle
            cx="8"
            cy="8"
            r="6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            fill={role === 'primary' ? 'currentColor' : 'none'}
          />
          {role === 'partial' && <path d="M8 1.5a6.5 6.5 0 0 0 0 13Z" fill="currentColor" />}
        </svg>
      ) : (
        <span className="h-px w-2.5 bg-slate-300 dark:bg-slate-600" />
      )}
    </span>
  )
}

export function CoverageTable({ protocols, showPartial, onSelect }: ViewProps) {
  const axes = [...stages, ...layers]
  return (
    <div className="overflow-clip rounded-xl border bg-panel">
      <table className="coverage w-full table-fixed border-separate border-spacing-0 text-center text-[13px]">
        <caption className="sr-only">Protocol coverage by payment stage and IMF layer</caption>
        <thead className="sticky top-0 z-10 bg-subtle max-lg:text-xs">
          <tr>
            <th
              scope="col"
              rowSpan={2}
              className="w-[31%] border-b ps-2 text-start sm:ps-5 lg:w-[23%]"
            >
              Protocol
            </th>
            <th scope="colgroup" colSpan={4} className="border-s border-b py-3">
              <span className="sm:hidden">Stages</span>
              <span className="hidden sm:inline">Payment lifecycle</span>
            </th>
            <th scope="colgroup" colSpan={3} className="border-s border-b py-3">
              IMF layers
            </th>
          </tr>
          <tr className="text-muted">
            {axes.map((axis) => (
              <th
                scope="col"
                key={axis.id}
                className="border-b py-2.5 font-medium first:border-s nth-5:border-s max-[900px]:align-bottom"
              >
                <span className="max-[900px]:inline-block max-[900px]:rotate-180 max-[900px]:[writing-mode:vertical-rl]">
                  {axis.name.split(' & ')[0]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {protocols.map((protocol) => (
            <tr
              key={protocol.id}
              className="relative hover:bg-subtle focus-within:bg-subtle [&:not(:last-child)>*]:border-b"
            >
              <th scope="row" className="px-2 text-start font-medium sm:px-5 sm:text-sm">
                <DrawerTrigger
                  className="scroll-mt-24 py-3 text-start wrap-anywhere after:absolute after:inset-0 max-[900px]:scroll-mt-40 max-sm:text-xs"
                  onClick={() => onSelect(protocol)}
                >
                  <span className="lg:hidden">{protocol.name}</span>
                  <span className="hidden lg:inline">{protocol.fullName ?? protocol.name}</span>
                </DrawerTrigger>
              </th>
              {axes.map(({ id }) => {
                const role = coverage(protocol, id, showPartial)
                return (
                  <td key={id} className="nth-2:border-s nth-6:border-s">
                    <RoleMark role={role} />
                    <span className="sr-only">
                      {role ?? (showPartial ? 'No role' : 'No primary role')}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
