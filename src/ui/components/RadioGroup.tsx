import { Radio } from '@base-ui/react/radio'
import { Icon } from '../Icon'

export { RadioGroup } from '@base-ui/react/radio-group'

export function RadioOption({ children, ...props }: Radio.Root.Props) {
  return (
    <Radio.Root
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start hover:bg-subtle data-checked:bg-accent/5 data-checked:text-link"
      {...props}
    >
      {children}
      <Radio.Indicator keepMounted className="invisible data-checked:visible">
        <Icon name="check" />
      </Radio.Indicator>
    </Radio.Root>
  )
}
