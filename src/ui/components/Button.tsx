import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'

const styles = {
  outline:
    'h-10 border bg-panel px-3.5 font-medium shadow-xs hover:bg-subtle data-popup-open:border-accent',
  icon: 'min-h-9 min-w-9 enabled:hover:bg-inset enabled:hover:text-ink disabled:opacity-40',
  link: 'text-xs font-medium text-link disabled:text-muted',
}

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
  variant?: keyof typeof styles
  className?: string
}

export function Button({ variant = 'outline', className = '', ...props }: ButtonProps) {
  return (
    <BaseButton
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg transition-colors ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
