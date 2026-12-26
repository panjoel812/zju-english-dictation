import styles from './index.module.css'
import { GlassSelect } from '@/components/liquid-glass'
import type { GlassSelectProps } from '@/components/liquid-glass/glass-select'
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
}: {
  title: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}) {
  return (
    <SettingRow title={title} description={description}>
      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="group flex h-7 w-12 items-center rounded-full bg-neutral-400 p-1 transition-colors duration-150 disabled:opacity-50 aria-checked:bg-blue-600"
      >
        <span className="h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 group-aria-checked:translate-x-5" />
      </button>
    </SettingRow>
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
        className="h-7 min-w-0 flex-1 cursor-pointer accent-blue-600 disabled:cursor-default"
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
      <span className="study-quiet min-w-[3rem] text-right text-sm tabular-nums">
        {value}
        {unit}
      </span>
    </SettingRow>
  )
}
