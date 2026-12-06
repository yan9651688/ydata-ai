import { useEffect, useState } from 'react'
import type { ChangelogEntry, PlatformScope, PrimaryNavId, SectionId, TrackId } from './types'
import type { HarnessId } from './data/quickstartData'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { GlobalSearchModal } from './components/layout/GlobalSearchModal'
import { WeChatModal } from './components/layout/WeChatModal'
import { WhatsNewModal } from './components/layout/WhatsNewModal'
import { PlatformHubView } from './components/views/PlatformHubView'
import { OverviewDashboard } from './components/views/OverviewDashboard'
import { QuickstartView } from './components/views/QuickstartView'
import { MechanismHubView, type MechanismTab } from './components/views/MechanismHubView'
import { PlaybooksView } from './components/views/PlaybooksView'
import { ReferenceHubView, type ReferenceTab } from './components/views/ReferenceHubView'
import { ToolkitHubView, type ToolkitTab } from './components/views/ToolkitHubView'
import { ReadingView } from './components/views/ReadingView'
import {
  evaluateWhatsNewOnLoad,
  markLatestReleaseSeen,
  WHATS_NEW_STORAGE,
} from './data/changelogData'
import { PLATFORM_BRAND, PLATFORM_SUBTITLE } from './data/tracksRegistry'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  PROJECT_REPO_URL,
  PSTACK_REPO_URL,
} from './data/pstackData'
import { resolvePlatformRoute, type ResolvedPlatformRoute } from './utils/platformRouter'

function readCompletedSteps(): number[] {
  try {
    const raw = window.localStorage.getItem(WHATS_NEW_STORAGE.legacyQuickstartKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5)
  } catch {
    return []
  }
}

/**
 * YDATA AI · 深入浅出 AI 编程 — 综合教程与 Skill 学习站主容器
 * - 默认总站首页（专题广场）宽幅无冗余侧栏
 * - 进入 pstack 板块呈现专属 260px 极简侧栏 + 顶栏专题切换器
 * - 100% 兼容历史单专题书签锚点与老访客 5 分钟实操进度
 * - 内置有状态「更新动态」自动提醒弹窗
 */
export default function App() {
  const initialRoute = resolvePlatformRoute(window.location.hash)
  const initialWhatsNew = evaluateWhatsNewOnLoad()

  const [scope, setScope] = useState<PlatformScope>(initialRoute.scope)
  const [activeTrackId, setActiveTrackId] = useState<TrackId | undefined>(initialRoute.trackId)
  const [activeNav, setActiveNav] = useState<PrimaryNavId>(initialRoute.nav)
  const [mechanismTab, setMechanismTab] = useState<MechanismTab>(
    initialRoute.mechanismTab ?? 'architecture',
  )
  const [referenceTab, setReferenceTab] = useState<ReferenceTab>(
    initialRoute.referenceTab ?? 'skills',
  )
  const [toolkitTab, setToolkitTab] = useState<ToolkitTab>(initialRoute.toolkitTab ?? 'models')

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [weChatOpen, setWeChatOpen] = useState(false)
  const [whatsNewOpen, setWhatsNewOpen] = useState<boolean>(initialWhatsNew.shouldAutoOpen)
  const [hasUnreadUpdates, setHasUnreadUpdates] = useState<boolean>(initialWhatsNew.hasUnread)

  const [highlightedItem, setHighlightedItem] = useState<string | undefined>(undefined)
  const [completedSteps, setCompletedSteps] = useState<number[]>(readCompletedSteps)
  const [selectedHarness, setSelectedHarness] = useState<HarnessId>('antigravity')
  const [readingInit, setReadingInit] = useState<{
    year?: '全部' | '2026' | '2025' | '2024' | '2023' | '2022' | '经典'
    category?: '全部' | '财商' | '情商' | '智商' | '收藏'
  }>({})

  const applyResolved = (resolved: ResolvedPlatformRoute, highlightId?: string) => {
    setScope(resolved.scope)
    setActiveTrackId(resolved.trackId)
    setActiveNav(resolved.nav)
    if (resolved.mechanismTab) setMechanismTab(resolved.mechanismTab)
    if (resolved.referenceTab) setReferenceTab(resolved.referenceTab)
    if (resolved.toolkitTab) setToolkitTab(resolved.toolkitTab)
    setHighlightedItem(highlightId)
    window.history.replaceState(null, '', `#${resolved.canonicalHash}`)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleGoHub = () => {
    applyResolved(resolvePlatformRoute('#/'))
  }

  const handleNavigatePstack = (section: SectionId = 'overview', highlightId?: string) => {
    applyResolved(resolvePlatformRoute(`#/pstack/${section}`), highlightId)
  }

  const handleEnterReading = (opts?: {
    year?: '全部' | '2026' | '2025' | '2024' | '2023' | '2022' | '经典'
    category?: '全部' | '财商' | '情商' | '智商' | '收藏'
  }) => {
    setReadingInit(opts ?? {})
    applyResolved(resolvePlatformRoute('#/reading'))
  }

  const handleEnterTrack = (trackId: TrackId) => {
    if (trackId === 'pstack') {
      handleNavigatePstack('overview')
    } else if (trackId === 'reading') {
      handleEnterReading()
    } else {
      handleGoHub()
    }
  }

  const handleStartHarnessLab = (harness: HarnessId) => {
    setSelectedHarness(harness)
    handleNavigatePstack('quickstart')
  }

  const handleCloseWhatsNew = () => {
    setWhatsNewOpen(false)
    setHasUnreadUpdates(false)
    markLatestReleaseSeen()
  }

  const handleOpenWhatsNew = () => {
    setWhatsNewOpen(true)
  }

  const handleSelectChangelogEntry = (entry: ChangelogEntry) => {
    setWhatsNewOpen(false)
    setHasUnreadUpdates(false)
    markLatestReleaseSeen()
    applyResolved(resolvePlatformRoute(entry.targetHash), entry.targetHighlightId)
  }

  const handleToggleStepComplete = (step: number, forceComplete?: boolean) => {
    setCompletedSteps((prev) => {
      const exists = prev.includes(step)
      const next = forceComplete
        ? exists
          ? prev
          : [...prev, step].sort((a, b) => a - b)
        : exists
          ? prev.filter((x) => x !== step)
          : [...prev, step].sort((a, b) => a - b)
      try {
        window.localStorage.setItem(WHATS_NEW_STORAGE.legacyQuickstartKey, JSON.stringify(next))
      } catch {
        // 忽略隐私模式写入限制
      }
      return next
    })
  }

  const handleResetQuickstart = () => {
    setCompletedSteps([])
    try {
      window.localStorage.removeItem(WHATS_NEW_STORAGE.legacyQuickstartKey)
    } catch {
      // 忽略隐私模式写入限制
    }
  }

  // 动态同步浏览器标签页标题
  useEffect(() => {
    if (scope === 'hub') {
      document.title = `${PLATFORM_BRAND} · ${PLATFORM_SUBTITLE}｜AI 编程与长文研读平台`
    } else if (activeTrackId === 'reading') {
      document.title = `高赞长文研读｜${PLATFORM_BRAND}`
    } else {
      document.title = `pstack 施工手册｜${PLATFORM_BRAND} · ${PLATFORM_SUBTITLE}`
    }
  }, [scope, activeTrackId])

  // 监听浏览器 Hash 变化（含直接粘贴历史单专题书签）
  useEffect(() => {
    const onHashChange = () => {
      const r = resolvePlatformRoute(window.location.hash)
      setScope(r.scope)
      setActiveTrackId(r.trackId)
      setActiveNav(r.nav)
      if (r.mechanismTab) setMechanismTab(r.mechanismTab)
      if (r.referenceTab) setReferenceTab(r.referenceTab)
      if (r.toolkitTab) setToolkitTab(r.toolkitTab)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // 全局 Cmd+K / Ctrl+K 快捷搜索
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const isPstackTrack = scope === 'track' && activeTrackId === 'pstack'
  const isReadingTrack = scope === 'track' && activeTrackId === 'reading'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#2A3547]">
      {isPstackTrack && (
        <Sidebar
          activeNav={activeNav}
          onSelect={(nav) => handleNavigatePstack(nav)}
          onGoHub={handleGoHub}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenWeChat={() => setWeChatOpen(true)}
          quickstartCompletedCount={completedSteps.length}
        />
      )}

      {/* 主区域：总站为居中宽幅画布，pstack 留出 260px 左侧栏，研读板块全宽沉浸 */}
      <div className={`${isPstackTrack ? 'lg:pl-[260px]' : ''} min-h-screen flex flex-col`}>
        <TopHeader
          scope={scope}
          activeTrackId={activeTrackId}
          activeNav={activeNav}
          hasUnreadUpdates={hasUnreadUpdates}
          onGoHub={handleGoHub}
          onEnterTrack={handleEnterTrack}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWhatsNew={handleOpenWhatsNew}
          onOpenWeChat={() => setWeChatOpen(true)}
        />

        {isReadingTrack ? (
          <main className="flex-1 w-full">
            <ReadingView
              initialYear={readingInit.year}
              initialCategory={readingInit.category}
            />
          </main>
        ) : (
          <>
            <main
              className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 ${
                scope === 'hub' ? 'max-w-[1200px]' : 'max-w-[1260px]'
              }`}
            >
              {scope === 'hub' ? (
                <PlatformHubView
                  quickstartCompletedCount={completedSteps.length}
                  onEnterPstack={(section) => handleNavigatePstack(section ?? 'overview')}
                  onEnterReading={handleEnterReading}
                  onSelectChangelogEntry={handleSelectChangelogEntry}
                  onOpenWhatsNew={handleOpenWhatsNew}
                  onOpenWeChat={() => setWeChatOpen(true)}
                />
              ) : (
                <>
                  {activeNav === 'overview' && (
                    <OverviewDashboard
                      onNavigate={handleNavigatePstack}
                      onStartHarnessLab={handleStartHarnessLab}
                      onOpenWeChat={() => setWeChatOpen(true)}
                    />
                  )}
                  {activeNav === 'quickstart' && (
                    <QuickstartView
                      completedSteps={completedSteps}
                      initialHarness={selectedHarness}
                      onToggleStepComplete={handleToggleStepComplete}
                      onResetProgress={handleResetQuickstart}
                      onNavigate={handleNavigatePstack}
                    />
                  )}
                  {activeNav === 'mechanism' && (
                    <MechanismHubView
                      activeTab={mechanismTab}
                      onChangeTab={(tab) => {
                        setMechanismTab(tab)
                        window.history.replaceState(null, '', `#/pstack/${tab}`)
                      }}
                      onGoQuickstart={() => handleNavigatePstack('quickstart')}
                    />
                  )}
                  {activeNav === 'playbooks' && (
                    <PlaybooksView
                      initialPlaybookId={highlightedItem}
                      onGoQuickstart={() => handleNavigatePstack('quickstart')}
                    />
                  )}
                  {activeNav === 'reference' && (
                    <ReferenceHubView
                      activeTab={referenceTab}
                      onChangeTab={(tab) => {
                        setReferenceTab(tab)
                        window.history.replaceState(null, '', `#/pstack/${tab}`)
                      }}
                      initialSkillId={highlightedItem}
                    />
                  )}
                  {activeNav === 'toolkit' && (
                    <ToolkitHubView
                      activeTab={toolkitTab}
                      onChangeTab={(tab) => {
                        setToolkitTab(tab)
                        window.history.replaceState(null, '', `#/pstack/${tab}`)
                      }}
                      onGoQuickstart={() => handleNavigatePstack('quickstart')}
                    />
                  )}
                </>
              )}
            </main>

            <footer className="mt-auto border-t border-[#EAEFF4] bg-white/70 py-5 px-6 text-center text-[12.5px] text-[#7C8FAC]">
              <div
                className={`${
                  scope === 'hub' ? 'max-w-[1200px]' : 'max-w-[1260px]'
                } mx-auto flex flex-wrap items-center justify-between gap-2`}
              >
                <span>
                  <strong className="text-[#2A3547]">
                    {PLATFORM_BRAND} · {PLATFORM_SUBTITLE}
                  </strong>{' '}
                  · 作者{' '}
                  <a
                    href={AUTHOR_GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5D87FF] hover:underline font-semibold"
                  >
                    {AUTHOR_NAME} (@{AUTHOR_GITHUB_HANDLE})
                  </a>
                  {isPstackTrack && (
                    <>
                      {' '}
                      · 专题源码{' '}
                      <a
                        href={PSTACK_REPO_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#5D87FF] hover:underline font-mono"
                      >
                        cursor/plugins/pstack
                      </a>
                    </>
                  )}
                </span>
                <span className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenWhatsNew}
                    className="text-[#5D87FF] hover:underline font-semibold cursor-pointer"
                  >
                    更新动态
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => setWeChatOpen(true)}
                    className="text-[#02B3A9] hover:underline font-semibold cursor-pointer"
                  >
                    微信扫码交流
                  </button>
                  <span>·</span>
                  <a
                    href={PROJECT_REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#5D87FF] transition-colors"
                  >
                    开源仓库
                  </a>
                </span>
              </div>
            </footer>
          </>
        )}
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleNavigatePstack}
      />

      <WhatsNewModal
        open={whatsNewOpen}
        onClose={handleCloseWhatsNew}
        onSelectEntry={handleSelectChangelogEntry}
      />

      <WeChatModal open={weChatOpen} onClose={() => setWeChatOpen(false)} />
    </div>
  )
}
