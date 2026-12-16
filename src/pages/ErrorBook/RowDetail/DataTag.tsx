import { GlassCard } from '@/components/liquid-glass'
import type React from 'react'

interface DataTagProps {
  icon: React.ElementType
  name: string
  data: number | string
}

const DataTag: React.FC<DataTagProps> = ({ icon, name, data }) => {
  const IconComponent = icon

  return (
    <GlassCard className="study-card flex min-w-0 select-none flex-col items-center gap-1 p-3">
      <span className="study-quiet flex items-center gap-1 text-sm font-medium">
        <IconComponent className="study-accent h-4 w-4" aria-hidden="true" />
        {name}
      </span>
      <strong className="text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{data}</strong>
    </GlassCard>
  )
}

export default DataTag
