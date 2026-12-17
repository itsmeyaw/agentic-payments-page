import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  LayoutGrid,
  Moon,
  Receipt,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Table2,
  Workflow,
  X,
} from 'lucide-react'

const icons = {
  matrix: LayoutGrid,
  coverage: Table2,
  moon: Moon,
  sun: Sun,
  guide: BookOpen,
  search: Search,
  filters: SlidersHorizontal,
  check: Check,
  close: X,
  right: ChevronRight,
  arrow: ArrowRight,
  external: ExternalLink,
  discovery: Compass,
  authorization: ShieldCheck,
  execution: Workflow,
  accounting: Receipt,
}

export function Icon({
  name,
  className = 'size-4',
}: {
  name: keyof typeof icons
  className?: string
}) {
  const Lucide = icons[name]
  return <Lucide aria-hidden="true" className={className} strokeWidth={1.8} />
}

export function LayerIcon({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" className="w-8 shrink-0 lg:w-10" viewBox="0 0 44 44">
      {[2, 1, 0].map((layer) => (
        <path
          key={layer}
          transform={`translate(0 ${layer * 9})`}
          d="M3 11.5 20.5 2.7a3.3 3.3 0 0 1 3 0L41 11.5a1.1 1.1 0 0 1 0 2L23.5 22.3a3.3 3.3 0 0 1-3 0L3 13.5a1.1 1.1 0 0 1 0-2Z"
          strokeWidth="1.5"
          className={
            index === layer
              ? 'fill-accent stroke-accent'
              : 'fill-panel stroke-slate-300 dark:stroke-slate-600'
          }
        />
      ))}
    </svg>
  )
}
