import type QuizPage from './index'
import { GlassButton } from '@/components/liquid-glass'
import { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'
import { motionOffAtom } from '@/store'
import { useAtomValue } from 'jotai'
import type { MouseEvent } from 'react'
import { lazy } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import IconClipboardList from '~icons/tabler/clipboard-list'

// A cold /quiz visit may suspend. A Sweep needs the destination in the very
// same render as navigation, so reuse the component already loaded by the button.
let ready: typeof QuizPage | undefined

async function preloadQuiz() {
  const page = await import('./index')
  ready = page.default
  return page
}

const LazyQuiz = lazy(preloadQuiz)

export default function QuizRoute() {
  const Page = ready ?? LazyQuiz
  return <Page />
}

export function QuizLink({ onEnter }: { onEnter?: () => void }) {
  const navigate = useNavigate()
  const motionOff = useAtomValue(motionOffAtom)
  function openQuiz(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    onEnter?.()
    if (motionOff) return
    // Capture the destination inside the wave, before the browser takes its snapshot.
    const started = sweepPage({
      ...sweepFrom(event.currentTarget, 'center'),
      colors: ['#123998', '#165be4', '#55afff', '#ceeeff'],
      tune: {
        wave: {
          anticipation: 0.08,
          travel: 1.9,
          rimFade: 1.3,
          hairlineLinger: 0.2,
          hairlineFade: 1.1,
          particleLife: 1.1,
          particleCount: 24,
        },
      },
      work: preloadQuiz(),
      change: () => flushSync(() => navigate('/quiz')),
    })
    // Keep the native link when reduced motion is on or Sweep is unavailable.
    if (started) event.preventDefault()
  }

  return (
    <GlassButton
      asChild
      material="tinted"
      className={onEnter ? 'bg-[#1353ce] text-white' : 'study-button study-primary study-quiz-button'}
      icon={<IconClipboardList aria-hidden="true" />}
      iconPosition="start"
    >
      <Link to="/quiz" data-guide={onEnter ? undefined : 'quiz'} aria-label={onEnter ? '去小测' : '小测专题'} onClick={openQuiz}>
        {onEnter ? '去小测' : '小测'}
      </Link>
    </GlassButton>
  )
}
