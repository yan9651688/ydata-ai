import { useEffect, useState } from 'react'
import type { SectionId } from './types'
import type { HarnessId } from './data/quickstartData'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { GlobalSearchModal } from './components/layout/GlobalSearchModal'
import { WeChatModal } from './components/layout/WeChatModal'
import { OverviewDashboard } from './components/views/OverviewDashboard'
import { QuickstartView } from './components/views/QuickstartView'
import { PhilosophyView } from './components/views/PhilosophyView'
import { ArchitectureView } from './components/views/ArchitectureView'
import { MultiAgentView } from './components/views/MultiAgentView'
import { VerificationView } from './components/views/VerificationView'
import { SkillsExplorerView } from './components/views/SkillsExplorerView'
import { PlaybooksView } from './components/views/PlaybooksView'
import { PrinciplesView } from './components/views/PrinciplesView'
import { ModelsBudgetView } from './components/views/ModelsBudgetView'
import { PracticeGuideView } from './components/views/PracticeGuideView'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  PROJECT_REPO_URL,
  PSTACK_REPO_URL,
  PSTACK_VERSION,
} from './data/pstackData'

const VALID_SECTIONS: SectionId[] = [
  'overview',
  'quickstart',
  'philosophy',
  'architecture',
  'multi-agent',
  'verification',
  'skills',
  'playbooks',
  'principles',
  'models',
  'practice',
]

const STORAGE_STEPS_KEY = 'deep-dive-pstack:quickstart-steps'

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

function getInitialSection(): SectionId {
  const hash = window.location.hash.replace('#', '') as SectionId
  return VALID_SECTIONS.includes(hash) ? hash : 'overview'
}

/**
 * 深入浅出 pstack — 主应用容器
 * 遵循 Modernize React Dashboard 空间秩序：固定 270px 侧栏 + 70px 吸顶顶栏 + 1220px 居中内容画布
 */
export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [weChatOpen, setWeChatOpen] = useState(false)
  const [highlightedItem, setHighlightedItem] = useState<string | undefined>(undefined)
  const [completedSteps, setCompletedSteps] = useState<number[]>(readCompletedSteps)
  const [selectedHarness, setSelectedHarness] = useState<HarnessId>('antigravity')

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

  // 同步 Hash 路由与浏览器前进后退
  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(getInitialSection())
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

  const handleNavigate = (section: SectionId, highlightId?: string) => {
    setActiveSection(section)
    setHighlightedItem(highlightId)
    window.history.replaceState(null, '', `#${section}`)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#2A3547]">
      <Sidebar
        activeSection={activeSection}
        onSelect={(sec) => handleNavigate(sec)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenWeChat={() => setWeChatOpen(true)}
        quickstartCompletedCount={completedSteps.length}
      />

      {/* 右侧主区域（桌面端留出 270px 左侧栏宽度） */}
      <div className="lg:pl-[270px] min-h-screen flex flex-col">
        <TopHeader
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWeChat={() => setWeChatOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeSection === 'overview' && (
            <OverviewDashboard
              onNavigate={handleNavigate}
              onStartHarnessLab={handleStartHarnessLab}
              onOpenWeChat={() => setWeChatOpen(true)}
            />
          )}
          {activeSection === 'quickstart' && (
            <QuickstartView
              completedSteps={completedSteps}
              initialHarness={selectedHarness}
              onToggleStepComplete={handleToggleStepComplete}
              onResetProgress={handleResetQuickstart}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'philosophy' && <PhilosophyView />}
          {activeSection === 'architecture' && (
            <ArchitectureView onGoQuickstart={() => handleNavigate('quickstart')} />
          )}
          {activeSection === 'multi-agent' && (
            <MultiAgentView onGoQuickstart={() => handleNavigate('quickstart')} />
          )}
          {activeSection === 'verification' && (
            <VerificationView onGoQuickstart={() => handleNavigate('quickstart')} />
          )}
          {activeSection === 'skills' && <SkillsExplorerView initialSkillId={highlightedItem} />}
          {activeSection === 'playbooks' && (
            <PlaybooksView
              initialPlaybookId={highlightedItem}
              onGoQuickstart={() => handleNavigate('quickstart')}
            />
          )}
          {activeSection === 'principles' && <PrinciplesView />}
          {activeSection === 'models' && (
            <ModelsBudgetView onGoQuickstart={() => handleNavigate('quickstart')} />
          )}
          {activeSection === 'practice' && <PracticeGuideView />}
        </main>

        {/* 简洁页脚 */}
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
