import { Popover as BasePopover } from '@base-ui/react/popover'
import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import { Button } from './Button'

export const Popover = BasePopover.Root
export const PopoverTrigger = BasePopover.Trigger

type PopoverContentProps = {
  title: string
  action?: ReactNode
  children: ReactNode
}

export function PopoverContent({ title, action, children }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner sideOffset={8} align="start" className="z-40">
        <BasePopover.Popup className="max-h-(--available-height) w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border bg-panel p-3 text-sm shadow-lg">
          <div className="flex items-center gap-2 ps-2">
            <BasePopover.Title className="me-auto font-semibold">{title}</BasePopover.Title>
            {action}
            <BasePopover.Close aria-label="Close" render={<Button variant="icon" />}>
              <Icon name="close" />
            </BasePopover.Close>
          </div>
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

export function PopoverHint({ label, children }: { label: string; children: string }) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        className="rounded-sm px-1 py-0.5 text-link underline decoration-dotted underline-offset-4"
      >
        {label}
      </PopoverTrigger>
      <BasePopover.Portal>
        <BasePopover.Positioner side="top" sideOffset={6} className="z-60">
          <BasePopover.Popup
            aria-label={label}
            className="max-w-64 rounded-md border bg-panel px-3 py-2 text-sm text-ink shadow-md"
          >
            <BasePopover.Description>{children}</BasePopover.Description>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </Popover>
  )
}
