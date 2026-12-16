import standTypingHandPosition from '@/assets/standard_typing_hand_position.png'
import { overlayGlass } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { TypingContext, TypingStateActionType } from '@/pages/Typing/store'
import { useContext, useState } from 'react'
import IconKeyboard from '~icons/ic/round-keyboard'
import IconX from '~icons/tabler/x'

export default function HandPositionIllustration() {
  const [isOpen, setIsOpen] = useState(false)
  const { dispatch } = useContext(TypingContext) ?? {}
  function openModal() {
    dispatch?.({ type: TypingStateActionType.SET_IS_TYPING, payload: false })
    setIsOpen(true)
  }
  return (
    <>
      <button type="button" data-guide="fingers" onClick={openModal} aria-label="指法图示" className="toolbar-button">
        <IconKeyboard className="icon" />
      </button>
      <GlassDialog open={isOpen} onOpenChange={setIsOpen}>
        <GlassDialogContent
          {...overlayGlass}
          className="study-overlay study-card study-hand"
          onKeyDown={(event) => {
            if (event.key !== 'Escape') event.stopPropagation()
          }}
          onKeyUp={(event) => event.stopPropagation()}
        >
          <div className="flex shrink-0 items-center justify-between gap-2">
            <GlassDialogTitle>推荐打字指法图示</GlassDialogTitle>
            <GlassDialogClose aria-label="关闭指法图示" className="!h-10 !w-10 !p-0">
              <IconX className="h-5 w-5" />
            </GlassDialogClose>
          </div>
          <div className="min-h-0 overflow-y-auto">
            <img className="block h-auto w-full rounded-xl" src={standTypingHandPosition} alt="标准键盘各手指负责的按键及手部位置" />
          </div>
        </GlassDialogContent>
      </GlassDialog>
    </>
  )
}
