import style from './Word/index.module.css'
import { TypingContext, TypingStateActionType } from '@/pages/Typing/store'
import { currentDictInfoAtom, fontSizeConfigAtom } from '@/store'
import classNames from 'classnames'
import { useAtomValue } from 'jotai'
import type { CSSProperties, ReactNode } from 'react'
import { useContext, useEffect, useRef, useState } from 'react'
import IconCheck from '~icons/tabler/check'

function promptWidthInEm(prompt: string) {
  return Array.from(prompt).reduce((width, character) => {
    const codePoint = character.codePointAt(0) ?? 0
    const isFullWidth =
      (codePoint >= 0x1100 && codePoint <= 0x115f) ||
      (codePoint >= 0x2329 && codePoint <= 0x232a) ||
      (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
      (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
      (codePoint >= 0xfe10 && codePoint <= 0xfe6f) ||
      (codePoint >= 0xff00 && codePoint <= 0xff60)
    return width + (isFullWidth ? 1 : 0.6)
  }, 0)
}

export default function WholeWordInput({
  value,
  onChange,
  onSubmit,
  isFinished,
  hasWrong,
  prompt,
  displayWord,
  pronunciation,
  revealedAnswer,
  hiddenLineFontSize,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isFinished: boolean
  hasWrong: boolean
  prompt?: string
  displayWord: string
  pronunciation?: ReactNode
  revealedAnswer?: string
  hiddenLineFontSize?: number
}) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const { state, dispatch } = useContext(TypingContext)!
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const isComposing = useRef(false)
  const fontSizeConfig = useAtomValue(fontSizeConfigAtom)
  const dictionary = useAtomValue(currentDictInfoAtom)
  const [showSpecialKeys, setShowSpecialKeys] = useState(false)
  const isLengthHidden = prompt === undefined
  const AnswerField = isLengthHidden ? 'input' : 'textarea'
  const hiddenLineStyle = hiddenLineFontSize ? ({ fontSize: `${hiddenLineFontSize}px`, lineHeight: '1.25' } as CSSProperties) : undefined

  useEffect(() => {
    inputRef.current?.setAttribute('enterkeyhint', 'done')
  }, [isLengthHidden])

  useEffect(() => {
    if (!state.isTyping) inputRef.current?.blur()
  }, [state.isTyping])

  return (
    <form
      className="relative w-full min-w-0"
      onSubmit={(event) => {
        event.preventDefault()
        if (!isComposing.current) onSubmit()
      }}
    >
      <div
        data-guide="practice"
        className={classNames('relative mx-auto max-w-full font-mono', isLengthHidden ? 'w-full max-w-sm' : style.letter)}
        style={
          isLengthHidden
            ? undefined
            : ({
                // A masked underscore is narrower than the kana it replaces.
                // Include the two 4px inline paddings plus one pixel for high font-size rounding.
                width: `calc(${Math.max(promptWidthInEm(displayWord), 0.6)}em + 10px)`,
                '--word-font-size': `${fontSizeConfig.foreignFont}px`,
              } as CSSProperties)
        }
      >
        <div
          aria-label={isLengthHidden ? '单词长度已隐藏' : '字母格输入区'}
          className={classNames('relative min-h-[56px]', isLengthHidden && 'min-w-0 overflow-hidden')}
          style={isLengthHidden ? undefined : { minHeight: 'max(56px, calc(1.5em + 16px))' }}
        >
          <AnswerField
            type={isLengthHidden ? 'text' : undefined}
            rows={isLengthHidden ? undefined : 1}
            ref={(element: HTMLInputElement | HTMLTextAreaElement | null) => {
              inputRef.current = element
            }}
            id="typing-mobile-input"
            value={value}
            onChange={(event) => onChange(event.target.value.replace(/[\r\n]/g, ''))}
            onCompositionStart={() => (isComposing.current = true)}
            onCompositionEnd={() => (isComposing.current = false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.stopPropagation()
                if (isComposing.current || event.nativeEvent.isComposing || event.keyCode === 229) return
                event.preventDefault()
                if (!event.repeat) onSubmit()
              }
            }}
            onFocus={() => {
              if (!state.isTyping) dispatch({ type: TypingStateActionType.SET_IS_TYPING, payload: true })
            }}
            readOnly={isFinished || revealedAnswer !== undefined}
            aria-label={dictionary.speechLang ? '单词默写输入' : '英文默写输入'}
            aria-invalid={hasWrong}
            aria-describedby={hasWrong ? 'word-answer-status' : undefined}
            inputMode="text"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            style={revealedAnswer !== undefined ? { ...hiddenLineStyle, color: 'transparent', caretColor: 'transparent' } : hiddenLineStyle}
            className={classNames(
              'absolute inset-0 z-20 block h-full w-full min-w-0 rounded-none border-0 bg-transparent px-1 py-2 font-mono leading-normal shadow-none outline-none focus:ring-0',
              isLengthHidden
                ? 'overflow-hidden border-b-2 border-gray-400 text-center text-2xl focus:border-indigo-500 dark:border-gray-500 sm:text-3xl'
                : `${style.letter} resize-none overflow-hidden whitespace-pre-wrap break-all text-left`,
              hasWrong
                ? 'text-red-600 dark:text-red-400'
                : isFinished
                ? 'text-green-600 dark:text-green-400'
                : 'text-gray-700 dark:text-gray-200',
            )}
          />
          {!isLengthHidden && revealedAnswer === undefined && (
            <span
              aria-hidden="true"
              className="pointer-events-none relative block px-1 py-2 leading-normal text-gray-600 dark:text-gray-200"
            >
              <span className="block whitespace-pre-wrap break-all">
                {(value + prompt.slice(value.length)).split('').map((letter, index) => (
                  <span
                    key={index}
                    className={classNames(
                      'relative',
                      letter === '_' &&
                        'text-transparent after:absolute after:bottom-0 after:left-[9%] after:right-[9%] after:border-b-[0.08em] after:border-gray-600 dark:after:border-gray-200',
                    )}
                    style={{
                      visibility: index < value.length ? 'hidden' : undefined,
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
            </span>
          )}
          {revealedAnswer !== undefined && (
            <span
              aria-hidden="true"
              className={classNames(
                'pointer-events-none relative z-20 flex min-h-[56px] items-center justify-center break-all px-1 py-2 text-center font-mono text-base leading-5 sm:text-xl sm:leading-6',
                isLengthHidden && 'min-w-0 max-w-full overflow-hidden',
                isFinished ? 'text-green-600 dark:text-green-400' : 'text-gray-700 dark:text-gray-200',
              )}
              style={hiddenLineStyle}
            >
              {revealedAnswer}
            </span>
          )}
        </div>
        {pronunciation && <div className="absolute left-full top-2 ml-2 h-10 w-10">{pronunciation}</div>}
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="submit"
          aria-label="提交答案"
          title="提交答案"
          disabled={!state.isTyping || !value.trim() || isFinished || hasWrong}
          onPointerDown={(event) => {
            // Keep the mobile keyboard open while tapping Submit.
            if (event.button === 0) event.preventDefault()
          }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-xl text-indigo-500 hover:bg-indigo-50 disabled:opacity-40 dark:hover:bg-gray-800"
        >
          <IconCheck aria-hidden="true" />
        </button>
      </div>
      <p id="word-answer-status" role="status" className="min-h-[24px] pt-1 text-center text-sm text-red-600 dark:text-red-400">
        {hasWrong ? '拼写不正确，请修改后重试' : ''}
      </p>
      {dictionary.speechLang && (
        <div className="mx-auto flex max-w-md flex-col items-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400">
          {dictionary.specialKeys?.length ? (
            <>
              <button
                type="button"
                aria-expanded={showSpecialKeys}
                onClick={() => setShowSpecialKeys((open) => !open)}
                className="rounded-lg px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-gray-800 dark:hover:text-indigo-300"
              >
                特殊字符
              </button>
              {showSpecialKeys && (
                <div className="flex flex-wrap justify-center gap-1" aria-label="特殊字符键盘">
                  {dictionary.specialKeys.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      disabled={!state.isTyping || isFinished}
                      onPointerDown={(event) => event.preventDefault()}
                      onClick={() => {
                        const input = inputRef.current
                        const start = input?.selectionStart ?? value.length
                        const end = input?.selectionEnd ?? start
                        onChange(value.slice(0, start) + letter + value.slice(end))
                        input?.focus()
                        requestAnimationFrame(() => input?.setSelectionRange(start + letter.length, start + letter.length))
                      }}
                      className="min-h-[36px] min-w-[36px] rounded-lg border border-gray-200 bg-white px-2 text-base text-gray-700 hover:border-indigo-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="px-2 leading-5">{dictionary.inputHint}</p>
          )}
        </div>
      )}
    </form>
  )
}
