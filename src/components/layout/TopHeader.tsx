import { useState } from 'react'
import { Check, Copy, Github, Menu, MessageCircle, Search } from 'lucide-react'
import type { SectionId } from '../../types'
import { AUTHOR_GITHUB_HANDLE, AUTHOR_GITHUB_URL } from '../../data/pstackData'

const SECTION_TITLES: Record<SectionId, string> = {
  overview: '首页总览',
  quickstart: '新手 5 分钟实操',
  philosophy: '核心哲学与演进',
  architecture: '五层架构与上下文',
  'multi-agent': '多代理协同拓扑',
  verification: '双轨验证与门禁',
  skills: '59 技能词典',
  playbooks: '22 套 Playbook 路由',
  principles: '24 条工程原则',
  models: '三模型与预算配置',
  practice: '提示词与落地清单',
}

interface TopHeaderProps {
  activeSection: SectionId
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
  onOpenWeChat: () => void
}

/**
 * 极简 64px 吸顶顶栏（砍掉截断副标，保留核心标题与快捷动作）
 */
export function TopHeader({
  activeSection,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenWeChat,
}: TopHeaderProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyInstall = () => {
    navigator.clipboard?.writeText('/add-plugin pstack')
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <header className="sticky top-0 z-20 h-[64px] bg-white/95 backdrop-blur-md border-b border-[#EAEFF4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="打开菜单"
          className="lg:hidden p-2 rounded-lg text-[#2A3547] hover:bg-[#F2F6FA] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-[16px] sm:text-[18px] font-bold text-[#2A3547] truncate">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] border border-[#DFE5EF] bg-[#F8FAFC] hover:bg-[#ECF2FF]/60 hover:border-[#5D87FF]/50 text-[12.5px] text-[#5A6A85] transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4 text-[#5D87FF]" />
          <span className="hidden sm:inline">搜索</span>
          <kbd className="hidden md:inline-block text-[10.5px] font-mono bg-white border border-[#DFE5EF] rounded px-1.5 py-0.5 text-[#7C8FAC]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={handleCopyInstall}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[12.5px] font-semibold shadow-[0_4px_12px_rgba(93,135,255,0.26)] transition-all cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{copied ? '已复制' : '/add-plugin pstack'}</span>
          <span className="sm:hidden">{copied ? '已复制' : '安装'}</span>
        </button>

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
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[7px] bg-[#F2F6FA] hover:bg-[#E5EAEF] text-[#2A3547] text-[12.5px] font-mono font-semibold transition-colors"
        >
          <Github className="w-4 h-4" />
          <span className="hidden xl:inline">@{AUTHOR_GITHUB_HANDLE}</span>
        </a>
      </div>
    </header>
  )
}
