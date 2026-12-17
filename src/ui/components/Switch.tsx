import { Switch as BaseSwitch } from '@base-ui/react/switch'

export function Switch(props: BaseSwitch.Root.Props) {
  return (
    <BaseSwitch.Root
      className="flex h-5 w-9 shrink-0 rounded-full bg-slate-400 p-0.5 transition-colors data-checked:bg-accent"
      {...props}
    >
      <BaseSwitch.Thumb className="size-4 rounded-full bg-white shadow-xs transition-transform data-checked:translate-x-4" />
    </BaseSwitch.Root>
  )
}
