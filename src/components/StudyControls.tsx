import StudySegment from './StudySegment'
import { GlassBadge as Badge, type GlassBadgeProps } from './liquid-glass/glass-badge'
import { GlassButton as Button, type GlassButtonProps } from './liquid-glass/glass-button'
import { GlassCounter as Counter, type GlassCounterProps } from './liquid-glass/glass-counter'
import { type GlassLayerProps, GlassLayer as Layer } from './liquid-glass/glass-layer'
import { type GlassLensProps, GlassLens as Lens } from './liquid-glass/glass-lens'
import { type GlassSelectProps, GlassSelect as Select } from './liquid-glass/glass-select'
import { type GlassTabsProps, GlassTabs as Tabs } from './liquid-glass/glass-tabs'
import { motionOffAtom } from '@/store'
import { Button as PlainButton } from '@ui-sdk/react/button'
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { useAtomValue } from 'jotai'
import { Children, type ReactElement, type ReactNode, cloneElement } from 'react'

// CSS alone cannot stop the glass engine, animated counters or moving tab lenses.
export function GlassLayer(props: GlassLayerProps) {
  const motionOff = useAtomValue(motionOffAtom)
  return <Layer {...props} disabled={motionOff || props.disabled} />
}

export function GlassLens(props: GlassLensProps) {
  const motionOff = useAtomValue(motionOffAtom)
  return <Lens {...props} disabled={motionOff || props.disabled} />
}

export function GlassCounter(props: GlassCounterProps) {
  const motionOff = useAtomValue(motionOffAtom)
  if (!motionOff) return <Counter {...props} />
  return <span className={props.className}>{new Intl.NumberFormat(props.locales, props.format).format(props.value)}</span>
}

export function GlassBadge(props: GlassBadgeProps) {
  const motionOff = useAtomValue(motionOffAtom)
  if (!motionOff) return <Badge {...props} />
  return <span className={`inline-flex items-center justify-center rounded-full ${props.className ?? ''}`}>{props.children}</span>
}

export function GlassButton(props: Omit<GlassButtonProps, 'tint' | 'pull' | 'tempo'>) {
  const motionOff = useAtomValue(motionOffAtom)
  if (!motionOff) return <Button {...props} />
  const { asChild, children, icon, iconPosition, size, className = '', material, ...button } = props
  const classes = `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold disabled:opacity-40 [&_svg]:h-4 [&_svg]:w-4 ${
    size === 'lg' ? 'h-12 px-6' : 'h-10 px-5 text-sm'
  } ${material === 'tinted' ? '' : 'bg-white/60 dark:bg-white/10'} ${className}`
  const content = (text: ReactNode) => (
    <>
      {iconPosition === 'start' && icon}
      {text}
      {iconPosition !== 'start' && icon}
    </>
  )
  if (asChild) {
    const child = Children.only(children) as ReactElement<{ children?: ReactNode; className?: string }>
    return cloneElement(child, { ...button, className: `${classes} ${child.props.className ?? ''}` }, content(child.props.children))
  }
  return (
    <PlainButton type="button" className={classes} {...button}>
      {content(children)}
    </PlainButton>
  )
}

export function GlassTabs<T extends string>(props: GlassTabsProps<T>) {
  const motionOff = useAtomValue(motionOffAtom)
  if (!motionOff) return <Tabs {...props} />
  const { value, onValueChange, className, options, name, orientation } = props
  return (
    <SegmentedControl<T>
      aria-label={props['aria-label']}
      className={className}
      value={value}
      orientation={orientation}
      name={name}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.value} className="study-segment" value={option.value} aria-label={option['aria-label']}>
          <StudySegment active={option.value === value}>
            {option.icon}
            {option.label}
          </StudySegment>
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

export function GlassSelect(props: GlassSelectProps) {
  const motionOff = useAtomValue(motionOffAtom)
  if (!motionOff) return <Select {...props} />
  return (
    <label className={props.className}>
      <span className="sr-only">{props.label}</span>
      <select
        className="h-10 w-full rounded-full border-0 bg-black/5 py-0 pl-3 pr-7 text-sm dark:bg-neutral-700"
        name={props.name}
        value={props.value ?? undefined}
        defaultValue={props.defaultValue ?? undefined}
        disabled={props.disabled}
        onChange={(event) => props.onValueChange?.(event.currentTarget.value)}
      >
        {props.options.map(({ value, label, disabled }) => (
          <option key={value} value={value} disabled={disabled}>
            {label}
          </option>
        ))}
      </select>
    </label>
  )
}
