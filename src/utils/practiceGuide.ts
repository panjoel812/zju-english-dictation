export const practiceGuideStorageKey = 'zju-practice-guide-seen-v1'
const quizIntroKey = 'zju-quiz-intro-seen-v1'
const motionHintKey = 'zed-motion-hint-seen-v1'
const seenInThisPage = new Set<string>()

function hasSeen(key: string) {
  if (seenInThisPage.has(key)) return true
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      if (window[storage].getItem(key) === 'true') return true
    } catch {
      // Keep the guide usable when browser storage is unavailable.
    }
  }
  return false
}

function acknowledge(key: string) {
  seenInThisPage.add(key)
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[storage].setItem(key, 'true')
    } catch {
      // Dismiss for this page even if saving is blocked.
    }
  }
}

export const hasSeenPracticeGuide = () => hasSeen(practiceGuideStorageKey)
export const acknowledgePracticeGuide = () => acknowledge(practiceGuideStorageKey)
export const shouldShowQuizIntro = () => !hasSeen(quizIntroKey)
export const acknowledgeQuizIntro = () => acknowledge(quizIntroKey)
export const shouldShowMotionHint = () => !hasSeen(motionHintKey)
export const acknowledgeMotionHint = () => acknowledge(motionHintKey)
