import { VolumeHighIcon, VolumeMediumIcon } from '@/components/WordPronunciationIcon/VolumeIcon'
import usePronunciationSound from '@/hooks/usePronunciation'
import type { WordWithIndex } from '@/typings'

export default function WordChip({ word }: { word: WordWithIndex }) {
  const { play, stop, isPlaying } = usePronunciationSound(word.speech ?? word.name, false)
  const Icon = isPlaying ? VolumeHighIcon : VolumeMediumIcon
  return (
    <li>
      <button
        type="button"
        aria-label={`朗读 ${word.name}`}
        className="flex w-full items-center gap-3 rounded-2xl py-2.5 text-left focus-visible:!outline-offset-[-2px]"
        onClick={() => {
          stop()
          play()
        }}
      >
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <span className="block select-text text-lg font-semibold leading-6">{word.name}</span>
          <span className="study-quiet mt-0.5 block text-[15px] leading-5">{word.trans.join('；')}</span>
        </span>
        <span className="study-replay h-10 w-10" aria-hidden="true">
          <Icon className="h-6 w-6" />
        </span>
      </button>
    </li>
  )
}
