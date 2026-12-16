import { WordPronunciationIcon } from '@/components/WordPronunciationIcon'
import { GlassCard } from '@/components/liquid-glass'
import { currentDictInfoAtom } from '@/store'
import type { Word } from '@/typings'
import { useAtomValue } from 'jotai'

export default function WordCard({
  word,
  index,
  isActive,
  onSelect,
}: {
  word: Word
  index: number
  isActive: boolean
  onSelect: () => void
}) {
  const currentLanguage = useAtomValue(currentDictInfoAtom).language
  const name = ['romaji', 'hapin'].includes(currentLanguage) ? word.notation ?? word.name : word.name

  return (
    <li>
      <GlassCard live className="study-card flex items-center gap-2 pr-2 sm:pr-3">
        <button
          type="button"
          aria-current={isActive ? 'true' : undefined}
          aria-label={`从第 ${index + 1} 个词开始练习`}
          onClick={onSelect}
          className="flex min-w-0 flex-1 items-baseline gap-3 rounded-[inherit] py-3 pl-3 text-left hover:text-blue-700 dark:hover:text-blue-200 sm:pl-4"
        >
          <span className="study-quiet w-5 shrink-0 text-sm tabular-nums">{String(index + 1).padStart(2, '0')}</span>
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className={`block text-xl font-semibold leading-7 ${isActive ? 'study-accent' : ''}`}>{name}</span>
            <span className="study-quiet mt-1 block text-base leading-6">{word.trans.join('；')}</span>
          </span>
        </button>
        <WordPronunciationIcon
          label={`朗读 ${name}`}
          word={word}
          lang={currentLanguage}
          className="study-replay h-11 w-11"
          iconClassName="h-7 w-7"
        />
      </GlassCard>
    </li>
  )
}
