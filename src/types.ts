/**
 * YDATA AI 技能工坊（SKILL STUDIO）核心前端领域模型类型定义
 */

export type PlatformScope = 'hub' | 'track'

export type TrackId = 'github-skills' | 'compare' | 'pstack'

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
}

export type GithubSkillCategory = 'all' | 'frontend' | 'automation' | 'quality' | 'workflow' | 'docs'

export interface GithubSkillSafety {
  level: 'verified' | 'scripted' | 'review'
  label: string
  notes: string[]
}

export interface GithubSkillItem {
  id: string
  slug: string
  name: string
  zhTitle: string
  zhSummary: string
  description: string
  category: Exclude<GithubSkillCategory, 'all'>
  sourceKey: string
  sourceLabel: string
  sourceOrg: string
  sourceBadge: string
  repo: string
  repoPath: string
  repoStars: number
  commitSha: string
  pushedAt: string
  contentSha: string
  words: number
  hasScripts: boolean
  hasReferences: boolean
  safety: GithubSkillSafety
  recommendedModel: string
  recommendedReason: string
  clients: string[]
  githubUrl: string
  mirrorUrl: string
  installCommand: string
  installPsCommand: string
  upstreamCommand: string
}

export interface GithubSkillSource {
  key: string
  repo: string
  label: string
  org: string
  badge: string
  stars: number
  commitSha: string
  count: number
  status: string
}

export interface GithubSkillsSnapshot {
  schemaVersion: number
  generatedAt: string
  totalSkills: number
  sources: GithubSkillSource[]
  skills: GithubSkillItem[]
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
