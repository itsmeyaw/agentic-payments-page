import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import type { ReactNode } from 'react'
import { Icon } from '../Icon'
import { Button } from './Button'

export function Drawer(props: BaseDrawer.Root.Props) {
  return <BaseDrawer.Root swipeDirection="right" {...props} />
}

export const DrawerTrigger = BaseDrawer.Trigger
export const DrawerDescription = BaseDrawer.Description

export function DrawerTitle(props: BaseDrawer.Title.Props) {
  return (
    <BaseDrawer.Title className="mb-2 text-2xl font-semibold tracking-tight text-ink" {...props} />
  )
}

export function DrawerContent({ toolbar, children }: { toolbar?: ReactNode; children: ReactNode }) {
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className="fixed inset-0 z-40 bg-slate-950/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <BaseDrawer.Viewport className="fixed inset-0 z-50 flex justify-end">
        <BaseDrawer.Popup className="flex h-full w-full max-w-[30rem] translate-x-(--drawer-swipe-movement-x) flex-col bg-panel shadow-xl transition-transform duration-200 ease-out outline-none data-ending-style:translate-x-full data-starting-style:translate-x-full data-swiping:transition-none">
          <div className="flex items-center gap-2 border-b px-4 py-3 text-sm text-muted sm:px-6">
            {toolbar}
            <BaseDrawer.Close
              render={<Button variant="icon" />}
              className="ms-auto"
              aria-label="Close drawer"
            >
              <Icon name="close" className="size-5" />
            </BaseDrawer.Close>
          </div>
          {children}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  )
}

export function DrawerBody(props: BaseDrawer.Content.Props) {
  return (
    <BaseDrawer.Content
      className="overflow-y-auto overscroll-contain px-5 pt-6 pb-10 text-sm leading-relaxed text-muted sm:px-8"
      {...props}
    />
  )
}
