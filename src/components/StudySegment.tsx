import type { ReactNode } from 'react'

export default function StudySegment({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <>
      {active && <span aria-hidden="true" data-glass-highlight="" />}
      <span className="study-segment-label">{children}</span>
    </>
  )
}
