import { QuestionPanel } from './QuestionPanel'
import { QuizLayout, QuizResults, primary, secondary } from './QuizLayout'
import { drawOptions, shuffle } from './context.mjs'
import { isCorrect, useProgress, useRetest, useUnits } from './questions'
import type { QuizMode, QuizQuestion, Responses } from './questions'
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import IconArrowRight from '~icons/tabler/arrow-right'
import IconShuffle from '~icons/tabler/arrows-shuffle'
import IconCheck from '~icons/tabler/check'
import IconRefresh from '~icons/tabler/refresh'

const titles = [
  'Mind the gap',
  'On the road',
  'Just relax!',
  'Does gender matter?',
  'The power of words',
  'You are what you eat',
  'Nature’s gifts',
  'Technology: controllers or helpers?',
]

const ranges = [
  { value: 'all', label: '全部单元', from: 1, to: 8 },
  { value: '1-4', label: 'Unit 1–4', from: 1, to: 4 },
  { value: '5-8', label: 'Unit 5–8', from: 5, to: 8 },
]

function drawQuestion(round: QuizQuestion[], answers: Responses, mode: QuizMode) {
  const [question] = shuffle(round.filter(({ id }) => !answers[id]))
  return question ? { question, options: mode === 'vocabulary' ? drawOptions(question) : [] } : null
}

function GroupPractice({
  mode,
  scope,
  random = false,
  group,
  label,
  responses,
  save,
  reset,
  nextGroup,
}: {
  mode: QuizMode
  scope: string
  random?: boolean
  group: QuizQuestion[]
  label: string
  responses: Responses
  save: (answers: Responses) => void
  reset: () => void
  nextGroup?: string
}) {
  const [initialRound] = useState(() => (random ? shuffle(group.filter(({ id }) => !responses[id])).slice(0, 10) : group))
  const { retest, updateRetest } = useRetest(mode, scope, group, random)
  const round = retest?.round ?? initialRound
  const answers = retest?.answers ?? responses
  const draw = useCallback(() => drawQuestion(round, answers, mode), [mode, round, answers])
  const [current, setCurrent] = useState(draw)
  const [submittedId, setSubmittedId] = useState('')
  const done = round.filter(({ id }) => answers[id])
  const mistakes = done.filter((question) => !isCorrect(question, answers[question.id]))
  const roundLabel = retest ? label + ' · 重测' : label
  const currentId = current?.question.id ?? ''
  const answeredElsewhere = currentId && currentId !== submittedId && answers[currentId]
  useEffect(() => {
    if (answeredElsewhere) setCurrent(draw())
  }, [answeredElsewhere, draw])

  function restart() {
    const items = round.length ? round : shuffle(group).slice(0, 10)
    updateRetest({ round: items, answers: {} })
    setSubmittedId('')
    setCurrent(drawQuestion(items, {}, mode))
  }

  function submit(response: string) {
    setSubmittedId(currentId)
    if (!retest) return save({ [currentId]: response })
    const updated = { ...answers, [currentId]: response }
    updateRetest({ round, answers: updated })
    if (Object.keys(updated).length === round.length) save(updated)
  }

  function exit() {
    if (retest) updateRetest(null)
    reset()
  }

  const actions = (
    <>
      {nextGroup && (
        <GlassButton asChild material="tinted" size="lg" className={primary} icon={<IconArrowRight aria-hidden="true" />}>
          <Link to={nextGroup} replace>
            下一组
          </Link>
        </GlassButton>
      )}
      <GlassButton
        material="tinted"
        size="lg"
        className={nextGroup ? secondary : primary}
        icon={<IconRefresh aria-hidden="true" />}
        iconPosition="start"
        onClick={restart}
      >
        重新测试
      </GlassButton>
      <GlassButton material="tinted" size="lg" className={secondary} onClick={reset}>
        返回分组
      </GlassButton>
    </>
  )

  if (!round.length)
    return (
      <GlassCard live className="study-card space-y-6 p-6 text-center sm:p-8">
        <p className="text-xl font-semibold">当前范围的题目已全部完成</p>
        <p className="study-quiet">重新测试会从当前范围随机抽取 {Math.min(10, group.length)} 题。</p>
        <div className="study-quiz-actions flex flex-wrap justify-center gap-2 sm:gap-3">{actions}</div>
      </GlassCard>
    )
  if (current) {
    return (
      <QuestionPanel
        key={current.question.id}
        label={roundLabel}
        retesting={!!retest}
        mode={mode}
        current={current}
        index={done.length - Number(!!answers[currentId])}
        total={round.length}
        onSubmit={submit}
        next={() => setCurrent(draw())}
        reset={exit}
      />
    )
  }
  return (
    <QuizResults label={roundLabel} total={round.length} mistakes={mistakes.map((item) => ({ ...item, response: answers[item.id] }))}>
      {actions}
    </QuizResults>
  )
}

export default function PracticePage({ mode }: { mode: QuizMode }) {
  const { data: units, error, mutate } = useUnits(mode)
  const [params, setParams] = useSearchParams()
  const { responses, save, storageFailed } = useProgress(mode)
  const range = mode === 'completion' ? ranges.find(({ value }) => value === params.get('range')) : undefined
  const selected = units?.find(({ unit }) => unit === Number(params.get('unit'))) ?? units?.[0]
  const groupNumber = Number(params.get('group'))
  const group = range
    ? units?.filter(({ unit }) => unit >= range.from && unit <= range.to).flatMap(({ words }) => words)
    : selected?.groups[groupNumber - 1]
  const scope = range ? `range-${range.value}` : `${selected?.unit}-${groupNumber}`
  const countDone = (items: QuizQuestion[]) => items.filter(({ id }) => responses[id]).length
  const nextGroup = selected?.groups.findIndex((items, index) => index >= groupNumber && countDone(items) < items.length) ?? -1
  return (
    <QuizLayout mode={mode}>
      {storageFailed && (
        <p role="alert" className="mb-4 text-amber-700 dark:text-amber-300">
          浏览器无法保存进度，当前页面仍可继续练习。
        </p>
      )}
      {error ? (
        <div role="alert">
          词表或题库加载失败。
          <button className={secondary} onClick={() => void mutate()}>
            重新加载
          </button>
        </div>
      ) : !units || !selected ? (
        <p role="status">正在准备练习…</p>
      ) : group ? (
        <GroupPractice
          key={scope}
          scope={scope}
          mode={mode}
          random={!!range}
          group={group}
          label={range ? `随机练习 · ${range.label}` : `Unit ${selected.unit} · 第 ${groupNumber} 组`}
          responses={responses}
          save={save}
          reset={() => setParams({ unit: String(selected.unit) }, { replace: true })}
          nextGroup={!range && nextGroup >= 0 ? `?unit=${selected.unit}&group=${nextGroup + 1}` : undefined}
        />
      ) : (
        <section className="study-groups">
          <nav aria-label="选择单元">
            <GlassTabs
              aria-label="选择单元"
              className="study-tabs study-unit-tabs w-full"
              size="lg"
              value={String(selected.unit)}
              onValueChange={(unit) => setParams({ unit }, { replace: true })}
              options={units.map(({ unit, words }) => ({
                value: String(unit),
                label: 'Unit ' + unit,
                icon: countDone(words) === words.length ? <IconCheck className="hidden sm:inline" aria-label="已完成" /> : undefined,
              }))}
            />
          </nav>
          <div className="my-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="study-accent mb-1.5 text-base font-medium sm:text-lg">大学英语Ⅲ · Unit {selected.unit}</p>
              <h2 lang="en" className="text-[28px] font-semibold leading-tight sm:text-[34px]">
                {titles[selected.unit - 1]}
              </h2>
            </div>
            <p className="study-quiet pb-0.5 text-base tabular-nums sm:text-lg">
              已完成 {countDone(selected.words)} / {selected.words.length} 题
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
            {selected.groups.map((items, index) => {
              const done = countDone(items)
              const finished = done === items.length
              const inProgress = done > 0 && !finished
              return (
                <GlassCard live key={index} className="study-card min-w-0">
                  <Link
                    to={`?unit=${selected.unit}&group=${index + 1}`}
                    className="study-tile block h-full rounded-[inherit] px-3 py-4 sm:p-5"
                    data-progress={finished ? 'done' : inProgress ? 'started' : 'new'}
                  >
                    <span className="flex items-center justify-between gap-1 text-lg font-medium sm:text-xl">
                      第 {index + 1} 组
                      <span className="study-go">
                        {finished ? <IconCheck aria-hidden="true" /> : <IconArrowRight aria-hidden="true" />}
                      </span>
                    </span>
                    <span className="mt-3 flex gap-1" aria-hidden="true">
                      {items.map((question) => (
                        <span
                          key={question.id}
                          className={`h-2 flex-1 rounded-full sm:h-2.5 ${
                            !responses[question.id]
                              ? 'bg-slate-300/80 dark:bg-slate-500/70'
                              : isCorrect(question, responses[question.id])
                              ? 'bg-emerald-500'
                              : 'bg-rose-400'
                          }`}
                        />
                      ))}
                    </span>
                    <span className="study-quiet mt-2 block text-sm tabular-nums sm:text-base">
                      {finished ? (
                        <>
                          查看<span className="max-[374px]:sr-only">结果</span>
                        </>
                      ) : inProgress ? (
                        <>
                          继续<span className="max-[374px]:sr-only">练习</span>
                        </>
                      ) : (
                        '开始练习'
                      )}{' '}
                      ·{' '}
                      {inProgress
                        ? `${done} / ${items.length}`
                        : finished
                        ? `答对 ${
                            items.filter((question) => responses[question.id] && isCorrect(question, responses[question.id])).length
                          } 题`
                        : `${items.length} 题`}
                    </span>
                  </Link>
                </GlassCard>
              )
            })}
          </div>
          {mode === 'completion' && (
            <nav aria-label="随机练习" className="mt-6 flex flex-wrap items-center gap-2 pt-2">
              <h3 className="mr-auto flex w-full items-center gap-2 text-base font-medium sm:w-auto sm:text-lg">
                <IconShuffle className="text-indigo-500" aria-hidden="true" />
                随机练习
              </h3>
              {ranges.map(({ value, label }) => (
                <Link key={value} to={`?unit=${selected.unit}&range=${value}`} className="study-button study-secondary">
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </section>
      )}
    </QuizLayout>
  )
}
