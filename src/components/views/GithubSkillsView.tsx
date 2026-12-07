import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  X,
  Zap,
} from 'lucide-react'
import type {
  GithubSkillCategory,
  GithubSkillItem,
  GithubSkillsSnapshot,
} from '../../types'

interface GithubSkillsViewProps {
  snapshot: GithubSkillsSnapshot | null
  loading: boolean
  error: string | null
  initialSkillId?: string
  onSelectSkillHash?: (skillId?: string) => void
  onTestSkillInCompare?: (skill: GithubSkillItem) => void
}

const CATEGORY_TABS: { id: GithubSkillCategory; label: string }[] = [
  { id: 'all', label: '全部场景' },
  { id: 'frontend', label: '前端与设计' },
  { id: 'workflow', label: '工程工作流' },
  { id: 'quality', label: '排障与测试' },
  { id: 'automation', label: '自动化与部署' },
  { id: 'docs', label: '文档与办公' },
]

function formatStars(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function formatSyncTime(iso: string): string {
  if (!iso) return '已同步'
  try {
    const d = new Date(iso)
    const pad = (v: number) => String(v).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return iso
  }
}

/**
 * GitHub 热门技能中心（自动定时同步头部官方/高星原仓 + 静态安全审计 + 国内秒开一键安装）
 */
export function GithubSkillsView({
  snapshot,
  loading,
  error,
  initialSkillId,
  onSelectSkillHash,
  onTestSkillInCompare,
}: GithubSkillsViewProps) {
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<GithubSkillCategory>('all')
  const [safetyFilter, setSafetyFilter] = useState<'all' | 'verified' | 'scripted'>('all')
  const [query, setQuery] = useState('')
  const [activeSkill, setActiveSkill] = useState<GithubSkillItem | null>(null)
  const [installTab, setInstallTab] = useState<'unix' | 'windows' | 'upstream'>('unix')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [rawPreview, setRawPreview] = useState<string | null>(null)
  const [rawLoading, setRawLoading] = useState(false)

  // 根据 URL 锚点打开指定技能详情
  useEffect(() => {
    if (!initialSkillId || !snapshot) return
    const found = snapshot.skills.find((s) => s.id === initialSkillId || s.slug === initialSkillId)
    if (found) setActiveSkill(found)
  }, [initialSkillId, snapshot])

  // 打开详情弹窗时加载站内国内镜像 SKILL.md 原文
  useEffect(() => {
    if (!activeSkill) {
      setRawPreview(null)
      return
    }
    let cancelled = false
    setRawLoading(true)
    setRawPreview(null)
    const mirrorFetchUrl = `./raw/${activeSkill.id}/SKILL.md`
    fetch(mirrorFetchUrl)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((txt) => {
        if (!cancelled) setRawPreview(txt)
      })
      .catch(() => {
        if (!cancelled) setRawPreview('暂无法读取本地镜像原文，请直接点击右上角前往 GitHub 原仓查看。')
      })
      .finally(() => {
        if (!cancelled) setRawLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activeSkill])

  // Esc 关闭详情弹窗
  useEffect(() => {
    if (!activeSkill) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSkill(null)
        onSelectSkillHash?.(undefined)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeSkill, onSelectSkillHash])

  const filteredSkills = useMemo(() => {
    const skills = snapshot?.skills ?? []
    const q = query.trim().toLowerCase()
    return skills.filter((item) => {
      if (sourceFilter !== 'all' && item.sourceKey !== sourceFilter) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (safetyFilter === 'verified' && item.safety.level !== 'verified') return false
      if (safetyFilter === 'scripted' && item.safety.level === 'review') return false
      if (!q) return true
      return (
        item.slug.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.zhTitle.toLowerCase().includes(q) ||
        item.zhSummary.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sourceLabel.toLowerCase().includes(q) ||
        item.recommendedModel.toLowerCase().includes(q)
      )
    })
  }, [snapshot, sourceFilter, categoryFilter, safetyFilter, query])

  const copyText = (text: string, key: string) => {
    navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800)
  }

  const openSkill = (item: GithubSkillItem) => {
    setInstallTab('unix')
    setActiveSkill(item)
    onSelectSkillHash?.(item.id)
  }

  const closeSkill = () => {
    setActiveSkill(null)
    onSelectSkillHash?.(undefined)
  }

  const activeCommand = activeSkill
    ? installTab === 'unix'
      ? activeSkill.installCommand
      : installTab === 'windows'
        ? activeSkill.installPsCommand
        : activeSkill.upstreamCommand
    : ''

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 顶部横幅：同步源说明 + 本地接通引导 */}
      <section className="modernize-card p-6 sm:p-7 border border-[#e4e7f6] bg-gradient-to-br from-[#ece8ff]/65 via-white to-[#e9efff]/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#cfd5ee] text-[#3354f4] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                GitHub 热门原仓自动同步
              </span>
              {snapshot && (
                <span className="inline-flex items-center gap-1 text-[#4c506b] font-medium">
                  <RefreshCw className="w-3.5 h-3.5 text-[#3354f4]" />
                  最近同步：{formatSyncTime(snapshot.generatedAt)} · 共 {snapshot.totalSkills} 项
                </span>
              )}
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#151633] tracking-tight leading-tight">
              把 GitHub 顶流 Agent Skills，一条命令装进你的本地工具
            </h1>
            <p className="text-[14px] text-[#4c506b] leading-relaxed">
              无需自己找仓库、无需翻墙拉 raw 文件。定时同步官方与高星源的真实{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#e9efff] text-[#3354f4] text-[12.5px] font-semibold">
                SKILL.md
              </code>
              ，附静态安全审计与主力模型搭配建议，开箱支持 Codex、Claude Code、Antigravity 与 Cursor。
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <a
              href="/helper/"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#151633] hover:bg-[#262854] text-white text-[13.5px] font-semibold shadow-[0_10px_22px_-10px_rgba(21,22,51,0.55)] transition-colors"
            >
              <Download className="w-4 h-4" />
              下载桌面助手 · 一键接通模型
            </a>
            <a
              href="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#e9efff] text-[#3354f4] border border-[#cfd5ee] text-[13px] font-semibold transition-colors"
            >
              前往控制台获取 API 凭证
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 来源仓库过滤卡片 */}
        {snapshot && snapshot.sources.length > 0 && (
          <div className="mt-5 pt-5 border-t border-[#e4e7f6] flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-all cursor-pointer ${
                sourceFilter === 'all'
                  ? 'bg-[#3354f4] text-white border-[#3354f4] shadow-[0_8px_18px_-8px_rgba(51,84,244,0.55)]'
                  : 'bg-white text-[#151633] border-[#e4e7f6] hover:border-[#b7c8ff]'
              }`}
            >
              <span>全部来源</span>
              <span
                className={`text-[11.5px] px-1.5 py-0.5 rounded-full tabular-nums ${
                  sourceFilter === 'all' ? 'bg-white/20 text-white' : 'bg-[#f5f6fe] text-[#4c506b]'
                }`}
              >
                {snapshot.totalSkills}
              </span>
            </button>

            {snapshot.sources.map((src) => {
              const active = sourceFilter === src.key
              return (
                <button
                  key={src.key}
                  type="button"
                  onClick={() => setSourceFilter(active ? 'all' : src.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3354f4] text-white border-[#3354f4] shadow-[0_8px_18px_-8px_rgba(51,84,244,0.55)]'
                      : 'bg-white text-[#151633] border-[#e4e7f6] hover:border-[#b7c8ff]'
                  }`}
                >
                  <span>{src.label}</span>
                  <span
                    className={`inline-flex items-center gap-0.5 text-[11.5px] tabular-nums ${
                      active ? 'text-white/90' : 'text-[#4c506b]'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" />
                    {formatStars(src.stars)}
                  </span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-[#ece8ff] text-[#4b39c6]'
                    }`}
                  >
                    {src.count}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* 搜索与分类过滤栏 */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = categoryFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#151633] text-white shadow-xs'
                    : 'bg-white/90 text-[#4c506b] border border-[#e4e7f6] hover:border-[#b7c8ff] hover:text-[#3354f4]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-[260px]">
            <Search className="w-4 h-4 text-[#686d8a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索技能名、场景或推荐模型..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#e4e7f6] focus:border-[#3354f4] focus:outline-none text-[13px] text-[#151633] placeholder:text-[#686d8a]"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setSafetyFilter((cur) => (cur === 'verified' ? 'all' : 'verified'))
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12.5px] font-semibold border transition-colors cursor-pointer shrink-0 ${
              safetyFilter === 'verified'
                ? 'bg-[#e3f8ee] text-[#0f7b4b] border-[#bce8d2]'
                : 'bg-white text-[#4c506b] border-[#e4e7f6] hover:border-[#b7c8ff]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            仅看纯指令通过
          </button>
        </div>
      </section>

      {/* 加载与报错态 */}
      {loading && (
        <div className="modernize-card p-10 text-center text-[14px] text-[#4c506b] border border-[#e4e7f6]">
          正在加载 GitHub 热门技能快照...
        </div>
      )}

      {!loading && error && (
        <div className="modernize-card p-8 text-center border border-[#f5c2c0] bg-[#fde8e8]/60 text-[#b42318] text-[14px]">
          技能快照加载异常：{error}
        </div>
      )}

      {/* 技能卡片矩阵 */}
      {!loading && !error && (
        <>
          <div className="text-[12.5px] text-[#686d8a] font-medium px-1">
            当前展示 <strong className="text-[#151633] tabular-nums">{filteredSkills.length}</strong> 项热门技能
          </div>

          {filteredSkills.length === 0 ? (
            <div className="modernize-card p-12 text-center border border-[#e4e7f6] space-y-2">
              <div className="text-[15px] font-bold text-[#151633]">没有找到匹配的技能</div>
              <p className="text-[13px] text-[#4c506b]">试试切换仓库来源或清空搜索关键词。</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredSkills.map((item) => {
                const isVerified = item.safety.level === 'verified'
                const isReview = item.safety.level === 'review'
                const justCopied = copiedKey === `card-${item.id}`
                return (
                  <article
                    key={item.id}
                    className="modernize-card modernize-card-hover p-5 border border-[#e4e7f6] hover:border-[#b7c8ff] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#ece8ff] text-[#4b39c6]">
                          {item.sourceLabel}
                          <span className="opacity-70 tabular-nums">
                            ★{formatStars(item.repoStars)}
                          </span>
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isVerified
                              ? 'bg-[#e3f8ee] text-[#0f7b4b]'
                              : isReview
                                ? 'bg-[#fff1c7] text-[#734c00]'
                                : 'bg-[#e9efff] text-[#3354f4]'
                          }`}
                        >
                          {isReview ? (
                            <AlertTriangle className="w-3 h-3" />
                          ) : (
                            <ShieldCheck className="w-3 h-3" />
                          )}
                          {isVerified ? '审计通过' : isReview ? '含终端命令' : '含官方脚本'}
                        </span>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => openSkill(item)}
                          className="text-left group cursor-pointer"
                        >
                          <h2 className="text-[16.5px] font-extrabold text-[#151633] group-hover:text-[#3354f4] transition-colors leading-snug">
                            {item.zhTitle}
                          </h2>
                          <div className="font-mono text-[12px] text-[#686d8a] mt-0.5">
                            {item.slug}
                          </div>
                        </button>
                        <p className="text-[13px] text-[#4c506b] mt-2 leading-relaxed line-clamp-3">
                          {item.zhSummary || item.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[#eceef9]">
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1.5 text-[#4c506b] font-medium">
                          <Cpu className="w-3.5 h-3.5 text-[#3354f4]" />
                          推荐搭配
                        </span>
                        <span className="font-mono text-[11.5px] font-bold px-2 py-0.5 rounded-md bg-[#f5f6fe] text-[#151633] border border-[#e4e7f6]">
                          {item.recommendedModel}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyText(item.installCommand, `card-${item.id}`)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[12.5px] font-semibold transition-colors cursor-pointer ${
                            justCopied
                              ? 'bg-[#0f7b4b] text-white'
                              : 'bg-[#3354f4] hover:bg-[#2443d9] text-white'
                          }`}
                        >
                          {justCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              已复制安装命令
                            </>
                          ) : (
                            <>
                              <Terminal className="w-3.5 h-3.5" />
                              一键复制安装
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openSkill(item)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#f5f6fe] hover:bg-[#e9efff] text-[#151633] hover:text-[#3354f4] text-[12.5px] font-semibold transition-colors cursor-pointer"
                        >
                          <FileCode2 className="w-3.5 h-3.5" />
                          详情
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* 技能详情与多平台一键安装弹窗（Portal 挂载至 body 且 z-[200]，绝不被父级动画 transform 劫持或被顶栏遮挡） */}
      {activeSkill &&
        createPortal(
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
            <div
              className="fixed inset-0 bg-[#151633]/50 backdrop-blur-[3px]"
              onClick={closeSkill}
            />
            <div className="relative z-10 w-full max-w-3xl max-h-[86vh] bg-white rounded-2xl border border-[#e4e7f6] shadow-2xl flex flex-col overflow-hidden">
            {/* 头部 */}
            <div className="px-6 py-4 border-b border-[#e4e7f6] flex items-start justify-between gap-4 bg-[#f7f8ff]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#ece8ff] text-[#4b39c6]">
                    {activeSkill.sourceLabel} · {activeSkill.repo}
                  </span>
                  <span className="font-mono text-[11px] text-[#686d8a]">
                    commit {activeSkill.commitSha}
                  </span>
                </div>
                <h2 className="text-[20px] font-extrabold text-[#151633] mt-1.5 leading-snug">
                  {activeSkill.zhTitle}
                </h2>
                <div className="font-mono text-[12.5px] text-[#4c506b] mt-0.5">
                  {activeSkill.id}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeSkill.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#e4e7f6] hover:border-[#b7c8ff] text-[12px] font-semibold text-[#151633]"
                >
                  GitHub 原仓
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={closeSkill}
                  aria-label="关闭弹窗"
                  className="p-1.5 rounded-lg text-[#4c506b] hover:bg-[#e9efff] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 内容区 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* 摘要 + 安全审计 + 推荐模型 */}
              <div className="space-y-3">
                {activeSkill.zhSummary && (
                  <p className="text-[14.5px] text-[#151633] font-medium leading-relaxed">
                    {activeSkill.zhSummary}
                  </p>
                )}
                <p className="text-[13px] text-[#4c506b] leading-relaxed">
                  {activeSkill.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#f7f8ff] border border-[#e4e7f6]">
                    <div className="text-[11.5px] font-bold text-[#686d8a] uppercase tracking-wide">
                      静态安全审计
                    </div>
                    <div className="text-[13.5px] font-bold text-[#151633] mt-1">
                      {activeSkill.safety.label}
                    </div>
                    <ul className="mt-1 space-y-0.5 text-[12px] text-[#4c506b]">
                      {activeSkill.safety.notes.map((n) => (
                        <li key={n}>· {n}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#ece8ff]/55 border border-[#ded7ff]">
                    <div className="text-[11.5px] font-bold text-[#4b39c6] uppercase tracking-wide">
                      主力模型搭配建议
                    </div>
                    <div className="font-mono text-[14px] font-extrabold text-[#151633] mt-1">
                      {activeSkill.recommendedModel}
                    </div>
                    <p className="text-[12px] text-[#4c506b] mt-1 leading-relaxed">
                      {activeSkill.recommendedReason}
                    </p>
                  </div>
                </div>
              </div>

              {/* 三种一键安装方式 */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[13.5px] font-bold text-[#151633] inline-flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-[#3354f4]" />
                    安装到本地 AI 编程工具
                  </div>
                  <div className="inline-flex rounded-lg bg-[#f5f6fe] p-0.5 border border-[#e4e7f6] text-[12px]">
                    <button
                      type="button"
                      onClick={() => setInstallTab('unix')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        installTab === 'unix'
                          ? 'bg-white text-[#3354f4] shadow-xs'
                          : 'text-[#4c506b]'
                      }`}
                    >
                      macOS / Linux（国内直连）
                    </button>
                    <button
                      type="button"
                      onClick={() => setInstallTab('windows')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        installTab === 'windows'
                          ? 'bg-white text-[#3354f4] shadow-xs'
                          : 'text-[#4c506b]'
                      }`}
                    >
                      Windows
                    </button>
                    <button
                      type="button"
                      onClick={() => setInstallTab('upstream')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                        installTab === 'upstream'
                          ? 'bg-white text-[#3354f4] shadow-xs'
                          : 'text-[#4c506b]'
                      }`}
                    >
                      上游 npx
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#151633] text-[#eef0ff] p-3.5 flex items-center justify-between gap-3">
                  <code className="text-[12.5px] font-mono break-all leading-relaxed">
                    {activeCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(activeCommand, `modal-${installTab}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3354f4] hover:bg-[#2443d9] text-white text-[12px] font-semibold shrink-0 cursor-pointer"
                  >
                    {copiedKey === `modal-${installTab}` ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        复制命令
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[12px] text-[#686d8a]">
                  国内直连脚本自动将镜像{' '}
                  <code className="font-mono">SKILL.md</code> 写入{' '}
                  <code className="font-mono">~/.codex/skills</code>、
                  <code className="font-mono">~/.claude/skills</code> 与{' '}
                  <code className="font-mono">~/.agents/skills</code>，重开客户端即可触发。
                </p>
              </div>

              {/* SKILL.md 站内镜像源码预览 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[13.5px] font-bold text-[#151633] inline-flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-[#4b39c6]" />
                    SKILL.md 镜像原文预览（约 {activeSkill.words} 词）
                  </div>
                  {rawPreview && (
                    <button
                      type="button"
                      onClick={() => copyText(rawPreview, 'modal-raw')}
                      className="text-[12px] font-semibold text-[#3354f4] hover:underline cursor-pointer"
                    >
                      {copiedKey === 'modal-raw' ? '已复制原文' : '复制全文'}
                    </button>
                  )}
                </div>
                <pre className="max-h-[260px] overflow-auto rounded-xl bg-[#f7f8ff] border border-[#e4e7f6] p-4 text-[12px] font-mono text-[#151633] whitespace-pre-wrap leading-relaxed">
                  {rawLoading ? '正在加载站内镜像源码...' : rawPreview}
                </pre>
              </div>
            </div>

            {/* 底部转化闭环：一键接通 YDATA AI 网关 */}
            <div className="px-6 py-3.5 border-t border-[#e4e7f6] bg-gradient-to-r from-[#ece8ff]/70 to-[#e9efff]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[12.5px] text-[#151633]">
                装好技能后，搭配{' '}
                <strong className="font-mono text-[#3354f4]">{activeSkill.recommendedModel}</strong>{' '}
                直连运行效果更稳
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onTestSkillInCompare && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeSkill
                      setActiveSkill(null)
                      onTestSkillInCompare(target)
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#3354f4] hover:bg-[#2443d9] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    在试驾台实测
                  </button>
                )}
                <a
                  href="/helper/"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#151633] hover:bg-[#262854] text-white text-[12.5px] font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  桌面助手一键配好
                </a>
                <a
                  href="/dashboard"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white hover:bg-[#e9efff] text-[#3354f4] border border-[#cfd5ee] text-[12.5px] font-semibold transition-colors"
                >
                  获取凭证
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  )
}
