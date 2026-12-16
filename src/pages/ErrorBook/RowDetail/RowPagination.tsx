import { currentRowDetailAtom } from '../store'
import type { groupedWordRecords } from '../type'
import { useAtom } from 'jotai'
import type { FC } from 'react'
import { useMemo } from 'react'
import { useCallback } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import NextIcon from '~icons/ooui/next-ltr'
import PrevIcon from '~icons/ooui/next-rtl'

type IRowPaginationProps = {
  allRecords: groupedWordRecords[]
}

export const ITEM_PER_PAGE = 20

const RowPagination: FC<IRowPaginationProps> = ({ allRecords }) => {
  const [currentRowDetail, setCurrentRowDetail] = useAtom(currentRowDetailAtom)
  const currentIndex = useMemo(() => {
    if (!currentRowDetail) return -1
    return allRecords.findIndex((record) => record.word === currentRowDetail.word && record.dict === currentRowDetail.dict)
  }, [currentRowDetail, allRecords])

  const nextRowDetail = useCallback(() => {
    if (!currentRowDetail) return

    const index = currentIndex
    if (index === -1) return
    const nextIndex = index + 1
    if (nextIndex >= allRecords.length) return
    setCurrentRowDetail(allRecords[nextIndex])
  }, [currentRowDetail, currentIndex, allRecords, setCurrentRowDetail])

  const prevRowDetail = useCallback(() => {
    if (!currentRowDetail) return

    const index = currentIndex
    if (index === -1) return
    const prevIndex = index - 1
    if (prevIndex < 0) return
    setCurrentRowDetail(allRecords[prevIndex])
  }, [currentRowDetail, currentIndex, setCurrentRowDetail, allRecords])

  useHotkeys(
    'left',
    (e) => {
      prevRowDetail()
      e.stopPropagation()
    },
    {
      preventDefault: true,
    },
  )

  useHotkeys(
    'right',
    (e) => {
      nextRowDetail()
      e.stopPropagation()
    },
    {
      preventDefault: true,
    },
  )

  const buttonClass = 'study-accent grid h-10 w-10 place-items-center rounded-full enabled:hover:bg-blue-400/10 disabled:opacity-40'
  return (
    <div className="flex select-none items-center gap-3">
      <button type="button" aria-label="上一个错词" className={buttonClass} disabled={currentIndex <= 0} onClick={prevRowDetail}>
        <PrevIcon />
      </button>
      <span aria-live="polite" className="text-base font-medium tabular-nums">
        {currentIndex + 1} / {allRecords.length}
      </span>
      <button
        type="button"
        aria-label="下一个错词"
        className={buttonClass}
        disabled={currentIndex >= allRecords.length - 1}
        onClick={nextRowDetail}
      >
        <NextIcon />
      </button>
    </div>
  )
}

export default RowPagination
