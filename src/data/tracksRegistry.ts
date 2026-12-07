import type { TrackId, TrackManifest } from '../types'

/**
 * YDATA AI 技能工坊（SKILL STUDIO）板块注册表
 * 聚焦纯开发者与 AI 编程生态：GitHub 热门技能自动同步 + pstack 工程施工手册
 */
export const PLATFORM_BRAND = 'YDATA AI'
export const PLATFORM_SUBTITLE = '技能工坊'
export const PLATFORM_TAGLINE = '自动同步 GitHub 顶流 Agent Skills 与 AI 编程工程施工手册，国内直连一键装进本地工具'

export const TRACKS_REGISTRY: TrackManifest[] = [
  {
    id: 'github-skills',
    title: 'GitHub 热门技能库',
    shortTitle: 'GitHub 热门技能',
    badge: '自动同步',
    tagline: '精选 Superpowers、Anthropic、Vercel、OpenAI 四大官方/高星原仓，附安全审计与国内直连安装',
    description: '定时拉取原始 SKILL.md 并提供站内镜像，无需翻墙即可一条命令装进 Codex、Claude Code 与 Antigravity。',
    status: 'live',
    accentColor: '#3354f4',
    accentBg: '#e9efff',
    routeHash: '#/github-skills',
    iconKey: 'sparkles',
    stats: ['4 大高星源', '静态安全审计', '国内一键安装'],
  },
  {
    id: 'compare',
    title: '模型试驾台',
    shortTitle: '模型试驾台',
    badge: '登录自付实测',
    tagline: '同一道真实研发题并排实测主力模型，支持直接载入热门 Skill 指令同屏对比',
    description: '使用你本人 YDATA AI 账号令牌并发对比响应流畅度与回答质量，密钥仅存内存，试完一键配到本地工具。',
    status: 'live',
    accentColor: '#0f7b4b',
    accentBg: '#e3f8ee',
    routeHash: '#/compare',
    iconKey: 'terminal',
    stats: ['2–3 路流式并发', '载入 Skill 实测', '本人令牌直连'],
  },
  {
    id: 'pstack',
    title: 'pstack 施工手册',
    shortTitle: 'pstack 手册',
    badge: '工程实战',
    tagline: '给 AI 编程代理一套可落地的工程施工纪律，少写返工代码',
    description: '60 个核心技能、22 套场景流程、24 条工程规矩与 5 分钟真机实操指南。',
    status: 'live',
    accentColor: '#4b39c6',
    accentBg: '#ece8ff',
    routeHash: '#/pstack/overview',
    iconKey: 'layers',
    stats: ['5 分钟实操', '60 技能', '22 流程'],
  },
]

export function getLiveTracks(): TrackManifest[] {
  return TRACKS_REGISTRY.filter((t) => t.status === 'live')
}

export function getTrackById(id: TrackId): TrackManifest | undefined {
  return TRACKS_REGISTRY.find((t) => t.id === id)
}
