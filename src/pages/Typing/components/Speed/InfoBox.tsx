import { GlassCounter } from '@/components/liquid-glass'
import React from 'react'

const InfoBox: React.FC<InfoBoxProps> = ({ info, description }) => {
  return (
    <div data-glass-skip="" className="flex min-w-0 flex-1 flex-col items-center justify-center">
      <strong className="inline-flex items-center font-semibold leading-tight">
        {typeof info === 'number' ? <GlassCounter value={info} follow format={{ useGrouping: false }} /> : info}
        {description === '正确率' && <small className="study-quiet ml-0.5 text-[0.65em] font-medium">%</small>}
      </strong>
      <span className="mt-1 font-medium">{description}</span>
    </div>
  )
}

export default React.memo(InfoBox)

export type InfoBoxProps = {
  info: number | string
  description: string
}
