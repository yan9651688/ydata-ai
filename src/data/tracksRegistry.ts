import type { TrackId, TrackManifest } from '../types'

/**
 * YDATA AI · 深入浅出 AI 编程 — 平台品牌与可插拔专题注册表
 * 后续扩充新教程或 Skill 专题，只需在此数组追加一项 TrackManifest，外壳、总站与切换器自动挂载。
 */
export const PLATFORM_BRAND = 'YDATA AI'
export const PLATFORM_SUBTITLE = '深入浅出 AI 编程'
export const PLATFORM_TAGLINE = '少废话，直接上手的 AI 工程手册与高赞长文研读'

export const TRACKS_REGISTRY: TrackManifest[] = [
  {
    id: 'pstack',
    title: 'pstack 施工手册',
    shortTitle: 'pstack',
    badge: '已上线',
    tagline: '给 AI 一套施工手册，少写垃圾代码',
    description: '60 个技能、22 套流程与 5 分钟双工具实操。',
    status: 'live',
    accentColor: '#5D87FF',
    accentBg: '#ECF2FF',
    routeHash: '#/pstack/overview',
    iconKey: 'layers',
    stats: ['5 分钟实操', '60 技能', '22 流程'],
  },
  {
    id: 'reading',
    title: '高赞长文研读',
    shortTitle: '高赞研读',
    badge: '每周一更新',
    tagline: '2022–2026 严滤财商、情商、智商长文',
    description: '133 篇高赞精选，极简两栏阅读与按需拆解。',
    status: 'live',
    accentColor: '#1677FF',
    accentBg: '#E6F4FF',
    routeHash: '#/reading',
    iconKey: 'book',
    stats: ['133 篇', '2022–2026', '极简拆解'],
  },
  {
    id: 'skill-workshop',
    title: 'Skill 编写与精选库',
    shortTitle: 'Skill 精选库',
    badge: '规划中',
    tagline: '手把手教你写出让 AI 乖乖听话的 SKILL.md',
    description:
      '告别又长又没用的大段提示词。从零拆解高质量 Skill 的结构设计、渐进披露写法、静默开关与实测消融方法，并持续收录精选实战 Skill。',
    status: 'planned',
    accentColor: '#02B3A9',
    accentBg: '#E6FFFA',
    routeHash: '#/',
    iconKey: 'sparkles',
    plannedTopics: [
      '从零写一个高命中率 SKILL.md 的 5 步脚手架',
      '为什么规则文件越写越长反而不听话（含 /no-prose 瘦身模板）',
      '前端、后端、排查、文档 4 类精选高频 Skill 源码拆解',
    ],
    estimatedNote: '优先上线方向',
  },
  {
    id: 'harness-lab',
    title: 'Google Antigravity × Codex 实战指南',
    shortTitle: '双工具实战',
    badge: '规划中',
    tagline: '一套真实工程任务，如何在双工具里并行跑通与自动验收',
    description:
      '聚焦多代理并行协作、MCP 工具接入、浏览器自动化取证与真机排障案例，把“AI 写完就不管”升级成“复现 → 修复 → 截屏验收”闭环。',
    status: 'planned',
    accentColor: '#7C5CFC',
    accentBg: '#F3F0FF',
    routeHash: '#/',
    iconKey: 'terminal',
    plannedTopics: [
      'Google Antigravity 子代理分工与浏览器自动验收实战',
      'Codex CLI 终端自动化批处理、生图与安全沙箱技巧',
      'MCP 服务器配置与真实项目端到端调试实录',
    ],
    estimatedNote: '内容整理中',
  },
  {
    id: 'prompt-patterns',
    title: 'AI 编程避坑与提问模板',
    shortTitle: '提问与避坑',
    badge: '规划中',
    tagline: '小白直接抄作业的提问句式，告别反复返工和 AI 幻觉',
    description:
      '提炼日常开发最高频的 20 个场景（修 Bug、加需求、重构、代码审查、接手老项目），每类配齐“翻车提问 vs 高分提问”对照与可直接复制的模板。',
    status: 'planned',
    accentColor: '#D97706',
    accentBg: '#FEF5E5',
    routeHash: '#/',
    iconKey: 'book',
    plannedTopics: [
      '让 AI 不再瞎改代码的 5 要素提问公式',
      '遇到 AI 死循环、嘴硬“已修好”时的 8 句救场口令',
      '从需求草图到 PR 验收的通用检查清单',
    ],
    estimatedNote: '持续征集案例',
  },
]

export function getLiveTracks(): TrackManifest[] {
  return TRACKS_REGISTRY.filter((t) => t.status === 'live')
}

export function getPlannedTracks(): TrackManifest[] {
  return TRACKS_REGISTRY.filter((t) => t.status === 'planned')
}

export function getTrackById(id: TrackId): TrackManifest | undefined {
  return TRACKS_REGISTRY.find((t) => t.id === id)
}
