import { useDeleteWordRecord } from '../../../utils/db'
import Chapter from '../Chapter'
import { ErrorTable } from '../ErrorTable'
import { getRowsFromErrorWordData } from '../ErrorTable/columns'
import { ReviewDetail } from '../ReviewDetail'
import useErrorWordData from '../hooks/useErrorWords'
import StudySegment from '@/components/StudySegment'
import { GlassLens } from '@/components/liquid-glass'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { currentChapterAtom, currentDictIdAtom, reviewModeInfoAtom } from '@/store'
import type { Dictionary } from '@/typings'
import range from '@/utils/range'
import { useAtom, useSetAtom } from 'jotai'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

enum Tab {
  Chapters = 'chapters',
  Errors = 'errors',
  Review = 'review',
}

export default function DictDetail({ dictionary: dict }: { dictionary: Dictionary }) {
  const [currentChapter, setCurrentChapter] = useAtom(currentChapterAtom)
  const [currentDictId, setCurrentDictId] = useAtom(currentDictIdAtom)
  const [curTab, setCurTab] = useState<string>(Tab.Chapters)
  const setReviewModeInfo = useSetAtom(reviewModeInfoAtom)
  const navigate = useNavigate()
  const { deleteWordRecord } = useDeleteWordRecord()
  const [reload, setReload] = useState(false)

  const chapter = useMemo(() => (dict.id === currentDictId ? currentChapter : -1), [currentChapter, currentDictId, dict.id])
  const { errorWordData, isLoading, error } = useErrorWordData(dict, reload)

  const tableData = useMemo(() => {
    return getRowsFromErrorWordData(errorWordData)
  }, [errorWordData])

  const onDelete = useCallback(
    async (word: string) => {
      await deleteWordRecord(word, dict.id)
      setReload((old) => !old)
    },
    [deleteWordRecord, dict.id],
  )

  const onChangeChapter = useCallback(
    (index: number) => {
      setCurrentDictId(dict.id)
      setCurrentChapter(index)
      setReviewModeInfo((old) => ({ ...old, isReviewMode: false }))
      navigate('/')
    },
    [dict.id, navigate, setCurrentChapter, setCurrentDictId, setReviewModeInfo],
  )

  const hasErrors = errorWordData.length > 0
  return (
    <div className="study-detail-panel flex min-w-0 flex-col rounded-[inherit]">
      <div className="shrink-0 px-5 pb-3 pt-5 sm:px-8 sm:pt-7">
        <DialogTitle asChild>
          <h3 className="break-words pr-11 text-xl font-semibold leading-snug [text-wrap:balance] sm:text-2xl">{dict.name}</h3>
        </DialogTitle>
        <DialogDescription asChild>
          <p className="study-quiet mt-2 text-base leading-6">
            {dict.length} 词 · {dict.chapterCount} 章
          </p>
        </DialogDescription>
      </div>
      <div className="study-detail-body min-h-0 overflow-y-auto overscroll-contain rounded-b-[inherit] px-5 pb-5 sm:px-8 sm:pb-8">
        {dict.description && dict.description !== dict.name && <p className="study-quiet mt-1 break-words text-base">{dict.description}</p>}
        <Tabs className="mt-2 min-w-0" value={hasErrors ? curTab : Tab.Chapters} onValueChange={setCurTab}>
          {hasErrors ? (
            <TabsList aria-label="词库详情" className="study-tabs w-full">
              <GlassLens value={curTab} />
              {[
                [Tab.Chapters, '章节选择'],
                [Tab.Errors, '查看错题'],
                [Tab.Review, '错题回顾'],
              ].map(([value, label]) => (
                <TabsTrigger key={value} className="study-segment" value={value}>
                  <StudySegment active={curTab === value}>{label}</StudySegment>
                </TabsTrigger>
              ))}
            </TabsList>
          ) : (
            <h4 className="text-lg font-semibold">选择章节</h4>
          )}
          <TabsContent value={Tab.Chapters} className="mt-3">
            <div className="study-chapters grid gap-3" data-glass-skip="">
              {range(0, dict.chapterCount, 1).map((index) => (
                <Chapter key={index} index={index} checked={chapter === index} dictID={dict.id} onChange={onChangeChapter} />
              ))}
            </div>
          </TabsContent>
          <TabsContent value={Tab.Errors} className="min-w-0 overflow-x-auto">
            <ErrorTable data={tableData} isLoading={isLoading} error={error} onDelete={onDelete} />
          </TabsContent>
          <TabsContent value={Tab.Review} className="min-w-0 overflow-x-auto">
            <ReviewDetail errorData={errorWordData} dict={dict} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
