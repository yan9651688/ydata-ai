import { useEffect, useState } from 'react'
import type {
  GithubSkillsSnapshot,
  PlatformScope,
  PrimaryNavId,
  SectionId,
  TrackId,
} from './types'
import type { HarnessId } from './data/quickstartData'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { GlobalSearchModal } from './components/layout/GlobalSearchModal'
import { PlatformHubView } from './components/views/PlatformHubView'
import { GithubSkillsView } from './components/views/GithubSkillsView'
import { ModelCompareView } from './components/views/ModelCompareView'
import { OverviewDashboard } from './components/views/OverviewDashboard'
import { QuickstartView } from './components/views/QuickstartView'
import { MechanismHubView, type MechanismTab } from './components/views/MechanismHubView'
import { PlaybooksView } from './components/views/PlaybooksView'
import { ReferenceHubView, type ReferenceTab } from './components/views/ReferenceHubView'
import { ToolkitHubView, type ToolkitTab } from './components/views/ToolkitHubView'
import { WHATS_NEW_STORAGE } from './data/changelogData'
import { PLATFORM_BRAND, PLATFORM_SUBTITLE } from './data/tracksRegistry'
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
 * YDATA AI 技能工坊（SKILL STUDIO）主容器
 * - 顶部 76px 交由全站统一 ui/shell.js 毛玻璃导航栏托管
 * - 内含两大开发者核心板块：GitHub 热门技能库（定时自动同步）+ pstack 工程施工手册
 * - 已按纯开发者定位隐藏长文研读板块，并移除干扰式弹窗
 */
export default function App() {
  const initialRoute = resolvePlatformRoute(window.location.hash)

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
  const [selectedSkillId, setSelectedSkillId] = useState<string | undefined>(initialRoute.skillId)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [highlightedItem, setHighlightedItem] = useState<string | undefined>(undefined)
  const [completedSteps, setCompletedSteps] = useState<number[]>(readCompletedSteps)
  const [selectedHarness, setSelectedHarness] = useState<HarnessId>('antigravity')

  const [githubSnapshot, setGithubSnapshot] = useState<GithubSkillsSnapshot | null>(null)
  const [githubLoading, setGithubLoading] = useState(true)
  const [githubError, setGithubError] = useState<string | null>(null)

  // 加载定时同步的 GitHub 热门技能静态快照（零后端负担）
  useEffect(() => {
    let cancelled = false
    fetch('./data/github-skills.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: GithubSkillsSnapshot) => {
        if (!cancelled) {
          setGithubSnapshot(data)
          setGithubError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setGithubError(err instanceof Error ? err.message : '加载失败')
        }
      })
      .finally(() => {
        if (!cancelled) setGithubLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const applyResolved = (resolved: ResolvedPlatformRoute, highlightId?: string) => {
    setScope(resolved.scope)
    setActiveTrackId(resolved.trackId)
    setActiveNav(resolved.nav)
    if (resolved.mechanismTab) setMechanismTab(resolved.mechanismTab)
    if (resolved.referenceTab) setReferenceTab(resolved.referenceTab)
    if (resolved.toolkitTab) setToolkitTab(resolved.toolkitTab)
    setSelectedSkillId(resolved.skillId)
    setHighlightedItem(highlightId)
    window.history.replaceState(null, '', `#${resolved.canonicalHash}`)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleGoHub = () => {
    applyResolved(resolvePlatformRoute('#/'))
  }

  const handleEnterGithubSkills = (skillId?: string) => {
    const hash = skillId ? `#/github-skills/${skillId}` : '#/github-skills'
    applyResolved(resolvePlatformRoute(hash))
  }

  const handleEnterCompare = (skillId?: string) => {
    const hash = skillId ? `#/compare/${skillId}` : '#/compare'
    applyResolved(resolvePlatformRoute(hash))
  }

  const handleNavigatePstack = (section: SectionId = 'overview', highlightId?: string) => {
    applyResolved(resolvePlatformRoute(`#/pstack/${section}`), highlightId)
  }

  const handleEnterTrack = (trackId: TrackId) => {
    if (trackId === 'github-skills') {
      handleEnterGithubSkills()
    } else if (trackId === 'compare') {
      handleEnterCompare()
    } else if (trackId === 'pstack') {
      handleNavigatePstack('overview')
    } else {
      handleGoHub()
    }
  }

  const handleStartHarnessLab = (harness: HarnessId) => {
    setSelectedHarness(harness)
    handleNavigatePstack('quickstart')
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
      document.title = `${PLATFORM_SUBTITLE} · ${PLATFORM_BRAND} — GitHub 热门技能与 AI 编程施工手册`
    } else if (activeTrackId === 'github-skills') {
      document.title = `GitHub 热门技能库 · ${PLATFORM_SUBTITLE} · ${PLATFORM_BRAND}`
    } else if (activeTrackId === 'compare') {
      document.title = `模型试驾台 · ${PLATFORM_SUBTITLE} · ${PLATFORM_BRAND}`
    } else {
      document.title = `pstack 施工手册 · ${PLATFORM_SUBTITLE} · ${PLATFORM_BRAND}`
    }
  }, [scope, activeTrackId])

  // 监听浏览器 Hash 变化
  useEffect(() => {
    const onHashChange = () => {
      const r = resolvePlatformRoute(window.location.hash)
      setScope(r.scope)
      setActiveTrackId(r.trackId)
      setActiveNav(r.nav)
      if (r.mechanismTab) setMechanismTab(r.mechanismTab)
      if (r.referenceTab) setReferenceTab(r.referenceTab)
      if (r.toolkitTab) setToolkitTab(r.toolkitTab)
      setSelectedSkillId(r.skillId)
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
  const isGithubTrack = scope === 'track' && activeTrackId === 'github-skills'
  const isCompareTrack = scope === 'track' && activeTrackId === 'compare'
  const attachedCompareSkill =
    isCompareTrack && selectedSkillId && githubSnapshot
      ? (githubSnapshot.skills.find(
          (s) => s.id === selectedSkillId || s.slug === selectedSkillId,
        ) ?? null)
      : null

  return (
    <div className="min-h-[calc(100vh-76px)] text-[#151633]">
      {isPstackTrack && (
        <Sidebar
          activeNav={activeNav}
          onSelect={(nav) => handleNavigatePstack(nav)}
          onGoHub={handleGoHub}
          onGoGithubSkills={() => handleEnterGithubSkills()}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          quickstartCompletedCount={completedSteps.length}
        />
      )}

      <div className={`${isPstackTrack ? 'lg:pl-[260px]' : ''} min-h-[calc(100vh-76px)] flex flex-col`}>
        <TopHeader
          scope={scope}
          activeTrackId={activeTrackId}
          activeNav={activeNav}
          totalGithubSkills={githubSnapshot?.totalSkills ?? 83}
          onGoHub={handleGoHub}
          onEnterTrack={handleEnterTrack}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 ${
            scope === 'hub' || isGithubTrack || isCompareTrack ? 'max-w-[1240px]' : 'max-w-[1220px]'
          }`}
        >
          {scope === 'hub' ? (
            <PlatformHubView
              quickstartCompletedCount={completedSteps.length}
              githubSnapshot={githubSnapshot}
              onEnterGithubSkills={handleEnterGithubSkills}
              onEnterCompare={handleEnterCompare}
              onEnterPstack={(section) => handleNavigatePstack(section ?? 'overview')}
            />
          ) : isGithubTrack ? (
            <GithubSkillsView
              snapshot={githubSnapshot}
              loading={githubLoading}
              error={githubError}
              initialSkillId={selectedSkillId}
              onSelectSkillHash={(skillId) => {
                const nextHash = skillId ? `#/github-skills/${skillId}` : '#/github-skills'
                window.history.replaceState(null, '', nextHash)
              }}
              onTestSkillInCompare={(skill) => handleEnterCompare(skill.id)}
            />
          ) : isCompareTrack ? (
            <ModelCompareView
              attachedSkill={attachedCompareSkill}
              onClearAttachedSkill={() => handleEnterCompare()}
              onGoGithubSkills={() => handleEnterGithubSkills()}
            />
          ) : (
            <>
              {activeNav === 'overview' && (
                <OverviewDashboard
                  onNavigate={handleNavigatePstack}
                  onStartHarnessLab={handleStartHarnessLab}
                  onOpenWeChat={() => {
                    window.location.href = '/helper/'
                  }}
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

        <footer className="border-t border-[#e4e7f6] bg-white/75 mt-8">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#4c506b]">
            <div>
              <strong className="text-[#151633]">YDATA AI · 技能工坊</strong> — GitHub 热门技能自动同步与 AI 编程施工手册
            </div>
            <div className="flex flex-wrap items-center gap-4 font-semibold">
              <a href="/helper/" className="text-[#3354f4] hover:underline">
                下载桌面助手
              </a>
              <a href="/docs/" className="hover:text-[#151633]">
                使用文档
              </a>
              <a href="/pricing" className="hover:text-[#151633]">
                模型广场
              </a>
              <a href="/dashboard" className="hover:text-[#151633]">
                控制台
              </a>
            </div>
          </div>
        </footer>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        githubSkills={githubSnapshot?.skills ?? []}
        onClose={() => setSearchOpen(false)}
        onSelectGithubSkill={(skillId) => handleEnterGithubSkills(skillId)}
        onNavigatePstack={handleNavigatePstack}
      />
    </div>
  )
}
