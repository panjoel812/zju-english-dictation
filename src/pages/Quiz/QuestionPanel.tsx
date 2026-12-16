import { primary, secondary } from './QuizLayout'
import { isCorrect } from './questions'
import type { QuizMode, QuizQuestion } from './questions'
import { GlassCard } from '@/components/liquid-glass'
import { fontSizeConfigAtom } from '@/store'
import { useAtomValue } from 'jotai'
import { useEffect, useRef, useState } from 'react'
import IconArrowBackUp from '~icons/tabler/arrow-back-up'
import IconArrowRight from '~icons/tabler/arrow-right'
import IconCheck from '~icons/tabler/check'
import IconX from '~icons/tabler/x'

type QuestionPanelProps = {
  label: string
  retesting: boolean
  current: { question: QuizQuestion; options: string[] }
  mode: QuizMode
  index: number
  total: number
  onSubmit: (response: string) => void
  next: () => void
  reset: () => void
}

const keycap =
  'inline-flex h-6 min-w-[24px] items-center justify-center rounded-lg border border-gray-200 border-b-2 bg-white px-1.5 font-sans text-sm font-medium dark:border-gray-600 dark:bg-gray-800'

const optionStyles = {
  idle: {
    row: '',
    letter: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300',
  },
  selected: {
    row: 'study-accent font-semibold',
    letter: 'bg-indigo-500 text-white',
  },
  right: {
    row: 'text-emerald-800 dark:text-emerald-200',
    letter: 'bg-emerald-600 text-white',
  },
  wrong: {
    row: 'text-rose-700 dark:text-rose-200',
    letter: 'bg-rose-500 text-white',
  },
}

export function QuestionPanel({ label, retesting, current, mode, index, total, onSubmit, next, reset }: QuestionPanelProps) {
  const [response, setResponse] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const font = useAtomValue(fontSizeConfigAtom)
  const textSize = Math.max(30, font.foreignFont * 0.625)
  const { question, options } = current
  const correct = isCorrect(question, response)
  const completion = mode === 'completion'
  const action = submitted ? (index + 1 === total ? '查看结果' : '下一题') : '提交答案'
  const [before, blank, after] = question.sentence.split(/(_{3,})/)

  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return
      const target = event.target
      const inQuiz = target instanceof HTMLElement && form.contains(target) && target.matches('input, button[type=submit]')
      if (target !== document.body && !inQuiz) return
      if (event.key === 'Enter') {
        event.preventDefault()
        if (!event.repeat && response.trim()) form.requestSubmit()
        return
      }
      if (completion || submitted || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
      event.preventDefault()
      const down = event.key === 'ArrowDown'
      const from = options.indexOf(response)
      const selected = down ? (from + 1) % options.length : from <= 0 ? options.length - 1 : from - 1
      setResponse(options[selected])
      const input = form.querySelectorAll<HTMLInputElement>('input[type=radio]')[selected]
      input.focus({ preventScroll: true })
      input.scrollIntoView({ block: 'nearest' })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [completion, options, response, submitted])

  return (
    <div className="mx-auto w-full">
      <GlassCard live className="study-card study-question">
        <div className="flex items-center justify-between gap-2 text-base font-medium sm:text-lg">
          <span className="study-accent">{label}</span>
          <span className="study-quiet shrink-0 tabular-nums">
            <strong className="text-gray-800 dark:text-gray-100">{index + 1}</strong> / {total}
          </span>
        </div>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: total }, (_, step) => (
            <span
              key={step}
              className={`h-1.5 flex-1 rounded-full ${
                step < index || (submitted && step === index)
                  ? 'bg-indigo-500'
                  : step === index
                  ? 'bg-indigo-300'
                  : 'bg-indigo-100 dark:bg-gray-700'
              }`}
            />
          ))}
        </div>
        <p
          id="quiz-sentence"
          lang="en"
          className="my-6 select-text break-words text-center leading-[1.55] sm:my-8"
          style={{ fontSize: `clamp(23px, 4vw, ${textSize}px)` }}
        >
          {before}
          {submitted ? (
            <strong className="rounded-lg bg-emerald-50 px-1.5 font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              {question.answer}
            </strong>
          ) : (
            <span
              className="inline-block min-w-[3.5em] border-b-2 border-indigo-400 px-1 text-left font-mono leading-tight text-indigo-600 dark:text-indigo-300"
              aria-label={completion ? `首字母 ${question.answer[0]}` : '填空'}
            >
              {completion && question.answer[0]}
              <span aria-hidden="true" className="text-transparent">
                {blank}
              </span>
            </span>
          )}
          {after}
        </p>
        <form
          ref={formRef}
          onSubmit={(event) => {
            event.preventDefault()
            if (submitted) next()
            else if (response.trim()) {
              onSubmit(response.trim())
              setSubmitted(true)
            }
          }}
        >
          {mode === 'vocabulary' ? (
            <fieldset className="mx-auto grid w-full min-w-0 max-w-3xl gap-3" aria-describedby="quiz-sentence">
              <legend className="sr-only">选择答案</legend>
              {options.map((option, optionIndex) => {
                const letter = String.fromCharCode(65 + optionIndex)
                const selected = response === option
                const right = submitted && option === question.answer
                const wrong = submitted && selected && !correct
                const appearance = optionStyles[right ? 'right' : wrong ? 'wrong' : selected ? 'selected' : 'idle']
                return (
                  <GlassCard live key={option} className="study-card min-w-0">
                    <label
                      className={`relative flex min-h-[54px] items-center gap-3 py-2 pl-2.5 pr-4 font-mono text-xl transition-colors motion-reduce:transition-none sm:min-h-[60px] sm:gap-4 sm:pl-3 sm:text-[22px] ${
                        appearance.row
                      } ${!submitted && !selected ? 'hover:text-blue-700 dark:hover:text-blue-200' : ''}`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        aria-label={`${letter}. ${option}`}
                        checked={selected}
                        disabled={submitted}
                        onChange={() => setResponse(option)}
                        className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
                      />
                      <span
                        aria-hidden="true"
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-sans text-base font-semibold sm:h-9 sm:w-9 ${
                          appearance.letter
                        } ${!selected ? 'peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400' : ''}`}
                      >
                        {letter}
                      </span>
                      <span className="min-w-0 break-words">{option}</span>
                      {right && <IconCheck className="ml-auto shrink-0 text-xl" aria-hidden="true" />}
                      {wrong && <IconX className="ml-auto shrink-0 text-xl" aria-hidden="true" />}
                      {selected && !submitted && (
                        <span className="ml-auto h-3 w-3 shrink-0 rounded-full border-[3px] border-white bg-indigo-600 ring-2 ring-indigo-500 dark:border-gray-800" />
                      )}
                    </label>
                  </GlassCard>
                )
              })}
            </fieldset>
          ) : (
            <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
              <label
                htmlFor="quiz-answer"
                className="font-sans text-gray-800 dark:text-gray-100"
                style={{ fontSize: Math.max(20, font.translateFont) }}
              >
                <span className="sr-only">首字母 {question.answer[0]}，</span>
                {question.meaning}
              </label>
              <input
                id="quiz-answer"
                autoFocus
                aria-describedby="quiz-sentence"
                value={response}
                readOnly={submitted}
                onChange={(event) => setResponse(event.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="输入完整单词"
                style={{ fontSize: `clamp(24px, 5vw, ${textSize}px)` }}
                className={`h-16 w-full max-w-md rounded-none border-0 border-b-2 bg-transparent px-1 text-center font-mono shadow-none outline-none placeholder:font-sans placeholder:text-lg placeholder:text-gray-400 focus:ring-0 ${
                  submitted
                    ? correct
                      ? 'border-green-500 text-green-600 focus:border-green-500 dark:text-green-400'
                      : 'border-red-400 text-red-600 focus:border-red-400 dark:text-red-400'
                    : 'border-gray-400 text-gray-700 focus:border-indigo-500 dark:text-gray-100'
                }`}
              />
            </div>
          )}
          {submitted && (
            <p
              role="status"
              className={`mt-5 text-center text-base font-medium leading-7 sm:text-lg ${
                correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'
              }`}
            >
              {correct ? '回答正确' : `回答错误 · 正确答案：${question.answer}`}{' '}
              {!completion && <span className="font-normal text-gray-600 dark:text-gray-300">（{question.meaning}）</span>}
            </p>
          )}
          <div className="mt-7 flex items-center justify-center gap-3 sm:gap-4">
            <button type="button" className={secondary} onClick={reset}>
              {retesting && !(submitted && index + 1 === total) ? '退出重测' : '结束练习'}
            </button>
            <button type="submit" className={`${primary} min-w-[132px]`} disabled={!submitted && !response.trim()}>
              {action}
              {submitted ? (
                <IconArrowRight className="text-lg" aria-hidden="true" />
              ) : (
                <IconArrowBackUp className="text-lg" aria-hidden="true" />
              )}
            </button>
          </div>
          {retesting && (
            <p className="study-quiet mt-4 text-center text-sm">
              {submitted && index + 1 === total ? '本轮已完成，成绩已更新。' : '答完本轮后更新成绩，中途退出保留原成绩。'}
            </p>
          )}
        </form>
      </GlassCard>
      <div aria-hidden="true" className="study-quiet mt-5 hidden items-center justify-center gap-2 text-base sm:flex">
        {!completion && !submitted && (
          <>
            <kbd className={keycap}>↑</kbd>
            <kbd className={keycap}>↓</kbd>
            <span className="mr-3">选择选项</span>
          </>
        )}
        <kbd className={keycap}>Enter</kbd> {action}
      </div>
    </div>
  )
}
