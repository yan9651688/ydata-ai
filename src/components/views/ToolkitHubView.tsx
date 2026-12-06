import { Cpu, Terminal } from 'lucide-react'
import { ModelsBudgetView } from './ModelsBudgetView'
import { PracticeGuideView } from './PracticeGuideView'

export type ToolkitTab = 'models' | 'practice'

interface ToolkitHubViewProps {
  activeTab: ToolkitTab
  onChangeTab: (tab: ToolkitTab) => void
  onGoQuickstart: () => void
}

/**
 * 预算与提示词工具聚合页（How-to & Configurator 象限）：三模型预算配置 + 提示词与落地清单
 */
export function ToolkitHubView({
  activeTab,
  onChangeTab,
  onGoQuickstart,
}: ToolkitHubViewProps) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="modernize-card p-2 grid grid-cols-2 gap-1.5 max-w-md">
        <button
          type="button"
          onClick={() => onChangeTab('models')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'models'
              ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
              : 'text-[#5A6A85] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
          }`}
        >
          <Cpu className="w-4 h-4" />
          怎么选 AI 模型
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('practice')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'practice'
              ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
              : 'text-[#5A6A85] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
          }`}
        >
          <Terminal className="w-4 h-4" />
          提问模板与清单
        </button>
      </div>

      {activeTab === 'models' && <ModelsBudgetView onGoQuickstart={onGoQuickstart} />}
      {activeTab === 'practice' && <PracticeGuideView />}
    </div>
  )
}
