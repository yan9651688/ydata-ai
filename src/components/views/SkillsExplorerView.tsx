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
            <Search className="w-4 h-4 text-[#686d8a] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索全部 60 个技能名称、中文说明或机制（如 no-prose、statechart、arena）..."
              className="w-full pl-10 pr-4 py-2 rounded-[8px] border border-[#cfd5ee] text-[13.5px] text-[#151633] focus:outline-none focus:border-[#3354f4]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyNew((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] text-[12.5px] font-semibold border transition-colors cursor-pointer ${
              onlyNew
                ? 'bg-[#ece8ff] text-[#4b39c6] border-[#4b39c6]/40'
                : 'bg-white text-[#4c506b] border-[#cfd5ee] hover:bg-[#f7f8ff]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            仅看近期新增技能
          </button>

          <div className="text-[12.5px] font-mono text-[#4c506b] px-2">
            显示 <strong className="text-[#3354f4]">{filtered.length}</strong> / {ALL_SKILLS.length} 项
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
                    ? 'bg-[#3354f4] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
                    : 'bg-[#eceef9] text-[#4c506b] hover:bg-[#e9efff] hover:text-[#3354f4]'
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
                    ? 'bg-[#e9efff]/80 border-[#3354f4]/40'
                    : 'bg-white border-transparent hover:bg-[#f5f6fe]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono text-[13px] font-bold truncate ${
                        isSel ? 'text-[#3354f4]' : 'text-[#151633]'
                      }`}
                    >
                      /{skill.id}
                    </span>
                    {skill.isNewFeature && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#ece8ff] text-[#4b39c6] shrink-0">
                        NEW
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-[#686d8a] shrink-0 tabular-nums">
                    {skill.words} 词
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-[12.5px] text-[#4c506b] truncate">{skill.zhName}</span>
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
            <div className="py-12 text-center text-[13px] text-[#686d8a]">
              没有匹配的技能，请调整搜索关键词或分类。
            </div>
          )}
        </div>

        {/* 右侧技能深度详情卡片 */}
        <div className="lg:col-span-7 modernize-card p-6 space-y-5 lg:sticky lg:top-[90px]">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#e4e7f6]">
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
                      ? 'bg-[#eceef9] text-[#4c506b]'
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
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ece8ff] text-[#4b39c6]">
                    近期新增
                  </span>
                )}
              </div>

              <h3 className="text-[22px] font-extrabold text-[#151633] mt-2.5 font-mono">
                /{activeSkill.id}
              </h3>
              <div className="text-[15px] font-semibold text-[#3354f4] mt-0.5">
                {activeSkill.zhName}
              </div>
            </div>

            <a
              href={activeSkill.githubPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#3354f4] bg-[#e9efff] hover:bg-[#dce7ff] px-3 py-1.5 rounded-[7px] transition-colors"
            >
              查看源码 SKILL.md
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#686d8a]">
                核心定位
              </div>
              <p className="text-[14px] text-[#151633] mt-1 leading-relaxed font-medium">
                {activeSkill.oneLiner}
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFBFD] border border-[#e4e7f6] p-4">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#3354f4]">
                深层设计剖析
              </div>
              <p className="text-[13.5px] text-[#475569] mt-1.5 leading-relaxed">
                {activeSkill.deepInsight}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#e4e7f6] p-3.5">
                <div className="text-[11.5px] font-bold text-[#686d8a]">关键执行机制</div>
                <div className="text-[13px] font-semibold text-[#151633] mt-1">
                  {activeSkill.keyMechanism}
                </div>
              </div>
              <div className="rounded-xl border border-[#e4e7f6] p-3.5">
                <div className="text-[11.5px] font-bold text-[#686d8a]">体量与附带资产</div>
                <div className="text-[13px] font-mono text-[#151633] mt-1 flex flex-wrap items-center gap-1.5">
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
            <div className="rounded-xl bg-[#151633] p-4 text-[#E8F7FF]">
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
