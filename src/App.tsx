import { useState } from 'react'
import { Button } from './ui/components/Button'
import { Drawer, DrawerTrigger } from './ui/components/Drawer'
import { Popover, PopoverContent, PopoverTrigger } from './ui/components/Popover'
import { RadioGroup, RadioOption } from './ui/components/RadioGroup'
import { SearchInput } from './ui/components/SearchInput'
import { Switch } from './ui/components/Switch'
import { Tab, TabPanel, Tabs, TabsList } from './ui/components/Tabs'
import { Details, Sources } from './Details'
import { Icon } from './ui/Icon'
import { CoverageTable, Matrix, RoleMark } from './Views'
import { categories, protocols, type Category, type Protocol } from './protocols'

type CategoryFilter = Category | 'all'

function FilterMenu({
  category,
  onChange,
}: {
  category: CategoryFilter
  onChange: (value: CategoryFilter) => void
}) {
  const active = category !== 'all'

  return (
    <Popover>
      <PopoverTrigger render={<Button />} aria-label={active ? 'Filters, 1 active' : 'Filters'}>
        <Icon name="filters" className="size-4.5" />
        <span className="hidden sm:inline">Filters</span>
        {active && (
          <span className="grid size-5 place-items-center rounded-full bg-accent text-xs text-panel">
            1
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        title="Filters"
        action={
          <Button variant="link" onClick={() => onChange('all')} disabled={!active}>
            Reset
          </Button>
        }
      >
        <h3 className="px-2 py-2 text-xs font-medium text-muted">Category</h3>
        <RadioGroup<CategoryFilter> aria-label="Category" value={category} onValueChange={onChange}>
          {Object.entries({ all: 'All categories', ...categories }).map(([key, label]) => (
            <RadioOption key={key} value={key}>
              <span data-category={key} className="category-dot" />
              {label}
              <span className="ms-auto text-xs text-muted">
                {key === 'all'
                  ? protocols.length
                  : protocols.filter((p) => p.category === key).length}
              </span>
            </RadioOption>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  )
}

export default function App() {
  const [view, setView] = useState('matrix')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [showPartial, setShowPartial] = useState(true)
  const [selected, setSelected] = useState<Protocol | null>(null)
  const search = query.trim().toLowerCase()
  const visible = protocols.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      `${p.name} ${p.fullName ?? ''} ${p.id}`.toLowerCase().includes(search),
  )
  const viewProps = { protocols: visible, showPartial, onSelect: setSelected }
  const matrix = view === 'matrix'

  return (
    <Drawer>
      <Tabs value={view} onValueChange={setView}>
        <header className="border-b bg-panel">
          <div className="page flex flex-wrap items-center gap-x-1 gap-y-4 py-4 lg:gap-x-5">
            <h1 className="me-auto flex items-center gap-2 text-lg leading-tight font-semibold tracking-tight max-[375px]:max-w-48 max-[375px]:text-base sm:gap-3 sm:text-2xl">
              <img alt="" src="/favicon.svg" className="size-7 sm:size-9" />
              Agentic payment protocols
            </h1>
            <div className="max-lg:order-last max-lg:w-full">
              <TabsList aria-label="Protocol view">
                <Tab value="matrix">
                  <Icon name="matrix" />
                  Matrix
                </Tab>
                <Tab value="coverage">
                  <Icon name="coverage" />
                  Coverage table
                </Tab>
              </TabsList>
            </div>
            <div className="flex items-center gap-1 text-muted sm:gap-2 lg:border-s lg:ps-4">
              <DrawerTrigger
                render={<Button variant="icon" />}
                aria-label="Reading guide"
                title="Reading guide"
                onClick={() => setSelected(null)}
                className="sm:px-2"
              >
                <Icon name="guide" className="size-5" />
                <span className="hidden text-sm font-medium sm:inline">Guide</span>
              </DrawerTrigger>
              <Button
                variant="icon"
                aria-label="Toggle dark mode"
                title="Toggle dark mode"
                onClick={() => document.documentElement.classList.toggle('dark')}
              >
                <Icon name="moon" className="size-5 dark:hidden" />
                <Icon name="sun" className="hidden size-5 dark:block" />
              </Button>
            </div>
          </div>
        </header>

        <main className="page py-5 text-sm lg:pt-5.5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:mb-4.5">
            <div className="flex items-center gap-2.5 max-lg:w-full">
              <div className="flex min-w-0 max-lg:flex-1 lg:w-64">
                <SearchInput
                  aria-label="Search protocols"
                  placeholder="Search protocols"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <FilterMenu category={category} onChange={setCategory} />
              <span
                aria-live="polite"
                className="shrink-0 text-[13px] text-muted tabular-nums max-[425px]:sr-only sm:ms-1"
              >
                {visible.length} {visible.length === 1 ? 'protocol' : 'protocols'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-muted max-lg:w-full max-lg:justify-between sm:gap-5">
              <div className="flex gap-3 sm:gap-5">
                {(['primary', 'partial'] as const).map((role) => (
                  <span key={role} className="flex items-center gap-1.5 capitalize sm:gap-2">
                    {matrix ? <span className={`legend ${role}`} /> : <RoleMark role={role} />}
                    {role}
                  </span>
                ))}
              </div>
              <label className="flex min-h-9 cursor-pointer items-center gap-2 font-medium text-ink sm:gap-3">
                <span className="hidden h-5 border-s sm:me-2 sm:block" />
                <span>
                  Show partial<span className="max-sm:sr-only"> roles</span>
                </span>
                <Switch checked={showPartial} onCheckedChange={setShowPartial} />
              </label>
            </div>
          </div>

          {visible.length === 0 ? (
            <section className="grid justify-items-center gap-4 rounded-xl border bg-panel px-4 py-24">
              <h2 className="text-base font-semibold">
                No protocols match your search or filters.
              </h2>
              <Button
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                }}
              >
                Clear search and filters
              </Button>
            </section>
          ) : (
            <>
              <TabPanel value="matrix">
                <Matrix {...viewProps} />
              </TabPanel>
              <TabPanel value="coverage">
                <CoverageTable {...viewProps} />
              </TabPanel>
            </>
          )}
          <footer className="flex justify-end py-5 text-[13px] text-muted">
            <Sources />
          </footer>
        </main>
      </Tabs>
      <Details selected={selected} protocols={visible} onSelect={setSelected} />
    </Drawer>
  )
}
