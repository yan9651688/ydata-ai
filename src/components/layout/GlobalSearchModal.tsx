import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, BookOpen, Compass, GitBranch, Search, Sparkles, X } from 'lucide-react'
import { ALL_SKILLS } from '../../data/skillsCatalog'
import { PLAYBOOKS } from '../../data/playbooksData'
import type { GithubSkillItem, SectionId } from '../../types'

interface GlobalSearchModalProps {
  open: boolean
  githubSkills: GithubSkillItem[]
  onClose: () => void
  onSelectGithubSkill: (skillId: string) => void
  onNavigatePstack: (section: SectionId, highlightId?: string) => void
}

/**
 * 技能工坊全局快捷搜索（Cmd/Ctrl+K：统一搜索 GitHub 热门技能 + pstack 60 技能 + 22 套流程）
 */
export function GlobalSearchModal({
  open,
  githubSkills,
  onClose,
  onSelectGithubSkill,
  onNavigatePstack,
}: GlobalSearchModalProps) {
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
    const matchedGithub = githubSkills
      .filter(
        (s) =>
          !q ||
          s.slug.toLowerCase().includes(q) ||
          s.zhTitle.toLowerCase().includes(q) ||
          s.zhSummary.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.sourceLabel.toLowerCase().includes(q),
      )
      .slice(0, 6)

    const matchedSkills = ALL_SKILLS.filter(
      (s) =>
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.zhName.toLowerCase().includes(q) ||
        s.oneLiner.toLowerCase().includes(q),
    ).slice(0, 6)

    const matchedPlaybooks = PLAYBOOKS.filter(
      (p) =>
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.zhTitle.toLowerCase().includes(q) ||
        p.triggerScenario.toLowerCase().includes(q),
    ).slice(0, 5)

    return { matchedGithub, matchedSkills, matchedPlaybooks }
  }, [query, githubSkills])

  if (!open) return null

  const empty =
    results.matchedGithub.length === 0 &&
    results.matchedSkills.length === 0 &&
    results.matchedPlaybooks.length === 0

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[10vh] px-4">
      <div
        className="fixed inset-0 bg-[#151633]/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#e4e7f6] overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e4e7f6]">
          <Search className="w-5 h-5 text-[#3354f4] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 GitHub 热门技能、pstack 技能或流程（例如：debugging、frontend、mcp、arena）..."
            className="flex-1 text-[14px] text-[#151633] placeholder:text-[#686d8a] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#686d8a] hover:bg-[#f5f6fe] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-3 space-y-4">
          {results.matchedGithub.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4b39c6]">
                GitHub 热门技能 ({results.matchedGithub.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.matchedGithub.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      onSelectGithubSkill(skill.id)
                      onClose()
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#ece8ff]/65 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Sparkles className="w-4 h-4 text-[#3354f4] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-bold text-[#151633]">
                            {skill.zhTitle}
                          </span>
                          <span className="font-mono text-[11.5px] text-[#686d8a]">
                            {skill.slug}
                          </span>
                          <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#ece8ff] text-[#4b39c6] font-semibold">
                            {skill.sourceLabel}
                          </span>
                        </div>
                        <div className="text-[12px] text-[#4c506b] truncate mt-0.5">
                          {skill.zhSummary || skill.description}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#686d8a] group-hover:text-[#3354f4] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedSkills.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#686d8a]">
                pstack 技能与工程原则 ({results.matchedSkills.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.matchedSkills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => {
                      onNavigatePstack(
                        skill.category === 'principle' ? 'principles' : 'skills',
                        skill.id,
                      )
                      onClose()
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#e9efff]/70 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {skill.category === 'principle' ? (
                        <Compass className="w-4 h-4 text-[#d97706] mt-0.5 shrink-0" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-[#3354f4] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-[#151633]">
                            /{skill.id}
                          </span>
                          <span className="text-[12.5px] text-[#4c506b] truncate">
                            {skill.zhName}
                          </span>
                        </div>
                        <div className="text-[12px] text-[#686d8a] truncate mt-0.5">
                          {skill.oneLiner}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#686d8a] group-hover:text-[#3354f4] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedPlaybooks.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#686d8a]">
                Playbook 工程流程 ({results.matchedPlaybooks.length})
              </div>
              <div className="space-y-1 mt-1">
                {results.matchedPlaybooks.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => {
                      onNavigatePstack('playbooks', pb.id)
                      onClose()
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#e3f8ee]/70 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <GitBranch className="w-4 h-4 text-[#0f7b4b] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-[#151633]">
                            {pb.id}
                          </span>
                          <span className="text-[12.5px] text-[#4c506b]">{pb.zhTitle}</span>
                        </div>
                        <div className="text-[12px] text-[#686d8a] truncate mt-0.5">
                          {pb.triggerScenario}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#686d8a] group-hover:text-[#0f7b4b] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {empty && (
            <div className="py-10 text-center text-[13.5px] text-[#686d8a]">
              未找到与 “{query}” 匹配的技能或流程，换个关键词试试。
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
