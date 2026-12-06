import type { ComponentType } from 'react'
import {
  Activity,
  BookOpen,
  GitBranch,
  Github,
  Layers,
  LayoutDashboard,
  MessageCircle,
  Rocket,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { PrimaryNavId } from '../../types'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  AUTHOR_WECHAT_QR,
  PSTACK_VERSION,
} from '../../data/pstackData'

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

/**
 * 遵循 Diátaxis + Learn/Reference 二分 + MECE + 希克定律（3 组 6 项）+ Dark Cockpit（仅留动态进度灯）
 */
const NAV_GROUPS: NavGroup[] = [
  {
    title: '开始使用',
    items: [
      { id: 'overview', label: '首页总览', icon: LayoutDashboard },
      { id: 'quickstart', label: '5 分钟真机实操', icon: Rocket, dynamicProgress: true },
    ],
  },
  {
    title: '理解机制',
    items: [
      { id: 'mechanism', label: '工作原理与演进', icon: Layers },
      { id: 'playbooks', label: '场景路由模拟器', icon: GitBranch },
    ],
  },
  {
    title: '工具与词典',
    items: [
      { id: 'reference', label: '技能与原则词典', icon: BookOpen },
      { id: 'toolkit', label: '预算与提示词工具', icon: SlidersHorizontal },
    ],
  },
]

interface SidebarProps {
  activeNav: PrimaryNavId
  onSelect: (id: PrimaryNavId) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onOpenWeChat: () => void
  quickstartCompletedCount: number
}

/**
 * 极简 260px 左侧导航栏（桌面端固定，移动端一屏收完无需滚动）
 */
export function Sidebar({
  activeNav,
  onSelect,
  mobileOpen,
  onCloseMobile,
  onOpenWeChat,
  quickstartCompletedCount,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#EAEFF4]">
      {/* 品牌 Logo 区 */}
      <div className="h-[64px] px-5 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelect('overview')
            onCloseMobile()
          }}
          className="flex items-center gap-3 cursor-pointer text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5D87FF] to-[#49BEFF] flex items-center justify-center shadow-[0_6px_14px_rgba(93,135,255,0.3)]">
            <Activity className="w-5 h-5 text-white stroke-[2.4]" />
          </div>
          <div>
            <div className="text-[15.5px] font-extrabold text-[#2A3547] tracking-tight leading-tight">
              深入浅出 pstack
            </div>
            <div className="text-[11px] font-mono text-[#7C8FAC] font-medium">
              {PSTACK_VERSION}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="关闭导航栏"
          className="lg:hidden p-1.5 rounded-lg text-[#5A6A85] hover:bg-[#F2F6FA] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 3 组 6 项清晰导航 */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3.5 py-3 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-3 mb-2 text-[11.5px] font-bold tracking-wide text-[#7C8FAC]">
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
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[9px] text-[13.5px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#5D87FF] text-white shadow-[0_6px_16px_rgba(93,135,255,0.3)]'
                          : 'text-[#2A3547] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isActive ? 'text-white' : 'text-[#5A6A85]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {/* Dark Cockpit：全栏唯一动态进度指示灯 */}
                      {item.dynamicProgress && (
                        <span
                          className={`text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-full shrink-0 tabular-nums ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : isDone
                                ? 'bg-[#E6FFFA] text-[#027A74]'
                                : 'bg-[#ECF2FF] text-[#5D87FF]'
                          }`}
                        >
                          {isDone ? '✓ 5/5' : `${quickstartCompletedCount}/5`}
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

      {/* 底部紧凑作者名片 */}
      <div className="p-3.5 shrink-0">
        <div className="rounded-xl bg-[#ECF2FF]/85 p-3 border border-[#5D87FF]/15">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWeChat}
              title="点击放大微信二维码"
              className="w-11 h-11 rounded-lg bg-white p-1 border border-[#DFE5EF] shrink-0 hover:scale-105 transition-transform cursor-pointer overflow-hidden"
            >
              <img
                src={AUTHOR_WECHAT_QR}
                alt={`${AUTHOR_NAME} 微信二维码`}
                className="w-full h-full object-cover rounded"
              />
            </button>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#2A3547] truncate">
                作者：{AUTHOR_NAME}
              </div>
              <a
                href={AUTHOR_GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[11.5px] font-mono text-[#5D87FF] hover:underline block truncate"
              >
                @{AUTHOR_GITHUB_HANDLE}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2.5">
            <a
              href={AUTHOR_GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 text-[11.5px] font-semibold bg-[#2A3547] hover:bg-[#1E293B] text-white px-2 py-1.5 rounded-[7px] transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
            <button
              type="button"
              onClick={onOpenWeChat}
              className="inline-flex items-center justify-center gap-1 text-[11.5px] font-semibold bg-[#5D87FF] hover:bg-[#4570EA] text-white px-2 py-1.5 rounded-[7px] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              加微信
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block fixed top-0 left-0 bottom-0 w-[260px] z-30">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#2A3547]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[260px] max-w-[82vw] h-full z-10 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}
