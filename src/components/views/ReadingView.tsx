import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Search, X } from 'lucide-react'

interface ReadingArticle {
  id: string
  category: '财商' | '情商' | '智商' | string
  display_title: string
  raw_question: string
  created_at: string
  upvotes: number
  body: string
  analysis?: {
    insight?: string
    structure?: string[]
    craft?: string
  }
}

interface ReadingCorpusPayload {
  meta?: {
    total?: number
    last_sync?: {
      last_sync_at?: string
    }
  }
  articles: ReadingArticle[]
}

interface ReadingUserState {
  starred: Record<string, boolean>
  notes: Record<string, string>
  clips: Record<string, string[]>
}

const STORAGE_KEY = 'ydata_reading_state_v1'
const YEAR_OPTIONS = ['全部', '2026', '2025', '2024', '2023', '2022', '经典'] as const
const CATEGORY_OPTIONS = ['全部', '财商', '情商', '智商', '收藏'] as const

type YearFilter = (typeof YEAR_OPTIONS)[number]
type CategoryFilter = (typeof CATEGORY_OPTIONS)[number]

function loadUserState(): ReadingUserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        starred: parsed.starred || {},
        notes: parsed.notes || {},
        clips: parsed.clips || {},
      }
    }
  } catch {
    // 忽略隐私模式读取异常
  }
  return { starred: {}, notes: {}, clips: {} }
}

function getYearBucket(createdAt: string): YearFilter {
  const y = String(createdAt || '').slice(0, 4)
  if (y === '2026' || y === '2025' || y === '2024' || y === '2023' || y === '2022') {
    return y
  }
  return '经典'
}

function formatPopularity(upvotes: number): string {
  if (!upvotes || upvotes <= 0) return '编辑精选'
  if (upvotes >= 10000) return `${(upvotes / 10000).toFixed(1).replace(/\.0$/, '')}万赞`
  return `${upvotes}赞`
}

interface ReadingViewProps {
  initialYear?: YearFilter
  initialCategory?: CategoryFilter
}

/**
 * 高赞长文研读板块（严格遵循 Ant Design v6.7.2 官方亮色 Design Token 与极简哲学）
 * - 默认极简两栏：左侧 288px 纯净目录（严格 2 行）+ 右侧 77%+ 大留白正文画布
 * - 写作拆解与感悟笔记全部收进按需右侧 Ant Design Drawer，默认完全隐藏零干扰
 */
export function ReadingView({
  initialYear = '全部',
  initialCategory = '全部',
}: ReadingViewProps) {
  const [articles, setArticles] = useState<ReadingArticle[]>([])
  const [lastSyncAt, setLastSyncAt] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [yearFilter, setYearFilter] = useState<YearFilter>(initialYear)
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(initialCategory)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentId, setCurrentId] = useState<string>('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userState, setUserState] = useState<ReadingUserState>(loadUserState)
  const [toastMsg, setToastMsg] = useState<string>('')
  const [noteSavedTip, setNoteSavedTip] = useState<string>('笔记自动保存于本机')
  const [clipPopup, setClipPopup] = useState<{ text: string; x: number; y: number } | null>(null)

  const readerScrollRef = useRef<HTMLDivElement>(null)
  const articleBodyRef = useRef<HTMLElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  // 响应外部快捷入口切换初始筛选
  useEffect(() => {
    setYearFilter(initialYear)
    setCategoryFilter(initialCategory)
  }, [initialYear, initialCategory])

  // 异步按需拉取研读语料，不膨胀主应用 bundle
  useEffect(() => {
    let active = true
    setLoading(true)
    fetch('./data/reading-articles.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<ReadingCorpusPayload>
      })
      .then((payload) => {
        if (!active) return
        const list = Array.isArray(payload.articles) ? payload.articles : []
        setArticles(list)
        setLastSyncAt(payload.meta?.last_sync?.last_sync_at || '')
        if (list.length > 0) {
          setCurrentId((prev) => prev || list[0].id)
        }
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(err instanceof Error ? err.message : '数据加载失败')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const persistUserState = (next: ReadingUserState) => {
    setUserState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // 忽略隐私模式写入限制
    }
  }

  const showToast = (msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2000)
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return articles.filter((a) => {
      if (yearFilter !== '全部' && getYearBucket(a.created_at) !== yearFilter) return false
      if (categoryFilter === '收藏' && !userState.starred[a.id]) return false
      if (
        (categoryFilter === '财商' || categoryFilter === '情商' || categoryFilter === '智商') &&
        a.category !== categoryFilter
      ) {
        return false
      }
      if (q && !`${a.display_title} ${a.raw_question} ${a.body}`.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [articles, yearFilter, categoryFilter, searchQuery, userState.starred])

  const currentArticle = useMemo(() => {
    return filtered.find((a) => a.id === currentId) || filtered[0] || null
  }, [filtered, currentId])

  // 筛选变化后自动同步选中项并滚回文章顶部
  useEffect(() => {
    if (currentArticle && currentArticle.id !== currentId) {
      setCurrentId(currentArticle.id)
    }
  }, [currentArticle, currentId])

  useEffect(() => {
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0
    }
  }, [currentArticle?.id])

  // 键盘上下键切篇 + Esc 关闭抽屉
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        setClipPopup(null)
        return
      }
      const tag = (document.activeElement?.tagName || '').toUpperCase()
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && filtered.length > 0 && currentArticle) {
        const idx = filtered.findIndex((x) => x.id === currentArticle.id)
        if (idx < 0) return
        const nextIdx =
          e.key === 'ArrowDown' ? Math.min(filtered.length - 1, idx + 1) : Math.max(0, idx - 1)
        if (nextIdx !== idx) {
          e.preventDefault()
          setCurrentId(filtered[nextIdx].id)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filtered, currentArticle])

  // 划词摘录浮窗监听
  useEffect(() => {
    const onMouseUp = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('[data-clip-btn="true"]')) return
      const sel = window.getSelection()
      const text = (sel?.toString() || '').trim()
      if (
        articleBodyRef.current &&
        sel &&
        sel.rangeCount > 0 &&
        articleBodyRef.current.contains(sel.anchorNode) &&
        text.length >= 8
      ) {
        const rect = sel.getRangeAt(0).getBoundingClientRect()
        setClipPopup({
          text,
          x: Math.max(12, Math.min(window.innerWidth - 96, rect.left + rect.width / 2 - 36)),
          y: Math.max(72, rect.top - 36),
        })
      } else {
        setClipPopup(null)
      }
    }
    document.addEventListener('mouseup', onMouseUp)
    return () => document.removeEventListener('mouseup', onMouseUp)
  }, [])

  const handleToggleStar = (id: string) => {
    persistUserState({
      ...userState,
      starred: { ...userState.starred, [id]: !userState.starred[id] },
    })
  }

  const handleNoteChange = (id: string, value: string) => {
    persistUserState({
      ...userState,
      notes: { ...userState.notes, [id]: value },
    })
    setNoteSavedTip('已自动保存')
  }

  const handleAddClip = () => {
    if (!clipPopup || !currentArticle) return
    const prevList = userState.clips[currentArticle.id] || []
    if (!prevList.includes(clipPopup.text)) {
      persistUserState({
        ...userState,
        clips: {
          ...userState.clips,
          [currentArticle.id]: [...prevList, clipPopup.text],
        },
      })
      showToast('已摘录到抽屉笔记')
    }
    setClipPopup(null)
    window.getSelection()?.removeAllRanges()
  }

  const handleDeleteClip = (articleId: string, idx: number) => {
    const nextList = [...(userState.clips[articleId] || [])]
    nextList.splice(idx, 1)
    persistUserState({
      ...userState,
      clips: { ...userState.clips, [articleId]: nextList },
    })
  }

  const handleCopyArticle = () => {
    if (!currentArticle) return
    navigator.clipboard?.writeText(currentArticle.body).then(
      () => showToast('已复制全文'),
      () => showToast('请手动选择复制'),
    )
  }

  const handleExportMarkdown = () => {
    const lines = ['# 研读感悟与金句摘录\n']
    let count = 0
    for (const a of articles) {
      const note = (userState.notes[a.id] || '').trim()
      const clips = userState.clips[a.id] || []
      const starred = !!userState.starred[a.id]
      if (!note && clips.length === 0 && !starred) continue
      count++
      lines.push(`## [${a.created_at.slice(0, 4)} · ${a.category}] ${a.display_title}`)
      if (a.analysis?.insight) lines.push(`- 核心启发：${a.analysis.insight}`)
      if (note) lines.push(`\n**感悟：**\n${note}`)
      if (clips.length > 0) {
        lines.push('\n**摘录：**')
        clips.forEach((c) => lines.push(`> ${c}`))
      }
      lines.push('\n---\n')
    }
    if (count === 0) {
      showToast('暂无可导出的笔记或收藏')
      return
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `研读笔记_${new Date().toISOString().slice(0, 10)}.md`
    link.click()
    URL.revokeObjectURL(url)
    showToast(`已导出 ${count} 篇笔记`)
  }

  const currentClips = currentArticle ? userState.clips[currentArticle.id] || [] : []
  const currentSteps = (currentArticle?.analysis?.structure || []).slice(0, 3)

  return (
    <div
      className="flex flex-col bg-[#f5f5f5] text-[rgba(0,0,0,0.88)]"
      style={{
        height: 'calc(100vh - 64px)',
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
      }}
    >
      {/* 极简二级工具栏：年份 Segmented + 搜索 + 按需抽屉开关（严格 32px Ant Design 控件） */}
      <div className="h-[52px] shrink-0 bg-white border-b border-[#f0f0f0] px-4 sm:px-6 flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-[2px] h-[32px] rounded-[6px] bg-[#f5f5f5] gap-[2px] overflow-x-auto"
          role="radiogroup"
          aria-label="按年份筛选"
        >
          {YEAR_OPTIONS.map((y) => {
            const active = yearFilter === y
            return (
              <button
                key={y}
                type="button"
                onClick={() => setYearFilter(y)}
                className={`h-[28px] px-3 rounded-[4px] text-[14px] whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-white text-[rgba(0,0,0,0.88)] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)]'
                    : 'bg-transparent text-[rgba(0,0,0,0.65)] hover:text-[rgba(0,0,0,0.88)]'
                }`}
              >
                {y}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 w-[210px] h-[32px] px-[11px] rounded-[6px] border border-[#d9d9d9] bg-white hover:border-[#4096ff] focus-within:border-[#1677ff] focus-within:shadow-[0_0_0_2px_rgba(5,145,255,0.1)] transition-all duration-200">
            <Search className="w-3.5 h-3.5 text-[rgba(0,0,0,0.25)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索文章"
              className="w-full bg-transparent text-[14px] text-[rgba(0,0,0,0.88)] placeholder:text-[rgba(0,0,0,0.25)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="h-[32px] px-[15px] rounded-[6px] border border-[#d9d9d9] bg-white text-[14px] text-[rgba(0,0,0,0.88)] shadow-[0_2px_0_rgba(0,0,0,0.02)] hover:border-[#4096ff] hover:text-[#4096ff] transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            拆解与笔记
          </button>
        </div>
      </div>

      {/* 极简两栏主体：左侧 288px 目录 + 右侧大留白纯正文画布 */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[288px_1fr] overflow-hidden">
        {/* 左侧极净目录 */}
        <aside className="bg-white border-r border-[#f0f0f0] flex flex-col min-h-0 max-h-[38vh] md:max-h-none border-b md:border-b-0">
          <nav
            className="flex items-center justify-between px-3 border-b border-[#f0f0f0] shrink-0"
            role="tablist"
          >
            {CATEGORY_OPTIONS.map((c) => {
              const active = categoryFilter === c
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(c)}
                  className={`relative py-3 px-1.5 text-[14px] whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'text-[#1677ff] font-medium'
                      : 'text-[rgba(0,0,0,0.65)] hover:text-[#4096ff]'
                  }`}
                >
                  {c}
                  {active && (
                    <span className="absolute left-0.5 right-0.5 bottom-0 h-[2px] bg-[#1677ff]" />
                  )}
                </button>
              )
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-2">
            {loading ? (
              <div className="py-12 text-center text-[14px] text-[rgba(0,0,0,0.45)]">
                加载精选长文中...
              </div>
            ) : loadError ? (
              <div className="py-12 text-center text-[14px] text-[#ff4d4f]">
                加载失败：{loadError}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-[14px] text-[rgba(0,0,0,0.45)]">
                该筛选下暂无文章
              </div>
            ) : (
              filtered.map((a) => {
                const selected = currentArticle?.id === a.id
                const year = a.created_at.slice(0, 4)
                return (
                  <div
                    key={a.id}
                    onClick={() => setCurrentId(a.id)}
                    className={`px-3 py-3 rounded-[6px] mb-[2px] cursor-pointer transition-colors duration-200 ${
                      selected ? 'bg-[#e6f4ff]' : 'hover:bg-[#fafafa]'
                    }`}
                  >
                    <div
                      title={a.display_title}
                      className={`text-[14px] leading-[1.5] truncate mb-1 ${
                        selected
                          ? 'text-[#0958d9] font-medium'
                          : 'text-[rgba(0,0,0,0.88)] font-normal'
                      }`}
                    >
                      {a.display_title}
                    </div>
                    <div className="text-[12px] text-[rgba(0,0,0,0.45)] flex items-center justify-between">
                      <span>
                        {year} · {a.category} · {formatPopularity(a.upvotes)}
                      </span>
                      {userState.starred[a.id] && <span className="text-[#faad14]">★</span>}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-[#f0f0f0] text-[12px] text-[rgba(0,0,0,0.45)] flex items-center justify-between shrink-0">
            <span>{filtered.length} 篇</span>
            <span title={lastSyncAt ? `每周一自动同步 · 上次 ${lastSyncAt}` : '每周一自动同步'}>
              {lastSyncAt ? `同步 ${lastSyncAt.slice(5, 10)}` : '每周一同步'}
            </span>
          </div>
        </aside>

        {/* 右侧大留白纯正文画布 */}
        <section
          ref={readerScrollRef}
          className="overflow-y-auto px-4 sm:px-10 pt-8 pb-20 bg-[#f5f5f5]"
        >
          <div className="max-w-[760px] mx-auto bg-white border border-[#f0f0f0] rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_1px_6px_-1px_rgba(0,0,0,0.03),0_2px_4px_rgba(0,0,0,0.03)] px-6 sm:px-12 pt-10 pb-14">
            {loading ? (
              <div className="py-16 text-center text-[14px] text-[rgba(0,0,0,0.45)]">加载中...</div>
            ) : !currentArticle ? (
              <div className="py-16 text-center text-[14px] text-[rgba(0,0,0,0.45)]">
                请从左侧选择一篇文章开始阅读
              </div>
            ) : (
              <>
                <h1 className="m-0 mb-3 text-[24px] leading-[1.38] font-semibold text-[rgba(0,0,0,0.88)]">
                  {currentArticle.display_title}
                </h1>

                <div className="flex items-center justify-between gap-3 pb-5 mb-7 border-b border-[#f0f0f0] text-[12px] text-[rgba(0,0,0,0.45)]">
                  <span>
                    {currentArticle.created_at} · {currentArticle.category} ·{' '}
                    {formatPopularity(currentArticle.upvotes)}
                  </span>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleStar(currentArticle.id)}
                      className={`h-[28px] px-2.5 rounded-[6px] text-[13px] transition-colors duration-200 cursor-pointer hover:bg-[rgba(0,0,0,0.04)] ${
                        userState.starred[currentArticle.id]
                          ? 'text-[#1677ff]'
                          : 'text-[rgba(0,0,0,0.65)]'
                      }`}
                    >
                      {userState.starred[currentArticle.id] ? '已收藏' : '收藏'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyArticle}
                      className="h-[28px] px-2.5 rounded-[6px] text-[13px] text-[rgba(0,0,0,0.65)] hover:text-[rgba(0,0,0,0.88)] hover:bg-[rgba(0,0,0,0.04)] transition-colors duration-200 cursor-pointer"
                    >
                      复制
                    </button>
                  </div>
                </div>

                <article
                  ref={articleBodyRef}
                  className="text-[16px] leading-[1.95] text-[rgba(0,0,0,0.88)]"
                >
                  {currentArticle.body
                    .split(/\n\n+/)
                    .filter((p) => p.trim())
                    .map((para, idx) => (
                      <p key={idx} className="m-0 mb-5 last:mb-0 text-justify">
                        {para.trim()}
                      </p>
                    ))}
                </article>
              </>
            )}
          </div>
        </section>
      </div>

      {/* 按需唤出的极简 Ant Design Drawer */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 bg-black/25 z-40 transition-opacity duration-200 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        aria-hidden={!drawerOpen}
        className={`fixed top-0 right-0 bottom-0 w-[400px] max-w-[92vw] bg-white shadow-[0_6px_16px_rgba(0,0,0,0.08),0_3px_6px_-4px_rgba(0,0,0,0.12),0_9px_28px_8px_rgba(0,0,0,0.05)] z-50 flex flex-col transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-[56px] px-6 border-b border-[#f0f0f0] flex items-center justify-between shrink-0">
          <span className="text-[16px] font-semibold text-[rgba(0,0,0,0.88)]">拆解与笔记</span>
          <button
            type="button"
            aria-label="关闭抽屉"
            onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[rgba(0,0,0,0.45)] hover:text-[rgba(0,0,0,0.88)] hover:bg-[rgba(0,0,0,0.04)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <div className="text-[12px] font-semibold text-[rgba(0,0,0,0.45)] mb-2">核心启发</div>
            <p className="m-0 text-[14px] leading-[1.7] text-[rgba(0,0,0,0.88)]">
              {currentArticle?.analysis?.insight || '—'}
            </p>
          </div>

          <div>
            <div className="text-[12px] font-semibold text-[rgba(0,0,0,0.45)] mb-2">文章骨架</div>
            {currentSteps.length > 0 ? (
              <ul className="m-0 p-0 list-none">
                {currentSteps.map((step, i) => (
                  <li
                    key={i}
                    className="relative flex items-start gap-2.5 pb-2.5 last:pb-0 text-[14px] leading-[1.6] text-[rgba(0,0,0,0.88)]"
                  >
                    {i < currentSteps.length - 1 && (
                      <span className="absolute left-[10px] top-[22px] bottom-[2px] w-[1px] bg-[#f0f0f0]" />
                    )}
                    <span className="w-[21px] h-[21px] rounded-full bg-[#e6f4ff] text-[#1677ff] text-[12px] font-semibold inline-flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 text-[14px] text-[rgba(0,0,0,0.45)]">—</p>
            )}
          </div>

          <div>
            <div className="text-[12px] font-semibold text-[rgba(0,0,0,0.45)] mb-2">
              去 AI 味技法
            </div>
            <p className="m-0 text-[14px] leading-[1.7] text-[rgba(0,0,0,0.88)]">
              {currentArticle?.analysis?.craft || '—'}
            </p>
          </div>

          {currentArticle && (
            <div>
              <div className="text-[12px] font-semibold text-[rgba(0,0,0,0.45)] mb-2">我的感悟</div>
              <textarea
                value={userState.notes[currentArticle.id] || ''}
                onChange={(e) => handleNoteChange(currentArticle.id, e.target.value)}
                placeholder="记一两句读后感或可借用的角度..."
                className="w-full min-h-[100px] px-[11px] py-2 rounded-[6px] border border-[#d9d9d9] bg-white text-[14px] leading-[1.57] text-[rgba(0,0,0,0.88)] placeholder:text-[rgba(0,0,0,0.25)] hover:border-[#4096ff] focus:border-[#1677ff] focus:shadow-[0_0_0_2px_rgba(5,145,255,0.1)] focus:outline-none resize-y transition-all"
              />
            </div>
          )}

          <div>
            <div className="text-[12px] font-semibold text-[rgba(0,0,0,0.45)] mb-2">
              金句摘录（{currentClips.length}）
            </div>
            {currentClips.length === 0 ? (
              <p className="m-0 text-[12px] text-[rgba(0,0,0,0.45)]">
                在正文中鼠标划选句子即可摘录。
              </p>
            ) : (
              <div className="space-y-2">
                {currentClips.map((c, idx) => (
                  <div
                    key={idx}
                    className="px-2.5 py-2 bg-[#fafafa] border-l-2 border-[#1677ff] rounded-r-[4px] text-[12px] leading-[1.6] text-[rgba(0,0,0,0.65)] flex items-start justify-between gap-2"
                  >
                    <span>{c}</span>
                    {currentArticle && (
                      <button
                        type="button"
                        onClick={() => handleDeleteClip(currentArticle.id, idx)}
                        className="text-[rgba(0,0,0,0.45)] hover:text-[#ff4d4f] cursor-pointer shrink-0"
                        aria-label="删除摘录"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3 border-t border-[#f0f0f0] flex items-center justify-between shrink-0">
          <span className="text-[12px] text-[rgba(0,0,0,0.45)]">{noteSavedTip}</span>
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="h-[32px] px-[15px] rounded-[6px] border border-[#d9d9d9] bg-white text-[14px] text-[rgba(0,0,0,0.88)] shadow-[0_2px_0_rgba(0,0,0,0.02)] hover:border-[#4096ff] hover:text-[#4096ff] transition-all cursor-pointer"
          >
            导出 Markdown
          </button>
        </div>
      </aside>

      {/* 划词摘录浮窗 */}
      {clipPopup && (
        <button
          type="button"
          data-clip-btn="true"
          onClick={handleAddClip}
          style={{ left: clipPopup.x, top: clipPopup.y }}
          className="fixed z-50 h-[30px] px-3 rounded-[6px] bg-black/85 hover:bg-[#1677ff] text-white text-[12px] shadow-[0_6px_16px_rgba(0,0,0,0.16)] cursor-pointer"
        >
          + 摘录
        </button>
      )}

      {/* Ant Design 顶部轻提示 */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-white text-[14px] text-[rgba(0,0,0,0.88)] shadow-[0_6px_16px_rgba(0,0,0,0.08),0_3px_6px_-4px_rgba(0,0,0,0.12),0_9px_28px_8px_rgba(0,0,0,0.05)]">
          <span className="w-4 h-4 rounded-full bg-[#52c41a] text-white inline-flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[2.5]" />
          </span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  )
}
