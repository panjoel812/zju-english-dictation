import { VolumeHighIcon, VolumeIcon, VolumeLowIcon, VolumeMediumIcon } from './VolumeIcon'
import type { MouseEventHandler } from 'react'
import { useEffect, useState } from 'react'

const volumeIcons = [VolumeIcon, VolumeLowIcon, VolumeMediumIcon, VolumeHighIcon]

export const SoundIcon = ({ duration = 500, animated = false, onClick, iconClassName, className, label = '朗读释义' }: SoundIconProps) => {
  const [animationFrameIndex, setAnimationFrameIndex] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const index = animated ? (animationFrameIndex < volumeIcons.length - 1 ? animationFrameIndex + 1 : 0) : 0

      setAnimationFrameIndex(index)
    }, duration)

    return () => {
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animated, animationFrameIndex])

  const Icon = animated ? volumeIcons[animationFrameIndex] : VolumeMediumIcon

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
