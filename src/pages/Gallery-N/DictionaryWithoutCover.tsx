import DictDetail from './DictDetail'
import { useDictStats } from './hooks/useDictStats'
import { GlassBadge, GlassCard, overlayGlass } from '@/components/liquid-glass'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import useIntersectionObserver from '@/hooks/useIntersectionObserver'
import { currentDictIdAtom } from '@/store'
import type { Dictionary } from '@/typings'
import { useAtomValue } from 'jotai'
import { useRef } from 'react'
import IconArrowRight from '~icons/tabler/arrow-right'
import IconBook from '~icons/tabler/book-2'

export default function DictionaryComponent({ dictionary }: { dictionary: Dictionary }) {
  const currentDictID = useAtomValue(currentDictIdAtom)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const entry = useIntersectionObserver(buttonRef, {})
  const stats = useDictStats(dictionary.id, !!entry?.isIntersecting)
  const isSelected = currentDictID === dictionary.id
  const { name, description, length, chapterCount } = dictionary
  const completed = Math.min(stats?.exercisedChapterCount ?? 0, chapterCount)

  return (
    <Dialog>
      <GlassCard live className="study-card min-w-0">
        <DialogTrigger asChild>
          <button
            ref={buttonRef}
            type="button"
            aria-current={isSelected || undefined}
            className="study-dictionary group flex h-full min-h-[176px] w-full min-w-0 flex-col gap-3 rounded-[inherit] p-5 text-left sm:p-6"
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="study-accent flex items-center gap-2 text-base font-medium">
                {isSelected ? (
                  <GlassBadge className="!h-7 !w-24 !bg-[#1353ce] !text-sm text-white" speed={0.18}>
                    当前词库
                  </GlassBadge>
                ) : (
                  <>
                    <IconBook aria-hidden="true" />
                    选择词库
                  </>
                )}
              </span>
              <span className="study-go">
                <IconArrowRight aria-hidden="true" />
              </span>
            </span>
            <span role="heading" aria-level={3} className="w-full text-xl font-semibold leading-snug [overflow-wrap:anywhere] sm:text-2xl">
              {name}
            </span>
            {description && description !== name && (
              <span className="study-quiet w-full text-[15px] leading-6 [overflow-wrap:anywhere]">{description}</span>
            )}
            <span className="study-quiet mt-auto flex w-full flex-wrap items-center justify-between gap-1 pt-1 text-base tabular-nums">
              <span>
                {length} 词 · {chapterCount} 章
              </span>
              {completed > 0 && <span>已练 {completed} 章</span>}
            </span>
            {completed > 0 && <progress className="study-progress" aria-label="词库练习进度" value={completed} max={chapterCount} />}
          </button>
        </DialogTrigger>
      </GlassCard>
      <DialogContent className="study-overlay study-detail w-[calc(100vw-1.5rem)] max-w-3xl">
        <GlassCard {...overlayGlass} live className="study-card min-w-0">
          <DictDetail dictionary={dictionary} />
        </GlassCard>
      </DialogContent>
    </Dialog>
  )
}
