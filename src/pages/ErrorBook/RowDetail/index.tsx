/* eslint-disable react/prop-types */
import { LoadingWordUI } from '../LoadingWordUI'
import useGetWord from '../hooks/useGetWord'
import { currentRowDetailAtom } from '../store'
import type { groupedWordRecords } from '../type'
import DataTag from './DataTag'
import RowPagination from './RowPagination'
import type { WordPronunciationIconRef } from '@/components/WordPronunciationIcon'
import { WordPronunciationIcon } from '@/components/WordPronunciationIcon'
import { GlassCard, overlayGlass } from '@/components/liquid-glass'
import Phonetic from '@/pages/Typing/components/WordPanel/components/Phonetic'
import { idDictionaryMap } from '@/resources/dictionary'
import { Dialog } from '@headlessui/react'
import { useSetAtom } from 'jotai'
import { useCallback, useMemo, useRef } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import HashtagIcon from '~icons/heroicons/chart-pie-20-solid'
import CheckCircle from '~icons/heroicons/check-circle-20-solid'
import ClockIcon from '~icons/heroicons/clock-20-solid'
import XCircle from '~icons/heroicons/x-circle-20-solid'
import IconX from '~icons/tabler/x'

type RowDetailProps = {
  currentRowDetail: groupedWordRecords
  allRecords: groupedWordRecords[]
}

const RowDetail: React.FC<RowDetailProps> = ({ currentRowDetail, allRecords }) => {
  const setCurrentRowDetail = useSetAtom(currentRowDetailAtom)

  const dictInfo = idDictionaryMap[currentRowDetail.dict]
  const { word, isLoading, hasError } = useGetWord(currentRowDetail.word, dictInfo)
  const wordPronunciationIconRef = useRef<WordPronunciationIconRef>(null)

  const rowDetailData: RowDetailData = useMemo(() => {
    const time =
      currentRowDetail.records.length > 0
        ? currentRowDetail.records.reduce((acc, cur) => acc + cur.totalTime, 0) / currentRowDetail.records.length
        : 0
    const timeStr = (time / 1000).toFixed(2)
    const correctCount = currentRowDetail.records.length
    const wrongCount = currentRowDetail.wrongCount
    const sumCount = correctCount + wrongCount
    return { time: timeStr, sumCount, correctCount, wrongCount }
  }, [currentRowDetail.records, currentRowDetail.wrongCount])

  const onClose = useCallback(() => {
    setCurrentRowDetail(null)
  }, [setCurrentRowDetail])

  useHotkeys(
    'ctrl+j',
    () => {
      wordPronunciationIconRef.current?.play()
    },
    { enableOnFormTags: true, preventDefault: true },
    [],
  )

  return (
    <Dialog open onClose={onClose} className="study-overlay fixed inset-0 z-50">
      {/* Keep the dimmer outside the card's ancestors so the glass reads the page theme. */}
      <div aria-hidden="true" className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm dark:bg-black/40" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-3">
          <Dialog.Panel className="w-full min-w-0 max-w-md">
            <GlassCard {...overlayGlass} className="study-card relative flex select-text flex-col items-center px-4 pb-4 pt-14 sm:px-7">
              <button
                type="button"
                className="study-quiet absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full hover:bg-blue-400/10"
                aria-label="关闭错题详情"
                onClick={onClose}
              >
                <IconX className="h-6 w-6" />
              </button>
              <Dialog.Title className="w-full text-center text-[clamp(28px,8vw,42px)] font-semibold leading-tight tracking-tight [overflow-wrap:anywhere]">
                {currentRowDetail.word}
              </Dialog.Title>
              {word ? (
                <>
                  <div className="mt-3 flex max-w-full items-center gap-2 [overflow-wrap:anywhere] [&>div:empty]:hidden">
                    <Phonetic word={word} />
                    <WordPronunciationIcon
                      lang={dictInfo.language}
                      word={word}
                      className="study-replay h-10 w-10"
                      iconClassName="h-6 w-6"
                      ref={wordPronunciationIconRef}
                    />
                  </div>
                  <Dialog.Description className="mt-3 w-full text-center text-lg leading-relaxed [overflow-wrap:anywhere]">
                    {word.trans.join('；')}
                  </Dialog.Description>
                </>
              ) : (
                <LoadingWordUI isLoading={isLoading} hasError={hasError} />
              )}
              <div className="my-6 grid w-full grid-cols-2 gap-3">
                <DataTag icon={ClockIcon} name="平均用时" data={rowDetailData.time + ' 秒'} />
                <DataTag icon={HashtagIcon} name="练习次数" data={rowDetailData.sumCount} />
                <DataTag icon={CheckCircle} name="正确次数" data={rowDetailData.correctCount} />
                <DataTag icon={XCircle} name="错误次数" data={rowDetailData.wrongCount} />
              </div>
              <RowPagination allRecords={allRecords} />
            </GlassCard>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  )
}

type RowDetailData = {
  time: string
  sumCount: number
  correctCount: number
  wrongCount: number
}

export default RowDetail
