import { TypingContext, TypingStateActionType } from '../../store'
import WordCard from './WordCard'
import Drawer from '@/components/Drawer'
import Tooltip from '@/components/Tooltip'
import { currentChapterAtom, currentDictInfoAtom, isReviewModeAtom } from '@/store'
import { Dialog } from '@headlessui/react'
import { useAtomValue } from 'jotai'
import { useContext, useRef, useState } from 'react'
import ListIcon from '~icons/tabler/list'
import IconSearch from '~icons/tabler/search'
import IconX from '~icons/tabler/x'

export default function WordList() {
  // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
  const { state, dispatch } = useContext(TypingContext)!

  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const term = query.trim().toLowerCase()
  const dictionary = useAtomValue(currentDictInfoAtom)
  const chapter = useAtomValue(currentChapterAtom)
  const reviewing = useAtomValue(isReviewModeAtom)

  function closeModal() {
    setIsOpen(false)
  }

  function openModal() {
    setQuery('')
    setIsOpen(true)
    dispatch({ type: TypingStateActionType.SET_IS_TYPING, payload: false })
  }

  function selectWord(index: number) {
    dispatch({ type: TypingStateActionType.SKIP_2_WORD_INDEX, newIndex: index })
    setIsOpen(false)
  }

  return (
    <>
      <Tooltip content="单词列表">
        <button type="button" data-guide="word-list" aria-label="单词列表" onClick={openModal} className="toolbar-button">
          <ListIcon className="icon" />
        </button>
      </Tooltip>

      <Drawer open={isOpen} onClose={closeModal}>
        <div className="study-surface study-word-list flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title as="h3" className="min-w-0 break-words text-xl font-semibold leading-snug [text-wrap:balance] sm:text-[22px]">
                {dictionary.name.replace(/(Unit|Reading) (\d+)/g, '$1\u00a0$2')}{' '}
                <span className="study-accent inline-block whitespace-nowrap text-lg">
                  {reviewing ? '错题复习' : '第 ' + (chapter + 1) + ' 章'}
                </span>
              </Dialog.Title>
              <button
                type="button"
                aria-label="关闭单词列表"
                onClick={closeModal}
                className="study-quiet -mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-blue-100 dark:hover:bg-slate-700"
              >
                <IconX aria-hidden="true" className="h-6 w-6" />
              </button>
            </div>
            <Dialog.Description className="study-quiet mt-2 text-[15px] leading-6 sm:text-base">
              点词条从该词开始，点右侧喇叭听发音。
            </Dialog.Description>
            <div className="study-search mt-3 flex h-10 items-center gap-2 rounded-full border pl-4 pr-1">
              <IconSearch aria-hidden="true" className="study-quiet shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="查找单词或中文释义"
                aria-label="查找本章单词"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base focus:ring-0 dark:placeholder:text-slate-300"
              />
              {query && (
                <button
                  type="button"
                  aria-label="清空搜索"
                  onClick={() => {
                    setQuery('')
                    searchRef.current?.focus()
                  }}
                  className="study-quiet grid h-8 w-8 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <IconX aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <ul className="study-rows min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-b-[inherit] p-3 sm:p-5">
            {state.chapterData.words?.map((word, index) => {
              if (term && ![word.name, word.notation, ...word.trans].some((text) => text?.toLowerCase().includes(term))) return null
              return (
                <WordCard
                  word={word}
                  key={`${word.name}_${index}`}
                  index={index}
                  isActive={state.chapterData.index === index}
                  onSelect={() => selectWord(index)}
                />
              )
            })}
            {term && <li className="study-quiet hidden py-8 text-center only:block">本章没有匹配的词条</li>}
          </ul>
        </div>
      </Drawer>
    </>
  )
}
