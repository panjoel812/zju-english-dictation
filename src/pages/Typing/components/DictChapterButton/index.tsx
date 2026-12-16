import Tooltip from '@/components/Tooltip'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { currentChapterAtom, currentDictInfoAtom, isReviewModeAtom } from '@/store'
import range from '@/utils/range'
import { useAtom, useAtomValue } from 'jotai'
import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'

export const DictChapterButton = () => {
  const currentDictInfo = useAtomValue(currentDictInfoAtom)
  const [currentChapter, setCurrentChapter] = useAtom(currentChapterAtom)
  const chapterCount = currentDictInfo.chapterCount
  const isReviewMode = useAtomValue(isReviewModeAtom)

  const options = useMemo(
    () => range(0, chapterCount, 1).map((index) => ({ value: String(index), label: `第 ${index + 1} 章` })),
    [chapterCount],
  )

  return (
    <>
      <Tooltip content="词典切换" className="min-w-0 max-w-full">
        <NavLink className="block break-words" to="/gallery">
          {currentDictInfo.name} {isReviewMode && '错题复习'}
        </NavLink>
      </Tooltip>
      {!isReviewMode && (
        <GlassSelect
          className="study-select study-chapter-select shrink-0"
          label="章节切换"
          tempo="quick"
          options={options}
          value={String(currentChapter)}
          onValueChange={(value) => {
            if (value !== null) setCurrentChapter(Number(value))
          }}
        />
      )}
    </>
  )
}
