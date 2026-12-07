/**
 * YDATA AI 同域会话鉴权、本人令牌管理与流式推理客户端（零后端侵入、零站方消耗）
 *
 * 安全约束：
 * 1. 绝不内置任何站方或公共 API Key；未登录用户无法发出任何 /v1/chat/completions 请求。
 * 2. 令牌密钥仅驻留浏览器内存态，绝不写入 localStorage / sessionStorage。
 * 3. 仅展示响应速度与输出质量指标，保持界面极简聚焦。
 */

export interface YdataUserProfile {
  id: number
  username: string
  displayName: string
  group: string
}

export interface YdataTokenRow {
  id: number
  name: string
  group: string
  status: number
  expiredTime: number
  unlimitedQuota: boolean
  remainQuota: number
  usable: boolean
  statusReason?: string
}

export interface YdataGroupOption {
  name: string
  desc: string
}

export interface StreamCompareCallbacks {
  onFirstToken?: (ttftMs: number) => void
  onDelta: (text: string, reasoningDelta?: string) => void
  onDone: (stats: { ttftMs: number | null; totalMs: number; chars: number }) => void
  onError: (message: string) => void
}

export const PREFERRED_COMPARE_MODELS = [
  'claude-opus-5.5',
  'gpt-6.2-sol',
  'deepseek-v4.1-flash',
]

function readStoredUserId(): number | null {
  try {
    const raw = window.localStorage.getItem('user')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const id = Number(parsed?.id)
    return Number.isSafeInteger(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

function buildConsoleHeaders(userId?: number | null): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  const uid = userId ?? readStoredUserId()
  if (uid && uid > 0) {
    headers['New-Api-User'] = String(uid)
  }
  return headers
}

/**
 * 校验当前浏览器是否已登录 YDATA AI 同域账号（返回 null 表示未登录）
 */
export async function fetchCurrentUser(): Promise<YdataUserProfile | null> {
  try {
    const res = await fetch('/api/user/self', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: buildConsoleHeaders(),
    })
    if (!res.ok) return null
    const json = await res.json()
    if (!json?.success || !json?.data?.id) return null
    const d = json.data
    return {
      id: Number(d.id),
      username: String(d.username || ''),
      displayName: String(d.display_name || d.username || `用户 #${d.id}`),
      group: String(d.group || 'default'),
    }
  } catch {
    return null
  }
}

/**
 * 读取当前登录用户可用的分组名列表（刻意忽略费率倍率字段）
 */
export async function fetchUserGroups(userId: number): Promise<YdataGroupOption[]> {
  try {
    const res = await fetch('/api/user/self/groups', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: buildConsoleHeaders(userId),
    })
    if (!res.ok) return []
    const json = await res.json()
    if (!json?.success || !json?.data || typeof json.data !== 'object') return []
    return Object.entries(json.data as Record<string, { desc?: string }>).map(([name, info]) => ({
      name,
      desc: String(info?.desc || name),
    }))
  } catch {
    return []
  }
}

/**
 * 拉取当前登录用户名下的 API 令牌列表
 */
export async function fetchUserTokens(userId: number): Promise<YdataTokenRow[]> {
  const res = await fetch('/api/token/?p=1&size=100&page_size=100', {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: buildConsoleHeaders(userId),
  })
  if (!res.ok) {
    throw new Error('无法读取你的访问令牌列表，请重新登录后重试。')
  }
  const json = await res.json()
  if (!json?.success) {
    throw new Error(json?.message || '读取访问令牌失败。')
  }
  const rawItems: unknown[] = Array.isArray(json?.data?.items)
    ? json.data.items
    : Array.isArray(json?.data)
      ? json.data
      : []
  const nowSec = Math.floor(Date.now() / 1000)

  return rawItems.map((item) => {
    const row = item as Record<string, unknown>
    const status = Number(row.status ?? 0)
    const expiredTime = Number(row.expired_time ?? -1)
    const unlimitedQuota = Boolean(row.unlimited_quota)
    const remainQuota = Number(row.remain_quota ?? 0)

    let usable = true
    let statusReason: string | undefined
    if (status !== 1) {
      usable = false
      statusReason = '已停用'
    } else if (expiredTime > 0 && expiredTime <= nowSec) {
      usable = false
      statusReason = '已过期'
    } else if (!unlimitedQuota && remainQuota <= 0) {
      usable = false
      statusReason = '额度已用尽'
    }

    return {
      id: Number(row.id),
      name: String(row.name || `令牌 #${row.id}`),
      group: String(row.group || 'default'),
      status,
      expiredTime,
      unlimitedQuota,
      remainQuota,
      usable,
      statusReason,
    }
  })
}

/**
 * 为当前登录用户一键创建一枚本人专属的试驾台令牌（带独立安全额度上限，走用户自身余额）
 */
export async function createSelfCompareToken(userId: number, group: string): Promise<YdataTokenRow> {
  // 读取站点 quota_per_unit 以设置合理的安全限额（约 5 单位安全帽，防止误操作耗尽主钱包）
  let quotaPerUnit = 500000
  try {
    const stRes = await fetch('/api/status', { cache: 'no-store' })
    if (stRes.ok) {
      const stJson = await stRes.json()
      const q = Number(stJson?.data?.quota_per_unit)
      if (Number.isFinite(q) && q > 0) quotaPerUnit = q
    }
  } catch {
    // 使用默认值
  }

  const tokenName = `YDATA AI 试驾台 · ${group || 'default'}`
  const res = await fetch('/api/token/', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      ...buildConsoleHeaders(userId),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: tokenName,
      group: group || 'default',
      expired_time: -1,
      unlimited_quota: false,
      remain_quota: Math.round(5 * quotaPerUnit),
      model_limits_enabled: false,
      model_limits: '',
      allow_ips: '',
      cross_group_retry: false,
      allow_user_quota_query: false,
    }),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || '自动创建试驾令牌失败，请前往「控制台 → 访问凭证」检查令牌数量上限。')
  }

  const latest = await fetchUserTokens(userId)
  const created =
    latest.find((t) => t.name === tokenName && t.usable) ||
    latest.find((t) => t.usable)
  if (!created) {
    throw new Error('令牌已创建但暂未同步到列表，请点击刷新重试。')
  }
  return created
}

/**
 * 按需获取所选令牌的 sk- 密钥（仅返回给调用方内存态，严禁写入持久化存储）
 */
export async function revealTokenSecret(userId: number, tokenId: number): Promise<string> {
  const res = await fetch(`/api/token/${tokenId}/key`, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      ...buildConsoleHeaders(userId),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.success || typeof json?.data?.key !== 'string') {
    throw new Error(json?.message || '无法读取该令牌密钥，请确认令牌处于启用状态。')
  }
  const raw = json.data.key.trim()
  return raw.startsWith('sk-') ? raw : `sk-${raw}`
}

/**
 * 用用户本人令牌读取该令牌实际可用的模型清单（保证不出现无权限模型报错）
 */
export async function fetchTokenAvailableModels(apiKey: string): Promise<string[]> {
  const res = await fetch('/v1/models', {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  })
  if (!res.ok) {
    throw new Error(`无法读取当前令牌可用模型（HTTP ${res.status}）`)
  }
  const json = await res.json()
  const list: string[] = Array.isArray(json?.data)
    ? json.data
        .map((m: { id?: unknown }) => (typeof m?.id === 'string' ? m.id.trim() : ''))
        .filter((id: string) => Boolean(id) && !/embed|whisper|tts|moderation|rerank/i.test(id))
    : []

  const unique = Array.from(new Set(list))
  unique.sort((a, b) => {
    const ia = PREFERRED_COMPARE_MODELS.indexOf(a)
    const ib = PREFERRED_COMPARE_MODELS.indexOf(b)
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    }
    return a.localeCompare(b)
  })
  return unique
}

/**
 * 使用用户本人令牌向 /v1/chat/completions 发起单路流式推理请求
 */
export async function streamChatCompletion(params: {
  apiKey: string
  model: string
  systemPrompt?: string
  userPrompt: string
  signal: AbortSignal
  callbacks: StreamCompareCallbacks
}): Promise<void> {
  const { apiKey, model, systemPrompt, userPrompt, signal, callbacks } = params
  if (!apiKey || !apiKey.startsWith('sk-')) {
    callbacks.onError('请先登录并选择有效的本人访问令牌。')
    return
  }

  const messages: { role: 'system' | 'user'; content: string }[] = []
  if (systemPrompt && systemPrompt.trim()) {
    messages.push({ role: 'system', content: systemPrompt.trim() })
  }
  messages.push({ role: 'user', content: userPrompt.trim() })

  const startedAt = performance.now()
  let ttftMs: number | null = null
  let totalChars = 0

  try {
    const res = await fetch('/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.4,
        max_tokens: 1800,
        messages,
      }),
    })

    if (!res.ok) {
      let errMsg = `请求失败（HTTP ${res.status}）`
      try {
        const errJson = await res.json()
        const detail = errJson?.error?.message || errJson?.message
        if (detail) errMsg = String(detail)
      } catch {
        // 保留默认提示
      }
      callbacks.onError(errMsg)
      return
    }

    const reader = res.body?.getReader()
    if (!reader) {
      callbacks.onError('浏览器暂不支持流式响应读取。')
      return
    }

    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const rawLine of lines) {
        const line = rawLine.trim()
        if (!line || !line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (payload === '[DONE]') continue
        try {
          const parsed = JSON.parse(payload)
          const delta = parsed?.choices?.[0]?.delta
          const textDelta = typeof delta?.content === 'string' ? delta.content : ''
          const reasoningDelta =
            typeof delta?.reasoning_content === 'string' ? delta.reasoning_content : ''
          if (textDelta || reasoningDelta) {
            if (ttftMs === null) {
              ttftMs = Math.round(performance.now() - startedAt)
              callbacks.onFirstToken?.(ttftMs)
            }
            totalChars += textDelta.length
            callbacks.onDelta(textDelta, reasoningDelta)
          }
        } catch {
          // 忽略心跳或非标准分片
        }
      }
    }

    callbacks.onDone({
      ttftMs,
      totalMs: Math.round(performance.now() - startedAt),
      chars: totalChars,
    })
  } catch (err: unknown) {
    if (signal.aborted) {
      callbacks.onDone({
        ttftMs,
        totalMs: Math.round(performance.now() - startedAt),
        chars: totalChars,
      })
      return
    }
    callbacks.onError(err instanceof Error ? err.message : '网络中断，请稍后重试。')
  }
}
