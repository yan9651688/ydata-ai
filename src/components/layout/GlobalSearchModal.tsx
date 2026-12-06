import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Compass, GitBranch, Search, X } from 'lucide-react'
import { ALL_SKILLS } from '../../data/skillsCatalog'
import { PLAYBOOKS } from '../../data/playbooksData'
import type { SectionId } from '../../types'

interface GlobalSearchModalProps {
  open: boolean
  onClose: () => void
  onNavigate: (section: SectionId, highlightId?: string) => void
}

/**
 * 全局快捷键搜索弹窗（支持 Cmd/Ctrl+K 快速搜索全部 60 技能 + 22 Playbooks）
 */
export function GlobalSearchModal({ open, onClose, onNavigate }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedSkills = ALL_SKILLS.filter(
      (s) =>
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.zhName.toLowerCase().includes(q) ||
        s.oneLiner.toLowerCase().includes(q),
    ).slice(0, 8)

    const matchedPlaybooks = PLAYBOOKS.filter(
      (p) =>
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.zhTitle.toLowerCase().includes(q) ||
        p.triggerScenario.toLowerCase().includes(q),
    ).slice(0, 6)

    return { matchedSkills, matchedPlaybooks }
  }, [query])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      <div className="fixed inset-0 bg-[#2A3547]/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAEFF4] overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#EAEFF4]">
          <Search className="w-5 h-5 text-[#5D87FF] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 60 个技能、22 套流程、24 条开发规矩（例如：no-prose、arena、statechart）..."
            className="flex-1 text-[14px] text-[#2A3547] placeholder:text-[#7C8FAC] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#7C8FAC] hover:bg-[#F2F6FA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.matchedSkills.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#7C8FAC]">
                技能与工程原则 ({results.matchedSkills.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.matchedSkills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      onNavigate(
                        skill.category === 'principle' ? 'principles' : 'skills',
                        skill.id,
                      )
                      onClose()
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#ECF2FF]/70 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {skill.category === 'principle' ? (
                        <Compass className="w-4 h-4 text-[#FFAE1F] mt-0.5 shrink-0" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-[#5D87FF] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-[#2A3547]">
                            /{skill.id}
                          </span>
                          <span className="text-[12.5px] text-[#5A6A85] truncate">{skill.zhName}</span>
                        </div>
                        <div className="text-[12px] text-[#7C8FAC] truncate mt-0.5">{skill.oneLiner}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7C8FAC] group-hover:text-[#5D87FF] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedPlaybooks.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#7C8FAC]">
                Playbook 流程 ({results.matchedPlaybooks.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.matchedPlaybooks.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => {
                      onNavigate('playbooks', pb.id)
                      onClose()
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#E6FFFA]/80 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <GitBranch className="w-4 h-4 text-[#02B3A9] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-[#2A3547]">
                            {pb.id}
                          </span>
                          <span className="text-[12.5px] text-[#5A6A85]">{pb.zhTitle}</span>
                        </div>
                        <div className="text-[12px] text-[#7C8FAC] truncate mt-0.5">
                          {pb.triggerScenario}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7C8FAC] group-hover:text-[#02B3A9] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedSkills.length === 0 && results.matchedPlaybooks.length === 0 && (
            <div className="py-10 text-center text-[13.5px] text-[#7C8FAC]">
              未找到与 “{query}” 匹配的技能或流程，换个关键词试试。
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
