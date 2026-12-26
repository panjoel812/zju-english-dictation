import atomForConfig from './atomForConfig'
import { reviewInfoAtom } from './reviewInfoAtom'
import { DISMISS_START_CARD_DATE_KEY, defaultFontSizeConfig } from '@/constants'
import { idDictionaryMap } from '@/resources/dictionary'
import { correctSoundResources, keySoundResources, wrongSoundResources } from '@/resources/soundResource'
import type { Dictionary, LoopWordTimesOption, PhoneticType, PronunciationType, WordDictationOpenBy, WordDictationType } from '@/typings'
import type { ReviewRecord } from '@/utils/db/record'
import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

const DEFAULT_DICTIONARY_ID = 'zju-english-3-unit-1-reading-1'

export const currentDictIdAtom = atomWithStorage('currentDict-zju-english3', DEFAULT_DICTIONARY_ID)
export const currentDictInfoAtom = atom<Dictionary>((get) => {
  const id = get(currentDictIdAtom)
  let dict = idDictionaryMap[id]
  // 如果 dict 不存在，则返回默认的浙大英语III词典。
  if (!dict) {
    dict = idDictionaryMap[DEFAULT_DICTIONARY_ID]
  }
  return dict
})

export const currentChapterAtom = atomWithStorage('currentChapter', 0)

export const loopWordConfigAtom = atomForConfig<{ times: LoopWordTimesOption }>('loopWordConfig', {
  times: 1,
})

export const keySoundsConfigAtom = atomForConfig('keySoundsConfig', {
  isOpen: true,
  isOpenClickSound: true,
  volume: 1,
  resource: keySoundResources[0],
})

export const hintSoundsConfigAtom = atomForConfig('hintSoundsConfig', {
  isOpen: true,
  volume: 1,
  isOpenWrongSound: true,
  isOpenCorrectSound: true,
  wrongResource: wrongSoundResources[0],
  correctResource: correctSoundResources[0],
})

export const pronunciationConfigAtom = atomForConfig('pronunciation', {
  isOpen: true,
  volume: 1,
  type: 'us' as PronunciationType,
  name: '美音',
  isLoop: false,
  isTransRead: false,
  transVolume: 1,
  rate: 1,
})

export const fontSizeConfigAtom = atomForConfig('fontsize', defaultFontSizeConfig)

export const pronunciationIsOpenAtom = atom((get) => get(pronunciationConfigAtom).isOpen)

export const pronunciationIsTransReadAtom = atom((get) => get(pronunciationConfigAtom).isTransRead)

export const randomConfigAtom = atomForConfig('randomConfig', {
  isOpen: false,
})

export const isShowPrevAndNextWordAtom = atomWithStorage('isShowPrevAndNextWord', true)

export const isIgnoreCaseAtom = atomWithStorage('isIgnoreCase', true)

export const isShowAnswerOnHoverAtom = atomWithStorage('isShowAnswerOnHover', true)

export const isTextSelectableAtom = atomWithStorage('isTextSelectable', false)

export const reviewModeInfoAtom = reviewInfoAtom({
  isReviewMode: false,
  reviewRecord: undefined as ReviewRecord | undefined,
})
export const isReviewModeAtom = atom((get) => get(reviewModeInfoAtom).isReviewMode)

export const phoneticConfigAtom = atomForConfig('phoneticConfig', {
  isOpen: true,
  type: 'us' as PhoneticType,
})

export const studyBackgroundAtom = atomWithStorage<'gray' | 'clouds'>('zed-study-background', 'gray')

// Read the saved choice before the first glass layer mounts. This version of
// atomWithStorage otherwise waits until after the initial render.
const motionKey = 'zed-reduce-motion'
function initialMotionSetting() {
  try {
    return localStorage.getItem(motionKey) === 'true'
  } catch {
    return false
  }
}
export const reduceMotionAtom = atomWithStorage(motionKey, initialMotionSetting())
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const systemReducedMotionAtom = atom(motionQuery.matches)
systemReducedMotionAtom.onMount = (set) => {
  const sync = () => set(motionQuery.matches)
  sync()
  motionQuery.addEventListener('change', sync)
  return () => motionQuery.removeEventListener('change', sync)
}
export const motionOffAtom = atom((get) => get(reduceMotionAtom) || get(systemReducedMotionAtom))

export const isOpenDarkModeAtom = atomWithStorage('isOpenDarkModeAtom', window.matchMedia('(prefers-color-scheme: dark)').matches)

export const isShowSkipAtom = atom(false)

export const isInDevModeAtom = atom(false)

export const wordDictationConfigAtom = atomForConfig('wordDictationConfig-v2', {
  isOpen: true,
  type: 'hideAll' as WordDictationType,
  // 'auto' is a one-off review mode that resets after a chapter.
  openBy: 'user' as WordDictationOpenBy,
})

export const hideWordLengthAtom = atomWithStorage('hideWordLength', true)

export const showFirstLetterAtom = atomWithStorage('showFirstLetter', false)

export const wholeWordModeAtom = atomWithStorage('wholeWordMode', true)
export const effectiveWholeWordModeAtom = atom((get) => get(wholeWordModeAtom) || Boolean(get(currentDictInfoAtom).speechLang))

export const dismissStartCardDateAtom = atomWithStorage<Date | null>(DISMISS_START_CARD_DATE_KEY, null)

// Enhanced version promotion popup state
export const hasSeenEnhancedPromotionAtom = atomWithStorage('hasSeenEnhancedPromotion', false)

// for dev test
//   dismissStartCardDateAtom = atom<Date | null>(new Date())
