import { stepSpring } from '@/components/liquid-glass/engine'
import { motionOffAtom } from '@/store'
import { useAtomValue } from 'jotai'
import { useLayoutEffect, useRef } from 'react'

// Measure the unscaled content, and let only the glass and the layout around it flex.
export function useWordCardSpring(index: number) {
  const reduceMotion = useAtomValue(motionOffAtom)
  const content = useRef<HTMLDivElement>(null)
  const nudge = useRef<() => void>(undefined)

  useLayoutEffect(() => {
    const inner = content.current
    const card = inner?.parentElement
    if (reduceMotion || !inner || !card) return

    const height = () => inner.offsetHeight + card.offsetHeight - card.clientHeight
    const spring = { x: height(), v: 0 }
    let target = spring.x
    let width = inner.offsetWidth
    let frame = 0
    let previous = 0

    const tick = (now: number) => {
      const moving = stepSpring(spring, target, { omega: 23, zeta: 0.58 }, Math.max(0, now - previous) / 1000)
      previous = now
      card.style.height = moving ? spring.x + 'px' : ''
      card.dispatchEvent(new Event('glass-measure'))
      frame = moving ? requestAnimationFrame(tick) : 0
    }

    const resize = (newWord: boolean) => {
      const next = height()
      if (width !== inner.offsetWidth) {
        cancelAnimationFrame(frame)
        frame = 0
        width = inner.offsetWidth
        target = spring.x = next
        spring.v = 0
        card.style.height = ''
        return
      }
      if (!newWord && next === target) return
      target = next
      // Keep even a long translation inside the card while the spring catches up.
      spring.x = Math.max(target - 56, spring.x)
      if (newWord && Math.abs(target - spring.x) < 8) spring.v = -460
      if (!frame) {
        previous = performance.now()
        tick(previous)
      }
    }

    const observer = new ResizeObserver(() => resize(false))
    observer.observe(inner)
    nudge.current = () => resize(true)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      card.style.height = ''
      nudge.current = undefined
    }
  }, [reduceMotion])

  const previousIndex = useRef(index)
  useLayoutEffect(() => {
    if (index !== previousIndex.current) nudge.current?.()
    previousIndex.current = index
  }, [index])
  return content
}
