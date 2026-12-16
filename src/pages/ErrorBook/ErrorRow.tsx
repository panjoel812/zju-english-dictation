import { LoadingWordUI } from './LoadingWordUI'
import useGetWord from './hooks/useGetWord'
import { currentRowDetailAtom } from './store'
import type { groupedWordRecords } from './type'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { idDictionaryMap } from '@/resources/dictionary'
import { recordErrorBookAction } from '@/utils'
import { useSetAtom } from 'jotai'
import type { FC } from 'react'
import { useCallback } from 'react'
import DeleteIcon from '~icons/weui/delete-filled'

type IErrorRowProps = {
  record: groupedWordRecords
  onDelete: () => void
}

const ErrorRow: FC<IErrorRowProps> = ({ record, onDelete }) => {
  const setCurrentRowDetail = useSetAtom(currentRowDetailAtom)
  const dictInfo = idDictionaryMap[record.dict]
  const { word, isLoading, hasError } = useGetWord(record.word, dictInfo)

  const onClick = useCallback(() => {
    setCurrentRowDetail(record)
    recordErrorBookAction('detail')
  }, [record, setCurrentRowDetail])

  return (
    <li className="study-error-grid relative cursor-pointer py-3 [overflow-wrap:anywhere] hover:bg-blue-400/10" onClick={onClick}>
      <button type="button" className="min-w-0 text-left text-lg font-semibold after:absolute after:inset-0">
        {record.word}
      </button>
      <div className="min-w-0 max-md:col-span-3 max-md:row-start-2">
        {word ? word.trans.join('；') : <LoadingWordUI isLoading={isLoading} hasError={hasError} />}
      </div>
      <span className="tabular-nums max-md:col-start-2 max-md:row-start-1 max-md:text-right md:pl-6">
        {record.wrongCount}
        <span className="md:hidden"> 次</span>
      </span>
      <span className="study-quiet text-sm max-md:col-span-3 max-md:row-start-3">{dictInfo?.name}</span>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={'删除记录：' + record.word}
              className="study-quiet relative grid h-10 w-10 place-items-center justify-self-end rounded-full hover:bg-red-400/10 max-md:col-start-3 max-md:row-start-1"
              onClick={(event) => {
                event.stopPropagation()
                onDelete()
              }}
            >
              <DeleteIcon />
            </button>
          </TooltipTrigger>
          <TooltipContent>删除记录</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </li>
  )
}

export default ErrorRow
