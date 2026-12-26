import { GlassCard, type GlassCardProps } from './liquid-glass/glass-card'
import { motionOffAtom } from '@/store'
import { useAtomValue } from 'jotai'

export default function PerformanceGlassCard({ live, ...props }: GlassCardProps) {
  const motionOff = useAtomValue(motionOffAtom)
  // Keep the children mounted (including any in-progress input) when the mode changes.
  return <GlassCard {...props} live={live && !motionOff} />
}
