import type { ChangelogEntry } from '../types'

/**
 * 站内更新动态数据源（按时间倒序排列）
 * 每次上线新教程、新板块或新技能时，只需在数组顶部新增一条记录，
 * 顶栏小红点与回访老访客的自动更新弹窗即刻生效，无需修改任何组件代码。
 */
export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: '2026-12-06-reading-track',
    date: '2026-12-06',
    tag: '全新板块',
    tagColor: '#1677FF',
    tagBg: '#E6F4FF',
    title: '上线「高赞长文研读」板块并升级正式地址 ydata-ai',
    summary:
      '全新收录 133 篇按 2022~2026 年份与经典库划分的高赞纯人类深度长文（财商 / 情商 / 智商），采用 Ant Design 极简两栏阅读与按需抽屉拆解，后续每周一定时严滤同步；站点地址同步升级为 ydata-ai。',
    ctaLabel: '进入高赞研读',
    targetHash: '#/reading',
  },
  {
    id: '2026-12-06-ydata-hub',
    date: '2026-12-06',
    tag: '站内升级',
    tagColor: '#5D87FF',
    tagBg: '#ECF2FF',
    title: '升级为 YDATA AI · 深入浅出 AI 编程综合学习站',
    summary:
      '原 pstack 内容已收编为首个实战板块，新增总站专题广场、顶栏一键切换与「更新动态」提醒。所有历史收藏链接与 5 分钟实操进度 100% 保留。',
    ctaLabel: '逛逛专题广场',
    targetHash: '#/',
  },
  {
    id: '2026-12-06-no-prose',
    date: '2026-12-06',
    tag: '新增内容',
    tagColor: '#7C5CFC',
    tagBg: '#F3F0FF',
    title: 'pstack 板块新增第 60 个技能 /no-prose 与盲测消融评测',
    summary:
      '专门清理越写越臃肿的 AGENTS.md、CLAUDE.md 与规则文件：能写成类型/Lint/测试的直接代码化并删掉废话，其余跑 A/B/C 三组盲测消融；eval 流程同步升级至 630 词。',
    ctaLabel: '查看 /no-prose 详解',
    targetHash: '#/pstack/skills',
    targetHighlightId: 'no-prose',
  },
  {
    id: '2026-12-05-dual-harness',
    date: '2026-12-05',
    tag: '真机实操',
    tagColor: '#027A74',
    tagBg: '#E6FFFA',
    title: '上线 5 分钟双工具真机实操与 4 张中文涂鸦速懂图',
    summary:
      '提供 Google Antigravity 与 Codex CLI 等权重 5 步真机排障教程（含真实修前 150% / 修后 50% 实拍对照），并用更通俗的 3 组 6 项小白导航重新梳理全站。',
    ctaLabel: '开始 5 分钟跟着做',
    targetHash: '#/pstack/quickstart',
  },
]

export const LATEST_RELEASE_ID = CHANGELOG_ENTRIES[0].id

export const WHATS_NEW_STORAGE = {
  visitedKey: 'ydata-ai:visited',
  autoPromptedKey: 'ydata-ai:auto-prompted-release-id',
  seenReleaseKey: 'ydata-ai:seen-release-id',
  legacyQuickstartKey: 'deep-dive-pstack:quickstart-steps',
} as const

export interface WhatsNewInitialState {
  shouldAutoOpen: boolean
  hasUnread: boolean
}

/**
 * 有状态更新弹窗决策机：
 * 1. URL 带 ?whatsnew=1 时强制弹窗（方便作者发版前预览）；
 * 2. 回访老访客（有访问记录 / 旧已读游标 / 旧版实操进度）且尚未对最新一期弹过窗 → 自动弹一次；
 * 3. 全新首次访客 → 首屏不糊脸打断学习，仅点亮顶栏「更新动态」小红点，随时可主动打开。
 */
export function evaluateWhatsNewOnLoad(): WhatsNewInitialState {
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.get('whatsnew') === '1') {
      return { shouldAutoOpen: true, hasUnread: true }
    }

    const storage = window.localStorage
    const visited = storage.getItem(WHATS_NEW_STORAGE.visitedKey) === '1'
    const seenId = storage.getItem(WHATS_NEW_STORAGE.seenReleaseKey)
    const autoPromptedId = storage.getItem(WHATS_NEW_STORAGE.autoPromptedKey)
    const hasLegacyProgress = Boolean(storage.getItem(WHATS_NEW_STORAGE.legacyQuickstartKey))

    const isReturningVisitor = visited || Boolean(seenId) || hasLegacyProgress
    const hasUnread = seenId !== LATEST_RELEASE_ID

    if (!isReturningVisitor) {
      // 全新访客：记录已访问且本版本不再自动弹窗，但保留 hasUnread 让顶栏亮起温和红点提示
      storage.setItem(WHATS_NEW_STORAGE.visitedKey, '1')
      storage.setItem(WHATS_NEW_STORAGE.autoPromptedKey, LATEST_RELEASE_ID)
      return { shouldAutoOpen: false, hasUnread: true }
    }

    if (hasUnread && autoPromptedId !== LATEST_RELEASE_ID) {
      // 老访客发现新一期更新：立即记录已自动弹过，防止未点关闭直接刷新时循环弹窗
      storage.setItem(WHATS_NEW_STORAGE.visitedKey, '1')
      storage.setItem(WHATS_NEW_STORAGE.autoPromptedKey, LATEST_RELEASE_ID)
      return { shouldAutoOpen: true, hasUnread: true }
    }

    return { shouldAutoOpen: false, hasUnread }
  } catch {
    return { shouldAutoOpen: false, hasUnread: true }
  }
}

/**
 * 标记当前最新更新已阅读（关闭弹窗或点击任意直达链接时调用）
 */
export function markLatestReleaseSeen(): void {
  try {
    window.localStorage.setItem(WHATS_NEW_STORAGE.visitedKey, '1')
    window.localStorage.setItem(WHATS_NEW_STORAGE.autoPromptedKey, LATEST_RELEASE_ID)
    window.localStorage.setItem(WHATS_NEW_STORAGE.seenReleaseKey, LATEST_RELEASE_ID)
  } catch {
    // 忽略隐私模式写入限制
  }
}
