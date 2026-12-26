import styles from './index.module.css'
import { GlassCounter, GlassSelect } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { getGlassEngine } from '@/components/liquid-glass/engine'
import type { GlassSelectProps } from '@/components/liquid-glass/glass-select'
import { motionOffAtom } from '@/store'
import { useAtomValue } from 'jotai'
import type { ReactNode } from 'react'

export function SettingRow({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <div className="min-w-0 flex-1">
        <div className={styles.rowLabel}>{title}</div>
        {description && <p className={styles.rowDescription}>{description}</p>}
      </div>
      <div className="flex max-w-[50%] shrink-0 items-center gap-2">{children}</div>
    </div>
  )
}

export function SettingSwitch({
  title,
  description,
  checked,
  onChange,
  disabled = false,
  staticControl = false,
}: {
  title: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  staticControl?: boolean
}) {
  const motionOff = useAtomValue(motionOffAtom)
  if (staticControl || motionOff || !getGlassEngine()) {
    return (
      <SettingRow title={title} description={description}>
        <button
          type="button"
          role="switch"
          aria-label={title}
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className="flex h-7 w-14 items-center rounded-full bg-neutral-400 p-1 disabled:opacity-50 aria-checked:justify-end aria-checked:bg-blue-600"
        >
          <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
        </button>
      </SettingRow>
    )
  }
  return (
    <div className={styles.row}>
      <div className="study-switch min-w-0 flex-1">
        <Switch labelSide="left" label={title} checked={checked} onChange={onChange} disabled={disabled} color="#155bd5" />
        {description && <p className={styles.rowDescription}>{description}</p>}
      </div>
    </div>
  )
}

export function SettingSelect({ label, ...props }: GlassSelectProps) {
  return <GlassSelect {...props} label={label} className="study-select" />
}

export function SettingRange({
  title,
  value,
  onChange,
  min,
  max,
  step,
  unit = '',
  disabled = false,
}: {
  title: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  unit?: string
  disabled?: boolean
}) {
  const motionOff = useAtomValue(motionOffAtom)
  if (motionOff || !getGlassEngine()) {
    return (
      <SettingRow title={title}>
        <input
          type="range"
          aria-label={title}
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className="min-w-0 flex-1 accent-blue-600"
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
        <span className="text-sm tabular-nums">
          {value}
          {unit}
        </span>
      </SettingRow>
    )
  }
  return (
    <div className={styles.row}>
      <fieldset disabled={disabled} inert={disabled} className="study-slider min-w-0 flex-1 disabled:opacity-50">
        <RangeSlider
          label={title}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          showValue={false}
          size="sm"
          color="#155bd5"
        />
      </fieldset>
      <span className="study-quiet w-14 text-right text-sm tabular-nums">
        <GlassCounter value={value} format={{ maximumFractionDigits: 2 }} follow />
        {unit}
      </span>
    </div>
  )
}
