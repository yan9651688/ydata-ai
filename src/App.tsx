import { useEffect, useState } from 'react'
import type { PrimaryNavId, SectionId } from './types'
import type { HarnessId } from './data/quickstartData'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { GlobalSearchModal } from './components/layout/GlobalSearchModal'
import { WeChatModal } from './components/layout/WeChatModal'
import { OverviewDashboard } from './components/views/OverviewDashboard'
import { QuickstartView } from './components/views/QuickstartView'
import { MechanismHubView, type MechanismTab } from './components/views/MechanismHubView'
import { PlaybooksView } from './components/views/PlaybooksView'
import { ReferenceHubView, type ReferenceTab } from './components/views/ReferenceHubView'
import { ToolkitHubView, type ToolkitTab } from './components/views/ToolkitHubView'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  PROJECT_REPO_URL,
  PSTACK_REPO_URL,
  PSTACK_VERSION,
} from './data/pstackData'

const STORAGE_STEPS_KEY = 'deep-dive-pstack:quickstart-steps'

interface ResolvedRoute {
  nav: PrimaryNavId
  mechanismTab?: MechanismTab
  referenceTab?: ReferenceTab
  toolkitTab?: ToolkitTab
  canonicalHash: string
}

/**
 * 统一路由解析与旧 Hash 锚点自动兼容映射
 * 确保历史外链（#architecture / #multi-agent / #verification / #philosophy / #skills / #principles / #models / #practice）零失效
 */
function resolveRoute(raw: string): ResolvedRoute {
  const key = raw.replace(/^#/, '') as SectionId
  switch (key) {
    case 'quickstart':
      return { nav: 'quickstart', canonicalHash: 'quickstart' }
    case 'mechanism':
    case 'architecture':
      return { nav: 'mechanism', mechanismTab: 'architecture', canonicalHash: 'mechanism' }
    case 'multi-agent':
      return { nav: 'mechanism', mechanismTab: 'multi-agent', canonicalHash: 'multi-agent' }
    case 'verification':
      return { nav: 'mechanism', mechanismTab: 'verification', canonicalHash: 'verification' }
    case 'philosophy':
      return { nav: 'mechanism', mechanismTab: 'philosophy', canonicalHash: 'philosophy' }
    case 'playbooks':
      return { nav: 'playbooks', canonicalHash: 'playbooks' }
    case 'reference':
    case 'skills':
      return { nav: 'reference', referenceTab: 'skills', canonicalHash: 'skills' }
    case 'principles':
      return { nav: 'reference', referenceTab: 'principles', canonicalHash: 'principles' }
    case 'toolkit':
    case 'models':
      return { nav: 'toolkit', toolkitTab: 'models', canonicalHash: 'models' }
    case 'practice':
      return { nav: 'toolkit', toolkitTab: 'practice', canonicalHash: 'practice' }
    default:
      return { nav: 'overview', canonicalHash: 'overview' }
  }
}

function readCompletedSteps(): number[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_STEPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5)
  } catch {
    return []
  }
}

/**
 * 深入浅出 pstack — 主应用容器
 * 左侧 260px 3 组 6 项极简侧栏 + 64px 吸顶顶栏 + 分段聚合视图 + 完整旧锚点兼容
 */
export default function App() {
  const initial = resolveRoute(window.location.hash)
  const [activeNav, setActiveNav] = useState<PrimaryNavId>(initial.nav)
  const [mechanismTab, setMechanismTab] = useState<MechanismTab>(
    initial.mechanismTab ?? 'architecture',
  )
  const [referenceTab, setReferenceTab] = useState<ReferenceTab>(initial.referenceTab ?? 'skills')
  const [toolkitTab, setToolkitTab] = useState<ToolkitTab>(initial.toolkitTab ?? 'models')

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [weChatOpen, setWeChatOpen] = useState(false)
  const [highlightedItem, setHighlightedItem] = useState<string | undefined>(undefined)
  const [completedSteps, setCompletedSteps] = useState<number[]>(readCompletedSteps)
  const [selectedHarness, setSelectedHarness] = useState<HarnessId>('antigravity')

  const applyResolved = (resolved: ResolvedRoute, highlightId?: string) => {
    setActiveNav(resolved.nav)
    if (resolved.mechanismTab) setMechanismTab(resolved.mechanismTab)
    if (resolved.referenceTab) setReferenceTab(resolved.referenceTab)
    if (resolved.toolkitTab) setToolkitTab(resolved.toolkitTab)
    setHighlightedItem(highlightId)
    window.history.replaceState(null, '', `#${resolved.canonicalHash}`)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleNavigate = (section: SectionId, highlightId?: string) => {
    applyResolved(resolveRoute(section), highlightId)
  }

  const handleStartHarnessLab = (harness: HarnessId) => {
    setSelectedHarness(harness)
    handleNavigate('quickstart')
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
        window.localStorage.setItem(STORAGE_STEPS_KEY, JSON.stringify(next))
      } catch {
        // 忽略隐私模式写入限制
      }
      return next
    })
  }

  const handleResetQuickstart = () => {
    setCompletedSteps([])
    try {
      window.localStorage.removeItem(STORAGE_STEPS_KEY)
    } catch {
      // 忽略隐私模式写入限制
    }
  }

  // 监听浏览器 Hash 变化（含直接粘贴旧锚点链接）
  useEffect(() => {
    const onHashChange = () => {
      const r = resolveRoute(window.location.hash)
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#2A3547]">
      <Sidebar
        activeNav={activeNav}
        onSelect={(nav) => handleNavigate(nav)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenWeChat={() => setWeChatOpen(true)}
        quickstartCompletedCount={completedSteps.length}
      />

      {/* 右侧主区域（桌面端留出 260px 左侧栏宽度） */}
      <div className="lg:pl-[260px] min-h-screen flex flex-col">
        <TopHeader
          activeNav={activeNav}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWeChat={() => setWeChatOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeNav === 'overview' && (
            <OverviewDashboard
              onNavigate={handleNavigate}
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
              onNavigate={handleNavigate}
            />
          )}
          {activeNav === 'mechanism' && (
            <MechanismHubView
              activeTab={mechanismTab}
              onChangeTab={(tab) => {
                setMechanismTab(tab)
                window.history.replaceState(null, '', `#${tab}`)
              }}
              onGoQuickstart={() => handleNavigate('quickstart')}
            />
          )}
          {activeNav === 'playbooks' && (
            <PlaybooksView
              initialPlaybookId={highlightedItem}
              onGoQuickstart={() => handleNavigate('quickstart')}
            />
          )}
          {activeNav === 'reference' && (
            <ReferenceHubView
              activeTab={referenceTab}
              onChangeTab={(tab) => {
                setReferenceTab(tab)
                window.history.replaceState(null, '', `#${tab}`)
              }}
              initialSkillId={highlightedItem}
            />
          )}
          {activeNav === 'toolkit' && (
            <ToolkitHubView
              activeTab={toolkitTab}
              onChangeTab={(tab) => {
                setToolkitTab(tab)
                window.history.replaceState(null, '', `#${tab}`)
              }}
              onGoQuickstart={() => handleNavigate('quickstart')}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-[#EAEFF4] bg-white/70 py-5 px-6 text-center text-[12.5px] text-[#7C8FAC]">
          <div className="max-w-[1260px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#2A3547]">深入浅出 pstack</strong> · 作者{' '}
              <a
                href={AUTHOR_GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[#5D87FF] hover:underline font-semibold"
              >
                {AUTHOR_NAME} (@{AUTHOR_GITHUB_HANDLE})
              </a>{' '}
              · 基于{' '}
              <a
                href={PSTACK_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[#5D87FF] hover:underline font-mono"
              >
                cursor/plugins/pstack ({PSTACK_VERSION})
              </a>
            </span>
            <span className="flex items-center gap-3">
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
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      <WeChatModal open={weChatOpen} onClose={() => setWeChatOpen(false)} />
    </div>
  )
}
