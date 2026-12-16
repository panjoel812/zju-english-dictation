import { TypingContext, TypingStateActionType } from '../../store'
import { focusMobileTypingInput } from '../WordPanel/components/TextAreaHandler'
import { GlassButton } from '@/components/liquid-glass'
import { effectiveWholeWordModeAtom } from '@/store'
import { useAtomValue } from 'jotai'
import { useCallback, useContext } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

export default function StartButton({ isLoading }: { isLoading: boolean }) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const { state, dispatch } = useContext(TypingContext)!
  const wholeWordMode = useAtomValue(effectiveWholeWordModeAtom)

  const onToggleIsTyping = useCallback(() => {
    if (isLoading) return
    if (!state.isTyping) focusMobileTypingInput()
    dispatch({ type: TypingStateActionType.SET_IS_TYPING, payload: !state.isTyping })
  }, [isLoading, dispatch, state.isTyping])

  useHotkeys(
    'enter',
    onToggleIsTyping,
    {
      enableOnFormTags: !wholeWordMode,
      enabled: !wholeWordMode || !state.isTyping,
      ignoreEventWhen: (event) =>
        event.target instanceof Element && !!event.target.closest('header a, header button, [role="combobox"], [role="listbox"]'),
      preventDefault: true,
    },
    [onToggleIsTyping],
  )

  return (
    <GlassButton
      material="tinted"
      type="button"
      data-guide="start"
      onClick={onToggleIsTyping}
      aria-label={state.isTyping ? '暂停' : '开始'}
      disabled={isLoading}
      className={`study-button ${state.isTyping ? 'study-secondary' : 'study-primary'}`}
    >
      {state.isTyping ? '暂停' : '开始'}
    </GlassButton>
  )
}
