import type { ComponentType } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Download,
  GitBranch,
  Layers,
  LayoutDashboard,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import type { PrimaryNavId } from '../../types'

interface NavItem {
  id: PrimaryNavId
  label: string
  icon: ComponentType<{ className?: string }>
  dynamicProgress?: boolean
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: '新手入门',
    items: [
      { id: 'overview', label: '快速看懂', icon: LayoutDashboard },
      { id: 'quickstart', label: '5 分钟跟着做', icon: Rocket, dynamicProgress: true },
    ],
  },
  {
    title: '它怎么干活',
    items: [
      { id: 'mechanism', label: '干活原理图解', icon: Layers },
      { id: 'playbooks', label: '需求匹配流程', icon: GitBranch },
    ],
  },
  {
    title: '工具与速查',
    items: [
      { id: 'reference', label: '技能与规矩速查', icon: BookOpen },
      { id: 'toolkit', label: '选模型与写提问', icon: SlidersHorizontal },
    ],
  },
]

interface SidebarProps {
  activeNav: PrimaryNavId
  onSelect: (id: PrimaryNavId) => void
  onGoHub: () => void
  onGoGithubSkills: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  quickstartCompletedCount: number
}

/**
 * pstack 施工手册专属左侧目录栏（桌面端从 76px 全站顶栏下方开始固定，杜绝重叠）
 */
export function Sidebar({
  activeNav,
  onSelect,
  onGoHub,
  onGoGithubSkills,
  mobileOpen,
  onCloseMobile,
  quickstartCompletedCount,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-white/95 border-r border-[#e4e7f6]">
      <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#eceef9] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ece8ff] text-[#4b39c6] flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[13.5px] font-extrabold text-[#151633] leading-tight">
              pstack 施工手册
            </div>
            <div className="text-[11px] text-[#686d8a] font-medium">60 技能 · 22 流程</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="关闭目录"
          className="lg:hidden p-1.5 rounded-lg text-[#4c506b] hover:bg-[#e9efff] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 快捷切换回总览或 GitHub 热门技能 */}
      <div className="px-3.5 pt-3 pb-1 space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onGoHub()
            onCloseMobile()
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#f5f6fe] hover:bg-[#e9efff] text-[12.5px] font-semibold text-[#4c506b] hover:text-[#3354f4] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            返回技能工坊总览
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onGoGithubSkills()
            onCloseMobile()
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#ece8ff]/60 hover:bg-[#ece8ff] text-[12.5px] font-semibold text-[#4b39c6] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            GitHub 热门技能库
          </span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3 组 6 项导航 */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3.5 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-3 mb-1.5 text-[11px] font-bold tracking-wide text-[#686d8a] uppercase">
              {group.title}
            </div>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = activeNav === item.id
                const isDone = quickstartCompletedCount >= 5
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item.id)
                        onCloseMobile()
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl text-[13.5px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#3354f4] text-white shadow-[0_8px_18px_-8px_rgba(51,84,244,0.55)]'
                          : 'text-[#151633] hover:bg-[#e9efff]/80 hover:text-[#3354f4]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isActive ? 'text-white' : 'text-[#4c506b]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.dynamicProgress && (
                        <span
                          className={`text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : isDone
                                ? 'bg-[#e3f8ee] text-[#0f7b4b]'
                                : 'bg-[#ece8ff] text-[#4b39c6]'
                          }`}
                        >
                          {quickstartCompletedCount}/5
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* 底部 YDATA 转化引导卡 */}
      <div className="p-3.5 border-t border-[#eceef9] shrink-0">
        <div className="rounded-2xl bg-gradient-to-br from-[#ece8ff]/70 to-[#e9efff]/70 border border-[#ded7ff] p-3.5 space-y-2.5">
          <div className="text-[12.5px] font-extrabold text-[#151633]">
            用 YDATA AI 直接开跑
          </div>
          <p className="text-[11.5px] text-[#4c506b] leading-relaxed">
            一键接通 claude-opus-5.5 与 gpt-6.2-sol，在本地稳定执行全部工程流。
          </p>
          <a
            href="/helper/"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#151633] hover:bg-[#262854] text-white text-[12px] font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            下载桌面助手
          </a>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block fixed top-[76px] left-0 bottom-0 w-[260px] z-30">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[200] flex">
          <div
            className="fixed inset-0 bg-[#151633]/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}
