import DictionaryGroup from './CategoryDicts'
import DictTagSwitcher from './DictTagSwitcher'
import { LanguageTabSwitcher } from './LanguageTabSwitcher'
import UploadDictionaryPlaceholder from './UploadDictionaryPlaceholder'
import Header from '@/components/Header'
import Layout from '@/components/Layout'
import ThemeToggle from '@/components/ThemeToggle'
import { GlassButton } from '@/components/liquid-glass'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { dictionaries } from '@/resources/dictionary'
import minorLanguages from '@/resources/minorLanguages.json'
import { currentDictInfoAtom } from '@/store'
import type { Dictionary, LanguageCategoryType } from '@/typings'
import { useAtomValue } from 'jotai'
import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { useNavigate } from 'react-router-dom'
import type { Updater } from 'use-immer'
import { useImmer } from 'use-immer'

export type GalleryState = {
  currentLanguageTab: LanguageCategoryType
}

const initialGalleryState: GalleryState = {
  currentLanguageTab: 'en',
}

export const GalleryContext = createContext<{
  state: GalleryState
  setState: Updater<GalleryState>
} | null>(null)

const categories = [
  { name: '浙江大学英语III', includes: (dict: Dictionary) => dict.id.startsWith('zju-english-3-') },
  { name: '浙江大学英语IV', includes: (dict: Dictionary) => dict.id.startsWith('zju-english-4-') },
  { name: 'Book1', includes: (dict: Dictionary) => dict.id.startsWith('zju-english-book1-') },
  { name: '浙大新文科英语', includes: (dict: Dictionary) => dict.id.startsWith('zju-liberal-arts-') },
  { name: '浙大新工科英语', includes: (dict: Dictionary) => dict.id.startsWith('zju-english-engineering-') },
  { name: '四六级', includes: (dict: Dictionary) => ['cet4', 'cet6'].includes(dict.id) },
  { name: '雅思托福', includes: (dict: Dictionary) => ['ielts', 'toefl'].includes(dict.id) },
  ...Array.from(new Set(minorLanguages.map((dict) => dict.courseBook))).map((name) => ({
    name,
    includes: (dict: Dictionary) => dict.courseBook === name,
  })),
]

export default function GalleryPage() {
  const [galleryState, setGalleryState] = useImmer<GalleryState>(initialGalleryState)
  const navigate = useNavigate()
  const currentDictInfo = useAtomValue(currentDictInfoAtom)
  const [currentCategory, setCurrentCategory] = useState(
    () => categories.find((category) => category.includes(currentDictInfo))?.name ?? categories[0].name,
  )

  const dictionaryGroups = useMemo(() => {
    const currentLanguageCategoryDicts = dictionaries.filter((dict) => dict.languageCategory === galleryState.currentLanguageTab)
    return categories
      .map((category) => ({ name: category.name, dictionaries: currentLanguageCategoryDicts.filter(category.includes) }))
      .filter((category) => category.dictionaries.length > 0)
  }, [galleryState.currentLanguageTab])
  const activeCategory = dictionaryGroups.some((group) => group.name === currentCategory) ? currentCategory : dictionaryGroups[0]?.name

  const onBack = useCallback(() => {
    navigate('/')
  }, [navigate])

  useHotkeys('esc', () => {
    if (!document.querySelector('[role="dialog"]')) onBack()
  })

  useEffect(() => {
    if (currentDictInfo) {
      setGalleryState((state) => {
        state.currentLanguageTab = currentDictInfo.languageCategory
      })
      setCurrentCategory(categories.find((category) => category.includes(currentDictInfo))?.name ?? categories[0].name)
    }
  }, [currentDictInfo, setGalleryState])

  return (
    <Layout study>
      <GalleryContext.Provider value={{ state: galleryState, setState: setGalleryState }}>
        <Header
          actions={
            <GlassButton material="tinted" type="button" className="study-button study-primary" onClick={onBack}>
              返回练习
            </GlassButton>
          }
        >
          <h2 className="study-gallery-title mr-auto whitespace-nowrap px-1 text-lg font-semibold max-[359px]:sr-only sm:px-3 sm:text-xl">
            词库
          </h2>
          <UploadDictionaryPlaceholder />
          <ThemeToggle />
        </Header>
        <div className="study-gallery mx-auto w-full min-w-0 max-w-6xl px-3 pb-10 pt-3 sm:px-8 sm:pt-8">
          <div className="mb-5">
            <LanguageTabSwitcher />
          </div>
          <Tabs value={activeCategory} onValueChange={setCurrentCategory} className="w-full min-w-0">
            <DictTagSwitcher label="词库分类" tagList={dictionaryGroups.map((group) => group.name)} currentTag={activeCategory} />
            {dictionaryGroups.map((group) => (
              <TabsContent key={group.name} value={group.name} className="mt-4 min-w-0">
                <DictionaryGroup dictionaries={group.dictionaries} />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </GalleryContext.Provider>
    </Layout>
  )
}
