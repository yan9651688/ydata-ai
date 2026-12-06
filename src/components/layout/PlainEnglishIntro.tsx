import { ArrowRight, Sparkles } from 'lucide-react'

interface PlainEnglishIntroProps {
  image?: string
  badge?: string
  headline: string
  plainText?: string
  onGoQuickstart?: () => void
}

/**
 * 超薄单行大白话导读条（砍掉大横幅占屏，让交互架构图稳居首屏中央）
 */
export function PlainEnglishIntro({ headline, onGoQuickstart }: PlainEnglishIntroProps) {
  return (
    <div className="rounded-xl bg-[#ECF2FF]/70 border border-[#5D87FF]/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
      <div className="flex items-center gap-2 text-[#2A3547] font-medium min-w-0">
        <Sparkles className="w-4 h-4 text-[#5D87FF] shrink-0" />
        <span className="truncate sm:whitespace-normal">{headline}</span>
      </div>
      {onGoQuickstart && (
        <button
          type="button"
          onClick={onGoQuickstart}
          className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#5D87FF] hover:text-[#4570EA] shrink-0 cursor-pointer"
        >
          5 分钟实操
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
