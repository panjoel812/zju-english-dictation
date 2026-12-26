import { SettingRange, SettingSwitch } from './SettingRow'
import styles from './index.module.css'
import clouds from '@/assets/pexels-eberhard-grossgasteiger-1287142.jpg'
import { GlassActionButton } from '@/components/liquid-glass'
import { defaultFontSizeConfig } from '@/constants'
import {
  fontSizeConfigAtom,
  isShowPrevAndNextWordAtom,
  isTextSelectableAtom,
  phoneticConfigAtom,
  reduceMotionAtom,
  studyBackgroundAtom,
} from '@/store'
import { useAtom } from 'jotai'

export default function ViewSetting() {
  const [background, setBackground] = useAtom(studyBackgroundAtom)
  const [font, setFont] = useAtom(fontSizeConfigAtom)
  const [phonetic, setPhonetic] = useAtom(phoneticConfigAtom)
  const [neighbors, setNeighbors] = useAtom(isShowPrevAndNextWordAtom)
  const [selectable, setSelectable] = useAtom(isTextSelectableAtom)
  const [reduceMotion, setReduceMotion] = useAtom(reduceMotionAtom)
  return (
    <div className={styles.settingsContent}>
      <SettingSwitch
        title="关闭页面动效"
        description="电脑或手机运行卡顿时可开启，减少卡片弹动和页面过渡。发音和练习记录不受影响。"
        checked={reduceMotion}
        onChange={setReduceMotion}
        staticControl
      />
      <fieldset className="border-b border-gray-100 pb-4 pt-3 dark:border-gray-700">
        <legend className="pt-3 text-[15px] font-medium">页面背景</legend>
        <div className="grid grid-cols-2 gap-3">
          {(['gray', 'clouds'] as const).map((value) => (
            <label
              key={value}
              className="flex min-w-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-2xl border border-gray-400/25 p-1.5 text-sm font-medium has-[:checked]:border-blue-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-400 sm:gap-2 sm:p-2"
            >
              <span
                aria-hidden="true"
                className="h-10 w-8 shrink-0 rounded-xl bg-[#ececee] bg-cover bg-center dark:bg-[#091728] sm:h-12 sm:w-20"
                style={value === 'clouds' ? { backgroundImage: 'url(' + clouds + ')' } : undefined}
              />
              {value === 'gray' ? '默认灰' : '云霞'}
              <input
                type="radio"
                name="study-background"
                className="ml-auto shrink-0 text-blue-600"
                value={value}
                checked={background === value}
                onChange={() => setBackground(value)}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <SettingSwitch
        title="显示音标"
        description="默写模式下自动隐藏；关闭默写后按此设置显示，音标随发音口音切换。"
        checked={phonetic.isOpen}
        onChange={(isOpen) => setPhonetic((old) => ({ ...old, isOpen }))}
      />
      <SettingSwitch title="显示相邻单词" description="练习时显示上一词和下一词。" checked={neighbors} onChange={setNeighbors} />
      <SettingSwitch title="允许选择文本" checked={selectable} onChange={setSelectable} />
      <SettingRange
        title="单词字号"
        value={font.foreignFont}
        min={20}
        max={96}
        step={4}
        unit="px"
        onChange={(foreignFont) => setFont((old) => ({ ...old, foreignFont }))}
      />
      <SettingRange
        title="中文字号"
        value={font.translateFont}
        min={14}
        max={60}
        step={2}
        unit="px"
        onChange={(translateFont) => setFont((old) => ({ ...old, translateFont }))}
      />
      <GlassActionButton
        className="my-4 bg-[#1550c7] text-white"
        material="tinted"
        onAction={() => setFont({ ...defaultFontSizeConfig })}
        successLabel="已重置 ✓"
        resetAfter={1400}
      >
        重置字体设置
      </GlassActionButton>
    </div>
  )
}
