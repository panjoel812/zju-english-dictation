import { TypingContext, TypingStateActionType } from '../../store'
import InfoBox from '../Speed/InfoBox'
import ConclusionBar from './ConclusionBar'
import WordChip from './WordChip'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import {
  currentChapterAtom,
  currentDictInfoAtom,
  isReviewModeAtom,
  randomConfigAtom,
  reviewModeInfoAtom,
  wordDictationConfigAtom,
} from '@/store'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useCallback, useContext, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import IconCircleCheck from '~icons/tabler/circle-check'
import IconX from '~icons/tabler/x'

const ResultScreen = () => {
  // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
  const { state, dispatch } = useContext(TypingContext)!

  const setWordDictationConfig = useSetAtom(wordDictationConfigAtom)
  const currentDictInfo = useAtomValue(currentDictInfoAtom)
  const [currentChapter, setCurrentChapter] = useAtom(currentChapterAtom)
  const randomConfig = useAtomValue(randomConfigAtom)
  const navigate = useNavigate()

  const setReviewModeInfo = useSetAtom(reviewModeInfoAtom)
  const isReviewMode = useAtomValue(isReviewModeAtom)

  useEffect(() => {
    // tick a zero timer to calc the stats
    dispatch({ type: TypingStateActionType.TICK_TIMER, addTime: 0 })
  }, [dispatch])

  const wrongWords = useMemo(() => {
    return state.chapterData.userInputLogs
      .filter((log) => log.wrongCount > 0)
      .map((log) => state.chapterData.words[log.index])
      .filter((word) => word !== undefined)
  }, [state.chapterData.userInputLogs, state.chapterData.words])

  const isLastChapter = useMemo(() => {
    return currentChapter >= currentDictInfo.chapterCount - 1
  }, [currentChapter, currentDictInfo])

  const timeString = useMemo(() => {
    const seconds = state.timerData.time
    const minutes = Math.floor(seconds / 60)
    const minuteString = minutes < 10 ? '0' + minutes : minutes + ''
    const restSeconds = seconds % 60
    const secondString = restSeconds < 10 ? '0' + restSeconds : restSeconds + ''
    return `${minuteString}:${secondString}`
  }, [state.timerData.time])

  const repeatButtonHandler = useCallback(() => {
    if (isReviewMode) {
      return
    }

    setWordDictationConfig((old) => {
      if (old.isOpen) {
        if (old.openBy === 'auto') {
          return { ...old, isOpen: false }
        }
      }
      return old
    })
    dispatch({ type: TypingStateActionType.REPEAT_CHAPTER, shouldShuffle: randomConfig.isOpen })
  }, [isReviewMode, setWordDictationConfig, dispatch, randomConfig.isOpen])

  const dictationButtonHandler = useCallback(() => {
    if (isReviewMode) {
      return
    }

    setWordDictationConfig((old) => ({ ...old, isOpen: true, openBy: 'auto' }))
    dispatch({ type: TypingStateActionType.REPEAT_CHAPTER, shouldShuffle: randomConfig.isOpen })
  }, [isReviewMode, setWordDictationConfig, dispatch, randomConfig.isOpen])

  const nextButtonHandler = useCallback(() => {
    if (isReviewMode) {
      return
    }

    setWordDictationConfig((old) => {
      if (old.isOpen) {
        if (old.openBy === 'auto') {
          return { ...old, isOpen: false }
        }
      }
      return old
    })
    if (!isLastChapter) {
      setCurrentChapter((old) => old + 1)
      dispatch({ type: TypingStateActionType.NEXT_CHAPTER })
    }
  }, [dispatch, isLastChapter, isReviewMode, setCurrentChapter, setWordDictationConfig])

  const exitButtonHandler = useCallback(() => {
    if (isReviewMode) {
      setCurrentChapter(0)
      setReviewModeInfo((old) => ({ ...old, isReviewMode: false }))
    } else {
      dispatch({ type: TypingStateActionType.REPEAT_CHAPTER, shouldShuffle: false })
    }
  }, [dispatch, isReviewMode, setCurrentChapter, setReviewModeInfo])

  const onNavigateToGallery = useCallback(() => {
    setCurrentChapter(0)
    setReviewModeInfo((old) => ({ ...old, isReviewMode: false }))
    navigate('/gallery')
  }, [navigate, setCurrentChapter, setReviewModeInfo])

  const { accuracy, wpm } = state.timerData
  const attempted = state.chapterData.userInputLogs.filter((log) => log.correctCount || log.wrongCount).length
  const hasNext = !isLastChapter && !isReviewMode

  return (
    <GlassDialog
      open
      closeOnOutsidePress={false}
      onOpenChange={(open, { returnValue }) => {
        if (open) return
        switch (returnValue) {
          case 'dictate':
            return dictationButtonHandler()
          case 'repeat':
            return repeatButtonHandler()
          case 'next':
            return nextButtonHandler()
          case 'gallery':
            return onNavigateToGallery()
          default:
            return exitButtonHandler()
        }
      }}
    >
      <GlassDialogContent
        className="study-card study-overlay study-result"
        initialFocus="content"
        dim={0.2}
        tint={0.56}
        blur={15}
        optics={{ frostMix: 1, refraction: 0.38, mirror: 0, light: 0.2, rimWidth: 0.65 }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') event.stopPropagation()
          // When tabbing, Enter and Space belong to the focused control.
          if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          if (event.repeat || isReviewMode) return
          if (event.key === ' ') repeatButtonHandler()
          else if (event.shiftKey) dictationButtonHandler()
          else if (hasNext) nextButtonHandler()
        }}
      >
        <div className="flex shrink-0 items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="study-accent mb-1 flex items-center gap-1.5 text-[15px] font-semibold">
              <IconCircleCheck className="h-5 w-5" aria-hidden="true" />
              {isReviewMode ? '错题复习完成' : `第 ${currentChapter + 1} 章 · 练习完成`}
            </p>
            <GlassDialogTitle className="result-title">{currentDictInfo.name}</GlassDialogTitle>
          </div>
          <GlassDialogClose aria-label="关闭练习结果" className="result-close">
            <IconX className="h-5 w-5" />
          </GlassDialogClose>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
          <div className="study-stats result-stats" role="group" aria-label="本章练习统计">
            <InfoBox info={accuracy} description="正确率" />
            <InfoBox info={timeString} description="章节耗时" />
            <InfoBox info={Number.isFinite(wpm) ? wpm : '—'} description="WPM" />
          </div>
          <ConclusionBar mistakeCount={wrongWords.length} attempted={attempted} total={state.chapterData.words.length} />
          {wrongWords.length > 0 && (
            <ul aria-label="错词回顾" className="result-words">
              {wrongWords.map((word) => (
                <WordChip key={word.index} word={word} />
              ))}
            </ul>
          )}
        </div>
        <GlassDialogFooter stack={false} className="result-actions">
          {isReviewMode ? (
            <GlassDialogClose value="gallery" variant="solid">
              练习其他章节
            </GlassDialogClose>
          ) : (
            <>
              <GlassDialogClose value="dictate" title="默写本章节（Shift + Enter）" aria-keyshortcuts="Shift+Enter">
                默写本章节
              </GlassDialogClose>
              <GlassDialogClose value="repeat" title="重复本章节（空格）" aria-keyshortcuts="Space" variant={hasNext ? 'quiet' : 'solid'}>
                重复本章节
              </GlassDialogClose>
              {hasNext && (
                <GlassDialogClose value="next" variant="solid" title="下一章节（Enter）" aria-keyshortcuts="Enter">
                  下一章节
                </GlassDialogClose>
              )}
            </>
          )}
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

export default ResultScreen
