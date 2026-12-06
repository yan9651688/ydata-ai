import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, ExternalLink, FolderOpen, Lock, Search, Sparkles, Unlock } from 'lucide-react'
import { ALL_SKILLS, SKILL_CATEGORY_META } from '../../data/skillsCatalog'
import type { SkillCategory } from '../../types'

interface SkillsExplorerViewProps {
  initialSkillId?: string
}

const CATEGORIES: ('all' | SkillCategory)[] = [
  'all',
  'entry',
  'understand',
  'design',
  'verify',
  'writing',
  'meta',
  'principle',
]

/**
 * 60 技能全景库（Master-Detail 交互检索器）
 */
export function SkillsExplorerView({ initialSkillId }: SkillsExplorerViewProps) {
  const [category, setCategory] = useState<'all' | SkillCategory>('all')
  const [query, setQuery] = useState('')
  const [onlyNew, setOnlyNew] = useState(false)
  const [selectedId, setSelectedId] = useState<string>(initialSkillId || 'poteto-mode')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (initialSkillId) {
      setSelectedId(initialSkillId)
      setCategory('all')
      setOnlyNew(false)
      setQuery('')
    }
  }, [initialSkillId])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_SKILLS.filter((s) => {
      if (category !== 'all' && s.category !== category) return false
      if (onlyNew && !s.isNewFeature) return false
      if (!q) return true
      return (
        s.id.toLowerCase().includes(q) ||
        s.zhName.toLowerCase().includes(q) ||
        s.oneLiner.toLowerCase().includes(q) ||
        s.deepInsight.toLowerCase().includes(q)
      )
    })
  }, [category, query, onlyNew])

  const activeSkill =
    filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? ALL_SKILLS[0]

  const catMeta = SKILL_CATEGORY_META[activeSkill.category]

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(activeSkill.examplePrompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 顶部筛选工具条 */}
      <div className="modernize-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#7C8FAC] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索全部 60 个技能名称、中文说明或机制（如 no-prose、statechart、arena）..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[#DFE5EF] text-[13.5px] text-[#2A3547] focus:outline-none focus:border-[#5D87FF]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyNew((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[12.5px] font-semibold border transition-colors cursor-pointer ${
              onlyNew
                ? 'bg-[#F3F0FF] text-[#7C5CFC] border-[#7C5CFC]/40'
                : 'bg-white text-[#5A6A85] border-[#DFE5EF] hover:bg-[#F8FAFC]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            仅看近期新增技能
          </button>

          <div className="text-[12.5px] font-mono text-[#5A6A85] px-2">
            显示 <strong className="text-[#5D87FF]">{filtered.length}</strong> / {ALL_SKILLS.length} 项
          </div>
        </div>

        {/* 分类胶囊筛选 */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = category === cat
            const count =
              cat === 'all'
                ? ALL_SKILLS.length
                : ALL_SKILLS.filter((s) => s.category === cat).length
            const label = cat === 'all' ? '全部技能' : SKILL_CATEGORY_META[cat].label
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#5D87FF] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
                    : 'bg-[#F2F6FA] text-[#5A6A85] hover:bg-[#ECF2FF] hover:text-[#5D87FF]'
                }`}
              >
                {label} <span className="opacity-75 font-mono ml-0.5">({count})</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Master-Detail 双栏内容区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 左侧技能列表 */}
        <div className="lg:col-span-5 modernize-card p-3 max-h-[640px] overflow-y-auto sidebar-scroll space-y-1">
          {filtered.map((skill) => {
            const isSel = activeSkill.id === skill.id
            const meta = SKILL_CATEGORY_META[skill.category]
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedId(skill.id)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-[#ECF2FF]/80 border-[#5D87FF]/40'
                    : 'bg-white border-transparent hover:bg-[#F6F9FC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono text-[13px] font-bold truncate ${
                        isSel ? 'text-[#5D87FF]' : 'text-[#2A3547]'
                      }`}
                    >
                      /{skill.id}
                    </span>
                    {skill.isNewFeature && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F3F0FF] text-[#7C5CFC] shrink-0">
                        NEW
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[#7C8FAC] shrink-0 tabular-nums">
                    {skill.words} 词
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-[12.5px] text-[#5A6A85] truncate">{skill.zhName}</span>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.bg, color: meta.color }}
                  >
                    {meta.label}
                  </span>
                </div>
              </button>
            )
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-[13px] text-[#7C8FAC]">
              没有匹配的技能，请调整搜索关键词或分类。
            </div>
          )}
        </div>

        {/* 右侧技能深度详情卡片 */}
        <div className="lg:col-span-7 modernize-card p-6 space-y-5 lg:sticky lg:top-[90px]">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EAEFF4]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: catMeta.bg, color: catMeta.color }}
                >
                  {catMeta.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11.5px] font-mono px-2.5 py-0.5 rounded-full ${
                    activeSkill.dmi
                      ? 'bg-[#F2F6FA] text-[#5A6A85]'
                      : 'bg-[#E6FFFA] text-[#02B3A9] font-semibold'
                  }`}
                >
                  {activeSkill.dmi ? (
                    <>
                      <Lock className="w-3 h-3" /> disable-model-invocation: true
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" /> 允许自动激活（全库唯一）
                    </>
                  )}
                </span>
                {activeSkill.isNewFeature && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F3F0FF] text-[#7C5CFC]">
                    近期新增
                  </span>
                )}
              </div>

              <h3 className="text-[22px] font-extrabold text-[#2A3547] mt-2.5 font-mono">
                /{activeSkill.id}
              </h3>
              <div className="text-[15px] font-semibold text-[#5D87FF] mt-0.5">
                {activeSkill.zhName}
              </div>
            </div>

            <a
              href={activeSkill.githubPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5D87FF] bg-[#ECF2FF] hover:bg-[#dce7ff] px-3 py-1.5 rounded-[7px] transition-colors"
            >
              查看源码 SKILL.md
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#7C8FAC]">
                核心定位
              </div>
              <p className="text-[14px] text-[#2A3547] mt-1 leading-relaxed font-medium">
                {activeSkill.oneLiner}
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFBFD] border border-[#EAEFF4] p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#5D87FF]">
                深层设计剖析
              </div>
              <p className="text-[13.5px] text-[#475569] mt-1.5 leading-relaxed">
                {activeSkill.deepInsight}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#EAEFF4] p-3.5">
                <div className="text-[11.5px] font-bold text-[#7C8FAC]">关键执行机制</div>
                <div className="text-[13px] font-semibold text-[#2A3547] mt-1">
                  {activeSkill.keyMechanism}
                </div>
              </div>
              <div className="rounded-xl border border-[#EAEFF4] p-3.5">
                <div className="text-[11.5px] font-bold text-[#7C8FAC]">体量与附带资产</div>
                <div className="text-[13px] font-mono text-[#2A3547] mt-1 flex flex-wrap items-center gap-1.5">
                  <span>{activeSkill.words} 英文词</span>
                  {activeSkill.extras.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] bg-[#E8F7FF] text-[#23AFDB] px-2 py-0.5 rounded">
                      <FolderOpen className="w-3 h-3" />
                      {activeSkill.extras.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 示例 Prompt 与一键复制 */}
            <div className="rounded-xl bg-[#2A3547] p-4 text-[#E8F7FF]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11.5px] font-semibold text-[#49BEFF]">实战调用示例</span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-white/85 hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#13DEB9]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '已复制' : '复制提示词'}
                </button>
              </div>
              <div className="font-mono text-[12.5px] leading-relaxed">
                {activeSkill.examplePrompt}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
