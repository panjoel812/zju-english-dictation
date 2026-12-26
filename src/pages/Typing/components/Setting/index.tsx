import { TypingContext, TypingStateActionType } from '../../store'
import DataSetting from './DataSetting'
import DictationSetting from './DictationSetting'
import ReleaseNotes from './ReleaseNotes'
import SoundSetting from './SoundSetting'
import StudySegment from '@/components/StudySegment'
import { GlassCard, GlassLens, overlayGlass } from '@/components/liquid-glass'
import ViewSetting from '@/pages/Typing/components/Setting/ViewSetting'
import { acknowledgeCurrentRelease, currentReleaseVersion, hasSeenCurrentRelease } from '@/resources/releases'
import { randomConfigAtom } from '@/store'
import { hasSeenPracticeGuide, shouldShowMotionHint, shouldShowQuizIntro } from '@/utils/practiceGuide'
import { Dialog, Tab, Transition } from '@headlessui/react'
import classNames from 'classnames'
import { useAtomValue } from 'jotai'
import { Fragment, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import IconEye from '~icons/heroicons/eye-solid'
import IconDatabaseCog from '~icons/tabler/database-cog'
import IconEar from '~icons/tabler/ear'
import IconLanguage from '~icons/tabler/language'
import IconSettings from '~icons/tabler/settings'
import IconX from '~icons/tabler/x'

const tabs = [
  { label: '默写设置', Icon: IconLanguage, Component: DictationSetting },
  { label: '发音音效', Icon: IconEar, Component: SoundSetting },
  { label: '显示设置', Icon: IconEye, Component: ViewSetting },
  { label: '数据管理', Icon: IconDatabaseCog, Component: DataSetting },
]

export default function Setting() {
  const random = useAtomValue(randomConfigAtom)
  const { state, dispatch } = useContext(TypingContext) ?? {}
  const [view, setView] = useState<'settings' | 'release' | null>(() =>
    !state?.isTyping && !shouldShowQuizIntro() && hasSeenPracticeGuide() && !shouldShowMotionHint() && !hasSeenCurrentRelease()
      ? 'release'
      : null,
  )
  const [fromSettings, setFromSettings] = useState(false)
  const [selectedTab, setSelectedTab] = useState(0)
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const isOpen = view !== null

  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)')
    const onChange = () => setCompact(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (isOpen && state?.isTyping) dispatch?.({ type: TypingStateActionType.SET_IS_TYPING, payload: false })
  }, [isOpen, state?.isTyping, dispatch])

  useEffect(() => {
    titleRef.current?.focus()
  }, [view])

  function closeModal() {
    if (view === 'release') {
      acknowledgeCurrentRelease()
      setView(fromSettings ? 'settings' : null)
    } else {
      setView(null)
    }
  }

  function openModal() {
    setSelectedTab(0)
    setFromSettings(false)
    setView('settings')
    if (dispatch) {
      dispatch({ type: TypingStateActionType.SET_IS_TYPING, payload: false })
    }
  }

  useEffect(() => {
    const showDisplaySettings = () => {
      setSelectedTab(tabs.findIndex((tab) => tab.Component === ViewSetting))
      setFromSettings(false)
      setView('settings')
    }
    window.addEventListener('zed-open-display-settings', showDisplaySettings)
    return () => window.removeEventListener('zed-open-display-settings', showDisplaySettings)
  }, [])

  useLayoutEffect(() => {
    if (!isOpen) return
    // The portal mounts after the opener; block background shortcuts until focus enters it.
    const containKeyboard = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('[role="dialog"]')) return
      event.preventDefault()
      event.stopPropagation()
      titleRef.current?.focus()
    }
    document.addEventListener('keydown', containKeyboard, true)
    document.addEventListener('keyup', containKeyboard, true)
    return () => {
      document.removeEventListener('keydown', containKeyboard, true)
      document.removeEventListener('keyup', containKeyboard, true)
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        data-guide="settings"
        onClick={openModal}
        className="toolbar-button"
        title="打开设置对话框"
        aria-label="打开设置对话框"
      >
        <IconSettings className="h-5 w-5" />
      </button>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="study-overlay fixed inset-0 z-50"
          onClose={closeModal}
          initialFocus={titleRef}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') event.stopPropagation()
          }}
          onKeyUp={(event) => event.stopPropagation()}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-3 text-center">
              <Transition.Child
                key={view}
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel
                  className={classNames(
                    'flex max-h-[calc(100dvh-24px)] w-full flex-col',
                    view === 'release' ? 'max-w-lg' : 'h-[min(40rem,calc(100dvh-24px))] max-w-3xl',
                  )}
                >
                  <GlassCard {...overlayGlass} live className="study-card flex min-h-0 flex-auto flex-col">
                    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-700 sm:px-6">
                      <Dialog.Title
                        ref={titleRef}
                        tabIndex={-1}
                        className="text-left text-xl font-semibold text-gray-700 outline-none dark:text-gray-100"
                      >
                        {view === 'release' ? `${currentReleaseVersion} 更新说明` : '设置'}
                      </Dialog.Title>
                      <button
                        type="button"
                        onClick={closeModal}
                        title={view === 'release' ? '关闭更新说明' : '关闭设置'}
                        aria-label={view === 'release' ? '关闭更新说明' : '关闭设置'}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <IconX />
                      </button>
                    </div>
                    {view === 'release' ? (
                      <ReleaseNotes onAcknowledge={closeModal} fromSettings={fromSettings} />
                    ) : (
                      <>
                        <Tab.Group as="div" selectedIndex={selectedTab} onChange={setSelectedTab} className="flex min-h-0 flex-1 flex-col">
                          <Tab.List aria-label="设置分类" className="study-tabs study-settings-tabs mx-3 mb-1 mt-3 shrink-0 sm:mx-6">
                            <GlassLens key={compact ? 'compact' : 'regular'} value={selectedTab} />
                            {tabs.map(({ label, Icon }, index) => (
                              <Tab key={label} className="study-segment">
                                <StudySegment active={index === selectedTab}>
                                  <Icon aria-hidden="true" className="hidden sm:block" />
                                  {label}
                                </StudySegment>
                              </Tab>
                            ))}
                          </Tab.List>
                          <Tab.Panels className="min-h-0 min-w-0 flex-1 overflow-hidden">
                            {tabs.map(({ label, Component }) => (
                              <Tab.Panel key={label} className="flex h-full min-w-0 overflow-hidden focus:outline-none">
                                <Component />
                              </Tab.Panel>
                            ))}
                          </Tab.Panels>
                        </Tab.Group>
                        <div className="flex shrink-0 items-center justify-between border-t border-gray-100 px-4 py-2 text-sm dark:border-gray-700 sm:px-6">
                          <span className="text-gray-500 dark:text-gray-400">v{currentReleaseVersion}</span>
                          <button
                            type="button"
                            className="rounded px-3 py-2 text-gray-500 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-gray-400 dark:hover:bg-gray-700"
                            onClick={() => {
                              setView(null)
                              dispatch?.({ type: TypingStateActionType.REPEAT_CHAPTER, shouldShuffle: random.isOpen })
                            }}
                          >
                            重新开始当前章节
                          </button>
                          <button
                            type="button"
                            className="rounded px-3 py-2 text-indigo-600 hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-indigo-300 dark:hover:bg-gray-700"
                            onClick={() => {
                              setFromSettings(true)
                              setView('release')
                            }}
                          >
                            本次更新
                          </button>
                        </div>
                      </>
                    )}
                  </GlassCard>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}
