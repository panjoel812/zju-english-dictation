import { GlassDialogDescription } from '@/components/liquid-glass/glass-dialog'

type ConclusionBarProps = { mistakeCount: number; attempted: number; total: number }

export default function ConclusionBar({ mistakeCount, attempted, total }: ConclusionBarProps) {
  const allCorrect = attempted === total && mistakeCount === 0
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      {mistakeCount > 0 && <h3 className="text-base font-semibold">错词回顾 · {mistakeCount}</h3>}
      <GlassDialogDescription className="result-summary">
        {allCorrect ? '表现不错！全对了！' : `已练 ${attempted} / ${total} 词`}
      </GlassDialogDescription>
    </div>
  )
}
