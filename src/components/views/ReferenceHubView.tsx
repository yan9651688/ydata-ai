import { BookOpen, Compass } from 'lucide-react'
import { SkillsExplorerView } from './SkillsExplorerView'
import { PrinciplesView } from './PrinciplesView'

export type ReferenceTab = 'skills' | 'principles'

interface ReferenceHubViewProps {
  activeTab: ReferenceTab
  onChangeTab: (tab: ReferenceTab) => void
  initialSkillId?: string
}

/**
 * 技能与规矩速查聚合页（Reference 象限）：60 个技能清单 + 24 条开发规矩
 */
export function ReferenceHubView({
  activeTab,
  onChangeTab,
  initialSkillId,
}: ReferenceHubViewProps) {
  return (
    <div className="space-y-5 animate-fade-up">
      <div className="modernize-card p-2 grid grid-cols-2 gap-1.5 max-w-md">
        <button
          type="button"
          onClick={() => onChangeTab('skills')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'skills'
              ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
              : 'text-[#5A6A85] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          60 个技能清单
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('principles')}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold transition-all cursor-pointer ${
            activeTab === 'principles'
              ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
              : 'text-[#5A6A85] hover:bg-[#ECF2FF]/70 hover:text-[#5D87FF]'
          }`}
        >
          <Compass className="w-4 h-4" />
          24 条开发规矩
        </button>
      </div>

      {activeTab === 'skills' && <SkillsExplorerView initialSkillId={initialSkillId} />}
      {activeTab === 'principles' && <PrinciplesView />}
    </div>
  )
}
