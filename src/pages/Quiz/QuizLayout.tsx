import { modes } from './questions'
import type { QuizMode } from './questions'
import Header from '@/components/Header'
import Layout from '@/components/Layout'
import ThemeToggle from '@/components/ThemeToggle'
import { GlassCard, GlassLayer } from '@/components/liquid-glass'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import IconCircleCheck from '~icons/tabler/circle-check'

export const primary = 'study-button study-button-lg study-primary'
export const secondary = 'study-button study-button-lg study-secondary'

export function QuizLayout({ children, mode }: { children: ReactNode; mode?: QuizMode }) {
  return (
    <Layout study>
      <Header
        actions={
          <Link data-glass-host="" to={mode ? '/quiz' : '/'} className="study-button study-primary">
            <GlassLayer material="tinted" />
            {mode ? '返回小测' : '返回默写'}
          </Link>
        }
      >
        <h2 className="study-quiz-title mr-auto min-w-0 flex-1 break-words px-1 text-lg font-semibold sm:px-3 sm:text-xl">
          {mode ? modes[mode].title : '大学英语Ⅲ · 小测专题'}
        </h2>
        <ThemeToggle />
      </Header>
      <div className="study-desk study-quiz">{children}</div>
    </Layout>
  )
}

type Mistake = { sentence: string; response: string; answer: string; meaning: string }

export function QuizResults({
  label,
  mistakes,
  total,
  children,
}: {
  label?: string
  mistakes: Mistake[]
  total: number
  children: ReactNode
}) {
  return (
    <GlassCard live className="study-card p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-3xl text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300">
          <IconCircleCheck aria-hidden="true" />
        </span>
        <div>
          {label && <p className="mb-1 text-base font-medium text-gray-500 dark:text-gray-400">{label}</p>}
          <h2 className="text-3xl font-semibold">练习完成</h2>
        </div>
        <p className="ml-auto text-base text-gray-500 dark:text-gray-300">
          答对 <strong className="text-2xl font-semibold text-indigo-600 dark:text-indigo-300">{total - mistakes.length}</strong> / {total}{' '}
          题
        </p>
      </div>
      <div className="study-quiz-actions mt-6 flex flex-wrap items-center gap-2 sm:gap-3">{children}</div>
      {mistakes.length > 0 && (
        <div className="mt-8 space-y-3">
          <h3 className="pb-1 font-semibold">错题回顾</h3>
          {mistakes.map(({ sentence, answer, response, meaning }) => (
            <GlassCard live key={sentence} className="study-card space-y-2 p-4 sm:px-5">
              <p className="text-xl leading-relaxed">{sentence}</p>
              <p className="break-words text-base leading-7 text-gray-500 dark:text-gray-300">
                你的答案：<span className="text-rose-600 dark:text-rose-300">{response}</span> · 正确答案：
                <strong className="font-semibold text-emerald-700 dark:text-emerald-300">{answer}</strong>（{meaning}）
              </p>
            </GlassCard>
          ))}
        </div>
      )}
    </GlassCard>
  )
}
