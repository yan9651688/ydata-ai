import { ArrowRight, BookOpen, Layers, Rocket } from 'lucide-react'
import type { ChangelogEntry, SectionId } from '../../types'
import {
  getLiveTracks,
  PLATFORM_BRAND,
  PLATFORM_SUBTITLE,
  PLATFORM_TAGLINE,
} from '../../data/tracksRegistry'

interface PlatformHubViewProps {
  quickstartCompletedCount: number
  onEnterPstack: (section?: SectionId) => void
  onEnterReading: (opts?: {
    year?: '全部' | '2026' | '2025' | '2024' | '2023' | '2022' | '经典'
    category?: '全部' | '财商' | '情商' | '智商' | '收藏'
  }) => void
  onSelectChangelogEntry: (entry: ChangelogEntry) => void
  onOpenWhatsNew: () => void
  onOpenWeChat: () => void
}

/**
 * YDATA AI 总站首页（保持原有 Modernize 视觉皮肤不变，仅做极致文案与信息密度瘦身）
 * - 首屏 3 秒扫清：1 句定位 + 两大已上线板块直达
 * - 移除重复的右侧更新快报、未上线路线图占位大卡与重复底部作者名片（均已在顶栏/底栏保留入口）
 */
export function PlatformHubView({
  quickstartCompletedCount,
  onEnterPstack,
  onEnterReading,
}: PlatformHubViewProps) {
  const liveTracks = getLiveTracks()

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. 极简首屏 Hero（保留原浅蓝渐变卡片皮肤，去掉右侧重复快报与多余段落） */}
      <section className="modernize-card px-6 py-8 sm:px-10 sm:py-10 bg-gradient-to-br from-[#ECF2FF]/80 via-white to-[#E6FFFA]/65 border border-[#5D87FF]/15">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#5D87FF]/20 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#13DEB9]" />
            <span className="text-[12px] font-extrabold text-[#5D87FF] tracking-wide">
              {PLATFORM_BRAND}
            </span>
            <span className="text-[#CBD5E1]">·</span>
            <span className="text-[12px] font-semibold text-[#2A3547]">{PLATFORM_SUBTITLE}</span>
          </div>

          <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#2A3547] leading-[1.22] tracking-tight">
            把 AI 编程与实战思考，
            <span className="text-[#5D87FF]">拆成人话</span>
          </h1>

          <p className="text-[15px] text-[#5A6A85] leading-relaxed">{PLATFORM_TAGLINE}。</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onEnterPstack('overview')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[14px] font-semibold shadow-[0_8px_18px_rgba(93,135,255,0.28)] transition-all cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              pstack 施工手册
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onEnterReading()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#E6F4FF] text-[#1677FF] border border-[#91CAFF] text-[14px] font-semibold transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              高赞长文研读
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. 两大已上线板块（2 列并排，每卡仅留标题 + 1 句说明 + 清晰入口，零冗长堆砌） */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {liveTracks.map((track) => {
          const isReading = track.id === 'reading'
          return (
            <div
              key={track.id}
              className="modernize-card modernize-card-hover p-6 border border-[#EAEFF4] flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                  >
                    {isReading ? <BookOpen className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                  </div>
                  <span
                    className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                  >
                    {track.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-[20px] font-extrabold text-[#2A3547]">{track.title}</h2>
                  <p className="text-[14px] text-[#5A6A85] mt-1.5 leading-relaxed">
                    {track.tagline}
                  </p>
                </div>
              </div>

              {isReading ? (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EAEFF4]">
                  <button
                    type="button"
                    onClick={() => onEnterReading()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#1677FF] hover:bg-[#4096FF] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    开始研读
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterReading({ year: '2026' })}
                    className="text-[13px] font-semibold text-[#5A6A85] hover:text-[#1677FF] transition-colors cursor-pointer"
                  >
                    2026 最新精选 →
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EAEFF4]">
                  <button
                    type="button"
                    onClick={() => onEnterPstack('overview')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    打开手册
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterPstack('quickstart')}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#027A74] hover:text-[#02B3A9] transition-colors cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    5 分钟实操 ({quickstartCompletedCount}/5)
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
