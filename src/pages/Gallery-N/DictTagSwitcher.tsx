import StudySegment from '@/components/StudySegment'
import { GlassLens } from '@/components/liquid-glass'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useEffect, useRef, useState } from 'react'

type Props = {
  label: string
  tagList: string[]
  currentTag: string
}

export default function DictTagSwitcher({ label, tagList, currentTag }: Props) {
  const listRef = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    // Preserve native horizontal panning when not all options fit on screen.
    const resize = new ResizeObserver(() => setScrollable(list.scrollWidth > list.clientWidth + 1))
    resize.observe(list)
    list.querySelectorAll('[role="tab"]').forEach((tab) => resize.observe(tab))
    return () => resize.disconnect()
  }, [tagList])

  useEffect(() => {
    listRef.current?.querySelector('[data-state="active"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [currentTag])

  return (
    <TabsList ref={listRef} aria-label={label} className="study-tabs w-full justify-start overflow-x-auto">
      <GlassLens value={currentTag} disabled={scrollable} />
      {tagList.map((option) => (
        <TabsTrigger key={option} value={option} className="study-segment">
          <StudySegment active={option === currentTag}>{option}</StudySegment>
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
