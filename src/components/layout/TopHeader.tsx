import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Github,
  Home,
  Layers,
  Menu,
  MessageCircle,
  Search,
} from 'lucide-react'
import type { PlatformScope, PrimaryNavId, TrackId } from '../../types'
import { AUTHOR_GITHUB_HANDLE, AUTHOR_GITHUB_URL } from '../../data/pstackData'
import {
  getTrackById,
  PLATFORM_BRAND,
  PLATFORM_SUBTITLE,
  TRACKS_REGISTRY,
} from '../../data/tracksRegistry'

const NAV_TITLES: Record<PrimaryNavId, string> = {
  overview: '快速看懂',
  quickstart: '5 分钟跟着做',
  mechanism: '干活原理图解',
  playbooks: '需求匹配流程',
  reference: '技能与规矩速查',
  toolkit: '选模型与写提问',
}

interface TopHeaderProps {
  scope: PlatformScope
  activeTrackId?: TrackId
  activeNav: PrimaryNavId
  hasUnreadUpdates: boolean
  onGoHub: () => void
  onEnterTrack: (trackId: TrackId) => void
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
  onOpenWhatsNew: () => void
  onOpenWeChat: () => void
}

/**
 * 极简 64px 吸顶顶栏（支持总站模式与专题内双态切换，内嵌全局专题切换器与更新动态入口）
 */
export function TopHeader({
  scope,
  activeTrackId,
  activeNav,
  hasUnreadUpdates,
  onGoHub,
  onEnterTrack,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenWhatsNew,
  onOpenWeChat,
}: TopHeaderProps) {
  const [copied, setCopied] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const switcherRef = useRef<HTMLDivElement>(null)

  const currentTrack = activeTrackId ? getTrackById(activeTrackId) : undefined

  useEffect(() => {
    if (!switcherOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [switcherOpen])

  const handleCopyInstall = () => {
    navigator.clipboard?.writeText('/add-plugin pstack')
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <header className="sticky top-0 z-20 h-[64px] bg-white/95 backdrop-blur-md border-b border-[#EAEFF4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* 左侧：总站品牌 / 专题切换器 + 当前页面标题 */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {scope === 'track' && activeTrackId === 'pstack' && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="打开菜单"
            className="lg:hidden p-2 rounded-lg text-[#2A3547] hover:bg-[#F2F6FA] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {scope === 'hub' ? (
          <button
            type="button"
            onClick={onGoHub}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5D87FF] to-[#49BEFF] flex items-center justify-center shadow-[0_6px_14px_rgba(93,135,255,0.28)] shrink-0">
              <Activity className="w-5 h-5 text-white stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15.5px] font-extrabold text-[#2A3547] tracking-tight leading-tight truncate">
                {PLATFORM_BRAND}
              </div>
              <div className="text-[11px] text-[#7C8FAC] font-medium truncate">
                {PLATFORM_SUBTITLE}
              </div>
            </div>
          </button>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            {/* 全局专题下拉切换器 */}
            <div ref={switcherRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] border border-[#DFE5EF] bg-[#F8FAFC] hover:bg-[#ECF2FF]/70 hover:border-[#5D87FF]/45 text-[12.5px] font-bold text-[#2A3547] transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#5D87FF]" />
                <span>{currentTrack?.title ?? 'pstack 施工手册'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#7C8FAC] transition-transform ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {switcherOpen && (
                <div className="absolute left-0 mt-2 w-[270px] rounded-xl bg-white border border-[#EAEFF4] shadow-[0_16px_40px_rgba(42,53,71,0.14)] p-2 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setSwitcherOpen(false)
                      onGoHub()
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-bold text-[#2A3547] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF] transition-colors cursor-pointer"
                  >
                    <Home className="w-4 h-4 text-[#5D87FF]" />
                    <span>{PLATFORM_BRAND} 专题广场（总站）</span>
                  </button>

                  <div className="my-1.5 border-t border-[#EAEFF4]" />
                  <div className="px-3 py-1 text-[11px] font-bold text-[#7C8FAC]">全部学习板块</div>

                  <div className="space-y-0.5">
                    {TRACKS_REGISTRY.map((t) => {
                      const isLive = t.status === 'live'
                      const isCurrent = t.id === activeTrackId
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={!isLive}
                          onClick={() => {
                            if (!isLive) return
                            setSwitcherOpen(false)
                            onEnterTrack(t.id)
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                            isCurrent
                              ? 'bg-[#ECF2FF] text-[#5D87FF] font-bold'
                              : isLive
                                ? 'text-[#2A3547] hover:bg-[#F6F9FC] font-medium cursor-pointer'
                                : 'text-[#94A3B8] cursor-not-allowed'
                          }`}
                        >
                          <span className="text-[12.5px] truncate">{t.title}</span>
                          {isLive ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E6FFFA] text-[#027A74] shrink-0">
                              已上线
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F2F6FA] text-[#7C8FAC] shrink-0">
                              <Clock className="w-2.5 h-2.5" />
                              筹备中
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <span className="hidden sm:inline text-[#CBD5E1]">/</span>
            <h1 className="hidden sm:block text-[16px] font-bold text-[#2A3547] truncate">
              {activeTrackId === 'reading' ? '2022~2026 精选' : NAV_TITLES[activeNav]}
            </h1>
          </div>
        )}
      </div>

      {/* 右侧：搜索 + 更新动态（小红点）+ 快捷安装（仅 pstack 板块）+ 微信 + GitHub */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-[8px] border border-[#DFE5EF] bg-[#F8FAFC] hover:bg-[#ECF2FF]/60 hover:border-[#5D87FF]/50 text-[12.5px] text-[#5A6A85] transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4 text-[#5D87FF]" />
          <span className="hidden sm:inline">搜索</span>
          <kbd className="hidden md:inline-block text-[10.5px] font-mono bg-white border border-[#DFE5EF] rounded px-1.5 py-0.5 text-[#7C8FAC]">
            ⌘K
          </kbd>
        </button>

        {/* 更新动态按钮（带未读小红点） */}
        <button
          type="button"
          onClick={onOpenWhatsNew}
          title="查看站内更新动态"
          className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[8px] border border-[#DFE5EF] bg-white hover:bg-[#ECF2FF]/60 hover:border-[#5D87FF]/50 text-[12.5px] font-semibold text-[#2A3547] transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4 text-[#5D87FF]" />
          <span className="hidden md:inline">更新动态</span>
          {hasUnreadUpdates && (
            <span
              aria-label="有未读更新"
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FA896B] ring-2 ring-white"
            />
          )}
        </button>

        {scope === 'track' && activeTrackId === 'pstack' && (
          <button
            type="button"
            onClick={handleCopyInstall}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[12.5px] font-semibold shadow-[0_4px_12px_rgba(93,135,255,0.26)] transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '已复制' : '/add-plugin pstack'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenWeChat}
          title="微信交流"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px] bg-[#E6FFFA] hover:bg-[#d2fbf3] text-[#027A74] text-[12.5px] font-semibold transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-[#07C160]" />
          <span className="hidden xl:inline">微信</span>
        </button>

        <a
          href={AUTHOR_GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          title={`@${AUTHOR_GITHUB_HANDLE}`}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px] bg-[#F2F6FA] hover:bg-[#E5EAEF] text-[#2A3547] text-[12.5px] font-mono font-semibold transition-colors"
        >
          <Github className="w-4 h-4" />
          <span className="hidden xl:inline">@{AUTHOR_GITHUB_HANDLE}</span>
        </a>
      </div>
    </header>
  )
}
