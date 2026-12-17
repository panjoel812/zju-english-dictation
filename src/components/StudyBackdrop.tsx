import clouds from '@/assets/pexels-eberhard-grossgasteiger-1287142.jpg'
import { studyBackgroundAtom } from '@/store'
import { useAtomValue } from 'jotai'

export default function StudyBackdrop() {
  const background = useAtomValue(studyBackgroundAtom)
  if (background !== 'clouds') return null
  return (
    <img
      className="study-clouds pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover"
      src={clouds}
      alt=""
      draggable={false}
    />
  )
}
