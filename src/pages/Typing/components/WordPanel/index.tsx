import { TypingContext, TypingStateActionType } from '../../store'
import type { TypingState } from '../../store/type'
import PrevAndNextWord from '../PrevAndNextWord'
import Progress from '../Progress'
import Phonetic from './components/Phonetic'
import { focusMobileTypingInput } from './components/TextAreaHandler'
import Translation from './components/Translation'
import WordComponent from './components/Word'
import { useWordCardSpring } from './useWordCardSpring'
import { GlassCard } from '@/components/liquid-glass'
import { usePrefetchPronunciationSound } from '@/hooks/usePronunciation'
import {
  isReviewModeAtom,
  isShowPrevAndNextWordAtom,
  loopWordConfigAtom,
  phoneticConfigAtom,
  reviewModeInfoAtom,
  wordDictationConfigAtom,
} from '@/store'
import type { Word } from '@/typings'
import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

export default function WordPanel() {
  // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
  const { state, dispatch } = useContext(TypingContext)!
  const phoneticConfig = useAtomValue(phoneticConfigAtom)
  const dictationConfig = useAtomValue(wordDictationConfigAtom)
  const isShowPrevAndNextWord = useAtomValue(isShowPrevAndNextWordAtom)
  const [wordComponentKey, setWordComponentKey] = useState(0)
  const [isAnswerTranslationVisible, setIsAnswerTranslationVisible] = useState(false)
  const [currentWordExerciseCount, setCurrentWordExerciseCount] = useState(0)
  const { times: loopWordTimes } = useAtomValue(loopWordConfigAtom)
  const cardContent = useWordCardSpring(state.chapterData.index)
  const currentWord = state.chapterData.words[state.chapterData.index]
  const nextWord = state.chapterData.words[state.chapterData.index + 1] as Word | undefined

  const setReviewModeInfo = useSetAtom(reviewModeInfoAtom)
  const isReviewMode = useAtomValue(isReviewModeAtom)

  const prevIndex = useMemo(() => {
    const newIndex = state.chapterData.index - 1
    return newIndex < 0 ? 0 : newIndex
  }, [state.chapterData.index])
  const nextIndex = useMemo(() => {
    const newIndex = state.chapterData.index + 1
    return newIndex > state.chapterData.words.length - 1 ? state.chapterData.words.length - 1 : newIndex
  }, [state.chapterData.index, state.chapterData.words.length])

  usePrefetchPronunciationSound(nextWord?.name)

  const reloadCurrentWordComponent = useCallback(() => {
    setWordComponentKey((old) => old + 1)
  }, [])

  useEffect(() => {
    setIsAnswerTranslationVisible(false)
  }, [state.chapterData.index, wordComponentKey])

  const updateReviewRecord = useCallback(
    (state: TypingState) => {
      setReviewModeInfo((old) => ({
        ...old,
        reviewRecord: old.reviewRecord ? { ...old.reviewRecord, index: state.chapterData.index } : undefined,
      }))
    },
    [setReviewModeInfo],
  )

  const onFinish = useCallback(() => {
    if (state.chapterData.index < state.chapterData.words.length - 1 || currentWordExerciseCount < loopWordTimes - 1) {
      // 用户完成当前单词
      if (currentWordExerciseCount < loopWordTimes - 1) {
        setCurrentWordExerciseCount((old) => old + 1)
        dispatch({ type: TypingStateActionType.LOOP_CURRENT_WORD })
        reloadCurrentWordComponent()
      } else {
        setCurrentWordExerciseCount(0)
        if (isReviewMode) {
          dispatch({
            type: TypingStateActionType.NEXT_WORD,
            payload: {
              updateReviewRecord,
            },
          })
        } else {
          dispatch({ type: TypingStateActionType.NEXT_WORD })
        }
      }
    } else {
      // 用户完成当前章节
      dispatch({ type: TypingStateActionType.FINISH_CHAPTER })
      if (isReviewMode) {
        setReviewModeInfo((old) => ({ ...old, reviewRecord: old.reviewRecord ? { ...old.reviewRecord, isFinished: true } : undefined }))
      }
    }
  }, [
    state.chapterData.index,
    state.chapterData.words.length,
    currentWordExerciseCount,
    loopWordTimes,
    dispatch,
    reloadCurrentWordComponent,
    isReviewMode,
    updateReviewRecord,
    setReviewModeInfo,
  ])

  const onSkipWord = useCallback(
    (type: 'prev' | 'next') => {
      if (type === 'prev') {
        dispatch({ type: TypingStateActionType.SKIP_2_WORD_INDEX, newIndex: prevIndex })
      }

      if (type === 'next') {
        dispatch({ type: TypingStateActionType.SKIP_2_WORD_INDEX, newIndex: nextIndex })
      }
    },
    [dispatch, prevIndex, nextIndex],
  )

  useHotkeys(
    'Ctrl + Shift + ArrowLeft',
    (e) => {
      e.preventDefault()
      onSkipWord('prev')
    },
    { preventDefault: true, enableOnFormTags: true },
  )

  useHotkeys(
    'Ctrl + Shift + ArrowRight',
    (e) => {
      e.preventDefault()
      onSkipWord('next')
    },
    { preventDefault: true, enableOnFormTags: true },
  )
  const [isShowTranslation, setIsHoveringTranslation] = useState(false)

  const handleShowTranslation = useCallback((checked: boolean) => {
    setIsHoveringTranslation(checked)
  }, [])

  useHotkeys(
    'tab',
    () => {
      handleShowTranslation(true)
    },
    { enableOnFormTags: true, preventDefault: true },
    [],
  )

  useHotkeys(
    'tab',
    () => {
      handleShowTranslation(false)
    },
    { enableOnFormTags: true, keyup: true, preventDefault: true },
    [],
  )

  const shouldShowTranslation = useMemo(() => {
    return isShowTranslation || state.isTransVisible || isAnswerTranslationVisible
  }, [isAnswerTranslationVisible, isShowTranslation, state.isTransVisible])

  return (
    <GlassCard live className="study-card flex w-full flex-col justify-center">
      <div ref={cardContent} className="flex w-full shrink-0 flex-col items-center">
        <div
          data-glass-skip=""
          className="container flex min-h-[4rem] w-full shrink-0 justify-between gap-3 px-3 pt-4 max-sm:empty:min-h-[2rem] sm:min-h-[6rem] sm:px-12 sm:pt-10"
        >
          {isShowPrevAndNextWord && state.isTyping && (
            <>
              <PrevAndNextWord type="prev" />
              <PrevAndNextWord type="next" />
            </>
          )}
        </div>
        {/* Keep the answer and prompt out of other glass controls' backdrop snapshots. */}
        <div data-glass-skip="" className="container flex min-h-[260px] flex-grow flex-col items-center justify-center py-4">
          {currentWord && (
            <div className="relative flex w-full max-w-full flex-col items-center px-2">
              {!state.isTyping && (
                <button
                  type="button"
                  aria-label="开始默写"
                  onClick={() => {
                    focusMobileTypingInput()
                    dispatch({ type: TypingStateActionType.SET_IS_TYPING, payload: true })
                  }}
                  className="relative z-10 flex h-14 w-full max-w-4xl shrink-0 items-center justify-center"
                >
                  <span className="select-none text-center">{state.timerData.time ? '继续默写' : '开始默写'}</span>
                </button>
              )}
              <div className="relative w-full max-w-4xl sm:px-3">
                <WordComponent
                  word={currentWord}
                  onFinish={onFinish}
                  onAnswerComplete={() => setIsAnswerTranslationVisible(true)}
                  resetKey={wordComponentKey}
                >
                  {phoneticConfig.isOpen && !dictationConfig.isOpen && <Phonetic word={currentWord} />}
                  <Translation
                    trans={currentWord.trans.join('；')}
                    showTrans={shouldShowTranslation}
                    onMouseEnter={() => handleShowTranslation(true)}
                    onMouseLeave={() => handleShowTranslation(false)}
                  />
                </WordComponent>
              </div>
            </div>
          )}
        </div>
        <Progress className={`mb-10 mt-auto ${state.isTyping ? 'opacity-100' : 'opacity-0'}`} />
      </div>
    </GlassCard>
  )
}
