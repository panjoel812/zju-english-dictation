import { useChapterStats } from '../hooks/useChapterStats'
import { GlassCard } from '@/components/liquid-glass'
import useIntersectionObserver from '@/hooks/useIntersectionObserver'
import { useEffect, useRef } from 'react'
import IconCheck from '~icons/tabler/check'

export default function Chapter({
  index,
  checked,
  dictID,
  onChange,
}: {
  index: number
  checked: boolean
  dictID: string
  onChange: (index: number) => void
}) {
  const ref = useRef<HTMLButtonElement>(null)

  const entry = useIntersectionObserver(ref, {})
  const isVisible = !!entry?.isIntersecting
  const chapterStatus = useChapterStats(index, dictID, isVisible)

  useEffect(() => {
    if (checked) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [checked])

  return (
    <GlassCard live={isVisible} className="study-card min-w-0">
      <button
        type="button"
        ref={ref}
        aria-current={checked || undefined}
        onClick={() => onChange(index)}
        className="study-chapter flex h-full w-full min-w-0 flex-col gap-1 rounded-[inherit] px-3 py-3 text-left sm:px-4"
      >
        <span role="heading" aria-level={4} className="flex w-full items-center justify-between gap-1 text-base font-semibold sm:text-lg">
          第 {index + 1} 章 {checked && <IconCheck aria-hidden="true" />}
        </span>
        <span className="text-sm">
          {chapterStatus ? (chapterStatus.exerciseCount > 0 ? '练习 ' + chapterStatus.exerciseCount + ' 次' : '未练习') : '加载中…'}
        </span>
      </button>
    </GlassCard>
  )
}
