import { Layers, Network, ShieldCheck, Sparkles } from 'lucide-react'
import { ArchitectureView } from './ArchitectureView'
import { MultiAgentView } from './MultiAgentView'
import { VerificationView } from './VerificationView'
import { PhilosophyView } from './PhilosophyView'

export type MechanismTab = 'architecture' | 'multi-agent' | 'verification' | 'philosophy'

interface MechanismHubViewProps {
  activeTab: MechanismTab
  onChangeTab: (tab: MechanismTab) => void
  onGoQuickstart: () => void
}

const TABS: { id: MechanismTab; label: string; icon: typeof Layers }[] = [
  { id: 'architecture', label: '五层怎么配合', icon: Layers },
  { id: 'multi-agent', label: '多个 AI 怎么分工', icon: Network },
  { id: 'verification', label: '做完怎么验收', icon: ShieldCheck },
  { id: 'philosophy', label: '为什么要这样设计', icon: Sparkles },
]

/**
 * 理解机制聚合页（Explanation 象限）：用清爽分段 Tab 承接 4 个原理解析模块
 */
export function MechanismHubView({
  activeTab,
  onChangeTab,
  onGoQuickstart,
}: MechanismHubViewProps) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="modernize-card p-2 flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const Icon = t.icon
          const isSel = activeTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
                isSel
                  ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
                  : 'text-[#5A6A85] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{t.label}</span>
            </button>
          )
        })}
      </div>

      {activeTab === 'architecture' && <ArchitectureView onGoQuickstart={onGoQuickstart} />}
      {activeTab === 'multi-agent' && <MultiAgentView onGoQuickstart={onGoQuickstart} />}
      {activeTab === 'verification' && <VerificationView onGoQuickstart={onGoQuickstart} />}
      {activeTab === 'philosophy' && <PhilosophyView />}
    </div>
  )
}
