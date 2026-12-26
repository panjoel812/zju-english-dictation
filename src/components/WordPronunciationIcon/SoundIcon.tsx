import { VolumeHighIcon, VolumeIcon, VolumeLowIcon, VolumeMediumIcon } from './VolumeIcon'
import { motionOffAtom } from '@/store'
import { useAtomValue } from 'jotai'
import type { MouseEventHandler } from 'react'
import { useEffect, useState } from 'react'

const volumeIcons = [VolumeIcon, VolumeLowIcon, VolumeMediumIcon, VolumeHighIcon]

export const SoundIcon = ({ duration = 500, animated = false, onClick, iconClassName, className, label = '朗读释义' }: SoundIconProps) => {
  const [animationFrameIndex, setAnimationFrameIndex] = useState(0)
  const motionOff = useAtomValue(motionOffAtom)
  const playingAnimation = animated && !motionOff

  useEffect(() => {
    if (!playingAnimation) {
      setAnimationFrameIndex(0)
      return
    }
    const timer = window.setInterval(() => setAnimationFrameIndex((index) => (index + 1) % volumeIcons.length), duration)
    return () => window.clearInterval(timer)
  }, [playingAnimation, duration])

  const Icon = playingAnimation ? volumeIcons[animationFrameIndex] : VolumeMediumIcon

  return (
    <button type="button" aria-label={label} title={label} className={`study-sound ${className ?? ''}`} onClick={onClick}>
      <Icon className={iconClassName} />
    </button>
  )
}

export type SoundIconProps = {
  label?: string
  animated?: boolean
  duration?: number
  onClick?: MouseEventHandler<HTMLButtonElement>
  iconClassName?: string
  className?: string
}
