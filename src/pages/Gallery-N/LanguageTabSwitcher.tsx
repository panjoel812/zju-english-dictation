import { GalleryContext } from '.'
import type { LanguageCategoryType } from '@/typings'
import { RadioGroup } from '@headlessui/react'
import { useCallback, useContext } from 'react'

export type LanguageTabOption = {
  id: LanguageCategoryType
  name: string
  flag: string
}

const options: LanguageTabOption[] = [
  { id: 'en', name: '英语', flag: '🇬🇧' },
  { id: 'de', name: '德语', flag: '🇩🇪' },
  { id: 'es', name: '西班牙语', flag: '🇪🇸' },
  { id: 'fr', name: '法语', flag: '🇫🇷' },
  { id: 'ja', name: '日语', flag: '🇯🇵' },
  { id: 'ko', name: '韩语', flag: '🇰🇷' },
  { id: 'ru', name: '俄语', flag: '🇷🇺' },
]

export function LanguageTabSwitcher() {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const { state, setState } = useContext(GalleryContext)!

  const onChangeTab = useCallback(
    (tab: string) => {
      setState((draft) => {
        draft.currentLanguageTab = tab as LanguageCategoryType
      })
    },
    [setState],
  )

  return (
    <RadioGroup value={state.currentLanguageTab} onChange={onChangeTab} aria-label="语言" className="min-w-0">
      <div className="flex flex-wrap items-center gap-1 sm:gap-2">
        {options.map((option) => (
          <RadioGroup.Option
            key={option.id}
            value={option.id}
            aria-label={option.name}
            className="study-language cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <div className="flex h-10 items-center gap-1 px-2 sm:h-11 sm:gap-2 sm:px-4">
              <span aria-hidden="true" className="text-lg sm:text-xl">
                {option.flag}
              </span>
              <span className="whitespace-nowrap text-[15px] font-semibold sm:text-lg">{option.name}</span>
            </div>
          </RadioGroup.Option>
        ))}
      </div>
    </RadioGroup>
  )
}
