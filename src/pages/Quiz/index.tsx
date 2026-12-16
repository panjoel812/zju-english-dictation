import { QuizLayout } from './QuizLayout'
import { modes, useProgress, useUnits } from './questions'
import type { QuizMode } from './questions'
import { GlassCard } from '@/components/liquid-glass'
import { Link } from 'react-router-dom'
import IconArrowRight from '~icons/tabler/arrow-right'
import IconListCheck from '~icons/tabler/list-check'
import IconPencil from '~icons/tabler/pencil'

function PracticeLink({ mode }: { mode: QuizMode }) {
  const { title, path } = modes[mode]
  const { data: units } = useUnits(mode)
  const { responses } = useProgress(mode)
  const questions = units?.flatMap(({ words }) => words) ?? []
  const done = questions.filter(({ id }) => responses[id]).length
  const isVocabulary = mode === 'vocabulary'
  return (
    <GlassCard live className="study-card min-w-0">
      <Link to={path} className="study-tile flex min-w-0 items-center gap-3 rounded-[inherit] p-4 sm:gap-6 sm:p-8">
        <span className="study-accent grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-2xl dark:bg-slate-700 sm:h-16 sm:w-16 sm:text-3xl">
          {isVocabulary ? <IconListCheck aria-hidden="true" /> : <IconPencil aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl font-semibold leading-tight sm:text-3xl">{title}</span>
          <span className="study-quiet mt-1.5 block text-base sm:text-lg">
            {isVocabulary ? 'Meaning in context · 语境选词' : '根据首字母和中文补全句子'}
          </span>
          {questions.length > 0 && (
            <span className="study-quiet mt-2 block text-sm tabular-nums md:hidden">
              {done} / {questions.length} 题
            </span>
          )}
        </span>
        {questions.length > 0 && (
          <span className="study-quiet hidden text-lg tabular-nums md:block">
            {done} / {questions.length} 题
          </span>
        )}
        <span className="study-go" aria-hidden="true">
          <IconArrowRight />
        </span>
      </Link>
    </GlassCard>
  )
}

export default function QuizPage() {
  return (
    <QuizLayout>
      <div className="mx-auto w-full max-w-[820px] space-y-4 sm:space-y-5">
        <PracticeLink mode="vocabulary" />
        <PracticeLink mode="completion" />
      </div>
    </QuizLayout>
  )
}
