import { Download, Layers, Menu, Search, Sparkles, Compass, Zap } from 'lucide-react'
import type { PlatformScope, PrimaryNavId, TrackId } from '../../types'

interface TopHeaderProps {
  scope: PlatformScope
  activeTrackId?: TrackId
  activeNav: PrimaryNavId
  totalGithubSkills: number
  onGoHub: () => void
  onEnterTrack: (trackId: TrackId) => void
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
}

/**
 * 技能工坊二级轻量子导航条（紧贴全站 76px 统一顶栏下方，无重复品牌 Logo，杜绝双顶栏叠罗汉）
 */
export function TopHeader({
  scope,
  activeTrackId,
  totalGithubSkills,
  onGoHub,
  onEnterTrack,
  onOpenMobileMenu,
  onOpenSearch,
}: TopHeaderProps) {
  const isHub = scope === 'hub'
  const isGithub = scope === 'track' && activeTrackId === 'github-skills'
  const isCompare = scope === 'track' && activeTrackId === 'compare'
  const isPstack = scope === 'track' && activeTrackId === 'pstack'

  return (
    <div className="sticky top-[68px] lg:top-[76px] z-20 bg-[#f7f8ff]/90 backdrop-blur-md border-b border-[#e4e7f6]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 h-[52px] flex items-center justify-between gap-3">
        {/* 左侧：移动端 pstack 侧栏开关 + 三段式工坊频道切换 */}
        <div className="flex items-center gap-2 min-w-0 overflow-x-auto no-scrollbar">
          {isPstack && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="打开 pstack 目录"
              className="lg:hidden p-1.5 rounded-lg text-[#151633] hover:bg-[#e9efff] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="inline-flex items-center p-1 rounded-full bg-white/95 border border-[#e4e7f6] shadow-[0_2px_8px_-4px_rgba(21,22,51,0.12)] shrink-0">
            <button
              type="button"
              onClick={onGoHub}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                isHub
                  ? 'bg-[#151633] text-white'
                  : 'text-[#4c506b] hover:text-[#151633]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              工坊总览
            </button>

            <button
              type="button"
              onClick={() => onEnterTrack('github-skills')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                isGithub
                  ? 'bg-[#3354f4] text-white'
                  : 'text-[#4c506b] hover:text-[#3354f4]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              GitHub 热门技能
              <span
                className={`text-[10.5px] px-1.5 py-0.2 rounded-full tabular-nums ${
                  isGithub ? 'bg-white/20 text-white' : 'bg-[#ece8ff] text-[#4b39c6]'
                }`}
              >
                {totalGithubSkills}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onEnterTrack('compare')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                isCompare
                  ? 'bg-[#0f7b4b] text-white'
                  : 'text-[#4c506b] hover:text-[#0f7b4b]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              模型试驾台
            </button>

            <button
              type="button"
              onClick={() => onEnterTrack('pstack')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-bold transition-all cursor-pointer ${
                isPstack
                  ? 'bg-[#4b39c6] text-white'
                  : 'text-[#4c506b] hover:text-[#4b39c6]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              pstack 施工手册
            </button>
          </div>
        </div>

        {/* 右侧：全局搜索 + 桌面助手直达 */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#e4e7f6] hover:border-[#b7c8ff] text-[12.5px] text-[#4c506b] hover:text-[#151633] transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#3354f4]" />
            <span className="hidden sm:inline">搜索技能 / 流程</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10.5px] font-mono bg-[#f5f6fe] text-[#686d8a] rounded border border-[#e4e7f6]">
              ⌘K
            </kbd>
          </button>

          <a
            href="/helper/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ece8ff] hover:bg-[#ded7ff] text-[#4b39c6] text-[12.5px] font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            一键接通本地工具
          </a>
        </div>
      </div>
    </div>
  )
}
