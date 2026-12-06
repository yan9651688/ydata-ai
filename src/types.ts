/**
 * YDATA AI · 深入浅出 AI 编程 — 核心前端领域模型类型定义
 */

export type PlatformScope = 'hub' | 'track'

export type TrackId = 'pstack' | 'reading' | 'skill-workshop' | 'harness-lab' | 'prompt-patterns'

export type TrackStatus = 'live' | 'planned'

export interface TrackManifest {
  id: TrackId
  title: string
  shortTitle: string
  badge: string
  tagline: string
  description: string
  status: TrackStatus
  accentColor: string
  accentBg: string
  routeHash: string
  iconKey: 'layers' | 'sparkles' | 'terminal' | 'book'
  stats?: string[]
  plannedTopics?: string[]
  estimatedNote?: string
}

export interface ChangelogEntry {
  id: string
  date: string
  tag: string
  tagColor: string
  tagBg: string
  title: string
  summary: string
  ctaLabel: string
  targetHash: string
  targetHighlightId?: string
}

export type PrimaryNavId =
  | 'overview'
  | 'quickstart'
  | 'mechanism'
  | 'playbooks'
  | 'reference'
  | 'toolkit'

export type SectionId =
  | PrimaryNavId
  | 'philosophy'
  | 'architecture'
  | 'multi-agent'
  | 'verification'
  | 'skills'
  | 'principles'
  | 'models'
  | 'practice'

export type SkillCategory =
  | 'entry'
  | 'understand'
  | 'design'
  | 'verify'
  | 'writing'
  | 'meta'
  | 'principle'

export interface SkillItem {
  id: string
  zhName: string
  category: SkillCategory
  dmi: boolean
  words: number
  extras: string[]
  oneLiner: string
  deepInsight: string
  examplePrompt: string
  keyMechanism: string
  isNewFeature?: boolean
  githubPath: string
}

export type PlaybookGroup =
  | 'diagnose'
  | 'build'
  | 'skill-eval'
  | 'ship'
  | 'autonomous'
  | 'session'

export interface PlaybookItem {
  id: string
  zhTitle: string
  group: PlaybookGroup
  words: number
  triggerScenario: string
  steps: string[]
  skillsInvoked: string[]
  evidenceRequired: string
  sampleKeywords: string[]
  githubPath: string
}

export type PrinciplePillar = 'core' | 'architecture' | 'verification' | 'delegation' | 'meta'

export interface PrincipleItem {
  id: string
  skillId: string
  enTitle: string
  zhTitle: string
  pillar: PrinciplePillar
  whenToApply: string
  coreRule: string
  antiPattern: string
  goodPractice: string
}

export type BudgetTier = 'large' | 'medium' | 'small'

export interface ModelRoleSpec {
  id: string
  role: string
  zhRole: string
  category: 'execution' | 'panel' | 'judge' | 'fanout'
  defaultModels: string[]
  purpose: string
  whyThisFamily: string
}
