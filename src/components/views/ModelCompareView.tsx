import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Cpu,
  Download,
  KeyRound,
  Lock,
  LogIn,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  X,
  Zap,
} from 'lucide-react'
import type { GithubSkillItem } from '../../types'
import {
  createSelfCompareToken,
  fetchCurrentUser,
  fetchTokenAvailableModels,
  fetchUserGroups,
  fetchUserTokens,
  PREFERRED_COMPARE_MODELS,
  revealTokenSecret,
  streamChatCompletion,
  type YdataGroupOption,
  type YdataTokenRow,
  type YdataUserProfile,
} from '../../utils/ydataAccount'

interface ModelCompareViewProps {
  attachedSkill: GithubSkillItem | null
  onClearAttachedSkill: () => void
  onGoGithubSkills: () => void
}

interface CompareLaneState {
  model: string
  status: 'idle' | 'streaming' | 'done' | 'error'
  content: string
  reasoning: string
  error: string | null
  ttftMs: number | null
  totalMs: number | null
  chars: number
}

const SCENARIO_PRESETS = [
  {
    id: 'debug-race',
    label: '排查并发竞态 Bug',
    prompt:
      '我有一个 React 搜索框，快速连续输入关键词时，早发出的旧接口偶尔比新接口更晚返回，把最新的列表结果覆盖掉了。请给出根因分析、最小可运行修复代码，以及一条自动化回归测试用例。',
  },
  {
    id: 'ui-component',
    label: '写高质感前端组件',
    prompt:
      '请用 React + TypeScript + Tailwind CSS 写一个「密钥安全管理卡片」组件：支持一键脱敏/显示、复制倒计时反馈、独立额度进度条展示与停用二次确认，要求代码可直接落地且无外部依赖。',
  },
  {
    id: 'sql-tuning',
    label: '定位慢 SQL 瓶颈',
    prompt:
      'MySQL 8.0 订单表 `orders` 有 3000 万行，查询 `WHERE user_id = ? AND status IN (1,2) ORDER BY created_at DESC LIMIT 20 OFFSET 20000` 耗时 4.8 秒。请给出索引设计、游标分页改写方案以及 EXPLAIN 核验清单。',
  },
  {
    id: 'arch-review',
    label: '审查接口安全漏洞',
    prompt:
      '请审查以下设计并列出前 5 个高危安全风险与修复方案：用户在前端传入 `redirect_url` 和 `target_file`，服务端直接 `302` 跳转或在 `/data/uploads/` 拼接读取文件并返回。',
  },
]

function makeInitialLanes(models: string[]): CompareLaneState[] {
  return models.map((model) => ({
    model,
    status: 'idle',
    content: '',
    reasoning: '',
    error: null,
    ttftMs: null,
    totalMs: null,
    chars: 0,
  }))
}

/**
 * YDATA AI 模型试驾台（严格用户登录后使用本人令牌与额度，仅展示响应速度与输出质量）
 */
export function ModelCompareView({
  attachedSkill,
  onClearAttachedSkill,
  onGoGithubSkills,
}: ModelCompareViewProps) {
  const [authChecking, setAuthChecking] = useState(true)
  const [user, setUser] = useState<YdataUserProfile | null>(null)
  const [groups, setGroups] = useState<YdataGroupOption[]>([])
  const [tokens, setTokens] = useState<YdataTokenRow[]>([])
  const [selectedTokenId, setSelectedTokenId] = useState<number | null>(null)
  const [createGroup, setCreateGroup] = useState<string>('default')
  const [creatingToken, setCreatingToken] = useState(false)
  const [tokenError, setTokenError] = useState<string | null>(null)

  // 令牌密钥仅驻留内存，绝不写入 localStorage / sessionStorage
  const secretCacheRef = useRef<Map<number, string>>(new Map())
  const [availableModels, setAvailableModels] = useState<string[]>(PREFERRED_COMPARE_MODELS)
  const [loadingModels, setLoadingModels] = useState(false)

  const [laneCount, setLaneCount] = useState<2 | 3>(3)
  const [lanes, setLanes] = useState<CompareLaneState[]>(() =>
    makeInitialLanes(PREFERRED_COMPARE_MODELS),
  )
  const [prompt, setPrompt] = useState(SCENARIO_PRESETS[0].prompt)
  const [skillSystemPrompt, setSkillSystemPrompt] = useState<string>('')
  const [skillPromptLoading, setSkillPromptLoading] = useState(false)
  const [showSkillPreview, setShowSkillPreview] = useState(false)
  const [copiedLane, setCopiedLane] = useState<number | null>(null)

  const controllersRef = useRef<Map<number, AbortController>>(new Map())

  const isAnyStreaming = lanes.some((l) => l.status === 'streaming')
  const usableTokens = useMemo(() => tokens.filter((t) => t.usable), [tokens])
  const selectedToken = useMemo(
    () => usableTokens.find((t) => t.id === selectedTokenId) ?? null,
    [usableTokens, selectedTokenId],
  )

  const loginRedirectHref = useMemo(() => {
    const target = attachedSkill
      ? `/skills/#/compare/${attachedSkill.id}`
      : '/skills/#/compare'
    return `/sign-in?redirect=${encodeURIComponent(target)}`
  }, [attachedSkill])

  // 加载附带的 GitHub Skill 镜像原文作为 System Prompt
  useEffect(() => {
    if (!attachedSkill) {
      setSkillSystemPrompt('')
      setShowSkillPreview(false)
      return
    }
    let cancelled = false
    setSkillPromptLoading(true)
    fetch(`./raw/${attachedSkill.id}/SKILL.md`)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((txt) => {
        if (!cancelled) setSkillSystemPrompt(txt)
      })
      .catch(() => {
        if (!cancelled) {
          setSkillSystemPrompt(
            `Apply the "${attachedSkill.name}" skill (${attachedSkill.description}) strictly to the user's request.`,
          )
        }
      })
      .finally(() => {
        if (!cancelled) setSkillPromptLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [attachedSkill])

  // 检测同域登录态并加载用户自己的令牌列表
  const loadAccountState = async () => {
    setAuthChecking(true)
    setTokenError(null)
    try {
      const profile = await fetchCurrentUser()
      setUser(profile)
      if (!profile) {
        setTokens([])
        setGroups([])
        setSelectedTokenId(null)
        return
      }
      const [userTokens, userGroups] = await Promise.all([
        fetchUserTokens(profile.id),
        fetchUserGroups(profile.id),
      ])
      setTokens(userTokens)
      setGroups(userGroups)
      const defaultGrp =
        userGroups.find((g) => g.name === profile.group)?.name ||
        userGroups[0]?.name ||
        profile.group ||
        'default'
      setCreateGroup(defaultGrp)

      const firstUsable = userTokens.find((t) => t.usable)
      setSelectedTokenId((prev) => {
        if (prev && userTokens.some((t) => t.id === prev && t.usable)) return prev
        return firstUsable ? firstUsable.id : null
      })
    } catch (err: unknown) {
      setTokenError(err instanceof Error ? err.message : '读取账户状态失败')
    } finally {
      setAuthChecking(false)
    }
  }

  useEffect(() => {
    loadAccountState()
    return () => {
      controllersRef.current.forEach((c) => c.abort())
      controllersRef.current.clear()
    }
  }, [])

  // 当用户切换本人令牌时，加载该令牌真实有权限调用的模型清单
  useEffect(() => {
    if (!user || !selectedToken) return
    let cancelled = false
    setLoadingModels(true)
    setTokenError(null)

    const resolveModels = async () => {
      try {
        let secret = secretCacheRef.current.get(selectedToken.id)
        if (!secret) {
          secret = await revealTokenSecret(user.id, selectedToken.id)
          secretCacheRef.current.set(selectedToken.id, secret)
        }
        const models = await fetchTokenAvailableModels(secret)
        if (cancelled) return
        if (models.length > 0) {
          setAvailableModels(models)
          setLanes((prev) =>
            prev.map((lane, idx) => {
              if (models.includes(lane.model)) return lane
              const fallback =
                models[idx] || models[0] || PREFERRED_COMPARE_MODELS[idx % PREFERRED_COMPARE_MODELS.length]
              return { ...lane, model: fallback }
            }),
          )
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setTokenError(err instanceof Error ? err.message : '读取令牌模型权限失败')
        }
      } finally {
        if (!cancelled) setLoadingModels(false)
      }
    }

    resolveModels()
    return () => {
      cancelled = true
    }
  }, [user, selectedToken])

  // 切换 2 列 / 3 列
  const handleLaneCountChange = (nextCount: 2 | 3) => {
    setLaneCount(nextCount)
    setLanes((prev) => {
      if (nextCount === prev.length) return prev
      if (nextCount < prev.length) {
        controllersRef.current.get(2)?.abort()
        controllersRef.current.delete(2)
        return prev.slice(0, nextCount)
      }
      const used = new Set(prev.map((l) => l.model))
      const extraModel =
        availableModels.find((m) => !used.has(m)) ||
        availableModels[0] ||
        PREFERRED_COMPARE_MODELS[2]
      return [...prev, ...makeInitialLanes([extraModel])]
    })
  }

  const handleCreateSelfToken = async () => {
    if (!user) return
    setCreatingToken(true)
    setTokenError(null)
    try {
      const created = await createSelfCompareToken(user.id, createGroup)
      const latest = await fetchUserTokens(user.id)
      setTokens(latest)
      setSelectedTokenId(created.id)
    } catch (err: unknown) {
      setTokenError(err instanceof Error ? err.message : '创建试驾令牌失败')
    } finally {
      setCreatingToken(false)
    }
  }

  const stopAllLanes = () => {
    controllersRef.current.forEach((c) => c.abort())
    controllersRef.current.clear()
  }

  const stopSingleLane = (index: number) => {
    controllersRef.current.get(index)?.abort()
    controllersRef.current.delete(index)
  }

  const runLanes = async (targetIndices?: number[]) => {
    // 硬性守卫：未登录或无有效本人令牌，严禁发出任何推理请求
    if (!user || !selectedToken) return
    const trimmed = prompt.trim()
    if (!trimmed) return

    setTokenError(null)
    let apiKey = secretCacheRef.current.get(selectedToken.id)
    if (!apiKey) {
      try {
        apiKey = await revealTokenSecret(user.id, selectedToken.id)
        secretCacheRef.current.set(selectedToken.id, apiKey)
      } catch (err: unknown) {
        setTokenError(err instanceof Error ? err.message : '无法获取所选令牌密钥')
        return
      }
    }

    const indices = targetIndices ?? lanes.map((_, idx) => idx)
    indices.forEach((idx) => {
      controllersRef.current.get(idx)?.abort()
      const ctrl = new AbortController()
      controllersRef.current.set(idx, ctrl)
    })

    setLanes((prev) =>
      prev.map((lane, idx) =>
        indices.includes(idx)
          ? {
              ...lane,
              status: 'streaming',
              content: '',
              reasoning: '',
              error: null,
              ttftMs: null,
              totalMs: null,
              chars: 0,
            }
          : lane,
      ),
    )

    indices.forEach((idx) => {
      const ctrl = controllersRef.current.get(idx)
      const model = lanes[idx]?.model
      if (!ctrl || !model || !apiKey) return

      streamChatCompletion({
        apiKey,
        model,
        systemPrompt: skillSystemPrompt || undefined,
        userPrompt: trimmed,
        signal: ctrl.signal,
        callbacks: {
          onFirstToken: (ttftMs) => {
            setLanes((prev) =>
              prev.map((l, i) => (i === idx ? { ...l, ttftMs } : l)),
            )
          },
          onDelta: (text, reasoningDelta) => {
            setLanes((prev) =>
              prev.map((l, i) =>
                i === idx
                  ? {
                      ...l,
                      content: l.content + text,
                      reasoning: reasoningDelta ? l.reasoning + reasoningDelta : l.reasoning,
                      chars: l.chars + text.length,
                    }
                  : l,
              ),
            )
          },
          onDone: (stats) => {
            controllersRef.current.delete(idx)
            setLanes((prev) =>
              prev.map((l, i) =>
                i === idx
                  ? {
                      ...l,
                      status: 'done',
                      ttftMs: stats.ttftMs ?? l.ttftMs,
                      totalMs: stats.totalMs,
                      chars: stats.chars || l.chars,
                    }
                  : l,
              ),
            )
          },
          onError: (msg) => {
            controllersRef.current.delete(idx)
            setLanes((prev) =>
              prev.map((l, i) =>
                i === idx ? { ...l, status: 'error', error: msg } : l,
              ),
            )
          },
        },
      })
    })
  }

  const copyLaneContent = (idx: number, text: string) => {
    if (!text) return
    navigator.clipboard?.writeText(text)
    setCopiedLane(idx)
    setTimeout(() => setCopiedLane((cur) => (cur === idx ? null : cur)), 1600)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. 顶部说明与同域账户自付守门条 */}
      <section className="modernize-card p-6 border border-[#e4e7f6] bg-gradient-to-br from-[#ece8ff]/65 via-white to-[#e9efff]/70 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#cfd5ee] text-[#3354f4] font-bold">
                <Zap className="w-3.5 h-3.5" />
                模型试驾台 · 并排实测
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e3f8ee] text-[#0f7b4b] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                本人登录额度直连 · 密钥仅存内存
              </span>
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#151633] tracking-tight leading-tight">
              同一道真实研发题，同屏实测主力模型谁更一次过
            </h1>
            <p className="text-[14px] text-[#4c506b] leading-relaxed">
              登录你的 YDATA AI 账号后，直接选用本人令牌并发对比{' '}
              <span className="font-mono font-semibold text-[#151633]">claude-opus-5.5</span>、
              <span className="font-mono font-semibold text-[#151633]">gpt-6.2-sol</span> 与{' '}
              <span className="font-mono font-semibold text-[#151633]">deepseek-v4.1-flash</span>
              ，还可直接载入 GitHub 热门技能指令实测效果。
            </p>
          </div>

          {/* 对比路数切换 */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-white border border-[#e4e7f6] text-[12.5px] font-bold">
              <button
                type="button"
                onClick={() => handleLaneCountChange(2)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  laneCount === 2 ? 'bg-[#151633] text-white' : 'text-[#4c506b] hover:text-[#151633]'
                }`}
              >
                双模型对比
              </button>
              <button
                type="button"
                onClick={() => handleLaneCountChange(3)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  laneCount === 3 ? 'bg-[#151633] text-white' : 'text-[#4c506b] hover:text-[#151633]'
                }`}
              >
                三模型并排
              </button>
            </div>
          </div>
        </div>

        {/* 登录与本人令牌选择条 */}
        <div className="pt-4 border-t border-[#e4e7f6]">
          {authChecking ? (
            <div className="text-[13px] text-[#4c506b]">正在检测当前 YDATA AI 登录状态...</div>
          ) : !user ? (
            <div className="rounded-2xl bg-white/95 border border-[#ded7ff] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ece8ff] text-[#4b39c6] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[14.5px] font-extrabold text-[#151633]">
                    登录后即可使用你的账号额度发起多模型并排试驾
                  </div>
                  <p className="text-[13px] text-[#4c506b] mt-0.5 leading-relaxed">
                    试驾台仅使用登录用户本人令牌直连{' '}
                    <code className="font-mono text-[12px] px-1 py-0.5 rounded bg-[#f5f6fe] text-[#3354f4]">
                      /v1/chat/completions
                    </code>
                    ，不消耗公共体验额度；未登录状态下可先预览界面与预设题。
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={loginRedirectHref}
                  data-compare-login-cta
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3354f4] hover:bg-[#2443d9] text-white text-[13.5px] font-bold shadow-[0_10px_22px_-10px_rgba(51,84,244,0.55)] transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  登录并开始试驾
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e4e7f6] text-[12.5px] font-bold text-[#151633]">
                  <KeyRound className="w-3.5 h-3.5 text-[#3354f4]" />
                  {user.displayName}
                </span>

                {usableTokens.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <label htmlFor="compare-token-select" className="text-[12.5px] font-semibold text-[#4c506b]">
                      本人令牌：
                    </label>
                    <select
                      id="compare-token-select"
                      value={selectedTokenId ?? ''}
                      onChange={(e) => setSelectedTokenId(Number(e.target.value))}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#cfd5ee] text-[12.5px] font-semibold text-[#151633] focus:border-[#3354f4] focus:outline-none max-w-[280px]"
                    >
                      {usableTokens.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}（{t.group}）
                        </option>
                      ))}
                    </select>
                    {loadingModels && (
                      <span className="text-[12px] text-[#686d8a]">加载可用模型...</span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12.5px] text-[#4c506b]">
                      账号下暂无可用令牌：
                    </span>
                    {groups.length > 0 && (
                      <select
                        value={createGroup}
                        onChange={(e) => setCreateGroup(e.target.value)}
                        aria-label="选择新建试驾令牌分组"
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-[#cfd5ee] text-[12.5px] font-semibold text-[#151633]"
                      >
                        {groups.map((g) => (
                          <option key={g.name} value={g.name}>
                            分组：{g.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      disabled={creatingToken}
                      onClick={handleCreateSelfToken}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#3354f4] hover:bg-[#2443d9] disabled:opacity-60 text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {creatingToken ? '创建中...' : '一键新建本人试驾令牌'}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={loadAccountState}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#e4e7f6] hover:border-[#b7c8ff] text-[12px] font-semibold text-[#4c506b] hover:text-[#151633] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  刷新令牌
                </button>
                <a
                  href="/keys"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#e4e7f6] hover:border-[#b7c8ff] text-[12px] font-semibold text-[#3354f4]"
                >
                  管理凭证
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {tokenError && (
            <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#fde8e8] border border-[#f5c2c0] text-[#b42318] text-[12.5px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{tokenError}</span>
            </div>
          )}
        </div>
      </section>

      {/* 2. 技能上下文挂载条（与 GitHub 热门技能库深度联动） */}
      <section className="modernize-card p-4 sm:p-5 border border-[#e4e7f6] space-y-4">
        {attachedSkill ? (
          <div className="rounded-xl bg-[#ece8ff]/65 border border-[#ded7ff] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4b39c6] text-white text-[11px] font-bold">
                  <Sparkles className="w-3 h-3" />
                  已载入 Skill 指令
                </span>
                <strong className="text-[#151633]">{attachedSkill.zhTitle}</strong>
                <span className="font-mono text-[12px] text-[#4c506b]">({attachedSkill.id})</span>
                {skillPromptLoading && (
                  <span className="text-[12px] text-[#4b39c6]">加载镜像原文中...</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSkillPreview((v) => !v)}
                  className="text-[12px] font-semibold text-[#3354f4] hover:underline cursor-pointer"
                >
                  {showSkillPreview ? '收起指令' : '查看注入指令'}
                </button>
                <button
                  type="button"
                  onClick={onClearAttachedSkill}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white text-[12px] font-semibold text-[#4c506b] hover:text-[#b42318] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  移除
                </button>
              </div>
            </div>
            {showSkillPreview && skillSystemPrompt && (
              <pre className="max-h-[160px] overflow-auto rounded-lg bg-white border border-[#e4e7f6] p-3 text-[11.5px] font-mono text-[#151633] whitespace-pre-wrap">
                {skillSystemPrompt}
              </pre>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#4c506b]">
            <span>想带着热门 Skill 的工程规矩对比模型？可从技能库一键导入 System Prompt。</span>
            <button
              type="button"
              onClick={onGoGithubSkills}
              className="inline-flex items-center gap-1 font-bold text-[#3354f4] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              去选一条 GitHub 热门技能
            </button>
          </div>
        )}

        {/* 实战预设题胶囊 */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-bold text-[#686d8a]">快捷实战题：</span>
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPrompt(preset.prompt)}
              className="px-3 py-1 rounded-full bg-[#f5f6fe] hover:bg-[#e9efff] text-[#151633] hover:text-[#3354f4] border border-[#e4e7f6] text-[12px] font-semibold transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* 提问输入框与运行操作栏 */}
        <div className="space-y-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="输入一道真实开发、架构或代码审查问题，同屏对比各主力模型的回答质量与响应速度..."
            className="w-full rounded-xl bg-[#f7f8ff] border border-[#e4e7f6] focus:border-[#3354f4] focus:bg-white focus:outline-none p-3.5 text-[14px] text-[#151633] placeholder:text-[#686d8a] leading-relaxed resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[12px] text-[#686d8a]">
              {user && selectedToken
                ? `当前将通过「${selectedToken.name}」并发请求 ${lanes.length} 个模型，用量计入你本人账户。`
                : '未登录状态下不会发送任何模型请求。'}
            </div>

            <div className="flex items-center gap-2">
              {isAnyStreaming ? (
                <button
                  type="button"
                  onClick={stopAllLanes}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#b42318] hover:bg-[#911c13] text-white text-[13.5px] font-bold transition-colors cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  全部停止
                </button>
              ) : user && selectedToken ? (
                <button
                  type="button"
                  disabled={!prompt.trim()}
                  onClick={() => runLanes()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3354f4] hover:bg-[#2443d9] disabled:opacity-50 text-white text-[13.5px] font-bold shadow-[0_10px_22px_-10px_rgba(51,84,244,0.55)] transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  发起并排试驾（{lanes.length} 路并发）
                </button>
              ) : (
                <a
                  href={loginRedirectHref}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#151633] hover:bg-[#262854] text-white text-[13.5px] font-bold transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  登录后运行对比
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. 多模型并排流式输出矩阵 */}
      <section
        className={`grid grid-cols-1 gap-4 ${
          laneCount === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
        }`}
      >
        {lanes.map((lane, idx) => {
          const speedCps =
            lane.totalMs && lane.totalMs > 0 && lane.chars > 0
              ? Math.round((lane.chars / lane.totalMs) * 1000)
              : null

          return (
            <div
              key={idx}
              className="modernize-card border border-[#e4e7f6] flex flex-col min-h-[420px] max-h-[680px] overflow-hidden"
            >
              {/* 模型选择与实时指标头 */}
              <div className="px-4 py-3 border-b border-[#eceef9] bg-[#f7f8ff] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Cpu className="w-4 h-4 text-[#3354f4] shrink-0" />
                  <select
                    aria-label={`对比通道 ${idx + 1} 模型`}
                    value={lane.model}
                    disabled={lane.status === 'streaming'}
                    onChange={(e) => {
                      const nextModel = e.target.value
                      setLanes((prev) =>
                        prev.map((l, i) => (i === idx ? { ...l, model: nextModel } : l)),
                      )
                    }}
                    className="w-full min-w-0 font-mono text-[12.5px] font-bold text-[#151633] bg-white border border-[#e4e7f6] rounded-lg px-2 py-1 focus:border-[#3354f4] focus:outline-none truncate"
                  >
                    {!availableModels.includes(lane.model) && (
                      <option value={lane.model}>{lane.model}</option>
                    )}
                    {availableModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {lane.status === 'streaming' ? (
                    <button
                      type="button"
                      onClick={() => stopSingleLane(idx)}
                      title="停止此路"
                      className="p-1.5 rounded-lg text-[#b42318] hover:bg-[#fde8e8] cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  ) : user && selectedToken ? (
                    <button
                      type="button"
                      onClick={() => runLanes([idx])}
                      title="单独重跑此模型"
                      className="p-1.5 rounded-lg text-[#4c506b] hover:bg-[#e9efff] hover:text-[#3354f4] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={!lane.content}
                    onClick={() => copyLaneContent(idx, lane.content)}
                    title="复制回答"
                    className="p-1.5 rounded-lg text-[#4c506b] hover:bg-[#e9efff] hover:text-[#3354f4] disabled:opacity-40 cursor-pointer"
                  >
                    {copiedLane === idx ? (
                      <Check className="w-3.5 h-3.5 text-[#0f7b4b]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* 实时响应体感栏（仅展示速度与完成状态） */}
              <div className="px-4 py-2 border-b border-[#f0f2fa] flex items-center justify-between text-[11.5px] text-[#686d8a] tabular-nums">
                <span className="font-semibold">
                  {lane.status === 'idle' && '待命'}
                  {lane.status === 'streaming' && (
                    <span className="text-[#3354f4]">流式生成中...</span>
                  )}
                  {lane.status === 'done' && (
                    <span className="text-[#0f7b4b]">生成完成</span>
                  )}
                  {lane.status === 'error' && (
                    <span className="text-[#b42318]">调用异常</span>
                  )}
                </span>
                <div className="flex items-center gap-2.5">
                  {lane.ttftMs !== null && (
                    <span>首字 {(lane.ttftMs / 1000).toFixed(2)}s</span>
                  )}
                  {speedCps !== null && <span>{speedCps} 字/秒</span>}
                </div>
              </div>

              {/* 输出正文区 */}
              <div className="flex-1 overflow-y-auto p-4 text-[13.5px] leading-relaxed text-[#151633]">
                {lane.error ? (
                  <div className="rounded-xl bg-[#fde8e8] border border-[#f5c2c0] p-3.5 text-[#b42318] text-[12.5px] space-y-1.5">
                    <div className="font-bold">当前模型调用未成功</div>
                    <p className="break-words">{lane.error}</p>
                    <p className="text-[#4c506b]">
                      若提示模型无权限，请在上方切换对应分组的本人令牌或前往{' '}
                      <a href="/keys" className="text-[#3354f4] underline font-semibold">
                        访问凭证
                      </a>{' '}
                      检查分组。
                    </p>
                  </div>
                ) : lane.content || lane.reasoning ? (
                  <div className="space-y-3">
                    {lane.reasoning && (
                      <details className="rounded-xl bg-[#f5f6fe] border border-[#e4e7f6] p-2.5 text-[12px] text-[#4c506b]">
                        <summary className="cursor-pointer font-semibold text-[#4b39c6]">
                          查看思考过程（{lane.reasoning.length} 字）
                        </summary>
                        <div className="mt-2 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed">
                          {lane.reasoning}
                        </div>
                      </details>
                    )}
                    <div className="whitespace-pre-wrap break-words font-sans">
                      {lane.content}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 text-[#686d8a] space-y-2">
                    <Cpu className="w-7 h-7 text-[#b7c8ff]" />
                    <div className="font-mono text-[13px] font-bold text-[#151633]">
                      {lane.model}
                    </div>
                    <p className="text-[12.5px] max-w-[220px]">
                      {user
                        ? '点击上方「发起并排试驾」实时观察回答质量与响应流畅度。'
                        : '登录后使用本人账户额度，即可同屏对比此模型表现。'}
                    </p>
                  </div>
                )}
              </div>

              {/* 底部转化条：满意此模型直接接通本地工具 */}
              <div className="px-4 py-2.5 border-t border-[#eceef9] bg-[#f7f8ff]/80 flex items-center justify-between text-[12px]">
                <span className="text-[#686d8a] truncate">满意这个模型？</span>
                <a
                  href="/helper/"
                  className="inline-flex items-center gap-1 font-bold text-[#3354f4] hover:underline shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  一键配到本地工具
                </a>
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}
