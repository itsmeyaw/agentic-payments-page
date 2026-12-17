import { Tabs as BaseTabs } from '@base-ui/react/tabs'

export const Tabs = BaseTabs.Root
export const TabPanel = BaseTabs.Panel

export function TabsList(props: BaseTabs.List.Props) {
  return <BaseTabs.List className="flex rounded-[10px] border bg-inset p-1" {...props} />
}

export function Tab(props: BaseTabs.Tab.Props) {
  return (
    <BaseTabs.Tab
      className="flex h-8 flex-1 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-ink data-active:bg-panel data-active:text-ink data-active:shadow-sm lg:px-4 data-active:[&>svg]:text-accent"
      {...props}
    />
  )
}
