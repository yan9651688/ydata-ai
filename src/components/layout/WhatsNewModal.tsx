import { useEffect } from 'react'
import { ArrowRight, Bell, Sparkles, X } from 'lucide-react'
import type { ChangelogEntry } from '../../types'
import { CHANGELOG_ENTRIES } from '../../data/changelogData'
import { PLATFORM_BRAND, PLATFORM_SUBTITLE } from '../../data/tracksRegistry'

interface WhatsNewModalProps {
  open: boolean
  onClose: () => void
  onSelectEntry: (entry: ChangelogEntry) => void
}

/**
 * 站内更新动态弹窗（What's New）
 * - 数据驱动：直接读取 CHANGELOG_ENTRIES
 * - 支持一键直达最新内容、Esc 关闭与已读持久化
 */
export function WhatsNewModal({ open, onClose, onSelectEntry }: WhatsNewModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="站内更新动态"
    >
      {/* 半透明遮罩 */}
      <div
        className="fixed inset-0 bg-[#2A3547]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* 弹窗主体 */}
      <div className="relative z-10 w-full max-w-[560px] rounded-2xl bg-white border border-[#EAEFF4] shadow-[0_24px_60px_rgba(42,53,71,0.22)] overflow-hidden animate-fade-up">
        {/* 顶栏 */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#ECF2FF]/90 via-white to-[#E6FFFA]/70 border-b border-[#EAEFF4] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#5D87FF] text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(93,135,255,0.3)]">
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-extrabold text-[#2A3547] truncate">
                  站内上新动态
                </h2>
                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#5D87FF] text-white shrink-0">
                  NEW
                </span>
              </div>
              <p className="text-[12px] text-[#5A6A85] truncate">
                {PLATFORM_BRAND} · {PLATFORM_SUBTITLE}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭更新弹窗"
            className="p-1.5 rounded-lg text-[#5A6A85] hover:bg-white/80 hover:text-[#2A3547] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 更新内容列表 */}
        <div className="p-5 sm:p-6 space-y-3.5 max-h-[65vh] overflow-y-auto sidebar-scroll">
          {CHANGELOG_ENTRIES.map((entry, idx) => (
            <div
              key={entry.id}
              className={`rounded-xl border p-4 transition-colors ${
                idx === 0
                  ? 'border-[#5D87FF]/35 bg-[#F8FAFF]'
                  : 'border-[#EAEFF4] bg-white hover:border-[#DFE5EF]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: entry.tagBg, color: entry.tagColor }}
                  >
                    {entry.tag}
                  </span>
                  {idx === 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5D87FF]">
                      <Sparkles className="w-3 h-3" />
                      本次最新
                    </span>
                  )}
                </div>
                <span className="text-[11.5px] font-mono text-[#7C8FAC] tabular-nums">
                  {entry.date}
                </span>
              </div>

              <h3 className="text-[14.5px] font-bold text-[#2A3547] leading-snug">
                {entry.title}
              </h3>
              <p className="text-[12.5px] text-[#5A6A85] mt-1.5 leading-relaxed">
                {entry.summary}
              </p>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5D87FF] hover:text-[#4570EA] cursor-pointer"
                >
                  {entry.ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 底栏 */}
        <div className="px-6 py-3.5 bg-[#FAFBFD] border-t border-[#EAEFF4] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] text-[#7C8FAC]">
            新教程上线时会自动提醒一次，随时可点顶栏「更新动态」回看
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[8px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[13px] font-semibold shadow-[0_4px_12px_rgba(93,135,255,0.26)] transition-colors cursor-pointer"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  )
}
