import { filename, generateQuestions, groupByUnit, readings } from './context.mjs'
import { wordListFetcher } from '@/utils/wordListFetcher'
import { useEffect, useState } from 'react'
import useSWR from 'swr'

export type QuizMode = 'vocabulary' | 'completion'
export type QuizQuestion = ReturnType<typeof generateQuestions>[number]
export type Responses = Record<string, string>

export const modes = {
  vocabulary: { title: 'Vocabulary', path: '/meaning-in-context', progressKey: 'zju-meaning-in-context-v1' },
  completion: { title: 'Sentence Completion', path: '/sentence-completion', progressKey: 'zju-sentence-completion-v1' },
}

async function loadUnits(mode: QuizMode) {
  const [{ default: text }, dictionaries] = await Promise.all([
    mode === 'vocabulary' ? import('./contexts.txt?raw') : import('./completion.txt?raw'),
    Promise.all(readings.map((reading) => wordListFetcher(`/dicts/${filename(reading)}`))),
  ])
  return groupByUnit(generateQuestions(text, dictionaries, mode))
}

export function useUnits(mode: QuizMode) {
  return useSWR(['zju-quiz-units', mode], () => loadUnits(mode), { revalidateOnFocus: false })
}

function readProgress(key: string): Responses {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    if (data && typeof data === 'object') {
      return Object.fromEntries(Object.entries(data).filter(([, value]) => typeof value === 'string' && value)) as Responses
    }
  } catch {
    // Storage may be disabled. Keep the session usable in memory.
  }
  return {}
}

export function useProgress(mode: QuizMode) {
  const key = modes[mode].progressKey
  const [responses, setResponses] = useState(() => readProgress(key))
  const [storageFailed, setStorageFailed] = useState(false)
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === key) setResponses(readProgress(key))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key])
  const save = (answers: Responses) => {
    const updated = { ...responses, ...readProgress(key), ...answers }
    setResponses(updated)
    try {
      localStorage.setItem(key, JSON.stringify(updated))
    } catch {
      setStorageFailed(true)
    }
  }
  return { responses, save, storageFailed }
}

// A retest lives in this tab. Only a finished round replaces saved answers.
type Retest = { round: QuizQuestion[]; answers: Responses }

function readRetest(key: string, group: QuizQuestion[], random: boolean): Retest | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (!Array.isArray(draft?.ids) || !draft.ids.length || draft.ids.length > 10) return null
    const round = group.filter(({ id }) => draft.ids.includes(id))
    if (round.length !== draft.ids.length || (!random && round.length !== group.length)) return null
    const answers: Responses = {}
    for (const { id } of round) {
      const answer = draft.answers?.[id]
      if (typeof answer === 'string' && answer.trim()) answers[id] = answer
    }
    return Object.keys(answers).length < round.length ? { round, answers } : null
  } catch {
    return null
  }
}

export function useRetest(mode: QuizMode, scope: string, group: QuizQuestion[], random: boolean) {
  const key = modes[mode].progressKey + ':retest:' + scope
  const [retest, setRetest] = useState(() => readRetest(key, group, random))
  const updateRetest = (next: Retest | null) => {
    setRetest(next)
    try {
      if (next && Object.keys(next.answers).length < next.round.length) {
        sessionStorage.setItem(key, JSON.stringify({ ids: next.round.map(({ id }) => id), answers: next.answers }))
      } else {
        sessionStorage.removeItem(key)
      }
    } catch {
      // A browser that blocks storage can still run the retest in memory.
    }
  }
  return { retest, updateRetest }
}

export function isCorrect(question: QuizQuestion, response: string) {
  return response.trim().toLowerCase() === question.answer
}
