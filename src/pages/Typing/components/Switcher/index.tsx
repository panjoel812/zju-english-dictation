import { TypingContext, TypingStateActionType } from '../../store'
import AnalysisButton from '../AnalysisButton'
import ErrorBookButton from '../ErrorBookButton'
import ExportDataButton from '../ExportDataButton'
import HandPositionIllustration from '../HandPositionIllustration'
import WordList from '../WordList'
import ThemeToggle from '@/components/ThemeToggle'
import Tooltip from '@/components/Tooltip'
import { QuizLink } from '@/pages/Quiz/QuizRoute'
import { effectiveWholeWordModeAtom, wordDictationConfigAtom } from '@/store'
import { CTRL } from '@/utils'
import { useAtom, useAtomValue } from 'jotai'
import { useContext } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import IconLanguage from '~icons/tabler/language'
import IconLanguageOff from '~icons/tabler/language-off'

export default function Switcher() {
  const [, setDictationConfig] = useAtom(wordDictationConfigAtom)
  const wholeWordMode = useAtomValue(effectiveWholeWordModeAtom)
  useHotkeys(
    'ctrl+v',
    () => setDictationConfig((old) => ({ ...old, isOpen: !old.isOpen, openBy: 'user' })),
    { enableOnFormTags: !wholeWordMode, preventDefault: true },
    [setDictationConfig],
  )
  const { state, dispatch } = useContext(TypingContext) ?? {}

  const changeTransVisibleState = () => {
    if (dispatch) {
      dispatch({ type: TypingStateActionType.TOGGLE_TRANS_VISIBLE })
    }
  }

  useHotkeys(
    'ctrl+shift+v',
    () => {
      changeTransVisibleState()
    },
    { enableOnFormTags: true, preventDefault: true },
    [],
  )

  return (
    <div className="study-tools" aria-label="练习工具">
      <Tooltip content="小测专题">
        <QuizLink />
      </Tooltip>
      <Tooltip content={`开关释义显示（${CTRL} + Shift + V）`}>
        <button
          data-guide="translation"
          className="toolbar-button"
          type="button"
          onClick={changeTransVisibleState}
          aria-label={`开关释义显示（${CTRL} + Shift + V）`}
          aria-pressed={state?.isTransVisible ?? false}
        >
          {state?.isTransVisible ? <IconLanguage /> : <IconLanguageOff />}
        </button>
      </Tooltip>
      <WordList />
      <Tooltip content="错题本">
        <ErrorBookButton />
      </Tooltip>
      <Tooltip content="查看数据统计">
        <AnalysisButton />
      </Tooltip>
      <Tooltip content="导出数据">
        <ExportDataButton />
      </Tooltip>
      <ThemeToggle />
      <Tooltip content="指法图示">
        <HandPositionIllustration />
      </Tooltip>
    </div>
  )
}
