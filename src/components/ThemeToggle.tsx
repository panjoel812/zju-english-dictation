import Tooltip from '@/components/Tooltip'
import { isOpenDarkModeAtom } from '@/store'
import { useAtom } from 'jotai'
import IconMoon from '~icons/heroicons/moon-solid'
import IconSun from '~icons/heroicons/sun-solid'

export default function ThemeToggle() {
  const [isOpenDarkMode, setIsOpenDarkMode] = useAtom(isOpenDarkModeAtom)
  return (
    <Tooltip content="开关深色模式">
      <button
        data-guide="theme"
        className="toolbar-button"
        type="button"
        onClick={() => setIsOpenDarkMode((old) => !old)}
        aria-label="开关深色模式"
        aria-pressed={isOpenDarkMode}
      >
        {isOpenDarkMode ? <IconMoon className="icon" /> : <IconSun className="icon" />}
      </button>
    </Tooltip>
  )
}
