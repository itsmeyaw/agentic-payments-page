import { Input } from '@base-ui/react/input'
import { Icon } from '../Icon'

export function SearchInput(props: Input.Props) {
  return (
    <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border bg-panel px-3 shadow-xs focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
      <Icon name="search" className="size-4.5 shrink-0 text-muted" />
      <Input
        type="search"
        className="w-full min-w-0 text-base outline-none placeholder:text-muted sm:text-sm"
        {...props}
      />
    </div>
  )
}
